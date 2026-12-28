// Sound. Real recordings from snd/ and voices from voice/ first; every effect also has a synthesised version that plays until (or if) the file is missing.
import { DEV } from './tester.js';
import { makeMusic } from './music.js';
import { defs, make, echo } from './synth.js';
import { PLACES, placeEcho } from './space.js';
let ctx, master, wet, sfx, room, beds, noiseB, brownB;
const buf = {};
export const A = { ready: false, vol: 0.9 };
const R = Math.random;
const listener = { x: 0, y: 1.6, z: 0 };

// Sounds are made in a worker while the menu is open, or here the moment one is needed. Nothing blocks the start.
const PHONE = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches, SR = PHONE ? 22050 : 44100;
const mk = (ch, n, sr) => { try { return new AudioBuffer({ numberOfChannels: ch, length: Math.floor(n), sampleRate: sr }); } catch (e) { return ctx ? ctx.createBuffer(ch, Math.floor(n), sr) : null; } };
const keep = (name, d) => { const b = mk(1, d.length, SR); if (!b) return null; b.copyToChannel(d, 0); return buf[name] = b; };
function bake(name) { return buf[name] || (defs[name] ? keep(name, make(name, SR)) : undefined); }
export const baked = () => Object.keys(buf).length + ' ready, ' + Object.keys(defs).length + ' to go';
let worker = null, onIr = null; const slowBake = () => { const k = Object.keys(defs).find(k => !buf[k]); if (!k) return; const go = window.requestIdleCallback || (f => setTimeout(f, 24)); go(() => { bake(k); slowBake(); }, { timeout: 200 }); };
export function bakeAll() { if (worker !== null) return; try { worker = new Worker(new URL('./synthworker.js', import.meta.url), { type: 'module' }); worker.onmessage = e => { const { n, d, ir, place: pk, c } = e.data; if (pk) addPlace(pk, c); if (n && !buf[n]) keep(n, d); if (ir) onIr?.(ir); }; worker.onerror = () => { worker = false; slowBake(); if (ctx) makePlaces(); onIr?.(null); }; worker.postMessage({ names: Object.keys(defs), sr: SR }); } catch (e) { worker = false; slowBake(); } }

