'use strict';
/* 多個場景共用的畫面元件：夜晚江景、艦隊、章節卡。 */

/* 夜晚的長江：天、月、遠山、霧、水。o: horizon, camX(視差), moon{x,y,r,a}, red(火光映紅 0..1), fog(霧濃度) */
function drawNightRiver(ctx, t, o = {}) {
  const hor = o.horizon ?? 640, camX = o.camX || 0, red = clamp(o.red || 0), fog = o.fog ?? 1;
  ctx.drawImage(nightSky('main', { horizon: 0.7 }), 0, hor - H * 0.7);
  if (hor - H * 0.7 > 0) { ctx.fillStyle = '#04060c'; ctx.fillRect(0, 0, W, hor - H * 0.7 + 1); }
  if (red > 0) { // 火光映紅天際
    const lg = ctx.createLinearGradient(0, hor - 620, 0, hor);
    lg.addColorStop(0, 'rgba(90,14,6,0)'); lg.addColorStop(0.5, `rgba(150,40,10,${0.45 * red})`); lg.addColorStop(1, `rgba(255,130,40,${0.8 * red})`);
    ctx.fillStyle = lg; ctx.fillRect(0, hor - 620, W, 620);
  }
  if (o.moon) drawMoon(ctx, o.moon.x, o.moon.y, o.moon.r, (o.moon.a ?? 1) * (1 - red * 0.55));
  const m1 = inkMountain('nr1', 2800, 430, { seed: 5, base: 425, amp: 250, freq: 1 / 560, color: '#22334e', alpha: 0.82, mist: 0.92, jag: 0.3 });
  ctx.drawImage(m1, -220 - camX * 0.1, hor - 398);
  drawFog(ctx, 0, hor - 190, 200, t * 9 + camX * 0.14, 0.32 * fog, '#8ea0bd');
  const m2 = inkMountain('nr2', 3000, 380, { seed: 9, base: 372, amp: 240, freq: 1 / 400, color: '#0f1a2c', alpha: 0.96, mist: 0.7, jag: 0.55 });
  ctx.drawImage(m2, -340 - camX * 0.18, hor - 350);
  if (red > 0) { // 山腳被火光勾出暖色
    const lg = ctx.createLinearGradient(0, hor - 150, 0, hor);
    lg.addColorStop(0, 'rgba(255,110,30,0)'); lg.addColorStop(1, `rgba(255,120,40,${0.42 * red})`);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg; ctx.fillRect(0, hor - 150, W, 150); ctx.restore();
  }
  drawFog(ctx, 1, hor - 96, 150, -t * 14 + camX * 0.25, 0.5 * fog, red > 0.3 ? '#c98a66' : '#9fb0c9');
  const top = rgba(mix('#132238', '#5c2410', red * 0.85)), bottom = rgba(mix('#04070d', '#150604', red * 0.8));
  drawWater(ctx, hor, t, { top, bottom, wind: o.wind ?? 1, light: o.moon && red < 0.9 ? { x: o.moon.x, w: 110, color: '#cfe0ff', a: 0.55 * (1 - red) } : null });
  return hor;
}

