/* THE MAN. The body comes from the free (CC0) MakeHuman model. The clothes, the hair and all the movement are ours.

   A pose is a list of joint angles in degrees. Change them to change how he moves:
     hip, knee, ankle    [left, right]   hip + is forward, knee + is bent, ankle + is toes up
     arm, elbow, out     [left, right]   arm + is forward, 180 is straight up, out is away from the body
     lean, twist, head, look             lean + is forward, head + is down, look is left and right
     face                { blink, wide, sad, open, smile } from 0 to 1 */
import * as T from './three.js?v=10';
import { finish, shared } from './world.js?v=10';

const D = Math.PI / 180, V = (x, y, z) => new T.Vector3(x, y, z), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const cycle = (list, x) => { const n = list.length, i = Math.floor(x), t = x - i, v = k => list[((i + k) % n + n) % n], a = v(-1), b = v(0), c = v(1), d = v(2); return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); };

/* One full double step of a run, in eight parts. 0 is when the left foot lands. */
const RUN = { hip: [36, 26, 6, -14, -19, 8, 42, 50], knee: [16, 42, 38, 18, 40, 98, 106, 48], ankle: [6, 16, 16, -16, -26, -8, 4, 8] };
export const STEP = 2.7; // metres in one double step
export const poses = {
  run(phase) {
    const x = phase * 8, leg = k => [cycle(RUN[k], x), cycle(RUN[k], x + 4)], wave = Math.sin((x - 0.6) / 8 * Math.PI * 2), beat = Math.cos((x - 1.2) / 4 * Math.PI * 2);
    return { hip: leg('hip'), knee: leg('knee'), ankle: leg('ankle'), arm: [-22 - wave * 33, -22 + wave * 33], elbow: [74 - wave * 12, 74 + wave * 12], out: [4, 4], turnArm: [14, 14], lean: 9 + beat * 1.5, twist: -wave * 8, tilt: wave * 3, head: -7 - beat * 1.5, look: 0, float: Math.max(0, -beat) * 0.05, ground: 1, fist: 0.75, wind: 1, face: { blink: 0, wide: 0, sad: 0.25, open: 0.22 + beat * 0.06, smile: 0 } };
  },
  stand: t => ({ hip: [2, -3], knee: [3, 4], ankle: [1, 1], arm: [-2 + Math.sin(t * 0.9) * 1.2, 2], elbow: [14, 18], out: [5, 5], turnArm: [0, 0], lean: 1 + Math.sin(t * 1.1) * 0.7, twist: 0, tilt: 0, head: -5 + Math.sin(t * 0.5) * 2, look: Math.sin(t * 0.23) * 14, float: 0, ground: 1, fist: 0.3, wind: 0.15, face: { blink: 0, wide: 0, sad: 0.2, open: 0, smile: 0 } }),
  crouch: () => ({ hip: [74, 34], knee: [92, 78], ankle: [28, 12], arm: [-62, -56], elbow: [26, 30], out: [12, 12], turnArm: [0, 0], lean: 38, twist: 0, tilt: 0, head: -26, look: 0, float: 0, ground: 1, fist: 0.5, wind: 0.6, face: { blink: 0, wide: 0.3, sad: 0.3, open: 0.1, smile: 0 } }),
  leap: () => ({ hip: [70, -34], knee: [58, 34], ankle: [-10, -34], arm: [96, -52], elbow: [22, 34], out: [22, 34], turnArm: [0, 0], lean: 14, twist: 14, tilt: 0, head: -12, look: 0, float: 0, ground: 0, fist: 0.1, wind: 1, face: { blink: 0, wide: 0.7, sad: 0, open: 0.45, smile: 0.2 } }),
  fall: () => ({ hip: [52, 14], knee: [66, 58], ankle: [-14, -26], arm: [118, 72], elbow: [28, 40], out: [44, 52], turnArm: [0, 0], lean: 6, twist: 6, tilt: 0, head: 6, look: 0, float: 0, ground: 0, fist: 0.05, wind: 1, face: { blink: 0.1, wide: 0.8, sad: 0.2, open: 0.4, smile: 0 } }),
  sink: t => ({ hip: [38 + Math.sin(t * 0.5) * 6, 16 + Math.sin(t * 0.43 + 1) * 7], knee: [44 + Math.sin(t * 0.47) * 8, 34 + Math.sin(t * 0.4 + 2) * 9], ankle: [-28, -34], arm: [74 + Math.sin(t * 0.52) * 9, 98 + Math.sin(t * 0.45 + 2) * 9], elbow: [26, 20], out: [30 + Math.sin(t * 0.4) * 6, 36], turnArm: [0, 0], lean: -12, twist: Math.sin(t * 0.3) * 5, tilt: 0, head: -24 + Math.sin(t * 0.36) * 4, look: 10, float: 0, ground: 0, fist: 0.18, wind: 0.2, face: { blink: 0.92, wide: 0, sad: 0.1, open: 0.08, smile: 0 } }),
  rise: t => ({ hip: [4 + Math.sin(t * 2.4) * 17, 4 - Math.sin(t * 2.4) * 17], knee: [20 + Math.sin(t * 2.4 + 1) * 14, 20 - Math.sin(t * 2.4 + 1) * 14], ankle: [-42, -42], arm: [166 + Math.sin(t * 1.2) * 6, 26 + Math.sin(t * 1.2) * 22], elbow: [12, 26], out: [8, 40], turnArm: [0, 0], lean: 2, twist: 8, tilt: 0, head: -34, look: 0, float: 0, ground: 0, fist: 0.05, wind: 0.2, face: { blink: 0, wide: 0.5, sad: 0, open: 0.1, smile: 0.4 } }),
};
export function blend(a, b, t) { if (typeof a === 'number') return mix(a, b, t); const q = Array.isArray(a) ? [] : {}; for (const k in a) q[k] = blend(a[k], b[k], t); return q; }

