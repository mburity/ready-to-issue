import { TIERS, ratesOf } from './hotel.js';

// Simplified yearly model, before income tax: year 0 = 2027, sale in year 12 = 2039.
export const G = 1.03;

// Gross rent limit at 60% of median income (Cleveland, 2026), utilities included.
export const LIHTC_CAP = { st: 1102.5, b1: 1181.25, b2: 1417.5, b3: 1638, b4: 1827 };
export const MIN_CRA = 25;    // % of controlled homes
export const MIN_LIHTC = 40;

export const DEFAULTS = {
  rst: 2.38, rb1: 2.01, rb2: 1.75, rb3: 1.99, rb4: 1.99,   // market, $/SF per month
  ast: 924, ab1: 1050, ab2: 1274, ab3: 1628, ab4: 1756,    // controlled, $/month
  aff: 25, cr: 16.07, vac: 7,
  price: 1092000, hard: 200, ltv: 12.5, goal: 8,
  lihtcPrice: 0.827,
  or: 19.57, ovac: 25, oex: 8, ocap: 12.3,   // offices: $/SF per year, % empty, running cost $/SF, sale cap rate
  grant: 0,
  lihtcMax: 0, ohioMax: 0,                             // housing credits a year and Ohio historic credit already awarded, $; 0 for the general limits
  tmudPrice: 0.9, tmudAward: 0,                        // price of the mixed-use credit; an award already made, $, takes the place of the estimate
  city: 1000000,                                       // low-interest loan from the city, $
  ...ratesOf(TIERS.up),                                // hotel rooms, $ per night by type; each building starts at the rates of its own class
  hocc: 60, hcost: 70, hffe: 22900, hopen: 5500, hcap: 8.5,   // hotel: % occupied, costs before property tax (% of revenue), furniture for a room of 330 SF and opening ($ per room), sale cap rate
  mr: 9.5, mvac: 40, mex: 4, mfit: 40,                 // shopping mall, all our estimates: rent, $/SF a year, below the street shops; % empty; running cost left to the owner, $/SF a year, because tenants repay their part (about $8 in all, 40% empty); fit-out and escalators, $/SF
  bin: 330, bout: 150, bsale: 32, bcost: 90, bfit: 4500, bcap: 12,      // bar, bistro and café, all our estimates: days open inside and on the terrace, sales per seat and day, running cost (% of sales), fit-out per seat, sale cap rate
  gmem: 500, gdue: 45, gcost: 77, gfit: 45, gcap: 12,  // gym open to the public, our estimates: members, revenue per member a month, running cost (% of revenue), equipment ($/SF), sale cap rate
  // Cost to build
  close: 2,                                            // closing, % of the purchase
  cont: 7.5, design: 9,                                // contingency, % of construction and cleanup; design, % of construction
  env: 8, legal: 2.4, permits: 2, fin: 6, hold: 4,     // $/SF: cleanup, legal and title, permits, loan fees and interest, insurance and taxes
  mkt: 1500, suits: 0, devfee: 0, lfee: 5,             // marketing $/home, lawsuits $, developer fee and LIHTC paperwork, % of the other costs
  // Only for a project with terms of its own (building.deal)
  win: 0, fixed: 0, pet: 0,                            // new windows, $; closing, studies, shop fit-out and fees, $; optional pet rent, $ a year per market-rate home
  lp: 90, pref: 7, split: 80,                          // share of the equity paid by the limited partners (LP), their yearly preferred return, and their share of what is left, %
  // Operating costs: $ per home a year, % of rent, $/SF a year
  staff: 1250, repair: 850, util: 700, ins: 600, reserve: 400, lease: 200, mgmt: 4, ptax: 1.59,
};
const GUEST_ROOM = 330;                              // SF of the average room, for furniture
export const HOME_COSTS = ['staff', 'repair', 'util', 'ins', 'reserve', 'lease'];

const TYPES = ['st', 'b1', 'b2', 'b3', 'b4'];
const CAP = 7.5;                                       // sale cap rate, %
const QUALIFIED = 1.0575 / 1.165;                      // share of construction, design and contingency that earns the historic credits
const SPENT = [0.039, 0.647, 0.314], LEASE_UP = 0.067;  // share of the cost paid in each year of works, and what the lease-up year leaves, as a share of the NOI
const PET_COST = 0.3;                                  // share of the pet rent spent on its costs
const NONE = { n: 0, sf: 0 }, EMPTY = { st: NONE, b1: NONE, b2: NONE, b3: NONE, b4: NONE };

