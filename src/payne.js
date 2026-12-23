import { makeLayout, typicalFloors, strip, box, poly, roomWalls } from './layout.js';
import { shelves, cafe, plant, sofaSet, table, shopFloor } from './fittings.js';
import { massing, entrance } from './massing.js';
import { LOCAL_COST } from './costs.js';

// 2630 Payne Avenue. Area, floors and ceiling height come from the broker; the outline and everything inside are a study.
const W = 148, D = 110, LEVELS = [1, 15, 28.6, 42.2], TOP = 55.8;
const strips = [
  strip('S', 1.3, 1.3, 146.7, 28, [true, true]), strip('N', 1.3, 82, 146.7, 108.7, [true, true]),
  strip('W', 1.3, 34, 28.3, 76), strip('E', 119.7, 34, 146.7, 76),
];
const upper = [2, 3, 4], projectMix = { st: 5, b1: 7, b2: 3, b3: 1 };

const LIFTS = [[66.6, 34.7, 73.4, 42.4], [74.6, 34.7, 81.4, 42.4]], LIFT_DOORS = [[68.2, 33.9, 71.8, 34.2], [76.2, 33.9, 79.8, 34.2]];
const STAIRS = [{ up: [34.7, 38.6], down: [39, 43.4], y0: 38, y1: 48 }, { up: [104.7, 108.6], down: [109, 113.4], y0: 60, y1: 70 }];
const CORE = [box('lift', 'Elevator', 66, 34, 73.8, 43), box('lift', 'Elevator', 74.2, 34, 82, 43), box('stair', 'Stair 1', 34, 34, 44, 56), box('stair', 'Stair 2', 104, 54, 114, 76), box('support', 'Shafts', 66, 43.4, 82, 58)];
const FIXED = [
  [65.8, 34, 66.2, 58], [73.8, 34, 74.2, 43], [81.8, 34, 82.2, 58], [66, 42.8, 82, 43.2], [66, 57.8, 82, 58.2], [65.8, 33.8, 68.2, 34.2], [71.8, 33.8, 76.2, 34.2], [79.8, 33.8, 82.2, 34.2],
  ...roomWalls(34, 34, 44.2, 56.2, 'W', 51.4), ...roomWalls(103.8, 53.8, 114, 76, 'E', 55.6),
  ...roomWalls(44.2, 34, 66, 58, 'S', 53), ...roomWalls(82, 34, 103.8, 58, 'S', 92), ...roomWalls(34, 56.2, 44.2, 76, 'W', 64), ...roomWalls(103.8, 34, 114, 53.8, 'E', 42), ...roomWalls(44.2, 58, 103.8, 76, 'N', 72),
];
const ROOMS = [box('support', 'Storage', 34, 56.4, 44, 76), box('support', 'Waste room', 104, 34, 114, 53.6), box('support', 'Storage lockers', 44.4, 58.4, 103.6, 76)];
const rooms = [...shelves(34.6, 58, 36.4, 63.5, 2), ...[0, 1, 2].map(i => ['dark', 105, 46 + i * 2.4, 108.4, 48 + i * 2.4, 0, 3.6]), ...shelves(45, 58.8, 103, 60.8, 14), ...shelves(45, 66, 69, 68, 6), ...shelves(78, 66, 103, 68, 6)];
const washers = Array.from({ length: 6 }, (_, i) => [['white', 83.4 + i * 2.8, 55.2, 85.8 + i * 2.8, 57.6, 0, 3], ['dark', 84.1 + i * 2.8, 55.1, 85.1 + i * 2.8, 55.2, 1, 2]]).flat();
const UPPER = {
  spaces: [...CORE, ...ROOMS, box('support', 'Shared lounge', 44.4, 34, 65.6, 58), box('support', 'Laundry', 82.4, 34, 103.6, 58)],
  walls: FIXED, fittings: [...rooms, ...sofaSet(46, 45), ...table(59, 40, 63.6, 43, 2), ...plant(46, 36), ...washers, ...table(86, 42, 95, 45, 3)],
  columns: [], stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS,
};
const west = [[1.3, 1.3], [63.6, 1.3], [63.6, 33.6], [33.6, 33.6], [33.6, 76], [1.3, 76]];
const shopSF = 2 * (62.3 * 32.3 + 32.3 * 42.4);
const GROUND = {
  spaces: [poly('retail', 'West shop', ...west), poly('retail', 'East shop', ...west.map(([x, y]) => [W - x, y])), box('lobby', 'Lobby', 64, 1.3, 84, 33.6), ...CORE, ...ROOMS,
    box('support', 'Mail and parcels', 44.4, 34, 65.6, 58), box('support', 'Building services', 82.4, 34, 103.6, 58), box('support', 'Bike room', 1.3, 82, 50, 108.7), box('support', 'Loading', 50.4, 82, 98, 108.7), box('support', 'Fitness room', 98.4, 82, 146.7, 108.7)],
  walls: [...FIXED, [63.6, 1.3, 64, 14], [63.6, 17, 64, 33.8], [84, 1.3, 84.4, 14], [84, 17, 84.4, 33.8], [1.3, 75.8, 34, 76.2], [114, 75.8, 146.7, 76.2],
    [1.3, 81.8, 20, 82.2], [23, 81.8, 70, 82.2], [73, 81.8, 120, 82.2], [123, 81.8, 146.7, 82.2], [49.8, 82, 50.2, 108.7], [98, 82, 98.4, 108.7]],
  fittings: [...rooms, ...sofaSet(66, 8), ['wood', 79, 20, 81.6, 29, 0, 3.4], ...plant(66, 4), ...plant(82, 4), ...shelves(45, 55.4, 65, 57.4, 6), ['metal', 84, 48, 91, 56, 0, 4], ['metal', 94, 48, 101, 56, 0, 4],
    ...Array.from({ length: 16 }, (_, i) => ['metal', 6 + i * 2.4, 101, 6.3 + i * 2.4, 107, 0, 3]), ...[106, 114, 122, 130].map(x => ['dark', x, 98, x + 3, 105, 0, 2.6])],
  shops: [...[10, 24, 38, 52].flatMap(x => cafe(x, 9)), ['wood', 8, 20, 48, 22.6, 0, 3.5], ...shopFloor(3, 38, 32, 75), ...shopFloor(88, 3, 146, 32), ...shopFloor(116, 38, 146, 75)],
  columns: [18.5, 37, 55.5, 92.5, 111, 129.5].map(x => [x, 27.5]), stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS,
};
const wall = i => ({ mat: 'brick', windows: [[1.9, 16.6]], sill: i ? 3 : 2.4, head: i ? 11 : 11.4, stone: true });
const side = { bay: 18.5, floor: wall, parapet: 3, piers: [{ mat: 'brick', width: 3, out: 0.5, z0: 0, z1: TOP + 1 }], bands: [{ mat: 'stone', out: 0.7, z0: 13.2, z1: 14 }, { mat: 'stone', out: 0.7, z0: TOP - 0.4, z1: TOP + 0.4 }] };
const exterior = () => {
  const bins = massing({ blocks: [[0, 0, W, D]], levels: LEVELS, top: TOP, faces: [{ side: 'S', at: 0, from: 0, to: W, ...side }, { side: 'N', at: D, from: 0, to: W, ...side }, { side: 'W', at: 0, from: 0, to: D, ...side }, { side: 'E', at: W, from: 0, to: D, ...side }] });
  entrance(bins, 74, LEVELS[0], 10);
  bins.brick.push([62, 32, 86, 60, TOP - 0.2, TOP + 12]); bins.stone.push([61.6, 31.6, 86.4, 60.4, TOP + 12, TOP + 12.6]);
  bins.metal = [[22, 24, 34, 32, TOP - 0.2, TOP + 5.5], [112, 24, 124, 32, TOP - 0.2, TOP + 5.5], [70, 80, 84, 88, TOP - 0.2, TOP + 5.5]];
  return bins;
};

