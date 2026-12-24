import { study, room, strip, grid, COMMONS } from './study.js';

// Landmark Office Towers, 1930. A full block up to level 9; above it three wings around two light courts that open to Huron Road.
// Outline, floors and floor areas come from public sources; the inside is a study.
const W = 390, D = 244, FLOORS = 18, BASE = 9, LEVELS = [0.5, ...Array.from({ length: FLOORS - 1 }, (_, i) => 20 + i * 13)], TOP = 20 + (FLOORS - 1) * 13;
const C1 = [83, 79, 153.5, D], C2 = [236.5, 79, 307, D];
const blocks = [[0, 0, W, C1[1]], [0, C1[1], C1[0], D], [C1[2], C1[1], C2[0], D], [C2[2], C1[1], W, D]], low = { levels: BASE, blocks: [C1, C2] };
const levels = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

// Homes: 27 ft along the streets, then a corridor; the middle of each wing is 15 ft wide and has the stairs, elevators and shared rooms.
const S = 28.3, N = 215.7, END = 242.7, thirds = [1.3, 130.4, 259.6, 388.7], ends = i => [i === 0, i === 2];
const south = [0, 1, 2].map(i => strip('S', thirds[i], 1.3, thirds[i + 1], S, ends(i))), sides = [strip('W', 1.3, 33.8, S, 210.2), strip('E', 361.7, 33.8, 388.7, 210.2)];
const lower = [...south, ...sides, ...[0, 1, 2].map(i => strip('N', thirds[i], N, thirds[i + 1], END, ends(i)))];
const upper = [...south, ...sides, strip('N', 83, 50.7, 153.5, 77.7), strip('N', 236.5, 50.7, 307, 77.7), strip('E', 54.7, 79, 81.7, 210.2), strip('W', 154.8, 79, 181.8, 210.2), strip('E', 208.2, 79, 235.2, 210.2), strip('W', 308.3, 79, 335.3, 210.2),
  strip('N', 1.3, N, 81.7, END, [true, true]), strip('N', 154.8, N, 235.2, END, [true, true]), strip('N', 308.3, N, 388.7, END, [true, true])];

const wings = [[33.8, 49.2], [187.3, 202.7], [340.8, 356.2]];
const core = wings.flatMap(([a, b], i) => [
  room(`Stair ${2 * i + 1}`, [a, 50.7, b, 70.7], ['W', 58]), room('Elevators', [a, 70.7, b, 118.7], 'E'), room('Shafts', [a, 118.7, b, 128.7]), room(`Stair ${2 * i + 2}`, [a, 190.2, b, 210.2], ['W', 198]),
]);
const band = [[33.8, 33.8, 181.8, 45.2], [208.2, 33.8, 356.2, 45.2], [187.3, 33.8, 202.7, 45.2]], middle = wings.map(([a, b]) => [a, 128.7, b, 190.2]);
const nooks = [[54.7, 50.7, 83, 79], [153.5, 50.7, 181.8, 79], [208.2, 50.7, 236.5, 79], [307, 50.7, 335.3, 79]], halls = [[54.7, 50.7, 181.8, 210.2], [208.2, 50.7, 335.3, 210.2]];
const shared = { 2: 'Fitness room', 3: 'Community lounge', 10: 'Fitness room' };
const rooms = level => [
  room('Storage lockers', band[0], ['N', 100]), room('Storage lockers', band[1], ['N', 280]), room('Storage lockers', band[2], ['N', 193]),
  ...middle.map((r, i) => room((level + i) % 3 ? 'Storage lockers' : 'Laundry', r, ['E', 160])),
  ...(level <= BASE ? [room('Indoor parking', halls[0], ['W', 120, 20]), room(shared[level] ?? 'Indoor parking', halls[1], ['W', 120, 20])]
    : nooks.map((r, i) => room(level === BASE + 1 && i < 2 ? 'Community lounge' : 'Storage lockers', r, ['S', r[0] + 12]))),
];

const stripes = i => (i ? { mat: 'pale', windows: [[1.7, 5.5], [7.4, 11.2]], sill: 2.8, head: 9.4 } : { mat: 'stone', windows: [[1.7, 11.2]], sill: 2, head: 15.5 });
const STEP = [{ mat: 'stone', out: 0.9, z0: LEVELS[1] - 1.6, z1: LEVELS[1] - 0.2 }, { mat: 'stone', out: 0.8, z0: LEVELS[3] - 1, z1: LEVELS[3] }], CROWN = z => ({ mat: 'stone', out: 1, z0: z - 1.4, z1: z + 0.8 });
const faces = f => {
  const top = f.upto ? LEVELS[BASE] : TOP, court = !f.upto && (f.at === C1[1] || (f.side === 'E' && f.at < W) || (f.side === 'W' && f.at > 0));
  if (court) return { base: BASE, bay: 12.9, parapet: 3, bands: [CROWN(TOP)], floor: () => ({ mat: 'pale', windows: [[1.7, 5.5], [7.4, 11.2]], sill: 2.8, head: 9.4 }) };
  return { bay: 12.9, parapet: 4, floor: stripes, bands: [...(f.base ? [] : STEP), CROWN(top)], piers: [{ mat: 'pale', width: 1.9, out: 0.9, z0: f.base ? LEVELS[BASE] : LEVELS[1], z1: top + 3 }] };
};

