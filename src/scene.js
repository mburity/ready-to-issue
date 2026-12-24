import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { layouts, wingLayout, toBuilding, unitSize } from './furniture.js';
import { isHome, DOORWAY } from './layout.js';
import { bend } from './windows.js';
import { table } from './fittings.js';
import { merge } from './boxes.js';
import { apart } from './massing.js';
import * as textures from './textures.js';
import { outdoors } from './outdoors.js';
import { daylight } from './daylight.js';
import PARCELS from './parcels.js';

export const PARCEL = -1;                 // the view of the whole parcel; 0 is the exterior and 1 the ground floor

const CUT = 4.6;                         // height of the cut above the floor, in feet
const COLORS = {
  st: 0xbcd7ff, b1: 0xbfe8d2, b2: 0xd9ccff, b3: 0xffc9d8, b4: 0xf3e08f, of: 0xa6dfe4, sh: 0xffd9b8, ho: 0xf0b7a4, retail: 0xffd9b8, support: 0xc9d0dc, stair: 0x9aa6ba, lift: 0x9aa6ba, tread: 0xffffff, treadDown: 0x76839a, plant: 0x5f8248, glass: 0xcfe3ee, lobby: 0xfff0c2, court: 0xdfe3d6, free: 0xf7f7f9, empty: 0xeeeef1,
  wall: 0xffffff, wallTop: 0x47474c,
  white: 0xf6f5f2, wood: 0xc9a27a, fabric: 0xe4ddd3, accent: 0x8fa6c4, sofa: 0x9aa3ae, rug: 0xf3eee6, lawn: 0x7f9d62, trunk: 0x6f5a48,
  cabinet: 0x6d7f77, metal: 0xc3c7ca, dark: 0x2a2a2c, tile: 0xdfe9ee, water: 0xeaf2f4, shelf: 0xd8b48c,
};
const SHELL = {
  brick: { color: 0x9c6450, roughness: 0.92, map: 'brick' }, stone: { color: 0xe2d9c8, roughness: 0.85, map: 'stone' },
  pale: { color: 0xe4e5e8, roughness: 0.92, map: 'brick' },
  green: { color: 0x6b8a52, roughness: 1 }, slab: { color: 0xf3f2ef, roughness: 0.95 }, roof: { color: 0xcfceca, roughness: 1, map: 'gravel' },
  frame: { color: 0x34373b, roughness: 0.5 }, metal: { color: 0xb4b8bc, roughness: 0.45, metalness: 0.5 }, blind: { color: 0xe9e4d8, roughness: 0.95 },
  glass: { color: 0x7e97a8, roughness: 0.06, metalness: 0.75, transparent: true, opacity: 0.88 },
};
// Finish and roughness of each surface inside; the ones without a finish use their plain color.
const LOOKS = {
  st: ['oak', 0.55], b1: ['oak', 0.55], b2: ['oak', 0.55], b3: ['oak', 0.55], b4: ['oak', 0.55], of: ['carpet', 1], ho: ['carpet', 1], sh: ['terrazzo', 0.5], retail: ['terrazzo', 0.5], lobby: ['terrazzo', 0.5], court: ['pale', 0.9],
  support: ['concrete', 0.8], stair: ['concrete', 0.8], lift: ['concrete', 0.8], empty: ['concrete', 0.8], free: ['concrete', 0.8], tread: ['pale', 0.8], treadDown: ['concrete', 0.8],
  wall: ['plaster', 0.95], wood: ['walnut', 0.5], shelf: ['ash', 0.55], tile: ['tiles', 0.3], fabric: ['linen', 1], accent: ['blue', 1], sofa: ['grey', 1], rug: ['wool', 1],
  metal: [null, 0.34], white: [null, 0.45], cabinet: [null, 0.5], dark: [null, 0.5], water: [null, 0.15],
};
const TINTED = ['st', 'b1', 'b2', 'b3', 'b4', 'of', 'sh', 'ho', 'retail'];
const SOLID = ['brick', 'stone', 'pale'];
// Where two materials meet on the same plane, the one later in this list always wins, so surfaces never flicker.
const ORDER = ['cut', 'slab', 'roof', 'glass', 'blind', 'frame', 'pale', 'brick', 'stone', 'green', 'lobby', 'court', 'support', 'stair', 'lift', 'retail', 'empty', 'free', 'st', 'b1', 'b2', 'b3', 'b4', 'of', 'sh', 'ho',
  'treadDown', 'tile', 'rug', 'lawn', 'trunk', 'wall', 'cabinet', 'shelf', 'fabric', 'white', 'wood', 'accent', 'sofa', 'metal', 'dark', 'water', 'plant', 'tread', 'glassWall', 'wallTop', 'outline'];
