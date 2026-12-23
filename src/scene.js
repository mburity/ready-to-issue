import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { furnish, toBuilding, unitSize } from './furniture.js';
import { merge } from './boxes.js';
import * as textures from './textures.js';

const CUT = 4.6;                         // height of the cut above the floor, in feet
const COLORS = {
  st: 0xbcd7ff, b1: 0xbfe8d2, b2: 0xd9ccff, of: 0xa6dfe4, sh: 0xffd9b8, retail: 0xffd9b8, support: 0xc9d0dc, stair: 0x9aa6ba, lift: 0x9aa6ba, tread: 0xffffff, treadDown: 0x76839a, plant: 0x8fb28a, glass: 0xcfe3ee, lobby: 0xfff0c2, free: 0xf7f7f9, empty: 0xeeeef1,
  wall: 0xffffff, wallTop: 0x4a4a50,
  white: 0xffffff, wood: 0xc9a27a, fabric: 0xe4ddd3, accent: 0x8fa6c4, sofa: 0x9aa3ae, rug: 0xf3eee6,
  cabinet: 0xf1efeb, metal: 0xc3c7cc, dark: 0x2c2c2e, tile: 0xdfe9ee, water: 0xbfe3f2, shelf: 0xd8b48c,
};
const SHELL = {
  brick: { color: 0x9c6450, roughness: 0.92, map: 'brick' }, stone: { color: 0xe2d9c8, roughness: 0.85, map: 'stone' },
  pale: { color: 0xe4e5e8, roughness: 0.92, map: 'brick' },
  slab: { color: 0xf3f2ef, roughness: 0.95 }, roof: { color: 0xcfceca, roughness: 1, map: 'gravel' },
  frame: { color: 0x34373b, roughness: 0.5 }, metal: { color: 0xb4b8bc, roughness: 0.45, metalness: 0.5 }, blind: { color: 0xe9e4d8, roughness: 0.95 },
  glass: { color: 0x7e97a8, roughness: 0.06, metalness: 0.75, transparent: true, opacity: 0.88 },
};
const SOLID = ['brick', 'stone', 'pale'];
// Where two materials meet on the same plane, the one later in this list always wins, so surfaces never flicker.
const ORDER = ['cut', 'slab', 'roof', 'glass', 'blind', 'frame', 'pale', 'brick', 'stone', 'lobby', 'support', 'stair', 'lift', 'retail', 'empty', 'free', 'st', 'b1', 'b2', 'of', 'sh',
  'treadDown', 'tile', 'rug', 'wall', 'cabinet', 'shelf', 'fabric', 'white', 'wood', 'accent', 'sofa', 'metal', 'dark', 'water', 'plant', 'tread', 'glassWall', 'wallTop', 'outline'];
const layer = name => ({ polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: name === 'cut' ? 40 : -3 * ORDER.indexOf(name) });

