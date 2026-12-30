/* THE FILM: what the big picture shows while you scroll.
   world.js builds the forest, man.js moves the man, stage.js is the camera and the light.

   Each <section class="step" data-scene="..."> in index.html is one scene below. A scene gets
     p   how far you have scrolled through it, from 0 to 1
     t   the time in seconds
     a   the shape of the picture: width divided by height
   and gives back a shot: where the camera is, what it looks at, and how finished the picture looks. */
import * as T from './three.js?v=11';
import { makeStage, LOOKS } from './stage.js?v=11';
import { makeWorld, shared, height, WATER } from './world.js?v=11';
import { makeWeather } from './weather.js?v=11';
import { makeMan, dress, poses, blend, STEP } from './man.js?v=11';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = (v, a = 0, b = 1) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, V = (x, y, z) => new T.Vector3(x, y, z), lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const canvas = document.getElementById('film'), page = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = Math.min(innerWidth, innerHeight) < 600 || (navigator.maxTouchPoints > 1 && innerWidth < 1100);
const over = document.getElementById('ink'), g = over.getContext('2d');
const RED = '#ff4134', GOLD = '#ffb52e', PAPER = '#e8e2d6', FONT = '"Big Shoulders Display", Impact, sans-serif';
const steps = [...document.querySelectorAll('.step')], captions = steps.map(s => s.querySelector('.cap'));

let stage, weather, world, man, ghosts = [], wire, studio, dust, drops, bubbles, leaves, cards = [], run = 0, runBefore = null, lakeZ = null;
const running = (t, speed = 1) => { if (runBefore !== null && t > runBefore) run += Math.min(0.1, t - runBefore) * 3.7 * speed; runBefore = t; return run; };

/* Put him somewhere. With "turn" he hangs from his hips, for falling and swimming. */
function put(pose, at, t, turn) {
  const r = man.root; r.rotation.set(turn || 0, 0, 0); if (turn) r.position.set(0, -man.hipY, 0).applyEuler(r.rotation).add(V(at[0], at[1] + man.hipY, at[2])); else r.position.set(...at);
  r.updateMatrixWorld(true); man.apply(pose, t); shared.uHere.value.set(at[0], at[1], at[2]); shared.uWind.value = calm ? 0 : pose.wind;
}
const runPose = z => poses.run(z / STEP - Math.floor(z / STEP));
function runHere(t, speed) { const z = running(t, speed); put(runPose(z), [0, height(0, z), z], t); return z; }

/* The light in the finished film: a low sun behind the trees */
const FOREST = { look: LOOKS.final, sun: [0.62, 0.40, 0.55], sunPower: 5.4, sunColor: 0xffe8cc, skyColor: 0x9cc8d2, haze: 0x74a6b2, hazePower: 0.52, thick: 1, mist: 1, expose: 1.12, edge: 0.5, reach: 17 };
/* The same light when the storm is over the forest: colder, darker, wetter. k goes from dry to soaked. */
const STORM = (k = 1) => ({ sunPower: mix(5.4, 3.0, k), sunColor: k > 0.5 ? 0xeef0ea : 0xffe8cc, hazePower: mix(0.52, 0.36, k), thick: mix(1, 1.25, k), mist: mix(1, 1.15, k), expose: mix(1.12, 1.18, k), skyPower: mix(1, 1.7, k), rain: k, wet: k, gust: mix(0.35, 1, k), tint: [mix(1, 0.94, k), 1, mix(1, 1.05, k)] });
const see = (cam, to, fov = 32) => ({ cam, to, fov });
const track = (z, t, a) => see([-6.35, 1.32 + Math.sin(t * 0.4) * 0.05, z + 0.5 + Math.sin(t * 0.3) * 0.15], [0, 1.16, z + (a < 1.2 ? 0.1 : 0.45)], a < 1.2 ? 36 : 31);

