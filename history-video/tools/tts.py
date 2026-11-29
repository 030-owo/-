# -*- coding: utf-8 -*-
"""逐句產生旁白配音（Qwen3-TTS 開源模型，Apache-2.0，男聲 Uncle_Fu），並自動回驗。

用法:  tts.py <episode>  [--shard i/n] [--only id1,id2] [--force]
輸出:  build/<episode>/tts/<id>.wav  與  <id>.json（時長、辨識結果、差異）

每句配完會用語音辨識轉回文字比對；若漏字、多字或讀音不符，換亂數種子重配（最多 4 次），
留下差異最小的一版，並把仍有疑慮的句子列在報告裡。
"""
import os
import re
import sys
import json
import time
import hashlib
import importlib.util

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import asr  # noqa: E402

# 語音模型（Hugging Face: Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice，Apache-2.0）的資料夾
MODEL_DIR = os.environ.get("QWEN_TTS_DIR", "/opt/models/qwen3-tts-0.6b-cv")
SPEAKER = "Uncle_Fu"
MAX_TRIES = 4


def load_script(episode):
    path = os.path.join(ROOT, "episodes", episode, "script.py")
    spec = importlib.util.spec_from_file_location("script", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def tts_text(line):
    """送進語音引擎的文字：轉簡體、去引號書名號、數字〇改零。"""
    if line.get("tts"):
        return line["tts"]
    s = asr.t2s(line["text"]).replace("〇", "零")
    for ch in "「」『』《》“”\"":
        s = s.replace(ch, "")
    # OpenCC 不會把助詞「著」轉成「着」，語音引擎可能唸成 zhù；先保護真正讀 zhù 的詞再全部替換
    keep = ["著名", "著作", "顯著", "显著", "卓著", "土著", "著稱", "著称", "名著", "巨著", "編著", "编著"]
    for i, w in enumerate(keep):
        s = s.replace(w, f"\x00{i}\x00")
    s = s.replace("著", "着")
    for i, w in enumerate(keep):
        s = s.replace(f"\x00{i}\x00", w)
    return s.replace("——", "，")


def readings(ch):
    from pypinyin import pinyin, Style
    return set(pinyin(ch, style=Style.NORMAL, heteronym=True)[0])


def fuzzy(p):
    """把語音辨識常混淆的音歸併（前後鼻音、平翹舌、n/l），避免誤判。"""
    p = re.sub(r"^zh", "z", p)
    p = re.sub(r"^ch", "c", p)
    p = re.sub(r"^sh", "s", p)
    p = re.sub(r"^l", "n", p)
    p = re.sub(r"ng$", "n", p)
    return p


def judge(ref_text, hyp_text):
    """回傳 (嚴重問題數, 輕微問題數, 說明列表)。"""
    import difflib
    ref, hyp = asr.hanzi(ref_text), asr.hanzi(hyp_text)
    hard = soft = 0
    notes = []
    sm = difflib.SequenceMatcher(None, ref, hyp, autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal":
            continue
        a, b = ref[i1:i2], hyp[j1:j2]
        if len(a) != len(b):
            hard += abs(len(a) - len(b)) + min(len(a), len(b))
            notes.append(f"長度不符 原[{a}] 聽[{b}]")
            continue
        for x, y in zip(a, b):
            rx, ry = readings(x), readings(y)
            if rx & ry:
                continue  # 同音字，辨識器選字不同而已
            if {fuzzy(p) for p in rx} & {fuzzy(p) for p in ry}:
                soft += 1
                notes.append(f"近音 原[{x}] 聽[{y}]")
            else:
                hard += 1
                notes.append(f"異音 原[{x}:{'/'.join(sorted(rx))}] 聽[{y}:{'/'.join(sorted(ry))}]")
    return hard, soft, notes


def main():
    episode = sys.argv[1]
    args = sys.argv[2:]
    shard = (0, 1)
    only = None
    force = "--force" in args
    for i, a in enumerate(args):
        if a == "--shard":
            x, n = args[i + 1].split("/")
            shard = (int(x), int(n))
        if a == "--only":
            only = set(args[i + 1].split(","))
    out_dir = os.path.join(ROOT, "build", episode, "tts")
    os.makedirs(out_dir, exist_ok=True)

    lines = [ln for _, ln in load_script(episode).all_lines()]
    todo = []
    for k, ln in enumerate(lines):
        if only and ln["id"] not in only:
            continue
        if not only and k % shard[1] != shard[0]:
            continue
        text = tts_text(ln)
        h = hashlib.sha1((SPEAKER + "|" + text).encode()).hexdigest()[:12]
        meta_p = os.path.join(out_dir, ln["id"] + ".json")
        if not force and os.path.exists(meta_p):
            try:
                if json.load(open(meta_p, encoding="utf-8")).get("hash") == h:
                    continue
            except Exception:
                pass
        todo.append((ln, text, h))
    print(f"[tts] shard {shard} 待配 {len(todo)} 句", flush=True)
    if not todo:
        return

    import torch
    import soundfile as sf
    torch.set_num_threads(int(os.environ.get("TTS_THREADS", "2")))
    from qwen_tts import Qwen3TTSModel
    model = Qwen3TTSModel.from_pretrained(MODEL_DIR, device_map="cpu", dtype=torch.float32)

    t_all = time.time()
    for ln, text, h in todo:
        best = None
        for attempt in range(MAX_TRIES):
            seed = int(hashlib.sha1((ln["id"] + str(attempt)).encode()).hexdigest()[:8], 16) % (2 ** 31)
            torch.manual_seed(seed)
            t0 = time.time()
            wavs, sr = model.generate_custom_voice(text=text, language="Chinese", speaker=SPEAKER)
            gen_s = time.time() - t0
            tmp = os.path.join(out_dir, f"{ln['id']}.try{attempt}.wav")
            sf.write(tmp, wavs[0], sr)
            hyp, toks, times, dur = asr.transcribe(tmp)
            hard, soft, notes = judge(text, hyp)
            n_hanzi = len(asr.hanzi(text))
            rate = n_hanzi / max(dur, 0.1)
            # 語速異常（疑似卡住或吞字）也算問題
            if rate < 1.6 or rate > 6.5:
                hard += 3
                notes.append(f"語速異常 {rate:.2f} 字/秒")
            cand = dict(attempt=attempt, seed=seed, hard=hard, soft=soft, notes=notes, hyp=hyp,
                        dur=round(dur, 3), gen_s=round(gen_s, 1), tmp=tmp)
            if best is None or (hard, soft) < (best["hard"], best["soft"]):
                best = cand
            print(f"[tts] {ln['id']} 第{attempt + 1}次 {dur:.2f}s 生成{gen_s:.0f}s 嚴重{hard} 輕微{soft} {notes}", flush=True)
            if hard == 0:
                break
        final = os.path.join(out_dir, ln["id"] + ".wav")
        os.replace(best["tmp"], final)
        for attempt in range(MAX_TRIES):
            tmp = os.path.join(out_dir, f"{ln['id']}.try{attempt}.wav")
            if os.path.exists(tmp):
                os.remove(tmp)
        meta = dict(id=ln["id"], hash=h, text=ln["text"], tts=text, speaker=SPEAKER,
                    seed=best["seed"], tries=best["attempt"] + 1, dur=best["dur"],
                    hyp=best["hyp"], hard=best["hard"], soft=best["soft"], notes=best["notes"])
        json.dump(meta, open(os.path.join(out_dir, ln["id"] + ".json"), "w", encoding="utf-8"),
                  ensure_ascii=False, indent=1)
    print(f"[tts] shard {shard} 完成，用時 {time.time() - t_all:.0f}s", flush=True)


if __name__ == "__main__":
    main()
