// Fellowship Fayetteville: this season's study is Moses, so the book opens like the sea.
import { mat, mesh, box, cyl, group, at, painted, mix, ease, rbox, SERIF } from '../kit.js';
export default function (st, THREE) {
  const old = [['#8C2F26', 2.9, 'ACTS'], ['#3E5A46', 2.75, 'MARK'], ['#C08A3E', 2.85, 'PSALMS']];
  old.forEach(([c, w, name], i) => { const sp = painted(1024, 96, (g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); g.fillStyle = '#F9F1E1'; g.font = `600 54px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '14px'; g.fillText(name, W / 2, H / 2 + 3); g.fillRect(50, 14, 5, H - 28); g.fillRect(W - 55, 14, 5, H - 28); });
    const m = mat(c, { r: 0.6 }), pages = mat('#EFE6D2', { r: 0.95 }), b = group(box(w, 0.05, 2.1, m, 0, 0.17, 0), box(w, 0.05, 2.1, m, 0, -0.17, 0), box(w - 0.12, 0.3, 1.95, pages, 0, 0, -0.04), mesh(new THREE.BoxGeometry(w, 0.38, 0.05), [m, m, m, m, sp, m], 0, 0, 1.05));
    st.part(at(b, 0.62, 0.22 + i * 0.4, 0.35, 0, [0.1, -0.08, 0.04][i], 0), { d: i * 0.2 }); });
  const Y = 1.28, bed = group(rbox(3.5, 2.5, 0.1, 0.06, mat('#0A3F86', { r: 0.5 })), rbox(3.36, 2.38, 0.14, 0.03, mat('#F3EAD6', { r: 0.95 }), 0, 0, 0.09)); bed.rotation.x = -Math.PI / 2; st.part(at(group(bed), 0.62, Y, 0.35), { d: 0.5 });
  const sandM = mat('#D9BE8C', { r: 1 }), path = mesh(new THREE.PlaneGeometry(0.9, 2.36), sandM, 0.62, Y + 0.175, 0.35); path.rotation.x = -Math.PI / 2; st.add(path);
  // Two walls of water that rise out of the pages
  const NX = 30, NZ = 24, wall = (dir) => { const g = new THREE.PlaneGeometry(1, 1, NX, NZ), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.05, side: THREE.DoubleSide })); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); m.frustumCulled = false; m.userData.dir = dir; st.add(m); return m; };
  const walls = [wall(-1), wall(1)], deep = new THREE.Color('#0B3F8F'), mid = new THREE.Color('#2E86D0'), foam = new THREE.Color('#F4FBFF'), c = new THREE.Color();
  const staff = st.part(at(group(cyl(0.035, 0.045, 1.5, '#6B4526', 0, 0.75, 0, 8), at(mesh(new THREE.TorusGeometry(0.13, 0.035, 8, 20, 4.2), mat('#6B4526')), 0.13, 1.5, 0, 0, 0, -1)), 0.62, Y + 0.17, 1.15), { from: [0, 2.4, 1.2] });
  const folk = [0, 1, 2, 3, 4].map((i) => st.part(at(group(cyl(0.035, 0.1, 0.3, ['#A24929', '#F3EAD6', '#635742', '#25383E', '#C08A3E'][i], 0, 0.15, 0, 10), mesh(new THREE.SphereGeometry(0.06, 10, 8), mat('#B98A62'), 0, 0.35, 0)), 0.62 + Math.sin(i * 2.3) * 0.2, Y + 0.18, 0.75 - i * 0.36), { d: 0.6 + i * 0.05, s: 0.4 }));
  return { top: mat('#9FB0B4'), look: 1.75, el: 0.5, az: 0.45, tick(t, a, k) {
    const open = ease(a), lift = 1 + Math.sin(k * 6) * k * 0.3;
    for (const m of walls) { const p = m.geometry.attributes.position, col = m.geometry.attributes.color, d = m.userData.dir;
      for (let j = 0, n = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++, n++) {
        const v = i / NX, z = (j / NZ - 0.5) * 2.36, far = Math.abs(z) / 1.18, wob = Math.sin(z * 4 + t * 1.7 + v * 5) * 0.05 + Math.sin(z * 9 - t * 2.3) * 0.02;
        const top = 1.55 * (1 - far * far * 0.35) * lift, bend = v * Math.PI * 0.62;
        const xo = 1.68 - Math.sin(Math.min(bend, 1.57)) * 1.2 + (v > 0.8 ? (v - 0.8) * -1.1 : 0), yo = (1 - Math.cos(bend)) * 0.78 * top + (v > 0.86 ? -(v - 0.86) * 1.6 : 0);
        const xf = 1.68 - v * 1.68, yf = 0.03 + wob * 0.8; // closed: a flat, unbroken sea
        const x = mix(xf, xo + wob * v, open), y = mix(yf, yo + Math.abs(wob) * v, open);
        p.setXYZ(n, 0.62 + d * x, Y + 0.18 + y, 0.35 + z);
        c.copy(deep).lerp(mid, v).lerp(foam, Math.max(0, (v - 0.78) * 4.2) * (0.6 + 0.4 * Math.sin(z * 12 + t * 3))); col.setXYZ(n, c.r, c.g, c.b);
      }
      p.needsUpdate = col.needsUpdate = true; m.geometry.computeVertexNormals(); }
    folk.forEach((f, i) => { f.position.z = 1.35 - ((t * 0.12 + i * 0.19) % 0.95) * 2.1; f.position.y = Y + 0.18 + Math.abs(Math.sin(t * 4 + i)) * 0.025; });
  } };
}