const SCENES = {
  /* 1. SONG: he stands in the forest, before anything happens */
  song(p, t, a) {
    lakeZ = null; const z = 6, y = height(0, z), tall = a < 1; put(poses.stand(t), [0, y, z], t);
    world.giant.position.set(tall ? 3.3 : 3.7, height(3.5, z - 2.6) - 0.15, z - 2.4);
    return { ...FOREST, ...see([tall ? 0.5 : 0.9, y + 0.62 + p * 0.5, z - 6.4 + p * 1.7], tall ? [0, y + 2.75, z] : [1.65, y + 1.55, z], tall ? 54 : 38), sun: [tall ? -0.12 : -0.30, 0.36, 0.86], sunPower: tall ? 0.22 : 0.46, hazePower: tall ? 0.07 : 0.115, expose: 1.0, mist: 0.9, edge: 0.85, tint: [0.92, 1, 1.07], rain: 0.8, wet: 1, gust: 0.5, giant: true, focus: 6.4, blur: 0.5, fade: ease(p, 0.84, 0.98) };
  },
  /* 2. IDEA: the storyboard. The drawings are made from the film itself. */
  board: () => null,
  /* 3. DRAWING: from a pencil sketch to a finished man */
  character(p, t, a) {
    put(poses.run(0.43), [0, 0.02, 0], 1.2); const q = mix(-1.45, -0.42, ease(p, 0.05, 0.95)), far = a < 1.2 ? 5.6 : 4.5, tone = { cam: [Math.sin(q) * far, 1.25, Math.cos(q) * far], to: [0, 1.0, 0], fov: 30 }, L = LOOKS, seq = [[L.sketch, L.wire, 0.12, 0.34], [L.wire, L.clay, 0.38, 0.58], [L.clay, L.studio, 0.62, 0.86]], k = seq.findIndex(s => p < s[3] + 0.02), s = seq[k < 0 ? 2 : k];
    return { ...tone, look: s[0], look2: s[1], split: [1, k < 0 ? 0 : 1 - ease(p, s[2], s[3])], swap: true, sun: [-0.5, 0.75, 0.6], sunPower: 3.6, sunColor: 0xfff0dc, haze: 0x808080, skyPower: 1.6, skyColor: 0xb9d0da, edge: 0.35, studio: 0x262d2f, reach: 4, expose: 1.15 };
  },
  /* 4. MOVEMENT: eight poses, then more and more pictures a second */
  movement(p, t, a) {
    const join = ease(p, 0.34, 0.5), rate = p < 0.62 ? 6 : p < 0.76 ? 12 : 24, z = running(t), stepped = Math.floor(t * rate) / rate * 3.7, tall = a < 1.2, n = tall ? 4 : 8, gap = tall ? 1.25 : 1.2;
    put(runPose(join > 0 ? stepped : 0.43 * STEP), [0, 0.02, 0], join > 0 ? t : 1.2);
    ghosts.forEach((m, i) => { const on = i < n && join < 0.98; m.root.visible = on; if (!on) return; m.root.position.set(0, 0.02, ((i - (n - 1) / 2) * gap) * (1 - join)); m.root.updateMatrixWorld(true); m.apply(poses.run((i * (8 / n)) / 8), 1.2); });
    man.root.visible = join > 0.4; const wide = tall ? 9.5 : 10, d = mix(wide, 5, join);
    return { ...see([-d, 1.35, mix(0, 1.2, join)], [0, 0.98, 0], tall ? 34 : 30), look: LOOKS.clay, sun: [-0.5, 0.8, 0.45], sunPower: 3.4, sunColor: 0xffffff, haze: 0x808080, edge: 0.3, studio: 0x262d2f, reach: 7, skyPower: 1.1 };
  },
  /* 5. WORLD: a forest grows around him */
  world(p, t, a) {
    const z = runHere(t), k = ease(p, 0.3, 0.92), end = track(z, t, a), high = see([-15, 9.5, z - 13], [0, 0.6, z + 5], 38);
    return { ...FOREST, cam: lerp(high.cam, end.cam, k), to: lerp(high.to, end.to, k), fov: mix(high.fov, end.fov, k), look: LOOKS.clay, sunPower: 3.6, grow: ease(p, 0.02, 0.6) * 1.05, edge: 0.4, reach: 22 };
  },
  /* 6 and 7. COLOR and LIGHT: a line crosses the picture and leaves the next version behind it */
  color(p, t, a) { const z = runHere(t); return { ...FOREST, ...track(z, t, a), look: LOOKS.color, look2: LOOKS.clay, split: [0, ease(p, 0.12, 0.82) * 1.01], sunPower: 3.6 }; },
  light(p, t, a) { const z = runHere(t); return { ...FOREST, ...track(z, t, a), look: LOOKS.final, look2: LOOKS.color, split: [0, ease(p, 0.12, 0.82) * 1.01] }; },
  /* 8. WEATHER: rain and wind arrive, the ground fills with puddles, and once the sky lights up */
  weather(p, t, a) {
    const z = runHere(t), k = ease(p, 0.05, 0.45), y = height(0, z), s = track(z, t, a), low = see([-3.5, y + 0.42, z + 3.3], [0.1, y + 0.92, z + 0.35], a < 1.2 ? 44 : 34), m = ease(p, 0.35, 0.8), storm = STORM(k), flash = calm ? 0 : Math.exp(-Math.pow((p - 0.56) / 0.035, 2)) * 0.9;
    return { ...FOREST, ...storm, cam: lerp(s.cam, low.cam, m), to: lerp(s.to, low.to, m), fov: mix(s.fov, low.fov, m), sun: lerp(FOREST.sun, [0.75, 0.40, 0.05], m), hazePower: storm.hazePower * (1 + flash), sunPower: storm.sunPower * (1 + flash * 0.6), wet: ease(p, 0.12, 0.6), blur: 0.35 * m, focus: 4.6 };
  },
  /* 9. EDIT: the same run from different cameras */
  edit(p, t, a) {
    const z = runHere(t), n = 8, u = clamp((p - 0.04) / 0.92) * n, k = Math.min(n - 1, Math.floor(u)), i = u - k, y = height(0, z), tall = a < 1.2 ? 1.25 : 1;
    const cams = [
      track(z, t, a), { ...see([-1.5 * tall, y + 1.62, z + 2.3 * tall], [0.1, y + 1.5, z + 0.1], 27), focus: 2.6, blur: 1, skyPower: 3, skyColor: 0xb4c6cb }, { ...see([-2.7, y + 0.28, z + 0.5], [0, y + 0.42, z + 0.15], 33 * tall), focus: 2.7, blur: 0.8 }, { ...see([0.7, y + 0.75, z + 6.2 - i], [-0.1, y + 1.05, z], 26), focus: 5.6, blur: 0.9, sun: [0.35, 0.42, -0.75], sunPower: 4 },
      { ...see([-0.95 * tall, y + 1.66, z + 0.75 * tall], [0, y + 1.63, z + 0.06], 27), focus: 1.15, blur: 1, skyPower: 3, skyColor: 0xb4c6cb }, { ...see([0.9, y + 0.6, z - 5.2 + i], [0.1, y + 1.2, z + 1], 32), focus: 5, blur: 0.5, sun: [-0.2, 0.36, 0.88], sunPower: 0.9, hazePower: 0.25 }, { ...see([-4.2, y + 3.4, z - 2.6], [0, y + 0.8, z + 0.9], 34) }, track(z, t, a)][k];
    const S = STORM(); return { ...FOREST, ...S, ...cams, sunPower: (cams.sunPower ? cams.sunPower * 0.8 : S.sunPower), flash: into(i, k) };
  },
  film: (p, t, a) => finale(p, t, a, 0, 0, 0),
};
const into = (i, k) => (k && i < 0.1 ? 1 - i / 0.1 : 0);

