import { START_COST } from './costs.js';
import { makeLayout, strip, box, poly } from './layout.js';
import { designs, room } from './study.js';
import { shelves, cafe, plant, stool, table } from './fittings.js';

// Superior Lofts. Floors, homes and walls come from the project's Rhino model and ground-floor plan.
const u = (tag, type, side, x0, y0, x1, y1, extra) => ({ tag, type, side, x0, y0, x1, y1, extra,
  corner: side === 'N' || side === 'S' ? x0 < 1.5 || x1 > 89.5 : false, flip: (side === 'N' || side === 'S') && x0 + x1 > 91 });
const NORTH = [
  u('N1', 'b2', 'N', 1.3, 121.7, 30.2, 148.7), u('N2', 'st', 'N', 30.2, 121.7, 45.5, 148.7),
  u('N3', 'st', 'N', 45.5, 121.7, 60.8, 148.7), u('N4', 'b2', 'N', 60.8, 121.7, 89.7, 148.7),
];
const SOUTH = [
  u('S1', 'b2', 'S', 1.3, 1.3, 30.2, 28.7), u('S2', 'st', 'S', 30.2, 1.3, 45.5, 28.7), u('S3', 'st', 'S', 45.5, 1.3, 60.8, 28.7),
];
const WEST = [
  u('W1', 'st', 'W', 1.3, 78, 32, 98.4), u('W2', 'st', 'W', 1.3, 58.2, 32, 78), u('W3', 'st', 'W', 1.3, 34.7, 32, 58.2),
];
const EAST = [
  u('E1', 'st', 'E', 66.7, 108, 89.7, 121.7), u('E2', 'st', 'E', 66.7, 94.8, 89.7, 108), u('E3', 'st', 'E', 66.7, 75, 89.7, 94.8),
];
const TYPICAL = [...NORTH, ...SOUTH, u('S4', 'b2', 'S', 60.8, 1.3, 89.7, 28.7), ...WEST, ...EAST,
  u('E4', 'st', 'E', 66.7, 52.2, 89.7, 75), u('E5', 'st', 'E', 66.7, 28.7, 89.7, 52.2)];
// Levels 2 to 4 as drawn in the project: 35 studios and 12 two-bedrooms.
const PROJECT = {
  2: [...NORTH, ...SOUTH, u('S4', 'b2', 'S', 60.8, 1.3, 89.7, 28.7, { x0: 66.7, y0: 28.7, x1: 89.7, y1: 45.3 }), ...WEST, ...EAST,
    u('E4', 'st', 'E', 66.7, 45.3, 89.7, 75)],
  3: TYPICAL, 4: TYPICAL,
};

const PROJECT_UNITS = [2, 3, 4].flatMap(f => PROJECT[f].map(x => ({ ...x, floor: f })));

// Side windows per level, read from the model (y ranges).
const WINDOWS = {
  2: { W: [[17.4, 22.4], [37, 42], [49.6, 55.2], [66, 71.6], [81.9, 87.5], [125.2, 130.2]],
    E: [[17.4, 22.4], [52.9, 57.1], [67.2, 70.9], [85.8, 89.5], [99.2, 102.9], [112.2, 115.9], [125.7, 129.3]] },
  3: { W: [[17.4, 22.4], [37, 42], [49.6, 55.2], [66, 71.6], [81.9, 87.5], [98.8, 104.4], [107.7, 113.3], [125.2, 130.2]],
    E: [[17.4, 22.4], [32.5, 35.5], [38.1, 41.9], [57.1, 60.9], [67.6, 71.3], [85.8, 89.5], [99.2, 102.9], [112.2, 115.9], [125.7, 129.3]] },
  4: { W: [[17.4, 22.4], [37, 42], [49.6, 55.2], [66, 71.6], [81.9, 87.5], [98.8, 104.4], [107.7, 113.3], [125.2, 130.2]],
    E: [[17.4, 22.4], [32.5, 35.5], [38.1, 41.9], [58.5, 61.5], [67.2, 70.9], [85.8, 89.5], [99.2, 102.9], [112.2, 115.9], [125.7, 129.3]] },
};

