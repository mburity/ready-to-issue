import { makeLayout, typicalFloors, strip, box, poly, roomWalls } from './layout.js';
import { shelves, cafe, plant, sofaSet, table, shopFloor, stool } from './fittings.js';
import { mark, windowsOf } from './windows.js';
import { massing, entrance } from './massing.js';

// Rockefeller Building. Overall size, floor count and E-shaped plan come from the broker's brochure;
// the rest is a study: core, corridors, homes and facade details are estimated.
const W = 189, D = 126, FRONT = 60, TOP = 211;
const LEVELS = [0.5, ...Array.from({ length: 16 }, (_, i) => 18.5 + i * 12)];
const mirror = ([x0, y0, x1, y1]) => [W - x1, y0, W - x0, y1];
const both = list => list.flatMap(r => [r, mirror(r)]);

// Elevators in the middle, a stair at the end of each side wing, and homes on every window.
// The gym takes the east wing of level 15, so that level has fewer runs of facade.
const GYM = 15, GYM_AT = 160.4;
const west = strip('W', 1.3, 27.5, 22.5, 114.4), east = strip('E', 166.5, 27.5, 187.7, 114.4);
const inner = [strip('N', 29, 33.5, 75, 58.7), strip('N', 114, 33.5, 160, 58.7), strip('W', 76.3, 66.2, 91.7, 124.7, [false, true]), strip('E', 97.3, 58.7, 112.7, 124.7, [false, true])];
const typical = [strip('S', 1.3, 1.3, 187.7, 27.5, [true, true]), west, east, ...inner];
const gymStrips = [strip('S', 1.3, 1.3, GYM_AT, 27.5, [true, false]), west, ...inner];
const strips = floor => (floor === GYM ? gymStrips : typical);
const upper = LEVELS.map((_, i) => i + 1).slice(1);
const side = { b1: 3 }, rest = [{ st: 1, b2: 1 }, { st: 1, b2: 1 }, { st: 2 }, { st: 1, b1: 1 }];      // homes on each run of facade
const project = [...typicalFloors(upper.filter(f => f !== GYM), typical, [{ st: 1, b1: 5, b2: 2 }, side, side, ...rest]), ...typicalFloors([GYM], gymStrips, [{ st: 1, b1: 5, b2: 1 }, side, ...rest])];
const count = type => project.filter(x => x.type === type).length;

/** Laundry rooms: one for every 70 homes, with seven washers and dryers. The first is on the ground floor, the others are spread evenly above. */
const HOMES_PER_LAUNDRY = 70;
export function laundries(homes) {
  const above = Math.max(0, Math.ceil(homes / HOMES_PER_LAUNDRY) - 1);
  return [1, ...Array.from({ length: above }, (_, i) => Math.round(1 + (i + 1) * LEVELS.length / (above + 1)))];
}

const CORE = [
  box('lift', 'Elevators', 83.5, 36, 91.5, 66), box('lift', 'Elevators', 97.5, 36, 105.5, 58.5),
  box('support', 'Shafts', 76.3, 56.2, 83.3, 66), box('support', 'Shafts', 105.7, 33.5, 112.7, 58.5),
  box('stair', 'Stair 1', 1.3, 114.6, 22.3, 124.7), box('stair', 'Stair 2', 166.7, 114.6, 187.7, 124.7),
];
const ROOM = [76.3, 33.7, 83.1, 55.8];               // windowless room behind the elevators, on every floor
const FIXED = [
  ...both([[75, 33.5, 76.3, 60], [27.7, 33.5, 29, 60], [1.3, 114.4, 22.7, 114.8], [22.3, 114.4, 22.7, 116.5], [22.3, 119.5, 22.7, 124.7]]),
  ...[0, 1, 2, 3, 4].map(i => [83.3, 35.8 + i * 7.5, 91.5, 36.2 + i * 7.5]), [83.1, 33.5, 83.5, 66], [76.3, 55.8, 83.3, 56.2],
  ...[0, 1, 2, 3].map(i => [97.5, 35.8 + i * 7.5, 105.7, 36.2 + i * 7.5]), [105.5, 33.5, 105.9, 58.5],
  [76.3, 33.3, 78.6, 33.7], [81.6, 33.3, 91.7, 33.7], [97.3, 33.3, 112.7, 33.7], [91.3, 33.5, 91.7, 36], [97.3, 33.5, 97.7, 36],
];
const LIFTS = [...[0, 1, 2, 3].map(i => [84, 36.6 + i * 7.5, 91, 43.1 + i * 7.5]), ...[0, 1, 2].map(i => [98, 36.6 + i * 7.5, 105, 43.1 + i * 7.5])];
const LIFT_DOORS = [...[0, 1, 2, 3].map(i => [91.3, 38 + i * 7.5, 91.6, 41.8 + i * 7.5]), ...[0, 1, 2].map(i => [97.4, 38 + i * 7.5, 97.7, 41.8 + i * 7.5])];
const STAIRS = [{ along: 'x', back: true, up: [115.2, 119.2], down: [119.6, 124], y0: 7, y1: 17 }, { along: 'x', up: [115.2, 119.2], down: [119.6, 124], y0: 172, y1: 182 }];
const machines = (x, y) => Array.from({ length: 7 }, (_, i) => [['white', x, y + i * 2.7, x + 2.5, y + 2.5 + i * 2.7, 0, 6], ['dark', x + 2.5, y + 0.7 + i * 2.7, x + 2.56, y + 1.8 + i * 2.7, 1, 2]]).flat();
const LAUNDRY = [...machines(76.4, 36.6)], STORAGE = shelves(76.5, 36.6, 78.7, 55.4, 6);

