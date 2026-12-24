import { calc, controlledRent, marketRent, DEFAULTS, MIN_CRA, MIN_LIHTC } from './model.js';
import { mixAreas, unitArea, unitId, allowedTypes, joinUnits, trade, isHome, TYPES, HOMES as KEYS, WORK } from './layout.js';
import { layouts } from './furniture.js';
import superior from './superior.js';
import rockefeller from './rockefeller.js';
import warnerSwasey from './warner-swasey.js';
import richman from './richman.js';
import payne from './payne.js';
import oldRiver from './old-river.js';
import marion from './marion.js';
import broadway from './broadway.js';
import erieview from './erieview.js';
import east17th from './east-17th.js';
import columbus from './columbus.js';
import lorain from './lorain.js';
import vega from './vega.js';
import stoneBlock from './stone-block.js';
import schofield from './schofield.js';
import johnsonBlock from './johnson-block.js';
import liberty from './liberty.js';
import bloch from './bloch.js';
import rootMcbride from './root-mcbride.js';
import rose from './rose.js';
import superior1231 from './superior-1231.js';
import artcraft from './artcraft.js';
import unionTrust from './union-trust.js';
import huronNinth from './huron-ninth.js';
import landmark from './landmark.js';
import east40th from './east-40th.js';
import arcade from './arcade.js';
import mayCompany from './may-company.js';
import halle from './halle.js';
import blanket from './blanket.js';
import josephFeiss from './joseph-feiss.js';
import bingham from './bingham.js';
import westernReserve from './western-reserve.js';
import perryPayne from './perry-payne.js';
import park from './park.js';
import hoyt from './hoyt.js';
import caxton from './caxton.js';
import superiorBuilding from './superior-building.js';
import PARCELS from './parcels.js';
import { development, running, yearly, YEARS } from './breakdown.js';

export const SITES = Object.fromEntries([superior, rockefeller, warnerSwasey, richman, payne, oldRiver, superiorBuilding, caxton, hoyt, park, perryPayne, westernReserve, bingham, josephFeiss, blanket, halle, mayCompany, arcade, east40th, landmark, huronNinth, unionTrust, artcraft, marion, rose, superior1231, bloch, rootMcbride, johnsonBlock, liberty, stoneBlock, schofield, broadway, erieview, east17th, columbus, lorain, vega].map(b => [b.id, b]));
const PARCEL_NOTE = `<h3>The parcel view</h3>
<p>Parcel lines come from the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a> of the City of Cleveland and the Western Reserve Land Conservancy. Streets, parking lots and the buildings around come from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors through Overture Maps, December 2026. Heights are estimated where the map gives none, and tall buildings across the street are cut low so they do not hide the site. None of this replaces a land survey.</p>`;
const USES = ['mix', 'res', 'com'];

const $ = id => document.getElementById(id);
const nf = (x, d = 0) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const money = x => (x < 0 ? '−$' : '$') + nf(Math.abs(Math.round(x)));
const short = x => {
  const a = Math.abs(x), s = x < 0 ? '−$' : '$';
  return a >= 999500 ? `${s}${nf(a / 1e6, 2)}M` : a >= 1000 ? `${s}${nf(a / 1000)}K` : `${s}${nf(a)}`;
};
const pct = x => (x < 0 ? '−' : '') + nf(Math.abs(x * 100), 1) + '%';

let site = superior;
const solve = (mix, use) => site.layout.solve(mix, use);
const defaults = () => ({ ...DEFAULTS, ...site.finance.inputs, ...site.start.p });
const fresh = () => ({
  drawn: ['st', 'b1', 'b2', 'b3'].map(k => site.layout.projectMix[k]).join(),      // tells which drawing the saved changes belong to
  use: 'mix',
  mix: { mix: { ...site.layout.projectMix }, res: { ...site.layout.projectMix, ...site.residentialMix } },
  t: { cra: true, lihtc: false, lihtcRate: 9, fed: true, ohio: true, retail: true, ...site.start.t },
  p: defaults(), affBefore: null,
  changed: { mix: {}, res: {}, com: {} },     // units whose type was changed one by one: { '3-W1': 'of' }
  joined: { mix: [], res: [], com: [] },      // units joined into one: [['3-W1', '3-W2']]
  plans: { mix: {}, res: {}, com: {} },       // interior layout picked for a unit: { '3-W1': 2 }
});
const store = (version = 6) => `ready-to-issue:${site.id}:${version}${version > 5 && site.design ? `:${site.design}` : ''}`;
let group = [], adding = false, last = null;         // units picked with Shift, to be joined; last: the one before the view moved
let state, view = 0, scene = null, solution, result, selected = null;

function load() {
  const base = fresh();
  try {
    let s = JSON.parse(localStorage.getItem(store()));
    // Version 4 had another starting construction cost in each building.
    if (!s) {                                       // before the design options, a building had one saved state; its inputs still count
      s = JSON.parse(localStorage.getItem(store(5)));
      if (!s && (s = JSON.parse(localStorage.getItem(store(4))))) delete s.p?.hard;
      if (s && site.designs) delete s.drawn;
    }
    if (!s) return base;
    // Unit changes saved for an earlier drawing of the building do not fit the new one.
    if (s.drawn ? s.drawn !== base.drawn : site.redrawn || site.designs) s.mix = s.changed = s.plans = s.joined = null;
    const merged = {
      drawn: base.drawn,
      use: USES.includes(s.use) ? s.use : 'mix', affBefore: s.affBefore ?? null,
      mix: { mix: { ...base.mix.mix, ...s.mix?.mix }, res: { ...base.mix.res, ...s.mix?.res } },
      t: { ...base.t, ...s.t }, p: { ...base.p, ...s.p },
      changed: Object.fromEntries(USES.map(k => [k, { ...s.changed?.[k] }])), plans: Object.fromEntries(USES.map(k => [k, { ...s.plans?.[k] }])), joined: Object.fromEntries(USES.map(k => [k, s.joined?.[k] ?? []])),
    };
    return ['mix', 'res'].every(k => solve(merged.mix[k], k)) ? merged : base;
  } catch { return base; }
}
const designKey = id => `ready-to-issue:${id}:design`;
const save = () => { try { localStorage.setItem(store(), JSON.stringify(state)); if (site.designs) localStorage.setItem(designKey(site.id), site.design); } catch { /* private browsing */ } };

