{
/* YOUR PROJECTS
   Change the titles and descriptions here. Paste a YouTube or Vimeo link
   into "video" and a "Watch the video" link appears under the project.
   "art" picks the drawing: house, drive, cards or peaks. */
const projects = [
  { title: 'Cliff house tour', text: 'A property film that follows one day, from first light to the pool after dark.', art: 'house', video: '' },
  { title: 'Night drive', text: 'A music video cut to the beat, with every lamp landing on a drum hit.', art: 'drive', video: '' },
  { title: 'Channel thumbnails', text: 'A matching set that stays readable at phone size.', art: 'cards', video: '' },
  { title: 'Mountain event deck', text: 'Slides and signs for a weekend gathering, built from one drawing.', art: 'peaks', video: '' },
];

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mix = (a, b, k) => a + (b - a) * k;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* COLORS THROUGH THE DAY: first light, midday, golden hour, night */
const day = {
  skyTop:  ['#3f5292', '#0b6a98', '#a82f6d', '#04202f'],
  skyLow:  ['#d97f86', '#2f9db0', '#f0824a', '#12606b'],
  sun:     ['#fff0d0', '#fffbe0', '#fff0a8', '#fff0a8'],
  far:     ['#6f6699', '#2a8a9e', '#a83f72', '#0d4653'],
  mid:     ['#544f84', '#1f7488', '#7f2f66', '#08343f'],
  seaTop:  ['#dba5b0', '#45bcc4', '#f08a68', '#10505b'],
  seaLow:  ['#3f6c93', '#077d94', '#6f2f69', '#03212c'],
  rock:    ['#a87f8c', '#d3a579', '#c25f52', '#173f48'],
  rockLow: ['#5b4d73', '#8f6656', '#5d2850', '#082a33'],
  wall:    ['#ffe6dc', '#ffffff', '#ffdcb0', '#4d8088'],
  shade:   ['#b79db8', '#a9cdd2', '#c0688a', '#24525c'],
  glass:   ['#6f86b0', '#2c8ba3', '#ffce6b', '#ffd873'],
  leaf:    ['#3d6670', '#1d7d60', '#4d3354', '#0a3a3c'],
  bloom:   ['#d85c91', '#ee2b7c', '#e3186c', '#8d1a56'],
  bloomHi: ['#ff9dbb', '#ff7fb0', '#ff7a8c', '#c13a78'],
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
for (const k in day) day[k] = day[k].map(rgb);
function colorsAt(t) {
  const x = clamp(t) * 3, i = Math.min(2, Math.floor(x)), out = {};
  for (const k in day) out[k] = `rgb(${day[k][i].map((v, n) => Math.round(mix(v, day[k][i + 1][n], x - i)))})`;
  return out;
}

/* SMALL DRAWING HELPERS */
function random(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
function shape(c, fill, points) {
  c.fillStyle = fill; c.beginPath();
  points.forEach(p => c.lineTo(p[0], p[1]));
  c.closePath(); c.fill();
}
function disc(c, fill, x, y, r) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function fade(c, y0, y1, a, b) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
function ridge(c, fill, w, h, base, height, seed, shift) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(0, h);
  for (let x = 0; x <= w + 6; x += 6) {
    const u = (x + shift) / w;
    c.lineTo(x, base - height * clamp(.45 + .35 * Math.sin(u * 5 + seed) + .16 * Math.sin(u * 13 + seed * 2) + .05 * Math.sin(u * 37)));
  }
  c.lineTo(w, h); c.fill();
}
function palm(c, x, y, size, color, lean = .15) {
  const tx = x + size * lean, ty = y - size;
  c.strokeStyle = color; c.lineCap = 'round'; c.lineWidth = size * .045;
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - size * .04, y - size * .55, tx, ty); c.stroke();
  c.fillStyle = color;
  for (const a of [-3.3, -2.85, -2.3, -1.75, -1.2, -.6, -.1, .3]) {
    const L = size * .5, ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .6 + L * .32;
    const mx = tx + Math.cos(a) * L * .55, my = ty + Math.sin(a) * L * .75 - L * .06;
    c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(mx, my - L * .09, ex, ey); c.quadraticCurveTo(mx, my + L * .15, tx, ty); c.fill();
  }
}

/* DRAWING 1: the house on the cliff. t runs from 0 (dawn) to 1 (night) */
function house(c, w, h, t) {
  const p = colorsAt(t), sea = h * .62, move = (t - .5) * w, night = clamp((t - .76) / .2);
  c.fillStyle = fade(c, 0, sea, p.skyTop, p.skyLow); c.fillRect(0, 0, w, sea + 1);

  if (night) {
    const r = random(7); c.fillStyle = '#fff';
    for (let i = 0; i < 130; i++) {
      const x = r() * w, y = r() * sea * .85, s = .5 + r() * 1.3;
      c.globalAlpha = night * (.3 + r() * .7); c.fillRect(x, y, s, s);
    }
    c.globalAlpha = 1;
  }

  // The sun crosses the sky and sets; the moon follows
  const m = Math.min(w, h), sx = w * mix(.46, .54, t / .8), sy = sea - Math.sin(clamp((t + .08) / .88) * Math.PI) ** 1.6 * sea * .8;
  const orb = (x, y, r, a) => { for (const [k, o] of [[2.3, .1], [1.6, .16], [1, 1]]) { c.globalAlpha = o * a; disc(c, p.sun, x, y, r * k); } c.globalAlpha = 1; };
  if (t < .86) orb(sx, sy, m * .085, 1);
  const moonX = w * .5, moonY = mix(sea, h * .13, clamp((t - .8) / .2));
  if (t > .8) orb(moonX, moonY, m * .05, night);

  ridge(c, p.far, w, sea, sea, h * .17, 1.2, move * .04);
  ridge(c, p.mid, w, sea, sea, h * .09, 4.1, move * .09);

  c.fillStyle = fade(c, sea, h, p.seaTop, p.seaLow); c.fillRect(0, sea, w, h - sea);
  const r = random(21), lx = t > .84 ? moonX : sx;
  c.fillStyle = p.sun;
  for (let i = 0; i < 90; i++) {
    const d = r(), y = sea + 2 + d * d * (h - sea), len = (8 + r() * 46) * (.35 + d) * m / 600;
    const x = lx + (r() - .5) * m * (.12 + d * .55) + Math.sin(t * 40 + i) * 7;
    c.globalAlpha = .75 - d * .5; c.fillRect(x - len / 2, y, len, 1 + d * 2.4);
  }
  c.globalAlpha = 1;

  // Cliff and house share one local grid, 100 units wide
  const s = Math.max(Math.min(w * .52, h * .95), Math.min(w * .82, h * .6)) / 100;
  c.save();
  c.translate(w - 97 * s - move * .05, h - 38 * s); c.scale(s, s);
  c.fillStyle = fade(c, 0, 42, p.rock, p.rockLow);
  c.beginPath(); c.moveTo(-3, 1); c.lineTo(140, 0); c.lineTo(140, 60); c.lineTo(-22, 60);
  c.quadraticCurveTo(-15, 40, -13, 30); c.quadraticCurveTo(-5, 22, -6, 12); c.closePath(); c.fill();
  c.globalAlpha = .5;
  shape(c, p.rockLow, [[14, 4], [26, 13], [20, 30], [30, 60], [-2, 60], [8, 28]]);
  shape(c, p.rockLow, [[52, 3], [66, 16], [58, 34], [74, 60], [44, 60], [50, 26]]);
  shape(c, p.rockLow, [[92, 3], [99, 20], [92, 40], [110, 60], [82, 60], [88, 22]]);
  c.globalAlpha = 1;

  palm(c, 91, 0, 43, p.leaf, .1); palm(c, 25, -14, 25, p.leaf, -.2);

  // Ground floor
  shape(c, p.shade, [[26, -17], [92, -17], [92, 0], [26, 0]]);
  shape(c, p.glass, [[29, -14], [70, -14], [70, 0], [29, 0]]);
  shape(c, p.wall, [[70, -17], [84, -17], [84, 0], [70, 0]]);
  c.fillStyle = p.shade; for (const x of [39, 49, 59]) c.fillRect(x, -14, .7, 14);
  // Lamp and sofa inside
  c.globalAlpha = .45; shape(c, p.rockLow, [[31, -4.6], [37, -4.6], [37, 0], [31, 0]]); c.fillRect(52, -9, .5, 9); shape(c, p.rockLow, [[50.6, -9], [51.4, -11.5], [53.2, -11.5], [54, -9]]); c.globalAlpha = 1;
  // Upper floor reaches out over the terrace
  shape(c, p.wall, [[17, -36], [70, -36], [70, -17], [17, -17]]);
  shape(c, p.shade, [[70, -36], [80, -33.5], [80, -17], [70, -17]]);
  shape(c, p.glass, [[21, -32], [48, -32], [48, -19.5], [21, -19.5]]);
  shape(c, p.glass, [[54, -32], [65, -32], [65, -19.5], [54, -19.5]]);
  c.fillStyle = p.wall; c.fillRect(34, -32, .8, 12.5); c.fillRect(59, -32, .6, 12.5);
  shape(c, p.wall, [[14, -38], [73, -38], [73, -36], [14, -36]]);
  c.globalAlpha = .35; c.fillStyle = p.rockLow; c.fillRect(17, -36, 53, 1); c.fillRect(26, -17, 58, 1.6); c.globalAlpha = 1;
  // Slim columns and the pool, which spills over the edge
  c.fillStyle = p.wall; c.fillRect(20, -17, 1.1, 17); c.fillRect(-4, 0, 96, 2.4);
  shape(c, p.shade, [[-4, 2.4], [92, 2.4], [92, 3.8], [-4, 3.8]]);
  const pool = night > .3 ? '#5fe0d8' : p.seaTop;
  shape(c, pool, [[-6, .3], [23, .3], [23, 1.8], [-6, 1.8]]); shape(c, pool, [[-6, .3], [-4, .3], [-4, 7], [-6, 7]]);
  // Bougainvillea over the wall
  const f = random(5);
  for (const [bx, by, bw, bh] of [[79, -12, 9, 13], [63, 5, 14, 6], [31, 5, 9, 4]])
    for (let i = 0; i < 95; i++) {
      const a = f() * 6.3, q = Math.sqrt(f()), x = bx + Math.cos(a) * q * bw, y = by + Math.sin(a) * q * bh;
      disc(c, i % 6 === 0 ? p.leaf : i > 55 && x < bx + 2 ? p.bloomHi : p.bloom, x, y, .7 + f() * 1.1);
    }
  c.restore();
}

/* DRAWING 2: driving at night. t moves the car down the road */
function drive(c, w, h, t) {
  const y0 = h * .5, cx = w * mix(.56, .44, t), u = Math.min(w, h * 1.3);
  c.fillStyle = fade(c, 0, y0, '#052b3a', '#e3186c'); c.fillRect(0, 0, w, h);
  disc(c, '#ffd1b8', cx + u * .16, y0 - u * .12, u * .15);
  ridge(c, '#7a1552', w, h, y0 + 2, h * .17, 2, t * 60);
  const r = random(9);
  for (let i = 0; i < 34; i++) { const x = i / 34 * w, bh = (.03 + r() * .1) * h; c.fillStyle = '#2f0f3a'; c.fillRect(x, y0 - bh, w / 32, bh + 2); c.fillStyle = '#ffd873'; c.fillRect(x + 3, y0 - bh * .7, 2, 2); c.fillRect(x + 9, y0 - bh * .4, 2, 2); }
  c.fillStyle = fade(c, y0, h, '#3b1240', '#071c28'); c.fillRect(0, y0, w, h);
  shape(c, '#0a2733', [[cx - 2, y0], [cx + 2, y0], [w * 1.05, h], [-w * .05, h]]);
  for (let i = 0; i < 9; i++) {
    const z = ((i + t * 9) % 9) / 9, a = z ** 2.6, b = Math.min(1, (z + .045) ** 2.6), y = y0 + a * (h - y0), yb = y0 + b * (h - y0);
    shape(c, '#ffe9c9', [[mix(cx, w * .5, a) - a * 6, y], [mix(cx, w * .5, a) + a * 6, y], [mix(cx, w * .5, b) + b * 8, yb], [mix(cx, w * .5, b) - b * 8, yb]]);
    for (const side of [-1, 1]) {
      const x = cx + side * (10 + a * w * .75), top = y - a * h * .95;
      c.strokeStyle = '#04151f'; c.lineWidth = 1 + a * 9; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x, top); c.lineTo(x - side * a * w * .12, top - a * 8); c.stroke();
      c.globalAlpha = .25; disc(c, '#ffd873', x - side * a * w * .12, top, 3 + a * 34); c.globalAlpha = 1; disc(c, '#fff3c4', x - side * a * w * .12, top, 1 + a * 10);
    }
  }
  c.save(); c.translate(w * mix(.62, .5, t), h * .87); c.scale(u / 330, u / 330);
  c.globalAlpha = .5; c.fillStyle = '#000'; c.beginPath(); c.ellipse(0, 17, 64, 7, 0, 0, 7); c.fill();
  c.globalAlpha = .3; shape(c, '#ff2d55', [[-50, 12], [50, 12], [70, 40], [-70, 40]]); c.globalAlpha = 1;
  c.fillStyle = '#02101a'; c.fillRect(-49, 4, 16, 15); c.fillRect(33, 4, 16, 15);
  c.fillStyle = '#0d6f7b'; c.beginPath(); c.moveTo(-54, 10); c.lineTo(-55, -10); c.quadraticCurveTo(-53, -20, -40, -21); c.lineTo(-28, -42); c.quadraticCurveTo(0, -48, 28, -42); c.lineTo(40, -21); c.quadraticCurveTo(53, -20, 55, -10); c.lineTo(54, 10); c.fill();
  shape(c, '#072c38', [[-34, -21], [-25, -38], [25, -38], [34, -21]]); shape(c, '#e3186c', [[-6, -21], [4, -38], [14, -38], [6, -21]]);
  c.fillStyle = '#4ab3b5'; c.fillRect(-42, -20, 84, 2); c.fillStyle = '#063a44'; c.fillRect(-54, 3, 108, 8);
  c.fillStyle = '#ff2d55'; c.fillRect(-51, -12, 26, 8); c.fillRect(25, -12, 26, 8); c.fillStyle = '#ffc0c8'; c.fillRect(-47, -10, 12, 3); c.fillRect(35, -10, 12, 3);
  c.fillStyle = '#ffe9c9'; c.fillRect(-13, -9, 26, 9);
  c.restore();
}

