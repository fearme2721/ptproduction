/* THE WORLD: ground, trees, grass, leaves and the lake. Everything is built from code when the page opens.
   The forest never ends: each spot of ground always gets the same tree, however far he runs. */
import * as T from './three.js?v=10';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const WATER = -0.42; // height of the lake

/* Numbers that every material can read */
export const shared = {
  uTime: { value: 0 }, uClay: { value: 0 }, uHere: { value: new T.Vector3() }, uLake: { value: new T.Vector4(0, 9999, 20, 13) }, uCaustic: { value: 0 }, uSun: { value: new T.Vector3(0, 1, 0) }, uSunColor: { value: new T.Color() }, uGrow: { value: 1 }, uDetail: { value: null }, uBark: { value: null }, uWind: { value: 0.3 }, uSplash: { value: new T.Vector3(0, 0, -1) }, uHaze: { value: new T.Color() },
  uWet: { value: 0 }, uRain: { value: 0 }, uGust: { value: 0.4 }, uMirror: { value: null }, uMirrorAt: { value: new T.Matrix4() }, uMirrorOn: { value: 0 }, uAir: { value: new T.Color() }, uArm: { value: new T.Vector3(0.18, 1.5, 0) }, uArmTo: { value: new T.Vector3(0.7, -0.7, 0) },
};

/* The shape of the ground, once for the code and once for the graphics card. Keep the two the same. */
export function height(x, z) {
  const [cx, cz, rx, rz] = shared.uLake.value.toArray(), side = Math.abs(x), f = 1 - ((x - cx) / rx) ** 2 - ((z - cz) / rz) ** 2;
  let h = 0.3 * Math.sin(0.19 * x + 1.3) * Math.cos(0.16 * z) + 0.16 * Math.sin(0.47 * x + 0.33 * z) + 0.07 * Math.sin(1.1 * z - 0.7 * x) + 0.05 * Math.sin(1.7 * x + 0.9 * z);
  h = h * mix(0.22, 1, ss(0.8, 4, side)) + 0.4 * ss(4, 14, side); return h * (1 - ss(-0.25, 0, f)) - 0.05 * ss(-0.1, 0, f) - 6.5 * ss(0, 0.32, f);
}
export const GROUND = `
  uniform vec4 uLake; uniform float uTime, uGrow, uWind, uGust; uniform vec3 uHere, uArm, uArmTo;
  float ss(float a, float b, float v){ return smoothstep(a, b, v); }
  float hash2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float lakeAt(vec2 p){ vec2 q = (p - uLake.xy) / uLake.zw; return 1. - dot(q, q); }
  float heightAt(vec2 p){ float s = abs(p.x), f = lakeAt(p);
    float h = .3*sin(.19*p.x+1.3)*cos(.16*p.y) + .16*sin(.47*p.x+.33*p.y) + .07*sin(1.1*p.y-.7*p.x) + .05*sin(1.7*p.x+.9*p.y);
    h = h * mix(.22, 1., ss(.8, 4., s)) + .4 * ss(4., 14., s); return h * (1. - ss(-.25, 0., f)) - .05 * ss(-.1, 0., f) - 6.5 * ss(0., .32, f); }`;

/* Small repeating textures, painted once by the graphics card */
const TILE = `
  float rnd(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
  float vn(vec2 p, vec2 per){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); 
    float a = rnd(mod(i, per)), b = rnd(mod(i+vec2(1,0), per)), c = rnd(mod(i+vec2(0,1), per)), d = rnd(mod(i+vec2(1,1), per)); return mix(mix(a,b,f.x), mix(c,d,f.x), f.y); }
  float fbm(vec2 p, vec2 per){ float s = 0., a = .5; for(int i=0;i<6;i++){ s += a*vn(p, per); p *= 2.; per *= 2.; a *= .5; } return s; }`;
const BARK = `float field(vec2 u){ float w = fbm(u*vec2(4.,3.), vec2(4.,3.)); float r = 1.-abs(2.*fbm(vec2(u.x*9.+w*1.4, u.y*2.+w*.9), vec2(9.,2.))-1.); r = pow(r, 2.2); float r2 = 1.-abs(2.*fbm(vec2(u.x*22., u.y*6.+w*2.), vec2(22.,6.))-1.); return 1. - r*.75 - pow(r2,3.)*.25 + .16*fbm(u*vec2(40.,24.), vec2(40.,24.)); }`;
const LITTER = `vec2 leafy(vec2 u){ float best = -1., id = 0.; for(int l=0;l<3;l++){ float n = 7.+float(l)*3.; vec2 q = u*n, c = floor(q); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 k = c+vec2(x,y), m = mod(k,n)+float(l)*17.3; vec2 o = k+.5+(vec2(rnd(m),rnd(m+7.7))-.5)*.9-q; float a = rnd(m+3.1)*6.283; o = mat2(cos(a),-sin(a),sin(a),cos(a))*o; float e = 1.-length(o*vec2(1.5,3.4+rnd(m+1.)*1.4)); if(e>0.&&rnd(m+9.)>.35){ float z = .35+float(l)*.2+rnd(m+5.)*.2+e*.12-abs(o.y)*.5; if(z>best){best=z;id=rnd(m+11.);} } } } return vec2(best,id); }
  float field(vec2 u){ return max(leafy(u).x, .3*fbm(u*9., vec2(9.))+.12*fbm(u*40.,vec2(40.))); }`;
