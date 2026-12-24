import * as THREE from 'three';

// Small tiling textures drawn on a canvas, so nothing extra is downloaded. Scale is in feet.
let seed = 7;
const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const css = c => `rgb(${c.map(v => Math.max(0, Math.min(255, Math.round(v)))).join()})`;
const rgb = hex => [hex >> 16 & 255, hex >> 8 & 255, hex & 255];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function tile(px, feet, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = px;
  seed = 7; draw(canvas.getContext('2d'), px);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  t.repeat.setScalar(1 / feet);
  return t;
}
const speckle = (g, px, n, dark, light) => {
  for (let i = 0; i < n; i++) { g.fillStyle = rand() < 0.5 ? `rgba(0,0,0,${dark * rand()})` : `rgba(255,255,255,${light * rand()})`; g.fillRect(rand() * px, rand() * px, 1 + rand() * 3, 1 + rand() * 3); }
};

/** Running-bond brick, 8 by 2⅔ inches, with lighter mortar. */
export const brick = hex => tile(1024, 32 / 3, (g, px) => {
  const base = rgb(hex), rows = 48, cols = 16, h = px / rows, w = px / cols;
  g.fillStyle = css(mix(base, [190, 176, 160], 0.4)); g.fillRect(0, 0, px, px);
  for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) {
    const v = rand(), tone = mix(base, v < 0.12 ? [60, 40, 36] : [205, 140, 110], v < 0.12 ? 0.3 : rand() * 0.2);
    g.fillStyle = css(tone.map(x => x * (0.92 + rand() * 0.16)));
    const x = (c + (r % 2) / 2) * w;
    g.fillRect(x + 1.5, r * h + 1.5, w - 3, h - 3);
    if (x + w > px) g.fillRect(x + 1.5 - px, r * h + 1.5, w - 3, h - 3);
  }
});
/** Cut stone with faint joints. */
export const stone = hex => tile(512, 8, (g, px) => {
  g.fillStyle = css(rgb(hex)); g.fillRect(0, 0, px, px);
  speckle(g, px, 5000, 0.09, 0.12);
  g.fillStyle = 'rgba(70,55,40,.22)';
  for (let r = 0; r < 4; r++) { g.fillRect(0, r * px / 4, px, 2); for (let c = 0; c < 2; c++) g.fillRect((c + (r % 2) / 2) * px / 2, r * px / 4, 2, px / 4); }
});
export const gravel = hex => tile(256, 10, (g, px) => { g.fillStyle = css(rgb(hex)); g.fillRect(0, 0, px, px); speckle(g, px, 5000, 0.12, 0.2); });
/** Floorboards or furniture wood, with grain. rows: boards across the tile, vary: how much their tone changes. */
export const wood = (hex, rows, feet, vary) => tile(2048, feet, (g, px) => {
  const base = rgb(hex), h = px / rows;
  for (let r = 0; r < rows; r++) {
    const ends = [0, 0.2 + rand() * 0.16, 0.52 + rand() * 0.18, 1];
    for (let i = 0; i < 3; i++) {
      const x = ends[i] * px, w = (ends[i + 1] - ends[i]) * px, k = 1 - vary / 2 + rand() * vary, warm = rand() * 7;
      g.fillStyle = css([base[0] * k + warm, base[1] * k + warm * 0.5, base[2] * k]); g.fillRect(x, r * h, w, h);
      for (let n = 0; n < 26; n++) {
        const a = x + rand() * w * 0.6;
        g.fillStyle = `rgba(${rand() < 0.7 ? '80,48,24' : '255,238,212'},${0.02 + rand() * 0.06})`;
        g.fillRect(a, r * h + rand() * h, Math.min(w - (a - x), w * (0.2 + rand() * 0.7)), 1 + rand() * 1.6);
      }
      g.fillStyle = 'rgba(60,36,18,.4)'; g.fillRect(x, r * h, 2, h);
    }
    g.fillStyle = 'rgba(60,36,18,.34)'; g.fillRect(0, r * h, px, 2);
  }
});
export const fabric = (hex, amount, cell, feet = 2) => tile(512, feet, (g, px) => {
  const base = rgb(hex);
  for (let y = 0; y < px; y += cell) for (let x = 0; x < px; x += cell) { const k = 1 + (rand() - 0.5) * amount + (((x + y) / cell) % 2 ? 0.03 : -0.03); g.fillStyle = css(base.map(v => v * k)); g.fillRect(x, y, cell, cell); }
});
export const tiles = (hex, n, feet, joint) => tile(1024, feet, (g, px) => {
  const base = rgb(hex), w = px / n; g.fillStyle = joint; g.fillRect(0, 0, px, px);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = 0.97 + rand() * 0.05; g.fillStyle = css(base.map(v => v * k)); g.fillRect(i * w + 2, j * w + 2, w - 4, w - 4); }
});
/** Plaster or polished concrete: soft clouds that repeat without a seam. */
export const plaster = (hex, amount, feet) => tile(512, feet, (g, px) => {
  g.fillStyle = css(rgb(hex)); g.fillRect(0, 0, px, px);
  for (let i = 0; i < 160; i++) {
    const x = rand() * px, y = rand() * px, r = 20 + rand() * 90, tone = rand() < 0.5 ? '0,0,0' : '255,255,255';
    for (const dx of [-px, 0, px]) for (const dy of [-px, 0, px]) {
      const u = x + dx, v = y + dy;
      if (u < -r || v < -r || u > px + r || v > px + r) continue;
      const q = g.createRadialGradient(u, v, 0, u, v, r); q.addColorStop(0, `rgba(${tone},${amount})`); q.addColorStop(1, `rgba(${tone},0)`);
      g.fillStyle = q; g.fillRect(u - r, v - r, r * 2, r * 2);
    }
  }
});