/* 產生一支艦隊的排列。rows: [{y(相對地平線), L, n, kind}]；回傳船的陣列（由遠到近） */
function makeFleet(seed, rows, x0 = -300, x1 = W + 300) {
  const r = mulberry32(seed), ships = [];
  rows.forEach((row, ri) => {
    const span = (x1 - x0) / row.n;
    for (let i = 0; i < row.n; i++) {
      ships.push({ row: ri, x: x0 + (i + 0.5 + (r() - 0.5) * (row.jit ?? 0.7)) * span, y: row.y + (r() - 0.5) * (row.jy ?? 8), L: row.L * (0.8 + 0.4 * r()),
        kind: row.kind || (r() < (row.lou ?? 0.75) ? 'louchuan' : 'mengchong'), seed: (r() * 1000) | 0, dir: r() < 0.5 ? 1 : -1, par: row.par ?? 1, depth: row.depth ?? ri });
    }
  });
  return ships;
}
/* 畫艦隊。o: hor, camX, t, wind, flag, lights(fn 或 數值), body(fn(ship) 或 色), rim, warm(fn 或 數值), reflect, alpha(fn 或 數值) */
function drawFleet(ctx, ships, o) {
  const val = (v, s, i, d) => (typeof v === 'function' ? v(s, i) : v ?? d);
  ships.forEach((s, i) => {
    const x = s.x - (o.camX || 0) * s.par;
    if (x < -s.L || x > W + s.L) return;
    drawShip(ctx, x, (o.hor || 0) + s.y, { kind: s.kind, L: s.L, dir: o.dir ?? s.dir, t: o.t, seed: s.seed, wind: o.wind ?? 0.5, flag: val(o.flag, s, i, null),
      lights: val(o.lights, s, i, 0), body: val(o.body, s, i, '#05070b'), rim: val(o.rim, s, i, '#33496b'), warm: val(o.warm, s, i, 0),
      reflect: o.reflect ?? 0, alpha: val(o.alpha, s, i, 1), sail: val(o.sail, s, i, 0), belly: o.belly ?? 0, cargo: o.cargo, bob: o.bob ?? 1 });
  });
}

/* 章節卡。tl：章節開始後的秒數；card：卡片總長。no 例如「第一章」，title 章名。回傳卡片目前的不透明度（供場景與內容疊化） */
function drawChapterCard(ctx, tl, card, no, title, o = {}) {
  const a = fade(tl, 0, card, 0.01, 0.45);
  if (a <= 0) return 0;
  const tint = o.tint || '#3a2a14';
  ctx.save(); ctx.globalAlpha = a;
  ctx.drawImage(paperTexture('dark'), 0, 0);
  // 中央的柔光與遠山
  const rg = ctx.createRadialGradient(W / 2, H * 0.47, 40, W / 2, H * 0.47, 900);
  rg.addColorStop(0, rgba(tint, 0.85)); rg.addColorStop(0.5, rgba(tint, 0.3)); rg.addColorStop(1, rgba(tint, 0));
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  const m = inkMountain('card', 2400, 420, { seed: 21, base: 410, amp: 260, freq: 1 / 470, color: '#000000', alpha: 0.75, mist: 0.5, jag: 0.5 });
  ctx.globalAlpha = a * 0.75; ctx.drawImage(m, -200 - tl * 14, H - 400);
  ctx.globalAlpha = a; drawFog(ctx, 2, H - 330, 260, tl * 30, 0.22, '#c9b891');
  // 文字
  const cy = H * 0.47, size = title.length > 4 ? 168 : 196;
  ctx.globalAlpha = a;
  drawText(ctx, { text: no, fam: 'song', size: 40, weight: 700, fill: '#e9dcc0', spacing: 0.7, shadow: 0.6 }, W / 2 + 14, cy - size * 0.86, clamp((tl - 0.15) / 0.4));
  drawRule(ctx, W / 2, cy - size * 0.62, 560, clamp((tl - 0.1) / 0.7), C.gold, 0.9, 2);
  drawTextStagger(ctx, { text: title, fam: 'brush', size, weight: 400, fill: o.fill || 'gold', spacing: 0.16, glow: o.glow || 'rgba(255,190,90,0.35)', glowR: 34, shadow: 0.8, rough: 1 }, W / 2, cy + size * 0.06, tl - 0.35, 0.11, 0.5);
  drawRule(ctx, W / 2, cy + size * 0.74, 860, clamp((tl - 0.5) / 0.8), C.gold, 0.9, 2);
  if (o.sub) drawText(ctx, { text: o.sub, fam: 'kai', size: 40, weight: 700, fill: '#d9ccb0', spacing: 0.2, shadow: 0.6 }, W / 2, cy + size * 0.74 + 56, clamp((tl - 1.0) / 0.5));
  ctx.restore();
  return a;
}

