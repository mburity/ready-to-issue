import { makeLayout, typicalFloors, strip, box, poly, roomWalls } from './layout.js';
import { shelves, cafe, plant, sofaSet, table, shopFloor, stool } from './fittings.js';
import { massing, entrance } from './massing.js';

// Rockefeller Building. Overall size, floor count and E-shaped plan come from the broker's brochure;
// the rest is a study: core, corridors, homes and facade details are estimated.
const W = 189, D = 126, FRONT = 60, TOP = 211;
const LEVELS = [0.5, ...Array.from({ length: 16 }, (_, i) => 18.5 + i * 12)];
const mirror = ([x0, y0, x1, y1]) => [W - x1, y0, W - x0, y1];
const both = list => list.flatMap(r => [r, mirror(r)]);

const strips = [
  strip('S', 1.3, 1.3, 187.7, 27.5, [true, true]),
  strip('W', 1.3, 27.5, 22.5, 107.5), strip('E', 166.5, 27.5, 187.7, 107.5),
  strip('N', 29, 33.5, 75, 58.7), strip('N', 114, 33.5, 160, 58.7), strip('N', 76.3, 97, 112.7, 124.7),
];
const projectMix = { st: 6, b1: 7, b2: 4 };
const upper = LEVELS.map((_, i) => i + 1).slice(1);

const CORE = [
  box('lift', 'Elevators', 83.5, 36, 91.5, 66), box('lift', 'Elevators', 97.5, 36, 105.5, 58.5),
  box('support', 'Shafts', 76.3, 33.5, 83.3, 66), box('support', 'Shafts', 105.7, 33.5, 112.7, 58.5),
];
const ENDS = [box('stair', 'Stair 1', 1.3, 107.7, 11, 124.7), box('stair', 'Stair 2', 178, 107.7, 187.7, 124.7),
  box('support', 'Storage', 11.4, 107.7, 22.3, 124.7), box('support', 'Electrical room', 166.7, 107.7, 177.6, 124.7)];
const FIXED = [
  ...both([[75, 33.5, 76.3, 60], ...roomWalls(1.3, 107.5, 11.2, 124.7, 'S', 7), ...roomWalls(11.2, 107.5, 22.5, 124.7, 'E', 112)]),
  ...[0, 1, 2, 3, 4].map(i => [83.3, 35.8 + i * 7.5, 91.5, 36.2 + i * 7.5]), [83.1, 33.5, 83.5, 66],
  ...[0, 1, 2, 3].map(i => [97.5, 35.8 + i * 7.5, 105.7, 36.2 + i * 7.5]), [105.5, 33.5, 105.9, 58.5],
  [76.3, 33.3, 91.7, 33.7], [97.3, 33.3, 112.7, 33.7], [91.3, 33.5, 91.7, 36], [97.3, 33.5, 97.7, 36],
];
const LIFTS = [...[0, 1, 2, 3].map(i => [84, 36.6 + i * 7.5, 91, 43.1 + i * 7.5]), ...[0, 1, 2].map(i => [98, 36.6 + i * 7.5, 105, 43.1 + i * 7.5])];
const LIFT_DOORS = [...[0, 1, 2, 3].map(i => [91.3, 38 + i * 7.5, 91.6, 41.8 + i * 7.5]), ...[0, 1, 2].map(i => [97.4, 38 + i * 7.5, 97.7, 41.8 + i * 7.5])];
const STAIRS = [{ up: [2, 5.8], down: [6.2, 10], y0: 112.5, y1: 121 }, { up: [179, 182.8], down: [183.2, 187], y0: 112.5, y1: 121 }];

const UPPER = {
  spaces: [...CORE, ...ENDS, box('support', 'Laundry and shared room', 76.3, 66.2, 91.5, 91), box('support', 'Storage lockers', 97.5, 58.7, 112.7, 78), box('support', 'Waste room', 97.5, 78.2, 112.7, 91)],
  walls: [...FIXED, ...both([[27.7, 33.5, 29, 60]]), ...roomWalls(76.3, 66.2, 91.5, 91, 'E', 82), ...roomWalls(97.5, 58.7, 112.7, 78, 'W', 70), ...roomWalls(97.5, 78, 112.7, 91, 'W', 84), [83.3, 65.8, 91.7, 66.2]],
  fittings: [
    ...[0, 1, 2, 3, 4].flatMap(i => [['white', 77 + i * 2.6, 67, 79.4 + i * 2.6, 69.4, 0, 3], ['dark', 77.7 + i * 2.6, 69.4, 78.7 + i * 2.6, 69.46, 1, 2]]),
    ...table(79, 76, 87, 79, 3), ...plant(78, 88.5), ...shelves(110, 60, 112.4, 77, 5), ...shelves(98.4, 59, 108, 61, 3),
    ...[0, 1, 2].map(i => ['dark', 108.6, 79 + i * 3.8, 112.2, 82 + i * 3.8, 0, 3.6]),
  ],
  columns: [], stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS,
};
const shop = [[1.3, 1.3], [84.8, 1.3], [84.8, 33.3], [75, 33.3], [75, 58.7], [27.7, 58.7], [27.7, 107.3], [1.3, 107.3]];
const shopSF = 83.5 * 32 + 73.7 * 25.4 + 26.4 * 48.6;
const oneShop = [...shopFloor(4, 34, 74, 58), ...shopFloor(4, 62, 27, 106), ...[10, 24, 38, 52, 66].flatMap(x => cafe(x, 10)), ['wood', 14, 20, 60, 22.6, 0, 3.5], ['cabinet', 14, 26, 60, 28, 0, 4],
  ...Array.from({ length: 14 }, (_, i) => stool(15 + i * 3.2, 18.4)).flat()];