/** Fades a drawing out toward its edges, over f pixels. */
function fade(canvas, g, f) {
  g.globalCompositeOperation = 'destination-in'; g.setTransform(1, 0, 0, 1, 0, 0);
  const cw = canvas.width, ch = canvas.height;
  for (const [x0, y0, x1, y1] of [[0, 0, f, 0], [cw, 0, cw - f, 0], [0, 0, 0, f], [0, ch, 0, ch - f]]) {
    const q = g.createLinearGradient(x0, y0, x1, y1);
    q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.5, 'rgba(0,0,0,.45)'); q.addColorStop(1, '#000');
    g.fillStyle = q; g.fillRect(0, 0, cw, ch);
  }
}
/** Street and sidewalk around the building, fading to white. Sides: S, N, E, W. */
export function ground([w, d], streets, margin) {
  const W = w + margin * 2, D = d + margin * 2, k = 2048 / Math.max(W, D), canvas = document.createElement('canvas');
  canvas.width = W * k; canvas.height = D * k;
  const g = canvas.getContext('2d');
  g.setTransform(k, 0, 0, -k, margin * k, (d + margin) * k);           // feet, y up
  const all = [-margin, -margin, W, D], WALK = 15, ROAD = 44;
  seed = 7;
  g.fillStyle = '#e9e8e4'; g.fillRect(...all);
  g.strokeStyle = 'rgba(90,85,78,.13)'; g.lineWidth = 0.18;
  g.beginPath();
  for (let x = -margin; x < w + margin; x += 5) { g.moveTo(x, -margin); g.lineTo(x, d + margin); }
  for (let y = -margin; y < d + margin; y += 5) { g.moveTo(-margin, y); g.lineTo(w + margin, y); }
  g.stroke();
  const roads = { S: [-margin, -WALK - ROAD, W, ROAD], N: [-margin, d + WALK, W, ROAD], W: [-WALK - ROAD, -margin, ROAD, D], E: [w + WALK, -margin, ROAD, D] };
  g.fillStyle = '#cfcdc8'; for (const s of streets) { const [x, y, a, b] = roads[s]; g.fillRect(x - 0.7, y - 0.7, a + 1.4, b + 1.4); }
  g.fillStyle = '#a4a6a9'; for (const s of streets) g.fillRect(...roads[s]);
  g.fillStyle = 'rgba(255,255,255,.75)';
  for (const s of streets) {
    const [x, y, a, b] = roads[s], flat = a > b;
    for (let t = 0; t < Math.max(a, b); t += 22) {
      const px = flat ? x + t : x + a / 2 - 0.25, py = flat ? y + b / 2 - 0.25 : y + t;
      const crossing = streets.some(o => o !== s && (([u, v, m, n]) => px > u - 12 && px < u + m + 2 && py > v - 12 && py < v + n + 2)(roads[o]));
      if (!crossing) g.fillRect(px, py, flat ? 10 : 0.5, flat ? 0.5 : 10);
    }
  }
  fade(canvas, g, margin * k * 0.85);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/** Gives a geometry without shared vertices texture coordinates in feet, on the plane each face looks at. */
export function mapInFeet(g) {
  const p = g.attributes.position.array, n = g.attributes.normal.array, uv = new Float32Array(p.length / 3 * 2);
  for (let i = 0, j = 0; i < p.length; i += 3, j += 2) {
    const x = Math.abs(n[i]), y = Math.abs(n[i + 1]), z = Math.abs(n[i + 2]);
    uv[j] = x > y && x > z ? p[i + 1] : p[i]; uv[j + 1] = z >= x && z >= y ? p[i + 1] : p[i + 2];
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

/** The parcel seen from above: streets with their names, open parking lots and the outline of the lot. */
export function parcelGround({ box: [x0, y0, x1, y1], lot, parking, roads }) {
  const W = x1 - x0, D = y1 - y0, k = 3072 / Math.max(W, D), canvas = document.createElement('canvas');
  canvas.width = W * k; canvas.height = D * k;
  const g = canvas.getContext('2d'), trace = pts => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
  g.setTransform(k, 0, 0, -k, -x0 * k, y1 * k);                         // feet, y up
  g.fillStyle = '#eceae6'; g.fillRect(x0, y0, W, D);
  g.lineJoin = 'round'; g.lineCap = 'round';
  for (const [color, more] of [['#dcdad5', 14], ['#aeb0b3', 0]]) for (const { l, w } of roads) { trace(l); g.strokeStyle = color; g.lineWidth = w + more * (w > 20); g.stroke(); }
  for (const pts of lot) { trace(pts); g.closePath(); g.fillStyle = 'rgba(0,113,227,.07)'; g.fill(); }
  for (const pts of parking) {
    g.save(); trace(pts); g.closePath(); g.fillStyle = '#c3c6cb'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 0.8; g.stroke(); g.clip();
    // stalls of 9 by 18 feet in double rows with 24-foot aisles, along the longest edge
    const edges = pts.map((p, i) => [p, pts[(i + 1) % pts.length]]).sort((a, b) => Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1]) - Math.hypot(a[1][0] - a[0][0], a[1][1] - a[0][1]));
    const [[ax, ay], [bx, by]] = edges[0], n = pts.length, cx = pts.reduce((s, p) => s + p[0], 0) / n, cy = pts.reduce((s, p) => s + p[1], 0) / n, turn = Math.atan2(by - ay, bx - ax);
    g.translate(ax, ay); g.rotate(turn); if ((cx - ax) * -Math.sin(turn) + (cy - ay) * Math.cos(turn) < 0) g.scale(1, -1);
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.45; g.beginPath();
    for (let v = 1; v < 700; v += 60) for (const [a, b] of [[v, v + 18], [v + 42, v + 60]]) for (let u = -400; u < 800; u += 9) { g.moveTo(u, a); g.lineTo(u, b); }
    for (let v = 61; v < 700; v += 60) { g.moveTo(-400, v); g.lineTo(800, v); }
    g.stroke(); g.restore();
  }
  // each street name once, on its longest straight piece
  const names = {};
  for (const { l, w, n } of roads) if (n && w > 20) for (let i = 1; i < l.length; i++) { const len = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (len > (names[n]?.len ?? 0)) names[n] = { len, a: l[i - 1], b: l[i], w }; }
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 13px -apple-system, "Segoe UI", Roboto, sans-serif';
  for (const [name, { len, a, b }] of Object.entries(names)) {
    if (len < name.length * 8) continue;
    let t = Math.atan2(b[1] - a[1], b[0] - a[0]); if (t > Math.PI / 2) t -= Math.PI; if (t <= -Math.PI / 2 + 0.01) t += Math.PI;
    g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.rotate(t); g.scale(1, -1); g.fillText(name, 0, 0); g.restore();
  }
  fade(canvas, g, 34 * k);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
/** Sky, horizon and ground, for the light and for the reflections in the glass. */
export function sky() {
  const g = new THREE.SphereGeometry(100, 32, 24), p = g.attributes.position, c = [];
  const zenith = new THREE.Color(0xa8c6e2), horizon = new THREE.Color(0xf4f6f7), low = new THREE.Color(0xc4beb2), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 100; h > 0 ? t.lerpColors(horizon, zenith, Math.min(1, h * 1.5)) : t.lerpColors(horizon, low, Math.min(1, -h * 6)); c.push(t.r, t.g, t.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, toneMapped: false })));
  return scene;
}