/* 畫面下方的暗帶，讓字幕在亮底（宣紙地圖）上也清楚 */
function drawSubBand(ctx, a = 0.5) {
  const lg = ctx.createLinearGradient(0, H - 260, 0, H);
  lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = lg; ctx.fillRect(0, H - 260, W, 260);
}

/* 直幅人物名牌：勢力色底、金邊、豎排毛筆字姓名，下方一行頭銜。o: name, title, color, x(中心), y(頂), t(出現後秒數), a */
function drawNameTag(ctx, o) {
  const a = o.a ?? 1;
  if (a <= 0.01 || o.t < 0) return;
  const n = [...o.name].length, size = o.size || 112, w = size * 1.5, h = 56 + n * size * 1.08, x = o.x, y = o.y;
  const open = ease.outExpo(clamp(o.t / 0.45));
  ctx.save(); ctx.globalAlpha *= a;
  ctx.save();
  ctx.beginPath(); ctx.rect(x - w / 2 - 20, y - 20, w + 40, (h + 40) * open); ctx.clip();
  const lg = ctx.createLinearGradient(0, y, 0, y + h);
  lg.addColorStop(0, rgba(mix(o.color, '#000000', 0.2), 0.96)); lg.addColorStop(1, rgba(mix(o.color, '#000000', 0.62), 0.96));
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.fillStyle = lg; ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, h, 8); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = rgba(C.gold, 0.95); ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = rgba(C.gold, 0.4); ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x - w / 2 + 8, y + 8, w - 16, h - 16, 4); ctx.stroke();
  drawTextStagger(ctx, { text: o.name, fam: 'brush', size, weight: 400, fill: 'pale', vertical: true, spacing: 0.08, shadow: 0.7 }, x, y + h / 2, o.t - 0.18, 0.1, 0.4);
  ctx.restore();
  if (o.title) drawTag(ctx, x, y + h + 38, o.title, { t: o.t - 0.45, size: o.titleSize || 30, fam: 'kai', bg: '#17120e' });
  ctx.restore();
}

/* 把畫面壓暗（讓引文、數字等前景更突出）。a 0..1 */
function drawDim(ctx, a, color = '#000000') {
  if (a <= 0.003) return;
  ctx.fillStyle = rgba(color, clamp(a)); ctx.fillRect(0, 0, W, H);
}

/* 引文卡：古文豎排、由右至左，逐字浮現。
 * o: cols(各欄文字), source(出處), t(現在時間), t0(開始), t1(結束), times(每個字出現的時間；省略則等速),
 *    cx, cy(中心), size, fam, fill, hi(要標紅的字串陣列) */