const residentialOnly = (s = state) => s.use === 'res';
const flags = s => ({ ...s.t, retail: s.t.retail && !residentialOnly(s), retailSpace: !residentialOnly(s) });
/** Floor layout for the current mix, with the changes made one by one applied on top: types, joined units and interiors. */
function arrange(s) {
  const base = solve(s.mix[s.use], s.use), changed = s.changed[s.use], plans = s.plans[s.use];
  const typed = x => { const t = changed[unitId(x)]; return t && t !== x.type && allowedTypes(x).includes(t) ? { ...x, was: x.type, type: t } : x; };
  let units = base.units.map(typed);
  for (const ids of s.joined[s.use]) {
    const parts = ids.map(id => units.find(x => unitId(x) === id)), one = parts.every(Boolean) && joinUnits(parts);
    if (one) units = [...units.filter(x => !parts.includes(x)), typed(one)];
  }
  return { ...base, units: units.map(x => ({ ...x, plan: plans[unitId(x)] ?? 0 })) };
}
const evaluate = s => calc(s.p, flags(s), mixAreas(arrange(s).units), site.finance);

/** Turns a switch on or off in a copy of the state, keeping the minimum share of controlled homes. */
function toggled(s, key, on) {
  const n = structuredClone(s);
  n.t[key] = on;
  const min = key === 'cra' ? MIN_CRA : key === 'lihtc' ? MIN_LIHTC : 0;
  if (on && min > n.p.aff) { if (key === 'lihtc') n.affBefore = n.p.aff; n.p.aff = min; }
  if (key === 'lihtc' && !on && n.affBefore !== null) { if (n.p.aff === MIN_LIHTC) n.p.aff = n.affBefore; n.affBefore = null; }
  if (key === 'fed' && !on) n.t.ohio = false;
  return n;
}

const SWITCHES = [
  ['retail', 'Ground-floor retail', r => `${short(r.commercial)} gross rent a year`],
  ['cra', 'Property tax abatement (CRA)', r => `${short(r.taxSaved)} a year`],
  ['lihtc', 'LIHTC', r => short(r.lihtc)],
  ['fed', 'Federal historic tax credit', r => short(r.fed)],
  ['ohio', 'Ohio historic tax credit', r => short(r.ohio)],
];
const INPUTS = [
  ['Market rent, $/SF per month', [['rst', 'Studio', 0.01], ['rb1', '1-bedroom', 0.01], ['rb2', '2-bedroom', 0.01], ['rb3', '3-bedroom', 0.01], ['rb4', '4-bedroom', 0.01]]],
  ['Affordable rent, $ per month', [['ast', 'Studio', 1], ['ab1', '1-bedroom', 1], ['ab2', '2-bedroom', 1], ['ab3', '3-bedroom', 1], ['ab4', '4-bedroom', 1]]],
  ['Development costs', [['price', 'Acquisition price ($)', 1000], ['close', 'Closing costs (% of acquisition)', 0.5, 100], ['hard', 'Hard costs ($/SF)', 1], ['cont', 'Contingency (% of hard costs and remediation)', 0.5, 100],
    ['design', 'Architecture and engineering (% of hard costs)', 0.5, 100], ['env', 'Environmental remediation ($/SF)', 0.5], ['legal', 'Legal and title ($/SF)', 0.1], ['permits', 'Permits and entitlements ($/SF)', 0.1],
    ['fin', 'Financing fees and interest ($/SF)', 0.5], ['hold', 'Insurance and taxes during construction ($/SF)', 0.5], ['mkt', 'Pre-opening marketing ($ per unit)', 100], ['suits', 'Litigation ($)', 10000],
    ['devfee', 'Developer fee (% of the other costs)', 0.5, 100], ['lfee', 'LIHTC transaction costs (% of the other costs)', 0.5, 100]], 'build'],
  ['Operating expenses (OPEX), per year', [['staff', 'Payroll and administration ($ per unit)', 50], ['repair', 'Repairs and maintenance ($ per unit)', 50], ['util', 'Common area utilities ($ per unit)', 50], ['ins', 'Insurance ($ per unit)', 50],
    ['reserve', 'Replacement reserves ($ per unit)', 50], ['lease', 'Marketing and leasing ($ per unit)', 50], ['mgmt', 'Management fee (% of EGI)', 0.5, 50], ['ptax', 'Real estate taxes before abatement ($/SF)', 0.01]], 'opex'],
  ['Retail, financing and returns', [['cr', 'Retail rent ($/SF per year)', 0.01], ['vac', 'Residential vacancy (%)', 1, 100], ['ltv', 'Maximum loan-to-value, LTV (%)', 0.5, 80],
    ['lihtcPrice', 'LIHTC equity price ($ per $1 of credit)', 0.001, 1.5], ['grant', 'Grants ($)', 100000], ['goal', 'Target IRR and discount rate (%)', 0.5, 50]]],
  ['Offices', [['or', 'Rent ($/SF per year)', 0.01], ['ovac', 'Vacancy (%)', 1, 100], ['oex', 'Operating expenses ($/SF per year)', 0.5], ['ocap', 'Exit cap rate (%)', 0.1, 50]]],
];

