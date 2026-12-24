import { study, room, strip, grid, COMMONS } from './study.js';

// Western Reserve Building, the 1892 wing. Floors and area come from public sources; the slanted rear wall is drawn in steps and the inside is a study.
const W = 113, D = 110, LEVELS = [1, ...Array.from({ length: 7 }, (_, i) => 16 + i * 12.4)], TOP = 103;
const blocks = [[0, 0, W, 40], [12, 40, W, 68], [49, 68, W, 90], [84, 90, W, D]];
const strips = [strip('S', 1.3, 1.3, 111.7, 29, [true, false]), strip('N', 13.3, 36.7, 49.7, 66.7, [true, false]), strip('N', 50.3, 62, 78, 88.7, [true, false]), strip('N', 85.3, 82, 111.7, 108.7, [true, false])];
const core = [room('Stair 1', [49.7, 34.5, 60, 56], ['N', 53]), room('Elevators', [60, 34.5, 78, 44], 'S'), room('Stair 2', [84, 62, 111.7, 76], ['W', 63.4]), room('Shafts', [84, 34.5, 92, 48])];
const LEDGE = [{ mat: 'stone', out: 0.8, z0: 14.4, z1: 15.6 }, { mat: 'stone', out: 0.6, z0: LEVELS[4] - 0.8, z1: LEVELS[4] }, { mat: 'brick', out: 1.6, z0: TOP - 2.4, z1: TOP }];
const burnham = i => (i === 0 ? { mat: 'stone', windows: [[3, 8.4], [10, 15.4]], sill: 2, head: 11 } : { mat: 'brick', windows: [[3, 8], [10.4, 15.4]], sill: 2.6, head: 9.6, stone: i !== 7, ...((i === 3 || i === 6) && { arch: 1.8 }) });
const faces = f => (f.side === 'S' || (f.side === 'W' && f.at < 13) ? { bay: 18.8, floor: burnham, parapet: 4, bands: LEDGE, dentils: { mat: 'brick', step: 2.6, width: 1.1, out: 1.2, z0: TOP - 4, z1: TOP - 2.4 } }
  : f.side === 'E' ? { bay: 14, floor: () => ({ mat: 'brick', windows: [], sill: 3, head: 9 }) } : { bay: 13, floor: () => ({ mat: 'brick', windows: [[2.2, 6.4], [7.8, 12]], sill: 2.8, head: 9.4, stone: true }) });
/** Bay windows of the front, drawn as shallow projections. */
const bays = bins => [9.4, 56.4, 103.6].forEach(x => {
  bins.stone.push([x - 7.4, -2.2, x + 7.4, -0.1, 15.6, 17.6], [x - 7.8, -2.6, x + 7.8, 0, LEVELS[7] - 0.8, LEVELS[7] + 0.4]);
  for (const z of LEVELS.slice(1, 7)) {
    bins.stone.push([x - 7.4, -2.2, x + 7.4, -0.1, z + 9.8, z + 12.6], ...[-7.4, -0.9, 6].map(a => [x + a, -2.2, x + a + 1.6, -0.1, z, z + 9.8]));
    bins.glass.push([x - 5.8, -1.7, x - 0.9, -1.5, z + 1.6, z + 9.8], [x + 0.7, -1.7, x + 6, -1.5, z + 1.6, z + 9.8]);
  }
});

export default study({
  id: 'western-reserve', name: 'Western Reserve Building', address: '1468 W 9th St, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, faces, core, extra: bays,
  homes: [{ levels: [2, 3, 4, 5, 6, 7, 8], strips }],
  rooms: level => [room(level % 3 === 2 ? 'Laundry' : 'Storage lockers', [60, 44, 78, 56], ['E', 47]), room(level === 8 ? 'Fitness room' : level === 2 ? 'Community room' : 'Storage lockers', [92, 34.5, 111.7, 62], ['S', 100]), room('Storage', [84, 48, 92, 62], ['W', 52])],
  ground: {
    rooms: [
      room('Corner restaurant', [1.3, 1.3, 47, 29], ['E', 14]), room('Lobby', [47, 1.3, 65, 29], ['N', 53, 6]), room('East shop', [65, 1.3, 111.7, 29], ['W', 14]),
      room('Laundry', [60, 44, 78, 56], ['E', 47]), room('Mail and parcels', [92, 34.5, 111.7, 62], ['S', 100]), room('Storage', [84, 48, 92, 62], ['W', 52]), room('Bike room', [50.3, 62, 78, 88.7], ['S', 64]), room('Waste room', [85.3, 82, 111.7, 108.7], ['S', 97]),
    ],
    strips: [strip('S', 1.3, 1.3, 47, 29), strip('S', 65, 1.3, 111.7, 29)],
    flex: [['N', 13.3, 36.7, 49.7, 66.7, 'sh']],
  },
  columns: grid([24, 88], [15]), door: 56, units: [[24, 14], [90, 14], [60, 74]], streets: ['S', 'W'], view: [-0.62, 0.4, 0.9],
  colors: { brick: 0x6d4a37, stone: 0xa98660 }, sf: 73200, price: 1970000,
  pictures: [['assets/buildings/western-reserve.jpg', 720, 540, COMMONS('Western Reserve Bldg.jpg', 'LeeG7144', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/')]],
  notes: `
<h3>This building is taken</h3>
<p>A developer <a href="https://www.cleveland.com/realestate-news/2017/11/developer_fred_geis_buys_long-.html">bought it in 2017</a> and kept it as offices. This page is an independent study and is not connected to the owner.</p>
<h3>What is real in the model</h3>
<p><a href="https://ferchillgroup.com/office/western-reserve/">Eight floors, finished in 1892, with a new wing from 1990</a>. The page studies only the old wing. Its outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> and gives about 73,200 SF. The rear wall is slanted in reality and drawn in steps here.</p>
<p>The bay windows and arches follow a photo. The core, corridors, homes, shops and floor heights are estimated. The new wing is the neighbor on the east side, so that wall has no windows.</p>
<h3>Its costs</h3>
<p>Purchase: $1,970,000, the share of the old wing in the <a href="https://www.cleveland.com/realestate-news/2017/11/developer_fred_geis_buys_long-.html">$3.75 million</a> paid in 2017 for both wings, taken by floor area (<a href="https://ferchillgroup.com/office/western-reserve/">139,309 SF</a> in total). Prices have changed since then. Construction starts at $200 per SF, like every building here.</p>`,
});
