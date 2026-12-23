import { alongX } from './layout.js';

// Illustrative partitions and furniture for one unit, following the project's floor plans.
// Local coordinates: u along the facade (0..w), v from the corridor (0) to the windows (d), z from the floor.
// The entry door is always near u = w; toBuilding mirrors units that need it on the other side.
export const DOOR = 3;

export function furnish(type, w, d, corner) {
  const boxes = [], walls = [];
  const box = (mat, u0, v0, u1, v1, h, z = 0) => {
    if (u1 - u0 > 0.05 && v1 - v0 > 0.03) boxes.push({ mat, u0, v0, u1, v1, z0: z, z1: z + h });
  };
  const cut = (a, b, door, add) => {
    if (door === undefined) return add(a, b);
    if (door > a) add(a, door);
    if (door + 2.8 < b) add(door + 2.8, b);
  };
  const wallU = (v, u0, u1, door) => cut(u0, u1, door, (a, b) => walls.push([a, v - 0.16, b, v + 0.16]));
  const wallV = (u, v0, v1, door) => cut(v0, v1, door, (a, b) => walls.push([u - 0.16, a, u + 0.16, b]));

  // Bed with the headboard on a side wall. dir = 1: head at u; dir = −1: head at u, bed to the left.
  const bed = (u, v, dir = 1, bw = 5) => {
    const put = (mat, a, b, v0, v1, h, z) => box(mat, dir > 0 ? u + a : u - b, v0, dir > 0 ? u + b : u - a, v1, h, z);
    put('wood', 0, 0.35, v, v + bw, 3.2);
    put('fabric', 0.35, 6.9, v, v + bw, 1.4);
    put('white', 0.45, 6.8, v + 0.15, v + bw - 0.15, 0.6, 1.4);
    put('accent', 3, 6.85, v + 0.1, v + bw - 0.1, 0.14, 2);
    put('white', 0.6, 2.1, v + 0.4, v + bw / 2 - 0.2, 0.4, 2);
    put('white', 0.6, 2.1, v + bw / 2 + 0.2, v + bw - 0.4, 0.4, 2);
    put('wood', 0.1, 1.5, v - 1.6, v - 0.2, 1.8);
  };
  // Shower against u0, then toilet and basin, along the corridor wall.
  const bath = (u0, u1, depth, doorOnFront) => {
    if (doorOnFront) { wallU(depth, u0, u1, u1 - 3.2); wallV(u1, 0, depth); } else { wallU(depth, u0, u1); wallV(u1, 0, depth, depth - 3.1); }
    if (u0 > 0) wallV(u0, 0, depth);
    box('tile', u0, 0, u1, depth, 0.06);
    if (u1 - u0 > 7) {
      box('white', u0 + 0.3, 0.4, u0 + 3, depth - 0.4, 0.35); box('water', u0 + 0.6, 0.7, u0 + 2.7, depth - 0.7, 0.04, 0.35); box('glass', u0 + 3, 0.4, u0 + 3.08, depth - 0.4, 4.2);
      box('white', u0 + 3.7, 0.3, u0 + 5, 2.6, 1.4); box('white', u0 + 3.6, 0.25, u0 + 5.1, 0.9, 2.6);
      box('wood', u0 + 5.7, 0.3, u1 - 0.3, 2.1, 2.6); box('white', u0 + 5.65, 0.25, u1 - 0.25, 2.15, 0.2, 2.6);
    } else {
      box('white', u0 + 0.4, 0.3, u1 - 0.4, 3, 0.35); box('water', u0 + 0.7, 0.6, u1 - 0.7, 2.7, 0.04, 0.35); box('glass', u0 + 0.4, 3, u1 - 0.4, 3.08, 4.2);
      box('white', u0 + 0.3, 3.7, u0 + 2.6, 5, 1.4); box('white', u0 + 0.25, 3.6, u0 + 0.9, 5.1, 2.6);
      box('wood', u0 + 0.3, 5.6, u0 + 2.1, depth - 0.3, 2.6); box('white', u0 + 0.25, 5.55, u0 + 2.15, depth - 0.25, 0.2, 2.6);
    }
  };
  // Kitchen run on the right-hand party wall.
  const kitchen = (v0, v1) => {
    box('cabinet', w - 2.3, v0 + 2.62, w - 0.3, v1, 2.8); box('white', w - 2.4, v0 + 2.62, w - 0.25, v1, 0.18, 2.8);
    box('metal', w - 2.5, v0, w - 0.25, v0 + 2.6, 4.3);
    box('dark', w - 2, v1 - 2.4, w - 0.7, v1 - 0.7, 0.06, 2.98); box('metal', w - 1.9, v0 + 3.6, w - 0.8, v0 + 5.2, 0.06, 2.98);
  };
  const sofaRight = (u1, v0, len) => {
    box('sofa', u1 - 3, v0, u1 - 0.3, v0 + len, 1.3); box('sofa', u1 - 1.1, v0, u1 - 0.3, v0 + len, 2.6);
    box('sofa', u1 - 3, v0, u1 - 0.3, v0 + 0.6, 1.9); box('sofa', u1 - 3, v0 + len - 0.6, u1 - 0.3, v0 + len, 1.9);
  };
  const sofaLeft = (u0, v0, len) => {
    box('sofa', u0 + 0.3, v0, u0 + 3, v0 + len, 1.3); box('sofa', u0 + 0.3, v0, u0 + 1.1, v0 + len, 2.6);
    box('sofa', u0 + 0.3, v0, u0 + 3, v0 + 0.6, 1.9); box('sofa', u0 + 0.3, v0 + len - 0.6, u0 + 3, v0 + len, 1.9);
  };
  const table = (u, v, s = 2.8, seats = 4) => {
    box('wood', u, v, u + s, v + s, 0.16, 2.3); box('wood', u + s / 2 - 0.25, v + s / 2 - 0.25, u + s / 2 + 0.25, v + s / 2 + 0.25, 2.3);
    const c = u + s / 2 - 0.7, k = v + s / 2 - 0.7;
    if (seats === 4) for (const y of [v - 1.5, v + s + 0.1]) box('fabric', c, y, c + 1.4, y + 1.4, 1.5);
    for (const x of [u - 1.5, u + s + 0.1]) box('fabric', x, k, x + 1.4, k + 1.4, 1.5);
  };
  const plant = (u, v) => { box('wood', u, v, u + 1, v + 1, 1.2); box('plant', u - 0.4, v - 0.4, u + 1.4, v + 1.4, 1.8, 1.2); };

  if (type === 'of') {                                           // open office: desks by the windows, meeting room and pantry by the corridor
    const room = Math.min(13, w - 6);
    wallU(9, 0, room, room - 3.3); wallV(room, 0, 9);
    box('wood', 2.4, 3, room - 2.4, 6, 0.2, 2.3); box('wood', 3.6, 4.2, room - 3.6, 4.8, 2.3);
    for (let u = 3; u < room - 3.2; u += 2.6) for (const v of [1.3, 6.3]) box('fabric', u, v, u + 1.4, v + 1.4, 1.5);
    if (w > 20) { box('cabinet', room + 0.8, 0.3, w - 5, 2.3, 2.9); box('white', room + 0.7, 0.25, w - 4.9, 2.4, 0.18, 2.9); }
    for (let u = 2.4; u + 6.6 < w; u += 10.5) for (let v = 11.4; v + 5 < d; v += 9.6) {
      box('white', u, v, u + 6, v + 4.8, 0.18, 2.3); box('metal', u + 0.4, v + 2.2, u + 5.6, v + 2.6, 2.3);
      for (const a of [u + 0.7, u + 3.7]) {
        box('dark', a, v + 1.6, a + 1.6, v + 1.75, 1.1, 2.5); box('dark', a, v + 3.05, a + 1.6, v + 3.2, 1.1, 2.5);
        box('accent', a, v - 1.5, a + 1.5, v - 0.1, 1.6); box('accent', a, v + 4.9, a + 1.5, v + 6.3, 1.6);
      }
    }
    if (w > 14) plant(w - 1.8, d - 2);
  } else if (type === 'sh') {                                    // shop: shelves on the walls, tables in the middle, counter near the door
    box('shelf', 0.3, 1, 1.8, d - 2, 4.3);
    box('white', w - 6.8, 5, w - 4.8, Math.min(12, d - 4), 3.2); box('dark', w - 6.3, 6, w - 5.3, 7, 0.8, 3.2);
    for (let u = 4.6; u + 4 < w - 7.4; u += 8) for (let v = 4; v + 3 < d - 2; v += 7) { box('wood', u, v, u + 4, v + 3, 2.5); box('accent', u + 0.5, v + 0.5, u + 1.8, v + 2.4, 0.5, 2.5); box('fabric', u + 2.2, v + 0.5, u + 3.5, v + 2.4, 0.4, 2.5); }
    for (let v = 15; v + 2 < d; v += 5) box('shelf', w - 2, v, w - 0.4, v + 4, 4.3);
  } else if (type === 'st' && w < 17 && d > 24) {                       // deep studio on the street and rear facades
    bath(0, 8.4, 6.1);
    box('cabinet', 0.3, 6.5, 7.6, 8.4, 4.4);
    box('rug', 0.8, 10, 8.4, 17.2, 0.05); sofaLeft(0, 10.4, 6); box('wood', 4.4, 12, 6, 15, 1.2);
    kitchen(5, 14.6); bed(0.3, d - 7.6); table(w - 4.9, d - 9.2, 2.6, 2); plant(w - 2, d - 2.2);
  } else if (type === 'st') {
    bath(0, 6, 8);
    kitchen(4.4, 12.8);
    bed(0.3, d - 6.4);
    if (w > 17) {
      box('cabinet', 0.3, 8.5, 2.3, Math.min(14, d - 8.6), 4.4);
      table(w / 2 - 1.2, 9.5, 2.8);
      box('rug', w - 7.6, d - 9.6, w - 0.6, d - 1.4, 0.05); sofaRight(w, d - 9, 7); box('wood', w - 5.8, d - 7, w - 4.4, d - 4, 1.2);
      if (d > 28) { box('wood', 0.4, d - 13.5, 2.4, d - 9.6, 2.5); box('fabric', 2.6, d - 12.3, 4, d - 10.9, 1.5); }
    } else { sofaLeft(0, 8.8, 4.8); table(w - 4.6, d - 7.4, 2.4, 2); plant(w - 1.8, d - 2); }
  } else if (type === 'b1') {
    const bw = Math.min(12, Math.max(9.6, w * 0.46)), bd = Math.min(13, d - 9.6);
    bath(0, 6, 8);
    wallU(d - bd, 0, bw, bw - 3.3); wallV(bw, d - bd, d);
    bed(0.3, d - 6.6); box('cabinet', 0.3, d - bd + 0.3, bw - 3.8, d - bd + 2.2, 4.4);
    kitchen(4.4, 12.8);
    box('rug', bw + 0.6, d - 9.6, w - 0.6, d - 1.4, 0.05); sofaRight(w, d - 9, 7);
    if (w - bw > 7) box('wood', w - 5.6, d - 7, w - 4.2, d - 4, 1.2);
    table(Math.min(w - 6.6, 8.6), Math.max(4.2, d - bd - 5), 2.6);
  } else if (corner) {                                           // corner two-bedroom: living room lit from the side facade
    const bd = 12.4, half = Math.max(12, w * 0.55), b0 = w - 13.6, b1 = w - 5.2;
    bath(b0, b1, 6.1);
    wallU(d - bd, 0, half, half - 3.3); wallU(d - bd, half, w, half + 0.5); wallV(half, d - bd, d);
    bed(0.3, d - 7.6); bed(w - 0.3, d - 7.6, -1);
    box('cabinet', 0.3, d - bd + 0.3, half - 4, d - bd + 2.1, 4.4); box('cabinet', half + 4, d - bd + 0.3, w - 0.3, d - bd + 2.1, 4.4);
    const k0 = Math.max(4.8, b0 - 10.6);
    box('cabinet', k0 + 2.52, 0.3, b0 - 0.3, 2.3, 2.8); box('white', k0 + 2.52, 0.25, b0 - 0.25, 2.4, 0.18, 2.8); box('metal', k0, 0.25, k0 + 2.5, 2.5, 4.3);
    box('dark', b0 - 2.6, 0.7, b0 - 0.9, 2, 0.06, 2.98); box('metal', k0 + 4, 0.8, k0 + 5.6, 1.9, 0.06, 2.98);
    box('white', k0 + 2.6, 5.4, k0 + 8.6, 7.7, 3); for (const i of [0, 1, 2]) box('fabric', k0 + 3.2 + i * 2, 8.1, k0 + 4.4 + i * 2, 9.3, 2.3);
    box('rug', 0.5, 7.4, 7.6, d - bd - 0.4, 0.05); sofaLeft(0, 8, 5.8);
    table(w - 7.6, 8.8, 2.8);
  } else {                                                       // two-bedroom with the living room between the bedrooms
    const bd = Math.min(13, d - 9.6), bw = Math.min(11.5, Math.max(8.8, (w - 9) / 2 - 0.4));
    bath(0, 6, 8);
    for (const right of [false, true]) {
      const a = right ? w - bw : 0, b = right ? w : bw;
      wallU(d - bd, a, b, right ? a + 0.5 : b - 3.3); wallV(right ? a : b, d - bd, d);
      bed(right ? w - 0.3 : 0.3, d - 6.6, right ? -1 : 1);
      if (right) box('cabinet', a + 4, d - bd + 0.3, b - 0.3, d - bd + 2.1, 4.4); else box('cabinet', a + 0.3, d - bd + 0.3, b - 3.9, d - bd + 2.1, 4.4);
    }
    box('rug', bw + 0.8, d - 9.6, w - bw - 0.8, d - 1.4, 0.05); sofaRight(w - bw, d - 9, 7); box('wood', bw + 0.4, d - 7.6, bw + 1.6, d - 3.6, 1.6);
    kitchen(4.4, Math.min(12.8, d - bd - 0.4)); table(w / 2 - 1.4, Math.max(2.4, d - bd - 5), 3);
  }
  return { boxes, walls };
}


/** Converts a local rectangle to building coordinates. */
export function toBuilding(unit, u0, v0, u1, v1) {
  if (unit.flip) { const w = unit.x1 - unit.x0; [u0, u1] = [w - u1, w - u0]; }
  switch (unit.side) {
    case 'N': return [unit.x0 + u0, unit.y0 + v0, unit.x0 + u1, unit.y0 + v1];
    case 'S': return [unit.x0 + u0, unit.y1 - v1, unit.x0 + u1, unit.y1 - v0];
    case 'E': return [unit.x0 + v0, unit.y0 + u0, unit.x0 + v1, unit.y0 + u1];
    default: return [unit.x1 - v1, unit.y0 + u0, unit.x1 - v0, unit.y0 + u1];
  }
}
export function unitSize(unit) {
  const dx = unit.x1 - unit.x0, dy = unit.y1 - unit.y0;
  return alongX(unit) ? [dx, dy] : [dy, dx];
}