function bake(renderer, size, code, last) {
  const rt = new T.WebGLRenderTarget(size, size, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, depthBuffer: false, anisotropy: 8 });
  const m = new T.ShaderMaterial({ depthTest: false, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 u; ${TILE} ${code} void main(){ float e = 1./${size}.; float h = field(u); vec2 n = vec2(field(u-vec2(e,0.))-field(u+vec2(e,0.)), field(u-vec2(0.,e))-field(u+vec2(0.,e))); gl_FragColor = vec4(clamp(n*3.+.5,0.,1.), clamp(h,0.,1.), ${last}); }` });
  const s = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); renderer.setRenderTarget(rt); renderer.render(s, new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)); renderer.setRenderTarget(null); m.dispose(); return rt.texture;
}

/* Every material gets the same treatment: fine detail up close, light through thin things, ripples of light under water, and a "grey clay" switch for the making-of steps. */
export function finish(mat, { kind, vertex = '', color = '' }) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n varying vec3 vWorld, vBind, vFlat; ${GROUND}\n ${kind === 'ground' || kind === 'blade' ? 'attribute vec4 spot; varying float vTip;' : ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n ${vertex.normal || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vBind = position; ${vertex.position || ''}
        ${kind === 'hair' ? 'float away = smoothstep(.095, .165, distance(position, vec3(0., 1.775, -.02))); transformed += away * vec3(sin(uTime*9.+position.x*60.)*.004, sin(uTime*11.+position.z*50.)*.006, -.022 + sin(uTime*13.+position.x*40.)*.008) * uWind;' : ''}
        ${kind === 'shirt' ? 'float sd = sign(position.x); vec3 ap = vec3(abs(position.x), position.yz) - uArm; float al = dot(ap, uArmTo); vec3 ax = uArmTo*al, off = ap-ax; float cap = smoothstep(-.05,.05,al)*(1.-smoothstep(.13,.21,al)); vec3 slim = uArm + ax + off*(1.-.26*cap); transformed = vec3(slim.x*sd, slim.yz); float hem = smoothstep(1.34, .98, position.y); transformed.z += hem * (sin(uTime*15.+position.x*18.+position.y*9.)*.011 - .02*step(position.z,0.)) * uWind;' : ''}`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>\n vec4 wp = vec4(transformed, 1.);\n #ifdef USE_INSTANCING\n wp = instanceMatrix * wp;\n #endif\n wp = modelMatrix * wp; vWorld = wp.xyz; vFlat = inverseTransformDirection(transformedNormal, viewMatrix);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n varying vec3 vWorld, vBind, vFlat; uniform float uClay, uTime, uCaustic; uniform vec3 uSun, uSunColor, uHere; uniform vec4 uLake; uniform sampler2D uDetail, uBark; uniform float uWet, uRain; ${kind === 'ground' ? `uniform sampler2D uMirror; uniform mat4 uMirrorAt; uniform float uMirrorOn; uniform vec3 uAir; ${RINGS} float puddle; ` : ''} ${kind === 'ground' || kind === 'blade' ? 'varying float vTip;' : ''}
        float h1(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
        float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z); }
        vec3 bump(vec3 n, float h, float k){ vec3 a = dFdx(vViewPosition), b = dFdy(vViewPosition); vec3 r1 = cross(b, n), r2 = cross(n, a); float det = dot(a, r1); return normalize(abs(det)*n + sign(det)*k*(dFdx(h)*r1 + dFdy(h)*r2)); }
        float caustic(vec2 p){ float c = 0.; for(int i=0;i<3;i++){ float t = uTime*.6+float(i)*2.1; p += vec2(sin(p.y*1.7+t), cos(p.x*1.5-t))*.55; c += pow(1.-abs(sin(p.x*1.3+t*.7)*cos(p.y*1.2-t*.5)), 7.); } return c*.6; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n ${color}\n diffuseColor.rgb *= mix(1., ${{ shirt: '.55', trousers: '.5', bark: '.55', ground: '.55', hair: '.7', blade: '.8' }[kind] || '1.'}, uWet); ${kind === 'ground' ? 'puddle = smoothstep(.50,.60,n3(vec3(vWorld.x*.62+3., 4.2, vWorld.z*.40))+.05*l0.z-.02) * (1.-smoothstep(1.9,3.6,abs(vWorld.x))) * uWet * (1.-uClay); diffuseColor.rgb *= 1.-.75*puddle;' : ''}\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.46), uClay);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, ${{ skin: '.37', shirt: '.60', trousers: '.58', hair: '.24', bark: '.50', ground: '.52', blade: '.40', shoe: '.3' }[kind] || 'roughnessFactor'}, uWet); ${kind === 'ground' ? 'roughnessFactor = mix(roughnessFactor, .07, puddle);' : ''} roughnessFactor = mix(roughnessFactor, .85, uClay);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n ${{
        shirt: 'float fold = n3(vBind*vec3(15.,4.,15.)+n3(vBind*4.)*1.8)*.8 + n3(vBind*vec3(30.,9.,30.))*.2; normal = bump(normal, fold, .008+.008*smoothstep(1.35,1.,vBind.y)); normal = bump(normal, n3(vBind*900.)*step(length(vViewPosition),2.5), .0006);',
        trousers: 'float fold = n3(vBind*vec3(8.,13.,8.)+n3(vBind*6.)*2.)*.7 + n3(vBind*vec3(20.,30.,20.))*.3; float bend = exp(-pow((vBind.y-.52)/.12,2.)) + exp(-pow((vBind.y-.12)/.09,2.)) + .35; normal = bump(normal, fold, .009*bend);',
        skin: 'float close = step(length(vViewPosition),2.4); normal = bump(normal, n3(vBind*700.)*.6+n3(vBind*1500.)*.4, .00022*close); if(uWet>0.) normal = bump(normal, smoothstep(.70,.82,n3(vBind*vec3(230.,150.,230.)+vec3(0.,uTime*.8,0.)))+.6*smoothstep(.74,.84,n3(vBind*vec3(420.,300.,420.))), .0006*uWet*close);',
        bark: 'vec4 bk = texture2D(uBark, vUv*vec2(1.,.42)); vec3 ax = normalize(cross(vec3(0.,1.,.001), normalize(vFlat))); vec3 nw = normalize(normalize(vFlat) + (ax*(bk.x-.5) + vec3(0.,1.,0.)*(bk.y-.5))*2.6*uBarkOn); normal = normalize((viewMatrix*vec4(nw,0.)).xyz);',
        ground: 'vec4 lt = texture2D(uDetail, vWorld.xz*.62), l2 = texture2D(uDetail, vWorld.zx*.13+.3); vec3 nw = normalize(normalize(vFlat) + vec3(lt.x-.5+(l2.x-.5)*.6, 0., lt.y-.5+(l2.y-.5)*.6)*1.9*(1.-.97*puddle)); if(puddle>.02 && uRain>0.){ float e = .012, h0 = rings(vWorld.xz); nw = normalize(nw + vec3(h0-rings(vWorld.xz+vec2(e,0.)), 0., h0-rings(vWorld.xz+vec2(0.,e)))*1.1*puddle); } normal = normalize((viewMatrix*vec4(nw,0.)).xyz);',
      }[kind] || ''}`.replace('uBarkOn', '1.'))
      .replace('#include <opaque_fragment>', `
        #ifdef USE_SHADOWMAP
          #if NUM_DIR_LIGHT_SHADOWS > 0
            float lit = getShadowMask();
          #else
            float lit = 1.;
          #endif
        #else
          float lit = 1.;
        #endif
        vec3 eye = normalize(vWorld - cameraPosition), nn = normalize((vec4(normal, 0.) * viewMatrix).xyz); float through = pow(max(dot(eye, uSun), 0.), 3.) * lit * (1.-uClay);
        ${kind === 'skin' ? 'float wrap = max(0., dot(nn, uSun)*.6+.4) - max(0., dot(nn, uSun)); outgoingLight += diffuseColor.rgb*vec3(1.,.28,.14)*uSunColor*wrap*lit*.10*(1.-uClay);' : ''}
        ${kind === 'ground' ? 'if(puddle>.01){ vec3 r = reflect(eye, nn); r.y = abs(r.y); float f = .03+.97*pow(1.-max(0.,dot(-eye,nn)),5.); outgoingLight = mix(outgoingLight, mirrored(vWorld, nn, r, 0.), clamp(f*1.25,0.,.92)*puddle); }' : ''}
        ${kind === 'hair' ? 'outgoingLight += vec3(.085,.065,.05)*uSunColor*through*.35;' : ''}
        ${kind === 'blade' ? 'outgoingLight += diffuseColor.rgb*vec3(1.3,1.2,.5)*uSunColor*through*.3*vTip;' : ''}
        ${kind === 'shirt' || kind === 'trousers' ? 'outgoingLight += uSunColor*pow(1.-abs(dot(eye,nn)),4.)*max(0.,dot(nn,uSun)+.35)*lit*.022*(1.-uClay);' : ''}
        if(uCaustic>0.){ float c = caustic(vWorld.xz*2.4 - vWorld.y*.6); outgoingLight += diffuseColor.rgb*vec3(.65,1.,.95)*c*uCaustic*max(0.,nn.y*.75+.25)*2.6; }
        outgoingLight = min(outgoingLight, vec3(14.));
        #include <opaque_fragment>`)
      .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>');
  };
  mat.customProgramCacheKey = () => kind; return mat;
}

