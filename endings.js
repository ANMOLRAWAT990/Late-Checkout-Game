// What every ending has to answer: what happened to him, what Ma is told, and who goes home.
import * as THREE from './vendor/three.module.min.js';
import { mat } from './world.js';
import { C, G, P, W, Po, J, T, p, post, V3, OUT, wait, tween, say, card, play, setBed, setLights, placePorter, porterOff, makePerson, lerp } from './game.js';
import { M95, put, gone, arms, acting, walkM, nameTag, glass } from './story.js';
import { HOME, hm, year, people } from './prologue.js';
import { cast } from './chapters2.js';
import { UP, up } from './floors.js';
import { enter, leaveDeep, lights } from './deep.js';
import { player } from './cast.js';
const el = i => document.getElementById(i), q = Math.PI / 2, OX = 1500, fade = (v, d = 1) => { const a = post.u.fade.value; return tween(d, k => post.u.fade.value = lerp(a, v, k)); };
const shot = (a, b, a2 = a, b2 = b, t = 6) => { const A = new V3(...a), B = new V3(...b), A2 = new V3(...a2), B2 = new V3(...b2), me = G.cine = { pos: A.clone(), look: B.clone() }; tween(t, k => { me.pos.lerpVectors(A, A2, k); me.look.lerpVectors(B, B2, k); }); };
const ease = { tw: (d, f) => tween(d, f) }, hideWho = () => { el('who').hidden = true; };

// Six o'clock. The road is open, and all of them walk out past him, oldest first. Then the coat has nobody in it.
export async function farewell() {
  cast(); const y = M95.you, off = acting(), L = [['Mangal, Devi and Birju', '1962', ['man', 'dev2', 'bir']], ['Guddu and his mother', '1971', ['gud', 'mum']], ['Mr D\'Souza', '1979', ['dso']], ['Kavita and Arun', '1983. He came, one hour late', ['kav', 'gro']], ['The Colonel, Aaditya, Sohamm', '1995', ['col', 'aad', 'soh']], ['Abhijay and Saurabh', '1995', ['abh', 'sau']], ['Harish', '1995. The man who was coming', ['har']], ['Suryansh and Rohan', '1996 and 1997', ['kir', 'dev']], ['Tara', '1995', ['meera']]];
  post.u.fade.value = 1; porterOff(); G.dawnOut = true; G.old = false; post.u.dawn.value = .12; setBed({ rain: 0, hiss: 0, wind: .4, drone: 0 }, .5); G.roomL = { i: 15, x: OUT - 1, y: 2.4, z: 9, reg: 'out', c: 0xd8dce0 }; gone(...Object.values(M95)); shot([OUT + 2.5, 1.45, 14.2], [OUT - .2, 1.25, 7], [OUT + 2.1, 1.45, 13.4], [OUT - .2, 1.25, 7], 26); fade(0, 1.6); await wait(.8);
  for (const [n, t, ks] of L) { const ms = ks.map(k => M95[k]), last = ks[0] === 'meera'; ms.forEach((m, i) => { put(m, OUT - .2 + (i - (ms.length - 1) / 2) * .72, 6.4 - (i % 2) * .3, 0); glass(m, false); }); nameTag(n, t); const go = Promise.all(ms.map(m => walkM(ease, m, m.g.position.x - .3, last ? 10.6 : 12, last ? 3.2 : 2.9))); await go; if (last) { ms[0].head.rotation.y = .8; await wait(2.2); arms(ms[0], 0, -2.5, -.2); play('bell', { gain: .25, rate: 1.4 }); await wait(1.4); } ms.forEach(m => glass(m, true)); await tween(.5, k => ms.forEach(m => m.g.traverse(o => { if (o.isMesh) o.material.opacity = 1 - k; }))); gone(...ms); ms.forEach(m => glass(m, false)); }
  hideWho(); await fade(1, .8);
  // what is left of him
  const pile = p.coat.clone(true); pile.traverse(o => { o.layers.set(0); o.userData.free = true; }); pile.children.slice(0, 2).forEach(o => { o.visible = false; }); pile.rotation.set(-q, 0, .35); pile.scale.set(1, 1, .45); pile.position.set(OUT - .5, .1, 11.6); W.scene.add(pile); put(y, OUT + .7, 9.6, Math.PI * 1.85, { look: .5 }); G.roomL = { i: 14, x: OUT + .6, y: 2, z: 11.6, reg: 'out', c: 0xd8dce0 }; shot([OUT + 1.6, 1.25, 13], [OUT - .4, .15, 10.6], [OUT + 1.1, 1, 12.3], [OUT - .4, .15, 10.6], 9); play('cloth', { gain: 1, rate: .6 }); await fade(0, .9); await wait(1.2); await say('w5'); await wait(1); await say('E6'); await wait(1); await fade(1, 1); gone(y); W.scene.remove(pile); off();
}

