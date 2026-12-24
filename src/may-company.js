import { study, room, strip, grid, COMMONS } from './study.js';

// May Company, the store between Euclid and Prospect Avenues. Size comes from public sources; the rear is simplified and the inside is a study with two light courts.
const W = 195, D = 450, COURTS = [[64, 63, 144, 212], [64, 254, 144, 384]], LEVELS = [1, 19, ...Array.from({ length: 6 }, (_, i) => 34 + i * 14)], TOP = 118;
const blocks = [[0, 0, W, 63], [0, 63, 64, D], [144, 63, W, D], [64, 212, 144, 254], [64, 384, 144, D]];
const strips = [
  strip('S', 1.3, 1.3, 193.7, 29, [true, false]), strip('W', 1.3, 34.5, 28, 415.5), strip('N', 1.3, 421, 193.7, 448.7, [true, false]),
  strip('N', 65.3, 34.5, 142.7, 61.7), strip('S', 65.3, 385.3, 142.7, 415.5),
  ...COURTS.flatMap(([, y0, , y1]) => [strip('E', 33.5, y0, 62.7, y1), strip('W', 145.3, y0, 173.5, y1)]),
];
const core = [
  room('Elevators', [44, 212, 68, 222], 'N'), room('Stair 1', [68, 212, 90, 222], ['N', 85]), room('Shafts', [90, 212, 100, 222]), room('Stair 2', [179, 60, 193.7, 82], ['W', 62]), room('Elevators', [179, 82, 193.7, 98], 'W'), room('Shafts', [179, 98, 193.7, 112]),
  room('Stair 3', [179, 380, 193.7, 402], ['W', 383]), room('Stair 4', [33.5, 390, 43, 415.5], ['N', 36]),
];
const nook = {
  sw: [33.5, 34.5, 65.3, 63], se: [142.7, 34.5, 173.5, 63], nw: [43, 384, 65.3, 415.5], ne: [142.7, 384, 173.5, 415.5], bandS: [100, 212, 173.5, 222], bandN: [33.5, 228, 173.5, 254], east: [179, 112, 193.7, 246], east2: [179, 246, 193.7, 380], lift: [33.5, 212, 44, 222],
};
const north = { 2: 'Fitness room', 3: 'Community room', 4: 'Work lounge', 5: 'Bike room', 6: 'Community room', 7: 'Work lounge', 8: 'Fitness room' };
const rooms = level => [
  room('Storage lockers', nook.sw, ['S', 48]), room(level % 2 ? 'Laundry' : 'Storage lockers', nook.se, ['S', 158]), room(level % 2 ? 'Storage lockers' : 'Laundry', nook.nw, ['N', 54]), room('Storage lockers', nook.ne, ['N', 158]),
  room('Storage lockers', nook.bandS, ['N', 130]), room(north[level], nook.bandN, ['S', 100]), room('Storage lockers', nook.east, ['W', 180]), room('Storage lockers', nook.east2, ['W', 310]),
  ...(level === 2 ? COURTS.map((c, i) => room(`${i ? 'North' : 'South'} courtyard`, c)) : []),
];
const LEDGE = [{ mat: 'stone', out: 1, z0: 17.4, z1: 18.8 }, { mat: 'stone', out: 1, z0: LEVELS[7] - 1.2, z1: LEVELS[7] }, { mat: 'stone', out: 2.6, z0: TOP - 1.4, z1: TOP + 0.8 }];
const store = i => (i === 0 ? { mat: 'pale', windows: [[1.8, 19.8]], sill: 1.4, head: 14.4 } : i === 7 ? { mat: 'pale', windows: [[3, 6.6], [9, 12.6], [15, 18.6]], sill: 3.4, head: 9.6 } : { mat: 'pale', windows: [[2.4, 7], [7.8, 13.8], [14.6, 19.2]], sill: 2.6, head: i === 1 ? 11 : 10.6 });
const mill = i => ({ mat: 'brick', windows: [[2.6, 8.7], [9.3, 15.4]], sill: 3, head: i ? 10.6 : 13, stone: true });
const inner = f => f.at >= 60 && f.at < 400 && f.from > 50 && (f.side === 'E' || f.side === 'W' ? f.at < 150 : f.to < 150);
const faces = f => (inner(f) ? { base: 1, bay: 13, parapet: 1, floor: () => ({ mat: 'pale', windows: (f.side === 'N' && f.at === 212) || (f.side === 'S' && f.at === 254) || (f.side === 'N' && f.at < 64) || (f.side === 'S' && f.at > 380) || f.side === 'E' || f.side === 'W' ? [[1.8, 11.2]] : [], sill: 2.6, head: 11 }) }
  : f.side === 'S' ? { bay: 21.6, floor: store, parapet: 4, bands: LEDGE, piers: [{ mat: 'pale', width: 2.6, out: 0.6, z0: 18.8, z1: TOP - 1.4 }], dentils: { mat: 'stone', step: 3.6, width: 1.5, out: 2, z0: TOP - 3, z1: TOP - 1.4 } }
  : f.side === 'E' ? { bay: 18, floor: () => ({ mat: 'brick', windows: [], sill: 3, head: 9 }) } : { bay: 18, floor: mill, parapet: 3 });

