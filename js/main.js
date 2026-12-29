// main.js: one rope, twenty-four moorings. The scroll position tows the camera from piece to piece.
import * as THREE from 'three';
import { TOW, Stage, mat, mesh, cyl, ring, rbox, group, at, image, rope, curve, clamp, mix, ease, span, SERIF, SANS, MONO } from './kit.js';
import { letters } from './letters.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const secs = $$('[data-scene]').map((el) => ({ el, id: el.dataset.scene, mood: el.dataset.mood, shot: el.dataset.shot, why: $('.stop-why .card', el), built: $('.stop-built .card', el), plate: $('.stop-plate .plate', el), name: $('.stop-plate h2', el)?.textContent }));
const N = secs.length;

// ── Light through the day: twenty-two pieces, morning to night to morning, then one more quick day ──
const MOOD = {
  morning: { top: '#93A8A6', hor: '#E6E8DC', sun: '#FFF1D6', si: 2.7, env: 0.62, land: '#FFFFFF' },
  noon:    { top: '#7F9DA0', hor: '#EEEBDC', sun: '#FFF6E4', si: 3.0, env: 0.7, land: '#FFFFFF' },
  gold:    { top: '#A08C68', hor: '#EFD9B0', sun: '#FFD79A', si: 3.0, env: 0.58, land: '#FFE9C6' },
  dusk:    { top: '#4B3A38', hor: '#C9805A', sun: '#FFB27A', si: 2.6, env: 0.46, land: '#C98E6E' },
  night:   { top: '#14242A', hor: '#46646C', sun: '#DCEAEE', si: 2.3, env: 0.55, land: '#8FB0B6' },
  dawn:    { top: '#5F7C84', hor: '#E9C9AE', sun: '#FFDDBB', si: 2.6, env: 0.55, land: '#F2D9C4' },
};
for (const m of Object.values(MOOD)) for (const k of ['top', 'hor', 'sun', 'land']) m[k] = new THREE.Color(m[k]);

// ── Renderer ──
const canvas = $('#world');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { document.documentElement.classList.add('no-gl'); }
if (renderer) start().catch((e) => { console.error(e); document.documentElement.classList.add('no-gl'); });
chrome();

