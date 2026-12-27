// Men's Retreat 2027: the app's crest at dawn. A shield in four quarters for the weekend's four parts, and six lanterns for the six videos.
import { mat, mesh, cyl, ball, box, group, at, painted, rand, ease, clamp } from '../kit.js';
export default function (st, THREE) {
  const S = 0.033, metal = mat('#D2D2A6', { r: 0.3, m: 0.75 }), steel = mat('#E9E7D2', { r: 0.2, m: 0.85 }), dark = mat('#1C2411', { r: 0.7 });
  // The shield's outline, straight from the crest: 100 units wide, turned right side up
  const path = new THREE.Shape(); path.moveTo(0, 41.5); path.lineTo(36, 29.5); path.lineTo(36, 3); path.bezierCurveTo(36, -18, 21, -33.5, 0, -42.5); path.bezierCurveTo(-21, -33.5, -36, -18, -36, 3); path.lineTo(-36, 29.5);
  const rim = path.getPoints(20).map((p) => p.multiplyScalar(S)), inset = (k) => rim.map((p) => new THREE.Vector2(p.x * k, p.y * k));
  const clip = (pts, f) => pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length], a = f(p), b = f(q), out = a >= 0 ? [p] : []; if (a * b < 0) out.push(p.clone().lerp(q, a / (a - b))); return out; });
  const slab = (shape, d, b, m) => { const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3 }); g.translate(0, 0, -d / 2); return mesh(g, m); };
  const camo = painted(512, 512, (g, W, H) => { const r = rand(8); g.fillStyle = '#2B351C'; g.fillRect(0, 0, W, H); for (let k = 0; k < 54; k++) { g.fillStyle = ['#45583A', '#55582F', '#1D2613', '#6C7653'][k % 4]; const x = r() * W, y = r() * H, s = 20 + r() * 34; g.beginPath(); for (let q = 0; q < 9; q++) { const a = q / 9 * 6.283, R = s * (0.55 + r() * 0.8); g.lineTo(x + Math.cos(a) * R * 1.7, y + Math.sin(a) * R * 0.75); } g.closePath(); g.fill(); } }, { r: 0.6 });
  camo.map.wrapS = camo.map.wrapT = THREE.RepeatWrapping; camo.map.repeat.set(0.36, 0.36);
  const X = 0.75, Y = 2.28, Z = -0.15, inner = inset(0.9), gap = 0.022;
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], i) => { const pts = clip(clip(inner, (p) => p.x * sx - gap), (p) => (p.y - 0.12) * sy - gap); st.part(at(group(slab(new THREE.Shape(pts), 0.14, 0.03, camo)), X, Y, Z), { d: 0.15 + i * 0.15, from: [sx * 0.85, 0.35 + sy * 0.62, 0.3 + i * 0.12], spin: [sy * -0.3, sx * 0.55, sx * sy * -0.3] }); });
  const frame = new THREE.Shape(inset(1.03)); frame.holes.push(new THREE.Path(inset(0.915))); st.part(at(group(slab(frame, 0.2, 0.03, metal)), X, Y, Z), { d: 0.1, from: [0, 0.15, -0.75], spin: [0, 0.35, 0.05] });
  // The sword comes down last
  const blade = new THREE.Shape(); [[-2.7, 8], [2.7, 8], [2.7, -20], [0, -30], [-2.7, -20]].forEach(([x, y], i) => blade[i ? 'lineTo' : 'moveTo'](x * S, y * S));
  const hilt = mat('#BFBF8F', { r: 0.28, m: 0.85 }), sword = group(slab(blade, 0.03, 0.035, steel), box(0.9, 0.17, 0.17, hilt, 0, 0.29, 0), cyl(0.07, 0.07, 0.36, mat('#5A3E28', { r: 0.8 }), 0, 0.54, 0, 16), ball(0.135, hilt, 0, 0.78, 0, 24)); for (const s of [-1, 1]) sword.add(ball(0.11, hilt, s * 0.46, 0.29, 0, 18));
  const held = group(sword); st.part(at(held, X, Y + 0.04, Z + 0.2), { d: 0.95, from: [0, 2.0, 0.5], spin: [0, 1.5, 0] });
  // Ridges fading into the dawn, cut to the round of the base
  const ridges = [['#B08D86', -2.72, 1.5, 3], ['#8A6E72', -2.3, 1.22, 11], ['#5E5058', -1.84, 0.98, 23], ['#3A3B3C', -1.36, 0.72, 37]];
  ridges.forEach(([c, z, h, seed], i) => { const w = Math.sqrt(3.16 ** 2 - z * z), s = new THREE.Shape(), n = 40; s.moveTo(-w, 0); for (let k = 0; k <= n; k++) { const u = k / n, e = Math.min(1, Math.sin(u * Math.PI) * 2.2); s.lineTo(-w + u * w * 2, 0.06 + h * e * (0.62 + 0.24 * Math.sin(u * 9 + seed) + 0.12 * Math.sin(u * 21 + seed * 2) + 0.05 * Math.sin(u * 47 + seed))); } s.lineTo(w, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }); st.part(at(group(mesh(g, mat(c, { r: 1 }))), 0, 0, z), { d: 0.1 * i, from: [(i % 2 ? 1 : -1) * 0.7, -0.5 - i * 0.1, 0], spin: [0, 0, (i % 2 ? 1 : -1) * 0.12] }); });
  // The rock it stands in
  const rk = rand(5); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, s = 0.24 + rk() * 0.17; st.part(at(group(mesh(new THREE.DodecahedronGeometry(s), mat(i % 2 ? '#6B6A5C' : '#57584C', { flat: true, r: 1 }))), X + Math.cos(a) * 0.5, s * 0.55, Z + Math.sin(a) * 0.36, i, i * 2, 0), { d: 0.05 }); }
  const foot = mesh(new THREE.DodecahedronGeometry(0.56), mat('#57584C', { flat: true, r: 1 }), X, 0.34, Z); foot.scale.set(1.15, 0.95, 0.75); st.add(foot);
  // Six lanterns along the trail, one for each video
  const lamps = [[-1.5, 2.15], [-0.62, 2.42], [0.3, 2.2], [1.2, 2.42], [2.0, 1.78], [1.95, 0.85]].map(([x, z], i) => { const glow = new THREE.MeshBasicMaterial({ color: '#FFC76B', toneMapped: false }), m = mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.2, 14), glow, 0, 0.19, 0), posts = [0, 1, 2, 3].map((k) => cyl(0.013, 0.013, 0.24, dark, Math.cos(k * 1.571 + 0.78) * 0.125, 0.19, Math.sin(k * 1.571 + 0.78) * 0.125, 6)); const roof = mesh(new THREE.ConeGeometry(0.18, 0.13, 14), dark, 0, 0.375, 0), hook = mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 18), dark, 0, 0.48, 0); st.part(at(group(cyl(0.16, 0.18, 0.07, dark, 0, 0.035, 0, 14), m, roof, hook, ...posts), x, 0, z), { d: 0.35 + i * 0.1 }); return glow; });
  const lit = new THREE.Color('#FFCB70'), out = new THREE.Color('#4C4632'), warm = new THREE.PointLight('#FFBE72', 5, 6, 1.7); warm.position.set(0.5, 0.75, 2.0); st.add(warm);
  const trail = painted(1024, 1024, (g, W) => { const r = rand(14); g.fillStyle = '#7C8160'; g.fillRect(0, 0, W, W); for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? 'rgba(69,88,58,.35)' : 'rgba(210,210,166,.2)'; g.beginPath(); g.ellipse(r() * W, r() * W, 14 + r() * 34, 8 + r() * 14, r() * 3, 0, 7); g.fill(); } });
  return { top: trail, look: 1.95, tick(t, a, k) {
    lamps.forEach((m, i) => { const on = ease(clamp(a * 7 - i)) * (0.9 + 0.1 * Math.sin(t * 7 + i * 2)); m.color.lerpColors(out, lit, on); }); warm.intensity = a * (4.5 + Math.sin(t * 6) * 0.5 + k * 14);
    sword.position.y = Math.sin(t * 0.9) * 0.025 + Math.sin(Math.min(1, k * 1.2) * Math.PI) * 1.0; sword.rotation.y = Math.sin(t * 0.55) * 0.1 + k * k * 6.283;
  } };
}
