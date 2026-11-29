#!/bin/bash
# 把各場景的分段影片依序串接、配上混音，輸出成品：assemble.sh <episode> <成品檔名（不含副檔名）> [crf]
set -e
EP=$1; NAME=$2; CRF=${3:-18}
cd "$(dirname "$0")/.."
mkdir -p output
python3 - "$EP" > build/$EP/concat.txt <<'PY'
import sys, json
tl = json.load(open(f"build/{sys.argv[1]}/timeline.json", encoding="utf-8"))
for s in tl["scenes"]:
    print(f"file 'seg/{s['id']}.mp4'")
PY
ffmpeg -y -loglevel error -stats -f concat -safe 0 -i build/$EP/concat.txt -i build/$EP/mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf "$CRF" -maxrate 14M -bufsize 28M -pix_fmt yuv420p -profile:v high -level 4.2 -g 60 -bf 2 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "output/$NAME.mp4"
ls -la "output/$NAME.mp4"
