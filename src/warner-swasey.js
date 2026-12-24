import { START_COST } from './costs.js';
import { makeLayout, typicalFloors, strip, box, poly, roomWalls } from './layout.js';
import { shelves, cafe, plant, sofaSet, table, shopFloor } from './fittings.js';
import { windowsOf } from './windows.js';
import { massing, entrance } from './massing.js';

// Warner & Swasey, the five-story factory along Carnegie Avenue. The footprint comes from OpenStreetMap;
// the rest is a study: core, corridors, homes and facade details are estimated.
const W = 397, D = 58, TOP = 68, TOWER = 38;
const LEVELS = [1, 16, 29, 42, 55];
const strips = [
  strip('S', 1.3, 1.3, 395.7, 26.3, [true, true]),
  strip('N', 13.7, 32.3, 100, 56.7), strip('N', 128, 32.3, 236, 56.7), strip('N', 279, 32.3, 383.3, 56.7),
];
const projectMix = { st: 2, b1: 20, b2: 6 };

const SERVICE = [
  box('stair', 'Stair 1', 1.3, 32.5, 13.5, 56.7), box('stair', 'Stair 3', 383.5, 32.5, 395.7, 56.7),
  box('support', 'Storage', 100.2, 32.5, 110, 56.7), box('lift', 'Elevator', 110.2, 32.5, 118, 41), box('support', 'Shafts', 110.2, 41.4, 118, 56.7), box('support', 'Laundry', 118.2, 32.5, 127.8, 56.7),
  box('stair', 'Stair 2', 236.2, 32.5, 246, 56.7), box('lift', 'Elevators', 246.2, 32.5, 262, 41), box('support', 'Shafts', 246.2, 41.4, 262, 56.7), box('support', 'Community room', 262.2, 32.5, 278.8, 56.7),
];
const FIXED = [
  ...roomWalls(1.3, 32.3, 13.5, 56.7, 'S', 8.5), ...roomWalls(383.5, 32.3, 395.7, 56.7, 'S', 385),
  ...roomWalls(100, 32.3, 110, 56.7, 'S', 103), ...roomWalls(110, 41.2, 118, 56.7), [118, 32.3, 118.2, 42], [110, 32.1, 111.8, 32.5], [116.2, 32.1, 118, 32.5], ...roomWalls(118, 32.3, 128, 56.7, 'S', 121),
  ...roomWalls(236, 32.3, 246, 56.7, 'S', 241.5), ...roomWalls(246, 41.2, 262, 56.7), [253.9, 32.3, 254.1, 41], [246, 32.1, 247.8, 32.5], [252.2, 32.1, 255.8, 32.5], [260.2, 32.1, 262, 32.5], ...roomWalls(262, 32.3, 279, 56.7, 'S', 268),
];
const LIFTS = [[110.7, 33.2, 117.5, 40.6], [246.7, 33.2, 253.4, 40.6], [254.6, 33.2, 261.4, 40.6]];
const LIFT_DOORS = [[111.8, 32.2, 116.2, 32.4], [247.8, 32.2, 252.2, 32.4], [255.8, 32.2, 260.2, 32.4]];
const STAIRS = [{ up: [2.6, 6.6], down: [7, 11], y0: 40, y1: 51 }, { up: [237, 240.8], down: [241.2, 245], y0: 40, y1: 51 }, { up: [385.6, 389.6], down: [390, 394], y0: 40, y1: 51 }];
const ROOMS = [
  ...shelves(101, 53, 109.4, 56, 3), ...[0, 1, 2].flatMap(i => [['white', 119 + i * 2.7, 53.6, 121.4 + i * 2.7, 56.2, 0, 3], ['dark', 119.7 + i * 2.7, 53.5, 120.7 + i * 2.7, 53.6, 1, 2]]),
  ...sofaSet(265, 44), ...table(265, 36.5, 275, 39.5, 4), ...plant(277, 55),
];
const UPPER = { spaces: SERVICE, walls: FIXED, fittings: ROOMS, columns: [], stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS };
const west = [[1.3, 1.3], [180, 1.3], [180, 26.3], [99.8, 26.3], [99.8, 56.7], [13.7, 56.7], [13.7, 32.1], [1.3, 32.1]];
const east = [[290, 1.3], [395.7, 1.3], [395.7, 32.1], [383.3, 32.1], [383.3, 56.7], [290, 56.7]];
const area = pts => Math.abs(pts.reduce((s, [x, y], i) => { const [a, b] = pts[(i + 1) % pts.length]; return s + x * b - a * y; }, 0)) / 2;
const GROUND = {
  spaces: [poly('retail', 'West shops', ...west), poly('retail', 'East shops', ...east), box('lobby', 'Lobby', 180.4, 1.3, 236, 26.3), ...SERVICE,
    box('support', 'Resident services', 236.4, 1.3, 289.6, 26.3), box('support', 'Fitness room', 128.2, 32.5, 182, 56.7), box('support', 'Bike room', 182.4, 32.5, 235.8, 56.7)],
  walls: [...FIXED, [179.8, 1.3, 180.2, 26.3], [99.8, 26.1, 180, 26.5], [99.8, 26.3, 100.2, 32.3], [289.8, 1.3, 290.2, 28], [289.8, 31, 290.2, 56.7],
    ...roomWalls(236.2, 1.3, 289.8, 26.3, 'N', 258), ...roomWalls(128, 32.3, 182.2, 56.7, 'S', 150), ...roomWalls(182.2, 32.3, 236, 56.7, 'S', 206)],
  fittings: [...ROOMS, ...sofaSet(188, 8), ...sofaSet(204, 8), ['wood', 222, 12, 225, 22, 0, 3.4], ...plant(183, 4), ...plant(233, 4),
    ...[245, 259, 273].flatMap(x => table(x, 11, x + 9, 14, 3)), ...shelves(238, 1.8, 288, 3.6, 10),
    ...[134, 142, 150, 158, 166, 174].flatMap(x => [['dark', x, 47, x + 2.6, 53.6, 0.3, 0.9], ['metal', x + 0.2, 52.8, x + 2.4, 53.4, 0.9, 4]]), ...[136, 146, 156, 166].map(x => ['accent', x, 37, x + 6, 39.4, 0, 0.3]),
    ...Array.from({ length: 22 }, (_, i) => ['metal', 185 + i * 2.2, 48, 185.3 + i * 2.2, 54, 0, 3])],
  shops: [...shopFloor(16, 30, 99, 56), ...[10, 24, 38, 52, 66, 80].flatMap(x => cafe(x, 9)), ['wood', 14, 18, 84, 20.6, 0, 3.5], ...shopFloor(100, 3, 178, 25), ...shopFloor(292, 30, 382, 56), ...[298, 312, 326, 340, 354, 368, 382].flatMap(x => cafe(x, 9)), ['wood', 300, 18, 380, 20.6, 0, 3.5]],
  columns: Array.from({ length: 23 }, (_, i) => [22.5 + i * 16, 29.3]).filter(([x]) => x < 178 || x > 292),
  stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS,
};

