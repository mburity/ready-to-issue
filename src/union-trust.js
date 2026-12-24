import { designs, glassRoof, room, strip, grid } from './study.js';

// Union Trust Building, 1924. Outline, floors and height come from public sources; the inside is a study.
// The real corner on Euclid Avenue is cut at an angle of about 20 degrees; here it is straight, with the same floor area.
const W = 385, D = 288, FLOORS = 21, LEVELS = [0.5, ...Array.from({ length: FLOORS - 1 }, (_, i) => 24 + i * 13)], TOP = 24 + (FLOORS - 1) * 13;
const C1 = [57, 58, 111, 228], C2 = [170, 192, 307, 242];
const blocks = [[0, 0, 178, 58], [0, 58, 57, 228], [111, 58, 170, 242], [170, 58, 178, 160], [170, 160, W, 192], [307, 192, W, 242], [0, 228, 111, 242], [0, 242, W, D]];
const north = [1.3, 128.7, 256.2, 383.7];
const strips = [
  strip('S', 1.3, 1.3, 176.7, 27, [true, true]), strip('W', 1.3, 32.5, 27, 254.2), strip('E', 145.3, 32.5, 176.7, 160), strip('S', 178, 161.3, 383.7, 185.3, [false, true]),
  ...[0, 1, 2].map(i => strip('N', north[i], 259.7, north[i + 1], 286.7, [i === 0, false])),
  strip('E', 32.5, 58, 55.7, 228), strip('W', 112.3, 58, 139.8, 228), strip('N', 57, 32.5, 111, 56.7), strip('S', 57, 229.3, 111, 254.2),
], around = [strip('E', 145.3, 190.7, 168.7, 243.3), strip('W', 308.3, 190.7, 334, 243.3)];
const core = [
  room('Stair 1', [32.5, 32.5, 44.5, 58], ['S', 37]), room('Elevators', [111, 32.5, 139.8, 44.5], 'S'), room('Shafts', [44.5, 32.5, 57, 58]), room('Stair 2', [111, 44.5, 139.8, 58], ['E', 50]),
  room('Stair 3', [32.5, 242, 57, 254.2], ['N', 36]), room('Elevators', [170, 243.3, 210, 254.2], 'N'), room('Stair 4', [210, 243.3, 234, 254.2], ['N', 214]), room('Shafts', [234, 243.3, 250, 254.2]),
  room('Elevators', [339.5, 190.7, 351.5, 230.7], 'W'), room('Stair 5', [339.5, 230.7, 364, 242.7], ['W', 235]), room('Shafts', [351.5, 190.7, 364, 230.7]),
];
const inner = [145.3, 160, 178, 185.3], east = [364, 190.7, 383.7, 254.2], back = [339.5, 242.7, 364, 254.2], bandA = [145.3, 243.3, 170, 254.2], nookA = [32.5, 228, 57, 242], nookB = [111, 228, 139.8, 254.2];
const rooms = () => [
  room('Storage lockers', inner, ['N', 160]), room('Storage lockers', [[364, 190.7], [383.7, 190.7], [383.7, 254.2], [339.5, 254.2], [339.5, 242.7], [364, 242.7]], ['N', 350]), room('Storage lockers', bandA, ['N', 156]),
  room('Storage lockers', [250, 243.3, 334, 254.2], ['N', 268]), room('Shafts', nookA), room('Storage lockers', nookB, ['E', 236]),
];

// A stone base with giant piers over three floors, a plain middle with single windows, and tall bays under the cornice.
const grand = i => (i === 0 ? { mat: 'stone', windows: [[2.6, 10.2]], sill: 2.4, head: 19.5, arch: 3 } : i < 3 ? { mat: 'stone', windows: [[2.6, 10.2]], sill: 1.6, head: i === 2 ? 11 : 11.6 }
  : i < 17 ? { mat: 'pale', windows: [[1.8, 5], [7.8, 11]], sill: 3, head: 9 } : { mat: 'pale', windows: [[2.4, 6], [6.8, 10.4]], sill: 1.4, head: i === 20 ? 10.4 : 11.8, ...(i === 20 && { arch: 1.8 }) });
