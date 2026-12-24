import { cafe, plant, seats, stool, table } from './fittings.js';
import { designs, room, strip } from './study.js';

// 3506 Vega Avenue, the last building of the Leisy brewery. Area, year and outline come from public sources and the west side from a street photo; the inside is a study.
const W = 215, D = 149, A = 44, B = 161, C = 44, LEVELS = [0.5, 17, 34], TOP = 51, COURT = [104, 60.6, 157, 88.9];
const blocks = [[A, 0, B, D], [B, C, W, D]], low = { levels: 1, blocks: [[0, 30, A, 88]] };
const outer = [strip('S', 45.3, 1.3, 159.7, 27.3, [true, true]), strip('W', 45.3, 32.8, 71.3, 116.2), strip('N', 45.3, 121.7, 213.7, 147.7, [true, true]), strip('E', 188.9, 45.3, 213.7, 116.2, [true, false])];
const inner = [strip('N', 102.7, 32.8, 152.8, 59.3), strip('S', 102.7, 90.2, 158.3, 116.2), strip('E', 76.8, 59.3, 102.7, 90.2), strip('W', 158.3, 59.3, 183.4, 90.2)];
const core = [
  room('Stair 1', [76.8, 32.8, 93.3, 41.3], ['W', 35]), room('Elevators', [76.8, 41.3, 85.3, 59.3], 'W'), room('Shafts', [93.3, 32.8, 102.7, 59.3]),
  room('Stair 2', [159.7, 45.3, 183.4, 53.8], ['N', 162]), room('Stair 3', [166.9, 107.7, 183.4, 116.2], ['E', 110]),
];
// Level 2 meets the roof of the low wing: a bar, bistro and café inside, with doors to its terrace.
const west2 = strip('W', 45.3, 66.3, 71.3, 116.2), outer2 = outer.map(s => (s.side === 'W' ? west2 : s));
const counter = [['wood', 55.6, 46.5, 57.4, 56.5, 0, 3.4], ['dark', 55.4, 46.3, 57.6, 56.7, 3.4, 3.55], ['shelf', 59, 48.5, 60, 56.5, 0, 4.4]], inside = [[49, 36.6], [49, 47.8], [49, 53.2], [49, 63], [55, 62.6]];
const bistro = [
  { ...room('Bar, bistro and café', [[45.3, 32.8], [71.3, 32.8], [71.3, 42.4], [60.3, 42.4], [60.3, 66.3], [45.3, 66.3]], ['E', 35]),
    fit: [counter, table(55.5, 35.6, 62.5, 38.4, 3), plant(46.8, 45), plant(46.8, 55), ...[0, 1, 2, 3].map(i => stool(53.8, 47 + i * 2.4)), ...inside.map(([x, y]) => cafe(x, y))] },
  room('Café kitchen', [60.3, 42.4, 71.3, 57], ['W', 44]), room('Restrooms', [60.3, 57, 71.3, 66.3], ['W', 59]), { ...room('Rooftop bar', [0.2, 30.2, 43.9, 87.8]), bare: true },
];
const terrace = {
  at: [1.2, 31.2, 43.9, 86.8], z: LEVELS[1], gate: [33, 38], stair: { x0: 4, x1: 32.5, x2: 38.5, y0: 25, y1: 29.4 }, kiosk: [8, 74, 24, 84], stools: 6,
  tables: [8, 19.5, 31].flatMap(x => [40, 51.5].map(y => [x, y])).concat([[31, 63]]), lounges: [[4, 60.5], [16.5, 60.5]],
  planters: [[1.6, 34, 3.2, 56], [6, 84.8, 28, 86.4], [30, 84.8, 42, 86.4], [40, 69, 41.6, 81]], poles: [[2, 32], [42.6, 34], [2, 57.5], [42.6, 68], [2, 73]],
};
// The open part of the parcel, between Vega and Train Avenues: two rows on an aisle from Vega, one on an aisle from Train. The layout is a guess.
const slant = y => -154.7 + (y + 20.8) * 1.2116;                     // the lot line along Train Avenue
const lot = {
  edge: y => slant(y) + 3,
  ground: [[[slant(-18) + 6, -18.4], [43.6, -16.4], [43.6, 29.9], [-0.1, 29.9], [-0.1, 84.6], [slant(84.6) + 2, 84.6], [slant(84.6) - 13, 84.6], [slant(61) - 13, 61], [slant(61) + 2, 61]], [[-41, -21], [-17, -21], [-17, -16], [-41, -16]]],
  lawn: [[[slant(84.6) + 2, 84.7], [-0.1, 84.7], [-0.1, 88.1], [43.6, 88.1], [43.6, 139]]],
  rows: [{ x1: 40, y0: -16, y1: 2, nose: -1, skip: [[-41, -17]] }, { x1: -6, y0: 25, y1: 43, nose: 1 }, { x1: -6, y0: 43, y1: 61, nose: -1 }],
};
const lockers = room('Storage lockers', [76.8, 90.2, 102.7, 116.2], ['W', 102]);
// Dark brick with groups of narrow windows between flat piers.
const group = i => ({ mat: 'brick', windows: [[2.2, 5.8], [6.7, 10.3], [11.2, 14.8]], sill: 2.8, head: i === 1 ? 13 : 11.4, stone: true });
const blank = { bay: 100, floor: () => ({ mat: 'brick', windows: [], sill: 3, head: 9 }) };
const TERRACE_DOORS = [[39.81, 43.42, 1], [56.37, 59.97, 1]];      // two of the windows of level 2 become doors
const LINES = [{ mat: 'stone', out: 0.6, z0: TOP + 1.4, z1: TOP + 2.2 }];
const faces = f => {
  if (f.upto && f.at === 0 && f.side === 'W') return { bay: 58, parapet: 0.3, floor: () => ({ mat: 'metal', windows: [[3.5, 12.5], [16.5, 25.5], [32.5, 41.5], [45.5, 54.5]], sill: 2.2, head: 12 }) };
  if (f.upto && ((f.side === 'S' && f.at === 30) || (f.side === 'N' && f.at === 88))) return { ...blank, parapet: 0.3 };
  return { bay: (f.to - f.from) / Math.max(1, Math.round((f.to - f.from) / 17)), parapet: 2.4, floor: group, bands: LINES, ...(!f.upto && f.side === 'W' && f.at === A && { doors: TERRACE_DOORS }) };
};

