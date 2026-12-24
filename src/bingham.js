import { study, room, strip, grid, every, COMMONS } from './study.js';

// Bingham Company Warehouse, 1915. Outline and floors come from public sources; the inside is a study with two new light courts.
const W = 198, D = 432, X = 3.5, COURTS = [[57.3, 158, 80, 262], [57.3, 282, 80, 386]], LEVELS = [1, ...Array.from({ length: 7 }, (_, i) => 15 + i * 12.3)], TOP = 101;
const blocks = [[35, 0, 132, 143], [X, 143, 57.3, D], [80, 143, 132, D], [57.3, 143, 80, 158], [57.3, 262, 80, 282], [57.3, 386, 80, D], [132, 348, W, D]];
const strips = [
  strip('S', 36.3, 1.3, 130.7, 29, [true, true]), strip('W', 36.3, 34.5, 62, 137), strip('E', 105.5, 34.5, 130.7, 346),
  strip('W', 4.8, 144.3, 31, 397), strip('N', 4.8, 403, 196.7, 430.7, [true, true]), strip('S', 133.3, 349.3, 196.7, 377, [false, true]),
  ...COURTS.flatMap(([, y0, , y1]) => [strip('E', 36.5, y0, 56, y1), strip('W', 81.3, y0, 100, y1)]),
];
const core = [
  room('Elevators', [67.5, 34.5, 77, 58.5], 'W'), room('Stair 1', [67.5, 58.5, 77, 78.5], ['W', 60]), room('Shafts', [67.5, 78.5, 77, 92]),
  room('Stair 2', [80, 144, 100, 158], ['S', 90]), room('Elevators', [57.3, 144, 73.3, 158], 'S'), room('Laundry', [36.5, 144, 57.3, 158], ['S', 45]), room('Shafts', [73.3, 144, 80, 158]),
  room('Stair 3', [80, 386, 100, 397], ['N', 90]), room('Storage lockers', [36.5, 386, 80, 397], ['N', 56]), room('Storage lockers', [36.5, 262, 100, 282], ['E', 270]), room('Storage lockers', [105.5, 383, 170, 397], ['S', 135]), room('Stair 4', [170, 383, 196.7, 397], ['S', 188]), room('Storage', [105.5, 346, 132, 377], ['N', 116]),
];
const front = { a: [77, 34.5, 100, 85], b: [77, 85, 100, 137], c: [67.5, 92, 77, 137] };
const shared = { 2: ['Fitness room', 'Community room'], 5: ['Work lounge', 'Bike room'], 8: ['Community room', 'Laundry'] };
const LEDGE = [{ mat: 'stone', out: 0.7, z0: 13.6, z1: 14.8 }, { mat: 'stone', out: 0.9, z0: TOP - 1.4, z1: TOP }];
const mill = i => ({ mat: 'brick', windows: [[1.8, 9], [10.4, 17.6]], sill: i ? 3 : 2.4, head: i ? 10 : 11.4, stone: true });
const inCourt = f => f.from > 150 && f.to < 392 && f.at > 50 && f.at < 90 && (f.side === 'E' || f.side === 'W') || ((f.side === 'N' || f.side === 'S') && f.from > 50 && f.to < 90);
const faces = f => (inCourt(f) ? { base: 1, bay: 13, parapet: 1, floor: () => ({ mat: 'pale', windows: f.side === 'E' || f.side === 'W' ? [[1.8, 11.2]] : [], sill: 2.4, head: 10 }) }
  : { bay: 19.4, floor: mill, parapet: 3.4, bands: LEDGE, piers: [{ mat: 'brick', width: 2.6, out: 0.5, z0: 0, z1: TOP - 1.4 }] });

