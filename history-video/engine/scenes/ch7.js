'use strict';
/* 第七章〈演義與正史〉：哪些是小說，哪些是史書。以宣紙上的「考據筆記」呈現。
 * 鏡頭：A 三張戲牌與時間軸 → B 草船借箭的原型（圖解）→ C「東南風急」→ D 三張牌蓋上「虛構」→ E 正史裡的三個人 → F 周瑜的真面目 */
(() => {
  let K = null;
  const keys = (sc) => {
    if (K) return K;
    K = { c0: sc.start + sc.card, tB: LS('g3') - 0.2, tC: LS('g4') - 0.2, tD: LS('g5') + 0.15, tE: LS('g6') - 0.2, tF: LS('g8') - 0.2 };
    return K;
  };
  const paper = (ctx, t, tint) => {
    ctx.drawImage(paperTexture('light'), 0, 0);
    const m = inkMountain('ch7m', 2600, 380, { seed: 44, base: 372, amp: 230, freq: 1 / 460, color: '#3a3128', alpha: 0.3, mist: 0.9, jag: 0.4 });
    ctx.drawImage(m, -300 - t * 3 % 200, H - 400);
    if (tint) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  };
  /* 戲牌：紅底金字的直牌，從上方落下。回傳牌子的高度 */
  function plaque(ctx, t, x, y, text, tIn, o = {}) {
    const d = t - tIn, n = [...text].length, size = o.size || 86, w = size * 1.5, h = 44 + n * size * 1.06;
    if (d < 0) return h;
    const k = ease.outBack(clamp(d / 0.45), 1.2);
    ctx.save(); ctx.globalAlpha *= clamp(d / 0.15) * (o.a ?? 1); ctx.translate(x, y - (1 - k) * 260); ctx.rotate(Math.sin(d * 4) * 0.035 * Math.exp(-d * 1.6));
    ctx.strokeStyle = '#3a2a14'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w * 0.28, 0); ctx.lineTo(0, -34); ctx.lineTo(w * 0.28, 0); ctx.stroke();
    const lg = ctx.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, o.top || '#9a2a1e'); lg.addColorStop(1, o.bot || '#5e150f');
    ctx.shadowColor = 'rgba(40,20,5,0.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
    ctx.fillStyle = lg; ctx.beginPath(); ctx.roundRect(-w / 2, 0, w, h, 8); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = rgba(C.gold, 0.95); ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = rgba(C.gold, 0.45); ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, 8, w - 16, h - 16, 4); ctx.stroke();
    drawText(ctx, { text, fam: 'kai', size, weight: 700, fill: 'gold', vertical: true, spacing: 0.06, shadow: 0.5 }, 0, h / 2, 1);
    ctx.restore();
    return h;
  }
  const stamp = (ctx, t, x, y, text, tw, size = 150) => drawSeal(ctx, x, y, size, text, t - tw, { rot: -0.16, color: '#b3261e' });

  function shotA(ctx, t, k) {
    paper(ctx, t);
    const t1 = wordTime('g1', '草船借箭') - 0.3, t2 = wordTime('g1', '借東風') - 0.3, t3 = wordTime('g1', '苦肉計') - 0.3, tn = wordTime('g2', '小說') - 0.2, up = ease.io3(inv(LS('g2') - 0.3, LS('g2') + 0.6, t));
    drawText(ctx, { text: '說到赤壁，你想到的是……', fam: 'kai', size: 52, weight: 700, fill: '#3a2c1c', spacing: 0.1 }, W / 2, 130, clamp((t - k.c0) / 0.5) * (1 - up));
    const y = lerp(210, 120, up);
    plaque(ctx, t, 560, y, '草船借箭', t1); plaque(ctx, t, 960, y, '借東風', t2); plaque(ctx, t, 1360, y, '苦肉計', t3);
    stamp(ctx, t, 610, y + 300, '小說', tn + 0.1); stamp(ctx, t, 1010, y + 250, '小說', tn + 0.3); stamp(ctx, t, 1410, y + 250, '小說', tn + 0.5);
    // 時間軸：赤壁之戰 → 《三國演義》成書
    const ta = wordTime('g2', '一千一百') - 0.6, p = ease.out3(inv(ta, ta + 1.4, t)), ly = 800, x0 = 330, x1 = 1590;
    if (p > 0) {
      ctx.strokeStyle = '#1a1512'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, ly); ctx.lineTo(lerp(x0, x1, p), ly); ctx.stroke();
      ctx.fillStyle = C.seal; ctx.beginPath(); ctx.arc(x0, ly, 13, 0, TAU); ctx.fill();
      drawText(ctx, { text: '208 年', fam: 'song', size: 56, weight: 900, fill: '#1a1512' }, x0, ly - 62, clamp(p * 3)); drawText(ctx, { text: '赤壁之戰', fam: 'kai', size: 40, weight: 700, fill: '#5a4a34' }, x0, ly + 54, clamp(p * 3));
      if (p >= 1) { ctx.fillStyle = C.seal; ctx.beginPath(); ctx.arc(x1, ly, 13, 0, TAU); ctx.fill(); }
      drawText(ctx, { text: '元末明初', fam: 'song', size: 56, weight: 900, fill: '#1a1512' }, x1, ly - 62, clamp((p - 0.8) * 5)); drawText(ctx, { text: '《三國演義》成書', fam: 'kai', size: 40, weight: 700, fill: '#5a4a34' }, x1, ly + 54, clamp((p - 0.8) * 5));
      drawTextStagger(ctx, { text: '相隔一千一百多年', fam: 'brush', size: 96, weight: 400, fill: '#8a1c14', stroke: 'rgba(244,236,214,0.95)', strokeW: 10, spacing: 0.1 }, (x0 + x1) / 2, ly - 78, t - ta - 0.5, 0.06, 0.35);
    }
    drawSubBand(ctx, 0.34);
  }

  function shotB(ctx, t, k) { // 草船借箭的原型：孫權在濡須口
    const tl = t - k.tB, wy = 770, bx = 1090;
    paper(ctx, t);
    ctx.fillStyle = 'rgba(56,98,118,0.45)'; ctx.fillRect(0, wy, W, H - wy);
    ctx.strokeStyle = 'rgba(236,244,246,0.65)'; ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const x = ((hash1(i * 3) * (W + 200) + t * (16 + 24 * hash1(i * 3 + 1))) % (W + 200)) - 100, y = wy + 16 + hash1(i * 3 + 2) * 250; ctx.beginPath(); ctx.moveTo(x - 24, y); ctx.quadraticCurveTo(x, y - 4, x + 24, y); ctx.stroke(); }
    // 階段時間
    const tArrow = wordTime('g3', '被射滿') - 1.0, tTip = wordTime('g3', '快要翻') - 0.3, tTurn = wordTime('g3', '掉頭') - 0.2, tBack = wordTime('g3', '另一側') - 0.1, tEven = wordTime('g3', '穩住') - 0.4;
    const nA = Math.round(22 * ease.out2(inv(tArrow, tTip + 0.4, t))), nB = Math.round(22 * ease.out2(inv(tBack + 0.3, tEven + 0.5, t)));
    const turn = ease.io3(inv(tTurn, tTurn + 0.9, t)), flip = Math.cos(turn * Math.PI);            // 1 → -1：船掉頭
    const tilt = -(nA - nB) * 0.011 + Math.sin(t * 1.4) * 0.012;
    // 曹營的弓弩手與箭雨（自左岸射來）
    ctx.fillStyle = '#2a221b'; ctx.beginPath(); ctx.moveTo(-10, wy + 6); ctx.lineTo(300, wy + 6); ctx.lineTo(250, wy - 50); ctx.lineTo(-10, wy - 80); ctx.closePath(); ctx.fill();
    drawSoldiers(ctx, 10, 250, wy - 62, 86, { t, seed: 4, body: '#1a1512', density: 0.46, spearRatio: 1.1 });
    drawText(ctx, { text: '曹營', fam: 'kai', size: 44, weight: 700, fill: '#1c3050' }, 130, wy - 210, 1);
    const shooting = (t > tArrow && t < tTip + 0.5) || (t > tBack + 0.2 && t < tEven + 0.6);
    if (shooting) { ctx.strokeStyle = '#1a1512'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (let i = 0; i < 12; i++) { const u = ((t * 2.2 + i / 12) % 1), x = lerp(260, bx - 190, u), y = wy - 150 - Math.sin(u * Math.PI) * 120 + i * 6 - 30; const a = Math.atan2(-Math.cos(u * Math.PI) * 120, bx - 450); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 44, y + Math.sin(a) * 44 * 2.2); ctx.stroke(); } }
    // 船（從正面看的剖面）
    ctx.save(); ctx.translate(bx, wy + 6 + Math.sin(t * 1.4) * 4); ctx.rotate(tilt); ctx.scale(flip, 1);
    ctx.fillStyle = '#201a15';
    ctx.beginPath(); ctx.moveTo(-190, -96); ctx.lineTo(190, -96); ctx.quadraticCurveTo(170, 20, 100, 34); ctx.lineTo(-100, 34); ctx.quadraticCurveTo(-170, 20, -190, -96); ctx.closePath(); ctx.fill();
    ctx.fillRect(-120, -190, 240, 96); ctx.beginPath(); ctx.moveTo(-150, -186); ctx.quadraticCurveTo(0, -236, 150, -186); ctx.lineTo(130, -170); ctx.lineTo(-130, -170); ctx.closePath(); ctx.fill();
    ctx.fillRect(-6, -520, 12, 330);
    // 插在兩舷的箭：A 面（起初朝向曹營的一側）與 B 面
    const arrows = (side, n, seed) => { ctx.strokeStyle = '#1a1512'; ctx.lineWidth = 3; for (let i = 0; i < n; i++) { const y = -84 + hash1(i * 5 + seed) * 96, x = side * (186 - (y + 96) * 0.36), len = 46 + hash1(i * 5 + seed + 1) * 26, a = (hash1(i * 5 + seed + 2) - 0.5) * 0.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + side * Math.cos(a) * len, y - Math.sin(a) * len - 8); ctx.stroke(); ctx.fillStyle = '#b3261e'; ctx.fillRect(x + side * Math.cos(a) * len - 3, y - Math.sin(a) * len - 12, 6, 6); } };
    arrows(-1, nA, 11); arrows(1, nB, 77);
    ctx.restore();
    drawFlag(ctx, bx + Math.sin(tilt) * 520, wy + 6 - Math.cos(tilt) * 520, 120, 50, t, 0.5, '#a8322a', 3);
    drawTag(ctx, bx, wy - 590, '孫權的座船', { t: tl - 0.6, size: 42, fam: 'kai', bg: '#4a1410' });
    // 說明
    drawText(ctx, { text: '草船借箭的原型', fam: 'brush', size: 110, weight: 400, fill: '#1a1512', spacing: 0.08 }, 110, 140, clamp(tl / 0.4), 1, 'l');
    drawText(ctx, { text: '建安十八年（213）　濡須口', fam: 'kai', size: 46, weight: 700, fill: '#5a4a34', spacing: 0.06 }, 118, 238, clamp((tl - 0.4) / 0.4), 1, 'l');
    const step = (text, tw, y) => drawTag(ctx, 1860, y, text, { t: t - tw, size: 42, fam: 'kai', anchor: 'r', bg: '#2a221b' });
    step('箭著其船　船偏重將覆', tTip - 0.3, 330); step('權因迴船　復以一面受箭', tTurn + 0.2, 410); step('箭均船平　乃還', tEven, 490);
    drawText(ctx, { text: '《三國志・吳主傳》注引《魏略》', fam: 'song', size: 32, weight: 700, fill: '#5a4a34' }, 1860, 566, clamp((t - tEven - 0.6) / 0.4), 1, 'r');
    drawSubBand(ctx, 0.36);
  }

  function shotC(ctx, t, k) { // 借東風？——東南風急
    paper(ctx, t, 'rgba(206,222,236,0.6)');
    const tq = LS('g4'), ta = wordTime('g4', '東南風急') - 0.1;
    drawWind(ctx, t, { dir: -1, power: 0.8, y0: 120, y1: 900, n: 30, color: '#5a6a7a', seed: 4 });
    plaque(ctx, t, 330, 150, '借東風', k.tC + 0.1); stamp(ctx, t, 380, 420, '虛構', wordTime('g4', '史書') - 0.2);
    drawTextStagger(ctx, { text: '？', fam: 'brush', size: 260, weight: 400, fill: '#8a1c14' }, 560, 300, t - tq - 0.6, 0, 0.3, fade(t, 0, ta, 0, 0.3));
    const times = charTimes('g4', '東南風急');
    [...'東南風急'].forEach((ch, i) => { const d = t - times[i] + 0.12; if (d < 0) return; const e = ease.out4(clamp(d / 0.22)); const s = textSprite({ text: ch, fam: 'brush', size: 300, weight: 400, fill: '#17120e', fat: 6, rough: 2 }); ctx.save(); ctx.globalAlpha = clamp(d / 0.1); ctx.translate(820 + i * 290, 500); ctx.scale(lerp(1.9, 1, e), lerp(1.9, 1, e)); ctx.drawImage(s.c, -s.ax, -s.ay); ctx.restore(); });
    drawTag(ctx, 1250, 740, '史書對風向的記載　僅此一句　——《江表傳》', { t: t - (wordTime('g4', '史書') + 0.45), size: 42, fam: 'kai', bg: '#2a221b' });
    drawSubBand(ctx, 0.34);
  }

  function shotD(ctx, t, k) { // 正史裡通通沒有
    paper(ctx, t);
    const a = [['周瑜打黃蓋', '苦肉計', wordTime('g5', '苦肉計') - 0.9], ['龐統獻', '連環計', wordTime('g5', '連環計') - 0.9], ['關羽', '華容道放曹', wordTime('g5', '關羽') - 0.3]];
    const tNo = wordTime('g5', '通通沒有') - 0.2;
    a.forEach(([who, what, tw], i) => {
      const x = 480 + i * 480;
      drawText(ctx, { text: who, fam: 'kai', size: 54, weight: 700, fill: '#3a2c1c' }, x, 150, clamp((t - tw) / 0.3));
      const h = plaque(ctx, t, x, 210, what, tw + 0.1, { size: 92 });
      stamp(ctx, t, x + 50, 210 + h * 0.55, '虛構', tNo + i * 0.22, 170);
    });
    drawTextStagger(ctx, { text: '正史裡　通通沒有', fam: 'brush', size: 110, weight: 400, fill: '#8a1c14', stroke: 'rgba(244,236,214,0.95)', strokeW: 10, spacing: 0.1 }, W / 2, 870, t - tNo - 0.5, 0.06, 0.35);
    drawSubBand(ctx, 0.34);
  }

  function shotE(ctx, t, k) { // 正史裡的三個人
    paper(ctx, t, 'rgba(240,226,200,0.5)');
    drawText(ctx, { text: '《三國志》裡的赤壁', fam: 'brush', size: 96, weight: 400, fill: '#1a1512', spacing: 0.08 }, W / 2, 130, clamp((t - k.tE) / 0.4));
    drawRule(ctx, W / 2, 200, 900, clamp((t - k.tE - 0.2) / 0.6), '#8a6a2b', 0.9, 3);
    const col = (x, role, name, note, color, tw) => {
      const d = t - tw; if (d < 0) return;
      drawText(ctx, { text: role, fam: 'song', size: 54, weight: 900, fill: '#8a1c14', spacing: 0.2 }, x, 290, clamp(d / 0.3));
      drawNameTag(ctx, { name, color, x, y: 350, t: d - 0.1, size: 118 });
      drawText(ctx, { text: note, fam: 'kai', size: 42, weight: 700, fill: '#3a2c1c' }, x, 350 + 56 + [...name].length * 127 + 66, clamp((d - 0.7) / 0.4));
    };
    col(480, '主　帥', '周瑜', '統兵三萬　逆江破曹', C.wu, wordTime('g6', '主帥') - 0.3);
    col(960, '火攻之計', '黃蓋', '獻計、詐降、放火', C.wu, wordTime('g6', '獻計') - 0.3);
    col(1440, '外　交', '諸葛亮', '促成孫劉聯盟', C.shu, wordTime('g7', '諸葛亮') - 0.3);
    drawSubBand(ctx, 0.34);
  }

  function shotF(ctx, t, k) { // 周瑜的真面目
    const tl = t - k.tF, tq = wordTime('g8', '性度恢廓') - 0.15, tNo = wordTime('g8', '根本不是') - 0.2;
    drawDarkBase(ctx, W * 0.24, H * 0.45, C.wu, 0.5);
    drawFigure(ctx, 380 - (1 - ease.outExpo(clamp(tl / 0.6))) * 220, 1370, 1050, { t, wind: 0.4, hat: 'helmet', sword: true, rim: C.wuHi, body: '#030304', rimDir: -1, plume: C.wu, seed: 4 });
    drawEmbers(ctx, W / 2, H + 20, t, { w: W, rate: 14, life: 3.6, wind: 40, rise: 900, seed: 5, t0: -99, power: 0.6, spread: 300 });
    drawText(ctx, { text: '史書裡的周瑜', fam: 'kai', size: 56, weight: 700, fill: '#f3e3bd', spacing: 0.14, shadow: 0.9 }, 1230, 190, clamp(tl / 0.4));
    const times = charTimes('g8', '性度恢廓');
    [...'性度恢廓'].forEach((ch, i) => { const d = t - times[i] + 0.12; if (d < 0) return; const e = ease.out4(clamp(d / 0.22)); const s = textSprite({ text: ch, fam: 'brush', size: 230, weight: 400, fill: 'gold', glow: 'rgba(255,190,90,0.4)', glowR: 44, shadow: 0.9, rough: 1 }); ctx.save(); ctx.globalAlpha = clamp(d / 0.1); ctx.translate(880 + i * 235, 390); ctx.scale(lerp(1.9, 1, e), lerp(1.9, 1, e)); ctx.drawImage(s.c, -s.ax, -s.ay); ctx.restore(); });
    drawText(ctx, { text: '氣度恢弘、心胸寬大　——《三國志・周瑜傳》', fam: 'kai', size: 44, weight: 700, fill: '#f6ead2', shadow: 0.9 }, 1230, 560, clamp((t - tq - 1.4) / 0.4));
    drawTag(ctx, 1180, 740, '小說裡：被諸葛亮活活氣死', { t: t - tNo, size: 48, fam: 'kai', bg: '#5e150f' });
    stamp(ctx, t, 1560, 760, '虛構', wordTime('g8', '氣死') - 0.1, 150);
  }

  SCENES.ch7 = {
    vignette: 0.42,
    draw(ctx, t, sc) {
      const k = keys(sc);
      if (t < k.tB) shotA(ctx, t, k);
      else if (t < k.tC) shotB(ctx, t, k);
      else if (t < k.tD) shotC(ctx, t, k);
      else if (t < k.tE) shotD(ctx, t, k);
      else if (t < k.tF) shotE(ctx, t, k);
      else shotF(ctx, t, k);
      cutDip(ctx, t, [k.tB, k.tC, k.tD, k.tE, k.tF]);
      drawChapterCard(ctx, t - sc.start, sc.card, '第七章', '演義與正史', { tint: '#3a3020' });
    },
  };
})();