export function createScene(canvas, handlers) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(textures.sky(), 0.01, 1, 200).texture;
  const sun = new THREE.DirectionalLight(0xffefd8, 2.7);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(Math.min(4096, renderer.capabilities.maxTextureSize));
  sun.shadow.radius = 2.5;
  const fill = new THREE.HemisphereLight(0xffffff, 0xf3ece2, 0.4);
  scene.add(sun, sun.target, fill);
  // Outside, strong sun; over an open floor, softer shadows, so the colors of the homes match the legend.
  const light = inside => { scene.environmentIntensity = inside ? 0.25 : 0.65; sun.intensity = inside ? 1.7 : 2.7; fill.intensity = inside ? 2.1 : 0.4; floorShadow.material.opacity = inside ? 0.12 : 0.24; };
  const floorShadow = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.24, depthWrite: false }));
  floorShadow.receiveShadow = true; floorShadow.position.y = -0.1; floorShadow.renderOrder = 2;
  scene.add(floorShadow);
  light(false);

  // The model is Z up; here the building is centered on the origin, with the street at +z.
  const world = new THREE.Group();
  world.rotation.x = -Math.PI / 2;
  scene.add(world);

  const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 70);
  let building = null, shell = new THREE.Group(), proxy = null, context = null, site = null, cuts = [], solids = [], high = 70, loads = 0;

  /** Swaps the building: a surveyed shell from a file, or a simple one drawn from its measurements. */
  async function load(next) {
    const turn = ++loads, boxes = next.shell ? null : next.exterior(), parts = boxes ? Object.entries(boxes).map(([name, list]) => [name, merge(list)]) : await readShell(next.shell);
    if (turn !== loads) return parts.forEach(([, g]) => g.dispose());
    clearInterior();
    for (const old of [shell, proxy, context, site]) if (old) { world.remove(old); old.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); }); }
    building = next; high = next.height + 12; shell = new THREE.Group(); proxy = context = null; cuts = [];
    solids = boxes ? SOLID.flatMap(name => boxes[name] ?? []) : [];
    const [w, d] = next.size, reach = Math.hypot(w, d) / 2 + next.height * 0.45 + 12;
    world.position.set(-w / 2, 0, d / 2);
    sun.position.set(-0.33, 0.71, 0.62).multiplyScalar(reach + 160).add(sun.target.position.set(0, next.height * 0.35, 0));
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 5, far: reach * 2 + 320 });
    sun.shadow.camera.updateProjectionMatrix();
    const texel = reach * 2 / sun.shadow.mapSize.x;
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = Math.max(0.08, texel * 1.2);
    controls.maxDistance = Math.max(620, reach * 9); controls.minDistance = 40;
    for (const [name, g] of parts) {
      const { map, ...look } = SHELL[name], color = next.colors?.[name] ?? look.color;
      const mesh = new THREE.Mesh(map ? textures.mapInFeet(g) : g, new THREE.MeshStandardMaterial({ ...look, color: map ? 0xffffff : color, map: map ? textures[map](color) : null, clippingPlanes: [plane], clipShadows: true, ...layer(name) }));
      mesh.castShadow = name !== 'glass'; mesh.receiveShadow = true;
      shell.add(mesh);
      if (SOLID.includes(name)) {
        // The inside of the cut solids, in a flat tone, reads as a wall in section. Buildings made of boxes get real caps
        // once a floor is open, and only need this while the cut is moving.
        const cut = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: COLORS.wallTop, side: THREE.BackSide, clippingPlanes: [plane], toneMapped: false, ...layer('cut') }));
        cuts.push(cut); shell.add(cut);
      }
    }
    site = surroundings(next); world.add(site);
    world.add(shell);
    proxy = new THREE.Mesh(new THREE.BoxGeometry(w, d, next.top).translate(w / 2, d / 2, next.top / 2), new THREE.MeshBasicMaterial({ visible: false }));
    world.add(proxy);
    if (next.context) {
      const shape = new THREE.Shape(next.context.pts.map(q => new THREE.Vector2(...q)));
      context = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: next.context.height, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xe4e5e8, roughness: 0.95 }));
      context.position.z = 0.05; context.castShadow = context.receiveShadow = true;
      world.add(context);
    }
    world.updateMatrixWorld(true);
    view = 0; selected = null; plane.constant = high;
  }

  const materials = {};
  const boards = textures.planks();
  const material = name => (materials[name] ??= new THREE.MeshStandardMaterial({ color: COLORS[name], roughness: name === 'metal' ? 0.4 : 0.9, map: ['st', 'b1', 'b2'].includes(name) ? boards : null,
    ...(name === 'glass' && { transparent: true, opacity: 0.45 }), ...layer(name === 'glass' ? 'glassWall' : name) }));
  const camera = new THREE.PerspectiveCamera(30, 1, 8, 5000);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.09; controls.zoomToCursor = true;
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
      if (k === 1) { const done = anim.done; anim = null; showCuts(); done?.(); }
    }
    if (building && !anim) controls.target.clamp(bounds.min, bounds.max);   // stay on the building and never go under the floor
    const moving = controls.update(), away = camera.position.distanceTo(controls.target);
    camera.near = Math.max(1, away * 0.1); camera.far = away * 4 + 2500; camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    if (anim || moving) invalidate();
  }
  controls.addEventListener('change', invalidate);
  controls.addEventListener('start', () => { if (anim) { plane.constant = anim.c1; anim.done?.(); anim = null; showCuts(); } handlers.onMove?.(); });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || !building) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // shift the optical center to the free area between the panels
    camera.setViewOffset(w, h, (inset.right - inset.left) / 2, (inset.bottom - inset.top) / 2, w, h);
    camera.updateProjectionMatrix();
    invalidate();
  }

  function preset(v) {
    const w = Math.max(200, canvas.clientWidth - inset.left - inset.right);
    const h = Math.max(200, canvas.clientHeight - inset.top - inset.bottom);
    const unit = canvas.clientHeight / (2 * Math.tan(Math.PI / 12));   // pixels per foot at 1 foot
    const [bw, bd] = building.size;
    if (!v) {
      const dir = new THREE.Vector3(...building.view).normalize(), t = new THREE.Vector3(bw * 0.02, building.height * 0.42, 0);
      // How wide and tall the building looks from that direction, plus depth for perspective.
      const flat = Math.hypot(dir.x, dir.z), across = (bw * Math.abs(dir.z) + bd * Math.abs(dir.x)) / flat;
      const tall = building.height * flat + (bw * Math.abs(dir.x) + bd * Math.abs(dir.z)) / flat * dir.y;
      const dist = Math.max(across * 1.14 * unit / w, tall * 1.14 * unit / h, 180) + (bw * Math.abs(dir.x) + bd * Math.abs(dir.z)) * 0.32;
      return { t, p: dir.multiplyScalar(dist).add(t) };
    }
    const y = building.levels[v - 1], turned = (w > h) !== (bw >= bd);  // turn the plan so its long side follows the screen
    const [sx, sy] = turned ? [bd, bw] : [bw, bd];
    const dist = Math.max((sx + 10) * unit / w, (sy + 14) * unit / h) * 1.02;
    const dir = turned ? new THREE.Vector3(-0.42, 1, 0.02) : new THREE.Vector3(0, 1, 0.36);
    const t = new THREE.Vector3(0, y, 0);
    return { t, p: dir.normalize().multiplyScalar(dist).add(t) };
  }

  const bounds = new THREE.Box3();
  function go(v, instant) {
    const [bw, bd] = building.size, low = v ? building.levels[v - 1] : 0;
    bounds.set(new THREE.Vector3(-bw / 2, low, -bd / 2), new THREE.Vector3(bw / 2, v ? low : building.height, bd / 2));
    controls.maxPolarAngle = v ? 1.15 : Math.PI / 2 - 0.02;
    const { p, t } = preset(v), c1 = v ? building.levels[v - 1] + CUT : high;
    const done = () => { if (!v) clearInterior(); };
    if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      camera.position.copy(p); controls.target.copy(t); plane.constant = c1; anim = null; done();
    } else {
      anim = { p0: camera.position.clone(), p1: p, t0: controls.target.clone(), t1: t, c0: Math.min(plane.constant, building.height + 5), c1, ms: 1100, done };
    }
    if (context) context.visible = !v;
    site.userData.trees.visible = !v; site.userData.ground.material.opacity = v ? 0.4 : 1;
    light(!!v);
    showCuts();
    invalidate();
  }

  const showCuts = () => { for (const c of cuts) c.visible = !solids.length || !!anim; };

  function clearInterior() {
    if (!interior) return;
    world.remove(interior);
    interior.traverse(o => o.geometry?.dispose());
    interior = null; pickables = []; outline = null;
  }

  function build() {
    clearInterior();
    if (!view || !building) return;
    const z = building.levels[view - 1], plan = building.plan(view), bins = {};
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
    for (const [x0, y0, x1, y1, z0, z1] of solids) if (z0 < z + CUT - 0.05 && z1 > z + CUT) add('wallTop', x0, y0, x1, y1, Math.max(CUT - 0.1, z0 - z), CUT);
    const [siteW, siteD] = building.size, lining = (x0, y0, x1, y1) => { if (x1 > 1.6 && y1 > 1.6 && x0 < siteW - 1.6 && y0 < siteD - 1.6) wall(x0, y0, x1, y1); };   // not over the windows
    const rect = (r, pad = 0) => [[r.x0 + pad, r.y0 + pad], [r.x1 - pad, r.y0 + pad], [r.x1 - pad, r.y1 - pad], [r.x0 + pad, r.y1 - pad]];

    const ground = view === 1, { residentialOnly, retail } = handlers.state();
    const here = units.units.filter(x => x.floor === view);
    for (const s of plan.spaces) {
      const color = s.kind !== 'retail' ? s.kind : residentialOnly ? 'support' : retail ? 'retail' : 'empty';
      plate(color, s.pts, 0.04, { space: s });
    }
    for (const w of plan.walls) wall(...w);
    const fit = ([mat, x0, y0, x1, y1, z0, z1]) => add(mat, x0, y0, x1, y1, z0 + 0.05, Math.min(CUT - 0.05, z1 + 0.05), 0.14);
    plan.fittings.forEach(fit);
    if (ground && retail) plan.shops.forEach(fit);
    for (const [x, y] of plan.columns) {
      if (!here.some(r => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1)) { add('wood', x - 0.5, y - 0.5, x + 0.5, y + 0.5, 0, CUT - 0.1); add('wallTop', x - 0.5, y - 0.5, x + 0.5, y + 0.5, CUT - 0.1, CUT); }
    }
    stairs(add, plan.stairs, !ground);
    for (const [x0, y0, x1, y1] of plan.lifts) { add('metal', x0, y0, x1, y1, 0.05, 0.5, 0.15); add('white', x0 + 0.5, y0 + 0.5, x1 - 0.5, y1 - 0.5, 0.5, 0.56); }
    for (const d of plan.liftDoors) add('metal', ...d, 0, CUT - 0.1);
    for (const f of units.free.filter(f => f.floor === view)) { plate('free', rect(f), 0.06, { free: f }); outlineWalls(f, wall); }

    for (const unit of here) {
      const [w, d] = unitSize(unit), local = furnish(unit.type, w, d, unit.corner && unit.floor > 1);
      const map = (u0, v0, u1, v1) => toBuilding(unit, u0, v0, u1, v1);
      plate(unit.type, rect(unit), 0.08, { unit });
      const door = [w - 4.3, w - 1.3];
      if (unit.extra) { wall(...map(0, -0.2, 1, 0.2)); wall(...map(4.4, -0.2, door[0], 0.2)); } else wall(...map(0, -0.2, door[0], 0.2));
      wall(...map(door[1], -0.2, w, 0.2));
      add('wood', ...map(door[1] - 0.1, 0.2, door[1] + 0.05, 3.1), 0.05, CUT - 0.1);     // open entry door
      lining(...map(-0.2, 0, 0.2, d)); lining(...map(w - 0.2, 0, w + 0.2, d));
      for (const b of local.walls) wall(...map(...b));
      for (const b of local.boxes) add(b.mat, ...map(b.u0, b.v0, b.u1, b.v1), b.z0 + 0.08, Math.min(CUT - 0.05, b.z1 + 0.08), 0.16);
      if (unit.extra) {                                                                   // side room of the level 2 corner home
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
      mesh.castShadow = mat !== 'rug' && mat !== 'tile' && mat !== 'glass'; mesh.receiveShadow = true;
      interior.add(mesh);
    }
    world.add(interior);
    mark();
  }

  function mark() {
    if (outline) { interior?.remove(outline); outline.geometry.dispose(); outline = null; }
    if (!interior || !selected || selected.floor !== view) return;
    const r = selected, y = building.levels[view - 1] + CUT + 0.05, b = [];
    const t = 0.45;
    for (const [x0, y0, x1, y1] of [[r.x0, r.y0, r.x1, r.y0 + t], [r.x0, r.y1 - t, r.x1, r.y1], [r.x0, r.y0, r.x0 + t, r.y1], [r.x1 - t, r.y0, r.x1, r.y1]]) b.push([x0, y0, x1, y1, y, y + 0.12]);
    outline = new THREE.Mesh(merge(b), new THREE.MeshBasicMaterial({ color: 0x0071e3, toneMapped: false, ...layer('outline') }));
    interior.add(outline);
  }

  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function hit(ev) {
    const r = canvas.getBoundingClientRect();
    ptr.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2);
    ray.setFromCamera(ptr, camera);
    if (view) return ray.intersectObjects(pickables, false)[0]?.object.userData ?? null;
    const p = proxy && ray.intersectObject(proxy, false)[0]?.point;
    return p ? { floor: Math.max(1, building.levels.filter(z => z <= p.y + 0.5).length) } : null;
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
    load,
    setUnits(solution) { units = solution; selected = null; build(); invalidate(); },
    setView(v, instant) { view = v; selected = null; if (v) build(); go(v, instant); },
    select(unit) { selected = unit; mark(); invalidate(); },
    setInset(next, instant) { Object.assign(inset, next); resize(); if (building) go(view, instant); },
    resize, invalidate,
  };
}