// Windows of the two short facades, the same on every upper level, and the long ones listed above.
const FRONT = [4.5, 18.6, 32.9, 47, 61.2, 75.5].map(x => [x, x + 11.25, [x + 3.6, x + 7.6]]);
const windows = (floor, side, line) => {
  const edge = { S: 1.3, N: 148.7, W: 1.3, E: 89.7 }[side];
  return Math.abs(line - edge) > 2 ? null : side === 'S' || side === 'N' ? FRONT : WINDOWS[floor]?.[side] ?? null;
};

const CORE = [box('lift', 'Elevator', 46.4, 67.4, 52.4, 80.4), box('lift', 'Elevator', 46.4, 80.7, 52.4, 93.7), box('stair', 'Stair 1', 52.7, 67.4, 60.5, 93.7)];
const UPPER_SPACES = [
  ...CORE,
  box('stair', 'Stair 2', 1.3, 98.6, 10, 115.6), box('support', 'Service room', 10.3, 98.6, 31.9, 115.6),
  box('support', 'Service room', 38.4, 99.6, 60.6, 115.6), box('support', 'Shared support room', 38.4, 34.8, 60.6, 61.4),
];
const GROUND_SPACES = [
  poly('retail', 'East retail', [61.5, 1.3], [61.5, 67.2], [60.9, 67.2], [60.9, 94], [52.6, 94], [52.6, 124], [73.6, 124], [73.6, 128], [89.7, 128], [89.7, 1.3]),
  poly('retail', 'West retail', [14.7, 1.3], [14.7, 56.2], [1.3, 56.2], [1.3, 91.4], [10.2, 91.4], [10.2, 115.7], [12.5, 115.7],
    [12.5, 124], [46.1, 124], [46.1, 94], [46, 94], [46, 67], [43.5, 67], [43.5, 1.3]),
  poly('lobby', 'Residential lobby', [43.5, 1.3], [43.5, 67], [61.5, 67], [61.5, 1.3]),
  ...CORE,
  box('stair', 'Stair 2', 1.3, 91.7, 10, 115.6), box('support', 'Bike room', 12.5, 129.3, 31.2, 148.7),
  box('support', 'Building services', 31.2, 129.3, 58.1, 148.7), box('support', 'Service room', 73.6, 128, 89.7, 148.7),
  box('support', 'Loading', 1.3, 1.3, 14.7, 31.3), box('support', 'Refuse', 1.3, 31.3, 14.7, 56.2),
];