// The old low wing: homes along its windows, and what needs no daylight behind them.
const dark = [[33.5, 31.3], [45.3, 31.3], [45.3, 32.8], [71.3, 32.8], [71.3, 65], [33.5, 65]];
const services = [room('Laundry', [33.5, 65, 48.5, 81.5], ['N']), room('Building services', [48.5, 65, 59.5, 81.5], ['N']), room('Waste room', [59.5, 65, 71.3, 81.5], ['N'])];
const middle = [...inner.filter(s => s.side === 'N' || s.side === 'S').flatMap(s => { const m = (s.x0 + s.x1) / 2; return [[s.side, s.x0, s.y0, m, s.y1], [s.side, m, s.y0, s.x1, s.y1]]; }), ...inner.filter(s => s.side === 'E' || s.side === 'W').map(s => [s.side, s.x0, s.y0, s.x1, s.y1])];

const base = {
  id: 'vega', name: 'Leisy Bottling Plant', address: '3506 Vega Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, low, faces, core,
  outdoor: { lot, terrace }, bistro: { inside: 30, terrace: seats(terrace), sf: 876 },
  ground: {
    rooms: [
      room('Vega shop', [45.3, 1.3, 88, 27.3], ['N', 60]), room('Lobby', [88, 1.3, 105, 27.3], ['N', 93, 6]), ...services, room('Workshop', dark, ['S', 60]), room('Workshop', [76.8, 90.2, 102.7, 116.2], ['W', 102]),
    ],
    strips: [strip('S', 45.3, 1.3, 88, 27.3, [true, false])],
    flex: [['S', 105, 1.3, 132, 27.3], ['S', 132, 1.3, 159.7, 27.3], ...[0, 1, 2, 3, 4, 5, 6].map(i => ['N', 45.3 + i * 24.057, 121.7, 45.3 + (i + 1) * 24.057, 147.7]), ...[0, 1, 2].map(i => ['E', 188.9, 45.3 + i * 23.633, 213.7, 45.3 + (i + 1) * 23.633]),
      ['W', 1.3, 31.3, 28, 59], ['W', 1.3, 59, 28, 86.7], ['W', 45.3, 89.3, 71.3, 116.2]],
  },
  door: 96, doorWidth: 10, units: [[84, 66], [120, 104], [190, 90]], streets: ['S', 'E'], view: [-0.72, 0.42, 0.8], trees: [[60, -9], [124, -9], [148, -9]],
  colors: { brick: 0x6b4034, stone: 0xa99a86, frame: 0x35403f, metal: 0x7c3b32 }, sf: 99869, price: 3495000, start: { t: { fed: false, ohio: false } },
  pictures: [['assets/buildings/vega-study.jpg', 1440, 1080, '3D study made for this site. The <a href="https://neo-trans.blog/2024/05/29/platform-brewery-property-is-on-tap/">NEOtrans article</a> shows the building.']],
  notes: `
<h3>This building is for sale</h3>
<p>The <a href="https://realmo.com/listing/3506-vega-ave-cleveland-oh-44113/21139614">listing</a> asks $3,495,000 (seen on December 24, 2026) for 99,869 SF. Platform Beer <a href="https://neo-trans.blog/2024/05/29/platform-brewery-property-is-on-tap/">stopped brewing here in February 2024</a>. In November 2025 the press reported the site <a href="https://www.crainscleveland.com/real-estate/platform-beer-co-site-under-contract/">under contract</a> to a buyer, and no sale was found, so ask whether it is still available.</p>
<h3>What is real in the model</h3>
<p>It was built from 1903 on for the Leisy brewery, and is one of its few buildings still standing. The west side follows a street photo from the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">city's 2022 property survey</a>: three floors above the parking lot and a low wing with loading docks. The outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, and the ceilings of 15 to 17 feet from the listing.</p>
<p>The listing counts five levels. The three in the model have about 72,000 SF, so about 28,000 SF should be on lower levels without windows, which are not drawn. The costs use the full area. It was not confirmed that every part of the outline rises three floors. The ground slopes, but the model is flat. The other sides, core, corridors, homes, shops and parking are estimated.</p>
<h3>Parking, bar and bistro</h3>
<p>Cars park outside, on the open part of the parcel between Vega and Train Avenues, and the old garage is homes. The rows are a sketch: the site was not surveyed, and paving has no cost line of its own. The roof of the low wing becomes a bar and terrace, reached by an outside stair from the parking and by two doors from the bistro on level 2. The strength of that roof was not checked. The bistro opens all year and the terrace about 150 days. Days, sales and costs are estimates of this site, under Inputs. The profit, 10% of sales, follows the <a href="https://www.bizbuysell.com/learning-center/revenue-profit-benchmarks/bars-pubs-and-taverns">average of US bars in 2021</a>.</p>
<h3>Its costs and rules</h3>
<p>The zoning is general industry, so homes need a change of zoning or a variance. Whether it allows a hotel was not checked: ask the city before planning one. A highway runs to the south: plan for noise. Its historic status was not found, so the historic credits start turned off.</p>`,
};

