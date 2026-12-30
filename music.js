/* THE MUSIC. Every sound is made in the browser, there are no sound files.
   It starts as one soft chord. Each step of the film adds an instrument, and under water it goes dull. */
window.music = (() => {
  const BEAT = 60 / 84, CHORDS = [[57, 60, 64, 71], [53, 57, 60, 67], [48, 55, 60, 64], [55, 59, 62, 69]], hz = m => 440 * Math.pow(2, (m - 69) / 12);
  // the step at which each instrument joins
  const JOIN = { pad: -1, piano: 1, bass: 3, hat: 3.5, drum: 5, bell: 6, high: 8.9, rain: 7 };
  let ctx, out, dull, bus = {}, noise, next = 0, count = 0, timer, on = false, where = 0, wet = 0;
  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0; dull = ctx.createBiquadFilter(); dull.type = 'lowpass'; dull.frequency.value = 9000; const press = ctx.createDynamicsCompressor(); dull.connect(out).connect(press).connect(ctx.destination);
    const room = ctx.createConvolver(), len = ctx.sampleRate * 2.6, tail = ctx.createBuffer(2, len, ctx.sampleRate); for (let c = 0; c < 2; c++) { const q = tail.getChannelData(c); for (let i = 0; i < len; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); } room.buffer = tail; const send = ctx.createGain(); send.gain.value = 0.3; send.connect(room).connect(dull);
    for (const k in JOIN) { bus[k] = ctx.createGain(); bus[k].gain.value = 0; bus[k].connect(dull); if (k !== 'bass' && k !== 'drum' && k !== 'rain') bus[k].connect(send); }
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const q = noise.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1;
    const pour = ctx.createBufferSource(), soft = ctx.createBiquadFilter(), low = ctx.createGain(); pour.buffer = noise; pour.loop = true; soft.type = 'bandpass'; soft.frequency.value = 2600; soft.Q.value = 0.35; low.gain.value = 0.07; pour.connect(soft).connect(low).connect(bus.rain); pour.start(); // rain
  }
  function tone(k, m, t, long, vol, type = 'sine', attack = 0.01) { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.value = hz(m); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(vol, t + attack); a.gain.exponentialRampToValueAtTime(0.0005, t + long); o.connect(a).connect(bus[k]); o.start(t); o.stop(t + long + 0.05); return o; }
  function hiss(k, t, long, vol, freq) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = freq; a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(0.0005, t + long); s.connect(f).connect(a).connect(bus[k]); s.start(t, Math.random() * 0.5); s.stop(t + long); }
  function step(n, t) { // n counts half beats
    const bar = Math.floor(n / 8) % 4, k = n % 8, c = CHORDS[bar];
    if (k === 0) { c.forEach((m, i) => { tone('pad', m, t, BEAT * 5.2, 0.05, 'triangle', 1.2); tone('pad', m + 0.07 * (i % 2 ? 1 : -1), t, BEAT * 5.2, 0.035, 'sawtooth', 1.6); }); tone('high', c[2] + 12, t, BEAT * 4.4, 0.05, 'triangle', 0.5); }
    tone('piano', c[[0, 2, 1, 3, 2, 1, 3, 2][k]] + 12, t, 1.5, 0.1, 'triangle'); if (k % 3 === 0) tone('bell', c[(k / 3 + bar) % 4] + 24, t, 2.4, 0.05);
    if (k === 0 || k === 3 || k === 6) tone('bass', c[0] - 24, t, BEAT * 1.3, 0.34, 'triangle', 0.02);
    hiss('hat', t, k % 2 ? 0.09 : 0.04, 0.05, 7500);
    if (k === 0 || k === 5) { const o = tone('drum', 45, t, 0.4, 0.75); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.13); }
    if (k === 2 || k === 6) hiss('drum', t, 0.2, 0.2, 1500);
  }
  const plan = () => { while (next < ctx.currentTime + 0.25) { step(count++, next); next += BEAT / 2; } };
  const mix = () => { if (!ctx) return; const t = ctx.currentTime; for (const k in JOIN) bus[k].gain.setTargetAtTime(where >= JOIN[k] ? (wet > 0.5 && (k === 'drum' || k === 'hat' || k === 'rain') ? 0 : 1) : k === 'rain' && where < 1 ? 1 : 0, t, 0.5); dull.frequency.setTargetAtTime(wet > 0 ? 9000 * Math.pow(0.07, wet) : 9000, t, 0.3); };
  return {
    follow(at, under) { const w = Math.floor(at * 10) / 10, u = Math.round(under * 20) / 20; if (w !== where || u !== wet) { where = w; wet = u; if (on) mix(); } },
    toggle() { on = !on; if (!ctx) build(); if (on) { ctx.resume(); clearInterval(timer); next = Math.max(next, ctx.currentTime + 0.08); timer = setInterval(plan, 90); mix(); } else setTimeout(() => { if (!on) { clearInterval(timer); ctx.suspend(); } }, 900); out.gain.setTargetAtTime(on ? 0.6 : 0, ctx.currentTime, 0.2); return on; },
    level: () => ({ on, state: ctx && ctx.state, where, wet }),
  };
})();
