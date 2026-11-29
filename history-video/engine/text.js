'use strict';
/* 文字元件：字型、可快取的文字貼圖、字幕、印章、引文等。 */

const F = {
  brush: '"Yuji Boku", "LXGW WenKai TC", serif',      // 毛筆楷書：片名、人名
  kai: '"LXGW WenKai TC", "Yuji Syuku", serif',       // 楷體：引文、地名
  song: '"Noto Serif TC", serif',                     // 宋體：章名、數字、說明
  hei: '"Noto Sans TC", sans-serif',                  // 黑體：字幕
};
const FONT_LOADS = [['Yuji Boku', 400], ['Yuji Syuku', 400], ['LXGW WenKai TC', 400], ['LXGW WenKai TC', 700],
  ['Noto Serif TC', 500], ['Noto Serif TC', 700], ['Noto Serif TC', 900], ['Noto Sans TC', 500], ['Noto Sans TC', 700], ['Noto Sans TC', 900]];
const font = (fam, size, weight = 400) => `${weight} ${size}px ${F[fam] || fam}`;

function goldFill(g, y0, y1) {
  const lg = g.createLinearGradient(0, y0, 0, y1);
  lg.addColorStop(0, '#fff1c4'); lg.addColorStop(0.32, '#f0cf82'); lg.addColorStop(0.55, '#d2a54e'); lg.addColorStop(0.78, '#b9873a'); lg.addColorStop(1, '#8a5f22');
  return lg;
}
function fireFill(g, y0, y1) {
  const lg = g.createLinearGradient(0, y0, 0, y1);
  lg.addColorStop(0, '#fff6d0'); lg.addColorStop(0.35, '#ffd066'); lg.addColorStop(0.7, '#ff8a2a'); lg.addColorStop(1, '#d83a18');
  return lg;
}
function paleFill(g, y0, y1) {
  const lg = g.createLinearGradient(0, y0, 0, y1);
  lg.addColorStop(0, '#fffaf0'); lg.addColorStop(1, '#d9cdb4');
  return lg;
}

/* 文字貼圖（快取）。o: text, fam, size, weight, fill('gold'|'fire'|'pale'|顏色), stroke, strokeW, glow(顏色), glowR,
 * shadow(0..1), vertical, spacing(字距，佔字高比例), rough(墨邊粗糙程度 0|1|2), align
 * 回傳 {c, w, h, ax, ay}：ax/ay 是文字區塊中心在貼圖裡的位置 */
function textSprite(o) {
  const key = 'txt|' + [o.text, o.fam, o.size, o.weight, o.fill, o.stroke, o.strokeW, o.glow, o.glowR, o.shadow, o.vertical, o.spacing, o.rough, o.fat].join('|');
  let rec = _cache.get(key);
  if (rec) return rec;
  const size = o.size, sp = (o.spacing ?? 0) * size, f = font(o.fam || 'song', size, o.weight || 700);
  const meas = ctxOf(makeCanvas(8, 8)); meas.font = f;
  const chars = [...o.text];
  const widths = chars.map((ch) => (o.vertical ? size : meas.measureText(ch).width));
  let tw, th;
  if (o.vertical) { tw = size; th = chars.length * size + (chars.length - 1) * sp; }
  else { tw = widths.reduce((a, b) => a + b, 0) + (chars.length - 1) * sp; th = size; }
  const pad = Math.ceil(size * 0.35 + (o.glowR || 0) + (o.strokeW || 0) + (o.fat || 0) + 12);
  const w = Math.ceil(tw + pad * 2), h = Math.ceil(th * 1.18 + pad * 2);
  const c = makeCanvas(w, h), g = ctxOf(c);
  g.font = f; g.textBaseline = 'middle'; g.textAlign = 'center'; g.lineJoin = 'round';
  const y0 = pad, y1 = pad + th * 1.18;
  const fillStyle = o.fill === 'gold' ? goldFill(g, y0, y1) : o.fill === 'fire' ? fireFill(g, y0, y1) : o.fill === 'pale' ? paleFill(g, y0, y1) : (o.fill || '#fff');
  const place = (fn) => {
    let x = pad, y = pad + th * 0.09;
    chars.forEach((ch, i) => {
      if (o.vertical) { fn(ch, pad + size / 2, y + size / 2); y += size + sp; }
      else { fn(ch, x + widths[i] / 2, pad + th * 0.59); x += widths[i] + sp; }
    });
  };
  if (o.rough) g.filter = `url(#rough${o.rough})`;
  if (o.glow) { g.save(); g.shadowColor = o.glow; g.shadowBlur = o.glowR || 24; g.fillStyle = o.glow; place((ch, x, y) => g.fillText(ch, x, y)); g.restore(); }
  if (o.shadow) { g.save(); g.shadowColor = `rgba(0,0,0,${o.shadow})`; g.shadowBlur = size * 0.16; g.shadowOffsetY = size * 0.05; g.fillStyle = '#000'; place((ch, x, y) => g.fillText(ch, x, y)); g.restore(); }
  if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.strokeW || 4; place((ch, x, y) => g.strokeText(ch, x, y)); }
  if (o.fat) { g.strokeStyle = fillStyle; g.lineWidth = o.fat; place((ch, x, y) => g.strokeText(ch, x, y)); }   // 同色描邊把筆畫加粗
  g.fillStyle = fillStyle; place((ch, x, y) => g.fillText(ch, x, y));
  g.filter = 'none';
  rec = { c, w, h, ax: w / 2, ay: h / 2, tw, th };
  _cache.set(key, rec);
  return rec;
}
/* 把文字貼圖畫在 (x,y)（以區塊中心為準；anchor 可改 'l' 左對齊 / 'r' 右對齊 / 't' 頂對齊） */
function drawText(ctx, o, x, y, a = 1, scale = 1, anchor = 'c') {
  if (a <= 0.003) return null;
  const s = textSprite(o);
  let dx = -s.ax, dy = -s.ay;
  if (anchor.includes('l')) dx = -(s.ax - s.tw / 2);
  if (anchor.includes('r')) dx = -(s.ax + s.tw / 2);
  if (anchor.includes('t')) dy = -(s.ay - s.th * 0.59);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.drawImage(s.c, dx, dy); ctx.restore();
  return s;
}