// Fixed walls, stairs and equipment.
// Rectangles are [x0, y0, x1, y1] in feet.
const CORE_WALLS = [
  [46, 67, 46.5, 94], [52.3, 67, 52.8, 94], [60.4, 67, 60.9, 94], [46, 80.3, 52.8, 80.8],
  [46, 67, 47.6, 67.5], [51.1, 67, 55.6, 67.5], [58.6, 67, 60.9, 67.5], [46, 93.5, 47.6, 94], [51.1, 93.5, 60.9, 94],
];
const WALLS = {
  upper: [
    ...CORE_WALLS,
    // stair 2 and service room
    [1.2, 98.2, 32.2, 98.7], [1.2, 115.5, 4.7, 116], [7.7, 115.5, 13, 116], [16, 115.5, 32, 116], [9.9, 98.4, 10.4, 115.7], [31.8, 98.4, 32.2, 116],
    // central service room
    [38.1, 99.3, 60.9, 99.7], [38.1, 99.5, 38.5, 115.7], [38.1, 115.5, 60.9, 115.9], [60.5, 99.5, 60.9, 101.7], [60.5, 104.7, 60.9, 115.7],
    // shared support room
    [38.1, 34.5, 60.9, 34.9], [38.1, 34.7, 38.5, 61.5], [38.1, 61.3, 55.8, 61.7], [58.8, 61.3, 60.9, 61.7], [60.5, 34.7, 60.9, 61.5],
  ],
  ground: [
    ...CORE_WALLS,
    [1.3, 31.1, 14.9, 31.5], [1.3, 56, 14.9, 56.4], [14.5, 1.3, 14.9, 22.3], [14.5, 25.3, 14.9, 47.2], [14.5, 50.2, 14.9, 56.4],
    [1.3, 91.2, 10.4, 91.6], [10, 91.2, 10.4, 115.9], [1.3, 115.5, 4.5, 115.9], [7.5, 115.5, 12.7, 115.9],
    [12.3, 115.5, 12.7, 125.2], [12.3, 128.2, 12.7, 148.7], [12.3, 123.8, 46.3, 124.2], [52.4, 123.8, 73.8, 124.2],
    [12.3, 129.1, 18.5, 129.5], [21.5, 129.1, 40.3, 129.5], [43.3, 129.1, 58.3, 129.5], [31, 129.1, 31.4, 148.7], [57.9, 129.1, 58.3, 148.7],
    [73.4, 97.6, 73.8, 148.7], [73.4, 127.8, 77.7, 128.2], [80.7, 127.8, 89.7, 128.2], 
    [45.9, 93.8, 46.3, 124.2], [52.4, 93.8, 52.8, 124.2],   // corridor from the rear elevator to the back of the building
   
    [43.3, 1.3, 43.7, 55.1], [43.3, 58.1, 43.7, 67.2], [43.3, 66.8, 46, 67.2],
    [61.3, 1.3, 61.7, 55.1], [61.3, 58.1, 61.7, 67.2], [60.5, 66.8, 61.7, 67.2],
  ],
};
/** Two-run stairs. The first run climbs toward the landing, the second comes back above it. */
const STAIRS = [
  { up: [53, 56.5], down: [57, 60.2], y0: 76.5, y1: 85 },
  { up: [1.9, 5.6], down: [5.9, 9.6], y0: 103.4, y1: 111.2 },
];
const LIFTS = [[46.9, 68.3, 51.9, 79.6], [46.9, 81.4, 51.9, 92.7]];
const LIFT_DOORS = [[47.6, 67.1, 51.1, 67.3], [47.6, 93.7, 51.1, 93.9]];
const COLUMNS = [15.1, 30, 45, 59.9, 74.8].flatMap(x => [24.9, 49.8, 74.5, 99.3, 124.2].map(y => [x, y])).filter(([x, y]) => !(x === 59.9 && y === 74.5));