async function start() {
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, 0.3, 420);
  scene.fog = new THREE.Fog('#E6E8DC', 42, 190);

  // Soft studio light, baked once from a handful of glowing panels.
  {
    const s = new THREE.Scene(), P = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.background = new THREE.Color('#8d948a');
    P('#fff4e0', 5, 8, 8, 5, 9, 6); P('#dfe9ea', 2.4, 10, 6, -9, 4, 3); P('#ffffff', 2, 14, 3, 0, 5, -9); P('#5a5140', 1, 20, 20, 0, -8, 0);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(s, 0.04).texture; pm.dispose();
  }
  const sun = new THREE.DirectionalLight('#fff', 2.6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 7, bottom: -5, near: 1, far: 40 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  scene.add(sun, sun.target);

  // Sky
  const sky = new THREE.Mesh(new THREE.SphereGeometry(390, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 d; uniform vec3 top,hor; void main(){ float k=smoothstep(-.02,.62,d.y); gl_FragColor=vec4(mix(hor,top,k),1.); \n#include <colorspace_fragment>\n }',
  })); sky.renderOrder = -10; scene.add(sky);

  // Moorings
  const GAP = 46, posOf = (i) => new THREE.Vector3(Math.sin(i * 1.25) * 9, Math.sin(i * 0.85 + 0.4) * 2.4 - i * 0.12, -i * GAP);
  secs.forEach((s, i) => { s.i = i; s.p = posOf(i); });
  secs[0].p.set(0, 0, 0); secs[1].p.set(12, -4.5, -GAP);

  // Land far below, painted in the Tow Rope's earth tones
  const camo = image('./assets/camo.webp', true), landMat = new THREE.MeshLambertMaterial({ map: camo });
  {
    const L = N * GAP + 420, g = new THREE.PlaneGeometry(520, L, 60, 130); g.rotateX(-Math.PI / 2); g.translate(0, 0, -(N * GAP) / 2);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), side = Math.min(1, Math.abs(x) / 90);
      p.setY(i, -27 + (Math.sin(x * 0.045 + 1) * Math.cos(z * 0.05) + Math.sin(x * 0.021 - z * 0.028) * 1.4) * 4.2 * (0.35 + side) + side * side * 7);
      uv.setXY(i, x / 74, z / 74);
    }
    g.computeVertexNormals(); scene.add(new THREE.Mesh(g, landMat));
  }

  // Haze between the pieces and the land
  const haze = [];
  {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(0.5, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const m = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0.42, fog: false });
    for (let i = 0; i < 46; i++) { const s = new THREE.Sprite(m), k = Math.sin(i * 91.7) * 0.5 + 0.5, w = 26 + k * 34; s.scale.set(w, w * 0.32, 1); s.position.set(Math.sin(i * 37.3) * 62, -14 + Math.sin(i * 12.9) * 6, 24 - i * (N * GAP + 60) / 46); scene.add(s); haze.push(s); }
  }

  // ── The rope: in one long run, wrapped round the rim of every base ──
  const RIM = 3.44, runs = [];
  const eye = (i, side) => secs[i].p.clone().add(new THREE.Vector3(side * RIM, -0.32, 0));
  for (let i = 0; i < N - 1; i++) {
    const a = i ? eye(i, 1) : secs[0].p.clone().add(new THREE.Vector3(0, -2.6, 0)), b = eye(i + 1, -1), mid = a.clone().lerp(b, 0.5), pts = [];
    if (i) for (let k = 0; k <= 8; k++) { const th = Math.PI - (k / 8) * Math.PI; pts.push(secs[i].p.clone().add(new THREE.Vector3(Math.cos(th) * RIM, -0.32, Math.sin(th) * RIM))); }
    else pts.push(a);
    const out = i ? new THREE.Vector3(1.4, -0.5, -4) : new THREE.Vector3(0.6, -2.4, -5);
    pts.push(a.clone().add(out), mid.clone().add(new THREE.Vector3((i % 2 ? 1 : -1) * 5, -4.6, 5)), mid.clone().add(new THREE.Vector3((i % 2 ? 1 : -1) * 3, -4.2, -7)), b.clone().add(new THREE.Vector3(-1.6, -0.9, 4.4)), b);
    runs.push({ pts, m: null });
  }

  // ── Pieces are built when they come near, and kept ──
  await Promise.all([`700 40px ${SERIF}`, `600 40px ${SANS}`, `600 40px ${MONO}`].map((f) => document.fonts.load(f).catch(() => 0)));
  const phoneGeo = new THREE.PlaneGeometry(1.5, 3.247);
  function phone(url) {
    const t = image(url), body = rbox(1.66, 3.42, 0.14, 0.2, mat('#1b2628', { r: 0.35, m: 0.6 }));
    const scr = new THREE.Mesh(phoneGeo, new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.position.z = 0.075;
    return group(body, scr);
  }
  function base(top) {
    const g = group(cyl(3.3, 3.3, 0.16, top ?? TOW.ash, 0, -0.08, 0, 64), cyl(3.38, 3.2, 0.5, mat(TOW.brown, { r: 0.9 }), 0, -0.41, 0, 64), cyl(3.42, 3.42, 0.07, mat(TOW.gun, { r: 0.4, m: 0.7 }), 0, -0.14, 0, 64), cyl(3.0, 2.2, 0.35, mat(TOW.gun, { r: 0.6, m: 0.4 }), 0, -0.82, 0, 64));
    for (const s of [-1, 1]) g.add(at(ring(0.3, 0.075, mat('#8d9488', { r: 0.35, m: 0.9 })), s * 3.52, -0.32, 0, 0, 0, 0));
    return g;
  }
  async function build(i) {
    const s = secs[i]; if (!s || s.busy) return; s.busy = true;
    const mod = await import(`./works/${s.id}.js`), st = new Stage(i);
    s.act = mod.default(st, THREE) ?? {};
    if (s.shot) st.part(at(phone(s.shot), ...(s.act.phone ?? [-1.95, 1.73, -1.05, -0.05, 0.42, 0])), { from: [-1.2, -4.6, -1.5], spin: [0.3, -0.8, 0.2], d: 0.7, s: 0.001 });
    s.st = st; s.node = new THREE.Group(); s.node.add(st.root); if (!s.act.bare) s.node.add(base(s.act.top));
    s.node.position.copy(s.p);
    s.node.traverse((o) => { if (o.isMesh && !o.material.transparent) { o.castShadow = !o.userData.flat; o.receiveShadow = true; } });
    st.pose(1, 0); const bb = new THREE.Box3().setFromObject(st.root); s.high = clamp(bb.max.y, 2.6, 4.4);
    scene.add(s.node); wake();
    if (s.name) { s.abc = await letters(s.name, i); s.in = 0; title(s); scene.add(s.abc.root); wake(); }
  }
  // Stand the name behind the piece, facing where the camera stops, in the space the title card and header leave free.
  function title(s) {
    if (!s.abc) return;
    const hv = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), d = D * (s.act.dist ?? 1), el = s.act.el ?? 0.2, look = s.act.look ?? 1.75, az = -0.5 * (s.i % 2 ? 1 : -1) * (s.act.az ?? 1), B = s.abc.BACK;
    const deep = d + B * Math.cos(el) - 2.5 * Math.sin(el), head = $('header').offsetHeight, mid = tall ? 0.5 : 0.675, left = tall ? 0 : (s.plate.getBoundingClientRect().right + 14) / W;
    const half = Math.min(mid - left, 1 - mid) * (tall ? 0.89 : 0.87) * 2 * hv * cam.aspect * deep;
    const topT = hv * (1 - (2 * (head + H * 0.022)) / H - (tall ? 2 * 0.135 : 0)), pieceT = ((s.high - look) * Math.cos(el)) / (d - (s.high - look) * Math.sin(el));
    const yAt = (tan) => (tan * deep - B * Math.sin(el)) / Math.cos(el), base = yAt(pieceT);
    s.abc.lay({ half, room: Math.max(0.6, yAt(topT) - base), base });
    s.abc.root.position.set(s.p.x - Math.sin(az) * B, s.p.y + look, s.p.z - Math.cos(az) * B); s.abc.root.rotation.y = az - Math.sign(az) * 0.1;
  }
  function lay(i) { const r = runs[i]; if (r && !r.m) { r.m = rope(curve(r.pts), { step: 0.12 }); r.m.castShadow = r.m.receiveShadow = true; scene.add(r.m); } }
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 700 }) : (f) => setTimeout(f, 60);
  function near(i) { for (const k of [i, i + 1, i - 1]) if (secs[k] && !secs[k].busy) { k === i ? (build(k), lay(k), lay(k - 1)) : idle(() => { build(k); lay(k); lay(k - 1); }); } idle(() => lay(i + 2)); }

  // ── Framing ──
  let W = 0, H = 0, D = 20, tall = false;
  function size() {
    W = innerWidth; H = canvas.clientHeight || innerHeight; tall = W / H < 0.9;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, tall ? 2 : 1.75)); renderer.setSize(W, H, false);
    cam.aspect = W / H; const hv = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    D = tall ? Math.max(4.0 / (hv * cam.aspect), 3.1 / (hv * 0.5)) : Math.max(4.4 / (hv * 0.9), 4.2 / (hv * cam.aspect * 0.6));
    measure(); secs.forEach(title); wake();
  }
  function measure() {
    const y = scrollY, mid = (el) => { if (!el) return 0; const r = el.getBoundingClientRect(); return r.top + y + r.height / 2; };
    for (const s of secs) { const r = s.el.getBoundingClientRect(); s.top = r.top + y; s.h = r.height; s.wy = mid(s.why); s.by = mid(s.built); }
  }

  // Where is the camera for a given point on the page?
  const eyeV = new THREE.Vector3(), lookV = new THREE.Vector3(), a1 = new THREE.Vector3(), a2 = new THREE.Vector3(), l1 = new THREE.Vector3(), l2 = new THREE.Vector3();
  function stand(s, p, pos, look) {
    const sg = s.i % 2 ? 1 : -1, az = s.i === 0 ? mix(-0.12, 0.1, p) : mix(-0.5, 0.5, p) * sg * (s.act?.az ?? 1), el = s.act?.el ?? (0.2 + 0.07 * Math.sin(p * Math.PI)), d = D * (s.act?.dist ?? 1);
    s.az = az; look.copy(s.p); look.y += s.act?.look ?? 1.75;
    pos.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d).add(look);
  }
  function where(c) {                         // c is the page position at the middle of the screen
    const w = H * 0.55; let i = 0; while (i < N - 1 && c >= secs[i + 1].top) i++;
    const s = secs[i], from = i ? s.top + w : 0, to = i < N - 1 ? secs[i + 1].top - w : s.top + s.h;
    if (c < from) return { i: i - 1, u: (c - (s.top - w)) / (2 * w) };
    if (c > to && i < N - 1) return { i, u: (c - to) / (2 * w) };
    return { i, u: 0, p: clamp((c - from) / Math.max(1, to - from)) };
  }
  function whole(s, c) {                      // 1 = the finished piece, 0 = in pieces
    if (!s.why) return 1;
    const fall = 1 - span(c, s.wy - H * 0.82, s.wy - H * 0.3), rise = span(c, s.wy + H * 0.28, s.by - H * 0.12);
    return Math.max(fall, rise);
  }

  // ── Touch the art: drag sideways to turn it, tap to set it off ──
  const spin = { v: 0, r: 0, on: false, x: 0, moved: 0 };
  addEventListener('pointerdown', (e) => { if (e.target.closest('a,button,dialog,.plate,.card,header,footer')) return; spin.on = true; spin.x = e.clientX; spin.moved = 0; });
  addEventListener('pointermove', (e) => { if (!spin.on) return; const dx = e.clientX - spin.x; spin.x = e.clientX; spin.moved += Math.abs(dx); spin.r += dx * 0.009; spin.v = dx * 0.009; wake(); });
  const drop = (e) => { if (spin.on && e.type === 'pointerup' && spin.moved < 6 && Math.abs(scrollY - lastY) < 4) { poke = 1; wake(); } spin.on = false; };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  let poke = 0, lastY = scrollY, mx = 0, my = 0; const eyeM = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; } }, { passive: true });

  // ── Frame ──
  let c = scrollY + innerHeight / 2, t = 0, last = 0, raf = 0, cur = -1;
  const s0 = { n: 0, k: 0, ms: 0, cut: 0 };
  const M = { top: new THREE.Color(), hor: new THREE.Color(), sun: new THREE.Color(), land: new THREE.Color(), si: 0, env: 0 };
  const wake = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); };
  function frame(now) {
    raf = 0; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; const calm = still.matches;
    if (!calm) t += dt;
    const goal = scrollY + H / 2; lastY += (scrollY - lastY) * 0.2;
    c = calm ? goal : c + (goal - c) * (1 - Math.exp(-dt * 7.5));
    const w = where(c), i = clamp(w.i, 0, N - 1), A = secs[i], B = secs[Math.min(i + 1, N - 1)];
    let u = w.u; if (calm && u > 0) u = u < 0.5 ? 0 : 1;
    const focus = u > 0.5 ? i + 1 : i; if (focus !== cur) { cur = focus; near(focus); document.dispatchEvent(new CustomEvent('piece', { detail: secs[focus].el })); }

    if (u > 0) {
      const side = i % 2 ? 1 : -1, e = ease(u), hump = Math.sin(Math.PI * u);
      stand(A, 1, a1, l1); stand(B, 0, a2, l2);
      eyeV.lerpVectors(a1, a2, e); eyeV.x += hump * side * 11; eyeV.y += hump * 3.6;
      lookV.lerpVectors(l1, l2, ease(clamp(u * 1.2))); cam.up.set(calm ? 0 : -hump * side * 0.16, 1, 0).normalize();
    } else { stand(A, calm ? 0.5 : w.p ?? 0, eyeV, lookV); cam.up.set(0, 1, 0); }
    eyeM.x += (mx - eyeM.x) * 0.05; eyeM.y += (my - eyeM.y) * 0.05;
    cam.position.copy(eyeV); if (!calm) { cam.position.x += eyeM.x * 2.4; cam.position.y -= eyeM.y * 1.4; } cam.lookAt(lookV);

    // Phone: the piece rides above the words, higher when the long card is up. Wide screens: piece right, words left.
    const lift = (s, q) => (s.i === 0 ? 0.215 : s.why ? mix(0.135, 0.228, ease(span(q, s.wy + H * 0.2, s.by - H * 0.15))) : 0.2);
    cam.setViewOffset(W, H, tall ? 0 : -W * 0.175, tall ? H * (u > 0 ? mix(lift(A, c), lift(B, c), ease(u)) : lift(A, c)) : 0, W, H);

    const m1 = MOOD[A.mood], m2 = MOOD[B.mood], k = u > 0 ? ease(u) : 0;
    for (const q of ['top', 'hor', 'sun', 'land']) M[q].lerpColors(m1[q], m2[q], k);
    sky.material.uniforms.top.value.copy(M.top); sky.material.uniforms.hor.value.copy(M.hor); sky.position.copy(cam.position); scene.fog.color.copy(M.hor);
    landMat.color.copy(M.land); haze[0].material.color.copy(M.hor); scene.environmentIntensity = mix(m1.env, m2.env, k);
    sun.color.copy(M.sun); sun.intensity = mix(m1.si, m2.si, k); const f = secs[focus].p; sun.target.position.set(f.x, f.y + 1, f.z); sun.position.set(f.x + 6, f.y + 13, f.z + 9);

    if (!spin.on) { spin.r += spin.v; spin.v *= 0.94; if (Math.abs(spin.v) < 0.002) spin.r += (Math.round(spin.r / 6.2832) * 6.2832 - spin.r) * 0.03; }
    poke = Math.max(0, poke - dt * 0.55);
    for (const s of secs) {
      if (!s.node) continue; s.node.visible = Math.abs(s.i - (i + u)) < 1.6; if (!s.node.visible) { if (s.abc) s.abc.root.visible = false; continue; }
      const a = whole(s, c), here = s.i === focus;
      s.st.pose(a, t); s.act.tick?.(t + s.i * 3, a, here ? poke : 0, s.az ?? 0);
      s.st.root.rotation.y = here ? spin.r : 0;
      if (s.abc) {                             // scroll sets where the letters are headed; they never get there faster than the eye can follow
        const goal = span(c, s.top - H * 0.12, s.top + H * 0.42), out = span(c, s.top + H * 0.56, s.wy - H * 0.36);
        s.in = calm ? (goal > 0.5 ? 1 : 0) : s.in + clamp(goal - s.in, -dt * 1.5, dt * 0.95);
        s.abc.pose(s.in, calm ? (out > 0.3 ? 1 : 0) : out, t, calm);
      }
      s.node.position.y = s.p.y + (here && poke > 0 && !calm ? Math.sin((1 - poke) * 18) * 0.1 * poke : 0);
    }
    runs.forEach((r, n) => { if (r.m) r.m.visible = Math.abs(n - (i + u)) < 2.4; });
    renderer.render(scene, cam);
    // If the device can't keep up, soften the picture rather than drop frames.
    if (s0.n++ > 30 && !calm) { s0.ms += dt * 1000; if (++s0.k === 60) { if (s0.ms / 60 > 23 && s0.cut < 3) { s0.cut++; renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() * 0.78)); renderer.setSize(W, H, false); } s0.ms = s0.k = 0; } }
    if (!document.documentElement.classList.contains('ready') && secs[focus].node) document.documentElement.classList.add('ready');
    if (!calm || poke > 0 || spin.on || Math.abs(spin.v) > 0.002) wake();
  }
  addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', () => { last = performance.now(); wake(); });
  let wide = innerWidth, high = innerHeight;
  addEventListener('resize', () => { if (innerWidth !== wide || Math.abs(innerHeight - high) > 120) { wide = innerWidth; high = innerHeight; size(); } });
  new ResizeObserver(() => { measure(); wake(); }).observe($('main'));
  document.addEventListener('jump', () => { c = scrollY + H / 2; for (const s of secs) s.in = 0; near(where(c).i); wake(); });
  size(); near(where(c).i); wake();
  window.__world = { secs, where, whole, get c() { return c; }, info: renderer.info };
}

