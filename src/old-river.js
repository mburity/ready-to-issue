import { makeLayout, typicalFloors, strip, box, roomWalls } from './layout.js';
import { cafe, plant, sofaSet, table, shopFloor, stool } from './fittings.js';
import { mark, windowsOf } from './windows.js';
import { massing, gable } from './massing.js';
import { START_COST } from './costs.js';

// Upson-Walton building, 1294 Old River Road. Floor areas and size come from the broker's plans; the inside is a study.
const W = 98.4, D = 75, LEVELS = [1, 16, 29], TOP = 41;
const strips = [strip('S', 1.3, 1.3, 86.6, 34, [true, false]), strip('N', 1.3, 39.5, 39.6, 73.7, [true, false]), strip('N', 58.4, 39.5, 97.1, 73.7)];
const upper = [2, 3], projectMix = { st: 3, b1: 4, b2: 2 };

const CORE = [box('stair', 'Stair 1', 40, 39.7, 50, 60), box('lift', 'Elevator', 50.4, 39.7, 58, 48.6), box('support', 'Shafts', 50.4, 49, 58, 60), box('stair', 'Stair 2', 87, 1.3, 97.1, 22), box('support', 'Stair hall', 87, 22.4, 97.1, 34)];
const FIXED = [...roomWalls(40, 39.6, 50.2, 60.2, 'S', 46.4), [50.2, 39.4, 52.2, 39.8], [56, 39.4, 58.2, 39.8], [57.8, 39.6, 58.2, 60.2], [50.2, 48.6, 58, 49], [50.2, 60, 58.2, 60.4],
  [86.6, 1.3, 87, 34.2], [87, 22, 91.4, 22.4], [94.4, 22, 97.1, 22.4], [87, 33.8, 91, 34.2], [94, 33.8, 97.1, 34.2]];
const LIFTS = [[51, 40.4, 57.4, 48]], LIFT_DOORS = [[52.2, 39.5, 56, 39.7]];
const STAIRS = [{ up: [40.7, 44.6], down: [45, 49.4], y0: 46, y1: 56 }, { up: [87.6, 91.6], down: [92, 96.4], y0: 5, y1: 15 }];
const UPPER = {
  spaces: [...CORE, box('support', 'River lounge', 40, 60.4, 58, 73.7)], walls: [...FIXED, [39.6, 39.5, 40, 73.7], [58, 60.2, 58.4, 73.7]],
  fittings: [['sofa', 41.6, 62, 44.4, 69, 0, 1.3], ['sofa', 41.6, 62, 42.4, 69, 1.3, 2.6], ['wood', 46.4, 64, 48, 67, 0, 1.2], ...table(51, 65, 56, 68, 2), ...plant(41.4, 71.8)],
  columns: [], stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS,
};
const shopSF = 38.3 * 72.4 + 28.2 * 32.6 + 38.7 * 34;
const GROUND = {
  spaces: [box('retail', 'River restaurant', 1.3, 1.3, 39.6, 73.7), box('retail', 'Street shop', 58.4, 1.3, 86.6, 33.9), box('retail', 'River shop', 58.4, 39.7, 97.1, 73.7), box('lobby', 'Lobby', 40, 1.3, 58, 39.3), ...CORE, box('support', 'Bikes and waste', 40, 60.4, 58, 73.7)],
  walls: [...FIXED, [39.6, 1.3, 40, 12], [39.6, 15, 40, 73.7], [58, 1.3, 58.4, 12], [58, 15, 58.4, 34.2], [58, 60.2, 58.4, 73.7], [58.4, 33.8, 86.6, 34.2], [58, 39.4, 74, 39.8], [77, 39.4, 97.1, 39.8]],
  fittings: [...sofaSet(43, 8), ['wood', 53.6, 24, 56, 32, 0, 3.4], ...plant(42, 4), ...plant(56, 4), ...Array.from({ length: 6 }, (_, i) => ['metal', 43 + i * 2.2, 66, 43.3 + i * 2.2, 72, 0, 3])],
  shops: [...[8, 20, 32].flatMap(x => [...cafe(x, 8), ...cafe(x, 54), ...cafe(x, 66)]), ['cabinet', 4, 40, 34, 42, 0, 4], ['wood', 4, 32, 34, 34.6, 0, 3.5], ...Array.from({ length: 10 }, (_, i) => stool(5 + i * 2.9, 30.2)).flat(), ['metal', 4, 35.6, 34, 37.6, 0, 3],
    ...shopFloor(60, 2, 86, 33), ...shopFloor(60, 42, 96, 73)],
  columns: [20, 78].flatMap(x => [18, 48].map(y => [x, y])), stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS,
};
const front = i => (i ? { mat: 'brick', windows: [[1.7, 5.3]], sill: 2.4, head: 9.6, arch: 1.5, stone: true } : { mat: 'stone', windows: [[0.8, 6.2]], sill: 1.4, head: 11.5 });
const bands = [{ mat: 'stone', out: 0.8, z0: 14.2, z1: 15.2 }, { mat: 'frame', out: 1.3, z0: TOP - 1.5, z1: TOP }];
const FACES = [{ side: 'S', at: 0, from: 0, to: W, bay: 7, parapet: 0, bands, floor: front, dentils: { mat: 'frame', step: 2.4, width: 0.9, out: 1, z0: TOP - 2.6, z1: TOP - 1.5 } },
      { side: 'N', at: D, from: 0, to: W, bay: 10, parapet: 0, bands: [bands[1]], floor: () => ({ mat: 'brick', windows: [[2.2, 7.8]], sill: 2.2, head: 9.8, stone: true }) },
      { side: 'W', at: 0, from: 0, to: D, bay: 15, parapet: 0, floor: () => ({ mat: 'brick', windows: [[5, 10]], sill: 2.6, head: 9.4, stone: true }) },
      { side: 'E', at: W, from: 0, to: D, bay: 15, parapet: 0, floor: () => ({ mat: 'brick', windows: [], sill: 3, head: 9 }) }];