const layer = name => ({ polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: name === 'cut' ? 160 : -12 * ORDER.indexOf(name) });

export function createScene(canvas, handlers) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(textures.sky(), 0.01, 1, 200).texture;
  const sun = new THREE.DirectionalLight(), fill = new THREE.HemisphereLight(0xffffff, 0xffe9d2);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(Math.min(matchMedia('(pointer: coarse)').matches ? 2048 : 4096, renderer.capabilities.maxTextureSize));
  scene.add(sun, sun.target, fill);
  const LIGHT = {                                  // outside, a clear afternoon; over an open floor, higher and softer
    out: { dir: new THREE.Vector3(-0.24, 0.6, 0.76).normalize(), soft: 0.07, warm: 0xffe9cb, cool: 0xf1f5ff, sun: 2.3, sky: 1.15, bounce: 0.35, fillScale: 1.6, env: 0.45, exposure: 1.02 },
    in: { dir: new THREE.Vector3(-0.42, 0.8, 0.42).normalize(), soft: 0.16, warm: 0xffecd2, cool: 0xfffaf2, sun: 1.75, sky: 1.25, bounce: 0.62, fillScale: 1.55, env: 0.3, exposure: 1 },
  };
  const sky = { sun, fill, look: LIGHT.out, center: new THREE.Vector3(), distance: 300 };
  const light = inside => { sky.look = inside ? LIGHT.in : LIGHT.out; scene.environmentIntensity = sky.look.env; day.exposure(sky.look.exposure); floorShadow.material.opacity = inside ? 0.14 : 0.3; };
  const floorShadow = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.24, depthWrite: false }));
  floorShadow.receiveShadow = true; floorShadow.position.y = -0.1; floorShadow.renderOrder = 2;
  scene.add(floorShadow);

  // The model is Z up; here the building is centered on the origin, with the street at +z.
  const world = new THREE.Group();
  world.rotation.x = -Math.PI / 2;
  scene.add(world);

  const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 70);
  let building = null, shell = new THREE.Group(), proxy = null, context = null, site = null, parcel = null, cuts = [], solids = [], garden = null, around = null, high = 70, loads = 0;

  /** Swaps the building: a surveyed shell from a file, or a simple one drawn from its measurements. */
  async function load(next) {
    const turn = ++loads, made = next.exterior?.(), boxes = made ? apart(made, ORDER) : null, parts = Object.entries(boxes ?? {}).filter(([name]) => name !== 'tree').map(([name, list]) => [name, merge(list)]);
    // a surveyed shell can take new floors, a new roof and the walls of a courtyard
    if (next.shell) parts.push(...(await readShell(next.shell)).filter(([name]) => !boxes?.[name] || !['slab', 'roof'].includes(name)));
    if (turn !== loads) return parts.forEach(([, g]) => g.dispose());
    clearInterior();
    for (const old of [shell, proxy, context, site, parcel, around]) if (old) { world.remove(old); old.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); }); }
    building = next; high = next.height + 12; shell = new THREE.Group(); proxy = context = parcel = around = null; cuts = [];
    for (const list of Object.values(boxes ?? {})) for (const q of list) high = Math.max(high, q[5] + 2);      // the cut starts above the highest tower
    solids = boxes ? SOLID.flatMap(name => boxes[name] ?? []) : [];
    const [w, d] = next.size, reach = Math.hypot(w, d) / 2 + next.height * 0.45 + (next.outdoor?.lot ? 80 : 12);
    world.position.set(-w / 2, 0, d / 2);
    sun.target.position.copy(sky.center.set(0, next.height * 0.35, 0)); sky.distance = reach + 160;
    LIGHT.out.dir.x = Math.abs(LIGHT.out.dir.x) * Math.sign(next.view[0]);         // grazes the side in view, so the front stands out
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
        const cut = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: COLORS.wallTop, side: THREE.BackSide, clippingPlanes: [plane], ...layer('cut') }));
        cuts.push(cut); shell.add(cut);
      }
    }
    garden = boxes?.tree ? crowns(boxes.tree) : null;                                  // trees in the courtyards
    if (garden) shell.add(garden);
    site = surroundings(next); world.add(site);
    world.add(shell);
    if (next.outdoor) world.add(around = outdoors(next.outdoor, plane));
    proxy = new THREE.Mesh(new THREE.BoxGeometry(w, d, next.top).translate(w / 2, d / 2, next.top / 2), new THREE.MeshBasicMaterial({ visible: false }));
    world.add(proxy);
    if (next.context) {
      const shape = new THREE.Shape(next.context.pts.map(q => new THREE.Vector2(...q)));
      context = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: next.context.height, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xe4e5e8, roughness: 0.95 }));
      context.position.z = 0.05; context.castShadow = context.receiveShadow = true;
      world.add(context);
    }
    world.updateMatrixWorld(true);
    view = 0; selected = []; plane.constant = high;
  }

  const materials = {}, made = {};
  const material = name => {
    if (materials[name]) return materials[name];
    const key = name.replace(/^plain-/, ''), look = LOOKS[key];
    const map = name === key && look?.[0] ? (made[look[0]] ??= textures.FINISHES[look[0]]()) : null;
    return (materials[name] = new THREE.MeshStandardMaterial({ color: map ? 0xffffff : COLORS[key], roughness: look?.[1] ?? 0.85, metalness: key === 'metal' ? 0.6 : 0, map,
      ...(key === 'glass' && { transparent: true, opacity: 0.35 }), ...layer(key === 'glass' ? 'glassWall' : key) }));
  };
  const camera = new THREE.PerspectiveCamera(30, 1, 8, 5000);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.09; controls.zoomToCursor = true;
  const day = daylight(renderer, scene, camera, sky);
  light(false);
  controls.minDistance = 40; controls.maxDistance = 620; controls.maxPolarAngle = Math.PI / 2 - 0.02;

  let interior = null, pickables = [], view = 0, anim = null, raf = 0, selected = [], units = [], outline = null;
  const inset = { left: 0, right: 0, top: 0, bottom: 0 };

  const invalidate = () => { day.stop(); if (!raf) raf = requestAnimationFrame(frame); };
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
    day.render(!anim && !moving);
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

  /** The neighbors, streets and parking of the parcel view, drawn the first time it opens. */
  function openParcel() {
    if (!parcel) { parcel = surroundingsOf(PARCELS[building.id]); world.add(parcel); }
    parcel.visible = true;
  }

  function preset(v) {
    const w = Math.max(200, canvas.clientWidth - inset.left - inset.right);
    const h = Math.max(200, canvas.clientHeight - inset.top - inset.bottom);
    const unit = canvas.clientHeight / (2 * Math.tan(Math.PI / 12));   // pixels per foot at 1 foot
    const [bw, bd] = building.size;
    if (v === PARCEL) {
      const { lot, box } = PARCELS[building.id], pts = lot.length ? [...lot.flat(), [0, 0], [bw, bd]] : [[box[0], box[1]], [box[2], box[3]]], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const x0 = Math.min(...xs) - 40, x1 = Math.max(...xs) + 40, y0 = Math.min(...ys) - 60, y1 = Math.max(...ys) + 30;
      const dir = new THREE.Vector3(building.view[0] * 0.55, 1.45, building.view[2]).normalize(), t = new THREE.Vector3((x0 + x1) / 2 - bw / 2, 0, bd / 2 - (y0 + y1) / 2);
      const dist = Math.max((x1 - x0 + (y1 - y0) * 0.3) * unit / w, ((y1 - y0) * 0.9 + building.height * 0.6) * unit / h) * 1.08 + building.height * 0.5;
      return { t, p: dir.multiplyScalar(dist).add(t) };
    }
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
    const [bw, bd] = building.size, inside = v > 0, low = inside ? building.levels[v - 1] : 0, [x0, y0, x1, y1] = v === PARCEL ? PARCELS[building.id].box : [0, 0, bw, bd];
    bounds.set(new THREE.Vector3(x0 - bw / 2, low, bd / 2 - y1), new THREE.Vector3(x1 - bw / 2, inside ? low : building.height, bd / 2 - y0));
    controls.maxPolarAngle = inside ? 1.15 : Math.PI / 2 - 0.02;
    const { p, t } = preset(v), c1 = inside ? building.levels[v - 1] + CUT : high;
    const done = () => { if (!inside) clearInterior(); };
    if (v === PARCEL) openParcel(); else if (parcel) parcel.visible = false;
    if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      camera.position.copy(p); controls.target.copy(t); plane.constant = c1; anim = null; done();
    } else {
      anim = { p0: camera.position.clone(), p1: p, t0: controls.target.clone(), t1: t, c0: Math.min(plane.constant, building.height + 5), c1, ms: 1100, done };
    }
    if (context) context.visible = !v;
    site.visible = v !== PARCEL; site.userData.trees.visible = !v; if (garden) garden.visible = !v || v > building.yard; site.userData.ground.material.opacity = inside ? 0.4 : 1;
    light(inside);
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
    if (view < 1 || !building) return;
    const z = building.levels[view - 1], plan = building.plan(view, units.units.filter(isHome).length), bins = {};
    interior = new THREE.Group();
    const add = (mat, x0, y0, x1, y1, z0, z1, round) => (bins[mat] ??= []).push([x0, y0, x1, y1, z + z0, z + z1, round]);
    const wall = (...r) => { for (const q of bend(building.windows, view, r)) { add('wall', ...q, 0, CUT - 0.1); add('wallTop', ...q, CUT - 0.1, CUT); } };
    const plate = (color, pts, lift, data, at = z) => {
      const shape = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
      const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), material(handlers.state().byType && TINTED.includes(color) ? `plain-${color}` : color));
      m.position.z = at + lift; m.receiveShadow = true;
      if (data) { m.userData = data; pickables.push(m); }
      interior.add(m);
    };
    for (const [x0, y0, x1, y1, z0, z1] of solids) if (z0 < z + CUT - 0.05 && z1 > z + CUT) add('wallTop', x0, y0, x1, y1, Math.max(CUT - 0.1, z0 - z), CUT);
    const [siteW, siteD] = building.size, lining = (x0, y0, x1, y1) => { if (x1 > 1.6 && y1 > 1.6 && x0 < siteW - 1.6 && y0 < siteD - 1.6) wall(x0, y0, x1, y1); };   // not over the windows
    const hidden = s => {                              // an open well: nothing to see, but it can be named
      const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(s.pts.map(p => new THREE.Vector2(...p)))), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      m.position.z = z + 0.04; m.userData = { space: s }; interior.add(m); return m;
    };
    const rect = (r, pad = 0) => [[r.x0 + pad, r.y0 + pad], [r.x1 - pad, r.y0 + pad], [r.x1 - pad, r.y1 - pad], [r.x0 + pad, r.y1 - pad]];

    const ground = view === 1, { residentialOnly, retail } = handlers.state();
    const here = units.units.filter(x => x.floor === view);
    for (const s of plan.spaces) {
      if (s.kind === 'void') { pickables.push(hidden(s)); continue; }
      const color = s.kind !== 'retail' ? s.kind : residentialOnly ? 'support' : retail ? 'retail' : 'empty';
      plate(color, s.pts, 0.04, { space: s });
    }
    for (const w of plan.walls) wall(...w);
    const fit = ([mat, x0, y0, x1, y1, z0, z1]) => add(mat, x0, y0, x1, y1, z0 + 0.05, mat === 'tree' ? z1 : Math.min(CUT - 0.05, z1 + 0.05), 0.14);
    plan.fittings.forEach(fit);
    if (retail) plan.shops?.forEach(fit);
    for (const [x, y] of plan.columns) {
      if (!here.some(r => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1)) { add('wood', x - 0.5, y - 0.5, x + 0.5, y + 0.5, 0, CUT - 0.1); add('wallTop', x - 0.5, y - 0.5, x + 0.5, y + 0.5, CUT - 0.1, CUT); }
    }
    stairs(add, plan.stairs, !ground);
    for (const [x0, y0, x1, y1] of plan.lifts) { add('metal', x0, y0, x1, y1, 0.05, 0.5, 0.15); add('white', x0 + 0.5, y0 + 0.5, x1 - 0.5, y1 - 0.5, 0.5, 0.56); }
    for (const d of plan.liftDoors) add('metal', ...d, 0, CUT - 0.1);
    for (const f of units.free.filter(f => f.floor === view)) { plate('free', rect(f), 0.06, { free: f }); outlineWalls(f, wall); }

    below(bins, plate);
    for (const unit of here) {
      const [w, d] = unitSize(unit), plans = layouts(unit), local = plans[unit.plan] ?? plans[0];
      const map = (u0, v0, u1, v1) => toBuilding(unit, u0, v0, u1, v1);
      plate(unit.type, rect(unit), 0.08, { unit });
      const door = [local.entry - 1.5, local.entry + 1.5];
      if (unit.gate) {                                                                    // entered through the side wall; behind it stands the outer wall
        lining(...map(0, -0.2, w, 0.2)); wall(...map(w - 0.2, 0, w + 0.2, 0.5)); add('wood', ...map(w - 3.1, 0.35, w - 0.2, 0.5), 0.05, CUT - 0.1);
      } else if (unit.extra) { wall(...map(0, -0.2, 1, 0.2)); wall(...map(4.4, -0.2, door[0], 0.2)); } else wall(...map(0, -0.2, door[0], 0.2));
      if (!unit.gate) wall(...map(door[1], -0.2, w, 0.2));
      const hinge = unit.wing ? door[0] : door[1];                                        // the open entry door leaves the doorway to the wing free
      if (!unit.gate) add('wood', ...map(hinge - 0.1, 0.2, hinge + 0.05, 3.1), 0.05, CUT - 0.1);
      lining(...map(-0.2, 0, 0.2, d));
      if (unit.wing) { wall(...map(w - 0.2, 0, w + 0.2, DOORWAY[0])); lining(...map(w - 0.2, DOORWAY[1], w + 0.2, d)); } else lining(...map(w - 0.2, unit.gate ? 3.5 : 0, w + 0.2, d));
      for (const b of local.walls) wall(...map(...b));
      for (const b of local.boxes) add(b.mat, ...map(b.u0, b.v0, b.u1, b.v1), b.z0 + 0.08, Math.min(CUT - 0.05, b.z1 + 0.08), 0.16);
      if (unit.wing) {
        const g = unit.wing, [gw, gd] = unitSize(g), at = (u0, v0, u1, v1) => toBuilding(g, u0, v0, u1, v1), inside = wingLayout(unit);
        plate(unit.type, rect(g), 0.08, { unit });
        wall(...at(0, -0.2, g.at, 0.2)); wall(...at(g.at + DOORWAY[1] - DOORWAY[0], -0.2, gw, 0.2));
        lining(...at(-0.2, 0, 0.2, gd)); lining(...at(gw - 0.2, 0, gw + 0.2, gd));
        for (const b of inside.walls) wall(...at(...b));
        for (const b of inside.boxes) add(b.mat, ...at(b.u0, b.v0, b.u1, b.v1), b.z0 + 0.08, Math.min(CUT - 0.05, b.z1 + 0.08), 0.16);
      }
      if (unit.extra) {                                                                   // side room of the level 2 corner home
        const e = unit.extra;
        plate(unit.type, rect(e), 0.08, { unit });
        wall(e.x0 - 0.2, e.y0, e.x0 + 0.2, e.y1); wall(e.x0, e.y1 - 0.2, e.x1, e.y1 + 0.2);
        add('rug', e.x0 + 5, e.y0 + 4, e.x1 - 5, e.y1 - 4, 0.1, 0.15);
        table(e.x0 + 7, e.y0 + 6, e.x1 - 7, e.y0 + 9, 3).forEach(fit);
        add('cabinet', e.x0 + 1, e.y1 - 2, e.x1 - 2, e.y1 - 0.5, 0.08, 4, 0.1);
      }
    }
    for (const [mat, list] of Object.entries(bins)) {
      if (mat === 'tree') { interior.add(crowns(list)); continue; }
      if (mat === 'plant') { interior.add(leaves(list, material(mat))); continue; }
      const mesh = new THREE.Mesh(textures.mapInFeet(merge(list)), material(mat));
      mesh.castShadow = mat !== 'rug' && mat !== 'lawn' && mat !== 'tile' && mat !== 'glass'; mesh.receiveShadow = true;
      interior.add(mesh);
    }
    world.add(interior);
    mark();
  }

  /** What an open well shows of the floors under it: galleries, railings, walls and doors, down to the floor of the atrium. */
  function below(bins, plate) {
    // [x0, y0, x1, y1, floor, to]: open over that floor, up to the floor of level `to`, or to the top
    const { retail } = handlers.state(), wells = (building.openings ?? []).filter(([, , , , floor, to = Infinity]) => floor < view && view <= to), homes = units.units.filter(isHome).length;
    for (let level = Math.min(...wells.map(o => o[4])); level < view; level++) {
      const z = building.levels[level - 1], high = building.levels[level] - 0.9 - z, open = wells.filter(o => o[4] <= level), plan = building.plan(level, homes);
      const near = (r, reach) => open.some(o => r[0] < o[2] + reach && r[2] > o[0] - reach && r[1] < o[3] + reach && r[3] > o[1] - reach);
      const add = (mat, x0, y0, x1, y1, z0, z1, round) => (bins[mat] ??= []).push([x0, y0, x1, y1, z + z0, z + Math.min(high, z1), round]);
      const wall = (r, z0 = 0) => { if (near(r, 24)) for (const q of bend(building.windows, level, r)) add('wall', ...q, z0, high); };
      const door = (r, mat) => { if (near(r, 24)) { add(mat, ...r, 0, 7); wall(r, 7); } };
      for (const s of plan.spaces) {
        const xs = s.pts.map(p => p[0]), ys = s.pts.map(p => p[1]);
        if (!['void', 'stair', 'lift'].includes(s.kind) && near([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], 0)) plate(s.kind, s.pts, 0.04, null, z);
      }
      plan.walls.forEach(r => wall(r));
      plan.liftDoors.forEach(r => door(r, 'metal'));
      for (const [mat, x0, y0, x1, y1, z0, z1] of [...plan.fittings, ...(retail && plan.shops || [])]) if (near([x0, y0, x1, y1], 3)) add(mat, x0, y0, x1, y1, z0 + 0.05, z1 + 0.05, 0.14);
      for (const unit of units.units.filter(u => u.floor === level)) {
        if (unit.gate) continue;                                                          // its door is not on the well
        const [w] = unitSize(unit), { entry } = layouts(unit)[0], at = (u0, u1) => toBuilding(unit, u0, -0.2, u1, 0.2);
        wall(at(0, entry - 1.5)); door(at(entry - 1.5, entry + 1.5), 'wood'); wall(at(entry + 1.5, w));
      }
    }
  }

  function mark() {
    if (outline) { interior?.remove(outline); outline.geometry.dispose(); outline = null; }
    if (!interior || !selected.length || selected[0].floor !== view) return;
    const y = building.levels[view - 1] + CUT + 0.05, b = [];
    const t = 0.45;
    for (const r of selected.flatMap(u => (u.wing ? [u, u.wing] : [u]))) for (const [x0, y0, x1, y1] of [[r.x0, r.y0, r.x1, r.y0 + t], [r.x0, r.y1 - t, r.x1, r.y1], [r.x0, r.y0, r.x0 + t, r.y1], [r.x1 - t, r.y0, r.x1, r.y1]]) b.push([x0, y0, x1, y1, y, y + 0.12]);
    outline = new THREE.Mesh(merge(b), new THREE.MeshBasicMaterial({ color: 0x0071e3, ...layer('outline') }));
    interior.add(outline);
  }

  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function hit(ev) {
    const r = canvas.getBoundingClientRect();
    ptr.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2);
    ray.setFromCamera(ptr, camera);
    if (view > 0) return ray.intersectObjects(pickables, false)[0]?.object.userData ?? null;
    const p = proxy && ray.intersectObject(proxy, false)[0]?.point;
    return p ? { floor: Math.max(1, building.levels.filter(z => z <= p.y + 0.5).length) } : null;
  }
  let down = null;
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    handlers.onPick?.(hit(e), e.clientX, e.clientY, e.shiftKey);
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
    setUnits(solution) { units = solution; selected = []; build(); invalidate(); },
    setView(v, instant) { view = v; selected = []; if (v > 0) build(); go(v, instant); },
    /** Outlines the given units. */
    select(...list) { selected = list; mark(); invalidate(); },
    setInset(next, instant) { Object.assign(inset, next); resize(); if (building) go(view, instant); },
    /** Colors the floor of each home by its type, or shows the finishes. */
    repaint() { build(); invalidate(); },
    resize, invalidate,
  };
}

