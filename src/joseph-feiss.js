import { study, room, strip, grid, COMMONS } from './study.js';

// Joseph and Feiss Clothcraft Shops, the warehouse that still stands. Outline, floors and area come from public sources; the inside is a study.
const W = 205, D = 139, LEVELS = [1, 15.5, 29.5, 43.5], TOP = 57.5;
const blocks = [[0, 0, 24, D], [24, 19, W, 106], [24, 106, 37, D]];
const strips = [strip('W', 1.3, 1.3, 22.7, 137.7, [true, true]), strip('S', 29, 20.3, 203.7, 47, [false, true]), strip('N', 29, 78, 203.7, 104.7, [false, true])];
const core = [
  room('Elevators', [96, 52.6, 112, 62], 'S'), room('Stair 1', [112, 52.6, 134, 62], ['S', 114]), room('Shafts', [96, 62, 104, 72.4]), room('Laundry', [104, 62, 134, 72.4], ['N', 118]),
  room('Stair 2', [29, 110, 35.7, 137.7], ['W', 112]), room('Stair 3', [181.7, 52.6, 203.7, 62.4], ['S', 184]), room('Storage', [181.7, 62.4, 203.7, 72.4], ['N', 190]),
];
const middle = { a: [29, 52.6, 60, 72.4], b: [60, 52.6, 96, 72.4], c: [134, 52.6, 181.7, 72.4] };
const upstairs = { 2: ['Fitness room', 'Community room'], 3: ['Storage lockers', 'Work lounge'], 4: ['Storage lockers', 'Storage lockers'] };
const LEDGE = [{ mat: 'stone', out: 0.5, z0: 14.2, z1: 15 }, { mat: 'stone', out: 0.7, z0: TOP + 1.4, z1: TOP + 2.2 }];
const mill = i => ({ mat: 'brick', windows: [[2, 9.4], [10.6, 18]], sill: i ? 2.8 : 3, head: i ? 11 : 11.6, stone: true });
const faces = () => ({ bay: 20, floor: mill, parapet: 3, bands: LEDGE, piers: [{ mat: 'brick', width: 2.6, out: 0.6, z0: 0, z1: TOP + 1.4 }] });

export default study({
  id: 'joseph-feiss', name: 'Joseph &amp; Feiss Clothcraft Shops', address: '2149 W 53rd St, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, faces, core,
  homes: [{ levels: [2, 3, 4], strips }],
  rooms: level => [room(upstairs[level][0], middle.a, ['S', 42]), room('Storage lockers', middle.b, ['N', 76]), room(upstairs[level][1], middle.c, ['S', 156])],
  ground: {
    rooms: [
      room('Corner restaurant', [29, 20.3, 90, 47], ['N', 34]), room('Lobby', [90, 20.3, 110, 47], ['N', 97, 6]), room('East shop', [110, 20.3, 160, 47], ['N', 130]), room('Market', [160, 20.3, 203.7, 47], ['N', 172]),
      room('Mail and parcels', middle.a, ['S', 42]), room('Bike room', middle.b, ['S', 76]), room('Storage lockers', middle.c, ['S', 156]),
      room('Building services', [29, 78, 60, 104.7], ['S', 42]), room('Waste room', [60, 78, 80, 104.7], ['S', 68]), room('Indoor parking', [80, 78, 203.7, 104.7], ['S', 130, 12]),
    ],
    strips: [strip('S', 29, 20.3, 90, 47), strip('S', 110, 20.3, 160, 47), strip('S', 160, 20.3, 203.7, 47)],
    flex: [['W', 1.3, 1.3, 22.7, 35.4, 'sh'], ['W', 1.3, 35.4, 22.7, 69.5], ['W', 1.3, 69.5, 22.7, 103.6, 'sh'], ['W', 1.3, 103.6, 22.7, 137.7]],
  },
  columns: grid([50, 130, 180], [33]), units: [[60, 30], [150, 30], [60, 88], [150, 88]], streets: ['S'], trees: [[44, 6], [70, 6], [130, 6], [156, 6], [182, 6]], view: [-0.62, 0.45, 0.9],
  extra: bins => {                                   // the tower over the entrance and its doorway
    bins.brick.push([88, 17.6, 112, 19, 0, TOP + 16], [88, 19, 89.2, 40, TOP, TOP + 16], [110.8, 19, 112, 40, TOP, TOP + 16], [88, 38.8, 112, 40, TOP, TOP + 16]);
    bins.stone.push([87.6, 17.2, 112.4, 40.4, TOP + 16, TOP + 17], [94, 16.8, 106, 17.7, 0, 13]); bins.glass.push([95.4, 16.6, 104.6, 16.9, 0.4, 11.6]);
    for (const z of [18, 32, 46, 60]) bins.glass.push([91.4, 17.4, 95.4, 17.7, z, z + 8.4], [97, 17.4, 103, 17.7, z, z + 8.4], [104.6, 17.4, 108.6, 17.7, z, z + 8.4]);
  },
  colors: { brick: 0x7a4a3a, stone: 0xb9ab98 }, sf: 78000, price: 4716500,
  pictures: [['assets/buildings/joseph-feiss.jpg', 720, 540, COMMONS('Cleveland - Joseph and Feiss Clothcraft Warehouse (OHPTC) - 27366139434.jpg', 'Ohio Redevelopment Projects', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/')]],
  notes: `
<h3>This building is taken</h3>
<p>It has been <a href="https://www.mcmcompanyinc.com/portfolio/development-consulting/menlo-park-academy/">Menlo Park Academy</a>, a school, since 2017. The renovation cost $15.9 million. This page is an independent study of the empty shell and is not connected to its owner.</p>
<h3>What is real in the model</h3>
<p>Four floors and <a href="https://www.mcmcompanyinc.com/portfolio/development-consulting/menlo-park-academy/">78,000 SF</a>. The outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, simplified at the east end. The administration building in the photo was demolished.</p>
<p>The windows follow a photo. The place of the tower, the core, corridors, homes, shops, parking and floor heights are estimated.</p>
<h3>Its costs</h3>
<p>Purchase: $4,716,500, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>, already renovated. The same survey records an older sale at $275,000. Market rents are downtown averages and are probably high for this neighborhood.</p>`,
});
