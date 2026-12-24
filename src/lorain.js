import { cafe, plant, seats, sofaSet, stool, GYM } from './fittings.js';
import { designs, room, strip } from './study.js';

// 4180 Lorain Avenue, a loft warehouse of four floors with a one-story wing around it. Floors, areas and outline come from public sources and the front from a street photo; the inside is a study.
const W = 97, D = 100, EDGE = 38, REAR = 68, LEVELS = [0.5, 17, 29.5, 42], TOP = 54.5;
const blocks = [[EDGE, 0, W, REAR]], low = { levels: 1, blocks: [[0, 0, EDGE, D], [EDGE, REAR, W, D]] };
const strips = [strip('S', 39.3, 1.3, 95.7, 23.8, [true, false]), strip('N', 39.3, 43.2, 95.7, 66.7, [false, true])];
const core = [room('Stair 1', [44.8, 29.3, 61.3, 37.7], ['W', 32]), room('Elevator', [61.3, 29.3, 69.8, 37.7], 'S'), room('Shafts', [69.8, 29.3, 73.7, 37.7]), room('Stair 2', [73.7, 29.3, 90.2, 37.7], ['E', 32])];
// The front: a wide bay of five lights between two narrow bays of three, in every upper floor.
const lights = (from, n, w, gap = 0.5) => Array.from({ length: n }, (_, i) => [from + i * (w + gap), from + i * (w + gap) + w]);
const upper = [...lights(3.2, 3, 3), ...lights(18.6, 5, 4), ...lights(45.8, 3, 3)];
const blank = { bay: 100, floor: () => ({ mat: 'brick', windows: [], sill: 3, head: 9 }) };
const LINES = [{ mat: 'brick', out: 0.5, z0: LEVELS[1] + 0.2, z1: LEVELS[1] + 0.7 }, { mat: 'brick', out: 0.5, z0: LEVELS[1] + 1.2, z1: LEVELS[1] + 1.7 }, { mat: 'stone', out: 1, z0: TOP + 0.4, z1: TOP + 1.2 }];
const faces = f => {
  if (f.upto) {
    if (f.side === 'S') return { bay: W, parapet: 2, floor: () => ({ mat: 'brick', windows: [[3.4, 13], [15.4, 25], [41.4, 53], [56.4, 78], [81.4, 94]], sill: 2, head: 13, stone: true }), bands: [{ mat: 'stone', out: 0.6, z0: LEVELS[1] - 1, z1: LEVELS[1] - 0.2 }] };
    return f.side === 'N' ? { bay: W / 12, parapet: 1.6, floor: () => ({ mat: 'brick', windows: [[1.4, 6.7]], sill: 2.4, head: 10.4, stone: true }) } : { ...blank, parapet: 1.6 };
  }
  if (f.side === 'S') return { base: 1, bay: W - EDGE, parapet: 3, floor: () => ({ mat: 'brick', windows: upper, sill: 3, head: 9 }), bands: LINES };
  if (f.side === 'N') return { base: 1, bay: (W - EDGE) / 7, parapet: 1.6, floor: () => ({ mat: 'brick', windows: [[1.5, 6.9]], sill: 2.6, head: 9.4, stone: true }) };
  return f.side === 'W' ? { base: 1, bay: REAR / 7, parapet: 2, floor: () => ({ mat: 'brick', windows: [[2.4, 7.3]], sill: 2.8, head: 9.2, stone: true }) } : { base: 1, ...blank, parapet: 2 };
};