/* 10. THE FINAL FILM: he runs to the lake, jumps and sinks. The credits, packages and contact play over the deep water. */
function finale(p, t, a, deep, up, near) {
  const tall = a < 1.2, o = tall ? 1.1 : 0; if (p < 0.13 && !deep && !up) { lakeZ = null; const z = runHere(t); return { ...FOREST, ...STORM(), ...track(z, t, a) }; }
  if (lakeZ === null) lakeZ = run + 24; runBefore = t; const E = lakeZ, go = clamp((p - 0.13) / 0.29), z = E - 24 * (1 - go) - 0.35, crouch = ease(p, 0.392, 0.42) * (1 - ease(p, 0.425, 0.445)), j = clamp((p - 0.42) / 0.17, 0, 1.6);
  shared.uLake.value.set(0, E + 15, 24, 15); const inWater = Math.max(0, j - 1), side = track(E - 0.35, t, a);
  if (j <= 0) { put(blend(runPose(z), poses.crouch(), crouch), [0, height(0, z), z], t); const s = track(z, t, a), k = ease(go, tall ? 0.88 : 0.8, 1); return { ...FOREST, ...STORM(), ...SHORE(ease(go, 0.02, 0.6)), ...s, cam: lerp(s.cam, [-6.6, 0.75, E + 0.9 - o], k), to: lerp(s.to, [0, 1.0, E + 0.7 - o], k), lake: true }; }
  const jz = E - 0.35 + Math.min(j, 1.25) * 3.5, jy = j < 1 ? 3.1 * j * (1 - j) - 0.42 * j : -0.42 - (1 - Math.exp(-(j - 1) * 3)) * 2.1; shared.uSplash.value.set(0, E + 3.1, inWater * 3.2);
  if (j < 1.6 && !deep && !up) { // through the air and under the surface
    const pose = blend(blend(blend(poses.crouch(), poses.leap(), ease(j, 0, 0.16)), poses.fall(), ease(j, 0.45, 0.85)), poses.sink(t), ease(j, 1.05, 1.6)); put(pose, [0, jy, jz], t, 0.05 + ease(j, 0.6, 1) * 0.12 - ease(j, 1.0, 1.6) * 0.85);
    const dive = ease(j, 0.9, 1.35); return { ...FOREST, ...STORM(), ...SHORE(1), cam: lerp([-6.6, 0.75, E + 0.9 - o + Math.min(1, j) * (1.4 + o * 1.8)], [-5.2, -2.6, E + 3.0], dive), to: lerp([0, 1.0 + jy * 0.35, E + 0.7 - o + Math.min(j, 1) * (1.7 + o * 1.8)], [0, -0.7 + jy * 0.35, E + 4], dive), fov: mix(tall ? 36 : 31, 42, dive), lake: true, splash: j - 1, ...(dive > 0.5 ? WET : {}) };
  }
  // in the deep
  const s = clamp((p - 0.69) / 0.31), low = mix(-2.35, -3.3, ease(s)) - deep * 1.0, swimY = mix(-4.3, -2.75, near), y = mix(low, swimY, up), Z = E + 7, pose = blend(poses.sink(t), poses.rise(t), up), first = 1 - ease(p, 0.69, 0.8);
  put(pose, [0, y + Math.sin(t * 0.5) * 0.05, mix(jz + s, Z, ease(s, 0, 0.5))], t * 0.8, mix(mix(-0.72, -1.38, ease(s, 0, 0.7)), 0.06, up)); const hips = y + man.hipY, hz = mix(jz + s, Z, ease(s, 0, 0.5)), drift = Math.sin(t * 0.16) * 0.25;
  const left = tall ? 0 : mix(0, 1.25, Math.max(ease(s, 0.5, 1), deep > 0 ? 1 : 0)), dn = tall ? 0.15 : 0;
  const lying = { cam: [-4.4, hips - 1.15 - drift * 0.5, hz - 0.5 + drift], to: [0, hips + 0.35 - dn, hz - left], fov: tall ? 48 : 40 }, rising = { cam: [-3.4, hips - 1.9, hz - 1.1 + drift], to: [0, hips + (tall ? 0.6 : 0.75), hz - (tall ? -0.35 : 1.3)], fov: tall ? 54 : 46 };
  const shot = { cam: lerp(lerp([-5.2, -2.6, E + 3.0], lying.cam, 1 - first), rising.cam, up), to: lerp(lerp([0, -0.7 - 0.9, E + 4], lying.to, 1 - first), rising.to, up), fov: mix(mix(42, lying.fov, 1 - first), rising.fov, up) };
  const dim = mix(mix(1, 0.3, ease(deep, 0, 0.7)), 0.45 + near * 0.3, up); return { ...FOREST, ...WET, ...shot, sunPower: WET.sunPower * dim, hazePower: WET.hazePower * mix(1, 0.4, deep * (1 - up)), lake: true, bubbles: 1 };
}
const SHORE = k => ({ sunPower: mix(3.0, 0.9, k), hazePower: mix(0.36, 0.105, k), thick: mix(1.25, 0.55, k), mist: mix(1.15, 0.5, k), expose: 1.18 }); // there is more open sky at the lake
const WET = { rain: 0, wet: 1, sun: [0.16, 0.9, 0.30], sunPower: 2.5, sunColor: 0xfff2dc, skyColor: 0x4f9aa6, haze: 0x1c6a86, hazePower: 0.15, expose: 1.2, edge: 0.65, tint: [0.92, 1, 1.08], reach: 14, far: 34 };

