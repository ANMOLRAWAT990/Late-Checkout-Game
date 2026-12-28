// The characters made in Blender. Each one is a small .glb in models/. people.js still builds the old shapes and the joints that every scene moves;
// when a model has loaded, its skin is hung on those same joints and the old shapes are taken away. If a file does not load, the old body stays.
// They go through mat(), so they get the same wobble, light, fog and tape look as everything else.
import * as THREE from './vendor/three.module.min.js';
import { mat } from './world.js';
const SLUGS = ['porter', 'player', 'tara', 'colonel_rahul', 'aaditya', 'abhijay', 'saurabh', 'sohamm', 'suryansh', 'rohan', 'anmol', 'guddu', 'guddus_mother', 'kavita', 'arun_the_groom', 'francis_dsouza', 'mangal', 'devi', 'birju', 'harish', 'ma', 'pump_attendant', 'constable', 'new_caretaker', 'the_dead', 'the_hanged_man', 'the_mud_man', 'guddus_mother_1971', 'the_bride', 'the_tall_guest', 'the_listener', 'the_caller', 'the_dancer'];
const got = {}, waiting = {}, TYPE = { 5120: Int8Array, 5122: Int16Array, 5121: Uint8Array, 5123: Uint16Array, 5126: Float32Array }, SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

async function load(slug) { // only what our own files use: one skin, one JPEG, plain buffers
  const r = await fetch('models/' + slug + '.glb'); if (!r.ok) throw new Error(slug + ' ' + r.status); const buf = await r.arrayBuffer(), n = new DataView(buf).getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, n))), base = 28 + n;
  const read = i => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], T = TYPE[a.componentType], s = base + (v.byteOffset || 0) + (a.byteOffset || 0); return new T(buf.slice(s, s + a.count * SIZE[a.type] * T.BYTES_PER_ELEMENT)); };
  const skin = j.skins[0], root = j.nodes.find(q => q.children?.some(k => j.nodes[k].name === 'rig')), k = 1 / (root?.scale?.[0] || 1); // the game sets each person's height itself
  const ibm = read(skin.inverseBindMatrices), names = skin.joints.map(q => j.nodes[q].name), at = {}; names.forEach((q, i) => { const m = ibm.subarray(i * 16, i * 16 + 16), z = m[0] ** 2 + m[1] ** 2 + m[2] ** 2; at[q] = new THREE.Vector3(...[0, 4, 8].map(c => -(m[c] * m[12] + m[c + 1] * m[13] + m[c + 2] * m[14]) * k / z)); });
  const parts = {}; for (const m of j.meshes) { const p = m.primitives[0], g = new THREE.BufferGeometry(), q = read(p.attributes.POSITION), e = m.extras, pos = new Float32Array(q.length); for (let i = 0; i < q.length; i++) pos[i] = (q[i] / 32767 * e.s + e.c[i % 3]) * k; // packed by shrink_models.py
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(read(p.attributes.NORMAL), x => x / 127), 3)); g.setAttribute('uv', new THREE.BufferAttribute(read(p.attributes.TEXCOORD_0), 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(read(p.attributes.JOINTS_0), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(read(p.attributes.WEIGHTS_0), 4, true)); g.setIndex(new THREE.BufferAttribute(read(p.indices), 1)); parts[m.name.split('_')[1] || 'Body'] = g; }
  const v = j.bufferViews[j.images[0].bufferView], img = await createImageBitmap(new Blob([new Uint8Array(buf, base + (v.byteOffset || 0), v.byteLength)], { type: 'image/jpeg' }), { colorSpaceConversion: 'none' });
  const map = new THREE.Texture(img); map.flipY = false; map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.magFilter = THREE.NearestFilter; map.minFilter = THREE.NearestMipmapLinearFilter; map.needsUpdate = true;
  got[slug] = { names, at, parts, map }; for (const f of waiting[slug] || []) f(); delete waiting[slug];
}
export const modelsReady = Promise.all(SLUGS.map(s => load(s).catch(e => console.warn('model', e))));

// painted for daylight, so each kind is turned down to sit in the dark like the old bodies did
const DIM = { person: 0xd2cfca, porter: 0xb4aaa8, the_dead: 0x9a968e, the_hanged_man: 0x9a948a, the_mud_man: 0x8c8076, guddus_mother_1971: 0xb0aca6, the_tall_guest: 0xc8c8c4, the_listener: 0x83796e, the_caller: 0x8c8c86, the_dancer: 0xaaa49c };
// which joint of the game each bone of the model follows. The first bone named for a joint is the one that gives its place.
const side = (o, f) => { for (const s of ['L', 'R']) f(s, o['a' + s], o['l' + s]); };
const JOINTS = {
  person(J) { const m = { rig: J.g, hips: J.body, torso: J.body, neck: J.body, head: J.head }; side(J, (s, A, L) => { m['arm' + s] = A.a; m['elbow' + s] = A.e; m['hand' + s] = A.e; m['leg' + s] = L.l; m['knee' + s] = L.k; m['foot' + s] = L.k; }); return m; },
  ghoul(J) { const m = { rig: J.root, hips: J.hips, spine: J.spine, chest: J.chest, neck: J.neck, head: J.head }; side(J, (s, A, L) => { m['arm' + s] = A.a; m['elbow' + s] = A.e; m['hand' + s] = A.h; A.f.forEach((f, i) => { m['finger' + s + i] = f; }); m['leg' + s] = L.a; m['knee' + s] = L.e; m['foot' + s] = L.h; }); for (const [a, b, s] of J.extra || []) { m[s < 0 ? 'extraL' : 'extraR'] = a; m[s < 0 ? 'extraElbowL' : 'extraElbowR'] = b; } return m; },
  porter(J) { const m = { rig: J.rig, hips: J.hips, torso: J.torso, neck: J.stack, head: J.head, cap: J.head, eyeL: J.head, eyeR: J.head, jaw: J.jawG, back: J.back, dragged: J.dragged }; for (const s of ['L', 'R']) { const A = J['a' + s]; m['arm' + s] = A.a; m['elbow' + s] = A.e; m['hand' + s] = A.h; m['thumb' + s] = A.h; A.f.forEach(([u, v], i) => { m['finger' + s + i] = u; m['tip' + s + i] = v; }); m['leg' + s] = J['l' + s]; m['knee' + s] = J['k' + s]; m['foot' + s] = J['k' + s]; } return m; },
};
const BALL = new THREE.Sphere(new THREE.Vector3(0, .6, 0), 3.2), v3 = new THREE.Vector3();

