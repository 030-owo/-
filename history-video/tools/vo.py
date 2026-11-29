#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""配音後製：裁掉頭尾靜音、縮短過長的句中停頓、統一音量、升到 48kHz，並取得每個字的時間。

用法:  vo.py <episode>            （環境變數 VO_SPEED=1.05 可整體加快語速，音高不變）
輸入:  build/<episode>/tts/<id>.wav
輸出:  build/<episode>/vo/<id>.wav、<id>.json（dur 長度、chars 每個字的時間，給字幕與畫面同步用）
"""
import os
import sys
import json
import difflib
import subprocess
import numpy as np
import soundfile as sf
import librosa

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import asr  # noqa: E402
import tts as ttsmod  # noqa: E402

SR_OUT = 48000
MAX_PAUSE = 0.46          # 句中停頓超過這個長度就縮短
KEEP_PAUSE = 0.38         # 縮短後保留的停頓
SPEED = float(os.environ.get("VO_SPEED", "1.0"))
TARGET_DB = -21.0         # 發聲段落的平均音量（dBFS）


def is_hanzi(ch):
    return "一" <= ch <= "鿿" or ch == "〇"


def tighten(y, sr):
    hop = int(sr * 0.01)
    frames = len(y) // hop
    rms = np.sqrt((y[: frames * hop].reshape(frames, hop) ** 2).mean(axis=1) + 1e-12)
    db = 20 * np.log10(rms + 1e-9)
    thr = max(db.max() - 42, -54)
    voiced = db > thr
    idx = np.where(voiced)[0]
    a, b = max(0, idx[0] - 4), min(frames, idx[-1] + 9)
    keep = int(KEEP_PAUSE / 0.01 / 2)
    spans, cur, j = [], a, a
    while j < b:
        if not voiced[j]:
            k = j
            while k < b and not voiced[k]:
                k += 1
            if (k - j) * 0.01 > MAX_PAUSE and j > a and k < b:
                spans.append((cur, j + keep))
                cur = k - keep
            j = k
        else:
            j += 1
    spans.append((cur, b))
    xf = int(sr * 0.015)
    res = y[spans[0][0] * hop: spans[0][1] * hop].copy()
    for s, e in spans[1:]:
        p = y[s * hop: e * hop].copy()
        if len(res) > xf and len(p) > xf:
            w = np.linspace(0, 1, xf)
            res[-xf:] = res[-xf:] * (1 - w) + p[:xf] * w
            res = np.concatenate([res, p[xf:]])
        else:
            res = np.concatenate([res, p])
    f = int(sr * 0.012)
    res[:f] *= np.linspace(0, 1, f)
    res[-f:] *= np.linspace(1, 0, f)
    # 以發聲段落的平均音量為準做正規化
    v = res[np.abs(res) > 10 ** (-45 / 20)]
    level = 20 * np.log10(np.sqrt((v ** 2).mean()) + 1e-9) if len(v) else -30
    res = res * 10 ** ((TARGET_DB - level) / 20)
    peak = np.abs(res).max()
    if peak > 0.89:
        res *= 0.89 / peak
    return res, len(spans) - 1


def char_times(text_trad, tts_text, wav_path, dur):
    ref = list(asr.hanzi(tts_text))
    trad = [c for c in text_trad if is_hanzi(c)]
    _, toks, times, _ = asr.transcribe(wav_path)
    pairs = [(tk, tm) for tk, tm in zip(toks, times) if len(tk) == 1 and (is_hanzi(tk) or tk.isalnum())]
    hyp = [p[0] for p in pairs]
    ht = [p[1] for p in pairs]
    out = [None] * len(ref)
    sm = difflib.SequenceMatcher(None, ref, hyp, autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op in ("equal", "replace") and i2 - i1 == j2 - j1:
            for k in range(i2 - i1):
                out[i1 + k] = ht[j1 + k]
    # 沒對上的字用前後已知時間內插
    known = [(i, v) for i, v in enumerate(out) if v is not None]
    if not known:
        out = [dur * (i + 0.3) / max(1, len(ref)) for i in range(len(ref))]
    else:
        xs, ys = [-1] + [k[0] for k in known] + [len(ref)], [0.0] + [k[1] for k in known] + [dur]
        out = [float(np.interp(i, xs, ys)) if v is None else v for i, v in enumerate(out)]
    for i in range(1, len(out)):
        out[i] = max(out[i], out[i - 1] + 0.02)
    if len(trad) != len(ref):
        trad = ref
    return [[c, round(min(t, dur), 3)] for c, t in zip(trad, out)], sum(1 for v in known) / max(1, len(ref))


def main():
    episode = sys.argv[1]
    src = os.path.join(ROOT, "build", episode, "tts")
    dst = os.path.join(ROOT, "build", episode, "vo")
    os.makedirs(dst, exist_ok=True)
    lines = [ln for _, ln in ttsmod.load_script(episode).all_lines()]
    total_in = total_out = 0.0
    for ln in lines:
        wav = os.path.join(src, ln["id"] + ".wav")
        y, sr = sf.read(wav, dtype="float32")
        if y.ndim > 1:
            y = y.mean(axis=1)
        total_in += len(y) / sr
        y2, cuts = tighten(y, sr)
        y3 = librosa.resample(y2, orig_sr=sr, target_sr=SR_OUT, res_type="soxr_hq")
        out = os.path.join(dst, ln["id"] + ".wav")
        if abs(SPEED - 1.0) > 1e-3:
            tmp = out + ".tmp.wav"
            sf.write(tmp, y3, SR_OUT, subtype="PCM_24")
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af", f"rubberband=tempo={SPEED}:pitchq=quality", "-ar", str(SR_OUT), "-c:a", "pcm_s24le", out], check=True)
            os.remove(tmp)
            y3, _ = sf.read(out, dtype="float32")
        else:
            sf.write(out, y3, SR_OUT, subtype="PCM_24")
        dur = len(y3) / SR_OUT
        total_out += dur
        chars, matched = char_times(ln["text"], ttsmod.tts_text(ln), out, dur)
        json.dump(dict(id=ln["id"], dur=round(dur, 3), chars=chars, speed=SPEED, pause_cuts=cuts, matched=round(matched, 2)),
                  open(os.path.join(dst, ln["id"] + ".json"), "w", encoding="utf-8"), ensure_ascii=False)
        n = len(chars)
        print(f"[vo] {ln['id']:4s} {len(y) / sr:5.2f}s → {dur:5.2f}s  {n / dur:4.2f} 字/秒  縮短停頓 {cuts} 處  對時 {matched:.0%}", flush=True)
    print(f"[vo] 合計 {total_in:.1f}s → {total_out:.1f}s（{total_out / 60:.2f} 分鐘）", flush=True)


if __name__ == "__main__":
    main()