export default {
  id: 'payne', name: '2630 Payne', address: '2630 Payne Ave, Cleveland',
  size: [W, D], height: 60, streets: ['S', 'E'], trees: [[18, -9], [46, -9], [102, -9], [130, -9]], view: [0.62, 0.4, 0.9],
  levels: LEVELS, top: TOP,
  layout: makeLayout({
    upper, strips, project: typicalFloors(upper, strips, projectMix), projectMix: Object.fromEntries(Object.entries(projectMix).map(([k, n]) => [k, n * upper.length])),
    groundStrips: [strip('S', 1.3, 1.3, 63.6, 28, [true, false]), strip('S', 84.4, 1.3, 146.7, 28, [false, true]), strip('W', 1.3, 34, 28.3, 75.8), strip('E', 119.7, 34, 146.7, 75.8)],
  }),
  residentialMix: { st: 18, b1: 26, b2: 10, b3: 3 },
  planNote: 'Study plan: the same layout on levels 2 to 4.',
  plan: level => (level === 1 ? GROUND : UPPER),
  exterior, colors: { brick: 0x8a5442, stone: 0xd8cdb8 },
  finance: { sf: 65188, retail: Math.round(shopSF), inputs: { price: 2000000, hard: LOCAL_COST } },
  cost: { from: 'Local range', text: 'No project has been published for this building, so this site uses the middle of the range for similar conversions in Ohio.' },
  start: { t: { fed: false, ohio: false } },
  pictures: [['assets/payne/model.jpg', 960, 640, 'The 3D study on this site. No photo with an open license was found. The <a href="https://2630payne.com/">seller\'s page</a> shows the building.'], ['assets/payne/level-2.jpg', 960, 640, 'Level 2 of the study, with estimated homes and rooms']],
  notes: `
<h3>This building is for sale</h3>
<p>Garment factory from 1921. The <a href="https://2630payne.com/">seller's page</a> asks $2 million for the building and two small lots, and gives 65,188 SF on four floors, semi-industrial zoning and one freight elevator. An <a href="https://www.healthtechcorridor.com/wp-content/uploads/2020/07/2630-Payne.pdf">older brochure</a> gives ceilings of 12 feet 7 inches. Whether it is empty today is not stated.</p>
<h3>Its historic credits are not certain</h3>
<p>The building is at the edge of the Midtown Historic District and is still being checked, so the federal and Ohio credits start turned off. Turn them on to see what they would change.</p>
<h3>What is real in the model</h3>
<p>Only the area, the number of floors and the ceiling height. The outline of 148 by 110 feet, the facade, the homes, the shops and the rooms are estimated. In commercial or mixed use, check the zoning first.</p>`,
};
