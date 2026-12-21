// Stick Bash!: one good swing, forever.
import { mat, mesh, box, cyl, group, at, span, painted } from '../kit.js';
export default function (st, THREE) {
  const skin = '#D9C2A3', person = (shirt, legs) => {
    const arm = (x) => { const g = group(box(0.26, 0.85, 0.28, skin, 0, -0.36, 0), box(0.27, 0.34, 0.29, shirt, 0, -0.1, 0)); g.position.set(x, 1.62, 0); return g; }, L = arm(-0.52), R = arm(0.52);
    const g = group(box(0.76, 0.88, 0.4, shirt, 0, 1.28, 0), box(0.35, 0.84, 0.36, legs, -0.19, 0.42, 0), box(0.35, 0.84, 0.36, legs, 0.19, 0.42, 0), L, R);
    const head = group(box(0.56, 0.54, 0.54, skin, 0, 0, 0), box(0.6, 0.16, 0.58, '#6B3A2A', 0, 0.26, 0), box(0.08, 0.1, 0.03, '#222222', -0.13, 0.03, 0.28), box(0.08, 0.1, 0.03, '#222222', 0.13, 0.03, 0.28), box(0.22, 0.05, 0.03, '#222222', 0, -0.13, 0.28)); head.position.y = 2.02; g.add(head);
    return { g, L, R, head };
  };
  const hero = person('#3AA0FF', '#37475A'), foe = person('#9B5DE5', '#222222');
  const stick = group(cyl(0.09, 0.07, 1.7, mat('#FFD23F', { r: 0.25, m: 0.6 }), 0, 0.7, 0, 10), cyl(0.12, 0.12, 0.32, '#7A4F28', 0, 0.02, 0, 10)); stick.position.set(0, -0.72, 0.1); stick.rotation.x = Math.PI / 2; hero.R.add(stick);
  st.part(at(hero.g, -0.25, 0.06, 0.75, 0, Math.PI / 2, 0), { from: [-0.6, 1.8, 0.8] }); const fg = group(foe.g); st.part(at(fg, 1.35, 0.06, 0.75, 0, -Math.PI / 2, 0), { from: [1, 2.2, 0], d: 0.3 });
  const tree = (x, z, s) => at(group(box(0.28, 1.1, 0.28, '#7A4F28', 0, 0.55, 0), box(1.1, 0.75, 1.1, '#3FA34D', 0, 1.35, 0), box(0.75, 0.5, 0.75, '#6DBB4A', 0, 1.9, 0)), x, 0.05, z, 0, 0.3, 0, s);
  st.part(tree(0.35, -1.75, 1.05), { d: 0.5 }); st.part(tree(2.1, -1.3, 0.8), { d: 0.7 }); st.part(box(0.5, 0.5, 0.5, '#FF5A5A', 2.45, 0.3, 0.1), { d: 0.8 }); st.part(box(0.4, 0.4, 0.4, '#FFD23F', 2.4, 0.75, 0.05), { d: 0.9 });
  const pts = []; for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283, r = i % 2 ? 0.36 : 0.78; pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)); }
  const star = group(mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.12, bevelEnabled: false }), mat('#FFD23F', { glow: '#8a5b00' })), mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((p) => p.clone().multiplyScalar(0.6))), { depth: 0.2, bevelEnabled: false }), mat('#FFFFFF', { glow: '#777777' }))); star.position.set(0.95, 2.35, 1.0); st.add(star);
  const turf = painted(256, 256, (g, W) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#6DBB4A' : '#7FCE5A'; g.fillRect(i * W / 8, j * W / 8, W / 8, W / 8); } });
  return { top: turf, tick(t, a, k) {
    const q = ((t * (1 + (k > 0 ? 1.2 : 0))) % 2.6) / 2.6, wind = span(q, 0, 0.3), hit = span(q, 0.3, 0.38), back = span(q, 0.55, 1), fly = Math.sin(Math.PI * span(q, 0.37, 0.85));
    hero.R.rotation.x = -wind * 2.6 + hit * 2.2 + back * 0.4; hero.g.rotation.y = -wind * 0.35 + hit * 0.7 - back * 0.35; hero.L.rotation.x = Math.sin(t * 3) * 0.2;
    foe.g.position.set(0, fly * 0.85, -fly * 0.75); foe.g.rotation.x = -fly * 0.9; foe.L.rotation.x = foe.R.rotation.x = -fly * 2.4; foe.head.rotation.z = fly * 0.3;
    const s = span(q, 0.36, 0.42) * (1 - span(q, 0.5, 0.62)) * (a > 0.9 ? 1 : 0); star.scale.setScalar(0.001 + s * (1 + k * 0.6)); star.rotation.z = t * 1.5;
  } };
}