// Gym: weights and machines along West 6th Street, an open studio on the corner.
const treadmill = y => [['dark', 178.6, y, 184.6, y + 2.6, 0, 0.6], ['metal', 184.6, y + 0.2, 185.2, y + 2.4, 0, 4]];
const bench = y => [['dark', 176.5, y, 180.5, y + 1.6, 0, 1.5], ['metal', 180.5, y - 1.6, 180.9, y + 3.2, 0, 3.6]];
const gym = [
  ...Array.from({ length: 9 }, (_, i) => treadmill(32 + i * 4)).flat(), ...Array.from({ length: 5 }, (_, i) => bench(72 + i * 6.4)).flat(),
  ...shelves(184.6, 71, 187, 103, 7), ...[106, 110].map(y => ['cabinet', 176, y, 187, y + 1.8, 0, 4]),
  ...[163.5, 170, 176.5, 183].flatMap(x => [5, 13.5].map(y => ['accent', x - 1.1, y, x + 1.1, y + 6, 0, 0.1])), ...plant(162, 25), ...plant(185.5, 25), ...plant(168.5, 111),
];
const gymSF = Math.round((187.7 - GYM_AT) * 26.2 + 21.2 * 86.9);
const upperPlan = (level, homes) => {
  const wash = laundries(homes).includes(level), fit = level === GYM;
  return {
    spaces: [...CORE, box('support', wash ? 'Laundry' : 'Storage', ...ROOM), ...(fit ? [poly('support', 'Gym', [GYM_AT, 1.3], [187.7, 1.3], [187.7, 114.4], [166.5, 114.4], [166.5, 27.5], [GYM_AT, 27.5])] : [])],
    walls: [...FIXED, [76.3, 65.8, 91.7, 66.2], ...(fit ? [[160.2, 1.3, 160.6, 27.5], [160.2, 27.3, 166.7, 27.7], [166.3, 27.3, 166.7, 29], [166.3, 32, 166.7, 70], [166.3, 74, 166.7, 114.6]] : [])],
    fittings: [...(wash ? LAUNDRY : STORAGE), ...(fit ? gym : [])], columns: [], stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS,
  };
};

// Ground floor: two shops on Superior Avenue, six spaces along the sides that work as a home or a shop, cars and shared rooms in the middle.
const flex = both(Array.from({ length: 3 }, (_, i) => [1.3, 27.7 + i * 28.9, 22.5, 27.7 + (i + 1) * 28.9]))
  .map(([x0, y0, x1, y1], i) => ({ tag: `G${i + 1}`, type: i % 2 ? 'sh' : 'b1', side: i % 2 ? 'E' : 'W', floor: 1, x0, y0, x1, y1, corner: false, flip: false }));
const shopSF = 83.5 * 26.2;
const oneShop = [...[10, 24, 38].flatMap(x => cafe(x, 8)), ['wood', 14, 18, 40, 20.6, 0, 3.5], ['cabinet', 14, 24.6, 40, 26.6, 0, 4],
  ...Array.from({ length: 8 }, (_, i) => stool(15 + i * 3.2, 16.4)).flat(), ...shopFloor(47, 3, 82, 27)];
