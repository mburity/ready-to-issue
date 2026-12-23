import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { LEVEL_Z, UPPER_SPACES, GROUND_SPACES } from './layout.js';
import { furnish, toBuilding, unitSize } from './furniture.js';

const CUT = 4.6;                         // altura do corte acima do piso, em pés
const COLORS = {
  st: 0xbcd7ff, b1: 0xbfe8d2, b2: 0xd9ccff, retail: 0xffd9b8, support: 0xe9eaee, lobby: 0xfff0c2, free: 0xf7f7f9, empty: 0xeeeef1,
  wall: 0xffffff, wallTop: 0x4a4a50,
  white: 0xffffff, wood: 0xc9a27a, fabric: 0xe4ddd3, accent: 0x8fa6c4, sofa: 0x9aa3ae, rug: 0xf3eee6,
  cabinet: 0xf1efeb, metal: 0xc3c7cc, dark: 0x2c2c2e, tile: 0xdfe9ee, water: 0xbfe3f2, shelf: 0xd8b48c,
};
const SHELL = {
  brick: { color: 0x9c6450, roughness: 0.9 }, stone: { color: 0xe6dfd2, roughness: 0.85 },
  slab: { color: 0xf3f2ef, roughness: 0.95 }, roof: { color: 0xdcdcda, roughness: 0.95 },
  frame: { color: 0x3a3d42, roughness: 0.6 }, core: { color: 0xf0f0f2, roughness: 0.95 },
  glass: { color: 0x9fc0d6, roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.5 },
};

