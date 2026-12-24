import { designs, room, strip, grid } from './study.js';

// Huron-Ninth, two buildings of 1895 and 1925 joined on three floors. Outline and floors come from public sources; the inside is a study.
const W = 100, D = 130, EDGE = 62, REAR = 99, BASE = 3, LEVELS = [0.5, 15, 27.5, 40, 52.5], TOP = 65;
const blocks = [[EDGE, 0, W, REAR]], low = { levels: BASE, blocks: [[0, 0, EDGE, D]] };
const east = strip('E', 68.8, 43.2, 98.7, 72);
const lower = [strip('S', 1.3, 1.3, 98.7, 28, [true, true]), strip('W', 1.3, 33.5, 27.5, 128.7, [true, false]), east, strip('N', 33, 101, 60.7, 128.7, [false, true])];
const upper = [strip('S', 63.3, 1.3, 98.7, 28, [false, true]), east];
const core = [
  room('Stair 1', [68.8, 33.5, 88, 43.2], ['W', 38]), room('Shafts', [88, 33.5, 98.7, 43.2]), room('Stair 2', [68.8, 72, 88, 81.7], ['W', 73]), room('Shafts', [88, 72, 98.7, 81.7]), room('Elevators', [68.8, 81.7, 77, 97.7], 'W'), room('Shafts', [77, 81.7, 98.7, 97.7]),
];
const stair = room('Stair 3', [33, 85.8, 53, 95.5], ['N', 36]), closet = room('Storage', [53, 85.8, 63.3, 95.5], ['N', 56]);
// Red brick over a pale lower part at number 834; white terra-cotta with groups of three windows at the corner.
const early = i => (i ? { mat: i === 1 ? 'pale' : 'brick', windows: [[1.6, 5], [6.6, 10]], sill: 2.6, head: 9.6, stone: true } : { mat: 'stone', windows: [[1.2, 10.4]], sill: 1.4, head: 12 });
const late = i => (i ? { mat: 'pale', windows: [[1.8, 4.6], [5.1, 7.7], [8.2, 11]], sill: 2.4, head: 9.8, stone: true } : { mat: 'stone', windows: [[1.6, 11.2]], sill: 1.4, head: 12 });
const crown = z => [{ mat: 'stone', out: 0.7, z0: LEVELS[1] - 1.6, z1: LEVELS[1] - 0.6 }, { mat: 'stone', out: 1.6, z0: z - 1, z1: z + 0.8 }];
const plain = { parapet: 1, bay: 12, floor: () => ({ mat: 'brick', windows: [], sill: 2.6, head: 9.6 }) };
const faces = f => {
  if (f.at === EDGE && !f.upto) return { base: BASE, ...plain };                        // the taller building above its neighbor's roof
  if (f.side === 'N' && f.at === REAR) return { bay: 12, parapet: 1, floor: () => ({ mat: 'brick', windows: [], sill: 2.6, head: 9.6 }) };
  if (f.side === 'E' && f.at === W) return { bay: 14.1, parapet: 3, floor: () => ({ mat: 'brick', windows: [[1.8, 6], [8.1, 12.3]], sill: 2.6, head: 9.6, stone: true }) };
  if (f.side === 'N' || (f.side === 'E' && f.at === EDGE)) return { bay: 12, parapet: 2, floor: () => ({ mat: 'brick', windows: [[1.6, 5.2], [6.8, 10.4]], sill: 2.6, head: 9.6, stone: true }) };
  return f.upto ? { bay: 12.8, parapet: 3, floor: late, bands: crown(LEVELS[BASE]) } : { base: f.side === 'S' ? BASE : 0, bay: 11.6, parapet: 3, floor: early, bands: crown(TOP).slice(f.side === 'S' ? 1 : 0) };
};