// He takes the owner up to the floor that is not there, and puts the lights out.
export async function lastFloor() {
  cast(); const F = UP, X = F.ox; post.u.fade.value = 1; enter(F, 0, 6.4); G.fog = F.fog * .6; lights(F, 1); up.page.material.map = T.page98; const c = p.stray.clone(); c.material = W.caseMat[4]; c.visible = true; c.layers.set(0); c.userData.free = true; c.position.set(X + .15, .23, 4.5); W.scene.add(c); placePorter(X - .5, 3.9, .25); Po.pose = 'stand'; J.g.traverse(o => o.layers.set(0)); G.roomL = { i: 7, x: X + .6, y: 2, z: 6, reg: 'up', c: 0xffd0a0 }; setBed({ rain: 0, wind: .1, drone: .12 }, .4);
  shot([X + 2.5, 1.6, 4.2], [X + 2.15, 1.62, 2.5], [X + 2.4, 1.6, 3.8], [X + 2.15, 1.62, 2.5], 4); await fade(0, .8); await wait(3); shot([X + 1.9, 1.35, 7.6], [X - .2, 1.05, 4.2], [X + 1.4, 1.3, 7.1], [X - .2, 1.05, 4.2], 9); nameTag('Anmol', 'the only guest'); await wait(1.2); play('knock', { gain: .5, muffle: 700 }); await wait(2.2); Po.pose = 'tip'; play('whistle', { gain: .5 }); await wait(2); play('pop'); lights(F, 0); await wait(.9); play('pop', { rate: .8 }); G.roomL.i = 0; await wait(1.4); post.u.fade.value = 1; hideWho(); W.scene.remove(c); porterOff(); leaveDeep(); await wait(1);
}

// The register goes to the police. He is not there to say "instantly".
export async function verdict(proof) {
  const y = M95.you, off = acting(), cop = makePerson(W, { model: 'constable', head: T.hGirl, hair: true, badge: 1, beret: 0x4a3e22, top: ['#8a7a4a', '#3e3620'], bot: ['#6a5c38', '#2c2616'], skin: 0x9a7050 }); post.u.fade.value = 1; G.dawnOut = true; post.u.dawn.value = .12; p.jeep.visible = false; G.roomL = { i: 16, x: OUT + .4, y: 2, z: 6.4, reg: 'out', c: 0xc8d4dc }; put(cop, OUT + .2, 6.2, 1.9); arms(cop, -.9, -.9, -.8); put(y, OUT + 1.5, 5.7, -1.2); setBed({ rain: 0, hiss: 0, wind: .5, drone: 0 }, .5);
  shot([OUT - 1.6, 1.6, 9.6], [OUT + .8, 1.4, 5.9], [OUT - 1, 1.5, 8.7], [OUT + .8, 1.4, 5.9], 14); await fade(0, 1.5); await wait(1.5); await say('E7'); await card('', proof ? 'The constable reads the register, and then everything else you brought down. "Not instantly," she says, and opens a new file.' : 'The constable reads the register, page by page. "He telephoned the report in himself," she says. "Before anybody had been up here to look." She opens a new file.', 7.5);
  await card('', 'LODGE OWNER KNEW. Five did not die instantly. Receptionist rang for help all night. The owner cannot be found. His neighbours say he ran away.', 8); await fade(1, 1.2); gone(cop, y); W.scene.remove(cop.g); p.jeep.visible = false; G.dawnOut = false; off();
}