function buildControls() {
  $('steppers').innerHTML = KEYS.map(k => `<div class="step"><i class="dot" style="background:var(--${k})"></i>
    <label for="n-${k}"><b>${TYPES[k].name}</b><small id="sf-${k}"></small></label>
    <div class="count"><button type="button" data-k="${k}" data-d="-1" aria-label="Fewer: ${TYPES[k].name}">−</button>
    <input id="n-${k}" type="number" inputmode="numeric" min="0" data-k="${k}">
    <button type="button" data-k="${k}" data-d="1" aria-label="More: ${TYPES[k].name}">+</button></div></div>`).join('');
  $('switches').innerHTML = SWITCHES.map(([k, name]) => `<div class="row" id="r-${k}"><label for="s-${k}"><b>${name}</b><small class="fx" id="fx-${k}"></small></label>
    <div class="side">${k === 'lihtc' ? `<div class="seg" id="rate" role="group" aria-label="LIHTC type"><button type="button" data-rate="4">4%</button><button type="button" data-rate="9">9%</button></div>` : ''}
    <input class="sw" type="checkbox" role="switch" id="s-${k}" data-s="${k}"></div></div>`).join('');
  $('inputs').innerHTML = INPUTS.map(([title, list, id]) => `<fieldset ${id ? `id="f-${id}"` : ''}><legend>${title}</legend><div class="fields">${list.map(([k, l, step, max]) =>
    `<label for="i-${k}">${l}<input id="i-${k}" data-i="${k}" type="text" inputmode="decimal" autocomplete="off" ${max ? `data-max="${max}"` : ''} data-step="${step}"></label>`).join('')}</div>${id === 'build' ? '<p class="note" id="cost-note"></p>' : id === 'opex' ? '<p class="note">Yearly amounts in 2027 prices. They grow 3% a year.</p>' : ''}</fieldset>`).join('');

  $('benefits').innerHTML = SWITCHES.filter(([k]) => k !== 'retail').map(([k, name]) => `<div class="row"><label for="b-${k}"><b>${name}</b><small id="bx-${k}"></small></label><input class="sw" type="checkbox" role="switch" id="b-${k}" data-s="${k}"></div>`).join('')
    + '<div class="row sum"><b>Cost net of tax credits</b><b id="after"></b></div>';
  $('steppers').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) setMix(b.dataset.k, current()[b.dataset.k] + +b.dataset.d); });
  $('steppers').addEventListener('change', e => { if (e.target.matches('input')) setMix(e.target.dataset.k, Math.max(0, Math.floor(+e.target.value) || 0)); });
  $('mix-reset').addEventListener('click', () => { if (state.use !== 'com') state.mix[state.use] = fresh().mix[state.use]; state.changed[state.use] = {}; state.plans[state.use] = {}; state.joined[state.use] = []; update(true); });
  $('designs').addEventListener('click', e => { const b = e.target.closest('[data-design]'); if (b) setDesign(b.dataset.design).then(() => $('designs').querySelector('[aria-pressed=true]')?.focus({ preventScroll: true })); });
  $('card').addEventListener('click', e => {
    if ('join' in e.target.dataset) return join();
    if (!selected) return;
    if ('split' in e.target.dataset) return splitUp(selected);
    if ('more' in e.target.dataset) { adding = true; e.target.outerHTML = '<span>Now click a unit next to it.</span>'; return; }
    const { type, plan, all } = e.target.dataset; if (type) setType(selected, type); else if (plan) setPlan(selected, +plan); else if (all) setPlan(selected, selected.plan, true); });
  for (const box of ['switches', 'benefits']) $(box).addEventListener('change', e => { if (e.target.dataset.s) { state = toggled(state, e.target.dataset.s, e.target.checked); update(e.target.dataset.s === 'retail'); } });
  $('rate').addEventListener('click', e => {
    if (!e.target.dataset.rate) return;
    state.t.lihtcRate = +e.target.dataset.rate; if (!state.t.lihtc) state = toggled(state, 'lihtc', true); update();
  });
  $('use').addEventListener('click', e => { if (e.target.dataset.use && e.target.dataset.use !== state.use) { state.use = e.target.dataset.use; update(true); } });
  $('aff').addEventListener('input', e => { state.p.aff = +e.target.value; state.affBefore = null; update(); });
  $('inputs').addEventListener('submit', e => e.preventDefault());
  $('inputs').addEventListener('input', e => {
    const { i: k, max } = e.target.dataset, v = parseAmount(e.target.value);
    if (!Number.isFinite(v) || v < 0 || (max && v > +max)) return;
    state.p[k] = v; update();
  });
  $('inputs').addEventListener('keydown', e => {
    const { i: k, max, step } = e.target.dataset, d = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (!k || !d) return;
    e.preventDefault();
    state.p[k] = Math.min(max ? +max : Infinity, Math.max(0, +(state.p[k] + d * step).toFixed(2)));
    update(); fillInputs();
  });
  $('inputs').addEventListener('focusout', fillInputs);
  $('inputs-reset').addEventListener('click', () => { state.p = { ...defaults(), aff: state.p.aff }; update(); fillInputs(); });
  $('views').addEventListener('click', e => { if (e.target.dataset.view) setView(+e.target.dataset.view); });
  $('views').addEventListener('change', e => { if (e.target.value) setView(+e.target.value); });
  $('legend').addEventListener('click', e => { if (e.target.id === 'by-type') { byType = !byType; scene?.repaint(); renderLegend(); $('by-type').focus(); } });
  const tabs = [...$('tabs').children];
  const open = tab => tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $(t.getAttribute('aria-controls')).hidden = !on;
  });
  $('tabs').addEventListener('click', e => { if (tabs.includes(e.target)) open(e.target); });
  $('tabs').addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { const n = tabs[(tabs.indexOf(e.target) + d + tabs.length) % tabs.length]; open(n); n.focus(); }
  });
  $('p-f').addEventListener('click', e => { if (e.target.dataset.edit) { open($('t-p')); $('f-' + e.target.dataset.edit).scrollIntoView({ block: 'start' }); } });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeCard(); });
}
/** Reads 250.5, 250,5 and 1,092,000. */
const parseAmount = text => { const s = text.replace(/[$%\s]/g, ''); return s ? +(/^\d+,\d{1,2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '')) : NaN; };
const fillInputs = () => { for (const i of document.querySelectorAll('[data-i]')) i.value = state.p[i.dataset.i]; };
const current = () => Object.fromEntries(KEYS.map(k => [k, solution.units.filter(x => x.type === k).length]));
const flexible = () => solution.units.filter(x => x.flex);      // ground-floor spaces that switch between shop and home
const same = (a, b) => KEYS.every(k => a[k] === b[k]);

function setMix(k, n) {
  // The counts show every home; the ones in flexible spaces are set by clicking them, so they stay out of the search and are kept.
  const flex = flexible(), now = current(), kept = Object.fromEntries(Object.entries(state.changed[state.use]).filter(([id]) => flex.some(x => unitId(x) === id)));
  for (const x of flex) if (isHome(x)) { now[x.type]--; if (x.type === k) n--; }
  const { mix, removed, full } = trade(m => solve(m, state.use), now, k, Math.max(0, n)), count = (x, type) => `${x} ${TYPES[type].name.toLowerCase()}${x > 1 ? 's' : ''}`;
  if (!full) { state.mix[state.use] = mix; state.changed[state.use] = kept; state.plans[state.use] = {}; state.joined[state.use] = []; }
  update(true);
  const gone = Object.entries(removed).map(([type, x]) => count(x, type));
  $('mix-note').textContent = full || mix[k] < n ? `No more room for ${TYPES[k].name.toLowerCase()}s.` : gone.length ? `Made room by removing ${gone.join(' and ')}.` : '';
}

function setView(v) {
  view = v; closeCard();
  markView();
  scene?.setView(v);
  renderLegend();
}

