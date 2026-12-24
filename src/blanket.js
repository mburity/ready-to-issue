import { designs, room, strip, yards, grid, COMMONS } from './study.js';

// Northern Ohio Blanket Mills, an L-shaped mill around its yard: 1889 on West 33rd Street, 1891 at the corner and 1899 along the rear.
// Outline, floors, bays and the two stair towers come from public sources; small niches are left out and the inside is a study.
const W = 282, D = 305, LEVELS = [1, 16, 30], TOP = 44;
const TOWERS = [[168, 73, 186, 103], [168, 187, 186, 214]];
const blocks = [[186, 0, 266, 165], [186, 165, W, D], [0, 225, 186, D], ...TOWERS];
// Stairs and elevators stand in the towers outside the wings, as in the real building. Two more stairs close the ends.
const tower = ([x0, y0, x1, y1], i) => {
  const m = (y0 + y1) / 2 - 2.75;
  return [room('Elevators', [x0 + 1.3, y0 + 1.3, x1 + 1.3, m], 'N'), room(`Stair ${i + 1}`, [x0 + 1.3, m + 5.5, x1 + 1.3, y1 - 1.3], ['S', x0 + 3])];
};
const [m1, m2] = TOWERS.map(([, y0, , y1]) => (y0 + y1) / 2 - 2.75);
const core = [...TOWERS.flatMap(tower), room('Stair 3', [187.3, 1.3, 213, 12.3], ['E', 6]), room('Stair 4', [1.3, 226.3, 12.3, 252], ['N', 6]), room('Shafts', [187.3, 187, 213, m2])];
const behind = [room('Storage', [187.3, 73, 213, m1], ['E', 78]), room('Storage', [187.3, m1 + 5.5, 213, 103], ['E', 95])], corner = [187.3, m2 + 5.5, 213, 252];
// Homes 25.7 feet deep on both sides of the wings.
const westA = strip('W', 187.3, 12.3, 213, 73), westB = strip('W', 187.3, 103, 213, 187), yardSide = strip('S', 12.3, 226.3, 184.7, 252);
const outer = [westA, westB, strip('E', 239, 1.3, 264.7, 160, [true, false]), strip('E', 255, 166.3, 280.7, 303.7, [false, true]), yardSide, strip('N', 1.3, 278, 249.5, 303.7, [true, false])];
const legE = [218.5, 6.8, 233.5, 160.8], legN = [6.8, 257.5, 213, 272.5], heart = [218.5, 166.3, 249.5, 252];

const LEDGE = z => [{ mat: 'brick', out: 0.9, z0: z - 1.4, z1: z + 0.4 }, { mat: 'stone', out: 0.5, z0: z + 2.4, z1: z + 3 }];
const mill = i => ({ mat: 'brick', windows: [[1.8, 7.4]], sill: i ? 2.8 : 3, head: i ? 11 : 11.8, arch: 1, stone: true });
const narrow = i => ({ mat: 'brick', windows: [[3.4, 5.8]], sill: 3.4, head: i ? 9.6 : 10.4, arch: 0.8, stone: true });
const inTower = f => TOWERS.some(([x0, y0, x1, y1]) => (f.side === 'W' ? f.at === x0 : f.at === y0 || f.at === y1) && (f.side === 'W' ? f.from >= y0 : f.from >= x0 - 2 && f.to <= x1 + 2));
const faces = f => (inTower(f) ? { bay: 9.2, floor: narrow, parapet: 0 }
  : { bay: f.side === 'S' && f.at === 0 ? 10 : 9.2, floor: mill, parapet: 2.6, bands: LEDGE(TOP), piers: [{ mat: 'brick', width: 1.9, out: 0.5, z0: 0, z1: TOP - 1.4 }], dentils: { mat: 'brick', step: 1.8, width: 0.9, out: 0.7, z0: TOP - 2.8, z1: TOP - 1.4 } });
const run = (side, x0, y0, x1, y1, n, type = 'sh') => Array.from({ length: n }, (_, i) => (side === 'N' || side === 'S' ? [side, x0 + (x1 - x0) * i / n, y0, x0 + (x1 - x0) * (i + 1) / n, y1, type] : [side, x0, y0 + (y1 - y0) * i / n, x1, y0 + (y1 - y0) * (i + 1) / n, type]));

