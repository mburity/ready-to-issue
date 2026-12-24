import { designs, room, strip, grid, COMMONS } from './study.js';

// Halle Building, the 1910 and 1914 store on Euclid Avenue. Size comes from public sources; the rear is simplified and the inside is a study with a light court.
const W = 200, D = 128, COURT = [62, 62, 138, 92], LEVELS = [1, 21, ...Array.from({ length: 9 }, (_, i) => 38 + i * 17)], TOP = 191;
const blocks = [[0, 0, W, D]];
const outer = [strip('S', 1.3, 1.3, 198.7, 29, [true, true]), strip('N', 1.3, 99, 198.7, 126.7, [true, true]), strip('W', 1.3, 34.5, 28, 93.3), strip('E', 172, 34.5, 198.7, 93.3)];
// Around the courtyard: homes on the front side and at both short ends. Stairs and elevators fill the two windowless corners by the front corridor.
const around = [strip('N', 60.7, 34.5, 139.3, 60.7), strip('E', 33.5, 62, 60.7, 93.3), strip('W', 139.3, 62, 166.5, 93.3)];
const core = [
  room('Elevators', [33.5, 34.5, 43, 62], 'W'), room('Stair 1', [43, 34.5, 53, 62], ['S', 45]), room('Shafts', [53, 34.5, 60.7, 62], ['S', 55]),
  room('Elevators', [157, 34.5, 166.5, 62], 'E'), room('Stair 2', [147, 34.5, 157, 62], ['S', 149]), room('Shafts', [139.3, 34.5, 147, 62], ['S', 141]),
];
const ends = [room('Storage lockers', [33.5, 62, 60.7, 93.3], ['W', 74]), room('Storage lockers', [139.3, 62, 166.5, 93.3], ['E', 74])];
const LEDGE = [{ mat: 'stone', out: 1, z0: 19.4, z1: 20.8 }, { mat: 'stone', out: 0.6, z0: 36.6, z1: 37.6 }, { mat: 'stone', out: 1, z0: LEVELS[9] - 1.2, z1: LEVELS[9] }, { mat: 'stone', out: 3.4, z0: TOP - 1.4, z1: TOP + 0.8 }];
const store = i => (i === 0 ? { mat: 'pale', windows: [[1.8, 18.2]], sill: 1.6, head: 16 } : { mat: 'pale', windows: [[2.4, 9.2], [10.8, 17.6]], sill: 3, head: i === 1 ? 14 : 13.4, stone: true });
const faces = () => ({ bay: 20, floor: store, parapet: 3, bands: LEDGE, piers: [{ mat: 'pale', width: 2.2, out: 0.5, z0: 20.8, z1: TOP - 1.4 }], dentils: { mat: 'stone', step: 4, width: 1.6, out: 2.6, z0: TOP - 3, z1: TOP - 1.4 } });