/* Rings where raindrops land on water */
const RINGS = `
  float hr(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float rings(vec2 p){ float s = 0.; for(int l=0;l<3;l++){ float size = .34+float(l)*.17; vec2 q = p/size+float(l)*5.3, c = floor(q); float t = uTime*(1.5-float(l)*.25)+hr(c+float(l)*9.)*7., k = floor(t), f = t-k; vec2 at = .5+(vec2(hr(c+k*1.7), hr(c+k*2.3+4.))-.5)*.5; float r = length(q-c-at), w = r-f*.46; s += sin(w*46.)*exp(-w*w*260.)*(1.-f)*(1.-f)*step(r,.49)*step(hr(c+k), uRain*.9); } return s; }
  vec3 mirrored(vec3 w, vec3 n, vec3 r, float rough){ float d = max(0., dot(r, uSun)); vec3 sky = uAir*(.8+.7*pow(d,5.)); if(uMirrorOn<.5) return sky*mix(.45, 1., smoothstep(.1,.8,r.y)); vec4 m = uMirrorAt*vec4(w,1.); vec2 q = m.xy/m.w + n.xz*vec2(.10,.22); return texture2D(uMirror, clamp(q,.002,.998)).rgb*(.9+.5*pow(d,5.)); }`;

/* A bent tube, for roots and branches */
function tube(out, path, radii, sides, scale = 1) {
  const base = out.pos.length / 3, up = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(); let run = 0;
  path.forEach((p, i) => { d.copy(path[Math.min(i + 1, path.length - 1)]).sub(path[Math.max(0, i - 1)]).normalize(); up.set(Math.abs(d.y) > 0.8 ? 1 : 0, Math.abs(d.y) > 0.8 ? 0 : 1, 0); a.crossVectors(d, up).normalize(); b.crossVectors(a, d); if (i) run += p.distanceTo(path[i - 1]);
    for (let j = 0; j <= sides; j++) { const q = j / sides * Math.PI * 2, r = radii[i] * (1 + 0.16 * Math.sin(q * 3 + i * 1.3)), c = Math.cos(q), s = Math.sin(q); out.pos.push(p.x + (a.x * c + b.x * s) * r, p.y + (a.y * c + b.y * s) * r, p.z + (a.z * c + b.z * s) * r); out.uv.push(j / sides * Math.max(1, Math.round(radii[0] * 5 * scale)), run); } });
  const w = sides + 1; for (let i = 0; i < path.length - 1; i++) for (let j = 0; j < sides; j++) { const k = base + i * w + j; out.idx.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); }
}
const vnoise = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, s = t => t * t * (3 - 2 * t), q = (a, b, c) => hash(i + a + (k + c) * 57.3, j + b); return mix(mix(mix(q(0, 0, 0), q(1, 0, 0), s(f)), mix(q(0, 1, 0), q(1, 1, 0), s(f)), s(g)), mix(mix(q(0, 0, 1), q(1, 0, 1), s(f)), mix(q(0, 1, 1), q(1, 1, 1), s(f)), s(g)), s(h)); };
// rich: every crack in the bark is real geometry, about 45,000 triangles for one tree
function tree(seed, thick, fine, rich) {
  let n = seed * 100; const r = () => hash(++n, seed), out = { pos: [], uv: [], idx: [] }, lobes = 5 + Math.floor(r() * 3), turn = r() * 6, high = 15, cols = rich ? 120 : fine ? 30 : 10, rows = rich ? 170 : fine ? 34 : 9, lean = (r() - 0.5) * 1.6, bow = (r() - 0.5) * 0.9;
  const line = y => [lean * y / high + Math.sin(y * 0.35 + seed) * bow * 0.35, bow * Math.sin(y * 0.24)], ring = Math.max(2, Math.round(thick * 4.6));
  for (let i = 0; i <= rows; i++) { const y = -0.7 + Math.pow(i / rows, 1.9) * (high + 0.7), [cx, cz] = line(Math.max(0, y)), taper = thick * (1 - 0.045 * y), flare = Math.exp(-Math.max(0, y + 0.1) * 1.5);
    for (let j = 0; j <= cols; j++) { const q = j / cols * Math.PI * 2, lobe = Math.pow(0.5 + 0.5 * Math.cos(q * lobes + turn + Math.sin(y) * 0.4), 1.6), swell = 1 + 0.07 * Math.sin(q * 3 + y * 0.8 + seed) + 0.05 * Math.sin(q * 7 + y * 1.9) + 0.04 * lobe, base = taper * swell + thick * flare * (0.28 + lobe * 1.25); let R = base; if (rich) { const F = thick / 0.085, c = Math.cos(q) * F, s = Math.sin(q) * F, bend = vnoise(c * 0.7, y * 1.3, s * 0.7) * 1.6, r1 = 1 - Math.abs(2 * vnoise(c + bend, y * 1.15, s + bend) - 1), r2 = vnoise(c * 2.4, y * 5, s * 2.4); R += (0.030 * (1 - r1 * r1) + 0.012 * r2) * Math.min(1, thick * 2.4) + 0.05 * thick * Math.max(0, vnoise(c * 0.35 + 7, y * 0.9, s * 0.35) - 0.62) * 4; } out.pos.push(cx + Math.cos(q) * R, y, cz + Math.sin(q) * R); out.uv.push(j / cols * ring, y); } }
  const w = cols + 1; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const k = i * w + j; out.idx.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
  if (fine) for (let i = 0; i < lobes; i++) { // roots crawl away from the trunk and go under the ground
    let a = (i * Math.PI * 2 - turn) / lobes, x = Math.cos(a) * thick * 0.6, z = Math.sin(a) * thick * 0.6; const long = thick * (3 + r() * 4.5), path = [], rad = [], m = 12, big = thick * (0.3 + r() * 0.2); for (let k = 0; k <= m; k++) { const t = k / m; path.push(new T.Vector3(x, thick * 0.42 * Math.pow(1 - t, 2.2) + Math.sin(t * 9 + i) * 0.05 * thick - t * t * 0.3 * thick + 0.02, z)); rad.push(big * (1 - t * 0.86)); a += (r() - 0.5) * 0.55; x += Math.cos(a) * long / m; z += Math.sin(a) * long / m; } tube(out, path, rad, rich ? 18 : 8);
  }
  const arms = fine ? 9 : 5; for (let i = 0; i < arms; i++) { const y = 3 + r() * 9, a = r() * 6.28, [cx, cz] = line(y), long = 1.4 + r() * 3.4, path = [], rad = [], m = 7; let p = new T.Vector3(cx, y, cz), up = 0.15 + r() * 0.8, q = a; for (let k = 0; k <= m; k++) { path.push(p.clone()); rad.push(thick * 0.17 * (1 - k / m * 0.88) + 0.006); q += (r() - 0.5) * 0.6; up += (r() - 0.45) * 0.4; p = p.clone().add(new T.Vector3(Math.cos(q), up, Math.sin(q)).normalize().multiplyScalar(long / m)); } tube(out, path, rad, rich ? 10 : fine ? 6 : 4);
    if (fine) for (let c = 0; c < 3; c++) { const s = path[2 + c + Math.floor(r() * 2)], b = q + (r() - 0.5) * 2.4, l = long * (0.3 + r() * 0.3), P = [0, 1, 2, 3].map(k => new T.Vector3(s.x + Math.cos(b + k * 0.15) * l * k / 3, s.y + l * k / 3 * (0.3 + r() * 0.5), s.z + Math.sin(b + k * 0.15) * l * k / 3)); tube(out, P, [0.035, 0.024, 0.014, 0.004].map(v => v * thick * 2), 4); } }
  if (rich) for (let i = 0; i < 46; i++) { // fine dead twigs all the way up
    const y = 1.6 + r() * 11, a = r() * 6.28, [cx, cz] = line(y), long = 0.35 + r() * 1.3, path = [], rad = [], m = 6; let p = new T.Vector3(cx + Math.cos(a) * thick * 0.5, y, cz + Math.sin(a) * thick * 0.5), up = r() * 0.7 - 0.25, q = a; for (let k = 0; k <= m; k++) { path.push(p.clone()); rad.push(0.013 * (1 - k / m * 0.85) * (0.6 + long * 0.5)); q += (r() - 0.5) * 0.7; up += (r() - 0.55) * 0.5; p = p.clone().add(new T.Vector3(Math.cos(q), up, Math.sin(q)).normalize().multiplyScalar((long + thick * 0.5) / m)); } tube(out, path, rad, 5);
    for (let c = 0; c < 4; c++) { const s = path[2 + c], b = q + (r() - 0.5) * 2.6, l = long * (0.15 + r() * 0.3), d = r() * 0.8 - 0.3; tube(out, [0, 1, 2, 3].map(k => new T.Vector3(s.x + Math.cos(b + k * 0.2) * l * k / 3, s.y + l * d * k / 3, s.z + Math.sin(b + k * 0.2) * l * k / 3)), [0.005, 0.004, 0.003, 0.001], 4); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(out.pos), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(out.uv), 2)); g.setIndex(out.idx); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i <= rows; i++) { const p = i * w, q = p + cols, v = new T.Vector3().fromBufferAttribute(N, p).add(new T.Vector3().fromBufferAttribute(N, q)).normalize(); N.setXYZ(p, v.x, v.y, v.z); N.setXYZ(q, v.x, v.y, v.z); } return g;
}