const FITTINGS = {
  upper: [
    ...shelves(38.8, 113.1, 60.3, 115.4, 7), ...shelves(29.5, 99.1, 31.7, 112, 5),
    ...shelves(38.6, 44, 40.6, 58, 5), ...table(44.7, 48.9, 54.7, 53.6, 4),
    ...[0, 1, 2, 3, 4].flatMap(i => [['white', 43 + i * 2.6, 35.2, 45.4 + i * 2.6, 37.6, 0, 3], ['dark', 43.7 + i * 2.6, 37.6, 44.7 + i * 2.6, 37.66, 1, 2]]), ...plant(58.6, 37),
    ['sofa', 42.9, 77.2, 45.7, 83.8, 0, 1.4], ['sofa', 44.8, 77.2, 45.7, 83.8, 1.4, 2.6], ...plant(44.7, 75), ...plant(44.7, 86.2),
  ],
  ground: [
    ...Array.from({ length: 9 }, (_, i) => ['metal', 13.8 + i * 2, 141.5, 14.1 + i * 2, 147, 0, 3]),
    ['metal', 33, 141.4, 38, 146.4, 0, 4.3], ['metal', 39, 141.4, 44, 146.4, 0, 4.3], ...shelves(47, 143, 57, 146.4, 5), ...shelves(84.7, 130, 89.3, 147, 5),
    ...[0, 1, 2].map(i => ['dark', 2 + i * 3.2, 51.2, 4.8 + i * 3.2, 54.8, 0, 3.6]), ['metal', 2, 34, 7, 42, 0, 4],
    ['white', 5.3, 5, 11.7, 17, 0.8, 4.5], ['white', 5.3, 17, 11.7, 21.8, 0.8, 3.4], ['dark', 5.6, 18, 11.4, 20.6, 3.4, 3.46],
    ['wood', 44.6, 34, 46.9, 44, 0, 3.4], ...shelves(59.9, 28, 61.2, 42, 7),
    ['rug', 46.9, 15.5, 58, 24.5, 0.03, 0.08], ['sofa', 55.6, 16.7, 58.6, 23.7, 0, 1.4], ['sofa', 57.7, 16.7, 58.6, 23.7, 1.4, 2.6],
    ['sofa', 46.6, 21.4, 49.3, 24, 0, 1.4], ['sofa', 46.6, 16.6, 49.3, 19.2, 0, 1.4], ['wood', 52, 18.3, 54, 22.1, 0, 1.3], ...plant(45.4, 9.6), ...plant(59.6, 9.6),
  ],
  shops: [
    ...[17.7, 25.7, 33.8].map(x => ['shelf', x, 102.5, x + 2.4, 118.5, 0, 3.6]), ['white', 41.4, 102.5, 43.8, 121, 0, 3.2],
    ...[87.6, 75.4, 62].flatMap(y => cafe(37.8, y)), ...cafe(21.9, 31), ...cafe(21.9, 20.5), ...[20.4, 27, 33.9].flatMap(x => cafe(x, 8.4).slice(0, 19)),
    ['rug', 17.2, 70, 29, 82, 0.03, 0.08], ['sofa', 19, 70.5, 27, 73.6, 0, 1.4], ['sofa', 19, 70.5, 27, 71.4, 1.4, 2.6], ['wood', 20.9, 75, 25.3, 77.2, 0, 1.3],
    ['sofa', 19, 79.4, 21.6, 82, 0, 1.4], ['sofa', 24.4, 79.4, 27, 82, 0, 1.4],
    ...shelves(1.5, 68, 3.3, 89, 6), ...table(4.2, 63.3, 13.2, 66.4, 3),
    ...table(17.5, 41.9, 26.5, 45, 4),
    ['wood', 34.6, 20, 37, 46, 0, 3.5], ['cabinet', 40.8, 20, 43, 46, 0, 4], ...Array.from({ length: 9 }, (_, i) => stool(33.1, 21.4 + i * 2.8)).flat(),
    ...shelves(53, 96, 54.9, 122, 6), ['shelf', 63, 102, 65.2, 118, 0, 3.6], ['shelf', 68.5, 102, 70.7, 118, 0, 3.6], ...shelves(87.7, 5, 89.6, 123, 24),
    ['rug', 76.5, 105.5, 85.5, 114.5, 0.03, 0.08], ['sofa', 77.8, 112.2, 84.2, 114.8, 0, 1.4], ['sofa', 77.6, 105.4, 80.2, 108, 0, 1.4], ['sofa', 81.8, 105.4, 84.4, 108, 0, 1.4], ['wood', 79.3, 109.1, 82.7, 110.9, 0, 1.3],
    ...[74, 84, 94].map(y => ['shelf', 77.2, y, 84, y + 2.2, 0, 3.2]), ['white', 71.5, 62, 81.6, 64.2, 0, 3.4],
    ...[10.4, 22, 33.4].flatMap(y => [['shelf', 66.8, y, 73.3, y + 3.2, 0, 2.8], ['shelf', 78, y, 84.4, y + 3.2, 0, 2.8]]),
  ],
};

