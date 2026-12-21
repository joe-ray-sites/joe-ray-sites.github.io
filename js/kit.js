// kit.js: the shared building blocks every piece is made from.
import * as THREE from 'three';

// The Tow Rope palette (WorkCrew 2027, Session 5).
export const TOW = {
  gun: '#25383E', gun2: '#405153', rust: '#A24929', brown: '#635742',
  moss: '#968D64', ash: '#B9C1AA', pale: '#CDD3C2', cream: '#F8F1DF', page: '#E4E7DB',
};

const mats = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!mats.has(key)) {
    mats.set(key, new THREE.MeshStandardMaterial({
      color, roughness: o.r ?? 0.72, metalness: o.m ?? 0, flatShading: !!o.flat,
      emissive: o.glow ? new THREE.Color(o.glow) : 0x000000, emissiveIntensity: o.gi ?? 1,
      transparent: o.op != null, opacity: o.op ?? 1, side: o.two ? THREE.DoubleSide : THREE.FrontSide,
    }));
  }
  return mats.get(key);
}

const asMat = (c) => (c && c.isMaterial ? c : mat(c ?? '#ffffff'));
export function mesh(geo, c, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, Array.isArray(c) ? c : asMat(c));
  m.position.set(x, y, z);
  return m;
}
export const box = (w, h, d, c, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z);
export const ball = (r, c, x, y, z, s = 24) => mesh(new THREE.SphereGeometry(r, s, Math.round(s * 0.7)), c, x, y, z);
export const cyl = (a, b, h, c, x, y, z, s = 28) => mesh(new THREE.CylinderGeometry(a, b, h, s), c, x, y, z);
export const cone = (r, h, c, x, y, z, s = 20) => mesh(new THREE.ConeGeometry(r, h, s), c, x, y, z);
export const ring = (r, t, c, x, y, z, s = 40) => mesh(new THREE.TorusGeometry(r, t, 12, s), c, x, y, z);
export const lathe = (pts, c, x, y, z, s = 36) => mesh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), s), c, x, y, z);

// A box with rounded corners in the XY plane and a small bevel, centred on its own middle.
const rgeo = new Map();
export function rbox(w, h, d, r, c, x, y, z) {
  const key = [w, h, d, r].join();
  if (!rgeo.has(key)) {
    const b = Math.min(0.03, d * 0.25), W = w / 2 - b, H = h / 2 - b, R = Math.min(r, W, H), s = new THREE.Shape();
    s.moveTo(-W + R, -H); s.lineTo(W - R, -H); s.absarc(W - R, -H + R, R, -Math.PI / 2, 0);
    s.lineTo(W, H - R); s.absarc(W - R, H - R, R, 0, Math.PI / 2);
    s.lineTo(-W + R, H); s.absarc(-W + R, H - R, R, Math.PI / 2, Math.PI);
    s.lineTo(-W, -H + R); s.absarc(-W + R, -H + R, R, Math.PI, Math.PI * 1.5);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 8 });
    g.translate(0, 0, -(d - b * 2) / 2);
    rgeo.set(key, g);
  }
  return mesh(rgeo.get(key), c, x, y, z);
}

export function group(...kids) { const g = new THREE.Group(); kids.flat().forEach((k) => g.add(k)); return g; }
export const at = (o, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); return o; };

// A texture painted on a 2D canvas.
export function paint(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
export const painted = (w, h, draw, o = {}) => new THREE.MeshStandardMaterial({ map: paint(w, h, draw), roughness: o.r ?? 0.7, transparent: !!o.clear, side: o.two ? THREE.DoubleSide : THREE.FrontSide });
export const SERIF = '"Source Serif 4", Georgia, serif';
export const SANS = '"Source Sans 3", system-ui, sans-serif';
export const MONO = '"Source Code Pro", ui-monospace, monospace';

// A flat label: text on a colour, as a thin plane.
export function label(text, w, h, { bg = null, fg = '#fff', font = SERIF, weight = 700, size = 0.6, two = false } = {}) {
  const m = painted(Math.round(256 * Math.max(1, w / h)), 256, (g, W, H) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let s = H * size; g.font = `${weight} ${s}px ${font}`;
    const wide = g.measureText(text).width; if (wide > W * 0.9) { s *= (W * 0.9) / wide; g.font = `${weight} ${s}px ${font}`; }
    g.fillText(text, W / 2, H * 0.53);
  }, { clear: !bg, two });
  return mesh(new THREE.PlaneGeometry(w, h), m);
}

