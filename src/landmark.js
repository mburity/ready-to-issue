import { designs, room, strip, grid, COMMONS } from './study.js';

// Landmark Office Towers, 1930. A full block up to level 9; above it three wings around two light courts that open to Huron Road.
// Outline, floors and floor areas come from public sources; the inside is a study.
const W = 390, D = 244, FLOORS = 18, BASE = 9, LEVELS = [0.5, ...Array.from({ length: FLOORS - 1 }, (_, i) => 20 + i * 13)], TOP = 20 + (FLOORS - 1) * 13;
const C1 = [83, 79, 153.5, D], C2 = [236.5, 79, 307, D];
const blocks = [[0, 0, W, C1[1]], [0, C1[1], C1[0], D], [C1[2], C1[1], C2[0], D], [C2[2], C1[1], W, D]];
const low = base => ({ low: { levels: base, blocks: [C1, C2] }, gardens: [C1, C2].map(([a, b, c, d]) => [a, b, c, d, base + 1]) });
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
// Cars come in from Huron Road, on the assumed place of the entrance, and climb a ramp in each hall.
const parking = halls.flatMap(([x0, , x1], i) => (i ? [room('Indoor parking', [x0, 50.7, 309, 210.2], ['W', 120, 5]), room('Ramp', [309, 50.7, x1, 210.2], ['N', 311, 20])] : [room('Ramp', [x0, 50.7, 81, 210.2], ['N', 57, 20]), room('Indoor parking', [81, 50.7, x1, 210.2], ['E', 120, 5])]));
const lockers = middle.map(r => room('Storage lockers', r, ['E', 160])), closets = nooks.map(r => room('Storage lockers', r, ['S', r[0] + 12]));
const bands = [room('Storage lockers', band[0], ['N', 100]), room('Storage lockers', band[1], ['N', 280]), room('Storage lockers', band[2], ['N', 193])];
const stripes = i => (i ? { mat: 'pale', windows: [[1.7, 5.5], [7.4, 11.2]], sill: 2.8, head: 9.4 } : { mat: 'stone', windows: [[1.7, 11.2]], sill: 2, head: 15.5 });
const STEP = [{ mat: 'stone', out: 0.9, z0: LEVELS[1] - 1.6, z1: LEVELS[1] - 0.2 }, { mat: 'stone', out: 0.8, z0: LEVELS[3] - 1, z1: LEVELS[3] }], CROWN = z => ({ mat: 'stone', out: 1, z0: z - 1.4, z1: z + 0.8 });
const faces = BASE => f => {
  const top = f.upto ? LEVELS[BASE] : TOP, court = !f.upto && (f.at === C1[1] || (f.side === 'E' && f.at < W) || (f.side === 'W' && f.at > 0));
  if (court) return { base: BASE, bay: 12.9, parapet: 3, bands: [CROWN(TOP)], floor: () => ({ mat: 'pale', windows: [[1.7, 5.5], [7.4, 11.2]], sill: 2.8, head: 9.4 }) };
  return { bay: 12.9, parapet: 4, floor: stripes, bands: [...(f.base ? [] : STEP), CROWN(top)], piers: [{ mat: 'pale', width: 1.9, out: 0.9, z0: f.base ? LEVELS[BASE] : LEVELS[1], z1: top + 3 }] };
};

