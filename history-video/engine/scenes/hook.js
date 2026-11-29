'use strict';
/* 開場：夜江上的艦隊。三個鏡頭——(A) 全景與年代、(B) 主帥背影俯瞰艦隊、(C) 遠方起火。 */
(() => {
  const HOR = 640;
  let FA = null, FB = null;
  const init = () => {
    if (FA) return;
    FA = makeFleet(101, [
      { y: 4, L: 105, n: 28, jy: 6, par: 0.35 },
      { y: 22, L: 150, n: 19, jy: 10, par: 0.45 },
      { y: 66, L: 290, n: 9, jy: 22, par: 0.65 },
    ], -400, W + 1100);
    FB = makeFleet(202, [
      { y: 5, L: 78, n: 24, jy: 4 }, { y: 24, L: 118, n: 16, jy: 8 }, { y: 60, L: 185, n: 11, jy: 14 },
      { y: 128, L: 300, n: 7, jy: 22 }, { y: 255, L: 470, n: 5, jy: 26, jit: 0.4 },
    ], -350, W + 350);
  };

  function shotA(ctx, t, sc) {
    const tl = t - sc.start, camX = tl * 16;
    drawNightRiver(ctx, t, { horizon: HOR, camX, moon: { x: 1470 - camX * 0.04, y: 205, r: 56 } });
    const tLight = LS('h2') + 0.2;
    const lit = (s) => clamp((t - tLight - ((s.x - camX * s.par) / W) * 1.5 - (2 - s.row) * 0.35) / 0.45) * 0.95;
    const g = ctxOf(BUF[0]); g.clearRect(0, 0, W, H);
    drawFleet(g, FA.filter((s) => s.row < 2), { hor: HOR, camX, t, wind: 0.22, flag: '#0a0f18', lights: lit, body: '#0a111d', rim: '#2b3f5e' });
    drawReflection(ctx, BUF[0], HOR, t, { alpha: 0.5, squash: 0.6 });
    ctx.drawImage(BUF[0], 0, 0);
    drawFleet(ctx, FA.filter((s) => s.row === 2), { hor: HOR, camX, t, wind: 0.22, flag: '#070b12', lights: lit, body: '#060a12', rim: '#3a5275', reflect: 0.32 });
    drawFog(ctx, 2, HOR + 10, 240, t * 22 + camX * 0.6, 0.26, '#9fb0c9');
    // 年代
    const t1 = LS('h1') - 0.25, a = fade(t, t1, LS('h2') + 1.6, 0.4, 0.8), tt = t - t1;
    if (a > 0) {
      const x = 250, y = 400;
      ctx.save(); ctx.globalAlpha = a;
      drawText(ctx, { text: '公元', fam: 'song', size: 52, weight: 700, fill: '#e9dcc0', spacing: 0.35, shadow: 0.8 }, x, y - 148, clamp(tt / 0.4), 1, 'l');
      drawTextStagger(ctx, { text: '208', fam: 'song', size: 236, weight: 900, fill: 'gold', spacing: 0.01, glow: 'rgba(255,200,110,0.28)', glowR: 44, shadow: 0.85 }, x + 208, y, tt - 0.1, 0.13, 0.6);
      drawText(ctx, { text: '年', fam: 'song', size: 62, weight: 700, fill: '#e9dcc0', shadow: 0.8 }, x + 462, y + 64, clamp((tt - 0.5) / 0.4));
      drawRule(ctx, x + 250, y + 132, 560, clamp((tt - 0.5) / 0.8), C.gold, 0.85, 2);
      drawText(ctx, { text: '建安十三年・冬', fam: 'kai', size: 50, weight: 700, fill: '#ddd0b4', spacing: 0.2, shadow: 0.8 }, x, y + 188, clamp((tt - 0.8) / 0.5), 1, 'l');
      ctx.restore();
    }
  }

  function shotB(ctx, t, t0) {
    const tb = t - t0, k = ease.ioSine(clamp(tb / 8.5)), hor = 500;
    withCam(ctx, { x: lerp(960, 905, k), y: lerp(540, 512, k), zoom: lerp(1.0, 1.085, k) }, () => {
      drawNightRiver(ctx, t, { horizon: hor, camX: 220 + tb * 5, moon: { x: 1530, y: 148, r: 46 } });
      const g = ctxOf(BUF[0]); g.clearRect(0, 0, W, H);
      drawFleet(g, FB.filter((s) => s.row < 2), { hor, t, dir: 1, wind: 0.5, flag: '#0a0f18', lights: 0.85, body: '#0b121f', rim: '#2b3f5e' });
      drawReflection(ctx, BUF[0], hor, t, { alpha: 0.45, squash: 0.6 });
      ctx.drawImage(BUF[0], 0, 0);
      drawFleet(ctx, FB.filter((s) => s.row >= 2), { hor, t, dir: 1, wind: 0.5, flag: '#070b12', lights: 0.95, body: (s) => (s.row < 4 ? '#070c15' : '#04070d'), rim: (s) => (s.row < 4 ? '#35496a' : '#415c88'), reflect: 0.3 });
      drawFog(ctx, 2, hor + 40, 260, t * 20, 0.22, '#9fb0c9');
      // 前景：船樓頂的平台、大旗、主帥背影、欄杆
      const dk = '#020305', rim = '#3f5a86';
      ctx.fillStyle = rim; ctx.fillRect(-60, 927, 1330, 3);
      ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(-60, 930); ctx.lineTo(1270, 930); ctx.lineTo(1345, 1010); ctx.lineTo(1420, 1140); ctx.lineTo(-60, 1140); ctx.closePath(); ctx.fill();
      ctx.fillStyle = dk; ctx.fillRect(338, 236, 11, 700);
      ctx.fillStyle = rim; ctx.fillRect(336, 236, 2, 700);
      drawFlag(ctx, 349, 246, 330, 170, t, 0.62, '#05080e', 3);
      drawFlag(ctx, 349, 246, 330, 5, t, 0.62, rim, 3, 0.8);
      drawFigure(ctx, 640, 932, 560, { t, wind: 0.6, hat: 'guan', sword: true, rim: '#48679a', body: '#030508', seed: 2 });
      ctx.fillStyle = dk;
      for (let x = -40; x <= 1250; x += 86) { ctx.fillRect(x, 838, 12, 96); ctx.fillStyle = rim; ctx.fillRect(x - 2, 838, 2, 92); ctx.fillStyle = dk; }
      ctx.fillStyle = rim; ctx.fillRect(-60, 836, 1322, 2); ctx.fillRect(-60, 884, 1322, 2);
      ctx.fillStyle = dk; ctx.fillRect(-60, 838, 1322, 13); ctx.fillRect(-60, 886, 1322, 10);
    });
  }

  function shotC(ctx, t, t0, sc) {
    const tc = t - t0, tFire = wordTime('h4', '一把大火') - 0.1;
    const fk = clamp((t - tFire) / 3.4), red = ease.out2(fk) * 0.95, camX = 140 + tc * 22;
    const xi = 1280;                                   // 起火點（畫面座標）
    drawNightRiver(ctx, t, { horizon: HOR, camX, moon: { x: 1380 - camX * 0.04, y: 205, r: 54 }, red });
    const g = ctxOf(BUF[0]); g.clearRect(0, 0, W, H);
    drawFleet(g, FA.filter((s) => s.row < 2), { hor: HOR, camX, t, wind: -0.5, flag: '#0a0f18', lights: 0.9 * (1 - fk), body: '#090f1a', rim: red > 0.2 ? '#a8501c' : '#2b3f5e', warm: (s) => clamp(red * 1.2 - Math.abs(s.x - camX * s.par - xi) / 1600) });
    drawReflection(ctx, BUF[0], HOR, t, { alpha: 0.5, squash: 0.6 });
    ctx.drawImage(BUF[0], 0, 0);
    if (fk > 0) {
      const ign = (k, x) => tFire + Math.abs(x - xi) / 430 + hash1(k * 17) * 0.35;
      drawFireLine(ctx, -80, W + 80, HOR + 10, t, { n: 30, h: 135, w: 52, wind: -70, seed: 4, ignite: ign, rate: 34, size: 32, smokePower: 0.8 });
      drawWaterGlint(ctx, HOR, t, { x: xi, w: 160 + 1100 * fk, color: '#ff9a3c', a: 0.85 * fk, n: 300 });
      drawEmbers(ctx, xi, HOR - 40, t, { w: 300 + 1300 * fk, rate: 70, life: 3.4, wind: -120, rise: 420, t0: tFire + 0.3, power: fk, spread: 260 });
    }
    drawFleet(ctx, FA.filter((s) => s.row === 2), { hor: HOR, camX, t, wind: -0.5, flag: '#070b12', lights: 0.95 * (1 - fk * 0.6), body: '#05080f', rim: red > 0.2 ? '#c8641f' : '#3a5275', reflect: 0.32, warm: red * 0.75 });
    drawFog(ctx, 2, HOR + 10, 240, t * 22 + camX * 0.6, 0.2, red > 0.3 ? '#d09a70' : '#9fb0c9');
    drawFlash(ctx, ease.in3(inv(sc.end - 0.75, sc.end, t)), '#fff1d0');
  }

  SCENES.hook = {
    vignette: 0.6,
    letterbox: () => 1,
    draw(ctx, t, sc) {
      init();
      const tB = LS('h3') - 0.18, tC = LS('h4') - 0.14;
      if (t < tB) shotA(ctx, t, sc);
      else if (t < tC) shotB(ctx, t, tB);
      else shotC(ctx, t, tC, sc);
      // 鏡頭之間的短暫暗場
      const dip = Math.max(punch(Math.abs(t - tB), 9), punch(Math.abs(t - tC), 9));
      if (dip > 0.02) { ctx.fillStyle = `rgba(0,0,0,${clamp(dip)})`; ctx.fillRect(0, 0, W, H); }
    },
  };
})();
