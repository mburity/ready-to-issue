import { makeLayout, typicalFloors, strip, box, roomWalls } from './layout.js';
import { shelves, cafe, plant, sofaSet, table, shopFloor } from './fittings.js';
import { massing, entrance } from './massing.js';
import { LOCAL_COST } from './costs.js';

// Richman Brothers, the original E-shaped factory on East 55th Street. The outline comes from OpenStreetMap;
// the inside is a study. x runs along East 55th, y away from it.
const W = 318, D = 189, LEVELS = [1, 15, 29, 43, 57], TOP = 71;
const flip = ([x0, y0, x1, y1]) => [W - x1, y0, W - x0, y1], both = list => list.flatMap(r => [r, flip(r)]);
const strips = [
  strip('W', 1.3, 1.3, 27, 157, [true, false]), strip('E', 291, 1.3, 316.7, 157, [true, false]),
  strip('E', 33, 1.3, 58.7, 132, [true, false]), strip('W', 259.3, 1.3, 285, 132, [true, false]),
  strip('N', 1.3, 163, 316.7, 187.7, [true, true]), strip('S', 60.5, 134.3, 125.5, 157), strip('S', 192.5, 134.3, 257.5, 157),
  strip('S', 127.3, 81.3, 190.7, 107, [true, true]),
];
const upper = [2, 3, 4, 5], projectMix = { st: 11, b1: 18, b2: 8, b3: 3 };

const STAIR = [33, 133, 44, 156.6], STORE = [44.4, 133, 58.7, 156.6];
const CORE = [box('stair', 'Stair 1', ...STAIR), box('stair', 'Stair 2', ...flip(STAIR)), box('stair', 'Stair 3', 162.4, 134, 174, 156.6),
  box('lift', 'Elevators', 162.4, 113, 171, 123.4), box('lift', 'Elevators', 162.4, 123.8, 171, 133.6), box('support', 'Shafts', 171.4, 113, 176, 133.6), box('support', 'Storage', ...STORE), box('support', 'Storage', ...flip(STORE))];
const FIXED = [
  ...both([...roomWalls(33, 132.8, 44.2, 156.8, 'W', 152), ...roomWalls(44.2, 132.8, 60.3, 156.8, 'N', 50), [58.7, 132, 60.3, 134.4]]),
  ...both([[125.7, 133, 127.3, 157]]), ...roomWalls(127.3, 113, 155.8, 138, 'E', 124), ...roomWalls(127.3, 138, 155.8, 156.8, 'E', 146),
  [162.2, 112.8, 176.2, 113.2], [162.2, 123.4, 171.2, 123.8], [171, 113, 171.4, 133.8], ...roomWalls(162.2, 133.8, 174.2, 156.8, 'W', 152), [162, 113, 162.4, 116.2], [162, 120, 162.4, 126.6], [162, 130.4, 162.4, 134],
  ...roomWalls(176, 113, 190.7, 133.8, 'S', 181), ...roomWalls(174.2, 133.8, 190.7, 156.8, 'N', 181),
];
const LIFTS = [[163, 113.8, 170.4, 122.8], [163, 124.4, 170.4, 133]], LIFT_DOORS = [[162.1, 116.2, 162.3, 120], [162.1, 126.6, 162.3, 130.4]];
const STAIRS = [{ up: [33.8, 38], down: [38.4, 43], y0: 138, y1: 148 }, { up: [275, 279.2], down: [279.6, 284.2], y0: 138, y1: 148 }, { up: [163, 167.4], down: [167.8, 173], y0: 138, y1: 148 }];
const ROOMS = [box('support', 'Shared lounge', 127.3, 113, 155.6, 137.8), box('support', 'Laundry', 127.3, 138.2, 155.6, 156.6), box('support', 'Waste room', 176.2, 113, 190.7, 133.6), box('support', 'Storage lockers', 174.4, 134, 190.7, 156.6)];
const rooms = [...both([[45, 134, 47, 150], [55.8, 134, 57.8, 150]]).flatMap(r => shelves(...r, 5)), ...sofaSet(130, 116), ...table(145, 128, 153, 131, 3), ...plant(129.4, 135),
  ...Array.from({ length: 8 }, (_, i) => [['white', 128.6 + i * 2.8, 139, 131 + i * 2.8, 141.4, 0, 3], ['dark', 129.3 + i * 2.8, 141.4, 130.3 + i * 2.8, 141.46, 1, 2]]).flat(), ...table(134, 147, 143, 150, 3),
  ...[0, 1, 2].map(i => ['dark', 186.6, 118 + i * 4, 190, 121 + i * 4, 0, 3.6]), ...shelves(188.4, 135, 190.4, 155, 6), ...shelves(175, 135, 187, 137, 4)];