export default study({
  id: 'may-company', name: 'May Company Building', address: '158 Euclid Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, decks: COURTS, faces, core, rooms,
  homes: [{ levels: [2, 3, 4, 5, 6, 7, 8], strips }],
  ground: {
    rooms: [
      room('Public Square restaurant', [1.3, 1.3, 64, 29], ['N', 46]), room('West shop', [64, 1.3, 86, 29], ['N', 74]), room('Lobby', [86, 1.3, 109, 29], ['N', 94, 6]), room('Market', [109, 1.3, 193.7, 29], ['N', 150]),
      room('Mail and parcels', nook.sw, ['S', 48]), room('Fitness room', [65.3, 34.5, 142.7, 62.4], ['S', 100]), room('Community lounge', nook.se, ['S', 158]),
      room('Indoor parking', [33.5, 63, 173.5, 212], ['W', 130, 16]), room('Bike room', nook.bandS, ['N', 130]), room('Storage lockers', nook.bandN, ['S', 100]), room('Indoor parking', [33.5, 254, 173.5, 384], ['W', 310, 16]),
      room('Storage lockers', nook.east, ['W', 180]), room('Building services', nook.east2, ['W', 310]), room('Laundry', [43, 384, 96, 415.5], ['N', 60]), room('Waste room', [96, 384, 173.5, 415.5], ['N', 130]),
      room('Prospect Avenue shop', [1.3, 421, 90, 448.7], ['S', 40]), room('Rear lobby', [90, 421, 110, 448.7], ['S', 97, 6]), room('Prospect Avenue market', [110, 421, 193.7, 448.7], ['S', 150]),
    ],
    strips: [strip('S', 1.3, 1.3, 64, 29, [true, false]), strip('S', 109, 1.3, 193.7, 29), strip('N', 1.3, 421, 90, 448.7, [true, false]), strip('N', 110, 421, 193.7, 448.7)],
    flex: Array.from({ length: 12 }, (_, i) => ['W', 1.3, 34.5 + i * 31.75, 28, 34.5 + (i + 1) * 31.75, i % 2 ? 'b1' : 'sh']),
  },
  columns: grid([30, 130, 170], [15]).concat(grid([60, 100, 148], [100, 150, 290, 340])), door: 97.5, doorWidth: 14, units: [[30, 20], [160, 20], [20, 200], [160, 300], [60, 420]], streets: ['S', 'N'], view: [-0.7, 0.6, 0.9],
  extra: bins => {                                   // the name plate with the clock
    bins.pale.push([64, -1, 131, 2, TOP + 4, TOP + 14], [88, -1, 107, 2, TOP + 14, TOP + 23]); bins.stone.push([62.6, -1.6, 132.4, 2.4, TOP + 14, TOP + 15.2], [87, -1.6, 108, 2.4, TOP + 23, TOP + 24.4], [94, -1.5, 101, -0.9, TOP + 15.4, TOP + 22.4]);
    bins.frame.push([97.2, -1.8, 97.7, -1.4, TOP + 18.8, TOP + 21.8], [97.2, -1.8, 99.6, -1.4, TOP + 18.6, TOP + 19.1]);
  },
  colors: { brick: 0x7a4637, pale: 0xeceae4, stone: 0xdedbd2 }, sf: 545800, price: 11600000,
  pictures: [['assets/buildings/may-company.jpg', 720, 540, COMMONS('May Company Building Cleveland April 2023.jpg', 'Percival Kestreltail', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/')]],
  notes: `
<h3>This building is taken</h3>
<p>Bedrock <a href="https://www.freshwatercleveland.com/features/TheMay102220.aspx">reopened it in 2020 as The May</a>, with 307 apartments, shops and an open-air atrium cut into it. This page is an independent study of the empty shell and is not connected to its owner.</p>
<h3>What is real in the model</h3>
<p>The outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. The page studies its main block as a rectangle of 195 by 450 feet with eight floors. The rear corner toward the west is drawn as a plain volume in the parcel view. The white front follows a photo.</p>
<p>The study cuts two light courts above the ground floor. Their size and place are a guess and do not copy the real atrium. The core, corridors, homes, shops, parking and floor heights are estimated. The area, about 545,800 SF, leaves the courts out.</p>
<h3>Its costs</h3>
<p>Purchase: $11,600,000, the sale price recorded for the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>, which gives no date in the data used here. The same survey values the finished building at $37,970,200. The real project also received a <a href="https://www.freshwatercleveland.com/features/TheMay102220.aspx">$25 million state historic credit</a>. This page caps that credit at $5 million.</p>`,
});