export function initAudio() {
  if (ctx) { ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = 0.002;
  master = ctx.createGain(); master.gain.value = A.vol; master.connect(comp); comp.connect(ctx.destination);
  sfx = ctx.createGain(); sfx.connect(master); room = ctx.createGain(); beds = ctx.createGain(); beds.connect(sfx);
  noiseB = bake('_noise'); brownB = bake('_brown');
  // corridor reverb: silent until its echo has been worked out, a moment later
  const ch = PHONE ? 1 : 2, len = PHONE ? 1.4 : 2.2, rs = ctx.sampleRate;
  const conv = ctx.createConvolver(); onIr = c => { onIr = null; c ||= Array.from({ length: ch }, () => echo(len, rs)); const b = ctx.createBuffer(ch, c[0].length, rs); c.forEach((d, i) => b.copyToChannel(d, i)); conv.buffer = b; }; bakeAll(); makePlaces(); if (worker) worker.postMessage({ ir: { ch, len, rs } }); else onIr(null); wet = ctx.createGain(); wet.gain.value = 0.55; wet.connect(conv); conv.connect(master);

  A.ready = true; loadReal(); const wake = () => { if (ctx.state !== 'running' && !held) ctx.resume(); }; for (const e of ['touchend', 'pointerup', 'keydown']) addEventListener(e, wake, { passive: true }); bed(); score = makeMusic(ctx, sfx, wet, noiseB); if (DEV) window.SCORE = score; setInterval(() => { musicTick(); if (ctx.state === 'running') score.tick(); }, 50);
}

// ---- where you are --------------------------------------------------------
// Effects go through the echo of the place you stand in. Music and voices keep the old one.
const echoes = {}; let place = '';
function addPlace(k, d) { if (echoes[k]) return; const b = ctx.createBuffer(d.length, d[0].length, ctx.sampleRate), c = ctx.createConvolver(), g = ctx.createGain(); d.forEach((q, i) => b.copyToChannel(q, i)); c.buffer = b; g.gain.value = 0; c.connect(g); g.connect(master); echoes[k] = { c, g, on: false }; if (k === place) { place = ''; setPlace(k); } }
function makePlaces() { const names = Object.keys(PLACES).filter(k => !echoes[k]), ch = PHONE ? 1 : 2, sr = ctx.sampleRate, max = PHONE ? 1.2 : 9; if (worker) { for (const k of names) worker.postMessage({ place: { k, ch, sr, max } }); return; } const go = () => { const k = names.shift(); if (!k) return; addPlace(k, Array.from({ length: ch }, () => placeEcho(k, sr, max))); setTimeout(go, 60); }; go(); }
export function setPlace(k) { if (!ctx || k === place) return; place = k; for (const n in echoes) { const e = echoes[n]; if (n === k) { clearTimeout(e.t); if (!e.on) room.connect(e.c); e.on = true; tgt(e.g.gain, PLACES[n][3], .12); } else if (e.on) { tgt(e.g.gain, 0, .18); clearTimeout(e.t); e.t = setTimeout(() => { room.disconnect(e.c); e.on = false; }, 1200); } } }
// How much wall is between you and a sound: 0 none, 1 solid. The game fills this in.
let blocked = null, live = new Set(), nextHear = 0; export const setBlocked = f => { blocked = f; };
function hear(q, now) { const a = q.at, w = blocked ? blocked(listener.x, listener.z, a.x, a.z) : 0, d = Math.hypot(a.x - listener.x, a.z - listener.z), f = 18000 * Math.pow(.034, w) / (1 + d / 16), g = 1 - .42 * w; if (now) { q.f.frequency.value = f; q.g.gain.value = g; } else { tgt(q.f.frequency, f, .09); tgt(q.g.gain, g, .09); } }
// a scare takes the rain and the wind away for a moment, as a real fright does
const FRIGHT = { sting: 1, sting2: 1, screech: 1 }; function fright() { const g = beds.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.18, t, .03); g.setTargetAtTime(1, t + .9, 1.1); }
export const soundState = at => ({ wall: at && blocked ? blocked(listener.x, listener.z, at.x, at.z) : 0, place, echoes: Object.keys(echoes).length, live: live.size, on: Object.keys(echoes).filter(k => echoes[k].on) });

