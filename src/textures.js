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
/** Floorboards, tinted by the color of the home. */
export const planks = () => tile(512, 8, (g, px) => {
  const rows = 16, h = px / rows;
  for (let r = 0; r < rows; r++) {
    let x = -rand() * 200;
    while (x < px) { const w = 150 + rand() * 170, v = 238 + rand() * 17; g.fillStyle = css([v, v, v]); g.fillRect(x, r * h, w, h); g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(x, r * h, 1.5, h); x += w; }
    g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(0, r * h, px, 1.5);
  }
});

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
  // fade out toward the edges
  g.globalCompositeOperation = 'destination-in'; g.setTransform(1, 0, 0, 1, 0, 0);
  const cw = canvas.width, ch = canvas.height, f = margin * k * 0.85;
  for (const [x0, y0, x1, y1] of [[0, 0, f, 0], [cw, 0, cw - f, 0], [0, 0, 0, f], [0, ch, 0, ch - f]]) {
    const q = g.createLinearGradient(x0, y0, x1, y1);
    q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.5, 'rgba(0,0,0,.45)'); q.addColorStop(1, '#000');
    g.fillStyle = q; g.fillRect(0, 0, cw, ch);
  }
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