const paint = ['white', 'metal', 'dark', 'sofa', 'accent'];
const cars = both(Array.from({ length: 5 }, (_, i) => [31 + i * 9, 41.5, 37 + i * 9, 56.5]));
const GROUND = {
  spaces: [box('retail', 'West shop', 1.3, 1.3, 84.8, 27.3), box('retail', 'East shop', 104.2, 1.3, 187.7, 27.3), box('lobby', 'Lobby', 85.2, 1.3, 103.8, 33.3), ...CORE, box('support', 'Storage', ...ROOM),
    ...both([[29, 33.7, 75, 58.7]]).map(r => box('support', 'Indoor parking', ...r)),
    box('support', 'Laundry', 76.3, 66.2, 91.3, 87.8), box('support', 'Bike room', 76.3, 88.2, 91.3, 124.7),
    box('support', 'Mail and parcels', 97.7, 58.7, 112.7, 73.8), box('support', 'Building services', 97.7, 74.2, 112.7, 97.8), box('support', 'Waste room', 97.7, 98.2, 112.7, 124.7)],
  walls: [...FIXED, ...both([[84.8, 1.3, 85.2, 14], [84.8, 17, 85.2, 27.5], [1.3, 27.3, 60, 27.7], [63, 27.3, 85.2, 27.7], [29, 33.3, 50, 33.7], [53, 33.3, 75, 33.7]]),
    ...roomWalls(76.3, 66, 91.5, 88, 'E', 76), ...roomWalls(76.3, 88, 91.5, 124.7, 'E', 104),
    ...roomWalls(97.5, 58.5, 112.7, 74, 'W', 64), ...roomWalls(97.5, 74, 112.7, 98, 'W', 84), ...roomWalls(97.5, 98, 112.7, 124.7, 'W', 110)],
  fittings: [...sofaSet(87, 9), ['wood', 100, 19, 102.6, 27, 0, 3.4], ...plant(87, 4), ...plant(102, 4), ...STORAGE, ...machines(76.5, 67.4), ...table(83, 72, 88.5, 75, 2),
    ...Array.from({ length: 16 }, (_, i) => [['metal', 77, 90 + i * 2.1, 83, 90.3 + i * 2.1, 0, 3], ['metal', 86, 90 + i * 2.1, 91, 90.3 + i * 2.1, 0, 3]]).flat().filter(b => b[1] < 86 || b[2] < 102 || b[2] > 109),
    ...shelves(110.4, 60, 112.6, 73, 5), ...shelves(100, 71.6, 109, 73.6, 3), ...[77, 86].map(y => ['metal', 104, y, 111.5, y + 7, 0, 4]),
    ...[0, 1, 2, 3, 4, 5].map(i => ['dark', 108.8, 100 + i * 4, 112.4, 103.4 + i * 4, 0, 3.6]), ...cars.map((r, i) => [paint[i % 5], ...r, 0.7, 4.2])],
  shops: both(oneShop.map(([, ...b]) => b)).map((b, i) => [oneShop[i >> 1][0], b[0], b[1], b[2], b[3], oneShop[i >> 1][5], oneShop[i >> 1][6]]),
  columns: [], stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS,
};

const street = i => (i < 3 ? { mat: 'stone', windows: [[2.2, 14.8]], sill: i ? 1.6 : 2.4, head: i ? 10.4 : 15 }
  : { mat: 'brick', windows: [[2.3, 6.1], [6.8, 10.2], [10.9, 14.7]], sill: 2.4, head: 9.4, stone: true });
const rear = mat => i => ({ mat: i ? mat : 'brick', windows: [[2.5, 6], [8.5, 12]], sill: 2.8, head: 8.8, stone: true });
const dress = {
  bay: 17, parapet: 2, floor: street,
  piers: [{ mat: 'stone', width: 4, out: 0.7, z0: 0, z1: 42.5 }, { mat: 'brick', width: 3.2, out: 0.7, z0: 42.5, z1: TOP - 2 }],
  bands: [{ mat: 'stone', out: 1.5, z0: 40.5, z1: 42.5 }, { mat: 'stone', out: 1, z0: 28.6, z1: 29.6 }, { mat: 'stone', out: 1.6, z0: TOP - 1.8, z1: TOP }, { mat: 'stone', out: 3.2, z0: TOP, z1: TOP + 2.6 }],
};
const FACES = [
    { side: 'S', at: 0, from: 0, to: W, ...dress }, { side: 'W', at: 0, from: 0, to: D, ...dress }, { side: 'E', at: W, from: 0, to: D, ...dress },
    ...[[0, 29], [75, 114], [160, W]].map(([from, to]) => ({ side: 'N', at: D, from, to, bay: 14.5, floor: rear('brick') })),
    // glass garage doors on the ground floor of the courts
    ...[[29, 75], [114, 160]].map(([from, to]) => ({ side: 'N', at: FRONT, from, to, bay: 15, floor: i => (i ? rear('pale')(i) : { mat: 'brick', windows: [[1, 14]], sill: 0.1, head: 11 }) })),
    ...[[29, 'E'], [75, 'W'], [114, 'E'], [160, 'W']].map(([at, side]) => ({ side, at, from: FRONT, to: D - 1.3, bay: 14.2, floor: rear('pale') })),
  ];
