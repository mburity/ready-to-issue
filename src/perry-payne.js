import { designs, room, strip, grid, COMMONS } from './study.js';

// Perry-Payne Building, 1889. Outline and floors come from public sources; the inside is a study with its first light court open again.
const W = 140, D = 101, COURT = [46, 35.5, 78, 65.5], LEVELS = [0.5, 16, 30, 43.5, 57, 70.5, 84, 98], TOP = 112;
const blocks = [[0, 0, W, D]];
const strips = [
  strip('S', 1.3, 1.3, 138.7, 28.5, [false, true]), strip('N', 1.3, 72.5, 138.7, 99.7, [false, true]), strip('E', 110.5, 42.4, 138.7, 66.8),
]; const around = [strip('E', 23.5, 34.2, 44.7, 66.8), strip('W', 79.3, 34.2, 104.5, 66.8)];
const core = [room('Stair 1', [1.3, 34.2, 17.8, 43.2], ['E', 38.8]), room('Elevators', [1.3, 43.2, 17.8, 59.2], 'E'), room('Stair 2', [110.5, 34.2, 138.7, 42.4], 'W')];
const closet = [1.3, 59.2, 17.8, 66.8];
const LEDGE = [{ mat: 'stone', out: 1, z0: 28.4, z1: 29.8 }, { mat: 'stone', out: 1.2, z0: 69, z1: 70.4 }, { mat: 'stone', out: 1.6, z0: 96.4, z1: 97.8 }, { mat: 'stone', out: 1.2, z0: TOP + 1, z1: TOP + 2.4 }];
const street = i => (i < 2 ? { mat: 'stone', windows: [[1.8, 18.2]], sill: i ? 0.8 : 1.6, head: i ? 11 : 12.4 }
  : i === 7 ? { mat: 'stone', windows: [[2.4, 5.6], [6.4, 9.6], [10.4, 13.6], [14.4, 17.6]], sill: 3, head: 10 } : { mat: 'stone', windows: [[2.2, 9.2], [10.8, 17.8]], sill: 2.6, head: 10.6 });
const brick = mat => i => ({ mat, windows: [[2.4, 7.2], [9.4, 14.2]], sill: i ? 2.8 : 3, head: i ? 9.8 : 11, arch: 1, stone: true });
const faces = f => (f.side === 'S' && f.at === 0 ? { bay: 20, floor: street, parapet: 4, bands: LEDGE, piers: [{ mat: 'stone', width: 3, out: 1, z0: 0, z1: TOP }] }
  : f.side === 'W' ? { bay: 12, floor: () => ({ mat: 'brick', windows: [], sill: 3, head: 9 }) } : { bay: 16.6, floor: brick('brick') });

const base = {
  id: 'perry-payne', name: 'Perry-Payne Building', address: '740 W Superior Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, faces,
  core,
  ground: {
    rooms: [
      room('West restaurant', [1.3, 1.3, 61, 28.5], ['E', 14]), room('Lobby', [61, 1.3, 79, 28.5], ['N', 67, 6]), room('East shop', [79, 1.3, 138.7, 28.5], ['W', 14]), room('Storage', closet, 'E'),
      room('Laundry', [23.5, 34.2, 46, 66.8], ['S', 32]), room('Fitness room', [46, 34.2, 84, 66.8], ['S', 66]), room('Bike room', [84, 34.2, 104.5, 66.8], ['E', 50]),
      room('Administration', [110.5, 42.4, 138.7, 66.8], ['W', 52]), room('Building services', [1.3, 72.5, 30, 99.7], ['S', 14]), room('Waste room', [30, 72.5, 48, 99.7], ['S', 37]), room('Indoor parking', [48, 72.5, 138.7, 99.7], ['S', 90]),
    ],
    strips: [strip('S', 1.3, 1.3, 61, 28.5), strip('S', 79, 1.3, 138.7, 28.5, [false, true])],
  },
  garage: [['E', W, 76, 94]],
  columns: grid([30, 110], [15]), door: 70, doorWidth: 12, units: [[20, 14], [110, 14], [60, 84], [108, 84]], streets: ['S'], view: [0.55, 0.4, 0.9],
  extra: bins => bins.stone.push([48, -1, 92, 1, TOP + 2, TOP + 9], [50, -1.4, 90, 1.2, TOP + 9, TOP + 10.2], [50, -3.4, 90, 0, 56.4, 59], [50, -3.4, 90, 0, 83.4, 86]),
  colors: { brick: 0x8a4f3d, stone: 0x94604f, pale: 0xe3dccd }, sf: 113100, price: 6400000,
  pictures: [['assets/buildings/perry-payne.jpg', 720, 540, COMMONS('Perry-Payne Bldg.jpg', 'LeeG7144', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/')]],
  notes: `
<h3>This building is taken</h3>
<p>It was <a href="https://clevelandhistorical.org/items/show/1029">converted in the 1990s</a> into 91 apartments with about 8,000 SF of shops. This page is an independent study of the empty shell and is not connected to its owner.</p>
<h3>What is real in the model</h3>
<p>Eight floors, opened in 1889, by Cudell and Richardson. The outline, about 140 by 101 feet, comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, and the front follows a photo.</p>
<p>The building first had an <a href="https://clevelandhistorical.org/items/show/1029">eight-story light court</a> under a skylight, which no longer exists. The study opens it again above the ground floor so that homes can face it. Its size and place are a guess. The core, corridors, homes, shops and floor heights are estimated. The area, about 113,100 SF, is the full floors in every design.</p>
<h3>Its costs</h3>
<p>Purchase: $6,400,000, or about $60 per SF, a guess made for this site: the property survey lists no value for the parcel. Construction starts at $200 per SF, like every building here.</p>`,
};
const levels = [2, 3, 4, 5, 6, 7, 8], small = room('Storage', closet, 'E'), middle = [23.5, 34.2, 104.5, 66.8];
export default designs(base, [
  { key: 'yard', name: 'Courtyard', note: 'The first light court opens again as a garden above the ground floor, and homes look into it from two sides.', courts: [COURT], homes: [{ levels, strips: [...strips, ...around] }], rooms: () => [small] },
  { key: 'solid', name: 'No courtyard', note: 'The floors stay closed. The middle has no windows, so it holds storage lockers.', homes: [{ levels, strips }], rooms: () => [small, room('Storage lockers', middle, ['S', 60])] },
  { key: 'atrium', name: 'Atrium', note: 'The middle opens from level 2 to a glass roof, with railed galleries around it. With 7 floors, the lowest get little daylight.', atria: [[29, 34.2, 99, 66.8]], homes: [{ levels, strips }], rooms: () => [small] },
]);