const factory = i => (i === 4 ? { mat: 'brick', windows: [[2.6, 7.2], [8.8, 13.4]], sill: 3, head: 9.8, stone: true }
  : { mat: 'brick', windows: [[2.8, 13.2]], sill: i ? 3 : 3.4, head: i ? 10.4 : 12.4, arch: 1.5, stone: i > 0 });
const tower = i => ({ mat: 'brick', windows: [[3.6, 8.2]], sill: 3, head: i ? 10 : 12, stone: true });
const bands = [{ mat: 'stone', out: 0.7, z0: 14.6, z1: 16 }, { mat: 'stone', out: 0.6, z0: 53.4, z1: 54.6 }, { mat: 'stone', out: 0.65, z0: 3, z1: 3.7 }];
const cornice = [{ mat: 'stone', out: 2.2, z0: TOP - 1.4, z1: TOP + 0.6 }, { mat: 'stone', out: 0.7, z0: TOP + 0.6, z1: TOP + 2.6 }];
const long = { bay: 16, floor: factory, parapet: 2.4, bands: [...bands, ...cornice], piers: [{ mat: 'brick', width: 3.6, out: 0.5, z0: 0, z1: 53.4 }], dentils: { mat: 'stone', step: 4, width: 1.6, out: 1.8, z0: TOP - 2.8, z1: TOP - 1.4 } };
const end = { bay: 11.6, floor: tower, parapet: 6, bands: [...bands, cornice[0], { mat: 'stone', out: 0.8, z0: TOP + 5.4, z1: TOP + 6.4 }] };
const FACES = [{ side: 'S', at: 0, from: 0, to: TOWER, ...end }, { side: 'S', at: 0, from: TOWER, to: W, ...long }, { side: 'W', at: 0, from: 0, to: D, ...end },
      { side: 'E', at: W, from: 0, to: D, ...long }, { side: 'N', at: D, from: 0, to: W, ...long }];
const windows = windowsOf(FACES);
const exterior = () => {
  const bins = massing({
    blocks: [[0, 0, W, D]], levels: LEVELS, top: TOP,
    faces: FACES,
  });
  entrance(bins, 208, LEVELS[0]);
  // elevator and equipment rooms on the roof; sizes are estimated
  bins.brick.push([106, 34, 128, 54, TOP - 0.2, TOP + 11], [234, 34, 264, 54, TOP - 0.2, TOP + 11]);
  bins.stone.push([105.6, 33.6, 128.4, 54.4, TOP + 11, TOP + 11.6], [233.6, 33.6, 264.4, 54.4, TOP + 11, TOP + 11.6]);
  bins.metal = [60, 160, 190, 300, 340].map(x => [x, 24, x + 12, 32, TOP - 0.2, TOP + 5.5]);
  // rusticated brick corners of the west pavilion
  for (let z = 4.5; z < TOP - 4; z += 2.6) for (const [x0, y0, x1, y1] of [[-0.5, -0.5, 3, 0.1], [TOWER - 3, -0.5, TOWER + 0.4, 0.1], [-0.5, -0.5, 0.1, 3], [-0.5, D - 3, 0.1, D + 0.4]]) bins.brick.push([x0, y0, x1, y1, z, z + 1.9]);
  return bins;
};

