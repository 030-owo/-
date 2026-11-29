#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""整片渲染「之前」的畫面檢查——幾分鐘就能抓出版面問題，不必等整片渲染完才發現。

 1. 字幕聯絡表：每一條字幕快結束時各截一張（此時該句的字卡都已出現），再加上沒有字幕的
    卡點段落、章節卡、片尾，拼成 4×4 的聯絡表。用眼睛看：字卡有沒有被字幕擋住、
    互相重疊、被畫面邊緣切掉、出現得太晚來不及看。
 2. 黑邊偵測：每 1.5 秒取樣一張，自動找四邊「一條純黑、內側卻有內容」的情況
    （鏡頭推近或平移時超出畫布就會這樣）。上下同寬的多半是刻意的電影黑邊，報告裡會標出來。

用法: qc_frames.py <episode> <輸出資料夾>
"""
import glob
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def render(ep, out, times, scale):
    os.makedirs(out, exist_ok=True)
    for f in glob.glob(os.path.join(out, "t*.jpg")):
        os.remove(f)
    for i in range(0, len(times), 200):   # 分批，避免命令列過長
        subprocess.run(["node", "tools/render.cjs", "still", ep, out, ",".join(f"{t:.2f}" for t in times[i:i + 200]), str(scale)],
                       cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
    return sorted(glob.glob(os.path.join(out, "t*.jpg")))


def label_of(path):
    return os.path.basename(path)[1:-4].lstrip("0") or "0"


def sheets(files, out, cols=4, rows=4, w=480, h=270):
    names = []
    for n in range(0, len(files), cols * rows):
        sheet = Image.new("RGB", (cols * w, rows * h))
        d = ImageDraw.Draw(sheet)
        for i, f in enumerate(files[n:n + cols * rows]):
            x, y = (i % cols) * w, (i // cols) * h
            sheet.paste(Image.open(f).convert("RGB").resize((w, h), Image.LANCZOS), (x, y))
            d.rectangle([x, y, x + 62, y + 14], fill=(0, 0, 0))
            d.text((x + 3, y + 1), label_of(f), fill=(255, 255, 0))
        name = os.path.join(out, f"sheet_{n // (cols * rows):02d}.jpg")
        sheet.save(name, quality=88)
        names.append(name)
    return names


def edge_bars(path, depth=64):
    """回傳 {邊: 黑條寬度（像素，以取樣圖計）}；只算「黑條內側明顯比較亮」的情況。"""
    a = np.asarray(Image.open(path).convert("L")).astype(np.float32)
    h, w = a.shape
    out = {}
    sides = {"上": lambda i: a[i, :], "下": lambda i: a[h - 1 - i, :], "左": lambda i: a[:, i], "右": lambda i: a[:, w - 1 - i]}
    for side, get in sides.items():
        mean = [float(get(i).mean()) for i in range(depth + 6)]
        peak = [float(get(i).max()) for i in range(depth + 6)]
        n = 0
        while n < depth and mean[n] <= 7 and peak[n] <= 40:
            n += 1
        if 0 < n < depth and np.mean(mean[n + 1:n + 5]) > np.mean(mean[:n]) + 6:
            out[side] = n
    return out


def main():
    ep, out = sys.argv[1], os.path.abspath(sys.argv[2])
    tl = json.load(open(os.path.join(ROOT, "build", ep, "timeline.json"), encoding="utf-8"))
    fps, dur = tl["fps"], tl["duration"]

    # 1. 字幕聯絡表
    ts = set()
    for sb in tl["subs"]:
        d = sb["end"] - sb["start"]
        ts.add(round(sb["end"] - 0.2 if d > 0.6 else (sb["start"] + sb["end"]) / 2, 2))
    covered = sorted(ts)
    t = 1.0
    while t < dur - 0.3:   # 沒有字幕的段落（卡點蒙太奇、章節卡、片尾）每 3 秒補一張
        if all(abs(t - c) > 2.0 for c in covered):
            ts.add(round(t, 2))
        t += 3.0
    files = sheets(render(ep, os.path.join(out, "subs"), sorted(ts), 0.25), out)
    print(f"字幕聯絡表：{len(ts)} 張畫面 → {len(files)} 張聯絡表（{out}/sheet_*.jpg），請逐張目視")

    # 2. 黑邊偵測
    ts, t = [], 0.4
    while t < dur - 0.2:
        ts.append(round(t, 2))
        t += 1.5
    rep = {}
    for f in render(ep, os.path.join(out, "edge"), ts, 0.5):
        bars = edge_bars(f)
        if bars:
            rep[float(label_of(f))] = bars
    print(f"黑邊偵測：取樣 {len(ts)} 張，其中 {len(rep)} 張邊緣有黑條（寬度已換算成成品像素）")
    prev = start = last = None
    lines = []
    for t in sorted(rep) + [None]:
        key = None if t is None else " ".join(f"{s}{2 * n}" for s, n in rep[t].items())
        if key != prev or (t is not None and t - last > 1.6):
            if prev is not None:
                both = "上" in prev and "下" in prev
                lines.append(f"  {start:7.2f}–{last:7.2f} 秒  {prev}" + ("   （上下都有：多半是電影黑邊或黑色前景）" if both else ""))
            prev, start = key, t
        last = t
    print("\n".join(lines) if lines else "  沒有發現")
    print("提醒：底部只有約 78–80 像素的黑條，通常是黑色前景地面加上字幕，不是露邊；其餘請對照畫面確認。")


if __name__ == "__main__":
    main()