// ---- recordings ----------------------------------------------------------
// x_ files are generated by late-checkout-characters/sound/source/make_sounds.py, the rest are recordings
const REAL = {'porter_v':['x_porter_v0','x_porter_v1'],'porter_c':['x_porter_c0'],'mother_v':['x_mother_v0','x_mother_v1'],'mother_c':['x_mother_c0'],'bride_v':['x_bride_v0','x_bride_v1'],'bride_c':['x_bride_c0'],'tall_v':['x_tall_v0','x_tall_v1'],'tall_c':['x_tall_c0'],'listener_v':['x_listener_v0','x_listener_v1'],'listener_c':['x_listener_c0'],'caller_v':['x_caller_v0','x_caller_v1'],'caller_c':['x_caller_c0'],'dead_v':['x_dead_v0','x_dead_v1'],'dead_c':['x_dead_c0'],'hanged_v':['x_hanged_v0','x_hanged_v1'],'hanged_c':['x_hanged_c0'],'half_v':['x_half_v0','x_half_v1'],'half_c':['x_half_c0'],'shadow_v':['x_shadow_v0'],'dancer_c':['x_dancer_c0'],'rumble':['x_rumble0','x_rumble1','x_rumble2'],'whisper':['x_whisper0','x_whisper1','x_whisper2','x_whisper3'],'moan':['x_moan0','x_moan1','x_moan2'],'sob':['x_sob0','x_sob1'],'screech':['x_screech0','x_screech1'],'choir':['x_choir0'],'crack':['x_crack0','x_crack1'],'drag':['x_drag0','x_drag1','x_drag2'],'scratch':['x_scratch0','x_scratch1','x_scratch2'],'skitter':['x_skitter0','x_skitter1'],'pipes':['x_pipes0','x_pipes1','x_pipes2'],'above':['x_above0','x_above1','x_above2'],'heart':['x_heart0'],'bell':['x_bell0'],'ring':['x_ring0'],'musicbox':['x_musicbox0'],'sting':['x_sting0','x_sting1','x_sting2'],'sting2':['x_sting20','x_sting21'],'low':['x_low0','x_low1'],'riser':['x_riser0'],'breath':['gasp0','gasp1'],'pant':['pant0'],'tarab':['tarab0'],'cackle':['cackle0'],'click':['click0'],'cough':['cough0','cough1','cough2'],'creak':['creak0','x_creak0','creak1','x_creak1','creak2','x_creak2','creak3','x_creak3'],'crow':['crow0','crow1'],'cry':['cry0','cry1'],'drip0':['drip0'],'drip1':['drip1'],'drip2':['drip2'],'drip3':['drip3'],'drop':['drop0'],'evil':['evil0'],'gbreath':['gbreath0','gbreath1'],'giggle':['giggle0','giggle1'],'glass':['glass0','glass1','glass2'],'grav0':['grav0'],'grav1':['grav1'],'grav2':['grav2'],'grav3':['grav3'],'grav4':['grav4'],'groan':['groan0','groan1'],'howl':['howl0'],'knock':['knock0','x_knock0','knock1','x_knock1','knock2','x_knock2','x_knock3'],'leaf0':['leaf0'],'leaf1':['leaf1'],'leaf2':['leaf2'],'leaf3':['leaf3'],'leaf4':['leaf4'],'pound':['pound0'],'pour':['pour0'],'scrape':['scrape0'],'slam':['slam0','slam1'],'snore':['snore0'],'squelch0':['squelch0'],'squelch1':['squelch1'],'squelch2':['squelch2'],'squelch3':['squelch3'],'step0':['step0'],'step1':['step1'],'step2':['step2'],'step3':['step3'],'step4':['step4'],'step5':['step5'],'thunder':['thunder0','x_thunder0','thunder1','x_thunder1','thunder2'],'tick':['tick0','tick1'],'tile0':['tile0'],'tile1':['tile1'],'tile2':['tile2'],'tile3':['tile3'],'tile4':['tile4'],'toll':['toll0'],'wade0':['wade0'],'wade1':['wade1'],'wade2':['wade2'],'wade3':['wade3'],'wail':['wail0','wail1'],'yowl':['yowl0','yowl1']}, LOOPS = {rain:4.2,roof:4.2,wind:4.7444,gale:4.2,crickets:4.2,fire:4.2,flies:4.2,alarm:2.4};
// some sounds are better as a recording with the old synthesised body underneath
const MIX = { slam: .7, pound: .8, gbreath: .45, thunder: .5 }, LVL = { listener_v: 1.7, bride_v: 1.3, dead_v: 1.2, rumble: 1.3, step: .8, tile: .75, grav: .8, leaf: .8, tick: .55, click: .5, breath: .8, gbreath: 1.1, thunder: 1.2, knock: 1.05, scrape: .55, yowl: .5, alarm: .5 }, ALSO = {};
// Generated sounds are kept at a lower rate: the dark ones have nothing up there to lose, and it takes a third to a half of the memory
const DARK = /^x_(rumble|thunder|pipes|above|moan|choir|low|heart|tall|half|porter)/, decs = {}, decoder = key => { const r = key.startsWith('x_') ? DARK.test(key) ? 16000 : 24000 : 0; if (!r) return ctx; try { return decs[r] ??= new OfflineAudioContext(1, 1, r); } catch (e) { return ctx; } };
// the voices of the monsters of one chapter wait until that monster is made
const LATER = /^x_(mother|bride|tall|listener|caller)_/; export function readySound(k) { if (ctx) for (const n of [k + '_v', k + '_c']) for (const f of REAL[n] || []) fetchBuf(f, 'snd/' + f + '.mp3'); }
const rec = {}, getting = {}; const fetchBuf = (key, url) => getting[key] ??= fetch(url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(a => new Promise((y, n) => { const p = decoder(key).decodeAudioData(a, y, n); p?.catch?.(n); })).then(b => rec[key] = b).catch(() => { rec[key] = null; });
async function loadReal() { const all = [...new Set(Object.values(REAL).flat().filter(k => !LATER.test(k))), ...Object.keys(LOOPS).map(k => 'L_' + k)]; let i = 0; const go = async () => { while (i < all.length) { const k = all[i++]; await fetchBuf(k, 'snd/' + k + '.mp3'); if (k === 'L_rain' || k === 'L_wind' || k === 'L_roof') bedReal(); } }; for (let n = 0; n < 4; n++) go(); }
const last = {}; const realOf = name => { const v = REAL[ALSO[name] || name]; if (!v) return null; let i = Math.floor(R() * v.length); if (v.length > 1 && i === last[v[0]]) i = (i + 1) % v.length; last[v[0]] = i; const b = rec[v[i]] || rec[v[0]]; return b || null; };
export const loops = () => Object.keys(LOOPS);
// ---- playback -----------------------------------------------------------
const EXACT = { bell: 1, ring: 1, beep: 1, mring: 1, buzz: 1, toll: 1, whistle: 1, musicbox: 1, tick: 1, horn: 1, alarm: 1, click: 1, interf: 1, static: 1, tarab: 1 }; // things that must sound the same each time
export function play(name, o = {}) {
  if (ctx && !o.synth) { if (FRIGHT[name]) fright(); if (!o.loop && !EXACT[name]) o = { ...o, vary: o.vary ?? .09, gain: (o.gain ?? 1) * (.88 + R() * .24) }; }
  if (name === 'breath' && o.rate < .8 && !o.muffle) name = 'gbreath';
  if (ctx && !o.synth) { const lk = LOOPS[name] && o.loop && rec['L_' + name], r = lk || (name !== 'alarm' || !o.loop ? realOf(name) : null); if (r) { const base = name.replace(/\d$/, ''), real = playBuf(r, { ...o, gain: (o.gain ?? 1) * (LVL[ALSO[name] || base] ?? .9), loopLen: lk ? LOOPS[name] : 0 }); if (!MIX[name] || lk) return real; const syn = play(name, { ...o, synth: 1, gain: (o.gain ?? 1) * MIX[name] }); return { stop(t) { real.stop(t); syn.stop(t); }, move(p) { real.move(p); syn.move(p); }, gain(v) { real.gain(v); syn.gain(v); } }; } if (name === 'pant' || name === 'tarab') name = 'breath'; else if (/_[vc]$/.test(name)) { readySound(name.slice(0, -2)); if (name.endsWith('_c')) return play('screech', o); } }
  if (!ctx || !(buf[name] || bake(name))) return { stop() { }, move() { }, gain() { } };
  return playBuf(buf[name], o);
}
function playBuf(b, o) {
  const s = ctx.createBufferSource(); s.buffer = b; if (o.loopLen) { s.loopStart = .1; s.loopEnd = .1 + o.loopLen; } s.playbackRate.value = (o.rate || 1) * (o.vary ? 1 + (R() - .5) * o.vary : 1); s.loop = !!o.loop;
  const g = ctx.createGain(); g.gain.value = o.gain ?? 1; s.connect(g); let out = g;
  if (o.muffle) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.muffle; g.connect(f); out = f; }
  let pan, q = null;
  if (o.at) {
    const f = ctx.createBiquadFilter(), h = ctx.createGain(); f.type = 'lowpass'; f.Q.value = .4; out.connect(f); f.connect(h); out = h; q = { f, g: h, at: { x: o.at.x, z: o.at.z } }; hear(q, true); if (o.loop || b.duration > .5) { live.add(q); s.onended = () => live.delete(q); }
    pan = ctx.createPanner(); pan.panningModel = PHONE ? 'equalpower' : 'HRTF'; pan.distanceModel = 'inverse'; pan.refDistance = o.ref || 1.6; pan.rolloffFactor = o.roll ?? 1.1; setP(pan, o.at); out.connect(pan); out = pan;
  }
  out.connect(sfx); const w = ctx.createGain(); w.gain.value = o.wet ?? .5; out.connect(w); w.connect(room);
  s.start(ctx.currentTime + (o.delay || 0));
  return { stop(t = .05) { try { g.gain.setTargetAtTime(0, ctx.currentTime, t); s.stop(ctx.currentTime + t * 6); } catch (e) { } }, move(p) { if (pan) { setP(pan, p); q.at.x = p.x; q.at.z = p.z; } }, gain(v) { g.gain.setTargetAtTime(v, ctx.currentTime, .08); } };
}
function setP(p, a) { const y = a.y ?? 1.2; if (p.positionX) { p.positionX.value = a.x; p.positionY.value = y; p.positionZ.value = a.z; } else p.setPosition(a.x, y, a.z); }
export function setListener(p, fx, fy, fz) {
  if (!ctx) return; const l = ctx.listener; Object.assign(listener, p); if (live.size && ctx.currentTime > nextHear) { nextHear = ctx.currentTime + .1; for (const q of live) hear(q); }
  if (l.positionX) { l.positionX.value = p.x; l.positionY.value = p.y; l.positionZ.value = p.z; l.forwardX.value = fx; l.forwardY.value = fy; l.forwardZ.value = fz; }
  else { l.setPosition(p.x, p.y, p.z); l.setOrientation(fx, fy, fz, 0, 1, 0); }
}
// The car: two rough saws that climb with the speed, and tyres on a wet road
export function engine() { if (!ctx) return null; const g = ctx.createGain(), f = ctx.createBiquadFilter(), o = [1, 1.503, .5].map((k, i) => { const x = ctx.createOscillator(), a = ctx.createGain(); x.type = i === 2 ? 'square' : 'sawtooth'; x.frequency.value = 30 * k; a.gain.value = [.5, .22, .35][i]; x.connect(a); a.connect(f); x.start(); return [x, k]; }); f.type = 'lowpass'; f.frequency.value = 210; f.Q.value = 1.2; g.gain.value = 0; f.connect(g); g.connect(sfx); const t = loopNoise(brownB, 'bandpass', 520, .5, 0), w = loopNoise(noiseB, 'highpass', 3200, .4, 0);
  return { set(v, gas) { const n = Math.min(3, Math.floor(v / 4.2)), r = v < .5 ? 24 : 26 + (v - n * 4.2) * 5.2 + n * 3, T0 = ctx.currentTime; o.forEach(([x, k]) => x.frequency.setTargetAtTime(r * k * 1.6 + Math.random() * .7, T0, .12)); f.frequency.setTargetAtTime(190 + v * 13 + gas * 120, T0, .15); g.gain.setTargetAtTime(.1 + gas * .06, T0, .15); t.g.gain.setTargetAtTime(v * .035, T0, .2); w.g.gain.setTargetAtTime(v * .0016, T0, .2); }, stop() { const T0 = ctx.currentTime; for (const q of [g, t.g, w.g]) q.gain.setTargetAtTime(0, T0, .25); setTimeout(() => { o.forEach(([x]) => x.stop()); for (const q of [g, t.g, w.g]) q.disconnect(); }, 1800); } }; }
