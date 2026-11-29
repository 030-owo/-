# -*- coding: utf-8 -*-
"""赤壁之戰：上傳 YouTube 用的文字資料（由 tools/export.py 讀取）。"""

TITLE = "赤壁之戰"

TITLES = [
    "赤壁之戰：號稱八十萬的曹軍，為何一夜潰敗？｜正史和《三國演義》差很大",
    "【三國】一把火燒出三分天下｜赤壁之戰動畫全解析（草船借箭、借東風是真的嗎？）",
    "赤壁之戰（正史版）｜曹操、周瑜、諸葛亮，誰才是真正的主角？",
]

# (場景代號, 章節名稱)
CHAPTERS = [
    ("hook", "開場｜長江上的艦隊"),
    ("ch1", "第一章　北方之主"),
    ("ch2", "第二章　長坂坡"),
    ("ch3", "第三章　戰，還是降"),
    ("ch4", "第四章　隔江對峙"),
    ("ch5", "第五章　火燒赤壁"),
    ("ch6", "第六章　華容道"),
    ("ch7", "第七章　演義與正史"),
    ("end", "終章　三分天下"),
]

MUSIC_CREDITS = """
Song: Egzod, Maestro Chives, Neoni - Royalty [NCS Release]
Music provided by NoCopyrightSounds
Free Download/Stream: https://ncs.io/Royalty

"Juggernaut", "Uprising", "Desperation", "Titan" by Scott Buckley – released under CC-BY 4.0. www.scottbuckley.com.au

"Crusade", "Mountain Emperor", "Five Armies", "Shenyang" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

（以上配樂皆經剪輯片段，並配合旁白調整音量）
"""

DESCRIPTION = """
公元 208 年冬天，剛統一北方的曹操率大軍南下，眼看就要拿下整個天下，卻在長江邊被一把火燒得潰不成軍。

這支影片用動畫帶你走一遍赤壁之戰：從曹操南征、長坂坡之敗、孫劉結盟，到黃蓋詐降、火燒連環船、曹操敗走華容道。
最後再對照正史《三國志》與小說《三國演義》——草船借箭、借東風、苦肉計、華容道放曹，哪些是真的，哪些是後人編的？

⏱ 章節
{chapters}

📚 史料依據
陳壽《三國志》（武帝紀、先主傳、吳主傳、周瑜傳、魯肅傳、諸葛亮傳、張飛傳、趙雲傳、郭嘉傳）
裴松之注所引《江表傳》《山陽公載記》《魏略》
司馬光《資治通鑑》卷六十五
※ 片中兵力為史書記載或當事人的估算（曹軍「八十萬」是曹操信中的自稱）；地圖上的勢力範圍與行軍路線為示意。

🎵 配樂
{credits}

#赤壁之戰 #三國 #歷史
"""

TAGS = ["赤壁之戰", "三國", "三國志", "三國演義", "曹操", "周瑜", "諸葛亮", "孫權", "劉備", "黃蓋", "魯肅", "長坂坡", "火燒赤壁",
        "草船借箭", "借東風", "華容道", "歷史", "中國歷史", "歷史動畫", "歷史故事", "戰役解說"]

UPLOAD_NOTES = """
・縮圖：使用「赤壁之戰_縮圖.jpg」（1280×720）。
・類別：教育；影片語言：中文（台灣）；「為兒童打造」選「否」。
・字幕：影片畫面已內嵌字幕。另附「赤壁之戰_字幕.srt」，上傳後可讓 YouTube 搜尋與自動翻譯讀到內容（要不要上傳都可以）。
・片尾畫面：最後約 20 秒的畫面右半邊是留白的，可以在 YouTube Studio 加上「訂閱」與「推薦影片」元素。
・配樂署名：說明欄裡「🎵 配樂」那一段請完整保留，這是免費使用這些音樂的條件。
　其中〈Royalty〉依 NCS 的規定，只開放「個人或小團隊的創作者頻道」免費使用；如果頻道是公司或品牌的宣傳頻道，要另外向 NCS 取得授權。
・「變造或合成內容（AI）」欄位：本片是動畫，旁白是 AI 合成語音。YouTube 的揭露規定針對的是「看起來像真的」的內容，
　動畫一般不在此列；若不確定，勾選揭露也不會影響觸及或收益（依 YouTube 官方說明），請依實際情況填寫。
"""
