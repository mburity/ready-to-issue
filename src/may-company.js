import { designs, room, strip, grid, COMMONS } from './study.js';

// May Company, the store between Euclid and Prospect Avenues. Size comes from public sources; the rear is simplified and the inside is a study with two light courts.
const W = 195, D = 450, COURTS = [[64, 63, 144, 202], [64, 264, 144, 384]], LEVELS = [1, 19, ...Array.from({ length: 6 }, (_, i) => 34 + i * 14)], TOP = 118;
const blocks = [[0, 0, W, D]];
const outer = [strip('S', 1.3, 1.3, 193.7, 29, [true, false]), strip('W', 1.3, 34.5, 28, 415.5), strip('N', 1.3, 421, 193.7, 448.7, [true, false])];
// Homes on all four sides of both courtyards, with a corridor in the bar between them.
const around = [
  strip('N', 65.3, 34.5, 142.7, 61.7), strip('S', 65.3, 203.3, 142.7, 230.2), strip('N', 65.3, 235.8, 142.7, 262.7), strip('S', 65.3, 385.3, 142.7, 415.5),
  ...COURTS.flatMap(([, y0, , y1]) => [strip('E', 33.5, y0, 62.7, y1), strip('W', 145.3, y0, 173.5, y1)]),
];
const core = [
  room('Elevators', [33.5, 202, 43.5, 230.2], 'W'), room('Stair 1', [43.5, 219, 65.3, 230.2], ['N', 60]), room('Shafts', [43.5, 202, 65.3, 219]), room('Stair 2', [179, 60, 193.7, 82], ['W', 62]), room('Elevators', [179, 82, 193.7, 98], 'W'), room('Shafts', [179, 98, 193.7, 112]),
  room('Stair 3', [179, 380, 193.7, 402], ['W', 383]), room('Stair 4', [33.5, 390, 43, 415.5], ['N', 36]),
];
/** The windowless corners, and the strip along the neighbor. The one fitness room is on level 3. */
const corners = level => [
  room('Storage lockers', [33.5, 34.5, 65.3, 63], ['S', 48]), room('Storage lockers', [142.7, 34.5, 173.5, 63], ['S', 158]), room('Storage lockers', [43, 384, 65.3, 415.5], ['N', 54]), room('Storage lockers', [142.7, 384, 173.5, 415.5], ['N', 158]),
  room('Storage lockers', [33.5, 235.8, 65.3, 264], ['S', 48]), room('Storage lockers', [142.7, 202, 173.5, 230.2], ['N', 158]), room(level === 3 ? 'Fitness room' : 'Storage lockers', [142.7, 235.8, 173.5, 264], ['S', 158]),
  room('Storage lockers', [179, 112, 193.7, 246], ['W', 180]), room('Storage lockers', [179, 246, 193.7, 380], ['W', 310]),
];
const LEDGE = [{ mat: 'stone', out: 1, z0: 17.4, z1: 18.8 }, { mat: 'stone', out: 1, z0: LEVELS[7] - 1.2, z1: LEVELS[7] }, { mat: 'stone', out: 2.6, z0: TOP - 1.4, z1: TOP + 0.8 }];
const store = i => (i === 0 ? { mat: 'pale', windows: [[1.8, 19.8]], sill: 1.4, head: 14.4 } : i === 7 ? { mat: 'pale', windows: [[3, 6.6], [9, 12.6], [15, 18.6]], sill: 3.4, head: 9.6 } : { mat: 'pale', windows: [[2.4, 7], [7.8, 13.8], [14.6, 19.2]], sill: 2.6, head: i === 1 ? 11 : 10.6 });
const mill = i => ({ mat: 'brick', windows: [[2.6, 8.7], [9.3, 15.4]], sill: 3, head: i ? 10.6 : 13, stone: true });
const faces = f => (f.side === 'S' ? { bay: 21.6, floor: store, parapet: 4, bands: LEDGE, piers: [{ mat: 'pale', width: 2.6, out: 0.6, z0: 18.8, z1: TOP - 1.4 }], dentils: { mat: 'stone', step: 3.6, width: 1.5, out: 2, z0: TOP - 3, z1: TOP - 1.4 } }
  : f.side === 'E' ? { bay: 18, floor: () => ({ mat: 'brick', windows: [], sill: 3, head: 9 }) } : { bay: 18, floor: mill, parapet: 3 });