const NOTES = `
<h3>What is real in the model</h3>
<p>The facade and floors come from the project's Rhino model. Walls, stairs and support rooms follow its corrected level 3 and the project's ground-floor plan. Partitions and furniture inside the homes are illustrative.</p>
<p>The ground-floor corridor from the rear elevator to the back of the building was added here. It takes 195 SF from the shops and is not in the plan under Pictures yet.</p>
<p>In residential use, the ground-floor homes assume new windows and zoning approval. That extra cost is not included.</p>
<h3>This building</h3>
<p>It is on the <a href="https://npgallery.nps.gov/GetAsset/c6ff7231-ec3e-49a7-bdb8-c091a0656798">National Register</a>. The purchase uses the county value <a href="https://neo-trans.blog/?p=59662">quoted in the press</a>, because the building has no listed price. The construction cost is an academic estimate from the project, without a contractor's quote.</p>`;

const project = {
  id: 'superior-lofts', name: 'Superior Lofts', address: '1729 Superior Ave, Cleveland',
  size: [91, 150], height: 53.5, streets: ['S'], trees: [[31, -8], [70, -8], [84, -8]], view: [-0.5, 0.3, 0.92],
  levels: [3, 15, 27, 39], top: 50,
  windows, layout: makeLayout({
    windows,
    upper: [2, 3, 4], project: PROJECT_UNITS, projectMix: { st: 35, b1: 0, b2: 12 },
    strips: [strip('N', 1.3, 121.7, 89.7, 148.7, [true, true]), strip('S', 1.3, 1.3, 89.7, 28.7, [true, true]), strip('E', 66.7, 28.7, 89.7, 121.7), strip('W', 1.3, 34.7, 32, 98.4)],
    groundStrips: [strip('S', 61.5, 1.3, 89.7, 28.7), strip('E', 70.2, 28.7, 89.7, 97.8), strip('S', 14.7, 1.3, 43.5, 28.7)],
  }),
  residentialMix: { st: 35, b1: 4, b2: 12 },
  /** Windows on the long side facades; null on the north and south facades, which are glazed end to end. */
  sideWindows: unit => { const list = WINDOWS[unit.floor]?.[unit.side]; return list ? list.filter(([a, b]) => (a + b) / 2 > unit.y0 && (a + b) / 2 < unit.y1).length : null; },
  plan: level => (level === 1
    ? { spaces: GROUND_SPACES, walls: WALLS.ground, fittings: FITTINGS.ground, shops: FITTINGS.shops, columns: COLUMNS, stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS }
    : { spaces: UPPER_SPACES, walls: WALLS.upper, fittings: FITTINGS.upper, columns: [], stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS }),
  shell: 'data/shell', footprint: { blocks: [[0, 0, 91, 150]], courts: [] },
  // The shops lose the rear corridor, 6.5 by 30 feet.
  finance: { sf: 62864, retail: 8102 - 195, inputs: { price: 1092000, hard: START_COST } },
  cost: 'The academic project worked with $120.89, without a quote from a contractor.',
  start: {},
  pictures: [
    ['assets/superior/facade-2017.jpg', 960, 638, 'Front and west side in 2017. Photo: Nyttend, public domain, Wikimedia Commons'],
    ['assets/superior/west-axonometric.jpg', 1732, 980, 'View from the west, with the proposed new windows in amber'],
    ['assets/superior/studio-concept.jpg', 838, 682, 'Studio, AI-assisted concept rendering'],
    ['assets/superior/two-bedroom-concept.jpg', 838, 682, '2-bedroom living area, AI-assisted concept rendering'],
    ['assets/superior/typical-upper-floor-plan.jpg', 1712, 2696, 'Typical upper floor, level 3'],
    ['assets/superior/ground-floor-plan.jpg', 1712, 2696, 'Ground floor, before the rear elevator corridor was added'],
  ],
  notes: NOTES,
};

