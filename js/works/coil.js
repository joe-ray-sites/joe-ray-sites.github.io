// The end of the rope: a coil, and the handle.
import { TOW, mat, ball, cyl, group, at, rope, curve } from '../kit.js';
export default function (st, THREE) {
  const pts = []; for (let i = 0; i <= 150; i++) { const a = i * 0.26, lap = a / 6.283, layer = Math.floor(lap / 2.4), k = (lap % 2.4) / 2.4, R = layer % 2 ? 1.15 + k * 0.85 : 2.0 - k * 0.85; pts.push([Math.cos(a) * R, 0.17 + Math.min(layer + Math.max(0, k - 0.85) / 0.15, 2.6) * 0.3, Math.sin(a) * R]); }
  const last = pts[pts.length - 1]; pts.push([last[0] * 0.5, last[1] + 0.35, last[2] * 0.5 + 0.2], [0.3, 1.85, 0.5], [0.35, 2.5, 0.45]);
  st.add(rope(curve(pts), { step: 0.1 }));
  const steel = mat('#8d9488', { r: 0.3, m: 0.9 }), grip = mat(TOW.rust, { r: 0.6 }), bar = at(group(cyl(0.12, 0.12, 1.75, grip, 0, 0, 0), cyl(0.15, 0.15, 0.1, steel, 0, 0.88, 0), cyl(0.15, 0.15, 0.1, steel, 0, -0.88, 0), cyl(0.15, 0.15, 0.22, steel, 0, 0, 0)), 0.35, 2.58, 0.45, 0, 0, Math.PI / 2 - 0.12); st.add(bar);
  return { top: mat(TOW.moss, { r: 1 }), look: 1.35, tick(t, a, k) { bar.position.y = 2.58 + Math.sin(t * 1.1) * 0.02; bar.rotation.x = k * k * 12; } };
}
