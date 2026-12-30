/* THE DRAWINGS: the man, the forest and the water, all made in code. There are no image files.
   Every drawing can be made in several styles, so one shot can go from rough pencil to finished film:
   pencil, line, flat and lit (the finished look, with light, fog and texture).

   Things that are fun to change:
   - TONES   the colors of the forest in flat color and in finished light
   - RUN     the eight poses of the run
   - PLANES  how many trees stand at each depth, and how fast each depth moves */
window.draw = (() => {
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = (v, a = 0, b = 1) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const PAPER = '#e8e2d6', INK = '#1a1c1e', BLUE = '#3f5f8a';
  const isLine = style => style === 'line' || style === 'pencil';

  function trace(g, pts, closed = true, rough = 0, seed = 0) { // a soft curve through points
    const n = pts.length, at = i => { const q = pts[(i + n) % n]; return rough ? [q[0] + (hash(seed + i * 3.1) - 0.5) * rough * 2, q[1] + (hash(seed + i * 7.7 + 5) - 0.5) * rough * 2] : q; };
    g.beginPath();
    if (closed) { const a = at(n - 1), b = at(0); g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); for (let i = 0; i < n; i++) { const p = at(i), q = at(i + 1); g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } g.closePath(); }
    else { g.moveTo(...at(0)); for (let i = 1; i < n - 1; i++) { const p = at(i), q = at(i + 1), last = i === n - 2; g.quadraticCurveTo(p[0], p[1], last ? q[0] : (p[0] + q[0]) / 2, last ? q[1] : (p[1] + q[1]) / 2); } if (n === 2) g.lineTo(...at(1)); }
  }
  function outline(g, pts, style, seed, width = 3, closed = true) { // pencil goes over the line twice, a clean line once
    g.lineJoin = g.lineCap = 'round';
    for (let k = 0; k < (style === 'pencil' ? 2 : 1); k++) { trace(g, pts, closed, style === 'pencil' ? width * 1.3 : 0, seed + k * 101); g.strokeStyle = style === 'pencil' ? BLUE : INK; g.globalAlpha = k ? 0.5 : 1; g.lineWidth = width * (k ? 0.6 : 1); g.stroke(); } g.globalAlpha = 1;
  }

  /* THE MAN: black shirt, dark trousers. About 330 tall. */
  const D = Math.PI / 180, go = (p, a, l) => [p[0] + Math.sin(a * D) * l, p[1] + Math.cos(a * D) * l]; // angle 0 hangs down, + is forward
  const turn = (pts, at, deg, s = 1) => { const c = Math.cos(deg * D) * s, k = Math.sin(deg * D) * s; return pts.map(([x, y]) => [at[0] + x * c - y * k, at[1] + x * k + y * c]); };
  const oval = (x, y, rx, ry, n = 10) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * rx * 1.05, y + Math.sin(i / n * TAU) * ry * 1.05]);
  const RUN = { thigh: [36, 26, 3, -25, -33, -6, 36, 57], knee: [14, 40, 36, 12, 46, 112, 116, 64], foot: [18, 0, 0, -34, -74, -92, -42, 4] }; // one leg over a whole double step
  const cycle = (list, x) => { const n = list.length, i = Math.floor(x), t = x - i, v = k => list[((i + k) % n + n) % n], a = v(-1), b = v(0), c = v(1), d = v(2); return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); };
  const pose = {
    run(x) { const leg = o => [cycle(RUN.thigh, x + o), cycle(RUN.knee, x + o), cycle(RUN.foot, x + o)], up = -Math.cos((x - 1) / 4 * TAU), arm = o => [cycle(RUN.thigh, x + o) * 1.05 - 16, 92 + cycle(RUN.thigh, x + o) * 0.25]; return { hip: 163 + up * 10, lean: 17 - up * 2, near: leg(0), far: leg(4), nearArm: arm(4), farArm: arm(0), head: -4 + up * 3, wind: 1 }; },
    stand: () => ({ hip: 176, lean: 1, near: [4, 5, 0], far: [-7, 3, 0], nearArm: [4, 12], farArm: [-6, 10], head: -8, wind: 0.2 }),
    leap: () => ({ hip: 166, lean: 20, near: [74, 50, -10], far: [-52, 40, -80], nearArm: [-72, 30], farArm: [118, 26], head: -6, wind: 1 }),
    sink: t => ({ hip: 166, lean: -16 + Math.sin(t * 0.7) * 3, near: [34 + Math.sin(t * 0.6) * 5, 46 + Math.sin(t * 0.5) * 6, -40], far: [12 + Math.sin(t * 0.55 + 1) * 6, 40, -48], nearArm: [66 + Math.sin(t * 0.7) * 8, 22], farArm: [112 + Math.sin(t * 0.6 + 2) * 8, 26], head: -26, wind: 0.5 }),
    rise: t => ({ hip: 166, lean: 2, near: [-6 + Math.sin(t * 2.2) * 13, 16 + Math.sin(t * 2.2 + 1) * 10, -62], far: [2 - Math.sin(t * 2.2) * 13, 18, -66], nearArm: [172, 6], farArm: [-24 + Math.sin(t * 1.4) * 8, 20], head: -22, wind: 0.4 }),
  };
  const blend = (a, b, t) => { const q = {}; for (const k in a) q[k] = Array.isArray(a[k]) ? a[k].map((v, i) => mix(v, b[k][i], t)) : mix(a[k], b[k], t); return q; };
  function limb([a, b, c], widths) { // a bent tube with a different thickness at each joint
    const left = [], right = [], n = 12, d1 = Math.atan2(b[1] - a[1], b[0] - a[0]); let d2 = Math.atan2(c[1] - b[1], c[0] - b[0]); while (d2 - d1 > Math.PI) d2 -= TAU; while (d1 - d2 > Math.PI) d2 += TAU;
    for (let i = 0; i <= n; i++) { const t = i / n * 2, k = t < 1 ? 0 : 1, u = t - k, p = k ? [mix(b[0], c[0], u), mix(b[1], c[1], u)] : [mix(a[0], b[0], u), mix(a[1], b[1], u)], d = mix(d1, d2, ease(t, 0.55, 1.45)), w = k ? mix(widths[1], widths[2], u) : mix(widths[0], widths[1], u); left.push([p[0] - Math.sin(d) * w, p[1] + Math.cos(d) * w]); right.unshift([p[0] + Math.sin(d) * w, p[1] - Math.cos(d) * w]); if (i === n) left.push([p[0] + Math.cos(d) * w * 0.7, p[1] + Math.sin(d) * w * 0.7]); if (!i) right.push([p[0] - Math.cos(d) * w * 0.7, p[1] - Math.sin(d) * w * 0.7]); }
    return [...left, ...right];
  }
  function man(q, time) { // shapes from back to front, and the bones under them
    const hip = [0, -q.hip], chest = go(hip, 180 - q.lean, 88), neck = go(chest, 180 - q.lean * 1.3, 18), parts = [], bones = [], P = (role, pts, more) => parts.push({ role, pts, ...more });
    const leg = ([a, k, f], near) => { const knee = go(hip, a, 82), ankle = go(knee, a - k, 82), shoe = turn([[-13, -14], [-15, 2], [-12, 11], [10, 12], [30, 11], [34, 4], [24, -3], [8, -8], [3, -18], [-6, -20]], ankle, -f); P('shoe', shoe, { rim: 3 }); P(near ? 'trousers' : 'trousers2', limb([hip, knee, go(knee, a - k, 74)], [23, 16, 11]), { rim: 4 }); bones.push([hip, knee, ankle, turn([[30, 8]], ankle, -f)[0]]); };
    const arm = ([a, k], near) => { const from = [chest[0] + (near ? -3 : 5), chest[1] + 10], elbow = go(from, a, 58), wrist = go(elbow, a + k, 50), hand = go(wrist, a + k, 9), tip = go(hand, a + k + 14, 13); P(near ? 'skin' : 'skin2', limb([go(from, a, 26), elbow, wrist], [9.5, 8.5, 6]), { rim: 3 }); P(near ? 'skin' : 'skin2', limb([wrist, hand, tip], [6, 8, 4]), { rim: 2 }); P(near ? 'shirt' : 'shirt2', limb([from, go(from, a, 20), go(from, a, 40)], [15, 14.5, 14]), { rim: 4 }); bones.push([from, elbow, wrist, tip]); };
    arm(q.farArm, false); leg(q.far, false); leg(q.near, true);
    const flap = Math.sin(time * 9) * 5 * q.wind, side = (p, d) => [p[0] + Math.cos(q.lean * D) * d, p[1] + Math.sin(q.lean * D) * d], low = go(hip, -q.lean, 14), belly = [mix(hip[0], chest[0], 0.5), mix(hip[1], chest[1], 0.5)], top = go(chest, 180 - q.lean, 8);
    P('shirt', [side(low, 21), side(belly, 21), side(chest, 23), side(top, 12), side(top, -14), side(chest, -24), side(belly, -21 - q.wind * 4 + flap * 0.4), side(go(low, -q.lean, 2), -24 - q.wind * 7 + flap)], { rim: 6 });
    const tilt = q.head + q.lean * 0.55, H = pts => turn(pts, neck, tilt, 0.6), w = Math.sin(time * 8) * 3 * q.wind;
    P('skin2', limb([go(neck, -q.lean, 16), neck, go(neck, 180 - tilt, 10)], [11, 9.5, 9.5]));
    P('skin', H([[-20, -6], [-34, -24], [-38, -52], [-26, -80], [6, -90], [32, -80], [40, -60], [39, -48], [48, -33], [42, -28], [42, -18], [37, -10], [36, 0], [24, 8], [4, 0]]), { rim: 4 });
    P('eye', H([[22, -48], [33, -47]]), { open: true, w: 2.4 }); P('eye', H([[19, -57], [28, -60], [36, -57]]), { open: true, w: 2.6 }); P('eye', H([[32, -14], [41, -15]]), { open: true, w: 1.8 });
    P('skin2', H(oval(-6, -40, 7, 11)));
    P('hair', H([[-12, -34], [-20, -18], [-34, -14 + w], [-40, -26], [-50 - w, -34], [-46, -54], [-56 - w, -70], [-44, -84], [-46 - w, -100], [-22, -101], [-10, -112 - w], [10, -102], [30 - w, -106], [38, -90], [52, -80 + w], [44, -68], [46, -58 + w], [34, -66], [26, -56], [18, -70], [6, -60], [-2, -50]]), { rim: 4 });
    arm(q.nearArm, true);
    return { parts, bones, head: H([[0, -44]])[0], hip, chest, neck };
  }
  const WEAR = {
    flat: { shoe: '#24282b', trousers: '#3b4348', trousers2: '#2f363a', shirt: '#1f2325', shirt2: '#181b1d', skin: '#b98a6f', skin2: '#96705b', hair: '#17191b', eye: '#17191b' },
    lit: { shoe: '#070d11', trousers: '#13262d', trousers2: '#0c1a20', shirt: '#0a1418', shirt2: '#070f12', skin: '#8d6656', skin2: '#5a4340', hair: '#05090b', eye: '#0b0e10' },
    water: { shoe: '#04131c', trousers: '#0d3040', trousers2: '#092433', shirt: '#061c28', shirt2: '#051620', skin: '#5f8c92', skin2: '#3c6672', hair: '#03101a', eye: '#04131c' },
  };
  // rim is where the light comes from, in degrees: 0 from the right, -90 from above
  function drawMan(g, m, style, { rim = -35, glow = '#ffe6b0', seed = 0, width = 3 } = {}) {
    const wear = WEAR[style];
    m.parts.forEach((s, i) => {
      if (s.open) { if (style === 'shadow') return; trace(g, s.pts, false); g.strokeStyle = wear ? wear[s.role] : style === 'pencil' ? BLUE : INK; g.lineWidth = s.w; g.lineCap = 'round'; g.stroke(); return; }
      trace(g, s.pts); g.fillStyle = style === 'shadow' ? INK : wear ? wear[s.role] : PAPER; if (style !== 'pencil') g.fill();
      if (style === 'shadow') { g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); }
      if (style === 'lit' || style === 'water') { if (s.rim) { g.save(); g.clip(); g.fillStyle = glow; g.fill(); const a = rim * D; g.translate(-Math.cos(a) * s.rim, -Math.sin(a) * s.rim); g.fillStyle = wear[s.role]; trace(g, s.pts); g.fill(); g.restore(); } }
      if (isLine(style)) outline(g, s.pts, style, seed + i * 17, width);
    });
  }

  /* THE FOREST. y = 760 is the ground the man runs on. Each plane repeats when it ends. */
  const TONES = {
    flat: { back: ['#cfd4d1', '#c3cac7'], tree: ['#b4bcba', '#98a3a2', '#748184', '#3c474b'], ground: ['#a9b1ac', '#7f8a87'], grass: '#66726f' },
    lit: { tree: ['#c4c9ab', '#8fae9f', '#3f6d72', '#07171d'], ground: ['#7f9a86', '#0c2329'], grass: '#0d2a30' },
  };
  function tree(x, base, w, rnd) { // a trunk with roots and a few branches, taller than the picture
    const lean = (rnd() - 0.5) * w * 2.4, bend = (rnd() - 0.5) * w * 0.9, left = [], right = [], spine = [];
    for (let i = 0; i <= 11; i++) { const t = i / 11, y = base - t * (base + 260), cx = x + lean * t + Math.sin(t * 3.1) * bend, r = w * (0.5 - t * 0.2) + w * 0.62 * Math.pow(1 - t, 11) + (rnd() - 0.5) * w * 0.05; spine.push([cx, y, r]); left.push([cx - r, y]); right.unshift([cx + r, y]); }
    const branches = []; for (let i = 0; i < 4; i++) { const [cx, y, r] = spine[4 + Math.floor(rnd() * 6)], side = rnd() > 0.5 ? 1 : -1, l = w * (1.6 + rnd() * 3), up = 0.35 + rnd() * 0.8, a = [cx + side * r * 0.4, y], b = [cx + side * (r + l * 0.45), y - l * 0.45 * up], c = [cx + side * (r + l), y - l * up * 1.25]; branches.push(limb([a, b, c], [w * 0.13, w * 0.075, w * 0.02])); if (rnd() > 0.3) branches.push(limb([b, [b[0] + side * l * 0.2, b[1] - l * 0.4], [b[0] + side * l * 0.24, b[1] - l * 0.9]], [w * 0.05, w * 0.03, w * 0.01])); }
    const bark = []; for (let i = 0; i < 46; i++) { const k = Math.floor(rnd() * 10), [cx, y, r] = spine[k], [dx, dy] = [spine[k + 1][0], spine[k + 1][1]], o = (rnd() * 2 - 1) * 0.9; bark.push({ o, w: 0.6 + rnd() * 2.2, pts: [[cx + o * r, y], [mix(cx, dx, 0.5) + o * r + (rnd() - 0.5) * 7, mix(y, dy, 0.5)], [dx + o * spine[k + 1][2], mix(y, dy, 0.7 + rnd() * 0.5)]] }); }
    return { x, w, pts: [...left, ...right], branches, bark };
  }
  const tuft = (x, y, s, rnd) => Array.from({ length: 9 }, () => { const a = (rnd() - 0.5) * 1.7, l = s * (0.5 + rnd() * 0.8); return [[x + (rnd() - 0.5) * s * 0.7, y], [x + Math.sin(a) * l * 0.5, y - l * 0.6], [x + Math.sin(a) * l * 1.25, y - l * Math.cos(a) * 0.85]]; });
  const PLANES = [ // how fast it moves, how wide it is, how many trees, how thick, where they stand
    { slow: 0.12, wide: 2400, trees: 24, thick: [16, 34], base: 690 }, { slow: 0.26, wide: 2600, trees: 15, thick: [36, 64], base: 716 },
    { slow: 0.52, wide: 3000, trees: 8, thick: [78, 122], base: 748 }, { slow: 1.75, wide: 5200, trees: 3, thick: [190, 270], base: 1090 },
  ];
  PLANES.forEach((l, i) => {
    const rnd = dice(41 + i * 29); l.index = i; l.done = {};
    l.list = Array.from({ length: l.trees }, (_, k) => tree((k + 0.2 + rnd() * 0.6) * l.wide / l.trees, l.base + rnd() * 14, mix(l.thick[0], l.thick[1], rnd()), rnd)).sort((a, b) => a.w - b.w);
    l.tufts = i === 3 ? Array.from({ length: 26 }, () => tuft(rnd() * l.wide, 1040, 120 + rnd() * 90, rnd)) : Array.from({ length: 34 + i * 20 }, () => tuft(rnd() * l.wide, l.base + 4 + rnd() * 16, 12 + i * 12 + rnd() * 12, rnd));
  });
  const FLOOR = { wide: 3000, done: {} }; { const rnd = dice(7); FLOOR.tufts = Array.from({ length: 150 }, () => { const y = 770 + Math.pow(rnd(), 1.4) * 230; return { y, blades: tuft(rnd() * 3000, y, 18 + (y - 760) * 0.34 + rnd() * 16, rnd) }; }).sort((a, b) => a.y - b.y); FLOOR.front = Array.from({ length: 70 }, () => tuft(rnd() * 3000, 776 + rnd() * 14, 20 + rnd() * 26, rnd)); }

  let sharpness = 1;
  const sheet = (w, h, s, paint) => { const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); const g = c.getContext('2d'); g.scale(s, s); paint(g); return c; };
  function blades(g, list, color, width) { g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; for (const b of list) { trace(g, b, false); g.stroke(); } }
  function drawPlane(g, l, style) {
    const i = l.index, line = isLine(style), tone = line ? PAPER : TONES[style].tree[i], width = [1.6, 2.2, 3, 5][i];
    for (const copy of [-l.wide, 0, l.wide]) for (const [k, t] of l.list.entries()) {
      if (t.x + copy < -700 || t.x + copy > l.wide + 700) continue; g.save(); g.translate(copy, 0);
      for (const b of t.branches) { trace(g, b); g.fillStyle = tone; g.fill(); if (line) outline(g, b, style, k * 9, width * 0.7); }
      trace(g, t.pts); g.fillStyle = tone; g.fill();
      if (line) { outline(g, t.pts, style, k, width); if (i) for (const b of t.bark.slice(0, 5 + i * 5)) { trace(g, b.pts, false); g.strokeStyle = style === 'pencil' ? BLUE : INK; g.globalAlpha = 0.45; g.lineWidth = width * 0.4; g.stroke(); g.globalAlpha = 1; } }
      if (style === 'lit') {
        g.save(); trace(g, t.pts); g.clip(); const x0 = t.x - t.w, f = g.createLinearGradient(x0, 0, x0 + t.w * 2, 0), a = [0.25, 0.4, 0.6, 0.3][i];
        f.addColorStop(0, `rgba(4,20,28,${a})`); f.addColorStop(0.55, 'rgba(4,20,28,0)'); f.addColorStop(0.72, `rgba(255,226,160,${a * 0.2})`); f.addColorStop(1, `rgba(255,226,160,${a})`); g.fillStyle = f; g.fillRect(x0 - 300, -400, t.w * 2 + 600, 1600);
        for (const b of t.bark) { trace(g, b.pts, false); g.lineCap = 'round'; g.lineWidth = b.w * [0.5, 0.9, 1.7, 4][i]; g.strokeStyle = b.o > 0.35 ? `rgba(255,232,180,${[0.12, 0.2, 0.3, 0.1][i]})` : `rgba(3,18,26,${[0.1, 0.16, 0.3, 0.45][i]})`; g.stroke(); }
        g.lineWidth = [2, 3, 5, 5][i]; g.strokeStyle = `rgba(255,236,190,${[0.35, 0.5, 0.75, 0.28][i]})`; g.translate(-1, 0); trace(g, t.pts.slice(t.pts.length / 2), false); g.stroke(); g.restore();
      }
      g.restore();
    }
    for (const t of l.tufts) blades(g, t, line ? (style === 'pencil' ? BLUE : INK) : style === 'lit' ? tone : TONES.flat.grass, [1, 1.6, 2.4, 6][i] * (line ? 0.8 : 1));
    if (style === 'lit' && i < 3) { g.globalCompositeOperation = 'source-atop'; const f = g.createLinearGradient(0, 380, 0, 780), c = ['226,222,186', '178,200,176', '120,158,150'][i]; f.addColorStop(0, `rgba(${c},0)`); f.addColorStop(1, `rgba(${c},.85)`); g.fillStyle = f; g.fillRect(-10, 0, l.wide + 20, 1200); g.globalCompositeOperation = 'source-over'; }
  }
  function drawFloor(g, style, front) {
    const line = isLine(style);
    if (!front) {
      const edge = [[-900, 1700], [-400, 758], [-100, 758]]; for (let x = 0; x <= 3000; x += 100) edge.push([x, 758 + Math.sin(x / 3000 * TAU * 4) * 3]); edge.push([3100, 758], [3400, 758], [3900, 1700]);
      trace(g, edge); if (line) g.fillStyle = PAPER; else { const f = g.createLinearGradient(0, 750, 0, 1000); TONES[style].ground.forEach((c, i) => f.addColorStop(i, c)); g.fillStyle = f; } g.fill(); if (line) outline(g, edge, style, 3, 3);
      FLOOR.tufts.forEach((t, i) => { const near = (t.y - 760) / 240; if (line && i % 3) return; blades(g, t.blades, line ? (style === 'pencil' ? BLUE : INK) : style === 'lit' ? `rgba(${Math.round(mix(70, 5, near))},${Math.round(mix(104, 22, near))},${Math.round(mix(94, 28, near))},.9)` : TONES.flat.grass, 1.4 + near * 3); if (style === 'lit') blades(g, t.blades.slice(0, 3), `rgba(255,232,176,${0.34 * (1 - near)})`, 1.2 + near); });
    } else FLOOR.front.forEach((t, i) => { if (line && i % 2) return; blades(g, t, line ? (style === 'pencil' ? BLUE : INK) : style === 'lit' ? TONES.lit.grass : TONES.flat.grass, line ? 1.8 : 3); if (style === 'lit') blades(g, t.slice(0, 2), 'rgba(255,232,176,.35)', 1.3); });
  }
  const plane = (i, style) => { const l = PLANES[i]; return l.done[style] || (l.done[style] = sheet(l.wide, 1000, sharpness * [0.8, 0.9, 1, 0.6][i], g => drawPlane(g, l, style))); };
  const floor = (style, front) => { const k = style + (front ? 1 : 0); return FLOOR.done[k] || (FLOOR.done[k] = sheet(3000, front ? 100 : 300, sharpness, g => { g.translate(0, front ? -700 : -730); drawFloor(g, style, front); })); };
  const setSharpness = s => { sharpness = s; PLANES.forEach(l => { l.done = {}; }); FLOOR.done = {}; };
  const strip = (g, c, wide, h, y, shift, W) => { let x = -(((shift % wide) + wide) % wide); for (; x < W; x += wide) g.drawImage(c, x, y, wide + 0.6, h); };

  const puff = sheet(256, 256, 1, g => { const r = dice(5); for (let i = 0; i < 70; i++) { const a = r() * TAU, d = Math.pow(r(), 0.7) * 74, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * 0.55, w = 20 + r() * 34, f = g.createRadialGradient(x, y, 0, x, y, w); f.addColorStop(0, 'rgba(236,232,204,.12)'); f.addColorStop(1, 'rgba(236,232,204,0)'); g.fillStyle = f; g.fillRect(0, 0, 256, 256); } });
  const sun = W => W * 0.66;
  // The whole forest shot. "man" draws the figure between the ground and the front grass.
  function forest(g, W, { style, shift, time, light = 1, man: figure, only, front = true, floorTo = W }) {
    const lit = style === 'lit', has = k => !only || only.includes(k), sx = sun(W);
    if (has('back')) {
      if (isLine(style)) { g.fillStyle = PAPER; } else if (!lit) { const f = g.createLinearGradient(0, 0, 0, 800); f.addColorStop(0, TONES.flat.back[1]); f.addColorStop(1, TONES.flat.back[0]); g.fillStyle = f; }
      else { const f = g.createRadialGradient(sx, 400, 20, sx, 400, Math.max(1000, W * 0.72)); [[0, '#fffbe8'], [0.16, '#fdeec2'], [0.36, '#cfd5ae'], [0.62, '#6d968c'], [1, '#12333c']].forEach(([t, c]) => f.addColorStop(t, c)); g.fillStyle = f; }
      g.fillRect(-20, -20, W + 40, 1060);
    }
    const mist = (y, n, a, speed) => { if (!lit) return; g.globalAlpha = a; for (let i = 0; i < n; i++) { const w = 700 + hash(i + y) * 500, span = W + w * 2, x = ((hash(i * 3 + y) * span + time * speed * (0.6 + hash(i)) - shift * 0.12) % span + span) % span - w; g.drawImage(puff, x, y - 130 + hash(i * 7) * 110, w, 230); } g.globalAlpha = 1; };
    [0, 1, 2].forEach(i => { if (has(i)) strip(g, plane(i, style), PLANES[i].wide, 1000, 0, shift * PLANES[i].slow + i * 500, W); if (!only) mist(640 + i * 40, 5, 0.75 - i * 0.12, 14 + i * 10); });
    if (has('floor')) { g.save(); if (floorTo < W) { g.beginPath(); g.rect(-20, 0, floorTo + 20, 1100); g.clip(); } strip(g, floor(style), 3000, 300, 730, shift, W); g.restore(); }
    if (lit && !only) beams(g, sx, -60, W, 900, time, 0.5 * light, '255,238,190');
    if (figure) figure();
    if (has('floor')) { g.save(); if (floorTo < W) { g.beginPath(); g.rect(-20, 0, floorTo + 12, 1100); g.clip(); } strip(g, floor(style, true), 3000, 100, 700, shift, W); g.restore(); }
    if (lit && !only) { mist(790, 4, 0.4, 46); specks(g, W, time, shift); }
    if (front && has(3)) strip(g, plane(3, style), PLANES[3].wide, 1000, 0, shift * PLANES[3].slow + 900, W);
  }
  function beams(g, x, y, W, l, time, power, rgb) { // shafts of light
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { const a = (i - 4.6) * 0.17 + Math.sin(time * 0.13 + i) * 0.015, w = 26 + hash(i + 3) * 70, x0 = x + (i - 4) * 58, x1 = x0 + Math.sin(a) * l * 1.25, y1 = y + l, f = g.createLinearGradient(0, y, 0, y1), q = power * (0.22 + 0.2 * Math.sin(time * (0.3 + hash(i) * 0.4) + i * 2)); f.addColorStop(0, `rgba(${rgb},${clamp(q * 0.27)})`); f.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = f; for (let k = 1; k <= 5; k++) { const v = w * k * 0.42; g.beginPath(); g.moveTo(x0 - v * 0.4, y); g.lineTo(x0 + v * 0.4, y); g.lineTo(x1 + v * 1.7, y1); g.lineTo(x1 - v * 1.7, y1); g.fill(); } }
    g.restore();
  }
  function specks(g, W, time, shift) { g.fillStyle = '#fff3cf'; for (let i = 0; i < 60; i++) { const x = ((hash(i) * W * 1.2 - shift * (0.3 + hash(i + 9) * 0.8) + Math.sin(time * 0.5 + i) * 30) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * 0.1, y = 120 + hash(i + 40) * 680 + Math.sin(time * 0.7 + i * 2) * 22; g.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(time * 0.9 + i)); g.beginPath(); g.arc(x, y, 1 + hash(i + 70) * 2.2, 0, 7); g.fill(); } g.globalAlpha = 1; }

  /* THE WATER, seen from inside. "top" is where the surface is, in the same units as the picture (0 to 1000). */
  const DEEP = [[0, [104, 196, 196]], [260, [44, 138, 152]], [760, [17, 84, 106]], [1700, [7, 40, 60]], [3400, [3, 14, 25]], [9000, [2, 8, 15]]];
  const depthColor = d => { let i = 0; while (i < DEEP.length - 2 && d > DEEP[i + 1][0]) i++; const [a, ca] = DEEP[i], [b, cb] = DEEP[i + 1], t = clamp((d - a) / (b - a)); return `rgb(${ca.map((v, k) => Math.round(mix(v, cb[k], t))).join()})`; };
  function water(g, W, top, time, line) {
    const y0 = Math.max(-20, top); if (y0 > 1020) return;
    if (line) { g.fillStyle = PAPER; g.fillRect(-20, y0, W + 40, 1040 - y0); } else { const f = g.createLinearGradient(0, y0, 0, 1020); for (let i = 0; i <= 8; i++) f.addColorStop(i / 8, depthColor(mix(y0, 1020, i / 8) - top)); g.fillStyle = f; g.fillRect(-20, y0, W + 40, 1040 - y0); }
    const deep = Math.max(0, -top), power = Math.exp(-deep / 1500), sx = sun(W);
    if (!line) { const f = g.createRadialGradient(sx, top, 10, sx, top, 900); f.addColorStop(0, `rgba(226,255,246,${clamp(W / 1600, 0.45, 0.85)})`); f.addColorStop(0.18, 'rgba(160,232,226,.42)'); f.addColorStop(1, 'rgba(80,180,190,0)'); g.fillStyle = f; if (top > -900) g.fillRect(-20, y0, W + 40, 920); }
    if (top > -230) for (let i = 0; i < Math.min(90, W / 18); i++) { const d = Math.pow(hash(i), 1.5), y = top + 6 + d * 190, x = ((hash(i + 30) * 1.3 * W + Math.sin(time * 0.3 + i) * 40) % (W * 1.3)) - W * 0.15, w = Math.min(1, W / 1100 + 0.15) * (30 + hash(i + 60) * 90) * (0.4 + d * 1.6) * (0.7 + 0.3 * Math.sin(time * 1.1 + i * 2)), near = 1 - clamp(Math.abs(x - sx) / (W * 0.5)); g.beginPath(); g.ellipse(x, y, w, w * (0.05 + d * 0.07), 0, 0, 7); if (line) { g.strokeStyle = BLUE; g.lineWidth = 2; if (i % 3 === 0) g.stroke(); } else { g.fillStyle = i % 3 ? `rgba(214,255,248,${0.1 + near * 0.5})` : 'rgba(8,60,78,.3)'; g.fill(); } }
    if (!line) beams(g, sx, top, W, 1500 - deep * 0.2, time, 0.9 * power * clamp(W / 1300, 0.45, 1), '170,240,236');
    g.fillStyle = '#c9f6f2'; if (!line) for (let i = 0; i < 90; i++) { const x = (hash(i + 5) * W * 1.1 + Math.sin(time * 0.2 + i) * 26) % (W * 1.1), y = ((hash(i + 15) * 1100 + top * (0.4 + hash(i) * 0.6) - time * 5) % 1100 + 1100) % 1100; if (y < top) continue; g.globalAlpha = (0.1 + hash(i + 25) * 0.35) * (0.35 + power * 0.65); g.beginPath(); g.arc(x, y, 0.8 + hash(i + 35) * 2.4, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  function bubble(g, x, y, r, a = 1) { g.globalAlpha = a; g.strokeStyle = 'rgba(214,250,246,.8)'; g.lineWidth = Math.max(1, r * 0.14); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.fillStyle = 'rgba(214,250,246,.14)'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.4, r * 0.2, 0, 7); g.fill(); g.globalAlpha = 1; }

  return { TAU, PAPER, INK, BLUE, clamp, mix, ease, hash, dice, trace, outline, pose, blend, man, drawMan, turn, oval, limb, PLANES, forest, water, bubble, beams, plane, floor, setSharpness, sheet, sun, STRIDE: 560 };
})();