export async function createScene(canvas, handlers) {
  const [meta, blob] = await Promise.all([
    fetch('data/shell.json').then(ok).then(r => r.json()),
    fetch('data/shell.bin').then(ok).then(r => r.arrayBuffer()),
  ]);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const sun = new THREE.DirectionalLight(0xfff6ea, 2.3);
  sun.position.set(-70, 150, 130);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -115, right: 115, top: 115, bottom: -115, near: 10, far: 420 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.12; sun.shadow.radius = 4;
  scene.add(sun, new THREE.HemisphereLight(0xffffff, 0xf1ede6, 0.7));
  const floorShadow = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.13 }));
  floorShadow.receiveShadow = true; floorShadow.position.y = -0.05;
  scene.add(floorShadow);

  // O modelo usa z para cima; aqui o prédio fica centrado na origem, com a rua em +z.
  const world = new THREE.Group();
  world.rotation.x = -Math.PI / 2;
  world.position.set(-45.5, 0, 75);
  scene.add(world);

  const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 70);
  const shell = new THREE.Group();
  world.add(shell);
  for (const [name, m] of Object.entries(meta)) {
    const src = new Int16Array(blob, m.pos[0], m.pos[1]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(src, v => v / 100), 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(blob, m.idx[0], m.idx[1]), 1));
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ ...SHELL[name], clippingPlanes: [plane], clipShadows: true }));
    mesh.castShadow = name !== 'glass'; mesh.receiveShadow = true;
    shell.add(mesh);
    if (name === 'brick' || name === 'stone' || name === 'core') {
      // O avesso dos sólidos cortados, em tom chapado, lê como parede em corte.
      shell.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: COLORS.wallTop, side: THREE.BackSide, clippingPlanes: [plane], toneMapped: false })));
    }
  }

  const materials = {};
  const material = name => (materials[name] ??= new THREE.MeshStandardMaterial({ color: COLORS[name], roughness: name === 'metal' ? 0.4 : 0.9 }));
  const camera = new THREE.PerspectiveCamera(30, 1, 5, 1500);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.09;
  controls.minDistance = 40; controls.maxDistance = 620; controls.maxPolarAngle = Math.PI / 2 - 0.02;

  let interior = null, pickables = [], view = 0, anim = null, raf = 0, selected = null, units = [], outline = null;
  const inset = { left: 0, right: 0, top: 0, bottom: 0 };

  const invalidate = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function frame(now) {
    raf = 0;
    if (anim) {
      anim.start ??= now;
      const k = Math.min(1, (now - anim.start) / anim.ms), e = 1 - (1 - k) ** 4;
      camera.position.lerpVectors(anim.p0, anim.p1, e);
      controls.target.lerpVectors(anim.t0, anim.t1, e);
      plane.constant = anim.c0 + (anim.c1 - anim.c0) * e;
      if (k === 1) { const done = anim.done; anim = null; done?.(); }
    }
    const moving = controls.update();
    renderer.render(scene, camera);
    if (anim || moving) invalidate();
  }
  controls.addEventListener('change', invalidate);
  controls.addEventListener('start', () => { if (anim) { plane.constant = anim.c1; anim.done?.(); anim = null; } handlers.onMove?.(); });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // desloca o centro óptico para a área livre entre os painéis
    camera.setViewOffset(w, h, (inset.right - inset.left) / 2, (inset.bottom - inset.top) / 2, w, h);
    camera.updateProjectionMatrix();
    invalidate();
  }

  function preset(v) {
    const w = Math.max(200, canvas.clientWidth - inset.left - inset.right);
    const h = Math.max(200, canvas.clientHeight - inset.top - inset.bottom);
    const unit = canvas.clientHeight / (2 * Math.tan(Math.PI / 12));   // pixels por pé a 1 pé de distância
    if (!v) {
      const dist = Math.max(158 * unit / w, 96 * unit / h, 180);
      return { t: new THREE.Vector3(9, 22, 0), p: new THREE.Vector3(-0.5, 0.3, 0.92).normalize().multiplyScalar(dist).add(new THREE.Vector3(9, 22, 0)) };
    }
    const wide = w > h, y = LEVEL_Z[v];                                // deita a planta quando a tela é larga
    const dist = Math.max((wide ? 160 : 100) * unit / w, (wide ? 104 : 160) * unit / h) * 1.02;
    const dir = wide ? new THREE.Vector3(-0.42, 1, 0.02) : new THREE.Vector3(0, 1, 0.36);
    const t = new THREE.Vector3(0, y, 0);
    return { t, p: dir.normalize().multiplyScalar(dist).add(t) };
  }

  function go(v, instant) {
    const { p, t } = preset(v), c1 = v ? LEVEL_Z[v] + CUT : 70;
    const done = () => { if (!v) clearInterior(); };
    if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      camera.position.copy(p); controls.target.copy(t); plane.constant = c1; anim = null; done();
    } else {
      anim = { p0: camera.position.clone(), p1: p, t0: controls.target.clone(), t1: t, c0: Math.min(plane.constant, 58), c1, ms: 1100, done };
    }
    invalidate();
  }

  function clearInterior() {
    if (!interior) return;
    world.remove(interior);
    interior.traverse(o => o.geometry?.dispose());
    interior = null; pickables = []; outline = null;
  }

  function build() {
    clearInterior();
    if (!view) return;
    const z = LEVEL_Z[view], bins = {};
    interior = new THREE.Group();
    const add = (mat, x0, y0, x1, y1, z0, z1, round) => (bins[mat] ??= []).push([x0, y0, x1, y1, z + z0, z + z1, round]);
    const wall = (x0, y0, x1, y1) => { add('wall', x0, y0, x1, y1, 0, CUT - 0.1); add('wallTop', x0, y0, x1, y1, CUT - 0.1, CUT); };
    const plate = (color, pts, lift, data) => {
      const shape = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
      const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), material(color));
      m.position.z = z + lift; m.receiveShadow = true;
      if (data) { m.userData = data; pickables.push(m); }
      interior.add(m);
    };
    const rect = (r, pad = 0) => [[r.x0 + pad, r.y0 + pad], [r.x1 - pad, r.y0 + pad], [r.x1 - pad, r.y1 - pad], [r.x0 + pad, r.y1 - pad]];

    for (const s of view === 1 ? GROUND_SPACES : UPPER_SPACES) {
      const store = s.kind === 'retail';
      const color = store ? (handlers.state().residentialOnly ? 'support' : handlers.state().retail ? 'retail' : 'empty') : s.kind;
      plate(color, s.pts, 0.04, { space: s });
      if (store && handlers.state().retail) shop(s, add);
      if (s.kind === 'lobby') {
        add('wood', 47, 22, 49, 30, 0, 3.2, 0.2); add('sofa', 57.5, 20, 60, 28, 0, 1.4, 0.3); add('sofa', 57.5, 34, 60, 42, 0, 1.4, 0.3);
        add('rug', 50.5, 18, 57, 44, 0.04, 0.1);
      }
      if (view === 1) edges(s.pts, wall, s.kind === 'retail');
    }
    for (const f of units.free.filter(f => f.floor === view)) plate('free', rect(f), 0.06, { free: f });

    for (const unit of units.units.filter(x => x.floor === view)) {
      const [w, d] = unitSize(unit), local = furnish(unit.type, w, d);
      const map = (u0, v0, u1, v1) => toBuilding(unit, u0, v0, u1, v1);
      plate(unit.type, rect(unit), 0.08, { unit });
      wall(...map(0, -0.2, 6.6, 0.2)); wall(...map(9.6, -0.2, w, 0.2));       // corredor, com a porta de entrada
      wall(...map(-0.2, 0, 0.2, d)); wall(...map(w - 0.2, 0, w + 0.2, d));
      for (const b of local.walls) wall(...map(...b));
      for (const b of local.boxes) add(b.mat, ...map(b.u0, b.v0, b.u1, b.v1), b.z0 + 0.08, Math.min(CUT - 0.05, b.z1 + 0.08), 0.16);
      if (unit.extra) {                                                        // ala extra do 2 quartos do 2º pavimento
        const e = unit.extra;
        plate(unit.type, rect(e), 0.08, { unit });
        wall(e.x0 - 0.2, e.y0, e.x0 + 0.2, e.y1); wall(e.x0, e.y1 - 0.2, e.x1, e.y1 + 0.2);
        add('rug', e.x0 + 5, e.y0 + 4, e.x1 - 5, e.y1 - 4, 0.1, 0.15);
        add('wood', e.x0 + 8, e.y0 + 6, e.x1 - 8, e.y1 - 7, 2.2, 2.5, 0.1);
        add('cabinet', e.x0 + 1, e.y1 - 2, e.x1 - 2, e.y1 - 0.5, 0.08, 4, 0.1);
      }
    }
    for (const [mat, list] of Object.entries(bins)) {
      const mesh = new THREE.Mesh(merge(list), material(mat));
      mesh.castShadow = mat !== 'rug' && mat !== 'tile'; mesh.receiveShadow = true;
      interior.add(mesh);
    }
    world.add(interior);
    mark();
  }

  function mark() {
    if (outline) { interior?.remove(outline); outline.geometry.dispose(); outline = null; }
    if (!interior || !selected || selected.floor !== view) return;
    const r = selected, y = LEVEL_Z[view] + CUT + 0.05, b = [];
    const t = 0.45;
    for (const [x0, y0, x1, y1] of [[r.x0, r.y0, r.x1, r.y0 + t], [r.x0, r.y1 - t, r.x1, r.y1], [r.x0, r.y0, r.x0 + t, r.y1], [r.x1 - t, r.y0, r.x1, r.y1]]) b.push([x0, y0, x1, y1, y, y + 0.12]);
    outline = new THREE.Mesh(merge(b), new THREE.MeshBasicMaterial({ color: 0x0071e3, toneMapped: false }));
    interior.add(outline);
  }

  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function hit(ev) {
    const r = canvas.getBoundingClientRect();
    ptr.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2);
    ray.setFromCamera(ptr, camera);
    if (view) return ray.intersectObjects(pickables, false)[0]?.object.userData ?? null;
    const p = ray.intersectObjects(shell.children, false)[0]?.point;
    if (!p) return null;
    return { floor: p.y < 14.5 ? 1 : p.y < 26.5 ? 2 : p.y < 38.5 ? 3 : 4 };
  }
  let down = null;
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    handlers.onPick?.(hit(e), e.clientX, e.clientY);
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.buttons) return;
    const h = hit(e);
    canvas.style.cursor = h ? 'pointer' : 'grab';
    handlers.onHover?.(h, e.clientX, e.clientY);
  });
  canvas.addEventListener('pointerleave', () => handlers.onHover?.(null));

  return {
    setUnits(solution) { units = solution; selected = null; build(); invalidate(); },
    setView(v, instant) { view = v; selected = null; if (v) build(); go(v, instant); },
    select(unit) { selected = unit; mark(); invalidate(); },
    setInset(next, instant) { Object.assign(inset, next); resize(); go(view, instant); },
    resize, invalidate,
  };
}