/* DRAWING 3: three thumbnails. t fans them out */
function cards(c, w, h, t) {
  c.fillStyle = '#ffcf33'; c.fillRect(0, 0, w, h);
  const cw = Math.min(w * .58, h * .95), ch = cw * 9 / 16, open = mix(.15, 1, t);
  const faces = [
    ['#0f7fae', () => { disc(c, '#fffbe0', cw * .72, ch * .34, ch * .17); shape(c, '#05343c', [[0, ch], [cw * .3, ch * .4], [cw * .62, ch]]); shape(c, '#bfeae6', [[cw * .3, ch * .4], [cw * .39, ch * .57], [cw * .31, ch * .53], [cw * .23, ch * .57]]); shape(c, '#0a5766', [[cw * .4, ch], [cw * .72, ch * .56], [cw, ch * .85], [cw, ch]]); }, 'Go'],
    ['#05343c', () => { disc(c, '#bfeae6', cw * .72, ch * .52, ch * .33); disc(c, '#0f7fae', cw * .72, ch * .52, ch * .26); disc(c, '#05343c', cw * .72, ch * .52, ch * .16); disc(c, '#fff', cw * .68, ch * .44, ch * .05); }, 'Look'],
    ['#e3186c', () => { c.fillStyle = '#fff'; [.3, .62, .9, .5, .75, .38, .6].forEach((v, i) => c.fillRect(cw * (.5 + i * .064), ch * (.55 - v * .4), cw * .035, ch * v * .8)); }, 'Loud'],
  ];
  faces.forEach(([bg, art, word], i) => {
    const k = i - 1;
    c.save(); c.translate(w / 2 + k * w * .19 * open, h / 2 + k * h * .15 * open); c.rotate((k * .16 - .06) * open); c.translate(-cw / 2, -ch / 2);
    c.fillStyle = 'rgba(95,55,0,.3)'; c.fillRect(8, 10, cw, ch); c.fillStyle = '#fff'; c.fillRect(-5, -5, cw + 10, ch + 10);
    c.beginPath(); c.rect(0, 0, cw, ch); c.clip(); c.fillStyle = bg; c.fillRect(0, 0, cw, ch); art();
    c.fillStyle = '#fff'; c.font = `${ch * .27}px "Dela Gothic One", "Arial Black", sans-serif`; c.fillText(word, cw * .06, ch * .34);
    c.restore();
  });
}

