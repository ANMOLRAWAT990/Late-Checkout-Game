// What a place does to a sound. Each kind of room has its own echo, worked out here from its size and what it is made of. No browser parts.
// [seconds to die away, how dull the walls make it 0-1, first reflections in ms, how loud, late slap in ms]
export const PLACES = {
  corridor: [1.7, .45, [9, 17, 26, 34, 43, 52, 61], .55, 0], lobby: [1.25, .5, [13, 21, 29, 38], .48, 0], room: [.55, .66, [6, 11, 15, 22], .4, 0], small: [.34, .72, [4, 7, 11], .34, 0],
  cupboard: [.14, .9, [1.5, 2.6, 4], .3, 0], stone: [2.2, .3, [8, 19, 27, 41, 58], .66, 0], outside: [.3, .85, [], .13, 190], car: [.09, .85, [1.2, 2.1, 3.3], .22, 0],
};
export function placeEcho(name, sr, max = 9) {
  const [rt, dull, early, , slap] = PLACES[name], n = Math.floor(Math.min(max, rt * 1.05 + slap / 1000 + .05) * sr), d = new Float32Array(n), k = 6.9 / rt; let y = 0; const s0 = Math.floor((slap ? slap / 1000 : (early[0] || 2) / 1000) * sr);
  for (let i = s0; i < n; i++) { const t = (i - s0) / sr, open = Math.max(.02, (1 - dull) * Math.exp(-t * 1.6 / rt)); y += open * (Math.random() * 2 - 1 - y); d[i] = y * Math.exp(-t * k) * (1 - Math.exp(-t * 90)) / Math.sqrt(open); }
  early.forEach((ms, i) => { const at = Math.floor(ms * (1 + (Math.random() - .5) * .08) / 1000 * sr), a = 1.6 * Math.pow(.8, i) * (i % 2 ? -1 : 1), w = Math.max(1, Math.round(dull * 9)); for (let j = 0; j < w && at + j < n; j++) d[at + j] += a / w * 1.4; });
  return d;
}