function ok(r) { if (!r.ok) throw new Error(`${r.url}: ${r.status}`); return r; }

// Both runs are cut at the same height as the walls. On upper levels the second run is the one coming up from below.
// back: true climbs towards y0 instead of y1.
// along: 'x' turns a stair sideways; its y0 and y1 are then x positions, and its runs y positions.
function stairs(put, list, upper) {
  for (const { along, back, up, down, y0, y1 } of list) {
    const add = along === 'x' ? (mat, a0, b0, a1, b1, ...rest) => put(mat, b0, a0, b1, a1, ...rest) : put;
    const n = 9, run = (y1 - y0) / n, at = i => (back ? y1 - (i + 1) * run : y0 + i * run);
    for (let i = 0; i < n; i++) {
      add('tread', up[0], at(i), up[1], at(i) + run - 0.06, 0.05, Math.min(CUT - 0.05, (i + 1) * 0.667));
      if (upper) add('treadDown', down[0], at(i), down[1], at(i) + run - 0.12, 0.05, 0.12);
    }
    add('metal', up[1] + 0.05, y0, up[1] + 0.25, y1, 0.05, 3.4);
  }
}

function outlineWalls(r, wall) {
  wall(r.x0, r.y0 - 0.2, r.x1, r.y0 + 0.2); wall(r.x0, r.y1 - 0.2, r.x1, r.y1 + 0.2);
  wall(r.x0 - 0.2, r.y0, r.x0 + 0.2, r.y1); wall(r.x1 - 0.2, r.y0, r.x1 + 0.2, r.y1);
}

