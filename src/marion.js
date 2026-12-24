import { designs, room, strip, grid, every } from './study.js';

// Marion Building, between West 3rd and West 4th streets. Outline and floors come from public sources; the inside is a study.
// A neighbor of about 38 ft stands against the west wall from 12 to 126 ft, so that wall has windows there only from level 4.
const W = 78, D = 199, FREE = 4, LEVELS = [0.5, ...Array.from({ length: 6 }, (_, i) => 16 + i * 12.5)], TOP = 91, SIDE = 126;
const ends = [strip('S', 1.3, 1.3, 76.7, 28, [true, true]), strip('N', 1.3, 171, 76.7, 197.7, [true, true])], east = strip('E', 50, 33.5, 76.7, 165.5);
const low = [...ends, east, strip('W', 1.3, 128, 28, 165.5)], high = [...ends, east, strip('W', 1.3, 33.5, 28, 165.5)];
const core = [
  room('Stair 1', [33.5, 33.5, 44.5, 52], ['W', 37]), room('Elevators', [33.5, 52, 44.5, 76], 'E'), room('Shafts', [33.5, 76, 44.5, 84]), room('Stair 2', [33.5, 147, 44.5, 165.5], ['W', 151]),
];
const band = [room('Storage lockers', [33.5, 84, 44.5, 112], ['W', 95]), room('Storage lockers', [33.5, 112, 44.5, 147], ['E', 128])];
const office = i => (i ? { mat: 'brick', windows: [[1.4, 5.6], [7, 11.2]], sill: 2.6, head: 9.4, stone: true } : { mat: 'stone', windows: [[1.4, 11.2]], sill: 1.6, head: 12.8 });
const LINES = [{ mat: 'stone', out: 0.7, z0: LEVELS[1] - 1.6, z1: LEVELS[1] - 0.4 }, { mat: 'stone', out: 0.5, z0: LEVELS[6] - 0.8, z1: LEVELS[6] }, { mat: 'stone', out: 2.2, z0: TOP - 1, z1: TOP + 0.8 }];
/** Window bays of the west wall. The ones behind the neighbor stay blank on the lower levels. */
const bays = f => every(SIDE - 13.2 * 9, D - 13.2, 13.2).filter(y => y >= f.from && y + 13.2 <= f.to);
const faces = f => (f.side === 'S' || f.side === 'N' ? { bay: 12.6, parapet: 3.4, floor: office, bands: LINES, piers: [{ mat: 'brick', width: 1.6, out: 0.5, z0: LEVELS[1], z1: TOP - 1 }] }
  : f.side === 'E' ? { bay: 13.2, parapet: 2, floor: i => ({ mat: 'brick', windows: i ? [[1.8, 5.8], [7.4, 11.4]] : [], sill: 2.6, head: 9.4, stone: true }) }
  : { bay: f.to - f.from, parapet: 2, floor: i => ({ mat: 'brick', windows: bays(f).filter(y => i >= FREE - 1 || y >= SIDE).flatMap(y => [[y - f.from + 1.8, y - f.from + 5.8], [y - f.from + 7.4, y - f.from + 11.4]]), sill: 2.6, head: 9.4, stone: true }) });

const base = {
  id: 'marion', name: 'Marion Building', address: '1264 W 3rd St, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks: [[0, 0, W, SIDE], [0, SIDE, W, D]], faces, core,
  ground: {
    rooms: [
      room('West 3rd restaurant', [1.3, 1.3, 30, 28], ['N', 14]), room('Lobby', [30, 1.3, 46, 28], ['N', 35, 6]), room('West 3rd shop', [46, 1.3, 76.7, 28], ['N', 60]),
      room('Administration', [1.3, 33.5, 28, 56], ['E', 44]), room('Laundry', [1.3, 56, 28, 90], ['E', 72]), room('Bike room', [1.3, 90, 28, 128], ['E', 108]), room('Waste room', [33.5, 84, 44.5, 104], ['W', 95]), room('Building services', [33.5, 104, 44.5, 147], ['E', 128]),
      room('Fitness room', [50, 33.5, 76.7, 70], ['W', 56]), room('Indoor parking', [50, 70, 76.7, 171], ['W', 130]), room('Garage entrance', [57, 171, 76.7, 197.7], ['S', 58, 18]),
      room('West 4th shop', [1.3, 171, 57, 197.7], ['S', 20]),
    ],
    strips: [strip('S', 1.3, 1.3, 30, 28, [true, false]), strip('S', 46, 1.3, 76.7, 28, [false, true]), strip('N', 1.3, 171, 57, 197.7, [true, false])], flex: [['W', 1.3, 128, 28, 165.5]],
  },
  garage: [['N', D, 59, 75]],
  columns: grid([14, 64], [14, 184]), door: 38, doorWidth: 10, units: [[54, 40], [10, 60], [54, 110], [10, 150]], streets: ['S', 'N'], trees: [[14, -9], [64, -9]], view: [0.62, 0.42, 0.9],
  colors: { brick: 0x843f33, stone: 0xc4b8a4 }, sf: 107100, price: 2100000,
  pictures: [['assets/buildings/marion-study.jpg', 1440, 1080, '3D study made for this site. No open photo of the building was found.']],
  notes: `
<h3>Is it for sale?</h3>
<p>No sale listing was looked at, and offices may still use the building. This page is an independent study and is not connected to the owner.</p>
<h3>What is real in the model</h3>
<p>The outline, 199 by 78 ft, and the seven floors come from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. Together they give about 107,100 SF. A lower neighbor stands against one side, so the study places homes there only from level 4.</p>
<p>The red brick and the pairs of windows follow a street photo from the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">city's 2022 property survey</a>. The core, corridors, homes, shops and floor heights are estimated.</p>
<h3>Its costs</h3>
<p>Purchase: $2,100,000, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. An owner would probably ask for more.</p>`,
};
const below = strips => ({ levels: [2, 3], strips }), above = strips => ({ levels: [4, 5, 6, 7], strips });
export default designs(base, [
  { key: 'today', name: 'No courtyard', note: 'Homes on every window. On levels 2 and 3 the neighbor covers part of the west wall, so that side holds storage lockers.', homes: [below(low), above(high)], rooms: level => [...band, ...(level < FREE ? [room('Storage lockers', [1.3, 33.5, 28, 128], ['E', 80])] : [])] },
  { key: 'yard', name: 'Side courtyard', note: 'A garden above the ground floor, against the neighbor. It gives levels 2 and 3 more homes, but the floors above lose more windows than they gain.', courts: [[0, 64, 26.7, 102]],
    homes: [{ levels: [2, 3, 4, 5, 6, 7], strips: [...ends, east, strip('N', 1.3, 33.5, 28, 62.7), strip('S', 1.3, 103.3, 28, 128), strip('W', 1.3, 133.5, 28, 165.5)] }], rooms: () => band },
]);
