import { makeLayout, typicalFloors, strip, box, poly, roomWalls } from './layout.js';
import { shelves, cafe, plant, sofaSet, table, shopFloor } from './fittings.js';
import { mark, windowsOf } from './windows.js';
import { massing, entrance } from './massing.js';
import { START_COST } from './costs.js';

// Richman Brothers, the original E-shaped factory on East 55th Street. The outline comes from OpenStreetMap;
// the inside is a study. x runs along East 55th, y away from it.
const W = 318, D = 189, LEVELS = [1, 15, 29, 43, 57], TOP = 71;
const flip = ([x0, y0, x1, y1]) => [W - x1, y0, W - x0, y1], both = list => list.flatMap(r => [r, flip(r)]);
const strips = [
  strip('W', 1.3, 1.3, 27, 157, [true, false]), strip('E', 291, 1.3, 316.7, 157, [true, false]),
  strip('E', 33, 1.3, 58.7, 132, [true, false]), strip('W', 259.3, 1.3, 285, 132, [true, false]),
  strip('N', 1.3, 163, 316.7, 187.7, [true, true]), strip('S', 60.5, 134.3, 125.5, 157), strip('S', 192.5, 134.3, 257.5, 157),
  strip('W', 127.3, 81.3, 155.8, 133, [true, false]), strip('E', 162, 81.3, 190.7, 133, [true, false]),      // the middle wing
];
const upper = [2, 3, 4, 5], projectMix = { st: 14, b1: 18, b2: 9, b3: 3 };

// The core sits where the wings meet and no window reaches: stairs 1 and 2 in the corners, stair 3 and the elevators in the middle.
const STAIR = [33, 133, 44, 156.6];
const CORE = [box('stair', 'Stair 1', ...STAIR), box('stair', 'Stair 2', ...flip(STAIR)), box('stair', 'Stair 3', 171.4, 133.4, 183.2, 156.6),
  box('lift', 'Elevators', 162.4, 133.4, 171, 143.4), box('lift', 'Elevators', 162.4, 143.8, 171, 153.6), box('support', 'Shafts', 183.6, 133.4, 190.7, 156.6)];
const FIXED = [
  ...both(roomWalls(33, 132.8, 44.2, 156.8, 'W', 152)), ...both([[125.7, 133, 127.3, 157]]),
  [162, 132.8, 190.7, 133.2], [162, 143.4, 171.2, 143.8], [162, 153.6, 171.2, 154], [171, 133, 171.4, 157], [183.2, 133, 183.6, 157],
  [161.8, 132.8, 162.2, 136.6], [161.8, 140.4, 162.2, 146.8], [161.8, 150.6, 162.2, 157], [161.8, 156.8, 176, 157.2], [179, 156.8, 190.7, 157.2],
];
const LIFTS = [[163, 134, 170.4, 142.8], [163, 144.4, 170.4, 153]], LIFT_DOORS = [[161.9, 136.6, 162.1, 140.4], [161.9, 146.8, 162.1, 150.6]];
const STAIRS = [{ up: [33.8, 38], down: [38.4, 43], y0: 138, y1: 148 }, { up: [275, 279.2], down: [279.6, 284.2], y0: 138, y1: 148 }, { up: [172.2, 176.8], down: [177.2, 182.4], y0: 138, y1: 148 }];
const ROOM = [127.5, 133.4, 155.6, 156.6];           // the one windowless room of each upper floor
const washers = Array.from({ length: 9 }, (_, i) => [['white', 128 + i * 2.8, 134, 130.4 + i * 2.8, 136.4, 0, 3], ['dark', 128.7 + i * 2.8, 136.4, 129.7 + i * 2.8, 136.46, 1, 2]]).flat();
const laundry = ['Laundry', [...washers, ...table(130, 143, 138, 146, 3), ...table(142, 143, 150, 146, 3), ...shelves(128, 154.4, 150, 156.2, 5)]];
const treadmill = x => [['dark', x, 135, x + 2.6, 141, 0, 0.6], ['metal', x + 0.2, 134.4, x + 2.4, 135, 0, 4]];
const gym = ['Gym', [...[129, 133.4, 137.8, 142.2, 146.6].flatMap(treadmill), ...[130, 138, 146].flatMap(x => [['dark', x, 149, x + 1.6, 153, 0, 1.5], ['metal', x - 1.6, 153, x + 3.2, 153.4, 0, 3.6]])]];
const lounge = ['Shared lounge', [...sofaSet(129, 135), ...sofaSet(142, 135), ...table(130, 151, 138, 154, 3), ...table(143, 151, 151, 154, 3)]];
const upperPlan = ([name, fittings]) => ({ spaces: [...CORE, box('support', name, ...ROOM), ...both([[44.4, 133, 58.7, 156.6]]).map(r => box('support', 'Building equipment', ...r))],
  walls: [...FIXED, ...both(roomWalls(44.2, 132.8, 60.3, 156.8, 'N', 50)), ...roomWalls(127.3, 133.2, 155.8, 157, 'E', 143)],
  fittings: [...fittings, ...both([[46, 135, 50, 143]]).map(r => ['metal', ...r, 0, 4])], columns: [], stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS });
