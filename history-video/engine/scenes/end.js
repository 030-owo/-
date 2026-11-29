'use strict';
/* 結語〈三分天下〉與片尾。
 * 結語鏡頭：A 地圖（曹操被擋在長江）→ B 戰後形勢 → C 三分天下 → D 一句總結 → E 回到火海
 * 片尾：配樂第二個高潮段，片名回歸、訂閱提示、史料與配樂署名（逐拍出現） */
(() => {
  let K = null, FA5 = null;
  const keys = (sc) => {
    if (K) return K;
    K = { tB: LS('z2') - 0.2, tC: LS('z3') - 0.2, tD: LS('z5') - 0.2, tE: LS('z6') - 0.25 };
    FA5 = makeFleet(101, [{ y: 4, L: 105, n: 28, jy: 6, par: 0.35 }, { y: 22, L: 150, n: 19, jy: 10, par: 0.45 }, { y: 70, L: 300, n: 9, jy: 22, par: 0.65 }], -400, W + 1100);
    return K;
  };
  const SOUTH = [[113.9, 34.6], [113.5, 33.0], [113.45, 31.4], [113.6, 30.25]];
  const WEST = [[111.6, 29.7], [110.0, 30.7], [107.6, 30.3], [104.5, 30.65]];

  function map(ctx, t, sc, k) {
    // z2「拿下荊州南部四郡」：鏡頭推近到荊南，四郡逐一亮起，再拉回全圖看西進益州
    const tIn = wordTime('z2', '劉備') - 0.3, tOut = wordTime('z2', '日後') - 1.05;
    const kz = ease.io2(inv(tIn, tIn + 1.3, t)) * (1 - ease.io2(inv(tOut, tOut + 1.5, t)));
    const cam = { lon: lerp(112.6, 112.35, kz), lat: lerp(30.9, 27.7, kz), zoom: lerp(lerp(0.9, 0.95, inv(sc.start, k.tD, t)), 1.5, kz), dy: -40 };
    const kS = ease.io2(inv(wordTime('z2', '四郡') - 2.0, wordTime('z2', '四郡') - 0.5, t));       // 荊南四郡歸劉備
    const kY = ease.io2(inv(wordTime('z2', '益州') - 0.8, LE('z2') + 0.3, t));                     // 西進益州
    const k3 = ease.io2(inv(k.tC, k.tC + 1.6, t));                                                  // 三國鼎立
    drawMapBase(ctx, cam, t, { provAlpha: 1 - k3, terr: [
      { key: 'liubiao', poly: TERR.liubiao, color: C.tJing, a: 0.55 * (1 - k3) }, { key: 'liuzhang', poly: TERR.liuzhang, color: C.tYi, a: (1 - kY) * (1 - k3) },
      { key: 'guanxi', poly: TERR.guanxi, color: C.tGray, a: 0.9 * (1 - k3) }, { key: 'zhanglu', poly: TERR.zhanglu, color: C.tGray, a: 0.9 * (1 - k3) },
      { key: 'caoNorth', poly: TERR.caoNorth, color: C.tWei, a: 1 - k3 }, { key: 'jingNorth', poly: TERR.jingNorth, color: C.tWei, a: 1 - k3 },
      { key: 'sun', poly: TERR.sun, color: C.tWu, a: 1 - k3 }, { key: 'jiangxia', poly: TERR.jiangxia, color: C.tShu, a: 1 - k3 },
      { key: 'jingSouth', poly: TERR.jingSouth, color: C.tShu, a: kS * (1 - k3) }, { key: 'yiShu', poly: TERR.liuzhang, color: C.tShu, a: kY * (1 - k3) },
      { key: 'weiFinal', poly: TERR.weiFinal, color: C.tWei, a: k3 }, { key: 'wuFinal', poly: TERR.wuFinal, color: C.tWu, a: k3 }, { key: 'shuFinal', poly: TERR.shuFinal, color: C.tShu, a: k3 },
    ] });
    // z1：南下的箭頭被擋在長江邊
    const a1 = fade(t, sc.start, k.tB + 0.4, 0.3, 0.6), p1 = ease.out3(inv(LS('z1') - 0.2, wordTime('z1', '被擋') + 0.1, t));
    if (a1 > 0) {
      drawRoute(ctx, cam, 'endSouth', SOUTH, p1, { color: C.wei, w: 60, a: a1 });
      const [x, y] = mapScreen(cam, 113.62, 29.95), hit = t - (wordTime('z1', '被擋') + 0.1);
      if (hit > 0) { ctx.save(); ctx.globalAlpha = a1; drawCity(ctx, cam, '赤壁', { kind: 'battle', size: 90, t: hit, time: t, label: false }); drawFire(ctx, x, y, t, { w: 60, h: 150, rate: 40, life: 0.9, t0: wordTime('z1', '被擋') + 0.1, size: 34 }); ctx.restore(); drawTextStagger(ctx, { text: '赤壁', fam: 'brush', size: 120, weight: 400, fill: '#8a1c14', stroke: 'rgba(244,236,214,0.95)', strokeW: 12, spacing: 0.14 }, x + 190, y + 10, hit, 0.1, 0.35, a1); }
    }
    const lab = (lon, lat, text, col, size, a, fam = 'brush') => { const [x, y] = mapScreen(cam, lon, lat); drawText(ctx, { text, fam, size, weight: fam === 'song' ? 900 : 400, fill: col, stroke: 'rgba(240,231,208,0.88)', strokeW: 10, spacing: 0.12 }, x, y, a); };
    const far = 1 - clamp(kz * 1.6);   // 推近荊南時，全圖的勢力名先淡出，免得滑到畫面邊緣被切掉
    lab(114.6, 34.3, '曹操', '#1c3050', 120, (1 - k3) * far); lab(118.5, 29.3, '孫權', '#7c1d16', 96, (1 - k3) * far);
    lab(111.9, 27.6, '劉備', '#1f4a30', 90, kS * (1 - k3));
    // 四郡與西進
    const tS = wordTime('z2', '四郡') - 1.3;
    [['武陵', -20, -12], ['長沙', 22, 0], ['零陵', -20, 6], ['桂陽', 22, 6]].forEach(([n, dx, dy], i) => drawCity(ctx, cam, n, { color: C.shu, a: inv(tS + i * 0.3, tS + i * 0.3 + 0.4, t) * (1 - k3) * clamp((kz - 0.6) * 4), dx, dy, size: lerp(32, 46, kz) }));
    drawTag(ctx, 1440, 560, '荊南四郡　歸於劉備', { t: t - (tS + 1.3), a: fade(t, 0, tOut + 0.5, 0, 0.4), size: 46, fam: 'kai', bg: '#1f3a2a' });
    drawRoute(ctx, cam, 'endWest', WEST, ease.io2(inv(wordTime('z2', '益州') - 1.0, LE('z2') + 0.2, t)), { color: C.shu, w: 44, a: 1 - k3 });
    drawCity(ctx, cam, '成都', { kind: 'capital', color: C.shu, a: kY, dx: -24, size: 36 });
    // 三國
    lab(113.8, 33.75, '魏', '#1c3050', 270, k3, 'song'); lab(105.4, 30.4, '蜀', '#1f4a30', 220, k3, 'song'); lab(116.6, 29.25, '吳', '#7c1d16', 250, k3, 'song');
    const tag3 = (lon, lat, text, tw, bg) => { const [x, y] = mapScreen(cam, lon, lat); drawTag(ctx, x, y, text, { t: t - tw, size: 40, fam: 'kai', bg }); };
    tag3(113.8, 32.0, '220 年　曹丕稱帝', wordTime('z4', '魏') - 0.3, '#1d2c44'); tag3(105.4, 28.7, '221 年　劉備稱帝', wordTime('z4', '蜀') - 0.2, '#1f3a2a'); tag3(116.6, 27.55, '229 年　孫權稱帝', wordTime('z4', '吳') - 0.1, '#4a1410');
    drawTextStagger(ctx, { text: '三分天下', fam: 'brush', size: 150, weight: 400, fill: '#1a1512', stroke: 'rgba(244,236,214,0.95)', strokeW: 14, spacing: 0.24 }, 1540, 170, t - (wordTime('z3', '天下三分') - 0.1), 0.1, 0.4, fade(t, 0, k.tD, 0, 0.4));
    drawSubBand(ctx, 0.42);
  }

  function shotD(ctx, t, k) { // 一句總結
    drawDarkBase(ctx, W / 2, H * 0.42, '#6a4a1c', 0.45);
    drawEmbers(ctx, W / 2, H + 20, t, { w: W, rate: 20, life: 3.8, wind: -30, rise: 900, seed: 2, t0: -99, power: 0.7, spread: 300 });
    drawText(ctx, { text: '決定勝負的，不只是兵力多寡', fam: 'kai', size: 58, weight: 700, fill: '#d9ccb0', spacing: 0.12, shadow: 0.9 }, W / 2, 250, clamp((t - LS('z5')) / 0.5));
    drawRule(ctx, W / 2, 322, 900, clamp((t - LS('z5') - 0.3) / 0.7), C.gold, 0.9, 2);
    drawTextStagger(ctx, { text: '誰更清楚自己的弱點', fam: 'brush', size: 124, weight: 400, fill: 'gold', spacing: 0.08, glow: 'rgba(255,190,90,0.35)', glowR: 36, shadow: 0.9, rough: 1 }, W / 2, 470, t - (wordTime('z5', '誰更清楚') - 0.2), 0.06, 0.35);
    drawTextStagger(ctx, { text: '誰又看穿了對手的破綻', fam: 'brush', size: 124, weight: 400, fill: 'gold', spacing: 0.08, glow: 'rgba(255,190,90,0.35)', glowR: 36, shadow: 0.9, rough: 1 }, W / 2, 660, t - (wordTime('z5', '誰又看穿') - 0.2), 0.06, 0.35);
  }

  function fireSea(ctx, t, t0, camX, zoom = 1) {
    withCam(ctx, { x: 960, y: 540, zoom }, () => {
      const hor = 580;
      drawNightRiver(ctx, t, { horizon: hor, camX, red: 1, fog: 0.5 });
      const far = FA5.filter((s) => s.row < 2), near = FA5.filter((s) => s.row >= 2), g = ctxOf(BUF[0]); g.clearRect(0, 0, W, H);
      drawFleet(g, far, { hor, camX, t, wind: -0.6, body: '#0a0705', rim: '#c8641f', warm: 1 });
      drawReflection(ctx, BUF[0], hor, t, { alpha: 0.5, squash: 0.6 }); ctx.drawImage(BUF[0], 0, 0);
      far.forEach((s) => { const x = s.x - camX * s.par; if (x < -120 || x > W + 120) return; drawFire(ctx, x, hor + s.y - s.L * 0.22, t, { w: s.L * 0.55, h: s.L * 1.1, rate: 15, life: 0.9, wind: -70, seed: s.seed, size: s.L * 0.22 }); });
      drawWaterGlint(ctx, hor, t, { x: W / 2, w: 1300, color: '#ff9a3c', a: 0.8, n: 320 });
      drawSmoke(ctx, W / 2, hor - 70, t, { w: W * 1.15, rate: 11, life: 6.5, wind: -70, rise: 560, seed: 5, t0: t0 - 30, size: 260, lit: 0.9, power: 0.85 });
      near.forEach((s) => { const x = s.x - camX * s.par, y = hor + s.y; if (x < -s.L || x > W + s.L) return; drawShip(ctx, x, y, { kind: s.kind, L: s.L, dir: s.dir, t, seed: s.seed, wind: -0.6, body: '#060403', rim: '#ff8a3c', warm: 1, reflect: 0.3 }); for (const [ox, sc] of [[-0.2, 0.8], [0.02, 1.1], [0.2, 0.7]]) drawFire(ctx, x + ox * s.L, y - s.L * (0.2 + 0.12 * sc), t, { w: s.L * 0.2, h: s.L * 0.55 * sc, rate: 26, life: 1.0, wind: -110, seed: s.seed + ox * 10, size: s.L * 0.085 * sc + 12 }); });
      drawEmbers(ctx, W / 2, hor - 30, t, { w: W * 1.1, rate: 90, life: 3.6, wind: -130, rise: 560, t0: -99, power: 1, spread: 300 });
    });
  }

  function shotE(ctx, t, k, sc) { // 回到那片火海
    fireSea(ctx, t, k.tE, 500 + (t - k.tE) * 12, 1.02 + (t - k.tE) * 0.006);
    drawDim(ctx, 0.3);
    const q = (text, tw, y, fill) => drawTextStagger(ctx, { text, fam: 'brush', size: 140, weight: 400, fill, fat: fill === 'fire' ? 6 : 0, stroke: '#1a0502', strokeW: 20, spacing: 0.08, shadow: 0.9, glow: 'rgba(255,90,20,0.45)', glowR: 44, rough: 1, pop: 1.9 }, W / 2, y, t - tw, 0.06, 0.32);
    q('燒掉的，是一支艦隊', wordTime('z6', '燒掉') - 0.2, 280, 'pale'); q('燒出來的，是一個時代', wordTime('z6', '燒出來') - 0.2, 480, 'fire');
    drawDim(ctx, clamp((t - (sc.end - 0.5)) / 0.4));                 // 片尾重拍前的屏息
  }

  SCENES.end = {
    vignette: 0.45,
    draw(ctx, t, sc) {
      const k = keys(sc);
      if (t < k.tD) map(ctx, t, sc, k);
      else if (t < k.tE) shotD(ctx, t, k);
      else shotE(ctx, t, k, sc);
      cutDip(ctx, t, [k.tD, k.tE]);
    },
  };

  /* ── 片尾 ── */
  const CH = ['赤', '壁', '之', '戰'];
  SCENES.outro = {
    vignette: 0.5,
    letterbox: () => 1,
    draw(ctx, t, sc) {
      keys(TL.scenes.find((s) => s.id === 'end'));
      const Bt = (i) => beatT('outro', i), bi = beatAt('outro', t), dt = t - Bt(0);
      const tSub = wordTime('z7', '訂閱') - 0.5, tNext = wordTime('z7', '下一個') - 0.2, tCred = Bt(32);
      const up = ease.io3(inv(Bt(7), Bt(9), t));                                           // 片名由中央移到左上
      const sh = shake(t, 26 * punch(dt, 6), 3);
      ctx.save(); ctx.translate(sh[0], sh[1]);
      fireSea(ctx, t, Bt(0), 900 + dt * 16, 1.04);
      drawDim(ctx, 0.45 + 0.25 * up);
      ctx.restore();
      // 片名
      const size = lerp(330, 150, up), gap = lerp(370, 165, up), cx = lerp(W / 2, 430, up), cy = lerp(H * 0.42, 200, up);
      CH.forEach((ch, i) => {
        const s = textSprite({ text: ch, fam: 'brush', size: 350, weight: 400, fill: 'fire', fat: 12, stroke: '#240602', strokeW: 30, glow: 'rgba(255,80,20,0.6)', glowR: 70, shadow: 0.9, rough: 2 });
        const e = ease.out4(clamp(dt / 0.22)), k = (size / 350) * lerp(2.2, 1, e) * (1 + 0.02 * punch(bi.since, 10));
        ctx.save(); ctx.globalAlpha = clamp(dt / 0.08); ctx.translate(cx + (i - 1.5) * gap, cy); ctx.scale(k, k); ctx.drawImage(s.c, -s.ax, -s.ay); ctx.restore();
      });
      drawText(ctx, { text: '一把火　燒出三分天下', fam: 'kai', size: 44, weight: 700, fill: 'pale', spacing: 0.24, shadow: 0.95 }, 430, 312, up, 1);
      drawRule(ctx, 430, 268, 640, up, C.gold, 0.9, 2);
      // 訂閱提示（不用任何平台的商標，只畫一個中性的按鈕）
      const a1 = fade(t, tSub, tCred - 0.2, 0.01, 0.4), d1 = t - tSub;
      if (a1 > 0) {
        const k = ease.outBack(clamp(d1 / 0.4)), pulse = 1 + 0.03 * punch(bi.since, 9);
        ctx.save(); ctx.globalAlpha = a1; ctx.translate(430, 520); ctx.scale(k * pulse, k * pulse);
        ctx.fillStyle = '#c0281a'; ctx.beginPath(); ctx.roundRect(-190, -62, 380, 124, 22); ctx.fill(); ctx.strokeStyle = rgba(C.goldHi, 0.9); ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#fff6e6'; ctx.beginPath(); ctx.moveTo(-136, -30); ctx.lineTo(-136, 30); ctx.lineTo(-88, 0); ctx.closePath(); ctx.fill();
        drawText(ctx, { text: '訂　閱', fam: 'hei', size: 62, weight: 900, fill: '#fff6e6' }, 36, 2, 1);
        ctx.restore();
        drawTextStagger(ctx, { text: '下一個戰場見', fam: 'brush', size: 96, weight: 400, fill: 'gold', spacing: 0.1, glow: 'rgba(255,190,90,0.35)', glowR: 30, shadow: 0.9 }, 430, 700, t - tNext, 0.07, 0.35, a1);
      }
      // 史料與配樂（逐拍出現）
      const rows = [['史　料', '《三國志》陳壽撰・裴松之注　《資治通鑑》司馬光'], ['配　樂', 'Royalty — Egzod, Maestro Chives, Neoni [NCS Release]'], ['', 'Scott Buckley — Juggernaut・Uprising・Desperation・Titan（CC BY 4.0）'], ['', 'Kevin MacLeod — Crusade・Mountain Emperor・Five Armies・Shenyang（CC BY 4.0）'], ['', '完整署名與授權連結，請見影片說明']];
      rows.forEach(([hd, body], i) => {
        const tw = tCred + i * 4 * (Bt(1) - Bt(0)) * 0.75, a = clamp((t - tw) / 0.35), y = 470 + i * 70;
        if (a <= 0) return;
        if (hd) drawText(ctx, { text: hd, fam: 'song', size: 36, weight: 900, fill: C.goldHi, shadow: 0.9 }, 150, y, a, 1, 'l');
        drawText(ctx, { text: body, fam: 'hei', size: 30, weight: 500, fill: '#f3e9d2', shadow: 0.9 }, 300 - (1 - ease.out3(a)) * 30, y, a, 1, 'l');
      });
      drawFlash(ctx, 0.85 * punch(dt, 9), '#fff0d0');
      drawFlash(ctx, 0.05 * punch(bi.since, 12), '#ffb060');
    },
  };
})();
