/* THE JOURNEY: a video's life, from the camera to the audience, then your work, in 3D.
   Built with Three.js (three.min.js). The fog and film look are in cinema.js.
   Scrolling moves you along the route:

     0 to 1:  film it, cut it, post it, grow it, watch it
     1 to 2.3: one stop for each project, then the contact scene (2.3 is END below)

   Things that are fun to change:
   - route   where the camera is at each point of the journey
   - upright the same for the lens on phones
   - moods   the color of the air and the light at each point
   - STOPS   where each project appears between 1 and END, and SIDES if it is on the right (1), the left (-1) or straight ahead (0)
   - FILM    how long the recording clock says the journey is
   - .moving #top { height } in style.css sets how long the journey is */
{
const RED = '#ff4134';
const route = [ // point of the journey, camera position x y z, where it looks x y z
  [0.00,   6.2,  2.2,   11.6,  -4.3, -1.0,    0],
  [0.045,  7.2,  2.6,   12.2,  -3.6, -0.8,    0],
  [0.11,  15.9,  6.1,   15.4,   0.0,  0.3,  0.6],
  [0.18,  13.8,  5.5,   18.1,   0.0,  0.3,  0.6],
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
  [0.955,  0.0, 19.0, -186.0,   0.0, 19.0, -198],
  [1.00,   0.0, 19.0, -200.0,   0.0, 19.0, -214],
];
const upright = [ // on phones the lens is seen from above, so it fits a tall screen
  [0.00,   5.0,  4.0,   15.0,   0.0, -2.6,    0],
  [0.045,  4.5,  6.0,   17.0,   0.0, -2.0,    0],
  [0.11,   0.6, 25.0,   13.0,   0.0,  0.0,  1.4],
  [0.18,   0.6, 23.0,   16.0,   0.0,  0.0,  1.4],
  ...route.slice(4),
];
const FILM = 232; // seconds, the length of Der Ho Gayi
const END = 2.3, STOPS = [1.1, 1.25, 1.4, 1.67, 1.85, 2.0, 2.15, 2.285], SIDES = [1, -1, 1, 0, -1, 1, -1, 1], PLACES = [-240, -284, -328, -372, -466, -510, -554, -598], CABO = 3, DOOR = PLACES[CABO];
// The camera slows down in front of each project, then goes around it. Living in Cabo is different: you walk through its door, and leave through the sea arch.
const visits = tall => STOPS.flatMap((p, i) => {
  if (i === CABO) return [[1.515, 0, 19.2, DOOR + 16, 0, 19, DOOR], [1.562, 0.2, 19, DOOR + 10.5, 0, 19, DOOR - 4], [1.602, 0, 18.9, DOOR + 0.6, 0.4, 19, DOOR - 22], [1.635, -0.6, 19.4, DOOR - 6, tall ? 0.6 : 1.6, 19, DOOR - 30], [1.705, -1, 19.6, DOOR - 11, tall ? 0.8 : 1.8, 19, DOOR - 32], [1.768, 0, 18.4, DOOR - 58, 0, 18.8, DOOR - 78]];
  const z = PLACES[i], s = tall ? 0 : SIDES[i], far = tall ? 4 : 0, around = -6.5 * SIDES[i];
  const stop = [[p - 0.04, -s * 1.8, 19.5, z + 14.5 + far, -s * 3.6, 19, z], [p + 0.04, -s * 1.0, 19.2, z + 10.5 + far, -s * 3.6, 19, z]];
  return i === STOPS.length - 1 ? [[p - 0.04, -s * 2.5, 20.5, z + 19 + far, -s * 4, 19, z], [END, -s * 1.5, 19.8, z + 14 + far, -s * 4, 19, z]] : [...stop, [p + 0.078, around, 19.6, z - 1, around * 0.7, 19, z - 18]];
});
route.push(...visits(false)); upright.splice(4, upright.length, ...route.slice(4, 16), ...visits(true));
const moods = [ // point of the journey, air, sky above, light, strength of the light, height of the light
  [0.00,  '#0d161d', '#04080b', '#3f7f9c', 0.9, 0.25], [0.29,  '#0a1218', '#04080b', '#3f7f9c', 0.7, 0.2],
  [0.345, '#0c2732', '#040e14', '#2f93ad', 0.9, 0.12], [0.542, '#0c2732', '#040e14', '#2f93ad', 0.9, 0.12],
  [0.6,   '#1b3b4b', '#071119', '#7cc3dc', 0.9, 0.1],  [0.72,  '#1b3b4b', '#071119', '#7cc3dc', 0.9, 0.1],
  [0.785, '#7a4f4c', '#1d2436', '#ffb070', 1.0, 0.06], [0.865, '#50404e', '#141c2c', '#ff9f68', 0.8, 0.1],
  [0.93,  '#123140', '#06141b', '#a5dcee', 0.6, 0.5],  [1.02,  '#14485a', '#0a2c3a', '#a5dcee', 1.0, 1.4],
  [1.14,  '#14485a', '#0a2c3a', '#a5dcee', 1.0, 1.4],  [1.21,  '#8f4a4c', '#2c2347', '#ffb469', 0.9, 0.08],
  [1.29,  '#8f4a4c', '#2c2347', '#ffb469', 0.9, 0.08], [1.36,  '#1a1416', '#070506', '#d2382e', 0.8, 0.0],
  [1.44,  '#1a1416', '#070506', '#d2382e', 0.8, 0.0],  [1.50,  '#0e141a', '#05080b', '#3f7f9c', 0.5, 0.3],
  [1.592, '#0e141a', '#05080b', '#3f7f9c', 0.5, 0.3],  [1.612, '#b8685a', '#5a3b66', '#ffb676', 0.5, 0.06],
  [1.75,  '#b8685a', '#5a3b66', '#ffb676', 0.5, 0.06], [1.81,   '#2b2319', '#0b0805', '#ffd79a', 0.8, 0.7],
  [1.89,   '#2b2319', '#0b0805', '#ffd79a', 0.8, 0.7],  [1.96,   '#221a45', '#0a0718', '#8f6cff', 1.0, 0.1],
  [2.04,   '#221a45', '#0a0718', '#8f6cff', 1.0, 0.1],  [2.11,   '#3b525b', '#16252c', '#d5e6e4', 0.8, 0.3],
  [2.19,   '#3b525b', '#16252c', '#d5e6e4', 0.8, 0.3],  [2.25,   '#14232c', '#060c10', '#5fb0cc', 1.0, 0.1], [2.31,  '#14232c', '#060c10', '#5fb0cc', 1.0, 0.1],
];

const root = document.documentElement, stage = document.querySelector('.stage'), track = document.getElementById('top'), canvas = document.getElementById('scene');
let renderer = null;
if (window.THREE && window.cinema && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); } catch { renderer = null; }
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
  scene.fog = new T.Fog('#0c1218', 12, 62); 
  const sky = new T.HemisphereLight('#dfeaf0', '#1c2a33', 0.5), key = new T.DirectionalLight('#ffffff', 0.6), rim = new T.DirectionalLight('#ffffff', 0.85);
  key.position.set(5, 8, 9); rim.position.set(-6, 5, -9); scene.add(sky, key, rim);
  const flat = (color, more) => new T.MeshBasicMaterial({ color, ...more }), solid = (color, more) => new T.MeshPhongMaterial({ color, shininess: 45, specular: '#3c4850', ...more });
  const add = (parent, geometry, material, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geometry, material); m.position.set(x, y, z); parent.add(m); return m; };
  function drawn(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
  function lettered(w, h, draw) { const t = drawn(w, h, draw); document.fonts?.load('800 100px "Big Shoulders Display"').then(() => { draw(t.image.getContext('2d'), w, h); t.needsUpdate = true; }); return t; } // drawn again when the headline font has arrived
  const poster = size => `800 ${size}px "Big Shoulders Display", "Arial Narrow", sans-serif`;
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
      t.needsUpdate = true; renderer.initTexture(t); // send it to the graphics card now, not in the middle of the journey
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
  add(edit, new T.PlaneGeometry(16, B - A < 0 ? A - B : 1), flat('#081a22'), 0, -1.32, (A + B) / 2).rotation.x = -Math.PI / 2;
  const lanes = [[-5.4, 2.6, ['#4f9db8', '#2c6f88']], [-2.5, 2.6, ['#9db3b8', '#6f888f']], [2.5, 2.6, ['#c9573f', '#94362a']]];
  for (const [x, w, tones] of lanes) {
    const by = tones.map(() => []);
    for (let z = A; z > B;) { const l = 2.5 + rnd() * 6; by[Math.floor(rnd() * 2)].push({ at: [x, -1.15, z - l / 2], size: [w, 0.3, l - 0.22] }); z -= l; }
    by.forEach((places, i) => many(edit, box, solid(tones[i]), places));
  }
  const ruler = []; for (let z = A, i = 0; z > B; z -= 0.8, i++) ruler.push({ at: [0, -1.29, z], size: [i % 5 ? 0.5 : 1.3, 0.02, 0.05] }); many(edit, box, flat('#8fb5c2'), ruler);
  const WAVES = 100, wave = many(edit, box, flat('#4fb79b'), Array.from({ length: WAVES }, () => ({ at: [0, 0, 0] })));
  const loud = i => 0.25 + Math.abs(Math.sin(i * 0.31) * Math.sin(i * 0.083 + 1) + 0.35 * Math.sin(i * 1.7)) * 1.5;
  // Real frames from your work stand beside the tracks
  const shots = [['film-forest', -1], ['double-exposure', 1], ['film-rain', -1], ['travel-guide', 1], ['film-water', -1], ['lillie-watercolor', 1], ['film-falling', -1], ['vanlife-banner', 1]];
  shots.forEach(([name, side], i) => {
    const g = new T.Group(); g.position.set(side * (side < 0 ? 6.6 : 7.2), side < 0 ? 2.5 : 1.3, A - 9 - i * 8.6); g.rotation.y = -side * 0.52; edit.add(g);
    add(g, new T.BoxGeometry(7.1, 4.1, 0.12), flat('#8fa1a7'), 0, 0, -0.08); add(g, new T.PlaneGeometry(6.85, 3.85), flat('#c6d0d3', { map: photo(name, 640, 360) }));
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
  const feeds = ['film-water', 'film-falling', 'film-rain', 'travel-guide', 'lillie-watercolor', 'film-forest', 'double-exposure', 'vanlife-banner'];
  const phones = []; 
  for (let i = 0; i < 34; i++) { const right = i % 3 !== 0, a = right ? -1.15 + rnd() * 1.4 : Math.PI + 0.35 + rnd() * 0.75, r = 4.1 + rnd() * 3.4, x = Math.cos(a) * r, y = Math.sin(a) * r * 0.85; phones.push({ at: [x, y, -91 - i * 1.22], turn: [y * 0.05, -x * 0.09, rnd() * 0.3 - 0.15] }); }
  many(post, slab, solid('#18222a', { shininess: 80 }), phones);
  const faces = feeds.map((n, k) => many(post, glass, new T.MeshBasicMaterial({ map: photo(n, 256, 545, app), color: '#c2ccd0' }), phones.filter((_, i) => i % feeds.length === k)));
  const shade = new T.Color(), dot3 = V(0, 0, 0); faces.forEach((m, k) => { m.home = phones.filter((_, i) => i % feeds.length === k).map(q => q.at); m.home.forEach((_, i) => m.setColorAt(i, shade.setScalar(0.2))); });
  const marks = [drawn(128, 128, g => heart(g, 64, 66, 42, RED)), drawn(128, 128, g => { g.fillStyle = '#1b7f9c'; pill(g, 12, 20, 104, 68, 26); g.fill(); g.beginPath(); g.moveTo(34, 80); g.lineTo(32, 112); g.lineTo(64, 84); g.fill(); g.fillStyle = '#fff'; for (const x of [40, 64, 88]) { g.beginPath(); g.arc(x, 54, 8, 0, 7); g.fill(); } }), drawn(128, 128, g => { g.fillStyle = '#103341'; g.beginPath(); g.moveTo(10, 64); g.quadraticCurveTo(64, 8, 118, 64); g.quadraticCurveTo(64, 120, 10, 64); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 22, 0, 7); g.fill(); g.fillStyle = '#103341'; g.beginPath(); g.arc(64, 64, 11, 0, 7); g.fill(); })];
  const reactions = marks.map((map, k) => { const n = k ? 26 : 46, home = Array.from({ length: n }, () => [rnd() * 15 - 7.5, rnd() * 13, -88 - rnd() * 46, 0.5 + rnd()]), g = new T.BufferGeometry(), at = new Float32Array(n * 3); g.setAttribute('position', new T.BufferAttribute(at, 3)); const m = new T.Points(g, new T.PointsMaterial({ map, size: 0.62, transparent: true, alphaTest: 0.2, depthWrite: false })); m.frustumCulled = false; post.add(m); return { home, at, g }; });

  /* 4. GROW IT: a chart you climb, with the audience below */
  const grow = new T.Group(); scene.add(grow);
  const line = new T.CatmullRomCurve3([V(0, 0.5, -134), V(1.6, 1.5, -140), V(0.4, 3.0, -146), V(2.4, 5.2, -152), V(1.2, 7.0, -158), V(2.6, 10.6, -165), V(1.4, 13.2, -172), V(1.4, 17.4, -181), V(0, 19, -194)]);
  const ribbon = new T.TubeGeometry(line, 260, 0.07, 8); add(grow, ribbon, flat(RED, { fog: false }));
  const bars = [[], []]; for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { const z = -136 - i * 1.75, h = 0.8 + Math.pow(i / 25, 1.6) * 14 * (0.75 + rnd() * 0.4); bars[(i + (s > 0 ? 1 : 0)) % 2].push({ at: [s * (5.2 + rnd() * 0.6), h / 2 - 4, z], size: [2.1, h, 1.15] }); }
  many(grow, box, solid('#6f6470', { specular: '#000000' }), bars[0]); many(grow, box, solid('#42455c', { specular: '#000000' }), bars[1]);
  const PEOPLE = 2600, crowd = new Float32Array(PEOPLE * 3), tint = new Float32Array(PEOPLE * 3), warm = [new T.Color('#ffffff'), new T.Color('#ffd9a8'), new T.Color('#a5dcee')];
  for (let i = 0; i < PEOPLE; i++) { crowd.set([(rnd() - 0.5) * 90, -4 + rnd() * 0.4, -134 - rnd() * 75], i * 3); const c = warm[i % 3]; tint.set([c.r, c.g, c.b], i * 3); }
  const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.BufferAttribute(crowd, 3)); cg.setAttribute('color', new T.BufferAttribute(tint, 3));
  const dot = drawn(64, 64, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill(); });
  grow.add(new T.Points(cg, new T.PointsMaterial({ map: dot, size: 0.34, vertexColors: true, transparent: true, alphaTest: 0.3, depthWrite: false })));

  // The YouTube Play Button award: a silver plaque that turns as you pass it
  const award = new T.Group(); award.position.set(-1.8, 9.2, -163); grow.add(award);
  const silver = solid('#87949c', { shininess: 120, specular: '#8c8c8c', fog: false }), plaque = new T.ExtrudeGeometry(rounded(5.4, 3.8, 0.9), { depth: 0.35, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 4, curveSegments: 10 }); plaque.translate(0, 0, -0.17); add(award, plaque, silver);
  const play = new T.Shape(); play.moveTo(-0.65, 0.95); play.lineTo(1.05, 0); play.lineTo(-0.65, -0.95); play.closePath();
  add(award, new T.ExtrudeGeometry(play, { depth: 0.2, bevelEnabled: false }), flat('#0a1117', { fog: false }), 0, 0, 0.3);

  /* 5. WATCH IT: the big screen */
  const bigPicture = new T.MeshBasicMaterial({ map: photo('film-falling', 1211, 500), fog: false, transparent: true, color: '#c3d0d5' });
  const screen = new T.Group(); screen.position.set(0, 19, -196); grow.add(screen);
  add(screen, new T.BoxGeometry(25, 10.9, 0.3), flat('#091016', { fog: false }), 0, 0, -0.2);
  add(screen, new T.PlaneGeometry(24.2, 10), bigPicture);

  /* 6. THE WORK: every project has its own place in the fog. Its words are in index.html. */
  const stops = PLACES.map((z, i) => { const g = new T.Group(); g.position.set(0, 19, z); scene.add(g); return g; });
  const rays = (parent, color, n, h, spread, x, y, z) => { // shafts of light
    const map = drawn(64, 256, (g, w, h2) => { const l = g.createLinearGradient(0, 0, 0, h2); l.addColorStop(0, 'rgba(255,255,255,.8)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h2); g.globalCompositeOperation = 'destination-in'; const m = g.createLinearGradient(0, 0, w, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.5, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, w, h2); });
    return Array.from({ length: n }, (_, i) => { const m = add(parent, new T.PlaneGeometry(1.2 + rnd() * 2, h), flat(color, { map, transparent: true, opacity: 0.2, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide }), x + (i - (n - 1) / 2) * spread, y, z - i % 3); m.rotation.z = (i - (n - 1) / 2) * 0.07; return m; });
  };
  const pane = (parent, name, w, h, x, y, z, turn = 0, tone = '#e8eeee') => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = turn; parent.add(g); add(g, new T.BoxGeometry(w + 0.14, h + 0.14, 0.1), solid('#0b1116'), 0, 0, -0.07); add(g, new T.PlaneGeometry(w, h), flat(tone, { map: photo(name, Math.round(512 * Math.min(2, w / 4)), Math.round(512 * Math.min(2, w / 4) * h / w)) })); g.home = g.position.clone(); return g; };

  // Der Ho Gayi: frames of the film sinking through deep water
  const deep = [pane(stops[0], 'film-falling', 8, 3.3, 0, 0.6, -1.5), pane(stops[0], 'film-water', 3.7, 2.05, -2.6, -2, 1.4, 0.25), pane(stops[0], 'film-rain', 3.7, 2.05, 2.4, -2.3, 0.6, -0.2), pane(stops[0], 'film-forest', 3.2, 1.8, 3, 3.1, -4, -0.2)];
  const shafts = rays(stops[0], '#a5dcee', 7, 17, 2.6, 0, 4, -4);

  // Chill Vibes: a sunset over the hills of Kathmandu, with prayer flags
  const dusk = [], late = color => { const m = flat(color, { fog: false, transparent: true, side: T.DoubleSide }); dusk.push(m); return m; };
  add(stops[1], new T.CircleGeometry(4.6, 64), late('#f5a862'), -4, 1.8, -30);
  [[-26, '#a8586a', 4, 0.9], [-19, '#6e3c5e', 3, 1.3], [-12, '#3b2545', 2, 1.1]].forEach(([z, color, high, rough], k) => { const s = new T.Shape(); s.moveTo(-60, -70); for (let x = -60; x <= 60; x += 1.5) s.lineTo(x, -4.6 + high * (0.5 + 0.5 * Math.sin(x * 0.13 + k * 2)) + rough * Math.sin(x * 0.41 + k) * 0.5); s.lineTo(60, -70); add(stops[1], new T.ShapeGeometry(s), late(color), 0, 0, z); });
  many(stops[1], new T.BoxGeometry(1, 1, 1), late('#2a1b36'), Array.from({ length: 110 }, () => { const h = 0.5 + rnd() * 1.6; return { at: [rnd() * 60 - 30, -9.7 + h / 2, -8 - rnd() * 3], size: [0.5 + rnd() * 0.9, h + 12, 0.6] }; }));
  many(stops[1], new T.PlaneGeometry(0.1, 0.13), late('#ffd08a'), Array.from({ length: 130 }, () => ({ at: [rnd() * 44 - 22, -5.4 + rnd() * 1.1, -7.4] })));
  pane(stops[1], 'chill-vibes', 7.4, 4.15, 0, 0.3, 0); for (const x of [-2.6, 2.6]) add(stops[1], new T.BoxGeometry(0.16, 9, 0.16), solid('#1c1420'), x, -5.6, -0.25);
  const flagTones = ['#3f7fd0', '#f4f4ee', '#d8453a', '#3f9a5c', '#f0c23c'], flags = [];
  for (const [x0, y0, z0, x1, y1, z1] of [[-9, 6, -3, 5, 3.4, 3.5], [9.5, 6.4, -4, -4.6, 2.8, -1]]) for (let i = 1; i < 20; i++) { const t = i / 20, m = add(stops[1], new T.PlaneGeometry(0.52, 0.52), flat(flagTones[i % 5], { side: T.DoubleSide }), mix(x0, x1, t), mix(y0, y1, t) - Math.sin(t * Math.PI) * 1.7, mix(z0, z1, t)); m.phase = i; flags.push(m); }

  // Aaron Cuha: videos people click. A pointer presses a big red play button, and every click sends out a wave.
  const press = new T.Group(), hand = new T.Group(); stops[2].add(press, hand); press.rotation.set(0.12, -0.32, 0);
  const lift = (shape, depth, bevel) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 14 });
  add(press, lift(rounded(7.4, 5.2, 1.5), 0.3, 0.14), solid('#1b1f24', { shininess: 80 }), 0, 0, -0.9);
  const cap = new T.Group(); press.add(cap); add(cap, lift(rounded(6.4, 4.2, 1.15), 0.7, 0.26), new T.MeshPhongMaterial({ color: '#ff3226', emissive: '#7a0d08', shininess: 90, specular: '#ff9a8a' }), 0, 0, -0.4);
  const triangle = new T.Shape(); triangle.moveTo(-0.85, 1.2); triangle.lineTo(1.3, 0); triangle.lineTo(-0.85, -1.2); triangle.closePath(); add(cap, lift(triangle, 0.12, 0.06), flat('#ffffff', { fog: false }), 0, 0, 0.56);
  const arrow = new T.Shape(); [[0, 0], [0, -2.5], [0.58, -1.98], [0.98, -2.86], [1.4, -2.67], [1.02, -1.82], [1.8, -1.8]].forEach(([x, y], k) => k ? arrow.lineTo(x, y) : arrow.moveTo(x, y)); arrow.closePath();
  add(hand, lift(arrow, 0.16, 0.1), flat('#0c0f12', { fog: false }), 0, 0, -0.08); add(hand, lift(arrow, 0.2, 0.01), flat('#ffffff', { fog: false }), 0, 0, 0.1); hand.scale.setScalar(0.95);
  const waves = [0, 1, 2].map(() => add(press, new T.TorusGeometry(1, 0.012, 8, 100), flat(RED, { fog: false, transparent: true, depthWrite: false }), 0, 0, -0.7)); stops[2].scale.setScalar(0.88);

  // Living in Cabo: a front door alone in the dark. The red light rings the bell, the door opens,
  // and you walk through it to a sunset, a house on the cliff with its lights on, and out through the sea arch.
  const cabo = stops[CABO], beyond = new T.Group(), distance = new T.Group(), BELL = V(2.42, 18.7, DOOR + 0.42), DOORS = { w: 3.8, h: 6.8 };
  cabo.add(beyond); beyond.add(distance);
  const wood = solid('#c9a679', { specular: '#2a1d10' }), teal = solid('#12a39a', { shininess: 70 }), brass = solid('#e0a94a', { shininess: 120, specular: '#fff0c0' });
  for (const x of [-1, 1]) add(cabo, new T.BoxGeometry(0.42, DOORS.h + 0.42, 0.6), wood, x * (DOORS.w / 2 + 0.21), 0.21, 0);
  add(cabo, new T.BoxGeometry(DOORS.w + 1.3, 0.46, 0.75), wood, 0, DOORS.h / 2 + 0.23, 0);
  add(cabo, new T.BoxGeometry(DOORS.w + 1.6, 0.24, 3), solid('#3a4148'), 0, -DOORS.h / 2 - 0.12, 1.1);
  add(cabo, new T.BoxGeometry(0.34, 0.6, 0.1), brass, 2.42, -0.3, 0.32);
  const leaf = new T.Group(); leaf.position.set(-DOORS.w / 2 + 0.03, 0, 0); cabo.add(leaf);
  add(leaf, new T.BoxGeometry(DOORS.w - 0.1, DOORS.h - 0.08, 0.16), teal, DOORS.w / 2 - 0.03, 0, 0);
  for (const x of [0.28, 0.72]) for (const [y, h] of [[1.95, 2.1], [-0.35, 1.9], [-2.3, 1.4]]) for (const side of [-1, 1]) add(leaf, new T.BoxGeometry(1.35, h, 0.08), teal, DOORS.w * x - 0.03, y, side * 0.1).scale.z = 0.8;
  for (const side of [-1, 1]) add(leaf, new T.SphereGeometry(0.15, 20, 14), brass, DOORS.w - 0.4, -0.9, side * 0.26);
  const welcome = add(cabo, new T.PlaneGeometry(7, 9), flat('#ffb676', { map: drawn(128, 128, (g, w) => { const r = g.createRadialGradient(64, 0, 4, 64, 0, 120); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }), 0, -DOORS.h / 2 + 0.02, 4.6); welcome.rotation.x = -Math.PI / 2;

  // the sky and the sea stay as far away as a real horizon
  const paint = (w, h, stops) => drawn(w, h, g => { const l = g.createLinearGradient(0, 0, 0, h); stops.forEach(([t, c]) => l.addColorStop(t, c)); g.fillStyle = l; g.fillRect(0, 0, w, h); });
  const evening = drawn(1024, 512, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, 0, h); [[0, '#2f2a5e'], [0.4, '#7d4a7c'], [0.68, '#d9705f'], [0.88, '#f7a259'], [1, '#ffcf85']].forEach(([t, c]) => l.addColorStop(t, c)); g.fillStyle = l; g.fillRect(0, 0, w, h);
    const r = g.createRadialGradient(w / 2, h * 0.96, 8, w / 2, h * 0.96, 230); r.addColorStop(0, 'rgba(255,240,190,.9)'); r.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { const x = rnd() * w, y = h * (0.2 + rnd() * 0.6), a = 50 + rnd() * 170, c = g.createRadialGradient(0, 0, 0, 0, 0, a); c.addColorStop(0, `rgba(255,${Math.round(130 + y / h * 80)},${Math.round(120 + rnd() * 40)},.24)`); c.addColorStop(1, 'rgba(255,150,120,0)'); g.save(); g.translate(x, y); g.scale(1, 0.07 + rnd() * 0.06); g.fillStyle = c; g.fillRect(-a, -a, a * 2, a * 2); g.restore(); }
  });
  const faraway = [flat('#ffffff', { map: evening }), flat('#fff0c4'), flat('#ffffff', { map: paint(16, 512, [[0, '#ffc27c'], [0.06, '#e58a62'], [0.3, '#7b5674'], [0.65, '#2c4a68'], [1, '#143349']]) }), flat('#ffe2a8')]; faraway.forEach(m => { m.fog = false; m.transparent = true; });
  add(distance, new T.PlaneGeometry(300, 90), faraway[0], 0, 45 - 0.6, 0); add(distance, new T.CircleGeometry(6.4, 64), faraway[1], 0, 2, 0.5);
  const sea = add(distance, new T.PlaneGeometry(300, 124), faraway[2], 0, -4.4, 60); sea.rotation.x = -Math.PI / 2;
  const GLINTS = 520, glint = Array.from({ length: GLINTS }, () => { const d = Math.pow(rnd(), 1.6), z = -14 - d * 100; return [(rnd() + rnd() - 1) * (2.5 + d * 9), z, 0.5 + rnd() * 1.6 + d * 2, rnd() * TAU, 1 + rnd() * 2]; }), glitter = many(beyond, new T.PlaneGeometry(1, 1), faraway[3], glint.map(() => ({ at: [0, 0, 0] })));

  // El Arco, the sea arch at the end of the cape, built from boulders
  const rock = solid('#a0604a', { flatShading: true, shininess: 4, specular: '#000000' }), boulders = [];
  const boulder = (x, y, z, r, tall = 1) => boulders.push({ at: [x, y, z], turn: [rnd() * 6, rnd() * 6, rnd() * 6], size: [r, r * tall, r] });
  for (let i = 0; i <= 22; i++) { const a = i / 22 * Math.PI; for (let k = 0; k < 3; k++) boulder(Math.cos(a) * (8.6 + rnd() * 1.6), -4.6 + Math.sin(a) * (9.4 + rnd() * 1.6), -58 - k * 2.4 - rnd(), 2.1 + rnd() * 0.9); }
  for (let i = 0; i < 90; i++) { const x = 11 + rnd() * 34, top = 5 + (x - 11) * 0.42 + rnd() * 4; for (let y = -5; y < top; y += 4.4) boulder(x, y, -62 - rnd() * 12, 3 + rnd() * 1.6); if (i > 26) i += 1; }
  for (const [x, h] of [[-13, 7], [-18, 3.5], [-22, 5.5], [-30, 1.5]]) for (let y = -5; y < h; y += 1.7) boulder(x + rnd() * 1.4, y, -64 - rnd() * 3, 1.3 + (h - y) * 0.26 + rnd() * 0.5);
  many(beyond, new T.DodecahedronGeometry(1, 0), rock, boulders);

  // the house on the cliff, somebody is home
  const house = new T.Group(); beyond.add(house); const plaster = solid('#f0d9c0', { specular: '#000000' }), lamp = flat('#ffd79a', { fog: false });
  const rooms = [0, 1, 2].map(k => flat('#ffffff', { fog: false, map: drawn(310, 174, (g, w, h) => { // a warm room behind the glass
    const l = g.createRadialGradient(w * (0.3 + k * 0.2), 40, 6, w / 2, 60, 230); l.addColorStop(0, '#fff0c2'); l.addColorStop(0.35, '#f6b765'); l.addColorStop(1, '#9a5434'); g.fillStyle = l; g.fillRect(0, 0, w, h);
    g.fillStyle = '#6a3527'; if (k !== 1) { pill(g, 40 + k * 60, 112, 120, 40, 10); g.fill(); pill(g, 34 + k * 60, 126, 132, 30, 8); g.fill(); } else { g.fillRect(70, 118, 150, 7); g.fillRect(84, 118, 6, 42); g.fillRect(200, 118, 6, 42); for (const x of [104, 140, 176]) { pill(g, x, 100, 16, 50, 5); g.fill(); } }
    g.fillRect(w * (0.3 + k * 0.2) - 1, 0, 2, 30); g.fillStyle = '#fffbe6'; g.beginPath(); g.arc(w * (0.3 + k * 0.2), 36, 10, 0, 7); g.fill(); g.fillStyle = ['#2f7f86', '#d9583f', '#3a5a8c'][k]; g.fillRect(200 - k * 70, 44, 46, 32);
    g.fillStyle = '#3a2420'; for (const x of [0, w / 3 - 2, w * 2 / 3 - 2, w - 5]) g.fillRect(x, 0, 5, h); g.fillRect(0, 0, w, 5); }) }));
  for (const [c, r] of [[0, 0], [1, 0], [2, 0], [1, 1], [2, 1], [2, 2]]) add(house, new T.PlaneGeometry(3.1, 1.74), rooms[(c + r * 2) % 3], c * 3.5, r * 2.45 - 1.5, 0.02);
  for (let r = 0; r < 3; r++) { const n = 3 - r, x = (r + 2) * 1.75, y = r * 2.45 - 1.5; add(house, new T.BoxGeometry(n * 3.5, 2.2, 3.4), plaster, x, y, -1.72); add(house, new T.BoxGeometry(n * 3.5 + 0.9, 0.2, 5.2), plaster, x - 0.1, y + 1.2, -0.9); add(house, new T.BoxGeometry(n * 3.5 + 0.5, 0.03, 0.05), lamp, x - 0.1, y + 1.08, 1.6); }
  add(house, new T.BoxGeometry(11.4, 0.3, 5.6), plaster, 3.5, -2.85, 0.4); add(house, new T.BoxGeometry(7.4, 0.06, 1.6), flat('#3fd0c4', { fog: false }), 2.6, -2.68, 2.1);
  many(house, new T.DodecahedronGeometry(1, 0), rock, Array.from({ length: 34 }, () => ({ at: [-2 + rnd() * 13, -4.4 - rnd() * 1.6, -2 + rnd() * 4.4], turn: [rnd() * 6, rnd() * 6, 0], size: [1.7, 1.4 + rnd() * 0.5, 1.6] })));
  const frond = new T.PlaneGeometry(2.3, 0.42, 8, 1); frond.translate(1.15, 0, 0); frond.rotateX(-Math.PI / 2); { const q = frond.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i) / 2.3; q.setY(i, 0.55 * Math.sin(x * 2.2) - 1.25 * x * x); q.setZ(i, q.getZ(i) * (1.15 - x)); } }
  const palms = [[-1.9, -2.7, 1.6, 4.6], [8.6, -2.7, 2.6, 5.6], [2.3, 1, 0.6, 2.9]], leaves = [];
  for (const [x, y, z, h] of palms) { const trunk = add(house, new T.CylinderGeometry(0.09, 0.16, h, 8), solid('#5b3a33'), x, y + h / 2, z); trunk.rotation.z = 0.05; for (let i = 0; i < 11; i++) leaves.push({ at: [x - h * 0.025, y + h, z], turn: [0, i / 11 * TAU + rnd() * 0.3, 0], size: [1, 0.8 + rnd() * 0.5, 1.3] }); }
  many(house, frond, solid('#2d5a4c', { side: T.DoubleSide, specular: '#000000' }), leaves);

  // Until you walk in, all of this can only be seen through the doorway
  const doorway = add(cabo, new T.PlaneGeometry(DOORS.w, DOORS.h), flat('#000', { colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: T.ReplaceStencilOp }), 0, 0, -0.1); doorway.renderOrder = -9;
  const inside = new Set(); beyond.traverse(m => { if (m.material) inside.add(m.material); }); inside.forEach(m => { m.stencilWrite = true; m.stencilRef = 1; });
  function moveCabo(p, time) {
    const from = eye.position.z - DOOR; cabo.visible = p > 1.47 && p < 1.812; if (!cabo.visible) return;
    const entered = from < 0.35, open = ease(p, 1.532, 1.585), fade = 1 - ease(p, 1.772, 1.81);
    inside.forEach(m => { m.stencilFunc = entered ? T.AlwaysStencilFunc : T.EqualStencilFunc; }); doorway.visible = !entered;
    leaf.rotation.y = open * 1.75; welcome.material.opacity = open * 0.55;
    distance.position.z = from - 118; faraway.forEach(m => { m.opacity = fade; });
    house.position.set(tall ? 0.6 : 4.6, tall ? 0.6 : -0.3, tall ? -34 : -31); house.rotation.y = tall ? -0.08 : -0.2; house.scale.setScalar(tall ? 0.78 : 1); house.visible = p < 1.775;
    if (open > 0) { glint.forEach(([x, z, w, phase, speed], i) => { dummy.position.set(x, -4.36, z); dummy.rotation.set(-Math.PI / 2, 0, 0); dummy.scale.set(w * Math.max(0, Math.sin(time * speed + phase)) * ease(from - z, 9, 24), 0.12 - z * 0.004, 1); dummy.updateMatrix(); glitter.setMatrixAt(i, dummy.matrix); }); glitter.instanceMatrix.needsUpdate = true; }
  }

  // Core-5: a clapperboard that claps, circled by the countdown at the start of a film
  const clap = new T.Group(); stops[4].add(clap); clap.rotation.set(0.04, 0.34, 0.05); clap.scale.setScalar(0.84);
  const striped = (g, w, h) => { g.fillStyle = '#f4ead2'; g.fillRect(0, 0, w, h); g.fillStyle = '#15130f'; for (let x = -h; x < w; x += w / 5) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.lineTo(x + h + w / 10, 0); g.lineTo(x + w / 10, h); g.fill(); } };
  const slate = lettered(1024, 700, (g, w, h) => {
    g.fillStyle = '#15130f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f4ead2'; g.lineWidth = 5; g.strokeRect(28, 28, w - 56, h - 56); g.fillStyle = '#f4ead2'; g.textAlign = 'center'; g.font = poster(372); g.fillText('CORE-5', w / 2, 366, w - 110);
    for (const y of [412, 540]) { g.beginPath(); g.moveTo(28, y); g.lineTo(w - 28, y); g.stroke(); } for (const x of [w / 3, w * 2 / 3]) { g.beginPath(); g.moveTo(x, 412); g.lineTo(x, 540); g.stroke(); }
    g.font = poster(66); ['SCENE 5', 'TAKE 1', 'ROLL 3'].forEach((t, k) => g.fillText(t, w * (k + 0.5) / 3, 500)); g.fillStyle = RED; g.fillText('MADE WITH FRIENDS', w / 2, 630);
  });
  const edge = solid('#15130f'), face = map => [edge, edge, edge, edge, flat('#d8cdb6', { map }), edge], stick = drawn(640, 72, striped);
  add(clap, new T.BoxGeometry(6, 4.1, 0.24), face(slate), 0, -0.9, 0); add(clap, new T.BoxGeometry(6, 0.62, 0.26), face(stick), 0, 1.5, 0);
  const arm = new T.Group(); arm.position.set(-2.9, 1.85, 0); clap.add(arm); add(arm, new T.BoxGeometry(6, 0.62, 0.26), face(stick), 2.9, 0.33, 0); add(clap, new T.CylinderGeometry(0.16, 0.16, 0.36, 20), solid('#c9a45c', { shininess: 110 }), -2.8, 1.72, 0.06).rotation.x = Math.PI / 2;
  const leader = [5, 4, 3, 2, 1].map(n => flat('#d2c4a4', { side: T.DoubleSide, map: lettered(320, 240, (g, w, h) => {
    g.fillStyle = '#0b0a08'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9dcc0'; for (let i = 0; i < 8; i++) for (const y of [0.035, 0.905]) { pill(g, w * (i + 0.28) / 8, h * y, w * 0.055, h * 0.06, 3); g.fill(); } g.fillRect(6, h * 0.13, w - 12, h * 0.74);
    g.strokeStyle = '#3a3226'; g.lineWidth = 3; g.beginPath(); g.moveTo(6, h / 2); g.lineTo(w - 6, h / 2); g.moveTo(w / 2, h * 0.13); g.lineTo(w / 2, h * 0.87); g.stroke(); for (const q of [66, 78]) { g.beginPath(); g.arc(w / 2, h / 2, q, 0, 7); g.stroke(); }
    g.fillStyle = '#17130d'; g.textAlign = 'center'; g.font = poster(136); g.fillText(n, w / 2, h / 2 + 48); }) }));
  const STEPS = 20, R = 4.9, orbit = new T.Group(), reel = new T.Group(); stops[4].add(orbit); orbit.add(reel); orbit.position.y = -1.5; orbit.rotation.set(0.24, 0, 0.12);
  const cell = new T.CylinderGeometry(R, R, 1.12, 6, 1, true, -TAU / STEPS / 2, TAU / STEPS); for (let i = 0; i < STEPS; i++) add(reel, cell, leader[i % 5]).rotation.y = i * TAU / STEPS;
  const beam = rays(stops[4], '#ffdca0', 5, 20, 1.5, 0, 3, -3);

  // Creative Brothers: a microphone inside a ring of sound
  const mic = new T.Group(); stops[5].add(mic); mic.rotation.set(0.25, 0, -0.42);
  add(mic, new T.SphereGeometry(1.42, 32, 24), solid('#14121f'), 0, 1.5, 0); add(mic, new T.SphereGeometry(1.52, 26, 20), flat('#c9c4e8', { wireframe: true }), 0, 1.5, 0);
  add(mic, new T.CylinderGeometry(1.56, 1.56, 0.26, 40), solid('#b9b4d6', { shininess: 100, specular: '#ffffff' }), 0, 1.35, 0); add(mic, new T.CylinderGeometry(1.0, 0.62, 5.2, 32), solid('#2a2640', { shininess: 90, specular: '#a79ae8' }), 0, -2.3, 0); add(mic, new T.CylinderGeometry(1.42, 1.0, 0.7, 32), solid('#4a4470', { shininess: 90 }), 0, 0.3, 0);
  add(mic, new T.BoxGeometry(0.24, 0.7, 0.14), flat(RED), 0, -1, 0.9);
  const BEATS = 72, sound = many(stops[5], new T.BoxGeometry(1, 1, 1), flat('#a58cff', { fog: false }), Array.from({ length: BEATS }, () => ({ at: [0, 0, 0] })));

  // Design: a picture that comes together from pieces, with others in the fog behind
  const GRID = 9, art = flat('#aab4b5', { map: photo('double-exposure', 900, 900), side: T.DoubleSide }), pieces = [];
  for (let i = 0; i < GRID * GRID; i++) {
    const x = i % GRID, y = Math.floor(i / GRID), g = new T.PlaneGeometry(5.8 / GRID, 5.8 / GRID), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setXY(k, (x + u.getX(k)) / GRID, (y + u.getY(k)) / GRID);
    const m = add(stops[6], g, art); m.home = V((x + 0.5) / GRID * 5.8 - 2.9, (y + 0.5) / GRID * 5.8 - 2.9, 0); m.away = V((rnd() - 0.5) * 26, (rnd() - 0.5) * 18, 9 - rnd() * 26); m.spin = V(rnd() * 8 - 4, rnd() * 8 - 4, rnd() * 4 - 2); m.lag = rnd() * 0.022; pieces.push(m);
  }
  const others = [pane(stops[6], 'lillie-watercolor', 2.6, 2.6, -4.7, 1.9, -3, 0.35, '#b4bcbc'), pane(stops[6], 'travel-guide', 3.6, 1.7, 0.4, -4.1, -2, 0, '#b4bcbc'), pane(stops[6], 'vanlife-banner', 5, 0.95, -4.4, -2.5, -4, 0.3, '#b4bcbc')];

  function moveWork(p, z, time) {
    stops.forEach((g, i) => { g.visible = p > 0.955 && z - PLACES[i] < 62 && z - PLACES[i] > -6; });
    moveCabo(p, time); if (p < 1.772) for (const g of stops.slice(CABO + 1)) g.visible = false;
    if (stops[0].visible) { deep.forEach((m, i) => { m.position.y = m.home.y + Math.sin(time * 0.5 + i * 2) * 0.16; m.rotation.z = Math.sin(time * 0.35 + i) * 0.035; }); shafts.forEach((m, i) => { m.material.opacity = 0.13 + 0.08 * Math.sin(time * 0.5 + i * 1.7); }); }
    if (stops[1].visible) dusk.forEach(m => { m.opacity = ease(p, 1.16, 1.2); });
    if (stops[1].visible) flags.forEach(m => { m.rotation.set(Math.sin(time * 2.2 + m.phase * 0.7) * 0.3, Math.sin(time * 1.7 + m.phase * 0.5) * 0.45, 0); });
    if (stops[2].visible) { // the pointer comes in, clicks, and a wave goes out
      const beat = (time % 2.6) / 2.6, down = ease(beat, 0.3, 0.38) - ease(beat, 0.42, 0.56), here = ease(p, STOPS[2] - 0.075, STOPS[2] - 0.035);
      cap.position.z = -0.42 * down; press.rotation.z = 0.02 * Math.sin(time * 0.6); press.scale.setScalar(0.4 + 0.6 * here);
      hand.position.set(1.3 + (1 - here) * 9 + 0.5 * Math.cos(time * 0.9) * (1 - down), -0.75 - (1 - here) * 5 + 0.3 * Math.sin(time * 1.3) * (1 - down), 2.7 - 1.15 * down); hand.rotation.set(-0.1, -0.3, 0.12 + 0.05 * down);
      waves.forEach((m, k) => { const t = clamp((((beat - 0.38 + 1) % 1) - k * 0.09) / 0.7); m.scale.setScalar(3.2 + 5.5 * t); m.material.opacity = here * (t > 0 ? (1 - t) * 0.9 : 0); });
    }
    if (stops[4].visible) { reel.rotation.y = -time * 0.18 - p * 6; const b = (time % 3.4) / 3.4; arm.rotation.z = 0.62 * (ease(b, 0.12, 0.6) - ease(b, 0.9, 0.93)); clap.position.y = -0.1 + Math.sin(time * 0.6) * 0.08; beam.forEach((m, i) => { m.material.opacity = 0.13 + 0.05 * Math.sin(time * 9 + i * 2) * Math.sin(time * 3.1); }); }
    if (stops[5].visible) { mic.rotation.y = Math.sin(time * 0.4) * 0.4; for (let i = 0; i < BEATS; i++) { const a = i / BEATS * TAU, h = 0.12 + Math.pow(Math.abs(Math.sin(i * 0.52 + time * 1.9) * Math.sin(i * 0.17 - time * 1.3)), 1.4) * 2; dummy.position.set(Math.cos(a) * 4.1, -0.7 + Math.sin(a) * 1.1, Math.sin(a) * 3.4); dummy.rotation.set(0, -a, 0); dummy.scale.set(0.12, h, 0.12); dummy.updateMatrix(); sound.setMatrixAt(i, dummy.matrix); } sound.instanceMatrix.needsUpdate = true; }
    if (stops[6].visible) { for (const m of pieces) { const t = 1 - ease(p, STOPS[6] - 0.1 + m.lag, STOPS[6] - 0.035 + m.lag); m.position.lerpVectors(m.home, m.away, t); m.rotation.set(m.spin.x * t, m.spin.y * t, m.spin.z * t); } others.forEach((m, i) => { m.position.y = m.home.y + Math.sin(time * 0.5 + i * 1.6) * 0.12; }); }
  }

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
  const other = new T.Color(), lead = V(0, 0, 0), next = V(0, 0, 0);
  const words = [...document.querySelectorAll('.words > div')], hint = document.querySelector('.hint'), clock = document.querySelector('.clock'), skip = document.querySelector('.skip'), bar = document.querySelector('.progress');
  let began = performance.now() / 1000; // the record light comes on a moment after the page opens
  let tall = false, wide = 1, high = 1;
  const pointer = { x: 0, y: 0, nowX: 0, nowY: 0 };
  // Fog all along the route, some beside you and some that you pass through
  const clouds = Array.from({ length: 108 }, (_, i) => { const q = 0.1 + i / 108 * (END - 0.1), side = i % 2 ? 1 : -1; return [between(q, 1, route) * 0.3 + side * (4 + rnd() * 15), between(q, 2, route) - 6 + rnd() * 6.5, between(q, 3, route) - 14 - rnd() * 8, 13 + rnd() * 15]; }).filter(c => c[2] > DOOR + 4 || c[2] < DOOR - 84); // no fog in Cabo
  const look = window.cinema(T, renderer, scene, eye, clouds);
  function show(p, time) {
    const way = tall ? upright : route, on = col => between(p, col, way), z = on(3);
    // on squarer screens, stand further back so the whole camera fits
    const back = tall ? 1 : 1 + Math.max(0, 1.6 / eye.aspect - 1) * mix(1, 0.6, ease(p, 0.05, 0.11)) * (1 - ease(p, 0.18, 0.235));
    eye.position.set(on(1), on(2), z).multiplyScalar(back); eye.lookAt(on(4) / back, on(5), on(6));
    if (!tall) eye.translateZ(Math.max(0, 1.65 / eye.aspect - 1) * 12 * ease(p, 1, 1.05)); // room for the projects on squarer screens
    // breathe like a camera on a shoulder, and lean toward the mouse
    eye.translateX(pointer.nowX * 0.45 + Math.sin(time * 0.31) * 0.07); eye.translateY(-pointer.nowY * 0.25 + Math.sin(time * 0.43) * 0.05);
    eye.rotateZ(Math.sin(time * 0.27) * 0.006); eye.rotateY(-pointer.nowX * 0.025);
    // move the picture down a little to leave room for the words at the top
    const drop = (tall ? 0.06 : 0.12) * (ease(p, 0.05, 0.1) - ease(p, 0.2, 0.25)) + (tall ? 0.06 : 0.13) * (ease(p, 0.35, 0.4) - 0.6 * ease(p, 0.7, 0.77) - 0.4 * ease(p, 0.84, 0.88)) - (tall ? 0.15 : 0) * ease(p, 1, 1.05);
    eye.setViewOffset(wide, high, 0, -drop * high, wide, high);

    let m = 0; while (m < moods.length - 2 && p > moods[m + 1][0]) m++;
    const from = moods[m], to = moods[m + 1], t = clamp((p - from[0]) / (to[0] - from[0]));
    look.low.set(from[1]).lerp(other.set(to[1]), t); look.top.set(from[2]).lerp(other.set(to[2]), t); look.glow.set(from[3]).lerp(other.set(to[3]), t); look.toward.y = mix(from[5], to[5], t); look.toward.x = tall ? 0 : 0.4 * STOPS.reduce((sum, q, i) => sum + SIDES[i] * (1 - ease(Math.abs(p - q), 0.05, 0.09)), 0);
    scene.fog.color.copy(look.low); scene.fog.near = mix(12, 9, ease(p, 1, 1.05)); scene.fog.far = mix(62, 78, ease(p, 0.73, 0.82)) - 24 * ease(p, 0.95, 1.02) + 70 * (ease(p, 1.595, 1.61) - ease(p, 1.77, 1.81));
    key.intensity = 0.6 + 1.1 * (ease(p, 0.05, 0.1) - ease(p, 0.2, 0.26)); rim.color.copy(look.glow); key.color.copy(look.glow).lerp(other.set('#ffffff'), 0.6);
    const finale = p > 2.2; film.visible = z > -6 || finale; body.visible = (z > 3 && p < 0.23) || finale; film.position.set(0, finale ? 18.4 : 0, finale ? PLACES[PLACES.length - 1] : 0); film.rotation.y = finale ? (tall ? -0.3 : -0.55) + Math.sin(time * 0.25) * 0.08 : 0; edit.visible = z < 3 && p < 0.61; post.visible = z < -34 && z > -140; grow.visible = z < -92 && p < 1; moveWork(p, z, time);

    // the lens comes apart, then the aperture opens as you come close
    const apart = finale ? 0 : ease(p, 0.05, 0.11); for (const g of parts) g.position.z = g.slide * apart; body.position.z = -2.6 * apart;
    const open = mix(0.16, 1.5, finale ? 0 : ease(p, 0.245, 0.293)); blades.forEach(b => { b.position.set(open + 0.65, 0.25, 0); });
    gleam.material.opacity = finale ? 0.9 : 0.9 * (1 - ease(p, 0.2, 0.24));

    // where the red light is: on the camera, then the playhead, then among the phones, then up the chart
    const grown = clamp(ease(p, 0.72, 0.9)), blink = (p < 0.18 || finale) && Math.sin(time * 4) < -0.3 ? 0.35 : 1;
    lead.set(1.75, 1.72, -2 + body.position.z).lerp(next.set(0, 0, Math.min(-3, z - 5)), ease(p, 0.18, 0.235));
    if (p > 0.25) lead.set(0, mix(0, 1.05, ease(p, 0.318, 0.372)), Math.min(-3, z - mix(5, 9, ease(p, 0.282, 0.354))));
    if (p > 0.52) lead.lerp(next.set(Math.sin(z * 0.16) * 1.5, 0.3 + Math.sin(z * 0.23) * 0.8, z - 9), ease(p, 0.52, 0.59));
    line.getPoint(grown, next); if (p > 0.68) lead.lerp(next, ease(p, 0.68, 0.745));
    const near = STOPS.reduce((n, q) => Math.min(n, Math.abs(p - q)), 1);
    if (p > 0.97) lead.set(Math.sin(z * 0.12) * 2, 18.4 + Math.sin(z * 0.2) * 0.6, z - 13);
    lead.lerp(BELL, ease(p, 1.495, 1.522) - ease(p, 1.562, 1.595)); // it rings the bell in Cabo
    if (finale) { film.localToWorld(next.set(1.75, 1.72, -2)); lead.lerp(next, ease(p, 2.22, 2.265)); } // the light comes home, to your project
    light.position.copy(lead); light.visible = (p < 0.935 && time - began > 1.6) || (p > 1.01 && near > 0.05 && (p < 1.6 || p > 1.79)) || p > 2.23;
    glow.scale.setScalar(1.9 * (1 + 0.12 * Math.sin(time * 5)) * blink); ball.scale.setScalar(p < 0.18 || finale ? 0.8 : 1);
    const tail = Math.floor(ease(p, 0.855, 0.91) * 245); ribbon.setDrawRange(tail * 48, p < 0.745 || p > 0.9 ? 0 : (Math.floor(grown * 260) - tail) * 48);
    const power = ease(p, 0.835, 0.87); screen.visible = power > 0; bigPicture.opacity = 1 - ease(p, 0.968, 0.985); screen.children[0].visible = p < 0.965; screen.scale.set(ease(p, 0.83, 0.85), Math.max(0.01, power), 1); // the screen switches on

    award.scale.setScalar(ease(p, 0.755, 0.79)); award.visible = p > 0.755 && p < 0.87; award.rotation.set(-0.05, Math.sin(time * 0.9) * 0.35 - 0.1, 0);

    if (edit.visible) {
      edit.position.y = -16 * ease(p, 0.515, 0.61); // the timeline falls away
      playhead.position.z = needle.position.z = lead.z; needle.position.y = 0.05; playhead.visible = needle.visible = p > 0.28 && p < 0.53;
      const first = Math.floor((A - z) / 0.8) - 4;
      for (let i = 0; i < WAVES; i++) { const n = first + i, zz = A - n * 0.8, near = Math.exp(-((zz - lead.z) ** 2) / 14), h = loud(n) * (0.55 + near * (0.7 + 0.35 * Math.sin(time * 9 + n))); dummy.position.set(5.6, -1.1, zz); dummy.rotation.set(0, 0, 0); dummy.scale.set(n < 0 || zz < B ? 0 : h * 1.5, 0.16, 0.42); dummy.updateMatrix(); wave.setMatrixAt(i, dummy.matrix); }
      wave.instanceMatrix.needsUpdate = true;
    }
    // phones stay dark until the red light, or your mouse, reaches them
    if (post.visible) for (const m of faces) { m.home.forEach((q, i) => { dot3.set(q[0], q[1], q[2]).project(eye); const near = Math.hypot((dot3.x - pointer.nowX) * eye.aspect, dot3.y + pointer.nowY); m.setColorAt(i, shade.setScalar(0.17 + 0.95 * Math.max(ease(q[2] - lead.z, -4, 1), pointer.x ? 1 - ease(near, 0.15, 0.55) : 0))); }); m.instanceColor.needsUpdate = true; }
    if (post.visible) for (const r of reactions) { r.home.forEach((q, i) => { r.at[i * 3] = q[0] + Math.sin(time * q[3] + i) * 0.35; r.at[i * 3 + 1] = -6.5 + (q[1] + time * 0.9 * q[3]) % 13; r.at[i * 3 + 2] = q[2]; }); r.g.attributes.position.needsUpdate = true; }
    look.draw(time, mix(from[4], to[4], t));

    // names of the lens parts: each one is pinned to its part, on alternate sides
    const named = Math.min(ease(p, 0.09, 0.12), 1 - ease(p, 0.18, 0.205));
    skills.forEach((li, i) => {
      const [part, r, depth, x0 = 0, y0 = 0] = pins[i], side = i % 2 ? -1 : 1, reach = tall ? 14 : [34, 34, 56, 30, 34, 26, 40][i];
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
      w.style.opacity = o; w.style.visibility = o ? 'visible' : 'hidden'; w.style.filter = o < 1 ? `blur(${(1 - o) * 14}px)` : ''; w.style.setProperty('--shift', (1 - o) * (p < (a + b) / 2 ? 26 : -26) + 'px');
      for (const link of w.querySelectorAll('a, button, input')) { (link.closest('label') || link).style.pointerEvents = o > 0.5 ? 'auto' : 'none'; link.tabIndex = o > 0.5 ? 0 : -1; }
    }
    hint.style.opacity = 1 - ease(p, 0.01, 0.025); clock.style.opacity = ease(p, 0.02, 0.04);
    const s = p / END * FILM, two = v => String(Math.floor(v)).padStart(2, '0'); clock.lastElementChild.textContent = `${two(s / 60)}:${two(s % 60)}:${two(s * 25 % 25)}`; clock.firstElementChild.style.opacity = blink;
    window.sound?.at(p);
    skip.style.opacity = 1 - ease(p, 1, 1.05); skip.style.pointerEvents = p < 1.02 ? 'auto' : 'none';
    bar.style.transform = `scaleX(${p / END})`;
  }

  // Keep it smooth: if frames take too long, draw with fewer pixels
  let sharp = Math.min(1.5, devicePixelRatio || 1), slow = 0, seen = 0;
  function size() { const w = stage.clientWidth, h = stage.clientHeight; tall = w / h < 0.85; wide = w; high = h; renderer.setPixelRatio(sharp); renderer.setSize(w, h, false); eye.aspect = w / h; eye.fov = tall ? 64 : 50; eye.updateProjectionMatrix(); look.size(Math.round(w * sharp), Math.round(h * sharp)); }
  const goal = () => END * clamp(-track.getBoundingClientRect().top / (track.offsetHeight - innerHeight));
  let at = goal(), last = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden || track.getBoundingClientRect().bottom <= 0) { last = 0; return; }
    const dt = last ? Math.min(100, now - last) : 16;
    if (last && now - last < 100) { slow += now - last; if (++seen === 60) { if (slow / 60 > 30 && sharp > 0.75) { sharp = Math.max(0.75, sharp * 0.8); size(); } slow = seen = 0; } }
    last = now; at += (goal() - at) * (1 - Math.exp(-dt / 260)); // a heavy camera: it glides after the scroll
    pointer.nowX += (pointer.x - pointer.nowX) * (1 - Math.exp(-dt / 500)); pointer.nowY += (pointer.y - pointer.nowY) * (1 - Math.exp(-dt / 500));
    show(at, now / 1000);
  }
  addEventListener('resize', size);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = e.clientY / innerHeight * 2 - 1; } });
  const hear = document.querySelector('.hear'); hear.hidden = !window.sound || !(window.AudioContext || window.webkitAudioContext);
  hear.addEventListener('click', () => { const on = window.sound.toggle(); hear.textContent = on ? 'Sound on' : 'Sound off'; hear.setAttribute('aria-pressed', on); });

  // Links inside the journey cut to black and open on the new scene, like a film
  const cut = document.querySelector('.cut');
  const jump = p => { scrollTo({ top: track.offsetTop + p / END * (track.offsetHeight - innerHeight), behavior: 'instant' }); at = goal(); last = 0; };
  const placeOf = hash => { const el = hash && document.getElementById(hash.slice(1)); return el && track.contains(el) || hash === '#top' ? +(el.dataset.at || 0) : null; };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'), p = a && placeOf(a.getAttribute('href')); if (p === null || !a) return; e.preventDefault(); cut.classList.add('on'); setTimeout(() => { jump(p); cut.classList.remove('on'); }, 450); });
  if (placeOf(location.hash) !== null) requestAnimationFrame(() => jump(placeOf(location.hash)));
  setTimeout(() => cut.classList.remove('on'), 300);
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('moving'));
  size(); renderer.compile(scene, eye); requestAnimationFrame(tick); // prepare every scene before the start
  window.journeyTo = show; // for testing: journeyTo(0.5, 0) shows the halfway point
}
}