/* 逐字進場的一行字。chars 各自以 delay 間隔落下（縮放 + 淡入）。t 為這行開始後的秒數 */
function drawTextStagger(ctx, o, x, y, t, step = 0.07, dur = 0.35, a = 1) {
  const chars = [...o.text], sp = (o.spacing ?? 0) * o.size;
  const sprites = chars.map((ch) => textSprite({ ...o, text: ch }));
  const adv = sprites.map((s) => (o.vertical ? o.size : s.tw));
  const total = adv.reduce((p, q) => p + q, 0) + (chars.length - 1) * sp;
  let pos = -total / 2;
  chars.forEach((ch, i) => {
    const k = clamp((t - i * step) / dur), e = ease.outExpo(k);
    const cx = o.vertical ? x : x + pos + adv[i] / 2, cy = o.vertical ? y + pos + adv[i] / 2 : y;
    if (k > 0) { ctx.save(); ctx.globalAlpha *= clamp(k * 2) * a; ctx.translate(cx, cy + (1 - e) * (o.drop ?? -18)); ctx.scale(lerp(o.pop ?? 1.35, 1, e), lerp(o.pop ?? 1.35, 1, e)); ctx.drawImage(sprites[i].c, -sprites[i].ax, -sprites[i].ay); ctx.restore(); }
    pos += adv[i] + sp;
  });
}

/* 字幕：白字黑邊，置於畫面下方 */
function drawSubtitle(ctx, text, a = 1) {
  if (!text || a <= 0) return;
  const s = textSprite({ text, fam: 'hei', size: 50, weight: 700, fill: '#ffffff', stroke: 'rgba(0,0,0,0.92)', strokeW: 9, shadow: 0.7, spacing: 0.04 });
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.drawImage(s.c, W / 2 - s.ax, H - 104 - s.ay); ctx.restore();
}

/* 朱紅印章。t 為蓋印後的秒數（<0 不畫） */
function drawSeal(ctx, x, y, size, text, t = 9, o = {}) {
  if (t < 0) return;
  const key = 'seal|' + text + size + (o.color || '');
  const s = cached(key, size + 24, size + 24, (g, w) => {
    g.filter = 'url(#rough1)';
    g.fillStyle = o.color || C.seal;
    const r = size * 0.1; g.beginPath(); g.roundRect(12, 12, size, size, r); g.fill();
    g.fillStyle = '#f6ead2'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const chars = [...text];
    if (chars.length === 1) { g.font = font('song', size * 0.72, 900); g.fillText(text, w / 2, w / 2 + size * 0.03); }
    else if (chars.length === 2) { g.font = font('song', size * 0.44, 900); g.fillText(chars[0], w / 2, 12 + size * 0.28); g.fillText(chars[1], w / 2, 12 + size * 0.74); }
    else { g.font = font('song', size * 0.4, 900); const pos = [[0.72, 0.28], [0.72, 0.74], [0.28, 0.28], [0.28, 0.74]]; chars.slice(0, 4).forEach((ch, i) => g.fillText(ch, 12 + size * pos[i][0], 12 + size * pos[i][1])); }
    g.filter = 'none';
    // 印泥不均的斑駁
    g.globalCompositeOperation = 'destination-out';
    const rr = mulberry32(size * 13 + text.charCodeAt(0));
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(0,0,0,${rr() * 0.5})`; g.beginPath(); g.arc(12 + rr() * size, 12 + rr() * size, rr() * 2.2, 0, TAU); g.fill(); }
  });
  const k = clamp(t / 0.16), e = ease.out3(k), sc = lerp(1.7, 1, e);
  ctx.save(); ctx.globalAlpha *= clamp(k * 1.5) * (o.alpha ?? 1); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.04); ctx.scale(sc, sc);
  ctx.drawImage(s, -s.width / 2, -s.height / 2); ctx.restore();
}

/* 水平細線（中央往兩側展開），常用於標題上下的裝飾 */
function drawRule(ctx, x, y, w, p, color = C.gold, a = 1, thick = 2) {
  if (p <= 0) return;
  const half = (w / 2) * ease.out3(clamp(p));
  const lg = ctx.createLinearGradient(x - half, 0, x + half, 0);
  lg.addColorStop(0, rgba(color, 0)); lg.addColorStop(0.2, rgba(color, a)); lg.addColorStop(0.8, rgba(color, a)); lg.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = lg; ctx.fillRect(x - half, y - thick / 2, half * 2, thick);
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = rgba(color, a * clamp(p * 2)); ctx.fillRect(-5, -5, 10, 10); ctx.restore();
}

/* 把一段文字依寬度斷行（中文逐字斷） */
function wrapText(g, text, maxW) {
  const lines = []; let cur = '';
  for (const ch of [...text]) {
    if (ch === '\n') { lines.push(cur); cur = ''; continue; }
    if (g.measureText(cur + ch).width > maxW && cur) { lines.push(cur); cur = ch; } else cur += ch;
  }
  if (cur) lines.push(cur);
  return lines;
}