// ---- recorded voices -----------------------------------------------------
// fx: dry (your own head), near (in the room), phone, tape. The file for a line is fetched just before it is needed.
let VO = {}, voiceVol = 0, talk = null; export const setVoices = m => { VO = m; }; export const setVoiceVolume = v => { voiceVol = v; if (!v) hush(); }; export const hasVoice = id => !!VO[id] && voiceVol > 0 && rec['v_' + id] !== null; export const voiceDur = id => VO[id] || 0;
// G1 and g1 are the same file on Windows, so the capital ones get a prefix
const voiceFile = i => 'voice/' + (/^[A-Z]/.test(i) ? 'up_' : '') + i + '.mp3';
export const preVoice = ids => { if (ctx && voiceVol > 0) for (const i of ids) if (VO[i]) fetchBuf('v_' + i, voiceFile(i)); };
export const levelNow = () => { if (!talk) return 0; const a = talk.an, d = talk.d; a.getByteTimeDomainData(d); let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, Math.abs(d[i] - 128)); return Math.min(1, m / 60); };
export function speak(id, fx, o = {}) { // returns null when there is no recording, so the letters can blip instead
  const b = rec['v_' + id]; if (!ctx || !b || !voiceVol) return null; hush(); const s = ctx.createBufferSource(), g = ctx.createGain(), an = ctx.createAnalyser(); s.buffer = b; an.fftSize = 256; g.gain.value = 1.15 * voiceVol; let n = s; const add = (t, f, q, gn) => { const k = ctx.createBiquadFilter(); k.type = t; k.frequency.value = f; if (q) k.Q.value = q; if (gn) k.gain.value = gn; n.connect(k); n = k; };
  if (fx === 'phone') { add('highpass', 420, .7); add('lowpass', 2700, .8); add('peaking', 1500, 1, 7); } else if (fx === 'tape') { add('highpass', 180); add('lowpass', 4200); add('peaking', 1200, .8, 4); } else if (fx === 'dry') add('lowshelf', 200, 0, 2);
  if (fx === 'phone' || fx === 'tape') { const w = ctx.createWaveShaper(), c = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 2.2) * .8; } w.curve = c; n.connect(w); n = w; }
  if (o.slow) s.playbackRate.value = .55 + o.slow * .45; n.connect(g); g.connect(an); let out = g; if (o.at) { const p = ctx.createPanner(); p.panningModel = PHONE ? 'equalpower' : 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 2.4; p.rolloffFactor = .7; setP(p, o.at); g.connect(p); out = p; } out.connect(master); const w = ctx.createGain(); w.gain.value = { dry: .07, near: .5, phone: .05, tape: .25 }[fx] ?? .1; out.connect(w); w.connect(wet); s.start(); talk = { s, g, an, d: new Uint8Array(256) }; const me = talk; s.onended = () => { if (talk === me) talk = null; }; return { dur: b.duration / s.playbackRate.value };
}
export function hush() { if (!talk) return; const k = talk; talk = null; try { k.g.gain.setTargetAtTime(0, ctx.currentTime, .025); k.s.stop(ctx.currentTime + .15); } catch (e) { } }
// One short blip per letter, pitched per speaker. No recorded speech.
const TONE = { ARJUN: [215, 'triangle'], YOUNG: [250, 'triangle'], BISHT: [128, 'square'], MEERA: [395, 'triangle'], COL: [108, 'square'], LEELA: [178, 'triangle'], NIKHIL: [240, 'square'], FARAH: [205, 'square'], OMKAR: [275, 'triangle'], KIRAN: [232, 'triangle'], DEV: [262, 'square'] };
export function blip(who, fx) { if (!ctx) return; const [f, w] = TONE[who] || [200, 'triangle'], t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); let n = g; o.type = fx === 'phone' || fx === 'tape' ? 'square' : w; o.frequency.setValueAtTime(f * (.94 + R() * .14), t); o.frequency.exponentialRampToValueAtTime(f * .86, t + .05); const v = (w === 'square' ? .055 : .15) * (fx === 'near' ? .5 : 1); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .06); o.connect(g); if (fx === 'phone' || fx === 'tape') { const h = ctx.createBiquadFilter(); h.type = 'bandpass'; h.frequency.value = 1500; h.Q.value = .8; g.connect(h); const k = ctx.createGain(); k.gain.value = 2.6; h.connect(k); n = k; } n.connect(master); const q = ctx.createGain(); q.gain.value = .18; n.connect(q); q.connect(wet); o.start(t); o.stop(t + .07); }