const BANDS = [[LEVELS[1] - 2, 1.6], [LEVELS[3] - 1.4, 1.5], [LEVELS[17] - 1.2, 0.9], [TOP - 1.4, 3.2]].map(([z, out]) => ({ mat: 'stone', out, z0: z, z1: z + (out > 3 ? 2.6 : 1.4) }));
const dents = { mat: 'stone', step: 3.2, width: 1.4, out: 2.4, z0: TOP - 2.8, z1: TOP - 1.4 };
const faces = f => {
  const inC = ([x0, y0, x1, y1]) => (f.side === 'E' || f.side === 'W' ? (f.at === x0 || f.at === x1) && f.from >= y0 - 1 && f.to <= y1 + 1 : (f.at === y0 || f.at === y1) && f.from >= x0 - 2 && f.to <= x1 + 2);
  if (inC(C1) || inC(C2)) return { base: 1, bay: 12.8, parapet: 2, floor: () => ({ mat: 'pale', windows: f.side === 'N' && f.at === C2[1] ? [] : f.side === 'S' && f.at === C2[3] ? [] : [[1.6, 5.4], [7.4, 11.2]], sill: 2.8, head: 9.4 }) };
  if (f.side === 'E' && f.at === W) return { bay: 12.8, parapet: 3, floor: () => ({ mat: 'pale', windows: [], sill: 2.8, head: 9.4 }), bands: BANDS.slice(3) };
  return { bay: 12.8, parapet: 4, floor: grand, bands: BANDS, piers: [{ mat: 'stone', width: 3, out: 1.2, z0: LEVELS[1], z1: LEVELS[3] - 1.4 }, { mat: 'pale', width: 2.6, out: 0.7, z0: LEVELS[17], z1: TOP - 2.8 }], dentils: dents };
};

