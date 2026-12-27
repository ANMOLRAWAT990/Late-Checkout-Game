// Tester menu. Open the game with ?dev=1 at the end of the address. Nothing you do there is saved, so the real save stays as it was.
// The live site is built with __DEV_TOOLS__ false, which removes this menu and the test hooks from the files it serves. Previews and local runs keep them.
export const DEV = typeof __DEV_TOOLS__ === 'undefined' ? true : __DEV_TOOLS__;
export const TEST = DEV && new URLSearchParams(location.search).has('dev');
const mk = (t, v, c) => { const e = document.createElement(t); if (v != null) e.textContent = v; if (c) e.className = c; return e; };
// o: { seq, name, points, start }. start(chapter, part, options) begins the game there.
export function testerMenu(o) {
  if (!DEV || !TEST) return; const box = mk('section', null, 'tester'), god = mk('input'), proof = mk('input'), opt = (e, id, on, text) => { e.type = 'checkbox'; e.id = id; e.checked = on; const l = mk('label'); l.htmlFor = id; l.append(e, ' ' + text); return l; };
  box.append(mk('h2', 'Tester menu'), mk('p', 'Start anywhere. Name and difficulty come from the boxes above. Nothing here is saved, and your real save is not touched. To try another chapter: pause, then Back to the menu.'));
  const flags = mk('p'); flags.append(opt(god, 'tgod', true, 'I cannot die'), opt(proof, 'tev', true, 'Have all 4 pieces of evidence (they decide the ending)')); box.append(flags);
  const list = mk('ol'); list.start = 0; for (const ch of o.seq) { const li = mk('li', null); li.append(mk('b', o.name(ch))); const pts = o.points(ch); pts.forEach((t, i) => { const b = mk('button', t); b.type = 'button'; b.disabled = true; b.onclick = () => o.start(ch, i, { god: god.checked, ev: proof.checked }); li.append(b); }); list.append(li); }
  box.append(list); const css = mk('style', '.tester{position:static!important;border:2px solid #f0c987;padding:8px 18px 14px;margin:14px 0;pointer-events:auto}.tester h2{font-size:30px;margin:4px 0;color:#f0c987}.tester p{margin:6px 0;font-size:20px;max-width:none!important}.tester label{margin-right:24px;display:inline-block}.tester ol{margin:8px 0 0;padding-left:34px;font-size:21px}.tester li{margin:5px 0}.tester b{display:inline-block;min-width:250px;font-weight:400}.tester button{font:inherit;font-size:19px;background:#221c14;color:#e6dfc8;border:1px solid #8a7a52;padding:3px 12px;margin:2px 8px 2px 0;cursor:pointer}.tester button:hover{background:#f0c987;color:#000}.tester button:disabled{opacity:.4}');
  document.head.append(css); document.querySelector('#title .row:nth-of-type(2)').after(box); return () => box.querySelectorAll('button').forEach(b => { b.disabled = false; });
}