// The hall where the phone rang. how: 'good', 'paid', 'thin'
export async function homeAgain(how) {
  people(); const y = M95.you, m = M95.ma, off = acting(); post.u.fade.value = 1; enter(HOME, 0, -7); year(1998); lights(HOME, 1); G.fog = .028; G.amb = 1.5; hm.night.color.setRGB(5, 4.2, 3.4); hm.clock.material.map = hm.t9; hm.key.visible = hm.bag.visible = hm.parcel.visible = false; hm.cal.material.map = T.cal98b; setBed({ rain: 0, wind: .12, drone: 0, hiss: 0, muffle: 900 }, .5);
  G.roomL = { i: 9, x: OX + .3, y: 2.1, z: -2.4, reg: 'home', c: 0xffe2b8 }; put(m, OX - .12, -4.5, 0); put(y, OX + .1, -2.3, Math.PI); play('creak', { gain: .7 }); shot([OX + .72, 1.55, -.6], [OX - .35, 1.2, -4], [OX + .66, 1.5, -1.2], [OX - .35, 1.2, -4], 12); await fade(0, 1.8); await wait(1);
  await say('E10', 'near'); shot([OX - .7, 1.5, -3.75], [OX + .1, 1.42, -2.3], [OX - .62, 1.48, -3.6], [OX + .1, 1.44, -2.3], 16); await wait(.5); if (how === 'thin') await say('E19'); else await say('E11'); await wait(.8);
  shot([OX + .72, 1.45, -2.7], [OX - .12, 1.36, -4.5], [OX + .6, 1.45, -3], [OX - .12, 1.38, -4.5], 14); await wait(.6); await say('E12', 'near'); await wait(1.2);
  if (how === 'paid') { await say('E15'); await say('E16', 'near'); await say('E17'); await wait(.4); await say('E18', 'near'); await wait(.8); }
  shot([OX - .7, 1.5, -3.7], [OX + .1, 1.42, -2.3], [OX - .6, 1.48, -3.5], [OX + .1, 1.44, -2.3], 9); await say('E13'); await wait(.7); shot([OX + .74, 1.5, -1.5], [OX - .3, 1.2, -4.1], [OX + .7, 1.6, -.9], [OX - .3, 1.2, -4.1], 10); await say('E14', 'near'); await wait(1); await fade(1, 1.2);
  if (how === 'paid') { // the other side of the tape, with Ma
    put(m, OX - 4.5, -1.4, q, { sit: 1 }); put(y, OX - 4.5, -.55, q, { sit: 1 }); for (const a of [m, y]) a.g.position.y = -.42; G.roomL = { i: 10, x: OX - 2.8, y: 2, z: -1.4, reg: 'home', c: 0xffe2b8 }; hm.deck.visible = true; shot([OX - 2.7, 1.35, -1.9], [OX - 4.5, 1.12, -.95], [OX - 2.95, 1.3, -1.7], [OX - 4.5, 1.14, -.95], 26); await fade(0, 1.2); await wait(1); await say('U0'); play('click', { gain: 1 }); play('static', { gain: .2 }); await wait(.8); await say('U2', 'tape', { as: 'Tara, on her tape. Side two' }); await wait(.8); await say('U3', 'tape', { as: 'Tara, on her tape. Side two' }); await wait(1.4); play('click', { gain: .9 }); await wait(2); await fade(1, 1); hm.deck.visible = false; }
  gone(y); // she turns the page
  put(m, OX - 4.1, -3.45, Math.PI + .35); arms(m, 0, -1.5, -.4); G.roomL = { i: 10, x: OX - 3.6, y: 2.1, z: -2.6, reg: 'home', c: 0xffe2b8 }; shot([OX - 4.95, 1.62, -3.05], [OX - 4.62, 1.6, -4.4], [OX - 4.9, 1.61, -3.35], [OX - 4.62, 1.6, -4.4], 7); await fade(0, 1); await wait(1.8); play('paper', { gain: 1.2 }); await tween(.5, k => { hm.cal.scale.y = 1 - k * .9; }); hm.cal.material.map = T.sep98; await tween(.3, k => { hm.cal.scale.y = .1 + k * .9; }); hm.cal.scale.y = 1; await wait(2.8); await fade(1, 1.8);
  gone(m); off(); hm.night.color.setRGB(1, 1, 1); year(1998); leaveDeep(); G.cine = null; G.roomL = null;
}

