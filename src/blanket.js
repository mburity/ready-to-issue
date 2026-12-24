import { study, room, strip, grid, COMMONS } from './study.js';

// Northern Ohio Blanket Mills, an L-shaped mill around its yard. Outline comes from public sources; small niches are left out and the inside is a study.
const W = 282, D = 305, LEVELS = [1, 16, 30], TOP = 44;
const blocks = [[186, 0, 266, 165], [186, 165, W, D], [0, 225, 186, D]];
const strips = [
  strip('W', 187.3, 1.3, 213, 223.7, [true, false]), strip('E', 239, 1.3, 264.7, 160, [true, false]), strip('E', 255, 166.3, 280.7, 303.7, [false, true]),
  strip('S', 1.3, 226.3, 184.7, 252, [true, false]), strip('N', 1.3, 278, 255, 303.7, [true, false]),
];
const core = [
  room('Stair 1', [218.5, 1.3, 233.5, 22], ['W', 14]), room('Elevators', [218.5, 100, 233.5, 116], 'W'), room('Shafts', [218.5, 116, 233.5, 124]), room('Stair 2', [184.7, 223.7, 213, 236], ['E', 228]),
  room('Laundry', [218.5, 124, 233.5, 160], ['W', 140]), room('Stair 3', [1.3, 257.5, 24, 272.5], ['S', 19]), room('Elevators', [100, 257.5, 116, 272.5], 'S'), room('Storage', [184.7, 236, 213, 252], ['E', 242]),
];
const dark = { a: [218.5, 22, 233.5, 100], b: [239, 166.3, 249.5, 272.5], c: [24, 257.5, 100, 272.5], d: [116, 257.5, 233.5, 272.5], e: [218.5, 166.3, 233.5, 252] };
const LEDGE = [{ mat: 'brick', out: 0.9, z0: TOP - 1.4, z1: TOP + 0.4 }, { mat: 'stone', out: 0.5, z0: TOP + 2.4, z1: TOP + 3 }];
const mill = i => ({ mat: 'brick', windows: [[3.4, 14]], sill: i ? 2.8 : 3, head: i ? 11 : 11.8, stone: true });
const faces = () => ({ bay: 17.4, floor: mill, parapet: 2.6, bands: LEDGE, piers: [{ mat: 'brick', width: 2.8, out: 0.5, z0: 0, z1: TOP - 1.4 }], dentils: { mat: 'brick', step: 2, width: 0.9, out: 0.7, z0: TOP - 2.6, z1: TOP - 1.4 } });

export default study({
  id: 'blanket', name: 'Northern Ohio Blanket Mills', address: '3160 W 33rd St, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, faces, core,
  homes: [{ levels: [2, 3], strips }], shares: { st: 0.12, b1: 0.4, b2: 0.36, b3: 0.12 },
  rooms: level => [room(level === 2 ? 'Fitness room' : 'Storage lockers', dark.a, ['E', 60]), room('Storage lockers', dark.b, ['W', 220]), room('Storage lockers', dark.c, ['N', 60]), room(level === 2 ? 'Community room' : 'Work lounge', dark.d, ['S', 170]), room('Bike room', dark.e, ['W', 200])],
  ground: {
    rooms: [
      room('West 33rd shop', [187.3, 1.3, 213, 60], ['E', 40]), room('East shop', [239, 1.3, 264.7, 60], ['W', 40]), room('Storage lockers', dark.a, ['E', 60]),
      room('Fitness room', [239, 60, 264.7, 110], ['W', 80]), room('Community lounge', [239, 110, 264.7, 160], ['W', 130]), room('Bike room', dark.e, ['W', 200]), room('Building services', dark.b, ['W', 220]),
      room('Indoor parking', [255, 166.3, 280.7, 303.7], ['W', 230, 12]), room('Storage lockers', dark.c, ['N', 60]), room('Mail and parcels', dark.d, ['S', 170]), room('Waste room', [230, 278, 255, 303.7], ['S', 240]),
      room('Yard restaurant', [1.3, 226.3, 80, 252], ['N', 50]), room('Lobby', [80, 226.3, 104, 252], ['N', 88, 6]), room('Yard shop', [104, 226.3, 184.7, 252], ['N', 140]),
    ],
    strips: [strip('W', 187.3, 1.3, 213, 60, [true, false]), strip('E', 239, 1.3, 264.7, 60, [true, false]), strip('S', 1.3, 226.3, 80, 252, [true, false]), strip('S', 104, 226.3, 184.7, 252)],
    flex: [...[0, 1, 2, 3, 4].map(i => ['W', 187.3, 60 + i * 32.74, 213, 92.74 + i * 32.74, i % 2 ? 'b1' : 'sh']), ...[0, 1, 2, 3, 4, 5, 6].map(i => ['N', 1.3 + i * 32.67, 278, 33.97 + i * 32.67, 303.7])],
  },
  columns: grid([30, 60, 125, 160], [240]), door: 92, doorY: 225, doorWidth: 14, units: [[200, 60], [245, 100], [60, 240], [150, 285], [262, 230]], streets: ['S'], trees: [[20, 214], [50, 214], [134, 214], [164, 214], [176, 30], [176, 70], [176, 110], [176, 150]], view: [-0.7, 0.6, 0.9],
  extra: bins => {                                   // the elevator tower and the boiler stack in the photo
    bins.brick.push([98, 256, 118, 274, TOP, TOP + 18]); bins.stone.push([97.6, 255.6, 118.4, 274.4, TOP + 18, TOP + 18.8]);
    bins.brick.push([168, 286, 177, 295, TOP, TOP + 17]); bins.stone.push([167.6, 285.6, 177.4, 295.4, TOP + 17, TOP + 17.8]);
  },
  colors: { brick: 0x94402f, stone: 0xb79f8a }, sf: 124500, price: 799200, inputs: { ast: 760, ab1: 814, ab2: 940, ab3: 1036 }, start: { t: { lihtc: true }, p: { aff: 100 } },
  cost: 'The 2020 proposal to the state points to about $129, before inflation.',
  pictures: [['assets/buildings/blanket.jpg', 720, 540, COMMONS('Northern Ohio Blanket Mills.JPG', 'Cricchetti', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/')]],
  notes: `
<h3>This building is taken</h3>
<p>It has <a href="https://thelandcle.org/stories/former-horse-blanket-factory-transformed-into-affordable-housing-in-clark-fulton-neighborhood/">already reopened</a> with 60 affordable apartments upstairs and about 40,000 SF of health and community services on the first floor. This page is an independent study of the empty shell and is not connected to its owners.</p>
<h3>What is real in the model</h3>
<p>The L-shaped outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, without its small niches, and the three floors from a photo. Together they give about 124,500 SF. The windows and the brick follow the same photo.</p>
<p>The core, corridors, homes, shops, parking and floor heights are estimated.</p>
<h3>Its costs and rents</h3>
<p>Purchase: <a href="https://ohiohome.org/ppd/proposals/2020/FHAct50/NorthernOhioBlanketMills.pdf">$799,200</a>, from the developer's 2020 proposal to the state. The proposal counted $14.4 million of construction. The whole project was planned at $19.9 million and <a href="https://thelandcle.org/stories/former-horse-blanket-factory-transformed-into-affordable-housing-in-clark-fulton-neighborhood/">ended at $41 million</a>.</p>
<p>Affordable rents for 1 and 3 bedrooms are the ends of the range in that proposal, $814 to $1,036. The others are estimated from them. Market rents are downtown averages and are probably high for this neighborhood.</p>`,
});
