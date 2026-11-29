'use strict';
/* 第五章〈火燒赤壁〉——全片高潮。
 * 鏡頭：A 風起 → B 火船揚帆 → C 曹軍觀望 → D 示意圖（二里餘）→ E 點火
 *      → 高潮（無旁白、逐拍卡點）：F1 齊燃 F2 撞入 F3 火海 F4 示意圖 F5 主帥望火
 *      → G「火烈風猛」→ H 示意圖（蔓延上岸）→ I 引文「煙炎張天」→ J 擂鼓大進 */
(() => {
  let K = null, FA5 = null, FB5 = null, FLT = null;
  const keys = (sc) => {
    if (K) return K;
    K = { c0: sc.start + sc.card, tB: LS('e2') + 0.7, tC: LS('e3') - 0.2, tD: LS('e4') - 0.2, tE: LS('e5') - 0.25, ign: M('ignite'), cEnd: M('climax_end'),
      tH: LS('e7') - 0.2, tI: LS('e8') - 0.2, tJ: LS('e10') - 0.3 };
    FA5 = makeFleet(101, [{ y: 4, L: 105, n: 28, jy: 6, par: 0.35 }, { y: 22, L: 150, n: 19, jy: 10, par: 0.45 }, { y: 70, L: 300, n: 9, jy: 22, par: 0.65 }], -400, W + 1100);
    FB5 = makeFleet(202, [{ y: 5, L: 78, n: 24, jy: 4 }, { y: 24, L: 118, n: 16, jy: 8 }, { y: 60, L: 185, n: 11, jy: 14 }, { y: 128, L: 300, n: 7, jy: 22 }, { y: 255, L: 470, n: 5, jy: 26, jit: 0.4 }], -350, W + 350);
    FLT = makeFleet(404, [{ y: 8, L: 150, n: 12, jy: 6, kind: 'mengchong' }, { y: 62, L: 270, n: 6, jy: 10, kind: 'mengchong' }], -100, W + 200);
    return K;
  };
  const B = (i) => beatT('climax', i);

  /* 燃燒的艦隊（側視全景）。ign(ship, x) 回傳每艘船的起火時間；o: hor, camX, fleet, red, tSmoke */
  function burn(ctx, t, o) {
    const hor = o.hor ?? 640, camX = o.camX || 0, fleet = o.fleet || FA5, red = o.red ?? 1, ign = o.ign;
    drawNightRiver(ctx, t, { horizon: hor, camX, red, moon: o.moon, fog: 0.5 });
    const far = fleet.filter((s) => s.row < (o.farRows ?? 2)), near = fleet.filter((s) => s.row >= (o.farRows ?? 2));
    const sx = (s) => s.x - camX * s.par, lit = (s) => clamp((t - ign(s, sx(s))) / 1.2);
    const g = ctxOf(BUF[0]); g.clearRect(0, 0, W, H);
    drawFleet(g, far, { hor, camX, t, dir: o.dir, wind: -0.6, flag: (s) => (lit(s) > 0 ? null : '#0a0f18'), lights: (s) => 0.8 * (1 - lit(s)), body: '#0a0705', rim: (s) => (lit(s) > 0 || red > 0.3 ? '#c8641f' : '#2b3f5e'), warm: (s) => Math.max(lit(s), red * 0.5) });
    drawReflection(ctx, BUF[0], hor, t, { alpha: 0.5, squash: 0.6 });
    ctx.drawImage(BUF[0], 0, 0);
    far.forEach((s) => { const x = sx(s), t0 = ign(s, x); if (t < t0 || x < -120 || x > W + 120) return; drawFire(ctx, x, hor + s.y - s.L * 0.22, t, { w: s.L * 0.55, h: s.L * 1.1, rate: 15, life: 0.9, wind: -70, seed: s.seed, t0, size: s.L * 0.22 }); });
    drawWaterGlint(ctx, hor, t, { x: W / 2, w: 1300 * red, color: '#ff9a3c', a: 0.8 * red, n: 320 });
    if (o.tSmoke !== undefined) drawSmoke(ctx, W / 2, hor - 70, t, { w: W * 1.15, rate: 11, life: 6.5, wind: -70, rise: 560, seed: 5, t0: o.tSmoke, size: 260, lit: 0.9, power: 0.85 });
    near.forEach((s) => {
      const x = sx(s), y = hor + s.y, k = lit(s), t0 = ign(s, x); if (x < -s.L || x > W + s.L) return;
      drawShip(ctx, x, y, { kind: s.kind, L: s.L, dir: o.dir ?? s.dir, t, seed: s.seed, wind: -0.6, flag: k > 0 ? null : '#070b12', lights: 0.9 * (1 - k), body: '#060403', rim: k > 0 || red > 0.3 ? '#ff8a3c' : '#3a5275', warm: Math.max(k, red * 0.6), reflect: 0.3 });
      if (t >= t0) { for (const [ox, sc] of [[-0.2, 0.8], [0.02, 1.1], [0.2, 0.7]]) drawFire(ctx, x + ox * s.L, y - s.L * (0.2 + 0.12 * sc), t, { w: s.L * 0.2, h: s.L * 0.55 * sc, rate: 26, life: 1.0, wind: -110, seed: s.seed + ox * 10, t0: t0 + Math.abs(ox) * 1.2, size: s.L * 0.085 * sc + 12 }); }
    });
    drawEmbers(ctx, W / 2, hor - 30, t, { w: W * 1.1, rate: 90 * red, life: 3.6, wind: -130, rise: 560, t0: o.tSmoke ?? -99, power: red, spread: 300 });
  }

  /* 張帆疾駛的火船（側視，跟拍）。tFire：點燃時間（undefined 表示還沒點火） */
  function runShips(ctx, t, o) {
    const hor = 640, tl = t - o.t0, camX = tl * 90, red = o.red || 0;
    drawNightRiver(ctx, t, { horizon: hor, camX, red, moon: { x: 1500, y: 190, r: 48 }, wind: 2.2, fog: 0.5 });
    drawWind(ctx, t, { dir: -1, power: 0.9, y0: 120, y1: 600, n: 26, color: '#dfe8f5', seed: 3 });
    const ships = [[1500, 30, 150, 1], [900, 44, 190, 2], [300, 36, 170, 3], [1250, 120, 300, 4], [520, 150, 340, 5], [1650, 230, 470, 6], [860, 290, 600, 7]];
    ships.forEach(([x0, dy, L, sd], i) => {
      const x = x0 - tl * (26 + L * 0.06) + Math.sin(t * 0.8 + sd) * 12, y = hor + dy, lit = o.tFire !== undefined ? clamp((t - o.tFire - (6 - i) * 0.26) / 0.8) : 0, t0 = (o.tFire ?? 1e9) + (6 - i) * 0.26;
      drawShip(ctx, x, y, { kind: 'mengchong', L, dir: -1, t, seed: sd, wind: -0.9, flag: lit > 0 ? null : '#a8322a', body: '#060403', rim: lit > 0 || red > 0.2 ? '#ff8a3c' : '#3a5275', warm: Math.max(lit, red * 0.5), sail: 1, belly: -1, cargo: true, reflect: 0.3, bob: 1.5 });
      drawDust(ctx, x - L * 0.5, y + 4, t, { w: L * 0.2, rate: 14, life: 0.9, drift: 160, rise: 26, size: L * 0.1, color: '#cfe0f5', power: 0.5, seed: sd });   // 船首浪花
      if (t >= t0) { drawSmoke(ctx, x + L * 0.1, y - L * 0.3, t, { w: L * 0.3, rate: 7, life: 2.6, wind: 260, rise: L * 0.9, seed: sd, t0, size: L * 0.26, lit: 1, power: 0.8 }); drawFire(ctx, x - L * 0.04, y - L * 0.16, t, { w: L * 0.42, h: L * 0.62, rate: 38, life: 0.9, wind: 150, seed: sd, t0, size: L * 0.12 + 10, growTime: 0.5 }); }
    });
    if (o.tFire !== undefined) { const fk = clamp((t - o.tFire) / 1.5); drawWaterGlint(ctx, hor, t, { x: W / 2, w: 1200 * fk, color: '#ff9a3c', a: 0.8 * fk, n: 260 }); drawEmbers(ctx, W / 2, hor + 40, t, { w: W, rate: 110, life: 2.2, wind: 420, rise: 380, t0: o.tFire + 0.2, power: fk, spread: 260 }); }
  }

  /* 風向標示（畫在螢幕上，不隨示意圖的鏡頭移動）：東南風＝由右下（東南）吹向左上（西北） */
  function windHud(ctx, x, y, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(-Math.PI * 0.25);
    ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(34, -26); ctx.lineTo(13, -26); ctx.lineTo(13, 70); ctx.lineTo(-13, 70); ctx.lineTo(-13, -26); ctx.lineTo(-34, -26); ctx.closePath();
    ctx.strokeStyle = 'rgba(244,236,214,0.95)'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = rgba(C.seal, 0.96); ctx.fill();
    ctx.restore();
    drawText(ctx, { text: '東南風', fam: 'brush', size: 78, weight: 400, fill: '#7c1d16', stroke: 'rgba(244,236,214,0.95)', strokeW: 10, spacing: 0.1 }, x + 8, y + 132, a);
  }

  function shotA(ctx, t, sc, k) { // 風起：接續上一章的靜夜，旗幟猛然揚起
    const tw = wordTime('e1', '颳起') - 0.4, wk = ease.out3(inv(tw, tw + 1.2, t)), hor = 650, tl = t - k.c0;
    withCam(ctx, { x: 960, y: 540, zoom: 1.05 + tl * 0.006 }, () => {
      drawNightRiver(ctx, t, { horizon: hor, moon: { x: 1480, y: 190, r: 50 }, wind: 0.2 + 2.4 * wk, fog: 1.5 - wk });
      drawFleet(ctx, FLT, { hor, t, dir: -1, wind: -(0.3 + 0.65 * wk), flag: '#7a1c16', lights: 0.5, body: '#060a12', rim: '#3a5275', reflect: 0.3, cargo: true, sail: wk > 0.6 ? 1 : 0, belly: -1, bob: 0.4 + wk });
      ctx.fillStyle = '#020305'; ctx.fillRect(420, 150, 13, 960); ctx.fillStyle = '#3f5a86'; ctx.fillRect(418, 150, 2, 960);
      drawFlag(ctx, 433, 166, 380, 200, t, -(0.3 + 0.68 * wk), '#6a1712', 4);
      drawFog(ctx, 2, hor + 20, 300, t * (8 + 120 * wk), 0.3 * (1 - wk * 0.7), '#9fb0c9');
    });
    drawWind(ctx, t, { dir: -1, power: wk, y0: 100, y1: 880, n: 34, color: '#dfe8f5', seed: 1 });
    drawTextStagger(ctx, { text: '東南風', fam: 'brush', size: 230, weight: 400, fill: 'pale', fat: 4, stroke: '#0a1220', strokeW: 18, spacing: 0.2, shadow: 0.9, glow: 'rgba(160,200,255,0.4)', glowR: 44, rough: 1, pop: 2 }, W / 2 + 200, 330, t - wordTime('e1', '東南風') + 0.25, 0.12, 0.35);
    drawTag(ctx, W / 2 + 200, 500, '「時東南風急」　《江表傳》', { t: t - wordTime('e1', '東南風') - 0.35, size: 40, fam: 'kai', bg: '#1d2c44' });
  }

  function shotC(ctx, t, k) { // 北岸：曹軍將士走出營寨張望
    const tl = t - k.tC, hor = 560, camX = tl * 8;
    drawNightRiver(ctx, t, { horizon: hor, camX, moon: { x: 1380, y: 160, r: 46 }, wind: 2 });
    for (let i = 0; i < 9; i++) { const x = 760 + i * 110 - tl * (12 + i * 2), L = 62 + i * 4; drawShip(ctx, x, hor + 10 + (i % 3) * 8, { kind: 'mengchong', L, dir: -1, t, seed: 30 + i, wind: -0.9, flag: '#a8322a', body: '#0a111d', rim: '#2b3f5e', sail: 1, belly: -1, cargo: true, reflect: 0.3 }); }
    drawFog(ctx, 2, hor + 10, 200, t * 30, 0.2, '#9fb0c9');
    // 前景：站在連環船上的曹軍士兵
    ctx.fillStyle = '#020305'; ctx.fillRect(0, 880, W, 220); ctx.fillStyle = '#3f5a86'; ctx.fillRect(0, 878, W, 3);
    for (let x = 30; x < W; x += 120) { ctx.fillStyle = '#020305'; ctx.fillRect(x, 800, 14, 90); ctx.fillStyle = '#3f5a86'; ctx.fillRect(x - 2, 800, 2, 86); }
    ctx.fillStyle = '#020305'; ctx.fillRect(0, 806, W, 12); ctx.fillStyle = '#3f5a86'; ctx.fillRect(0, 804, W, 2);
    drawSoldiers(ctx, 60, W - 60, 884, 250, { t, seed: 5, body: '#020305', rim: '#48679a', density: 0.56, spearRatio: 0.45, flags: '#05080e', wind: -0.9 });
    // 伸手指向江面的人
    ctx.strokeStyle = '#020305'; ctx.lineWidth = 16; ctx.lineCap = 'round';
    for (const x of [520, 1010, 1420]) { ctx.beginPath(); ctx.moveTo(x, 700); ctx.lineTo(x + 96, 640 + Math.sin(t * 2 + x) * 5); ctx.stroke(); }
    const tq = wordTime('e3', '黃蓋來投降') - 0.3;
    drawTextStagger(ctx, { text: '「蓋降！」', fam: 'brush', size: 190, weight: 400, fill: 'pale', fat: 4, stroke: '#0a1220', strokeW: 18, spacing: 0.06, shadow: 0.9, pop: 2 }, W / 2, 250, t - tq, 0.1, 0.3);
    drawTag(ctx, W / 2, 400, '「曹公軍吏士皆延頸觀望，指言蓋降」　《三國志・周瑜傳》', { t: t - tq - 0.8, size: 36, fam: 'kai', bg: '#1d2c44' });
  }

  function shotD(ctx, t, k) { // 示意圖：火船隊逼近，距曹營二里餘
    const p = lerp(0.18, 0.74, ease.io2(inv(k.tD - 0.3, k.tE + 0.3, t)));
    withCam(ctx, { x: 930, y: 500, zoom: 1.12 }, () => drawField(ctx, t, { labels: 1, chain: 1, wind: 1, hud: 0, river: 0, south: 0, fire: { p } }));
    windHud(ctx, 1700, 545);
    const tw = wordTime('e4', '二里多') - 0.3;
    drawStat(ctx, { x: 150, y: 760, text: '二里餘', label: '距離曹軍水寨（約一公里）', t: t - tw, size: 150, fill: 'fire', stroke: 'rgba(20,6,2,0.85)', strokeW: 14, anchor: 'l', labelSize: 40, labelFill: '#fff6e0' });
    drawSubBand(ctx, 0.42);
  }

  function shotE(ctx, t, k) { // 點火：黑暗中的一支火把
    const d = t - LS('e5'), hold = t - M('climax'), throwK = ease.in2(clamp(hold / 1.0));
    ctx.fillStyle = '#030202'; ctx.fillRect(0, 0, W, H);
    const tx = lerp(1000, 760, throwK), ty = lerp(560, 640, throwK) - Math.sin(throwK * Math.PI) * 190;
    const rg = ctx.createRadialGradient(tx, ty, 10, tx, ty, 620); rg.addColorStop(0, 'rgba(255,150,60,0.5)'); rg.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    drawShip(ctx, 700, 880, { kind: 'mengchong', L: 1500, dir: -1, t, seed: 1, body: '#050302', rim: '#b85a1c', sail: 0, cargo: true, bob: 0.3 });
    drawFigure(ctx, 1150, 792, 430, { t, wind: -0.7, hat: 'helmet', rim: '#ff9a3c', body: '#030202', rimDir: 1, plume: '#c9c2b4', seed: 3 });
    if (hold < 1.0) { ctx.strokeStyle = '#050302'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx, ty + 14); ctx.lineTo(tx + 30, ty + 96); ctx.stroke(); drawFire(ctx, tx, ty, t, { w: 14, h: 150, rate: 60, life: 0.5, wind: -160, seed: 2, size: 34 }); drawEmbers(ctx, tx, ty, t, { w: 30, rate: 40, life: 1.2, wind: -300, rise: 160, t0: -9, power: 1, spread: 80 }); }
    if (d >= 0) drawTextStagger(ctx, { text: '點火！', fam: 'brush', size: 300, weight: 400, fill: 'fire', fat: 10, stroke: '#240602', strokeW: 26, glow: 'rgba(255,90,20,0.6)', glowR: 60, shadow: 0.9, rough: 2, pop: 2.6, spacing: 0.06 }, W / 2 - 330, 300, d, 0.1, 0.25);
    drawFlash(ctx, 0.5 * punch(d, 10), '#ffd9a0');
    drawDim(ctx, clamp((hold - 1.1) / 0.3));                    // 屏息：重拍前的一瞬全黑
  }

  /* 高潮：每個分鏡的切換點都在拍點上 */
  function climax(ctx, t, k) {
    const bi = beatAt('climax', t), i = Math.max(0, bi.i), beat = punch(bi.since, 9);
    let hit = 0;
    if (i < 4) { // F1 火船齊燃
      const sh = shake(t, 14 * punch(t - B(0), 5), 1); ctx.save(); ctx.translate(sh[0], sh[1]);
      runShips(ctx, t, { t0: B(0) - 3, tFire: B(0), red: clamp((t - B(0)) / 1.6) * 0.7 }); ctx.restore(); hit = punch(t - B(0), 9);
    } else if (i < 8) { // F2 撞入連環船，由右向左引燃
      const t0 = B(4), sh = shake(t, 22 * punch(t - t0, 5), 2), camX = 200 + (t - t0) * 60;
      ctx.save(); ctx.translate(sh[0], sh[1]);
      withCam(ctx, { x: 960, y: 590, zoom: 1.16 }, () => burn(ctx, t, { hor: 640, camX, ign: (s, x) => t0 + (W + 200 - x) / 1500, red: clamp((t - t0) / 1.5) * 0.9, tSmoke: t0 }));
      ctx.restore(); hit = punch(t - t0, 9);
    } else if (i < 16) { // F3 全景火海
      const t0 = B(8), z = lerp(1.22, 1.0, ease.out3(inv(t0, B(16), t)));
      withCam(ctx, { x: 960, y: 600, zoom: z }, () => burn(ctx, t, { hor: 640, camX: 420 + (t - t0) * 26, ign: () => t0 - 6, red: 1, tSmoke: t0 - 8 }));
      hit = Math.max(punch(t - t0, 9), 0.35 * punch(t - B(12), 9));
    } else if (i < 20) { // F4 示意圖：火沿著連環船蔓延
      const t0 = B(16);
      withCam(ctx, { x: lerp(860, 940, inv(t0, B(20), t)), y: 470, zoom: lerp(1.5, 1.22, ease.out3(inv(t0, B(20), t))) }, () => drawField(ctx, t, { labels: 0, chain: 1, wind: 1, hud: 0, fire: { p: 1, t0: t0 - 0.2, spread: 520 } }));
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255,150,90,0.4)'; ctx.fillRect(0, 0, W, H); ctx.restore();
      hit = punch(t - t0, 9);
    } else { // F5 主帥望著自己的艦隊燒成火海（呼應開場）
      const t0 = B(20), kk = ease.ioSine(inv(t0, k.cEnd, t)), hor = 500;
      withCam(ctx, { x: lerp(905, 960, kk), y: lerp(512, 540, kk), zoom: lerp(1.085, 1.0, kk) }, () => {
        burn(ctx, t, { hor, camX: 0, fleet: FB5, farRows: 2, dir: 1, ign: () => t0 - 8, red: 1, tSmoke: t0 - 9 });
        drawCommanderDeck(ctx, t, { rim: '#ff8a3c', figRim: '#ff9a4a', wind: -0.75, flag: '#060302', rimDir: -1 });
      });
      hit = punch(t - t0, 9);
    }
    drawFlash(ctx, 0.06 * beat, '#ffb060');
    drawFlash(ctx, 0.8 * hit, '#fff0d0');
  }

  function shotG(ctx, t, k) { // 「火烈風猛，往船如箭」
    const t0 = k.cEnd;
    withCam(ctx, { x: 960, y: 597, zoom: 1.12 }, () => burn(ctx, t, { hor: 640, camX: 700 + (t - t0) * 40, ign: () => t0 - 20, red: 1, tSmoke: t0 - 24 }));
    const q = (text, tw, x, y) => { const d = t - tw; if (d < 0) return; drawTextStagger(ctx, { text, fam: 'brush', size: 190, weight: 400, fill: 'fire', fat: 8, stroke: '#200502', strokeW: 22, spacing: 0.1, shadow: 0.9, glow: 'rgba(255,90,20,0.5)', glowR: 44, rough: 1, pop: 2.2 }, x, y, d, 0.07, 0.28); };
    q('火烈風猛', wordTime('e6', '火烈') - 0.15, W / 2 - 250, 250); q('往船如箭', wordTime('e6', '火船') - 0.1, W / 2 + 250, 440);
    drawText(ctx, { text: '《江表傳》', fam: 'song', size: 36, weight: 700, fill: '#f3ddb4', shadow: 0.9, spacing: 0.1 }, W / 2 + 330, 262, clamp((t - LE('e6') + 1.2) / 0.4));
  }

  function shotH(ctx, t, k) { // 示意圖：連環船逃不掉，火延燒到岸上營寨
    const t0 = k.tH, tShore = wordTime('e7', '蔓延') - 0.6;
    withCam(ctx, { x: 930, y: lerp(520, 492, ease.io2(inv(tShore - 0.5, tShore + 1.5, t))), zoom: 1.14 }, () => drawField(ctx, t, { labels: 1, chain: 1, wind: 1, hud: 0, river: 0, south: 0, hiNorth: fade(t, t0 + 0.3, wordTime('e7', '大火') - 0.2, 0.4, 0.4), fire: { p: 1, t0: t0 - 9, spread: 520, shore: tShore } }));
    windHud(ctx, 1700, 575);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255,160,100,0.3)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    drawTag(ctx, 1000, 688, '首尾相接　無法散開', { t: t - (wordTime('e7', '想逃') - 0.3), a: fade(t, 0, tShore, 0, 0.4), size: 44, fam: 'kai', bg: '#4a1410' });
    drawTag(ctx, 1000, 688, '延燒岸上營落', { t: t - tShore - 0.4, size: 44, fam: 'kai', bg: '#4a1410' });
    drawSubBand(ctx, 0.42);
  }

  function shotI(ctx, t, k) { // 史書的一句話
    const t0 = k.tI;
    withCam(ctx, { x: 960, y: 540, zoom: 1.0 + (t - t0) * 0.004 }, () => burn(ctx, t, { hor: 580, camX: 300 + (t - t0) * 14, ign: () => t0 - 30, red: 1, tSmoke: t0 - 34 }));
    drawDim(ctx, 0.5 * fade(t, LS('e9') - 0.6, k.tJ + 0.3, 0.6, 0.2));
    drawQuote(ctx, { cols: ['煙炎張天', '人馬燒溺死者', '甚眾'], source: '《三國志・周瑜傳》', t, t0: LS('e9') - 0.3, t1: k.tJ + 0.2, times: charTimes('e9', '煙炎張天人馬燒溺死者甚眾'), cx: W / 2 + 40, cy: H * 0.42, size: 108, hi: ['煙炎張天'], fill: 'pale' });
  }

  function shotJ(ctx, t, k, sc) { // 周瑜擂鼓大進
    const t0 = k.tJ, tl = t - t0, period = 0.5106, n = Math.max(0, tl / period), hitT = (n % 1) * period, hor = 600;
    const sh = shake(t, 9 * punch(hitT, 8), 5);
    ctx.save(); ctx.translate(sh[0], sh[1]);
    burn(ctx, t, { hor, camX: 100 + tl * 30, ign: () => t0 - 40, red: 1, tSmoke: t0 - 44 });
    // 聯軍戰船自右向左衝鋒
    for (let i = 0; i < 5; i++) { const L = 240 + i * 80, x = W + 260 + i * 430 - tl * (330 + i * 60), y = hor + 80 + i * 62; drawShip(ctx, x, y, { kind: 'mengchong', L, dir: -1, t, seed: 60 + i, wind: -0.9, flag: '#c0281a', body: '#050302', rim: '#ff8a3c', warm: 0.7, sail: 1, belly: -1, reflect: 0.3, bob: 1.4 }); drawDust(ctx, x - L * 0.5, y + 4, t, { w: L * 0.2, rate: 12, life: 0.8, drift: 200, rise: 24, size: L * 0.1, color: '#ffd9b0', power: 0.5, seed: i }); }
    drawDrummer(ctx, 170, 1080, 400, hitT, { count: n, rim: '#ff8a3c' });
    ctx.restore();
    const tw = wordTime('e10', '全線崩潰') - 0.2;
    drawTextStagger(ctx, { text: '曹軍大敗', fam: 'brush', size: 240, weight: 400, fill: 'fire', fat: 10, stroke: '#240602', strokeW: 26, glow: 'rgba(255,90,20,0.55)', glowR: 56, shadow: 0.9, rough: 2, pop: 2.4, spacing: 0.1 }, W / 2 + 170, 300, t - tw, 0.1, 0.28);
    drawNameTag(ctx, { name: '周瑜', title: '率輕銳繼其後', color: C.wu, x: 1730, y: 500, t: t - t0 - 0.3, size: 100, a: fade(t, t0, tw, 0.01, 0.3) });
    drawFlash(ctx, 0.05 * punch(hitT, 10), '#ffb060'); drawFlash(ctx, 0.6 * punch(t - tw, 10), '#fff0d0');
  }

  SCENES.ch5 = {
    vignette: 0.5,
    letterbox: (t) => fade(t, M('climax') - 0.2, M('climax_end') + 0.3, 0.4, 0.8),
    draw(ctx, t, sc) {
      const k = keys(sc);
      if (t < k.tB) shotA(ctx, t, sc, k);
      else if (t < k.tC) runShips(ctx, t, { t0: k.tB });
      else if (t < k.tD) shotC(ctx, t, k);
      else if (t < k.tE) shotD(ctx, t, k);
      else if (t < k.ign) shotE(ctx, t, k);
      else if (t < k.cEnd) climax(ctx, t, k);
      else if (t < k.tH) shotG(ctx, t, k);
      else if (t < k.tI) shotH(ctx, t, k);
      else if (t < k.tJ) shotI(ctx, t, k);
      else shotJ(ctx, t, k, sc);
      cutDip(ctx, t, [k.tB, k.tC, k.tD, k.tE, k.tH, k.tI, k.tJ]);
      drawChapterCard(ctx, t - sc.start, sc.card, '第五章', '火燒赤壁', { tint: '#5a160a', fill: 'fire', glow: 'rgba(255,90,20,0.5)' });
    },
  };
})();
