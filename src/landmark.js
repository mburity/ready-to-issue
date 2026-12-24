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
      room('Huron shop', [1.3, N, 54.7, END], ['S', 40]), room('Garage entrance', [54.7, 210.2, 81, END], ['S', 57, 20]), room('Huron market', [81, N, 180, END], ['S', 130]), room('Huron lobby', [180, N, 210, END], ['S', 191, 8]), room('Huron restaurant', [210, N, 270, END], ['S', 240]), room('Waste room', [270, N, 309, END], ['S', 290]), room('Garage entrance', [309, 210.2, 335.3, END], ['S', 311, 20]), room('Huron corner shop', [335.3, N, 388.7, END], ['S', 345]),
      room('Storage lockers', band[0], ['N', 100]), room('Storage lockers', band[1], ['N', 280]), room('Storage', band[2], ['N', 193]), ...lockers,
      room('Ramp', [54.7, 80, 81, 210.2], ['N', 57, 20]), room('Food market', [81, 50.7, 181.8, 210.2], ['E', 120, 12]), room('Administration', [54.7, 50.7, 81, 80], ['W', 62]),
      room('Laundry', [208.2, 50.7, 240, 80], ['W', 62]), room('Fitness room', [240, 50.7, 290, 80], ['S', 260]), room('Bike room', [290, 50.7, 335.3, 80], ['E', 62]), room('Grocery market', [208.2, 80, 309, 180], ['W', 130, 12]), room('Building services', [208.2, 180, 309, 210.2], ['W', 195]), room('Ramp', [309, 80, 335.3, 210.2], ['N', 311, 20]),
    ],
    strips: [strip('S', 1.3, 1.3, 90, S, [true, false]), strip('S', 90, 1.3, 180, S), strip('S', 210, 1.3, 300, S), strip('S', 300, 1.3, 388.7, S, [false, true]), ...sides, strip('N', 1.3, N, 54.7, END, [true, false]), strip('N', 81, N, 180, END), strip('N', 210, N, 270, END), strip('N', 335.3, N, 388.7, END, [false, true])],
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
<p>The seller's brochure suggests parking up to level 9, a hotel, offices and 333 homes above. The design named “Courtyards, as today” is the closest to it: homes follow the street walls up to level 9, with parking in the dark middle, and also face the light courts above.</p>
<p>In that design cars enter from Huron Road through two garage doors and climb a ramp in each parking hall. The listing counts about 205 spaces on four levels but does not say where the entrance is, so its place here is an assumption. The ramps are sized for the study, at a slope of about 14%.</p>
<h3>The mall</h3>
<p>Cars cannot reach every floor of the dark middle without giving a lot of it to ramps. So the Mixed design makes the ground floor to level 4 one shopping mall, with no homes there, and the homes start at level 5. A wide concourse runs from West 2nd Street to Ontario Street, a narrower one follows the shops on Prospect Avenue, and escalators and openings in the floors tie the levels together. The residents keep their own lobby, elevators and shared rooms. The mall gives up the 205 or so parking spaces in the listing.</p>
<p>Leasing it would be the hard part: the mall next door, at Tower City, was <a href="https://thelandcle.org/stories/businesses-open-expand-in-tower-city-ahead-of-holiday-season/">a little over 55% occupied in October 2022</a>. The shops, anchors, food hall, cinemas, escalators and openings are all drawn for this study. Cutting the floors would need a structural engineer, and the cinemas have only the 13 feet of a normal floor.</p>
<h3>The design options</h3>
<p>The other two designs keep shops on the ground floor only and homes from level 2. In the deeper one the courtyards reach the roof of the ground floor, so the dark middle is gone and only a small garage is left on the ground floor. In the other the courtyards stop where they do today, and cars park in the dark middle.</p>
<h3>The parcel is not drawn</h3>
<p>The building shares stacked parcels with the Tower City complex, so the Parcel view shows its surroundings without a lot line.</p>
<h3>Its costs</h3>
<p>Purchase: $38 million, the <a href="https://neo-trans.blog/2026/11/25/downtowns-3rd-largest-building-for-sale/">price paid in 2023</a>. The building is on the National Register, so the historic credits start turned on.</p>`,
};
const today = { ...low(BASE), faces: faces(BASE) }, upperRooms = level => [...bands, ...lockers, ...(level <= BASE ? parking : closets)];
// One corridor on the Prospect Avenue side: homes 35 feet deep on both sides of it.
const side = 36.7, hall = 42.2, deepSouth = south.map(s => ({ ...s, y1: side })), streets = sides.map(s => ({ ...s, y0: hall }));
const deepUpper = [...deepSouth, ...streets, strip('N', 83, hall, 153.5, 77.7), strip('N', 236.5, hall, 307, 77.7), ...upper.slice(7)];
const taller = r => ({ ...r, pts: r.pts.map(([x, y]) => [x, y === 50.7 ? hall : y]) });

const closed = [...lockers, ...wings.map(([a, b]) => room('Storage', [a, hall, b, 50.7], ['S', a + 6])), ...closets.map(taller)];

// The mall, from the ground floor to level 4: a concourse from West 2nd to Ontario Street, links beside the cores to a second one behind the Prospect Avenue shops, and blocks of shops between them.
const MALL = 4, CROSS = [140, 180], BACK = 180, slot = 50.7;
const mallCore = core.map((r, i) => { const wing = Math.floor(i / 4); return /^Shafts/.test(r.name) ? r : { ...r, still: true, doors: [/^Elev/.test(r.name) ? [wing === 2 ? 'W' : 'E'] : [wing === 0 ? 'E' : 'W', i % 4 ? 198 : 58]] }; });
// [x0, y0, x1, y1, first level, last level that is open, escalators?]
const wells = [[70, 153, 104, 167, 1, MALL, true], [116, 152, 172, 168, 1, MALL], [218, 152, 274, 168, 1, MALL], [286, 153, 320, 167, 1, MALL, true]];
const seat = (x, y, along) => { const at = (a, b, c, d) => (along ? [x + a, y + b, x + c, y + d] : [x + b, y + a, x + d, y + c]); return [['wood', ...at(0, 0, 6, 1.8), 1.2, 1.5], ['dark', ...at(0.5, 0.4, 5.5, 1.4), 0, 1.2]]; };
const green = (x, y) => [['white', x - 1.6, y - 1.6, x + 1.6, y + 1.6, 0, 1.4], ['plant', x - 1.3, y - 1.3, x + 1.3, y + 1.3, 1.4, 4.6]];
const kiosk = (x, y) => [['wood', x - 5, y - 3, x + 5, y - 1.6, 0, 3.4], ['wood', x - 5, y + 1.6, x + 5, y + 3, 0, 3.4], ['wood', x - 5, y - 1.6, x - 3.8, y + 1.6, 0, 3.4], ['shelf', x - 3, y - 0.7, x + 3, y + 0.7, 0, 4.4]];
const mid = (CROSS[0] + CROSS[1]) / 2;
const furnished = [...[12, 32, 52, 338, 358, 378].flatMap(x => [green(x, mid - 5), seat(x - 3, mid - 0.9, true), green(x, mid + 5)]), kiosk(195, mid), ...[182, 208].map(x => green(x, mid)),
  ...[62, 86, 110, 134].flatMap(y => [seat(57.2, y - 3, false), green(58.1, y + 6), seat(331, y - 3, false), green(331.9, y + 6)])];
/** The main concourse with the links to the south one and the passages to the Huron Road side; own: the residents take the link east of the middle elevators. */
const concourse = own => {      // upstairs the floor is cut around the openings, each reached by a slit from the north side
  const slits = own ? [] : [...wells].reverse().map(([x0, y0, x1, y1]) => [(x0 + x1) / 2, [x0, y0, x1, y1]]);
  const south = [[49.2, 67], [174, 187.3], ...(own ? [] : [[202.7, 216]]), [323, 340.8]], north = [[335.3, 340.8], [181.8, 187.3], [49.2, 54.7]], [a, b] = CROSS;
  const top = [...north.map(([p, q]) => [q, [[q, b], [q, END], [p, END], [p, b]]]), ...slits.map(([x, [x0, y0, x1, y1]]) => [x, [[x, b], [x, y1], [x1, y1], [x1, y0], [x0, y0], [x0, y1], [x, y1], [x, b]]])].sort((p, q) => q[0] - p[0]).flatMap(p => p[1]);
  return { ...room('Mall concourse', [[1.3, a], ...south.flatMap(([p, q]) => [[p, a], [p, slot], [q, slot], [q, a]]), [388.7, a], [388.7, b], ...top, [1.3, b]]), bare: true, fit: furnished };
};
const links = own => [['N', 49.6, 17], ['N', 174.4, 12.5], ...(own ? [] : [['N', 203.1, 12.5]]), ['N', 323.4, 17]];
const plants = xs => xs.flatMap(x => [seat(x, 41.3, true), green(x + 11, 42.2)]);
const inner = (x0, x1, n, y0, y1, side, names) => Array.from({ length: n }, (_, i) => { const w = (x1 - x0) / n, a = x0 + i * w; return room(names[i % names.length], [a, y0, a + w, y1], [side, a + w / 2 - 5, 10]); });
const row = names => { const at = [1.3, 48, 92, 136, 180, 210, 254, 298, 342, 388.7]; return names.map((n, i) => room(n, [at[i], 1.3, at[i + 1], 33.8], ['N', Math.max(35, (at[i] + at[i + 1]) / 2 - 4), 8])); };
const corners = (west, east) => [room(west[0], [1.3, 33.8, 33.8, 87], ['E', 38, 8]), room(west[1], [1.3, 87, 33.8, 140], ['N', 14, 8]), room(east[0], [356.2, 33.8, 388.7, 87], ['W', 38, 8]), room(east[1], [356.2, 87, 388.7, 140], ['N', 368, 8]), room(west[2], [1.3, 180, 33.8, END], ['S', 14, 8]), room(east[2], [356.2, 180, 388.7, END], ['S', 368, 8])];
const cores = [...wings.flatMap(([a, b], i) => [room(i === 1 ? 'Storage' : 'Building services', [a, 128.7, b, 140], ['N', a + 6]), room('Storage', [a, 180, b, 190.2], ['S', a + 6]), room('Restrooms', [a, 210.2, b, END], [i ? 'W' : 'E', 214, 4])])];
const span = [33.8, slot], shops = ['Mall shop', 'Mall shop', 'Mall restaurant'];
const mallFloor = level => [
  concourse(false), { ...room('Mall concourse', [33.8, span[0], 356.2, span[1]], ...links(false)), fit: plants([70, 100, 130, 160, 222, 252, 282, 312]) },
  ...row(level === 4 ? ['Mall restaurant', 'Mall restaurant', 'Mall shop', 'Mall restaurant', 'Mall shop', 'Mall restaurant', 'Mall shop', 'Mall restaurant', 'Mall restaurant'] : Array(9).fill('Mall shop')), ...corners(Array(3).fill('Mall shop'), Array(3).fill('Mall shop')), ...cores,
  ...inner(67, 174, 3, slot, 95, 'S', ['Mall shop']), ...inner(67, 174, 3, 95, CROSS[0], 'N', level === 3 ? shops : ['Mall shop']),
  ...(level === 4 ? inner(216, 323, 3, slot, CROSS[0], 'N', ['Cinema 1', 'Cinema 2', 'Cinema 3']) : [...inner(216, 323, 3, slot, 95, 'S', ['Mall shop']), ...inner(216, 323, 3, 95, CROSS[0], 'N', ['Mall shop'])]),
  room('Anchor store', [54.7, BACK, 181.8, END], ['S', 112, 16]), room(level === 4 ? 'Food hall' : 'Anchor store', [202.7, BACK, 335.3, END], ['S', 262, 16]),
];
const mallGround = [
  concourse(true), { ...room('Mall concourse', [33.8, span[0], 187.3, span[1]], ...links(true).slice(0, 2)), fit: plants([70, 100, 130, 155]) }, { ...room('Mall concourse', [216, span[0], 356.2, span[1]], links(true)[2]), fit: plants([222, 252, 282, 312]) },
  room('Lobby', [[180, 1.3], [210, 1.3], [210, 33.8], [216, 33.8], [216, 140], [202.7, 140], [202.7, slot], [187.3, slot], [187.3, 33.8], [180, 33.8]], ['W', 38]),
  ...row(['Corner shop', 'Prospect shop', 'Prospect restaurant', 'Prospect shop', null, 'Prospect shop', 'Prospect restaurant', 'Prospect shop', 'Corner shop']).filter(r => r.name), ...corners(['West 2nd shop', 'West 2nd restaurant', 'Huron shop'], ['Ontario shop', 'Ontario restaurant', 'Huron corner shop']), ...cores,
  ...inner(67, 174, 3, slot, 95, 'S', ['Mall shop']), ...inner(67, 174, 3, 95, CROSS[0], 'N', ['Mall shop']), ...inner(250, 323, 2, slot, 95, 'S', ['Mall shop']), ...inner(250, 323, 2, 95, CROSS[0], 'N', ['Mall shop']),
  room('Administration', [216, slot, 250, 68], ['W', 56]), room('Laundry', [216, 68, 250, 92], ['W', 78]), room('Fitness room', [216, 92, 250, 118], ['W', 103]), room('Bike room', [216, 118, 250, 140], ['W', 127]),
  room('Anchor store', [54.7, BACK, 181.8, END], ['S', 112, 16]), room('Anchor market', [202.7, BACK, 262, END], ['S', 226, 12]),
  room('Loading dock', [262, 205, 335.3, END], ['S', 290]), room('Waste room', [262, BACK, 312, 205], ['N', 290]), room('Building services', [312, BACK, 335.3, 205], ['S', 322]),
];

// The deeper courtyards leave no dark floors above, so the few cars stay on the ground floor, right behind the garage door.
const moved = ['Garage entrance', 'Ramp', 'Building services', 'Grocery market', 'Laundry', 'Fitness room', 'Bike room', 'Administration', 'Food market', 'Huron market'];
const compact = [
  ...base.ground.rooms.filter(r => !moved.includes(r.name)), room('Huron market', [54.7, N, 180, END], ['S', 130]), room('Garage entrance', [309, 210.2, 335.3, END], ['S', 311, 20]),
  room('Administration', [54.7, slot, 81, 80], ['W', 62]), room('Laundry', [81, slot, 113, 80], ['S', 95]), room('Fitness room', [113, slot, 160, 80], ['S', 135]), room('Building services', [160, slot, 181.8, 80], ['E', 62]), room('Food market', [54.7, 80, 181.8, 210.2], ['E', 120, 12]),
  room('Grocery market', [208.2, slot, 335.3, 118], ['W', 80, 12]), room('Bike room', [208.2, 118, 230, 210.2], ['W', 160]), room('Indoor parking', [230, 118, 335.3, 210.2], ['N', 311, 20], ['E', 125]),
];
export default designs(base, [
  { key: 'mall', tab: 'mix', name: 'Courtyards above the mall', note: 'A shopping mall fills the ground floor to level 4 and has no homes. The homes start at level 5, around two courtyards that go down to the roof of the mall, with a single corridor on the Prospect Avenue side.',
    ...low(MALL), faces: faces(MALL), core: mallCore, mall: true, atria: wells, homes: [{ levels: levels(MALL + 1, FLOORS), strips: deepUpper }], rooms: level => (level <= MALL ? mallFloor(level) : closed),
    ground: { rooms: mallGround, strips: [] }, garage: [['N', D, 276, 292], ['N', D, 302, 318]], columns: grid([96.5, 139.5, 229, 250.5, 272, 293.5], [72.5, 117.5, 200, 222]) },
  { key: 'cut', tab: 'com', name: 'Courtyards, deeper', note: 'The two courtyards go down to level 2, so nothing above the ground floor is left without light. On the Prospect Avenue side a single corridor serves homes 35 feet deep. A small garage stays on the ground floor.',
    ...low(1), faces: faces(1), homes: [{ levels: levels(2, FLOORS), strips: deepUpper }], rooms: () => closed,
    ground: { rooms: compact, strips: [...base.ground.strips.filter(s => !(s.side === 'N' && s.x0 === 81)), strip('N', 54.7, N, 180, END)] }, garage: [['N', D, 313, 331]] },
  { key: 'today', tab: 'com', name: 'Courtyards, as today', note: 'The light courts stop at level 9, as today, with a garden on that roof. Parking fills the dark middle below and is reached by a ramp in each hall, so the ground floor has no parked cars.',
    ...today, homes: [{ levels: levels(2, BASE), strips: lower }, { levels: levels(BASE + 1, FLOORS), strips: upper }], rooms: upperRooms },
]);