const base = {
  id: 'landmark', name: 'Landmark Office Towers', address: '101 W Prospect Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, core,
  ground: {
    rooms: [
      room('Prospect shop', [1.3, 1.3, 90, S], ['N', 60]), room('Prospect restaurant', [90, 1.3, 180, S], ['N', 130]), room('Lobby', [180, 1.3, 210, S], ['N', 191, 8]), room('Prospect market', [210, 1.3, 300, S], ['N', 250]), room('Corner shop', [300, 1.3, 388.7, S], ['N', 330]),
      room('West 2nd shop', [1.3, 33.8, S, 122], ['E', 80]), room('West 2nd restaurant', [1.3, 122, S, 210.2], ['E', 160]), room('Ontario shop', [361.7, 33.8, 388.7, 122], ['W', 80]), room('Ontario restaurant', [361.7, 122, 388.7, 210.2], ['W', 160]),
      room('Huron shop', [1.3, N, 54.7, END], ['S', 40]), room('Garage entrance', [54.7, 210.2, 81, END], ['S', 57, 20]), room('Huron market', [81, N, 180, END], ['S', 130]), room('Huron lobby', [180, N, 210, END], ['S', 191, 8]), room('Building services', [210, N, 260, END], ['S', 240]), room('Waste room', [260, N, 309, END], ['S', 290]), room('Garage entrance', [309, 210.2, 335.3, END], ['S', 311, 20]), room('Huron corner shop', [335.3, N, 388.7, END], ['S', 345]),
      room('Storage lockers', band[0], ['N', 100]), room('Storage lockers', band[1], ['N', 280]), room('Storage', band[2], ['N', 193]), ...lockers,
      room('Ramp', [54.7, 80, 81, 210.2], ['N', 57, 20]), room('Food market', [81, 50.7, 181.8, 210.2], ['E', 120, 12]), room('Administration', [54.7, 50.7, 81, 80], ['W', 62]),
      room('Laundry', [208.2, 50.7, 240, 80], ['W', 62]), room('Fitness room', [240, 50.7, 290, 80], ['S', 260]), room('Bike room', [290, 50.7, 335.3, 80], ['E', 62]), room('Indoor parking', [208.2, 80, 309, 210.2], ['W', 130, 5]), room('Ramp', [309, 80, 335.3, 210.2], ['N', 311, 20]),
    ],
    strips: [strip('S', 1.3, 1.3, 90, S, [true, false]), strip('S', 90, 1.3, 180, S), strip('S', 210, 1.3, 300, S), strip('S', 300, 1.3, 388.7, S, [false, true]), ...sides, strip('N', 1.3, N, 54.7, END, [true, false]), strip('N', 81, N, 180, END), strip('N', 335.3, N, 388.7, END, [false, true])],
  },
  garage: [['N', D, 59, 77], ['N', D, 313, 331]],
  columns: grid([96.5, 118, 139.5, 161, 229, 250.5, 272, 293.5], [80, 105, 130, 155, 180]), door: 195, doorWidth: 20, units: [[80, 54], [130, 54], [250, 54], [290, 54], [20, 150], [215, 150], [365, 150]], streets: ['S', 'E', 'W', 'N'], bulkhead: 'pale',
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
<p>The seller's brochure suggests parking up to level 9, a hotel, offices and 333 homes above. This study uses the whole building for homes instead: they follow the street walls up to level 9, with parking in the dark middle, and also face the light courts above.</p>
<p>Cars enter from Huron Road through two garage doors and climb a ramp in each parking hall. The listing counts about 205 spaces on four levels but does not say where the entrance is, so its place here is an assumption. The ramps are sized for the study, at a slope of about 14%.</p>
<h3>The design options</h3>
<p>The atrium is about 11 feet wide and 9 floors deep. As a rule of thumb, daylight is useful down to two or three times the width of a well, which here is two or three floors. Below that, the galleries would still need electric light.</p>
<h3>The parcel is not drawn</h3>
<p>The building shares stacked parcels with the Tower City complex, so the Parcel view shows its surroundings without a lot line.</p>
<h3>Its costs</h3>
<p>Purchase: $38 million, the <a href="https://neo-trans.blog/2026/11/25/downtowns-3rd-largest-building-for-sale/">price paid in 2023</a>. The building is on the National Register, so the historic credits start turned on.</p>`,
};
const today = { ...low(BASE), faces: faces(BASE) }, upperRooms = level => [...bands, ...lockers, ...(level <= BASE ? parking : closets)];
// One corridor on the Prospect Avenue side: homes 35 feet deep on both sides of it.
const side = 36.7, hall = 42.2, deepSouth = south.map(s => ({ ...s, y1: side })), streets = sides.map(s => ({ ...s, y0: hall }));
const deepLower = [...deepSouth, ...streets, ...lower.slice(5)], deepUpper = [...deepSouth, ...streets, strip('N', 83, hall, 153.5, 77.7), strip('N', 236.5, hall, 307, 77.7), ...upper.slice(7)];
const taller = r => ({ ...r, pts: r.pts.map(([x, y]) => [x, y === 50.7 ? hall : y]) });
const WELLS = [[62, 33.8, 174.5, 45.2, BASE + 1], [215.5, 33.8, 328, 45.2, BASE + 1]];
export default designs(base, [
  { key: 'cut', name: 'Deeper courtyards', note: 'The two light courts go down from level 10 to level 4, with gardens at the bottom, so six more floors have homes on them. Parking stays on the ground and levels 2 and 3.',
    ...low(3), faces: faces(3), homes: [{ levels: levels(2, 3), strips: lower }, { levels: levels(4, FLOORS), strips: upper }], rooms: level => [...bands, ...lockers, ...(level <= 3 ? parking : closets)] },
  { key: 'today', name: 'Current courts', note: 'The light courts stop at level 9, as today, with a garden on that roof. Parking fills the dark middle below.',
    ...today, homes: [{ levels: levels(2, BASE), strips: lower }, { levels: levels(BASE + 1, FLOORS), strips: upper }], rooms: upperRooms },
  { key: 'atrium', name: 'Atrium', note: 'From level 10 up, the storage band on Prospect Avenue opens to a glass roof, and its corridors become galleries with railings. Useful daylight reaches about the top two or three floors.',
    ...today, atria: WELLS, homes: [{ levels: levels(2, BASE), strips: lower }, { levels: levels(BASE + 1, FLOORS), strips: upper }], rooms: level => (level <= BASE ? upperRooms(level)
      : [room('Storage lockers', [33.8, 33.8, 62, 45.2], ['N', 40]), room('Storage lockers', [174.5, 33.8, 181.8, 45.2], ['N', 176]), bands[2], room('Storage lockers', [208.2, 33.8, 215.5, 45.2], ['N', 210]), room('Storage lockers', [328, 33.8, 356.2, 45.2], ['N', 340]), ...lockers, ...closets]) },
  { key: 'deep', name: 'Single corridor', note: 'On the Prospect Avenue side, a single corridor replaces the two around the storage band, and the homes grow from 27 to 35 feet deep.',
    ...today, homes: [{ levels: levels(2, BASE), strips: deepLower }, { levels: levels(BASE + 1, FLOORS), strips: deepUpper }],
    rooms: level => [...lockers, ...wings.map(([a, b]) => room('Storage', [a, hall, b, 50.7], ['S', a + 6])), ...(level <= BASE ? parking : closets).map(taller)] },
]);
