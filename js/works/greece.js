// Greece 2026: eight stops, one ship, white walls and blue domes.
import { mat, mesh, box, ball, cyl, group, at, rand } from '../kit.js';
export default function (st, THREE) {
  const white = mat('#FBF9F2', { r: 0.85 }), blue = mat('#1D5FA8', { r: 0.4 }), stone = mat('#E9DFC8', { r: 0.9 }), cliff = mat('#A4775A', { r: 1, flat: true });
  const sea = new THREE.CircleGeometry(3.16, 72), sg = new THREE.PlaneGeometry(6.32, 6.32, 40, 40), p = sg.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), m = Math.max(Math.abs(x), Math.abs(y)), r = Math.hypot(x, y) || 1; p.setXY(i, x * m / r, y * m / r); }
  sg.rotateX(-Math.PI / 2); const water = mesh(sg, mat('#1F86A0', { r: 0.18, m: 0.1, flat: true }), 0, 0.12, 0); st.add(water);
  const rock = mesh(new THREE.DodecahedronGeometry(1.25, 1), cliff, 1.0, 0.25, -0.55); rock.scale.set(1.35, 0.75, 1.05); st.add(rock);
  const house = (x, y, z, w, h, d) => { const g = group(box(w, h, d, white, 0, h / 2, 0), box(w * 0.22, h * 0.45, 0.03, blue, 0, h * 0.225, d / 2 + 0.01), box(w * 0.16, h * 0.18, 0.03, blue, w * 0.3, h * 0.66, d / 2 + 0.01)); return at(g, x, y, z); };
  const dome = (x, y, z, r) => { const d = mesh(new THREE.SphereGeometry(r, 28, 14, 0, 6.3, 0, Math.PI / 2), blue, 0, r * 1.1, 0); return at(group(cyl(r * 1.03, r * 1.03, r * 1.1, white, 0, r * 0.55, 0), d, box(0.04, 0.22, 0.04, white, 0, r * 2.2, 0), box(0.14, 0.04, 0.04, white, 0, r * 2.22, 0)), x, y, z); };
  [[0.2, 1.0, -0.2, 0.75, 0.62, 0.7], [1.05, 0.98, 0.1, 0.8, 0.5, 0.7], [1.85, 0.85, -0.25, 0.7, 0.6, 0.7], [0.65, 1.05, -0.95, 0.8, 0.95, 0.7], [1.5, 1.05, -1.0, 0.75, 1.15, 0.7]].forEach((h, i) => st.part(house(...h), { d: i * 0.1 }));
  st.part(dome(1.5, 2.2, -1.0, 0.36), { d: 0.7 }); st.part(dome(0.2, 1.62, -0.2, 0.33), { d: 0.8 }); st.part(dome(1.05, 1.48, 0.1, 0.27), { d: 0.9 });
  // The temple on its own point
  const plinth = mesh(new THREE.DodecahedronGeometry(0.85, 1), cliff, -0.35, 0.02, 1.35); plinth.scale.set(1.25, 0.42, 0.9); st.add(plinth);
  st.part(group(box(1.5, 0.08, 0.95, stone, 0, 0, 0), box(1.38, 0.08, 0.85, stone, 0, 0.08, 0)).translateX(-0.35).translateY(0.36).translateZ(1.35), { d: 0.2 });
  for (let i = 0; i < 5; i++) for (const z of [-1, 1]) st.part(at(group(cyl(0.065, 0.08, 0.72, white, 0, 0.36, 0, 12), box(0.2, 0.05, 0.2, white, 0, 0.74, 0)), -0.35 - 0.56 + i * 0.28, 0.48, 1.35 + z * 0.31), { d: 0.2 + i * 0.12 });
  const tri = new THREE.Shape([[-0.75, 0], [0.75, 0], [0, 0.3]].map((v) => new THREE.Vector2(...v)));
  const roof = new THREE.ExtrudeGeometry(tri, { depth: 0.92, bevelEnabled: false }); roof.translate(0, 0, -0.46);
  st.part(at(group(box(1.5, 0.1, 0.92, stone, 0, 0, 0), mesh(roof, stone, 0, 0.05, 0)), -0.35, 1.3, 1.35), { d: 0.9 });
  // Eight stops round the shore
  const buoys = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.2; buoys.push(st.part(group(cyl(0.05, 0.05, 0.3, white, 0, 0.12, 0, 10), ball(0.1, mat('#FFB300', { glow: '#7a4d00' }), 0, 0.32, 0, 14)).translateX(Math.cos(a) * 2.95).translateY(0.12).translateZ(Math.sin(a) * 2.95), { d: i / 9 })); }
  // The ship
  const hs = new THREE.Shape(); hs.moveTo(-0.62, -0.15); hs.lineTo(0.45, -0.15); hs.quadraticCurveTo(0.72, -0.05, 0.85, 0.1); hs.lineTo(-0.66, 0.1); hs.closePath();
  const hg = new THREE.ExtrudeGeometry(hs, { depth: 0.26, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 3 }); hg.translate(0, 0, -0.13);
  const ship = group(mesh(hg, mat('#10233F', { r: 0.4 })), box(1.1, 0.13, 0.3, white, -0.05, 0.17, 0), box(0.92, 0.12, 0.26, white, -0.1, 0.3, 0), box(0.66, 0.1, 0.22, white, -0.16, 0.41, 0), box(0.16, 0.2, 0.12, mat('#FFB300'), -0.3, 0.55, 0)); ship.scale.setScalar(0.92);
  const orbit = group(ship); st.part(orbit, { from: [0, 1.6, 1.2], spin: [0.5, 0, 0.4] });
  const base = p.array.slice();
  return { top: mat('#17697F'), tick(t, a, k) {
    for (let i = 0; i < p.count; i++) p.setY(i, base[i * 3 + 1] + Math.sin(base[i * 3] * 3 + t * 1.6) * 0.035 + Math.cos(base[i * 3 + 2] * 3.6 + t * 1.2) * 0.035); p.needsUpdate = true;
    const an = -t * 0.28 - (1 - k) * k * 8; ship.position.set(Math.cos(an) * 2.45, 0.3 + Math.sin(t * 1.5) * 0.02, Math.sin(an) * 2.45); ship.rotation.y = -an + Math.PI / 2; ship.rotation.z = Math.sin(t * 1.3) * 0.03;
    buoys.forEach((b, i) => { b.position.y = 0.12 + Math.sin(t * 1.4 + i) * 0.03; });
  } };
}
