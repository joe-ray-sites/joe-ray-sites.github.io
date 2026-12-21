// Verse Drop: three words are missing until they fall into place.
import { mat, mesh, box, group, at, rbox, painted, label, SERIF, outBack, span } from '../kit.js';
export default function (st, THREE) {
  const cream = '#F6F1E0', ink = '#241D40', lines = [['Thy', '*word', 'is a'], ['*lamp', 'unto my'], ['feet, and a'], ['*light', 'unto'], ['my path.']];
  const board = group(rbox(3.0, 3.7, 0.16, 0.14, mat('#43378F', { r: 0.45 })), rbox(2.8, 3.5, 0.18, 0.1, mat(cream, { r: 0.9 }), 0, 0, 0.02)); at(board, 0.8, 2.05, -0.15, -0.16, -0.12, 0);
  const slots = [], face = painted(1120, 1400, (g, W, H) => { g.fillStyle = cream; g.fillRect(0, 0, W, H); g.fillStyle = '#8A7A3A'; g.font = `600 54px ${SERIF}`; g.textAlign = 'center'; g.fillText('Psalm 119:105', W / 2, 130); g.textAlign = 'left'; g.font = `600 118px ${SERIF}`;
    lines.forEach((ln, r) => { const gap = 34, ws = ln.map((w) => (w[0] === '*' ? 380 : g.measureText(w).width)), tot = ws.reduce((a, b) => a + b, 0) + gap * (ln.length - 1); let x = (W - tot) / 2; const y = 330 + r * 225; ln.forEach((w, i) => { if (w[0] === '*') { g.strokeStyle = '#A99DD6'; g.lineWidth = 6; g.setLineDash([18, 14]); g.strokeRect(x + 4, y - 118, 372, 158); g.setLineDash([]); slots.push([w.slice(1), (x + 190) / W * 2.72 - 1.36, 1.7 - (y - 39) / H * 3.4]); } else { g.fillStyle = ink; g.fillText(w, x, y); } x += ws[i] + gap; }); }); });
  board.add(mesh(new THREE.PlaneGeometry(2.72, 3.4), face, 0, 0, 0.115)); st.part(board, { from: [0.2, 0.2, -1.2], spin: [-0.6, 0.3, 0.2] });
  const tile = (w, c = '#5D4BD1') => { const g = group(rbox(0.94, 0.42, 0.16, 0.09, mat(c, { r: 0.35 }))), l = label(w, 0.88, 0.36, { fg: '#FFE9A8', size: 0.62 }); l.position.z = 0.085; g.add(l); return g; };
  const words = slots.map(([w, x, y]) => { const m = tile(w); board.add(m); return { m, x, y }; });
  [['path', 2.55, 0.25, 1.35, -0.5], ['truth', -0.35, 0.25, 1.75, 0.35], ['shield', 1.15, 0.25, 2.25, 0.05]].forEach(([w, x, y, z, r], i) => st.part(at(tile(w, i === 1 ? '#C0453E' : '#43378F'), x, y, z, -0.55, r, 0), { d: 0.5 + i * 0.15 }));
  return { top: mat('#2B2358'), look: 2.0, tick(t, a, k) {
    const q = (t * 0.2 + (k > 0 ? (1 - k) * 0.4 : 0)) % 1.25; words.forEach(({ m, x, y }, i) => {
      const d = a < 0.98 ? 0 : outBack(span(q, 0.08 + i * 0.16, 0.22 + i * 0.16)) * (1 - span(q, 1.14, 1.24)); // falls in, holds, lifts out
      const s = a < 0.98 ? a : 1; m.position.set(x + (1 - d) * (i - 1) * 0.5, y + (1 - d) * (2.1 - y * 0.6 + i * 0.25), 0.2 + (1 - d) * (0.9 + Math.sin(t + i) * 0.1)); m.rotation.set((1 - d) * 0.6 * Math.sin(t * 0.9 + i), (1 - d) * 0.7 * Math.sin(t * 0.7 + i * 2), (1 - d) * 0.4 * (i - 1) + (1 - s) * 0.6);
    });
  } };
}