function buildViews() {
  const n = site.levels.length, few = n <= 6, level = i => i + 2;
  $('views').innerHTML = `<button type="button" data-view="-1">Parcel</button><button type="button" data-view="0">Exterior</button><button type="button" data-view="1">Ground</button>${few
    ? Array.from({ length: n - 1 }, (_, i) => `<button type="button" data-view="${level(i)}" aria-label="Level ${level(i)}">${level(i)}</button>`).join('')
    : `<select id="level" aria-label="Level"><option value="" disabled>Level</option>${Array.from({ length: n - 1 }, (_, i) => `<option value="${level(i)}">Level ${level(i)}</option>`).join('')}</select>`}`;
}
function markView() {
  for (const b of $('views').querySelectorAll('button')) b.setAttribute('aria-pressed', +b.dataset.view === view);
  const pick = $('level');
  if (pick) { pick.value = view > 1 ? view : ''; pick.classList.toggle('on', view > 1); }
}

function update(redraw, keep) {
  solution = arrange(state);
  result = evaluate(state);
  if (redraw) { if (!keep) closeCard(); scene?.setUnits(solution); }
  render(); save();
}

function render() {
  const mix = current(), areas = mixAreas(solution.units), r = result;
  const com = state.use === 'com', work = solution.units.filter(x => x.floor > 1 && !isHome(x)).reduce((s, x) => s + unitArea(x), 0);
  $('total').textContent = com ? nf(work) : r.n;
  $('total-unit').textContent = com ? 'SF upstairs' : r.n === 1 ? 'residential unit' : 'residential units';
  $('mix').classList.toggle('commercial', com); $('mix-h').textContent = com ? 'Commercial space' : 'Unit mix';
  $('steppers').hidden = com;
  $('work').textContent = !com && r.offices + r.shops ? WORK.filter(k => areas[k].n).map(k => `${areas[k].n} ${k === 'of' ? 'office' : 'shop'}${areas[k].n > 1 ? 's' : ''}, ${nf(areas[k].n * areas[k].sf)} SF`).join(' · ') : '';
  for (const k of KEYS) {
    if (document.activeElement !== $('n-' + k) || +$('n-' + k).value !== mix[k]) $('n-' + k).value = mix[k];
    $('sf-' + k).textContent = mix[k] ? `${nf(areas[k].sf)} SF average` : 'none';
    const [minus, plus] = document.querySelectorAll(`#steppers [data-k="${k}"][data-d]`);
    minus.disabled = !mix[k]; plus.disabled = com;
  }
  const changes = solution.units.filter(x => x.was || x.parts).length;
  $('mix-note').textContent = '';
  $('mix-reset').hidden = !changes && !solution.units.some(x => x.plan) && (com || same(state.mix[state.use], fresh().mix[state.use]));

  $('irr').textContent = r.irr === null ? 'No return' : pct(r.irr);
  $('irr').style.fontSize = r.irr === null ? '34px' : '';
  const gap = r.npv;
  $('goal').textContent = `NPV at a ${nf(state.p.goal, 1)}% discount rate: ${short(gap)}`;
  for (const b of $('use').children) b.setAttribute('aria-pressed', b.dataset.use === state.use);
  for (const [k, , value] of SWITCHES) {
    const off = evaluate(toggled(state, k, false)), on = evaluate(toggled(state, k, true));
    const homeless = !r.n && (k === 'cra' || k === 'lihtc'), active = k === 'retail' ? flags(state).retail : state.t[k] && !homeless, input = $('s-' + k);
    input.checked = active;
    input.disabled = homeless || (k === 'retail' && residentialOnly()) || (k === 'ohio' && !state.t.fed);
    const twin = $('b-' + k); if (twin) { twin.checked = input.checked; twin.disabled = input.disabled; }
    $('r-' + k).classList.toggle('off', !active);
    const diff = on.irr !== null && off.irr !== null ? (on.irr - off.irr) * 100 : null;
    const effect = diff === null ? '' : `, ${diff < 0 ? '−' : '+'}${nf(Math.abs(diff), 1)} pts`;
    $('fx-' + k).textContent = homeless ? 'Needs residential units' : k === 'retail' && residentialOnly() ? 'Not applicable' : k === 'ohio' && !state.t.fed ? 'Needs the federal credit' : value(on) + effect;
  }
  for (const b of $('rate').children) b.setAttribute('aria-pressed', +b.dataset.rate === state.t.lihtcRate);
  $('aff').value = state.p.aff; $('aff-out').textContent = r.n ? `${state.p.aff}%, ${nf(r.n * state.p.aff / 100)} units` : 'No units';
  $('aff').disabled = !r.n;
  const rules = [];
  if (!r.n) rules.push('Without residential units, the tax abatement and LIHTC do not apply. The historic tax credits still do.');
  if (r.n && state.t.cra && !r.cra) rules.push(`The tax abatement is not counted: it requires ${MIN_CRA}% affordable units.`);
  if (r.n && state.t.lihtc && !r.lihtcOn) rules.push(`LIHTC is not counted: it requires ${MIN_LIHTC}% affordable units.`);
  if (state.t.fed && !r.passes) rules.push('The historic tax credits are not counted: qualified rehabilitation costs must exceed the acquisition price.');
  if (state.t.lihtc && r.lihtcOn) rules.push(state.t.lihtcRate === 9 ? 'The 9% LIHTC is awarded competitively.' : 'The 4% LIHTC needs tax-exempt bond financing.');
  $('rule').textContent = $('rule-c').textContent = rules.join(' ');

  renderDesigns();

  $('metrics').innerHTML = [
    ['Total development cost', short(r.cost)], ['Equity multiple', r.multiple ? nf(r.multiple, 2) + 'x' : 'n/a'],
    ['NOI, 2030', short(r.noi)], ['Annual debt service', short(r.debt)],
    ['Yield on cost, net of credits', pct(r.yoc)], ['Gross sale price, 2039', short(r.sale)],
  ].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  renderFlow(r); renderCosts(r);
  const parts = [['Equity, net of tax credits', r.equity, '#0071e3'], ['Federal historic tax credit', r.fed, '#5e5ce6'], ['Ohio historic tax credit', r.ohio, '#b8765c'], ['LIHTC', r.lihtc, '#1f8a5b'], ['Grants', state.p.grant, '#c79400'], ['Permanent loan', r.loan, '#a1a1a8']].filter(p => p[1] > 0);
  $('stack').innerHTML = `<div class="bars" aria-hidden="true">${parts.map(p => `<i style="flex:${p[1]};background:${p[2]}"></i>`).join('')}</div>
    <ul class="keys">${parts.map(p => `<li><i class="dot" style="background:${p[2]}"></i><span>${p[0]}</span><span>${short(p[1])}</span></li>`).join('')}</ul>`;
  renderLegend();
}

