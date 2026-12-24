// Splits the totals of the financial model into cost lines, by year. It never changes them: every column adds up to the model.
import { G } from './model.js';

// Shares of the model's fixed amounts. The totals come from the model; how they split is this site's estimate.
const SOFT = { legal: 2.4, permits: 2, finance: 6, holding: 4 };                        // $ per SF, 14.4 in all
const HOME = [['Staff and administration', 1250], ['Repairs and maintenance', 850], ['Utilities for shared areas', 700], ['Insurance', 600], ['Reserve for big repairs', 400], ['Marketing and leasing', 200]];   // $ per home, 4,000 in all
export const YEARS = [2027, 2028, 2029];
const SPENT = [0.039, 0.647, 0.314];                                                    // share of the project cost paid in each year

/** Development costs: [{ name, total, years: [2027, 2028, 2029] }], for the result of calc(). */
export function development(r, sf) {
  const p = r.parts, soft = SOFT.legal + SOFT.permits + SOFT.finance + SOFT.holding, other = p.other - p.leasing;
  const lines = [
    ['Building purchase and closing', p.purchase, 'purchase'],
    ['Construction', p.construction, 'work'],
    ['Contingency', p.contingency, 'work'],
    ['Design and engineering', p.design, 'early'],
    ['Environmental cleanup', p.environmental, 'early'],
    ['Legal and title', other * SOFT.legal / soft, 'early'],
    ['Permits and approvals', other * SOFT.permits / soft, 'early'],
    ['Loan fees and interest', other * SOFT.finance / soft, 'work'],
    ['Insurance and taxes during the works', other * SOFT.holding / soft, 'work'],
    ['Tax credit paperwork (LIHTC)', p.lihtc, 'work'],
    ['Marketing before opening', p.leasing, 'late'],
  ].filter(x => x[1] > 0);
  const sum = kind => lines.reduce((s, x) => s + (x[2] === kind ? x[1] : 0), 0);
  const early = sum('early'), work = sum('work'), first = SPENT[0] * r.cost;
  // 2027 pays for studies, 2028 for the purchase and most of the works, 2029 for the rest and the opening.
  const a = early ? first / early : 2, b = work ? (SPENT[1] * r.cost - sum('purchase') - (early - first)) / work : -1;
  const fits = a <= 1 && b >= 0 && b <= 1;
  const share = { purchase: [0, 1, 0], early: [a, 1 - a, 0], work: [0, b, 1 - b], late: [0, 0, 1] };
  return lines.map(([name, total, kind]) => ({ name, total, years: (fits ? share[kind] : SPENT).map(x => x * total) }));
}

/** Running costs in the first full year, 2030: { income, costs: [{ name, total }], total, left }. */
export function running(r) {
  const o = r.running, costs = [
    ...HOME.map(([name, x]) => [name, o.homes * x / 4000]),
    ['Property tax', o.tax], ['Management company', o.management], ['Office running costs', o.offices],
  ].filter(x => x[1] > 0).map(([name, total]) => ({ name, total }));
  const total = costs.reduce((s, x) => s + x.total, 0);
  return { income: o.income, costs, total, left: o.income - total };
}

/** The same, for each year of operation. */
export const yearly = r => { const o = running(r); return Array.from({ length: 10 }, (_, i) => ({ year: 2030 + i, income: o.income * G ** i, costs: o.total * G ** i, left: o.left * G ** i, loan: r.debt })); };
