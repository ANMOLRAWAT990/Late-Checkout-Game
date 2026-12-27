// One body for each thing that hunts you, so you can tell who it is from the outline alone.
// The Porter, the Tall Guest, the Listener and the Caller are one creature: they share the grey skin and the hands that are too long.
// The mother, the bride and the dancers are people, so they keep human proportions and clothes.
import * as THREE from './vendor/three.module.min.js';
import { mat, boxG } from './world.js';
const cyl = (a, b, h, n = 7, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open), ball = (r, a = 9, b = 7) => new THREE.SphereGeometry(r, a, b);
const add = (p, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const grp = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const strip = (J, o = {}) => { J.rags.forEach(r => { r.visible = false; }); if (o.head) J.skull.visible = false; };
// a pose laid over the usual one, every frame
const posture = (J, f) => { const r0 = J.aRest, i0 = J.idle; let p = 'stand'; J.aRest = q => { p = q; r0(q); if (q !== 'crawl') f(q, 0, 0); }; J.reach = a => J.aRest(a ? 'reach' : 'stand'); J.idle = (t, k = 1) => { i0(t, k); f(p, t, k); }; J.aRest('stand'); };
const reachAll = (J, k) => { for (const A of [J.aL, J.aR]) { A.a.scale.y = k; } };

const KIND = {
  // Guddu's mother, 1971: a small bent woman under a shawl, holding out a candle to look for him
  mother(J, W) {
    strip(J); const shawl = mat({ map: W.T.cloth('#5a3a3a', '#1c1010'), side: 2 }), sari = mat({ map: W.T.cloth('#3a5a4a', '#101c16'), side: 2 }), wax = mat({ color: 0xcfc4a0, emissive: 0x3a3020 }), fl = new THREE.MeshBasicMaterial({ color: 0xffc060, fog: false });
    const sk = grp(J.hips, 0, -.06, 0); add(sk, cyl(.15, .4, .98, 11, true), sari, 0, -.4, 0); add(J.chest, cyl(.1, .31, .56, 10, true).scale(1, 1, .8), shawl, 0, .08, 0); const hood = grp(J.head); add(hood, new THREE.SphereGeometry(.185, 12, 8, .95, 4.4, 0, 2.1).scale(.95, 1.2, 1.1), shawl, 0, .015, -.02); add(J.neck, cyl(.1, .22, .22, 9, true), shawl, 0, .06, -.02);
    const c = grp(J.aR.h, 0, -.1, .04); add(c, cyl(.018, .02, .15, 7), wax, 0, -.02, .02, 1.5); J.flame = add(c, new THREE.ConeGeometry(.014, .05, 6).scale(1, 1, 1), fl, 0, 0, .12, 1.5); J.flame.castShadow = false; add(J.aL.h, boxG(.09, .05, .19), mat({ color: 0x6a2018 }), 0, -.09, .03); // his shoe
    J.g.scale.setScalar(.92); posture(J, (p, t) => { J.spine.rotation.x = .62; J.chest.rotation.x = .42; J.neck.rotation.x = -.8; J.neck.rotation.z = .1; J.hips.position.y = .9; if (p === 'stand') { J.aR.a.rotation.set(-1.35, 0, .1); J.aR.e.rotation.set(-.35, 0, 0); J.aL.a.rotation.set(-.5, 0, -.12); J.aL.e.rotation.x = -.9; } J.flame.scale.setScalar(1 + Math.sin(t * 19) * .2); });
  },
  // The Tall Guest, 1979: the Porter before he had a face. Almost touches the ceiling. No eyes, only a mouth.
  tall(J, W) {
    strip(J, { head: 1 }); const wet = J.skin; wet.color.setHex(0x8d948f); wet.transparent = true; const coat = mat({ color: 0x141617, side: 2, transparent: true }), pale = mat({ color: 0x7e827a, transparent: true, emissive: 0x0a0b0b }), blk = new THREE.MeshBasicMaterial({ color: 0, transparent: true }), tooth = mat({ color: 0xa89a70, transparent: true });
    const h = J.newHead = grp(J.head); add(h, ball(.13, 16, 12).scale(.8, 1.62, .95), pale, 0, .05, 0); add(h, ball(.09, 10, 7).scale(.95, .34, .5), blk, 0, -.055, .092); for (let i = 0; i < 9; i++) { const a = (i - 4) * .27; for (const s of [-1, 1]) add(h, new THREE.ConeGeometry(.0075, .034, 4), tooth, Math.sin(a) * .08, -.055 + s * -.012 + s * .022, .068 + Math.cos(a) * .058, s > 0 ? Math.PI : 0); }
    for (const s of [-1, 1]) add(h, ball(.035, 7, 5).scale(1, .7, .35), mat({ color: 0x7f847c, transparent: true }), s * .045, .08, .105); // where the eyes should be
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; add(J.hips, new THREE.PlaneGeometry(.15, .8 + (i % 3) * .16), coat, Math.cos(a) * .13, -.36, Math.sin(a) * .1, 0, -a + 1.57, 0); } add(J.chest, cyl(.19, .13, .42, 9, true).scale(1, 1, .7), coat, 0, .12, 0);
    J.lL.a.scale.y = J.lR.a.scale.y = 1.3; reachAll(J, 1.42); J.neck.scale.y = 1.35; J.head.scale.y = .8; J.fadeMats = [wet, coat, pale, blk, tooth];
    posture(J, p => { J.hips.position.y = 1.25; J.spine.rotation.x = .1; J.chest.rotation.x = .12; J.neck.rotation.set(.42, 0, .22); J.head.rotation.x += .1; if (p === 'stand') { J.aL.a.rotation.set(.02, 0, -.06); J.aR.a.rotation.set(.02, 0, .06); J.aL.e.rotation.x = J.aR.e.rotation.x = -.08; } });
    J.opacity = k => { for (const m of J.fadeMats) { m.opacity = k; m.depthWrite = k > .6; } J.g.traverse(o => { if (o.isMesh) o.castShadow = k > .6; }); };
  },
  // The Listener, 1962: the first shape. Born in the dark, so it never grew eyes. Four arms, and ears like shovels.
  listener(J, W) {
    strip(J, { head: 1 }); const mud = mat({ map: W.T.flesh, color: 0x6a5138 }), stone = mat({ color: 0x3a332a }), ear = mat({ color: 0x4e3a2c, side: 2 }), blk = new THREE.MeshBasicMaterial({ color: 0x050302 });
    const h = J.newHead = grp(J.head); add(h, ball(.15, 12, 9).scale(1.1, .82, 1.15), mud); add(h, ball(.05, 8, 6).scale(1.3, .55, .5), blk, 0, -.045, .15); for (const s of [-1, 1]) { const e = add(h, new THREE.CircleGeometry(.21, 10, 0, 6.28).scale(.72, 1, 1), ear, s * .23, .07, -.02, 0, s * .75, s * -.35); e.castShadow = true; add(h, new THREE.CircleGeometry(.09, 8).scale(.6, 1, 1), blk, s * .2, .05, .01, 0, s * .75, 0); }
    for (let i = 0; i < 9; i++) add(J.chest, ball(.07 + (i % 3) * .035, 5, 4), i % 2 ? stone : mud, ((i % 3) - 1) * .11, .02 + Math.floor(i / 3) * .12, -.14, i, i * 2);
    J.extra = []; for (const s of [-1, 1]) { const a = grp(J.spine, s * .13, .2, 0), b = grp(a, 0, -.42, 0); add(a, cyl(.04, .028, .42, 6), mud, 0, -.21, 0); add(b, cyl(.028, .018, .46, 6), mud, 0, -.23, 0); add(b, boxG(.09, .1, .03), mud, 0, -.5, 0); for (let i = 0; i < 3; i++) add(b, cyl(.007, .002, .13, 4), blk, (i - 1) * .03, -.6, 0); J.extra.push([a, b, s]); }
    J.g.scale.setScalar(1.12); const c0 = J.crawl; J.crawl = (t, sp) => { c0(t, sp); const w = t * sp; J.neck.rotation.set(-1.15, 0, Math.sin(w * .35) * .7); for (const [a, b, s] of J.extra) { const c = Math.sin(w + (s < 0 ? 1.6 : 4.7)); a.rotation.set(-1.5 + c * .6, 0, s * 1.35); b.rotation.set(-.2 - Math.max(0, c) * .5, 0, s * -1.2); } }; const r0 = J.aRest; J.aRest = p => { r0(p); for (const [a, b, s] of J.extra) { a.rotation.set(p === 'reach' ? -1.3 : -.2, 0, s * .8); b.rotation.set(-.5, 0, s * -.6); } }; J.reach = a => J.aRest(a ? 'reach' : 'stand'); J.aRest('stand');
  },
  // The Caller: the shape that stands outside. A thing made of branches with three mouths, one for each voice it borrowed.
  caller(J, W) {
    strip(J, { head: 1 }); const bark = mat({ map: W.T.flesh, color: 0x4a4a42 }), wood = mat({ color: 0x17140f }), moss = mat({ map: W.T.cloth('#2e3a2a', '#0a0e08'), side: 2 }), blk = new THREE.MeshBasicMaterial({ color: 0x030202 }), lip = mat({ color: 0x5a2420 });
    const h = J.newHead = grp(J.head); add(h, ball(.125, 12, 10).scale(.82, 2.0, .9), bark, 0, .13, 0); J.mouths = []; for (let i = 0; i < 3; i++) { const y = -.06 + i * .15; add(h, new THREE.TorusGeometry(.045, .011, 5, 12), lip, (i - 1) * .012, y, .1 - i * .006); J.mouths.push(add(h, ball(.04, 9, 7).scale(1, 1, .5), blk, (i - 1) * .012, y, .094 - i * .006)); }
    const twig = (p, L, r, d) => { add(p, cyl(r * .5, r, L, 5), wood, 0, L / 2, 0); if (d) for (let i = 0; i < 2; i++) { const g = grp(p, 0, L * (.55 + i * .42), 0); g.rotation.set((i ? -.5 : .5) + d * .1, d * 2.1 + i * 2, i ? .75 : -.75); twig(g, L * .62, r * .6, d - 1); } }; for (const [x, rz, rx, L] of [[-.12, .75, -.25, .5], [.12, -.7, -.2, .55], [-.05, .25, -.45, .62], [.07, -.3, -.4, .5]]) { const g = grp(J.chest, x, .24, -.08); g.rotation.set(rx, 0, rz); twig(g, L, .024, 2); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; add(J.chest, new THREE.PlaneGeometry(.13, .75 + (i % 4) * .2), moss, Math.cos(a) * .17, -.12, Math.sin(a) * .13, 0, -a + 1.57, 0); }
    J.g.scale.setScalar(1.22); reachAll(J, 1.2); J.lL.a.scale.x = J.lR.a.scale.x = .8; J.jaw = k => J.mouths.forEach((m, i) => m.scale.set(1, 1 + k * (1 + i * .3), 1)); posture(J, (p, t) => { J.neck.rotation.set(-.1, 0, .12 + Math.sin(t * .6) * .08); J.mouths.forEach((m, i) => { m.scale.y = .5 + Math.max(0, Math.sin(t * 5 + i * 2.1)) * .9; }); if (p === 'stand') { J.aL.a.rotation.set(-.35, 0, -.55); J.aR.a.rotation.set(-.35, 0, .55); J.aL.e.rotation.x = J.aR.e.rotation.x = -.6; } });
  },
  // One of the dancers: a shop dummy in a wedding suit that has learned to reach
  dancer(J, W) {
    strip(J, { head: 1 }); J.skin.map = null; J.skin.color.setHex(0x7c7262); J.skin.needsUpdate = true; const cloth = mat({ map: W.T.cloth('#2a2430', '#0b090d') }), seam = mat({ color: 0x4a4030 }), h = J.newHead = grp(J.head); add(h, ball(.12, 14, 10).scale(.88, 1.25, 1), J.skin); add(h, new THREE.TorusGeometry(.118, .003, 4, 20).scale(.9, 1.25, 1), seam, 0, 0, 0, 0, 1.57); add(J.chest, cyl(.21, .16, .44, 10).scale(1, 1, .66), cloth, 0, .08, 0); add(J.hips, cyl(.17, .19, .26, 10).scale(1, 1, .7), cloth, 0, -.04, 0); add(J.chest, boxG(.05, .22, .01), mat({ color: 0x7a1a1a }), 0, .14, .145); posture(J, () => { J.spine.rotation.x = .05; J.chest.rotation.x = .02; J.neck.rotation.set(-.05, 0, .35); });
  },
  // Things that only stand and look. Kept apart so that no two share an outline.
  hanged(J, W) { strip(J); const c = mat({ map: W.T.cloth('#4a3c2c', '#120d08'), side: 2 }); add(J.chest, cyl(.2, .24, .6, 9, true).scale(1, 1, .7), c, 0, 0, 0); J.neck.scale.y = 1.9; J.head.scale.y = .55; J.jaw = k => J.head.scale.set(1, .55 + k * .2, 1); posture(J, p => { J.neck.rotation.set(.1, 0, 1.0); if (p === 'stand') { J.aL.a.rotation.set(0, 0, -.02); J.aR.a.rotation.set(0, 0, .02); } }); },
  half(J, W) { strip(J); J.lL.a.visible = J.lR.a.visible = false; const m = mat({ map: W.T.cloth('#2c2118', '#0a0705'), side: 2 }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; add(J.hips, new THREE.PlaneGeometry(.12, .5 + (i % 3) * .2), m, Math.cos(a) * .1, -.2, Math.sin(a) * .08, 0, -a + 1.57); } },
};
export function dress(J, kind, W) { J.kind = kind; KIND[kind]?.(J, W); return J; }
