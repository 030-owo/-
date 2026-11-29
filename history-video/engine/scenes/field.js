'use strict';
/* 赤壁戰場示意圖（上北下南）：北岸烏林是曹軍的水陸大營與連環船，南岸赤壁是孫劉聯軍，中間是長江。
 * 第四章（對峙、詐降）與第五章（火船航向、火勢蔓延）共用。 */
const FIELD = {
  yc: (x) => 548 + 34 * Math.sin(x / 520 + 0.6) - (x - 960) * 0.035,       // 江心線
  hw: 170,                                                                  // 江面半寬
  north: (x) => FIELD.yc(x) - FIELD.hw, south: (x) => FIELD.yc(x) + FIELD.hw,
  ships: null,
};
function fieldShips() {
  if (FIELD.ships) return FIELD.ships;
  const cao = [], wu = [], fire = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) { const x = 392 + i * 88 + r * 44; cao.push({ x, y: FIELD.north(x) + 40 + r * 44, r, i, seed: r * 20 + i }); }
  cao.sort((a, b) => a.y - b.y);
  for (let i = 0; i < 9; i++) { const x = 560 + i * 62; wu.push({ x, y: FIELD.south(x) - 16, seed: 50 + i }); }
  for (let i = 0; i < 10; i++) { const x = 1180 + i * 56; fire.push({ x, y: FIELD.south(x) - 18 - (i % 2) * 22, seed: 70 + i, i }); }
  return (FIELD.ships = { cao, wu, fire });
}
function _fieldStatic() {
  return cached('fieldbase', W, H, (g) => {
    const N = FIELD.north, S = FIELD.south;
    g.drawImage(paperTexture('light'), 0, 0);
    // 兩岸的勢力暈染
    const b = makeCanvas(W / 4, H / 4), bg = ctxOf(b); bg.scale(0.25, 0.25);
    const blob = (col, pts) => { bg.fillStyle = col; bg.beginPath(); pts.forEach((p, i) => (i ? bg.lineTo(p[0], p[1]) : bg.moveTo(p[0], p[1]))); bg.closePath(); bg.fill(); };
    blob(C.tWei, [[150, 60], [1760, 40], [1800, N(1800) - 6], [1400, N(1400) - 6], [960, N(960) - 6], [500, N(500) - 6], [150, N(150) - 6]]);
    blob(C.tWu, [[760, S(760) + 6], [1300, S(1300) + 6], [1840, S(1840) + 6], [1860, 1040], [760, 1040]]);
    blob(C.tShu, [[340, S(340) + 6], [760, S(760) + 6], [760, 1040], [330, 1040]]);
    const b2 = makeCanvas(W / 4, H / 4), g2 = ctxOf(b2); g2.filter = 'blur(6px)'; g2.drawImage(b, 0, 0);
    g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.9; g.imageSmoothingQuality = 'high'; g.drawImage(b2, 0, 0, W, H); g.restore();
    // 江面
    g.beginPath(); g.moveTo(-10, N(-10)); for (let x = -10; x <= W + 10; x += 20) g.lineTo(x, N(x)); for (let x = W + 10; x >= -10; x -= 20) g.lineTo(x, S(x)); g.closePath();
    g.fillStyle = 'rgba(56,98,118,0.62)'; g.fill();
    g.strokeStyle = 'rgba(28,54,74,0.9)'; g.lineWidth = 3.5; g.lineJoin = 'round';
    for (const f of [N, S]) { g.beginPath(); for (let x = -10; x <= W + 10; x += 20) { const y = f(x) + (noise1(x / 60, f === N ? 3 : 4) - 0.5) * 8; if (x < 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
    // 山：南岸多山；赤壁是江邊的山崖
    const r = mulberry32(2080), ms = [];
    for (let i = 0; i < 54; i++) { const x = 60 + r() * 1800; ms.push([x, S(x) + 70 + r() * 300, 0.8 + r() * 0.7, (r() * 6) | 0]); }
    for (let i = 0; i < 12; i++) { const x = 80 + r() * 1760; ms.push([x, 40 + r() * 90, 0.7 + r() * 0.5, (r() * 6) | 0]); }
    ms.sort((a, b2) => a[1] - b2[1]);
    for (const m of ms) g.drawImage(_mtnGlyph(m[3]), m[0] - 40 * m[2], m[1] - 44 * m[2], 80 * m[2], 56 * m[2]);
    const cx = 1330, cy = S(1330) + 58;
    g.save(); g.drawImage(_mtnGlyph(1), cx - 100, cy - 104, 200, 140); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(190,60,40,0.55)'; g.beginPath(); g.ellipse(cx, cy - 34, 100, 62, 0, 0, TAU); g.fill(); g.restore();
    // 烏林：北岸的樹林
    g.fillStyle = 'rgba(34,58,44,0.5)';
    for (let i = 0; i < 90; i++) { const x = 120 + r() * 1700, y = N(x) - 150 - r() * 150; g.beginPath(); g.arc(x, y - 9, 7, 0, TAU); g.arc(x - 6, y - 3, 6, 0, TAU); g.arc(x + 6, y - 3, 6, 0, TAU); g.fill(); g.fillRect(x - 1, y, 2, 7); }
    // 營帳
    const tent = (x, y, s, col) => { g.fillStyle = col; g.strokeStyle = 'rgba(26,21,18,0.85)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 13 * s, y); g.lineTo(x, y - 17 * s); g.lineTo(x + 13 * s, y); g.closePath(); g.fill(); g.stroke(); };
    for (let row = 0; row < 3; row++) for (let i = 0; i < 26; i++) { const x = 330 + i * 50 + row * 20 + r() * 12; tent(x, N(x) - 30 - row * 34 - r() * 6, 1, 'rgba(120,150,190,0.75)'); }
    for (let i = 0; i < 16; i++) { const x = 820 + i * 60 + r() * 14; tent(x, S(x) + 62 + (i % 2) * 34, 1, 'rgba(215,130,105,0.8)'); }
    for (let i = 0; i < 6; i++) { const x = 400 + i * 58 + r() * 10; tent(x, S(x) + 62 + (i % 2) * 34, 1, 'rgba(130,180,145,0.8)'); }
    // 北岸營寨的柵欄
    g.strokeStyle = 'rgba(26,21,18,0.6)'; g.lineWidth = 2; g.setLineDash([10, 6]);
    g.beginPath(); g.moveTo(300, N(300) - 12); g.lineTo(300, N(300) - 150); g.lineTo(1660, N(1660) - 150); g.lineTo(1660, N(1660) - 12); g.stroke(); g.setLineDash([]);
  });
}

/* o: chain(0..1 鎖鏈), labels(0..1), wind(0..1 東南風), letter(0..1 詐降書飛行), hiNorth(0..1 標出連環船),
 *    fire {p 火船航行進度 0..1, t0 點火時間(到達後), spread 蔓延速度 px/s}, clash(初戰的進度 0..1), noFireFleet */
function drawField(ctx, t, o = {}) {
  const N = FIELD.north, S = FIELD.south, sh = fieldShips(), lab = o.labels ?? 1;
  ctx.drawImage(_fieldStatic(), 0, 0);
  // 流動的水紋
  ctx.save(); ctx.strokeStyle = 'rgba(232,242,244,0.4)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  for (let i = 0; i < 150; i++) {
    const u = hash1(i * 3 + 1), v = hash1(i * 3 + 2), x = ((u * (W + 200) + t * (16 + 26 * v)) % (W + 200)) - 100, y = lerp(N(x) + 14, S(x) - 14, v), l = 12 + 22 * hash1(i * 3 + 3);
    ctx.globalAlpha = 0.35 + 0.5 * Math.sin(t * 1.3 + i); ctx.beginPath(); ctx.moveTo(x - l, y); ctx.quadraticCurveTo(x, y - 3, x + l, y); ctx.stroke();
  }
  ctx.restore();
  // 火勢（時間）
  const F = o.fire, arrive = F ? F.p >= 1 : false, target = [800, N(800) + 60];
  const ign = (s) => (F && F.t0 !== undefined ? F.t0 + Math.hypot(s.x - target[0], s.y - target[1]) / (F.spread || 260) : 1e9);
  // 北岸連環船
  if (o.hiNorth > 0) { ctx.save(); ctx.strokeStyle = rgba(C.redHi, 0.85 * o.hiNorth * (0.6 + 0.4 * Math.sin(t * 5))); ctx.lineWidth = 5; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.moveTo(340, N(340) + 2); ctx.lineTo(1560, N(1560) + 2); ctx.lineTo(1575, N(1575) + 118); ctx.lineTo(350, N(350) + 118); ctx.closePath(); ctx.stroke(); ctx.restore(); }
  sh.cao.forEach((s) => {
    const burning = t > ign(s);
    drawShip(ctx, s.x, s.y, { kind: 'louchuan', L: 80, dir: s.i % 2 ? 1 : -1, t, seed: s.seed, body: burning ? '#1a0f0c' : '#1d2b40', rim: burning ? '#ff8a3c' : '#1d2b40', flag: burning ? null : '#27405e', wind: -(o.wind || 0) * 0.9 - 0.05, bob: 0.5 });
  });
  if ((o.chain || 0) > 0) { // 鎖鏈：同一排相鄰的船相連
    ctx.save(); ctx.strokeStyle = 'rgba(20,16,14,0.9)'; ctx.lineWidth = 2.6; ctx.setLineDash([5, 3]);
    const row = [0, 1].map((r) => sh.cao.filter((s) => s.r === r).sort((a, b) => a.x - b.x));
    row.forEach((list, r) => list.slice(0, -1).forEach((s, i) => { const k = clamp(o.chain * 14 - i - r * 0.5); if (k <= 0) return; const q = list[i + 1]; ctx.beginPath(); ctx.moveTo(s.x + 30, s.y - 6); ctx.lineTo(lerp(s.x + 30, q.x - 30, k), lerp(s.y - 6, q.y - 6, k) + Math.sin(k * Math.PI) * 5); ctx.stroke(); }));
    ctx.restore();
  }
  // 南岸聯軍
  sh.wu.forEach((s) => drawShip(ctx, s.x, s.y, { kind: 'mengchong', L: 64, dir: -1, t, seed: s.seed, body: '#3a1a14', rim: '#3a1a14', flag: '#7c1d16', wind: -(o.wind || 0) * 0.9 - 0.05, bob: 0.5, sail: 0 }));
  // 火船隊：由南岸斜向駛往北岸
  if (!o.noFireFleet) sh.fire.forEach((s) => {
    const p = F ? clamp(F.p * 1.12 - s.i * 0.012) : 0, e = ease.io2(p);
    const tx = target[0] + (s.i - 4.5) * 40, ty = N(tx) + 86 + (s.i % 2) * 14;
    const x = lerp(s.x, tx, e), y = lerp(s.y, ty, e) - Math.sin(e * Math.PI) * 26;
    const lit = F && F.t0 !== undefined && t > F.t0 - 0.9 + s.i * 0.05;
    if (p > 0.02 && p < 1) { ctx.save(); ctx.strokeStyle = 'rgba(240,246,248,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(x + 30, y + 14); ctx.stroke(); ctx.restore(); }
    drawShip(ctx, x, y, { kind: 'mengchong', L: 66, dir: -1, t, seed: s.seed, body: lit ? '#1a0f0c' : '#4a1c14', rim: lit ? '#ff8a3c' : '#4a1c14', flag: lit ? null : '#a8322a', wind: -(o.wind || 0) * 0.9 - 0.05, bob: 0.5, sail: p > 0.02 ? 1 : 0, belly: -1, cargo: true });
    if (lit) drawFire(ctx, x, y - 18, t, { w: 34, h: 70, rate: 22, life: 0.7, wind: -70 * (o.wind || 0.6), seed: s.seed, t0: F.t0 - 0.9 + s.i * 0.05, size: 22 });
  });
  // 燒起來的連環船與岸上營寨
  if (F && F.t0 !== undefined) {
    sh.cao.forEach((s) => { const t0 = ign(s); if (t > t0) { drawSmoke(ctx, s.x, s.y - 30, t, { w: 30, rate: 3, life: 3, wind: -90, rise: 150, seed: s.seed, t0, size: 44, power: 0.7 }); drawFire(ctx, s.x, s.y - 20, t, { w: 46, h: 96, rate: 20, life: 0.8, wind: -80, seed: s.seed, t0, size: 26 }); } });
    if (F.shore) for (let i = 0; i < 16; i++) { const x = 360 + i * 78, y = N(x) - 46 - (i % 3) * 30, t0 = F.shore + Math.abs(x - 800) / 300 + hash1(i) * 0.5; if (t > t0) { drawSmoke(ctx, x, y - 20, t, { w: 30, rate: 3, life: 3.4, wind: -90, rise: 170, seed: 200 + i, t0, size: 50, power: 0.7 }); drawFire(ctx, x, y, t, { w: 40, h: 80, rate: 18, life: 0.8, wind: -80, seed: 200 + i, t0, size: 24 }); } }
  }
  // 初戰：兩軍在江心相遇
  if (o.clash !== undefined && o.clash > 0) {
    const c = o.clash, mx = 960, my = FIELD.yc(960), a = clamp(c * 3) * clamp((1.25 - c) * 4);
    const arrow = (x0, y0, x1, y1, col, k) => { const ex = lerp(x0, x1, k), ey = lerp(y0, y1, k), ang = Math.atan2(y1 - y0, x1 - x0); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(ex, ey); ctx.stroke(); ctx.translate(ex, ey); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-12, -30); ctx.lineTo(-12, 30); ctx.closePath(); ctx.fill(); ctx.restore(); };
    const adv = ease.out3(clamp(c / 0.4)), back = ease.io2(clamp((c - 0.55) / 0.4));
    arrow(700, N(700) + 40, lerp(mx - 46, 760, back), lerp(my - 30, N(760) + 70, back), rgba(C.wei, 0.92), adv);
    arrow(1260, S(1260) - 30, mx + 46, my + 30, rgba(C.wu, 0.92), adv);
    if (c > 0.38 && c < 0.9) { const s = 60 * (1 + 0.2 * Math.sin(t * 20)); ctx.save(); ctx.translate(mx, my); ctx.fillStyle = rgba(C.redHi, 0.95); ctx.beginPath(); for (let i = 0; i < 16; i++) { const ang = (i / 16) * TAU, rr = i % 2 ? s * 0.45 : s; ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  }
  // 詐降書：一卷書信越過江面
  if (o.letter > 0 && o.letter < 1.25) {
    const k = clamp(o.letter), x0 = 1330, y0 = S(1330) - 10, x1 = 860, y1 = N(860) + 40, x = lerp(x0, x1, k), y = lerp(y0, y1, k) - Math.sin(k * Math.PI) * 120;
    ctx.save(); ctx.strokeStyle = 'rgba(26,21,18,0.75)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath();
    for (let i = 0; i <= 30 * k; i++) { const u = i / 30, px = lerp(x0, x1, u), py = lerp(y0, y1, u) - Math.sin(u * Math.PI) * 120; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.translate(x, y); ctx.rotate(-0.25); ctx.fillStyle = '#efe4c8'; ctx.strokeStyle = '#1a1512'; ctx.lineWidth = 2.5; ctx.fillRect(-30, -18, 60, 36); ctx.strokeRect(-30, -18, 60, 36);
    ctx.fillStyle = '#7a4a20'; ctx.fillRect(-36, -22, 8, 44); ctx.fillRect(28, -22, 8, 44); ctx.fillStyle = C.seal; ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  }
  // 東南風
  if ((o.wind || 0) > 0) {
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(0.5); ctx.translate(-W / 2, -H / 2);
    drawWind(ctx, t, { dir: -1, power: o.wind * 0.9, y0: 80, y1: H - 80, n: 30, color: '#f6fbff', seed: 6 });
    ctx.restore();
  }
  // 標籤
  if (lab > 0) {
    ctx.save(); ctx.globalAlpha = lab;
    const names = o.names ?? 1;   // 大地名與河名的透明度：鏡頭推近、會被畫面邊緣切到時調成 0
    const big = (text, x, y, col, size = 110) => drawText(ctx, { text, fam: 'brush', size, weight: 400, fill: col, stroke: 'rgba(244,236,214,0.92)', strokeW: 10, spacing: 0.14 }, x, y, names);
    big('烏林', 250, 250, '#1c3050'); big('赤壁', 1590, 900, '#7c1d16');
    if (o.river !== 0) drawText(ctx, { text: '長　江', fam: 'kai', size: 70, weight: 700, fill: 'rgba(236,246,248,0.75)', spacing: 0.5 }, 200, FIELD.yc(200) + 4, names);
    drawTag(ctx, 960, 104, '北岸　曹軍水陸大營', { size: 38, fam: 'kai', bg: '#1d2c44' });
    if (o.south !== 0) drawTag(ctx, 1010, 888, '南岸　孫劉聯軍', { size: 38, fam: 'kai', bg: '#4a1410' });
    ctx.restore();
  }
  // 指北與風向
  const cx = 1760, cy = 170, hud = o.hud === 0 ? 0 : 1;   // hud: 0 → 不畫指北針與風向（推近的鏡頭由場景自己畫在螢幕上）
  ctx.save(); ctx.globalAlpha = lab * hud;
  ctx.fillStyle = 'rgba(240,231,208,0.85)'; ctx.strokeStyle = '#1a1512'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cy, 54, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1a1512'; ctx.beginPath(); ctx.moveTo(cx, cy - 44); ctx.lineTo(cx - 12, cy + 6); ctx.lineTo(cx + 12, cy + 6); ctx.closePath(); ctx.fill();
  drawText(ctx, { text: '北', fam: 'kai', size: 30, weight: 700, fill: '#1a1512' }, cx, cy + 28, 1);
  ctx.restore();
  if ((o.wind || 0) > 0 && hud) {   // 東南風：由右下（東南）吹向左上（西北）
    ctx.save(); ctx.globalAlpha = clamp(o.wind * 1.5); ctx.translate(cx - 150, cy + 150); ctx.rotate(-Math.PI * 0.25);
    ctx.fillStyle = rgba(C.seal, 0.92); ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(34, -26); ctx.lineTo(13, -26); ctx.lineTo(13, 70); ctx.lineTo(-13, 70); ctx.lineTo(-13, -26); ctx.lineTo(-34, -26); ctx.closePath(); ctx.fill();
    ctx.restore();
    drawText(ctx, { text: '東南風', fam: 'brush', size: 70, weight: 400, fill: '#7c1d16', stroke: 'rgba(244,236,214,0.95)', strokeW: 9, spacing: 0.1 }, cx - 110, cy + 290, clamp(o.wind * 1.5));
  }
}