export default study({
  id: 'bingham', name: 'Bingham Company Warehouse', address: '1278 W 9th St, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, decks: COURTS, faces, core,
  homes: [{ levels: [2, 3, 4, 5, 6, 7, 8], strips }],
  rooms: level => {
    const [a, b] = shared[level] ?? ['Storage lockers', 'Storage lockers'];
    return [room(a, front.a, ['E', 60]), room(b, front.b, ['E', 110]), room('Storage lockers', front.c, ['W', 112]), ...(level === 2 ? COURTS.map((c, i) => room(`${i ? 'North' : 'South'} courtyard`, c)) : [])];
  },
  ground: {
    rooms: [
      room('West 9th restaurant', [36.3, 1.3, 75, 29], ['E', 14]), room('Lobby', [75, 1.3, 93, 29], ['N', 81, 6]), room('East shop', [93, 1.3, 130.7, 29], ['W', 14]),
      room('Mail and parcels', front.a, ['E', 60]), room('Fitness room', front.b, ['E', 110]), room('Storage lockers', front.c, ['W', 112]), room('Community lounge', [36.3, 34.5, 62, 90], ['E', 60]), room('Bike room', [36.3, 90, 62, 137], ['E', 110]),
      ...COURTS.map(([, y0, , y1]) => room('Indoor parking', [36.5, y0, 100, y1], ['E', (y0 + y1) / 2 - 10, 20])), room('Building services', [4.8, 144.3, 31, 200], ['E', 170]), room('Indoor parking', [4.8, 200, 31, 340], ['E', 262, 16]), room('Waste room', [4.8, 340, 31, 397], ['E', 366]),
      room('West 10th market', [4.8, 403, 100, 430.7], ['S', 50]), room('Rear lobby', [100, 403, 120, 430.7], ['S', 107, 6]), room('Rear shop', [120, 403, 196.7, 430.7], ['S', 150]),
    ],
    strips: [strip('S', 36.3, 1.3, 75, 29, [true, false]), strip('S', 93, 1.3, 130.7, 29, [false, true]), strip('N', 4.8, 403, 100, 430.7), strip('N', 120, 403, 196.7, 430.7)],
    flex: [...every(0, 10, 1).map(i => ['E', 105.5, 34.5 + i * 28.31, 130.7, 34.5 + (i + 1) * 28.31, i % 2 ? 'b1' : 'sh']), ['S', 133.3, 349.3, 165, 377], ['S', 165, 349.3, 196.7, 377]],
  },
  columns: grid([48, 68, 100, 120], [15]).concat(grid(every(24, 184, 20), [417])), door: 84, doorWidth: 12, units: [[44, 14], [112, 120], [16, 220], [16, 320], [150, 410], [112, 260]], streets: ['S', 'N'], view: [0.7, 0.55, 0.9],
  colors: { brick: 0x7c4a3c, stone: 0xb7a893, pale: 0xe0dcd2 }, sf: 419000, price: 35540400,
  pictures: [['assets/buildings/bingham.jpg', 720, 540, COMMONS('The Bingham - Cleveland.jpg', 'Tim Evanson', 'CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/')]],
  notes: `
<h3>This building is taken</h3>
<p>It <a href="https://en.wikipedia.org/wiki/Bingham_Company_Warehouse">opened as apartments in 2004</a>, with a plan for 339 homes and 340 cars in the basements. This page is an independent study of the empty shell and is not connected to its owner.</p>
<h3>What is real in the model</h3>
<p>A hardware warehouse by Walker and Weeks, with <a href="https://en.wikipedia.org/wiki/Bingham_Company_Warehouse">eight floors above West 9th Street and about 57,000 SF on each</a>. The outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. The three basements toward West 10th Street are not in the model or in the numbers.</p>
<p>The floors are up to 130 feet deep, so the study cuts two light courts above the ground floor. The National Park Service <a href="https://www.nps.gov/subjects/taxincentives/upload/successful-rehab-atria-lightwells-courtyards.pdf">rarely accepts new courts</a> in buildings that use the historic credits, so check the returns with those credits off. The area, about 419,000 SF, leaves the courts out. The core, corridors, homes, shops and floor heights are estimated.</p>
<h3>Its costs</h3>
<p>Purchase: $35,540,400, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. That is the price of a finished apartment building. An empty warehouse would cost much less, so lower it under Inputs to test a real conversion. The real one <a href="https://en.wikipedia.org/wiki/Bingham_Company_Warehouse">cost $80 million</a> in the early 2000s.</p>`,
});
