# 歷史動畫製作工具（第一集：赤壁之戰）

用程式產生的歷史解說動畫：水墨風場景、戰術地圖、剪影人物、火焰粒子，全部由 `engine/` 裡的程式逐幀畫出來；
旁白用開源語音模型合成，配樂使用可免費商用的音樂，畫面的切換與衝擊點對準配樂節拍（卡點）。

第一集《赤壁之戰》全長 11 分 21 秒、1920×1080、30fps、繁體中文旁白與字幕。

## 資料夾

| 路徑 | 內容 |
|---|---|
| `episodes/chibi/script.py` | 旁白稿（每一句一個代號；史料出處寫在檔頭）。可讀版在 `episodes/chibi/旁白稿.md` |
| `episodes/chibi/layout.py` | 場景排程與配樂編排：哪一段配樂放哪裡、哪個重拍對哪個畫面 |
| `episodes/chibi/meta.py` | YouTube 標題、說明、章節、標籤、配樂署名 |
| `engine/` | 動畫引擎（瀏覽器 Canvas）。`scenes/` 是各章的畫面，其餘是共用元件（地圖、戰船、人物、火焰、文字…） |
| `tools/` | 製作流程的各個步驟（見下） |
| `music/CREDITS.md` | 配樂授權與署名（**上傳時說明欄必須保留署名**） |
| `build/`、`output/` | 中間檔與成品（不進版本庫） |

## 製作流程

需要：Node.js、Playwright（Chromium）、ffmpeg、Python 3.12；第一次先 `npm install` 取得字型。
Python 套件：`qwen-tts sherpa-onnx soundfile librosa scipy pyloudnorm pypinyin opencc-python-reimplemented`。
語音模型放在 `/opt/models/`（或用環境變數 `QWEN_TTS_DIR`、`SENSEVOICE_DIR` 指定）：
`Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice`（配音）與 `csukuangfj/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17`（回驗），都在 Hugging Face。
配樂由 `tools/fetch_music.sh` 從 ncs.io、scottbuckley.com.au、incompetech.com 下載。

```bash
tools/fetch_music.sh                      # 下載配樂到 build/music/
python tools/tts.py chibi                 # 逐句配音；每句配完用語音辨識回驗，唸錯自動重配
python tools/vo.py chibi                  # 裁靜音、統一音量、取得每個字的時間
python tools/timeline.py chibi            # 排時間軸（旁白＋配樂節拍）→ build/chibi/timeline.json
python tools/mix.py chibi                 # 混音（旁白、配樂自動避讓、合成音效）→ build/chibi/mix.wav
python tools/check_mix.py chibi           # 客觀檢查：卡點對位、旁白在配樂下是否仍清楚
python tools/qc_frames.py chibi build/chibi/qc   # 渲染前的畫面檢查：字幕聯絡表（目視）＋黑邊自動偵測
tools/render_scenes.sh chibi 4            # 逐幀渲染各場景（4 個程序平行）
tools/assemble.sh chibi 赤壁之戰           # 串接＋配音軌 → output/赤壁之戰.mp4（會逐段核對幀數）
tools/qc.sh output/赤壁之戰.mp4            # 成品檢查：規格、黑畫面、長時間靜止、靜音、響度、總覽圖
node tools/thumb.cjs chibi output/赤壁之戰_縮圖.jpg
python tools/export.py chibi              # 字幕 SRT、YouTube 上傳資料
```

修改畫面時，可以只看幾張靜態幀：`node tools/render.cjs still chibi build/chibi/stills $(python tools/t.py chibi e5+0.5 ignite+3)`。

改動只影響某一章的後半時，不必整章重渲染：`python tools/retail.py chibi ch4 398.8` 會保留該章 398.8 秒之前的畫面（不重新編碼），
只重渲染之後的部分；`assemble.sh` 會自動採用。整章重渲染後記得刪掉 `build/chibi/seg/` 裡該章舊的 `_head`、`_tail` 檔。

## 成品大小

`assemble.sh` 的第三個參數是 CRF，預設 21：《赤壁之戰》全片約 280 MiB（3.4 Mbps）。
在雲端環境把成品傳給使用者有檔案大小上限——實測 279 MiB 傳得出去、439 MiB 不行——所以預設值取在上限之內。
CRF 21 和 CRF 18（613 MiB）在夜空漸層、黃昏漸層、火海、片尾暗部這些最吃位元率的畫面做過原尺寸並排比較，目視沒有差別；
YouTube 上傳後還會再轉檔一次，所以不需要更大的檔案。

## 畫面檢查時要看什麼

`qc_frames.py` 的聯絡表是每條字幕各一張。逐張確認：

- 字卡、說明籤、地圖上的地名有沒有被字幕擋住，或彼此重疊；
- 推近鏡頭時，固定在地圖上的標示有沒有被畫面邊緣切掉一半；
- 淺色字有沒有壓在淺色背景（地圖、火光、月亮）上而看不清楚；
- 字卡是不是出現得太晚，鏡頭一切就沒了（把出現時間掛在更早的詞上）；
- 引文一律對原典逐字核對，出處寫清楚是正文還是注。

## 幾個設計重點

- **動畫是時間的純函數**：同一個時間永遠畫出同一幀（粒子也是），所以可以任意分段、平行渲染，改一章只要重渲染那一章。
- **畫面跟著旁白走**：每句配音都有逐字時間，畫面事件寫成「唸到某個詞的時候」，重配音不必重調動畫。
- **卡點**：配樂的拍點是量出來的固定值（寫在 `layout.py`），開場蒙太奇、火攻高潮、片尾直接掛在拍點上。
- **史實**：以《三國志》與裴松之注、《資治通鑑》為準；《三國演義》的情節只在第七章作為對照。

## 授權提醒

- 配樂：見 `music/CREDITS.md`。其中〈Royalty〉（NCS）只開放個人或小團隊的創作者頻道免費使用。
- 旁白：Qwen3-TTS（Apache-2.0）合成語音。字型皆為 SIL Open Font License。