const FLOWS = [['put', 'Equity invested', '#d9602b'], ['rent', 'Cash flow after debt service', '#0071e3'], ['credit', 'Tax credit proceeds', '#a77bf0'], ['sale', 'Net sale proceeds, after loan payoff', '#178a55']];
let byType = false;                                  // color the floors by type instead of showing the finishes
let year = 12;                                       // the year picked in the chart
/** What the investor puts in, receives and keeps, then the same money year by year. */
function renderFlow(r) {
  const sum = k => r.flows.reduce((s, f) => s + f[k], 0), kinds = FLOWS.filter(([k]) => sum(k) > 0), gain = r.profit >= 0;
  $('profit').innerHTML = `<div><dt>Equity</dt><dd>${short(r.putIn)}</dd></div><span aria-hidden="true">→</span>
    <div><dt>Total received</dt><dd>${short(r.received)}</dd></div><span aria-hidden="true">=</span>
    <div class="${gain ? 'gain' : 'loss'}"><dt>${gain ? 'Total profit' : 'Total loss'}</dt><dd>${short(Math.abs(r.profit))}</dd></div>`;
  $('totals').innerHTML = kinds.map(([k, name, color]) => `<li><i class="dot" style="background:${color}"></i><span>${k === 'credit' && state.p.grant ? 'Tax credit proceeds and grants' : name}</span><span>${k === 'put' ? '−' : '+'}${short(sum(k))}</span></li>`).join('')
    + `<li class="sum"><span>${gain ? 'Total profit' : 'Total loss'} before income tax</span><span>${short(r.profit)}</span></li>`;

  let kept = 0; const back = r.cash.findIndex((x, i) => { kept += x; return i > 2 && kept >= 0; });
  $('payback').textContent = back < 0 ? 'The equity is not paid back by 2039, so there is no profit.'
    : `Payback in ${2027 + back}${back === 12 ? ', with the sale' : ''}. Until then, the cash received returns the equity invested. What comes after is profit.`;

  const W = 324, H = 170, top = 10, left = 34, hi = Math.max(0, ...r.cash), lo = Math.min(0, ...r.cash), span = hi - lo || 1;
  const step = [1, 2, 5].flatMap(m => [1e4, 1e5, 1e6, 1e7].map(e => m * e)).sort((a, b) => a - b).find(s => span / s <= 5) ?? span;
  const k = (H - top) / span, zero = top + hi * k, bw = (W - left) / 13, thick = 15, ticks = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi; t += step) ticks.push(t);
  const tick = t => (t === 0 ? '$0' : `${t < 0 ? '−' : ''}$${step >= 1e6 ? nf(Math.abs(t) / 1e6) + 'M' : nf(Math.abs(t) / 1e3) + 'K'}`);
  const column = (f, i) => {
    let at = zero; const x = left + i * bw + (bw - thick) / 2, live = FLOWS.filter(([key]) => f[key] > 0);
    return live.map(([key, , color], j) => {
      const h = Math.max(1, f[key] * k), y = key === 'put' ? zero : at - h, last = j === live.length - 1, q = last ? Math.min(4, h) : 0;
      at -= h;
      const gap = !last && h > 4 ? 2 : 0, b = y + h, t = y + gap;   // rounded only at the far end
      return `<path fill="${color}" d="${key === 'put' ? `M${x} ${y}h${thick}v${h - q}q0 ${q} ${-q} ${q}h${2 * q - thick}q${-q} 0 ${-q} ${-q}z`
        : `M${x} ${b}v${-(b - t - q)}q0 ${-q} ${q} ${-q}h${thick - 2 * q}q${q} 0 ${q} ${q}v${b - t - q}z`}"/>`;
    }).join('');
  };
  $('flow').innerHTML = `<p class="tip" id="tip" role="status"></p><svg viewBox="0 0 ${W} ${H + 20}" role="group" aria-label="Money in and out by year, 2027 to 2039">
    ${ticks.map(t => `<line x1="${left}" x2="${W}" y1="${zero - t * k}" y2="${zero - t * k}" stroke="${t ? '#e6e6ea' : '#8e8e96'}"/><text x="${left - 5}" y="${zero - t * k + 3.5}" text-anchor="end">${tick(t)}</text>`).join('')}
    ${r.flows.map((f, i) => `<g tabindex="0" role="button" data-y="${i}" aria-label="${sayYear(r, i)}"><rect class="band" x="${left + i * bw}" y="0" width="${bw}" height="${H + 20}" rx="6"/>${column(f, i)}</g>`).join('')}
    ${[0, 3, 6, 9, 12].map(i => `<text x="${left + i * bw + bw / 2}" y="${H + 14}" text-anchor="middle">${2027 + i}</text>`).join('')}</svg>`;
  const pick = i => {
    year = i; $('tip').textContent = sayYear(r, i);
    for (const g of $('flow').querySelectorAll('g')) g.classList.toggle('on', +g.dataset.y === i);
  };
  pick(year);
  for (const g of $('flow').querySelectorAll('g')) for (const ev of ['pointerenter', 'focus', 'click']) g.addEventListener(ev, () => pick(+g.dataset.y));
  $('years').innerHTML = `<tr><th>Year</th><th>Equity invested</th><th>Received</th></tr>${r.flows.map((f, i) => `<tr><td>${2027 + i}</td><td>${f.put ? short(f.put) : ''}</td><td>${f.put ? '' : short(r.cash[i])}</td></tr>`).join('')}
    <tr><th>Total</th><th>${short(r.putIn)}</th><th>${short(r.received)}</th></tr>`;
}
function sayYear(r, i) {
  const f = r.flows[i], from = [['rent', 'cash flow after debt service'], ['credit', state.p.grant ? 'tax credits and grants' : 'tax credits'], ['sale', 'the sale']].filter(([k]) => f[k] > 0);
  if (f.put) return `${2027 + i}: ${short(f.put)} invested.`;
  return `${2027 + i}: ${short(r.cash[i])} received${from.length > 1 ? `: ${from.map(([k, n]) => `${short(f[k])} from ${n}`).join(', ')}` : from.length ? ` from ${from[0][1]}` : ''}.`;
}

