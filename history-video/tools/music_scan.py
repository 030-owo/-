# -*- coding: utf-8 -*-
"""掃描候選配樂：長度、速度、能量曲線、明顯的能量躍升點，輸出 build/music/scan.json。"""
import sys, json, os, warnings
import numpy as np, librosa
warnings.filterwarnings("ignore")
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "build", "music")
names = sys.argv[1:]
out = {}
for n in names:
    y, sr = librosa.load(os.path.join(D, n + ".mp3"), sr=11025, mono=True)
    dur = len(y) / sr
    tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units="time")
    tempo = float(np.atleast_1d(tempo)[0])
    hop = 512
    rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=hop)[0]
    t = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=hop)
    win = 4.0
    e = [float(20 * np.log10(rms[(t >= a) & (t < a + win)].mean() + 1e-9)) for a in np.arange(0, dur, win)]
    # 能量躍升：後 2 秒平均比前 2 秒高 6dB 以上
    jumps = []
    step = int(0.25 * sr / hop)
    w2 = int(2.0 * sr / hop)
    for i in range(w2, len(rms) - w2, step):
        a, b = rms[i - w2:i].mean(), rms[i:i + w2].mean()
        d = 20 * np.log10((b + 1e-9) / (a + 1e-9))
        if d > 6 and (not jumps or t[i] - jumps[-1][0] > 3):
            jumps.append((round(float(t[i]), 2), round(float(d), 1)))
    ibi = np.diff(beats)
    out[n] = dict(dur=round(dur, 2), tempo=round(tempo, 2), beat_std=round(float(ibi.std()), 4) if len(ibi) else None,
                  energy4s=[round(v) for v in e], jumps=jumps, first_beats=[round(float(b), 3) for b in beats[:4]])
    print(f"{n:24s} {dur:6.1f}s bpm {tempo:6.1f} σ{out[n]['beat_std']} | " + " ".join(f"{v:.0f}" for v in e) + f" | 躍升 {jumps[:8]}", flush=True)
json.dump(out, open(os.path.join(D, "scan.json"), "w"), indent=1)
