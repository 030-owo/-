#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""混音：旁白＋配樂（旁白出現時自動壓低）＋合成音效 → build/<episode>/mix.wav（48kHz 立體聲，約 -14 LUFS）

用法:  mix.py <episode>
配樂的取用位置、長度都寫在時間軸（episodes/<episode>/layout.py）裡；這裡只負責音量、淡入淡出與疊加。
音效（重擊、轉場風聲、火、風、雨、水、刀、印章）全部用雜訊與正弦波合成，沒有使用任何外部音效檔。
"""
import os
import sys
import json
import subprocess
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
MUSIC_DIR = os.path.join(ROOT, "build", "music")

# 各段配樂在「沒有旁白時」的響度（LUFS）與「旁白出現時」的增益
LEVELS = {"開場": (-15.5, 0.29), "片尾": (-15.5, 0.30), "第五章": (-16.0, 0.18), "擂鼓大進": (-17.0, 0.32)}
DEFAULT_LEVEL = (-19.5, 0.27)


# ── 基本工具 ──
def nz(n, seed):
    return np.random.default_rng(seed).standard_normal(n).astype(np.float32)


def filt(x, kind, f, order=2):
    sos = butter(order, f, btype=kind, fs=SR, output="sos")
    return sosfilt(sos, x).astype(np.float32)


def slow(n, seed, hz=0.5):
    """緩慢起伏的 0..1 曲線（給環境音做音量呼吸）"""
    m = max(8, int(n / SR * hz * 4) + 8)
    pts = np.random.default_rng(seed).random(m)
    return np.interp(np.linspace(0, m - 1, n), np.arange(m), pts).astype(np.float32)


def st(y, seed=None):
    """單聲道 → 立體聲（置中）"""
    return np.stack([y, y], axis=1)


def wide(fn, dur, seed):
    """左右聲道各自生成，聽起來有寬度"""
    return np.stack([fn(dur, seed), fn(dur, seed + 1000)], axis=1)


def load_music(file, src, dur):
    cmd = ["ffmpeg", "-v", "error", "-i", os.path.join(MUSIC_DIR, file), "-ss", f"{src:.4f}", "-t", f"{dur:.4f}", "-ar", str(SR), "-ac", "2", "-f", "f32le", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


# ── 合成音效 ──
def sfx_impact(strength=1.0, seed=0):
    """低沉的重擊：下滑的次低音＋鼓皮敲擊＋餘韻"""
    n = int(2.4 * SR)
    t = np.arange(n) / SR
    f = 44 + 54 * np.exp(-t * 16)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.4)
    click = filt(nz(n, seed), "band", [700, 4500]) * np.exp(-t * 55) * 0.45
    body = filt(nz(n, seed + 1), "low", 240) * np.exp(-t * 4.5) * 0.8
    return st((sub * 0.9 + click + body * 0.5).astype(np.float32) * strength)


def sfx_whoosh(dur=0.7, seed=0):
    n = int(dur * SR)
    u = np.arange(n) / n
    x = nz(n, seed)
    lo, mid, hi = filt(x, "band", [200, 700]), filt(x, "band", [700, 2400]), filt(x, "band", [2400, 7000])
    y = (lo * (1 - u) ** 2 + mid * 2 * u * (1 - u) + hi * u ** 2 * 0.7) * np.sin(np.pi * u) ** 2
    pan = np.linspace(0.3, 0.7, n) if seed % 2 else np.linspace(0.7, 0.3, n)
    return np.stack([y * (1 - pan), y * pan], axis=1).astype(np.float32)


def amb_fire(dur, seed):
    n = int(dur * SR)
    roar = filt(nz(n, seed), "low", 520) * (0.55 + 0.45 * slow(n, seed + 1, 1.5))
    rng = np.random.default_rng(seed + 2)
    imp = np.zeros(n, dtype=np.float32)
    k = rng.integers(0, n, size=int(dur * 26))
    imp[k] = rng.random(len(k)).astype(np.float32) ** 3
    crack = fftconvolve(imp, np.exp(-np.arange(int(0.012 * SR)) / (0.0025 * SR)).astype(np.float32), mode="same")
    crack = filt(crack.astype(np.float32), "band", [1500, 7000]) * 5.0
    return (roar + crack * 0.5).astype(np.float32)


def amb_wind(dur, seed):
    n = int(dur * SR)
    x = nz(n, seed)
    a = filt(x, "band", [140, 520]) * (0.35 + 0.65 * slow(n, seed + 1, 0.45))
    b = filt(x, "band", [520, 1700]) * (slow(n, seed + 2, 0.7) ** 2) * 0.8
    return (a + b).astype(np.float32)


def amb_rain(dur, seed):
    n = int(dur * SR)
    return (filt(nz(n, seed), "high", 2200) * 0.45 * (0.8 + 0.2 * slow(n, seed + 1, 2)) + filt(nz(n, seed + 3), "band", [350, 1400]) * 0.22).astype(np.float32)


def amb_water(dur, seed):
    n = int(dur * SR)
    return (filt(nz(n, seed), "low", 330) * (0.4 + 0.6 * slow(n, seed + 1, 0.3)) + filt(nz(n, seed + 2), "band", [1400, 4200]) * 0.07 * slow(n, seed + 3, 0.8)).astype(np.float32)


def sfx_sword(seed=0):
    n = int(1.5 * SR)
    t = np.arange(n) / SR
    y = np.zeros(n, dtype=np.float32)
    for i, f in enumerate([1830, 2740, 3910, 5270, 7350]):
        y += np.sin(2 * np.pi * f * t + i) * np.exp(-t * (4.5 + i * 1.6)) * (0.5 / (i + 1))
    y *= np.minimum(1, t / 0.004)
    return st(y * 0.6) + np.pad(sfx_whoosh(0.28, seed), ((0, n - int(0.28 * SR)), (0, 0))) * 1.6


def sfx_stamp(seed=0):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    return st((np.sin(2 * np.pi * 105 * t) * np.exp(-t * 24) + filt(nz(n, seed), "low", 900) * np.exp(-t * 48) * 0.6).astype(np.float32))


def sfx_torch(seed=0):
    n = int(1.1 * SR)
    t = np.arange(n) / SR
    return st((filt(nz(n, seed), "band", [180, 1600]) * np.minimum(1, t / 0.05) * np.exp(-t * 3.2)).astype(np.float32))


def peak_limit(x, ceil=0.87, look=int(0.005 * SR), rel=0.1):
    pk = maximum_filter1d(np.abs(x).max(axis=1), size=look * 2 + 1)
    need = np.minimum(1.0, ceil / np.maximum(pk, 1e-9))
    g = uniform_filter1d(minimum_filter1d(need, size=int(rel * SR)), size=int(rel * SR) // 2)
    return x * np.minimum(g, need)[:, None]


def main():
    ep = sys.argv[1]
    base = os.path.join(ROOT, "build", ep)
    tl = json.load(open(os.path.join(base, "timeline.json"), encoding="utf-8"))
    L, SC = tl["lines"], {s["id"]: s for s in tl["scenes"]}
    N = int(round(tl["duration"] * SR)) + SR
    meter = pyln.Meter(SR)
    LS = lambda i: L[i]["start"]
    LE = lambda i: L[i]["end"]

    def wt(i, word):
        s = "".join(c[0] for c in L[i]["chars"])
        k = s.find(word)
        return L[i]["chars"][k][1] if k >= 0 else L[i]["start"]

    def add(bus, y, at, gain=1.0):
        a = int(round(at * SR))
        if a < 0:
            y, a = y[-a:], 0
        y = y[: max(0, N - a)]
        bus[a: a + len(y)] += y * gain

    # ── 旁白 ──
    vo = np.zeros((N, 2), dtype=np.float32)
    env = np.zeros(N // 480 + 2, dtype=np.float32)        # 旁白活動（每 10ms 一格）
    for lid, ln in L.items():
        y, sr = sf.read(os.path.join(base, "vo", lid + ".wav"), dtype="float32")
        assert sr == SR
        add(vo, st(y), ln["start"])
        env[max(0, int((ln["start"] - 0.28) * 100)): int((ln["end"] + 0.22) * 100)] = 1
    # 句間 1.3 秒內的空檔視為連續說話，避免配樂忽大忽小
    idx = np.where(env > 0)[0]
    for a, b2 in zip(idx[:-1], idx[1:]):
        if 1 < b2 - a <= 130:
            env[a:b2] = 1
    env = np.clip(sosfiltfilt(butter(2, 1.3, fs=100, output="sos"), env), 0, 1)
    duck = np.interp(np.arange(N) / SR, np.arange(len(env)) / 100, env).astype(np.float32)
    vo = filt(vo.T, "high", 70).T
    # 一點點空間感，讓合成語音不會太「乾」
    ir_n = int(0.5 * SR)
    ir = filt(nz(ir_n, 7) * np.exp(-np.arange(ir_n) / (0.11 * SR)), "band", [300, 5200])
    ir = np.concatenate([np.zeros(int(0.014 * SR), dtype=np.float32), ir / np.abs(ir).sum() * 9])
    wet = np.stack([fftconvolve(vo[:, 0], ir, mode="full")[:N], fftconvolve(vo[:, 1], ir[::1] * 0.96, mode="full")[:N]], axis=1).astype(np.float32)
    vo = vo + wet * 0.085
    vo_l = meter.integrated_loudness(vo[np.abs(vo).max(axis=1) > 1e-4])
    vo *= 10 ** ((-16.0 - vo_l) / 20)
    print(f"旁白響度 {vo_l:.1f} → -16.0 LUFS")

    # ── 配樂 ──
    mus = np.zeros((N, 2), dtype=np.float32)
    for m in tl["music"]:
        y = load_music(m["file"], m["src"], m["dur"])
        target, dgain = LEVELS.get(m["tag"], DEFAULT_LEVEL)
        loud = meter.integrated_loudness(y) if len(y) > SR else -20
        y *= 10 ** ((target - loud) / 20) * m.get("level", 1.0)
        fi, fo = int(m["fade_in"] * SR), int(m["fade_out"] * SR)
        if fi > 1:
            y[:fi] *= np.linspace(0, 1, fi)[:, None] ** 1.5
        if fo > 1:
            y[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
        a = int(round(m["at"] * SR))
        y = y[: N - a]
        d = duck[a: a + len(y)]
        y *= (1 - d * (1 - dgain))[:, None]
        mus[a: a + len(y)] += y
        print(f"配樂 {m['tag']:5s} {m['file']:26s} {loud:6.1f} → {target} LUFS，旁白時 ×{dgain}")

    # ── 音效 ──
    fx = np.zeros((N, 2), dtype=np.float32)
    B = tl["beats"]
    hit = lambda t, g=0.5, seed=0: add(fx, sfx_impact(1.0, seed), t - 0.012, g)
    who = lambda t, g=0.16, seed=0: add(fx, sfx_whoosh(0.7, seed), t - 0.42, g)

    def amb(fn, t0, t1, g, seed, fi=1.0, fo=1.0):
        dur = max(0.5, t1 - t0)
        y = wide(fn, dur, seed)
        y /= np.sqrt((y ** 2).mean()) + 1e-9
        n = len(y)
        e = np.ones(n, dtype=np.float32)
        a, b2 = min(n // 2, int(fi * SR)), min(n // 2, int(fo * SR))
        e[:a] = np.linspace(0, 1, a)
        e[-b2:] = np.linspace(1, 0, b2)
        a0 = max(0, int(round(t0 * SR)))
        y = y * e[:, None]
        y[: max(0, N - a0)] *= (1 - 0.55 * duck[a0: a0 + len(y)])[:, None]      # 旁白出現時環境音也退後
        add(fx, y, t0, g)

    for s in tl["scenes"]:                                   # 章節卡：重擊＋風聲
        if "card" in s:
            hit(s["start"] + 0.06, 0.42, 3)
            who(s["start"] + 0.1, 0.2, 5)
    cuts = {"hook": [LS("h3") - 0.18, LS("h4") - 0.14],
            "ch2": [LS(i) - 0.2 for i in ("b4", "b6", "b7", "b9", "b10", "b11")],
            "ch3": [LS(i) - 0.2 for i in ("c2", "c5", "c7", "c9", "c13")],
            "ch4": [LS(i) - 0.2 for i in ("d2", "d3", "d4", "d5", "d7", "d9", "d10")],
            "ch5": [LS(i) - 0.2 for i in ("e2", "e3", "e4", "e7", "e8", "e10")],
            "ch6": [LS(i) - 0.2 for i in ("f2", "f4", "f5", "f6")],
            "ch7": [LS(i) - 0.2 for i in ("g3", "g4", "g5", "g6", "g8")],
            "end": [LS("z5") - 0.2, LS("z6") - 0.25]}
    for k, (sid, ts) in enumerate(cuts.items()):
        for j, t in enumerate(ts):
            who(t, 0.11, k * 10 + j)
    # 開場：江水聲，末段火起
    amb(amb_water, 0.3, SC["hook"]["end"], 0.035, 11, 1.5, 0.3)
    tf = wt("h4", "一把大火")
    amb(amb_fire, tf, SC["hook"]["end"] + 0.1, 0.07, 12, 2.5, 0.08)
    # 片名
    for i in (48, 50, 52, 54):
        hit(B["montage"][i], 0.3, i)
    amb(amb_fire, B["montage"][48] - 0.5, SC["montage"]["end"], 0.06, 13, 0.6, 1.2)
    # 第二章
    hit(wt("b7", "追上") + 0.15, 0.8, 21)
    hit(wt("b9", "我就是") - 0.15, 0.55, 22)
    hit(wt("b9", "誰敢來") - 0.15, 0.55, 23)
    amb(amb_wind, LS("b6") - 0.2, LS("b7") - 0.2, 0.05, 24, 0.5, 0.5)
    # 第三章
    ts = tl["marks"]["slash"]
    add(fx, sfx_sword(31), ts - 0.16, 0.5)
    hit(ts, 0.75, 32)
    hit(wt("c11", "能打") - 0.2, 0.5, 33)
    # 第四章
    amb(amb_rain, LS("d2") - 0.2, LS("d3") - 0.2, 0.06, 41, 0.6, 0.6)
    hit(wt("d7", "用火燒") - 0.35, 0.5, 42)
    amb(amb_water, LS("d4") - 0.2, LS("d5") - 0.2, 0.035, 43, 0.5, 0.5)
    amb(amb_water, LS("d10") - 0.3, SC["ch4"]["end"], 0.04, 44, 0.5, 0.5)
    # 第五章
    tw = wt("e1", "颳起") - 0.4
    amb(amb_wind, tw, LS("e5") - 0.2, 0.055, 51, 1.2, 0.5)
    add(fx, sfx_torch(52), LS("e5") - 0.1, 0.35)
    hit(LS("e5") + 0.05, 0.45, 53)
    ig = tl["marks"]["ignite"]
    hit(ig, 1.0, 54)
    for i in (4, 8, 16, 20):
        hit(B["climax"][i], 0.5, 60 + i)
    amb(amb_fire, ig - 0.05, LS("e10") - 0.2, 0.085, 55, 0.3, 1.0)
    amb(amb_fire, LS("e10") - 0.4, SC["ch5"]["end"], 0.06, 56, 0.5, 1.0)
    hit(wt("e10", "全線崩潰") - 0.2, 0.6, 57)
    # 第六章
    amb(amb_rain, LS("f2") - 0.2, LS("f4") - 0.2, 0.07, 61, 0.6, 0.8)
    amb(amb_wind, LS("f2") - 0.2, LS("f4") - 0.2, 0.04, 62, 0.6, 0.8)
    # 第七章：蓋印
    tn = wt("g2", "小說") - 0.2
    for j, t in enumerate([tn + 0.1, tn + 0.3, tn + 0.5, wt("g4", "史書") - 0.2, wt("g8", "氣死") - 0.1] + [wt("g5", "通通沒有") - 0.2 + i * 0.22 for i in range(3)]):
        add(fx, sfx_stamp(70 + j), t + 0.1, 0.5)
    # 結語與片尾
    hit(wt("z1", "被擋") + 0.1, 0.6, 81)
    amb(amb_fire, LS("z6") - 0.25, SC["end"]["end"], 0.06, 82, 0.6, 0.4)
    hit(B["outro"][0], 0.9, 83)
    amb(amb_fire, B["outro"][0], SC["outro"]["end"], 0.04, 84, 0.3, 3.0)

    # ── 總線 ──
    mix = vo + mus + fx
    loud = meter.integrated_loudness(mix)
    mix *= 10 ** ((-14.0 - loud) / 20)
    mix = peak_limit(mix)
    mix = mix[: int(round(tl["duration"] * SR))]
    out = os.path.join(base, "mix.wav")
    sf.write(out, mix, SR, subtype="PCM_24")
    print(f"總響度 {loud:.1f} → {meter.integrated_loudness(mix):.1f} LUFS，峰值 {20 * np.log10(np.abs(mix).max()):.1f} dBFS，長度 {len(mix) / SR:.2f}s → {out}")
    # 另存各軌（檢查用）
    for name, b in (("vo", vo), ("music", mus), ("fx", fx)):
        sf.write(os.path.join(base, f"stem_{name}.wav"), b[: len(mix)] * 10 ** ((-14.0 - loud) / 20), SR, subtype="PCM_16")


if __name__ == "__main__":
    main()
