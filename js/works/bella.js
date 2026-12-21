// Bella's Budget: literal buckets, filled to where the week stands.
import { mat, mesh, ball, cyl, cone, ring, lathe, group, at, mix } from '../kit.js';
export default function (st, THREE) {
  const cols = [['#F29CB7', 0.68], ['#E85D4F', 0.88], ['#FFB199', 0.71], ['#9AA85A', 0.65], ['#E8A93B', 0.38]], brown = mat('#3D2419'), gold = mat('#F2B63C', { r: 0.28, m: 0.75 });
  const pail = (c) => { const g = group(lathe([[0, 0], [0.36, 0], [0.38, 0.04], [0.5, 0.8], [0.54, 0.82], [0.54, 0.87], [0.47, 0.87], [0.35, 0.07], [0, 0.07]], mat(c, { r: 0.45, two: true }))); const h = mesh(new THREE.TorusGeometry(0.5, 0.025, 8, 24, Math.PI), brown, 0, 0.84, 0); h.rotation.x = -0.5; g.add(h); return g; };
  const fills = [];
  cols.forEach(([c, f], i) => { const a = -0.5 + i * 0.72, b = pail(c), lvl = group(cyl(0.44, 0.36, 0.04, gold, 0, 0, 0)); 
    for (let k = 0; k < 7; k++) lvl.add(at(cyl(0.12, 0.12, 0.035, gold, 0, 0, 0, 18), Math.cos(k * 2.4) * 0.24, 0.04 + (k % 3) * 0.03, Math.sin(k * 2.4) * 0.24, 0.3 * Math.sin(k), 0, 0.3 * Math.cos(k)));
    b.add(lvl); fills.push([lvl, f]); st.part(at(b, 0.35 + Math.cos(a) * 2.05, 0, 0.1 + Math.sin(a) * 1.75), { d: i * 0.16 }); });
  const coral = mat('#FF8A73', { r: 0.38 }), deep = mat('#E85D4F', { r: 0.4 });
  const body = ball(0.95, coral, 0, 1.15, 0, 40); body.scale.set(1.18, 0.95, 1);
  const pig = group(body, at(cyl(0.3, 0.33, 0.28, deep, 0, 0, 0), 1.12, 1.15, 0, 0, 0, Math.PI / 2), ball(0.055, brown, 1.27, 1.2, 0.11, 10), ball(0.055, brown, 1.27, 1.2, -0.11, 10), ball(0.075, brown, 0.88, 1.52, 0.36, 12), ball(0.075, brown, 0.88, 1.52, -0.36, 12), at(cone(0.2, 0.36, deep, 0, 0, 0), 0.5, 2.0, 0.42, 0.35, 0, -0.35), at(cone(0.2, 0.36, deep, 0, 0, 0), 0.5, 2.0, -0.42, -0.35, 0, -0.35), at(ring(0.13, 0.04, deep, 0, 0, 0, 20), -1.18, 1.25, 0, 0, 0, 0), at(mesh(new THREE.BoxGeometry(0.52, 0.05, 0.1), brown), -0.05, 2.035, 0));
  for (const [x, z] of [[0.55, 0.42], [0.55, -0.42], [-0.55, 0.42], [-0.55, -0.42]]) pig.add(cyl(0.17, 0.2, 0.5, deep, x, 0.25, z));
  st.part(at(pig, 0.2, 0, -0.1, 0, -0.75, 0), { from: [0.3, 1.5, 0], spin: [0.4, 1.2, 0.8] });
  const coins = [0, 1, 2].map(() => st.add(cyl(0.21, 0.21, 0.05, gold, 0, 0, 0, 26)));
  return { top: mat('#FFE6D6'), tick(t, a, k) {
    fills.forEach(([l, f], i) => { l.position.y = 0.1 + mix(0.04, f, a) * 0.72; l.scale.setScalar(0.86 + l.position.y * 0.2); });
    coins.forEach((c, i) => { const q = (t * (0.32 + k * 0.7) + i / 3) % 1; c.position.set(0.16, 4.6 - q * q * 2.55, -0.08); c.rotation.set(Math.PI / 2, 0, 0.75 + (1 - q) * 5); c.visible = a > 0.9; });
    pig.scale.y = 1 + Math.sin(t * 2) * 0.012 + k * 0.08 * Math.sin(k * 30);
  } };
}