const base = {
  id: 'union-trust', name: 'Union Trust Building', address: '925 Euclid Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, decks: [C1, C2], faces, core, rooms,
  ground: {
    rooms: [
      room('Euclid restaurant', [1.3, 1.3, 75, 27], ['N', 50]), room('Lobby', [75, 1.3, 103, 27], ['N', 85, 8]), room('Euclid shop', [103, 1.3, 176.7, 27], ['N', 130]), room('East 9th shop', [1.3, 32.5, 27, 143], ['E', 90]), room('East 9th restaurant', [1.3, 143, 27, 254.2], ['E', 200]),
      room('Banking hall market', [[57, 32.5], [111, 32.5], [111, 58], [139.8, 58], [139.8, 228], [111, 228], [111, 254.2], [57, 254.2], [57, 242], [32.5, 242], [32.5, 58], [57, 58]], ['S', 80, 10], ['E', 140, 10], ['N', 80, 10]),
      room('Terrace shop', [145.3, 32.5, 176.7, 96], ['W', 60]), room('Terrace restaurant', [145.3, 96, 176.7, 160], ['W', 130]), room('Fitness room', [178, 161.3, 260, 185.3], ['N', 220]), room('Laundry', [260, 161.3, 330, 185.3], ['N', 290]), room('Building services', [330, 161.3, 383.7, 185.3], ['N', 334]),
      room('Administration', inner, ['N', 160]), room('Indoor parking', [145.3, 190.7, 334, 243.3], ['S', 230, 16]), room('Storage lockers', nookB, ['E', 236]), room('Storage lockers', [[364, 190.7], [383.7, 190.7], [383.7, 254.2], [339.5, 254.2], [339.5, 242.7], [364, 242.7]], ['N', 350]),
      room('Storage lockers', bandA, ['N', 156]), room('Garage entrance', [250, 243.3, 272, 286.7], ['S', 252, 18]), room('Bike room', [272, 243.3, 334, 254.2], ['N', 300]),
      room('Chester corner shop', [1.3, 259.7, 100, 286.7], ['S', 60]), room('Chester restaurant', [100, 259.7, 200, 286.7], ['S', 150]), room('Chester lobby', [200, 259.7, 226, 286.7], ['S', 210, 6]), room('Chester kiosk', [226, 259.7, 250, 286.7], ['S', 236]), room('Chester shop', [272, 259.7, 330, 286.7], ['S', 300]), room('Waste room', [330, 259.7, 383.7, 286.7], ['S', 350]),
    ],
    strips: [strip('S', 1.3, 1.3, 75, 27, [true, false]), strip('S', 103, 1.3, 176.7, 27, [false, true]), strip('W', 1.3, 32.5, 27, 254.2), strip('E', 145.3, 32.5, 176.7, 160), strip('N', 1.3, 259.7, 100, 286.7, [true, false]), strip('N', 100, 259.7, 200, 286.7), strip('N', 226, 259.7, 250, 286.7), strip('N', 272, 259.7, 330, 286.7)],
  },
  garage: [['N', D, 253, 269]],
  columns: grid([50, 84, 118], [80, 112, 144, 176, 208]).concat(grid([190, 230, 270, 310], [214])), door: 89, doorWidth: 20, units: [[80, 20], [20, 120], [150, 90], [230, 265], [60, 262], [200, 172]], streets: ['S', 'W', 'N'], bulkhead: 'pale',
  trees: [[30, -9], [60, -9], [120, -9], [150, -9], ...[40, 80, 120, 160, 200, 240].map(y => [-10, y])], view: [-0.62, 0.42, 0.9],
  colors: { brick: 0xa89f92, stone: 0xcdc6b8, pale: 0xc2bbad }, sf: 1450000, price: 20205200,
  cost: 'The last owner planned nearly $500 million in total for about 870 homes, a hotel and shops.',
  pictures: [['assets/buildings/union-trust-study.jpg', 1440, 1080, '3D study made for this site. No open photo of the building was found.']],
  notes: `
<h3>This building may be sold soon</h3>
<p>It is in foreclosure and under a court receiver. In December 2026 the court <a href="https://neo-trans.blog/2026/12/17/outcome-for-925-euclid-delayed-again/">gave the owner until January 29, 2027</a> to close new financing, with a plan for a data center, apartments, offices and a hotel. If that fails, an auction is expected in late March 2027. This page is an independent study and is not connected to the owner or the receiver.</p>
<h3>What is real in the model</h3>
<p>From the <a href="https://neo-trans.blog/2026/03/20/925-euclid-heads-to-sale-offering/">sale news</a>: 1.45 million SF and 21 floors, built in 1924. The outline and the two light courts come from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. The real corner on Euclid Avenue is cut at an angle; the model makes it straight with about the same floor area, so the lot line does not follow it there.</p>
<p>The <a href="https://case.edu/ech/articles/h/huntington-building">L-shaped banking hall</a>, three floors high, is shown as a one-story market of a similar shape. Part of the building had 14 floors until 1961; the model gives every part 21. No open photo was found, so the windows and materials are an estimate, like the core, corridors, homes and shops.</p>
<h3>Its costs</h3>
<p>Purchase: $20,205,200, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. There is no asking price. The debt on the building, $40.1 million with unpaid taxes, is higher than that. The building is on the National Register, so the historic credits start turned on.</p>`,
};
const levels = Array.from({ length: FLOORS - 1 }, (_, i) => i + 2);
export default designs(base, [
  { key: 'yards', name: 'Two courtyards', note: 'The two light courts of the building become gardens on the roof of the ground floor.', gardens: [[...C1, 2], [...C2, 2]], homes: [{ levels, strips: [...strips, ...around] }] },
  { key: 'winter', name: 'Winter gardens', note: 'The same two courts under glass roofs. With 21 floors, the lowest homes on them get little daylight.', extra: bins => [C1, C2].forEach(c => glassRoof(bins, c, TOP)), homes: [{ levels, strips: [...strips, ...around] }] },
  { key: 'one', name: 'One courtyard', note: 'Only the west court becomes a garden. No homes look into the east court, so its two ends hold storage lockers.', gardens: [[...C1, 2]], homes: [{ levels, strips }], rooms: () => [...rooms(), room('Storage lockers', [145.3, 190.7, 168.7, 243.3], ['W', 220]), room('Storage lockers', [308.3, 190.7, 334, 243.3], ['E', 220])] },
]);
