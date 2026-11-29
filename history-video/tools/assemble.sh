#!/bin/bash
# 把各場景的分段影片依序串接、配上混音，輸出成品：assemble.sh <episode> <成品檔名（不含副檔名）> [crf]
# CRF 預設 21（赤壁之戰全片約 280 MiB）；數字越小畫質越高、檔案越大（18 約 610 MiB）。
# 編碼速度可用環境變數 PRESET 指定（預設 slow；趕時間用 medium，畫質相同、檔案略大）。
set -e
EP=$1; NAME=$2; CRF=${3:-21}; PRESET=${PRESET:-slow}
cd "$(dirname "$0")/.."
mkdir -p output
# 串接清單：每個場景一個檔；若有 tools/retail.py 補渲染的 <id>_head.mp4 + <id>_tail.mp4 就用那兩個。
# 逐檔核對幀數（少一幀聲畫就會錯開），並把每段長度明寫進清單，接縫才會剛好對齊。
python3 - "$EP" > build/$EP/concat.txt <<'PY'
import sys, json, os, subprocess
ep = sys.argv[1]
tl = json.load(open(f"build/{ep}/timeline.json", encoding="utf-8"))
fps = tl["fps"]
def frames(p):
    return int(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries",
                               "stream=nb_read_packets", "-of", "csv=p=0", p], capture_output=True, text=True, check=True).stdout.strip().strip(","))
total = 0
for s in tl["scenes"]:
    sid, want = s["id"], round(s["end"] * fps) - round(s["start"] * fps)
    parts = [f"{sid}_head", f"{sid}_tail"]
    if not all(os.path.exists(f"build/{ep}/seg/{p}.mp4") for p in parts):
        parts = [sid]
    got = [frames(f"build/{ep}/seg/{p}.mp4") for p in parts]
    if sum(got) != want:
        sys.exit(f"場景 {sid} 的幀數不對：{'+'.join(map(str, got))} ≠ {want}")
    for p, n in zip(parts, got):
        print(f"file 'seg/{p}.mp4'\nduration {n / fps:.6f}")
    total += want
print(f"串接 {len(tl['scenes'])} 個場景，共 {total} 幀（{total / fps:.2f} 秒）", file=sys.stderr)
PY
ffmpeg -y -loglevel error -stats -f concat -safe 0 -i build/$EP/concat.txt -i build/$EP/mix.wav -map 0:v -map 1:a -r 30 \
  -c:v libx264 -preset "$PRESET" -crf "$CRF" -maxrate 14M -bufsize 28M -pix_fmt yuv420p -profile:v high -level 4.2 -g 60 -bf 2 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "output/$NAME.mp4"
ls -la "output/$NAME.mp4"
