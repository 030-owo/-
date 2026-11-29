'use strict';
/* 主程式：載入時間軸與字型、依時間調度場景、疊上轉場／字幕／暗角／顆粒，並提供逐幀輸出介面。 */

let TL = null;              // 時間軸（build/<ep>/timeline.json）
const canvas = document.getElementById('c');
const CTX = canvas.getContext('2d');

/* ── 時間軸查詢 ── */
const L = (id) => { const l = TL.lines[id]; if (!l) throw new Error('時間軸沒有這一句: ' + id); return l; };
const LS = (id) => L(id).start;
const LE = (id) => L(id).end;
const M = (name) => { const m = TL.marks[name]; if (m === undefined) throw new Error('時間軸沒有這個標記: ' + name); return m; };
/* 某句旁白唸到某個詞的時間（依逐字時間），讓畫面事件精準對上旁白 */
function wordTime(id, word, which = 0) {
  const l = L(id), s = l.chars.map((c) => c[0]).join('');
  let idx = -1;
  for (let k = 0; k <= which; k++) idx = s.indexOf(word, idx + 1);
  if (idx < 0) { console.log('wordTime 找不到', id, word); return l.start; }
  return l.chars[idx][1];
}
/* 節拍查詢：回傳 {i 第幾拍, since 距離上一拍的秒數, phase 拍內進度} */
function beatAt(name, t) {
  const b = TL.beats[name];
  if (!b || t < b[0]) return { i: -1, since: -1, phase: 0, t0: b ? b[0] : 0 };
  let lo = 0, hi = b.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (b[m] <= t) lo = m; else hi = m - 1; }
  const nx = b[Math.min(lo + 1, b.length - 1)];
  return { i: lo, since: t - b[lo], phase: nx > b[lo] ? (t - b[lo]) / (nx - b[lo]) : 0, t0: b[lo] };
}
const beatT = (name, i) => { const b = TL.beats[name]; return b[clamp(i, 0, b.length - 1)]; };

function sceneAt(t) {
  for (const s of TL.scenes) if (t >= s.start && t < s.end) return s;
  return TL.scenes[TL.scenes.length - 1];
}
function subtitleAt(t) {
  const subs = TL.subs; let lo = 0, hi = subs.length - 1, ans = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (subs[m].start <= t) { ans = m; lo = m + 1; } else hi = m - 1; }
  return ans >= 0 && t < subs[ans].end ? subs[ans] : null;
}

/* ── 墨暈轉場：p=0 沒有墨，p=1 全黑；墨從一側漫過畫面 ── */
const INK_W = 384, INK_H = 216;
let _inkBase = null, _inkCanvas = null;
function drawInkWipe(ctx, p, dir = 1) {
  if (p <= 0) return;
  if (p >= 1) { ctx.fillStyle = '#0a0807'; ctx.fillRect(0, 0, W, H); return; }
  if (!_inkBase) {
    _inkBase = new Float32Array(INK_W * INK_H);
    for (let y = 0, i = 0; y < INK_H; y++) for (let x = 0; x < INK_W; x++, i++) _inkBase[i] = fbm2(x / 46, y / 46, 5, 4242) * 0.55 + (x / INK_W) * 0.45;
    _inkCanvas = makeCanvas(INK_W, INK_H);
  }
  const g = ctxOf(_inkCanvas), img = g.createImageData(INK_W, INK_H), d = img.data;
  const th = lerp(-0.12, 1.12, p);
  for (let y = 0, i = 0, j = 0; y < INK_H; y++) for (let x = 0; x < INK_W; x++, i++, j += 4) {
    const v = dir > 0 ? _inkBase[i] : _inkBase[y * INK_W + (INK_W - 1 - x)];
    d[j] = 10; d[j + 1] = 8; d[j + 2] = 7; d[j + 3] = clamp((th - v) / 0.1) * 255;
  }
  g.putImageData(img, 0, 0);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(_inkCanvas, 0, 0, W, H); ctx.restore();
}

