// Tap-In USA: the globe is the course.
import { mat, mesh, ball, cyl, cone, ring, group, at, image, lathe, painted, span } from '../kit.js';
const R = 1.62, ll = (THREE, lat, lon, r = R) => { const a = lat * Math.PI / 180, o = lon * Math.PI / 180; return new THREE.Vector3(r * Math.cos(a) * Math.cos(o), r * Math.sin(a), -r * Math.cos(a) * Math.sin(o)); };
export default function (st, THREE) {
  const gold = mat('#D4AF37', { r: 0.28, m: 0.85 }), wood = mat('#4A2D1B', { r: 0.5 });
  st.part(group(lathe([[0, 0], [1.0, 0], [1.02, 0.1], [0.62, 0.2], [0.24, 0.34], [0.17, 0.62], [0.3, 0.74], [0, 0.74]], wood)).translateX(0.75).translateZ(0.15), { from: [0, 0.3, 1.4] });
  const world = mesh(new THREE.SphereGeometry(R, 64, 44), new THREE.MeshStandardMaterial({ map: image('./assets/globe-golf.webp'), roughness: 0.62 })), tilt = group(world); st.part(at(tilt, 0.75, 2.42, 0.15), { from: [0.3, 1.3, 0], spin: [0.5, 2.5, 0.4] });
  const arc = mesh(new THREE.TorusGeometry(R + 0.13, 0.045, 10, 60, Math.PI * 1.02), gold, 0.75, 2.42, 0.15); arc.rotation.set(0, 0.25, -Math.PI / 2 - 0.05); st.part(arc, { d: 0.3 });
  const up = new THREE.Vector3(0, 1, 0), flag = (lat, lon, s = 1) => { const n = ll(THREE, lat, lon), sh = new THREE.Shape([[0, 0], [0.42, -0.14], [0, -0.28]].map((v) => new THREE.Vector2(...v))); const cloth = mesh(new THREE.ShapeGeometry(sh), mat('#D64541', { two: true }), 0.015, 0.86, 0), f = group(cyl(0.016, 0.016, 0.88, '#F5EFDC', 0, 0.44, 0, 8), cloth, at(ring(0.1, 0.015, mat('#F5EFDC'), 0, 0, 0, 24), 0, 0.012, 0, Math.PI / 2), at(ring(0.2, 0.012, mat('#D4AF37'), 0, 0, 0, 28), 0, 0.012, 0, Math.PI / 2)); f.position.copy(n); f.quaternion.setFromUnitVectors(up, n.clone().normalize()); f.scale.setScalar(s); f.userData.cloth = cloth; world.add(f); return f; };
  const flags = [flag(40.69, -74.04, 0.8), flag(36.1, -112.1, 1), flag(43.88, -103.46, 0.75), flag(25.8, -80.2, 0.7), flag(47.6, -122.3, 0.75)];
  const dimple = painted(256, 128, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#D5D8D6'; for (let y = 6; y < H; y += 12) for (let x = (y / 12 | 0) % 2 * 6; x < W; x += 12) { g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); } }, { r: 0.35 });
  const gb = ball(0.13, dimple, 0, 0, 0, 24); world.add(gb);
  const from = ll(THREE, 30, -95).normalize(), to = ll(THREE, 36.1, -112.1).normalize(), v = new THREE.Vector3();
  st.part(at(group(ball(0.34, dimple, 0, 0.62, 0, 32), cone(0.16, 0.42, '#F5EFDC', 0, 0.2, 0, 16)), 2.35, 0, 1.55), { d: 0.7 }).children[1].rotation.x = Math.PI;
  st.part(at(group(ball(0.34, dimple, 0, 0.34, 0, 32)), -0.55, 0, 2.0), { d: 0.8 });
  return { top: mat('#2E7A48', { r: 1 }), look: 2.0, tick(t, a, k, az) {
    world.rotation.y = az + 0.02 + Math.sin(t * 0.25) * 0.22 + k * k * 6.283; tilt.rotation.x = 0.42;
    const u = (t * 0.42) % 1.5, q = Math.min(1, u); v.copy(from).lerp(to, q).normalize().multiplyScalar(R + 0.1 + Math.sin(q * Math.PI) * 0.62 + (q === 1 ? Math.abs(Math.sin(u * 18)) * 0.12 * (1.5 - u) : 0)); gb.position.copy(v); gb.rotation.x = t * 6; gb.visible = a > 0.9;
    flags.forEach((f, i) => { f.userData.cloth.rotation.y = Math.sin(t * 2.4 + i) * 0.5; });
  } };
}
