import { calc, controlledRent, marketRent, DEFAULTS, MIN_CRA, MIN_LIHTC } from './model.js';
import { solve, mixAreas, unitArea, unitId, allowedTypes, sideWindows, TYPES, PROJECT_MIX } from './layout.js';

const $ = id => document.getElementById(id);
const KEYS = ['st', 'b1', 'b2'];
const nf = (x, d = 0) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const money = x => (x < 0 ? '−$' : '$') + nf(Math.abs(Math.round(x)));
const short = x => {
  const a = Math.abs(x), s = x < 0 ? '−$' : '$';
  return a >= 999500 ? `${s}${nf(a / 1e6, 2)}M` : a >= 1000 ? `${s}${nf(a / 1000)}K` : `${s}${nf(a)}`;
};
const pct = x => (x < 0 ? '−' : '') + nf(Math.abs(x * 100), 1) + '%';

const fresh = () => ({
  use: 'mix',
  mix: { mix: { ...PROJECT_MIX }, res: { st: 35, b1: 4, b2: 12 } },
  t: { cra: true, lihtc: false, lihtcRate: 9, fed: true, ohio: true, retail: true },
  p: { ...DEFAULTS }, affBefore: null,
  changed: { mix: {}, res: {} },              // homes whose type was changed one by one: { '3-W1': 'b1' }
});
const STORE = 'ready-to-issue:superior:2';
let state = load();
let view = 0, scene = null, solution, result, selected = null;

function load() {
  const base = fresh();
  try {
    const s = JSON.parse(localStorage.getItem(STORE));
    if (!s) return base;
    const merged = {
      use: s.use === 'res' ? 'res' : 'mix', affBefore: s.affBefore ?? null,
      mix: { mix: { ...base.mix.mix, ...s.mix?.mix }, res: { ...base.mix.res, ...s.mix?.res } },
      t: { ...base.t, ...s.t }, p: { ...base.p, ...s.p },
      changed: { mix: { ...s.changed?.mix }, res: { ...s.changed?.res } },
    };
    return ['mix', 'res'].every(k => solve(merged.mix[k], k === 'res')) ? merged : base;
  } catch { return base; }
}
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* private browsing */ } };