export default study({
  id: 'landmark', name: 'Landmark Office Towers', address: '101 W Prospect Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, low, faces, core, rooms,
  homes: [{ levels: levels(2, BASE), strips: lower }, { levels: levels(BASE + 1, FLOORS), strips: upper }],
  ground: {
    rooms: [
      room('Prospect shop', [1.3, 1.3, 90, S], ['N', 60]), room('Prospect restaurant', [90, 1.3, 180, S], ['N', 130]), room('Lobby', [180, 1.3, 210, S], ['N', 191, 8]), room('Prospect market', [210, 1.3, 300, S], ['N', 250]), room('Corner shop', [300, 1.3, 388.7, S], ['N', 330]),
      room('West 2nd shop', [1.3, 33.8, S, 122], ['E', 80]), room('West 2nd restaurant', [1.3, 122, S, 210.2], ['E', 160]), room('Ontario shop', [361.7, 33.8, 388.7, 122], ['W', 80]), room('Ontario restaurant', [361.7, 122, 388.7, 210.2], ['W', 160]),
      room('Huron shop', [1.3, N, 90, END], ['S', 60]), room('Huron market', [90, N, 180, END], ['S', 130]), room('Huron lobby', [180, N, 210, END], ['S', 191, 8]), room('Building services', [210, N, 270, END], ['S', 240]), room('Waste room', [270, N, 310, END], ['S', 290]), room('Huron corner shop', [310, N, 388.7, END], ['S', 345]),
      room('Mail and parcels', band[0], ['N', 100]), room('Storage lockers', band[1], ['N', 280]), room('Mail and parcels', band[2], ['N', 193]), ...middle.map(r => room('Storage lockers', r, ['E', 160])),
      room('Food market', halls[0], ['W', 120, 12]), room('Bike room', [208.2, 50.7, 335.3, 74], ['W', 60]), room('Indoor parking', [208.2, 74, 335.3, 210.2], ['W', 130, 20]),
    ],
    strips: [strip('S', 1.3, 1.3, 90, S, [true, false]), strip('S', 90, 1.3, 180, S), strip('S', 210, 1.3, 300, S), strip('S', 300, 1.3, 388.7, S, [false, true]), ...sides, strip('N', 1.3, N, 90, END, [true, false]), strip('N', 90, N, 180, END), strip('N', 310, N, 388.7, END, [false, true])],
  },
  columns: grid([75, 96.5, 118, 139.5, 161, 229, 250.5, 272, 293.5, 315], [80, 105, 130, 155, 180]), door: 195, doorWidth: 20, units: [[60, 30], [100, 36], [270, 36], [310, 30], [20, 150], [215, 150], [365, 150]], streets: ['S', 'E', 'W', 'N'], bulkhead: 'pale',
  trees: [[30, -9], [70, -9], [110, -9], [150, -9], [240, -9], [280, -9], [320, -9], [360, -9]], view: [0.62, 0.42, 0.9],
  extra: bins => { for (const [a, b] of wings) { bins.pale.push([a - 12, 34, b + 12, 74, TOP - 0.2, TOP + 18]); bins.stone.push([a - 12.6, 33.4, b + 12.6, 74.6, TOP + 18, TOP + 19]); } },   // the two mechanical floors
  colors: { brick: 0x99938a, stone: 0xb5afa4, pale: 0xaaa49a }, sf: 1364000, price: 38000000,
  cost: 'No cost has been published for turning this building into homes.',
  pictures: [['assets/buildings/landmark.jpg', 720, 540, COMMONS('Landmark Office Towers Complex - Sherwin Williams.png', 'Cards84664', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/')]],
  notes: `
<h3>This building is for sale</h3>
<p>Sherwin-Williams moved out, the building is <a href="https://neo-trans.blog/2026/11/25/downtowns-3rd-largest-building-for-sale/">vacant and for sale</a>, and the <a href="https://www.cushmanwakefield.com/en/united-states/properties/for-sale/office/oh/cleveland/101-prospect-avenue/landmark-towers---101-prospect-avenue-s">listing</a> gives no price. This page is an independent study and is not connected to the seller.</p>
<h3>What is real in the model</h3>
<p>From the listing: 1,364,000 SF, 18 floors, floors of 65,400 to 82,800 SF and parking inside. The outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, simplified to a rectangle without the cut corners and setbacks. The windows follow a photo.</p>
<p>The building has deep recesses on its Huron Road side. Their size, and the level where they start, are a guess based on the floor areas. The core, corridors, homes, shops and floor heights are estimated.</p>
<h3>Homes around parking</h3>
<p>The seller's brochure suggests parking up to level 9, a hotel, offices and 333 homes above. This study uses the whole building for homes instead: they follow the street walls up to level 9, with parking in the dark middle, and also face the light courts above. The ramps are not drawn.</p>
<h3>The parcel is not drawn</h3>
<p>The building shares stacked parcels with the Tower City complex, so the Parcel view shows its surroundings without a lot line.</p>
<h3>Its costs</h3>
<p>Purchase: $38 million, the <a href="https://neo-trans.blog/2026/11/25/downtowns-3rd-largest-building-for-sale/">price paid in 2023</a>. The building is on the National Register, so the historic credits start turned on.</p>`,
});
