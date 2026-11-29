#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""輸出上傳 YouTube 會用到的文字檔：字幕（SRT）、上傳資料（標題／說明／章節／標籤／配樂署名）、旁白稿。

用法:  export.py <episode>     → output/ 資料夾
"""
import os
import sys
import json
import importlib.util

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def ts(t, sep=","):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d}{sep}{ms:03d}"


def mmss(t):
    t = int(t)
    return f"{t // 60:02d}:{t % 60:02d}"


def main():
    ep = sys.argv[1]
    tl = json.load(open(os.path.join(ROOT, "build", ep, "timeline.json"), encoding="utf-8"))
    spec = importlib.util.spec_from_file_location("meta", os.path.join(ROOT, "episodes", ep, "meta.py"))
    meta = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(meta)
    out = os.path.join(ROOT, "output")
    os.makedirs(out, exist_ok=True)
    name = meta.TITLE

    # 字幕
    with open(os.path.join(out, f"{name}_字幕.srt"), "w", encoding="utf-8") as f:
        for i, s in enumerate(tl["subs"], 1):
            f.write(f"{i}\n{ts(s['start'])} --> {ts(s['end'])}\n{s['text']}\n\n")

    # 章節（YouTube 章節：第一個必須是 00:00，每章至少 10 秒）
    sc = {s["id"]: s for s in tl["scenes"]}
    chapters = [(sc[sid]["start"] if sid != meta.CHAPTERS[0][0] else 0.0, label) for sid, label in meta.CHAPTERS]
    chap_txt = "\n".join(f"{mmss(t)} {label}" for t, label in chapters)

    desc = meta.DESCRIPTION.format(chapters=chap_txt, credits=meta.MUSIC_CREDITS.strip())
    dur = tl["duration"]
    with open(os.path.join(out, "YouTube上傳資料.txt"), "w", encoding="utf-8") as f:
        f.write(f"影片：{name}.mp4（{int(dur // 60)} 分 {int(dur % 60)} 秒，1920×1080，30fps）\n")
        f.write("=" * 60 + "\n【標題】（擇一）\n" + "\n".join(f"{i}. {t}" for i, t in enumerate(meta.TITLES, 1)) + "\n\n")
        f.write("=" * 60 + "\n【說明欄】（整段貼上；配樂署名那幾行一定要保留）\n\n" + desc.strip() + "\n\n")
        f.write("=" * 60 + "\n【標籤】\n" + ", ".join(meta.TAGS) + "\n\n")
        f.write("=" * 60 + "\n【上傳時的其他設定】\n" + meta.UPLOAD_NOTES.strip() + "\n")

    # 旁白稿
    spec = importlib.util.spec_from_file_location("script", os.path.join(ROOT, "episodes", ep, "script.py"))
    script = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(script)
    with open(os.path.join(ROOT, "episodes", ep, "旁白稿.md"), "w", encoding="utf-8") as f:
        f.write(f"# {name}　旁白稿\n\n（由 script.py 自動產生；時間為成品影片中的位置）\n\n")
        for s in script.SCENES:
            f.write(f"## {s['title'] or '開場'}\n\n")
            for ln in s["lines"]:
                f.write(f"`{mmss(tl['lines'][ln['id']]['start'])}`　{ln['text']}\n\n")
    print("已輸出：", ", ".join(sorted(os.listdir(out))))
    print(chap_txt)


if __name__ == "__main__":
    main()
