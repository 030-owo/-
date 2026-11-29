'use strict';
/* 第三章〈戰，還是降〉：曹操的信、東吳主降、魯肅與諸葛亮的勸說、周瑜算帳、孫權拔刀、聯軍出兵。
 * 鏡頭：A 地圖（曹軍東下）→ B 帛書 → C 朝堂「降」→ D 諸葛亮出使與三點分析 → E 周瑜的帳 → F 拔刀斫案 → G 地圖（出兵） */
(() => {
  let K = null, FL = null;
  const keys = (sc) => {
    if (K) return K;
    const c0 = sc.start + sc.card;
    K = {
      c0, tB: LS('c2') - 0.2, tC: LS('c5') - 0.2, tD: LS('c7') - 0.2, tE: LS('c9') - 0.2, tF: LS('c12') - 0.25, tG: LS('c13') - 0.2,
      camA: [[c0 - 0.6, 112.5, 30.5, 4.2], [LE('c1') - 1.2, 114.5, 30.0, 2.9], [LS('c2'), 115.1, 29.95, 3.1]],
      camD: [[LS('c7') - 0.2, 114.5, 30.35, 3.9], [LE('c7'), 115.25, 30.0, 4.5], [LS('c9'), 115.3, 30.0, 4.6]],
      camG: [[LS('c13') - 0.2, 115.4, 29.95, 3.5], [LE('c13') - 1.2, 114.35, 30.25, 4.1], [sc.end, 113.95, 30.05, 4.5]],
      tSlash: wordTime('c12', '一刀') + 0.12,
    };
    FL = makeFleet(303, [{ y: 4, L: 100, n: 10, jy: 6 }, { y: 30, L: 150, n: 7, jy: 8 }, { y: 90, L: 240, n: 4, jy: 12 }, { y: 200, L: 360, n: 3, jy: 14 }], 300, 1500);
    return K;
  };
  const T = () => [
    { key: 'liubiao', poly: TERR.liubiao, color: C.tJing, a: 0.6 }, { key: 'caoNorth', poly: TERR.caoNorth, color: C.tWei, a: 1 },
    { key: 'jingNorth', poly: TERR.jingNorth, color: C.tWei, a: 1 }, { key: 'jiangxia', poly: TERR.jiangxia, color: C.tShu, a: 1 }, { key: 'sun', poly: TERR.sun, color: C.tWu, a: 1 },
  ];
  const darkBase = (ctx, cx, cy, col, a = 0.5) => {
    ctx.drawImage(paperTexture('dark'), 0, 0);
    const rg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 1000); rg.addColorStop(0, rgba(col, a)); rg.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  };

  function shotA(ctx, t, sc, k) {
    const cam = camAt(k.camA, t), p = lerp(0, 0.72, ease.io2(inv(k.c0 - 0.3, LE('c1'), t)));
    drawMapBase(ctx, cam, t, { terr: T() });
    const tip = drawRoute(ctx, cam, 'caoEast', ROUTE.caoEast, p, { color: C.wei, w: 26 });
    drawCity(ctx, cam, '江陵', { color: C.wei }); drawCity(ctx, cam, '巴丘', { kind: 'dot', size: 30, dy: 30 }); drawCity(ctx, cam, '夏口', { color: C.shu });
    const tSun = wordTime('c1', '江東') - 0.3;
    drawCity(ctx, cam, '柴桑', { kind: 'capital', color: C.wu, size: 40, a: inv(tSun, tSun + 0.4, t), t: t - tSun });
    if (tip) drawArmy(ctx, tip[0] - 30, tip[1] - 62, '曹', C.wei, {});
    const [jx, jy] = mapScreen(cam, 117.6, 29.2);
    drawTextStagger(ctx, { text: '江東', fam: 'brush', size: 170, weight: 400, fill: '#7c1d16', stroke: 'rgba(244,236,214,0.9)', strokeW: 12, spacing: 0.2 }, jx, jy, t - tSun, 0.14, 0.5);
    drawNameTag(ctx, { name: '孫權', title: '江東之主・二十七歲', color: C.wu, x: 1730, y: 90, t: t - tSun - 0.5 });
    drawSubBand(ctx, 0.42);
  }

  function shotB(ctx, t, k) {
    const tl = t - k.tB, shift = ease.io3(inv(LS('c4') - 0.4, LS('c4') + 0.6, t));
    darkBase(ctx, W * 0.45, H * 0.45, '#6a4a1c', 0.5);
    const cx = lerp(W / 2, 520, shift), cy = 478, sc = lerp(1, 0.84, shift);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
    drawScroll(ctx, cx, cy, 840, 740, tl / 0.9);
    const times = [...Array(14)].map((_, i) => k.tB + 0.9 + i * 0.11).concat(charTimes('c3', '今治水軍八十萬眾方與將軍會獵於吳'));
    if (tl > 0.6) drawQuote(ctx, { cols: ['近者奉辭伐罪', '旄麾南指劉琮束手', '今治水軍八十萬眾', '方與將軍會獵於吳'], t, t0: k.tB + 0.6, t1: k.tC + 0.4, times, cx: cx + 40, cy, size: 74,
      fill: '#1c1612', hiFill: '#b3261e', hi: ['八十萬眾', '會獵於吳'], shadow: 0, glow: false, rule: false, source: '《江表傳》', srcFill: '#5a4a34', tSource: LE('c3') + 0.1 });
    ctx.restore();
    if (shift > 0) { // 白話：八十萬水軍壓境
      const x0 = 1010, y0 = 150, w = 840, h = 660;
      ctx.save(); ctx.globalAlpha = shift;
      ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 6); ctx.clip();
      ctx.translate(x0 - 420 + (1 - shift) * 120, y0 - 200);
      drawNightRiver(ctx, t, { horizon: 640, moon: { x: 1130, y: 290, r: 40 } });
      drawFleet(ctx, FL, { hor: 640, t, dir: -1, wind: -0.5, flag: '#0a0f18', lights: 0.9, body: '#070b13', rim: '#4a6a9a', reflect: 0.25 });
      ctx.restore();
      ctx.strokeStyle = rgba(C.gold, 0.9); ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 6); ctx.stroke();
      ctx.restore();
      drawStat(ctx, { x: x0 + 50, y: y0 + 190, text: '八十萬', label: '曹操號稱・水軍', t: t - (wordTime('c4', '八十萬') - 0.15), size: 190, fill: 'pale', glow: rgba(C.weiHi, 0.55), anchor: 'l', labelSize: 48 });
      drawTag(ctx, x0 + w / 2, 880, '「會獵」是客氣話——意思是：決戰', { t: t - wordTime('c4', '打一場') + 0.2, size: 38, fam: 'kai', bg: '#1d2c44' });
    }
  }

  function shotC(ctx, t, k) {
    const tl = t - k.tC, tA = wordTime('c5', '恐慌') - 0.1, tX = wordTime('c5', '投降') - 0.15, tLu = LS('c6') - 0.1;
    const xiang = textSprite({ text: '降', fam: 'brush', size: 120, weight: 400, fill: '#e0452c', glow: 'rgba(255,60,30,0.55)', glowR: 30, shadow: 0.8 });
    withCam(ctx, { x: W / 2, y: 560, zoom: 1.04 + tl * 0.004 }, () => {
      drawHall(ctx, t);
      const list = drawCourtiers(ctx, t, { bow: clamp((t - tA) / 1.5) });
      list.slice().reverse().forEach((p, n) => {                     // 每位大臣頭上冒出一個「降」
        const d = t - tA - n * 0.2; if (d <= 0) return;
        const kk = ease.outBack(clamp(d / 0.35)), s = (p.h / 470) * 0.95;
        ctx.save(); ctx.globalAlpha = clamp(d / 0.2) * fade(t, 0, tLu + 0.6, 0, 0.6); ctx.translate(p.x, p.y - p.h * 1.22 - Math.sin(t * 1.6 + n) * 6); ctx.scale(s * kk, s * kk); ctx.drawImage(xiang.c, -xiang.ax, -xiang.ay); ctx.restore();
      });
    });
    for (let i = 0; i < 26; i++) { // 「投降」聲一片：滿場的「降」
      const d = t - tX - i * 0.06; if (d <= 0) continue;
      const x = 120 + hash1(i * 7 + 1) * (W - 240), y = 150 + hash1(i * 7 + 2) * 520 - d * 10, s = 0.5 + hash1(i * 7 + 3) * 1.3;
      ctx.save(); ctx.globalAlpha = clamp(d / 0.25) * (0.35 + 0.45 * hash1(i * 7 + 4)) * fade(t, 0, tLu + 0.5, 0, 0.6); ctx.translate(x, y); ctx.rotate((hash1(i * 7 + 5) - 0.5) * 0.3); ctx.scale(s, s); ctx.drawImage(xiang.c, -xiang.ax, -xiang.ay); ctx.restore();
    }
    drawTag(ctx, W / 2, 190, '以張昭為首的群臣：不如迎之', { t: t - wordTime('c5', '張昭') + 0.2, a: fade(t, 0, tLu + 0.2, 0, 0.4), size: 44, fam: 'kai', bg: '#2a0b08' });
    // 魯肅的話
    drawDim(ctx, 0.66 * fade(t, tLu, k.tD + 0.3, 0.6, 0.2));
    drawNameTag(ctx, { name: '魯肅', title: '力主抗曹', color: C.wu, x: 190, y: 110, t: t - tLu - 0.2, size: 100 });
    drawQuote(ctx, { cols: ['今肅可迎操耳', '如將軍不可也', '將軍迎操', '欲安所歸'], source: '《三國志・魯肅傳》', t, t0: wordTime('c6', '我們') - 0.4, t1: k.tD + 0.3, size: 84, cx: W / 2 + 60, cy: H * 0.43, hi: ['欲安所歸'], step: 0.2 });
  }

  function shotD(ctx, t, k) {
    const cam = camAt(k.camD, t), p = ease.io2(inv(LS('c7') - 0.1, LE('c7') - 0.3, t));
    drawMapBase(ctx, cam, t, { terr: T() });
    drawRoute(ctx, cam, 'zhugeToSun', ROUTE.zhugeToSun, p, { color: C.shu, w: 13 });
    drawCity(ctx, cam, '夏口', { color: C.shu, size: 38 }); drawCity(ctx, cam, '樊口', { kind: 'dot', size: 28, dy: -14 }); drawCity(ctx, cam, '柴桑', { kind: 'capital', color: C.wu, size: 40 });
    if (p > 0 && p < 1) { const q = routePoint(cam, 'zhugeToSun', ROUTE.zhugeToSun, p); drawShip(ctx, q[0], q[1] - 12, { kind: 'mengchong', L: 84, dir: 1, t, seed: 3, body: '#16321f', rim: '#16321f', sail: 1, belly: 1, bob: 0.6 }); }
    drawNameTag(ctx, { name: '諸葛亮', title: '二十八歲・出使柴桑', color: C.shu, x: 1730, y: 80, t: t - (wordTime('c7', '使者') - 0.3), size: 96 });
    // 三點分析
    const tb = LS('c8') - 0.1, da = fade(t, tb, k.tE + 0.3, 0.5, 0.2);
    drawDim(ctx, 0.74 * da);
    if (da > 0) {
      ctx.save(); ctx.globalAlpha = da;
      drawText(ctx, { text: '諸葛亮對孫權說', fam: 'kai', size: 50, weight: 700, fill: C.shuHi, spacing: 0.15, shadow: 0.8 }, 250, 190, clamp((t - tb) / 0.4), 1, 'l');
      ctx.fillStyle = rgba(C.gold, 0.9); ctx.fillRect(250, 232, 560 * ease.out3(clamp((t - tb) / 0.6)), 3);
      drawBullets(ctx, { x: 290, y: 350, t, size: 66, gap: 190, markColor: C.shu, items: [
        { text: '遠來疲弊　已是強弩之末', t0: wordTime('c8', '曹軍') - 0.2, sub: '輕騎一日一夜行三百餘里' },
        { text: '北方之人　不習水戰', t0: wordTime('c8', '北方人') - 0.2 },
        { text: '荊州之民　非心服也', t0: wordTime('c8', '荊州') - 0.2, sub: '附操者，偪兵勢耳' }] });
      drawText(ctx, { text: '《三國志・諸葛亮傳》', fam: 'song', size: 34, weight: 700, fill: '#d9c9a4', shadow: 0.8, spacing: 0.1 }, 290, 900, clamp((t - LE('c8') + 1.2) / 0.5), 1, 'l');
      ctx.restore();
    }
    drawSubBand(ctx, 0.42 * (1 - da));
  }

  function shotE(ctx, t, k) {
    const tl = t - k.tE, t10 = LS('c10') - 0.15, intro = 1 - ease.io3(inv(t10 - 0.2, t10 + 0.6, t));
    darkBase(ctx, W * 0.8, H * 0.45, C.wu, 0.5);
    drawFigure(ctx, 1650 + (1 - ease.outExpo(clamp(tl / 0.6))) * 200, 1360, 1040, { t, wind: -0.45, hat: 'helmet', sword: true, rim: C.wuHi, body: '#030304', rimDir: 1, plume: C.wu, seed: 4 });
    drawEmbers(ctx, W / 2, H + 20, t, { w: W, rate: 16, life: 3.6, wind: -40, rise: 900, seed: 7, t0: -99, power: 0.6, spread: 300 });
    // 登場：大名字；之後縮成標題
    const ns = lerp(120, 270, intro), nx = lerp(250, 260, intro), ny = lerp(170, 430, intro);
    const sp = textSprite({ text: '周瑜', fam: 'brush', size: 270, weight: 400, fill: 'gold', spacing: 0.08, glow: 'rgba(255,190,90,0.4)', glowR: 44, shadow: 0.9, rough: 1 });
    ctx.save(); ctx.globalAlpha = clamp(tl / 0.3); ctx.translate(nx + (sp.tw / 2) * (ns / 270), ny); ctx.scale(ns / 270, ns / 270); ctx.drawImage(sp.c, -sp.ax, -sp.ay); ctx.restore();
    drawText(ctx, { text: '自鄱陽趕回柴桑', fam: 'kai', size: 56, weight: 700, fill: '#f6ead2', spacing: 0.1, shadow: 0.9 }, 270, 640, intro * clamp((tl - 0.6) / 0.4), 1, 'l');
    drawText(ctx, { text: '算的一筆帳', fam: 'kai', size: 60, weight: 700, fill: '#f3e3bd', spacing: 0.1, shadow: 0.9 }, 520, 180, (1 - intro), 1, 'l');
    // 橫條
    const X0 = 250, BW = 800;
    const bar = (y, label, frac, col, val, note, t0, hatch) => {
      const kk = ease.out3(clamp((t - t0) / 0.7)); if (kk <= 0) return 0;
      drawText(ctx, { text: label, fam: 'kai', size: 44, weight: 700, fill: '#e9dcc0', shadow: 0.8 }, X0, y - 46, clamp((t - t0) / 0.3), 1, 'l');
      const w = BW * frac * kk;
      if (hatch) {
        ctx.save(); ctx.beginPath(); ctx.rect(X0, y, w, 58); ctx.clip(); ctx.fillStyle = rgba(col, 0.22); ctx.fillRect(X0, y, w, 58);
        ctx.strokeStyle = rgba(col, 0.75); ctx.lineWidth = 3; for (let x = X0 - 60; x < X0 + w + 60; x += 22) { ctx.beginPath(); ctx.moveTo(x, y + 58); ctx.lineTo(x + 40, y); ctx.stroke(); } ctx.restore();
        ctx.strokeStyle = rgba(col, 0.95); ctx.lineWidth = 2; ctx.strokeRect(X0, y, w, 58);
      } else { ctx.fillStyle = col; ctx.fillRect(X0, y, w, 58); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(X0, y, w, 6); }
      const s = drawText(ctx, { text: val, fam: 'song', size: 68, weight: 900, fill: 'pale', shadow: 0.9 }, X0 + w + 26, y + 30, clamp((t - t0 - 0.3) / 0.3), 1, 'l');
      if (note && s) drawText(ctx, { text: note, fam: 'kai', size: 42, weight: 700, fill: '#f0b070', shadow: 0.8 }, X0 + w + 26 + s.tw + 24, y + 34, clamp((t - t0 - 0.6) / 0.3), 1, 'l');
      return w;
    };
    const t80 = wordTime('c10', '號稱') - 0.15, tN = wordTime('c10', '十五六萬') - 0.5, tJ = wordTime('c10', '七八萬') - 0.6, tReal = wordTime('c10', '其實') - 0.1;
    const w80 = bar(330, '曹操號稱', 1, C.weiHi, '八十萬', null, t80, true);
    const ks = ease.out3(clamp((t - tReal) / 0.35));   // 「其實」：劃掉
    if (ks > 0) { ctx.strokeStyle = rgba(C.redHi, 0.95); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X0 - 20, 384); ctx.lineTo(X0 - 20 + (BW + 300) * ks, 334); ctx.stroke(); }
    bar(520, '從北方帶來的兵', 15.5 / 80, C.weiHi, '十五、六萬', '久疲', tN, false);
    bar(690, '新收的荊州兵', 7.5 / 80, '#cfae5c', '七、八萬', '人心狐疑', tJ, false);
    // 另外兩個不利條件與結論
    const t11a = wordTime('c11', '隆冬') - 0.2, t11b = wordTime('c11', '水土不服') - 0.2, tGo = wordTime('c11', '能打') - 0.2;
    drawTag(ctx, X0, 832, '盛寒　馬無藁草', { t: t - t11a, size: 44, fam: 'kai', anchor: 'l', bg: '#2a1a0c' });
    drawTag(ctx, X0 + 420, 832, '不習水土　必生疾病', { t: t - t11b, size: 44, fam: 'kai', anchor: 'l', bg: '#2a1a0c' });
    if (t >= tGo) { drawFlash(ctx, 0.5 * punch(t - tGo, 10), '#ffd9a0'); drawTextStagger(ctx, { text: '可戰', fam: 'brush', size: 212, weight: 400, fill: 'fire', fat: 8, stroke: '#240602', strokeW: 22, glow: 'rgba(255,90,20,0.5)', glowR: 50, shadow: 0.9, rough: 1, pop: 2.4, spacing: 0.1 }, 1116, 600, t - tGo, 0.1, 0.3); }
    drawText(ctx, { text: '《三國志・周瑜傳》及注引《江表傳》', fam: 'song', size: 30, weight: 700, fill: '#b9a882', shadow: 0.8 }, X0, 906, clamp((t - tJ - 1.5) / 0.5), 1, 'l');
  }

  function shotF(ctx, t, k) {
    const ts = k.tSlash, d = t - ts, sh = shake(t, 28 * punch(d, 6), 12), cut = Math.max(0, d);
    ctx.save(); ctx.translate(sh[0], sh[1]);
    withCam(ctx, { x: W / 2, y: 560, zoom: 1.04 + 0.03 * punch(d, 4) }, () => {
      drawHall(ctx, t, { light: 1 + 0.7 * punch(d, 3), throne: false });
      ctx.save(); ctx.globalAlpha = 0.75; drawCourtiers(ctx, t, { bow: 1 }); ctx.restore();
      // 案桌：被砍成兩半
      const half = (s) => {
        ctx.save(); ctx.translate(W / 2 + 190 + s * (20 + cut * 80), 900 + cut * cut * 420); ctx.rotate(s * cut * 0.9);
        ctx.fillStyle = '#080403'; ctx.fillRect(s > 0 ? 0 : -230, -22, 230, 22); ctx.fillRect(s > 0 ? 190 : -220, 0, 26, 110);
        ctx.fillStyle = 'rgba(230,150,70,0.55)'; ctx.fillRect(s > 0 ? 0 : -230, -22, 230, 3);
        ctx.restore();
      };
      half(-1); half(1);
      if (d > 0 && d < 1.2) for (let i = 0; i < 22; i++) { const a = hash1(i * 3) * TAU, v = 240 + hash1(i * 3 + 1) * 520, x = W / 2 + 190 + Math.cos(a) * v * d, y = 880 + Math.sin(a) * v * d * 0.6 + 600 * d * d; ctx.fillStyle = `rgba(20,10,6,${1 - d / 1.2})`; ctx.fillRect(x, y, 6 + hash1(i * 3 + 2) * 16, 4); }
      drawFigure(ctx, 600, 1300, 900, { t, wind: 0.55 + 0.3 * punch(d, 3), hat: 'guan', rim: C.wuHi, body: '#030202', rimDir: -1, seed: 6 });
    });
    // 刀光
    if (d > -0.06) {
      const p = clamp((d + 0.06) / 0.11), fa = d < 0.16 ? 1 : clamp(1 - (d - 0.16) / 0.8);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (const [lw, a, col] of [[110, 0.3, '#ffb060'], [44, 0.75, '#fff1d0'], [14, 1, '#ffffff']]) {
        ctx.strokeStyle = rgba(col, a * fa); ctx.lineWidth = lw; ctx.beginPath();
        const n = Math.max(2, Math.round(24 * p));
        for (let i = 0; i <= n; i++) { const u = (i / 24), x = (1 - u) * (1 - u) * 640 + 2 * (1 - u) * u * 1380 + u * u * 1010, y = (1 - u) * (1 - u) * 190 + 2 * (1 - u) * u * 400 + u * u * 960; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
    const q = (text, tw, y) => { const dd = t - tw; if (dd < 0) return; drawTextStagger(ctx, { text, fam: 'brush', size: 124, weight: 400, fill: 'fire', fat: 6, stroke: '#200502', strokeW: 18, spacing: 0.06, shadow: 0.9, glow: 'rgba(255,90,20,0.45)', glowR: 40, rough: 1, pop: 2.2 }, W / 2 + 180, y, dd, 0.045, 0.28); };
    q('諸將吏敢復有言當迎操者', wordTime('c12', '誰再敢') - 0.15, 250); q('與此案同！', wordTime('c12', '就和') - 0.1, 420);
    drawText(ctx, { text: '《江表傳》', fam: 'song', size: 36, weight: 700, fill: '#e9d6b0', shadow: 0.9, spacing: 0.1 }, W / 2 + 180, 530, clamp((t - wordTime('c12', '就和') - 0.8) / 0.4));
    drawFlash(ctx, 0.85 * punch(d, 9));
  }

  function shotG(ctx, t, sc, k) {
    const cam = camAt(k.camG, t), p = ease.io2(inv(LS('c13') + 0.2, LE('c13') - 0.1, t));
    drawMapBase(ctx, cam, t, { terr: T() });
    const tipC = drawRoute(ctx, cam, 'caoEast', ROUTE.caoEast, 0.74 + 0.2 * p, { color: C.wei, w: 26 });
    const tipS = drawRoute(ctx, cam, 'sunWest', ROUTE.sunWest, 0.88 * p, { color: C.wu, w: 26 });
    drawCity(ctx, cam, '柴桑', { kind: 'capital', color: C.wu, size: 38 }); drawCity(ctx, cam, '樊口', { color: C.shu, dy: -16 }); drawCity(ctx, cam, '夏口', { color: C.shu, dx: -22, dy: -14 }); drawCity(ctx, cam, '巴丘', { kind: 'dot', size: 30, dy: 30 }); drawCity(ctx, cam, '江陵', { color: C.wei });
    const tb = LE('c13') - 0.9;
    drawCity(ctx, cam, '赤壁', { kind: 'battle', size: 46, a: inv(tb, tb + 0.4, t), t: t - tb, time: t, dx: 30, dy: 26 });
    if (tipC) drawArmy(ctx, tipC[0] - 62, tipC[1] - 40, '曹', C.wei, {});
    if (tipS) drawArmy(ctx, tipS[0] + 60, tipS[1] - 44, '孫', C.wu, { t: t - LS('c13') });
    { const q = mapScreen(cam, 114.87, 30.42); drawArmy(ctx, q[0] + 6, q[1] + 60, '劉', C.shu, {}); }
    const t3 = wordTime('c13', '三萬') - 0.2;
    { const a3 = clamp((t - t3) / 0.3); if (a3 > 0) { ctx.save(); ctx.globalAlpha = a3; ctx.fillStyle = 'rgba(16,12,10,0.86)'; ctx.beginPath(); ctx.roundRect(104, 74, 612, 294, 10); ctx.fill(); ctx.strokeStyle = rgba(C.gold, 0.9); ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); } }   // 深色底板：淺色地圖上才看得清楚
    drawStat(ctx, { x: 150, y: 250, text: '三萬', label: '周瑜、程普　左右都督', unit: '精兵', t: t - t3, size: 170, fill: 'gold', anchor: 'l', labelSize: 46, stroke: 'rgba(20,10,6,0.6)', strokeW: 8 });
    // 兵力對比
    const tv = LE('c13') - 0.2, kv = ease.out3(clamp((t - tv) / 0.6));
    if (kv > 0) {
      ctx.save(); ctx.globalAlpha = kv; const y = 96, cx = W / 2 + 300;
      ctx.fillStyle = 'rgba(16,12,10,0.88)'; ctx.beginPath(); ctx.roundRect(cx - 520, y - 52, 1040, 104, 10); ctx.fill(); ctx.strokeStyle = rgba(C.gold, 0.9); ctx.lineWidth = 2; ctx.stroke();
      drawText(ctx, { text: '曹軍　二十餘萬', fam: 'song', size: 50, weight: 900, fill: '#a8c6ee' }, cx - 260, y, 1); drawText(ctx, { text: '對', fam: 'kai', size: 40, weight: 700, fill: '#d9c9a4' }, cx, y, 1);
      drawText(ctx, { text: '孫劉聯軍　約五萬', fam: 'song', size: 50, weight: 900, fill: '#f6b9a6' }, cx + 270, y, 1);
      ctx.restore();
    }
    drawSubBand(ctx, 0.42);
  }

  SCENES.ch3 = {
    vignette: 0.45,
    draw(ctx, t, sc) {
      const k = keys(sc);
      if (t < k.tB) shotA(ctx, t, sc, k);
      else if (t < k.tC) shotB(ctx, t, k);
      else if (t < k.tD) shotC(ctx, t, k);
      else if (t < k.tE) shotD(ctx, t, k);
      else if (t < k.tF) shotE(ctx, t, k);
      else if (t < k.tG) shotF(ctx, t, k);
      else shotG(ctx, t, sc, k);
      cutDip(ctx, t, [k.tB, k.tC, k.tD, k.tE, k.tF, k.tG]);
      drawChapterCard(ctx, t - sc.start, sc.card, '第三章', '戰，還是降', { tint: '#3a1612' });
    },
  };
})();
