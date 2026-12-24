import { designs, room, strip, grid, COMMONS } from './study.js';

// The Arcade, 1890: two nine-story towers joined by a five-story arcade under a glass roof. Outline comes from public sources; the inside is a study.
const W = 177, D = 369, HALL = [84, 62, 120, 305], LEVELS = [1, ...Array.from({ length: 8 }, (_, i) => 17 + i * 13)], TOP = 121, LOW = 5;
const blocks = [[36, 0, 146, 62], [0, 305, W, D]], arms = [[44, 62, 84, 305], [120, 62, 160, 305]];
const euclid = strip('S', 37.3, 1.3, 144.7, 29, [true, true]), superior = strip('N', 1.3, 341, 175.7, 367.7, [true, true]);
const low = [euclid, superior, strip('W', 45.3, 62, 72.7, 304), strip('E', 131.3, 62, 158.7, 304)];
const high = [euclid, superior, strip('N', 62, 34.5, 131.3, 60.7), strip('S', 40, 306.3, 165, 335.5)];
const core = [
  room('Elevators', [37.3, 34.5, 53.3, 44], 'S'), room('Shafts', [37.3, 44, 53.3, 60.7]), room('Stair 1', [53.3, 34.5, 62, 60.7], 'S'),
  room('Elevators', [1.3, 326, 17.3, 335.5], 'N'), room('Shafts', [1.3, 306.3, 17.3, 326]), room('Storage', [17.3, 306.3, 31, 335.5], 'N'), room('Stair 2', [31, 306.3, 40, 335.5], 'N'), room('Stair 3', [131.3, 34.5, 144.7, 60.7], 'S'), room('Stair 4', [165, 306.3, 175.7, 335.5], 'N'),
];
/** Windowless rooms beside the towers' corridors. */
const closets = level => (level > LOW ? [] : [
  room('Storage', [62, 34.5, 72.7, 62], 'S'), room('Storage lockers', [40, 306.3, 72.7, 335.5], ['N', 54]), room('Storage lockers', [131.3, 306.3, 165, 335.5], ['N', 150]),
]);
const LEDGE = [{ mat: 'stone', out: 1, z0: 28.6, z1: 29.8 }, { mat: 'stone', out: 1.4, z0: LEVELS[6] - 1.4, z1: LEVELS[6] }, { mat: 'stone', out: 1.8, z0: TOP - 1, z1: TOP + 0.6 }];
const tower = i => (i === 0 ? { mat: 'stone', windows: [[2.6, 15.8]], sill: 2, head: 12 } : i < 6 ? { mat: 'brick', windows: [[2.1, 8.6], [9.8, 16.3]], sill: 2, head: i === 5 ? 11.4 : 11, ...(i === 5 && { arch: 3 }) } : { mat: 'brick', windows: [[2.4, 7.4], [11, 16]], sill: 3, head: 10, stone: true, ...(i === 7 && { arch: 2 }) });
const plain = i => ({ mat: 'brick', windows: [[2, 7.6], [9.4, 15]], sill: 3, head: i ? 10 : 11, stone: true });
const inHall = f => f.upto && f.at >= HALL[0] - 0.5 && (f.side === 'E' || f.side === 'W' ? f.at > 80 && f.at < 125 : f.from > 80 && f.to < 125);
const faces = f => (inHall(f) ? { base: 1, bay: 13.5, parapet: 1, floor: () => ({ mat: 'pale', windows: [[1, 12.5]], sill: 0.4, head: 11 }) }
  : (f.side === 'S' && f.at === 0) || (f.side === 'N' && f.at === D) ? { bay: 18.4, floor: tower, parapet: 4, bands: LEDGE.filter(b => !f.upto || b.z0 < 60), piers: [{ mat: 'brick', width: 3, out: 0.8, z0: f.upto ? 14 : LEVELS[LOW], z1: f.upto ? LEVELS[LOW] : TOP - 1 }] } : { bay: 17, floor: plain, parapet: f.upto ? 1 : 3 });

/** The glass roof over the arcade, in thin steps, with iron ribs. */
const roof = bins => {
  const z = LEVELS[LOW] + 1, n = 9, half = (HALL[2] - HALL[0]) / 2;
  for (let i = 0; i < n; i++) for (const side of [0, 1]) {
    const a = HALL[0] + half * i / n, b = HALL[0] + half * (i + 1) / n, [x0, x1] = side ? [HALL[0] + HALL[2] - b, HALL[0] + HALL[2] - a] : [a, b], h = z + 13 * i / n;
    bins.glass.push([x0, HALL[1], x1, HALL[3], h, h + 0.3]);
    for (let y = HALL[1]; y <= HALL[3]; y += 13.5) bins.frame.push([x0, y - 0.25, x1, y + 0.25, h, h + 1.6]);
  }
};
const SHOP = (HALL[3] - HALL[1]) / 4;