// Walls that end on a window: a bar stands there. [side, facade, place, levels]
const ALL = Array.from({ length: 17 }, (_, i) => i + 1), UP = ALL.slice(1);
const WALLS = [['W', 1.3, 114.6, [1, 2, 3]], ['E', 187.7, 114.6, [1, 2, 3]], ['W', 1.3, 27.5, ALL], ['E', 187.7, 27.5, ALL], ['N', 124.9, 91.5, [1]], ['N', 124.9, 97.5, [1]], ['N', 124.7, 91.7, UP], ['N', 124.7, 97.3, UP], ['S', 1.3, 160.4, [15]]];
mark(FACES, WALLS.flatMap(([side, line, at, floors]) => floors.map(floor => [floor, side, line, at])));
const windows = windowsOf(FACES);
const exterior = () => {
  const bins = massing({
  blocks: [[0, 0, W, FRONT], [0, FRONT, 29, D], [75, FRONT, 114, D], [160, FRONT, W, D]], levels: LEVELS, top: TOP,
  faces: FACES,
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
  windows, layout: makeLayout({
    windows, upper, strips, flex, project, projectMix: { st: count('st'), b1: count('b1'), b2: count('b2') },
    groundStrips: [strip('S', 1.3, 1.3, 84.8, 27.5, [true, false]), strip('S', 104.2, 1.3, 187.7, 27.5, [false, true]), strip('W', 1.3, 27.7, 22.5, 114.4), strip('E', 166.5, 27.7, 187.7, 114.4)],
  }),
  residentialMix: { st: count('st') + 2, b1: count('b1') + 12, b2: count('b2') },
  plan: (level, homes = project.length) => (level === 1 ? GROUND : upperPlan(level, homes)),
  exterior, colors: { brick: 0x6e4639, stone: 0x8d6b5a, pale: 0xd8d0c0 },
  finance: { sf: 304586, retail: Math.round(shopSF * 2), published: 'It is set so that the total matches the $100 million reported for the project.', inputs: { price: 5130000, hard: 214.73, grant: 7300000, ohioMax: 4000000 } },
  cost: 'That total includes a new garage.',
  start: {}, redrawn: true,                          // floors redrawn after the site was published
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
<h3>Ground floor and shared rooms</h3>
<p>The ground floor has two shops on Superior Avenue, six spaces that can be a home or a shop, and indoor parking for ${cars.length} cars, entered from the two rear courts. Parking income and its cost are not in the numbers.</p>
<p>There is one gym, about ${Math.round(gymSF / 100) * 100} SF in the east wing of level 15. Laundry follows the number of homes: one room for up to ${HOMES_PER_LAUNDRY}, with seven washers and dryers, close to the <a href="https://butterflymx.com/blog/apartment-laundry-room/">common advice</a> of one of each per ten homes. The first is on the ground floor and the others are spread over the levels above, in a room without windows. Waste is collected on the ground floor only.</p>
<h3>The real project in numbers</h3>
<p>K&amp;D reported <a href="https://www.news5cleveland.com/news/local-news/k-d-buys-clevelands-rockefeller-building-with-plans-for-275-apartments-new-parking-garage">about $100 million for 275 apartments</a> and a new garage of 500 spaces, over three to five years, with a $7.3 million state cleanup grant. The estimates of the previous owner counted <a href="https://neo-trans.blog/?p=66389">$14 million in federal and $4 million in state historic credits</a>.</p>
<p>The plan of the previous owner, shown to the <a href="https://planning.clevelandohio.gov/landmark/agenda/2021/PDF/Landmarks-04-22-2021.pdf">Landmarks Commission in 2021</a>, had 37 homes on a typical lower floor, 25 of them micro apartments, and shared rooms in the basement. It was dropped. The broker later drew 21 homes per floor. The study here has 22.</p>
<p>The developer has not published its return. Every return on this page is calculated here, with the rents and running costs under Inputs.</p>
<h3>Its costs</h3>
<p>Purchase: the reported $5.13 million. Construction, $215 per SF plus the kitchens and bathrooms, is set so that the total matches the $100 million. That includes the garage, which earns nothing in this model, so the return shown is low. The cleanup grant is entered under Inputs, in "Grants".</p>`,
};