// Walls that end on a window: a bar stands there. [side, facade, place, levels]
const WALLS = [['S', 1.3, 86.8, [1, 2, 3]], ['S', 1.3, 39.8, [1]], ['S', 1.3, 58.2, [1]], ['W', 1.3, 39.5, [2, 3]]];
mark(FACES, WALLS.flatMap(([side, line, at, floors]) => floors.map(floor => [floor, side, line, at])));
const windows = windowsOf(FACES);
const exterior = () => {
  const bins = massing({
    blocks: [[0, 0, W, D]], levels: LEVELS, top: TOP,
    faces: FACES,
  });
  gable(bins, [W, D], TOP, 9);
  bins.brick.push([12, 30, 16, 34, TOP, TOP + 13], [82, 41, 86, 45, TOP, TOP + 13]);
  return bins;
};

export default {
  id: 'old-river', name: 'Upson-Walton Building', address: '1294 Old River Rd, Cleveland',
  size: [W, D], height: 50, streets: ['S'], trees: [[20, -9], [78, -9]], view: [-0.6, 0.36, 0.9],
  levels: LEVELS, top: TOP,
  windows, layout: makeLayout({
    windows, upper, strips, project: typicalFloors(upper, strips, projectMix), projectMix: Object.fromEntries(Object.entries(projectMix).map(([k, n]) => [k, n * upper.length])),
    groundStrips: [strip('S', 1.3, 1.3, 39.6, 34, [true, false]), strip('N', 1.3, 39.5, 39.6, 73.7, [true, false]), strip('S', 58.4, 1.3, 86.6, 33.8), strip('N', 58.4, 39.7, 97.1, 73.7)],
  }),
  residentialMix: { st: 10, b1: 12, b2: 4 },
  plan: level => (level === 1 ? GROUND : UPPER),
  exterior, colors: { brick: 0xd6ae62, stone: 0xb98f4e, roof: 0x8d8a86 },
  finance: { sf: 22075, retail: Math.round(shopSF), inputs: { price: 1755000, hard: START_COST } },
  cost: 'No cost has been published for this building.',
  start: {},
  pictures: [['assets/old-river/street.jpg', 960, 638, 'Old River Road in 2014. The yellow building with arched windows appears to be this one. Photo: Nyttend, public domain, <a href="https://commons.wikimedia.org/wiki/File:Old_River_Road_in_the_Flats.jpg">Wikimedia Commons</a>']],
  notes: `
<h3>This building is for sale</h3>
<p>Built in 1871 for a ship supplier and later the head office of Arhaus. It is <a href="https://neo-trans.blog/2026/09/24/historic-flats-buildings-listed-for-sale/">on the market</a> together with two smaller neighbors, 1316 and 1322 Old River Road.</p>
<p>Purchase: the <a href="https://assets.cushmanwakefield.com/-/pmedia/273945/0/1322-old-river-road.pdf">broker</a> asks $2.25 million for the three. This page takes $1,755,000, the share of this building by floor area. The seller may not split them.</p>
<h3>What is real in the model</h3>
<p>From the broker: 22,075 SF on three floors above ground, floors of about 7,380 SF, a pitched roof and a lower level that opens to the river. The lower level is not in the model or in the numbers.</p>
<p>The number of windows follows a street photo. Walls, stairs, elevator, homes and shops are estimated.</p>
<h3>Its rules</h3>
<p>It stands in the Old River Road Historic District, on the National Register, and has a preservation easement that limits changes to the facade. Zoning is limited retail, so homes need to be checked with the city.</p>`,
};