function ok(r) { if (!r.ok) throw new Error(`${r.url}: ${r.status}`); return r; }

function shop(space, add) {
  const inside = (x, y) => {
    let c = false;
    for (let i = 0, j = space.pts.length - 1; i < space.pts.length; j = i++) {
      const [xi, yi] = space.pts[i], [xj, yj] = space.pts[j];
      if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  for (let x = 3; x < 86; x += 9) for (let y = 14; y < 122; y += 12) {
    if (![[0, 0], [5, 0], [0, 7], [5, 7]].every(([a, b]) => inside(x + a - 1.5, y + b - 1.5) && inside(x + a + 1.5, y + b + 1.5))) continue;
    if ((x + y) % 2) add('shelf', x, y, x + 3, y + 7, 0.05, 3.6, 0.15);
    else { add('white', x, y, x + 4.5, y + 4.5, 2.2, 2.5, 0.1); add('shelf', x + 1.7, y + 1.7, x + 2.8, y + 2.8, 0.05, 2.2); }
  }
}

// Paredes no contorno de um ambiente térreo, com um vão no meio dos lados longos.
function edges(pts, wall, store) {
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const outer = (a[0] === b[0] && (a[0] < 2 || a[0] > 89)) || (a[1] === b[1] && (a[1] < 2 || a[1] > 148));
    if (outer) return;
    const gap = !store && len > 9 ? 3.2 : 0, k0 = (len - gap) / 2 / len, k1 = 1 - k0;
    for (const [s, e] of gap ? [[0, k0], [k1, 1]] : [[0, 1]]) {
      const p = [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s], q = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
      wall(Math.min(p[0], q[0]) - 0.2, Math.min(p[1], q[1]) - 0.2, Math.max(p[0], q[0]) + 0.2, Math.max(p[1], q[1]) + 0.2);
    }
  });
}

/** Junta caixas (retas ou arredondadas) numa única geometria. */
function merge(list) {
  const pos = [], nor = [];
  for (const [x0, y0, x1, y1, z0, z1, round] of list) {
    const sx = x1 - x0, sy = y1 - y0, sz = z1 - z0;
    let g = round && Math.min(sx, sy, sz) > round * 2.2 ? new RoundedBoxGeometry(sx, sy, sz, 2, round) : new THREE.BoxGeometry(sx, sy, sz);
    if (g.index) { const flat = g.toNonIndexed(); g.dispose(); g = flat; }
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
    for (let i = 0; i < p.length; i += 3) pos.push(p[i] + cx, p[i + 1] + cy, p[i + 2] + cz);
    for (let i = 0; i < n.length; i++) nor.push(n[i]);
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return out;
}