// ---- beds: rain, drone, chase music --------------------------------------
const B = {};
function loopNoise(b, type, f, q, gain, to = sfx) { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(); g.gain.value = gain; s.connect(fl); fl.connect(g); g.connect(to); s.start(); return { g, f: fl }; }
function bed() {
  B.rain = loopNoise(noiseB, 'lowpass', 900, .3, 0, beds); B.rain2 = loopNoise(noiseB, 'bandpass', 3800, .5, 0, beds); B.wind = loopNoise(brownB, 'bandpass', 240, 1.2, 0, beds);
  const dg = ctx.createGain(); dg.gain.value = 0; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180; f.Q.value = 5; dg.connect(sfx); f.connect(dg);
  for (const q of [36.7, 37.1, 55.3, 77.9]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = q; const g = ctx.createGain(); g.gain.value = q > 60 ? .12 : .3; o.connect(g); g.connect(f); o.start(); }
  const l = ctx.createOscillator(); l.frequency.value = .07; const lg = ctx.createGain(); lg.gain.value = 90; l.connect(lg); lg.connect(f.frequency); l.start();
  B.drone = { g: dg, f };
  const cg = ctx.createGain(); cg.gain.value = 0; cg.connect(master); B.chase = cg;
  // held dissonant strings, used as danger rises
  const tg = ctx.createGain(); tg.gain.value = 0; const tf = ctx.createBiquadFilter(); tf.type = 'bandpass'; tf.frequency.value = 1300; tf.Q.value = .8; tf.connect(tg); tg.connect(sfx); const tw = ctx.createGain(); tw.gain.value = .5; tg.connect(tw); tw.connect(wet);
  for (const q of [622, 659, 932, 988, 1319, 1397]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = q; const v = ctx.createOscillator(); v.frequency.value = 5 + R() * 3; const vg = ctx.createGain(); vg.gain.value = 7; v.connect(vg); vg.connect(o.frequency); v.start(); const g = ctx.createGain(); g.gain.value = .12; o.connect(g); g.connect(tf); o.start(); }
  B.tension = tg;
}
// once the recordings arrive, real rain and wind replace the filtered noise
function bedReal() { const put = (k, name, f) => { const b = rec['L_' + name]; if (!b || !B[k] || B[k].real) return; B[k].f.disconnect(); const g = ctx.createGain(); g.gain.value = f * .72; if (k !== 'wind') B[k].f.connect(g); g.connect(B[k].g); B[k].real = 1;
  // three copies at different speeds, each swelling in its own time, so the ear cannot find the place where it repeats
  [[1, 1], [.83, .8], [1.17, .55]].slice(0, PHONE ? 2 : 3).forEach(([rate, lv], i) => { const s = ctx.createBufferSource(), a = ctx.createGain(), o = ctx.createOscillator(), og = ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = .1; s.loopEnd = .1 + LOOPS[name]; s.playbackRate.value = rate; a.gain.value = lv; o.frequency.value = [.043, .071, .029][i] * (k === 'wind' ? 1.7 : 1); og.gain.value = lv * (k === 'wind' ? .55 : .25); o.connect(og); og.connect(a.gain); o.start(); s.connect(a); a.connect(k === 'wind' ? g : B[k].f); s.start(0, R() * 3); }); }; put('rain', 'rain', 1.3); put('rain2', 'roof', 1.1); put('wind', 'wind', 1.5); }