const UPPER = { 2: upperPlan(laundry), 3: upperPlan(gym), 4: upperPlan(laundry), 5: upperPlan(lounge) };

// Ground floor. The former workshops are eight spaces that work as a shop or as a home; cars take the rooms along the two courts.
const flex = both(Array.from({ length: 4 }, (_, i) => [1.3, 65.7 + i * 22.7, 27, 65.7 + (i + 1) * 22.7]))
  .concat([[127.5, 113.2, 155.6, 133], [162.4, 113.2, 190.7, 132.8]])
  .map(([x0, y0, x1, y1], i) => ({ tag: `G${i + 1}`, type: i < 8 ? 'sh' : 'b1', side: i % 2 ? 'E' : 'W', floor: 1, x0, y0, x1, y1, corner: false, flip: false }));
const shopSF = 2 * 57.4 * 64;
const wing = [...shopFloor(4, 24, 57, 63), ...[10, 24, 38, 50].flatMap(x => cafe(x, 10))];
const paint = ['white', 'metal', 'dark', 'sofa', 'accent'];
const cars = [
  ...Array.from({ length: 14 }, (_, i) => [8 + i * 10.6, 167, 14 + i * 10.6, 182]),                        // from the rear
  ...Array.from({ length: 6 }, (_, i) => [41, 77.6 + i * 9.5, 56, 83.6 + i * 9.5]),                       // from the courts
  ...Array.from({ length: 8 }, (_, i) => [61.4 + i * 8.25, 136, 67.2 + i * 8.25, 151]),
];
const PARKING = [[33.2, 65.7], [58.7, 65.7], [58.7, 134.3], [125.5, 134.3], [125.5, 156.6], [44.4, 156.6], [44.4, 132.8], [33.2, 132.8]];
const GROUND = {
  spaces: [box('retail', 'South shop', 1.3, 1.3, 58.7, 65.3), box('retail', 'North shop', 259.3, 1.3, 316.7, 65.3), box('lobby', 'Lobby', 127.3, 81.3, 190.7, 112.8), ...CORE,
    box('support', 'Waste room', 127.5, 133.4, 155.6, 143.8), box('support', 'Building services', 127.5, 144.2, 155.6, 156.6),
    poly('support', 'Indoor parking', ...PARKING), poly('support', 'Indoor parking', ...PARKING.map(([x, y]) => [W - x, y])), box('support', 'Indoor parking', 1.3, 163.2, 316.7, 187.7)],
  walls: [...FIXED, ...both([[1.3, 65.3, 28.6, 65.7], [31.6, 65.3, 58.7, 65.7], [32.8, 65.5, 33.2, 90], [32.8, 93, 33.2, 133], [44.2, 156.6, 90, 157], [93, 156.6, 125.5, 157], [1.3, 162.8, 70, 163.2], [82, 162.8, 159, 163.2]]),
    [127.3, 112.6, 156, 113], [162, 112.8, 190.7, 113.2], ...roomWalls(127.3, 133.2, 155.8, 144.2, 'E', 137), ...roomWalls(127.3, 143.8, 155.8, 157, 'E', 149)],
  fittings: [...sofaSet(136, 88), ...sofaSet(170, 88), ['wood', 153, 96, 165, 98.6, 0, 3.4], ...plant(131, 85), ...plant(187, 85),
    ...[0, 1, 2, 3, 4].map(i => ['dark', 128.4 + i * 3.6, 134, 131.4 + i * 3.6, 137.4, 0, 3.6]),
    ...[130, 137, 144].map(x => ['metal', x, 147, x + 4.6, 155, 0, 4]),
    ...both(Array.from({ length: 7 }, (_, i) => [46 + i * 1.9, 137, 46.3 + i * 1.9, 143])).map(r => ['metal', ...r, 0, 3]),
    ...both(cars).map((r, i) => [paint[i % 5], ...r, 0.7, 4.2])],
  shops: both(wing.map(([, ...b]) => b)).map((b, i) => [wing[i >> 1][0], b[0], b[1], b[2], b[3], wing[i >> 1][5], wing[i >> 1][6]]),
  columns: both([20, 40].flatMap(x => [20, 40].map(y => [x, y, x, y]))).map(r => [r[0], r[1]]), stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS,
};
const factory = i => ({ mat: 'brick', windows: [[1.9, 17.1]], sill: i ? 3.2 : 3.8, head: i ? 11.4 : 11.6, stone: true });
const face = { bay: 19, floor: factory, parapet: 2.6, piers: [{ mat: 'brick', width: 3.4, out: 0.7, z0: 0, z1: TOP + 1 }], bands: [{ mat: 'stone', out: 0.4, z0: 55.4, z1: 56.4 }, { mat: 'brick', out: 1.1, z0: TOP + 1, z1: TOP + 2 }] };
const court = { ...face, bay: 16.5, floor: i => ({ ...factory(i), windows: [[1.6, 14.9]] }) };
// Glass garage doors on the ground floor of the courts.
const garage = (f, width) => ({ ...f, floor: i => (i ? f.floor(i) : { mat: 'brick', windows: [[0.8, width - 0.8]], sill: 0.1, head: 10 }) });
const FACES = [{ side: 'S', at: 0, from: 0, to: 60, ...face }, { side: 'S', at: 0, from: 258, to: W, ...face }, { side: 'S', at: 80, from: 126, to: 192, ...face, bay: 22, floor: i => ({ ...factory(i), windows: [[2.2, 19.8]] }) },
      { side: 'S', at: 133, from: 60, to: 126, ...garage(court, 16.5) }, { side: 'S', at: 133, from: 192, to: 258, ...garage(court, 16.5) }, { side: 'N', at: D, from: 0, to: W, ...face }, { side: 'W', at: 0, from: 0, to: D, ...face }, { side: 'E', at: W, from: 0, to: D, ...face },
      { side: 'E', at: 60, from: 0, to: 76, ...face }, { side: 'W', at: 258, from: 0, to: 76, ...face }, { side: 'E', at: 60, from: 76, to: 133, ...garage(face, 19) }, { side: 'W', at: 258, from: 76, to: 133, ...garage(face, 19) }, { side: 'W', at: 126, from: 80, to: 133, ...court }, { side: 'E', at: 192, from: 80, to: 133, ...court }];
