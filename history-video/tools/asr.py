# -*- coding: utf-8 -*-
"""用語音辨識（SenseVoice）把配音轉回文字，和原稿逐字比對，並取得每個字的時間。

我沒辦法「聽」配音，所以用這個方式客觀檢查：有沒有漏字、多字、唸錯音。
比對分兩層：字不同但讀音相同（辨識器選了同音字，不算錯）／讀音不同（要人工看）。
"""
import os
import re
import sys
import difflib
import numpy as np
import soundfile as sf

# 語音辨識模型（Hugging Face: csukuangfj/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17）的資料夾
SENSEVOICE_DIR = os.environ.get("SENSEVOICE_DIR", "/opt/models/sensevoice")
_rec = None
_cc = None


def recognizer():
    global _rec
    if _rec is None:
        import sherpa_onnx
        _rec = sherpa_onnx.OfflineRecognizer.from_sense_voice(
            model=os.path.join(SENSEVOICE_DIR, "model.int8.onnx"),
            tokens=os.path.join(SENSEVOICE_DIR, "tokens.txt"),
            num_threads=2, use_itn=False, language="zh")
    return _rec


def t2s(text):
    global _cc
    if _cc is None:
        from opencc import OpenCC
        _cc = OpenCC("t2s")
    return _cc.convert(text)


def hanzi(text):
    """只留漢字與數字（去標點），轉簡體。"""
    return "".join(re.findall(r"[一-鿿〇0-9A-Za-z]", t2s(text))).replace("〇", "零")


def transcribe(wav_path):
    y, sr = sf.read(wav_path, dtype="float32")
    if y.ndim > 1:
        y = y.mean(axis=1)
    rec = recognizer()
    st = rec.create_stream()
    st.accept_waveform(sr, y)
    rec.decode_stream(st)
    r = st.result
    toks = [t for t in r.tokens]
    times = list(r.timestamps)
    return r.text, toks, times, len(y) / sr


def pinyin(chars, tone=True):
    from pypinyin import lazy_pinyin, Style
    return lazy_pinyin(chars, style=Style.TONE3 if tone else Style.NORMAL, neutral_tone_with_five=True)


def compare(ref_text, hyp_text):
    """回傳 (字級差異列表, 讀音級差異列表)。"""
    ref, hyp = hanzi(ref_text), hanzi(hyp_text)
    sm = difflib.SequenceMatcher(None, ref, hyp, autojunk=False)
    char_diffs, sound_diffs = [], []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal":
            continue
        a, b = ref[i1:i2], hyp[j1:j2]
        char_diffs.append((op, a, b))
        pa, pb = pinyin(a, tone=False), pinyin(b, tone=False)
        if pa != pb:
            sound_diffs.append((op, a, b, " ".join(pinyin(a)), " ".join(pinyin(b))))
    return char_diffs, sound_diffs


def silence_profile(wav_path, thr_db=-42.0, hop=0.01):
    """回傳 (開頭靜音, 結尾靜音, 內部停頓列表[(起,長)])，單位秒。"""
    y, sr = sf.read(wav_path, dtype="float32")
    if y.ndim > 1:
        y = y.mean(axis=1)
    n = int(sr * hop)
    frames = len(y) // n
    rms = np.sqrt((y[: frames * n].reshape(frames, n) ** 2).mean(axis=1) + 1e-12)
    db = 20 * np.log10(rms + 1e-9)
    voiced = db > thr_db
    if not voiced.any():
        return len(y) / sr, 0.0, []
    idx = np.where(voiced)[0]
    lead, tail = idx[0] * hop, (frames - 1 - idx[-1]) * hop
    pauses, start = [], None
    for i in range(idx[0], idx[-1] + 1):
        if not voiced[i] and start is None:
            start = i
        elif voiced[i] and start is not None:
            if (i - start) * hop >= 0.18:
                pauses.append((round(start * hop, 2), round((i - start) * hop, 2)))
            start = None
    return round(lead, 2), round(tail, 2), pauses


if __name__ == "__main__":
    # 用法: asr.py <wav> [原稿文字]
    wav = sys.argv[1]
    text, toks, times, dur = transcribe(wav)
    print("辨識:", text, f"({dur:.2f}s)")
    print("靜音:", silence_profile(wav))
    if len(sys.argv) > 2:
        cd, sd = compare(sys.argv[2], text)
        print("字差異:", cd)
        print("音差異:", sd)
