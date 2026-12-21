// Manhood Journey: seven stones, twelve to eighteen, and a sword at the top.
import { mat, mesh, box, ball, cyl, cone, group, at, label, painted, SERIF, mix, clamp, ease } from '../kit.js';
export default function (st, THREE) {
  const stone = mat('#8E8A7C', { r: 1, flat: true }), gold = mat('#EBC265', { r: 0.28, m: 0.8 }), pts = [];
  for (let i = 0; i < 7; i++) { const a = 2.35 - i * 0.74, R = 2.45 - i * 0.24, p = new THREE.Vector3(0.45 + Math.cos(a) * R, 0.14 + i * 0.27, 0.3 + Math.sin(a) * R * 0.86); pts.push(p); const h = p.y, c = cyl(0.5, 0.56, h, stone, 0, -h / 2, 0, 9); c.rotation.y = i; const n = label(String(12 + i), 0.62, 0.42, { fg: '#16324A', size: 0.86 }); n.rotation.set(-Math.PI / 2, 0, 0); n.position.y = 0.012; st.part(at(group(c, cyl(0.52, 0.5, 0.05, mat('#C9C2AC', { r: 0.95 }), 0, -0.022, 0, 24), n), p.x, p.y, p.z), { d: i / 8 }); }
  const top = pts[6], steel = mat('#D5DADF', { r: 0.18, m: 0.95 });
  const blade = new THREE.CylinderGeometry(0.12, 0.09, 1.7, 4); blade.scale(1, 1, 0.32);
  const sword = group(mesh(blade, steel, 0, 0.75, 0), at(cyl(0.05, 0.05, 0.86, gold, 0, 0, 0, 12), 0, 1.63, 0, 0, 0, Math.PI / 2), cyl(0.05, 0.05, 0.42, '#5A1A1C', 0, 1.86, 0, 12), ball(0.1, gold, 0, 2.12, 0, 16)), cairn = group(mesh(new THREE.DodecahedronGeometry(0.62, 0), stone, 0, 0.15, 0)); cairn.children[0].scale.set(1.15, 0.75, 1);
  const crown = at(group(cairn, sword), 0.45, top.y - 0.25, 0.05); sword.position.y = 0.4; st.add(cyl(0.72, 0.95, top.y - 0.1, stone, 0.45, (top.y - 0.1) / 2, 0.05, 9)); st.part(crown, { from: [0, 2.2, 0.4], spin: [0.9, 0.6, 0.6], d: 0.7 });
  const peg = (c, head) => group(lathePeg(THREE, mat(c, { r: 0.6 })), ball(0.13, mat('#C99B74'), 0, 0.66, 0, 16), ...(head ? [at(mesh(new THREE.SphereGeometry(0.14, 16, 8, 0, 6.3, 0, 1.4), mat(head)), 0, 0.68, 0)] : []));
  const dad = peg('#16324A', '#3B2A1E'), son = peg('#A24929', '#6B4526'); st.part(dad, { from: [-1, 1.2, 1] }); st.part(son, { from: [1.4, 1.8, 1], d: 0.2 });
  const walk = (u, o) => { u = clamp(u, 0, 5.999); const i = Math.floor(u), f = u - i, m = ease(clamp((f - 0.35) / 0.65)); o.position.lerpVectors(pts[i], pts[i + 1], m); o.position.y += Math.sin(m * Math.PI) * 0.32; o.rotation.y = Math.atan2(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z); };
  const lamp = new THREE.PointLight('#FFD48A', 7, 5, 1.8); lamp.position.set(0.45, top.y + 2.6, 0.9); st.add(lamp);
  return { top: mat('#2F4A3C', { r: 1 }), look: 1.85, el: 0.36, tick(t, a, k) { const u = (t * 0.42) % 8.4, q = Math.min(6, u); walk(q, son); walk(Math.max(0, q - 0.02), dad); dad.position.x += -0.2; son.position.x += 0.16; son.scale.setScalar(mix(0.62, 1.02, q / 6)); dad.scale.setScalar(1); sword.rotation.y = t * 0.25 + k * k * 6.28; lamp.intensity = 6 + k * 24; } };
}
function lathePeg(THREE, m) { return new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.19, 0], [0.2, 0.05], [0.13, 0.42], [0.08, 0.56], [0, 0.58]].map((p) => new THREE.Vector2(...p)), 20), m); }