const residentialOnly = (s = state) => s.use === 'res';
const flags = s => ({ ...s.t, retail: s.t.retail && !residentialOnly(s), retailSpace: !residentialOnly(s) });
/** Floor layout for the current mix, with the one-by-one changes applied on top. */
function arrange(s) {
  const base = solve(s.mix[s.use], residentialOnly(s)), changed = s.changed[s.use];
  return { ...base, units: base.units.map(x => { const t = changed[unitId(x)]; return t && allowedTypes(x).includes(t) ? { ...x, was: x.type, type: t } : x; }) };
}
const evaluate = s => calc(s.p, flags(s), mixAreas(arrange(s).units));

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
  ['retail', 'Ground-floor retail', r => `${short(r.commercial)} a year`],
  ['cra', 'Tax exemption', r => `${short(r.taxSaved)} a year`],
  ['lihtc', 'LIHTC', r => short(r.lihtc)],
  ['fed', 'Federal historic credit', r => short(r.fed)],
  ['ohio', 'Ohio historic credit', r => short(r.ohio)],
];
const INPUTS = [
  ['Market rent, $/SF per month', [['rst', 'Studio', 0.01], ['rb1', '1-bedroom', 0.01], ['rb2', '2-bedroom', 0.01]]],
  ['Controlled rent, $ per month', [['ast', 'Studio', 1], ['ab1', '1-bedroom', 1], ['ab2', '2-bedroom', 1]]],
  ['Costs', [['price', 'Building purchase ($)', 1000], ['hard', 'Construction ($/SF)', 0.01]]],
  ['Market and target', [['cr', 'Shops ($/SF per year)', 0.01], ['vac', 'Vacancy (%)', 1, 100], ['ltv', 'Loan to value (%)', 0.5, 80],
    ['lihtcPrice', 'LIHTC price ($ per $1)', 0.001, 1.5], ['goal', 'Target return (%)', 0.5, 50]]],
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
  $('inputs').innerHTML = INPUTS.map(([title, list]) => `<fieldset><legend>${title}</legend><div class="fields">${list.map(([k, l, step, max]) =>
    `<label for="i-${k}">${l}<input id="i-${k}" data-i="${k}" type="number" inputmode="decimal" min="0" ${max ? `max="${max}"` : ''} step="any" data-step="${step}"></label>`).join('')}</div></fieldset>`).join('');

  $('steppers').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) setMix(b.dataset.k, current()[b.dataset.k] + +b.dataset.d); });
  $('steppers').addEventListener('change', e => { if (e.target.matches('input')) setMix(e.target.dataset.k, Math.max(0, Math.floor(+e.target.value) || 0)); });
  $('presets').addEventListener('click', e => { if (e.target.dataset.preset) setPreset(e.target.dataset.preset); });
  $('card').addEventListener('click', e => { if (e.target.dataset.type && selected) setType(selected, e.target.dataset.type); });
  $('switches').addEventListener('change', e => { if (e.target.dataset.s) { state = toggled(state, e.target.dataset.s, e.target.checked); update(e.target.dataset.s === 'retail'); } });
  $('rate').addEventListener('click', e => {
    if (!e.target.dataset.rate) return;
    state.t.lihtcRate = +e.target.dataset.rate; if (!state.t.lihtc) state = toggled(state, 'lihtc', true); update();
  });
  $('use').addEventListener('click', e => { if (e.target.dataset.use && e.target.dataset.use !== state.use) { state.use = e.target.dataset.use; update(true); } });
  $('aff').addEventListener('input', e => { state.p.aff = +e.target.value; state.affBefore = null; update(); });
  $('inputs').addEventListener('submit', e => e.preventDefault());
  $('inputs').addEventListener('input', e => {
    const k = e.target.dataset.i, v = parseFloat(e.target.value);
    if (!Number.isFinite(v) || v < 0 || (e.target.max && v > +e.target.max)) return;
    state.p[k] = v; update();
  });
  $('inputs').addEventListener('focusout', fillInputs);
  $('inputs-reset').addEventListener('click', () => { state.p = { ...DEFAULTS, aff: state.p.aff }; update(); fillInputs(); });
  $('views').addEventListener('click', e => { if (e.target.dataset.view) setView(+e.target.dataset.view); });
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
  addEventListener('keydown', e => { if (e.key === 'Escape') closeCard(); });
}
const fillInputs = () => { for (const i of document.querySelectorAll('[data-i]')) i.value = state.p[i.dataset.i]; };
const current = () => Object.fromEntries(KEYS.map(k => [k, solution.units.filter(x => x.type === k).length]));
const baseMix = () => fresh().mix[state.use];
const same = (a, b) => KEYS.every(k => a[k] === b[k]);

function setMix(k, n) {
  const next = { ...current(), [k]: Math.max(0, n) };
  let limited = false;
  while (next[k] > 0 && !solve(next, residentialOnly())) { next[k]--; limited = true; }
  if (solve(next, residentialOnly())) { state.mix[state.use] = next; state.changed[state.use] = {}; }
  update(true);
  if (limited) $('mix-note').textContent = 'No more room. Reduce another type to make space.';
}

function setView(v) {
  view = v; closeCard();
  for (const b of $('views').children) b.setAttribute('aria-pressed', +b.dataset.view === v);
  scene?.setView(v);
  renderLegend();
}

function update(redraw, keep) {
  solution = arrange(state);
  result = evaluate(state);
  if (redraw) { if (!keep) closeCard(); scene?.setUnits(solution); }
  render(); save();
}

