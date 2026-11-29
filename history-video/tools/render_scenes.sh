#!/bin/bash
# 依場景分段渲染（可平行）：render_scenes.sh <episode> <同時幾個> <場景id...>
# 每個場景輸出 build/<episode>/seg/<id>.mp4，之後由 tools/assemble.sh 串接並配上聲音。
EP=$1; JOBS=$2; shift 2
cd "$(dirname "$0")/.."
mkdir -p build/$EP/seg
python3 - "$EP" "$@" <<'PY' | xargs -P "$JOBS" -L 1 sh -c 'node tools/render.cjs video '"$EP"' build/'"$EP"'/seg/$0.mp4 $1 $2 > build/'"$EP"'/seg/$0.log 2>&1; echo "done $0"'
import sys, json
tl = json.load(open(f"build/{sys.argv[1]}/timeline.json", encoding="utf-8"))
want = sys.argv[2:]
for s in tl["scenes"]:
    if not want or s["id"] in want:
        print(s["id"], s["start"], s["end"])
PY