/* ── 畫一幀 ── */
function renderFrame(f) {
  const t = f / FPS, ctx = CTX;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const sc = sceneAt(t), def = SCENES[sc.id];
  ctx.save();
  if (def) def.draw(ctx, t, sc); else { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#fff'; ctx.font = '60px sans-serif'; ctx.fillText('場景未完成: ' + sc.id, 80, 140); }
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  // 轉場
  const tin = sc.tin || 'ink', tout = sc.tout || 'ink', idx = TL.scenes.indexOf(sc);
  const din = sc.din ?? 0.6, dout = sc.dout ?? 0.5;
  const pin = 1 - (t - sc.start) / din, pout = 1 - (sc.end - t) / dout;
  if (tin === 'ink' && pin > 0) drawInkWipe(ctx, ease.io2(clamp(pin)), idx % 2 ? 1 : -1);
  if (tout === 'ink' && pout > 0) drawInkWipe(ctx, ease.io2(clamp(pout)), idx % 2 ? -1 : 1);
  if (tin === 'fade' && pin > 0) { ctx.fillStyle = `rgba(0,0,0,${clamp(pin)})`; ctx.fillRect(0, 0, W, H); }
  if (tout === 'fade' && pout > 0) { ctx.fillStyle = `rgba(0,0,0,${clamp(pout)})`; ctx.fillRect(0, 0, W, H); }
  if (tin === 'white' && pin > 0) drawFlash(ctx, clamp(pin));
  if (tout === 'white' && pout > 0) drawFlash(ctx, clamp(pout));
  drawVignette(ctx, def && def.vignette !== undefined ? def.vignette : 0.5);
  if (def && def.letterbox) drawLetterbox(ctx, def.letterbox(t, sc));
  const sub = subtitleAt(t);
  if (sub) drawSubtitle(ctx, sub.text, fade(t, sub.start, sub.end, 0.07, 0.07));
  drawGrain(ctx, f, 0.02);
}

window.FPS = FPS;
window.renderFrame = renderFrame;
window.renderJpeg = (f) => { renderFrame(f); return canvas.toDataURL('image/jpeg', 0.95); };
let _still = null;
window.renderStill = (t, scale = 0.5) => {
  renderFrame(Math.round(t * FPS));
  if (scale >= 1) return canvas.toDataURL('image/jpeg', 0.92);
  if (!_still || _still.width !== Math.round(W * scale)) _still = makeCanvas(Math.round(W * scale), Math.round(H * scale));
  const g = ctxOf(_still); g.imageSmoothingQuality = 'high'; g.drawImage(canvas, 0, 0, _still.width, _still.height);
  return _still.toDataURL('image/jpeg', 0.9);
};

/* ── 啟動 ── */
async function boot() {
  const ep = new URLSearchParams(location.search).get('ep') || 'chibi';
  TL = await (await fetch(`../build/${ep}/timeline.json`, { cache: 'no-store' })).json();
  // 收集全片會出現的字（字幕＋各程式檔裡的字串），確保每個字型分片都先載入
  let text = JSON.stringify(TL);
  for (const s of document.scripts) if (s.src) text += await (await fetch(s.src, { cache: 'no-store' })).text();
  const uniq = [...new Set([...text])].filter((ch) => ch.codePointAt(0) > 0x20).join('');
  await Promise.all(FONT_LOADS.map(([fam, w]) => document.fonts.load(`${w} 40px "${fam}"`, uniq).catch((e) => console.log('字型載入失敗', fam, w, e.message))));
  await document.fonts.ready;
  const t0 = performance.now();
  for (let k = 0; k < GRAIN_N; k++) grainFrame(k);
  paperTexture('light');
  console.log(`引擎就緒：${TL.scenes.length} 場，總長 ${TL.duration.toFixed(1)}s，預熱 ${(performance.now() - t0).toFixed(0)}ms`);
  window.__ready = true;
}
boot().catch((e) => { console.log('啟動失敗: ' + e.message + '\n' + e.stack); });