const base = {
  id: 'halle', name: 'Halle Building', address: '1228 Euclid Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, faces, core,
  ground: {                                          // cars come in from the rear street into the middle of the block
    rooms: [
      room('Euclid Avenue restaurant', [1.3, 1.3, 64, 29], ['N', 30]), room('West shop', [64, 1.3, 88, 29], ['N', 74]), room('Lobby', [88, 1.3, 112, 29], ['N', 97, 6]), room('East shop', [112, 1.3, 198.7, 29], ['N', 150]),
      room('Administration', [60.7, 34.5, 80, 62], ['S', 68]), room('Laundry', [80, 34.5, 106, 62], ['S', 92]), room('Fitness room', [106, 34.5, 139.3, 62], ['S', 120]),
      room('Bike room', [33.5, 62, 60.7, 78], ['W', 68]), room('Building services', [33.5, 78, 60.7, 93.3], ['W', 84]), room('Storage lockers', [139.3, 62, 166.5, 78], ['E', 68]), room('Waste room', [139.3, 78, 166.5, 93.3], ['E', 84]),
      room('Indoor parking', [60.7, 62, 139.3, 126.7], ['W', 94.5], ['E', 94.5]),
    ],
    strips: [strip('S', 1.3, 1.3, 64, 29), strip('S', 112, 1.3, 198.7, 29)],
    flex: [['W', 1.3, 34.5, 28, 63.9, 'sh'], ['W', 1.3, 63.9, 28, 93.3], ['E', 172, 34.5, 198.7, 63.9, 'sh'], ['E', 172, 63.9, 198.7, 93.3], ['N', 1.3, 99, 31, 126.7], ['N', 31, 99, 60.7, 126.7], ['N', 139.3, 99, 169, 126.7], ['N', 169, 99, 198.7, 126.7]],
  },
  garage: [['N', D, 92, 108]],
  columns: grid([30, 140, 170], [15]).concat(grid([80, 120], [80, 104])), door: 100, doorWidth: 14, units: [[70, 14], [120, 14], [40, 108], [150, 108]], streets: ['S', 'E'], view: [0.6, 0.34, 0.9],
  colors: { brick: 0xcfc9bd, pale: 0xe9e6dc, stone: 0xd9d3c4 }, sf: 281600, price: 9860000,
  pictures: [['assets/buildings/halle.jpg', 720, 540, COMMONS('1910 Euclid Ave facade - Halle Building (46478420584).jpg', 'Tim Evanson', 'CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/')]],
  notes: `
<h3>This building is taken</h3>
<p>K&amp;D <a href="https://en.wikipedia.org/wiki/Halle_Building">bought it in 2014 and opened 122 apartments and 12 penthouses in 2018</a>, with offices on other floors. This page is an independent study of the empty shell and is not connected to its owner.</p>
<h3>What is real in the model</h3>
<p>A department store by Henry Bacon, opened in 1910 and doubled in 1914, faced in cream terracotta. The page studies the main block on Euclid Avenue, about 200 by 128 feet with 11 floors, from the outline in <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. The rest of the complex is drawn as a plain volume in the parcel view.</p>
<p>The courtyard above the ground floor is a proposal, because the floors are too deep for homes. The National Park Service <a href="https://www.nps.gov/subjects/taxincentives/upload/successful-rehab-atria-lightwells-courtyards.pdf">rarely accepts new courts</a> in buildings that use the historic credits. The core, corridors, homes, shops, parking and floor heights are estimated. The car entrance at the rear is an assumption. The area, about 281,600 SF, is the full block in every design.</p>
<h3>Its costs</h3>
<p>Purchase: $9,860,000, the share of this block in the <a href="https://en.wikipedia.org/wiki/Halle_Building">$20 million</a> paid in 2014 for the whole complex of about 525,000 SF. The real conversion cost $60 million.</p>`,
};
const levels = Array.from({ length: 10 }, (_, i) => i + 2), front = room('Storage lockers', [60.7, 34.5, 139.3, 62], ['S', 98]);
export default designs(base, [
  { key: 'yard', name: 'Courtyard', note: 'A garden of 76 by 30 feet above the ground floor. Homes look into it from the front and from both short ends.',
    courts: [[62, 62, 138, 92]], homes: [{ levels, strips: [...outer, ...around] }], rooms: () => [] },
  { key: 'solid', name: 'No courtyard', note: 'The floors stay whole. The middle has no windows, so it holds storage lockers.', homes: [{ levels, strips: outer }], rooms: () => [front, ...ends, room('Storage lockers', [60.7, 62, 139.3, 93.3], ['N', 98])] },
  { key: 'atrium', name: 'Atrium', note: 'The middle opens from level 2 to a glass roof, with railed galleries around it. Daylight fades on the way down: with 10 floors, the lower ones get little of it.',
    atria: [[66.2, 40, 133.8, 93.3]], homes: [{ levels, strips: outer }], rooms: () => ends },
]);