export function makeWorld(renderer, small) {
  const world = new T.Group(), S = small ? 0.55 : 1; shared.uBark.value = bake(renderer, small ? 512 : 1024, BARK, '1.'); shared.uDetail.value = bake(renderer, small ? 512 : 1024, LITTER, 'leafy(u).y');

  // ground
  const N = small ? 90 : 300, gp = [], gi = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const f = k => { const u = k / N * 2 - 1; return Math.sign(u) * (Math.abs(u) * 14 + Math.pow(Math.abs(u), 3) * 46); }; gp.push(f(i), 0, f(j)); if (i < N && j < N) { const k = i * (N + 1) + j; gi.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1); } }
  const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(new Float32Array(gp), 3)); gg.setAttribute('normal', new T.BufferAttribute(new Float32Array(gp.length).fill(0).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); gg.setIndex(gi);
  const place = 'vec2 at = position.xz + vec2(0., floor(uHere.z)); float e = .12;';
  const ground = new T.Mesh(gg, finish(new T.MeshStandardMaterial({ roughness: 0.96 }), { kind: 'ground', vertex: { normal: `${place} objectNormal = normalize(vec3(heightAt(at-vec2(e,0.))-heightAt(at+vec2(e,0.)), 2.*e, heightAt(at-vec2(0.,e))-heightAt(at+vec2(0.,e))));`, position: 'transformed = vec3(at.x, heightAt(at), at.y); vTip = 0.;' },
    color: 'vec4 l0 = texture2D(uDetail, vWorld.xz*.62); float big = n3(vWorld*.45), path = 1.-smoothstep(.5,2.1,abs(vWorld.x)+big*.8); vec3 soil = mix(vec3(.055,.040,.028), vec3(.085,.066,.045), l0.z), leaf = mix(vec3(.15,.085,.035), vec3(.10,.085,.04), l0.w)*(.4+l0.z), moss = vec3(.050,.075,.022)*(.6+l0.z); vec3 gc = mix(leaf, moss, smoothstep(.42,.66,n3(vWorld*.8+4.))*.9); gc = mix(gc, soil, path*.8); float wet = smoothstep(.1,-.25,vWorld.y)*step(uLake.y,9000.); gc *= mix(1.,.45,wet); diffuseColor.rgb = gc*(.35+.65*smoothstep(.1,.6,l0.z));' })); ground.frustumCulled = false; ground.receiveShadow = true; world.add(ground);

  // trees
  const KINDS = [[0.26], [0.36], [0.46], [0.62]], bark = finish(new T.MeshStandardMaterial({ roughness: 0.93, side: T.DoubleSide }), { kind: 'bark', color: 'vec4 b0 = texture2D(uBark, vUv*vec2(1.,.42)); float moss = smoothstep(.45,.75,n3(vWorld*1.6)+.35*exp(-max(0.,vWorld.y)*.7)-.12); vec3 bc = mix(vec3(.030,.023,.018), vec3(.135,.108,.085), smoothstep(.15,.95,b0.z)); bc *= .75+.5*n3(vWorld*.9); bc = mix(bc, vec3(.055,.072,.024)*(.5+b0.z), moss*.75); diffuseColor.rgb = bc*(.35+.65*smoothstep(-.1,.5,vWorld.y+.35));' }); bark.defines = { USE_UV: '' };
  const meshes = []; for (const fine of [true, false]) KINDS.forEach(([thick], k) => { const m = new T.InstancedMesh(tree(k + 1.3, thick, fine), bark, fine ? 26 : 110); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData = { fine, k }; meshes.push(m); world.add(m); });
  // close to the camera every tree is swapped for a rich one; a plain copy that nobody sees throws its shadow
  const rich = small ? [] : KINDS.map(([thick], k) => { const m = new T.InstancedMesh(tree(k + 1.3, thick, true, true), bark, 14); m.count = 0; m.receiveShadow = true; m.frustumCulled = false; world.add(m); return m; }), ghost = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }), plain = rich.map((m, k) => { const q = new T.InstancedMesh(meshes[k].geometry, ghost, 14); q.instanceMatrix = m.instanceMatrix; q.count = 0; q.castShadow = true; q.frustumCulled = false; world.add(q); return q; });
  const o = new T.Object3D(), CELL = 3.1; let level = small ? 0 : 2;
  // the big old tree with roots over the path, for the opening picture
  const giant = new T.Mesh(tree(9.7, 1.05, true, !small), bark); giant.castShadow = giant.receiveShadow = true; world.add(giant);
  function plant(z, grow, hide, eye) { // which trees stand around this spot
    meshes.forEach(m => { m.count = 0; }); rich.forEach(m => { m.count = 0; }); const c0 = Math.floor(z / CELL);
    for (let j = -11; j <= 13; j++) for (let i = -9; i <= 8; i++) {
      const cz = c0 + j, a = hash(i * 3.7 + 11, cz * 1.31), b = hash(i * 1.9, cz * 2.7 + 5), c = hash(i + 0.5, cz + 0.7); let x = (i + 0.2 + a * 0.6) * CELL, zz = (cz + 0.15 + b * 0.7) * CELL; const side = Math.abs(x);
      if (side < 2.5 || (x < -4.9 && x > -7.9) || (x < 0 && x > -4.9 && (c > 0.10 || x < -3.7)) || c > 0.86) continue; if (hide && hide(x, zz)) continue;
      const [lx, lz, rx, rz] = shared.uLake.value.toArray(); if (((x - lx) / (rx + 1.6)) ** 2 + ((zz - lz) / (rz + 1.6)) ** 2 < 1) continue;
      const near = side < 13 && Math.abs(zz - z) < 13, k = Math.floor(hash(cz + 3, i * 2.2) * 4), close = level > 1 && (Math.hypot(x - eye.x, zz - eye.z) < 11 || Math.hypot(x, zz - z) < 7) && rich[k].count < 14, m = close ? rich[k] : meshes[(near ? 0 : 4) + k]; if (m.count >= m.instanceMatrix.count) continue;
      const g = grow >= 1 ? 1 : ss(0, 1, grow * 2.4 - Math.hypot(x, zz - z) / 26 - hash(i, cz) * 0.35); if (g <= 0.001) continue; o.position.set(x, height(x, zz) - 0.05 - (1 - g) * 2, zz); o.rotation.set(0, a * 6.28, 0); const s = 0.85 + b * 0.4; o.scale.set(s * (0.3 + 0.7 * g), s * g, s * (0.3 + 0.7 * g)); o.updateMatrix(); m.setMatrixAt(m.count++, o.matrix);
    }
    meshes.forEach(m => { m.instanceMatrix.needsUpdate = true; }); rich.forEach((m, k) => { m.instanceMatrix.needsUpdate = true; plain[k].count = m.count; });
  }

  // grass, ferns and fallen leaves: one small shape each, placed thousands of times by the graphics card
  const plants = [];
  function scatter(count, cell, shape, tilt, colorCode, reach, need = 0) { // need: how strong the computer must be to draw it
    const pos = shape.pos, g = new T.BufferGeometry(); const n = pos.length / 3, P = new Float32Array(n * 3 * count), NN = new Float32Array(n * 3 * count), SP = new Float32Array(n * 4 * count), I = new (n * count > 65535 ? Uint32Array : Uint16Array)(shape.idx.length * count), side = Math.ceil(Math.sqrt(count)); let v = 0, q = 0;
    for (let c = 0; c < count; c++) { const i = c % side - side / 2, j = Math.floor(c / side) - side / 2; for (const k of shape.idx) I[q++] = k + c * n; for (let k = 0; k < n; k++, v++) { P[v * 3] = pos[k * 3]; P[v * 3 + 1] = pos[k * 3 + 1]; P[v * 3 + 2] = pos[k * 3 + 2]; NN[v * 3 + 1] = 1; SP[v * 4] = i; SP[v * 4 + 1] = j; SP[v * 4 + 2] = shape.tip[k]; SP[v * 4 + 3] = c % 7; } }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(NN, 3)); g.setAttribute('spot', new T.BufferAttribute(SP, 4)); g.setIndex(new T.BufferAttribute(I, 1));
    const code = `vec2 cc = spot.xy + vec2(${reach.toFixed(1)}, floor(uHere.z/${cell.toFixed(3)})); vec2 at = (cc + .5 + (vec2(hash2(cc), hash2(cc+31.7))-.5)*1.1)*${cell.toFixed(3)}; float ro = hash2(cc+7.1)*6.283, sz = .55+hash2(cc+3.3)*.9; mat2 rr = mat2(cos(ro),-sin(ro),sin(ro),cos(ro)); float ground = heightAt(at); float keep = step(-.02, ground+.2*step(9000.,uLake.y)) * step(hash2(cc+19.), ${tilt.keep}); vTip = spot.z;`;
    const m = new T.Mesh(g, finish(new T.MeshStandardMaterial({ roughness: 0.85, side: T.DoubleSide }), { kind: 'blade', vertex: { normal: `${code} objectNormal = normalize(vec3((rr*position.xz)*${tilt.fan.toFixed(1)}, 1.).xzy + vec3(0.,.6,0.));`, position: `vec3 pp = position*sz*keep*uGrow; pp.xz = rr*pp.xz; float t2 = spot.z*spot.z; pp.x += t2*(sin(uTime*1.7+at.x*.8+at.y*.5)*.045+sin(uTime*4.1+at.y*2.)*.012)*(.6+uGust*1.6)*${tilt.sway.toFixed(1)} + t2*uGust*.10*(.6+.6*sin(uTime*.9+at.x*.25-at.y*.35))*${tilt.sway.toFixed(1)}; vec2 pu = at-uHere.xz; float pd = length(pu); pp.xz += normalize(pu+.001)*t2*.16*exp(-pd*pd*3.)*${tilt.sway.toFixed(1)}; transformed = vec3(at.x, ground-.015, at.y)+pp;` }, color: colorCode })); m.material.customProgramCacheKey = () => 'blade' + cell + count; m.frustumCulled = false; m.receiveShadow = true; m.userData = { need, tris: q / 3 * tilt.share }; plants.push(m); world.add(m); return m;
  }
  const tuft = { pos: [], idx: [], tip: [] }; for (let b = 0; b < 11; b++) { const a = hash(b, 3) * 6.28, h = 0.16 + hash(b, 4) * 0.22, out = 0.05 + hash(b, 5) * 0.16, w = 0.0055, ox = (hash(b, 6) - 0.5) * 0.16, oz = (hash(b, 7) - 0.5) * 0.16, base = tuft.pos.length / 3; for (let k = 0; k <= 4; k++) { const t = k / 4, r = out * t * t, W = w * (1 - t * 0.92), y = h * (t - 0.28 * t * t * (out * 5)); for (const s of k < 4 ? [-1, 1] : [0]) { tuft.pos.push(ox + Math.cos(a) * r - Math.sin(a) * W * s, y, oz + Math.sin(a) * r + Math.cos(a) * W * s); tuft.tip.push(t); } } for (let k = 0; k < 3; k++) { const q = base + k * 2; tuft.idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } tuft.idx.push(base + 6, base + 7, base + 8); }
  scatter(Math.round(4900 * S), 0.34, tuft, { keep: '(.18+.62*smoothstep(.5,2.2,abs(at.x)))*smoothstep(.25,.6,hash2(floor(at*.6))+.25)', fan: 2, sway: 1, share: 0.5 }, 'diffuseColor.rgb = mix(vec3(.028,.040,.014), vec3(.115,.130,.040), vTip);', 0);
  if (!small) scatter(10000, 0.155, tuft, { keep: '(.10+.75*smoothstep(.7,2.4,abs(at.x)))*smoothstep(.3,.6,hash2(floor(at*.6))+.3)', fan: 2, sway: 1, share: 0.5 }, 'diffuseColor.rgb = mix(vec3(.030,.036,.013), vec3(.125,.115,.040), vTip)*(.7+.6*n3(vWorld*2.));', 0, 2);
  const fern = { pos: [], idx: [], tip: [] }; for (let f = 0; f < 7; f++) { const a = f / 7 * 6.28 + hash(f, 1) * 0.5, L = 0.42 + hash(f, 2) * 0.22, m = 11; for (let k = 1; k <= m; k++) { const t = k / m, r = L * t, y = L * (0.95 * t - 0.85 * t * t) + 0.03, l = 0.13 * Math.sin(Math.min(1, t * 1.15 + 0.12) * Math.PI) + 0.012; for (const s of [-1, 1]) { const b = fern.pos.length / 3, P = (u, v, dy) => { fern.pos.push(Math.cos(a) * u - Math.sin(a) * v, dy, Math.sin(a) * u + Math.cos(a) * v); fern.tip.push(t); }; if (small) { P(r - 0.017, 0, y); P(r + 0.017, 0, y); P(r + 0.05, s * l, y - l * 0.35); fern.idx.push(b, b + 1, b + 2); continue; }
    let c = b; const leaves = 9; for (let e = 0; e < leaves; e++) { const u = e / leaves, v = u * l, w = 0.021 * (1 - u * 0.8), X = r + 0.05 * u, Y = y - v * 0.35; P(X - 0.002, s * v, Y); P(X - w * 0.6, s * (v + l * 0.09), Y - w * 0.3); P(X, s * (v + l * 0.12), Y - l * 0.04); P(X + w, s * (v + l * 0.11), Y - w * 0.3); fern.idx.push(c, c + 1, c + 2, c, c + 2, c + 3); c += 4; } } } }
  scatter(Math.round(520 * S), 1.05, fern, { keep: 'step(1.5,abs(at.x))*.55', fan: 1.4, sway: 1.4, share: 0.45 }, 'diffuseColor.rgb = mix(vec3(.022,.040,.012), vec3(.075,.110,.030), vTip);', 0);
  const leaf = { pos: [], idx: [], tip: [] }; for (let k = 0; k <= 6; k++) { const t = k / 6, w = 0.025 * Math.sin(Math.pow(t, 0.75) * Math.PI) * (k % 2 ? 1.12 : 0.92) + 0.0008, y = 0.012 + 0.03 * Math.pow(Math.abs(t - 0.45) * 2, 2); leaf.pos.push(t * 0.074 - 0.037, y + 0.008, w * 0.74, t * 0.074 - 0.037, y, 0, t * 0.074 - 0.037, y + 0.010, -w * 0.74); leaf.tip.push(0.6, 0.2, 0.5); if (k) { const b = k * 3; leaf.idx.push(b - 3, b, b - 2, b - 2, b, b + 1, b - 2, b + 1, b - 1, b - 1, b + 1, b + 2); } }
  scatter(Math.round(7200 * S), 0.19, leaf, { keep: '.6', fan: 4, sway: 0, share: 0.6 }, 'float li = n3(vWorld*3.); diffuseColor.rgb = mix(vec3(.20,.095,.030), vec3(.13,.10,.035), li)*.8;', 0);

  // stones and fallen twigs
  const stone = { pos: [], idx: [], tip: [] }; for (let i = 0; i <= 9; i++) for (let j = 0; j <= 14; j++) { const a = i / 9 * Math.PI, q = (j % 14) / 14 * Math.PI * 2, x = Math.sin(a) * Math.cos(q), y = Math.cos(a), z = Math.sin(a) * Math.sin(q), r = 0.058 * (0.72 + 0.6 * vnoise(x * 1.6 + 5, y * 1.6 + 5, z * 1.6 + 5)); stone.pos.push(x * r * 1.35, y * r * 0.72 + 0.012, z * r); stone.tip.push(0.2); if (i < 9 && j < 14) { const k = i * 15 + j; stone.idx.push(k, k + 1, k + 15, k + 1, k + 16, k + 15); } }
  scatter(Math.round(900 * S), 0.62, stone, { keep: '.42', fan: 15, sway: 0, share: 0.42 }, 'diffuseColor.rgb = mix(vec3(.075,.072,.066), vec3(.16,.15,.135), n3(vWorld*26.))*(.6+.5*n3(vWorld*90.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.05,.07,.02), smoothstep(.5,.7,n3(vWorld*7.))*.7);', 0);
  const twig = { pos: [], uv: [], idx: [] }; tube(twig, [[-0.24, 0.012, 0], [-0.1, 0.03, 0.03], [0.04, 0.022, 0.0], [0.17, 0.03, 0.04], [0.29, 0.015, 0.03]].map(p => new T.Vector3(...p)), [0.010, 0.009, 0.007, 0.005, 0.002], 6); tube(twig, [[0.04, 0.022, 0], [0.12, 0.04, -0.06], [0.17, 0.03, -0.13]].map(p => new T.Vector3(...p)), [0.005, 0.004, 0.001], 5); twig.tip = twig.pos.filter((_, i) => i % 3 === 0).map(() => 0.2);
  scatter(Math.round(1100 * S), 0.55, twig, { keep: '.45', fan: 0, sway: 0, share: 0.45 }, 'diffuseColor.rgb = mix(vec3(.045,.033,.024), vec3(.11,.085,.062), n3(vWorld*40.));', 0);

  // the lake
  const lake = new T.Mesh(new T.PlaneGeometry(80, 80), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: shared, vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix*vec4(position,1.); w = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }', fragmentShader: `varying vec3 w; uniform float uTime, uClay, uRain, uMirrorOn; uniform sampler2D uMirror; uniform mat4 uMirrorAt; uniform vec3 uSun, uSunColor, uSplash, uHaze, uAir; ${RINGS}
    float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
    float wave(vec2 p){ float r = length(p-uSplash.xy), ring = uSplash.z>0. ? sin(r*7.-uSplash.z*13.)*exp(-pow((r-uSplash.z*2.2)*1.1,2.))*.045*exp(-uSplash.z*.6) : 0.; float t = uTime; return .035*vn(p*1.1+t*.35)+.018*vn(p*2.7-t*.5)+.008*vn(p*7.+t)+.004*vn(p*17.-t*1.4)+ring + (uRain>0. ? rings(p*.8)*.010*exp(-length(p-cameraPosition.xz)*.07) : 0.); }
    void main(){ float e = .02; vec3 n = normalize(vec3(wave(w.xz-vec2(e,0.))-wave(w.xz+vec2(e,0.)), 2.*e, wave(w.xz-vec2(0.,e))-wave(w.xz+vec2(0.,e)))); if(cameraPosition.y>w.y) n = normalize(n*vec3(.34,1.,.34)); vec3 v = normalize(w-cameraPosition); vec3 c;
      if(cameraPosition.y > w.y){ float f = .02+.98*pow(1.-max(0.,dot(-v,n)),5.); vec3 r = reflect(v,n); r.y = abs(r.y); vec3 sky = mirrored(w, n, r, 0.); c = mix(vec3(.004,.016,.018), sky, f) + uSunColor*pow(max(0.,dot(r,uSun)),420.)*3.; }
      else { vec3 r = refract(v,-n,1.33); float win = length(r)>.1 ? 1. : 0.; vec3 tir = vec3(.010,.060,.072)*(.6+2.*wave(w.xz)*14.); if(win>.5){ float d = max(0.,dot(r,uSun)); c = vec3(.30,.55,.52)*(.35+.65*smoothstep(0.,.8,r.y)) + uSunColor*(pow(d,40.)*.8+pow(d,500.)*6.); c = mix(tir, c, smoothstep(0.,.25,r.y)); } else c = tir; }
      gl_FragColor = vec4(mix(c, vec3(.34), uClay), 1.); }` })); lake.rotation.x = -Math.PI / 2; lake.position.y = WATER; lake.frustumCulled = false; world.add(lake);
  const count = m => m.geometry.index.count / 3;
  return { world, plant, giant, lake, ground,
    detail(v) { level = v; plants.forEach(m => { m.visible = m.userData.need <= v; }); }, get level() { return level; },
    // the mirror picture in puddles and the lake only needs the big shapes
    mirror(on) { plants.forEach(m => { m.visible = !on && m.userData.need <= level; }); ground.visible = !on; rich.forEach((m, k) => { m.visible = !on; plain[k].material = on ? bark : ghost; }); },
    triangles: () => count(ground) + (giant.visible ? count(giant) : 0) + [...meshes, ...rich].reduce((n, m) => n + count(m) * m.count, 0) + plants.reduce((n, m) => n + (m.visible ? m.userData.tris * shared.uGrow.value : 0), 0) };
}