/** Crowns of small trees: [x0, y0, x1, y1, z0, z1] becomes a few round clumps. */
function crowns(list) {
  const blob = new THREE.IcosahedronGeometry(1, 2), o = new THREE.Object3D(), tint = new THREE.Color(), parts = [[0, 0, 0.5, 0.78], [0.4, 0.25, 0.35, 0.55], [-0.4, 0.3, 0.4, 0.56], [0.1, -0.42, 0.32, 0.55], [0, 0.05, 0.8, 0.5]];
  const mesh = new THREE.InstancedMesh(blob, new THREE.MeshStandardMaterial({ color: 0x6f8f55, roughness: 1 }), list.length * parts.length);
  list.forEach(([x0, y0, x1, y1, z0, z1], i) => parts.forEach(([a, b, c, k], j) => {
    const r = (x1 - x0) / 2;
    o.position.set((x0 + x1) / 2 + a * r, (y0 + y1) / 2 + b * r, z0 + (z1 - z0) * c); o.scale.set(r * k, r * k, (z1 - z0) * k * 0.55); o.updateMatrix();
    mesh.setMatrixAt(i * parts.length + j, o.matrix); mesh.setColorAt(i * parts.length + j, tint.setScalar(0.85 + (i * 7 + j * 3) % 5 * 0.07));
  }));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** Potted plants: [x0, y0, x1, y1, z0, z1] becomes a tuft of leaves. */
function leaves(list, look) {
  const N = 70, g = new THREE.BufferGeometry(), o = new THREE.Object3D(), tint = new THREE.Color();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.2, 0.45, 0.1, 0, 1, -0.05, 0, 0, 0, 0, 1, -0.05, -0.2, 0.45, 0.1], 3)); g.computeVertexNormals();
  look.side = THREE.DoubleSide;
  const mesh = new THREE.InstancedMesh(g, look, list.length * N), r = (i, k) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
  list.forEach(([x0, y0, x1, y1, z0], p) => {
    for (let i = 0; i < N; i++) {
      const n = p * N + i;
      o.position.set((x0 + x1) / 2 + (r(n, 1) - 0.5) * 0.5, (y0 + y1) / 2 + (r(n, 2) - 0.5) * 0.5, z0 + r(n, 3) * 0.9);
      o.rotation.set(0, 0, 0); o.rotateZ(r(n, 4) * 6.283); o.rotateX(0.35 + r(n, 5)); o.scale.setScalar(0.8 + r(n, 6) * 0.9); o.updateMatrix();
      mesh.setMatrixAt(n, o.matrix); mesh.setColorAt(n, tint.setScalar(0.75 + r(n, 7) * 0.4));
    }
  });
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** Street, sidewalk and trees around a building. */
function surroundings({ id, size, streets = ['S'], trees = [], outdoor }) {
  const group = new THREE.Group(), [w, d] = size, margin = 90, wide = outdoor?.lot && PARCELS[id];
  // a lot in use shows the real streets around it
  const [x0, y0, x1, y1] = wide ? wide.box : [-margin, -margin, w + margin, d + margin];
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0).translate((x0 + x1) / 2, (y0 + y1) / 2, -0.15), new THREE.MeshBasicMaterial({ map: wide ? textures.parcelGround({ ...wide, lot: [] }) : textures.ground(size, streets, margin), transparent: true, depthWrite: false }));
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