const base = {
  id: 'huron-ninth', name: 'Huron-Ninth', address: '834 to 852 Huron Rd, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, low, faces, core,
  ground: {
    rooms: [
      room('Corner restaurant', [1.3, 1.3, 44, 28], ['N', 30]), room('Lobby', [44, 1.3, 58, 28], ['N', 48, 6]), room('Huron shop', [58, 1.3, 98.7, 28], ['N', 65]), stair,
      room('Laundry', [33, 33.5, 63.3, 52], ['W', 40]), room('Fitness room', [33, 52, 63.3, 70], ['W', 58]), room('Bike room', [33, 70, 48, 85.8], ['W', 77]), room('Building services', [48, 70, 63.3, 85.8], ['E', 76]), room('Waste room', [53, 85.8, 63.3, 95.5], ['N', 56]),
      room('Side shop', [68.8, 43.2, 98.7, 72], ['W', 55]),
    ],
    strips: [strip('S', 1.3, 1.3, 44, 28, [true, false]), strip('S', 58, 1.3, 98.7, 28, [false, true]), east],
    flex: [['W', 1.3, 33.5, 27.5, 57.3, 'sh'], ['W', 1.3, 57.3, 27.5, 81.1, 'sh'], ['W', 1.3, 81.1, 27.5, 104.9], ['W', 1.3, 104.9, 27.5, 128.7], ['N', 33, 101, 60.7, 128.7]],
  },
  columns: grid([20, 82], [14]), door: 51, doorWidth: 10, units: [[72, 12]], streets: ['S', 'W'], trees: [[24, -9], [84, -9], ...[24, 56, 88, 118].map(y => [-10, y])], view: [-0.66, 0.42, 0.9],
  colors: { brick: 0x8a4a3a, stone: 0xd9d2c4, pale: 0xeae5d9 }, sf: 42500, price: 2228500, inputs: { hard: 326.66, ohioMax: 1787000, aff: 0 }, published: 'It is set so that the total matches the $19.5 million published for this building.',
  cost: 'The state lists $19.5 million for 28 apartments.',
  pictures: [['assets/buildings/huron-ninth-study.jpg', 1440, 1080, '3D study made for this site. No open photo of the building was found.']],
  notes: `
<h3>This building is taken</h3>
<p>Its owners won an <a href="https://neo-trans.blog/2026/06/24/cuyahogas-lucky-seven-win-18-5m/">Ohio historic tax credit in June 2026</a> to turn the vacant offices and shops into 28 apartments. The restaurant on the ground floor stays. This page is an independent study and is not connected to them.</p>
<h3>What is real in the model</h3>
<p>The two outlines come from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. The floors, three at the corner and five at number 834, the white terra-cotta, the red brick and the groups of windows follow a <a href="https://neo-trans.blog/2026/06/24/cuyahogas-lucky-seven-win-18-5m/">news photo</a>. Together they give about 42,500 SF. The years, 1895 and 1925, come from the <a href="https://content.govdelivery.com/attachments/OHIOGOVERNOR/2026/06/23/file_attachments/3692549/OHPTC%20Round%2036%20Awards.pdf">state's list of awards</a>.</p>
<p>No photo with an open license was found. The study assumes that the two buildings connect on every shared floor, and it opens new windows in the plain side wall of the taller one. The core, corridors, homes, shops and floor heights are estimated. The new courtyard is a proposal and could affect the historic credits.</p>
<h3>The real project in numbers</h3>
<p>Total: <a href="https://content.govdelivery.com/attachments/OHIOGOVERNOR/2026/06/23/file_attachments/3692549/OHPTC%20Round%2036%20Awards.pdf">$19,466,538</a>, about $458 per SF or $695,000 for each of 28 apartments. State historic credit: $1,787,000, or 9% of the total. No other source of money was found.</p>
<p>The developer has not published its return. Every return on this page is calculated here, with the rents and running costs under Inputs.</p>
<h3>Its costs</h3>
<p>Purchase: $2,228,500, the value of its two parcels in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. One of them includes a parking lot on East 9th Street. Construction, $327 per SF, is what is left of the published total after the purchase and the other costs, which are estimated.</p>`,
};
const homes = more => [{ levels: [2, 3], strips: [...lower, ...more] }, { levels: [4, 5], strips: upper }], shared = more => level => (level <= BASE ? [stair, closet, ...more] : []);
const garden = { courts: [[34.3, 61.8, 60.1, 84.5]], homes: homes([strip('N', 33, 33.5, 61.4, 60.5)]), rooms: shared([]) };
// 28 homes on the upper floors: ten on levels 2 and 3 and four on levels 4 and 5. No floor plan was published.
const front = { ...base.ground, flex: base.ground.flex.slice(0, 2), rooms: [...base.ground.rooms, room('Storage lockers', [1.3, 81.1, 27.5, 128.7], ['E', 88]), room('Storage lockers', [33, 101, 60.7, 128.7], ['S', 45])] };
export default designs(base, [
  { key: 'real', name: 'Published program', note: 'The 28 apartments of the real project, on the upper floors, with the restaurant and shops below. No floor plan has been published, so the size and place of the homes are a guess.', ground: front, homes: homes([]),
    mixes: [[{ st: 5 }, { b1: 3 }, { b1: 1 }, { b1: 1 }], [{ st: 2 }, { st: 2 }]], rooms: shared([room('Storage lockers', [33, 33.5, 63.3, 85.8], ['W', 45])]) },
  { key: 'yard', name: 'Courtyard', note: 'A garden opens the dark middle of the corner building above the ground floor, and a new home on each floor looks into it.', ...garden },
  { key: 'solid', name: 'No courtyard', note: 'The floors stay whole. The middle has no windows, so it holds storage lockers.', homes: homes([]), rooms: shared([room('Storage lockers', [33, 33.5, 63.3, 85.8], ['W', 45])]) },
  { key: 'winter', name: 'Winter garden', note: 'The same garden under a glass roof, so it can be used all year.', ...garden, glazed: true },
]);