function ok(r) { if (!r.ok) throw new Error(`${r.url}: ${r.status}`); return r; }

// Both runs are cut at the same height as the walls. On upper levels the second run is the one coming up from below.
function stairs(add, list, upper) {
  for (const { up, down, y0, y1 } of list) {
    const n = 9, run = (y1 - y0) / n;
    for (let i = 0; i < n; i++) {
      add('tread', up[0], y0 + i * run, up[1], y0 + (i + 1) * run - 0.06, 0.05, Math.min(CUT - 0.05, (i + 1) * 0.667));
      if (upper) add('treadDown', down[0], y0 + i * run, down[1], y0 + (i + 1) * run - 0.12, 0.05, 0.12);
    }
    add('metal', up[1] + 0.05, y0, up[1] + 0.25, y1, 0.05, 3.4);
  }
}

function outlineWalls(r, wall) {
  wall(r.x0, r.y0 - 0.2, r.x1, r.y0 + 0.2); wall(r.x0, r.y1 - 0.2, r.x1, r.y1 + 0.2);
  wall(r.x0 - 0.2, r.y0, r.x0 + 0.2, r.y1); wall(r.x1 - 0.2, r.y0, r.x1 + 0.2, r.y1);
}

/** Street, sidewalk and trees around a building. */
function surroundings({ size, streets = ['S'], trees = [] }) {
  const group = new THREE.Group(), [w, d] = size, margin = 90;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(w + margin * 2, d + margin * 2).translate(w / 2, d / 2, -0.15), new THREE.MeshBasicMaterial({ map: textures.ground(size, streets, margin), transparent: true, depthWrite: false, toneMapped: false }));
  plane.renderOrder = 1; group.add(plane); group.userData.ground = plane;
  const trunks = [], leaves = [], tree = new THREE.Group(), blob = new THREE.IcosahedronGeometry(1, 2);
  trees.forEach(([x, y], i) => {
    const tall = 17 + (i * 7 % 5);
    trunks.push([x - 0.35, y - 0.35, x + 0.35, y + 0.35, -0.1, tall * 0.55]);
    for (const [dx, dy, dz, r] of [[0, 0, 0.72, 5.2], [2.4, 1.2, 0.58, 3.8], [-2.2, 1.6, 0.62, 3.9], [0.4, -2.4, 0.56, 3.7], [0.3, 0.4, 0.95, 3.3]]) leaves.push([x + dx, y + dy, tall * dz, r * (0.9 + (i * 3 % 4) * 0.06)]);
  });
  if (trees.length) {
    tree.add(new THREE.Mesh(merge(trunks), new THREE.MeshStandardMaterial({ color: 0x7d6a58, roughness: 1 })));
    const crown = new THREE.InstancedMesh(blob, new THREE.MeshStandardMaterial({ color: 0x86a06f, roughness: 1, flatShading: true }), leaves.length), m = new THREE.Matrix4();
    leaves.forEach(([x, y, z, r], i) => { crown.setMatrixAt(i, m.makeRotationZ(i).scale(new THREE.Vector3(r, r, r * 0.85)).setPosition(x, y, z)); crown.setColorAt(i, new THREE.Color().setHSL(0, 0, 0.86 + (i * 5 % 7) * 0.02)); });
    tree.add(crown);
    tree.traverse(o => { o.castShadow = o.receiveShadow = true; });
  }
  group.add(tree); group.userData.trees = tree;
  return group;
}

/** Reads the shell exported from Rhino: [[material, geometry], …]. */
async function readShell(path) {
  const [meta, blob] = await Promise.all([fetch(`${path}.json`).then(ok).then(r => r.json()), fetch(`${path}.bin`).then(ok).then(r => r.arrayBuffer())]);
  return Object.entries(meta).map(([name, m]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(blob, m.pos[0], m.pos[1]), v => v / 100), 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(blob, m.idx[0], m.idx[1]), 1));
    const flat = g.toNonIndexed();
    flat.computeVertexNormals(); g.dispose();
    return [name, flat];
  });
}
