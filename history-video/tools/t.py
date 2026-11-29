#!/usr/bin/env python3
"""把「句代號+偏移」換成影片時間，方便挑畫面檢查。例: t.py chibi d1+1 d6@0.5 ch4.end-0.5
   d1+1 = d1 開始後 1 秒；d6@0.5 = d6 的中點；ch4.start / ch4.end = 場景起訖"""
import sys, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tl = json.load(open(os.path.join(ROOT, "build", sys.argv[1], "timeline.json"), encoding="utf-8"))
sc = {s["id"]: s for s in tl["scenes"]}
out = []
for a in sys.argv[2:]:
    m = re.match(r"^([A-Za-z0-9]+)(?:\.(start|end))?(?:@([0-9.]+))?([+-][0-9.]+)?$", a)
    name, edge, frac, off = m.groups()
    if name in sc:
        base = sc[name]["end"] if edge == "end" else sc[name]["start"]
    elif name in tl["marks"]:
        base = tl["marks"][name]
    else:
        l = tl["lines"][name]
        base = l["end"] if edge == "end" else l["start"] + (float(frac) * (l["end"] - l["start"]) if frac else 0)
    out.append(f"{base + (float(off) if off else 0):.2f}")
print(",".join(out))
