# 配樂授權與署名（赤壁之戰）

影片使用的配樂都是「可免費用於可營利的 YouTube 影片」的音樂，條件是**在影片說明欄署名**。
音檔本身沒有放進這個資料夾（`tools/fetch_music.sh` 會從原作者網站下載到 `build/music/`）。

| 用在哪裡 | 曲目 | 作者 | 授權 | 來源 |
|---|---|---|---|---|
| 開場鉤子、卡點蒙太奇、片名、片尾 | Royalty（純音樂版） | Egzod, Maestro Chives, Neoni | NCS 使用政策（獨立創作者可免費使用並營利，需署名） | https://ncs.io/Royalty |
| 第一章 | Crusade | Kevin MacLeod | CC BY 4.0 | https://incompetech.com |
| 第二章 | Juggernaut | Scott Buckley | CC BY 4.0 | https://www.scottbuckley.com.au/library/juggernaut/ |
| 第三章 | Uprising | Scott Buckley | CC BY 4.0 | https://www.scottbuckley.com.au/library/uprising/ |
| 第四章、第五章「擂鼓大進」 | Mountain Emperor | Kevin MacLeod | CC BY 4.0 | https://incompetech.com |
| 第五章（火攻高潮） | Five Armies | Kevin MacLeod | CC BY 4.0 | https://incompetech.com |
| 第六章 | Desperation | Scott Buckley | CC BY 4.0 | https://www.scottbuckley.com.au/library/desperation/ |
| 第七章 | Shenyang | Kevin MacLeod | CC BY 4.0 | https://incompetech.com |
| 結語 | Titan | Scott Buckley | CC BY 4.0 | https://www.scottbuckley.com.au/library/titan/ |

所有曲目都只做了「擷取片段、淡入淡出、配合旁白調整音量」，沒有變速、變調或重新混編。

## 使用條件摘要

- **NCS（Royalty）**：依 NCS 官方使用政策（https://ncs.io/usage-policy ，2026 年 11 月查閱），個人或小團隊的創作者可在 YouTube 等平台的自製影片中免費使用，
  平台廣告收益可以保留，條件是在說明欄貼上署名文字。**公司或品牌的宣傳內容、付費廣告、贊助影片不在免費範圍內，需另外向 NCS 取得授權。**
  除了剪輯長度以外不得改編；不得單獨上傳音樂本身。
- **CC BY 4.0（Scott Buckley、Kevin MacLeod）**：可商用、可改編，條件是署名並註明有無修改。Scott Buckley 特別要求 YouTube 影片要把署名放在說明欄。

## 貼在 YouTube 說明欄的署名文字

```
Song: Egzod, Maestro Chives, Neoni - Royalty [NCS Release]
Music provided by NoCopyrightSounds
Free Download/Stream: https://ncs.io/Royalty

"Juggernaut", "Uprising", "Desperation", "Titan" by Scott Buckley – released under CC-BY 4.0. www.scottbuckley.com.au

"Crusade", "Mountain Emperor", "Five Armies", "Shenyang" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

（以上配樂皆經剪輯片段並配合旁白調整音量）
```

## 旁白與音效

- 旁白：開源語音模型 Qwen3-TTS（Apache-2.0）的內建聲音 Uncle_Fu，在本機合成。
- 音效（重擊、風、雨、火、水、刀、印章）：全部以程式合成（`tools/mix.py`），沒有使用外部音效檔。
- 字型：Yuji Boku、Yuji Syuku、LXGW WenKai TC、Noto Serif TC、Noto Sans TC（皆為 SIL Open Font License）。