/* DRAWING 4: mountain slide. t moves the camera along the ridge */
function peaks(c, w, h, t) {
  c.fillStyle = fade(c, 0, h, '#ff9a7a', '#ffe3b8'); c.fillRect(0, 0, w, h);
  disc(c, '#fff6d8', w * mix(.3, .68, t), h * mix(.42, .27, t), h * .15);
  const layer = (base, step, high, seed, lit, dark, snow, speed) => {
    const r = random(seed), off = t * w * speed;
    c.fillStyle = dark; c.fillRect(0, base - 1, w, h);
    for (let x = -step; x < w * 1.4; x += step * .72) {
      const q = high * (.6 + r() * .4), px = x - off + step * .5, L = px - step * .75, R = px + step * .75, top = base - q;
      shape(c, lit, [[L, base], [px, top], [R, base]]);
      shape(c, dark, [[px, top], [R, base], [px - step * .1, base], [px + step * .07, top + q * .5]]);
      if (snow) { shape(c, '#fff', [[px, top], [px + step * .19, top + q * .25], [px + step * .06, top + q * .2], [px - step * .04, top + q * .32], [px - step * .19, top + q * .25]]); }
    }
  };
  layer(h * .72, w * .38, h * .42, 11, '#d97a8a', '#b65378', false, .08);
  layer(h * .84, w * .42, h * .5, 5, '#2b8790', '#0b5a66', true, .18);
  layer(h * 1.02, w * .3, h * .3, 17, '#0b4a55', '#05343c', false, .34);
  // A line of flags across the front
  c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, h * .1); c.quadraticCurveTo(w * .5, h * .36, w, h * .06); c.stroke();
  const tones = ['#e3186c', '#fff', '#0f7fae', '#ffcf33'];
  for (let i = 0; i < 15; i++) {
    const k = (i + .5) / 15, y = (1 - k) ** 2 * h * .1 + 2 * k * (1 - k) * h * .36 + k * k * h * .06, x = k * w, s = w * .021;
    shape(c, tones[i % 4], [[x - s, y], [x + s, y], [x + Math.sin(i + t * 14) * s * .6, y + s * 2.4]]);
  }
}
const art = { house, drive, cards, peaks };

