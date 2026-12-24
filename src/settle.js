// Moves the walls of rooms and corridors that would end on a window to the nearest solid part of the facade.
// A wall moves as a whole line, with everything on both sides of it, so corridors stay straight and rooms keep touching.
import { stops, meets, choices } from './windows.js';

const FAR = 3.6, HALL = 4.5;                         // how far a line may move; narrowest corridor, between the middle of its walls
const X = 0, Y = 1, near = (a, b) => Math.abs(a - b) < 0.06;
const span = (pts, k) => [Math.min(...pts.map(p => p[k])), Math.max(...pts.map(p => p[k]))];
const isLift = r => /^elevator/i.test(r.name), isStair = r => /^stair/i.test(r.name), fixed = r => /garage|ramp/i.test(r.name);
const corners = ([x0, y0, x1, y1]) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** items: [{ pts, name, levels, still }], changed in place. windows: see windowsOf. onFacade(axis, at, from, to, level). */
function settle(items, windows, onFacade, door) {
  const first = new Map(items.map(r => [r, r.pts.map(p => [...p])]));
  const edges = (r, k) => r.pts.map((p, i) => [p, r.pts[(i + 1) % r.pts.length]]).filter(([p, q]) => near(p[k], q[k])).map(([p, q]) => ({ r, at: p[k], from: Math.min(p[1 - k], q[1 - k]), to: Math.max(p[1 - k], q[1 - k]) }));
  const share = (a, b) => a.levels.some(l => b.levels.includes(l));
  /** Ends of a line that meet a window, over all the levels it crosses, and the places it could move to. */
  const glass = (list, k, at) => {
    const seen = new Set(), spots = []; let bad = 0;
    for (const { r, from, to } of list) for (const level of r.levels) for (const [side, end] of [[k === X ? 'S' : 'W', from], [k === X ? 'N' : 'E', to]]) {
      const key = `${level}${side}${end.toFixed(1)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const open = stops(windows(level, side, end, at));
      if (!open) continue;
      if (!meets(open, at)) bad++;
      spots.push(...choices(open, at, -Infinity, Infinity, FAR).map(([p]) => p));
    }
    return { bad, spots };
  };
  const sizes = (pts) => [X, Y].map(k => { const [a, b] = span(pts, k); return b - a; });
  /** Rooms keep a useful size, corridors stay wide enough, and what touched still touches. */
  const works = moved => moved.every(r => {
    const was = sizes(first.get(r)), now = sizes(r.pts);
    if (isLift(r) && !now.every((n, i) => n > was[i] - 0.3 && n < was[i] + 2.6 && Math.round(n / 8) === Math.round(was[i] / 8))) return false;
    if (isStair(r) && !now.every((n, i) => n > was[i] - 0.3)) return false;
    if (!now.every((n, i) => n >= Math.min(was[i], Math.max(4, was[i] * (r.strip ? 0.88 : 0.7))))) return false;
    if (door !== undefined && /lobby/i.test(r.name)) { const [a, b] = span(r.pts, X), [c, d] = span(first.get(r), X); if (c < door - 3 && d > door + 3 && (a > door - 3.5 || b < door + 3.5)) return false; }
    return items.every(o => {
      if (o === r || !share(o, r)) return true;
      for (const k of [X, Y]) {
        const [a0, a1] = span(first.get(r), k), [b0, b1] = span(first.get(o), k), [c0, c1] = span(first.get(r), 1 - k), [d0, d1] = span(first.get(o), 1 - k);
        if (Math.min(c1, d1) - Math.max(c0, d0) < 0.5) continue;
        const gap = Math.max(b0 - a1, a0 - b1);
        if (gap < -0.1) continue;
        const [p0, p1] = span(r.pts, k), [q0, q1] = span(o.pts, k), left = b0 - a1 > a0 - b1 ? q0 - p1 : p0 - q1;
        if (gap < 0.1 ? Math.abs(left - gap) > 0.05 : left < Math.min(gap, HALL) - 0.01) return false;
      }
      return true;
    });
  });
  const shift = (list, k, at, to) => { const moved = [...new Set(list.map(e => e.r))]; for (const r of moved) for (const p of r.pts) if (near(p[k], at)) p[k] = to; return moved; };
  for (let turn = 0; turn < 3; turn++) {
    let changed = false;
    for (const k of [X, Y]) {
      const all = items.flatMap(r => edges(r, k)), lines = [];
      for (const e of all) { const l = lines.find(q => near(q.at, e.at)); if (l) l.list.push(e); else lines.push({ at: e.at, list: [e] }); }
      const move = (at, list) => {
        const { bad, spots } = glass(list, k, at);
        if (!bad) return true;
        if (list.some(({ r, from, to }) => r.still || r.levels.some(l => onFacade(k, at, from, to, l)))) return false;
        const tried = [...new Set(spots.map(p => +p.toFixed(2)))].map(p => ({ p, bad: glass(list, k, p).bad })).filter(t => t.bad < bad).sort((a, b) => a.bad - b.bad || Math.abs(a.p - at) - Math.abs(b.p - at));
        for (const { p } of tried) { const moved = shift(list, k, at, p); if (works(moved)) { changed = true; return true; } shift(list, k, p, at); }
        return false;
      };
      // the whole line first, then each stretch of it that stands apart
      for (const { at, list } of lines) if (!move(at, list)) {
        const parts = [];
        for (const e of [...list].sort((p, q) => p.from - q.from)) { const last = parts.at(-1); if (last && e.from < last.to + 0.6) { last.list.push(e); last.to = Math.max(last.to, e.to); } else parts.push({ list: [e], to: e.to }); }
        if (parts.length > 1) for (const p of parts) move(at, p.list);
      }
    }
    if (!changed) break;
  }
}

/** Where the walls still end inside a window: [[level, side, line, at]]. */
function leftOver(items, windows) {
  const out = [];
  for (const r of items) r.pts.forEach((p, i) => {
    const q = r.pts[(i + 1) % r.pts.length], k = near(p[X], q[X]) ? X : Y, at = p[k], [from, to] = [p[1 - k], q[1 - k]].sort((a, b) => a - b);
    for (const level of r.levels) for (const [side, end] of [[k === X ? 'S' : 'W', from], [k === X ? 'N' : 'E', to]]) { const open = stops(windows(level, side, end, at)); if (open && !meets(open.filter(q => q[2]), at)) out.push([level, side, end, at]); }
  });
  return out;
}

/** Puts the doors of a room back on its walls after a move. */
const doors = (r, pts) => r.doors.map(([side, at, wide = 3]) => {
  if (at === undefined) return [side];
  const k = side === 'S' || side === 'N' ? X : Y, [lo, hi] = span(pts, k);
  return [side, Math.min(hi - wide - 0.4, Math.max(lo + 0.4, at)), wide];
});

/** The plan of a building with its lines settled: { core, rooms, homes, ground }, and the ends that stay on glass. b: see study(). */
export function settled(b, windows, onFacade, wells) {
  const drawn = b.design === 'real';                   // follows a published plan: its walls stay, and only the bars of the windows move
  const upper = b.levels.map((_, i) => i + 1).slice(1), items = [], all = [1, ...upper];
  const put = (pts, name, levels, more) => { const r = { pts: pts.map(p => [...p]), name, levels, still: fixed({ name }), ...more }; items.push(r); return r; };
  const area = (x0, y0, x1, y1, levels) => put(corners([x0, y0, x1, y1]), 'homes', levels, { strip: true });
  const own = b.ground.core, core = b.core.map(r => put(r.pts, r.name, own ? upper : all, r.still && { still: true }));
  const byLevel = new Map(), known = new Map();
  for (const level of upper) {
    const list = b.rooms?.(level) ?? [], key = JSON.stringify(list);
    if (known.has(key)) known.get(key).forEach(r => r.levels.push(level)); else known.set(key, list.map(r => put(r.pts, r.name, [level])));
    byLevel.set(level, list.map((r, i) => [r, known.get(key)[i]]));
  }
  const homes = b.homes.map(h => h.strips.map(s => area(s.x0, s.y0, s.x1, s.y1, h.levels)));
  const base = (own ?? []).map(r => put(r.pts, r.name, [1])), rooms = b.ground.rooms.map(r => put(r.pts, r.name, [1]));
  const strips = b.ground.strips.map(s => area(s.x0, s.y0, s.x1, s.y1, [1])), flex = (b.ground.flex ?? []).map(([, ...q]) => area(...q.slice(0, 4), [1]));
  for (const w of wells) put(corners(w), 'well', all.filter(l => l >= (w[4] ?? 2)), { still: true });
  if (!drawn) settle(items, windows, onFacade, b.door);
  // the ground floor has other windows: its own lines move once more, and the stairs may only grow
  let low = base;
  if (!own) low = b.core.map((r, i) => { core[i].levels = upper; return put(core[i].pts, r.name, [1]); });
  const ground = items.filter(r => r.levels.includes(1));
  if (!drawn) settle(ground, (level, ...q) => (level === 1 ? windows(1, ...q) : null), onFacade, b.door);
  if (!own) items.push(...low);
  const back = (r, item) => ({ ...r, pts: item.pts, doors: doors(r, item.pts) }), size = (s, item) => { const [x0, x1] = span(item.pts, X), [y0, y1] = span(item.pts, Y); return { ...s, x0, y0, x1, y1 }; };
  return {
    ends: leftOver(items.filter(r => r.name !== 'well'), windows),
    core: b.core.map((r, i) => back(r, core[i])), rooms: level => (byLevel.get(level) ?? []).map(([r, item]) => back(r, item)),
    homes: b.homes.map((h, i) => ({ ...h, strips: h.strips.map((s, j) => size(s, homes[i][j])) })),
    ground: { ...b.ground, core: (own ?? b.core).map((r, i) => back(r, low[i])), rooms: b.ground.rooms.map((r, i) => back(r, rooms[i])), strips: b.ground.strips.map((s, i) => size(s, strips[i])),
      flex: (b.ground.flex ?? []).map(([side, , , , , ...more], i) => { const s = size({}, flex[i]); return [side, s.x0, s.y0, s.x1, s.y1, ...more]; }) },
  };
}
