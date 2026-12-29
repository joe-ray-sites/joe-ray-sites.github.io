// Honey: the six-sided jar from the app. It stands empty in "why", and the pour fills it back up.
import { mat, mesh, cyl, ball, ring, group, at, curve, rand, ease, clamp } from '../kit.js';
export default function (st, THREE) {
  const X = 0.8, amber = new THREE.MeshStandardMaterial({ color: '#C96A00', roughness: 0.2, metalness: 0.15, emissive: '#A84400', emissiveIntensity: 0.38, envMapIntensity: 0.7 }), gold = mat('#D9A441', { r: 0.26, m: 0.9 }), wood = mat('#B27A43', { r: 0.7 }), woodD = mat('#8E5B2E', { r: 0.75 });
  const six = (pts, m) => { let g = new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 6); g = g.toNonIndexed(); g.computeVertexNormals(); const o = mesh(g, m); o.rotation.y = Math.PI / 6; return o; };
  const glass = new THREE.MeshStandardMaterial({ color: '#FFF4DC', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.2 }), edge = mat('#FFF3D6', { r: 0.1, m: 0.2, op: 0.5 });
  // Jar: a tapered foot, straight sides, shoulders and a round neck
  const R = 1.12, jar = group(six([[0, 0.03], [0.8, 0.03], [R, 0.34], [R, 1.52], [0.66, 1.88], [0.6, 1.9]], glass), at(mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.2, 40, 1, true), glass), 0, 1.99, 0), at(ring(0.6, 0.045, edge, 0, 0, 0, 44), 0, 2.1, 0, Math.PI / 2, 0, 0));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + Math.PI / 6, c = Math.cos(a), s = Math.sin(a); for (const [p, q] of [[[0.8, 0.03], [R, 0.34]], [[R, 0.34], [R, 1.52]], [[R, 1.52], [0.66, 1.88]]]) { const A = new THREE.Vector3(s * p[0], p[1], c * p[0]), B = new THREE.Vector3(s * q[0], q[1], c * q[0]), e = cyl(0.018, 0.018, A.distanceTo(B), edge, 0, 0, 0, 6); e.position.copy(A).lerp(B, 0.5); e.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); jar.add(e); } }
  const foot = six([[0, 0.07], [0.76, 0.07], [1.04, 0.35], [0, 0.35]], amber), body = six([[1.04, 0], [1.04, 1], [0, 1]], amber), full = group(foot, body); body.position.y = 0.35; jar.add(full);
  st.part(at(jar, X, 0, -0.1), { from: [0, 0.35, 0], spin: [0.12, 0.7, -0.16] });
  // The dipper and its pour
  const dip = group(cyl(0.05, 0.065, 1.35, wood, 0, 0.82, 0, 14), ball(0.09, wood, 0, 1.5, 0, 16)); for (let i = 0; i < 7; i++) { const w = 0.27 * Math.sin((i + 1) / 8 * Math.PI) + 0.07; dip.add(cyl(w, w, 0.055, i % 2 ? woodD : wood, 0, -0.27 + i * 0.085, 0, 24)); } dip.add(cyl(0.1, 0.1, 0.6, amber, 0, -0.02, 0, 16)); const bead = ball(0.17, amber, 0, -0.32, 0, 20); bead.scale.y = 0.8; dip.add(bead);
  st.part(at(dip, X, 3.0, -0.1, 0, 0, -0.42), { from: [1.1, 0.1, 0.5], spin: [0.3, 0.5, -0.9], d: 0.5 });
  const pour = new THREE.CylinderGeometry(0.055, 0.04, 1, 14, 18); pour.translate(0, -0.5, 0); const stream = mesh(pour, amber, X - 0.12, 2.68, -0.1), base = pour.attributes.position.array.slice(), swirl = mesh(new THREE.ConeGeometry(0.2, 0.16, 20), amber, X - 0.12, 1.5, -0.1); st.add(stream, swirl);
  // Lid, set down beside the jar
  const lid = group(cyl(0.68, 0.68, 0.24, gold, 0, 0.12, 0, 40), cyl(0.6, 0.66, 0.05, gold, 0, 0.26, 0, 40)); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; lid.add(cyl(0.022, 0.022, 0.2, gold, Math.cos(a) * 0.68, 0.12, Math.sin(a) * 0.68, 5)); } st.part(at(lid, 2.22, 0.55, 0.95, -1.05, 0.3, 0.1, 0.8), { d: 0.35 });
  // Comb across the floor, some cells full
  const hex = new THREE.Shape(), hole = new THREE.Path(); for (let i = 0; i <= 6; i++) { const a = i / 6 * 6.283; hex[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 0.3, Math.sin(a) * 0.3); hole[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 0.235, Math.sin(a) * 0.235); } hex.holes.push(hole);
  const cg = new THREE.ExtrudeGeometry(hex, { depth: 0.2, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }); cg.rotateX(-Math.PI / 2); const wax = mat('#E3A93C', { r: 0.55 }), r = rand(9); let n = 0;
  [[-3, 2], [-2, 2], [-1, 3], [0, 3], [1, 2], [-3, 3], [-2, 3], [0, 4], [1, 3], [2, 2], [3, 1], [-1, 4]].forEach(([q, k]) => { const x = 0.15 + q * 0.47, z = 0.55 + k * 0.54 + (q & 1 ? 0.27 : 0) - 0.55; if (Math.hypot(x, z) > 2.95) return; const c = group(mesh(cg, wax)); if (r() > 0.35) c.add(cyl(0.24, 0.24, 0.14, amber, 0, 0.09, 0, 6).rotateY(Math.PI / 6)); st.part(at(c, x, 0.01, z), { d: 0.1 + (n++ % 6) * 0.1, from: [(r() - 0.5) * 0.9, 0.3 + r() * 0.8, 0.25] }); });
  // Three bees
  const black = mat('#2A1712', { r: 0.6 }), fuzz = mat('#F2B431', { r: 0.8 }), wing = mat('#FFFFFF', { op: 0.6, two: true, r: 0.2 });
  const bees = [0, 1, 2].map(() => { const b = group(); [[-0.13, 0.055, black], [-0.07, 0.085, fuzz], [0, 0.098, black], [0.07, 0.09, fuzz], [0.15, 0.07, black]].forEach(([x, s, m]) => b.add(ball(s, m, x, 0, 0, 14))); const w = [-1, 1].map((s) => { const g = new THREE.CircleGeometry(0.1, 14); g.scale(0.7, 1.25, 1); g.translate(0, 0.125, 0); const m = mesh(g, wing, 0.02, 0.07, 0); m.userData.s = s; b.add(m); return m; }); b.scale.setScalar(1.25); st.add(b); return { b, w }; });
  const lamp = new THREE.PointLight('#FFC060', 5, 6, 1.6); lamp.position.set(X - 0.3, 1.5, 1.7); st.add(lamp);
  return { top: mat('#6A3320', { r: 0.8 }), look: 1.9, tick(t, a, k) {
    const f = ease(clamp(a * 1.25 - 0.2)), h = 0.02 + 1.06 * f; full.visible = f > 0.01; body.scale.y = h; lamp.intensity = 1.5 + f * 2.5 + k * 10;
    const run = clamp(a * 3 - 2), top = 0.35 + h, len = Math.max(0.01, (2.68 - top) * run); stream.visible = run > 0.02; stream.scale.y = len; swirl.visible = run > 0.98; swirl.position.y = top + 0.05; swirl.rotation.y = t * 2;
    const p = pour.attributes.position; for (let i = 0; i < p.count; i++) { const v = -base[i * 3 + 1], w = 1 + 0.12 * Math.sin(v * 9 + t * 5) + (v > 0.9 ? (v - 0.9) * 9 : 0); p.setX(i, base[i * 3] * w + Math.sin(v * 4 + t * 1.3) * 0.012); p.setZ(i, base[i * 3 + 2] * w); } p.needsUpdate = true;
    bees.forEach(({ b, w }, i) => { const s = t * (0.5 + i * 0.09) + i * 2.1, rad = 1.65 + i * 0.16 + Math.sin(k * 3.14) * 0.4; b.position.set(X + Math.cos(s) * rad, 1.7 + i * 0.42 + Math.sin(t * 1.7 + i * 2) * 0.2, Math.sin(s) * rad * 0.95); b.rotation.y = -s - Math.PI / 2; b.rotation.z = Math.sin(t * 2 + i) * 0.12; w.forEach((m) => { m.rotation.x = m.userData.s * (0.75 + Math.sin(t * 60 + i) * 0.45); }); });
  } };
}
