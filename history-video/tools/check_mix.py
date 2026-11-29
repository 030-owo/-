#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""混音的客觀檢查（給聽不到聲音的自動流程用）：
 1. 卡點對位：配樂的重拍是否落在時間軸指定的影片時間
 2. 旁白清晰度：把「混音後」的每一句再做一次語音辨識，和原稿比對；配樂太大聲就會辨識失敗
 3. 各段旁白與配樂的音量差"""
import os, sys, json
import numpy as np, soundfile as sf
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import asr, tts as ttsmod
from scipy.signal import butter, sosfilt

ep = sys.argv[1]; base = os.path.join(ROOT, "build", ep)
tl = json.load(open(os.path.join(base, "timeline.json"), encoding="utf-8"))
mix, sr = sf.read(os.path.join(base, "mix.wav"), dtype="float32"); mono = mix.mean(axis=1)
mus, _ = sf.read(os.path.join(base, "stem_music.wav"), dtype="float32"); mus = mus.mean(axis=1)
vo, _ = sf.read(os.path.join(base, "stem_vo.wav"), dtype="float32"); vo = vo.mean(axis=1)

def onset_near(x, t, lo=120, win=0.7):
    """在 t 附近找低頻能量驟升的時間"""
    a, b = int((t - win) * sr), int((t + win) * sr)
    y = sosfilt(butter(4, lo, btype="low", fs=sr, output="sos"), x[a:b])
    hop = int(0.005 * sr); n = len(y) // hop
    e = np.sqrt((y[: n * hop].reshape(n, hop) ** 2).mean(axis=1) + 1e-12)
    d = np.diff(np.log(e + 1e-6)); k = int(np.argmax(np.convolve(d, np.ones(4), "same")))
    return (a + k * hop) / sr
print("── 卡點對位（配樂 stem）──")
for name, t in [("蒙太奇第一拍", tl["marks"]["montage"]), ("片尾第一拍", tl["marks"]["outro"])]:
    got = onset_near(mus, t); print(f"  {name}: 目標 {t:.3f}s  量到 {got:.3f}s  差 {1000 * (got - t):+.0f} ms")
def rms_db(x, a, b): s = x[int(a * sr): int(b * sr)]; return 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9)
ig = tl["marks"]["ignite"]; print(f"  高潮重音: 前 2 秒 {rms_db(mus, ig - 2, ig):.1f} dB → 後 2 秒 {rms_db(mus, ig, ig + 2):.1f} dB")
sl = tl["marks"]["slash"]; print(f"  孫權一刀: 前 6 秒 {rms_db(mus, sl - 6, sl):.1f} dB → 後 6 秒 {rms_db(mus, sl, sl + 6):.1f} dB")
print("── 旁白清晰度（混音後逐句辨識）──")
lines = {ln["id"]: ln for _, ln in ttsmod.load_script(ep).all_lines()}
bad = 0; tot_h = tot_s = 0; rows = []
for lid, ln in tl["lines"].items():
    a, b = max(0, ln["start"] - 0.12), ln["end"] + 0.18
    seg = mono[int(a * sr): int(b * sr)]
    tmp = os.path.join(base, "_seg.wav")
    sf.write(tmp, seg, sr)
    hyp = asr.transcribe(tmp)[0]
    hard, soft, notes = ttsmod.judge(ttsmod.tts_text(lines[lid]), hyp)
    v, m = rms_db(vo, ln["start"], ln["end"]), rms_db(mus, ln["start"], ln["end"])
    rows.append((lid, hard, soft, v - m))
    tot_h += hard; tot_s += soft
    if hard: bad += 1; print(f"  {lid}: 嚴重 {hard} {notes[:3]} | 聽到: {hyp[:44]}")
print(f"  共 {len(rows)} 句，有疑慮 {bad} 句（嚴重差異合計 {tot_h}、近音 {tot_s}）")
print("── 旁白比配樂大聲多少（dB，每句；越大越清楚）──")
import collections
by = collections.defaultdict(list)
for lid, h, s, d in rows: by[lid[0]].append(d)
print("  " + "  ".join(f"{k}:{np.mean(v):.1f}(最小{np.min(v):.1f})" for k, v in by.items()))