const loader = new THREE.TextureLoader();
export function image(url, wrap) {
  const t = loader.load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Three strands laid into one rope: a tube whose radius and shade follow the twist.
export function rope(curve, { r = 0.16, pitch = 1.7, step = 0.1, strands = 3, light = '#D9CDAE', dark = '#5E5038', radial = 14 } = {}) {
  const len = curve.getLength(), n = Math.max(8, Math.round(len / step)), fr = curve.computeFrenetFrames(n, false);
  const pos = new Float32Array((n + 1) * (radial + 1) * 3), nor = new Float32Array(pos.length), col = new Float32Array(pos.length), idx = [];
  const a = new THREE.Color(light), b = new THREE.Color(dark), c = new THREE.Color(), p = new THREE.Vector3();
  let k = 0;
  for (let i = 0; i <= n; i++) {
    curve.getPointAt(i / n, p);
    const N = fr.normals[i], B = fr.binormals[i], tw = ((i / n) * len / pitch) * Math.PI * 2;
    for (let j = 0; j <= radial; j++) {
      const th = (j / radial) * Math.PI * 2, lobe = Math.abs(Math.cos((strands / 2) * (th - tw))), R = r * (0.66 + 0.42 * Math.pow(lobe, 0.6));
      const cs = Math.cos(th), sn = Math.sin(th), nx = N.x * cs + B.x * sn, ny = N.y * cs + B.y * sn, nz = N.z * cs + B.z * sn;
      pos[k] = p.x + nx * R; pos[k + 1] = p.y + ny * R; pos[k + 2] = p.z + nz * R;
      nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz;
      const fibre = 0.9 + 0.1 * Math.sin(th * 9 + tw * 7);
      c.copy(b).lerp(a, Math.pow(lobe, 0.8)).multiplyScalar(fibre);
      col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; k += 3;
      if (i < n && j < radial) { const q = i * (radial + 1) + j, s = q + radial + 1; idx.push(q, q + 1, s, s, q + 1, s + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, ropeMat);
}
export const ropeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide });

export const curve = (pts, closed = false, tension = 0.5) => new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))), closed, 'catmullrom', tension);

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const span = (t, a, b) => clamp((t - a) / (b - a));
export const outBack = (t) => { t = clamp(t); const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export function rand(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 16807) % 2147483647; return (s & 0xfffffff) / 0x10000000; }; }

// The stage a piece is built on. `part` registers something that comes apart in "why" and together in "built".
export class Stage {
  constructor(seed) { this.root = new THREE.Group(); this.parts = []; this.rnd = rand(seed + 3); }
  add(...o) { o.flat().forEach((x) => this.root.add(x)); return o[0]; }
  part(obj, { from, spin, d = 0, s = 1 } = {}) {
    const h = new THREE.Group(); h.add(obj); this.root.add(h);
    const r = this.rnd, a = r() * Math.PI * 2, R = 1.1 + r() * 1.5;
    this.parts.push({
      h, d, s, c: obj.position.clone(), ph: r() * 6.28,
      from: new THREE.Vector3(...(from ?? [Math.cos(a) * R, 0.5 + r() * 1.5, Math.sin(a) * R * 0.7])),
      spin: new THREE.Euler(...(spin ?? [(r() - 0.5) * 1.7, (r() - 0.5) * 2.2, (r() - 0.5) * 1.7])),
    });
    return obj;
  }
  // a = 1 whole, a = 0 in pieces
  pose(a, t) {
    const q = Stage.q, v = Stage.v, e = Stage.e;
    for (const p of this.parts) {
      const k = 1 - ease(clamp(a * 1.5 - p.d * 0.5));
      p.h.visible = true;
      if (k < 0.001) { p.h.position.set(0, 0, 0); p.h.quaternion.identity(); p.h.scale.setScalar(1); continue; }
      e.set(p.spin.x * k, p.spin.y * k + Math.sin(t * 0.4 + p.ph) * 0.12 * k, p.spin.z * k); q.setFromEuler(e);
      const s = mix(1, p.s, k);
      v.copy(p.c).multiplyScalar(-s).applyQuaternion(q).add(p.c);           // turn about the part's own centre
      p.h.position.set(v.x + p.from.x * k, v.y + p.from.y * k + Math.sin(t * 0.7 + p.ph) * 0.12 * k, v.z + p.from.z * k);
      p.h.quaternion.copy(q); p.h.scale.setScalar(s);
    }
  }
}
Stage.q = new THREE.Quaternion(); Stage.v = new THREE.Vector3(); Stage.e = new THREE.Euler();
