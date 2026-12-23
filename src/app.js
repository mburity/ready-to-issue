import { calc, controlledRent, marketRent, DEFAULTS, MIN_CRA, MIN_LIHTC } from './model.js';
import { solve, mixAreas, unitArea, TYPES, PROJECT_MIX } from './layout.js';

const $ = id => document.getElementById(id);
const KEYS = ['st', 'b1', 'b2'];
const nf = (x, d = 0) => x.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const money = x => (x < 0 ? '−$' : '$') + nf(Math.abs(Math.round(x)));
const short = x => {
  const a = Math.abs(x), s = x < 0 ? '−$' : '$';
  return a >= 999500 ? `${s}${nf(a / 1e6, 2)} mi` : a >= 1000 ? `${s}${nf(a / 1000)} mil` : `${s}${nf(a)}`;
};
const pct = x => (x < 0 ? '−' : '') + nf(Math.abs(x * 100), 1) + '%';

const fresh = () => ({
  use: 'mix',
  mix: { mix: { ...PROJECT_MIX }, res: { st: 35, b1: 4, b2: 12 } },
  t: { cra: true, lihtc: false, lihtcRate: 9, fed: true, ohio: true, retail: true },
  p: { ...DEFAULTS }, affBefore: null,
});
const STORE = 'ready-to-issue:superior:1';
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
    };
    return ['mix', 'res'].every(k => solve(merged.mix[k], k === 'res')) ? merged : base;
  } catch { return base; }
}
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* navegação privada */ } };

const residentialOnly = (s = state) => s.use === 'res';
const flags = s => ({ ...s.t, retail: s.t.retail && !residentialOnly(s), retailSpace: !residentialOnly(s) });
const evaluate = s => calc(s.p, flags(s), mixAreas(solve(s.mix[s.use], residentialOnly(s)).units));

/** Liga ou desliga uma chave numa cópia do estado, respeitando o mínimo de unidades controladas. */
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
  ['retail', 'Varejo no térreo', r => `${short(r.commercial)} por ano`],
  ['cra', 'Isenção de imposto', r => `${short(r.taxSaved)} por ano`],
  ['lihtc', 'LIHTC', r => short(r.lihtc)],
  ['fed', 'Crédito histórico federal', r => short(r.fed)],
  ['ohio', 'Crédito histórico de Ohio', r => short(r.ohio)],
];
const INPUTS = [
  ['Aluguel de mercado, $/SF por mês', [['rst', 'Studio', 0.01], ['rb1', '1 quarto', 0.01], ['rb2', '2 quartos', 0.01]]],
  ['Aluguel controlado, $ por mês', [['ast', 'Studio', 1], ['ab1', '1 quarto', 1], ['ab2', '2 quartos', 1]]],
  ['Custos', [['price', 'Compra do prédio ($)', 1000], ['hard', 'Obra ($/SF)', 0.01]]],
  ['Mercado e meta', [['cr', 'Lojas ($/SF por ano)', 0.01], ['vac', 'Vacância (%)', 1, 100], ['ltv', 'Empréstimo sobre o valor (%)', 0.5, 80],
    ['lihtcPrice', 'Preço do LIHTC ($ por $1)', 0.001, 1.5], ['goal', 'Meta de retorno (%)', 0.5, 50]]],
];

