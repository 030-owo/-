'use strict';
/* 卡點蒙太奇：五位主角依序登場（每人一小節）→ 兵力對比 → 片名逐字砸下。
 * 所有動作都掛在配樂的拍點上：B(i) 是第 i 拍的時間，一小節 8 拍。 */
(() => {
  const HEROES = [
    { name: '曹操', title: '丞　相', line: '統一北方　號稱八十萬大軍', age: '五十四歲', color: C.wei, hi: C.weiHi, hat: 'guan', sword: true, side: 1 },
    { name: '孫權', title: '江東之主', line: '坐擁六郡　是戰？還是降？', age: '二十七歲', color: C.wu, hi: C.wuHi, hat: 'guan', sword: true, side: -1 },
    { name: '劉備', title: '左將軍・豫州牧', line: '兵敗長坂　退守夏口', age: '四十八歲', color: C.shu, hi: C.shuHi, hat: 'guan', sword: true, side: 1 },
    { name: '周瑜', title: '東吳都督', line: '率三萬精兵　逆江而上', age: '三十四歲', color: C.wu, hi: C.wuHi, hat: 'helmet', sword: true, side: -1 },
    { name: '諸葛亮', title: '劉備謀士', line: '隻身出使　促成孫劉聯盟', age: '二十八歲', color: C.shu, hi: C.shuHi, hat: 'jin', fan: true, side: 1 },
  ];

  function heroCard(ctx, t, h, B, b0) {
    const t0 = B(b0), dt = t - t0, bt = B(1) - B(0), side = h.side;       // side 1：人物在右、文字在左
    const zoomIn = lerp(1.1, 1.0, ease.outExpo(clamp(dt / 0.4))) + dt * 0.006;
    const sh = shake(t, 16 * punch(dt, 9), b0);
    ctx.save();
    ctx.translate(W / 2 + sh[0], H / 2 + sh[1]); ctx.scale(zoomIn, zoomIn); ctx.translate(-W / 2, -H / 2);
    // 底：黑＋勢力色的斜向光
    ctx.fillStyle = '#040405'; ctx.fillRect(-100, -100, W + 200, H + 200);
    const px = side > 0 ? W * 0.72 : W * 0.28;
    const rg = ctx.createRadialGradient(px, H * 0.42, 60, px, H * 0.42, 980);
    rg.addColorStop(0, rgba(h.hi, 0.62)); rg.addColorStop(0.35, rgba(h.color, 0.42)); rg.addColorStop(1, rgba(h.color, 0));
    ctx.fillStyle = rg; ctx.fillRect(-100, -100, W + 200, H + 200);
    ctx.globalAlpha = 0.5; ctx.drawImage(paperTexture('dark'), 0, 0); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter';
    drawFog(ctx, 1, H * 0.5, 520, t * 60 * side, 0.1, '#ffffff');
    ctx.globalCompositeOperation = 'source-over';
    // 背景巨字（姓）
    const kBig = ease.out3(clamp(dt / 0.5));
    drawText(ctx, { text: [...h.name][0], fam: 'brush', size: 860, weight: 400, fill: h.hi }, px - side * (60 - dt * 22), H * 0.47, 0.13 * kBig, lerp(1.25, 1, kBig));
    // 斜線裝飾
    ctx.save(); ctx.translate(px, H / 2); ctx.rotate(-0.42 * side);
    for (let i = 0; i < 3; i++) { const lp = ease.out4(clamp((dt - i * 0.07) / 0.5)); ctx.fillStyle = rgba(C.gold, 0.5 - i * 0.12); ctx.fillRect(-1200 * lp, -330 + i * 22, 2400 * lp, 2); ctx.fillRect(-1200 * lp, 330 - i * 22, 2400 * lp, 2); }
    ctx.restore();
    // 人物：逆光背影
    const fx = px + side * 30, kF = ease.outExpo(clamp(dt / 0.45));
    drawFigure(ctx, fx + side * (1 - kF) * 160, 1560, 1180, { t, wind: -0.55 * side, hat: h.hat, sword: h.sword, fan: h.fan, rim: h.hi, body: '#030304', seed: b0, rimDir: -side, plume: h.color });
    drawEmbers(ctx, W / 2, H + 20, t, { w: W, rate: 26, life: 3.4, wind: -60 * side, rise: 900, seed: b0, t0: t0 - 3, power: 0.8, spread: 300 });
    // 文字
    const tx = side > 0 ? 170 : W - 170, al = side > 0 ? 'l' : 'r', cy = H * 0.47;
    const k2 = clamp((t - B(b0 + 2)) / 0.25), k4 = clamp((t - B(b0 + 4)) / 0.25);
    ctx.fillStyle = rgba(C.gold, 0.95 * k2); ctx.fillRect(side > 0 ? tx : tx - 150 * ease.out3(k2), cy - 242, 150 * ease.out3(k2), 4);
    drawText(ctx, { text: h.title, fam: 'song', size: 50, weight: 700, fill: '#f3e3bd', spacing: 0.3, shadow: 0.8 }, tx - side * (1 - ease.out3(k2)) * 40, cy - 190, k2, 1, al);
    const nameSize = h.name.length > 2 ? 250 : 310, ns = textSprite({ text: h.name, fam: 'brush', size: nameSize, weight: 400, fill: 'gold', spacing: 0.06 });
    ctx.save(); ctx.translate(side > 0 ? tx + ns.tw / 2 : tx - ns.tw / 2, cy + 8);
    drawTextStagger(ctx, { text: h.name, fam: 'brush', size: nameSize, weight: 400, fill: 'gold', spacing: 0.06, glow: 'rgba(255,190,90,0.4)', glowR: 44, shadow: 0.9, rough: 1, pop: 1.9, drop: -40 }, 0, 0, dt, 0.07, 0.3);
    ctx.restore();
    drawText(ctx, { text: h.line, fam: 'kai', size: 56, weight: 700, fill: '#f6ead2', spacing: 0.08, shadow: 0.9 }, tx - side * (1 - ease.out3(k4)) * 40, cy + nameSize * 0.72, k4, 1, al);
    const sx = side > 0 ? tx + 96 : tx - 96;
    drawTag(ctx, sx + (side > 0 ? 0 : 0), cy + nameSize * 0.72 + 96, h.age, { t: t - B(b0 + 6), size: 40, fam: 'song', bg: rgba(mix(h.color, '#000000', 0.3), 1), anchor: 'c' });
    ctx.restore();
    // 每拍的光脈動與進場白閃
    const bi = beatAt('montage', t);
    drawFlash(ctx, 0.05 * punch(bi.since, 14), h.hi);
    drawFlash(ctx, 0.7 * punch(dt, 13));
  }

  function versus(ctx, t, B) {
    const t0 = B(40), dt = t - t0, tR = B(42), tFire = B(44), dR = t - tR, dF = t - tFire;
    const sh = shake(t, 20 * Math.max(punch(dt, 9), punch(dR, 9)), 77);
    ctx.save(); ctx.translate(sh[0], sh[1]);
    ctx.fillStyle = '#040405'; ctx.fillRect(-60, -60, W + 120, H + 120);
    const half = (x0, col, hi) => { const lg = ctx.createLinearGradient(x0, 0, x0 + W / 2, 0); lg.addColorStop(x0 ? 1 : 0, rgba(hi, 0.5)); lg.addColorStop(x0 ? 0 : 1, rgba(col, 0.08)); ctx.fillStyle = lg; ctx.fillRect(x0, 0, W / 2, H); };
    half(0, C.wei, C.weiHi); if (dR >= 0) half(W / 2, C.wu, C.wuHi);
    ctx.globalAlpha = 0.5; ctx.drawImage(paperTexture('dark'), 0, 0); ctx.globalAlpha = 1;
    drawText(ctx, { text: '曹軍・號稱', fam: 'kai', size: 58, weight: 700, fill: '#dfe9f7', spacing: 0.15, shadow: 0.9 }, W * 0.25, 300, clamp(dt / 0.15));
    drawStat(ctx, { x: W * 0.25, y: 520, text: '八十萬', t: dt, size: 250, fill: 'pale', glow: rgba(C.weiHi, 0.6) });
    if (dR >= 0) {
      drawText(ctx, { text: '孫劉聯軍・約', fam: 'kai', size: 58, weight: 700, fill: '#fbe6dc', spacing: 0.15, shadow: 0.9 }, W * 0.75, 300, clamp(dR / 0.15));
      drawStat(ctx, { x: W * 0.75, y: 520, text: '五萬', t: dR, size: 250, fill: 'gold', glow: rgba(C.wuHi, 0.6) });
      ctx.fillStyle = rgba(C.gold, 0.9); ctx.fillRect(W / 2 - 2, 190, 4, 520 * ease.out3(clamp(dR / 0.3)));
    }
    // 火從底部燒上來
    if (dF >= 0) {
      const fk = clamp(dF / (B(48) - tFire));
      drawFireLine(ctx, -80, W + 80, H - 40, t, { n: 16, h: 380 + 500 * fk, w: 150, wind: -90, seed: 5, ignite: (k) => tFire + hash1(k * 9) * 0.25, rate: 34, size: 90, smoke: false });
      drawEmbers(ctx, W / 2, H - 60, t, { w: W, rate: 120, life: 2.2, wind: -100, rise: 900, t0: tFire, power: 1, spread: 320 });
      drawFlash(ctx, 0.5 * ease.in3(fk), '#ff9a3c');
    }
    ctx.restore();
    drawFlash(ctx, 0.7 * Math.max(punch(dt, 13), punch(dR, 13)));
  }

  function title(ctx, t, B, sc) {
    const t0 = B(48), dt = t - t0, CH = ['赤', '壁', '之', '戰'], size = 350, gapX = 384, tSub = B(56), tEnd = B(64);
    const hits = CH.map((_, i) => B(48 + i * 2)), lastHit = Math.max(...hits.map((h) => punch(t - h, 8)));
    const push = 1 + Math.max(0, t - tSub) * 0.007;
    const sh = shake(t, 22 * lastHit, 55);
    ctx.save(); ctx.translate(W / 2 + sh[0], H / 2 + sh[1]); ctx.scale(push, push); ctx.translate(-W / 2, -H / 2);
    ctx.fillStyle = '#050303'; ctx.fillRect(-80, -80, W + 160, H + 160);
    const rg = ctx.createRadialGradient(W / 2, H * 1.02, 80, W / 2, H * 1.02, 1100);
    rg.addColorStop(0, 'rgba(255,120,30,0.55)'); rg.addColorStop(0.4, 'rgba(160,36,12,0.34)'); rg.addColorStop(1, 'rgba(60,8,4,0)');
    ctx.fillStyle = rg; ctx.fillRect(-80, -80, W + 160, H + 160);
    const mt = inkMountain('title', 2600, 420, { seed: 33, base: 410, amp: 250, freq: 1 / 430, color: '#000000', alpha: 0.95, mist: 0.2, jag: 0.6 });
    ctx.drawImage(mt, -300 - (t - t0) * 6, H - 500);
    drawFireLine(ctx, -100, W + 100, H - 112, t, { n: 24, h: 200, w: 100, wind: -70, seed: 9, ignite: () => t0 - 4, rate: 26, size: 52, smokePower: 0.7 });
    drawSmoke(ctx, W / 2, H - 260, t, { w: W * 1.1, rate: 10, life: 6, wind: -60, rise: 700, seed: 3, t0: t0 - 6, size: 260, lit: 0.9, power: 0.8 });
    drawEmbers(ctx, W / 2, H - 150, t, { w: W * 1.1, rate: 110, life: 4.2, wind: -80, rise: 900, t0: t0 - 5, power: 1, spread: 340, scale: 1.3 });
    const cy = H * 0.41;
    CH.forEach((ch, i) => {
      const d = t - hits[i]; if (d < 0) return;
      const k = clamp(d / 0.2), e = ease.out4(k), s = textSprite({ text: ch, fam: 'brush', size, weight: 400, fill: 'fire', fat: 12, stroke: '#240602', strokeW: 30, glow: 'rgba(255,80,20,0.6)', glowR: 70, shadow: 0.9, rough: 2 });
      ctx.save(); ctx.globalAlpha = clamp(k * 2.5); ctx.translate(W / 2 + (i - 1.5) * gapX, cy); ctx.scale(lerp(2.6, 1, e), lerp(2.6, 1, e)); ctx.drawImage(s.c, -s.ax, -s.ay); ctx.restore();
    });
    const ds = t - tSub;
    if (ds >= 0) {
      drawRule(ctx, W / 2, cy + 232, 1180, clamp(ds / 0.6), C.gold, 0.95, 3);
      drawTextStagger(ctx, { text: '一把火　燒出三分天下', fam: 'kai', size: 66, weight: 700, fill: 'pale', spacing: 0.28, shadow: 0.95, stroke: 'rgba(20,4,2,0.85)', strokeW: 8 }, W / 2, cy + 306, ds - 0.1, 0.045, 0.35);
      drawSeal(ctx, W / 2 + 838, cy + 150, 104, '建安十三', ds - 0.9, { rot: 0.05 });
    }
    ctx.restore();
    drawFlash(ctx, 0.75 * Math.max(...hits.map((h) => punch(t - h, 12))), '#fff0d0');
    drawFlash(ctx, 0.5 * punch(ds, 8), '#ffd9a0');
  }

  SCENES.montage = {
    vignette: 0.5,
    letterbox: () => 1,
    draw(ctx, t, sc) {
      const B = (i) => beatT('montage', i), bi = beatAt('montage', t).i;
      if (t < B(40)) { const hi = clamp(Math.floor(Math.max(0, bi) / 8), 0, 4); heroCard(ctx, t, HEROES[hi], B, hi * 8); }
      else if (t < B(48)) versus(ctx, t, B);
      else title(ctx, t, B, sc);
    },
  };
})();
