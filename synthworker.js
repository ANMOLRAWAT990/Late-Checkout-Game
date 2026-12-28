// Makes the synthesised sounds on another processor core, so the game never stops for them.
import { make, echo } from './synth.js';
import { placeEcho } from './space.js';
onmessage = e => { const { names, sr, ir, place } = e.data; if (place) { const c = Array.from({ length: place.ch }, () => placeEcho(place.k, place.sr, place.max)); postMessage({ place: place.k, c }, c.map(x => x.buffer)); return; } if (ir) { const c = Array.from({ length: ir.ch }, () => echo(ir.len, ir.rs)); postMessage({ ir: c }, c.map(x => x.buffer)); return; } for (const n of names) { const d = make(n, sr); postMessage({ n, d }, [d.buffer]); } postMessage({ done: 1 }); };