const GROUND = {
  spaces: [poly('retail', 'West shops', ...shop), poly('retail', 'East shops', ...shop.map(([x, y]) => [W - x, y])),
    box('lobby', 'Lobby', 85.2, 1.3, 103.8, 33.3), ...CORE, ...ENDS, box('support', 'Mail and parcels', 76.3, 66.2, 91.5, 91), box('support', 'Building services', 97.5, 58.7, 112.7, 91), box('support', 'Bike room', 76.3, 97.2, 112.7, 124.7)],
  walls: [...FIXED, ...both([[84.8, 1.3, 85.2, 14], [84.8, 17, 85.2, 33.5], [75, 33.3, 76.3, 33.7], [1.3, 107.1, 27.7, 107.5]]),
    ...roomWalls(76.3, 66.2, 91.5, 91, 'E', 82), ...roomWalls(97.5, 58.7, 112.7, 91, 'W', 70), ...roomWalls(76.3, 97.2, 112.7, 124.7, 'S', 93)],
  fittings: [...sofaSet(89, 9), ['wood', 98.5, 22, 101, 31, 0, 3.4], ...plant(87, 4), ...plant(102, 4), ...shelves(77, 88.6, 90, 90.6, 6), ...Array.from({ length: 14 }, (_, i) => ['metal', 79 + i * 2.2, 116, 79.3 + i * 2.2, 122, 0, 3]),
    ['metal', 104, 62, 111, 70, 0, 4], ['metal', 104, 74, 111, 82, 0, 4]],
  shops: both(oneShop.map(([m, ...b]) => b)).map((b, i) => [oneShop[i >> 1][0], b[0], b[1], b[2], b[3], oneShop[i >> 1][5], oneShop[i >> 1][6]]),
  columns: both([19, 35.9, 52.8, 69.7].map(x => [x, 30, x, 30])).map(r => [r[0], r[1]]),
  stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS,
};

const street = i => (i < 3 ? { mat: 'stone', windows: [[2.2, 14.8]], sill: i ? 1.6 : 2.4, head: i ? 10.4 : 15 }
  : { mat: 'brick', windows: [[2.3, 6.1], [6.8, 10.2], [10.9, 14.7]], sill: 2.4, head: 9.4, stone: true });
const rear = mat => i => ({ mat: i ? mat : 'brick', windows: [[2.5, 6], [8.5, 12]], sill: 2.8, head: 8.8, stone: true });
const dress = {
  bay: 17, parapet: 2, floor: street,
  piers: [{ mat: 'stone', width: 4, out: 0.7, z0: 0, z1: 42.5 }, { mat: 'brick', width: 3.2, out: 0.7, z0: 42.5, z1: TOP - 2 }],
  bands: [{ mat: 'stone', out: 1.5, z0: 40.5, z1: 42.5 }, { mat: 'stone', out: 1, z0: 28.6, z1: 29.6 }, { mat: 'stone', out: 1.6, z0: TOP - 1.8, z1: TOP }, { mat: 'stone', out: 3.2, z0: TOP, z1: TOP + 2.6 }],
};
const exterior = () => {
  const bins = massing({
  blocks: [[0, 0, W, FRONT], [0, FRONT, 29, D], [75, FRONT, 114, D], [160, FRONT, W, D]], levels: LEVELS, top: TOP,
  faces: [
    { side: 'S', at: 0, from: 0, to: W, ...dress }, { side: 'W', at: 0, from: 0, to: D, ...dress }, { side: 'E', at: W, from: 0, to: D, ...dress },
    ...[[0, 29], [75, 114], [160, W]].map(([from, to]) => ({ side: 'N', at: D, from, to, bay: 14.5, floor: rear('brick') })),
    ...[[29, 75], [114, 160]].map(([from, to]) => ({ side: 'N', at: FRONT, from, to, bay: 15, floor: rear('pale') })),
    ...[[29, 'E'], [75, 'W'], [114, 'E'], [160, 'W']].map(([at, side]) => ({ side, at, from: FRONT, to: D - 1.3, bay: 14.2, floor: rear('pale') })),
  ],
  });
  entrance(bins, 94.5, LEVELS[0], 11);
  // elevator and equipment rooms on the roof, as in the photos; sizes are estimated
  bins.pale.push([80, 40, 109, 68, TOP - 0.2, TOP + 17], [83, 74, 106, 96, TOP - 0.2, TOP + 11]);
  bins.stone.push([79.6, 39.6, 109.4, 68.4, TOP + 17, TOP + 17.8], [82.6, 73.6, 106.4, 96.4, TOP + 11, TOP + 11.6]);
  bins.metal = [[14, 20, 26, 28, TOP - 0.2, TOP + 6], [32, 20, 44, 28, TOP - 0.2, TOP + 6], [150, 22, 166, 30, TOP - 0.2, TOP + 7], [8, 80, 20, 90, TOP - 0.2, TOP + 6], [168, 84, 180, 94, TOP - 0.2, TOP + 6]];
  return bins;
};