function buildControls() {
  $('steppers').innerHTML = KEYS.map(k => `<div class="step"><i class="dot" style="background:var(--${k})"></i>
    <label for="n-${k}"><b>${TYPES[k].name}</b><small id="sf-${k}"></small></label>
    <div class="count"><button type="button" data-k="${k}" data-d="-1" aria-label="Menos ${TYPES[k].name}">−</button>
    <input id="n-${k}" type="number" inputmode="numeric" min="0" data-k="${k}">
    <button type="button" data-k="${k}" data-d="1" aria-label="Mais ${TYPES[k].name}">+</button></div></div>`).join('');
  $('switches').innerHTML = SWITCHES.map(([k, name]) => `<div class="row" id="r-${k}"><label for="s-${k}"><b>${name}</b><small class="fx" id="fx-${k}"></small></label>
    <div class="side">${k === 'lihtc' ? `<div class="seg" id="rate" role="group" aria-label="Tipo de LIHTC"><button type="button" data-rate="4">4%</button><button type="button" data-rate="9">9%</button></div>` : ''}
    <input class="sw" type="checkbox" role="switch" id="s-${k}" data-s="${k}"></div></div>`).join('');
  $('inputs').innerHTML = INPUTS.map(([title, list]) => `<fieldset><legend>${title}</legend><div class="fields">${list.map(([k, l, step, max]) =>
    `<label for="i-${k}">${l}<input id="i-${k}" data-i="${k}" type="number" inputmode="decimal" min="0" ${max ? `max="${max}"` : ''} step="any" data-step="${step}"></label>`).join('')}</div></fieldset>`).join('');

  $('steppers').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) setMix(b.dataset.k, current()[b.dataset.k] + +b.dataset.d); });
  $('steppers').addEventListener('change', e => { if (e.target.matches('input')) setMix(e.target.dataset.k, Math.max(0, Math.floor(+e.target.value) || 0)); });
  $('mix-reset').addEventListener('click', () => { state.mix[state.use] = fresh().mix[state.use]; update(true); });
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
const current = () => state.mix[state.use];

function setMix(k, n) {
  const next = { ...current(), [k]: Math.max(0, n) };
  let limited = false;
  while (next[k] > 0 && !solve(next, residentialOnly())) { next[k]--; limited = true; }
  if (solve(next, residentialOnly())) state.mix[state.use] = next;
  update(true);
  if (limited) $('mix-note').textContent = 'Não cabe mais. Diminua outro tipo para abrir espaço.';
}

function setView(v) {
  view = v; closeCard();
  for (const b of $('views').children) b.setAttribute('aria-pressed', +b.dataset.view === v);
  scene?.setView(v);
  renderLegend();
}

function update(redraw) {
  solution = solve(current(), residentialOnly());
  result = evaluate(state);
  if (redraw) { closeCard(); scene?.setUnits(solution); }
  render(); save();
}