function drawQuote(ctx, o) {
  const a = fade(o.t, o.t0, o.t1, 0.01, 0.5);
  if (a <= 0) return;
  const size = o.size || 84, colW = size * 1.55, rowH = size * 1.14, cols = o.cols, n = cols.length;
  const maxLen = Math.max(...cols.map((c) => [...c].length)), cx = o.cx ?? W / 2, cy = o.cy ?? H * 0.44;
  const x0 = cx + ((n - 1) * colW) / 2, y0 = cy - (maxLen * rowH) / 2;
  const hiSet = new Set(); const flat = cols.join('');
  for (const h of o.hi || []) { const i = flat.indexOf(h); if (i >= 0) for (let k = 0; k < [...h].length; k++) hiSet.add(i + k); }
  ctx.save(); ctx.globalAlpha *= a;
  // 右側的引導線與引號
  const lineP = ease.out3(clamp((o.t - o.t0) / 0.7));
  if (o.rule !== false) { ctx.fillStyle = rgba(o.ruleColor || C.gold, 0.85); ctx.fillRect(x0 + colW * 0.72, y0 - 6, 3, (maxLen * rowH + 12) * lineP);
    ctx.fillStyle = rgba(o.ruleColor || C.gold, 0.5); ctx.fillRect(x0 + colW * 0.72 + 9, y0 - 6, 1, (maxLen * rowH + 12) * lineP); }
  let idx = 0;
  cols.forEach((col, ci) => {
    [...col].forEach((ch, ri) => {
      const tc = o.times ? o.times[Math.min(idx, o.times.length - 1)] : o.t0 + 0.35 + idx * (o.step ?? 0.085);
      const k = clamp((o.t - tc) / 0.3), e = ease.out3(k);
      if (k > 0) {
        const s = textSprite({ text: ch, fam: o.fam || 'kai', size, weight: 700, fill: hiSet.has(idx) ? (o.hiFill || '#ff6a4a') : (o.fill || 'pale'), shadow: o.shadow ?? 0.8, glow: hiSet.has(idx) && o.glow !== false ? 'rgba(255,90,40,0.35)' : null, glowR: 22 });
        ctx.save(); ctx.globalAlpha *= k; ctx.translate(x0 - ci * colW, y0 + ri * rowH + rowH / 2 - (1 - e) * 12); ctx.scale(lerp(1.18, 1, e), lerp(1.18, 1, e));
        ctx.drawImage(s.c, -s.ax, -s.ay); ctx.restore();
      }
      idx++;
    });
  });
  if (o.source) {
    const sx = x0 - (n - 1) * colW - colW * 0.95, sy = y0 + maxLen * rowH - 8, ts = o.tSource ?? (o.times ? o.times[o.times.length - 1] + 0.4 : o.t0 + 0.35 + idx * (o.step ?? 0.085) + 0.2);
    const k = clamp((o.t - ts) / 0.4);
    const so = { text: o.source, fam: 'song', size: 34, weight: 700, fill: o.srcFill || '#d9c9a4', vertical: true, spacing: 0.12, shadow: o.shadow ?? 0.7 };
    const ss = textSprite(so);
    drawText(ctx, so, sx, sy - ss.th / 2, k, 1, 'c');
    drawSeal(ctx, sx, sy + 40, 46, o.seal || '史', o.t - ts - 0.25, { rot: 0.04 });
  }
  ctx.restore();
}
/* 取一句旁白裡某一段文字每個字的時間（給引文逐字同步用）。text 需是該句中連續的一段 */
function charTimes(id, text) {
  const l = L(id), s = l.chars.map((c) => c[0]).join(''), want = [...text].filter((ch) => /[一-鿿〇]/.test(ch)).join('');
  const i = s.indexOf(want);
  if (i < 0) { console.log('charTimes 找不到', id, text); return [...want].map((_, k) => l.start + k * 0.2); }
  return [...want].map((_, k) => l.chars[i + k][1]);
}

/* 大數字。o: x, y, text 或 (from,to,dur 做數字滾動), unit, label, t(出現後秒數), fill, size, a, anchor */
function drawStat(ctx, o) {
  if (o.t < 0) return;
  const a = (o.a ?? 1) * clamp(o.t / 0.25), size = o.size || 150;
  let text = o.text;
  if (text === undefined) { const k = ease.out4(clamp(o.t / (o.dur || 1))); const v = Math.round(lerp(o.from || 0, o.to, k)); text = (o.fmt ? o.fmt(v) : String(v)); }
  const pop = lerp(1.25, 1, ease.outExpo(clamp(o.t / 0.35)));
  ctx.save(); ctx.globalAlpha *= a;
  const s = drawText(ctx, { text, fam: 'song', size, weight: 900, fill: o.fill || 'gold', shadow: 0.85, glow: o.glow, glowR: 30, stroke: o.stroke, strokeW: o.strokeW }, o.x, o.y, 1, pop, o.anchor || 'c');
  const half = s ? s.tw / 2 : 0, left = o.anchor === 'l' ? o.x : o.anchor === 'r' ? o.x - half * 2 : o.x - half;
  if (o.unit) drawText(ctx, { text: o.unit, fam: 'song', size: size * 0.4, weight: 900, fill: o.unitFill || '#f3e9d2', shadow: 0.8 }, left + half * 2 + size * 0.1, o.y + size * 0.2, clamp((o.t - 0.1) / 0.3), 1, 'l');
  if (o.label) drawText(ctx, { text: o.label, fam: 'kai', size: o.labelSize || size * 0.3, weight: 700, fill: o.labelFill || '#e9dcc0', shadow: 0.8, spacing: 0.1 }, left, o.y - size * 0.78, clamp((o.t - 0.05) / 0.3), 1, 'l');
  ctx.restore();
}