/** Finishes inside the building, made the first time they are needed. */
export const FINISHES = {
  oak: () => wood(0xc9a57c, 20, 10, 0.14), walnut: () => wood(0x9a6d49, 8, 6, 0.1), ash: () => wood(0xd9bd97, 8, 6, 0.08),
  concrete: () => plaster(0xc9c7c2, 0.03, 24), pale: () => plaster(0xe2e0db, 0.02, 10), plaster: () => plaster(0xf6f3ed, 0.01, 12), terrazzo: () => terrazzo(),
  carpet: () => fabric(0xb4bcc0, 0.16, 4), linen: () => fabric(0xe0d5c3, 0.14, 4), blue: () => fabric(0x6f8ea8, 0.14, 4), grey: () => fabric(0xa3a5a2, 0.16, 4), wool: () => fabric(0xefe8da, 0.16, 8),
  tiles: () => tiles(0xe9edec, 8, 8, '#b9bebe'),
};
const terrazzo = () => tile(1024, 10, (g, px) => {
  g.fillStyle = '#e6e1d8'; g.fillRect(0, 0, px, px);
  for (let i = 0; i < 5200; i++) { g.fillStyle = ['rgba(120,110,98,.35)', 'rgba(255,255,255,.5)', 'rgba(180,140,110,.35)'][i % 3]; g.beginPath(); g.ellipse(rand() * px, rand() * px, 1 + rand() * 3, 1 + rand() * 2, rand() * 3, 0, 7); g.fill(); }
});
