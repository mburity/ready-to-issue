import { study, room, strip, grid } from './study.js';

// Huron-Ninth, two buildings of 1895 and 1925 joined on four floors. Outline and floors come from public sources; the inside is a study.
const W = 100, D = 130, EDGE = 62, REAR = 99, BASE = 4, LEVELS = [0.5, 15, 27.5, 40, 53, 65.5], TOP = 78;
const blocks = [[EDGE, 0, W, REAR]], low = { levels: BASE, blocks: [[0, 0, EDGE, D]] };
const east = strip('E', 68.8, 43.2, 98.7, 72);
const lower = [strip('S', 1.3, 1.3, 98.7, 28, [true, true]), strip('W', 1.3, 33.5, 27.5, 128.7, [true, false]), east, strip('N', 33, 101, 60.7, 128.7, [false, true])];
const upper = [strip('S', 63.3, 1.3, 98.7, 28, [false, true]), east];
const core = [
  room('Stair 1', [68.8, 33.5, 88, 43.2], ['W', 38]), room('Shafts', [88, 33.5, 98.7, 43.2]), room('Stair 2', [68.8, 72, 88, 81.7], ['W', 73]), room('Shafts', [88, 72, 98.7, 81.7]), room('Elevators', [68.8, 81.7, 77, 97.7], 'W'), room('Shafts', [77, 81.7, 98.7, 97.7]),
];
const stair = room('Stair 3', [33, 85.8, 53, 95.5], ['N', 36]), shared = { 2: ['Fitness room', 'Laundry'], 3: ['Community lounge', 'Storage lockers'], 4: ['Work lounge', 'Laundry'] };
const rooms = level => (shared[level] ? [stair, room(shared[level][0], [33, 33.5, 63.3, 62], ['W', 45]), room(shared[level][1], [33, 62, 63.3, 85.8], ['W', 72]), room('Storage lockers', [53, 85.8, 63.3, 95.5], ['N', 56])] : []);

const early = i => (i ? { mat: 'brick', windows: [[1.6, 5], [6.6, 10]], sill: 2.6, head: 9.6, arch: i === 5 ? 1.2 : 0, stone: true } : { mat: 'stone', windows: [[1.2, 10.4]], sill: 1.4, head: 12 });
const late = i => (i ? { mat: 'pale', windows: [[1.4, 5.6], [7.2, 11.4]], sill: 2.6, head: 9.6, stone: true } : { mat: 'stone', windows: [[1.2, 11.6]], sill: 1.4, head: 12 });
const crown = z => [{ mat: 'stone', out: 0.7, z0: LEVELS[1] - 1.6, z1: LEVELS[1] - 0.6 }, { mat: 'stone', out: 1.6, z0: z - 1, z1: z + 0.8 }];
const plain = { parapet: 1, bay: 12, floor: () => ({ mat: 'brick', windows: [], sill: 2.6, head: 9.6 }) };
const faces = f => {
  if (f.at === EDGE && !f.upto) return { base: BASE, ...plain };                        // the taller building above its neighbor's roof
  if (f.side === 'N' && f.at === REAR) return { bay: 12, parapet: 1, floor: () => ({ mat: 'brick', windows: [], sill: 2.6, head: 9.6 }) };
  if (f.side === 'N' || (f.side === 'E' && f.at === EDGE)) return { bay: 12, parapet: 2, floor: () => ({ mat: 'brick', windows: [[1.6, 5.2], [6.8, 10.4]], sill: 2.6, head: 9.6, stone: true }) };
  return f.upto ? { bay: 12.8, parapet: 3, floor: late, bands: crown(LEVELS[BASE]) } : { base: f.side === 'S' ? BASE : 0, bay: 11.6, parapet: 3, floor: early, bands: crown(TOP).slice(f.side === 'S' ? 1 : 0) };
};

export default study({
  id: 'huron-ninth', name: 'Huron-Ninth', address: '834 to 852 Huron Rd, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, low, faces, core, rooms,
  homes: [{ levels: [2, 3, 4], strips: lower }, { levels: [5, 6], strips: upper }],
  ground: {
    rooms: [
      room('Corner restaurant', [1.3, 1.3, 44, 28], ['N', 30]), room('Lobby', [44, 1.3, 58, 28], ['N', 48, 6]), room('Huron shop', [58, 1.3, 98.7, 28], ['N', 65]), stair,
      room('Mail and parcels', [33, 33.5, 63.3, 50], ['W', 40]), room('Bike room', [33, 50, 63.3, 70], ['W', 58]), room('Building services', [33, 70, 63.3, 85.8], ['W', 77]), room('Storage', [53, 85.8, 63.3, 95.5], ['N', 56]),
      room('Side shop', [68.8, 43.2, 98.7, 72], ['W', 55]), room('Waste room', [33, 101, 60.7, 128.7], ['S', 40]),
    ],
    strips: [strip('S', 1.3, 1.3, 44, 28, [true, false]), strip('S', 58, 1.3, 98.7, 28, [false, true]), east],
    flex: [['W', 1.3, 33.5, 27.5, 57.3, 'sh'], ['W', 1.3, 57.3, 27.5, 81.1, 'sh'], ['W', 1.3, 81.1, 27.5, 104.9], ['W', 1.3, 104.9, 27.5, 128.7]],
  },
  columns: grid([20, 82], [14]), door: 51, doorWidth: 10, units: [[72, 12]], streets: ['S', 'W'], trees: [[24, -9], [84, -9], ...[24, 56, 88, 118].map(y => [-10, y])], view: [-0.66, 0.42, 0.9],
  colors: { brick: 0x8f5a45, stone: 0xb8ab98, pale: 0xcabfa9 }, sf: 54200, price: 2228500,
  cost: 'The owners plan $19.5 million in total for 28 apartments.',
  pictures: [['assets/buildings/huron-ninth-study.jpg', 1440, 1080, '3D study made for this site. No open photo of the building was found.']],
  notes: `
<h3>This building is taken</h3>
<p>Its owners won an <a href="https://neo-trans.blog/2026/06/24/cuyahogas-lucky-seven-win-18-5m/">Ohio historic tax credit in June 2026</a> to turn the vacant offices and shops into 28 apartments. The restaurant on the ground floor stays. This page is an independent study and is not connected to them.</p>
<h3>What is real in the model</h3>
<p>The two outlines and the numbers of floors, four and six, come from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. Together they give about 54,200 SF. The years, 1895 and 1925, come from the <a href="https://content.govdelivery.com/attachments/OHIOGOVERNOR/2026/06/23/file_attachments/3692549/OHPTC%20Round%2036%20Awards.pdf">state's list of awards</a>.</p>
<p>No open photo was found, so the materials and windows are an estimate. The study assumes that the two buildings connect on every shared floor. The core, corridors, homes, shops and floor heights are estimated.</p>
<h3>Its costs</h3>
<p>Purchase: $2,228,500, the value of its two parcels in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. One of them includes a parking lot on East 9th Street.</p>`,
});
