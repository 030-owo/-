'use strict';
/* 剪影舞台：依調色盤畫出天空、日月、遠山、霧與地面，讓人物與軍隊的剪影在上面演出。 */
const PAL = {
  dusk: { sky: ['#241a2c', '#5e3540', '#b7693c', '#eeb468'], mtn: ['#5b3a46', '#2a1a24'], ground: '#120b0e', fog: '#eab98c', rim: '#f2a85a', sun: { x: 1420, y: 590, r: 64, color: '#ffe0aa' } },
  night: { sky: ['#04060c', '#0a1322', '#16263c', '#27405e'], mtn: ['#22334e', '#0f1a2c'], ground: '#04060a', fog: '#9fb0c9', rim: '#48679a' },
  rain: { sky: ['#14181c', '#232a30', '#38434a', '#566269'], mtn: ['#3b464d', '#1b2226'], ground: '#0a0d0f', fog: '#9aa7ad', rim: '#8b9aa3' },
  blood: { sky: ['#0d0404', '#34100a', '#742414', '#c5562a'], mtn: ['#3c1611', '#180706'], ground: '#090303', fog: '#d98a5a', rim: '#ff8a3c' },
  hall: { sky: ['#0b0706', '#1c110b', '#2e1c10', '#4a2f18'], mtn: ['#1c120c', '#0c0705'], ground: '#070403', fog: '#c99a5c', rim: '#e0a85a' },
  dawn: { sky: ['#1a2233', '#46506a', '#a0828a', '#f0c9a0'], mtn: ['#4a5068', '#232a3c'], ground: '#0c1018', fog: '#e9d6c2', rim: '#f6d9b0' },
};
function stageGroundY(x, o = {}) { return (o.horizon ?? 760) + (fbm1((x + (o.camX || 0)) / 260, 3, (o.seed || 1) + 9) - 0.5) * (o.bumps ?? 24); }
/* o: pal, horizon(地面高度), camX, seed, sun(false 或 {x,y,r,color}), bumps, mtn(false 不畫山) */
function drawStage(ctx, t, o = {}) {
  const P = PAL[o.pal || 'dusk'], hor = o.horizon ?? 760, camX = o.camX || 0, seed = o.seed || 1;
  const lg = ctx.createLinearGradient(0, 0, 0, hor);
  P.sky.forEach((c, i) => lg.addColorStop(i / (P.sky.length - 1), c));
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, hor + 40);
  const sun = o.sun === false ? null : o.sun || P.sun;
  if (sun) {
    const sx = sun.x - camX * 0.03, R = sun.r * 6;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.85; ctx.drawImage(glowSprite(sun.color, 128, 1.5), sx - R, sun.y - R, R * 2, R * 2); ctx.restore();
    ctx.fillStyle = rgba(sun.color, 0.96); ctx.beginPath(); ctx.arc(sx, sun.y, sun.r, 0, TAU); ctx.fill();
  }
  drawFog(ctx, 0, hor * 0.12, hor * 0.42, t * 6 + camX * 0.05, 0.22, P.fog);
  if (o.mtn !== false) {
    const m1 = inkMountain('st1' + (o.pal || 'dusk') + seed, 2800, 430, { seed: seed * 3 + 1, base: 425, amp: 260, freq: 1 / 520, color: P.mtn[0], alpha: 0.9, mist: 0.85, jag: 0.35 });
    ctx.drawImage(m1, -250 - camX * 0.08, hor - 398);
    drawFog(ctx, 1, hor - 200, 220, -t * 10 + camX * 0.12, 0.38, P.fog);
    const m2 = inkMountain('st2' + (o.pal || 'dusk') + seed, 3000, 360, { seed: seed * 3 + 2, base: 352, amp: 230, freq: 1 / 380, color: P.mtn[1], alpha: 0.97, mist: 0.55, jag: 0.5 });
    ctx.drawImage(m2, -350 - camX * 0.16, hor - 326);
  }
  drawFog(ctx, 2, hor - 120, 160, t * 16 + camX * 0.3, 0.45, P.fog);
  ctx.fillStyle = P.ground;
  ctx.beginPath(); ctx.moveTo(-10, H + 10);
  for (let x = -10; x <= W + 24; x += 24) ctx.lineTo(x, stageGroundY(x, o));
  ctx.lineTo(W + 10, H + 10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgba(P.rim, 0.35); ctx.lineWidth = 2;
  ctx.beginPath(); for (let x = -10; x <= W + 24; x += 24) { const y = stageGroundY(x, o); if (x < 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke();
  return P;
}
/* 鏡頭切換時的極短暗場，times 為各切點 */
function cutDip(ctx, t, times, k = 10) {
  let d = 0; for (const c of times) d = Math.max(d, punch(Math.abs(t - c), k));
  if (d > 0.02) { ctx.fillStyle = `rgba(0,0,0,${clamp(d)})`; ctx.fillRect(0, 0, W, H); }
}

/* 展開的帛書（信）。open 0..1 橫向展開的程度 */
function drawScroll(ctx, cx, cy, w, h, open) {
  const ww = Math.max(2, w * ease.out3(clamp(open)));
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#e6dbc0'; ctx.fillRect(cx - ww / 2, cy - h / 2, ww, h);
  ctx.shadowColor = 'transparent';
  ctx.beginPath(); ctx.rect(cx - ww / 2, cy - h / 2, ww, h); ctx.clip();
  ctx.drawImage(paperTexture('light'), 0, 0);
  ctx.fillStyle = 'rgba(120,78,28,0.4)'; ctx.fillRect(cx - ww / 2, cy - h / 2, ww, 18); ctx.fillRect(cx - ww / 2, cy + h / 2 - 18, ww, 18);
  ctx.fillStyle = 'rgba(120,78,28,0.5)'; ctx.fillRect(cx - ww / 2, cy - h / 2 + 24, ww, 2); ctx.fillRect(cx - ww / 2, cy + h / 2 - 26, ww, 2);
  const lg = ctx.createLinearGradient(cx - ww / 2, 0, cx + ww / 2, 0);
  lg.addColorStop(0, 'rgba(60,35,10,0.45)'); lg.addColorStop(0.06, 'rgba(60,35,10,0)'); lg.addColorStop(0.94, 'rgba(60,35,10,0)'); lg.addColorStop(1, 'rgba(60,35,10,0.45)');
  ctx.fillStyle = lg; ctx.fillRect(cx - ww / 2, cy - h / 2, ww, h);
  ctx.restore();
  for (const s of [-1, 1]) { // 兩側的卷軸
    const x = cx + s * (ww / 2);
    const g2 = ctx.createLinearGradient(x - 16, 0, x + 16, 0); g2.addColorStop(0, '#2a1608'); g2.addColorStop(0.45, '#7a4a20'); g2.addColorStop(1, '#221206');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.roundRect(x - 16, cy - h / 2 - 34, 32, h + 68, 10); ctx.fill();
    ctx.fillStyle = C.gold; ctx.fillRect(x - 20, cy - h / 2 - 40, 40, 12); ctx.fillRect(x - 20, cy + h / 2 + 28, 40, 12);
  }
}

/* 東吳的朝堂：樑柱、燭火、遠處的屏風與高台 */
function drawHall(ctx, t, o = {}) {
  const lg = ctx.createLinearGradient(0, 0, 0, H);
  lg.addColorStop(0, '#0e0806'); lg.addColorStop(0.5, '#3c2411'); lg.addColorStop(1, '#0d0705');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  const rg = ctx.createRadialGradient(W / 2, 430, 30, W / 2, 430, 980);
  rg.addColorStop(0, `rgba(255,186,98,${clamp(0.85 * (o.light ?? 1))})`); rg.addColorStop(0.5, 'rgba(190,100,34,0.36)'); rg.addColorStop(1, 'rgba(60,20,6,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  // 屏風與高台
  ctx.fillStyle = '#0a0503';
  ctx.fillRect(W / 2 - 300, 235, 600, 280);
  ctx.beginPath(); ctx.moveTo(W / 2 - 350, 240); ctx.quadraticCurveTo(W / 2, 200, W / 2 + 350, 240); ctx.lineTo(W / 2 + 330, 262); ctx.lineTo(W / 2 - 330, 262); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(217,178,95,0.4)'; ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(W / 2 - 300 + i * 100, 262); ctx.lineTo(W / 2 - 300 + i * 100, 515); ctx.stroke(); }
  for (let i = 0; i < 3; i++) { const w = 420 + i * 90, y = 515 + i * 26; ctx.fillStyle = i % 2 ? '#0c0604' : '#120805'; ctx.fillRect(W / 2 - w, y, w * 2, 28); ctx.fillStyle = 'rgba(217,178,95,0.25)'; ctx.fillRect(W / 2 - w, y, w * 2, 2); }
  if (o.throne !== false) { // 高台上端坐的孫權（遠景小影）
    ctx.fillStyle = '#060302';
    ctx.beginPath(); ctx.ellipse(W / 2, 404, 15, 18, 0, 0, TAU); ctx.fill(); ctx.fillRect(W / 2 - 9, 376, 18, 12);
    ctx.beginPath(); ctx.moveTo(W / 2 - 62, 515); ctx.quadraticCurveTo(W / 2 - 50, 425, W / 2 - 16, 420); ctx.lineTo(W / 2 + 16, 420); ctx.quadraticCurveTo(W / 2 + 50, 425, W / 2 + 62, 515); ctx.closePath(); ctx.fill();
    ctx.fillRect(W / 2 - 110, 498, 220, 18);
  }
  // 地面的反光
  const fl = ctx.createLinearGradient(0, 593, 0, H); fl.addColorStop(0, 'rgba(230,140,60,0.55)'); fl.addColorStop(1, 'rgba(20,8,3,0)');
  ctx.fillStyle = fl; ctx.fillRect(0, 593, W, H - 593);
  // 樑柱與燭台
  for (let i = 2; i >= 0; i--) {
    const k = i / 2, xl = lerp(120, 560, k), w = lerp(150, 56, k), bot = lerp(H + 40, 640, k);
    for (const s of [-1, 1]) {
      const x = W / 2 + s * (W / 2 - xl);
      ctx.fillStyle = '#070302'; ctx.fillRect(x - w / 2, -10, w, bot + 10);
      ctx.fillStyle = `rgba(230,150,70,${0.3 + 0.2 * k})`; ctx.fillRect(x - s * w / 2 - (s > 0 ? 3 : 0), -10, 3, bot + 10);
      const cx = x - s * (w * 0.9 + 26 * (1.4 - k)), cy = bot - lerp(330, 120, k), sc = lerp(1.5, 0.6, k);
      ctx.fillStyle = '#070302'; ctx.fillRect(cx - 3 * sc, cy, 6 * sc, bot - cy); ctx.fillRect(cx - 16 * sc, cy, 32 * sc, 5 * sc);
      drawFire(ctx, cx, cy - 2, t, { w: 8 * sc, h: 44 * sc, rate: 26, life: 0.55, seed: i * 2 + (s > 0 ? 1 : 0), size: 13 * sc });
    }
  }
  // 垂幔
  ctx.fillStyle = '#2a0b08';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 70);
  for (let i = 8; i >= 0; i--) ctx.quadraticCurveTo((i + 0.5) * (W / 8), 150, i * (W / 8), 70);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(217,178,95,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(W, 70); for (let i = 8; i >= 0; i--) ctx.quadraticCurveTo((i + 0.5) * (W / 8), 150, i * (W / 8), 70); ctx.stroke();
}
/* 兩列朝臣的背影。a(i) 回傳第 i 人的不透明度 */
function drawCourtiers(ctx, t, o = {}) {
  const list = [];
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const k = i / 4; list.push({ x: W / 2 + s * lerp(560, 250, k), y: lerp(1090, 700, k), h: lerp(470, 170, k), k, s, i }); }
  list.sort((a, b) => a.y - b.y);
  list.forEach((p, n) => drawFigure(ctx, p.x, p.y, p.h, { t, wind: 0.02 * p.s, hat: 'guan', body: '#050302', rim: '#d08a38', rimDir: -p.s, seed: n, detail: p.h > 260, lean: (o.bow ?? 0) * 0.06 * p.s }));
  return list;
}
