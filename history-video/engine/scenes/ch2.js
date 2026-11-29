'use strict';
/* 第二章〈長坂坡〉：劉備攜民南撤、曹操輕騎追擊、長坂之敗、張飛斷橋、趙雲救主、退守夏口。
 * 鏡頭：A 地圖（南撤）→ B 逃難隊伍 → C 追擊的騎兵 → D 地圖（追上、潰敗）→ E 斷橋 → F 趙雲 → G 地圖（東走夏口） */
(() => {
  let K = null;
  const keys = (sc) => {
    if (K) return K;
    const c0 = sc.start + sc.card;
    K = {
      c0, tB: LS('b4') - 0.2, tC: LS('b6') - 0.2, tD: LS('b7') - 0.2, tE: LS('b9') - 0.2, tF: LS('b10') - 0.2, tG: LS('b11') - 0.2,
      camA: [[c0 - 0.6, 112.3, 32.35, 3.2], [LE('b1') + 0.2, 112.2, 32.25, 4.8], [LE('b2'), 112.25, 32.4, 4.2], [LS('b3') + 2.8, 112.05, 31.35, 3.3], [LS('b4'), 112.0, 31.25, 3.4]],
      camD: [[LS('b7') - 0.2, 111.95, 31.4, 4.2], [LE('b7'), 111.82, 30.9, 6.2], [LE('b8') + 0.3, 112.0, 30.95, 5.4]],
      camG: [[LS('b11') - 0.2, 112.2, 30.95, 4.6], [LE('b11'), 113.35, 30.7, 3.5], [LS('b12') + 1.4, 113.2, 31.7, 1.65], [sc.end, 113.2, 31.7, 1.7]],
      tHit: wordTime('b7', '追上') + 0.15,
      tFlee: wordTime('b3', '往南撤') - 0.3,
      tGoal: wordTime('b3', '江陵') - 0.4,
    };
    return K;
  };
  const terr = (extra = []) => [
    { key: 'liubiao', poly: TERR.liubiao, color: C.tJing, a: 0.6 },
    { key: 'caoNorth', poly: TERR.caoNorth, color: C.tWei, a: 1 },
    { key: 'jingNorth', poly: TERR.jingNorth, color: C.tWei, a: 1 },
    { key: 'sun', poly: TERR.sun, color: C.tWu, a: 1 },
    ...extra,
  ];
  const tagAt = (ctx, cam, t, lon, lat, text, t0, t1, o = {}) => { const [x, y] = mapScreen(cam, lon, lat); drawTag(ctx, x + (o.dx || 0), y + (o.dy || 0), text, { t: t - t0, a: fade(t, t0, t1, 0.01, 0.4), ...o }); };

  function shotA(ctx, t, sc, k) {
    const cam = camAt(k.camA, t);
    drawMapBase(ctx, cam, t, { terr: terr() });
    const pCao = lerp(0.3, 0.84, ease.io2(inv(LS('b2'), LE('b3'), t)));
    drawRoute(ctx, cam, 'caoSouth', ROUTE.caoSouth, pCao, { color: C.wei, w: 24 });
    const pFlee = ease.out2(inv(k.tFlee, k.tB + 0.5, t)) * 0.46;
    drawRoute(ctx, cam, 'liubeiFlee', ROUTE.liubeiFlee, pFlee, { color: C.shu, w: 18 });
    const city = (n, o = {}) => drawCity(ctx, cam, n, o);
    city('宛', { color: C.wei }); city('新野', { color: C.wei, dx: -22 }); city('襄陽', { kind: 'capital', color: C.wei, dx: 26, dy: 16 });
    city('樊城', { color: C.shu, dx: -24, dy: -10 });
    city('當陽長坂', { kind: 'dot', size: 28, a: inv(k.tFlee, k.tFlee + 0.6, t), dx: -18 });
    const ga = inv(k.tGoal, k.tGoal + 0.4, t);
    city('江陵', { color: '#9a7a2a', a: ga, t: t - k.tGoal });
    if (ga > 0) { const [x, y] = mapScreen(cam, 112.19, 30.36); ctx.strokeStyle = rgba(C.seal, 0.8 * ga * (0.5 + 0.5 * Math.sin(t * 6))); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 34 + 6 * Math.sin(t * 6), 0, TAU); ctx.stroke(); }
    tagAt(ctx, cam, t, 112.19, 30.36, '江陵　軍資所在', k.tGoal + 0.2, k.tB + 0.3, { dx: 50, dy: -60, anchor: 'l' });
    tagAt(ctx, cam, t, 112.1, 32.1, '劉備　屯樊城', LS('b1') + 0.3, k.tFlee, { dx: -40, dy: -70, anchor: 'r', bg: '#1f3a2a' });
    tagAt(ctx, cam, t, 112.16, 31.96, '劉琮已降　無人告知', wordTime('b2', '沒有人') - 0.3, k.tFlee + 0.6, { dx: 44, dy: 84, anchor: 'l', bg: '#1d2c44' });
    const pc = routePoint(cam, 'caoSouth', ROUTE.caoSouth, pCao);
    drawArmy(ctx, pc[0] + 52, pc[1] - 30, '曹', C.wei, { t: t - k.c0 + 0.5 });
    const pl = pFlee > 0 ? routePoint(cam, 'liubeiFlee', ROUTE.liubeiFlee, pFlee) : mapScreen(cam, 112.1, 32.1);
    drawArmy(ctx, pl[0] - 56, pl[1] + 34, '劉', C.shu, { t: t - LS('b1') + 0.1 });
    drawNameTag(ctx, { name: '劉備', title: '左將軍・四十八歲', color: C.shu, x: 1730, y: 90, t: t - LS('b1') - 0.6, a: fade(t, LS('b1') + 0.5, LE('b2') + 0.5, 0.01, 0.5) });
    drawSubBand(ctx, 0.42);
  }

  function shotB(ctx, t, k) {
    const tl = t - k.tB, camX = tl * 22, o = { pal: 'dusk', horizon: 770, camX, seed: 3 };
    drawStage(ctx, t, o);
    drawRefugees(ctx, -100, W + 100, 744, 46, { t, dir: -1, speed: 9, seed: 5, body: '#3b2631', alpha: 0.8, density: 0.8 });
    drawDust(ctx, W / 2, 806, t, { w: W, rate: 8, life: 3.2, drift: 40, rise: 70, size: 100, color: '#c99666', power: 0.45, seed: 2 });
    drawRefugees(ctx, -160, W + 160, 806, 112, { t, dir: -1, speed: 21, seed: 1, body: '#0d0809' });
    drawGrass(ctx, 1050, t, { seed: 2, h: 96, wind: -0.2, camX, color: '#050304' });
    // 三個數字
    const outA = fade(t, k.tB, LS('b5') + 0.5, 0.01, 0.5);
    const st = (x, text, unit, label, tw) => drawStat(ctx, { x, y: 270, text, unit, label, t: t - tw, size: 138, fill: 'pale', a: outA, anchor: 'l', labelSize: 44 });
    st(190, '十餘萬', '人', '跟隨的百姓', wordTime('b4', '十幾萬') - 0.15);
    st(800, '數千', '輛', '輜重車', wordTime('b4', '幾千輛') - 0.15);
    st(1300, '十餘', '里', '一天只能走', wordTime('b4', '十幾里') - 0.3);
    // 劉備的話
    const q0 = wordTime('b5', '成大事') - 0.25;
    drawDim(ctx, 0.6 * fade(t, q0 - 0.3, k.tC + 0.2, 0.5, 0.2));
    drawQuote(ctx, { cols: ['夫濟大事必以人為本', '今人歸吾', '吾何忍棄去'], source: '《三國志・先主傳》', t, t0: q0, t1: k.tC + 0.2, size: 74, cy: H * 0.415, hi: ['以人為本'], step: 0.13 });
  }

  function shotC(ctx, t, k) {
    const tl = t - k.tC, camX = tl * 300, o = { pal: 'night', horizon: 790, camX: camX * 0.45, seed: 6, sun: { x: 1850, y: 104, r: 44, color: '#e2ebff' } };
    drawStage(ctx, t, o);
    const layer = (y, s, n, body, sd, a, drift) => { for (let i = 0; i < n; i++) { const x = ((i + 0.5 + hash2(i, 7, sd) * 0.5) / n) * (W + 500) - 250 - ((tl * drift) % 60) + Math.sin(t * 0.9 + i * 2) * 26; drawRider(ctx, x, y + (hash2(i, 8, sd) - 0.5) * 10, s * (0.9 + 0.2 * hash2(i, 9, sd)), { t, dir: -1, seed: sd * 10 + i, body, gait: 2.9, alpha: a, flag: i % 4 === 1 ? body : null }); } };
    layer(772, 92, 15, '#2a3d5a', 3, 0.85, 20);
    drawDust(ctx, W / 2 + 200, 800, t, { w: W * 1.2, rate: 22, life: 1.5, drift: 560, rise: 80, size: 110, color: '#4a5c78', power: 0.6, seed: 1 });
    layer(826, 168, 9, '#0d1522', 4, 1, 30);
    drawDust(ctx, W / 2 + 200, 860, t, { w: W * 1.3, rate: 26, life: 1.3, drift: 760, rise: 110, size: 150, color: '#6a7c98', power: 0.7, seed: 5 });
    layer(950, 330, 4, '#04070c', 5, 1, 44);
    drawWind(ctx, t, { dir: 1, power: 0.9, y0: 260, y1: 940, n: 34, color: '#cfe0ff', seed: 2 });
    const st = (x, text, label, tw, unit) => drawStat(ctx, { x, y: 250, text, unit, label, t: t - tw, size: 138, fill: 'pale', anchor: 'l', labelSize: 44, glow: 'rgba(120,170,255,0.35)' });
    st(190, '五千', '曹操親率精騎', wordTime('b6', '五千') - 0.15);
    st(760, '一日一夜', '晝夜不停', wordTime('b6', '一天一夜') - 0.15);
    st(1400, '三百', '急行軍', wordTime('b6', '三百') - 0.15, '餘里');
  }

  function shotD(ctx, t, sc, k) {
    const cam = camAt(k.camD, t), hit = k.tHit, sh = shake(t, 20 * punch(t - hit, 6), 4);
    ctx.save(); ctx.translate(sh[0], sh[1]);
    drawMapBase(ctx, cam, t, { terr: terr() });
    drawRoute(ctx, cam, 'liubeiFlee', ROUTE.liubeiFlee, 1, { color: C.shu, w: 18 });
    drawRoute(ctx, cam, 'caoChase', ROUTE.caoChase, lerp(0.15, 1, ease.in2(inv(k.tD, hit, t))), { color: C.wei, w: 26 });
    const tBreak = wordTime('b8', '突圍') - 1.2;
    drawRoute(ctx, cam, 'liubeiBreak', ROUTE.liubeiEast.slice(0, 3), ease.out2(inv(tBreak, tBreak + 1.8, t)), { color: C.shu, w: 13, dash: true });
    drawCity(ctx, cam, '襄陽', { kind: 'capital', color: C.wei, dx: 26 }); drawCity(ctx, cam, '江陵', { color: '#9a7a2a' }); drawCity(ctx, cam, '漢津', { kind: 'dot', size: 28, a: inv(tBreak, tBreak + 0.5, t) });
    if (t >= hit) {
      const [x, y] = mapScreen(cam, 111.79, 30.82);
      const rg = ctx.createRadialGradient(x, y, 10, x, y, 300); rg.addColorStop(0, `rgba(180,30,20,${0.55 * clamp((t - hit) / 0.6)})`); rg.addColorStop(1, 'rgba(180,30,20,0)');
      ctx.fillStyle = rg; ctx.fillRect(x - 320, y - 320, 640, 640);
      drawCity(ctx, cam, '當陽長坂', { kind: 'battle', t: t - hit, time: t, size: 80, label: false });
      drawTextStagger(ctx, { text: '當陽長坂', fam: 'brush', size: 130, weight: 400, fill: '#5a0f0a', stroke: 'rgba(244,236,214,0.95)', strokeW: 12, spacing: 0.1, pop: 2 }, x + 20, y - 150, t - hit, 0.08, 0.35);
    }
    tagAt(ctx, cam, t, 111.79, 30.82, '劉備軍潰敗　棄妻子而走', LS('b8') + 0.2, wordTime('b8', '只帶著') + 0.4, { dx: 60, dy: 96, anchor: 'l', bg: '#4a1410' });
    tagAt(ctx, cam, t, 111.79, 30.82, '諸葛亮・張飛・趙雲等數十騎', wordTime('b8', '只帶著'), k.tE + 0.2, { dx: 60, dy: 96, anchor: 'l', bg: '#1f3a2a' });
    ctx.restore();
    drawFlash(ctx, 0.7 * punch(t - hit, 10));
    drawSubBand(ctx, 0.42);
  }

  function shotE(ctx, t, k) {
    const tl = t - k.tE, o = { pal: 'blood', horizon: 800, camX: tl * 5, seed: 8, sun: false, bumps: 8 };
    const t1 = wordTime('b9', '我就是') - 0.15, t2 = wordTime('b9', '誰敢來') - 0.15, sh = shake(t, 16 * Math.max(punch(t - t1, 7), punch(t - t2, 7)), 9);
    ctx.save(); ctx.translate(sh[0], sh[1]);
    drawStage(ctx, t, o);
    // 河谷與斷橋
    ctx.fillStyle = '#1c0907'; ctx.beginPath(); ctx.moveTo(930, 792); ctx.lineTo(1130, 792); ctx.lineTo(1320, H + 20); ctx.lineTo(700, H + 20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,140,60,0.28)'; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) { const v = hash1(i * 3 + 5), y = 800 + v * 270, hw = lerp(90, 290, v), x = 1010 + (hash1(i * 3 + 6) - 0.5) * hw * 1.5 + Math.sin(t * 1.5 + i) * 10; ctx.beginPath(); ctx.moveTo(x - 30 * (0.5 + v), y); ctx.lineTo(x + 30 * (0.5 + v), y); ctx.stroke(); }
    ctx.fillStyle = '#080303';
    ctx.fillRect(700, 776, 190, 14); ctx.fillRect(1160, 776, 120, 14);                       // 兩岸殘存的橋面
    for (const x of [720, 790, 860, 1175, 1250]) ctx.fillRect(x, 786, 12, 80);
    ctx.save(); ctx.translate(890, 780); ctx.rotate(0.5); ctx.fillRect(0, 0, 90, 11); ctx.restore();   // 垂落的斷板
    // 對岸：停步不前的曹軍
    drawSoldiers(ctx, 1290, W + 80, 792, 84, { t, seed: 3, body: '#120605', flags: '#120605', wind: -0.5, density: 0.36, spearRatio: 0.1 });
    drawSoldiers(ctx, 1270, W + 80, 832, 112, { t, seed: 7, body: '#080303', rim: '#8a3216', flags: '#080303', wind: -0.5, density: 0.4, spearRatio: 0.1 });
    for (let i = 0; i < 3; i++) drawRider(ctx, 1400 + i * 190, 846, 190, { t, dir: -1, seed: 20 + i, body: '#060202', stand: true, flag: i === 1 ? '#060202' : null });
    // 橋頭：橫矛立馬的張飛
    drawRider(ctx, 470, 806, 360, { t, dir: 1, seed: 2, body: '#050202', stand: true, spear: 'level' });
    drawEmbers(ctx, W / 2, 780, t, { w: W, rate: 20, life: 3.5, wind: -50, rise: 500, t0: -99, power: 0.6, spread: 240 });
    drawGrass(ctx, 1062, t, { seed: 5, h: 80, wind: -0.3, color: '#050202' });
    ctx.restore();
    // 砸下的原話
    const q = (text, tw, y, size) => { const d = t - tw; if (d < 0) return; drawTextStagger(ctx, { text, fam: 'brush', size, weight: 400, fill: 'fire', fat: 6, stroke: '#200502', strokeW: 18, spacing: 0.08, shadow: 0.9, glow: 'rgba(255,90,20,0.45)', glowR: 40, rough: 1, pop: 2.2 }, W / 2 + 60, y, d, 0.05, 0.28); };
    q('身是張益德也', t1, 250, 150); q('可來共決死！', t2, 430, 150);
    drawText(ctx, { text: '《三國志・張飛傳》', fam: 'song', size: 36, weight: 700, fill: '#e9d6b0', shadow: 0.9, spacing: 0.1 }, W / 2 + 60, 548, clamp((t - t2 - 0.7) / 0.4));
    drawNameTag(ctx, { name: '張飛', title: '率二十騎斷後', color: C.shu, x: 150, y: 110, t: t - k.tE - 0.3, size: 96 });
    drawFlash(ctx, 0.5 * Math.max(punch(t - t1, 12), punch(t - t2, 12)), '#ffd9a0');
  }

  function shotF(ctx, t, k) {
    const tl = t - k.tF, camX = tl * 320, o = { pal: 'blood', horizon: 792, camX: camX * 0.4, seed: 11, sun: false };
    drawStage(ctx, t, o);
    drawFireLine(ctx, -200, W + 200, 772, t, { n: 8, h: 150, w: 70, wind: 90, seed: 4, ignite: () => -99, rate: 20, size: 42, smokePower: 0.7 });
    // 被甩在後面的敵軍
    const off = (tl * 420) % 300;
    ctx.save(); ctx.translate(off, 0);
    drawSoldiers(ctx, -400, W + 100, 800, 96, { t, seed: 13, body: '#120605', flags: '#120605', wind: 0.6, density: 0.5, march: true });
    ctx.restore();
    // 箭雨
    ctx.strokeStyle = 'rgba(20,6,4,0.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const u = ((t * (0.8 + hash1(i * 5) * 0.6) + hash1(i * 5 + 1)) % 1), x = W + 200 - u * (W + 600) + hash1(i * 5 + 2) * 400, y = 80 + hash1(i * 5 + 3) * 520 + u * 330; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 74, y - 30); ctx.stroke(); }
    drawDust(ctx, 1150, 840, t, { w: 500, rate: 26, life: 1.2, drift: 700, rise: 100, size: 150, color: '#7a3a22', power: 0.8, seed: 5 });
    const rx = 900 + Math.sin(t * 0.8) * 46;
    const gl = glowSprite('#fff2dc', 128, 1.6); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.28; ctx.drawImage(gl, rx - 420, 560, 840, 420); ctx.restore();
    drawRider(ctx, rx, 838, 380, { t, dir: -1, seed: 1, body: '#efe8da', gait: 3.1 });
    drawEmbers(ctx, W / 2, 800, t, { w: W, rate: 44, life: 2.4, wind: 260, rise: 420, t0: -99, power: 0.9, spread: 260 });
    drawGrass(ctx, 1062, t, { seed: 7, h: 80, wind: 0.5, camX, color: '#050202' });
    drawNameTag(ctx, { name: '趙雲', title: '懷抱幼主突圍', color: C.shu, x: 1730, y: 100, t: t - k.tF - 0.25, size: 104 });
    const tz = wordTime('b10', '後主') - 0.3;
    drawTag(ctx, W / 2, 250, '幼主即日後的蜀漢後主　劉禪', { t: t - tz, size: 44, fam: 'kai', bg: '#1f3a2a' });
  }

  function shotG(ctx, t, sc, k) {
    const cam = camAt(k.camG, t), wide = clamp((2.4 - cam.zoom) / 0.6), near = 1 - wide;
    drawMapBase(ctx, cam, t, { terr: terr([{ key: 'jiangxia', poly: TERR.jiangxia, color: C.tShu, a: 1 }]) });
    drawRoute(ctx, cam, 'caoToJiangling', ROUTE.caoToJiangling, ease.io2(inv(LS('b11') + 1.5, LE('b11'), t)), { color: C.wei, w: 22 });
    const p1 = ease.io2(inv(LS('b11') - 0.1, LE('b11') - 0.5, t));
    drawRoute(ctx, cam, 'liubeiEast', ROUTE.liubeiEast, p1, { color: C.shu, w: 18 });
    const tGuan = wordTime('b11', '關羽') - 0.3, pG = ease.io2(inv(tGuan, tGuan + 1.8, t));
    drawRoute(ctx, cam, 'guanyuFleet', ROUTE.guanyuFleet, pG, { color: C.shu, w: 11 });
    const city = (n, o = {}) => drawCity(ctx, cam, n, { a: near, ...o });
    city('襄陽', { kind: 'capital', color: C.wei, dx: 26 }); city('江陵', { color: C.wei }); city('當陽長坂', { kind: 'battle', size: 44, time: t, dx: -26 }); city('漢津', { kind: 'dot', size: 30, dy: -16 });
    drawCity(ctx, cam, '夏口', { color: C.shu, size: 40, a: 1 });
    if (pG > 0 && pG < 1) { const q = routePoint(cam, 'guanyuFleet', ROUTE.guanyuFleet, pG); drawShip(ctx, q[0] + 40, q[1], { kind: 'mengchong', L: 70, dir: -1, t, seed: 3, body: '#16321f', rim: '#16321f', sail: 1, belly: 1, bob: 0.5 }); }
    tagAt(ctx, cam, t, 112.4, 31.5, '關羽　水軍沿漢水南下', tGuan + 0.2, LE('b11') + 0.6, { dx: 40, dy: -10, anchor: 'l', bg: '#1f3a2a' });
    const tQi = wordTime('b11', '劉琦') - 0.2;
    tagAt(ctx, cam, t, 114.28, 30.55, '劉琦　江夏兵萬餘人', tQi, LS('b12') + 0.8, { dx: 30, dy: -136, anchor: 'c', bg: '#1f3a2a' });
    const q = routePoint(cam, 'liubeiEast', ROUTE.liubeiEast, p1);
    drawArmy(ctx, q[0], q[1] - 56, '劉', C.shu, { a: near });
    // 最後拉遠：一小塊綠對一大片藍
    if (wide > 0) {
      const lab = (lon, lat, text, col, size) => { const [x, y] = mapScreen(cam, lon, lat); drawText(ctx, { text, fam: 'brush', size, weight: 400, fill: col, stroke: 'rgba(240,231,208,0.85)', strokeW: 9, spacing: 0.12 }, x, y, wide); };
      lab(113.4, 33.25, '曹操', '#1c3050', 150); lab(117.0, 30.4, '孫權', '#7c1d16', 96);
      const [x, y] = mapScreen(cam, 114.4, 30.7);
      drawTag(ctx, x + 150, y - 70, '劉備　退守夏口', { t: t - LS('b12') - 1.0, size: 40, fam: 'kai', bg: '#1f3a2a' });
    }
    drawDim(ctx, 0.3 * inv(LS('b12') + 1.5, sc.end, t));
    drawSubBand(ctx, 0.42);
  }

  SCENES.ch2 = {
    vignette: 0.45,
    draw(ctx, t, sc) {
      const k = keys(sc);
      if (t < k.tB) shotA(ctx, t, sc, k);
      else if (t < k.tC) shotB(ctx, t, k);
      else if (t < k.tD) shotC(ctx, t, k);
      else if (t < k.tE) shotD(ctx, t, sc, k);
      else if (t < k.tF) shotE(ctx, t, k);
      else if (t < k.tG) shotF(ctx, t, k);
      else shotG(ctx, t, sc, k);
      cutDip(ctx, t, [k.tB, k.tC, k.tD, k.tE, k.tF, k.tG]);
      drawChapterCard(ctx, t - sc.start, sc.card, '第二章', '長坂坡', { tint: '#2a3526' });
    },
  };
})();