const base = {
  id: 'may-company', name: 'May Company Building', address: '158 Euclid Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, faces, core,
  ground: {
    rooms: [
      room('Public Square restaurant', [1.3, 1.3, 64, 29], ['N', 46]), room('West shop', [64, 1.3, 86, 29], ['N', 74]), room('Lobby', [86, 1.3, 109, 29], ['N', 94, 6]), room('Market', [109, 1.3, 193.7, 29], ['N', 150]),
      room('Bike room', [33.5, 34.5, 65.3, 63], ['S', 48]), room('Laundry', [65.3, 34.5, 104, 63], ['S', 84]), room('Administration', [104, 34.5, 142.7, 63], ['S', 122]), room('Building services', [142.7, 34.5, 173.5, 63], ['S', 158]),
      room('Indoor parking', [[33.5, 63], [173.5, 63], [173.5, 384], [33.5, 384], [33.5, 230.2], [65.3, 230.2], [65.3, 202], [33.5, 202]], ['W', 130, 5], ['E', 300, 5]),
      room('Storage lockers', [179, 112, 193.7, 246], ['W', 180]), room('Storage lockers', [179, 246, 193.7, 380], ['W', 310]), room('Storage lockers', [43, 384, 96, 415.5], ['N', 60]), room('Waste room', [120, 384, 173.5, 415.5], ['N', 150]),
      room('Prospect Avenue shop', [1.3, 421, 70, 448.7], ['S', 40]), room('Rear lobby', [70, 421, 96, 448.7], ['S', 80, 6]), room('Garage entrance', [96, 384, 120, 448.7], ['S', 98, 20]), room('Prospect Avenue market', [120, 421, 193.7, 448.7], ['S', 160]),
    ],
    strips: [strip('S', 1.3, 1.3, 64, 29, [true, false]), strip('S', 109, 1.3, 193.7, 29), strip('N', 1.3, 421, 70, 448.7, [true, false]), strip('N', 120, 421, 193.7, 448.7)],
    flex: Array.from({ length: 12 }, (_, i) => ['W', 1.3, 34.5 + i * 31.75, 28, 34.5 + (i + 1) * 31.75, i % 2 ? 'b1' : 'sh']),
  },
  garage: [['N', D, 99, 117]],
  columns: grid([30, 130, 170], [15]).concat(grid([60, 104, 148], [100, 150, 290, 340])), door: 97.5, doorWidth: 14, units: [[30, 20], [160, 20], [20, 200], [160, 300], [60, 420]], streets: ['S', 'N'], view: [-0.7, 0.6, 0.9],
  extra: bins => {                                   // the name plate with the clock
    bins.pale.push([64, -1, 131, 2, TOP + 4, TOP + 14], [88, -1, 107, 2, TOP + 14, TOP + 23]); bins.stone.push([62.6, -1.6, 132.4, 2.4, TOP + 14, TOP + 15.2], [87, -1.6, 108, 2.4, TOP + 23, TOP + 24.4], [94, -1.5, 101, -0.9, TOP + 15.4, TOP + 22.4]);
    bins.frame.push([97.2, -1.8, 97.7, -1.4, TOP + 18.8, TOP + 21.8], [97.2, -1.8, 99.6, -1.4, TOP + 18.6, TOP + 19.1]);
  },
  colors: { brick: 0x7a4637, pale: 0xeceae4, stone: 0xdedbd2 }, sf: 702000, price: 11600000,
  pictures: [['assets/buildings/may-company.jpg', 720, 540, COMMONS('May Company Building Cleveland April 2023.jpg', 'Percival Kestreltail', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/')]],
  notes: `
<h3>This building is taken</h3>
<p>Bedrock <a href="https://www.freshwatercleveland.com/features/TheMay102220.aspx">reopened it in 2020 as The May</a>, with 307 apartments, shops and an open-air atrium cut into it. This page is an independent study of the empty shell and is not connected to its owner.</p>
<h3>What is real in the model</h3>
<p>The outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. The page studies its main block as a rectangle of 195 by 450 feet with eight floors. The rear corner toward the west is drawn as a plain volume in the parcel view. The white front follows a photo.</p>
<p>The first design cuts two courtyards above the ground floor. Their size and place are a guess and do not copy the real atrium. The core, corridors, homes, shops, parking and floor heights are estimated. The area, about 702,000 SF, is the full block in every design, to leave room for the cost of cutting the courtyards. The car entrance on Prospect Avenue is an assumption.</p>
<h3>Its costs</h3>
<p>Purchase: $11,600,000, the sale price recorded for the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>, which gives no date in the data used here. The same survey values the finished building at $37,970,200. The real project also received a <a href="https://www.freshwatercleveland.com/features/TheMay102220.aspx">$25 million state historic credit</a>. This page caps that credit at $5 million.</p>`,
};
const levels = [2, 3, 4, 5, 6, 7, 8], hall = room('Storage lockers', [65.3, 34.5, 142.7, 63], ['S', 100]), rear = room('Storage lockers', [65.3, 384, 142.7, 415.5], ['N', 100]), bar = [room('Storage lockers', [65.3, 202, 142.7, 230.2], ['N', 100]), room('Storage lockers', [65.3, 235.8, 142.7, 264], ['S', 100])];
export default designs(base, [
  { key: 'yards', name: 'Two courtyards', note: 'Two gardens above the ground floor, with homes and new windows on all four sides of each. The one fitness room is on level 3.',
    courts: COURTS, homes: [{ levels, strips: [...outer, ...around] }], rooms: corners },
  { key: 'solid', name: 'No courtyard', note: 'The floors stay whole. The middle has no windows, so it holds storage lockers.',
    homes: [{ levels, strips: outer }], rooms: level => [...corners(level), hall, rear, ...bar, room('Storage lockers', [33.5, 63, 173.5, 202], ['W', 130]), room('Storage lockers', [33.5, 264, 173.5, 384], ['W', 320])] },
  { key: 'atrium', name: 'Two atriums', note: 'The middle opens from level 2 to two glass roofs, with railed galleries around them. Homes stay on the street walls only.',
    atria: [[39, 68.5, 168, 202], [39, 264, 168, 378.5]], homes: [{ levels, strips: outer }], rooms: level => [...corners(level), hall, rear, ...bar] },
]);