// Two other designs on the same shell. The support room in the middle of the floors opens to the sky; stairs, elevators and shops stay.
const rows = [strip('N', 1.3, 121.7, 89.7, 148.7, [true, true]), strip('S', 1.3, 1.3, 89.7, 28.7, [true, true]), strip('W', 1.3, 34.7, 32, 98.4)], east = from => strip('E', 66.7, from, 89.7, 121.7);
const side = f => i => ({ mat: 'brick', windows: (WINDOWS[i + 1]?.[f.side] ?? []).map(([a, b]) => [a, b]), sill: 2.6, head: 9 });
const shops = {
  east: [[61.5, 1.3], [89.7, 1.3], [89.7, 128], [73.6, 128], [73.6, 124], [52.6, 124], [52.6, 94], [60.9, 94], [60.9, 67.4], [61.5, 67.4]],
  west: [[14.7, 1.3], [43.5, 1.3], [43.5, 67.4], [46, 67.4], [46, 124], [12.5, 124], [12.5, 115.7], [10.2, 115.7], [10.2, 98.6], [1.3, 98.6], [1.3, 56.2], [14.7, 56.2]],
};
const base = {
  id: project.id, name: project.name, address: project.address, size: project.size, height: project.height, streets: project.streets, trees: project.trees, view: project.view, levels: project.levels, top: project.top, shell: project.shell,
  blocks: [[0, 0, 91, 150]], faces: f => (f.side === 'S' || f.side === 'N' ? { bay: 91, floor: () => ({ mat: 'brick', windows: FRONT.map(([a, b]) => [a, b]), sill: 2.6, head: 9 }) } : { bay: 150, floor: side(f) }),
  core: [room('Elevator', [46.4, 67.4, 52.4, 80.4], 'S'), room('Elevator', [46.4, 80.7, 52.4, 93.7], 'N'), room('Stair 1', [52.7, 67.4, 60.5, 93.7], ['S', 55.6]), room('Stair 2', [1.3, 98.6, 10, 115.6], ['N', 4.7])],
  homes: [{ levels: [2], strips: [...rows, east(45.3)] }, { levels: [3, 4], strips: [...rows, east(28.7)] }],
  rooms: level => [room('Storage', [10.3, 98.6, 32, 115.6], ['N', 13]), room('Storage', [38.4, 99.6, 60.6, 115.6], ['E', 101.7]), ...(level === 2 ? [room('Storage lockers', [66.7, 28.7, 89.7, 45.3], ['W', 31])] : [])],
  ground: {
    rooms: [room('East shop', shops.east, ['W', 55.1]), room('West shop', shops.west, ['E', 55.1]), room('Lobby', [43.5, 1.3, 61.5, 67.4]), room('Bike room', [12.5, 129.3, 31.2, 148.7], ['S', 18.5]), room('Laundry', [31.2, 129.3, 58.1, 148.7], ['S', 40.3]),
      room('Building services', [73.6, 128, 89.7, 148.7], ['W', 132]), room('Loading', [1.3, 1.3, 14.7, 31.3], ['E', 22.3]), room('Waste room', [1.3, 31.3, 14.7, 56.2], ['E', 47.2])],
    strips: [strip('S', 61.5, 1.3, 89.7, 28.7), strip('E', 70.2, 28.7, 89.7, 97.8), strip('S', 14.7, 1.3, 43.5, 28.7)],
  },
  columns: COLUMNS, colors: project.colors, sf: project.finance.sf, price: project.finance.inputs.price, cost: project.cost, start: project.start, pictures: project.pictures, notes: NOTES,
};
const well = [39.7, 36, 59.3, 60.1];
export default designs(base, [
  { key: 'project', name: 'Project', note: 'The design of the original project, with its own unit mix.', site: project },
  { key: 'yard', name: 'Courtyard', note: 'The support room in the middle of the floors becomes a garden on the roof of the ground floor. The corridors get daylight. The homes keep their places on the outer walls, with the mix that returns the most.', courts: [well] },
  { key: 'atrium', name: 'Atrium', note: 'The same opening under a glass roof, with railed galleries around it. With three floors, daylight should reach level 2.', atria: [[38.4, 34.7, 60.6, 61.4]] },
]);
