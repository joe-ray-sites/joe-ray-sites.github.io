// Opening: the parasail and tow line from Session 5's seal, in the earth-camo palette.
import { TOW, mat, mesh, ball, cyl, group, rope, curve, image } from '../kit.js';
export function canopy(THREE, R = 2.9) {
  const G = 20, seg = 7, rows = 12, pal = [TOW.gun, TOW.rust, TOW.ash, TOW.brown, TOW.moss];
  const g = new THREE.Group(), hem = [];
  for (let k = 0; k < G; k++) {
    const pos = [], idx = [];
    for (let r = 0; r <= rows; r++) for (let j = 0; j <= seg; j++) {
      const v = 0.1 + (r / rows) * 0.9, u = j / seg, th = ((k + u) / G) * Math.PI * 2, puff = Math.sin(u * Math.PI);
      const phi = v * Math.PI * 0.5, rad = R * Math.sin(phi) * (1 + puff * 0.045 * v), y = R * 0.74 * Math.cos(phi) + puff * 0.09 * v + (r === rows ? puff * 0.2 : 0);
      pos.push(Math.cos(th) * rad, y, Math.sin(th) * rad);
      if (r < rows && j < seg) { const a = r * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, mat(pal[k % 5], { r: 0.78, two: true })));
    const th = (k / G) * Math.PI * 2; hem.push(new THREE.Vector3(Math.cos(th) * R, 0, Math.sin(th) * R));
  }
  return { g, hem };
}
export default function (st, THREE) {
  const sail = new THREE.Group(), { g, hem } = canopy(THREE, 3.1); g.position.y = 2.7; sail.add(g);
  // Lines are thin tubes, not one-pixel strokes, so they hold on sharp phone screens. They hang from the canopy and turn with it.
  const line = mat(TOW.gun, { r: 0.8 }), up = new THREE.Vector3(0, 1, 0);
  for (const h of hem) {
    const end = new THREE.Vector3(h.x * 0.08, -4.7, h.z * 0.08), d = h.clone().sub(end), m = cyl(0.011, 0.011, d.length(), line, 0, 0, 0, 5);
    m.position.copy(h).add(end).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(up, d.normalize()); g.add(m);
  }
  const steel = mat('#8d9488', { r: 0.3, m: 0.9 });
  const bar = cyl(0.07, 0.07, 1.3, mat(TOW.gun, { r: 0.5 }), 0, -2.05, 0); bar.rotation.z = Math.PI / 2;
  sail.add(bar, ball(0.13, steel, -0.66, -2.05, 0), ball(0.13, steel, 0.66, -2.05, 0));
  sail.add(rope(curve([[0, -2.05, 0], [0, -2.3, 0], [0, -2.6, 0]]), { step: 0.05 }));
  st.add(sail);
  return { bare: true, look: 1.15, el: 0.02, dist: 1.16, tick(t, a, p) { sail.rotation.z = Math.sin(t * 0.5) * 0.035; sail.rotation.x = Math.sin(t * 0.37) * 0.03; g.rotation.y = t * 0.05 + p * p * 6; } };
}
