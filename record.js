/* THE RECORD: a song you can watch. It is a zoetrope: twelve drawings of the same runner stand around a record.
   The record turns by exactly one drawing, twelve times a second, so the eye sees one runner running.
   journey.js takes it apart into layers, flies through the hole in the middle, and brings it back at the end.

   Things that are fun to change:
   - brand   the colors of PT Production
   - FRAMES  how many drawings stand around the record
   - runner  how the figure moves: phase goes from 0 to a full turn over one double step */
window.brand = { red: '#ff4134', marigold: '#ffb52e', night: '#1b2470', ink: '#140b0a', paper: '#fff3df' };
window.record = (T, { add, flat, solid, drawn, lettered, poster, small }) => {
  const FRAMES = 12, TAU = Math.PI * 2, STEP = TAU / FRAMES, W = 8.8, S = small ? 1024 : 1536, unit = S / W, C = window.brand;
  const film = new T.Group(), body = new T.Group(); film.add(body); film.scale.setScalar(0.8);

  // The layers, front first. "slide" is how far each one moves when the record comes apart.
  const parts = [11.5, 7, 2.6, -1.8, -6, -10].map((slide, i) => { const g = new T.Group(); g.slide = slide; g.rest = (5 - i) * 0.07; film.add(g); return g; });
  const [cut, color, lines, world, board, song] = parts, turning = [];
  const disc = (parent, r0, r1, map, more) => { const g = new T.RingGeometry(r0, r1, 96, 1), at = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / W + 0.5, at.getY(i) / W + 0.5); return add(parent, g, flat('#ffffff', { map, side: T.DoubleSide, fog: false, ...more })); };
  const around = (g, paint) => { g.clearRect(0, 0, S, S); g.save(); g.translate(S / 2, S / 2); g.scale(unit, unit); for (let i = 0; i < FRAMES; i++) { g.save(); g.rotate(-i * STEP); paint(i / FRAMES * TAU, i); g.restore(); } g.restore(); };

  // The runner, 1.6 tall, feet at 2.25 from the middle. Up is away from the middle.
  const H = 1.62, FEET = -2.22;
  function runner(phase) {
    const limb = (from, a, l) => [from[0] + Math.sin(a) * l * H, from[1] + Math.cos(a) * l * H];
    const hip = [0, FEET - 0.5 * H - 0.05 * H * Math.abs(Math.cos(phase))], neck = [hip[0] + 0.09 * H, hip[1] - 0.29 * H], head = [neck[0] + 0.045 * H, neck[1] - 0.115 * H], shapes = [];
    const leg = q => { const a = 0.12 + 0.82 * Math.sin(q), knee = limb(hip, a, 0.25), foot = limb(knee, a - 0.2 - 1.3 * Math.max(0, Math.cos(q + 0.5)), 0.25), toe = [foot[0] + 0.075 * H, foot[1] - 0.02 * H * Math.sin(q)]; return [[[hip, knee, foot], 0.085, C.paper], [[foot, toe], 0.062, C.red]]; };
    const arm = q => { const a = -0.75 * Math.sin(q), elbow = limb([neck[0], neck[1] + 0.04 * H], a, 0.155), hand = limb(elbow, a + 1.45, 0.15); return [[[[neck[0], neck[1] + 0.04 * H], elbow, hand], 0.07, C.marigold], [[hand, hand], 0.062, '#d08a5c']]; };
    const tail = Array.from({ length: 6 }, (_, k) => [neck[0] - k * 0.075 * H, neck[1] - 0.02 * H + Math.sin(phase * 2 - k * 1.1) * 0.012 * k * H - k * 0.006 * H]);
    shapes.push([tail, 0.055, C.red], ...arm(phase + Math.PI), ...leg(phase + Math.PI), [[hip, neck], 0.165, C.marigold], ...leg(phase), [[neck, head], 0.07, '#d08a5c'], [[head, head], 0.17, '#e0a070']);
    shapes.push([[[head[0] - 0.05 * H, head[1] - 0.02 * H], [head[0] - 0.02 * H, head[1] - 0.075 * H], [head[0] + 0.05 * H, head[1] - 0.075 * H]], 0.07, C.ink], ...arm(phase), [[[neck[0] - 0.05 * H, neck[1] - 0.01 * H], [neck[0] + 0.045 * H, neck[1] - 0.015 * H]], 0.06, C.red]);
    return shapes;
  }
  const stroke = (g, points, width, tone) => { g.strokeStyle = tone; g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.beginPath(); points.forEach(([x, y], k) => k ? g.lineTo(x, y + 0.0001) : g.moveTo(x, y)); g.stroke(); };

  // CUT: the ring with slits you look through, and the label with the studio's name
  disc(cut, 4.1, 4.5, drawn(S, S, g => { g.fillStyle = C.marigold; g.fillRect(0, 0, S, S); g.save(); g.translate(S / 2, S / 2); g.scale(unit, unit); g.fillStyle = C.ink; for (let i = 0; i < FRAMES * 2; i++) { g.rotate(STEP / 2); g.fillRect(-0.05, -4.41, 0.1, 0.24); } g.restore(); }));
  const label = disc(cut, 1.42, 2.06, lettered(S, S, g => {
    g.fillStyle = C.red; g.fillRect(0, 0, S, S); g.save(); g.translate(S / 2, S / 2); g.scale(unit, unit); g.fillStyle = C.paper; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = poster(0.4);
    const words = 'PT PRODUCTION \u25cf ANIMATED MUSIC VIDEOS \u25cf '; for (let i = 0; i < words.length; i++) { g.save(); g.rotate(i / words.length * TAU); g.fillText(words[i], 0, -1.73); g.restore(); } g.restore();
  }));
  // COLOR and DRAWING: the same runner, first filled in, then only the outline
  turning.push(disc(color, 2.06, 4.12, drawn(S, S, g => around(g, q => runner(q).forEach(([p, w, tone]) => stroke(g, p, w * H, tone)))), { transparent: true, depthWrite: false }));
  turning.push(disc(lines, 2.06, 4.12, drawn(S, S, g => { around(g, q => runner(q).forEach(([p, w]) => stroke(g, p, w * H + 0.17, '#fff3df'))); g.globalCompositeOperation = 'destination-out'; g.save(); g.translate(S / 2, S / 2); g.scale(unit, unit); for (let i = 0; i < FRAMES; i++) { g.save(); g.rotate(-i * STEP); runner(i * STEP).forEach(([p, w]) => stroke(g, p, w * H + 0.02, '#000')); g.restore(); } g.restore(); g.globalCompositeOperation = 'source-over'; }), { transparent: true, depthWrite: false }));
  // WORLD: Himalaya at night, with prayer flags that wave from drawing to drawing
  turning.push(disc(world, 2.06, 4.12, drawn(S, S, g => {
    const sky = g.createRadialGradient(S / 2, S / 2, 2 * unit, S / 2, S / 2, 4.1 * unit); sky.addColorStop(0, '#3a49bd'); sky.addColorStop(1, C.night); g.fillStyle = sky; g.fillRect(0, 0, S, S);
    g.save(); g.translate(S / 2, S / 2); g.scale(unit, unit);
    for (let i = 0; i < FRAMES; i++) { g.save(); g.rotate(-i * STEP);
      for (const [r, high, tone, off] of [[2.5, 0.75, '#5e70d6', 0]]) { g.fillStyle = tone; g.beginPath(); for (let k = 0; k <= 8; k++) { const a = (k / 8 - 0.5) * STEP * 1.03, peak = r + high * Math.abs(((k / 8 + off) % 1) * 2 - 1) * (k % 2 ? 0.72 : 1); g.lineTo(Math.sin(a) * peak, -Math.cos(a) * peak); } for (let k = 8; k >= 0; k--) { const a = (k / 8 - 0.5) * STEP * 1.03; g.lineTo(Math.sin(a) * 2, -Math.cos(a) * 2); } g.fill(); }
      g.fillStyle = '#0e1450'; g.beginPath(); g.arc(0, 0, 2.3, -Math.PI / 2 - STEP / 1.9, -Math.PI / 2 + STEP / 1.9); g.arc(0, 0, 2, -Math.PI / 2 + STEP / 1.9, -Math.PI / 2 - STEP / 1.9, true); g.fill();
      ['#4c8df0', '#ffffff', C.red, '#3fb56b', C.marigold].forEach((tone, k) => { g.save(); g.rotate(((k + 0.5) / 5 - 0.5) * STEP); g.fillStyle = tone; const q = Math.sin(i * STEP + k) * 0.05; g.beginPath(); g.moveTo(-0.15, -4.1); g.lineTo(0.15, -4.1); g.lineTo(0.15 + q, -3.86); g.lineTo(-0.15 + q, -3.84); g.fill(); g.restore(); });
      g.restore(); }
    g.restore();
  })));
  // STORYBOARD: rough pencil on paper, one box for each drawing
  turning.push(disc(board, 2.06, 4.12, drawn(S, S, g => { g.fillStyle = '#e2cda8'; g.fillRect(0, 0, S, S); g.save(); g.translate(S / 2, S / 2); g.scale(unit, unit);
    for (let i = 0; i < FRAMES; i++) { g.save(); g.rotate(-i * STEP); for (const o of [-0.012, 0.014]) { runner(i * STEP).forEach(([p]) => stroke(g, p.map(([x, y]) => [x + o * 2, y + o]), 0.045, '#33439e')); const l = [[-0.56 + o, -2.2], [-0.94, -4.02 + o], [0.94 + o, -4.02], [0.56, -2.2 + o], [-0.58, -2.2]]; stroke(g, l, 0.022, '#8b7a63'); } g.restore(); }
    g.restore(); })));
  // SONG: the record itself
  disc(song, 1.42, 4.95, null, { color: '#0c0808' }); const grooves = add(song, new T.RingGeometry(1.5, 4.9, 128, 1), flat('#ffffff', { fog: false, transparent: true, depthWrite: false, side: T.DoubleSide, map: null }), 0, 0, 0.01);
  { const at = grooves.geometry.attributes.position, uv = grooves.geometry.attributes.uv; for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / 10 + 0.5, at.getY(i) / 10 + 0.5);
    grooves.material.map = drawn(1024, 1024, g => { g.translate(512, 512); for (let r = 150; r < 505; r += 3.4) { g.strokeStyle = `rgba(255,225,200,${r % 34 < 3.4 ? 0.3 : 0.1})`; g.lineWidth = 1.1; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } for (const a of [0.7, 0.7 + Math.PI]) { g.save(); g.rotate(a); for (let k = -14; k <= 14; k++) { g.fillStyle = `rgba(255,220,190,${0.035 * (1 - Math.abs(k) / 15)})`; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 505, k * 0.022 - 0.12, k * 0.022 + 0.12); g.fill(); } g.restore(); } }); }
  const rim = add(song, new T.TorusGeometry(4.95, 0.045, 8, 120), solid('#3a2a28', { shininess: 90, specular: '#ffb090' }));
  // The middle opens like the iris of a camera, so you can fly through
  const blades = []; for (let i = 0; i < 9; i++) { const arm = new T.Group(); arm.rotation.z = i / 9 * TAU; arm.position.z = -0.1 - i * 0.006; blades.push(add(arm, new T.PlaneGeometry(1.3, 2.2), flat(i % 2 ? '#c3241a' : '#e5352a', { fog: false }))); song.add(arm); }

  // The arm. The light that leads you through the journey sits on its head.
  const metal = solid('#e8d9c6', { shininess: 120, specular: '#ffffff' }), black = solid('#1c1210', { shininess: 80 });
  const path = new T.CatmullRomCurve3([[6.3, 4.6], [6.2, 2.4], [5.7, 0.4], [4.95, -1.0]].map(([x, y]) => new T.Vector3(x, y, 0.75)));
  add(body, new T.TubeGeometry(path, 40, 0.1, 10), metal); add(body, new T.CylinderGeometry(0.62, 0.72, 0.9, 40), black, 6.3, 4.0, 0.3).rotation.x = Math.PI / 2; add(body, new T.CylinderGeometry(0.34, 0.34, 0.8, 32), metal, 6.32, 5.0, 0.75);
  const head = add(body, new T.BoxGeometry(0.42, 0.95, 0.3), black, 4.74, -1.35, 0.72); head.rotation.z = -0.5;
  const needle = new T.Vector3(4.66, -1.5, 0.98); // where the light sits

  return {
    film, body, parts, needle, reach: 4.7,
    move(time, apart, open) {
      film.scale.setScalar(0.8 - 0.25 * apart);
      for (const g of parts) g.position.z = g.rest + g.slide * apart;
      body.position.z = song.position.z;
      const strobe = -Math.floor(time * 12) * STEP - time * 0.06; for (const m of turning) m.rotation.z = strobe; label.rotation.z = -time * 0.5;
      const hole = 0.2 + 1.3 * open; blades.forEach(b => b.position.set(hole + 0.65, 0.25, 0));
    },
  };
};