const base = {
  id: 'blanket', name: 'Northern Ohio Blanket Mills', address: '3160 W 33rd St, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, faces, core,
  ground: {                                          // shared rooms in the windowless middle, cars in the deep corner by Paris Avenue
    rooms: [
      ...behind, room('Laundry', [218.5, 6.8, 233.5, 60], ['W', 40]), room('Fitness room', [218.5, 60, 233.5, 110], ['W', 80]), room('Bike room', [218.5, 110, 233.5, 160], ['W', 130]),
      room('Indoor parking', [218.5, 166.3, 280.7, 252], ['W', 172]), room('Waste room', corner, ['E', 210]),
      room('Lobby', [80, 226.3, 104, 252], ['N', 88, 6]), room('Building services', [6.8, 257.5, 78, 272.5], ['S', 50]), room('Administration', [78, 257.5, 112, 272.5], ['S', 88]), room('Storage lockers', [112, 257.5, 233.5, 272.5], ['S', 170]),
    ],
    strips: [],
    flex: [...run('W', 187.3, 12.3, 213, 73, 2), ...run('W', 187.3, 103, 213, 187, 3), ...run('E', 239, 1.3, 264.7, 160, 5), ...run('S', 12.3, 226.3, 80, 252, 2), ...run('S', 104, 226.3, 184.7, 252, 2),
      ...run('N', 1.3, 278, 249.5, 303.7, 8, 'b1'), ...run('E', 255, 257.5, 280.7, 303.7, 1)],
  },
  garage: [['E', W, 194, 210]],
  columns: grid([240, 262], [185, 208, 231]).concat([[92, 240]]), door: 92, doorY: 225, doorWidth: 14, units: [[200, 40], [245, 120], [60, 240], [150, 285], [262, 280]], streets: ['S'], trees: [[20, 214], [50, 214], [124, 214], [150, 214], [156, 30], [156, 130], [156, 160]], view: [-0.7, 0.6, 0.9],
  extra: bins => {
    const [[x0, y0, x1, y1]] = TOWERS, z = TOP + 34;   // the main tower rises three stories above the roof
    bins.brick.push([x0, y0, x0 + 1.3, y1, TOP, z], [x1 - 1.3, y0, x1, y1, TOP, z], [x0, y0, x1, y0 + 1.3, TOP, z], [x0, y1 - 1.3, x1, y1, TOP, z]); bins.stone.push([x0 - 0.5, y0 - 0.5, x1 + 0.5, y1 + 0.5, z, z + 1]);
    for (const h of [TOP + 4, TOP + 14, TOP + 24]) {
      for (const y of [81, 92]) bins.glass.push([x0 - 0.12, y, x0 + 0.1, y + 2.6, h, h + 6.4], [x1 - 0.1, y, x1 + 0.12, y + 2.6, h, h + 6.4]);
      for (const x of [171.6, 179.8]) bins.glass.push([x, y0 - 0.12, x + 2.6, y0 + 0.1, h, h + 6.4], [x, y1 - 0.1, x + 2.6, y1 + 0.12, h, h + 6.4]);
    }
    for (let i = 0; i < 9; i++) bins.brick.push([34 + i * 0.4, 306 + i * 0.4, 46 - i * 0.4, 318 - i * 0.4, i ? i * 9 - 0.1 : 0, (i + 1) * 9]);      // the tapered stack of the old boiler house
  },
  height: TOP + 30, colors: { brick: 0xa85a38, stone: 0xb79f8a }, sf: 124500, price: 799200, inputs: { ast: 760, ab1: 814, ab2: 940, ab3: 1036 }, start: { t: { lihtc: true }, p: { aff: 100 } },
  cost: 'The 2020 proposal to the state points to about $129, before inflation.',
  pictures: [['assets/buildings/blanket-study.jpg', 1440, 1080, 'The 3D study on this site. No photo of this wing with an open license was found.'], ['assets/buildings/blanket-neighbor.jpg', 720, 540, 'The 1913 building of the same company, on Fulton Road, which is not part of this study. ' + COMMONS('Northern Ohio Blanket Mills.JPG', 'Cricchetti', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/')]],
  notes: `
<h3>This building is taken</h3>
<p>It has <a href="https://thelandcle.org/stories/former-horse-blanket-factory-transformed-into-affordable-housing-in-clark-fulton-neighborhood/">already reopened</a> with 60 affordable apartments upstairs and community services on the first floor. The whole project counts <a href="https://neo-trans.blog/?p=39009">112,000 SF</a>. This page is an independent study of the empty shell and is not connected to its owners.</p>
<h3>What is real in the model</h3>
<p>The L-shaped outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, without its small niches. The three floors, the number of window bays, the arched openings, the orange brick, the two stair and elevator towers, the tapered stack and the car entrance on Paris Avenue come from the <a href="https://npgallery.nps.gov/GetAsset/ec2575b3-74c8-45b8-b372-a7413aa7fe61">National Register nomination</a>. The outline and the floors give about 124,500 SF.</p>
<p>The corridors, homes, shops, parking and floor heights are estimated. The new courtyards are a proposal: the National Park Service says that they <a href="https://www.nps.gov/subjects/taxincentives/upload/successful-rehab-atria-lightwells-courtyards.pdf">rarely meet its standards</a> for the historic credits. The construction cost counts the full area in every design.</p>
<h3>Its costs and rents</h3>
<p>Purchase: <a href="https://ohiohome.org/ppd/proposals/2020/FHAct50/NorthernOhioBlanketMills.pdf">$799,200</a>, from the developer's 2020 proposal to the state. The proposal counted $14.4 million of construction. The whole project was planned at $19.9 million and <a href="https://thelandcle.org/stories/former-horse-blanket-factory-transformed-into-affordable-housing-in-clark-fulton-neighborhood/">ended at $41 million</a>.</p>
<p>Affordable rents for 1 and 3 bedrooms are the ends of the range in that proposal, $814 to $1,036. The others are estimated from them. Market rents are downtown averages and are probably high for this neighborhood.</p>`,
};

const levels = [2, 3], east = yards(legE, 2, 26), north = yards(legN, 2, 26), cornerStore = room('Storage lockers', corner, ['E', 210]);
const south = strip('N', 218.5, 166.3, 249.5, 191.3), far = strip('S', 218.5, 227, 249.5, 252);       // around the courtyard in the deep corner
const deep = [
  strip('W', 187.3, 12.3, 223.2, 73), strip('W', 187.3, 103, 223.2, 187), strip('E', 228.7, 1.3, 264.7, 160, [true, false]), strip('E', 244.7, 166.3, 280.7, 303.7, [false, true]),
  strip('S', 12.3, 226.3, 184.7, 262.2), strip('N', 1.3, 267.7, 239.2, 303.7, [true, false]),
];
export default designs(base, [
  { key: 'yards', name: 'Five courtyards', note: 'Five gardens above the ground floor open the dark middle of the wings, and the homes in the middle look into them.',
    courts: [...east.courts, ...north.courts, [219.8, 192.6, 248.2, 225.7]], homes: [{ levels, strips: [...outer, ...east.strips, ...north.strips, south, far] }],
    rooms: () => [...behind, cornerStore, room('Storage lockers', [218.5, 257.5, 249.5, 272.5], ['S', 230])] },
  { key: 'solid', name: 'No courtyard', note: 'The floors stay whole. The middle has no windows, so it holds storage lockers.', homes: [{ levels, strips: outer }],
    rooms: () => [...behind, cornerStore, room('Storage lockers', [218.5, 6.8, 233.5, 160.8], ['E', 90]), room('Storage lockers', heart, ['W', 200]), room('Storage lockers', [6.8, 257.5, 249.5, 272.5], ['S', 120])] },
  { key: 'deep', name: 'Single corridor', note: 'A single corridor per wing replaces the two around the storage band, and the homes grow to 36 feet deep.', homes: [{ levels, strips: deep }],
    rooms: () => [room('Storage', [187.3, 73, 223.2, m1], ['E', 78]), room('Storage', [187.3, m1 + 5.5, 223.2, 103], ['E', 95]), room('Storage', [213, 187, 223.2, m2], ['E', 190]), room('Storage lockers', [187.3, m2 + 5.5, 223.2, 262.2], ['E', 230]), room('Storage lockers', [228.7, 166.3, 239.2, 262.2], ['W', 210])] },
]);
