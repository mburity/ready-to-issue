import { study, room, strip, grid, COMMONS } from './study.js';

// Park Building, 1904. Outline and floors come from public sources; the inside is a study: homes along Public Square, services on the rear wall.
const W = 126, D = 41, LEVELS = [0.5, ...Array.from({ length: 8 }, (_, i) => 15.5 + i * 11.8)], TOP = 110;
const front = strip('S', 1.3, 1.3, 124.7, 27.2, [true, true]);
const core = [
  room('Stair 1', [1.3, 33, 21, 39.7], ['S', 2.4]), room('Shafts', [21, 33, 30, 39.7]), room('Elevators', [56, 33, 72, 39.7], 'S'), room('Stair 2', [105, 33, 124.7, 39.7], ['S', 120.4]),
];
const LEDGE = [{ mat: 'frame', out: 0.8, z0: 13.6, z1: 15 }, { mat: 'stone', out: 0.6, z0: LEVELS[3] - 0.8, z1: LEVELS[3] }, { mat: 'stone', out: 0.5, z0: LEVELS[8] - 0.6, z1: LEVELS[8] }, { mat: 'stone', out: 0.8, z0: TOP + 1, z1: TOP + 2 }];
const square = i => (i === 0 ? { mat: 'frame', windows: [[1.2, 14.4]], sill: 1.6, head: 11.6 } : i < 3 ? { mat: 'brick', windows: [[1.8, 7.3], [8.4, 13.9]], sill: 2, head: 9.8 }
  : i === 8 ? { mat: 'brick', windows: [[2.8, 6], [9.6, 12.8]], sill: 3.4, head: 8.6 } : { mat: 'brick', windows: [[2.4, 6.6], [9, 13.2]], sill: 2.4, head: 9.2, stone: true });
const faces = f => (f.side === 'N' ? { bay: 15.6, floor: i => ({ mat: 'brick', windows: i > 4 ? [[6, 9.6]] : [], sill: 3, head: 8.6 }) }
  : { bay: f.side === 'S' ? 15.75 : 13.7, floor: f.side === 'S' ? square : i => (i === 0 ? { ...square(0), windows: [[1.2, 12.5]] } : { mat: 'brick', windows: [[4.6, 9.1]], sill: 2.4, head: 9.2, stone: true }), bands: LEDGE, parapet: 3 });

export default study({
  id: 'park', name: 'Park Building', address: '140 Public Square, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks: [[0, 0, W, D]], faces, core,
  homes: [{ levels: [2, 3, 4, 5, 6, 7, 8, 9], strips: [front] }], shares: { st: 0.2, b1: 0.45, b2: 0.35 },
  rooms: level => [room(level % 3 === 2 ? 'Laundry' : 'Storage', [30, 33, 56, 39.7], ['S', 42]), room(level === 9 ? 'Fitness room' : 'Storage', [72, 33, 105, 39.7], ['S', 87])],
  ground: {
    rooms: [
      room('West shop', [1.3, 1.3, 48, 27.2], ['E', 14]), room('Lobby', [48, 1.3, 64, 27.2], ['N', 53, 6]), room('Corner restaurant', [64, 1.3, 124.7, 27.2], ['W', 14]),
      room('Mail and parcels', [30, 33, 56, 39.7], ['S', 42]), room('Bike room', [72, 33, 92, 39.7], ['S', 80]), room('Waste room', [92, 33, 105, 39.7], 'S'),
    ],
    strips: [strip('S', 1.3, 1.3, 48, 27.2), strip('S', 64, 1.3, 124.7, 27.2)],
  },
  columns: grid([31.5, 94.5], [14]), door: 56, units: [[24, 14], [90, 14]], streets: ['S', 'E'], view: [0.62, 0.36, 0.9],
  colors: { brick: 0x6b4a40, stone: 0x9a8a7c, frame: 0x33363a }, sf: 46500, price: 2790000,
  pictures: [['assets/buildings/park.jpg', 720, 540, COMMONS('Park Building corner.jpg', 'Ohio Office of Redevelopment', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/')]],
  notes: `
<h3>This building is taken</h3>
<p>It was <a href="https://en.wikipedia.org/wiki/Park_Building_(Cleveland)">already converted to condominiums</a> after a developer bought it in 2006. This page is an independent study of the empty shell and is not connected to its owners.</p>
<h3>What is real in the model</h3>
<p>Nine floors, 1904, by Frank Barnum. The outline, about 126 by 41 feet, comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> and gives about 46,500 SF.</p>
<p>The windows follow a photo. With only 41 feet of depth, all homes face Public Square and the corridor, stairs and services run along the rear wall. The core, homes, shops and floor heights are estimated.</p>
<h3>Its costs</h3>
<p>Purchase: $2,790,000, or $60 per SF, a guess made for this site. The condominiums have separate owners, so there is no single price. Construction starts at $200 per SF, like every building here.</p>`,
});