// Walls that end on a window: a bar stands there. [side, facade, place, levels]
const UP = [2, 3, 4, 5], ALL = [1, ...UP];
const WALLS = [['W', 1.3, 65.5, [1]], ['E', 316.7, 65.5, [1]], ['E', 58.7, 65.5, [1]], ['W', 259.3, 65.5, [1]], ['W', 1.3, 163, ALL], ['E', 316.7, 163, ALL], ['W', 127.3, 112.8, [1]], ['E', 190.7, 113, [1]],
  ...[27, 33, 285, 291].map(x => ['S', 1.3, x, UP]), ['S', 81.3, 155.8, UP], ['S', 81.3, 162, UP]];
mark(FACES, WALLS.flatMap(([side, line, at, floors]) => floors.map(floor => [floor, side, line, at])));
const windows = windowsOf(FACES);
const exterior = () => {
  const bins = massing({
    blocks: [[0, 0, 60, 133], [258, 0, W, 133], [126, 80, 192, 133], [0, 133, W, D]], levels: LEVELS, top: TOP,
    faces: FACES,
  });
  entrance(bins, 159, LEVELS[0], 11, 80);
  bins.brick.push([160, 131, 188, 158, TOP - 0.2, TOP + 13], [32, 134, 46, 156, TOP - 0.2, TOP + 11], [272, 134, 286, 156, TOP - 0.2, TOP + 11]);
  bins.stone.push([159.6, 130.6, 188.4, 158.4, TOP + 13, TOP + 13.7], [31.6, 133.6, 46.4, 156.4, TOP + 11, TOP + 11.7], [271.6, 133.6, 286.4, 156.4, TOP + 11, TOP + 11.7]);
  bins.metal = both([[18, 30, 32, 38], [18, 90, 32, 98], [84, 166, 100, 176]]).map(r => [...r, TOP - 0.2, TOP + 6]);
  return bins;
};