const base = {
  id: 'lorain', name: '4180 Lorain Avenue', address: '4180 Lorain Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, low, faces, core,
  ground: {
    rooms: [
      room('Corner cafe restaurant', [[1.3, 1.3], [27, 1.3], [27, 29.3], [39.3, 29.3], [39.3, 68.5], [1.3, 68.5]], ['E', 25]), room('Lobby', [27, 1.3, 39.3, 23.8], ['N', 30, 6]), room('Lorain shop', [39.3, 1.3, 67, 23.8], ['N', 52]), room('Side shop', [67, 1.3, 95.7, 23.8], ['N', 80]),
            room('Workshop', [44.8, 43.2, 83, 68.5], ['S', 60, 6]), room('Building services', [83, 43.2, 95.7, 56], ['S', 90]), room('Waste room', [83, 56, 95.7, 68.5], ['N', 88]),
    ],
    strips: [strip('S', 1.3, 1.3, 27, 23.8), strip('S', 39.3, 1.3, 95.7, 23.8)], flex: [['N', 1.3, 74, 25.55, 98.7], ['N', 25.55, 74, 49.8, 98.7], ['N', 49.8, 74, 72.7, 98.7], ['N', 72.7, 74, 95.7, 98.7]],
  },
  door: 33, doorWidth: 6, units: [[48, 8], [80, 50]], streets: ['S'], view: [-0.62, 0.42, 0.9], trees: [[8, -9], [20, -9]],
  extra: bins => {                                   // brick piers between the bays, with stone brackets under the roof, and the stone frame of the door
    for (const [a, b] of [[38, 40.4], [52.4, 55.4], [79.6, 82.6], [94.6, 97]]) {
      bins.brick.push([a, -0.6, b, 0, 0, TOP + 0.4]);
      bins.stone.push([a - 0.2, -1.2, a + 0.6, 0, TOP - 2.4, TOP + 0.4], [b - 0.6, -1.2, b + 0.2, 0, TOP - 2.4, TOP + 0.4]);
    }
    bins.stone.push([28.6, -0.7, 30, 0, 0, 11], [36, -0.7, 37.4, 0, 0, 11], [28.2, -1, 37.8, 0, 11, 12], [29.6, -0.9, 36.4, 0, 12, 12.9], [31.4, -0.9, 34.6, 0, 12.9, 13.7]);
  },
  colors: { brick: 0x8a4536, stone: 0xc3b8a2, frame: 0x59605d }, sf: 21657, price: 1800000, start: { t: { fed: false, ohio: false } },
  pictures: [['assets/buildings/lorain-study.jpg', 1440, 1080, '3D study made for this site. The <a href="https://realmo.com/listing/4180-lorain-ave-cleveland-oh-44113/13435766">listing</a> shows the building.']],
  notes: `
<h3>This building is for sale</h3>
<p>The <a href="https://realmo.com/listing/4180-lorain-ave-cleveland-oh-44113/13435766">listing</a> gives $1,800,000 in its summary (seen on December 24, 2026) but asks buyers to call for the price, so confirm it. It has been on the market for almost two years. The county valued it at $283,900 in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>.</p>
<h3>What is real in the model</h3>
<p>A brick and concrete loft warehouse of four floors, about 4,000 SF each, with a one-story part beside and behind it, 21,657 SF in total. The front follows a street photo from the same survey: three bays of long windows, stone brackets under the roof and a stone doorway in the lower wing. The size of the ground floor comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. The year was not found.</p>
<p>The split between the tall and the low part is measured from the photo and the floor areas. The windows at the back, core, corridors, homes, shops and floor heights are estimated. On the street, glass block sits high in the wall today. The study opens the wall below it for shop windows.</p>
<h3>One design for homes</h3>
<p>The four floors are only 59 feet wide, so a courtyard would take the space of the homes it lights.</p>
<h3>The Commercial version</h3>
<p>A gym open to the public takes the ground floor. Level 2 is a bar, bistro and café, with doors to a terrace on the roof of the one-story wing and a stair from the yard. Levels 3 and 4 are a small hotel. The strength of that roof was not checked. Members, seats, prices and costs are estimates of this site, under Inputs. The gym keeps 23% of its revenue, close to the <a href="https://www.healthandfitness.org/hfa-releases-2025-fitness-industry-benchmarking-report/">median of US clubs, 23.6%</a>, and the bistro 10% of its sales, the <a href="https://www.bizbuysell.com/learning-center/revenue-profit-benchmarks/bars-pubs-and-taverns">average of US bars in 2021</a>.</p>
<h3>Its costs and rules</h3>
<p>The asking price is about $83 per SF, which weighs on the return. The lot has a yard of about 90 feet behind the building that can take the cars. In June 2026 the state gave <a href="https://content.govdelivery.com/attachments/OHIOGOVERNOR/2026/06/23/file_attachments/3692549/OHPTC%20Round%2036%20Awards.pdf">$400,000 in historic credits</a> to the Schaefer Wagon Company factory at 4166-80 Lorain, which covers this address, for a $4 million project with an arts-focused shop. Ask whether the sale includes that project. The historic credits start turned off here.</p>`,
};