const tgt = (p, v, t = .6) => p.setTargetAtTime(v, ctx.currentTime, t);
let rainNow = 0; export const rainLevel = () => rainNow; // the storm follows the rain
export function setBed({ rain, hiss, wind, drone, tension, muffle }, t = .6) {
  if (rain != null) rainNow = rain; if (!ctx) return;
  if (rain != null) tgt(B.rain.g.gain, rain, t); if (hiss != null) tgt(B.rain2.g.gain, hiss, t); if (wind != null) tgt(B.wind.g.gain, wind, t);
  if (drone != null) tgt(B.drone.g.gain, drone, t); if (tension != null) tgt(B.tension.gain, tension, t); if (muffle != null) tgt(B.rain.f.frequency, muffle, t);
}
let chaseOn = 0, nextT = 0, stepN = 0;
export function chaseMusic(level) { if (!ctx) return; if (level && !chaseOn) { nextT = ctx.currentTime + .02; stepN = 0; } chaseOn = level; tgt(B.chase.gain, level ? .5 * level : 0, level ? .05 : .7); }
function tone(type, f, t, d, g, cut) { const o = ctx.createOscillator(), a = ctx.createGain(), l = ctx.createBiquadFilter(); o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(Math.max(90, cut * .2), t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(l); l.connect(a); a.connect(B.chase); o.start(t); o.stop(t + d + .02); }
function musicTick() {
  if (!chaseOn || ctx.state !== 'running') return; const sp = 60 / 148 / 4; if (nextT < ctx.currentTime - .3) nextT = ctx.currentTime;
  while (nextT < ctx.currentTime + .16) {
    const b = [41.2, 41.2, 43.65, 41.2, 41.2, 61.7, 58.3, 43.65], i = stepN % 16, bar = Math.floor(stepN / 16) % 4;
    tone('sawtooth', b[i % 8] * (bar === 3 ? 1.06 : 1), nextT, sp * .95, .55, 900); tone('square', b[i % 8] * 2, nextT, sp * .6, .16, 1500);
    if (i % 4 === 0) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, nextT); o.frequency.exponentialRampToValueAtTime(38, nextT + .11); g.gain.setValueAtTime(1.1, nextT); g.gain.exponentialRampToValueAtTime(.001, nextT + .2); o.connect(g); g.connect(B.chase); o.start(nextT); o.stop(nextT + .22); }
    if (i % 4 === 2) { const s = ctx.createBufferSource(), g = ctx.createGain(), h = ctx.createBiquadFilter(); s.buffer = noiseB; h.type = 'highpass'; h.frequency.value = 5000; g.gain.setValueAtTime(.35, nextT); g.gain.exponentialRampToValueAtTime(.001, nextT + .06); s.connect(h); h.connect(g); g.connect(B.chase); s.start(nextT, R()); s.stop(nextT + .08); }
    if (i === 0 || i === 6 || i === 11) for (const f of [1245, 1319, 1865]) tone('sawtooth', f * (bar % 2 ? 1.06 : 1), nextT, sp * 1.7, .16, 5200);
    stepN++; nextT += sp;
  }
}
let score = null, musVol = .8; export function music(name, lv) { score?.set(name, lv * musVol); } export const setMusicVolume = v => { musVol = v; menuGain(); };
export function setVolume(v) { A.vol = v; menuGain(); if (master) tgt(master.gain, v, .05); }
let held = false; export function suspend(p) { held = !!p; if (ctx) p ? ctx.suspend() : ctx.resume(); }