const SF = (2 * 60 * 133 + 66 * 53 + W * 56) * 5;
export default {
  id: 'richman', name: 'Richman Brothers Factory', address: '1600 E 55th St, Cleveland',
  size: [W, D], height: 76, streets: ['S'], trees: [...[80, 104, 214, 238].map(x => [x, 30]), ...[108, 210].map(x => [x, 62]), ...[14, 46, 272, 304].map(x => [x, -9])], view: [-0.42, 0.5, 0.95],
  levels: LEVELS, top: TOP,
  windows, layout: makeLayout({
    windows, upper, strips, flex, project: typicalFloors(upper, strips, projectMix), projectMix: Object.fromEntries(Object.entries(projectMix).map(([k, n]) => [k, n * upper.length])),
    groundStrips: [strip('W', 1.3, 1.3, 27, 65.3, [true, false]), strip('E', 33, 1.3, 58.7, 65.3, [true, false]), strip('W', 259.3, 1.3, 285, 65.3, [true, false]), strip('E', 291, 1.3, 316.7, 65.3, [true, false]),
      strip('W', 1.3, 65.7, 27, 156.6), strip('E', 291, 65.7, 316.7, 156.6), strip('W', 127.5, 113.2, 155.6, 133), strip('E', 162.4, 113.2, 190.7, 132.8)],
  }),
  residentialMix: { st: 69, b1: 79, b2: 38, b3: 12 },
  plan: level => (level === 1 ? GROUND : UPPER[level]),
  exterior, colors: { brick: 0x6f4438, stone: 0xc9bda6 },
  finance: { sf: SF, retail: Math.round(shopSF), inputs: { price: Math.round(3.5e6 * SF / 650000 / 1000) * 1000, hard: START_COST } },
  cost: 'No cost has been published for this building. Its long vacancy could push the real cost higher.',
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
<h3>Ground floor and shared rooms</h3>
<p>The ground floor has two shops on the street, eight spaces that can be a shop or a home, and indoor parking for about ${cars.length * 2} cars, entered from the two courts and from the rear. Parking income and the cost of ramps and ventilation are not in the numbers.</p>
<p>Laundry is on levels 2 and 4, the gym on level 3 and a lounge on level 5. Waste is collected on the ground floor only.</p>
<h3>What is real in the model</h3>
<p>The outline comes from OpenStreetMap. The five floors, brick piers and wide factory windows follow photos and the <a href="https://sah-archipedia.org/buildings/OH-01-035-0062">Society of Architectural Historians</a>. Floor heights, stairs, elevators, homes and shops are estimated.</p>
<p>It is on the National Register.</p>`,
};