function render() {
  const mix = current(), areas = mixAreas(solution.units), r = result;
  $('total').textContent = r.n;
  for (const k of KEYS) {
    if (document.activeElement !== $('n-' + k) || +$('n-' + k).value !== mix[k]) $('n-' + k).value = mix[k];
    $('sf-' + k).textContent = mix[k] ? `${nf(areas[k].sf)} SF average` : 'none';
    const [minus, plus] = document.querySelectorAll(`#steppers [data-k="${k}"][data-d]`);
    minus.disabled = !mix[k]; plus.disabled = !solve({ ...mix, [k]: mix[k] + 1 }, residentialOnly());
  }
  const free = solution.free.reduce((s, f) => s + unitArea(f), 0);
  $('mix-note').textContent = solution.project ? solution.units.some(x => x.was)
    ? changedNote(solution.units.filter(x => x.was).length) : 'Levels 2 to 4 as drawn in the project. Click a home to change its type.'
    : `Floors redrawn to fit${free > 60 ? `, with ${nf(free)} SF left free` : ''}.`;
  const preset = !same(state.mix[state.use], baseMix()) ? '' : sameChanges(state.changed[state.use], {}) ? 'project' : sameChanges(state.changed[state.use], largeStudios()) ? 'large' : '';
  for (const b of $('presets').children) b.setAttribute('aria-pressed', b.dataset.preset === preset);

  $('irr').textContent = r.irr === null ? 'No return' : pct(r.irr);
  $('irr').style.fontSize = r.irr === null ? '34px' : '';
  const gap = r.npv;
  $('goal').textContent = gap >= 0 ? `Beats the ${nf(state.p.goal, 1)}% target by ${short(gap)} in today's value` : `${short(-gap)} short, in today's value, of the ${nf(state.p.goal, 1)}% target`;
  for (const b of $('use').children) b.setAttribute('aria-pressed', b.dataset.use === state.use);
  for (const [k, , value] of SWITCHES) {
    const off = evaluate(toggled(state, k, false)), on = evaluate(toggled(state, k, true));
    const active = k === 'retail' ? flags(state).retail : state.t[k], input = $('s-' + k);
    input.checked = active;
    input.disabled = (k === 'retail' && residentialOnly()) || (k === 'ohio' && !state.t.fed);
    $('r-' + k).classList.toggle('off', !active);
    const diff = on.irr !== null && off.irr !== null ? (on.irr - off.irr) * 100 : null;
    const effect = diff === null ? '' : `, ${diff < 0 ? '−' : '+'}${nf(Math.abs(diff), 1)} pts`;
    $('fx-' + k).textContent = k === 'retail' && residentialOnly() ? 'Does not apply' : k === 'ohio' && !state.t.fed ? 'Needs the federal credit' : value(on) + effect;
  }
  for (const b of $('rate').children) b.setAttribute('aria-pressed', +b.dataset.rate === state.t.lihtcRate);
  $('aff').value = state.p.aff; $('aff-out').textContent = `${state.p.aff}%, ${nf(r.n * state.p.aff / 100)} homes`;
  const rules = [];
  if (state.t.cra && !r.cra) rules.push(`The tax exemption does not count: it needs ${MIN_CRA}% controlled rent.`);
  if (state.t.lihtc && !r.lihtcOn) rules.push(`LIHTC does not count: it needs ${MIN_LIHTC}% controlled rent.`);
  if (state.t.fed && !r.passes) rules.push('The historic credits do not count: construction must cost more than the purchase.');
  if (state.t.lihtc && r.lihtcOn) rules.push(state.t.lihtcRate === 9 ? 'The 9% LIHTC is awarded competitively.' : 'The 4% LIHTC needs tax-exempt bond financing.');
  $('rule').textContent = rules.join(' ');

  $('metrics').innerHTML = [
    ['Project cost', short(r.cost)], ['Received per $1', r.multiple ? '$' + nf(r.multiple, 2) : 'n/a'],
    ['Building income in 2030', short(r.noi)], ['Loan payments a year', short(r.debt)],
    ['Income on cost', pct(r.yoc)], ['Sale price in 2039', short(r.sale)],
  ].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  renderFlow(r);
  const parts = [['Investor, once credits are paid', r.equity, '#0071e3'], ['Federal historic credit', r.fed, '#5e5ce6'], ['Ohio historic credit', r.ohio, '#b8765c'], ['LIHTC', r.lihtc, '#1f8a5b'], ['Loan', r.loan, '#a1a1a8']].filter(p => p[1] > 0);
  $('stack').innerHTML = `<div class="bars" aria-hidden="true">${parts.map(p => `<i style="flex:${p[1]};background:${p[2]}"></i>`).join('')}</div>
    <ul class="keys">${parts.map(p => `<li><i class="dot" style="background:${p[2]}"></i><span>${p[0]}</span><span>${short(p[1])}</span></li>`).join('')}</ul>`;
  renderLegend();
}

const changedNote = n => `${n} ${n > 1 ? 'homes' : 'home'} changed from the project's plan.`;