/* One picture */
function shoot(shot, rect, target) {
  const { camera } = stage, on = !shot.studio; camera.fov = shot.fov; camera.position.set(...shot.cam); camera.lookAt(...shot.to);
  const land = shot.lake && camera.position.y > WATER ? Math.max(camera.position.y, WATER + 0.12) : camera.position.y; if (on && !shot.lake) camera.position.y = Math.max(camera.position.y, height(camera.position.x, camera.position.z) + 0.22); else camera.position.y = land;
  if (!shot.lake) shared.uLake.value.set(0, 9999, 24, 15); const here = shared.uHere.value;
  world.world.visible = on; studio.visible = !on; stage.scene.fog.near = on ? 200 : 5; stage.scene.fog.far = on ? 201 : 17; world.lake.visible = !!shot.lake; if (shot.lake) world.lake.position.set(0, WATER, shared.uLake.value.y); world.giant.visible = !!shot.giant;
  shared.uRain.value = shot.rain || 0; shared.uWet.value = shot.wet || 0; shared.uGust.value = calm ? 0 : shot.gust ?? 0.35; if (shot.wet && on) shot.mirror = shot.lake ? WATER : height(0, here.z + 0.6) + 0.01; man.headAt(weather.uniforms.uSpray.value); weather.uniforms.uSpray.value.y += 0.06;
  if (on) { shared.uGrow.value = clamp((shot.grow ?? 1)); world.plant(here.z, shot.grow ?? 1, (x, z) => Math.hypot(x - camera.position.x, z - camera.position.z) < 2.6 || (shot.giant && (Math.hypot(x - world.giant.position.x, z - world.giant.position.z) < 3.4 || (Math.abs(x - 0.6) < 1.9 && z < here.z))), camera.position); }
  const wet = camera.position.y < WATER && shot.lake; dust.visible = on && !wet && shot.look.fog > 0 && !shot.rain; leaves.visible = on && !wet && !shot.rain; dust.position.set(0, 0, here.z); leaves.position.set(0, 0, here.z); bubbles.visible = !!wet; bubbles.position.set(here.x, here.y + man.hipY, here.z); drops.visible = shot.splash > 0 && shot.splash < 0.62; if (drops.visible) { drops.position.set(0, WATER, shared.uSplash.value.y); drops.material.uniforms.life.value = shot.splash * 1.9; }
  let look = shot.look, look2 = shot.look2, split = shot.split; if (shot.swap) { [look, look2] = [look, look2]; split = [1, split[1]]; }
  stage.draw({ ...shot, wide: w, look, look2, split, rect, target, center: V(here.x, shot.studio ? 1 : Math.max(0.5, here.y + 1), here.z + (on ? 2 : 0)), still: calm || !!target, onLook: k => { wire.root.visible = !!k.wire; man.meshes.forEach(m => { m.visible = !(k.wire || k.sketch) || !['hair', 'lashes'].includes(m.name) || !!k.sketch; }); if (k.wire) man.meshes.forEach(m => { if (m.name === 'hair') m.visible = false; }); studio.visible = !on && !k.sketch; } });
}