// the shapes to take away later. Call it before anything the model does not have (an umbrella, a phone) is put in their hands
export const oldShapes = (J, keep = []) => { J.old = []; J.g.traverse(o => { if (o.isMesh && !keep.includes(o)) J.old.push(o); }); return J; };

export function wear(J, type, slug, o = {}) { const go = () => { try { put(J, type, slug, o); } catch (e) { console.warn('model', slug, e); } }; if (got[slug]) go(); else (waiting[slug] ??= []).push(go); return J; }

function put(J, type, slug, o) { const M = got[slug];
  const joint = JOINTS[type](J), place = new Map([[J.g, new THREE.Vector3()]]); for (const n of Object.keys(joint)) if (M.at[n] && !place.has(joint[n])) place.set(joint[n], M.at[n]);
  for (const [g, at] of place) { if (g === J.g) continue; g.scale.setScalar(1); let up = g.parent; while (!place.has(up)) up = up.parent; if (g !== J.hips) g.position.copy(at).sub(place.get(up)); }
  if (type === 'person') for (const A of [J.aL, J.aR]) A.a.rotation.z *= .4; // the new sleeves need less room
  const bones = M.names.map(n => joint[n]), skel = new THREE.Skeleton(bones, bones.map(b => { const p = place.get(b); return new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z); })), I = new THREE.Matrix4(), layers = J.g.children[0].layers.mask;
  const m = mat({ map: M.map, color: o.tint ?? DIM[slug] ?? DIM.person, transparent: !!J.fadeMats }), holder = { Head: J.stack, Luggage: J.back, DraggedCase: J.dragged };
  for (const [k, g] of Object.entries(M.parts)) { if (k === 'Eyes' || k === 'Glow') continue; const s = new THREE.SkinnedMesh(g, m); s.bind(skel, I); s.boundingSphere = BALL; s.castShadow = s.receiveShadow = true; s.layers.mask = layers; (holder[k] || J.g).add(s); }
  for (const x of J.old) x.removeFromParent(); J.old = []; J.fadeMats?.push(m); J.model = m;
  FIX[o.fix]?.(J, M, place);
}
const middle = (g, f = () => true) => { const p = g.attributes.position, c = new THREE.Vector3(); let n = 0; for (let i = 0; i < p.count; i++) { v3.fromBufferAttribute(p, i); if (f(v3)) { c.add(v3); n++; } } return c.divideScalar(n || 1); };
const stretch = (J, k0) => { J.jaw = k => J.head.scale.set(1 - k * .06, 1 + k * k0, 1); };
const FIX = {
  porter(J, M, place) { const hd = place.get(J.head), off = J.head.position.clone(), jaw = J.jawG.position.clone(), old = J.pose; J.eyes.forEach((e, i) => e.position.copy(middle(M.parts.Eyes, p => i ? p.x > 0 : p.x < 0)).sub(hd));
    J.pose = (dt, sp, mode, t) => { old(dt, sp, mode, t); const lunge = J.head.position.z - .1; J.torso.scale.setScalar(1); J.head.position.set(off.x, off.y, off.z + lunge); J.jawG.position.set(jaw.x, jaw.y + J.jawG.position.y - .02, jaw.z); J.back.position.x = J.cases[0].position.x * .5; }; J.pose(0, 0, 'stand', 0); },
  mother(J, M, place) { const f = middle(M.parts.Glow); J.flame.removeFromParent(); J.aR.h.add(J.flame); J.flame.position.copy(f).sub(place.get(J.aR.h)); },
  hanged(J) { stretch(J, .36); }, caller(J) { stretch(J, .3); },
};
// one unseen body in the scene while the menu loads, so the fading and see-through kinds are ready before anybody needs them
export function warmModel(scene) { const M = got.tara; if (!M) return; const b = M.names.map(() => new THREE.Bone()), s = new THREE.SkinnedMesh(M.parts.Body, mat({ map: M.map, transparent: true })); s.bind(new THREE.Skeleton(b, b.map(() => new THREE.Matrix4())), new THREE.Matrix4()); s.boundingSphere = BALL; s.visible = false; s.userData.free = true; scene.add(s); }
