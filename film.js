/* THE FILM: what the big picture shows while you scroll. The drawings come from draw.js.

   Each <section class="step" data-scene="..."> in index.html is one scene below. A scene gets
     W     how wide the picture is (it is always 1000 high)
     p     how far you have scrolled through the scene, from 0 to 1
     t     the time in seconds, for things that move by themselves
   Make a scene longer or shorter with its --long number in index.html. */
(() => {
  const d = window.draw, { TAU, clamp, mix, ease, hash, PAPER, INK, BLUE } = d;
  const canvas = document.getElementById('film'), g = canvas.getContext('2d', { alpha: false });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RED = '#ff4134', GOLD = '#ffb52e', DARK = '#070b0d', FONT = '"Big Shoulders Display", Impact, sans-serif';
  const steps = [...document.querySelectorAll('.step')], captions = steps.map(s => s.querySelector('.cap'));
  const clip = (x, y, w, h, paint) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); paint(); g.restore(); };
  const at = (x, y, s, r, paint) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); paint(); g.restore(); };
  const label = (text, x, y, size, color, align = 'left') => { g.font = `800 ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.fillText(text, x, y); };

  /* The run. The feet and the ground move together, so he never slides. */
  const SIZE = 0.72, MANX = W => W * (W < 700 ? 0.46 : 0.5), phase = shift => shift / (d.STRIDE * SIZE) * 8;
  const runner = (W, style, shift, t, o = {}) => () => at(o.x ?? MANX(W), o.y ?? 768, o.size ?? SIZE, 0, () => d.drawMan(g, d.man(d.pose.run(phase(shift)), t), style, { seed: Math.floor(t * 8), ...o }));
  const shiftAt = t => t * 400;

  /* 1. SONG: a line of sound */
  function song(W, p, t) {
    g.fillStyle = DARK; g.fillRect(-10, -10, W + 20, 1020);
    const y0 = W < 700 ? 805 : 850, loudest = W < 700 ? 170 : 105, mx = W * (W < 700 ? 0.5 : 0.8), flat = ease(p, 0.45, 0.95), n = Math.min(170, Math.round(W / 11)), gap = W / n;
    const f = g.createRadialGradient(W * 0.5, y0, 10, W * 0.5, y0, 620); f.addColorStop(0, `rgba(255,90,50,${0.3 * (1 - flat)})`); f.addColorStop(1, 'rgba(255,90,50,0)'); g.fillStyle = f; g.fillRect(0, 0, W, 1000);
    for (let i = 0; i < n; i++) { const u = i / n, beat = Math.pow(Math.max(0, Math.sin(t * 2.9 - u * 3)), 6), loud = (0.18 + 0.82 * Math.pow(Math.sin(u * Math.PI), 1.3)) * (0.25 + 0.75 * hash(i * 1.7)) * (0.55 + 0.3 * Math.sin(t * 2.2 + i * 0.5) + beat * 0.6), h = Math.max(2.2, loud * loudest * (1 - flat) * (1 - 0.8 * Math.exp(-Math.pow((i * gap - mx) / 90, 2)))); g.fillStyle = u < 0.5 + p * 0.5 ? RED : '#8a4a35'; g.beginPath(); g.roundRect(i * gap + gap * 0.25, y0 - h, gap * mix(0.45, 1.05, flat), h * 2, 3); g.fill(); }
    const shift = shiftAt(t); at(mx, y0 - 16 * (1 - flat), W < 700 ? 0.45 : 0.62, 0, () => d.drawMan(g, d.man(d.pose.run(phase(shift)), t), 'lit', { rim: 150, glow: '#ff6a45' })); // he already runs on the sound
  }

  /* 2. IDEA: six rough drawings, then we fly into the second one */
  const NOTES = ['He runs', 'Faster', 'He looks back', 'He jumps', 'He sinks', 'He rises'];
  const PW = 720, PH = 400;
  const cards = NOTES.map((_, i) => d.sheet(PW, PH, 1, k => {
    k.fillStyle = PAPER; k.fillRect(0, 0, PW, PH); k.lineCap = 'round';
    const line = (pts, w = 3, c = BLUE) => { d.trace(k, pts, false, 2, i * 9 + pts[0][0]); k.strokeStyle = c; k.lineWidth = w; k.stroke(); };
    const trunk = (x, w, base) => { line([[x - w * 0.5, -10], [x - w * 0.45, base * 0.6], [x - w * 0.9, base]], 3); line([[x + w * 0.4, -10], [x + w * 0.5, base * 0.6], [x + w, base]], 3); for (let j = 0; j < 7; j++) line([[x - w * 0.3 + j * w * 0.1, 30 + hash(j + x) * 160], [x - w * 0.32 + j * w * 0.1, 90 + hash(j + x) * 180]], 1.4); };
    const shade = (x, y, w, h, n) => { for (let j = 0; j < n; j++) line([[x + j * w / n, y + h], [x + j * w / n + h * 0.5, y]], 1.6); };
    const him = (pose, x, y, s, r = 0) => { k.save(); k.translate(x, y); k.rotate(r); k.scale(s, s); d.drawMan(k, d.man(pose, 0.4), 'pencil', { seed: i * 40, width: 2.6 / s }); k.restore(); };
    const arrow = (a, b, c) => { line([a, b, c], 5, RED); const q = Math.atan2(c[1] - b[1], c[0] - b[0]); for (const o of [2.6, -2.6]) line([c, [c[0] + Math.cos(q + o) * 22, c[1] + Math.sin(q + o) * 22]], 5, RED); };
    if (i === 0) { [[70, 46], [190, 24], [270, 30], [420, 22], [520, 34], [660, 56]].forEach(([x, w]) => trunk(x, w, 312)); line([[0, 316], [360, 312], [720, 317]]); shade(0, 330, 720, 50, 40); him(d.pose.run(3.4), 350, 318, 0.42); arrow([420, 250], [470, 240], [530, 246]); }
    if (i === 1) { for (let j = 0; j < 17; j++) { const y = 26 + j * 21; line([[20 + hash(j) * 160, y], [260 + hash(j) * 120, y]], 2); line([[480 + hash(j + 5) * 100, y], [700, y]], 2); } him(d.pose.run(3.4), 370, 368, 1.02); }
    if (i === 2) { trunk(90, 60, 420); trunk(630, 80, 420); him({ ...d.pose.stand(), head: -14 }, 330, 1010, 2.75); shade(170, 300, 110, 90, 12); }
    if (i === 3) { line([[0, 250], [180, 246], [230, 262], [250, 330], [246, 410]], 4); shade(0, 270, 220, 110, 18); for (let j = 0; j < 9; j++) line([[270 + j * 50, 340 + (j % 2) * 16], [300 + j * 50, 332 + (j % 2) * 16], [330 + j * 50, 340 + (j % 2) * 16]], 2.4); him(d.pose.leap(), 390, 238, 0.62); arrow([480, 130], [570, 150], [610, 260]); }
    if (i === 4) { for (let j = 0; j < 12; j++) line([[j * 62, 46], [j * 62 + 30, 36], [j * 62 + 62, 46]], 2.6); for (let j = 0; j < 7; j++) line([[330 + j * 24, 50], [120 + j * 90, 390]], 1.8); him(d.pose.sink(1), 440, 292, 0.62, -1.15); arrow([600, 180], [606, 240], [600, 310]); }
    if (i === 5) { line(d.oval(360, 26, 90, 22, 14), 3); for (let j = 0; j < 9; j++) line([[330 + j * 8, 60], [40 + j * 82, 390]], 1.8); him(d.pose.rise(1), 366, 390, 0.72); arrow([470, 300], [480, 220], [470, 130]); }
  }));
  function board(W, p, t) {
    const tall = W < 1150, cols = tall ? 2 : 3, rows = 6 / cols, cw = Math.min(W * 0.92 / cols, 860 / rows * PW / PH) * 0.92, ch = cw * PH / PW, gx = cw * 1.06, gy = ch * 1.2;
    const place = i => [W / 2 + (i % cols - (cols - 1) / 2) * gx, 500 + (Math.floor(i / cols) - (rows - 1) / 2) * gy - 12];
    g.fillStyle = '#11181b'; g.fillRect(-10, -10, W + 20, 1020);
    const fly = ease(p, 0.72, 1), [fx, fy] = place(0), zoom = Math.exp(mix(0, Math.log(Math.max(W / cw, 1000 / ch) * 1.03), fly)), far = (zoom - 1) / (Math.max(W / cw, 1000 / ch) * 1.03 - 1 || 1);
    g.save(); g.translate(mix(fx, W / 2, far), mix(fy, 500, far)); g.scale(zoom, zoom); g.translate(-fx, -fy);
    for (let i = 5; i >= 0; i--) {
      const show = ease(p, i * 0.09, i * 0.09 + 0.17), [x, y] = place(i); if (!show) continue;
      at(x, y + (1 - ease(show, 0, 0.3)) * 60, 1, (hash(i + 2) - 0.5) * 0.05 * (1 - fly), () => {
        g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 26; g.shadowOffsetY = 14; g.fillStyle = PAPER; g.globalAlpha = clamp(show * 6); g.fillRect(-cw / 2, -ch / 2, cw, ch); g.shadowColor = 'transparent';
        clip(-cw / 2, -ch / 2, cw * show, ch, () => g.drawImage(cards[i], -cw / 2, -ch / 2, cw, ch)); g.globalAlpha = 1;
        if (show < 1) at(-cw / 2 + cw * show, Math.sin(show * 34) * ch * 0.32, cw / 520, 0.5, pencil);
        g.globalAlpha = clamp(show * 6) * (1 - fly); label(NOTES[i], -cw / 2, ch / 2 + gy * 0.115, gy * 0.085, '#c9c3b6'); g.globalAlpha = 1;
      });
    }
    g.restore();
  }
  function pencil() { g.fillStyle = '#e8c79a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-9, -26); g.lineTo(9, -26); g.fill(); g.fillStyle = BLUE; g.beginPath(); g.moveTo(0, 0); g.lineTo(-3.4, -10); g.lineTo(3.4, -10); g.fill(); g.fillStyle = RED; g.fillRect(-9, -190, 18, 164); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(3, -190, 6, 164); }

  /* 3. DRAWING: bones, rough body, clean line, then the shadow test */
  const paper = W => { g.fillStyle = PAPER; g.fillRect(-10, -10, W + 20, 1020); };
  function character(W, p, t) {
    paper(W);
    const still = d.pose.run(3.4), size = Math.min(2.35, W / 330), x = W * 0.5, y = 500 + 165 * size, m = d.man(still, 0.4), step = calm ? 0 : Math.floor(t * 8);
    const wide = W > 1150, bones = ease(p, 0, 0.2), rough = ease(p, 0.2, 0.42), clean = ease(p, 0.45, 0.68), shadow = ease(p, 0.74, 0.86) * (1 - ease(p, 0.94, 1));
    g.strokeStyle = 'rgba(63,95,138,.25)'; g.lineWidth = 2; for (const h of [0, 82, 164, 252, 330]) { g.beginPath(); g.moveTo(0, y - h * size); g.lineTo(W, y - h * size); g.stroke(); }
    at(x, y, size, 0, () => {
      const cut = (k, paint) => { if (k <= 0) return; g.save(); if (k < 1) { g.beginPath(); g.rect(-400, -360, 800, 380 * k); g.clip(); } paint(); g.restore(); };
      g.globalAlpha = 1 - clean * 0.85;
      g.strokeStyle = RED; g.fillStyle = RED; g.lineWidth = 3; g.lineCap = 'round';
      const chain = (pts, k) => { g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach((q, i) => { const u = clamp(k * (pts.length - 1) - i); if (u > 0) g.lineTo(mix(pts[i][0], q[0], u), mix(pts[i][1], q[1], u)); }); g.stroke(); pts.forEach((q, i) => { if (k * (pts.length - 1) >= i - 0.02) { g.beginPath(); g.arc(q[0], q[1], 5, 0, 7); g.fill(); } }); };
      chain([m.hip, m.chest, m.neck, m.head], clamp(bones * 2)); m.bones.forEach((b, i) => chain(b, clamp(bones * 2 - 0.5 - i * 0.12))); if (bones > 0.4) { g.beginPath(); g.ellipse(...m.head, 25, 31, 0.2, 0, TAU * ease(bones, 0.4, 0.9)); g.stroke(); }
      g.globalAlpha = 1 - clean * 0.8; cut(rough, () => d.drawMan(g, m, 'pencil', { seed: step, width: 1.5 })); g.globalAlpha = 1;
      cut(clean, () => d.drawMan(g, m, 'line', { width: 2 })); cut(shadow, () => d.drawMan(g, m, 'shadow'));
    });
    if (wide) [['Bones', bones, 0], ['Rough', rough, 1], ['Clean line', clean, 2], ['Shadow test', shadow, 3]].forEach(([s, k, i]) => { g.globalAlpha = 0.25 + 0.75 * clamp(k * 3); label(s, 70, 380 + i * 82, 58, i === 0 ? RED : i === 1 ? BLUE : INK); g.globalAlpha = 1; });
  }

  /* 4. MOVEMENT: eight poses, then more and more drawings a second */
  function movement(W, p, t) {
    paper(W);
    const spread = ease(p, 0, 0.3), join = ease(p, 0.42, 0.56), shrink = ease(p, 0.86, 1), big = Math.min(2.35, W / 330), row = Math.min(1.3, W / 1150), size = mix(mix(big, row, spread), mix(Math.min(1.75, W / 420), SIZE, shrink), join), y = mix(500 + 165 * size, 768, shrink);
    const rate = p < 0.62 ? 6 : p < 0.74 ? 12 : 24, time = Math.floor(t * rate) / rate, ph = phase(shiftAt(shrink > 0 ? t : time));
    g.strokeStyle = 'rgba(26,28,30,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    if (join < 1) for (let i = 0; i < 8; i++) { const mid = i === 3, x = mix(mix(W / 2, W * (0.07 + i * 0.123), spread), W / 2, join); g.globalAlpha = (mid ? 1 : spread) * (1 - join); if (!g.globalAlpha) continue; at(x, y, size, 0, () => d.drawMan(g, d.man(d.pose.run(i + (mid ? 0.4 * (1 - spread) : 0)), 0.4), 'line', { width: 2 })); label(i + 1, x, y + 62, 40, RED, 'center'); }
    g.globalAlpha = 1;
    if (join > 0) {
      for (const k of [-2, -1, 1]) { g.globalAlpha = 0.2 * join * (1 - shrink); at(W / 2 + k * size * 34, y, size, 0, () => d.drawMan(g, d.man(d.pose.run(ph + k * 0.9), time), k > 0 ? 'line' : 'pencil', { width: 1.6 })); }
      g.globalAlpha = join; at(mix(W / 2, MANX(W), shrink), y, size, 0, () => d.drawMan(g, d.man(d.pose.run(ph), time), 'line', { width: mix(2, 3, shrink) }));
      const a = join * (1 - shrink); g.globalAlpha = a; if (W > 1150) { label(rate, 70, 470, 230, RED); label('drawings a second', 74, 530, 46, INK); } else { label(rate, 34, 150, 130, RED); label('drawings a second', 38, 192, 34, INK); } g.globalAlpha = 1;
    }
  }

  /* 5. WORLD: the forest is five sheets, one behind the other */
  const LAYERS = [[0], [1], [2], ['floor'], [3]];
  function world(W, p, t) {
    const shift = shiftAt(t), apart = ease(p, 0, 0.3) * (1 - ease(p, 0.66, 0.95));
    paper(W); if (p >= 0.95) return scene(W, 'line', shift, t);
    g.fillStyle = '#11181b'; g.globalAlpha = Math.min(1, apart * 1.6); g.fillRect(-10, -10, W + 20, 1020); g.globalAlpha = 1;
    LAYERS.forEach((only, i) => {
      const come = p > 0.5 ? 1 : i === 3 ? 1 : ease(p, 0.05 + i * 0.05, 0.3 + i * 0.05), k = i - 2; if (!come) return;
      g.save(); g.translate(W / 2, 500); g.scale(1 - apart * 0.5, 1 - apart * 0.5); g.translate(k * W * 0.27 * apart, -k * 26 * apart + (1 - come) * -1500); g.transform(1 - apart * 0.42, apart * 0.16, 0, 1, 0, 0); g.translate(-W / 2, -500);
      if (apart > 0.02) { g.fillStyle = `rgba(232,226,214,${0.1 * apart})`; g.fillRect(0, 0, W, 1000); }
      g.beginPath(); g.rect(-1, -1, W + 2, 1002); g.clip();
      d.forest(g, W, { style: 'line', shift, time: t, only, man: i === 3 ? runner(W, 'line', shift, t) : null });
      if (apart > 0.02) { g.globalAlpha = apart; g.strokeStyle = i === 3 ? RED : BLUE; g.lineWidth = 7; g.strokeRect(0, 0, W, 1000); }
      g.restore();
    });
  }
  const scene = (W, style, shift, t, o) => d.forest(g, W, { style, shift, time: t, man: runner(W, style, shift, t), ...o });

  /* 6 and 7. COLOR and LIGHT: a line moves across and leaves the next version behind it */
  function wipe(W, from, to, p, t) {
    const shift = shiftAt(t), x = W * ease(p, 0.12, 0.8) * 1.02;
    if (x < W) scene(W, from, shift, t); if (x > 0) clip(-20, -20, x + 20, 1040, () => scene(W, to, shift, t));
    if (x > 0 && x < W) { g.fillStyle = '#fff'; g.fillRect(x - 3, 0, 6, 1000); g.beginPath(); g.arc(x, 500, 26, 0, 7); g.fill(); g.fillStyle = RED; g.beginPath(); g.moveTo(x - 6, 488); g.lineTo(x + 11, 500); g.lineTo(x - 6, 512); g.fill(); }
  }

  /* 8. EDIT: the same scene from four cameras, cut to the beat */
  const CAMERAS = [[1, 0, 500], [2.7, 10, 655], [4.4, 14, 560], [3.6, 10, 760], [1.6, -90, 600], [4.8, 20, 556], [2.2, 60, 690], [1, 0, 500]];
  function edit(W, p, t) {
    const n = CAMERAS.length, k = Math.min(n - 1, Math.floor(clamp((p - 0.04) / 0.92) * n)), into = clamp((p - 0.04) / 0.92) * n - k, [z, dx, y] = CAMERAS[k], shift = shiftAt(t) + k * 777, zoom = z * (1 + into * 0.05);
    g.save(); g.translate(W / 2, 470); g.scale(zoom, zoom); g.translate(-(z === 1 ? W / 2 : MANX(W) + dx), -(z === 1 ? 470 : y)); scene(W, 'lit', shift, t, { front: z < 2 }); g.restore();
    if (into < 0.12 && k) { g.fillStyle = `rgba(255,246,224,${0.5 * (1 - into / 0.12)})`; g.fillRect(0, 0, W, 1000); }
    const hide = 1 - ease(p, 0.93, 1), x0 = W * 0.05, w = W * 0.9, y0 = 800 + (1 - hide) * 260; g.fillStyle = 'rgba(5,9,11,.86)'; g.fillRect(0, y0 - 24, W, 1000);
    for (let i = 0; i < n; i++) { const x = x0 + w * i / n; g.fillStyle = i <= k ? (i % 2 ? '#2f6a72' : '#3f8288') : '#1b2a30'; g.beginPath(); g.roundRect(x + 2, y0, w / n - 4, 74, 8); g.fill(); if (i === k) { g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke(); } }
    for (let i = 0; i < 160; i++) { const u = i / 160, near = Math.min(...[0, 1].map(o => Math.abs(u * n - Math.floor(u * n) - o))), h = 8 + hash(i) * 22 + Math.max(0, 1 - near * 9) * 32; g.fillStyle = GOLD; g.globalAlpha = u < (k + into) / n ? 1 : 0.35; g.fillRect(x0 + u * w, y0 + 128 - h, w / 160 * 0.55, h * 2); } g.globalAlpha = 1;
    const hx = x0 + w * (k + into) / n; g.fillStyle = RED; g.fillRect(hx - 2.5, y0 - 16, 5, 200); g.beginPath(); g.moveTo(hx - 15, y0 - 22); g.lineTo(hx + 15, y0 - 22); g.lineTo(hx, y0 + 4); g.fill();
  }

  /* 9. THE FINAL FILM: he runs out of the trees, jumps, and sinks. Then the credits roll over the deep water. */
  const SURFACE = 838;
  function film(W, p, t, deep = 0, up = 0, swim = 0) {
    const go = ease(p, 0.2, 0.44), jump = clamp((p - 0.42) / 0.2, 0, 1.25), under = ease(p, 0.58, 0.88), edge = W * mix(1.5, 0.52, go), shift = shiftAt(t) * 1 + p * 900;
    const x0 = MANX(W), jx = x0 + jump * W * 0.13, jy = 768 - Math.sin(Math.min(1, jump * 1.25) * Math.PI * 0.78) * 210 + Math.pow(jump, 2.4) * 300;
    const camera = under * 760 + deep * 2700, top = mix(SURFACE - camera, swim, up);
    if (camera < 1000 && up === 0) {
      g.save(); g.translate(0, -camera);
      d.forest(g, W, { style: 'lit', shift, time: t, floorTo: edge, front: false, man: null });
      if (edge < W + 200) { // the lake, with the sun lying on it
        const f = g.createLinearGradient(0, 742, 0, SURFACE); f.addColorStop(0, '#d9d7ac'); f.addColorStop(1, '#5c9a98'); g.fillStyle = f; g.fillRect(edge, 744, W - edge + 40, SURFACE - 740);
        for (let i = 0; i < 46; i++) { const u = hash(i), y = 748 + u * 86, w = (14 + hash(i + 9) * 60) * (0.4 + u), x = edge + ((hash(i + 3) * (W - edge + 200) + Math.sin(t * 0.7 + i) * 16)); g.fillStyle = i % 3 ? 'rgba(255,250,222,.65)' : 'rgba(30,84,92,.35)'; g.beginPath(); g.ellipse(x, y, w, 1 + u * 2.6, 0, 0, 7); if (x - w > edge) g.fill(); }
      }
      g.restore();
      if (p < 0.5) { const wet = ease(p, 0.02, 0.14) * (1 - ease(p, 0.42, 0.5)); g.strokeStyle = '#eaf4e6'; g.lineWidth = 1.6; g.globalAlpha = 0.34 * wet; g.beginPath(); for (let i = 0; i < 130; i++) { const v = 1500 + hash(i) * 900, y = (hash(i + 7) * 1200 + t * v) % 1200 - 100, x = (hash(i + 21) * W * 1.3 - y * 0.12 + W) % (W * 1.2); g.moveTo(x, y); g.lineTo(x - 5, y + 44); } g.stroke(); g.globalAlpha = 1; }
    }
    if (up > 0 && top > -20) { const f = g.createLinearGradient(0, 0, 0, Math.max(60, top)); f.addColorStop(0, '#9fbfa6'); f.addColorStop(1, '#fff3c6'); g.fillStyle = f; g.fillRect(-20, -20, W + 40, top + 60); }
    if (edge < W + 100 || deep || up) {
      g.save(); if (p < 0.98) { g.beginPath(); g.rect(-20, SURFACE - camera - 6, W + 40, 1300 + camera); g.clip(); }
      d.water(g, W, top, t);
      const bank = SURFACE - camera; if (camera < 1000 && !up) { const f = g.createLinearGradient(0, bank, 0, bank + 900); f.addColorStop(0, '#0c2329'); f.addColorStop(1, '#061921'); g.fillStyle = f; d.trace(g, [[-300, bank - 60], [edge - 30, bank - 60], [edge - 6, bank + 60], [edge - 60, bank + 190], [edge - 200, bank + 330], [edge - 330, bank + 620], [edge - 560, bank + 950], [-300, bank + 1300]]); g.fill(); }
      g.restore();
      if (camera < 900 && !up) { g.fillStyle = 'rgba(236,255,246,.85)'; g.fillRect(edge, SURFACE - camera - 3, W - edge + 20, 5); }
    }
    if (edge < W + 200 && camera < 800 && !up) { // the edge of the bank
      g.save(); g.translate(0, -camera); const f = g.createLinearGradient(0, 760, 0, 850); f.addColorStop(0, '#3f6660'); f.addColorStop(1, '#0c2329'); g.fillStyle = f; d.trace(g, [[-400, 806], [edge - 420, 806], [edge - 120, 782], [edge - 10, 766], [edge + 14, 790], [edge + 4, 850], [edge - 30, 960], [-400, 990]]); g.fill(); g.restore();
    }
    const hit = 0.6, sunk = ease(p, 0.66, 0.88);
    const wideX = W < 700 ? 0.5 : 0.7;
    if (up > 0 || deep > 0 || p >= 0.63) {
      const hx = mix(jx, W * mix(wideX, W < 700 ? 0.8 : 0.7, up), Math.max(sunk, deep > 0 ? 1 : 0)) + Math.sin(t * 0.4) * 14, hy = mix(jy - camera, 500, sunk) + Math.sin(t * 0.6) * 12, turnBy = mix(mix(jump * 0.24, -1.22, sunk), 0, up), pose = d.blend(d.blend(d.pose.leap(), d.pose.sink(t), sunk), d.pose.rise(t), up), size = mix(SIZE, W < 700 ? 0.8 : 1.12, Math.max(sunk, up));
      at(hx, up > 0 ? mix(hy, 470 + Math.max(0, swim) * 0.25, up) : hy, size, turnBy, () => { g.translate(0, 165 * Math.max(sunk, 0)); d.drawMan(g, d.man(pose, t * 0.35), 'water', { rim: -90 - turnBy * 57, glow: deep > 0.6 && up < 0.3 ? '#4e8f9a' : '#c8fff4' }); });
      const n = 26, burst = clamp((p - hit) / 0.3) * (1 - deep * 0.6); for (let i = 0; i < n; i++) { const life = ((t * (0.12 + hash(i) * 0.14) + hash(i + 4)) % 1), bx = hx + (hash(i + 8) - 0.5) * (60 + 170 * life) + Math.sin(t * 2 + i) * 8, by = hy - 60 - life * 480, r = 2 + hash(i + 12) * 8; if (by > top + 8 && burst > 0) d.bubble(g, bx, by, r, (1 - life) * 0.8 * Math.min(1, burst * 3)); }
    } else {
      const pose = jump > 0 ? d.blend(d.pose.run(3.4), d.pose.leap(), ease(jump, 0, 0.35)) : go > 0.985 ? d.blend(d.pose.run(phase(shift)), d.pose.run(3.4), ease(p, 0.4, 0.42)) : d.pose.run(phase(shift));
      at(jx, jy - camera, SIZE, jump * 0.24, () => d.drawMan(g, d.man(pose, t), 'lit', { seed: 1 }));
    }
    if (p > hit - 0.01 && p < 0.8) { const k = (p - hit + 0.01) / 0.16, y = SURFACE - camera; g.fillStyle = '#eafff6'; for (let i = 0; i < 44; i++) { const a = (hash(i) - 0.5) * 2.1, v = 260 + hash(i + 5) * 520, x = jx + Math.sin(a) * v * k, h = y - Math.cos(a) * v * k * 1.5 + 900 * k * k; if (h < y) { g.globalAlpha = clamp(1.4 - k); g.beginPath(); g.arc(x, h, 2 + hash(i + 9) * 7 * (1 - k * 0.5), 0, 7); g.fill(); } } g.globalAlpha = 1; }
    if (p < 0.4) { stripFront(W, shift); }
  }
  const stripFront = (W, shift) => d.forest(g, W, { style: 'lit', shift, time: 0, only: [3] });

  const SCENES = { song, board, character, movement, world, color: (W, p, t) => wipe(W, 'line', 'flat', p, t), light: (W, p, t) => wipe(W, 'flat', 'lit', p, t), edit, film };

  /* Film grain and dark corners, over everything */
  const grain = d.sheet(256, 256, 1, k => { const im = k.createImageData(256, 256), r = d.dice(99); for (let i = 0; i < im.data.length; i += 4) { im.data[i] = im.data[i + 1] = im.data[i + 2] = r() * 255; im.data[i + 3] = 20; } k.putImageData(im, 0, 0); });

  let w = 0, h = 0, scale = 1, marks = [], after = {}, last = '';
  function measure() {
    w = innerWidth; h = canvas.clientHeight || innerHeight; const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.9e6 / (w * h))); scale = dpr;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); d.setSharpness(clamp(canvas.height / 1000, 0.6, 1));
    const top = el => el.getBoundingClientRect().top + scrollY; marks = steps.map(s => [top(s), s.offsetHeight]);
    after = { work: top(document.getElementById('work')), packages: top(document.getElementById('packages')), contact: top(document.getElementById('contact')), end: document.documentElement.scrollHeight - innerHeight };
  }
  function show(y, t) {
    let i = marks.findIndex(([a, l]) => y < a + l); if (i < 0) i = steps.length - 1;
    const [a, l] = marks[i], p = clamp((y - a) / l), name = steps[i].dataset.scene;
    // the picture sits above the words, and grows to fill the screen for the title and for the final film
    const phone = w < 760, open = name === 'song' ? 1 - ease(p, 0.86, 1) : name === 'film' ? ease(p, 0, 0.14) : 0, y0 = mix(phone ? 58 : 64, 0, open), hh = mix(phone ? h * 0.63 - 58 : h * 0.7 - 64, h, open);
    g.setTransform(scale, 0, 0, scale, 0, 0); g.fillStyle = DARK; g.fillRect(0, 0, w, h);
    const u = hh / 1000, W = w / u;
    g.save(); g.beginPath(); g.rect(0, y0, w, hh); g.clip(); g.translate(0, y0); g.scale(u, u);
    if (name === 'film') { const deep = clamp((y - after.work + h) / (after.packages - after.work + h * 0.6)), up = ease(y, after.contact - h * 0.9, after.contact), swim = mix(-900, phone ? -330 : -70, ease(y, after.contact - h * 0.7, after.end)); film(W, p, t, y > after.work - h ? deep * ease(p, 0.86, 1) : 0, up, swim); }
    else SCENES[name](W, p, t);
    g.restore();
    if (open > 0 && name === 'film') { const bar = Math.max(0, (h - w / 2.39) / 2) * open * (1 - ease(y, after.work - h * 0.9, after.work - h * 0.2)) * (phone ? 0.35 : 1); g.fillStyle = '#000'; g.fillRect(0, 0, w, bar); g.fillRect(0, h - bar, w, bar); }
    if (name !== 'song') { const f = g.createRadialGradient(w / 2, y0 + hh / 2, Math.min(w, hh) * 0.45, w / 2, y0 + hh / 2, Math.hypot(w, hh) * 0.56); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, `rgba(0,0,0,${['character', 'movement'].includes(name) ? 0.16 : 0.5})`); g.fillStyle = f; g.fillRect(0, y0, w, hh); }
    g.fillStyle = g.createPattern(grain, 'repeat'); g.save(); if (!calm) g.translate(-hash(Math.floor(t * 18)) * 200, -hash(Math.floor(t * 18) + 3) * 200); g.fillRect(0, 0, w + 256, h + 256); g.restore();

    captions.forEach((c, k) => { const on = k === i && y < after.work - h * 0.75 && (name !== 'song' || p < 0.62) && (name !== 'film' || p < 0.3); if (c.classList.contains('on') !== on) c.classList.toggle('on', on); });
    const spot = y > after.contact - h * 0.5 ? 'contact' : y > after.packages - h * 0.5 ? 'packages' : y > after.work - h * 0.5 ? 'work' : steps[i].id;
    if (spot !== last) { last = spot; document.querySelectorAll('.reel a').forEach(q => q.toggleAttribute('aria-current', q.hash === '#' + spot)); document.body.dataset.at = spot; }
    document.body.style.setProperty('--done', reel(y));
    if (window.music) window.music.follow(i + p, spot === 'song' ? 0 : name === 'film' ? ease(p, 0.58, 0.7) * (1 - ease(y, after.end - h * 0.5, after.end)) : 0);
  }
  const reelStops = [...document.querySelectorAll('.reel a')].map(q => document.querySelector(q.hash));
  function reel(y) { const tops = reelStops.map(el => el.id in after ? after[el.id] : marks[steps.indexOf(el)][0]); let k = 0; while (k < tops.length - 1 && y >= tops[k + 1]) k++; const next = k < tops.length - 1 ? tops[k + 1] : after.end; return clamp((k + clamp((y - tops[k]) / Math.max(1, next - tops[k]))) / tops.length); }

  document.documentElement.classList.add('moving'); measure();
  let y = scrollY, start = performance.now(), before = start, dirty = true;
  const frame = now => {
    const dt = Math.min(0.1, (now - before) / 1000); before = now; const goal = scrollY, jump = Math.abs(goal - y) > innerHeight * 3;
    const old = y; y = calm || jump ? goal : y + (goal - y) * (1 - Math.exp(-dt * 9)); if (Math.abs(goal - y) < 0.4) y = goal;
    if (!document.hidden && (!calm || dirty || old !== y)) { show(y, calm ? 1.3 : (now - start) / 1000); dirty = false; }
    if (!window.filmStop) requestAnimationFrame(frame);
  };
  let wide = innerWidth; const again = () => { measure(); dirty = true; }; // phones change height when the address bar hides, so only a new width counts there
  addEventListener('resize', () => { if (innerWidth !== wide || innerWidth > 900) { wide = innerWidth; again(); } });
  document.fonts && document.fonts.ready.then(again); addEventListener('load', again);
  requestAnimationFrame(frame);
  // draw the forest sheets while nothing else is happening, so the scroll stays smooth
  const jobs = []; for (const s of ['line', 'flat', 'lit']) { for (const i of [0, 1, 2, 3]) jobs.push(() => d.plane(i, s)); jobs.push(() => d.floor(s), () => d.floor(s, true)); }
  const work = () => { const job = jobs.shift(); if (job) { job(); setTimeout(work, 60); } }; setTimeout(work, 900);
  window.filmShow = (id, p, t) => { // for testing: show one moment
    const el = document.getElementById(id), a = el.getBoundingClientRect().top + scrollY; scrollTo({ top: a + el.offsetHeight * p, behavior: 'instant' }); y = scrollY; show(y, t);
  };
})();