// ── Page chrome: the index, the rope along the header, jumps that don't fly past everything ──
function chrome() {
  const dlg = $('#index'), veil = $('#veil'), bar = $('#progress');
  $('#open-index').addEventListener('click', () => dlg.showModal());
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  const go = (id, push = true) => {
    const el = document.getElementById(id); if (!el) return; if (dlg.open) dlg.close();
    const y = el.getBoundingClientRect().top + scrollY, far = Math.abs(y - scrollY) > innerHeight * 2.2, slow = still.matches;
    const land = () => { window.scrollTo({ top: y, behavior: 'instant' }); document.dispatchEvent(new Event('jump')); el.querySelector('h1,h2')?.focus({ preventScroll: true }); };
    if (push) history.pushState(null, '', '#' + id);
    if (!far && !slow) return window.scrollTo({ top: y, behavior: 'smooth' });
    veil.classList.add('on'); setTimeout(() => { land(); setTimeout(() => veil.classList.remove('on'), 420); }, slow ? 0 : 320);
  };
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); go(a.hash.slice(1)); } });
  addEventListener('popstate', () => go(location.hash.slice(1) || 'top', false));
  const line = () => { bar.style.setProperty('--at', (scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4)); };
  addEventListener('scroll', line, { passive: true }); line();
  document.addEventListener('piece', (e) => { for (const a of $$('#index a[href^="#"]')) a.hash === '#' + e.detail.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
}
