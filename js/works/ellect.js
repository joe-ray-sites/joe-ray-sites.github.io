// ElleCT: an answer sheet that fills itself in, and a check that breaks out of it.
import { mat, mesh, box, cyl, cone, ring, group, at, rbox, painted, span, outBack, rand, SANS } from '../kit.js';
export default function (st, THREE) {
  const face = painted(768, 1024, (g, W, H) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H); g.fillStyle = '#2563EB'; g.fillRect(0, 0, W, 96); g.fillStyle = '#fff'; g.font = `700 46px ${SANS}`; g.fillText('ElleCT', 40, 64); g.font = `600 34px ${SANS}`; g.textAlign = 'right'; g.fillText('10 questions', W - 40, 62); g.fillStyle = '#59626F'; g.textAlign = 'center'; for (let i = 0; i < 6; i++) { g.font = `700 44px ${SANS}`; g.fillText(i + 1, 84, 226 + i * 138); g.fillStyle = '#E7EBF3'; g.fillRect(36, 276 + i * 138, W - 72, 3); g.fillStyle = '#59626F'; } });
  const sheet = group(rbox(2.7, 3.6, 0.12, 0.16, mat('#DCE3F0', { r: 0.5 })), mesh(new THREE.PlaneGeometry(2.6, 3.47), face, 0, 0, 0.066)), blue = mat('#2563EB', { r: 0.35 }), grey = mat('#C3CBD9', { r: 0.5 }), ans = [1, 3, 0, 2, 1, 2], dots = [];
  st.part(at(sheet, 0.75, 1.9, 0.1, -0.13, -0.1, 0), { from: [0.4, 0.3, -1.4], spin: [-0.7, 0.4, 0.25] });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = -0.62 + j * 0.53, y = 1.02 - i * 0.468; sheet.add(ring(0.165, 0.022, j === ans[i] ? blue : grey, x, y, 0.08, 28)); if (j === ans[i]) { const d = at(cyl(0.16, 0.16, 0.05, blue, 0, 0, 0, 28), x, y, 0.1, Math.PI / 2, 0, 0); sheet.add(d); dots.push(d); } }
  const s = new THREE.Shape([[-0.62, 0.02], [-0.36, 0.28], [-0.1, 0.0], [0.62, 0.78], [0.88, 0.52], [-0.1, -0.52]].map((v) => new THREE.Vector2(...v)));
  const check = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4 }), mat('#7C5CFF', { r: 0.25 })); st.part(at(group(check), 1.85, 3.15, 0.55, 0, -0.25, 0), { from: [1.2, 1.9, 1], d: 0.6 });
  const pen = group(cyl(0.11, 0.11, 1.9, mat('#FBBF24', { r: 0.4, flat: true }), 0, 1.25, 0, 6), cone(0.11, 0.3, '#F0D7B0', 0, 0, 0, 6), cone(0.045, 0.12, '#1d2430', 0, 0, 0, 6), cyl(0.115, 0.115, 0.18, mat('#B9C0CC', { m: 0.8, r: 0.3 }), 0, 2.28, 0, 12), cyl(0.11, 0.11, 0.2, '#FB7185', 0, 2.46, 0, 12)); pen.children[1].rotation.x = pen.children[2].rotation.x = Math.PI; pen.children[1].position.y = 0.15; pen.children[2].position.y = 0.06;
  st.part(at(pen, 0.5, 2, 0.5, 0.75, 0, -0.55), { from: [-1.5, 1.5, 1.4], d: 0.4 });
  const r = rand(8), conf = Array.from({ length: 26 }, (_, i) => { const m = box(0.11, 0.11, 0.025, ['#2563EB', '#7C5CFF', '#34D399', '#FBBF24', '#FB7185'][i % 5]); m.userData = { a: r() * 6.28, r: 0.5 + r() * 1.7, y: r(), s: 0.12 + r() * 0.14 }; st.add(m); return m; });
  const v = new THREE.Vector3();
  return { top: mat('#BCC7DB'), look: 1.95, tick(t, a, k) {
    const q = (t * (0.24 + k * 0.5)) % 1.35, f = Math.min(q, 1) * 7; dots.forEach((d, i) => { const g = outBack(span(f, i + 0.4, i + 0.9)) * (a > 0.5 ? 1 : 0); d.scale.set(g + 0.001, 1, g + 0.001); });
    const n = Math.min(5, Math.floor(f)), n2 = Math.min(5, n + 1), w = span(f - n, 0.9, 1), j = ans[n] + (ans[n2] - ans[n]) * w, i = n + (n2 - n) * w;
    v.set(-0.62 + j * 0.53 + Math.sin(t * 16) * 0.05, 1.02 - i * 0.468 + Math.cos(t * 16) * 0.05, 0.2); sheet.updateMatrix(); v.applyMatrix4(sheet.matrix); pen.position.copy(v);
    check.rotation.y = Math.sin(t * 0.9) * 0.35 + k * k * 6.28; check.scale.setScalar(1 + Math.sin(t * 2) * 0.03);
    conf.forEach((m) => { const u = m.userData, y = (u.y + t * u.s) % 1; m.position.set(0.9 + Math.cos(u.a + t * 0.2) * u.r, 4.3 - y * 4.1, 0.9 + Math.sin(u.a) * u.r * 0.6); m.rotation.set(t * 2 + u.a, t * 1.4, u.a); m.visible = a > 0.85; });
  } };
}
