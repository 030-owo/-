#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把旁白、配樂節拍排成一條時間軸，輸出 build/<episode>/timeline.json 給動畫引擎與混音使用。

用法:  timeline.py <episode> [--estimate]
  --estimate  配音還沒完成時，先用字數估算每句長度（只為了預覽畫面）

時間軸內容：每一場的起訖、每句旁白的起訖與逐字時間、字幕、卡點用的節拍、配樂剪接表。
卡點做法：配樂的節拍時間是量出來的固定值，場景切換點與高潮段落都「吸附」到小節線上，
旁白句與句之間的停頓則小幅伸縮來配合。
"""
import os
import re
import sys
import json
import importlib.util

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
BREAK = "，。；：？！、"


def load_script(episode):
    spec = importlib.util.spec_from_file_location("script", os.path.join(ROOT, "episodes", episode, "script.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def is_hanzi(ch):
    return "一" <= ch <= "鿿" or ch == "〇"


def split_subs(text, max_len=20):
    """把一句旁白切成字幕片段，回傳 [(顯示文字, 起始漢字索引, 結束漢字索引)]。
    先在句號、分號、問號、驚嘆號、冒號處分句；太長的句子再從逗號處切成長度相近的幾段。"""
    text = text.replace("「", "").replace("」", "")
    vis = lambda s: sum(1 for c in s if is_hanzi(c) or c.isalnum())

    def cut(s, marks):
        parts, cur = [], ""
        for ch in s:
            cur += ch
            if ch in marks:
                parts.append(cur)
                cur = ""
        if cur:
            parts.append(cur)
        return parts

    pieces = []
    for sent in cut(text, "。；？！："):
        n = vis(sent)
        if n <= max_len:
            pieces.append(sent)
            continue
        clauses = cut(sent, "，")
        k = -(-n // max_len)                      # 需要切成幾段
        target = n / k
        cur = ""
        for c in clauses:
            if cur and vis(cur) + vis(c) > max_len:
                pieces.append(cur)
                cur = c
            elif cur and vis(cur) >= target and vis(cur) + vis(c) > target * 1.25:
                pieces.append(cur)
                cur = c
            else:
                cur += c
        if cur:
            pieces.append(cur)
    # 太短的片段併到相鄰片段（「點火！」這種獨立短句除外）
    merged = []
    for p in pieces:
        if merged and vis(merged[-1]) < 5 and merged[-1][-1] not in "。？！" and vis(merged[-1]) + vis(p) <= max_len + 3:
            merged[-1] += p
        elif merged and vis(p) < 5 and p[-1] not in "？！" and merged[-1][-1] not in "。？！" and vis(merged[-1]) + vis(p) <= max_len + 3:
            merged[-1] += p
        else:
            merged.append(p)
    out, k = [], 0
    for m in merged:
        n = sum(1 for c in m if is_hanzi(c))
        disp = m.rstrip("，。；、：")
        disp = re.sub(r"[，；。]", " ", disp).strip()
        out.append((disp, k, k + n))
        k += n
    return out


def estimate_line(ln):
    n = sum(1 for c in ln["text"] if is_hanzi(c))
    commas = sum(1 for c in ln["text"] if c in BREAK)
    dur = n / 3.6 + 0.22 * max(0, commas - 1)
    hz = [c for c in ln["text"] if is_hanzi(c)]
    return dict(dur=round(dur, 3), chars=[[c, round(dur * (i + 0.3) / max(1, len(hz)), 3)] for i, c in enumerate(hz)])


def load_vo(episode, ln):
    p = os.path.join(ROOT, "build", episode, "vo", ln["id"] + ".json")
    if not os.path.exists(p):
        return None
    return json.load(open(p, encoding="utf-8"))


class Builder:
    def __init__(self, episode, estimate):
        self.ep = episode
        self.script = load_script(episode)
        self.estimate = estimate
        self.lines = {}
        self.scenes = []
        self.subs = []
        self.marks = {}
        self.beats = {}
        self.music = []
        self.src = {}
        for sc in self.script.SCENES:
            for ln in sc["lines"]:
                vo = None if estimate else load_vo(episode, ln)
                if vo is None:
                    if not estimate:
                        raise SystemExit(f"缺少配音 {ln['id']}，請先跑 tools/vo.py（或加 --estimate）")
                    vo = estimate_line(ln)
                self.src[ln["id"]] = dict(text=ln["text"], gap=ln["gap"], dur=vo["dur"], chars=vo["chars"])

    def say(self, lid, t, gap_scale=1.0):
        """把一句旁白放在時間 t，回傳下一句可以開始的時間。"""
        s = self.src[lid]
        start, end = t, t + s["dur"]
        chars = [[c, round(start + ct, 3)] for c, ct in s["chars"]]
        self.lines[lid] = dict(start=round(start, 3), end=round(end, 3), text=s["text"], chars=chars)
        pieces = split_subs(s["text"])
        times = [c[1] for c in chars]
        for i, (disp, k0, k1) in enumerate(pieces):
            st = start if i == 0 or k0 >= len(times) else max(start, times[k0] - 0.06)
            en = end + 0.18 if i == len(pieces) - 1 or k1 >= len(times) else max(st + 0.3, times[k1] - 0.06)
            self.subs.append(dict(start=round(st, 3), end=round(en, 3), text=disp, line=lid))
        return end + s["gap"] * gap_scale

    def scene(self, sid, start, end, **kw):
        self.scenes.append(dict(id=sid, start=round(start, 3), end=round(end, 3), **kw))

    def finish(self):
        # 字幕不重疊：前一條最晚只能到下一條開始
        self.subs.sort(key=lambda s: s["start"])
        for a, b in zip(self.subs, self.subs[1:]):
            if a["end"] > b["start"]:
                a["end"] = b["start"]
        dur = self.scenes[-1]["end"]
        return dict(episode=self.ep, fps=FPS, duration=round(dur, 3), estimate=self.estimate, scenes=self.scenes,
                    lines=self.lines, subs=self.subs, marks=self.marks, beats=self.beats, music=self.music)


def main():
    episode = sys.argv[1]
    estimate = "--estimate" in sys.argv
    b = Builder(episode, estimate)
    layout = importlib.util.spec_from_file_location("layout", os.path.join(ROOT, "episodes", episode, "layout.py"))
    mod = importlib.util.module_from_spec(layout)
    layout.loader.exec_module(mod)
    mod.build(b)
    tl = b.finish()
    out = os.path.join(ROOT, "build", episode, "timeline.json")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    json.dump(tl, open(out, "w", encoding="utf-8"), ensure_ascii=False)
    m, s = divmod(tl["duration"], 60)
    print(f"時間軸完成：總長 {int(m)} 分 {s:04.1f} 秒，{len(tl['scenes'])} 場，{len(tl['subs'])} 條字幕" + ("（估算）" if estimate else ""))
    for sc in tl["scenes"]:
        print(f"  {sc['id']:8s} {sc['start']:7.2f} → {sc['end']:7.2f}  ({sc['end'] - sc['start']:.1f}s)")


if __name__ == "__main__":
    main()