// Rules of the incentives; the sources are in incentives.js.
export const TMUD = { share: 0.1, max: 20e6, cost: 50e6, floors: 15, sf: 350000 };
const TIF_SHARE = 0.38;                                // part of the property tax that does not go to the schools
const PORT_SAVING = 0.02;                              // sales tax on materials, as a share of construction
const CITY = { share: 1 / 3, rate: 0.04, years: 20, gift: 180000 };    // most of the cost a city loan can cover, its terms, and the usual forgivable loan
/** Years of a yearly amount that grows 3%, in today's money at 8%. */
const worth = n => (1 - (G / 1.08) ** n) / 0.05;

export const npv = (c, r) => c.reduce((s, x, i) => s + x / (1 + r) ** i, 0);

export function irr(c) {
  let a = -0.95, b = 1;
  if (!(npv(c, a) > 0 && npv(c, b) < 0)) return null;
  for (let i = 0; i < 80; i++) {
    const m = (a + b) / 2;
    if (npv(c, m) > 0) a = m; else b = m;
  }
  return a;
}

export function marketRent(p, type, sf) { return sf * p['r' + type]; }

export function controlledRent(p, t, type, sf) {
  const cap = t.lihtc ? Math.min(p['a' + type], LIHTC_CAP[type]) : p['a' + type];
  return Math.min(cap, marketRent(p, type, sf));
}

/**
 * p: inputs (DEFAULTS); t: switches { cra, lihtc, lihtcRate: 4|9, fed, ohio, tmud, tif, port, city, retail };
 * mix: { st: {n, sf}, b1, b2, b3, b4, of, sh, ho }, where sf is the average area per home, office, shop or hotel room; ho.rooms splits the hotel by room type;
 * building: { sf, retail, mall, floors, bistro }, total floor area, ground-floor shops, shopping mall (not in retail), number of floors and { inside, terrace, sf }, seats and area of a bar and bistro, and gym: { sf }, a gym open to the public.
 * building.funding: the sources a real project found, [{ items: [{ amount }] }]. With t.funding they count in full, no investor and no sale are assumed, and `gap` is what is still missing.
 * building.deal: the terms of a real proposal, { spent, lease, area, flat, extra, names }: its own SPENT and LEASE_UP, by how much its rentable area differs from the drawing and the area its rents are set on, by type of home, an extra cost of one design, and its own names for the running costs.
 * With it the affordable homes are whole homes of each type, and `lp` holds the return of the limited partners.
 * need: what keeps each incentive from counting in this building, when something does.
 */