/* Fit a canvas to its box, then draw on it */
function paint(canvas, draw) {
  const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(2, devicePixelRatio || 1);
  if (!w || !h) return;
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }
  const c = canvas.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); draw(c, w, h);
}

/* THE TIMELINE */
const scrub = $('scrub'), seconds = 24;
let playing = false, last = 0, stopAt = 1, pos = .66;
function show(t) {
  pos = t; scrub.value = Math.round(t * 1000);
  const f = Math.round(t * seconds * 24), two = n => String(n).padStart(2, '0');
  $('timecode').textContent = `00:${two(Math.floor(f / 24))}:${two(f % 24)}`;
  scrub.setAttribute('aria-valuetext', ['First light', 'Midday', 'Golden hour', 'Night'][Math.round(t * 3)]);
  paint($('scene'), (c, w, h) => house(c, w, h, t));
}
function setPlaying(on, until = 1) {
  playing = on; stopAt = until; last = 0;
  $('play').setAttribute('aria-label', on ? 'Pause' : 'Play');
  $('play-icon').setAttribute('d', on ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z');
  if (on) requestAnimationFrame(tick);
}
function tick(now) {
  if (!playing) return;
  const step = last ? Math.min(60, now - last) / 9000 : 0; last = now;
  show(Math.min(stopAt, pos + step));
  if (pos >= stopAt) setPlaying(false); else requestAnimationFrame(tick);
}
$('play').addEventListener('click', () => { if (!playing && pos >= .995) pos = 0; setPlaying(!playing); });
scrub.addEventListener('input', () => { setPlaying(false); show(scrub.value / 1000); });

function film() {
  paint($('film'), (c, w, h) => {
    const n = Math.max(4, Math.round(w / (h * 1.6))), fw = w / n;
    for (let i = 0; i < n; i++) { c.save(); c.translate(i * fw, 0); c.beginPath(); c.rect(0, 0, fw - 2, h); c.clip(); house(c, fw, h, i / (n - 1)); c.restore(); }
  });
}

/* THE PROJECTS */
const tiles = projects.map(p => {
  const box = document.createElement('article'), frame = document.createElement('div'), canvas = document.createElement('canvas'), line = document.createElement('i');
  const h3 = document.createElement('h3'), text = document.createElement('p');
  frame.className = 'frame'; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', `Illustration for ${p.title}`);
  h3.textContent = p.title; text.textContent = p.text;
  frame.append(canvas, line); box.append(frame, h3, text);
  if (p.video) { const a = document.createElement('a'); a.href = p.video; a.textContent = 'Watch the video'; box.append(a); }
  $('projects').append(box);
  let t = p.art === 'house' ? .97 : .72;
  const draw = () => paint(canvas, (c, w, h) => art[p.art](c, w, h, t));
  frame.addEventListener('pointermove', e => {
    const b = frame.getBoundingClientRect(); t = clamp((e.clientX - b.left) / b.width);
    line.style.transform = `translateX(${t * b.width}px)`; draw();
  });
  return draw;
});

/* COPY THE EMAIL ADDRESS */
$('copy').addEventListener('click', async () => {
  const b = $('copy');
  try { await navigator.clipboard.writeText($('email').textContent); b.textContent = 'Copied'; }
  catch { b.textContent = 'Select the address to copy it'; }
  setTimeout(() => { b.textContent = 'Copy address'; }, 2000);
});

const drawAll = () => { show(pos); film(); tiles.forEach(d => d()); };
const resizing = new ResizeObserver(drawAll);
resizing.observe(document.body);
document.fonts?.load('40px "Dela Gothic One"').then(drawAll, () => {});
if (!calm) { pos = .1; setPlaying(true, .66); }
}
