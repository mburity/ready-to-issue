// Splits the totals of the financial model into cost lines, by year. It never changes them: every column adds up to the model.
import { G } from './model.js';

export const YEARS = [2027, 2028, 2029];
const SPENT = [0.039, 0.647, 0.314];                                                    // share of the project cost paid in each year

/** Development costs: [{ name, total, years: [2027, 2028, 2029] }], for the result of calc(). */
export function development(r) {
  const p = r.parts;
  const lines = [
    ['Acquisition and closing', p.purchase, 'purchase'], ['Hard costs', p.construction, 'work'], ['Kitchens and bathrooms', p.wet, 'work'], ['Hard cost contingency', p.contingency, 'work'],
    ['Architecture and engineering', p.design, 'early'], ['Environmental remediation', p.environmental, 'early'], ['Legal and title', p.legal, 'early'], ['Permits and entitlements', p.permits, 'early'],
    ['Financing fees and interest', p.finance, 'work'], ['Insurance and taxes during construction', p.holding, 'work'], ['Litigation', p.lawsuits, 'work'],
    ['LIHTC transaction costs', p.lihtc, 'work'], ['Developer fee', p.developer, 'work'], ['Pre-opening marketing', p.leasing, 'late'], ['Hotel furniture and opening', p.hotel, 'late'], ['Mall fit-out and escalators', p.mall, 'work'], ['Bar and bistro fit-out', p.cafe, 'late'], ['Gym equipment', p.gym, 'late'],
  ].filter(x => x[1] > 0);
  const sum = kind => lines.reduce((s, x) => s + (x[2] === kind ? x[1] : 0), 0);
  const early = sum('early'), work = sum('work'), first = SPENT[0] * r.cost;
  // 2027 pays for studies, 2028 for the purchase and most of the works, 2029 for the rest and the opening.
  const a = early ? first / early : 2, b = work ? (SPENT[1] * r.cost - sum('purchase') - (early - first)) / work : -1;
  const fits = a <= 1 && b >= 0 && b <= 1;
  const share = { purchase: [0, 1, 0], early: [a, 1 - a, 0], work: [0, b, 1 - b], late: [0, 0, 1] };
  return lines.map(([name, total, kind]) => ({ name, total, years: (fits ? share[kind] : SPENT).map(x => x * total) }));
}

/** First full year, 2030: { income: EGI, costs: [{ name, total }], total: OPEX with replacement reserves, noi }. */
export function running(r) {
  const o = r.running, costs = [
    ['Payroll and administration', o.staff], ['Repairs and maintenance', o.repair], ['Common area utilities', o.util],
    ['Insurance', o.ins], ['Replacement reserves', o.reserve], ['Marketing and leasing', o.lease],
    ['Real estate taxes', o.tax], ['Management fee', o.management], ['Office operating expenses', o.offices], ['Hotel operating expenses', o.hotel], ['Mall operating expenses', o.mall], ['Bar and bistro operating expenses', o.cafe], ['Gym operating expenses', o.gym],
  ].filter(x => x[1] > 0).map(([name, total]) => ({ name, total }));
  const total = costs.reduce((s, x) => s + x.total, 0);
  return { income: o.income, costs, total, noi: o.income - total };
}

/** The same, for each year of operation. */
export const yearly = r => { const o = running(r); return Array.from({ length: 10 }, (_, i) => ({ year: 2030 + i, income: o.income * G ** i, costs: o.total * G ** i, noi: o.noi * G ** i, debt: r.debt })); };