const q1 = new T.Quaternion(), q2 = new T.Quaternion(), v1 = new T.Vector3();
export function makeMan(source, look) { // look gives another material, for the grey copies
  const root = new T.Group(), body = source.clone(true); root.add(body); body.updateMatrixWorld(true);
  const bones = {}, meshes = []; body.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isSkinnedMesh) meshes.push(o); });
  const originals = {}; source.traverse(o => { if (o.isSkinnedMesh) originals[o.name] = o; });
  for (const m of meshes) { const from = originals[m.name].skeleton; m.bind(new T.Skeleton(from.bones.map(b => bones[b.name]), from.boneInverses), originals[m.name].bindMatrix); m.frustumCulled = false; m.castShadow = m.name !== 'lashes'; m.receiveShadow = true; if (look) m.material = look; if (m.morphTargetInfluences) m.morphTargetInfluences = m.morphTargetInfluences.slice(); }
  const rest = {}, place = {}; for (const n in bones) { rest[n] = bones[n].getWorldQuaternion(new T.Quaternion()); place[n] = bones[n].getWorldPosition(new T.Vector3()); }
  if (place.upperarm_l) { shared.uArm.value.copy(place.upperarm_l); shared.uArmTo.value.copy(place.lowerarm_l).sub(place.upperarm_l).normalize(); }
  const names = Object.keys(bones), inv = {}; for (const n in rest) inv[n] = rest[n].clone().invert();
  const set = (n, q) => { const b = bones[n], p = b.parent.isBone ? inv[b.parent.name] : q2.identity(); b.quaternion.copy(p).multiply(q).multiply(rest[n]); }; // turn a bone around the axes of the standing body
  const Q = () => new T.Quaternion(), rot = (axis, deg) => Q().setFromAxisAngle(axis, deg * D);
  const skin = meshes.find(m => m.name === 'skin'), hipY = place.pelvis.y, sole = {}; for (const s of 'lr') sole[s] = [bones['foot_' + s], bones['ball_' + s]].map((b, i) => b.worldToLocal(V(place['ball_' + s].x, 0, i ? place['ball_' + s].z + 0.075 : place['foot_' + s].z - 0.05)));
  const arms = {}; for (const [s, k] of [['l', 1], ['r', -1]]) { const dir = place['lowerarm_' + s].clone().sub(place['upperarm_' + s]).normalize(), fore = place['hand_' + s].clone().sub(place['lowerarm_' + s]).normalize(); arms[s] = { drop: Math.atan2(Math.abs(dir.x), -dir.y) / D * k, flex: fore.clone().cross(Z).normalize(), fore, curl: fore.clone().cross(V(-k * -fore.y, -Math.abs(fore.x), 0).normalize()).normalize(), k }; }
  const joints = s => ['middle_01_', 'middle_02_', 'middle_03_'].map(n => place[n + s]); for (const s of 'lr') { const [a, b, c] = joints(s), axis = b.clone().sub(a).cross(c.clone().sub(b)); if (axis.length() > 1e-6) arms[s].curl = axis.normalize(); } // fingers bend the way they already lean
  const fingers = names.filter(n => /^(index|middle|ring|pinky|thumb)/.test(n));

  function apply(p, time = 0) {
    set('pelvis', rot(Y, p.twist * 0.7).multiply(rot(Z, p.tilt)).multiply(rot(X, p.lean * 0.45)));
    const back = p.lean * 0.55 / 3; for (const [n, k] of [['spine_01', 0.3], ['spine_02', 0.45], ['spine_03', 0.6]]) set(n, rot(Y, -p.twist * k * 1.4).multiply(rot(Z, -p.tilt * 0.4)).multiply(rot(X, back)));
    set('neck_01', rot(X, p.head * 0.4).multiply(rot(Y, p.look * 0.4))); set('head', rot(X, p.head * 0.6).multiply(rot(Y, p.look * 0.6)));
    ['l', 'r'].forEach((s, i) => {
      const a = arms[s], k = a.k;
      set('thigh_' + s, rot(X, -p.hip[i] - p.lean * 0.45).multiply(rot(Z, -k * 3.5))); set('calf_' + s, rot(X, p.knee[i])); set('foot_' + s, rot(X, -p.ankle[i]).multiply(rot(Z, k * 2))); set('ball_' + s, rot(X, -clamp(-p.ankle[i] - 4, 0, 24) * p.ground));
      set('clavicle_' + s, rot(Z, k * (clamp((p.arm[i] - 70) / 110) * 28 - 13)).multiply(rot(Y, -k * clamp(p.arm[i] / 90, -0.6, 1) * 8)));
      set('upperarm_' + s, rot(X, -p.arm[i]).multiply(rot(Z, k * p.out[i] - a.drop)).multiply(Q().setFromAxisAngle(a.fore, k * -p.turnArm[i] * D)));
      set('lowerarm_' + s, Q().setFromAxisAngle(a.flex, p.elbow[i] * D)); set('hand_' + s, Q().setFromAxisAngle(a.curl, 6 * D));
    });
    for (const n of fingers) { const s = n.slice(-1), a = arms[s], thumb = n.startsWith('thumb'), second = n.includes('_01') ? 0.8 : 1.15; set(n, Q().setFromAxisAngle(a.curl, (8 + p.fist * (thumb ? 26 : 66)) * second * D)); }
    if (skin && skin.morphTargetDictionary) { const blink = p.ground && time % 3.7 < 0.14 ? 1 : p.face.blink; for (const n in p.face) skin.morphTargetInfluences[skin.morphTargetDictionary[n]] = n === 'blink' ? blink : p.face[n]; }
    // stand on the lowest foot, so he never floats or sinks into the ground
    bones.pelvis.position.copy(bones.pelvis.parent.worldToLocal(v1.copy(place.pelvis).applyMatrix4(root.matrixWorld)));
    root.updateMatrixWorld(true);
    if (p.ground) { let low = 9; for (const s of 'lr') for (const k of [0, 1]) low = Math.min(low, root.worldToLocal((k ? bones['ball_' + s] : bones['foot_' + s]).localToWorld(v1.copy(sole[s][k]))).y); v1.copy(place.pelvis); v1.y += (p.float - low) * p.ground; bones.pelvis.position.copy(bones.pelvis.parent.worldToLocal(v1.applyMatrix4(root.matrixWorld))); root.updateMatrixWorld(true); }
  }
  return { root, body, bones, meshes, apply, hipY, headAt: v => bones.head.getWorldPosition(v) };
}

/* What he is made of. The folds, the skin and the hair get their fine detail in the shader. */
export function dress(source) {
  const make = { skin: { roughness: 0.55, color: 0xe6efe9 }, eyes: { roughness: 0.06 }, hair: { roughness: 0.4, side: T.DoubleSide }, lashes: { roughness: 0.9, side: T.DoubleSide }, shirt: { roughness: 1, side: T.DoubleSide }, trousers: { roughness: 0.9, side: T.DoubleSide }, shoe_l: { roughness: 0.75 }, shoe_r: { roughness: 0.75 } };
  source.traverse(o => { if (!o.isSkinnedMesh) return; o.material = finish(new T.MeshStandardMaterial({ vertexColors: true, ...make[o.name] }), { kind: o.name.split('_')[0] }); });
}