function renderLegend() {
  const here = solution.units.filter(x => x.floor === view), items = [];
  if (view < 0) {
    const { sf, parking, near } = PARCELS[site.id], item = (color, text) => `<span><i class="dot" style="background:${color}"></i>${text}</span>`;
    $('legend').innerHTML = (sf ? item('#0071e3', `Parcel: ${nf(sf)} SF`) : '') + (parking.length ? item('#a9adb5', 'Parking lots') : '') + (near.some(b => b.own) ? item('#c4a797', 'Rest of the complex') : '') + '<span>© OpenStreetMap</span>';
    return;
  }
  if (!view) { $('legend').innerHTML = '<span>Click a floor to go inside. Drag to rotate.</span>'; return; }
  for (const k of [...KEYS, ...WORK]) { const n = here.filter(x => x.type === k).length; if (n) items.push([k, `${TYPES[k].name}: ${n}`]); }
  if (view === 1 && !residentialOnly()) items.push([state.t.retail ? 'retail' : 'support', state.t.retail ? 'Shops' : 'Empty shops']);
  items.push(['support', 'Support rooms'], ['stair', 'Stairs and elevators']);
  $('legend').innerHTML = `<button type="button" id="by-type" aria-pressed="${byType}">Colors by type</button>` + items.map(([c, l]) => `<span>${byType ? `<i class="dot" style="background:var(--${c})"></i>` : ''}${l}</span>`).join('') + (site.size[0] > 300 ? '<span>Zoom in to see each unit</span>' : '');
}

/** The Costs tab: what it takes to build, when it is paid, and what it takes to run. */
function renderCosts(r) {
  const { sf } = site.finance, dev = development(r), run = running(r), per = r.n || null;
  const sums = list => list.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  const bars = (list, whole) => { const top = Math.max(...list.map(x => x.total)); return list.map(x => `<li><span>${x.name}</span><b>${short(x.total)}</b><small>${pct(x.total / whole)}</small><i style="width:${x.total / top * 100}%"></i></li>`).join(''); };
  $('dev-sum').innerHTML = sums([['Total', short(r.cost)], ['Per SF', money(r.cost / sf)], per ? ['Per unit', short(r.cost / per)] : ['Hard costs', pct(r.parts.construction / r.cost)]]);
  const { hard } = state.p, start = site.finance.inputs.hard;
  $('cost-note').textContent = $('cost-why').textContent = `Hard costs are at $${nf(hard, hard % 1 ? 2 : 0)} per SF. ${hard === start ? 'Every building starts at this value.' : `You changed it from $${start}.`} ${site.cost}`;
  $('dev').innerHTML = bars([...dev].sort((a, b) => b.total - a.total), r.cost);
  const credits = r.fed + r.ohio + r.lihtc;
  for (const el of document.querySelectorAll('[data-live]')) el.innerHTML = [['IRR', r.irr === null ? 'None' : pct(r.irr)], ['Total cost', short(r.cost)], ['OPEX', short(run.total)], ['NOI', short(run.noi)]].map(([a, b]) => `<span>${a}<b>${b}</b></span>`).join('');
  const off = k => (state.t[k] ? 'On, but not counted' : 'Off');
  $('bx-fed').textContent = r.fed ? `−${short(r.fed)} of development cost` : off('fed');
  $('bx-ohio').textContent = r.ohio ? `−${short(r.ohio)} of development cost` : off('ohio');
  $('bx-lihtc').textContent = r.lihtc ? `−${short(r.lihtc)}, and +${short(r.parts.lihtc)} in transaction costs` : off('lihtc');
  $('bx-cra').textContent = r.cra ? `−${short(r.running.taxFull - r.running.tax)} of real estate taxes in 2030` : off('cra');
  $('after').textContent = short(r.cost - credits);
  const phase = ['Pre-development', 'Acquisition and most of construction', 'Rest of construction and lease-up'];
  $('phases').innerHTML = bars(YEARS.map((y, i) => ({ name: `${y}: ${phase[i]}`, total: dev.reduce((s, x) => s + x.years[i], 0) })), r.cost);
  $('dev-years').innerHTML = `<tr><th>Cost</th>${YEARS.map(y => `<th>${y}</th>`).join('')}</tr>${dev.map(x => `<tr><td>${x.name}</td>${x.years.map(v => `<td>${v > 0.5 ? short(v) : ''}</td>`).join('')}</tr>`).join('')}
    <tr><th>Total</th>${YEARS.map((_, i) => `<th>${short(dev.reduce((s, x) => s + x.years[i], 0))}</th>`).join('')}</tr>`;
  $('run-sum').innerHTML = sums([['EGI', short(run.income)], ['OPEX', short(run.total)], ['NOI', short(run.noi)]]);
  $('run').innerHTML = bars([...run.costs].sort((a, b) => b.total - a.total), run.total);
  $('run-note').innerHTML = `EGI, effective gross income, is rent after vacancy and credit loss. NOI, net operating income, is EGI minus OPEX, here after replacement reserves. Debt service takes ${short(r.debt)} a year, and the rest is cash flow before income tax. ${per && r.offices + r.shops < 0.1 * r.net
    ? `OPEX is ${money(run.total / per)} per unit${r.cra ? ', with the tax abatement on' : ''}. A US survey found <a href="https://www.irem.org/file%20library/globalnavigation/learning/tools/irem-income-expense-iq-national-summary-24.pdf">$7,981 per unit in 2024</a>.` : ''}`;
  $('run-years').innerHTML = `<tr><th>Year</th><th>EGI</th><th>OPEX</th><th>NOI</th><th>Debt service</th><th>Cash flow</th></tr>${yearly(r).map(y => `<tr><td>${y.year}</td><td>${short(y.income)}</td><td>${short(y.costs)}</td><td>${short(y.noi)}</td><td>${short(y.debt)}</td><td>${short(y.noi - y.debt)}</td></tr>`).join('')}`;
}

