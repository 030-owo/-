#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""只重渲染某個場景的尾段：畫面上的字改了、而且只影響場景後半時，不必整段重來。

用法: retail.py <episode> <場景id> <影片時間（秒）>

做法：
  1. 在指定時間之前，找原分段檔 seg/<id>.mp4 最近的關鍵幀；
  2. 原檔「不重新編碼」複製到該關鍵幀之前，存成 seg/<id>_head.mp4（畫質完全不變）；
  3. 從該幀重新渲染到場景結尾，存成 seg/<id>_tail.mp4。
tools/assemble.sh 看到 head、tail 兩個檔，就會用它們取代原本的 seg/<id>.mp4。
動畫是時間的純函數，所以接縫處的畫面完全連續。
"""
import json
import os
import subprocess
import sys


def packets(path):
    """回傳 [(顯示順序的幀號, 是否關鍵幀)]，依解碼順序。"""
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "packet=pts_time,flags",
         "-of", "csv=p=0", path], capture_output=True, text=True, check=True).stdout
    rows = [l.split(",") for l in out.splitlines() if l.strip()]
    pts = [float(r[0]) for r in rows]
    base = min(pts)
    return [(round((p - base) * FPS), "K" in r[1]) for p, r in zip(pts, rows)]


def main():
    global FPS
    ep, sid, t = sys.argv[1], sys.argv[2], float(sys.argv[3])
    os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    tl = json.load(open(f"build/{ep}/timeline.json", encoding="utf-8"))
    FPS = tl["fps"]
    sc = next(s for s in tl["scenes"] if s["id"] == sid)
    f0, f1 = round(sc["start"] * FPS), round(sc["end"] * FPS)
    seg = f"build/{ep}/seg"
    src, head, tail = f"{seg}/{sid}.mp4", f"{seg}/{sid}_head.mp4", f"{seg}/{sid}_tail.mp4"

    pk = packets(src)
    if len(pk) != f1 - f0:
        sys.exit(f"{src} 有 {len(pk)} 幀，時間軸要 {f1 - f0} 幀：原分段不完整，請整段重新渲染")
    target = round(t * FPS) - f0
    keys = sorted(i for i, k in pk if k and i <= target)
    cut = keys[-1] if keys else 0
    if cut == 0:
        sys.exit("指定時間之前沒有可用的關鍵幀，請整段重新渲染")

    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-map", "0:v", "-c", "copy",
                    "-frames:v", str(cut), "-movflags", "+faststart", head], check=True)
    got = sorted(i for i, _ in packets(head))
    if got != list(range(cut)):
        os.remove(head)
        sys.exit(f"{head} 的幀不連續（預期 0..{cut - 1}，實得 {len(got)} 幀）")
    print(f"[retail {sid}] 保留前 {cut} 幀（到 {(f0 + cut) / FPS:.3f}s），重渲染後 {f1 - f0 - cut} 幀", flush=True)

    subprocess.run(["node", "tools/render.cjs", "video", ep, tail, repr((f0 + cut) / FPS), repr(sc["end"])], check=True)
    n = len(packets(tail))
    if n != f1 - f0 - cut:
        sys.exit(f"{tail} 有 {n} 幀，預期 {f1 - f0 - cut} 幀")
    print(f"[retail {sid}] 完成：{head}（{cut} 幀）＋ {tail}（{n} 幀）", flush=True)


if __name__ == "__main__":
    main()