const UPPER = { spaces: [...CORE, ...ROOMS], walls: FIXED, fittings: rooms, columns: [], stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS };
const shopSF = 2 * 57.4 * 64;
const wing = [...shopFloor(4, 24, 57, 63), ...[10, 24, 38, 50].flatMap(x => cafe(x, 10))];
const GROUND = {
  spaces: [box('retail', 'South shop', 1.3, 1.3, 58.7, 65.3), box('retail', 'North shop', 259.3, 1.3, 316.7, 65.3), box('lobby', 'Lobby', 127.3, 81.3, 190.7, 112.8), ...CORE, ...ROOMS,
    ...both([[1.3, 65.7, 26.8, 156.6]]).map(r => box('support', 'Workshops', ...r)), ...both([[33.2, 65.7, 58.7, 132.6]]).map(r => box('support', 'Bike room', ...r)),
    ...both([[60.5, 134.3, 125.5, 156.8]]).map(r => box('support', 'Building services', ...r)), box('support', 'Indoor parking', 1.3, 163.2, 316.7, 187.7)],
  walls: [...FIXED, ...both([[1.3, 65.3, 28.6, 65.7], [31.6, 65.3, 58.7, 65.7], [26.8, 65.5, 27.2, 100], [26.8, 103, 27.2, 157], [32.8, 65.5, 33.2, 90], [32.8, 93, 33.2, 133], [60.5, 156.6, 90, 157], [93, 156.6, 125.5, 157], [1.3, 162.8, 70, 163.2], [82, 162.8, 159, 163.2]]),
    [127.3, 112.6, 156, 113]],
  fittings: [...rooms, ...sofaSet(136, 88), ...sofaSet(170, 88), ['wood', 153, 96, 165, 98.6, 0, 3.4], ...plant(131, 85), ...plant(187, 85),
    ...both(Array.from({ length: 9 }, (_, i) => [36, 70 + i * 6, 42, 70.3 + i * 6])).map(r => ['metal', ...r, 0, 3]), ...both([0, 1, 2, 3].map(i => [4, 72 + i * 20, 9, 84 + i * 20])).map(r => ['wood', ...r, 0, 2.8]),
    ...both([[66, 138, 74, 148], [80, 138, 88, 148]]).map(r => ['metal', ...r, 0, 4]), ...both(Array.from({ length: 14 }, (_, i) => [8 + i * 10.6, 167, 14 + i * 10.6, 182])).map((r, i) => [['white', 'metal', 'dark', 'sofa', 'accent'][i % 5], ...r, 0.7, 4.2])],
  shops: both(wing.map(([, ...b]) => b)).map((b, i) => [wing[i >> 1][0], b[0], b[1], b[2], b[3], wing[i >> 1][5], wing[i >> 1][6]]),
  columns: both([20, 40].flatMap(x => [20, 40].map(y => [x, y, x, y]))).map(r => [r[0], r[1]]), stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS,
};
const factory = i => ({ mat: 'brick', windows: [[1.9, 17.1]], sill: i ? 3.2 : 3.8, head: i ? 11.4 : 11.6, stone: true });
const face = { bay: 19, floor: factory, parapet: 2.6, piers: [{ mat: 'brick', width: 3.4, out: 0.7, z0: 0, z1: TOP + 1 }], bands: [{ mat: 'stone', out: 0.4, z0: 55.4, z1: 56.4 }, { mat: 'brick', out: 1.1, z0: TOP + 1, z1: TOP + 2 }] };
const court = { ...face, bay: 16.5, floor: i => ({ ...factory(i), windows: [[1.6, 14.9]] }) };
const exterior = () => {
  const bins = massing({
    blocks: [[0, 0, 60, 133], [258, 0, W, 133], [126, 80, 192, 133], [0, 133, W, D]], levels: LEVELS, top: TOP,
    faces: [{ side: 'S', at: 0, from: 0, to: 60, ...face }, { side: 'S', at: 0, from: 258, to: W, ...face }, { side: 'S', at: 80, from: 126, to: 192, ...face, bay: 22, floor: i => ({ ...factory(i), windows: [[2.2, 19.8]] }) },
      { side: 'S', at: 133, from: 60, to: 126, ...court }, { side: 'S', at: 133, from: 192, to: 258, ...court }, { side: 'N', at: D, from: 0, to: W, ...face }, { side: 'W', at: 0, from: 0, to: D, ...face }, { side: 'E', at: W, from: 0, to: D, ...face },
      { side: 'E', at: 60, from: 0, to: 133, ...face }, { side: 'W', at: 258, from: 0, to: 133, ...face }, { side: 'W', at: 126, from: 80, to: 133, ...court }, { side: 'E', at: 192, from: 80, to: 133, ...court }],
  });
  entrance(bins, 159, LEVELS[0], 11, 80);
  bins.brick.push([150, 116, 178, 150, TOP - 0.2, TOP + 13], [32, 134, 46, 156, TOP - 0.2, TOP + 11], [272, 134, 286, 156, TOP - 0.2, TOP + 11]);
  bins.stone.push([149.6, 115.6, 178.4, 150.4, TOP + 13, TOP + 13.7], [31.6, 133.6, 46.4, 156.4, TOP + 11, TOP + 11.7], [271.6, 133.6, 286.4, 156.4, TOP + 11, TOP + 11.7]);
  bins.metal = both([[18, 30, 32, 38], [18, 90, 32, 98], [84, 166, 100, 176]]).map(r => [...r, TOP - 0.2, TOP + 6]);
  return bins;
};

