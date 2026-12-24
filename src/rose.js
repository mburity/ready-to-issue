import { designs, room, strip, grid } from './study.js';

// Rose Building, 1902. Outline, floors and height come from public sources; the inside is a study.
// The rear wing is slanted in reality; here it is straight, with the same floor area.
const W = 237, FRONT = 94, D = 148, FLOORS = 10, LEVELS = [0.5, ...Array.from({ length: FLOORS - 1 }, (_, i) => 16.5 + i * 16.5)], TOP = 165;
const blocks = [[0, 0, W, FRONT], [20, FRONT, 100, D]];
const strips = [
  strip('S', 1.3, 1.3, 235.7, 28, [true, true]), strip('W', 1.3, 33.5, 28, 60.5), strip('W', 1.3, 66, 28, 92.7, [false, true]), strip('E', 209, 33.5, 235.7, 60.5),
  strip('N', 101.3, 66, 235.7, 92.7, [false, true]), strip('W', 21.3, 95.3, 48, 146.7, [false, true]), strip('E', 72, 95.3, 98.7, 146.7, [false, true]),
], around = [strip('E', 66.5, 33.5, 91.5, 60.5), strip('W', 165, 33.5, 190, 60.5)];
const core = [
  room('Elevators', [33.5, 33.5, 61, 43], 'S'), room('Stair 1', [33.5, 43, 47, 60.5], ['N', 38]), room('Shafts', [47, 43, 61, 60.5]), room('Stair 2', [195.5, 33.5, 203.5, 60.5], ['W', 36]), room('Stair 3', [53.5, 122, 66.5, 146.7], ['E', 126]),
];
const closets = [room('Storage', [33.5, 66, 48, 94], ['E', 70]), room('Storage lockers', [53.5, 66, 66.5, 122], ['W', 90]), room('Storage lockers', [72, 66, 101.3, 94], ['W', 72])];

// Dark iron and wide glass on the first two floors, pale terra cotta above.
const street = i => (i < 2 ? { mat: 'frame', windows: [[1.6, 18.2]], sill: i ? 1.6 : 2, head: 13.4 } : { mat: 'stone', windows: [[2.4, 6.6], [7.8, 12], [13.2, 17.4]], sill: 3, head: 12, ...(i === FLOORS - 1 && { arch: 1.6 }) });
const rear = i => ({ mat: 'brick', windows: [[2.4, 7.6], [9.6, 14.8]], sill: 3, head: i ? 12 : 12.6, stone: true });
const LINES = [{ mat: 'stone', out: 1.2, z0: LEVELS[2] - 1.6, z1: LEVELS[2] }, { mat: 'stone', out: 1, z0: LEVELS[8] - 0.8, z1: LEVELS[8] }, { mat: 'stone', out: 3, z0: TOP - 1, z1: TOP + 1.4 }];
const faces = f => (f.at === 0 || f.at === W ? { bay: 19.75, floor: street, parapet: 3.4, bands: LINES, piers: [{ mat: 'stone', width: 2.6, out: 0.7, z0: LEVELS[2], z1: LEVELS[8] - 0.8 }], dentils: { mat: 'stone', step: 3, width: 1.3, out: 2.2, z0: TOP - 2.6, z1: TOP - 1 } } : { bay: 17.2, floor: rear, parapet: 2 });

