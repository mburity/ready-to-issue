import { designs, room, strip, yards, grid, COMMONS } from './study.js';

// Joseph and Feiss Clothcraft Shops, the warehouse that still stands. Outline, floors and area come from public sources; the inside is a study.
const W = 205, D = 139, LEVELS = [1, 15.5, 29.5, 43.5], TOP = 57.5;
const blocks = [[0, 0, 24, D], [24, 19, W, 106], [24, 106, 37, D]];
const strips = [strip('W', 1.3, 1.3, 22.7, 137.7, [true, true]), strip('S', 29, 20.3, 203.7, 47, [false, true]), strip('N', 29, 78, 203.7, 104.7, [false, true])];
const core = [
  room('Elevators', [96, 52.6, 112, 62], 'S'), room('Stair 1', [112, 52.6, 134, 62], ['S', 114]), room('Shafts', [96, 62, 104, 72.4]),
  room('Stair 2', [29, 110, 35.7, 137.7], ['W', 112]), room('Stair 3', [181.7, 52.6, 203.7, 62.4], ['S', 184]),
];
const west = [29, 52.6, 96, 72.4], east = [134, 52.6, 181.7, 72.4];
const closets = [room('Storage', [104, 62, 134, 72.4], ['N', 118]), room('Storage', [181.7, 62.4, 203.7, 72.4], ['N', 190])];
const LEDGE = [{ mat: 'stone', out: 0.5, z0: 14.2, z1: 15 }, { mat: 'stone', out: 0.7, z0: TOP + 1.4, z1: TOP + 2.2 }];
const mill = i => ({ mat: 'brick', windows: [[2, 9.4], [10.6, 18]], sill: i ? 2.8 : 3, head: i ? 11 : 11.6, stone: true });
const faces = () => ({ bay: 20, floor: mill, parapet: 3, bands: LEDGE, piers: [{ mat: 'brick', width: 2.6, out: 0.6, z0: 0, z1: TOP + 1.4 }] });

const base = {
  id: 'joseph-feiss', name: 'Joseph &amp; Feiss Clothcraft Shops', address: '2149 W 53rd St, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, faces, core,
  ground: {                                          // the whole rear is parking; everything shared is in the windowless middle
    rooms: [
      room('Lobby', [90, 20.3, 110, 47], ['N', 97, 6]), room('Laundry', [29, 52.6, 60, 72.4], ['S', 42]), room('Bike room', [60, 52.6, 96, 72.4], ['S', 76]),
      room('Building services', [134, 52.6, 160, 72.4], ['S', 142]), room('Waste room', [160, 52.6, 181.7, 72.4], ['N', 169]), ...closets,
      room('Indoor parking', [29, 72.4, 203.7, 104.7], ['W', 78, 5]),
    ],
    strips: [strip('S', 29, 20.3, 90, 47), strip('S', 110, 20.3, 203.7, 47, [false, true])],
    flex: [
      ...[29, 59.5].map(x => ['S', x, 20.3, x + 30.5, 47, 'sh']), ...[110, 141.2, 172.4].map(x => ['S', x, 20.3, x + 31.2, 47, 'sh']),
      ...[0, 1, 2, 3].map(i => ['W', 1.3, 1.3 + i * 34.1, 22.7, 35.4 + i * 34.1, 'sh']),
    ],
  },
  garage: [['N', 106, 52, 66], ['N', 106, 170, 184]],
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
<p>Purchase: $4,716,500, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>, already renovated. The same survey records an older sale at $275,000. Market rents are downtown averages and are probably high for this neighborhood.</p>
<h3>The courtyards are a proposal</h3>
<p>The middle of the main wing is about 60 feet from the windows on both sides. The first design opens two courtyards there, above the ground floor, so three more homes per floor have a window. The National Park Service says that new courtyards <a href="https://www.nps.gov/subjects/taxincentives/upload/successful-rehab-atria-lightwells-courtyards.pdf">rarely meet its standards</a>, so they could cost the project its historic credits. The construction cost counts the full 78,000 SF in every design.</p>`,
};
const near = yards([29, 52.6, 90.5, 72.4], 1, 22), pair = [...near.strips, strip('E', 139.5, 52.6, 162, 72.4)];
const lockers = [room('Storage lockers', [29, 52.6, 60, 72.4], ['S', 42]), room('Storage lockers', [60, 52.6, 96, 72.4], ['N', 76]), room('Storage lockers', east, ['S', 156])];
export default designs(base, [
  { key: 'yards', name: 'Two courtyards', note: 'Two gardens open the dark middle, and three more homes per floor look into them.',
    courts: [...near.courts, [163.3, 53.9, 180.4, 71.1]], homes: [{ levels: [2, 3, 4], strips: [...strips, ...pair] }], rooms: () => closets },
  { key: 'solid', name: 'No courtyard', note: 'The floors stay whole. The middle has no windows, so it holds storage lockers.', homes: [{ levels: [2, 3, 4], strips }], rooms: () => [...closets, ...lockers] },
  { key: 'atrium', name: 'Atrium', note: 'The middle opens from level 2 to a glass roof, and the corridors become galleries with railings.',
    atria: [west, east], homes: [{ levels: [2, 3, 4], strips }], rooms: () => closets },
]);