const upper = [2, 3, 4, 5];
export default {
  id: 'warner-swasey', name: 'Warner &amp; Swasey Building', address: '5701 Carnegie Ave, Cleveland',
  size: [W, D], height: 75, streets: ['S', 'W'], trees: Array.from({ length: 13 }, (_, i) => [18 + i * 30, -9]).filter(([x]) => Math.abs(x - 208) > 12), view: [-0.62, 0.42, 0.9],
  levels: LEVELS, top: TOP,
  windows, layout: makeLayout({
    windows, upper, strips, project: typicalFloors(upper, strips, projectMix), projectMix: Object.fromEntries(Object.entries(projectMix).map(([k, n]) => [k, n * upper.length])),
    groundStrips: [strip('S', 1.3, 1.3, 180, 26.3, [true, false]), strip('S', 290, 1.3, 395.7, 26.3, [false, true]), strip('N', 13.7, 32.3, 100, 56.7), strip('N', 290, 32.3, 383.3, 56.7)],
  }),
  residentialMix: { st: 10, b1: 92, b2: 28 },
  plan: level => (level === 1 ? GROUND : UPPER),
  exterior, colors: { brick: 0x7f453b, stone: 0xcfc0a2, pale: 0xe4e5e8 },
  context: { pts: [[238, 58.5], [238, 204], [257, 204], [351, 88], [277, 86], [277, 58.5]], height: 44 },
  finance: { sf: W * D * 5, retail: Math.round(area(west) + area(east)), inputs: { price: 2236134, hard: START_COST, ast: 760, ab1: 809, ab2: 967, ab3: 1071, ab4: 1195 } },
  cost: 'The 2021 proposal of the developer to the state points to about $274, before inflation.',
  start: { t: { lihtc: true }, p: { aff: 100 } },
  pictures: [
    ['assets/warner-swasey/carnegie.jpg', 960, 640, 'The Carnegie Avenue side. Photo: Tim Evanson, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>, <a href="https://commons.wikimedia.org/wiki/File:South_side_-_south_office_structure_-_Warner_and_Swasey_Building.jpg">Wikimedia Commons</a>'],
    ['assets/warner-swasey/assembly.jpg', 960, 640, 'The assembly hall and the south building. Photo: Tim Evanson, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>, <a href="https://commons.wikimedia.org/wiki/File:Main_assembly_area_and_south_office_structure_-_Warner_and_Swasey_Building.jpg">Wikimedia Commons</a>'],
    ['assets/warner-swasey/north-factory.jpg', 960, 466, 'The north factory. Photo: Tim Evanson, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>, <a href="https://commons.wikimedia.org/wiki/File:North_factory_and_main_assembly_area_-_Warner_and_Swasey_Building.jpg">Wikimedia Commons</a>'],
  ],
  notes: `
<h3>This building is taken</h3>
<p>Pennrose and MidTown Cleveland are <a href="https://neo-trans.blog/?p=68538">already converting it</a>: 112 affordable apartments first, then about 28 more and some commercial space. This page is an independent study and is not connected to them.</p>
<h3>What is real in the model</h3>
<p>The footprint, about 397 by 58 feet, comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, and the five floors from the press. The page studies only this wing, about ${Math.round(W * D * 5 / 1000)},000 SF. The complex has <a href="https://neo-trans.blog/?p=68538">194,000 SF</a>. The attached wedge building appears as a plain gray volume.</p>
<p>Estimated for this site: the core, corridors, homes, shops, floor heights and facade details. There is no survey behind them.</p>
<h3>Its costs and rents</h3>
<p>Purchase: <a href="https://neo-trans.blog/?p=68538">$2,236,134</a>, paid to the city for the whole site. Construction starts at $200 per SF. About $274 would match the developer's <a href="https://pcapidev.ohiohome.org/ppd/proposals/2021/BGF/Warner-Swasey-II-Redevelopment.pdf">2021 proposal</a> ($15.8 million for 56 homes, taken here as half of this wing), not updated for inflation. The press now quotes $64 million for the renovation.</p>
<p>Affordable rents come from the same proposal, at 60% of median income. Some of the real homes will rent for less. Market rents are downtown averages and are probably high for Midtown.</p>
<p>The real project combines 24 sources of money. Only tax credits and a loan are modeled here. Try more public money under Inputs, in "Grants".</p>`,
};