// The whole building as a hotel: rooms on every facade, the ground floor included, and what serves the guests in the dark middle.
const hotel = {
  tab: 'hotel', door: 90,
  ground: {
    rooms: [room('Lobby', [77.3, 1.3, 105, 27.3], ['N', 93, 6]), ...services, room('Fitness room', dark, ['S', 60]), room('Linen storage', [76.8, 90.2, 102.7, 116.2], ['W', 102])],
    strips: [strip('S', 45.3, 1.3, 77.3, 27.3, [true, false]), strip('S', 105, 1.3, 159.7, 27.3, [false, true]), strip('N', 45.3, 121.7, 213.7, 147.7, [true, true]), strip('E', 188.9, 45.3, 213.7, 116.2, [true, false]), strip('W', 1.3, 31.3, 28, 86.7), strip('W', 45.3, 89.3, 71.3, 116.2)],
  },
};
const court = { courts: [[...COURT, 1]], homes: [{ levels: [2], strips: [...outer2, ...inner] }, { levels: [3], strips: [...outer, ...inner] }] };
const whole = { homes: [{ levels: [2], strips: outer2 }, { levels: [3], strips: outer }] };
const core1 = [76.8, 59.3, 102.7, 116.2], core2 = [102.7, 32.8, 152.8, 116.2], core3 = [158.3, 59.3, 183.4, 102.2];

export default designs(base, [
  { key: 'courtyard', name: 'Courtyard', note: 'A green courtyard of 53 by 28 feet goes down to the ground, where the garage was. Homes look into it on every floor. Cars park outside.', ...court, ground: { ...base.ground, flex: [...base.ground.flex, ...middle] }, rooms: level => (level === 2 ? [lockers, ...bistro] : [lockers]) },
  { key: 'solid', name: 'No courtyard', note: 'The floors stay whole. Homes stand along the outer walls. The dark middle is an indoor market and workshops on the ground floor, and storage above.', ...whole,
    ground: { ...base.ground, rooms: [...base.ground.rooms.slice(0, -1), room('Workshop', core1, ['W', 102]), room('Indoor market', core2, ['S', 126, 6]), room('Workshop', core3, ['E', 80])] },
    rooms: level => [room('Storage lockers', core1, ['W', 102]), room('Storage', core2, ['S', 126]), room('Storage', core3, ['E', 80]), ...(level === 2 ? bistro : [])] },
  { ...hotel, key: 'hotel', name: 'Hotel with a courtyard', note: 'Rooms on every floor, around a green courtyard that goes down to the ground. The bistro on level 2 serves breakfast. Guests park outside.', ...court, ground: { ...hotel.ground, strips: [...hotel.ground.strips, ...inner] },
    rooms: level => [room('Linen storage', [76.8, 90.2, 102.7, 116.2], ['W', 102]), ...(level === 2 ? bistro : [])] },
  { ...hotel, key: 'hotel-solid', name: 'Hotel without a courtyard', note: 'The floors stay whole. Rooms stand along the outer walls and the dark middle has meeting rooms. The bistro on level 2 serves breakfast. Guests park outside.', ...whole,
    ground: { ...hotel.ground, rooms: [...hotel.ground.rooms.slice(0, -1), room('Linen storage', core1, ['W', 102]), room('Meeting rooms', core2, ['S', 126, 6]), room('Meeting room', core3, ['E', 80])] },
    rooms: level => [room('Linen storage', core1, ['W', 102]), room('Meeting rooms', core2, ['S', 126]), room('Meeting room', core3, ['E', 80]), ...(level === 2 ? bistro : [])] },
]);
