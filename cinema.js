/* THE FILM LOOK, used by journey.js: drifting fog, dust in the light, a glowing sky,
   and a last pass over every frame that adds bloom, grain and darker edges like a cinema lens. */
window.cinema = (T, renderer, scene, eye, places) => {
  const low = new T.Color(), top = new T.Color(), glow = new T.Color();
  const shared = { low: { value: low }, top: { value: top }, glow: { value: glow }, power: { value: 1 }, toward: { value: new T.Vector3(0, 0.12, -1) }, time: { value: 0 }, eye: { value: eye.position }, dots: { value: 1 } };
  const paint = (more) => new T.ShaderMaterial({ uniforms: shared, transparent: true, depthWrite: false, ...more });

  // Sky: one color at the horizon, one above, and a light behind the fog
  const sky = new T.Mesh(new T.SphereGeometry(150, 32, 20), paint({ side: T.BackSide, transparent: false, depthTest: false,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); }',
    fragmentShader: 'uniform vec3 low, top, glow, toward; uniform float power; varying vec3 d; void main(){ vec3 n = normalize(d); vec3 c = mix(low, top, smoothstep(0., .65, n.y)); c = mix(c, low * .55, smoothstep(0., -.7, n.y)); float g = max(dot(n, normalize(toward)), 0.); c += glow * power * (pow(g, 5.) * .32 + pow(g, 40.) * .4); gl_FragColor = vec4(c, 1.); }' }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

  // Fog: soft clouds that drift, and thin out as you reach them
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) { const a = rnd() * 6.283, r = Math.pow(rnd(), 0.7) * 78, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r * 0.6, w = 18 + rnd() * 34, q = g.createRadialGradient(x, y, 0, x, y, w); q.addColorStop(0, 'rgba(255,255,255,.13)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }
  shared.cloud = { value: new T.CanvasTexture(c) };
  const quad = new T.PlaneGeometry(1, 1), puffs = new T.InstancedBufferGeometry(); puffs.index = quad.index; puffs.attributes = { position: quad.attributes.position, uv: quad.attributes.uv };
  puffs.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(places.flatMap(p => p)), 4)); puffs.instanceCount = places.length; // x, y, z, size
  const fog = new T.Mesh(puffs, paint({
    vertexShader: 'attribute vec4 at; uniform float time; varying vec2 u; varying float a; void main(){ u = uv; float k = at.z * 1.7; vec3 o = at.xyz + vec3(sin(time * .07 + k) * 3., sin(time * .05 + k * 2.) * .7, 0.); vec4 v = viewMatrix * vec4(o, 1.); float d = -v.z; a = smoothstep(3., 17., d) * (1. - smoothstep(45., 75., d)); float r = k + time * .012; vec2 q = mat2(cos(r), -sin(r) * .5, sin(r) * .5, cos(r)) * position.xy; v.xy += q * at.w * vec2(1.7, .8) * step(.001, a); gl_Position = projectionMatrix * v; }',
    fragmentShader: 'uniform sampler2D cloud; uniform vec3 low, glow; uniform float power; varying vec2 u; varying float a; void main(){ gl_FragColor = vec4(low * 1.35 + glow * .2 * power, texture2D(cloud, u).a * a * .85); }' }));
  fog.frustumCulled = false; fog.renderOrder = 5; scene.add(fog);

  // Dust: a small cloud of specks that always surrounds you
  const N = 420, at = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) at[i] = rnd() * 26;
  const specks = new T.BufferGeometry(); specks.setAttribute('position', new T.BufferAttribute(at, 3));
  const dust = new T.Points(specks, paint({ blending: T.AdditiveBlending,
    vertexShader: 'uniform float time, dots; uniform vec3 eye; varying float a; void main(){ vec3 q = position + vec3(sin(time * .2 + position.y) * .6, time * .16, cos(time * .15 + position.x) * .6); q = mod(q - eye, 26.) - 13. + eye; vec4 v = viewMatrix * vec4(q, 1.); a = smoothstep(.6, 3., -v.z) * (1. - smoothstep(8., 13., length(v.xyz))); gl_PointSize = dots * (1.5 + fract(position.x * 7.) * 3.) * 5. / max(-v.z, .6); gl_Position = projectionMatrix * v; }',
    fragmentShader: 'uniform vec3 glow; varying float a; void main(){ float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(mix(glow, vec3(1.), .35), a * (1. - smoothstep(.1, 1., r)) * .45); }' }));
  dust.frustumCulled = false; dust.renderOrder = 6; scene.add(dust);

  // The last pass over every frame
  const Target = renderer.capabilities.isWebGL2 ? T.WebGLMultisampleRenderTarget : T.WebGLRenderTarget;
  const full = new Target(4, 4, { stencilBuffer: true }), a = new T.WebGLRenderTarget(4, 4), b = new T.WebGLRenderTarget(4, 4);
  const flat = new T.Scene(), front = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sheet = new T.Mesh(new T.PlaneGeometry(2, 2)); sheet.frustumCulled = false; flat.add(sheet);
  const pass = (uniforms, fragmentShader) => new T.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u; ' + fragmentShader });
  const bright = pass({ t: { value: full.texture }, px: { value: new T.Vector2() } }, 'uniform sampler2D t; uniform vec2 px; void main(){ vec3 c = vec3(0.); for (int x = -1; x < 2; x += 2) for (int y = -1; y < 2; y += 2) c += texture2D(t, u + px * vec2(x, y)).rgb * .25; float m = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.62, 1., m), 1.); }');
  const blur = pass({ t: { value: null }, by: { value: new T.Vector2() } }, 'uniform sampler2D t; uniform vec2 by; void main(){ vec3 c = texture2D(t, u).rgb * .2; for (int i = 1; i < 6; i++) { float f = float(i); c += (texture2D(t, u + by * f).rgb + texture2D(t, u - by * f).rgb) * (.17 - f * .0255); } gl_FragColor = vec4(c, 1.); }');
  const lens = pass({ t: { value: full.texture }, soft: { value: a.texture }, time: shared.time }, 'uniform sampler2D t, soft; uniform float time; float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + time * 7.13) * 43758.5453); } void main(){ vec2 o = u - .5; float e = dot(o, o); vec2 k = o * e * .012; vec3 c = vec3(texture2D(t, u + k).r, texture2D(t, u).g, texture2D(t, u - k).b); vec3 b = texture2D(soft, u).rgb * .5; c = c + b * (1. - min(c, 1.)); c = mix(c, c * c * (3. - 2. * c), .35); c *= 1. - smoothstep(.12, .62, e) * .7; c += (rnd(gl_FragCoord.xy) - .5) * .05; gl_FragColor = vec4(c, 1.); }');
  const run = (material, to) => { sheet.material = material; renderer.setRenderTarget(to); renderer.render(flat, front); };

  return {
    low, top, glow, toward: shared.toward.value,
    size(w, h) { full.setSize(w, h); const x = Math.max(1, w >> 2), y = Math.max(1, h >> 2); a.setSize(x, y); b.setSize(x, y); bright.uniforms.px.value.set(1 / w, 1 / h); shared.dots.value = h / 500; },
    draw(time, power) {
      shared.time.value = time % 1000; shared.power.value = power;
      renderer.setRenderTarget(full); renderer.render(scene, eye);
      run(bright, a);
      for (const wide of [1, 2.4]) { blur.uniforms.t.value = a.texture; blur.uniforms.by.value.set(wide / a.width, 0); run(blur, b); blur.uniforms.t.value = b.texture; blur.uniforms.by.value.set(0, wide / a.height); run(blur, a); }
      run(lens, null);
    },
  };
};
