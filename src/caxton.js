import { study, room, strip, grid, every, COMMONS } from './study.js';

// Caxton Building, 1903. Outline and floors come from public sources; the inside is a study.
const W = 127, D = 228, COURT = [50, 83, 145], LEVELS = [1, ...Array.from({ length: 7 }, (_, i) => 17 + i * 13)], TOP = 108;
const blocks = [[0, 0, W, 83], [50, 83, W, 145], [0, 145, W, D]];
const strips = [
  strip('S', 1.3, 1.3, 125.7, 30, [true, true]), strip('N', 1.3, 198, 125.7, 226.7, [true, true]), strip('E', 98, 36, 125.7, 198),
  strip('N', 1.3, 54, 50, 81.7, [true, false]), strip('S', 1.3, 146.3, 50, 174, [true, false]), strip('W', 51.3, 83, 78, 145),
];
const core = [
  room('Elevators', [84, 36, 92, 60], 'W'), room('Stair 1', [84, 60, 92, 80], ['W', 61]), room('Shafts', [84, 80, 92, 92]), room('Stair 2', [84, 158, 92, 178], ['W', 174]), room('Stair 3', [1.3, 36, 20, 48], ['N', 2.5]),
];
const inner = { front: [20, 36, 78, 48], left: [50, 54, 78, 83], right: [50, 145, 78, 174], middle: [84, 92, 92, 158], rear: [1.3, 180, 78, 192], tail: [84, 178, 92, 192] };
const amenity = { 2: 'Gym', 3: 'Community room', 4: 'Laundry', 5: 'Bike room', 6: 'Laundry', 7: 'Work lounge', 8: 'Laundry' };
const rooms = level => [
  room('Storage lockers', inner.front, ['N', 60]), room('Storage lockers', inner.middle, ['W', 120]), room('Storage lockers', inner.rear, ['S', 60]), room('Waste room', inner.tail, ['E', 184]),
  room(amenity[level], inner.left, ['S', 60]), room(level % 2 ? 'Laundry' : 'Storage lockers', inner.right, ['N', 60]),
];

const LEDGE = [{ mat: 'stone', out: 0.9, z0: 28.6, z1: 30 }, { mat: 'stone', out: 1.2, z0: 94.4, z1: 95.6 }, { mat: 'stone', out: 3.4, z0: TOP - 1.4, z1: TOP + 0.6 }];
const huron = i => (i === 0 ? { mat: 'stone', windows: [[2.6, 22.8]], sill: 1.6, head: 13 } : i === 1 ? { mat: 'stone', windows: [[3, 8], [10.2, 15.2], [17.4, 22.4]], sill: 2.6, head: 9.6 }
  : i === 7 ? { mat: 'brick', windows: [[3, 7.2], [8, 12.2], [13.2, 17.4], [18.2, 22.4]], sill: 2.4, head: 9.6, arch: 1.8 } : { mat: 'brick', windows: [[2.8, 22.6]], sill: 2.6, head: 9.8, stone: true });
const plain = mat => i => ({ mat, windows: [[2, 12]], sill: 2.6, head: i ? 9.8 : 11.5, stone: true });
const faces = f => (f.side === 'S' && f.at === 0 ? { bay: 25.4, floor: huron, parapet: 2, bands: LEDGE, piers: [{ mat: 'brick', width: 4.6, out: 0.6, z0: 30, z1: 94.4 }, { mat: 'stone', width: 4.6, out: 0.6, z0: 0, z1: 28.6 }], dentils: { mat: 'stone', step: 3.2, width: 1.4, out: 2.6, z0: TOP - 3, z1: TOP - 1.4 } }
  : f.side === 'E' || (f.side === 'W' && f.at === 0) ? { bay: 14, floor: plain('pale'), piers: [{ mat: 'pale', width: 2.6, out: 0.4, z0: 0, z1: TOP }] } : { bay: 14, floor: plain('pale') });

export default study({
  id: 'caxton', name: 'Caxton Building', address: '812 Huron Rd E, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, faces, core, rooms,
  homes: [{ levels: [2, 3, 4, 5, 6, 7, 8], strips }],
  ground: {
    rooms: [
      room('Huron Road restaurant', [1.3, 1.3, 54, 30], ['E', 12]), room('Lobby', [54, 1.3, 73, 30], ['N', 60, 6]), room('East shop', [73, 1.3, 125.7, 30], ['W', 12]),
      room('Mail and parcels', inner.front, ['N', 60]), room('Laundry', inner.left, ['S', 60]), room('Community lounge', [1.3, 54, 50, 81.7], ['S', 24]),
      room('Fitness room', [51.3, 83, 78, 145], ['E', 110]), room('Storage lockers', inner.middle, ['W', 120]), room('Bike room', [1.3, 146.3, 50, 174], ['N', 24]), room('Building services', inner.right, ['N', 60]),
      room('Storage lockers', inner.rear, ['S', 60]), room('Waste room', inner.tail, ['E', 184]), room('Indoor parking', [1.3, 198, 125.7, 226.7], ['S', 80]),
    ],
    strips: [strip('S', 1.3, 1.3, 54, 30, [true, false]), strip('S', 73, 1.3, 125.7, 30, [false, true])],
    flex: every(0, 5, 1).map(i => ['E', 98, 36 + i * 27, 125.7, 63 + i * 27, i % 2 ? 'sh' : 'b1']),
  },
  columns: grid([25.4, 101.6], [15]).concat(grid(every(14, 116, 17), [205])), door: 63.5, doorWidth: 13, units: [[30, 14], [90, 205], [30, 205], [62, 110]], streets: ['S', 'E', 'W'], view: [-0.62, 0.38, 0.9],
  colors: { brick: 0xa8805f, stone: 0x8a5f49, pale: 0x6f5548 }, sf: 206000, price: 5244800,
  pictures: [['assets/buildings/caxton.jpg', 720, 540, COMMONS('Caxton Bldg.jpg', 'LeeG7144', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/')]],
  notes: `
<h3>Is it for sale?</h3>
<p>It is a working office building with <a href="https://www.commercialcafe.com/commercial-property/us/oh/cleveland/the-caxton-building/">space for lease</a>. No sale listing was found, so this page is an independent study and is not connected to the owner.</p>
<h3>What is real in the model</h3>
<p><a href="https://en.wikipedia.org/wiki/Caxton_Building">Eight floors, finished in 1903</a> by Frank Barnum's firm for printers and their presses. The outline and its light court come from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. That outline times eight floors gives about 206,000 SF. A broker's page lists 160,000 SF, probably the area for lease.</p>
<p>The bays and windows of the front follow a photo. The core, corridors, homes, shops, parking and floor heights are estimated. The middle of the floors is far from the windows, so it holds storage, laundry and shared rooms.</p>
<h3>Its costs</h3>
<p>Purchase: $5,244,800, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. An owner would probably ask for more.</p>`,
});
