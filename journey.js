/* THE JOURNEY: a video's life, from the camera to the audience, in 3D.
   Built with Three.js (three.min.js). Scrolling moves you along the route:

     film it  ->  cut it  ->  post it  ->  grow it  ->  watch it

   A red light leads the way: it is the record light, then the playhead,
   then a notification, then the point at the top of the chart.

   Things that are fun to change:
   - route   where the camera is at each point of the journey
   - moods   the color of the air at each point
   - upright the same for the lens on phones
   - .moving #top { height } in style.css sets how long the journey is */
{
const RED = '#ff4134';
const route = [ // point of the journey, camera position x y z, where it looks x y z
  [0.00,   6.2,  2.2,   11.6,  -4.3, -1.0,    0],
  [0.045,  7.2,  2.6,   12.2,  -3.6, -0.8,    0],
  [0.11,  14.5,  5.6,   14.0,   0.0,  0.3,  0.6],
  [0.18,  12.5,  5.0,   16.5,   0.0,  0.3,  0.6],
  [0.235,  0.0,  0.0,   15.5,   0.0,  0.0,   -4],
  [0.30,   0.0,  0.0,    0.9,   0.0,  0.0,  -10],
  [0.354,  0.0,  1.5,  -10.0,   0.0,  0.5,  -23],
  [0.444,  0.6,  2.4,  -42.0,   0.0,  0.9,  -56],
  [0.542,  0.0,  2.0,  -76.0,   0.0,  1.0,  -90],
  [0.596,  0.0,  0.8,  -87.0,   0.0,  0.4, -100],
  [0.668,  0.5,  0.4, -108.0,   0.0,  0.6, -122],
  [0.74,   0.0,  1.6, -129.0,   0.0,  4.0, -146],
  [0.794, -4.0,  5.0, -142.0,   1.0,  8.5, -160],
  [0.883, -1.0, 15.5, -166.0,   0.0, 18.0, -188],
  [0.955,  0.0, 19.0, -185.2,   0.0, 19.0, -196],
  [1.00,   0.0, 19.0, -185.4,   0.0, 19.0, -196],
];
const upright = [ // on phones the lens is seen from above, so it fits a tall screen
  [0.00,   5.0,  4.0,   15.0,   0.0, -2.6,    0],
  [0.045,  4.5,  6.0,   17.0,   0.0, -2.0,    0],
  [0.11,   0.6, 25.0,   13.0,   0.0,  0.0,  1.4],
  [0.18,   0.6, 23.0,   16.0,   0.0,  0.0,  1.4],
  ...route.slice(4),
];
const moods = [ // point of the journey, color of the air
  [0.00, '#111a22'], [0.29, '#0c1218'], [0.345, '#103341'], [0.542, '#103341'], [0.596, '#e6e9e4'],
  [0.73, '#e6e9e4'], [0.794, '#8ccbdf'], [0.875, '#2d6478'], [0.937, '#173744'], [1.01, '#173744'],
];

const root = document.documentElement, stage = document.querySelector('.stage'), track = document.getElementById('top'), canvas = document.getElementById('scene');
let renderer = null;
if (window.THREE && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { renderer = null; }
}
if (renderer) start();

function start() {
  root.classList.add('moving');
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const TAU = Math.PI * 2;

  const scene = new T.Scene(), eye = new T.PerspectiveCamera(50, 1, 0.05, 220);
  scene.fog = new T.Fog('#0c1218', 12, 62); scene.background = new T.Color('#0c1218');
  const sky = new T.HemisphereLight('#ffffff', '#6b7f8a', 0.75), key = new T.DirectionalLight('#ffffff', 0.7);
  key.position.set(5, 8, 9); scene.add(sky, key);
  const flat = (color, more) => new T.MeshBasicMaterial({ color, ...more }), solid = (color, more) => new T.MeshPhongMaterial({ color, shininess: 45, specular: '#3c4850', ...more });
  const add = (parent, geometry, material, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geometry, material); m.position.set(x, y, z); parent.add(m); return m; };
  function drawn(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
  function pill(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function rounded(w, h, r) { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
  const dummy = new T.Object3D();
  function many(parent, geometry, material, places) { // draws lots of copies cheaply
    const m = new T.InstancedMesh(geometry, material, places.length);
    places.forEach((p, i) => { dummy.position.set(...p.at); dummy.rotation.set(...(p.turn || [0, 0, 0])); dummy.scale.set(...(p.size || [1, 1, 1])); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); });
    m.frustumCulled = false; parent.add(m); return m;
  }

  // Your pictures. Each one starts as a plain color and is filled in when the file has loaded.
  async function load(name) {
    const url = `images/${name}.jpg`, img = new Image();
    try { const r = await fetch(url); if (!r.ok) throw 0; img.src = URL.createObjectURL(await r.blob()); } catch { if (location.protocol === 'file:') return null; img.crossOrigin = 'anonymous'; img.src = url; }
    try { await img.decode(); return img; } catch { return null; }
  }
  const pictures = {}; const picture = name => pictures[name] = pictures[name] || load(name);
  function photo(name, w, h, decorate) {
    const t = drawn(w, h, (g) => { g.fillStyle = '#2b5566'; g.fillRect(0, 0, w, h); if (decorate) decorate(g, w, h); });
    picture(name).then(img => {
      if (!img) return;
      const g = t.image.getContext('2d'), s = Math.max(w / img.width, h / img.height);
      g.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
      if (decorate) decorate(g, w, h);
      t.needsUpdate = true;
    });
    return t;
  }

  /* 1. FILM IT: a cinema camera. You fly in through its lens. */
  const film = new T.Group(), body = new T.Group(); scene.add(film); film.add(body);
  const shell = solid('#3a4650'), dark = solid('#222b32'), metal = solid('#7d8c96', { shininess: 90, specular: '#9fb2bd' });
  const tube = (r, z0, z1, mat, parent = film, r2 = r) => { const m = add(parent, new T.CylinderGeometry(r, r2, z0 - z1, 64, 1, true), mat, 0, 0, (z0 + z1) / 2); m.rotation.x = Math.PI / 2; return m; };
  const block = (w, h, d, x, y, z, mat = shell) => add(body, new T.BoxGeometry(w, h, d), mat, x, y, z);
  block(4.3, 3.7, 5.2, 0, 0, -4.7); block(4.5, 0.5, 5.3, 0, -1.2, -4.7, dark); block(3.6, 3.0, 1.9, 0, 0, -8.2, dark);
  block(0.45, 0.4, 5.2, 0, 2.95, -4.6, dark); block(0.4, 1.0, 0.4, 0, 2.4, -2.6, dark); block(0.4, 1.0, 0.4, 0, 2.4, -6.7, dark);
  block(0.35, 0.35, 1.6, 1.7, 2.3, -2.4, dark);
  const monitor = new T.Group(); monitor.position.set(2.5, 3.0, -1.9); monitor.rotation.set(0.05, 0.3, 0); body.add(monitor);
  add(monitor, new T.BoxGeometry(3.0, 1.9, 0.22), dark);
  add(monitor, new T.PlaneGeometry(2.75, 1.62), flat('#ffffff', { map: photo('film-water', 512, 302), fog: false }), 0, 0, 0.12);
  for (let i = 0; i < 6; i++) block(0.06, 0.22, 0.5, 2.18, 0.9 - i * 0.36, -3.4 - (i % 2) * 0.9, metal);
  // The lens comes apart as you scroll. Each part slides forward by its own distance.
  const parts = [6.6, 4.9, 3.3, 1.7, 0].map(slide => { const g = new T.Group(); g.slide = slide; film.add(g); return g; });
  const [hood, front, barrel, middle, mount] = parts;
  const lit = solid('#7d8c96', { shininess: 90, specular: '#c4d3dc' }), both = m => { m.side = T.DoubleSide; return m; };
  const steel = both(solid('#3d4953')), black = both(solid('#202930'));
  const ring = (parent, z, r0, r1, mat) => add(parent, new T.RingGeometry(r0, r1, 64), both(mat), 0, 0, z);
  tube(1.8, 2.9, 2.2, black, hood); ring(hood, 2.9, 1.46, 1.8, lit); ring(hood, 2.2, 1.46, 1.8, black); tube(1.83, 2.62, 2.5, flat(RED), hood);
  tube(1.62, 2.2, 0.9, steel, barrel); ring(barrel, 2.2, 1.42, 1.62, lit); ring(barrel, 0.9, 1.42, 1.62, steel); tube(1.65, 1.7, 1.6, lit, barrel);
  tube(1.72, 0.9, -0.2, steel, middle); tube(1.86, 0.7, 0.1, black, middle); ring(middle, 0.9, 1.42, 1.74, lit); ring(middle, 0.7, 1.7, 1.86, black);
  tube(2.0, -0.2, -2.1, black, mount); ring(mount, -0.2, 1.42, 2.0, steel);
  const teeth = r => Array.from({ length: 60 }, (_, i) => { const a = i / 60 * TAU; return [Math.cos(a) * r, Math.sin(a) * r, a]; });
  const gear = (parent, r, z, l) => many(parent, new T.BoxGeometry(1, 1, 1), steel, teeth(r).map(([x, y, a]) => ({ at: [x, y, z], turn: [0, 0, a], size: [0.09, 0.09, l] })));
  gear(middle, 1.87, 0.4, 0.56); gear(mount, 2.02, -1.1, 1.2);
  // Glass with colored reflections
  [[front, 2.5, '#6fd0e8'], [front, 1.7, '#7f7bd6'], [middle, 0.5, '#ff8a6b'], [mount, 0.0, '#6fd0e8'], [mount, -0.7, '#c8d9e0']].forEach(([parent, z, c], i) => {
    add(parent, new T.TorusGeometry(1.4 - i * 0.05, 0.035, 10, 80), flat(c, { fog: false }), 0, 0, z);
    if (parent === front) tube(1.46, z + 0.16, z - 0.16, steel, front);
    add(parent, new T.CircleGeometry(1.38, 48), flat(c, { transparent: true, opacity: 0.09, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false }), 0, 0, z);
  });
  const shine = drawn(256, 256, (g, w) => { const s = (x, y, r, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); }; s(85, 80, 60, 'rgba(190,240,255,.95)'); s(175, 175, 40, 'rgba(255,150,120,.7)'); s(150, 120, 90, 'rgba(110,110,220,.35)'); });
  const gleam = add(front, new T.CircleGeometry(1.4, 48), flat('#ffffff', { map: shine, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }), 0, 0, 2.55);
  // The names of the parts are the things you do. They are in index.html, front of the lens first.
  const pins = [[hood, 1.8, 2.6], [front, 1.46, 2.1], [barrel, 1.62, 1.5], [middle, 1.86, 0.3], [mount, 2.0, -1.2], [body, 1.85, -5], [body, 4, -1.9, 2.5, 3.1]];
  const blades = []; for (let i = 0; i < 9; i++) { const arm = new T.Group(); arm.rotation.z = i / 9 * TAU; arm.position.z = -1.45 - i * 0.006; const m = add(arm, new T.PlaneGeometry(1.3, 2.2), flat(i % 2 ? '#1c262d' : '#26323a', { fog: false })); mount.add(arm); blades.push(m); }

  /* 2. CUT IT: you fly down an editing timeline */
  const edit = new T.Group(); scene.add(edit);
  const A = -10, B = -84, box = new T.BoxGeometry(1, 1, 1);
  add(edit, new T.PlaneGeometry(16, B - A < 0 ? A - B : 1), flat('#0c2733'), 0, -1.32, (A + B) / 2).rotation.x = -Math.PI / 2;
  const lanes = [[-5.4, 2.6, ['#a5dcee', '#5fb3cc']], [-2.5, 2.6, ['#e6e9e4', '#b9c9c9']], [2.5, 2.6, ['#ff8a6b', '#e8604a']]];
  for (const [x, w, tones] of lanes) {
    const by = tones.map(() => []);
    for (let z = A; z > B;) { const l = 2.5 + rnd() * 6; by[Math.floor(rnd() * 2)].push({ at: [x, -1.15, z - l / 2], size: [w, 0.3, l - 0.22] }); z -= l; }
    by.forEach((places, i) => many(edit, box, solid(tones[i]), places));
  }
  const ruler = []; for (let z = A, i = 0; z > B; z -= 0.8, i++) ruler.push({ at: [0, -1.29, z], size: [i % 5 ? 0.5 : 1.3, 0.02, 0.05] }); many(edit, box, flat('#8fb5c2'), ruler);
  const WAVES = 100, wave = many(edit, box, flat('#7fe0c4'), Array.from({ length: WAVES }, () => ({ at: [0, 0, 0] })));
  const loud = i => 0.25 + Math.abs(Math.sin(i * 0.31) * Math.sin(i * 0.083 + 1) + 0.35 * Math.sin(i * 1.7)) * 1.5;
  // Real frames from your work stand beside the tracks
  const shots = [['film-forest', -1], ['yt-claude', 1], ['film-rain', -1], ['yt-gemini', 1], ['film-water', -1], ['yt-record', 1], ['film-falling', -1], ['yt-listings', 1]];
  shots.forEach(([name, side], i) => {
    const g = new T.Group(); g.position.set(side * (side < 0 ? 6.6 : 7.2), side < 0 ? 2.5 : 1.3, A - 9 - i * 8.6); g.rotation.y = -side * 0.52; edit.add(g);
    add(g, new T.BoxGeometry(7.1, 4.1, 0.12), flat('#eef3f3'), 0, 0, -0.08); add(g, new T.PlaneGeometry(6.85, 3.85), flat('#ffffff', { map: photo(name, 640, 360) }));
  });
  const playhead = add(edit, new T.BoxGeometry(14, 0.06, 0.07), flat(RED), 0, -0.95, 0), needle = add(edit, new T.BoxGeometry(0.06, 2.3, 0.06), flat(RED), 0, 0, 0);

  /* 3. POST IT: the video lands on phones, and people react */
  const post = new T.Group(); scene.add(post);
  const heart = (g, x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.8, y - s * 1.2, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.8, y - s * 1.2, x + s * 1.6, y - s * 0.1, x, y + s * 0.9); g.fill(); };
  const app = (g, w, h) => {
    const f = g.createLinearGradient(0, h * 0.6, 0, h); f.addColorStop(0, 'rgba(6,12,16,0)'); f.addColorStop(1, 'rgba(6,12,16,.85)'); g.fillStyle = f; g.fillRect(0, h * 0.6, w, h * 0.4);
    heart(g, w - 34, h * 0.58, 15, RED); g.fillStyle = '#fff'; pill(g, w - 50, h * 0.66, 32, 24, 9); g.fill(); g.beginPath(); g.moveTo(w - 44, h * 0.66 + 20); g.lineTo(w - 44, h * 0.66 + 34); g.lineTo(w - 30, h * 0.66 + 22); g.fill();
    g.beginPath(); g.moveTo(w - 50, h * 0.77); g.lineTo(w - 18, h * 0.785); g.lineTo(w - 50, h * 0.80); g.lineTo(w - 43, h * 0.785); g.fill();
    g.beginPath(); g.arc(34, h * 0.88, 14, 0, 7); g.fill(); pill(g, 58, h * 0.866, 96, 11, 5); g.fill(); g.globalAlpha = 0.65; pill(g, 58, h * 0.89, 66, 9, 4); g.fill(); pill(g, 20, h * 0.925, 170, 9, 4); g.fill(); g.globalAlpha = 1;
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(16, h * 0.965, w - 32, 4); g.fillStyle = RED; g.fillRect(16, h * 0.965, (w - 32) * 0.6, 4);
  };
  const slab = new T.ExtrudeGeometry(rounded(2.2, 4.5, 0.32), { depth: 0.16, bevelEnabled: false, curveSegments: 6 }); slab.translate(0, 0, -0.17);
  const glass = new T.ShapeGeometry(rounded(2.04, 4.34, 0.26), 6), gp = glass.attributes.position, gu = glass.attributes.uv;
  for (let i = 0; i < gp.count; i++) gu.setXY(i, gp.getX(i) / 2.04 + 0.5, gp.getY(i) / 4.34 + 0.5);
  const feeds = ['film-water', 'boom', 'film-rain', 'yt-first', 'lillie-watercolor', 'yt-keywords', 'double-exposure', 'yt-record'].map(n => n === 'boom' ? 'film-falling' : n);
  const phones = []; 
  for (let i = 0; i < 34; i++) { const right = i % 3 !== 0, a = right ? -1.15 + rnd() * 1.4 : Math.PI + 0.35 + rnd() * 0.75, r = 4.1 + rnd() * 3.4, x = Math.cos(a) * r, y = Math.sin(a) * r * 0.85; phones.push({ at: [x, y, -91 - i * 1.22], turn: [y * 0.05, -x * 0.09, rnd() * 0.3 - 0.15] }); }
  many(post, slab, solid('#18222a', { shininess: 80 }), phones);
  feeds.forEach((n, k) => many(post, glass, flat('#ffffff', { map: photo(n, 256, 545, app) }), phones.filter((_, i) => i % feeds.length === k)));
  const marks = [drawn(128, 128, g => heart(g, 64, 66, 42, RED)), drawn(128, 128, g => { g.fillStyle = '#1b7f9c'; pill(g, 12, 20, 104, 68, 26); g.fill(); g.beginPath(); g.moveTo(34, 80); g.lineTo(32, 112); g.lineTo(64, 84); g.fill(); g.fillStyle = '#fff'; for (const x of [40, 64, 88]) { g.beginPath(); g.arc(x, 54, 8, 0, 7); g.fill(); } }), drawn(128, 128, g => { g.fillStyle = '#103341'; g.beginPath(); g.moveTo(10, 64); g.quadraticCurveTo(64, 8, 118, 64); g.quadraticCurveTo(64, 120, 10, 64); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 22, 0, 7); g.fill(); g.fillStyle = '#103341'; g.beginPath(); g.arc(64, 64, 11, 0, 7); g.fill(); })];
  const reactions = marks.map((map, k) => { const n = k ? 26 : 46, home = Array.from({ length: n }, () => [rnd() * 15 - 7.5, rnd() * 13, -88 - rnd() * 46, 0.5 + rnd()]), g = new T.BufferGeometry(), at = new Float32Array(n * 3); g.setAttribute('position', new T.BufferAttribute(at, 3)); const m = new T.Points(g, new T.PointsMaterial({ map, size: 0.62, transparent: true, alphaTest: 0.2, depthWrite: false })); m.frustumCulled = false; post.add(m); return { home, at, g }; });

  /* 4. GROW IT: a chart you climb, with the audience below */
  const grow = new T.Group(); scene.add(grow);
  const line = new T.CatmullRomCurve3([V(0, 0.5, -134), V(1.6, 1.5, -140), V(0.4, 3.0, -146), V(2.4, 5.2, -152), V(1.2, 7.0, -158), V(2.6, 10.6, -165), V(1.4, 13.2, -172), V(1.4, 17.4, -181), V(0, 19, -194)]);
  const ribbon = new T.TubeGeometry(line, 260, 0.07, 8); add(grow, ribbon, flat(RED, { fog: false }));
  const bars = [[], []]; for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { const z = -136 - i * 1.75, h = 0.8 + Math.pow(i / 25, 1.6) * 14 * (0.75 + rnd() * 0.4); bars[(i + (s > 0 ? 1 : 0)) % 2].push({ at: [s * (5.2 + rnd() * 0.6), h / 2 - 4, z], size: [2.1, h, 1.15] }); }
  many(grow, box, solid('#eef5f5'), bars[0]); many(grow, box, solid('#4fa3bd'), bars[1]);
  const PEOPLE = 2600, crowd = new Float32Array(PEOPLE * 3), tint = new Float32Array(PEOPLE * 3), warm = [new T.Color('#ffffff'), new T.Color('#ffd9a8'), new T.Color('#a5dcee')];
  for (let i = 0; i < PEOPLE; i++) { crowd.set([(rnd() - 0.5) * 90, -4 + rnd() * 0.4, -134 - rnd() * 75], i * 3); const c = warm[i % 3]; tint.set([c.r, c.g, c.b], i * 3); }
  const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.BufferAttribute(crowd, 3)); cg.setAttribute('color', new T.BufferAttribute(tint, 3));
  const dot = drawn(64, 64, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill(); });
  grow.add(new T.Points(cg, new T.PointsMaterial({ map: dot, size: 0.34, vertexColors: true, transparent: true, alphaTest: 0.3, depthWrite: false })));

  // The YouTube Play Button award: a silver plaque that turns as you pass it
  const award = new T.Group(); award.position.set(-1.8, 9.2, -163); grow.add(award);
  const silver = solid('#a3b1ba', { shininess: 120, specular: '#ffffff', fog: false }), plaque = new T.ExtrudeGeometry(rounded(5.4, 3.8, 0.9), { depth: 0.35, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 4, curveSegments: 10 }); plaque.translate(0, 0, -0.17); add(award, plaque, silver);
  const play = new T.Shape(); play.moveTo(-0.65, 0.95); play.lineTo(1.05, 0); play.lineTo(-0.65, -0.95); play.closePath();
  add(award, new T.ExtrudeGeometry(play, { depth: 0.2, bevelEnabled: false }), flat('#0a1117', { fog: false }), 0, 0, 0.3);

  /* 5. WATCH IT: the big screen */
  const screen = new T.Group(); screen.position.set(0, 19, -196); grow.add(screen);
  add(screen, new T.BoxGeometry(25, 10.9, 0.3), flat('#091016', { fog: false }), 0, 0, -0.2);
  add(screen, new T.PlaneGeometry(24.2, 10), flat('#ffffff', { map: photo('film-falling', 1211, 500), fog: false }));

  /* THE RED LIGHT that leads the way */
  const halo = drawn(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 6, 64, 64, 64); r.addColorStop(0, 'rgba(255,65,52,.75)'); r.addColorStop(0.35, 'rgba(255,65,52,.28)'); r.addColorStop(1, 'rgba(255,65,52,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const light = new T.Group(); scene.add(light); const ball = add(light, new T.SphereGeometry(0.17, 24, 16), flat(RED, { fog: false }));
  const glow = new T.Sprite(new T.SpriteMaterial({ map: halo, transparent: true, depthWrite: false, fog: false })); light.add(glow);

  /* ONE MOMENT OF THE JOURNEY. p is 0 to 1, time is in seconds */
  function between(p, col, route) { // a smooth curve through the numbers in the route table
    let i = 0; while (i < route.length - 2 && p > route[i + 1][0]) i++;
    const a = route[i], b = route[i + 1], h = b[0] - a[0], t = clamp((p - a[0]) / h);
    const slope = k => { const l = route[Math.max(0, k - 1)], r = route[Math.min(route.length - 1, k + 1)], m = route[k]; if ((m[col] - l[col]) * (r[col] - m[col]) <= 0) return 0; return (r[col] - l[col]) / (r[0] - l[0]); };
    const s = Math.min(3 * Math.abs((b[col] - a[col]) / h), Math.abs(slope(i))) * Math.sign(slope(i)), e = Math.min(3 * Math.abs((b[col] - a[col]) / h), Math.abs(slope(i + 1))) * Math.sign(slope(i + 1)), t2 = t * t, t3 = t2 * t;
    return a[col] * (2 * t3 - 3 * t2 + 1) + s * h * (t3 - 2 * t2 + t) + b[col] * (3 * t2 - 2 * t3) + e * h * (t3 - t2);
  }
  const skills = [...document.querySelectorAll('.parts li')], spot = V(0, 0, 0);
  const air = new T.Color(), other = new T.Color(), lead = V(0, 0, 0), next = V(0, 0, 0);
  const words = [...document.querySelectorAll('.words > div')], frame = document.querySelector('.frame'), hint = document.querySelector('.hint');
  let tall = false, wide = 1, high = 1;
  function show(p, time) {
    const way = tall ? upright : route, on = col => between(p, col, way), z = on(3);
    // on squarer screens, stand further back so the whole camera fits
    const back = tall ? 1 : 1 + Math.max(0, 1.6 / eye.aspect - 1) * mix(1, 0.6, ease(p, 0.05, 0.11)) * (1 - ease(p, 0.18, 0.235));
    eye.position.set(on(1), on(2), z).multiplyScalar(back); eye.lookAt(on(4) / back, on(5), on(6));
    eye.rotation.z += Math.sin(time * 0.4) * 0.006 * (1 - ease(p, 0.89, 0.95));
    // move the picture down a little to leave room for the words at the top
    const drop = (tall ? 0.05 : 0.1) * (ease(p, 0.05, 0.1) - ease(p, 0.2, 0.25)) + (tall ? 0.06 : 0.13) * (ease(p, 0.35, 0.4) - 0.6 * ease(p, 0.7, 0.77) - 0.4 * ease(p, 0.84, 0.88));
    eye.setViewOffset(wide, high, 0, -drop * high, wide, high);

    let m = 0; while (m < moods.length - 2 && p > moods[m + 1][0]) m++;
    air.set(moods[m][1]).lerp(other.set(moods[m + 1][1]), clamp((p - moods[m][0]) / (moods[m + 1][0] - moods[m][0])));
    scene.fog.color.copy(air); scene.background.copy(air); scene.fog.far = mix(62, 78, ease(p, 0.73, 0.82));
    film.visible = z > -6; body.visible = z > 3 && p < 0.23; edit.visible = z < 3 && p < 0.61; post.visible = z < -34 && z > -140; grow.visible = z < -92;

    // the lens comes apart, then the aperture opens as you come close
    const apart = ease(p, 0.05, 0.11); for (const g of parts) g.position.z = g.slide * apart; body.position.z = -2.6 * apart;
    const open = mix(0.16, 1.5, ease(p, 0.245, 0.293)); blades.forEach(b => { b.position.set(open + 0.65, 0.25, 0); });
    gleam.material.opacity = 0.9 * (1 - ease(p, 0.2, 0.24));

    // where the red light is: on the camera, then the playhead, then among the phones, then up the chart
    const grown = clamp(ease(p, 0.72, 0.9)), blink = p < 0.18 && Math.sin(time * 4) < -0.3 ? 0.35 : 1;
    lead.set(1.75, 1.72, -2 + body.position.z).lerp(next.set(0, 0, Math.min(-3, z - 5)), ease(p, 0.18, 0.235));
    if (p > 0.25) lead.set(0, mix(0, 1.05, ease(p, 0.318, 0.372)), Math.min(-3, z - mix(5, 9, ease(p, 0.282, 0.354))));
    if (p > 0.52) lead.lerp(next.set(Math.sin(z * 0.16) * 1.5, 0.3 + Math.sin(z * 0.23) * 0.8, z - 9), ease(p, 0.52, 0.59));
    line.getPoint(grown, next); if (p > 0.68) lead.lerp(next, ease(p, 0.68, 0.745));
    light.position.copy(lead); light.visible = p < 0.94;
    glow.scale.setScalar(1.9 * (1 + 0.12 * Math.sin(time * 5)) * blink); ball.scale.setScalar(p < 0.18 ? 0.8 : 1);
    const tail = Math.floor(ease(p, 0.855, 0.91) * 245); ribbon.setDrawRange(tail * 48, p < 0.745 ? 0 : (Math.floor(grown * 260) - tail) * 48);
    const power = ease(p, 0.835, 0.87); screen.visible = power > 0; screen.scale.set(ease(p, 0.83, 0.85), Math.max(0.01, power), 1); // the screen switches on

    award.scale.setScalar(ease(p, 0.755, 0.79)); award.visible = p > 0.755 && p < 0.87; award.rotation.set(-0.05, Math.sin(time * 0.9) * 0.35 - 0.1, 0);

    if (edit.visible) {
      edit.position.y = -16 * ease(p, 0.515, 0.61); // the timeline falls away
      playhead.position.z = needle.position.z = lead.z; needle.position.y = 0.05; playhead.visible = needle.visible = p > 0.28 && p < 0.53;
      const first = Math.floor((A - z) / 0.8) - 4;
      for (let i = 0; i < WAVES; i++) { const n = first + i, zz = A - n * 0.8, near = Math.exp(-((zz - lead.z) ** 2) / 14), h = loud(n) * (0.55 + near * (0.7 + 0.35 * Math.sin(time * 9 + n))); dummy.position.set(5.6, -1.1, zz); dummy.rotation.set(0, 0, 0); dummy.scale.set(n < 0 || zz < B ? 0 : h * 1.5, 0.16, 0.42); dummy.updateMatrix(); wave.setMatrixAt(i, dummy.matrix); }
      wave.instanceMatrix.needsUpdate = true;
    }
    if (post.visible) for (const r of reactions) { r.home.forEach((q, i) => { r.at[i * 3] = q[0] + Math.sin(time * q[3] + i) * 0.35; r.at[i * 3 + 1] = -6.5 + (q[1] + time * 0.9 * q[3]) % 13; r.at[i * 3 + 2] = q[2]; }); r.g.attributes.position.needsUpdate = true; }
    renderer.render(scene, eye);

    // names of the lens parts: each one is pinned to its part, on alternate sides
    const named = Math.min(ease(p, 0.09, 0.12), 1 - ease(p, 0.18, 0.205));
    skills.forEach((li, i) => {
      const [part, r, depth, x0 = 0, y0 = 0] = pins[i], side = i % 2 ? -1 : 1, reach = tall ? 14 : [34, 60, 56, 30, 34, 34, 56][i];
      li.style.opacity = named; if (!named) return;
      if (tall) spot.set(side * r, y0, depth); else spot.set(x0, side * r, depth);
      spot.z += part.position.z; spot.project(eye);
      const x = (spot.x + 1) / 2 * wide, y = (1 - spot.y) / 2 * high;
      li.className = tall ? (side > 0 ? 'to-right' : 'to-left') : (side > 0 ? 'up' : 'down');
      li.style.setProperty('--reach', reach * named + 'px'); li.style.transform = `translate(${x}px, ${y}px)`;
    });

    // text over the picture
    for (const w of words) {
      const a = +w.dataset.from, b = +w.dataset.to, o = Math.min(ease(p, a, a + 0.025), 1 - ease(p, b - 0.025, b));
      w.style.opacity = o; w.style.transform = `translateY(${(1 - o) * (p < (a + b) / 2 ? 30 : -30)}px)`;
      const link = w.querySelector('a'); if (link) { link.style.pointerEvents = o > 0.5 ? 'auto' : 'none'; link.tabIndex = o > 0.5 ? 0 : -1; }
    }
    hint.style.opacity = 1 - ease(p, 0.02, 0.05);
    frame.style.opacity = ease(p, 0.937, 0.973);
    stage.classList.toggle('pale', p > 0.575 && p < 0.815);
  }

  // Keep it smooth: if frames take too long, draw with fewer pixels
  let sharp = Math.min(1.5, devicePixelRatio || 1), slow = 0, seen = 0;
  function size() { const w = stage.clientWidth, h = stage.clientHeight; tall = w / h < 0.85; wide = w; high = h; renderer.setPixelRatio(sharp); renderer.setSize(w, h, false); eye.aspect = w / h; eye.fov = tall ? 64 : 50; eye.updateProjectionMatrix(); }
  const goal = () => clamp(-track.getBoundingClientRect().top / (track.offsetHeight - innerHeight));
  let at = goal(), last = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden || track.getBoundingClientRect().bottom <= 0) { last = 0; return; }
    const dt = last ? Math.min(100, now - last) : 16;
    if (last) { slow += now - last; if (++seen === 40) { if (slow / 40 > 30 && sharp > 0.6) { sharp = Math.max(0.6, sharp * 0.75); size(); } slow = seen = 0; } }
    last = now; at += (goal() - at) * (1 - Math.exp(-dt / 130));
    show(at, now / 1000);
  }
  addEventListener('resize', size);
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('moving'));
  size(); requestAnimationFrame(tick);
  window.journeyTo = show; // for testing: journeyTo(0.5, 0) shows the halfway point
}
}