const FLOWS = [['put', 'Invested', '#d9602b'], ['rent', 'Yearly income, after costs and loan', '#0071e3'], ['credit', 'Tax credits', '#a77bf0'], ['sale', 'Sale, after repaying the loan', '#178a55']];
let year = 12;                                       // the year picked in the chart
/** What the investor puts in, receives and keeps, then the same money year by year. */
function renderFlow(r) {
  const sum = k => r.flows.reduce((s, f) => s + f[k], 0), kinds = FLOWS.filter(([k]) => sum(k) > 0), gain = r.profit >= 0;
  $('profit').innerHTML = `<div><dt>Invested</dt><dd>${short(r.putIn)}</dd></div><span aria-hidden="true">→</span>
    <div><dt>Received</dt><dd>${short(r.received)}</dd></div><span aria-hidden="true">=</span>
    <div class="${gain ? 'gain' : 'loss'}"><dt>${gain ? 'Total profit' : 'Total loss'}</dt><dd>${short(Math.abs(r.profit))}</dd></div>`;
  $('totals').innerHTML = kinds.map(([k, name, color]) => `<li><i class="dot" style="background:${color}"></i><span>${name}</span><span>${k === 'put' ? '−' : '+'}${short(sum(k))}</span></li>`).join('')
    + `<li class="sum"><span>${gain ? 'Total profit' : 'Total loss'} before income tax</span><span>${short(r.profit)}</span></li>`;

  let kept = 0; const back = r.cash.findIndex((x, i) => { kept += x; return i > 2 && kept >= 0; });
  $('payback').textContent = back < 0 ? 'The money received never covers the money invested, so there is no profit.'
    : `Yearly income is not profit yet: it first pays back what was invested. That happens in ${2027 + back}${back === 12 ? ', with the sale' : ''}. What comes after is profit.`;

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
  $('years').innerHTML = `<tr><th>Year</th><th>Invested</th><th>Received</th></tr>${r.flows.map((f, i) => `<tr><td>${2027 + i}</td><td>${f.put ? short(f.put) : ''}</td><td>${f.put ? '' : short(r.cash[i])}</td></tr>`).join('')}
    <tr><th>Total</th><th>${short(r.putIn)}</th><th>${short(r.received)}</th></tr>`;
}
function sayYear(r, i) {
  const f = r.flows[i], from = [['rent', 'yearly income'], ['credit', 'tax credits'], ['sale', 'the sale']].filter(([k]) => f[k] > 0);
  if (f.put) return `${2027 + i}: ${short(f.put)} invested.`;
  return `${2027 + i}: ${short(r.cash[i])} received${from.length > 1 ? `: ${from.map(([k, n]) => `${short(f[k])} from ${n}`).join(', ')}` : from.length ? ` from ${from[0][1]}` : ''}.`;
}

function renderLegend() {
  const here = solution.units.filter(x => x.floor === view), items = [];
  if (!view) { $('legend').innerHTML = '<span>Click a floor to go inside. Drag to rotate.</span>'; return; }
  for (const k of KEYS) { const n = here.filter(x => x.type === k).length; if (n) items.push([k, `${TYPES[k].name}: ${n}`]); }
  if (view === 1 && !residentialOnly()) items.push([state.t.retail ? 'retail' : 'support', state.t.retail ? 'Shops' : 'Empty shops']);
  items.push(['support', 'Support rooms'], ['stair', 'Stairs and elevators']);
  $('legend').innerHTML = items.map(([c, l]) => `<span><i class="dot" style="background:var(--${c})"></i>${l}</span>`).join('');
}

