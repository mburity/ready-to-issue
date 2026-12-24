import { designs, room, strip, grid, COMMONS } from './study.js';

// Superior Building, 1922. Outline, floors and height come from public sources; the inside is a study.
// The west wall stands against the neighbor up to level 9, the light court opens to the east.
const W = 88, D = 205, TOP = 262, LEVELS = [0.5, ...Array.from({ length: 21 }, (_, i) => 18 + i * 11.6)], FREE = 10;
const blocks = [[0, 0, W, 62], [0, 62, 48, 139], [0, 139, W, D]];
const levels = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

const front = strip('S', 1.3, 1.3, 86.7, 27.6, [false, true]), rear = strip('N', 1.3, 175.1, 86.7, 203.7, [false, true]);
const court = [strip('N', 48.6, 33.4, 86.7, 60.7), strip('S', 48.6, 140.3, 86.7, 169.3)], neck = strip('E', 26.6, 62, 46.7, 139);
const high = [front, rear, ...court, neck, strip('W', 1.3, 62, 20.8, 159.3)];
const core = [
  room('Elevators', [12, 33.4, 20.8, 62], 'E'), room('Stair 1', [1.3, 33.4, 12, 53.4], ['S', 7.6]), room('Shafts', [1.3, 53.4, 12, 62]), room('Stair 2', [1.3, 159.3, 20.8, 169.3], ['N', 2.4]),
];
const inner = [26.6, 33.4, 48.6, 62], back = [26.6, 139, 48.6, 169.3], west = [1.3, 62, 20.8, 159.3];
const locker = [room('Storage lockers', inner, ['W', 48]), room('Storage lockers', back, ['W', 142])];
const street = i => (i < 3 ? { mat: 'stone', windows: [[1.6, 9.4]], sill: i ? 2 : 2.4, head: i ? 10 : 14.5 } : { mat: 'pale', windows: [[1.5, 4.9], [6.1, 9.5]], sill: 2.6, head: 8.8, stone: true });
const plain = (mat, free = 0) => i => ({ mat, windows: i >= free ? [[1.5, 5], [7.5, 11]] : [], sill: 2.8, head: 8.8 });
const cornice = [{ mat: 'stone', out: 1.2, z0: 40, z1: 41.6 }, { mat: 'stone', out: 1.8, z0: LEVELS[17] - 1.6, z1: LEVELS[17] }, { mat: 'stone', out: 1.4, z0: TOP - 3, z1: TOP - 1 }, { mat: 'stone', out: 4, z0: TOP - 1, z1: TOP + 1.6 }];
const faces = f => (f.side === 'S' && f.at === 0 ? { bay: 11, floor: street, parapet: 4, bands: cornice, piers: [{ mat: 'pale', width: 2.4, out: 0.7, z0: 41.6, z1: LEVELS[17] - 1.6 }], dentils: { mat: 'stone', step: 3, width: 1.4, out: 3, z0: TOP - 2.4, z1: TOP - 1 } }
  : f.side === 'N' && f.at === D ? { bay: 12.5, floor: plain('pale'), bands: cornice.slice(3) }
  : f.side === 'W' ? { bay: 12.5, floor: plain('brick', FREE - 1) }                              // the wall above the neighbor
  : f.side === 'E' && f.at === W ? { bay: 15.5, floor: i => ({ mat: 'pale', windows: i > 10 || f.from > 100 ? [[5.5, 9.5]] : [], sill: 2.8, head: 8.8 }), bands: f.from < 9 ? cornice.slice(1) : [] }
  : { bay: 12.5, floor: plain('pale') });

const base = {
  id: 'superior-building', name: 'Superior Building', address: '815 Superior Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, faces, core,
  ground: {
    rooms: [
      room('West shop', [1.3, 1.3, 36, 27.6], ['E', 14]), room('Lobby', [36, 1.3, 50, 27.6], ['N', 40, 5]), room('East shop', [50, 1.3, 86.7, 27.6], ['W', 14]),
      room('Administration', inner, ['W', 48]), room('Bike room', [1.3, 62, 20.8, 88], ['E', 76]), room('Fitness room', [1.3, 88, 20.8, 124], ['E', 105]), room('Building services', [1.3, 124, 20.8, 142], 'E'), room('Waste room', [1.3, 142, 20.8, 159.3], 'E'),
      room('Laundry', back, ['W', 142]), room('Rockwell Avenue shop', [1.3, 175.1, 60, 203.7], ['S', 50]), room('Rear lobby', [60, 175.1, 86.7, 203.7], ['S', 70, 5]),
    ],
    strips: [strip('S', 1.3, 1.3, 36, 27.6), strip('S', 50, 1.3, 86.7, 27.6), strip('N', 1.3, 175.1, 60, 203.7)],
    flex: [['E', 26.6, 62, 46.7, 87.6], ['E', 26.6, 87.6, 46.7, 113.3, 'sh'], ['E', 26.6, 113.3, 46.7, 139], ['N', 48.6, 33.4, 86.7, 60.7, 'b2'], ['S', 48.6, 140.3, 86.7, 169.3, 'b2']],
  },
  columns: grid([18, 68], [12, 190]), door: 43, units: [[60, 20], [60, 180], [14, 70], [14, 110]], streets: ['S', 'N'], view: [0.62, 0.24, 0.9],
  colors: { brick: 0x8d6f5e, pale: 0xe0ddd6, stone: 0xcbc3b4 }, sf: 322000, price: 3435300,
  pictures: [['assets/buildings/superior-building.jpg', 720, 540, COMMONS('Superior Bldg.jpg', 'LeeG7144', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/')]],
  notes: `
<h3>Is it for sale?</h3>
<p>It is an office tower with space for lease. No public sale listing was found, so this page is an independent study of what a conversion could look like.</p>
<h3>What is real in the model</h3>
<p>From public records: <a href="https://en.wikipedia.org/wiki/Superior_Building">22 floors and 265 feet, finished in 1922</a>, by Walker and Weeks. The outline, with its light court on the east side, comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. The area, about 322,000 SF, is that outline times the 22 floors.</p>
<p>Estimated for this site: floor heights, windows, core, corridors, homes and shops. On the west side the neighbor covers the wall up to about level 9. The homes above it need windows in that wall, which the city and the historic credit rules would have to allow.</p>
<h3>Its costs</h3>
<p>Purchase: $3,435,300, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. An owner would probably ask for more. Construction starts at $200 per SF, like every building here.</p>`,
};
const upper = { levels: levels(FREE, 22), strips: high }, below = level => level < FREE;
export default designs(base, [
  { key: 'deep', name: 'Single corridor', note: 'Up to level 9 the neighbor covers the west wall. The corridor moves next to that wall, and the homes on the light court grow to 36 feet deep, with less light at the back.',
    homes: [{ levels: levels(2, FREE - 1), strips: [front, rear, ...court, strip('E', 10.8, 67.5, 46.7, 139)] }, upper],
    rooms: level => [...locker, ...(below(level) ? [room('Shafts', [1.3, 62, 5.3, 159.3]), room('Storage', [10.8, 139, 26.6, 153.8], ['W', 146])] : [])] },
  { key: 'today', name: 'West storage', note: 'All homes keep the same depth. Up to level 9 the side against the neighbor has no windows, so it holds storage lockers.',
    homes: [{ levels: levels(2, FREE - 1), strips: [front, rear, ...court, neck] }, upper], rooms: level => [...locker, ...(below(level) ? [room('Storage lockers', west, ['E', 100])] : [])] },
]);