const SF = (2 * 60 * 133 + 66 * 53 + W * 56) * 5;
export default {
  id: 'richman', name: 'Richman Brothers Factory', address: '1600 E 55th St, Cleveland',
  size: [W, D], height: 76, streets: ['S'], trees: [...[80, 104, 214, 238].map(x => [x, 30]), ...[90, 228].map(x => [x, 70]), ...[14, 46, 272, 304].map(x => [x, -9])], view: [-0.42, 0.5, 0.95],
  levels: LEVELS, top: TOP,
  layout: makeLayout({
    upper, strips, project: typicalFloors(upper, strips, projectMix), projectMix: Object.fromEntries(Object.entries(projectMix).map(([k, n]) => [k, n * upper.length])),
    groundStrips: [strip('W', 1.3, 1.3, 27, 65.3, [true, false]), strip('E', 33, 1.3, 58.7, 65.3, [true, false]), strip('W', 259.3, 1.3, 285, 65.3, [true, false]), strip('E', 291, 1.3, 316.7, 65.3, [true, false])],
  }),
  residentialMix: { st: 48, b1: 77, b2: 34, b3: 12 },
  planNote: 'Study plan: the same layout on levels 2 to 5.',
  plan: level => (level === 1 ? GROUND : UPPER),
  exterior, colors: { brick: 0x6f4438, stone: 0xc9bda6 },
  finance: { sf: SF, retail: Math.round(shopSF), inputs: { price: Math.round(3.5e6 * SF / 650000 / 1000) * 1000, hard: LOCAL_COST } },
  cost: { from: 'Local range', text: 'No cost has been published for this building, so this site uses the middle of the range for similar conversions in Ohio. Its long vacancy could push the real cost higher.' },
  start: {},
  pictures: [
    ['assets/richman/front.jpg', 960, 1323, 'The main entrance on East 55th Street, 2023. Photo: Ronrodjr, CC0, <a href="https://commons.wikimedia.org/wiki/File:Richman_Brothers_Building,_E.55th_St.,_Cleveland,_OH.jpg">Wikimedia Commons</a>'],
    ['assets/richman/south.jpg', 960, 1444, 'The south side, 2014. Photo: Nyttend, public domain, <a href="https://commons.wikimedia.org/wiki/File:Richman_Brothers_abandoned_factory.jpg">Wikimedia Commons</a>'],
  ],
  notes: `
<h3>This building is empty</h3>
<p>The clothing factory closed in the early 1990s. It was <a href="https://www.freshwatercleveland.com/breaking-ground/MasterowrksRichmanBros051922.aspx">offered for $3.5 million in 2022</a> and <a href="https://searchampsites.com/sites/richman-brothers-building-73fff8b4/">listed again in February 2025</a>. A New York developer <a href="https://www.the216scoop.com/p/what-s-really-happening-on-east-55th">reportedly plans apartments</a> for 2028. Check who owns it before going further.</p>
<h3>Only part of it is studied</h3>
<p>The whole complex has about 650,000 SF. This page studies the original E-shaped factory of 1916 on East 55th Street, about ${Math.round(SF / 1000)},000 SF, and leaves out the additions behind it.</p>
<p>Purchase: the share of the $3.5 million asked in 2022, by floor area. A buyer would probably have to take the whole complex and secure the rest of it.</p>
<h3>What is real in the model</h3>
<p>The outline comes from OpenStreetMap. The five floors, brick piers and wide factory windows follow photos and the <a href="https://sah-archipedia.org/buildings/OH-01-035-0062">Society of Architectural Historians</a>. Floor heights, stairs, elevators, homes and shops are estimated.</p>
<p>It is on the National Register.</p>`,
};