const FLOOR = { 1: 'ground floor', 2: 'level 2', 3: 'level 3', 4: 'level 4' };
function closeCard() { $('card').hidden = true; if (selected) { selected = null; scene?.select(null); } }
function showCard(html, x, y, tiny) {
  const c = $('card');
  c.innerHTML = html; c.classList.toggle('tiny', !!tiny); c.classList.remove('edit'); c.hidden = false;
  const b = c.getBoundingClientRect();
  c.style.left = Math.max(10, Math.min(innerWidth - b.width - 10, x + 16)) + 'px';
  c.style.top = Math.max(10, Math.min(innerHeight - b.height - 10, y + 16)) + 'px';
}
let cardAt = [0, 0];
function unitCard() {
  const unit = selected, a = unitArea(unit), t = unit.type, ok = allowedTypes(unit), w = sideWindows(unit);
  const warn = t !== 'st' && w !== null && unit.floor > 1 && w < 2
    ? `<p>${w ? 'It has one window' : 'It has no window'}, so a separate bedroom would need another one.</p>` : '';
  showCard(`<b>Home ${unit.tag}, ${FLOOR[unit.floor]}</b>
    <div class="seg full" role="group" aria-label="Type">${KEYS.map(k => `<button type="button" data-type="${k}" aria-pressed="${k === t}" ${ok.includes(k) || k === t ? '' : 'disabled title="Too small or too narrow"'}>${TYPES[k].name}</button>`).join('')}</div>
    <div><span>Area</span><span>${nf(a)} SF, ${nf(a * 0.092903)} m²</span></div>
    <div><span>Market rent</span><span>${money(marketRent(state.p, t, a))}</span></div>
    <div><span>Controlled rent</span><span>${money(controlledRent(state.p, flags(state), t, a))}</span></div>${warn}`, ...cardAt);
  $('card').classList.add('edit');
}
function setType(unit, type) {
  const id = unitId(unit), changed = { ...state.changed[state.use] }, base = solve(state.mix[state.use], residentialOnly()).units.find(x => unitId(x) === id);
  if (base.type === type) delete changed[id]; else changed[id] = type;
  state.changed[state.use] = changed;
  update(true, true);
  selected = solution.units.find(x => unitId(x) === id);
  scene.select(selected); unitCard();
  $('card').querySelector(`[data-type="${type}"]`).focus({ preventScroll: true });
}

const LARGE = 600;                                   // SF: studios this big or bigger become 1-bedrooms in the test
const largeStudios = () => Object.fromEntries(solve(baseMix(), residentialOnly()).units.filter(x => x.type === 'st' && unitArea(x) >= LARGE).map(x => [unitId(x), 'b1']));
const sameChanges = (a, b) => { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => a[x] === b[x]); };
function setPreset(name) {
  state.mix[state.use] = baseMix();
  state.changed[state.use] = name === 'large' ? largeStudios() : {};
  update(true);
}

function onPick(h, x, y) {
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
  if (selected) return;
  if (!h) { $('card').hidden = true; return; }
  if (h.unit) showCard(`${TYPES[h.unit.type].name}, ${nf(unitArea(h.unit))} SF`, x, y, true);
  else if (h.floor) showCard(`Go to ${FLOOR[h.floor]}`, x, y, true);
  else label(h, x, y);
}

function insets() {
  if (innerWidth <= 900) return { left: 0, right: 0, top: $('top').offsetHeight + 16, bottom: 12 };
  return { left: $('mix').offsetWidth + 30, right: $('returns').offsetWidth + 30, top: 90, bottom: 60 };
}

const PICTURES = [
  ['facade-2017', 960, 638, 'Front and west side in 2017. Photo: Nyttend, public domain, Wikimedia Commons'],
  ['west-axonometric', 1732, 980, 'View from the west, with the proposed new windows in amber'],
  ['studio-concept', 838, 682, 'Studio, AI-assisted concept rendering'],
  ['two-bedroom-concept', 838, 682, '2-bedroom living area, AI-assisted concept rendering'],
  ['typical-upper-floor-plan', 1712, 2696, 'Typical upper floor, level 3'],
  ['ground-floor-plan', 1712, 2696, 'Ground floor'],
];

let started = null;
/** Opens the building page. The 3D scene loads the first time only. */
export function openBuilding() {
  if (started) { requestAnimationFrame(() => scene?.setInset(insets(), true)); return started; }
  buildControls();
  update();
  fillInputs();
  $('pictures').innerHTML = PICTURES.map(([f, w, h, text]) => `<figure><a href="assets/superior/${f}.jpg" target="_blank" rel="noopener"><img src="assets/superior/${f}.jpg" width="${w}" height="${h}" loading="lazy" alt="${text}"></a><figcaption>${text}</figcaption></figure>`).join('');
  started = loadScene();
  return started;
}

async function loadScene() {
  try {
    const { createScene } = await import('./scene.js');
    scene = await createScene($('view'), {
      onPick, onHover, onMove: closeCard,
      state: () => ({ residentialOnly: residentialOnly(), retail: flags(state).retail }),
    });
    scene.setUnits(solution);
    scene.setInset(insets(), true);
    scene.setView(view, true);
    $('loading').hidden = true;
    let width = innerWidth;
    new ResizeObserver(() => { if ($('building').hidden) return; scene.setInset(insets(), innerWidth === width); width = innerWidth; }).observe($('stage'));
  } catch (err) {
    console.error(err);
    $('loading').textContent = 'The 3D model did not open in this browser. The returns still work.';
  }
}