/* 條列：逐條滑入。o: x, y, items [{text, t0(出現的絕對時間), sub}], t, size, gap, mark(序號字) */
function drawBullets(ctx, o) {
  const size = o.size || 52, gap = o.gap || size * 1.75;
  o.items.forEach((it, i) => {
    const k = clamp((o.t - it.t0) / 0.4); if (k <= 0) return;
    const e = ease.out3(k), y = o.y + i * gap, x = o.x - (1 - e) * 46;
    ctx.save(); ctx.globalAlpha *= k * (o.a ?? 1);
    drawSeal(ctx, x, y, size * 0.92, it.mark || '一二三四五六'[i], 9, { color: o.markColor || C.seal, rot: 0 });
    drawText(ctx, { text: it.text, fam: o.fam || 'song', size, weight: 700, fill: o.fill || '#f6ead2', shadow: 0.85, stroke: o.stroke, strokeW: o.strokeW }, x + size * 0.95, y, 1, 1, 'l');
    if (it.sub) drawText(ctx, { text: it.sub, fam: 'kai', size: size * 0.62, weight: 700, fill: o.subFill || '#cdbf9f', shadow: 0.8 }, x + size * 0.98, y + size * 0.92, clamp((o.t - it.t0 - 0.15) / 0.4), 1, 'l');
    ctx.restore();
  });
}

/* 深色紙底加一片柔光（人物登場、引文用） */
function drawDarkBase(ctx, cx, cy, col, a = 0.5) {
  ctx.drawImage(paperTexture('dark'), 0, 0);
  const rg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 1000);
  rg.addColorStop(0, rgba(col, a)); rg.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
}
/* 圖解用的標註：從 (x,y) 拉一條線到 (lx,ly)，旁邊寫標題與說明。t 為出現後秒數 */
function drawCallout(ctx, x, y, lx, ly, title, sub, t, o = {}) {
  if (t < 0) return;
  const k = ease.out3(clamp(t / 0.4)), col = o.color || C.seal, ink = o.ink || '#1a1512', al = lx >= x ? 'l' : 'r', dir = lx >= x ? 1 : -1;
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lerp(x, lx, k), lerp(y, ly, k)); ctx.stroke();
  if (k >= 1) { ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + dir * 24, ly); ctx.stroke(); }
  ctx.restore();
  const a = clamp((t - 0.3) / 0.3);
  drawText(ctx, { text: title, fam: 'song', size: o.size || 54, weight: 900, fill: col, stroke: o.halo || 'rgba(244,236,214,0.9)', strokeW: 7 }, lx + dir * 34, ly - 4, a, 1, al);
  if (sub) drawText(ctx, { text: sub, fam: 'kai', size: (o.size || 54) * 0.66, weight: 700, fill: ink, stroke: o.halo || 'rgba(244,236,214,0.9)', strokeW: 6 }, lx + dir * 34, ly + (o.size || 54) * 0.86, a, 1, al);
}