// ---- menu and pause music. It has its own output, because pausing freezes everything in the main one.
let mc, mg, ms, mode = '', offT = 0;
function menuGain(t = .25) { if (mg) mg.gain.setTargetAtTime(mode ? A.vol * musVol * (mode === 'pause' ? .55 : .85) : 0, mc.currentTime, t); }
export function menuMusic(name) { // 'menu', 'pause' or '' for silence
  if (!mc) {
    if (!name) return; try { mc = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const sr = mc.sampleRate, nb = mc.createBuffer(1, sr * 2, sr), nd = nb.getChannelData(0), len = Math.floor(sr * 1.8), ir = mc.createBuffer(1, len, sr), d = ir.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = R() * 2 - 1;
    let y = 0; for (let i = 0; i < len; i++) { y += .3 * ((R() * 2 - 1) - y); d[i] = y * Math.exp(-i / sr * 3.2); }
    mg = mc.createGain(); mg.gain.value = 0; mg.connect(mc.destination); const cv = mc.createConvolver(), wt = mc.createGain(); cv.buffer = ir; wt.gain.value = .5; wt.connect(cv); cv.connect(mg); ms = makeMusic(mc, mg, wt, nb);
    setInterval(() => { if (mode && mc.state === 'running') ms.tick(); }, 60);
    const wake = () => { if (mode && !document.hidden && mc.state !== 'running') mc.resume()?.then?.(() => { if (mode && mc.state === 'running') { ms.tick(); menuGain(.15); } })?.catch?.(() => { }); };
    for (const e of ['pointerdown', 'mousedown', 'click', 'touchend', 'pointerup', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) mc.suspend(); else wake(); });
  }
  if (name === mode) return; mode = name; clearTimeout(offT);
  if (name) { ms.set(name, 1); if (!document.hidden) mc.resume()?.then?.(() => { if (mode && mc.state === 'running') { ms.tick(); menuGain(.2); } })?.catch?.(() => { }); menuGain(.2); } else { menuGain(.18); offT = setTimeout(() => { if (!mode) { ms.set('', 0); mc.suspend(); } }, 1100); }
}
export const menuState = () => ({ mode, state: mc?.state, gain: mg?.gain.value });
