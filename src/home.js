import { BUILDINGS } from './buildings.js';

const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const live = BUILDINGS.filter(b => b.href);
let ready = false, map = null;

const credit = b => (b.credit ? `<p class="credit"><a href="${b.source}" target="_blank" rel="noopener">Photo</a>: ${esc(b.credit)}, ${b.licenseUrl ? `<a href="${b.licenseUrl}" target="_blank" rel="noopener">${esc(b.license)}</a>` : esc(b.license)}</p>` : b.caption ? `<p class="credit">${esc(b.caption)}</p>` : '');
const image = (b, size = '') => `<img src="assets/buildings/${b.id}.jpg" alt="${esc(b.alt ?? b.name)}" width="720" height="540" ${size}>`;

export function openHome() {
  if (ready) { map?.resize(); return; }
  ready = true;
  $('feature').innerHTML = `<h2>Ready to explore</h2><div id="picks">${live.map(b => `<a class="pick" href="${b.href}">${image(b)}<span><b>${esc(b.name)}</b><small>${b.status ? `<i class="status">${b.status}</i> ` : ''}${b.note}</small></span></a>`).join('')}</div>`;
  $('grid').innerHTML = [...live, ...BUILDINGS.filter(b => !b.href)].map(b => `<article class="tile ${b.href ? 'live' : ''}">
    <div class="photo">${image(b, 'loading="lazy"')}${b.href ? '' : '<span class="soon">Coming soon</span>'}${b.status ? `<span class="soon status">${b.status}</span>` : ''}</div>
    <div class="body"><h2>${esc(b.name)}</h2><p>${b.address}</p>${b.href ? `<a class="go" href="${b.href}">Go to building</a>` : ''}${credit(b)}</div></article>`).join('');
  $('modes').addEventListener('click', e => { if (e.target.dataset.mode) show(e.target.dataset.mode); });
  // the bar floats over the catalogue: a wheel turned over it scrolls the page below
  $('home-bar').addEventListener('wheel', e => $('catalogue').scrollBy(0, e.deltaMode ? e.deltaY * 32 : e.deltaY), { passive: true });
  drawMap();
}

function show(mode) {
  const list = mode === 'list';
  for (const b of $('modes').children) b.setAttribute('aria-pressed', b.dataset.mode === mode);
  $('catalogue').hidden = !list; $('map').hidden = list; $('feature').hidden = list; $('area').hidden = list || !map;
  if (list) $('catalogue').focus({ preventScroll: true }); else map?.resize();      // so that the keyboard scrolls the list
}

async function drawMap() {
  let lib;
  try { lib = await import('../vendor/maplibre/maplibre-gl.mjs'); } catch (e) { console.error(e); return show('list'); }
  const lons = BUILDINGS.map(b => b.at[1]), lats = BUILDINGS.map(b => b.at[0]);
  const bounds = [[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]];
  const phone = innerWidth <= 900;
  // Opens on every building, so all the ones ready to explore are in view; the switch zooms in on downtown.
  const downtown = BUILDINGS.filter(b => b.at[1] < -81.675 && b.at[1] > -81.705);
  const box = [[Math.min(...downtown.map(b => b.at[1])), Math.min(...downtown.map(b => b.at[0]))], [Math.max(...downtown.map(b => b.at[1])), Math.max(...downtown.map(b => b.at[0]))]];
  const padding = phone ? { top: 150, bottom: 260, left: 40, right: 40 } : { top: 170, bottom: 90, left: 420, right: 90 };
  try {
    map = new lib.Map({
      container: 'map', style: 'https://tiles.openfreemap.org/styles/positron', bounds,
      fitBoundsOptions: { padding },
      minZoom: 10, maxZoom: 18, attributionControl: false, dragRotate: false, pitchWithRotate: false,
      maxBounds: [[bounds[0][0] - 0.12, bounds[0][1] - 0.09], [bounds[1][0] + 0.12, bounds[1][1] + 0.09]],
    });
  } catch (e) { console.error(e); return show('list'); }
  map.touchZoomRotate.disableRotation();
  map.scrollZoom.setWheelZoomRate(1 / 300);
  map.addControl(new lib.AttributionControl({ compact: true }), 'bottom-right');
  if (!phone) map.addControl(new lib.NavigationControl({ showCompass: false }), 'bottom-right');
  if (phone) $('home').style.setProperty('--feature', `${$('feature').offsetHeight + 18}px`);
  $('area').hidden = false;
  $('area').addEventListener('click', e => {
    if (!e.target.dataset.area) return;
    for (const x of $('area').querySelectorAll('button')) x.setAttribute('aria-pressed', x === e.target);
    map.fitBounds(e.target.dataset.area === 'all' ? bounds : box, { padding });
  });
  for (const b of BUILDINGS) {
    const el = document.createElement(b.href ? 'a' : 'div');
    el.className = `pin ${b.href ? 'live' : ''}`;
    if (b.href) { el.href = b.href; el.setAttribute('aria-label', `Go to ${b.name}`); } else { el.tabIndex = 0; el.setAttribute('role', 'img'); el.setAttribute('aria-label', `${b.name}, coming soon`); }
    el.innerHTML = `<span class="face">${image(b)}</span><span class="tag"><b>${esc(b.name)}</b>${b.href ? 'Go to building' : `${b.address}<i>Coming soon</i>`}</span>`;
    new lib.Marker({ element: el, anchor: 'center' }).setLngLat([b.at[1], b.at[0]]).addTo(map);
  }
}
