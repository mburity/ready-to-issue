import { designs, room, strip, grid, every, COMMONS } from './study.js';

// Bingham Company Warehouse, 1915. Outline and floors come from public sources; the inside is a study with two new light courts.
const W = 198, D = 432, X = 3.5, COURTS = [[57.3, 158, 80, 262], [57.3, 282, 80, 386]], LEVELS = [1, ...Array.from({ length: 7 }, (_, i) => 15 + i * 12.3)], TOP = 101;
const blocks = [[35, 0, 132, 143], [X, 143, 132, D], [132, 348, W, D]];
const strips = [
  strip('S', 36.3, 1.3, 130.7, 29, [true, true]), strip('W', 36.3, 34.5, 62, 137), strip('E', 105.5, 34.5, 130.7, 346),
  strip('W', 4.8, 144.3, 31, 397), strip('N', 4.8, 403, 196.7, 430.7, [true, true]), strip('S', 133.3, 349.3, 196.7, 377, [false, true]),
];
const around = COURTS.flatMap(([, y0, , y1]) => [strip('E', 36.5, y0, 56, y1), strip('W', 81.3, y0, 100, y1)]);
// The front has a third yard, with homes at both ends.
const frontHomes = [strip('N', 67.5, 63.5, 100, 89.5), strip('S', 67.5, 111, 100, 137)], frontYard = [68.8, 90.8, 98.7, 109.7];
const core = [
  room('Elevators', [67.5, 34.5, 77, 58], 'W'), room('Stair 1', [77, 34.5, 87, 58], ['S', 80]), room('Shafts', [87, 34.5, 100, 58]),
  room('Stair 2', [80, 144, 100, 158], ['S', 90]), room('Elevators', [57.3, 144, 73.3, 158], 'S'), room('Shafts', [73.3, 144, 80, 158]),
  room('Stair 3', [80, 386, 100, 397], ['N', 90]), room('Stair 4', [170, 383, 196.7, 397], ['S', 188]),
];
const rear = [room('Storage lockers', [105.5, 383, 170, 397], ['S', 135]), room('Storage', [105.5, 346, 132, 377], ['N', 116])];
const closets = [...rear, room('Storage', [36.5, 144, 57.3, 158], ['S', 45]), room('Storage lockers', [36.5, 386, 80, 397], ['N', 56]), room('Storage lockers', [36.5, 262, 100, 282], ['E', 270])];
const LEDGE = [{ mat: 'stone', out: 0.7, z0: 13.6, z1: 14.8 }, { mat: 'stone', out: 0.9, z0: TOP - 1.4, z1: TOP }];
const mill = i => ({ mat: 'brick', windows: [[1.8, 9], [10.4, 17.6]], sill: i ? 3 : 2.4, head: i ? 10 : 11.4, stone: true });
const faces = () => ({ bay: 19.4, floor: mill, parapet: 3.4, bands: LEDGE, piers: [{ mat: 'brick', width: 2.6, out: 0.5, z0: 0, z1: TOP - 1.4 }] });