function render() {
  const mix = current(), areas = mixAreas(solution.units), r = result;
  $('total').textContent = r.n;
  for (const k of KEYS) {
    if (document.activeElement !== $('n-' + k) || +$('n-' + k).value !== mix[k]) $('n-' + k).value = mix[k];
    $('sf-' + k).textContent = mix[k] ? `média ${nf(areas[k].sf)} SF` : 'nenhum';
    const [minus, plus] = document.querySelectorAll(`#steppers [data-k="${k}"][data-d]`);
    minus.disabled = !mix[k]; plus.disabled = !solve({ ...mix, [k]: mix[k] + 1 }, residentialOnly());
  }
  const free = solution.free.reduce((s, f) => s + unitArea(f), 0);
  $('mix-note').textContent = solution.project ? 'Planta dos andares 2 a 4 igual à do projeto.'
    : `Planta redesenhada para caber${free > 60 ? `, com ${nf(free)} SF livres` : ''}.`;

  $('irr').textContent = r.irr === null ? 'Sem retorno' : pct(r.irr);
  $('irr').style.fontSize = r.irr === null ? '34px' : '';
  const gap = r.npv;
  $('goal').textContent = gap >= 0 ? `Passa da meta de ${nf(state.p.goal, 1)}% com folga de ${short(gap)}` : `Faltam ${short(-gap)}, em valor de hoje, para a meta de ${nf(state.p.goal, 1)}%`;
  for (const b of $('use').children) b.setAttribute('aria-pressed', b.dataset.use === state.use);
  for (const [k, , value] of SWITCHES) {
    const off = evaluate(toggled(state, k, false)), on = evaluate(toggled(state, k, true));
    const active = k === 'retail' ? flags(state).retail : state.t[k], input = $('s-' + k);
    input.checked = active;
    input.disabled = (k === 'retail' && residentialOnly()) || (k === 'ohio' && !state.t.fed);
    $('r-' + k).classList.toggle('off', !active);
    const diff = on.irr !== null && off.irr !== null ? (on.irr - off.irr) * 100 : null;
    const effect = diff === null ? '' : `, ${diff < 0 ? '−' : '+'}${nf(Math.abs(diff), 1)} ponto${Math.abs(diff) >= 1.95 ? 's' : ''}`;
    $('fx-' + k).textContent = k === 'retail' && residentialOnly() ? 'Não se aplica' : k === 'ohio' && !state.t.fed ? 'Depende do federal' : value(on) + effect;
  }
  for (const b of $('rate').children) b.setAttribute('aria-pressed', +b.dataset.rate === state.t.lihtcRate);
  $('aff').value = state.p.aff; $('aff-out').textContent = `${state.p.aff}%, ${nf(r.n * state.p.aff / 100)} unidades`;
  const rules = [];
  if (state.t.cra && !r.cra) rules.push(`A isenção não vale: precisa de ${MIN_CRA}% de aluguel controlado.`);
  if (state.t.lihtc && !r.lihtcOn) rules.push(`O LIHTC não vale: precisa de ${MIN_LIHTC}% de aluguel controlado.`);
  if (state.t.fed && !r.passes) rules.push('Os créditos históricos não valem: a obra precisa custar mais que a compra.');
  if (state.t.lihtc && r.lihtcOn) rules.push(state.t.lihtcRate === 9 ? 'O LIHTC de 9% depende de seleção competitiva.' : 'O LIHTC de 4% exige financiamento com títulos isentos de imposto.');
  $('rule').textContent = rules.join(' ');

  $('metrics').innerHTML = [
    ['Investimento total', short(r.cost)], ['Capital do investidor', short(r.equity)],
    ['Renda líquida em 2030', short(r.noi)], ['Multiplica por', r.multiple ? nf(r.multiple, 2) + '×' : 'sem dado'],
    ['Renda sobre o custo', pct(r.yoc)], ['Venda em 2039', short(r.sale)],
  ].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  renderFlow(r.cash);
  const parts = [['Investidor', r.equity, '#0071e3'], ['Crédito histórico federal', r.fed, '#5e5ce6'], ['Crédito de Ohio', r.ohio, '#b8765c'], ['LIHTC', r.lihtc, '#1f8a5b'], ['Empréstimo', r.loan, '#a1a1a8']].filter(p => p[1] > 0);
  $('stack').innerHTML = `<div class="bars" aria-hidden="true">${parts.map(p => `<i style="flex:${p[1]};background:${p[2]}"></i>`).join('')}</div>
    <ul class="keys">${parts.map(p => `<li><i class="dot" style="background:${p[2]}"></i><span>${p[0]}</span><span>${short(p[1])}</span></li>`).join('')}</ul>`;
  renderLegend();
}

function renderFlow(c) {
  const W = 320, H = 118, top = 6, hi = Math.max(0, ...c), lo = Math.min(0, ...c), k = (H - top) / (hi - lo || 1), zero = top + hi * k, bw = W / c.length;
  $('flow').innerHTML = `<p class="tip" id="tip"></p><svg viewBox="0 0 ${W} ${H + 18}" role="img" aria-label="Fluxo de caixa do investidor, de 2027 a 2039">
    ${c.map((v, i) => `<g tabindex="0" data-y="${i}"><rect x="${i * bw}" y="0" width="${bw}" height="${H}" fill="transparent"/>
      <rect class="bar" x="${i * bw + 3}" width="${bw - 6}" y="${v >= 0 ? zero - v * k : zero}" height="${Math.max(1, Math.abs(v) * k)}" rx="3" fill="${v >= 0 ? '#0071e3' : '#c4c4cb'}"/></g>`).join('')}
    <line x1="0" x2="${W}" y1="${zero}" y2="${zero}" stroke="#b9b9c0" stroke-width=".7"/>
    ${[0, 3, 6, 9, 12].map(i => `<text x="${i * bw + bw / 2}" y="${H + 14}" text-anchor="middle">${2027 + i}</text>`).join('')}</svg>`;
  const say = i => { $('tip').textContent = `${2027 + i}: ${short(c[i])}`; };
  say(12);
  for (const g of $('flow').querySelectorAll('g')) for (const ev of ['pointerenter', 'focus', 'click']) g.addEventListener(ev, () => say(+g.dataset.y));
}