// Commercial: a public gym on the ground floor, a bar and bistro on level 2 with a terrace on the low roof, and a hotel above.
const terrace = {
  at: [1.2, 1.6, 37.9, 98.4], z: LEVELS[1], gate: [30, 35.5], stair: { x0: 1.5, x1: 29.5, x2: 36, y0: 100.6, y1: 105 }, kiosk: [6, 62, 22, 72], stools: 6,
  tables: [9, 20.5].flatMap(x => [8, 20, 32, 44].map(y => [x, y])).concat([[31.5, 26], [31.5, 38]]), lounges: [[3, 78], [16, 78], [3, 88]],
  planters: [[2, 2, 16, 3.6], [19, 2, 36, 3.6], [1.6, 50, 3.2, 72], [24, 62, 25.6, 74], [2, 96.4, 26, 98]], poles: [[2, 5], [37, 13], [2, 26], [37, 32], [2, 50], [37, 60], [2, 76], [37, 80]],
};
const bistro = [
  { ...room('Bar, bistro and café', [39.3, 1.3, 80, 23.8], ['N', 52]), fit: [
    [['wood', 73.6, 4.5, 75.4, 19.5, 0, 3.4], ['dark', 73.4, 4.3, 75.6, 19.7, 3.4, 3.55], ['shelf', 78.4, 5, 79.4, 19, 0, 4.4]], ...[0, 1, 2, 3, 4, 5].map(i => stool(71.8, 5 + i * 2.4)),
    ...[45.4, 52, 58.6, 65.2].flatMap(x => [4.8, 11.6].map(y => cafe(x, y))), cafe(45.4, 20.2), cafe(60.6, 20), cafe(67, 20), plant(41, 8.4)] },
  room('Café kitchen', [80, 1.3, 95.7, 23.8], ['N', 86]),
  { ...room('Bistro lounge', [39.3, 43.2, 75, 66.7], ['S', 55]), fit: [sofaSet(42.5, 54.8), sofaSet(56.5, 54.8), cafe(48.5, 48), cafe(65, 48), cafe(71.5, 56), cafe(71.5, 63), plant(41, 46)] },
  room('Restrooms', [75, 43.2, 95.7, 55], ['S', 84]), room('Storage', [75, 55, 95.7, 66.7], ['W', 60]), { ...room('Rooftop bar', [0.2, 0.2, 37.8, 99.8]), bare: true },
];
const { treadmills, racks, benches, mats, bikes } = GYM;
const gym = [
  { ...room('Public gym', [[1.3, 1.3], [27, 1.3], [27, 29.3], [39.3, 29.3], [39.3, 98.7], [1.3, 98.7]], ['E', 32]), fit: [
    ...treadmills(3.5, 25.5, 4, false), ...bikes(3.5, 25.5, 13), ...racks(3.5, 22, 21), ...racks(3.5, 30, 33), ...benches(4, 35, 46), ...benches(4, 35, 59), ...treadmills(4, 36, 72, true), ...mats(4, 37, 84), ...mats(4, 37, 91.5)] },
  { ...room('Public gym, weights', [39.3, 1.3, 95.7, 23.8], ['N', 60, 6]), fit: [...racks(42, 94, 3), ...benches(42, 58, 14), ...benches(70, 94, 14)] },
  room('Changing rooms and showers', [44.8, 43.2, 83, 68.5], ['S', 60, 4]), room('Building services', [83, 43.2, 95.7, 56], ['S', 90]), room('Waste room', [83, 56, 95.7, 68.5], ['N', 88]),
  { ...room('Public gym, classes', [39.3, 74, 95.7, 98.7], ['S', 60, 6]), fit: [...mats(42, 58, 78), ...mats(68, 94, 78), ...mats(42, 94, 86.5)] },
];
const DOORS = [[12.11, 17.01, 1], [50.97, 55.87, 1]];                 // windows of level 2 that become doors to the terrace

export default designs(base, [
  { key: 'plan', name: 'Homes over shops', note: 'Homes on the three upper floors and behind the shops.', homes: [{ levels: [2, 3, 4], strips }] },
  { key: 'hotel', tab: 'hotel', name: 'Gym, bistro and hotel', note: 'A public gym on the ground floor, a bar and bistro with a terrace on level 2 and hotel rooms above.', homes: [{ levels: [3, 4], strips }],
    ground: { rooms: [room('Lobby', [27, 1.3, 39.3, 23.8], ['N', 30, 6]), ...gym], strips: [] }, rooms: level => (level === 2 ? bistro : []), outdoor: { terrace }, gym: { sf: 6985 }, bistro: { inside: 74, terrace: seats(terrace), sf: 2480 },
    faces: f => { const g = faces(f); return !f.upto && f.side === 'W' && f.at === EDGE ? { ...g, doors: DOORS } : g; } },
]);
