import { designs, room, strip } from './study.js';

// Warner & Swasey, the five-story factory along Carnegie Avenue. The footprint comes from OpenStreetMap;
// the rest is a study: core, corridors, homes and facade details are estimated.
const W = 397, D = 58, TOP = 68, TOWER = 38;
const LEVELS = [1, 16, 29, 42, 55];
const west = [[1.3, 1.3], [180, 1.3], [180, 26.3], [99.8, 26.3], [99.8, 56.7], [13.7, 56.7], [13.7, 32.1], [1.3, 32.1]];
const east = [[290, 1.3], [395.7, 1.3], [395.7, 32.1], [383.3, 32.1], [383.3, 56.7], [290, 56.7]];
const factory = i => (i === 4 ? { mat: 'brick', windows: [[2.6, 7.2], [8.8, 13.4]], sill: 3, head: 9.8, stone: true }
  : { mat: 'brick', windows: [[2.8, 13.2]], sill: i ? 3 : 3.4, head: i ? 10.4 : 12.4, arch: 1.5, stone: i > 0 });
const tower = i => ({ mat: 'brick', windows: [[3.6, 8.2]], sill: 3, head: i ? 10 : 12, stone: true });
const bands = [{ mat: 'stone', out: 0.7, z0: 14.6, z1: 16 }, { mat: 'stone', out: 0.6, z0: 53.4, z1: 54.6 }, { mat: 'stone', out: 0.65, z0: 3, z1: 3.7 }];
const cornice = [{ mat: 'stone', out: 2.2, z0: TOP - 1.4, z1: TOP + 0.6 }, { mat: 'stone', out: 0.7, z0: TOP + 0.6, z1: TOP + 2.6 }];
const long = { bay: 16, floor: factory, parapet: 2.4, bands: [...bands, ...cornice], piers: [{ mat: 'brick', width: 3.6, out: 0.5, z0: 0, z1: 53.4 }], dentils: { mat: 'stone', step: 4, width: 1.6, out: 1.8, z0: TOP - 2.8, z1: TOP - 1.4 } };
const end = { bay: 11.6, floor: tower, parapet: 6, bands: [...bands, cornice[0], { mat: 'stone', out: 0.8, z0: TOP + 5.4, z1: TOP + 6.4 }] };
/** Rooftop units, and the rusticated brick corners of the west pavilion. */
const extra = bins => {
  // elevator and equipment rooms on the roof; sizes are estimated
  bins.brick.push([106, 34, 128, 54, TOP - 0.2, TOP + 11], [234, 34, 264, 54, TOP - 0.2, TOP + 11]);
  bins.stone.push([105.6, 33.6, 128.4, 54.4, TOP + 11, TOP + 11.6], [233.6, 33.6, 264.4, 54.4, TOP + 11, TOP + 11.6]);
  bins.metal = [60, 160, 190, 300, 340].map(x => [x, 24, x + 12, 32, TOP - 0.2, TOP + 5.5]);
  // rusticated brick corners of the west pavilion
  for (let z = 4.5; z < TOP - 4; z += 2.6) for (const [x0, y0, x1, y1] of [[-0.5, -0.5, 3, 0.1], [TOWER - 3, -0.5, TOWER + 0.4, 0.1], [-0.5, -0.5, 0.1, 3], [-0.5, D - 3, 0.1, D + 0.4]]) bins.brick.push([x0, y0, x1, y1, z, z + 1.9]);
};
const front = strip('S', 1.3, 1.3, 395.7, 26.3, [true, true]), lifts = [room('Elevator', [110, 32.3, 118, 41.2], 'S'), room('Shafts', [110, 41.2, 118, 56.7]), room('Elevators', [246, 32.3, 262, 41.2], 'S'), room('Shafts', [246, 41.2, 262, 56.7])];
const base = {
  id: 'warner-swasey', name: 'Warner &amp; Swasey Building', address: '5701 Carnegie Ave, Cleveland', size: [W, D], height: 75, levels: LEVELS, top: TOP, blocks: [[0, 0, W, D]], extra,
  faces: f => (f.side === 'W' ? end : long), core: [room('Stair 1', [1.3, 32.3, 13.7, 56.7], ['S', 8.5]), room('Stair 2', [236, 32.3, 246, 56.7], ['S', 241.5]), room('Stair 3', [383.3, 32.3, 395.7, 56.7], ['S', 385]), ...lifts],
  ground: {
    rooms: [
      room('West shops', west, ['E', 14]), room('East shops', east, ['W', 14]), room('Lobby', [180, 1.3, 236, 26.3], ['N', 205, 6]), room('Administration', [236, 1.3, 290, 26.3], ['N', 258]), room('Storage', [99.8, 32.3, 110, 56.7], ['S', 103]),
      room('Laundry', [118, 32.3, 148, 56.7], ['S', 130]), room('Fitness room', [148, 32.3, 190, 56.7], ['S', 166]), room('Bike room', [190, 32.3, 218, 56.7], ['S', 203]), room('Waste room', [218, 32.3, 236, 56.7], ['S', 225]), room('Building services', [262, 32.3, 290, 56.7], ['S', 274]),
    ],
    strips: [strip('S', 1.3, 1.3, 180, 26.3, [true, false]), strip('S', 290, 1.3, 395.7, 26.3, [false, true]), strip('N', 13.7, 32.3, 99.8, 56.7), strip('N', 290, 32.3, 383.3, 56.7)],
  },
  columns: Array.from({ length: 23 }, (_, i) => [22.5 + i * 16, 29.3]).filter(([x]) => x < 178 || x > 292), door: 208, streets: ['S', 'W'], trees: Array.from({ length: 13 }, (_, i) => [18 + i * 30, -9]).filter(([x]) => Math.abs(x - 208) > 12), view: [-0.62, 0.42, 0.9],
  colors: { brick: 0x7f453b, stone: 0xcfc0a2, pale: 0xe4e5e8 }, context: { pts: [[238, 58.5], [238, 204], [257, 204], [351, 88], [277, 86], [277, 58.5]], height: 44 },
  sf: W * D * 5, price: 2236134, inputs: { ast: 760, ab1: 809, ab2: 967, ab3: 1071, ab4: 1195 }, cost: 'The 2021 proposal of the developer to the state points to about $274, before inflation.', start: { t: { lihtc: true }, p: { aff: 100 } },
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
const levels = [2, 3, 4, 5], rear = (...runs) => [front, ...runs.map(([a, b]) => strip('N', a, 32.3, b, 56.7))];
export default designs(base, [
  { key: 'homes', name: 'Homes on every window', note: 'The upper floors keep only stairs and elevators. Laundry and the other shared rooms move to the ground floor, and homes take their windows. The building is only 58 feet deep, so a courtyard would not fit.', homes: [{ levels, strips: rear([13.7, 110], [118, 236], [262, 383.3]) }], rooms: () => [] },
  { key: 'today', name: 'Shared rooms upstairs', note: 'Every upper floor has its own laundry, storage and community room, on the rear windows.', homes: [{ levels, strips: rear([13.7, 100], [128, 236], [279, 383.3]) }],
    rooms: () => [room('Storage', [100, 32.3, 110, 56.7], ['S', 103]), room('Laundry', [118, 32.3, 128, 56.7], ['S', 121]), room('Community room', [262, 32.3, 279, 56.7], ['S', 268])] },
]);
