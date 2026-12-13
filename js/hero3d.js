/* Overview hero: a small Three.js scene, loaded only when the hero is on screen.
   The scene: a faceted core inside a wireframe lattice, with one orbiting node per
   recorded activity. Falls back to the static SVG in the markup when WebGL or the
   CDN is unavailable, and renders a single still frame when motion is reduced. */
(function () {
const PJ = window.PJ = window.PJ || {};
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer: coarse)');
let lib = null, loading = null, cur = null;

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}
const load = () => loading || (loading = import(THREE_URL).then(m => (lib = m)));
const isDark = () => {
  const m = getComputedStyle(document.body).backgroundColor.match(/\d+/g);
  return m ? (+m[0] * 299 + +m[1] * 587 + +m[2] * 114) / 1000 < 128 : false;
};

function build(host, nodes) {
  const T = lib;
  const small = host.clientWidth < 520 || coarse.matches;
  const renderer = new T.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 2));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 8.4);

  scene.add(new T.AmbientLight(0xffffff, 0.55));
  const key = new T.DirectionalLight(0xffffff, 2.4); key.position.set(3, 4, 5); scene.add(key);
  const rim = new T.DirectionalLight(0xffffff, 1.4); rim.position.set(-4, -1.5, -3); scene.add(rim);

  const root = new T.Group(); scene.add(root);
  const tilt = new T.Group(); root.add(tilt);

  // Core: a faceted solid, the "work"
  const coreMat = new T.MeshStandardMaterial({ roughness: 0.42, metalness: 0.15, flatShading: true });
  const core = new T.Mesh(new T.IcosahedronGeometry(1.05, 0), coreMat);
  tilt.add(core);
  // Inner edges, so the facets read in both themes
  const edgeMat = new T.LineBasicMaterial({ transparent: true, opacity: 0.5 });
  core.add(new T.LineSegments(new T.EdgesGeometry(core.geometry), edgeMat));

  // Lattice: the structure around it
  const cageMat = new T.LineBasicMaterial({ transparent: true, opacity: 0.22 });
  const cage = new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(1.75, 1)), cageMat);
  tilt.add(cage);

  // Orbit: one node per activity record, joined to the lattice by thin lines
  const orbit = new T.Group(); orbit.rotation.set(1.1, 0, 0.35); tilt.add(orbit);
  const ringPts = []; for (let i = 0; i <= 128; i++) { const a = i / 128 * Math.PI * 2; ringPts.push(new T.Vector3(Math.cos(a) * 2.45, Math.sin(a) * 2.45, 0)); }
  const ringMat = new T.LineBasicMaterial({ transparent: true, opacity: 0.18 });
  orbit.add(new T.Line(new T.BufferGeometry().setFromPoints(ringPts), ringMat));
  const nodeMat = new T.MeshStandardMaterial({ roughness: 0.3, metalness: 0.2 });
  const nodeGeo = new T.BoxGeometry(0.13, 0.13, 0.13);
  const spokes = [], n = Math.max(3, nodes);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, m = new T.Mesh(nodeGeo, nodeMat);
    m.position.set(Math.cos(a) * 2.45, Math.sin(a) * 2.45, 0); m.rotation.set(a, a, 0);
    orbit.add(m);
    spokes.push(new T.Vector3(Math.cos(a) * 2.45, Math.sin(a) * 2.45, 0), new T.Vector3(Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0));
  }
  const spokeMat = new T.LineBasicMaterial({ transparent: true, opacity: 0.12 });
  orbit.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(spokes), spokeMat));

  function colors() {
    const dk = isDark();
    coreMat.color.set(dk ? 0xd8dee4 : 0x2b3036);
    nodeMat.color.set(dk ? 0xf0f6fc : 0x1f2328);
    [edgeMat, cageMat, ringMat, spokeMat].forEach(m => m.color.set(dk ? 0xf0f6fc : 0x1f2328));
    edgeMat.color.set(dk ? 0x0d1117 : 0xffffff);
    key.intensity = dk ? 2.0 : 2.6;
  }
  colors();

  function size() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    // back the camera off until the orbit (radius ~2.6) fits the frame's width
    camera.position.z = Math.max(8.6, 2.9 / (Math.tan(16 * Math.PI / 180) * camera.aspect));
    camera.updateProjectionMatrix();
    const hs = host.closest('.hero'); heroH = (hs && hs.offsetHeight) || h;
  }
  let heroH = 1;
  size();

  // pointer parallax (desktop) — target values eased toward each frame
  let px = 0, py = 0, tx = 0, ty = 0;
  const onMove = e => { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; };
  if (!coarse.matches) addEventListener('pointermove', onMove, { passive: true });

  let raf = 0, last = 0, t = 0, onScreen = true;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0); last = now; t += dt;
    px += (tx - px) * 0.05; py += (ty - py) * 0.05;
    root.rotation.y = t * 0.12 + px * 0.35;
    root.rotation.x = py * 0.22;
    const sc = Math.min(1, scrollY / heroH); // scroll depth: sink and shrink as the hero leaves
    tilt.position.y = Math.sin(t * 0.9) * 0.1 - sc * 0.9;
    root.scale.setScalar(1 - sc * 0.18);
    core.rotation.set(t * 0.25, t * 0.33, 0);
    cage.rotation.set(-t * 0.06, t * 0.08, 0);
    orbit.rotation.z = 0.35 + t * 0.18;
    camera.position.x = px * 0.35; camera.position.y = -py * 0.25; camera.lookAt(0, 0, 0);
    host.style.setProperty('--lift', (Math.sin(t * 0.9) * 0.5 + 0.5).toFixed(3));
    renderer.render(scene, camera);
    schedule();
  }
  const still = () => { camera.lookAt(0, 0, 0); root.rotation.set(0.12, 0.5, 0); renderer.render(scene, camera); };
  function schedule() { if (!raf && onScreen && !document.hidden && !reduce.matches) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(() => { size(); reduce.matches ? still() : schedule(); }); ro.observe(host);
  const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) { last = 0; schedule(); } }); io.observe(host);
  const onVis = () => { last = 0; schedule(); };
  document.addEventListener('visibilitychange', onVis);
  const onTheme = () => { colors(); reduce.matches ? still() : schedule(); };
  const mo = new MutationObserver(onTheme); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const dm = matchMedia('(prefers-color-scheme: dark)'); dm.addEventListener('change', onTheme);
  const onReduce = () => (reduce.matches ? still() : schedule()); reduce.addEventListener('change', onReduce);

  reduce.matches ? still() : schedule();
  host.classList.add('ready');

  return function dispose() {
    if (raf) cancelAnimationFrame(raf);
    removeEventListener('pointermove', onMove);
    document.removeEventListener('visibilitychange', onVis);
    dm.removeEventListener('change', onTheme); reduce.removeEventListener('change', onReduce);
    ro.disconnect(); io.disconnect(); mo.disconnect();
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    [coreMat, edgeMat, cageMat, ringMat, nodeMat, spokeMat].forEach(m => m.dispose());
    renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    host.classList.remove('ready');
  };
}

PJ.hero = {
  mount(host, nodes) {
    if (cur && cur.host === host) return;
    this.unmount();
    if (!host || !hasWebGL()) return;
    const token = cur = { host, dispose: null };
    load().then(() => { if (cur === token && host.isConnected) token.dispose = build(host, nodes); })
      .catch(() => {}); // CDN unreachable: the static fallback stays visible
  },
  unmount() { if (cur && cur.dispose) cur.dispose(); cur = null; }
};
})();
