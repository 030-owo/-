'use strict';
/* 第六章〈華容道〉：曹操敗走華容、填草過泥沼、「劉備，吾儔也」、留將北還、嘆郭嘉。
 * 鏡頭：A 地圖（退路）→ B 泥沼中的敗軍 → C 曹操的話 → D 地圖（北還）→ E 嘆郭嘉 */
(() => {
  let K = null;
  const keys = (sc) => {
    if (K) return K;
    const c0 = sc.start + sc.card;
    K = { c0, tB: LS('f2') - 0.2, tC: LS('f4') - 0.2, tD: LS('f5') - 0.2, tE: LS('f6') - 0.2,
      camA: [[c0 - 0.6, 113.3, 30.05, 5.6], [LE('f1') + 0.3, 112.95, 30.15, 6.4]],
      camD: [[LS('f5') - 0.2, 112.4, 30.2, 4.4], [LE('f5') + 0.2, 112.7, 31.9, 2.3], [LS('f6'), 112.8, 32.1, 2.2]] };
    return K;
  };
  const T = () => [
    { key: 'liubiao', poly: TERR.liubiao, color: C.tJing, a: 0.6 }, { key: 'caoNorth', poly: TERR.caoNorth, color: C.tWei, a: 1 },
    { key: 'jingNorth', poly: TERR.jingNorth, color: C.tWei, a: 1 }, { key: 'jiangxia', poly: TERR.jiangxia, color: C.tShu, a: 1 }, { key: 'sun', poly: TERR.sun, color: C.tWu, a: 1 },
  ];

  function shotA(ctx, t, sc, k) {
    const cam = camAt(k.camA, t), p = ease.io2(inv(k.c0 - 0.2, LE('f1') + 0.2, t)) * 0.62;
    drawMapBase(ctx, cam, t, { terr: T() });
    const tip = drawRoute(ctx, cam, 'caoRetreat', ROUTE.caoRetreat, p, { color: C.wei, w: 20, dash: true });
    drawCity(ctx, cam, '烏林', { kind: 'battle', size: 50, time: t, dx: 30, dy: -30 }); drawCity(ctx, cam, '赤壁', { kind: 'dot', size: 34, dx: 22, dy: 26 });
    drawCity(ctx, cam, '華容', { kind: 'dot', size: 40, dy: -34, label: '華容' }); drawCity(ctx, cam, '江陵', { color: C.wei, size: 38 }); drawCity(ctx, cam, '巴丘', { kind: 'dot', size: 30, dy: 30 });
    if (tip) drawArmy(ctx, tip[0], tip[1] - 62, '曹', C.wei, {});
    const [x, y] = mapScreen(cam, 113.1, 30.38);
    drawTextStagger(ctx, { text: '華容道', fam: 'brush', size: 150, weight: 400, fill: '#1c3050', stroke: 'rgba(244,236,214,0.95)', strokeW: 12, spacing: 0.16 }, x, y, t - (wordTime('f1', '華容道') - 0.3), 0.12, 0.45);
    const [mx, my] = mapScreen(cam, 113.25, 29.98);
    drawTag(ctx, mx, my + 70, '雲夢澤　一片沼澤', { t: t - k.c0 - 0.6, size: 38, fam: 'kai', bg: '#1c3a44' });
    drawSubBand(ctx, 0.42);
  }

  function shotB(ctx, t, k) {
    const tl = t - k.tB, camX = tl * 26, hor = 780, t3 = LS('f3') - 0.2, dark = inv(t3, t3 + 2, t);
    drawStage(ctx, t, { pal: 'rain', horizon: hor, camX, seed: 21, sun: false, bumps: 14 });
    // 泥水的反光
    ctx.fillStyle = 'rgba(150,170,180,0.16)';
    for (let i = 0; i < 16; i++) { const x = ((hash1(i * 4) * (W + 600) - camX * 1.2) % (W + 600) + (W + 600)) % (W + 600) - 300, y = hor + 30 + hash1(i * 4 + 1) * 230; ctx.beginPath(); ctx.ellipse(x, y, 90 + hash1(i * 4 + 2) * 160, 6 + hash1(i * 4 + 3) * 9, 0, 0, TAU); ctx.fill(); }
    // 遠處：揹著草的羸兵；近處：騎兵
    drawRefugees(ctx, -100, W + 100, hor - 14, 56, { t, dir: -1, speed: 10, seed: 15, body: '#2a3338', alpha: 0.85, density: 0.7 });
    ctx.save(); ctx.fillStyle = '#080b0d'; ctx.strokeStyle = '#080b0d';
    for (let i = 0; i < 9; i++) { // 揹草填路的士兵：彎腰、背上一大捆草
      const x = ((i * 250 - tl * 30) % (W + 400) + (W + 400)) % (W + 400) - 200, y = hor + 34, h = 118;
      _walker(ctx, x, y, h, tl * 3 + i * 1.7, -1, { lean: 0.22 });
      ctx.beginPath(); ctx.ellipse(x + 20, y - h * 0.78, h * 0.34, h * 0.2, -0.5, 0, TAU); ctx.fill();
      ctx.lineWidth = 2; for (let j = 0; j < 7; j++) { ctx.beginPath(); ctx.moveTo(x + 20 - h * 0.3 + j * 12, y - h * 0.9); ctx.lineTo(x + 28 - h * 0.3 + j * 12, y - h * 1.02 - (j % 3) * 6); ctx.stroke(); }
    }
    ctx.restore();
    for (let i = 0; i < 3; i++) drawRider(ctx, 1500 + i * 330 - tl * 46, hor + 96 + i * 12, 300, { t: t * 0.35, dir: -1, seed: 40 + i, body: '#050708', gait: 1.0, flag: i === 0 ? '#050708' : null });
    drawRain(ctx, t, { power: 0.9, slant: -40, n: 460 }); drawWind(ctx, t, { dir: -1, power: 0.7, y0: 120, y1: 900, n: 22, color: '#c9d4dc', seed: 9 });
    drawGrass(ctx, 1064, t, { seed: 6, h: 90, wind: -0.6, camX, color: '#040607' });
    drawDim(ctx, 0.3 * dark);
    drawTag(ctx, W / 2, 190, '羸兵負草填之　騎乃得過', { t: t - (wordTime('f2', '扛著草') - 0.3), a: fade(t, 0, t3 + 0.3, 0, 0.5), size: 46, fam: 'kai', bg: '#10181c' });
    drawQuote(ctx, { cols: ['羸兵為人馬所蹈藉', '陷泥中', '死者甚眾'], source: '《山陽公載記》', t, t0: t3 + 0.5, t1: k.tC + 0.2, size: 84, cx: W / 2 + 60, cy: H * 0.4, hi: ['死者甚眾'], step: 0.16 });
  }

  function shotC(ctx, t, k) {
    const tl = t - k.tC, hor = 800;
    drawStage(ctx, t, { pal: 'dawn', horizon: hor, camX: tl * 8, seed: 31, sun: { x: 1480, y: 700, r: 54, color: '#ffe6c0' }, bumps: 10 });
    drawSoldiers(ctx, 820, W + 40, hor + 6, 74, { t, seed: 8, body: '#141a26', flags: '#141a26', wind: -0.3, density: 0.6, spearRatio: 0.3, alpha: 0.8 });
    drawFigure(ctx, 360, 1300, 900, { t, wind: -0.35, hat: 'guan', sword: true, rim: '#f6d9b0', body: '#05070b', rimDir: -1, seed: 5 });
    drawGrass(ctx, 1064, t, { seed: 9, h: 70, wind: -0.3, color: '#04060a' });
    const q0 = wordTime('f4', '劉備') - 0.5;
    drawDim(ctx, 0.42 * fade(t, q0 - 0.2, k.tD + 0.2, 0.6, 0.2));
    drawQuote(ctx, { cols: ['劉備吾儔也', '但得計少晚', '向使早放火', '吾徒無類矣'], source: '《山陽公載記》', t, t0: q0, t1: k.tD + 0.2, size: 90, cx: 1220, cy: H * 0.43, hi: ['向使早放火'], step: 0.27 });
    drawTag(ctx, 1220, 880, '「儔」＝同等的對手　　「無類」＝一個也不剩', { t: t - q0 - 5.2, size: 36, fam: 'kai', bg: '#141a26' });
  }

  function shotD(ctx, t, k) {
    const cam = camAt(k.camD, t), p = ease.io2(inv(wordTime('f5', '北還') - 1.2, LE('f5') + 0.4, t));
    drawMapBase(ctx, cam, t, { terr: T() });
    drawRoute(ctx, cam, 'caoHome', ROUTE.caoHome, p, { color: C.wei, w: 20, dash: true });
    drawCity(ctx, cam, '江陵', { color: C.wei, size: 40 }); drawCity(ctx, cam, '襄陽', { kind: 'capital', color: C.wei, dx: 26 }); drawCity(ctx, cam, '許', { kind: 'capital', color: C.wei }); drawCity(ctx, cam, '宛', { kind: 'dot', size: 30 }); drawCity(ctx, cam, '烏林', { kind: 'battle', size: 40, time: t, dx: 26 });
    const [x, y] = mapScreen(cam, 112.19, 30.36);
    drawTag(ctx, x + 40, y - 74, '曹仁、徐晃　留守江陵', { t: t - (wordTime('f5', '曹仁') - 0.2), size: 40, fam: 'kai', anchor: 'l', bg: '#1d2c44' });
    const q = routePoint(cam, 'caoHome', ROUTE.caoHome, Math.max(0.02, p));
    drawArmy(ctx, q[0] + 60, q[1], '曹', C.wei, {});
    drawSubBand(ctx, 0.42);
  }

  function shotE(ctx, t, k, sc) {
    const tl = t - k.tE, hor = 820;
    drawStage(ctx, t, { pal: 'dawn', horizon: hor, camX: tl * 6, seed: 37, sun: { x: 420, y: 720, r: 50, color: '#ffe6c0' }, bumps: 8 });
    drawRider(ctx, 1380, hor + 14, 210, { t: t * 0.3, dir: -1, seed: 3, body: '#0a0e16', stand: true, spear: false });
    drawSoldiers(ctx, 1500, W + 60, hor + 8, 70, { t, seed: 18, body: '#141a26', flags: '#141a26', wind: -0.25, density: 0.7, alpha: 0.7 });
    drawGrass(ctx, 1064, t, { seed: 12, h: 70, wind: -0.25, color: '#04060a' });
    const q0 = wordTime('f6', '要是') - 0.4;
    drawDim(ctx, 0.36 * fade(t, q0 - 0.2, sc.end, 0.6, 0.1));
    drawQuote(ctx, { cols: ['郭奉孝在', '不使孤至此'], source: '《三國志・郭嘉傳》', t, t0: q0, t1: sc.end + 1, size: 116, cx: 760, cy: H * 0.4, hi: ['不使孤至此'], step: 0.3 });
    drawTag(ctx, 760, 860, '郭嘉，字奉孝　深受曹操倚重的謀士　前一年病逝，年三十八', { t: t - q0 - 2.6, size: 36, fam: 'kai', bg: '#141a26' });
  }

  SCENES.ch6 = {
    vignette: 0.5,
    draw(ctx, t, sc) {
      const k = keys(sc);
      if (t < k.tB) shotA(ctx, t, sc, k);
      else if (t < k.tC) shotB(ctx, t, k);
      else if (t < k.tD) shotC(ctx, t, k);
      else if (t < k.tE) shotD(ctx, t, k);
      else shotE(ctx, t, k, sc);
      cutDip(ctx, t, [k.tB, k.tC, k.tD, k.tE]);
      drawChapterCard(ctx, t - sc.start, sc.card, '第六章', '華容道', { tint: '#1c262c' });
    },
  };
})();