export default {
  id: 'rockefeller', name: 'Rockefeller Building', address: '614 W Superior Ave, Cleveland',
  size: [W, D], height: 214, streets: ['S', 'E'], trees: [[14, -9], [40, -9], [66, -9], [124, -9], [150, -9], [176, -9], [198, 24], [198, 52], [198, 80], [198, 108]], view: [0.62, 0.22, 0.86],
  levels: LEVELS, top: TOP,
  layout: makeLayout({
    upper, strips, project: typicalFloors(upper, strips, projectMix), projectMix: Object.fromEntries(Object.entries(projectMix).map(([k, n]) => [k, n * upper.length])),
    groundStrips: [strip('S', 1.3, 1.3, 84.8, 27.5, [true, false]), strip('S', 104.2, 1.3, 187.7, 27.5, [false, true]), strip('W', 1.3, 33.5, 22.5, 107), strip('E', 166.5, 33.5, 187.7, 107)],
  }),
  residentialMix: { st: 102, b1: 118, b2: 66 },
  planNote: 'Study plan: the same layout on levels 2 to 17.',
  plan: level => (level === 1 ? GROUND : UPPER),
  exterior, colors: { brick: 0x6e4639, stone: 0x8d6b5a, pale: 0xd8d0c0 },
  finance: { sf: 304586, retail: Math.round(shopSF * 2), inputs: { price: 5130000, hard: 245 } },
  cost: { from: 'Press, total budget', text: 'It is worked back from the reported total of about $100 million, which includes a new garage.' },
  start: {},
  pictures: [
    ['assets/rockefeller/habs-1965.jpg', 430, 554, 'Superior Avenue and West 6th Street sides in 1965. Photo: Martin Linsey, Historic American Buildings Survey, public domain, <a href="https://commons.wikimedia.org/wiki/Category:Rockefeller_Building">Wikimedia Commons</a>'],
    ['assets/rockefeller/rear.jpg', 960, 720, 'The rear, with its three wings and light courts. Photo: Cards84664, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, <a href="https://commons.wikimedia.org/wiki/File:614_West_Superior.jpg">Wikimedia Commons</a>'],
    ['assets/rockefeller/entrance.jpg', 960, 720, 'Ornament at the entrance. Photo: Sarah Le Clerc, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>, <a href="https://commons.wikimedia.org/wiki/File:Rockefeller_bldg.jpg">Wikimedia Commons</a>'],
  ],
  notes: `
<h3>This building is taken</h3>
<p>K&amp;D <a href="https://www.news5cleveland.com/news/local-news/k-d-buys-clevelands-rockefeller-building-with-plans-for-275-apartments-new-parking-garage">bought it in April 2026</a> and plans 275 apartments. This page is an independent study and is not connected to the owner.</p>
<h3>What is real in the model</h3>
<p>From the <a href="https://assets.cushmanwakefield.com/-/pmedia/230816/0/614-w-superior-ave-rockefeller.pdf">broker's brochure</a>: 304,586 SF, 17 floors, about 189 by 126 feet, an E-shaped floor of about 17,500 SF, seven elevators and two stairs.</p>
<p>Estimated for this site: the position of the core and corridors, the homes, the shops, the floor heights and the facade details. There is no survey behind them.</p>
<h3>Its costs</h3>
<p>Purchase: the reported $5.13 million. Construction: $245 per SF, set by this site so that the project adds up to the reported cost of <a href="https://propmodo.com/playbook/buildings/614-w-superior-ave/">about $100 million</a>. That figure includes a new garage, which earns nothing in this model.</p>
<p>The building is on the National Register. Large projects like this one usually add public money that is not modeled here. Try it under Inputs, in "Grants".</p>`,
};