const base = {
  id: 'bingham', name: 'Bingham Company Warehouse', address: '1278 W 9th St, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, faces, core,
  ground: {
    rooms: [
      room('West 9th restaurant', [36.3, 1.3, 75, 29], ['E', 14]), room('Lobby', [75, 1.3, 93, 29], ['N', 81, 6]), room('East shop', [93, 1.3, 130.7, 29], ['W', 14]),
      room('Administration', [67.5, 63.5, 100, 76], ['E', 68]), room('Laundry', [67.5, 76, 100, 94], ['E', 84]), room('Fitness room', [67.5, 94, 100, 115], ['E', 104]), room('Bike room', [67.5, 115, 100, 137], ['E', 125]),
      room('Building services', [36.5, 144, 57.3, 158], ['S', 45]), room('Indoor parking', [36.5, 158, 100, 386], ['E', 262, 5]), room('Garage entrance', [57.3, 386, 80, 430.7], ['S', 59, 19]), room('Storage lockers', [36.5, 386, 57.3, 397], ['N', 45]),
      room('Waste room', [4.8, 340, 31, 397], ['E', 366]), ...rear,
      room('West 10th market', [4.8, 403, 57.3, 430.7], ['S', 45]), room('West 10th shop', [80, 403, 100, 430.7], ['S', 88]), room('Rear lobby', [100, 403, 120, 430.7], ['S', 107, 6]), room('Rear shop', [120, 403, 196.7, 430.7], ['S', 150]),
    ],
    strips: [strip('S', 36.3, 1.3, 75, 29, [true, false]), strip('S', 93, 1.3, 130.7, 29, [false, true]), strip('N', 4.8, 403, 57.3, 430.7), strip('N', 120, 403, 196.7, 430.7)],
    flex: [...every(0, 10, 1).map(i => ['E', 105.5, 34.5 + i * 28.31, 130.7, 34.5 + (i + 1) * 28.31, i % 2 ? 'b1' : 'sh']), ['S', 133.3, 349.3, 165, 377], ['S', 165, 349.3, 196.7, 377], ['W', 36.3, 34.5, 62, 85.7, 'sh'], ['W', 36.3, 85.7, 62, 137, 'sh'], ...every(0, 6, 1).map(i => ['W', 4.8, 144.3 + i * 27.95, 31, 172.25 + i * 27.95])],
  },
  garage: [['N', D, 60, 77]],
  columns: grid([48, 68, 100, 120], [15]), door: 84, doorWidth: 12, units: [[44, 14], [112, 120], [16, 220], [16, 320], [150, 410], [112, 260]], streets: ['S', 'N'], view: [0.7, 0.55, 0.9],
  colors: { brick: 0x7c4a3c, stone: 0xb7a893, pale: 0xe0dcd2 }, sf: 456000, price: 35540400,
  pictures: [['assets/buildings/bingham.jpg', 720, 540, COMMONS('The Bingham - Cleveland.jpg', 'Tim Evanson', 'CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/')]],
  notes: `
<h3>This building is taken</h3>
<p>It <a href="https://en.wikipedia.org/wiki/Bingham_Company_Warehouse">opened as apartments in 2004</a>, with a plan for 339 homes and 340 cars in the basements. This page is an independent study of the empty shell and is not connected to its owner.</p>
<h3>What is real in the model</h3>
<p>A hardware warehouse by Walker and Weeks, with <a href="https://en.wikipedia.org/wiki/Bingham_Company_Warehouse">eight floors above West 9th Street and about 57,000 SF on each</a>. The outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. The three basements toward West 10th Street are not in the model or in the numbers.</p>
<p>The floors are up to 130 feet deep, so the first design cuts three courtyards above the ground floor. The National Park Service <a href="https://www.nps.gov/subjects/taxincentives/upload/successful-rehab-atria-lightwells-courtyards.pdf">rarely accepts new courts</a> in buildings that use the historic credits, so check the returns with those credits off. The area, about 456,000 SF, is the full floors in every design. The car entrance on West 10th Street is an assumption. The core, corridors, homes, shops and floor heights are estimated.</p>
<h3>Its costs</h3>
<p>Purchase: $35,540,400, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. That is the price of a finished apartment building. An empty warehouse would cost much less, so lower it under Inputs to test a real conversion. The real one <a href="https://en.wikipedia.org/wiki/Bingham_Company_Warehouse">cost $80 million</a> in the early 2000s.</p>`,
};
const levels = [2, 3, 4, 5, 6, 7, 8], frontRoom = room('Storage lockers', [67.5, 63.5, 100, 137], ['E', 100]), halls = COURTS.map(([, y0, , y1]) => room('Storage lockers', [36.5, y0, 100, y1], ['E', (y0 + y1) / 2]));
export default designs(base, [
  { key: 'yards', name: 'Three courtyards', note: 'Three gardens above the ground floor open the deep middle, and homes look into all of them.', courts: [frontYard, ...COURTS], homes: [{ levels, strips: [...strips, ...around, ...frontHomes] }], rooms: () => closets },
  { key: 'solid', name: 'No courtyard', note: 'The floors stay whole. The middle has no windows, so it holds storage lockers.', homes: [{ levels, strips }], rooms: () => [...closets, frontRoom, ...halls] },
  { key: 'atrium', name: 'Two atriums', note: 'The middle opens from level 2 to two glass roofs, with railed galleries around them. Homes stay on the outer walls. With 7 floors, the lowest get little daylight.',
    atria: COURTS.map(([, y0, , y1]) => [36.5, y0 + 5.5, 100, y1 - 5.5]), homes: [{ levels, strips }], rooms: () => [...closets, frontRoom] },
]);