function renderLegend() {
  const here = solution.units.filter(x => x.floor === view), items = [];
  if (!view) { $('legend').innerHTML = '<span>Clique num andar para entrar. Arraste para girar.</span>'; return; }
  for (const k of KEYS) { const n = here.filter(x => x.type === k).length; if (n) items.push([k, `${n} ${k === 'st' ? (n > 1 ? 'studios' : 'studio') : 'de ' + TYPES[k].name}`]); }
  if (view === 1 && !residentialOnly()) items.push([state.t.retail ? 'retail' : 'support', state.t.retail ? 'Lojas' : 'Lojas vazias']);
  items.push(['support', 'Áreas de apoio']);
  $('legend').innerHTML = items.map(([c, l]) => `<span><i class="dot" style="background:var(--${c})"></i>${l}</span>`).join('');
}

const FLOOR = { 1: 'Térreo', 2: '2º andar', 3: '3º andar', 4: '4º andar' };
function closeCard() { $('card').hidden = true; if (selected) { selected = null; scene?.select(null); } }
function showCard(html, x, y, tiny) {
  const c = $('card');
  c.innerHTML = html; c.classList.toggle('tiny', !!tiny); c.hidden = false;
  const b = c.getBoundingClientRect();
  c.style.left = Math.max(10, Math.min(innerWidth - b.width - 10, x + 16)) + 'px';
  c.style.top = Math.max(10, Math.min(innerHeight - b.height - 10, y + 16)) + 'px';
}
function onPick(h, x, y) {
  closeCard();
  if (!h) return;
  if (h.floor && !h.unit) return setView(h.floor);
  if (h.unit) {
    selected = h.unit; scene.select(h.unit);
    const a = unitArea(h.unit), t = h.unit.type;
    return showCard(`<b>${TYPES[t].name}</b><div><span>Área</span><span>${nf(a)} SF, ${nf(a * 0.092903)} m²</span></div>
      <div><span>Aluguel de mercado</span><span>${money(marketRent(state.p, t, a))}</span></div>
      <div><span>Aluguel controlado</span><span>${money(controlledRent(state.p, flags(state), t, a))}</span></div>`, x, y);
  }
  label(h, x, y);
}
function label(h, x, y) {
  const s = h.space, store = s?.kind === 'retail';
  const name = h.free ? 'Espaço livre' : store && residentialOnly() ? 'Área comum' : s.name + (store && !state.t.retail ? ', vazia' : '');
  showCard(name, x, y, true);
}
function onHover(h, x, y) {
  if (selected) return;
  if (!h) { $('card').hidden = true; return; }
  if (h.unit) showCard(`${TYPES[h.unit.type].name}, ${nf(unitArea(h.unit))} SF`, x, y, true);
  else if (h.floor) showCard(`Entrar: ${FLOOR[h.floor]}`, x, y, true);
  else label(h, x, y);
}

function insets() {
  if (innerWidth <= 900) return { left: 0, right: 0, top: $('top').offsetHeight + 16, bottom: 12 };
  return { left: $('mix').offsetWidth + 30, right: $('returns').offsetWidth + 30, top: 90, bottom: 60 };
}

buildControls();
fillInputs();
update();
const { createScene } = await import('./scene.js');
try {
  scene = await createScene($('view'), {
    onPick, onHover, onMove: closeCard,
    state: () => ({ residentialOnly: residentialOnly(), retail: flags(state).retail }),
  });
  scene.setUnits(solution);
  scene.setInset(insets(), true);
  scene.setView(view, true);
  $('loading').hidden = true;
  let width = innerWidth;
  new ResizeObserver(() => { scene.setInset(insets(), innerWidth === width); width = innerWidth; }).observe($('stage'));
} catch (err) {
  console.error(err);
  $('loading').textContent = location.protocol === 'file:' ? 'Abra o site por um servidor local, como o Live Server do VS Code.'
    : 'O modelo 3D não abriu neste navegador. Os rendimentos continuam funcionando.';
}
