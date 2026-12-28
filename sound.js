/* SOUND: everything you hear is made here by the browser, so there are no sound files.
   It is off until the visitor presses the button. journey.js calls sound.at(p) as you scroll. */
window.sound = (() => {
  // point of the journey, low note, brightness of the hum, wind or water, how high the wind is, beat
  const scenes = [
    [0.00, 55.0, 260, 0.10, 500, 0], [0.24, 55.0, 420, 0.12, 700, 0], [0.36, 65.4, 700, 0.04, 900, 0.7], [0.53, 65.4, 700, 0.04, 900, 0.7],
    [0.62, 73.4, 900, 0.06, 1400, 0.5], [0.74, 73.4, 900, 0.08, 1400, 0.4], [0.80, 82.4, 1300, 0.12, 1100, 0.9], [0.87, 82.4, 1300, 0.12, 1000, 0.3],
    [0.97, 49.0, 190, 0.34, 240, 0], [1.14, 49.0, 190, 0.34, 240, 0], [1.22, 87.3, 1000, 0.16, 800, 0], [1.30, 87.3, 1000, 0.16, 800, 0],
    [1.38, 55.0, 420, 0.05, 400, 0.5], [1.46, 55.0, 420, 0.05, 400, 0.5], [1.50, 55.0, 260, 0.08, 400, 0], [1.59, 55.0, 260, 0.08, 400, 0], [1.62, 73.4, 1200, 0.3, 520, 0.35], [1.74, 73.4, 1200, 0.34, 520, 0.35], [1.84, 73.4, 600, 0.10, 2600, 0], [1.90, 73.4, 600, 0.10, 2600, 0],
    [1.98, 65.4, 1500, 0.04, 900, 1], [2.04, 65.4, 1500, 0.04, 900, 1], [2.14, 98.0, 1100, 0.14, 700, 0], [2.24, 55.0, 500, 0.08, 500, 0], [2.31, 55.0, 700, 0.08, 500, 0],
  ];
  const click = [0.29, 2.26], bell = [1.522], rush = [0.98, 1.175, 1.325, 1.475, 1.6, 1.765, 1.925, 2.075, 2.225]; // a shutter click, the doorbell in Cabo, and the air as you pass a project
  let ctx, out, hum, humTone, notes = [], wind, windTone, noise, on = false, beat = 0, next = 0, step = 0, was = null, timer;

  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createGain(); out.gain.value = 0; const limit = ctx.createDynamicsCompressor(); out.connect(limit); limit.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    humTone = ctx.createBiquadFilter(); humTone.type = 'lowpass'; hum = ctx.createGain(); hum.gain.value = 0.16; humTone.connect(hum); hum.connect(out);
    notes = [[1, 'sawtooth'], [1.004, 'sawtooth'], [1.5, 'triangle'], [2.003, 'triangle'], [3, 'sine']].map(([ratio, type], i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; g.gain.value = [0.5, 0.5, 0.4, 0.3, 0.16][i]; o.connect(g); g.connect(humTone); o.start(); return { o, ratio }; });
    const air = ctx.createBufferSource(); air.buffer = noise; air.loop = true; windTone = ctx.createBiquadFilter(); windTone.type = 'bandpass'; windTone.Q.value = 0.6; wind = ctx.createGain(); air.connect(windTone); windTone.connect(wind); wind.connect(out); air.start();
  }
  function hit(when, from, to, length, loud, type) { // one short sound: a drum when type is empty, or filtered noise
    const g = ctx.createGain(); g.gain.setValueAtTime(loud, when); g.gain.exponentialRampToValueAtTime(0.001, when + length); g.connect(out);
    if (type) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = noise; f.type = type; f.frequency.setValueAtTime(from, when); f.frequency.exponentialRampToValueAtTime(to, when + length); s.connect(f); f.connect(g); s.start(when, Math.random()); s.stop(when + length); }
    else { const o = ctx.createOscillator(); o.frequency.setValueAtTime(from, when); o.frequency.exponentialRampToValueAtTime(to, when + length * 0.7); o.connect(g); o.start(when); o.stop(when + length); }
  }
  function drum() { // plans the beat a moment ahead, 92 beats a minute
    if (!on || document.hidden) return;
    if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
    while (next < ctx.currentTime + 0.3) {
      if (beat > 0.05) { if (step % 8 === 0 || step % 16 === 10) hit(next, 120, 42, 0.32, 0.55 * beat); if (step % 8 === 4) hit(next, 1800, 900, 0.14, 0.2 * beat, 'bandpass'); if (step % 2 === 0) hit(next, 7000, 6000, 0.04, 0.07 * beat, 'highpass'); }
      step++; next += 60 / 92 / 4;
    }
  }
  function at(p) {
    if (!on) { was = p; return; }
    let i = 0; while (i < scenes.length - 2 && p > scenes[i + 1][0]) i++;
    const a = scenes[i], b = scenes[i + 1], t = Math.min(1, Math.max(0, (p - a[0]) / (b[0] - a[0]))), mix = k => a[k] + (b[k] - a[k]) * t, now = ctx.currentTime;
    notes.forEach(n => n.o.frequency.setTargetAtTime(mix(1) * n.ratio, now, 0.25)); humTone.frequency.setTargetAtTime(mix(2), now, 0.2); wind.gain.setTargetAtTime(mix(3), now, 0.2); windTone.frequency.setTargetAtTime(mix(4), now, 0.2); beat = mix(5);
    const passed = q => was !== null && Math.abs(p - was) < 0.2 && (was - q) * (p - q) < 0;
    if (click.some(passed)) { hit(now, 3000, 1200, 0.05, 0.5, 'highpass'); hit(now + 0.09, 2200, 900, 0.07, 0.4, 'highpass'); }
    if (bell.some(passed)) { hit(now, 784, 780, 1.1, 0.3); hit(now + 0.42, 622, 618, 1.5, 0.3); }
    if (rush.some(passed)) hit(now, 1400, 160, 1.1, 0.5, 'lowpass');
    was = p;
  }
  const quiet = () => { if (ctx) document.hidden || !on ? ctx.suspend() : ctx.resume(); };
  document.addEventListener('visibilitychange', quiet);
  return {
    at,
    get on() { return on; },
    toggle() {
      if (!ctx) build();
      on = !on; clearInterval(timer);
      if (on) { ctx.resume(); timer = setInterval(drum, 100); at(was || 0); }
      out.gain.setTargetAtTime(on ? 0.75 : 0, ctx.currentTime, on ? 0.6 : 0.12);
      if (!on) setTimeout(quiet, 700);
      return on;
    },
  };
})();