const floorName = v => (v === 1 ? 'ground floor' : `level ${v}`);
function closeCard() { $('card').hidden = true; adding = false; if (selected || group.length) { selected = null; group = []; scene?.select(); } }
function showCard(html, x, y, tiny) {
  const c = $('card');
  c.innerHTML = html; c.classList.toggle('tiny', !!tiny); c.classList.remove('edit'); c.hidden = false;
  const b = c.getBoundingClientRect();
  c.style.left = Math.max(10, Math.min(innerWidth - b.width - 10, x + 16)) + 'px';
  c.style.top = Math.max(10, Math.min(innerHeight - b.height - 10, y + 16)) + 'px';
}
let cardAt = [0, 0];
function unitCard() {
  const unit = selected, a = unitArea(unit), t = unit.type, ok = allowedTypes(unit), w = unit.wing ? null : site.sideWindows?.(unit) ?? null, home = isHome(unit);
  const warn = home && t !== 'st' && w !== null && unit.floor > 1 && w < 2
    ? `<p>${w ? 'It has one window' : 'It has no window'}, so a separate bedroom would need another one.</p>` : '';
  const plans = layouts(unit), now = Math.min(unit.plan, plans.length - 1), others = solution.units.filter(x => x.type === t && x !== unit && layouts(x).some(l => l.name === plans[now].name));
  const button = k => `<button type="button" data-type="${k}" aria-pressed="${k === t}" ${ok.includes(k) || k === t ? '' : 'disabled title="The size does not fit"'} aria-label="${TYPES[k].name}">${TYPES[k].name.replace('-bedroom', ' bed')}</button>`;
  showCard(`<b>${home ? 'Home' : TYPES[t].name} ${unit.tag.replace(/\+/g, ' + ')}, ${floorName(unit.floor)}</b>
    <div class="seg full" role="group" aria-label="Type">${KEYS.map(button).join('')}</div>
    <div class="seg full" role="group" aria-label="Commercial">${WORK.map(button).join('')}</div>
    ${plans.length > 1 ? `<div class="plans"><span>Layout</span><div class="seg" role="group" aria-label="Interior layout">${plans.map((l, i) => `<button type="button" data-plan="${i}" aria-pressed="${i === now}" aria-label="${l.name}" title="${l.name}">${i + 1}</button>`).join('')}</div></div>
    <p class="plan">${plans[now].name}.${others.length ? ` <button type="button" class="link" data-all="1">Use in every ${TYPES[t].name.toLowerCase()} it fits</button>` : ''}</p>` : ''}
    <div><span>Area</span><span>${nf(a)} SF, ${nf(a * 0.092903)} m²</span></div>
    ${home ? `<div><span>Market rent</span><span>${money(marketRent(state.p, t, a))} a month</span></div>
    <div><span>Affordable rent</span><span>${money(controlledRent(state.p, flags(state), t, a))} a month</span></div>${warn}`
    : `<div><span>Rent</span><span>${money(a * (t === 'of' ? state.p.or : state.p.cr) / 12)} a month</span></div>
    <div><span>Vacancy</span><span>${t === 'of' ? nf(state.p.ovac) : 10}%</span></div>${unit.floor > 1 ? '<p>Next to homes, it needs fire-rated walls and the right zoning.</p>' : ''}`}
    <p class="join"><button type="button" class="link" data-more>Join with another unit</button>${unit.parts ? `<button type="button" class="link" data-split>Split into ${unit.parts.length} units</button>` : ''}</p>`, ...cardAt);
  $('card').classList.add('edit');
}
function setType(unit, type) {
  const id = unitId(unit), changed = { ...state.changed[state.use] }, original = unit.was ?? unit.type;
  if (original === type) delete changed[id]; else changed[id] = type;
  const plans = { ...state.plans[state.use] }; delete plans[id]; state.plans[state.use] = plans;
  state.changed[state.use] = changed;
  update(true, true);
  selected = solution.units.find(x => unitId(x) === id);
  scene.select(selected); unitCard();
  $('card').querySelector(`[data-type="${type}"]`).focus({ preventScroll: true });
}

/** Picks an interior layout for one unit, or for every unit of its type that has it. */
function setPlan(unit, plan, everywhere) {
  const id = unitId(unit), name = layouts(unit)[plan].name, plans = { ...state.plans[state.use] };
  for (const x of everywhere ? solution.units.filter(y => y.type === unit.type) : [unit]) {
    const i = layouts(x).findIndex(l => l.name === name);
    if (i > 0) plans[unitId(x)] = i; else if (i === 0) delete plans[unitId(x)];
  }
  state.plans[state.use] = plans;
  update(true, true);
  selected = solution.units.find(x => unitId(x) === id);
  scene.select(selected); unitCard();
  $('card').querySelector(`[data-plan="${plan}"]`)?.focus({ preventScroll: true });
}

/** Card for several units picked with Shift. */
function groupCard() {
  const one = joinUnits(group.flatMap(u => u.parts ?? [u])), a = group.reduce((s, u) => s + unitArea(u), 0);
  showCard(`<b>${group.length} units, ${floorName(group[0].floor)}</b><div><span>Together</span><span>${nf(a)} SF, ${nf(a * 0.092903)} m²</span></div>
    ${one ? `<div><span>Becomes</span><span>${TYPES[one.type].name}</span></div><button type="button" class="wide" data-join>Join into one unit</button>`
    : '<p>These cannot be joined. They need to share a wall, in a row or around a corner.</p>'}`, ...cardAt);
  $('card').classList.add('edit');
}
function showUnit(id) {
  selected = solution.units.find(x => unitId(x) === id);
  scene.select(selected); unitCard();
}
function join() {
  const one = joinUnits(group.flatMap(u => u.parts ?? [u]));
  if (!one) return;
  const ids = one.parts.map(unitId), id = unitId(one), use = state.use;
  state.joined[use] = [...state.joined[use].filter(g => !g.some(x => ids.includes(x))), ids];
  delete state.changed[use][id]; delete state.plans[use][id];
  group = []; update(true, true); showUnit(id);
}
function splitUp(unit) {
  const ids = unit.parts.map(unitId), id = unitId(unit), use = state.use;
  state.joined[use] = state.joined[use].filter(g => !g.some(x => ids.includes(x)));
  delete state.changed[use][id]; delete state.plans[use][id];
  update(true, true); showUnit(ids[0]);
}

