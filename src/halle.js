import { study, room, strip, grid, COMMONS } from './study.js';

// Halle Building, the 1910 and 1914 store on Euclid Avenue. Size comes from public sources; the rear is simplified and the inside is a study with a light court.
const W = 200, D = 128, COURT = [62, 62, 138, 92], LEVELS = [1, 21, ...Array.from({ length: 9 }, (_, i) => 38 + i * 17)], TOP = 191;
const blocks = [[0, 0, W, 62], [0, 62, 62, 92], [138, 62, W, 92], [0, 92, W, D]];
const strips = [
  strip('S', 1.3, 1.3, 198.7, 29, [true, true]), strip('N', 1.3, 99, 198.7, 126.7, [true, true]), strip('W', 1.3, 34.5, 28, 93.3), strip('E', 172, 34.5, 198.7, 93.3), strip('N', 60.7, 34.5, 139.3, 60.7),
];
const core = [
  room('Elevators', [33.5, 34.5, 43, 58.5], 'W'), room('Stair 1', [33.5, 72, 60.7, 82], ['W', 73]), room('Shafts', [43, 34.5, 48, 58.5]), room('Storage', [48, 34.5, 60.7, 58.5], 'S'), room('Elevators', [157, 34.5, 166.5, 58.5], 'E'), room('Stair 2', [139.3, 72, 166.5, 82], ['E', 73]), room('Shafts', [152, 34.5, 157, 58.5]), room('Storage', [139.3, 34.5, 152, 58.5], 'S'),
];
const nook = { c: [33.5, 82, 60.7, 93.3], d: [139.3, 82, 166.5, 93.3], e: [33.5, 58.5, 60.7, 72], f: [139.3, 58.5, 166.5, 72] };
const small = level => [
  room(level % 2 ? 'Laundry' : 'Storage lockers', nook.c, ['N', 44]), room(level % 2 ? 'Storage lockers' : 'Laundry', nook.d, ['N', 150]), room('Storage lockers', nook.e, ['W', 64]), room(level === 2 ? 'Bike room' : 'Storage lockers', nook.f, ['E', 64]),
];
const LEDGE = [{ mat: 'stone', out: 1, z0: 19.4, z1: 20.8 }, { mat: 'stone', out: 0.6, z0: 36.6, z1: 37.6 }, { mat: 'stone', out: 1, z0: LEVELS[9] - 1.2, z1: LEVELS[9] }, { mat: 'stone', out: 3.4, z0: TOP - 1.4, z1: TOP + 0.8 }];
const store = i => (i === 0 ? { mat: 'pale', windows: [[1.8, 18.2]], sill: 1.6, head: 16 } : { mat: 'pale', windows: [[2.4, 9.2], [10.8, 17.6]], sill: 3, head: i === 1 ? 14 : 13.4, stone: true });
const faces = f => (f.at >= 60 && f.at <= 140 && f.from > 50 && f.to < 145 && f.at !== D ? { base: 1, bay: 12.6, parapet: 1, floor: () => ({ mat: 'pale', windows: f.side === 'N' ? [[1.8, 10.8]] : [], sill: 3, head: 13 }) }
  : { bay: 20, floor: store, parapet: 3, bands: LEDGE, piers: [{ mat: 'pale', width: 2.2, out: 0.5, z0: 20.8, z1: TOP - 1.4 }], dentils: { mat: 'stone', step: 4, width: 1.6, out: 2.6, z0: TOP - 3, z1: TOP - 1.4 } });

export default study({
  id: 'halle', name: 'Halle Building', address: '1228 Euclid Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, decks: [COURT], faces, core,
  homes: [{ levels: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], strips }],
  rooms: level => [...small(level), ...(level === 2 ? [room('Shared courtyard', COURT)] : [])],
  ground: {
    rooms: [
      room('Euclid Avenue restaurant', [1.3, 1.3, 64, 29], ['N', 30]), room('West shop', [64, 1.3, 88, 29], ['N', 74]), room('Lobby', [88, 1.3, 112, 29], ['N', 97, 6]), room('East shop', [112, 1.3, 198.7, 29], ['N', 150]),
      room('Mail and parcels', nook.c, ['N', 44]), room('Laundry', nook.d, ['N', 150]), room('Storage lockers', nook.e, ['W', 64]), room('Storage lockers', nook.f, ['E', 64]),
      room('Fitness room', [60.7, 34.5, 100, 62], ['S', 78]), room('Community lounge', [100, 34.5, 139.3, 62], ['S', 118]), room('Bike room', [60.7, 62, 139.3, 93.3], ['N', 98]),
      room('Indoor parking', [1.3, 99, 150, 126.7], ['S', 80, 12]), room('Building services', [150, 99, 176, 126.7], ['S', 160]), room('Waste room', [176, 99, 198.7, 126.7], ['S', 185]),
    ],
    strips: [strip('S', 1.3, 1.3, 64, 29), strip('S', 112, 1.3, 198.7, 29)],
    flex: [['W', 1.3, 34.5, 28, 63.9, 'sh'], ['W', 1.3, 63.9, 28, 93.3], ['E', 172, 34.5, 198.7, 63.9, 'sh'], ['E', 172, 63.9, 198.7, 93.3]],
  },
  columns: grid([30, 140, 170], [15]), door: 100, doorWidth: 14, units: [[40, 14], [150, 14], [40, 108], [150, 108]], streets: ['S', 'E'], view: [0.6, 0.34, 0.9],
  colors: { brick: 0xcfc9bd, pale: 0xe9e6dc, stone: 0xd9d3c4 }, sf: 258800, price: 9860000,
  pictures: [['assets/buildings/halle.jpg', 720, 540, COMMONS('1910 Euclid Ave facade - Halle Building (46478420584).jpg', 'Tim Evanson', 'CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/')]],
  notes: `
<h3>This building is taken</h3>
<p>K&amp;D <a href="https://en.wikipedia.org/wiki/Halle_Building">bought it in 2014 and opened 122 apartments and 12 penthouses in 2018</a>, with offices on other floors. This page is an independent study of the empty shell and is not connected to its owner.</p>
<h3>What is real in the model</h3>
<p>A department store by Henry Bacon, opened in 1910 and doubled in 1914, faced in cream terracotta. The page studies the main block on Euclid Avenue, about 200 by 128 feet with 11 floors, from the outline in <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. The rest of the complex is drawn as a plain volume in the parcel view.</p>
<p>The light court above the ground floor is a proposal, because the floors are too deep for homes. The National Park Service <a href="https://www.nps.gov/subjects/taxincentives/upload/successful-rehab-atria-lightwells-courtyards.pdf">rarely accepts new courts</a> in buildings that use the historic credits. The core, corridors, homes, shops and floor heights are estimated. The area, about 258,800 SF, leaves the court out.</p>
<h3>Its costs</h3>
<p>Purchase: $9,860,000, the share of this block in the <a href="https://en.wikipedia.org/wiki/Halle_Building">$20 million</a> paid in 2014 for the whole complex of about 525,000 SF. The real conversion cost $60 million.</p>`,
});
