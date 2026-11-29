// Art for the bigger ending (29 Nov 2026): a True Smile's cage (the Quokka Pens), the True Smiles'
// golden wattle crowns, the Warden's cap and ring of keys, the pens' fences and signs, battle flags,
// and the two armies clashing far off along Grin Beach (MG.Art.battleBack).
(function () {
  const A = MG.Art;
  const TAU = Math.PI * 2;
  const LINE = '#2b1a14';
  const W = MG.W;
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const white = (o, col) => (o && o.flash ? '#ffffff' : col);
  const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  // ---------------------------------------------------------------- a True Smile's cage
  // About 56 wide and 70 tall, standing on (x, y). A True Smile waves for help behind the bars.
  // o: { t, open (the door swung open, the cage empty, the padlock on the ground), rattle (0..1: it
  //      shakes when hit), flash, scale }
  A.cage = function (ctx, x, y, o) {
    o = o || {};
    const s = o.scale || 1, t = o.t || 0, open = !!o.open;
    const shake = o.rattle ? Math.sin(t * 70) * Math.min(1, o.rattle * 5) * 3 : 0;
    ctx.save();
    ctx.translate(x + shake, y);
    ctx.scale(s, s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const hw = 26, h = 68;
    A.shadow(ctx, 0, 0, 34);
    // the prisoner: a True Smile, waving for help (gone once the door's open)
    if (!open) A.quokka(ctx, 2, -8, { t, facing: 1, scale: 0.86, wave: true, trueSmile: true, flash: o.flash });
    // the back bars (behind the quokka they'd be hidden, so only the top and base frame them)
    // base plank and roof
    ctx.fillStyle = white(o, '#6b4a2e'); ctx.strokeStyle = LINE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-hw - 4, -9, hw * 2 + 8, 9, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = white(o, '#4d5260');
    ctx.beginPath(); ctx.roundRect(-hw - 3, -h - 7, hw * 2 + 6, 8, 3); ctx.fill(); ctx.stroke();
    // a ring on top to carry it by
    ctx.strokeStyle = white(o, '#8a8f9c'); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -h - 11, 6, Math.PI, 0); ctx.stroke();
    // the bars: the two side bars always, the front door's bars when it's shut
    const bar = (bx, top, bot) => {
      ctx.strokeStyle = LINE; ctx.lineWidth = 5.2;
      ctx.beginPath(); ctx.moveTo(bx, top); ctx.lineTo(bx, bot); ctx.stroke();
      ctx.strokeStyle = white(o, '#b9bfcc'); ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(bx, top); ctx.lineTo(bx, bot); ctx.stroke();
    };
    bar(-hw, -h, -9); bar(hw, -h, -9);
    if (!open) {
      for (const bx of [-15, -5, 5, 15]) bar(bx, -h, -9);
      // the cross bar and the padlock
      ctx.strokeStyle = LINE; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(-hw, -h * 0.5); ctx.lineTo(hw, -h * 0.5); ctx.stroke();
      ctx.strokeStyle = white(o, '#9aa1b0'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-hw, -h * 0.5); ctx.lineTo(hw, -h * 0.5); ctx.stroke();
      ctx.strokeStyle = white(o, '#8a5a00'); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(hw - 2, -h * 0.5 + 2, 4, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = white(o, '#ffd23f'); ctx.strokeStyle = LINE; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(hw - 8, -h * 0.5 + 2, 12, 10, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = LINE; ctx.beginPath(); ctx.arc(hw - 2, -h * 0.5 + 6.5, 1.4, 0, TAU); ctx.fill();
    } else {
      // the door has swung open to the left (seen at an angle, so narrower), the padlock on the ground
      ctx.save();
      ctx.translate(-hw, 0);
      ctx.transform(-0.45, -0.18, 0, 1, 0, 0);
      for (const bx of [8, 18, 28, 38]) bar(bx, -h + 2, -10);
      ctx.strokeStyle = LINE; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(4, -h * 0.5); ctx.lineTo(44, -h * 0.5); ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(hw + 14, -4); ctx.rotate(0.5);
      ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = LINE; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(-6, -4, 12, 9, 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-2, -4, 4, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };

  // ---------------------------------------------------------------- the True Smiles' wattle crowns
  // Golden wattle (fluffy yellow puffballs and thin green leaves) over a quokka's head; drawn by
  // A.quokka itself (o.trueSmile), in its own coordinates, with the head at (hx, hy).
  A.wattleCrown = function (ctx, hx, hy, o) {
    const t = (o && o.t) || 0;
    const pts = [[-9, -6], [-5, -10.5], [1, -12.5], [7, -11.5], [12, -7.5]];
    ctx.lineCap = 'round';
    // leaves
    ctx.strokeStyle = white(o, '#3f7d3a'); ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      ctx.moveTo(hx + ax, hy + ay); ctx.quadraticCurveTo(hx + (ax + bx) / 2, hy + Math.min(ay, by) - 2, hx + bx, hy + by);
    }
    ctx.stroke();
    // puffballs, bobbing a little
    for (let i = 0; i < pts.length; i++) {
      const [px, py] = pts[i], bob = Math.sin(t * 4 + i) * 0.4;
      A.oval(ctx, hx + px, hy + py - 1 + bob, 2.6, 2.6, 0, white(o, '#ffd23f'), '#b88400', 0.8);
      if (!(o && o.flash)) A.oval(ctx, hx + px - 0.8, hy + py - 1.8 + bob, 0.9, 0.9, 0, '#fff3b0');
    }
  };

  // ---------------------------------------------------------------- the Warden's cap and keys
  // Drawn by A.perentie (o.warden) in the goanna's own coordinates (after its 0.92 scale): a peaked
  // jailer's cap on its head and a big ring of keys at its neck that jingles.
  A.wardenGear = function (ctx, o) {
    const t = o.t || 0, run = !!o.charging, crouch = !!o.crouch;
    const low = (crouch ? 4 : 0) + (run ? 2 : 0);
    const hx = run ? 52 : crouch ? 44 : 48, hy = (run ? -29 : crouch ? -40 : -36) + low * (crouch ? 0 : 1);
    // the ring of keys under the neck
    const kx = 32, ky = -15 + low * 0.5, swing = Math.sin(t * (run ? 16 : 5)) * 0.35;
    ctx.save();
    ctx.translate(kx, ky); ctx.rotate(swing);
    ctx.strokeStyle = LINE; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(0, 6, 6, 0, TAU); ctx.stroke();
    ctx.strokeStyle = white(o, '#c9a227'); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 6, 6, 0, TAU); ctx.stroke();
    for (const [a, l] of [[-0.5, 13], [0.1, 15], [0.7, 12]]) {
      ctx.save(); ctx.translate(Math.sin(a) * 6, 6 + Math.cos(a) * 6); ctx.rotate(-a * 0.6);
      ctx.fillStyle = white(o, '#e0b94a'); ctx.strokeStyle = LINE; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, 2.5, 2.6, 0, TAU); ctx.rect(-1, 4, 2, l - 4); ctx.rect(1, l - 3, 3, 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    // the cap: navy, with a peak over the eyes and a gold badge
    ctx.save();
    ctx.translate(hx - 1, hy - 6);
    ctx.rotate(run ? 0.1 : 0);
    ctx.fillStyle = white(o, '#1f2f5a'); ctx.strokeStyle = LINE; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-11, 0); ctx.quadraticCurveTo(-10, -11, 0, -12); ctx.quadraticCurveTo(10, -11, 10, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = white(o, '#2b1a14');
    ctx.beginPath(); ctx.moveTo(4, -1); ctx.quadraticCurveTo(13, -2, 17, 1.5); ctx.lineTo(4, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = white(o, '#152044'); ctx.fillRect(-11, -3, 21, 3);
    A.star(ctx, -1, -6.5, 3, white(o, '#ffd23f'));
    ctx.restore();
  };

  // ---------------------------------------------------------------- scenery for the pens and the beach
  const DECOR = {};
  // a wire fence (w wide): posts with mesh between, a bit bent
  DECOR.penFence = function (ctx, d, gy, t) {
    const w = d.w || 220, h = d.h || 90, x0 = d.x - w / 2;
    ctx.strokeStyle = 'rgba(70,74,88,0.75)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) { ctx.moveTo(x0 + x, gy - h); ctx.lineTo(x0 + x + 12, gy - 2); ctx.moveTo(x0 + x + 12, gy - h); ctx.lineTo(x0 + x, gy - 2); }
    ctx.stroke();
    ctx.strokeStyle = '#5b4030'; ctx.lineWidth = 6;
    ctx.beginPath();
    for (let x = 0; x <= w; x += Math.max(60, w / 3)) { ctx.moveTo(x0 + x, gy); ctx.lineTo(x0 + x + (x ? Math.sin(x) * 3 : 0), gy - h - 6); }
    ctx.moveTo(x0, gy - h); ctx.lineTo(x0 + w, gy - h + 4);
    ctx.stroke();
    // a few twists of wire on top
    ctx.strokeStyle = 'rgba(70,74,88,0.9)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let x = 6; x < w; x += 14) { ctx.moveTo(x0 + x, gy - h - 2); ctx.lineTo(x0 + x + 5, gy - h - 8); ctx.lineTo(x0 + x + 9, gy - h - 1); }
    ctx.stroke();
  };
  // a hand-painted sign on a post (d.text)
  DECOR.penSign = function (ctx, d, gy, t) {
    const text = d.text || 'NO REAL SMILES!', x = d.x;
    ctx.fillStyle = '#6b4a2e'; ctx.strokeStyle = LINE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.rect(x - 4, gy - 96, 8, 96); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(x, gy - 104); ctx.rotate(-0.06 + Math.sin(t * 0.8) * 0.01);
    ctx.font = 'bold 13px "Arial Rounded MT Bold", "Arial Black", sans-serif';
    const tw = ctx.measureText(text).width + 22;
    ctx.fillStyle = '#e9d8a6';
    ctx.beginPath(); ctx.roundRect(-tw / 2, -16, tw, 30, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b5121b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, -1);
    ctx.restore();
  };
  // a battle flag on a tall pole: d.side 'marsupial' (gold, a paw print) or 'reptile' (green, scales)
  DECOR.warFlag = function (ctx, d, gy, t) {
    const x = d.x, top = gy - (d.h || 200), rep = d.side === 'reptile';
    ctx.strokeStyle = '#4a3424'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, top); ctx.stroke();
    A.oval(ctx, x, top - 4, 5, 5, 0, '#ffd23f', LINE, 1.5);
    const fw = 74, fh = 46;
    ctx.fillStyle = rep ? '#3f8f5a' : '#f0a53a'; ctx.strokeStyle = LINE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, top + 4);
    for (let i = 1; i <= 8; i++) { const k = i / 8; ctx.lineTo(x + fw * k, top + 4 + Math.sin(t * 5 - k * 5) * 4 * k); }
    for (let i = 8; i >= 0; i--) { const k = i / 8; ctx.lineTo(x + fw * k, top + 4 + fh + Math.sin(t * 5 - k * 5) * 4 * k); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    const cx = x + fw * 0.5, cy = top + 4 + fh / 2 + Math.sin(t * 5 - 2.5) * 2;
    if (rep) {
      ctx.fillStyle = '#245c38';
      ctx.beginPath(); for (let i = 0; i < 5; i++) { ctx.moveTo(cx - 16 + i * 8 + 4, cy); ctx.arc(cx - 16 + i * 8, cy, 4, 0, TAU); } ctx.fill();
    } else {
      // a kangaroo paw print
      ctx.fillStyle = '#8a4b14';
      ctx.beginPath(); ctx.ellipse(cx, cy + 6, 7, 9, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx - 7, cy - 8, 3, 4, -0.3, 0, TAU); ctx.ellipse(cx + 7, cy - 8, 3, 4, 0.3, 0, TAU); ctx.ellipse(cx, cy - 11, 3, 4.5, 0, 0, TAU); ctx.fill();
    }
  };
  // the Croc Emperor's great shell horn (a story prop): a spiral shell, its mouth up and to the left,
  // with sound waves booming out of it; d.dy lifts it off the ground
  DECOR.conch = function (ctx, d, gy, t) {
    ctx.translate(d.x, gy + (d.dy || 0));
    ctx.rotate(-0.5);
    ctx.fillStyle = '#f6dcc0'; ctx.strokeStyle = LINE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.quadraticCurveTo(18, -16, -10, -14); ctx.lineTo(-24, -20); ctx.lineTo(-22, 16); ctx.lineTo(-10, 12);
    ctx.quadraticCurveTo(18, 16, 26, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f2a7a0';
    ctx.beginPath(); ctx.ellipse(-22, -2, 5, 17, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(160,100,80,0.8)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); for (const k of [0, 9, 17]) { ctx.moveTo(k, -12 + k * 0.3); ctx.quadraticCurveTo(k + 4, 0, k, 12 - k * 0.3); } ctx.stroke();
    // sound waves
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
    for (let j = 0; j < 3; j++) {
      const k = (t * 1.6 + j / 3) % 1;
      ctx.globalAlpha = 1 - k;
      ctx.beginPath(); ctx.arc(-26, -2, 14 + k * 46, Math.PI * 0.72, Math.PI * 1.28); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
  const baseDecor = A.decor;
  A.decor = function (ctx, d, groundY, t) {
    if (d && typeof d.type === 'string' && has(DECOR, d.type)) {
      ctx.save();
      DECOR[d.type](ctx, d, groundY, t || 0);
      ctx.restore();
    } else baseDecor(ctx, d, groundY, t);
  };
  A.DECOR_TYPES_FINALE = Object.keys(DECOR);

  // ---------------------------------------------------------------- the armies on Grin Beach
  // Far off along the beach (scrolling at 0.3 of the camera's speed, so it's in the distance, and under
  // the light's haze): marsupials hopping in from the left and reptiles scuttling in from the right,
  // clashing in clouds of sand, with little flags. Silhouettes only, two batched fills.
  const SPAN = 640;
  function roo(ctx, x, y, s, f, hop) {
    // a kangaroo: body, head, ears, tail and big feet (traced into the current path)
    const X = (dx) => x + dx * s * f, Y = (dy) => y - hop + dy * s;
    ctx.moveTo(X(5), Y(-10)); ctx.ellipse(X(0), Y(-10), 5 * s, 8 * s, -0.35 * f, 0, TAU);
    ctx.moveTo(X(7.5), Y(-20)); ctx.ellipse(X(4.5), Y(-20), 3 * s, 2.6 * s, 0, 0, TAU);
    ctx.moveTo(X(3), Y(-22)); ctx.lineTo(X(1.5), Y(-28)); ctx.lineTo(X(4.5), Y(-23));
    ctx.moveTo(X(-3), Y(-6)); ctx.quadraticCurveTo(X(-10), Y(-2), X(-16), Y(0)); ctx.lineTo(X(-3), Y(-3));
    ctx.moveTo(X(8), Y(-1)); ctx.ellipse(X(2), Y(-1), 6 * s, 1.8 * s, 0, 0, TAU);
  }
  function lizard(ctx, x, y, s, f, big) {
    const X = (dx) => x + dx * s * f, Y = (dy) => y + dy * s;
    const L = big ? 1.5 : 1;
    ctx.moveTo(X(10 * L), Y(-4)); ctx.ellipse(X(0), Y(-4), 10 * L * s, 3.6 * s, 0, 0, TAU);
    ctx.moveTo(X(16 * L), Y(-5)); ctx.ellipse(X(12 * L), Y(-5), 4.5 * s, 2.6 * s, 0, 0, TAU);
    ctx.moveTo(X(-9 * L), Y(-5)); ctx.quadraticCurveTo(X(-18 * L), Y(-3), X(-26 * L), Y(0)); ctx.lineTo(X(-9 * L), Y(-2));
    for (const lx of [-5, 5]) { ctx.moveTo(X(lx * L), Y(-2)); ctx.lineTo(X(lx * L + 2), Y(1)); ctx.lineTo(X(lx * L - 1), Y(1)); }
  }
  A.battleBack = function (ctx, camX, t, gy, sunset) {
    const y = gy - 56, k = 0.3;
    const first = Math.floor((camX * k - 200) / SPAN), last = Math.floor((camX * k + W + 200) / SPAN);
    const dust = [], flags = [];
    ctx.fillStyle = sunset ? 'rgba(58,26,58,0.74)' : 'rgba(48,38,70,0.66)';
    ctx.beginPath();
    for (let i = first; i <= last; i++) {
      const cx = i * SPAN - camX * k + hash(i) * 100;
      // the clash: marsupials on the left, reptiles on the right, meeting in the middle
      for (let j = 0; j < 6; j++) {
        const ph = t * (2.2 + hash(i * 7 + j) * 1.2) + j * 1.7 + i, s = 1.15 + hash(i * 9 + j) * 0.4;
        const surge = Math.sin(t * 0.6 + i + j) * 12;
        roo(ctx, cx - 34 - j * 30 + surge, y + (j % 2) * 6, s, 1, Math.abs(Math.sin(ph)) * 11);
        lizard(ctx, cx + 34 + j * 32 + surge + Math.sin(ph) * 3, y + ((j + 1) % 2) * 6, s, -1, (j === 2 || j === 5) && hash(i + j) > 0.35);
      }
      dust.push([cx, y - 8]);
      flags.push([cx - 214, cx + 226]);
    }
    ctx.fill();
    // flag poles and flags
    ctx.strokeStyle = sunset ? 'rgba(58,26,58,0.74)' : 'rgba(48,38,70,0.66)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (const [a, b] of flags) { ctx.moveTo(a, y + 2); ctx.lineTo(a, y - 58); ctx.moveTo(b, y + 2); ctx.lineTo(b, y - 58); }
    ctx.stroke();
    for (const [a, b] of flags) {
      for (const [fx, col, d] of [[a, 'rgba(240,165,58,0.85)', 1], [b, 'rgba(63,143,90,0.85)', -1]]) {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(fx, y - 58);
        ctx.lineTo(fx + d * 28, y - 52 + Math.sin(t * 5 + fx) * 2.5); ctx.lineTo(fx, y - 44); ctx.closePath(); ctx.fill();
      }
    }
    // clouds of sand where they meet, and the odd star of a big hit
    ctx.fillStyle = sunset ? 'rgba(255,214,170,0.45)' : 'rgba(246,231,191,0.55)';
    ctx.beginPath();
    for (const [dx, dy] of dust) {
      for (let j = 0; j < 5; j++) {
        const ph = (t * 0.9 + j / 5) % 1, r = 6 + ph * 12;
        ctx.moveTo(dx + (j - 2) * 12 + r, dy - ph * 14); ctx.arc(dx + (j - 2) * 12, dy - ph * 14, r, 0, TAU);
      }
    }
    ctx.fill();
    for (const [dx, dy] of dust) {
      const ph = (t * 1.7 + dx * 0.01) % 1;
      if (ph < 0.25) A.star(ctx, dx + Math.sin(dx) * 20, dy - 18, 5 * (1 - ph * 4) + 2, 'rgba(255,240,180,0.9)');
    }
  };
})();
