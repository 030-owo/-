'use strict';
/* 第一章〈北方之主〉：曹操統一北方、南征荊州。以地圖為主。 */
(() => {
  let K = null;
  const keys = (sc) => {
    if (K) return K;
    const c0 = sc.start + sc.card;
    K = {
      cam: [
        [c0 - 0.6, 114.7, 35.6, 2.2], [LE('a1'), 114.5, 35.4, 2.6],
        [wordTime('a2', '擊敗袁紹') + 0.4, 114.3, 35.2, 3.3],
        [wordTime('a2', '掃平河北') + 1.1, 115.3, 37.3, 2.5],
        [LE('a2') + 0.25, 116.6, 38.6, 2.1],
        [LS('a3') + 1.7, 112.9, 32.6, 0.98], [LE('a3') + 0.2, 113.0, 32.6, 1.02],
        [LS('a4') + 1.1, 114.2, 36.05, 4.7], [LE('a4'), 114.15, 35.95, 5.0],
        [LS('a5') + 1.5, 112.5, 31.1, 2.6], [LE('a5') + 0.2, 112.5, 31.1, 2.7],
        [LS('a6') + 1.3, 112.75, 32.75, 4.4], [LE('a7'), 112.5, 32.05, 4.9],
        [LS('a8') + 1.6, 112.55, 31.15, 4.0], [sc.end, 112.65, 30.95, 4.25],
      ],
      tYuan: wordTime('a2', '擊敗袁紹') + 0.35,
      tHebei: wordTime('a2', '掃平河北'),
      tWuhuan: wordTime('a2', '遠征烏桓'),
      tPool: wordTime('a4', '玄武池'),
      tPM: wordTime('a4', '丞相'),
      tJing: wordTime('a5', '荊州'),
      tSouth: wordTime('a6', '南下') - 0.5,
      tDie: wordTime('a6', '病死') - 0.2,
      tSurr: wordTime('a7', '投降') - 0.3,
      tNavy: wordTime('a8', '水軍') - 0.6,
    };
    return K;
  };

  SCENES.ch1 = {
    vignette: 0.42,
    draw(ctx, t, sc) {
      const k = keys(sc), cam = camAt(k.cam, t);
      const kN = ease.io2(inv(k.tYuan, k.tYuan + 2.0, t));
      const kAll = ease.io2(inv(LS('a3') + 0.2, LS('a3') + 1.8, t));
      const kJing = ease.io2(inv(k.tSurr, k.tSurr + 1.8, t));
      const pulse = 0.5 + 0.5 * Math.sin(t * 5);
      const jingHi = fade(t, k.tJing - 0.2, LE('a5') + 0.4, 0.4, 0.6);
      drawMapBase(ctx, cam, t, { terr: [
        { key: 'yuan', poly: TERR.yuan, color: C.tYuan, a: 1 - kN },
        { key: 'caoOld', poly: TERR.caoOld, color: C.tWei, a: 1 - kN },
        { key: 'caoNorth', poly: TERR.caoNorth, color: C.tWei, a: kN },
        { key: 'liubiao', poly: TERR.liubiao, color: mix(C.tJing, '#f9d968', pulse * jingHi), a: kAll },
        { key: 'sun', poly: TERR.sun, color: C.tWu, a: kAll },
        { key: 'liuzhang', poly: TERR.liuzhang, color: C.tYi, a: kAll * 0.9 },
        { key: 'zhanglu', poly: TERR.zhanglu, color: C.tGray, a: kAll * 0.9 },
        { key: 'guanxi', poly: TERR.guanxi, color: C.tGray, a: kAll * 0.9 },
        { key: 'jingNorth', poly: TERR.jingNorth, color: C.tWei, a: kJing },
      ] });

      const wide = clamp((1.7 - cam.zoom) / 0.5);            // 拉遠時城名淡出、勢力名淡入
      const near = 1 - wide;
      // 行軍
      drawRoute(ctx, cam, 'caoNorthward', ROUTE.caoNorthward, ease.io2(inv(k.tWuhuan - 0.3, k.tWuhuan + 1.6, t)), { color: C.wei, w: 20, a: fade(t, k.tWuhuan - 0.3, LS('a3') + 0.8, 0.2, 0.6) });
      drawRoute(ctx, cam, 'caoSouth', ROUTE.caoSouth, ease.io2(inv(k.tSouth, k.tSouth + 2.6, t)), { color: C.wei, w: 26 });
      // 城池
      const city = (n, a, o = {}) => drawCity(ctx, cam, n, { a: a * near, ...o });
      city('許', 1, { kind: 'capital', color: C.wei });
      city('官渡', inv(LS('a2') - 0.3, LS('a2') + 0.2, t) * fade(t, 0, LS('a3') + 0.5, 0, 0.5), { kind: 'battle', time: t, dx: 26, t: t - LS('a2') + 0.3 });
      city('鄴', inv(k.tYuan, k.tYuan + 0.6, t), { kind: 'capital', color: t > k.tYuan + 1 ? C.wei : '#6f6658' });
      city('洛陽', 0.85, { kind: 'dot', size: 28 });
      city('柳城', inv(k.tWuhuan, k.tWuhuan + 0.5, t), { kind: 'dot', size: 30, label: '柳城（烏桓）', dx: -20 });
      city('宛', inv(LS('a5'), LS('a5') + 0.6, t), { color: C.wei });
      city('新野', inv(k.tSouth + 1, k.tSouth + 1.5, t), { color: kJing > 0.5 ? C.wei : '#9a7a2a', dx: -22 });
      city('襄陽', inv(LS('a5'), LS('a5') + 0.6, t), { kind: 'capital', color: kJing > 0.5 ? C.wei : '#9a7a2a', dx: 26, dy: 14 });
      city('樊城', inv(k.tSouth + 1, k.tSouth + 1.5, t), { kind: 'dot', size: 28, dx: -18, dy: -12 });
      city('江陵', inv(LS('a5'), LS('a5') + 0.6, t), { color: kJing > 0.5 ? C.wei : '#9a7a2a' });
      city('夏口', inv(LS('a5'), LS('a5') + 0.6, t) * 0.9, { kind: 'dot', size: 28 });
      // 事件小籤
      const tag = (lon, lat, text, t0, t1, o = {}) => { const [x, y] = mapScreen(cam, lon, lat); drawTag(ctx, x + (o.dx || 0), y + (o.dy || 0), text, { t: t - t0, a: fade(t, t0, t1, 0.01, 0.4), ...o }); };
      tag(114.02, 34.72, '官渡之戰　200 年', LS('a2') + 0.1, k.tHebei + 0.8, { dy: -64 });
      tag(114.55, 36.33, '平定河北　204－205 年', k.tHebei + 0.2, k.tWuhuan + 0.45, { dy: -70 });
      tag(119.9, 41.3, '北征烏桓　207 年', k.tWuhuan + 0.6, LS('a3') + 0.6, { dy: 62 });
      tag(114.55, 36.33, '正月　作玄武池　練水軍', k.tPool - 0.2, LE('a4') + 0.3, { dx: 30, dy: 96, anchor: 'l' });
      tag(114.55, 36.33, '六月　罷三公　自為丞相', k.tPM - 1.4, LE('a4') + 0.3, { dx: 30, dy: 162, anchor: 'l' });
      tag(112.16, 31.96, '八月　劉表病逝', k.tDie, k.tSurr + 0.2, { dx: 40, dy: 70, anchor: 'l', bg: '#3a2f1a' });
      tag(112.16, 31.96, '九月　劉琮舉州投降', k.tSurr, LE('a7') + 1.2, { dx: 40, dy: 70, anchor: 'l', bg: '#1d2c44' });
      tag(112.19, 30.36, '接收荊州水軍　蒙衝鬥艦以千數', k.tNavy, sc.end, { dx: 30, dy: -86, anchor: 'l', bg: '#1d2c44' });
      // 玄武池：鄴城旁的水池與操練的戰船
      const pa = fade(t, k.tPool - 0.5, LE('a4') + 0.3, 0.6, 0.4);
      if (pa > 0) {
        const [px, py] = mapScreen(cam, 114.34, 36.36);
        ctx.save(); ctx.globalAlpha = pa; ctx.translate(px, py);
        ctx.fillStyle = 'rgba(64,112,138,0.6)'; ctx.strokeStyle = 'rgba(30,58,78,0.85)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(0, 0, 105, 56, -0.1, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(235,245,250,0.5)'; ctx.lineWidth = 1.6;
        for (let i = 0; i < 6; i++) { const y = -34 + i * 14, x = Math.sin(t * 1.2 + i) * 12; ctx.beginPath(); ctx.moveTo(x - 44, y); ctx.quadraticCurveTo(x, y - 5, x + 44, y); ctx.stroke(); }
        ctx.restore();
        for (let i = 0; i < 3; i++) { const u = (t * 0.07 + i / 3) % 1; drawShip(ctx, px - 80 + u * 160, py - 12 + i * 16, { kind: 'mengchong', L: 46, dir: 1, t, seed: i, body: '#14202e', rim: '#14202e', sail: 1, belly: 1, alpha: pa * Math.sin(Math.PI * u), bob: 0.5 }); }
        drawText(ctx, { text: '玄武池', fam: 'kai', size: 30, weight: 700, fill: '#14324a', stroke: 'rgba(240,231,208,0.9)', strokeW: 6 }, px, py - 78, pa);
      }
      // 「丞相」印
      const [sx, sy] = mapScreen(cam, 114.55, 36.33);
      if (t < LE('a4') + 0.5) drawSeal(ctx, sx + 250, sy - 120, 150, '丞相', t - k.tPM + 0.15, { color: C.seal, alpha: fade(t, k.tPM - 1, LE('a4') + 0.5, 0.01, 0.4) });
      // 荊州水軍
      const na = clamp((t - k.tNavy) / 0.8);
      if (na > 0) for (let i = 0; i < 7; i++) { const [x, y] = mapScreen(cam, 112.25 + i * 0.06 + Math.sin(i) * 0.02, 30.3 - (i % 3) * 0.035); drawShip(ctx, x, y, { kind: i % 3 ? 'louchuan' : 'mengchong', L: 62, dir: 1, t, seed: i, body: '#1b2a40', rim: '#1b2a40', alpha: clamp((t - k.tNavy - i * 0.12) / 0.4), bob: 0.6 }); }
      // 勢力名（全國視野時）
      const big = (lon, lat, text, col, size = 92) => { const [x, y] = mapScreen(cam, lon, lat); drawText(ctx, { text, fam: 'brush', size, weight: 400, fill: col, stroke: 'rgba(240,231,208,0.85)', strokeW: 9, spacing: 0.12 }, x, y, wide * kAll); };
      big(114.6, 36.3, '曹操', '#1c3050', 124);
      big(112.1, 29.5, '劉表', '#6a4d12');
      // 開頭：曹、袁隔河對峙
      { const a0 = fade(t, sc.start + sc.card - 0.5, k.tYuan + 1.4, 0.5, 0.6) * near; const lab = (lon, lat, text, col, al) => { const [x, y] = mapScreen(cam, lon, lat); drawText(ctx, { text, fam: 'brush', size: 96, weight: 400, fill: col, stroke: 'rgba(240,231,208,0.85)', strokeW: 9, spacing: 0.12 }, x, y, al); }; lab(115.9, 34.15, '曹操', '#1c3050', a0); lab(115.4, 36.75, '袁紹', '#4a3f2c', a0 * (1 - kN)); }
      big(118.6, 29.3, '孫權', '#7c1d16');
      big(105.6, 30.2, '劉璋', '#4a3d66', 78);
      big(105.9, 36.1, '馬超 韓遂', '#4a463e', 60);
      big(107.1, 33.05, '張魯', '#5a4a30', 46);
      // 年代
      const ya = fade(t, LS('a3') - 0.1, LE('a3') + 0.5, 0.5, 0.5);
      if (ya > 0) { drawText(ctx, { text: '建安十三年', fam: 'brush', size: 96, weight: 400, fill: '#f3e9d2', spacing: 0.1, shadow: 0.6 }, 1570, 150, ya); drawText(ctx, { text: '公元 208 年', fam: 'song', size: 40, weight: 700, fill: '#e9dcc0', spacing: 0.12, shadow: 0.6 }, 1570, 236, ya); }
      // 「荊州」
      if (jingHi > 0) { const [x, y] = mapScreen(cam, 112.3, 30.3); drawTextStagger(ctx, { text: '荊州', fam: 'brush', size: 170, weight: 400, fill: '#5a3a08', stroke: 'rgba(244,236,214,0.95)', strokeW: 12, spacing: 0.2 }, x, y, t - k.tJing + 0.2, 0.14, 0.5, jingHi); }
      // 主角名牌
      drawNameTag(ctx, { name: '曹操', title: '丞相・五十四歲', color: C.wei, x: 1730, y: 90, t: t - LS('a1') + 0.1, a: fade(t, LS('a1') - 0.1, k.tHebei + 0.4, 0.01, 0.5) });
      drawSubBand(ctx, 0.42);
      const ca = drawChapterCard(ctx, t - sc.start, sc.card, '第一章', '北方之主');
    },
  };
})();
