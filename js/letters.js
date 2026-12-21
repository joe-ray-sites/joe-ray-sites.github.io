// letters.js: each piece's name as solid block letters, standing in the scene behind the art.
// Works like broadcast graphics: the letters are fixed to a real spot, so the art hides part of them and the camera moves around them.
import * as THREE from 'three';
import { TOW, mat, clamp, mix, ease, outBack, rand } from './kit.js';

const DEEP = 0.34, LEAD = 1.3, BACK = 4.1, OVER = 0.42;   // letter depth, line spacing, distance behind the art, share of the last line the art may cover
let font; const geos = new Map(), pen = document.createElement('canvas').getContext('2d');
const face = mat(TOW.cream, { r: 0.62, glow: TOW.cream, gi: 0.34 }), side = mat(TOW.gun, { r: 0.6 });

function glyph(ch) {                                      // one letter, capital height = 1
  if (geos.has(ch)) return geos.get(ch);
  const d = font.glyphs[ch]; if (!d) { geos.set(ch, null); return null; }
  const k = 1 / font.cap, p = new THREE.ShapePath();
  for (const [, op, nums] of d.matchAll(/([MLQC])([^MLQC]*)/g)) {
    const n = nums.split(' ').map((v) => v * k);
    op === 'M' ? p.moveTo(...n) : op === 'L' ? p.lineTo(...n) : op === 'Q' ? p.quadraticCurveTo(...n) : p.bezierCurveTo(...n);
  }
  // The bevel steps outward from the letter shape in the dark colour, which gives every letter a rim that holds on a pale sky.
  const g = new THREE.ExtrudeGeometry(p.toShapes(), { depth: DEEP, curveSegments: 5, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 1 });
  g.computeBoundingBox(); const mid = (g.boundingBox.min.x + g.boundingBox.max.x) / 2; g.translate(-mid, -0.5, -DEEP / 2); g.userData.mid = mid;
  geos.set(ch, g); return g;
}

export async function letters(text, seed) {
  font ??= await (await fetch('./assets/letters.json')).json();
  const root = new THREE.Group(), r = rand(seed + 11), all = [], words = text.trim().split(/\s+/).map((w) => [...w]);
  pen.font = `700 1000px "Source Serif 4", Georgia, serif`; const wide = (s) => pen.measureText(s).width / font.cap * (font.em / 1000), GAP = 0.045;
  const built = words.map((w) => {
    const ls = w.map((ch, i) => {
      const g = glyph(ch); if (!g) return null;
      const m = new THREE.Mesh(g, [face, side]); m.receiveShadow = true; root.add(m);
      const L = { m, x: wide(w.slice(0, i + 1).join('')) - wide(ch) + g.userData.mid + GAP * i, home: new THREE.Vector3(), ph: r() * 6.28, r1: r() * 2 - 1, r2: r() * 2 - 1, r3: r() };
      all.push(L); return L;
    }).filter(Boolean);
    return { ls, w: wide(w.join('')) + GAP * (w.length - 1) };
  });
  const SP = 0.36, lineW = (ws) => ws.reduce((a, w) => a + w.w, 0) + SP * (ws.length - 1);
  let size = 1;

  // Choose the line breaks that give the biggest letters in the room there is. `room` is the height above the art, `half` the width either side.
  function lay({ half, room, base }) {
    let best = null; const n = built.length;
    for (let bits = 0; bits < 1 << (n - 1); bits++) {
      const lines = [[]]; built.forEach((w, i) => { lines.at(-1).push(w); if (i < n - 1 && (bits >> i) & 1) lines.push([]); });
      const h = Math.min((half * 2) / Math.max(...lines.map(lineW)), room / (1 + (lines.length - 1) * LEAD - OVER), 3.1);
      if (!best || h > best.h * 1.04) best = { h, lines };
    }
    size = best.h; let k = 0;
    best.lines.forEach((ws, li) => {
      let x = -lineW(ws) / 2; const y = base - OVER * size + (best.lines.length - 1 - li) * LEAD * size + size / 2;
      for (const w of ws) { for (const L of w.ls) { L.home.set((x + L.x) * size, y, L.r2 * 0.22); L.k = k++; L.u = (L.home.x / half); } x += w.w + SP; }
    });
  }

  // a: 0 = still far off, 1 = in place. b: 0 = in place, 1 = flown past the viewer.
  function pose(a, b, t, calm) {
    root.visible = a > 0.001 && b < 0.999; if (!root.visible) return;
    const n = Math.max(1, all.length - 1);
    for (const L of all) {
      const q = L.k / n, i = calm ? 1 : clamp(a * 1.75 - q * 0.75), o = calm ? 0 : clamp(b * 1.5 - (0.5 - Math.abs(L.u) * 0.5) * 0.7 - L.r3 * 0.15), far = 1 - ease(i), out = o * o * (1.6 - 0.6 * o), m = L.m;
      m.visible = i > 0.001 && o < 0.999; if (!m.visible) continue;
      const bob = calm ? 0 : 1, sgn = L.u < 0 ? -1 : 1;
      m.position.set(
        L.home.x + far * (L.u * 10 + L.r1 * 7) + out * (sgn * 6 + L.u * 9),
        L.home.y + far * (5 + L.r3 * 7) + Math.sin(t * 0.8 + L.ph) * 0.055 * bob + out * (5 + L.r3 * 6),
        L.home.z - far * 34 + out * (9 + L.r3 * 5));
      m.rotation.set(far * L.r2 * 3 - out * (1.2 + L.r3 * 1.6), L.r1 * 0.05 + Math.sin(t * 0.55 + L.ph) * 0.07 * bob + far * (2.4 + L.r1) * sgn + out * L.r1 * 2.6, L.r2 * 0.018 + far * L.r1 * 1.2 + out * sgn * -1.1);
      m.scale.setScalar(size * mix(0.4, 1, calm ? 1 : outBack(i)) * (1 - ease(clamp((o - 0.72) / 0.28))));
    }
  }
  return { root, lay, pose, BACK };
}
