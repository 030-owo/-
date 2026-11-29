#!/bin/bash
# 成品檢查：qc.sh <影片檔> [輸出資料夾]
# 列出規格、找出異常的黑畫面／長時間靜止／靜音，量響度，並輸出一張每 20 秒取一格的總覽圖供目視。
F=$1; OUT=${2:-build/qc}; mkdir -p "$OUT"
echo "── 規格 ──"
ffprobe -v error -show_entries format=duration,size,bit_rate -of default=nw=1 "$F"
ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,color_space,color_transfer,color_primaries,nb_frames -of default=nw=1 "$F"
ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate,channels,bit_rate -of default=nw=1 "$F"
echo "── 幀數與時間戳（接縫處有沒有少幀、重複或間隔不均）──"
ffprobe -v error -select_streams v:0 -show_entries packet=pts_time -of csv=p=0 "$F" | python3 -c '
import sys
p = sorted(float(l.strip().strip(",")) for l in sys.stdin if l.strip())
d = [round((b - a) * 30000) for a, b in zip(p, p[1:])]
bad = [(round(p[i], 3), x / 1000) for i, x in enumerate(d) if x != 1000]
print(f"  共 {len(p)} 幀，第一幀 {p[0]:.3f}s、最後一幀 {p[-1]:.3f}s；間隔不是 1/30 秒的有 {len(bad)} 處", bad[:8] if bad else "")
'
echo "── 黑畫面（超過 0.7 秒）──"
ffmpeg -hide_banner -nostats -i "$F" -vf "blackdetect=d=0.7:pix_th=0.06" -an -f null - 2>&1 | grep blackdetect | sed 's/.*black_start/black_start/' || true
echo "── 長時間靜止（超過 3 秒）──"
ffmpeg -hide_banner -nostats -i "$F" -vf "freezedetect=n=0.002:d=3" -an -f null - 2>&1 | grep -E "freeze_(start|duration)" | sed 's/.*lavfi.freezedetect.//' || true
echo "── 聲音：靜音（超過 1.5 秒）與響度 ──"
ffmpeg -hide_banner -nostats -i "$F" -af "silencedetect=n=-50dB:d=1.5" -vn -f null - 2>&1 | grep -E "silence_(start|end)" | sed 's/.*silence_/silence_/' || true
ffmpeg -hide_banner -nostats -i "$F" -af ebur128=peak=true -vn -f null - 2>&1 | grep -A12 "Summary:" | grep -E "I:|LRA:|Peak:" | tr -s ' '
echo "── 總覽圖 ──"
ffmpeg -y -loglevel error -i "$F" -vf "fps=1/20,scale=384:216,tile=6x6" -frames:v 1 -q:v 3 "$OUT/overview.jpg" && echo "$OUT/overview.jpg"
