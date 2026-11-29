# -*- coding: utf-8 -*-
"""赤壁之戰：場景排程與配樂編排。由 tools/timeline.py 呼叫 build(b)。

卡點做法：配樂的拍點是實際量測出來的固定值（見下方常數），開場蒙太奇、火攻高潮、片尾
都直接以「配樂的某個重拍 = 影片的某個時間點」來對位，畫面事件再掛在拍點上。
配樂授權與署名見 music/CREDITS.md。
"""

CH_CARD = 3.0        # 章節卡長度（秒）
TAIL = 0.5           # 每章最後一句唸完後的停留

# ── 量測到的配樂節拍（秒，指該音檔內的時間） ──
ROY = "royalty_instrumental.mp3"   # Egzod, Maestro Chives, Neoni - Royalty [NCS Release]（純音樂版），160 BPM
ROY_BEAT = 0.375                   # 一拍；一小節 8 拍 = 3 秒
ROY_DROP1 = 96.05                  # 第一個高潮段的第一拍（之前約 1.8 秒低頻全收，像吸一口氣）
ROY_DROP2 = 192.05                 # 第二個高潮段的第一拍
FA = "km_five_armies.mp3"          # Kevin MacLeod - Five Armies，114 BPM
FA_BEAT = 0.5263
FA_HIT = 110.07                    # 最強段落開始的重音
FA_END = 148.0                     # 最後一個和弦
UP = "sb_uprising.mp3"             # Scott Buckley - Uprising
UP_TURN = 125.76                   # 由陰暗轉為激昂的那一刻


def build(b):
    S = {sc["id"]: [ln["id"] for ln in sc["lines"]] for sc in b.script.SCENES}
    span = lambda ids: sum(b.src[i]["dur"] + b.src[i]["gap"] for i in ids)
    t = 0.0

    def chapter(sid, ids, t, card=CH_CARD, tail=TAIL, **kw):
        start = t
        t += card
        for lid in ids:
            t = b.say(lid, t)
        end = t + tail
        b.scene(sid, start, end, card=card, **kw)
        return start, end

    def music(file, src, at, dur, level=1.0, fi=1.2, fo=1.5, duck=True, tag=""):
        b.music.append(dict(file=file, src=round(max(0.0, src), 3), at=round(at, 3), dur=round(dur, 3), level=level, fade_in=fi, fade_out=fo, duck=duck, tag=tag))

    # ── 開場：夜江上的艦隊（旁白鉤子）→ 卡點蒙太奇 → 片名 ──
    t = 1.3
    for lid in S["hook"]:
        t = b.say(lid, t)
    m0 = t + 0.15                                    # 這一刻 = 配樂第一個高潮段的第一拍
    b.scene("hook", 0.0, m0, tin="fade", tout="cut")
    b.marks["montage"] = m0
    b.beats["montage"] = [round(m0 + i * ROY_BEAT, 4) for i in range(64 + 1)]
    title_hold = 4.5
    t = m0 + 64 * ROY_BEAT + title_hold
    b.scene("montage", m0, t, tin="cut", tout="ink")
    music(ROY, ROY_DROP1 - m0, 0.0, t + 0.4, level=1.0, fi=0.6, fo=2.2, tag="開場")

    # ── 第一、二章 ──
    s, t = chapter("ch1", S["ch1"], t)
    music("km_crusade.mp3", 1.0, s + 0.2, t - s + 0.6, tag="第一章")
    s, t = chapter("ch2", S["ch2"], t)
    music("sb_juggernaut.mp3", 104.0, s + 0.2, t - s + 0.6, tag="第二章")

    # ── 第三章：讓〈Uprising〉轉為激昂的那一刻落在「孫權一刀砍下」 ──
    s = t
    tt = s + CH_CARD + span(["c%d" % i for i in range(1, 12)])    # c12 開始的時間
    c12 = b.src["c12"]
    words = "".join(c[0] for c in c12["chars"])
    k = words.find("一刀")
    slash = tt + (c12["chars"][k][1] if k >= 0 else c12["dur"] * 0.4) + 0.12
    s, t = chapter("ch3", S["ch3"], t)
    b.marks["slash"] = slash
    music(UP, UP_TURN - (slash - (s + 0.2)), s + 0.2, t - s + 0.6, tag="第三章")

    # ── 第四章 ──
    s, t = chapter("ch4", S["ch4"], t)
    music("km_mountain_emperor.mp3", 0.3, s + 0.2, t - s + 0.3, level=0.9, tag="第四章")

    # ── 第五章：火燒赤壁。「點火！」→ 屏息 → 配樂最強段的重音上火船齊燃（無旁白的卡點段）→ 旁白回來 ──
    s = t
    t += CH_CARD
    for lid in ("e1", "e2", "e3", "e4", "e5"):
        t = b.say(lid, t)
    c0 = t + 0.05
    ignite = c0 + 1.5                                 # 屏息 1.5 秒
    tail = span(["e6", "e7", "e8", "e9"]) - b.src["e9"]["gap"]
    beats = min((24, 28, 32), key=lambda n: abs(n * FA_BEAT + tail - (FA_END - FA_HIT - 0.4)))
    c1 = ignite + beats * FA_BEAT
    b.marks.update(climax=c0, ignite=ignite, climax_end=c1)
    b.beats["climax"] = [round(ignite + i * FA_BEAT, 4) for i in range(beats + 1)]
    t = c1
    for lid in ("e6", "e7", "e8", "e9"):
        t = b.say(lid, t)
    fa_stop = ignite + (FA_END - FA_HIT) + 4.0        # 曲終後留尾音
    music(FA, FA_HIT - (ignite - (s + 0.2)), s + 0.2, fa_stop - s - 0.2, level=1.0, fo=0.3, tag="第五章")
    drums = t - 0.5
    t = b.say("e10", t)
    b.scene("ch5", s, t + TAIL, card=CH_CARD)
    t += TAIL
    music("km_mountain_emperor.mp3", 96.0, drums, t - drums + 0.4, level=1.0, fi=0.5, fo=1.2, tag="擂鼓大進")

    # ── 第六、七章 ──
    s, t = chapter("ch6", S["ch6"], t)
    music("sb_desperation.mp3", 0.5, s + 0.2, t - s + 0.6, level=1.1, tag="第六章")
    s, t = chapter("ch7", S["ch7"], t)
    music("km_shenyang.mp3", 0.0, s + 0.2, t - s + 0.6, level=0.85, tag="第七章")

    # ── 結語：〈Titan〉的最後一個長音落在最後一句之後；接片尾的第二個高潮段 ──
    s = t
    t += 1.2
    for lid in ("z1", "z2", "z3", "z4", "z5", "z6"):
        t = b.say(lid, t)
    z6_end = t - b.src["z6"]["gap"]
    o0 = z6_end + 1.1                                 # 屏息之後，片尾的重拍
    b.scene("end", s, o0, tout="cut")
    music("sb_titan.mp3", 164.5 - (z6_end - (s + 0.2)), s + 0.2, z6_end - s + 3.0, fo=2.6, tag="結語")
    b.marks["outro"] = o0
    b.beats["outro"] = [round(o0 + i * ROY_BEAT, 4) for i in range(64 + 1)]
    b.say("z7", o0 + 8 * ROY_BEAT)
    outro_len = 64 * ROY_BEAT + 5.5
    b.scene("outro", o0, o0 + outro_len, tin="cut", tout="fade", dout=2.0)
    music(ROY, ROY_DROP2, o0, outro_len + 0.3, level=1.0, fi=0.02, fo=3.0, tag="片尾")