const base = {
  id: 'rose', name: 'Rose Building', address: '2060 E 9th St, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, faces, core,
  ground: {
    rooms: [
      room('Prospect corner restaurant', [1.3, 1.3, 60, 28], ['N', 30]), room('East 9th shop', [60, 1.3, 108, 28], ['N', 84]), room('Lobby', [108, 1.3, 130, 28], ['N', 115, 8]), room('East 9th market', [130, 1.3, 188, 28], ['N', 160]), room('Alpha Court shop', [188, 1.3, 235.7, 28], ['N', 198]),
      room('Administration', [66.5, 33.5, 90, 60.5], ['N', 78]), room('Laundry', [90, 33.5, 118, 60.5], ['N', 104]), room('Fitness room', [118, 33.5, 158, 60.5], ['N', 138]), room('Bike room', [158, 33.5, 190, 60.5], ['N', 174]), room('Building services', [209, 33.5, 235.7, 60.5], ['W', 45]),
      room('Indoor parking', [101.3, 66, 235.7, 92.7], ['S', 193]), room('Waste room', [72, 66, 101.3, 94], ['W', 72]), ...closets.slice(0, 2),
    ],
    strips: [strip('S', 1.3, 1.3, 60, 28, [true, false]), strip('S', 60, 1.3, 108, 28), strip('S', 130, 1.3, 188, 28), strip('S', 188, 1.3, 235.7, 28, [false, true])],
    flex: [['W', 1.3, 33.5, 28, 60.5, 'sh'], ['W', 1.3, 66, 28, 92.7, 'sh'], ['W', 21.3, 95.3, 48, 121], ['W', 21.3, 121, 48, 146.7], ['E', 72, 95.3, 98.7, 121], ['E', 72, 121, 98.7, 146.7]],
  },
  garage: [['E', W, 72, 88]], columns: grid([40, 80, 160, 200], [15]).concat(grid([140, 180], [79])), door: 119, doorWidth: 14, units: [[20, 70], [150, 72], [80, 110]], streets: ['S', 'W'], view: [-0.62, 0.42, 0.9],
  colors: { brick: 0xa9785c, stone: 0xddd4c4, pale: 0xe6dfd2, frame: 0x3c4340 }, sf: 318000, price: 9217513, inputs: { hard: 167.37, tmudAward: 7000000, ohioMax: 5000000, aff: 0 }, start: { t: { tmud: true } }, published: 'It is set so that the total matches the $79.0 million published for this building.',
  cost: 'The state lists $79.0 million for this building.',
  pictures: [['assets/buildings/rose-study.jpg', 1440, 1080, '3D study made for this site. No photo with an open license was found.']],
  notes: `
<h3>This building is taken</h3>
<p>Its new owners are turning it into about <a href="https://neo-trans.blog/2026/12/18/cleveland-projects-win-historic-tax-credits/">156 apartments under a hotel brand, with offices and shops</a>. In December 2026 the project won $5 million in Ohio historic credits. This page is an independent study and is not connected to them.</p>
<h3>What is real in the model</h3>
<p><a href="https://en.wikipedia.org/wiki/Rose_Building_(Cleveland)">Ten floors and 165 feet, finished in 1902</a>, by George Horatio Smith. The outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, about 26,600 SF per floor and 266,000 SF in ten floors. The press gives 318,000 SF, probably with the basement and a lower annex, which are not in the model.</p>
<p>The iron and glass of the first two floors and the pale terra cotta above follow a <a href="https://www.freshwatercleveland.com/breaking-ground/The-New-Center-Twice-Over-The-Past-Present-And-Future-Of-The-Rose-Building_010826.aspx">written description</a>. The number and size of the windows, the core, corridors, homes, shops, parking and its entrance are estimated. The rear wing is slanted in reality and drawn straight here.</p>
<p>A new courtyard could cost the project its historic credits.</p>
<h3>The real project in numbers</h3>
<p>Total: <a href="https://content.govdelivery.com/attachments/OHIOGOVERNOR/2026/12/16/file_attachments/3900540/2026%2012XX%20OHPTC%20building%20bios.pdf">$78,979,317 for the Rose Building</a>, about $248 per SF of its 318,000 SF, or $462,000 for each of 171 apartments. The Sloan Building next door, with the 121-room hotel, is another $33,209,963.</p>
<p>Money announced: a $5 million state historic credit for the Rose, a <a href="https://neo-trans.blog/2026/07/01/greater-cleveland-gets-2-tmuds/">$7 million state credit for large mixed projects</a> for both buildings, and <a href="https://signalcleveland.org/cleveland-developers-community-benefit-agreements-list-of-projects-promises/">$13.3 million in city assistance</a>, a loan and future property taxes, also for both. The Port of Cleveland can issue <a href="https://www.portofcleveland.com/port-of-cleveland-board-approves-financing-to-advance-more-than-200-million-in-housing-and-mixed-use-investments-across-northeast-ohio/">up to $120 million in bonds</a>, which are debt.</p>
<p>Program: <a href="https://www.vocon.com/downtowns-project-scarlet-moves-into-construction-phase/">171 apartments, up from 154</a>, with large ones at the top, and a separate entrance and elevators on East 9th Street.</p>
<p>The developer has not published its return. Every return on this page is calculated here, with the rents and running costs under Inputs.</p>
<h3>Its costs</h3>
<p>Purchase: $9.2 million. The two buildings sold together for <a href="https://neo-trans.blog/2026/01/08/medical-mutual-redo-starts-as-project-scarlet/">about $11 million</a> in December 2024, and this is the share of the Rose by floor area. The costs count 318,000 SF, as in the state's list. The model draws the ten floors above ground, 266,000 SF.</p>
<p>Construction, $167 per SF, is what is left of the published total after the purchase and the other costs, which are estimated. The $7 million mixed-use credit (TMUD) is counted whole, although part of it belongs to the hotel. It is sold for 90 cents on the dollar here. The city's money is left out because the split between loan and taxes was not found. Rents are downtown averages, and a hotel brand may charge more.</p>`,
};
const levels = Array.from({ length: FLOORS - 1 }, (_, i) => i + 2), hall = [66.5, 33.5, 190, 60.5];
// 171 homes, 19 on each of nine floors. The developer has not published a floor plan, so their sizes and places are a guess.
const onlyShops = { ...base.ground, flex: base.ground.flex.map(x => [...x.slice(0, 5), 'sh']) };
export default designs(base, [
  { key: 'real', name: 'Published program', note: 'The 171 apartments announced for Project Scarlet, with shops on the ground floor. No floor plan has been published, so the size and place of the homes are a guess.', ground: onlyShops, homes: [{ levels, strips }],
    mixes: [[{ st: 3, b1: 4, b2: 2 }, { b1: 1 }, { b1: 1 }, { b1: 1 }, { st: 1, b1: 2, b2: 2 }, { b3: 1 }, { b3: 1 }]], rooms: () => [...closets, room('Storage lockers', hall, ['N', 120])] },
  { key: 'yard', name: 'Courtyard', note: 'A long garden opens the dark middle above the ground floor. Homes look into it from both ends, and the corridors along it get daylight on the upper floors.', courts: [[92.8, 34.8, 163.7, 59.2]], homes: [{ levels, strips: [...strips, ...around] }], rooms: () => closets },
  { key: 'solid', name: 'No courtyard', note: 'The floors stay whole. The middle has no windows, so it holds storage lockers.', homes: [{ levels, strips }], rooms: () => [...closets, room('Storage lockers', hall, ['N', 120])] },
  { key: 'atrium', name: 'Atrium', note: 'The middle opens from level 2 to a glass roof, with railed galleries around it. It is 27 feet wide and 9 floors deep, so useful daylight should reach only the top 4 or 5 floors.', atria: [hall], homes: [{ levels, strips }], rooms: () => closets },
]);