const base = {
  id: 'arcade', name: 'Cleveland Arcade', address: '401 Euclid Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, low: { levels: LOW, blocks: arms }, faces, core, rooms: closets,
  ground: {
    rooms: [
      room('Euclid Avenue restaurant', [37.3, 1.3, 84, 29], ['N', 60]), room('Lobby', [84, 1.3, 120, 29], ['N', 97, 10]), room('East shop', [120, 1.3, 144.7, 29], ['N', 130]),
      room('Administration', [62, 34.5, 84, 60.7], ['S', 72]), room('Waste room', [120, 34.5, 131.3, 60.7], 'S'), ...[0, 1, 2, 3].flatMap(i => { const a = HALL[1] + i * SHOP, b = a + SHOP, c = (a + b) / 2 - 2.5; return [room(`West arcade shop ${i + 1}`, [45.3, a, 84, b], ['E', c, 5]), room(`East arcade shop ${i + 1}`, [120, a, 158.7, b], ['W', c, 5])]; }),
      room('Laundry', [40, 306.3, 60, 335.5], ['N', 48]), room('Fitness room', [60, 306.3, 84, 335.5], ['N', 70]), room('Bike room', [120, 306.3, 165, 335.5], ['N', 140]),
      room('Superior Avenue shop', [1.3, 341, 84, 367.7], ['S', 40]), room('Superior lobby', [84, 341, 120, 367.7], ['S', 97, 10]), room('Superior Avenue market', [120, 341, 175.7, 367.7], ['S', 150]),
    ],
    strips: [strip('S', 37.3, 1.3, 84, 29, [true, false]), strip('N', 1.3, 341, 84, 367.7, [true, false]), strip('N', 120, 341, 175.7, 367.7, [false, true])],
  },
  columns: grid([60, 140], [15]), door: 102, doorWidth: 16, units: [[60, 14], [120, 40], [40, 345], [130, 345]], streets: ['S', 'N'], view: [-0.62, 0.7, 0.9],
  trees: [], colors: { brick: 0x7d5548, stone: 0x8d6d5f, pale: 0xb58a4a }, sf: 269300, price: 15973800,
  pictures: [['assets/buildings/arcade.jpg', 720, 540, COMMONS('Cleveland Arcade facade - Cleveland, Ohio - DSC07967.JPG', 'Daderot', 'CC0')]],
  notes: `
<h3>This building is taken</h3>
<p>Two <a href="https://en.wikipedia.org/wiki/Cleveland_Arcade">nine-story towers joined by a five-story arcade</a>, opened in 1890. It has been a Hyatt hotel with shops since 2001. This page is an independent study and is not connected to its owner.</p>
<h3>What is real in the model</h3>
<p>The outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, and the two towers, the hall about 300 feet long and its glass roof from public descriptions. The front on Euclid Avenue is slanted in reality and drawn straight here, and the side wings are simplified.</p>
<p>In the study the shops stay around the hall and the homes face the outside, reached from the galleries. The core, homes, shops and floor heights are estimated, and so is the area of about 269,300 SF. It is a National Historic Landmark, so any change to the hall would face a strict review.</p>
<h3>Its costs</h3>
<p>Purchase: $15,973,800, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>, as a working hotel. The glass roof and the ironwork would probably cost more than the $200 per SF used at the start.</p>`,
};
// Homes at both ends of the hall look into it too.
const inHallHomes = [strip('N', 84, 34.5, 120, 60.7), strip('S', 84, 306.3, 120, 335.5)], homes = arms => [{ levels: [2, 3, 4, 5], strips: [euclid, superior, ...arms, ...inHallHomes] }, { levels: [6, 7, 8, 9], strips: high }];
const today = low.slice(2), deep = [strip('W', 45.3, 62, 78.5, 304), strip('E', 125.5, 62, 158.7, 304)], hall = room('Arcade hall', [84, 34.5, 120, 335.5], ['S', 92, 20], ['N', 92, 20]);
const plan = rooms => ({ ...base.ground, rooms: [...base.ground.rooms, ...rooms] });
export default designs(base, [
  { key: 'deep', name: 'Deeper homes', note: 'The hall keeps its glass roof. The homes along it grow from 27 to 33 feet deep, and the galleries become 5.5 feet wide.', decks: [HALL], atrium: true, extra: roof, ground: plan([hall]), homes: homes(deep) },
  { key: 'today', name: 'Wide galleries', note: 'The hall keeps its glass roof and galleries 11 feet wide, as today.', decks: [HALL], atrium: true, extra: roof, ground: plan([hall]), homes: homes(today) },
  { key: 'open', name: 'Open courtyard', note: 'The glass roof goes away and the hall becomes a garden street. The glass roof is a landmark, so this design would probably lose the historic credits.',
    gardens: [[...HALL, 1]], ground: plan([room('South hall', [84, 34.5, 120, 62], ['S', 92, 20], ['N', 92, 20]), room('North hall', [84, 305, 120, 335.5], ['S', 92, 20], ['N', 92, 20])]), homes: homes(deep) },
]);