// She said she always picks up.
export async function maWaits() {
  people(); const m = M95.ma, off = acting(); post.u.fade.value = 1; enter(HOME, 0, -7); year(1998); hm.clock.material.map = hm.t9; hm.key.visible = hm.bag.visible = hm.parcel.visible = false; lights(HOME, 0); G.fog = .035; G.amb = 1.2; hm.night.color.setRGB(3, 3, 3.2); G.roomL = { i: 8, x: OX + .3, y: 2, z: -3, reg: 'home', c: 0xb8c4d0 }; setBed({ rain: .15, wind: .12, drone: .04, muffle: 700 }, .5);
  put(m, OX - .15, -4.45, .15); shot([OX + .7, 1.5, -1.2], [OX - .4, 1.15, -4], [OX + .5, 1.42, -2.3], [OX - .3, 1.2, -4.2], 18); await fade(0, 1.6); await wait(1.4); const at = { x: OX - .68, y: .9, z: -3.7 }; for (let i = 0; i < 2; i++) { play('ring', { at, gain: 1.5, roll: .6 }); await wait(i ? 1.2 : 2.9); } m.aR.a.rotation.x = -1.2; m.aR.e.rotation.x = -1.75; play('click'); await wait(.8); await say('E20', 'near'); await wait(.5); play('static', { gain: .4 }); await say('N6', 'phone', { static: .4, as: '{n}, trapped in the lodge' }); await wait(.7); await say('N8', 'near'); await wait(.8); play('beep', { gain: .4 }); await wait(1.6); await fade(1, 1.4);
  gone(m); off(); hm.night.color.setRGB(1, 1, 1); leaveDeep(); G.cine = null; G.roomL = null;
}

// Two empty cases, and one that is not.
export async function newCollection() {
  G.away = true; post.u.fade.value = 1; const z = -3.2, bags = [[-.72, 1], [0, 2], [.72, 3]].map(([x, i]) => { const b = p.stray.clone(); b.material = W.caseMat[i]; b.visible = true; b.layers.set(0); b.userData.free = true; b.position.set(x, i < 3 ? .12 : .23, z); b.rotation.set(i < 3 ? -1.45 : 0, 0, 0); W.scene.add(b); return b; });
  setLights({ desk: 6, lobby: 5, hallA: 9, hallB: 4 }); G.roomL = { i: 13, x: -.1, y: 1.9, z: -1.6, reg: 'hall', c: 0xffc890 }; setBed({ rain: .2, drone: .12, wind: .15 }, .4); shot([-.85, .85, -1.1], [-.35, .3, z], [-.55, .8, -1.2], [-.3, .3, z], 5); bags[2].visible = false; nameTag('Suryansh and Rohan', 'gone home'); await fade(0, 1); await wait(3.4); bags[2].visible = true; placePorter(.72, z - .75, 0); Po.pose = 'stand'; J.g.traverse(o => o.layers.set(0)); shot([-.8, 1.25, .9], [.45, 1.15, z], [-.6, 1.2, .4], [.5, 1.1, z], 6); nameTag(player.name, '1998'); await wait(1.6); bags[2].rotation.z = .05; play('knock', { gain: .6, muffle: 600 }); await wait(.3); bags[2].rotation.z = 0; await wait(1); Po.pose = 'tip'; play('whistle', { gain: .6 }); await wait(2.2); await fade(1, 1.2); hideWho(); porterOff(); G.away = false; bags.forEach(b => W.scene.remove(b)); G.roomL = null;
}