/* Words and lines drawn on top */
const label = (text, x, y, size, color, align = 'left') => { g.font = `800 ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.fillText(text, x, y); };
const ON_TOP = {
  song(W, p, t) { if (W < 900) { const s = g.createLinearGradient(0, 0, 0, 700); s.addColorStop(0, 'rgba(6,10,13,.62)'); s.addColorStop(0.75, 'rgba(6,10,13,.5)'); s.addColorStop(1, 'rgba(6,10,13,0)'); g.fillStyle = s; g.fillRect(0, 0, W, 700); } const y0 = W < 900 ? 815 : 868, n = Math.min(190, Math.round(W / 11)), gap = W / n, away = 1 - ease(p, 0.5, 0.8); g.globalAlpha = away; for (let i = 0; i < n; i++) { const u = i / n, beat = Math.pow(Math.max(0, Math.sin(t * 2.9 - u * 3)), 6), loud = (0.12 + 0.88 * Math.pow(Math.sin(u * Math.PI), 1.3)) * (0.25 + 0.75 * hash(i * 1.7)) * (0.5 + 0.3 * Math.sin(t * 2.2 + i * 0.5) + beat * 0.6), k = Math.max(2, loud * (W < 900 ? 70 : 58)); g.fillStyle = u < 0.35 + p ? RED : 'rgba(241,234,219,.5)'; g.fillRect(i * gap + gap * 0.28, y0 - k, gap * 0.4, k * 2); } g.globalAlpha = 1; },
  board(W, p) {
    const NOTES = ['He runs', 'Closer', 'Every step', 'He jumps', 'He sinks', 'He rises'], tall = W < 1150, cols = tall ? 2 : 3, rows = 6 / cols, shape = 0.5, cw = Math.min(W * 0.92 / cols, 860 / rows / (shape * 1.22)) * 0.94, ch = cw * shape, gx = cw * 1.05, gy = ch * 1.24, place = i => [W / 2 + (i % cols - (cols - 1) / 2) * gx, 490 + (Math.floor(i / cols) - (rows - 1) / 2) * gy];
    g.fillStyle = '#11181b'; g.fillRect(0, 0, W, 1000); const fly = ease(p, 0.74, 1), [fx, fy] = place(0), end = Math.max(W / cw, 1000 / ch) * 1.03, zoom = Math.exp(Math.log(end) * fly), far = (zoom - 1) / (end - 1); g.save(); g.translate(mix(fx, W / 2, far), mix(fy, 500, far)); g.scale(zoom, zoom); g.translate(-fx, -fy);
    for (let i = 5; i >= 0; i--) { const s = ease(p, i * 0.09, i * 0.09 + 0.17), [x, y] = place(i); if (!s) continue; g.save(); g.translate(x, y + (1 - ease(s, 0, 0.3)) * 50); g.rotate((hash(i + 2) - 0.5) * 0.04 * (1 - fly)); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 26; g.shadowOffsetY = 12; g.globalAlpha = clamp(s * 6); g.fillStyle = PAPER; g.fillRect(-cw / 2, -ch / 2, cw, ch); g.shadowColor = 'transparent'; g.save(); g.beginPath(); g.rect(-cw / 2, -ch / 2, cw * s, ch); g.clip(); if (cards[i]) g.drawImage(cards[i], -cw / 2, -ch / 2, cw, ch); g.restore(); if (s < 1) { g.save(); g.translate(-cw / 2 + cw * s, Math.sin(s * 34) * ch * 0.3); g.rotate(0.5); const k = cw / 520; g.scale(k, k); g.fillStyle = '#e8c79a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-9, -26); g.lineTo(9, -26); g.fill(); g.fillStyle = '#26365a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-3, -10); g.lineTo(3, -10); g.fill(); g.fillStyle = RED; g.fillRect(-9, -190, 18, 164); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(3, -190, 6, 164); g.restore(); } g.globalAlpha = clamp(s * 6) * (1 - fly); label(NOTES[i], -cw / 2, ch / 2 + gy * 0.12, gy * 0.085, '#c9c3b6'); g.restore(); }
    g.restore();
  },
  character(W, p) { const now = p < 0.23 ? 0 : p < 0.48 ? 1 : p < 0.74 ? 2 : 3; ['Sketch', '3D model', 'Clay', 'Skin, hair, cloth'].forEach((s, i) => { const x = W < 1150 ? 30 : 70, z = W < 1150 ? 40 : 54; g.globalAlpha = i === now ? 1 : 0.4; label(s, x, (W < 1150 ? 70 : 390) + i * z * 1.28, z, i === now ? RED : now === 0 ? '#22304f' : '#f1eadb'); }); g.globalAlpha = 1; },
  movement(W, p) { const j = ease(p, 0.42, 0.5), rate = p < 0.62 ? 6 : p < 0.76 ? 12 : 24, big = W > 1150; if (j < 1) { const n = big ? 8 : 4; g.globalAlpha = ease(p, 0.02, 0.1) * (1 - ease(p, 0.34, 0.4)); label(`${n} poses, one step`, big ? 70 : 34, big ? 150 : 110, big ? 62 : 48, '#f1eadb'); } g.globalAlpha = j; label(rate, big ? 70 : 34, big ? 470 : 160, big ? 240 : 140, RED); label('pictures a second', big ? 76 : 38, big ? 532 : 206, big ? 48 : 38, '#f1eadb'); g.globalAlpha = 1; },
  world(W, p) { const big = W > 1150, n = Math.round(world.triangles() / 1000) * 1000; g.globalAlpha = ease(p, 0.02, 0.1) * (1 - ease(p, 0.94, 1)); const dim = g.createLinearGradient(0, 0, big ? 760 : 700, 0); dim.addColorStop(0, 'rgba(7,11,13,.72)'); dim.addColorStop(1, 'rgba(7,11,13,0)'); g.fillStyle = dim; g.fillRect(0, 0, 760, 1000); label(n.toLocaleString('en-US'), big ? 70 : 34, big ? 160 : 120, big ? 110 : 76, RED); label('triangles in this picture', big ? 74 : 38, big ? 212 : 162, big ? 42 : 34, '#f1eadb'); g.globalAlpha = 1; },
  color: (W, p) => handle(W, p), light: (W, p) => handle(W, p),
  edit(W, p) {
    const n = 8, u = clamp((p - 0.04) / 0.92) * n, k = Math.min(n - 1, Math.floor(u)), f = into(u - k, k); if (f) { g.fillStyle = `rgba(255,246,224,${0.45 * f})`; g.fillRect(0, 0, W, 1000); }
    const x0 = W * 0.05, w = W * 0.9, y0 = 822 + ease(p, 0.94, 1) * 220, s = g.createLinearGradient(0, y0 - 150, 0, y0); s.addColorStop(0, 'rgba(5,9,11,0)'); s.addColorStop(1, 'rgba(5,9,11,.86)'); g.fillStyle = s; g.fillRect(0, y0 - 150, W, 400);
    for (let i = 0; i < n; i++) { g.fillStyle = i <= k ? (i % 2 ? '#2f6a72' : '#3f8288') : '#1b2a30'; g.beginPath(); g.roundRect(x0 + w * i / n + 2, y0, w / n - 4, 62, 7); g.fill(); if (i === k) { g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke(); } }
    for (let i = 0; i < 160; i++) { const v = i / 160, near = Math.min(v * n - Math.floor(v * n), 1 - v * n + Math.floor(v * n)), h = 7 + hash(i) * 18 + Math.max(0, 1 - near * 9) * 28; g.fillStyle = GOLD; g.globalAlpha = v < u / n ? 1 : 0.35; g.fillRect(x0 + v * w, y0 + 112 - h, w / 160 * 0.55, h * 2); } g.globalAlpha = 1; const hx = x0 + w * u / n; g.fillStyle = RED; g.fillRect(hx - 2.5, y0 - 16, 5, 190); g.beginPath(); g.moveTo(hx - 15, y0 - 22); g.lineTo(hx + 15, y0 - 22); g.lineTo(hx, y0 + 4); g.fill();
  },
};
function handle(W, p) { const x = W * ease(p, 0.12, 0.82) * 1.01; if (x <= 0 || x >= W) return; g.fillStyle = '#fff'; g.fillRect(x - 2, 0, 4, 1000); g.beginPath(); g.arc(x, 500, 24, 0, 7); g.fill(); g.fillStyle = RED; g.beginPath(); g.moveTo(x - 6, 489); g.lineTo(x + 11, 500); g.lineTo(x - 6, 511); g.fill(); }

/* Dust, falling leaves, drops and bubbles */
function specks(count, spread, code, color, size, blending = T.AdditiveBlending) { const P = new Float32Array(count * 3), R = new Float32Array(count * 4); for (let i = 0; i < count; i++) { for (let k = 0; k < 3; k++) P[i * 3 + k] = (hash(i * 3 + k) - 0.5) * spread[k]; for (let k = 0; k < 4; k++) R[i * 4 + k] = hash(i * 4 + k + 900); } const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(P, 3)); b.setAttribute('r', new T.BufferAttribute(R, 4)); const m = new T.Points(b, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending, uniforms: { uTime: shared.uTime, life: { value: 0 }, scale: { value: 1 } }, vertexShader: `attribute vec4 r; uniform float uTime, life, scale; varying float a; void main(){ vec3 p = position; a = 1.; float t = uTime; ${code} vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv; gl_PointSize = max(1., ${size}*scale*(.5+r.w)/-mv.z); a *= smoothstep(.2,.7,-mv.z); }`, fragmentShader: `varying float a; void main(){ float d = length(gl_PointCoord-.5)*2.; ${color} }` })); m.frustumCulled = false; return m; }

let w = 0, h = 0, marks = [], after = {}, last = '', ready = false, phone = false, quality = small ? 0.9 : 1;
function measure() {
  w = innerWidth; h = canvas.clientHeight || innerHeight; phone = w < 760; const px = Math.min(devicePixelRatio || 1, 2); over.width = Math.round(w * px); over.height = Math.round(h * px); if (stage) { const cap = Math.sqrt((small ? 0.75e6 : 1.35e6) / (w * h)); stage.gl.setSize(Math.round(w * Math.min(px, 1.5)), Math.round(h * Math.min(px, 1.5)), false); stage.size(w, h, Math.min(px, cap) * quality); [dust, drops, bubbles].forEach(m => { if (m) m.material.uniforms.scale.value = stage.pixels[1] / 700; }); }
  const top = el => el.getBoundingClientRect().top + scrollY; marks = steps.map(s => [top(s), s.offsetHeight]); after = { work: top(document.getElementById('work')), packages: top(document.getElementById('packages')), contact: top(document.getElementById('contact')), end: page.scrollHeight - innerHeight };
}
function show(y, t) {
  let i = marks.findIndex(([a, l]) => y < a + l); if (i < 0) i = steps.length - 1; const [a, l] = marks[i], p = clamp((y - a) / l), name = steps[i].dataset.scene;
  const open = name === 'song' ? 1 - ease(p, 0.88, 1) : name === 'film' ? ease(p, 0, 0.12) : 0, y0 = mix(phone ? 58 : 64, 0, open), hh = mix(phone ? h * 0.63 - 58 : h * 0.7 - 64, h, open), rect = [0, y0, w, hh], shape = w / hh;
  if (ready) {
    shared.uTime.value = t; man.root.visible = true; ghosts.forEach(m => { m.root.visible = false; }); let shot;
    if (name === 'film' && y > after.work - h) { const deep = clamp((y - after.work + h) / (after.packages - after.work + h * 0.6)) * ease(p, 0.8, 1), up = ease(y, after.contact - h * 0.9, after.contact - h * 0.05), near = ease(y, after.contact - h * 0.5, after.end); shot = finale(Math.max(p, 0.7), t, shape, deep, up, near); } else shot = SCENES[name](p, t, shape);
    canvas.style.visibility = shot ? '' : 'hidden'; if (shot) shoot(shot, rect);
  }
  const s = over.width / w; g.setTransform(s, 0, 0, s, 0, 0); g.clearRect(0, 0, w, h);
  if (ON_TOP[name]) { g.save(); g.beginPath(); g.rect(0, y0, w, hh); g.clip(); g.translate(0, y0); g.scale(hh / 1000, hh / 1000); ON_TOP[name](shape * 1000, p, t); g.restore(); }
  if (name === 'film') { const bar = Math.max(0, (h - w / 2.39) / 2) * ease(p, 0.02, 0.14) * (1 - ease(y, after.work - h * 0.9, after.work - h * 0.2)) * (phone ? 0.35 : 1); g.fillStyle = '#000'; g.fillRect(0, 0, w, bar); g.fillRect(0, h - bar, w, bar); }
  captions.forEach((c, k) => { const on = k === i && y < after.work - h * 0.75 && (name !== 'song' || p < 0.62) && (name !== 'film' || p < 0.13); if (c.classList.contains('on') !== on) c.classList.toggle('on', on); });
  const spot = y > after.contact - h * 0.5 ? 'contact' : y > after.packages - h * 0.5 ? 'packages' : y > after.work - h * 0.5 ? 'work' : steps[i].id; if (spot !== last) { last = spot; document.querySelectorAll('.reel a').forEach(q => q.toggleAttribute('aria-current', q.hash === '#' + spot)); document.body.dataset.at = spot; }
  document.body.style.setProperty('--done', reel(y)); if (window.music) window.music.follow(i + p, name === 'film' ? ease(p, 0.58, 0.7) * (1 - ease(y, after.end - h * 0.5, after.end)) : 0);
}
const stops = [...document.querySelectorAll('.reel a')].map(q => document.querySelector(q.hash));
function reel(y) { const tops = stops.map(el => el.id in after ? after[el.id] : marks[steps.indexOf(el)][0]); let k = 0; while (k < tops.length - 1 && y >= tops[k + 1]) k++; const next = k < tops.length - 1 ? tops[k + 1] : after.end; return clamp((k + clamp((y - tops[k]) / Math.max(1, next - tops[k]))) / tops.length); }

async function build() {
  weather = makeWeather(small); const extra = { weather, level: () => world.level, mirror: on => { world.mirror(on); [dust, drops, leaves, bubbles].forEach(m => { if (on) m.userData.was = m.visible; m.visible = on ? false : m.userData.was; }); world.lake.userData.on = on ? world.lake.visible : world.lake.userData.on; world.lake.visible = on ? false : world.lake.userData.on; } };
  stage = makeStage(canvas, small, extra); const { scene } = stage; world = makeWorld(stage.gl, small); scene.add(world.world);
  const file = await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).loadAsync(new URL('./models/man.glb?v=11', import.meta.url).href); dress(file.scene); man = makeMan(file.scene); scene.add(man.root);
  const grey = new T.MeshStandardMaterial({ color: 0x8b9190, roughness: 0.85, side: T.DoubleSide }); for (let i = 0; i < (small ? 4 : 8); i++) { const m = makeMan(file.scene, grey); m.root.visible = false; if (small) m.meshes.forEach(q => { q.castShadow = false; }); scene.add(m.root); ghosts.push(m); }
  // the wire body shares his bones
  wire = { root: new T.Group() }; const line = new T.MeshBasicMaterial({ color: 0xffa04a, wireframe: true, transparent: true, opacity: 0.55 }); man.meshes.filter(m => !['hair', 'lashes'].includes(m.name)).forEach(m => { const q = new T.SkinnedMesh(m.geometry, line); q.bind(m.skeleton, m.bindMatrix); q.position.copy(m.position); q.quaternion.copy(m.quaternion); q.scale.copy(m.scale); q.morphTargetInfluences = m.morphTargetInfluences; q.morphTargetDictionary = m.morphTargetDictionary; q.frustumCulled = false; wire.root.add(q); }); man.body.add(wire.root); line.polygonOffset = true; line.polygonOffsetFactor = -1;
  scene.fog = new T.Fog(0x262d2f, 60, 90); studio = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({ color: 0x4a5355, roughness: 1 })); studio.rotation.x = -Math.PI / 2; studio.receiveShadow = true; scene.add(studio);
  dust = specks(small ? 160 : 380, [16, 6, 18], 'p += vec3(sin(t*.3+r.x*6.)*.4, 3.+sin(t*.23+r.y*6.)*.3, sin(t*.2+r.z*6.)*.5); a = .25+.75*pow(.5+.5*sin(t*.8+r.w*20.),2.);', 'gl_FragColor = vec4(vec3(1.,.86,.62)*a*smoothstep(1.,.1,d)*.55, 1.);', '9.');
  drops = specks(900, [1, 1, 1], 'float an = r.x*6.283, out1 = .4+r.y*2.4, v = 2.2+r.z*5.2*(1.2-r.y*.6); float T1 = life*1.5; p = vec3(cos(an)*(out1*T1+.35), v*T1-5.2*T1*T1, sin(an)*(out1*T1+.35)); a = step(0.,p.y+.05);', 'gl_FragColor = vec4(vec3(.85,.95,.92)*a*smoothstep(1.,.3,d)*.8, 1.);', '22.');
  bubbles = specks(170, [1.1, 1, 1.4], 'float k = fract(t*(.10+r.x*.12)+r.y); p = vec3(position.x*(.4+k)+sin(t*2.+r.z*9.)*.05, .1+k*2.6, position.z*(.35+k)+cos(t*1.7+r.x*9.)*.05); a = (1.-k)*smoothstep(0.,.08,k);', 'float ring = smoothstep(1.,.85,d)*(.18+smoothstep(.55,.95,d)) + smoothstep(.28,.0,length(gl_PointCoord-vec2(.33,.3)))*1.4; gl_FragColor = vec4(vec3(.55,.85,.85)*ring*a*.55, 1.);', '20.');
  leaves = specks(small ? 26 : 60, [15, 1, 20], 'float k = fract(t*(.05+r.x*.04)+r.y); p.y = 5.5*(1.-k); p.x += sin(t*1.1+r.z*6.)*.5; p.z += cos(t*.9+r.x*6.)*.4; a = .4+.6*abs(cos(t*2.6+r.w*9.));', 'vec2 q = gl_PointCoord-.5; if(abs(q.y)>a*.42*(1.-q.x*q.x*4.)) discard; gl_FragColor = vec4(vec3(.050,.026,.010), 1.);', '34.', T.NormalBlending); scene.add(dust, drops, bubbles, leaves);
  const T1 = performance.now(); if (stage.gl.compileAsync) await stage.gl.compileAsync(scene, stage.camera); // prepare every material without freezing the page
  measure(); ready = true; page.classList.add('ready'); show(y, 1); const T2 = performance.now(); window.filmTimes = [Math.round(T1), Math.round(T2)];
  // the storyboard: six moments of the film, drawn with the pencil look
  const cw = 720, ch = 360, paper = new T.WebGLRenderTarget(cw, ch, { depthBuffer: false }), a = cw / ch; const E = 500, lake = () => { lakeZ = E; };
  const takes = [() => { const z = 60; put(poses.run(0.43), [0, height(0, z), z], 1.2); return { ...FOREST, ...track(z, 0, a) }; }, () => { const z = 60, y = height(0, z); put(poses.run(0.1), [0, y, z], 1.2); return { ...FOREST, ...see([-1.5, y + 1.6, z + 2.2], [0.1, y + 1.42, z + 0.1], 30) }; }, () => { const z = 60, y = height(0, z); put(poses.run(0.02), [0, y, z], 1.2); return { ...FOREST, ...see([-2.7, y + 0.4, z + 0.5], [0, y + 0.45, z + 0.15], 33) }; }, () => { lake(); return finale(0.48, 1, a, 0, 0, 0); }, () => { lake(); return finale(0.9, 1, a, 0, 0, 0); }, () => { lake(); return finale(1, 1, a, 0, 1, 0.6); }];
  const px = new Uint8Array(cw * ch * 4); for (const take of takes) { await new Promise(r => setTimeout(r, 60)); stage.size(cw, ch, 1); man.root.visible = true; ghosts.forEach(m => { m.root.visible = false; }); shoot({ ...take(), look: LOOKS.sketch, look2: null, blur: 0, rain: 0, wet: 0 }, [0, 0, cw, ch], paper); stage.gl.readRenderTargetPixels(paper, 0, 0, cw, ch, px); const c = document.createElement('canvas'); c.width = cw; c.height = ch; const k = c.getContext('2d'), im = k.createImageData(cw, ch); for (let r = 0; r < ch; r++) im.data.set(px.subarray((ch - 1 - r) * cw * 4, (ch - r) * cw * 4), r * cw * 4); for (let q = 3; q < im.data.length; q += 4) im.data[q] = 255; k.putImageData(im, 0, 0); cards.push(c); lakeZ = null; runBefore = null; measure(); }
  paper.dispose(); window.filmTimes.push(Math.round(performance.now()));
}

page.classList.add('moving'); measure(); let y = scrollY, start = performance.now(), before = start, dirty = true, slow = 0, count = 0;
const frame = now => {
  const raw = (now - before) / 1000, dt = Math.min(0.1, raw); before = now; const goal = scrollY, old = y; y = calm || Math.abs(goal - y) > innerHeight * 3 ? goal : y + (goal - y) * (1 - Math.exp(-dt * 9)); if (Math.abs(goal - y) < 0.4) y = goal;
  if (!document.hidden && (!calm || dirty || old !== y)) { show(y, calm ? 1.3 : (now - start) / 1000); dirty = false; }
  if (ready && !calm && !document.hidden && raw < 0.4) { slow += dt; if (++count === 45) { const each = slow / count; if (each > 0.027 && quality > 0.8) { quality = 0.8; measure(); } else if (each > 0.027 && world.level > 0) world.detail(world.level - 1); else if (each > 0.030 && quality > 0.5) { quality = Math.max(0.5, quality * (each > 0.05 ? 0.72 : 0.85)); measure(); }  slow = count = 0; } } // a slower computer gets a slightly softer picture instead of a slow one
  if (!window.filmStop) requestAnimationFrame(frame);
};
let wide = innerWidth; const again = () => { measure(); dirty = true; }; addEventListener('resize', () => { if (innerWidth !== wide || innerWidth > 900) { wide = innerWidth; again(); } }); document.fonts && document.fonts.ready.then(again); addEventListener('load', again); requestAnimationFrame(frame);
build().then(() => { dirty = true; }).catch(e => { console.error(e); page.classList.remove('moving'); page.classList.add('still'); window.filmStop = true; }); // no 3D here: show the words as a simple page
window.filmShow = (id, p, t) => { const el = document.getElementById(id), a = el.getBoundingClientRect().top + scrollY; scrollTo({ top: a + el.offsetHeight * p, behavior: 'instant' }); y = scrollY; runBefore = t; show(y, t); return stage && stage.gl.info.render.triangles; };
window.filmReady = () => ready && cards.length === 6; window.filmInfo = () => ({ quality, level: world.level, pixels: stage.pixels, triangles: stage.gl.info.render.triangles });