function onPick(h, x, y, shift) {
  const before = selected ?? last;
  last = null;
  if (h?.unit && (shift || adding)) {
    const list = group.length ? group : solution.units.includes(before) && before.floor === h.unit.floor ? [before] : [], more = adding;
    closeCard(); adding = more; cardAt = [x, y];
    const next = list.includes(h.unit) ? list.filter(u => u !== h.unit) : [...list, h.unit];
    if (!next.length) return;
    if (next.length === 1) { selected = next[0]; scene.select(selected); return unitCard(); }
    group = next; scene.select(...group);
    return groupCard();
  }
  closeCard();
  if (!h) return;
  if (h.floor && !h.unit) return setView(h.floor);
  if (h.unit) {
    selected = h.unit; scene.select(h.unit); cardAt = [x, y];
    return unitCard();
  }
  label(h, x, y);
}
function label(h, x, y) {
  const s = h.space, store = s?.kind === 'retail';
  const name = h.free ? 'Free space' : store && residentialOnly() ? 'Common area' : s.name + (store && !state.t.retail ? ', empty' : '');
  showCard(name, x, y, true);
}
function onHover(h, x, y) {
  if (selected || group.length) return;
  if (!h) { $('card').hidden = true; return; }
  if (h.unit) showCard(`${TYPES[h.unit.type].name}, ${nf(unitArea(h.unit))} SF`, x, y, true);
  else if (h.floor) showCard(`Go to ${floorName(h.floor)}`, x, y, true);
  else label(h, x, y);
}

function insets() {
  if (innerWidth <= 900) return { left: 0, right: 0, top: $('top').offsetHeight + 16, bottom: 12 };
  return { left: $('mix').offsetWidth + 30, right: $('returns').offsetWidth + 30, top: 90, bottom: 60 };
}

/** The design option last used for a building, or its first one. */
function chosen(id) {
  const first = SITES[id];
  try { const key = localStorage.getItem(designKey(id)); return first.designs?.find(d => d.key === key)?.site ?? first; } catch { return first; }
}
/** Switches to another design of the same building. Inputs, tax benefits and use carry over; each design keeps its own homes. */
async function setDesign(key) {
  const next = site.designs.find(d => d.key === key), { p, t, use, affBefore } = state;
  if (!next || key === site.design) return;
  save(); closeCard();
  site = next.site;
  state = Object.assign(load(), { p, t, use, affBefore });
  group = []; last = null;
  if (scene) await scene.load(site);
  if (site !== next.site) return;                    // another one was picked meanwhile
  update(true);
  scene?.setView(view, true);
}
const returnsNow = new Map();                        // homes and return of the designs that are not open, for the current inputs
function renderDesigns() {
  const list = site.designs, key = JSON.stringify([site.id, state.p, state.t, state.use]);
  $('designs').hidden = !list;
  if (!list) return;
  if (returnsNow.key !== key) { returnsNow.clear(); returnsNow.key = key; }
  const facts = d => {
    if (d.key === site.design) return result;
    if (!returnsNow.has(d.key)) {
      const other = d.site, start = state.use === 'res' ? other.residentialMix : other.layout.projectMix;
      returnsNow.set(d.key, calc(state.p, flags(state), mixAreas(other.layout.solve(start, state.use).units), other.finance));
    }
    return returnsNow.get(d.key);
  };
  const all = list.map(d => [d, facts(d)]), best = Math.max(...all.map(([, r]) => r.irr ?? -9));
  $('designs').innerHTML = `<h3>Design options</h3>${all.map(([d, r]) => `<button type="button" class="design" data-design="${d.key}" aria-pressed="${d.key === site.design}">${footprint(d.site)}
    <span><b>${d.name}</b><small>${r.n ? `${r.n} homes` : `${nf(r.offices)} SF of offices`}</small></span><span class="irr2${r.irr === best ? ' best' : ''}"><b>${r.irr === null ? 'None' : pct(r.irr)}</b><small>IRR</small></span></button>`).join('')}
    <p class="note">${list.find(d => d.key === site.design).note}</p>`;
}
/** A small plan of a typical floor, with its courtyards in green. */
function footprint({ size: [w, d], footprint: { blocks, courts, atria = [] } }) {
  const k = 34 / Math.max(w, d), at = ([x0, y0, x1, y1]) => `x="${(20 + (x0 - w / 2) * k).toFixed(1)}" y="${(20 + (d / 2 - y1) * k).toFixed(1)}" width="${Math.max(1.8, (x1 - x0) * k + 0.15).toFixed(1)}" height="${Math.max(1.8, (y1 - y0) * k + 0.15).toFixed(1)}"`;
  return `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">${blocks.map(b => `<rect ${at(b)} fill="#c9ccd3"/>`).join('')}${courts.map(c => `<rect ${at(c)} fill="#6fa35a"/>`).join('')}${atria.map(c => `<rect ${at(c)} fill="#8fc3e6"/>`).join('')}</svg>`;
}

let built = false, started = null, current3d = null;
/** Opens a building page. The 3D scene is created once and then swaps buildings. */
export function openBuilding(id) {
  if (!built) { buildControls(); built = true; }
  if (current3d === id) { requestAnimationFrame(() => scene?.setInset(insets(), true)); return; }
  current3d = id; site = chosen(id); selected = null; view = 0; year = 12;
  $('card').hidden = true;
  state = load();
  $('name').innerHTML = site.name; $('address').textContent = site.address;
  $('notes').innerHTML = site.notes + PARCEL_NOTE;
  $('pictures').innerHTML = site.pictures.map(([src, w, h, text]) => `<figure><a href="${src}" target="_blank" rel="noopener"><img src="${src}" ${w ? `width="${w}" height="${h}"` : ''} loading="lazy" alt="${text.replace(/<[^>]*>/g, '')}"></a><figcaption>${text}</figcaption></figure>`).join('');
  buildViews(); markView();
  update(true); fillInputs();
  $('t-r').click();
  return showScene(id);
}

async function showScene(id) {
  $('loading').textContent = 'Loading the building'; $('loading').hidden = false; $('view').style.visibility = 'hidden';
  try {
    started ??= import('./scene.js').then(({ createScene }) => {
      let width = innerWidth;
      const made = createScene($('view'), {
        onPick, onHover, onMove: () => { if (group.length) return; const more = adding; last = selected; closeCard(); adding = more; },   // also runs at the start of a click
        state: () => ({ residentialOnly: residentialOnly(), retail: flags(state).retail, byType }),
      });
      new ResizeObserver(() => { if ($('building').hidden) return; made.setInset(insets(), innerWidth === width); width = innerWidth; }).observe($('stage'));
      return made;
    });
    const made = await started;
    scene = null;
    await made.load(site);
    if (current3d !== id) return;                    // another building was opened meanwhile
    scene = made;
    scene.setUnits(solution);
    scene.setInset(insets(), true);
    scene.setView(view, true);
    $('view').style.visibility = ''; $('loading').hidden = true;
  } catch (err) {
    console.error(err);
    $('loading').textContent = 'The 3D model did not open in this browser. The returns still work.';
  }
}