/* 船樓頂的前景：平台、大旗、主帥背影、欄杆（開場與火攻高潮共用，前後呼應）。o: rim, wind, flag, figRim */
function drawCommanderDeck(ctx, t, o = {}) {
  const dk = '#020305', rim = o.rim || '#3f5a86', wind = o.wind ?? 0.6;
  ctx.fillStyle = rim; ctx.fillRect(-60, 927, 1330, 3);
  ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(-60, 930); ctx.lineTo(1270, 930); ctx.lineTo(1345, 1010); ctx.lineTo(1420, 1140); ctx.lineTo(-60, 1140); ctx.closePath(); ctx.fill();
  ctx.fillStyle = dk; ctx.fillRect(338, 236, 11, 700);
  ctx.fillStyle = rim; ctx.fillRect(336, 236, 2, 700);
  drawFlag(ctx, 349, 246, 330, 170, t, wind, o.flag || '#05080e', 3);
  drawFlag(ctx, 349, 246, 330, 5, t, wind, rim, 3, 0.8);
  drawFigure(ctx, 640, 932, 560, { t, wind, hat: 'guan', sword: true, rim: o.figRim || '#48679a', body: '#030508', seed: 2, rimDir: o.rimDir ?? 1 });
  ctx.fillStyle = dk;
  for (let x = -40; x <= 1250; x += 86) { ctx.fillRect(x, 838, 12, 96); ctx.fillStyle = rim; ctx.fillRect(x - 2, 838, 2, 92); ctx.fillStyle = dk; }
  ctx.fillStyle = rim; ctx.fillRect(-60, 836, 1322, 2); ctx.fillRect(-60, 884, 1322, 2);
  ctx.fillStyle = dk; ctx.fillRect(-60, 838, 1322, 13); ctx.fillRect(-60, 886, 1322, 10);
}
/* 戰鼓與鼓手（側影）。hit：距離上一次擊鼓的秒數，用來做鼓槌與鼓面的震動 */
function drawDrummer(ctx, x, y, s, hit, o = {}) {
  const body = o.body || '#050202', rim = o.rim || '#ff8a3c', p = punch(hit, 7), side = Math.floor((o.count || 0)) % 2 ? 1 : -1;
  ctx.save(); ctx.translate(x, y);
  // 鼓架與鼓
  ctx.strokeStyle = body; ctx.lineWidth = s * 0.05; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(s * 0.5, 0); ctx.lineTo(s * 0.72, -s * 0.5); ctx.moveTo(s * 1.25, 0); ctx.lineTo(s * 1.02, -s * 0.5); ctx.stroke();
  const r = s * 0.52 * (1 + 0.03 * p);
  ctx.fillStyle = rim; ctx.beginPath(); ctx.ellipse(s * 0.87 - 4, -s * 0.86 - 3, r * 0.74, r, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(s * 0.87, -s * 0.86, r * 0.74, r, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = `rgba(200,120,60,${0.5 + 0.4 * p})`; ctx.beginPath(); ctx.ellipse(s * 0.74, -s * 0.86, r * 0.5, r * 0.9, 0, 0, TAU); ctx.fill();
  // 鼓手
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(-s * 0.2, 0); ctx.lineTo(-s * 0.12, -s * 0.9); ctx.lineTo(s * 0.14, -s * 0.9); ctx.lineTo(s * 0.26, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(s * 0.03, -s * 1.02, s * 0.1, 0, TAU); ctx.fill();
  ctx.lineWidth = s * 0.07;
  const arm = (up) => { const a = up ? -2.2 : -0.5 + 0.5 * p * 0; const ex = s * 0.1 + Math.cos(a) * s * 0.42, ey = -s * 0.82 + Math.sin(a) * s * 0.42; ctx.beginPath(); ctx.moveTo(s * 0.08, -s * 0.82); ctx.lineTo(ex, ey); ctx.stroke(); ctx.lineWidth = s * 0.035; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + Math.cos(a + (up ? 0.5 : 0.1)) * s * 0.36, ey + Math.sin(a + (up ? 0.5 : 0.1)) * s * 0.36); ctx.stroke(); ctx.lineWidth = s * 0.07; };
  ctx.strokeStyle = body; arm(side > 0 ? p < 0.5 : true); arm(side > 0 ? true : p < 0.5);
  ctx.restore();
}