/** Streets, parking and lot outline on the ground, and the buildings around as plain volumes. */
function surroundingsOf(data) {
  const group = new THREE.Group(), { box: [x0, y0, x1, y1], lot, near } = data;
  group.add(new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0).translate((x0 + x1) / 2, (y0 + y1) / 2, -0.12), new THREE.MeshBasicMaterial({ map: textures.parcelGround(data), transparent: true, depthWrite: false })));
  const volumes = (list, color, opacity = 1) => {
    const look = new THREE.MeshStandardMaterial({ color, roughness: 0.95, transparent: opacity < 1, opacity });
    for (const { p, h } of list) {
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(p.map(q => new THREE.Vector2(...q))), { depth: h, bevelEnabled: false }), look);
      m.castShadow = m.receiveShadow = true; group.add(m);
    }
  };
  // towers across the street would hide the site, so they are cut low
  const front = b => (Math.max(...b.p.map(q => q[1])) < 5 ? { ...b, h: Math.min(b.h, 70) } : b);
  volumes(near.filter(b => !b.own).map(front), 0xdfe1e6, 0.7); volumes(near.filter(b => b.own), 0xcdb9ae);
  // the outline of the lot, as a ribbon just above the ground
  const line = new THREE.MeshBasicMaterial({ color: 0x0071e3 }), wide = Math.max(1.6, (x1 - x0) / 260);
  for (const pts of lot) pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const m = new THREE.Mesh(new THREE.BoxGeometry(len + wide, wide, 0.7), line);
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.4); m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); group.add(m);
  });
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