export function calc(p, t, mix, building) {
  const own = t.funding && building.funding ? building.funding.flatMap(g => g.items).reduce((s, x) => s + x.amount, 0) : 0;
  const { sf, retail, mall: center = 0, floors = 0 } = building, { of = NONE, sh = NONE, ho = NONE } = mix, offices = of.n * of.sf, shops = sh.n * sh.sf, hotel = ho.n * ho.sf;
  const { deal } = building;
  mix = { ...EMPTY, ...rentable(mix, deal) };
  const n = TYPES.reduce((s, k) => s + mix[k].n, 0);
  const net = TYPES.reduce((s, k) => s + mix[k].n * mix[k].sf, 0);
  const af = p.aff / 100, FEE = 1 - p.mgmt / 100, perHome = HOME_COSTS.reduce((s, k) => s + p[k], 0);
  const part = k => (deal && mix[k].n ? Math.round(mix[k].n * af) / mix[k].n : af);        // affordable homes of a type
  const pets = deal ? p.pet * TYPES.reduce((s, k) => s + mix[k].n * (1 - part(k)), 0) : 0;
  const residential = pets + 12 * TYPES.reduce((s, k) => s + mix[k].n *
    ((1 - part(k)) * marketRent(p, k, mix[k].sf) + part(k) * controlledRent(p, t, k, mix[k].sf)), 0);
  const commercial = ((t.retail ? retail : 0) + shops) * p.cr;
  const egi = residential * (1 - p.vac / 100 - 0.01) + commercial * 0.9;
  const officeRent = offices * p.or, officeNet = (officeRent * (1 - p.ovac / 100) * FEE - p.oex * offices) * G ** 3;

  const rooms = Object.entries(ho.rooms ?? {}), hotelRent = rooms.reduce((s, [k, x]) => s + x.n * p['h' + k], 0) * 365 * p.hocc / 100, hotelNet = hotelRent * (1 - p.hcost / 100) * G ** 3;

  const mall = t.retail ? center : 0, mallRent = mall * p.mr, mallNet = (mallRent * (1 - p.mvac / 100) * FEE - p.mex * mall) * G ** 3;   // sold at the general cap rate, like the shops

  // The bar, bistro and café is run by the owner: its seats inside sell all year, the ones on the terrace only in season.
  const cafe = building.bistro ?? { inside: 0, terrace: 0, sf: 0 }, cafeSales = p.bsale * (cafe.inside * p.bin + cafe.terrace * p.bout), cafeNet = cafeSales * (1 - p.bcost / 100) * G ** 3;

  const gym = building.gym?.sf ?? 0, gymSales = gym ? p.gmem * p.gdue * 12 : 0, gymNet = gymSales * (1 - p.gcost / 100) * G ** 3, trade = cafe.sf + gym;

  const cra = t.cra && n > 0 && p.aff >= MIN_CRA;
  // Upper floors turned into offices, shops, a mall or hotel rooms pay the full property tax.
  const covered = net / (net + offices + shops + hotel + center + trade || 1);
  const taxFull = p.ptax * sf, abated = cra ? taxFull * (1 - 0.544 * covered) : taxFull;
  const saved = t.port && !own ? PORT_SAVING * p.hard * sf : 0, hard = p.hard * sf - saved;
  const windows = deal ? p.win : 0;                            // no historic credits are counted on them
  const lihtcOn = t.lihtc && n > 0 && p.aff >= MIN_LIHTC;
  const parts = {
    purchase: p.price * (1 + p.close / 100), construction: hard, windows, environmental: p.env * sf, design: p.design / 100 * (hard + windows),
    contingency: p.cont / 100 * (hard + windows + p.env * sf), legal: p.legal * sf, permits: p.permits * sf, finance: p.fin * sf, holding: p.hold * sf,
    leasing: p.mkt * n, lawsuits: p.suits, fixed: deal ? p.fixed : 0, extra: deal?.extra ?? 0, hotel: p.hffe * hotel / GUEST_ROOM + ho.n * p.hopen, mall: mall * p.mfit, cafe: p.bfit * (cafe.inside + cafe.terrace), gym: p.gfit * gym,
  };
  const base = Object.values(parts).reduce((a, b) => a + b, 0);
  parts.lihtc = lihtcOn ? p.lfee / 100 * base : 0;             // structuring: legal, agency, monitoring
  parts.developer = p.devfee / 100 * base;
  const cost = Object.values(parts).reduce((a, b) => a + b, 0);

  // The TIF returns part of the new taxes that are still paid after the abatement, so the two never count the same dollar.
  // Today's tax does not count: its share is taken as the price over the whole cost.
  const back = paid => (t.tif ? TIF_SHARE * Math.max(0, paid - taxFull * p.price / (cost || 1)) : 0), tif = back(abated), tax = abated - tif;
  const noi = (egi * FEE - perHome * n - PET_COST * pets - tax) * G ** 3 + officeNet + hotelNet + mallNet + cafeNet + gymNet;   // 2030

  const qre = QUALIFIED * hard * (1 + (p.design + p.cont) / 100), passes = qre > Math.max(5000, p.price);
  const fedOn = t.fed && passes;
  const fed = fedOn ? qre * 0.2 * 0.85 : 0;
  const ohio = t.ohio && fedOn ? Math.min(qre * 0.25, p.ohioMax || 5e6) * 0.965 : 0;
  const resShare = net / (net + (t.retailSpace ? retail : 0) + offices + shops + hotel + center + trade || 1);
  const basis = (qre - (fedOn ? qre * 0.2 : 0)) * resShare;
  const lihtc = lihtcOn ? Math.min(basis * af * (t.lihtcRate / 100), p.lihtcMax || Infinity) * 10 * p.lihtcPrice : 0;

  // Mixed-use credit: large projects with two or more uses. The purchase is left out of its base.
  const uses = [n, offices, (t.retail ? retail : 0) + shops + mall, hotel].filter(x => x > 0).length, eligible = cost - parts.purchase;
  const need = {
    cra: !n ? 'Needs homes.' : p.aff < MIN_CRA ? `Needs ${MIN_CRA}% affordable homes.` : '',
    lihtc: !n ? 'Needs homes.' : p.aff < MIN_LIHTC ? `Needs ${MIN_LIHTC}% affordable homes.` : '',
    fed: passes ? '' : 'Rehabilitation costs must exceed the purchase price.',
    ohio: !passes ? 'Rehabilitation costs must exceed the purchase price.' : t.fed ? '' : 'Needs the federal historic credit.',
    tmud: p.tmudAward ? '' : floors < TMUD.floors && sf < TMUD.sf ? `Needs ${TMUD.floors} floors or ${TMUD.sf.toLocaleString('en-US')} SF.` : eligible <= TMUD.cost ? 'Needs more than $50M in costs without the purchase.' : uses < 2 ? 'Needs two uses, such as homes and a hotel.' : '',
    tif: '', port: own ? 'Already in the real funding.' : '', city: own ? 'Already in the real funding.' : '',
  };
  const tmud = t.tmud && !need.tmud ? (p.tmudAward || Math.min(TMUD.share * eligible, TMUD.max)) * p.tmudPrice : 0;
  const cityLoan = t.city && !own ? Math.min(p.city, cost * CITY.share) : 0, gift = t.city && !own ? CITY.gift : 0;

  const pmt = 12 * (0.065 / 12) / (1 - (1 + 0.065 / 12) ** -360);
  const loan = Math.max(0, Math.min(noi / 0.07 * p.ltv / 100, noi / 1.25 / pmt));
  const debt = loan * pmt;
  let balance = loan;
  const cityPmt = cityLoan * CITY.rate / 12 / (1 - (1 + CITY.rate / 12) ** (-12 * CITY.years)), paid = debt + 12 * cityPmt;
  let cityLeft = cityLoan;
  for (let i = 0; i < 120; i++) balance = balance * (1 + 0.065 / 12) - debt / 12;
  for (let i = 0; i < 120; i++) cityLeft = cityLeft * (1 + CITY.rate / 12) - cityPmt;
  balance += cityLeft;

  const c = Array(13).fill(0);
  const spent = deal?.spent ?? SPENT, lease = (deal?.lease ?? LEASE_UP) * noi;
  c[0] = -spent[0] * cost;
  c[1] = -spent[1] * cost + 0.2 * lihtc + 0.5 * p.grant + gift;
  c[2] = -spent[2] * cost + loan + cityLoan + 0.25 * fed + 0.4 * lihtc + lease + 0.5 * p.grant;
  for (let y = 3; y <= 12; y++) c[y] = noi * G ** (y - 3) - paid;
  c[3] += 0.55 * fed + ohio + tmud + 0.4 * lihtc;
  c[4] += 0.2 * fed;
  const benefit = (taxFull - tax) * G ** 13;
  const fwd = noi * G ** 10 - benefit;
  // What the buyer pays for: five more years of the abatement, and twenty of the TIF, which grows when the abatement ends.
  const pv = benefit * worth(5) + back(taxFull) * G ** 13 * (worth(20) - worth(5));
  // Offices and hotels sell at their own cap rates, after their share of the property tax.
  const fwdOffice = (officeNet - p.ptax * offices * G ** 3) * G ** 10, fwdHotel = (hotelNet - p.ptax * hotel * G ** 3) * G ** 10, fwdCafe = cafeNet * G ** 10, fwdGym = gymNet * G ** 10;
  const sale = Math.max(0, (fwd - fwdOffice - fwdHotel - fwdCafe - fwdGym) / (CAP / 100) + fwdCafe / (p.bcap / 100) + fwdGym / (p.gcap / 100) + fwdOffice / (p.ocap / 100) + fwdHotel / (p.hcap / 100) + pv);
  c[12] += sale * 0.975 - balance;
  // With the funding of a real project, a construction loan covers the wait for the credits. What no source pays is left as a gap,
  // spent in the same years as the costs. No sale is counted, because the homes must stay affordable for decades.
  const paidBy = fed + ohio + lihtc + tmud + p.grant + loan + own, gap = cost - paidBy > 5e4 ? cost - paidBy : 0;
  if (own) for (let y = 0; y <= 12; y++) c[y] = y < 3 ? -gap * spent[y] : noi * G ** (y - 3) - paid;

  const flows = c.map((total, y) => {                          // what each year's total is made of
    if (deal && y < 3) {                                       // the partners pay for the works in full and get the first credits and rents back
      const rent = y === 2 ? Math.max(0, lease) : 0, first = y === 2 ? 0.25 * fed + 0.4 * lihtc : 0, put = Math.max(0, first + (y === 2 ? lease : 0) - total);
      return { put, rent, credit: Math.max(0, total + put - rent), sale: 0 };
    }
    if (total <= 0) return { put: -total, rent: 0, credit: 0, sale: 0 };
    if (y < 3) return { put: 0, rent: 0, credit: total, sale: 0 };
    const rent = Math.max(0, noi * G ** (y - 3) - paid), sold = y === 12 && !own ? Math.min(total - rent, sale * 0.975 - balance) : 0;
    return { put: 0, rent, credit: Math.max(0, total - rent - sold), sale: sold };
  });
  const outflow = flows.reduce((s, f) => s + f.put, 0), inflow = c.reduce((s, x) => s + x, 0) + outflow;
  const credits = fed + ohio + lihtc + tmud + gift + p.grant;
  return {
    n, net, offices, shops, residential, commercial, officeRent, hotel, rooms: ho.n, hotelRent, nightly: ho.n && p.hocc ? hotelRent / (ho.n * 3.65 * p.hocc) : 0, mall, mallRent, cafeSales, gymSales, noi, parts, cost,
    // First full year, 2030. income - management - home costs - tax - offices - hotel - mall = noi.
    running: {
      income: (egi + officeRent * (1 - p.ovac / 100) + mallRent * (1 - p.mvac / 100) + hotelRent + cafeSales + gymSales) * G ** 3, management: (egi + officeRent * (1 - p.ovac / 100) + mallRent * (1 - p.mvac / 100)) * (1 - FEE) * G ** 3,
      ...Object.fromEntries(HOME_COSTS.map(k => [k, (p[k] * n + (k === 'staff' ? PET_COST * pets : 0)) * G ** 3])), taxFull: taxFull * G ** 3, tax: tax * G ** 3, offices: p.oex * offices * G ** 3, hotel: hotelRent * G ** 3 - hotelNet, mall: p.mex * mall * G ** 3, cafe: cafeSales * G ** 3 - cafeNet, gym: gymSales * G ** 3 - gymNet,
    }, cra, lihtcOn, fedOn, passes, fed, ohio, lihtc, tmud, tif, saved, cityLoan, gift, need, credits,
    loan, debt: paid, sale, cash: c, flows, putIn: outflow, received: inflow, profit: inflow - outflow, taxSaved: taxFull - abated,
    spent, names: deal?.names ?? {}, lp: deal && !own ? partners(p, c, flows) : null, own, gap, paidBy, equity: own ? gap : Math.max(0, cost - credits - loan - cityLoan),
    irr: own ? null : irr(c), npv: npv(c, p.goal / 100), multiple: outflow ? inflow / outflow : null,
    yoc: noi / (cost - credits),
  };
}

/** The homes with the rentable areas of the proposal, when they differ from the drawing. */
export const rentable = (mix, deal) => (deal?.area ? Object.fromEntries(Object.entries(mix).map(([k, x]) => [k, deal.area[k] ? { ...x, sf: x.sf * deal.area[k] } : x])) : mix);

/**
 * What the limited partners (LP) get: first their capital back, then their preferred return, which does not compound,
 * then the general partner's capital, and last their share of the rest. New capital earns half a year in its first year.
 */
function partners(p, cash, flows) {
  const share = p.lp / 100;
  let capital = 0, due = 0, general = 0, paid = 0, got = 0;
  const lp = cash.map((total, y) => {
    const call = flows[y].put, put = call * share;
    due += (capital + put / 2) * p.pref / 100; capital += put; general += call - put; paid += put;
    let left = total + call;
    const take = most => { const x = Math.min(left, most); left -= x; return x; };
    const back = take(capital), pref = take(due), other = take(general), all = back + pref + left * p.split / 100;
    capital -= back; due -= pref; general -= other; got += all;
    return all - put;
  });
  return { irr: irr(lp), equity: paid, multiple: paid ? got / paid : null };
}
