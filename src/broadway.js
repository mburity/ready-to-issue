import { study, room, strip } from './study.js';

// 5362 Broadway, 1885, with a warehouse added around 1920. Area and floors come from the press and the broker; the inside is a study.
// A neighbor stands against the first 65 ft of the east wall.
const W = 51, D = 122, BLIND = 65, LEVELS = [0.5, 15, 27.5], TOP = 40;
const strips = [strip('S', 1.3, 1.3, 49.7, 28, [true, false]), strip('W', 1.3, 33.5, 28, 88.5), strip('N', 1.3, 94, 49.7, 120.7, [true, true])];
const core = [room('Stair 1', [33.5, 33.5, 49.7, 50], ['W', 38]), room('Elevator', [33.5, 50, 49.7, 58.5], 'W'), room('Shafts', [33.5, 58.5, 49.7, 62]), room('Stair 2', [33.5, 62, 49.7, 78.5], ['W', 72])];
const front = i => (i ? { mat: 'brick', windows: [[1.7, 5.3], [7.2, 10.8]], sill: 2, head: 9.4, arch: i === 2 ? 1.8 : 0, stone: true } : { mat: 'frame', windows: [[1.2, 11.5]], sill: 1.4, head: 11.8 });
const side = i => ({ mat: 'brick', windows: [[1.7, 4.9], [6.1, 9.3]], sill: i ? 2.4 : 3, head: i ? 9 : 11, stone: true });
const LINES = [{ mat: 'stone', out: 0.8, z0: LEVELS[1] - 1.4, z1: LEVELS[1] - 0.2 }, { mat: 'stone', out: 2, z0: TOP - 1.2, z1: TOP + 0.8 }];
const faces = f => (f.side === 'S' ? { bay: W / 4, floor: front, parapet: 4, bands: LINES, dentils: { mat: 'stone', step: 2.4, width: 1, out: 1.6, z0: TOP - 2.6, z1: TOP - 1.2 } }
  : f.side === 'E' ? { bay: D, parapet: 1.6, floor: i => ({ ...side(i), windows: [76, 88.2, 100.4, 110].map(y => [y + 2, y + 5.4]) }) } : { bay: f.side === 'N' ? W / 4 : D / 11, parapet: 1.6, floor: side });

export default study({
  id: 'broadway', name: '5362 Broadway', address: '5362 Broadway Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, height: TOP + 16, blocks: [[0, 0, W, D]], faces, core, homes: [{ levels: [2, 3], strips }],
  rooms: () => [room('Storage lockers', [33.5, 78.5, 49.7, 88.5], ['W', 82])],
  ground: {
    rooms: [room('Broadway shop', [1.3, 1.3, 34, 28], ['N', 29.5]), room('Lobby', [34, 1.3, 49.7, 28], ['N', 34.6, 6]), room('Waste room', [33.5, 78.5, 49.7, 88.5], ['W', 82]), room('Bike room', [1.3, 33.5, 28, 45], ['E', 38]), room('Building services', [1.3, 45, 28, 56], ['E', 49])],
    strips: [strip('S', 1.3, 1.3, 34, 28, [true, false])], flex: [['W', 1.3, 56, 28, 88.5], ['N', 1.3, 94, 25.5, 120.7], ['N', 25.5, 94, 49.7, 120.7]],
  },
  door: 39, doorWidth: 8, units: [[24, 14], [10, 60], [30, 100]], streets: ['S', 'W'], view: [-0.62, 0.45, 0.9], trees: [[24, -9]],
  extra: bins => {                                   // the turret over the corner of Broadway and Barkwill, in bands of stone under a dark dome
    const z = LEVELS[1], h = TOP + 9, a = -2.6, b = 8.4;
    for (const [mat, d, z0, z1] of [['stone', 0, z, z + 2], ['brick', 0, z + 2, z + 9.4], ['stone', 0, z + 9.4, z + 14.5], ['brick', 0, z + 14.5, z + 21.9], ['stone', 0, z + 21.9, h], ['stone', 0.5, z - 0.8, z], ['stone', 0.4, z + 12, z + 12.5], ['stone', 0.9, h, h + 1]]) bins[mat].push([a - d, a + 1.8, b + d, b - 1.8, z0, z1], [a + 1.8, a - d, b - 1.8, b + d, z0, z1], [a + 0.8 - d, a + 0.8 - d, b - 0.8 + d, b - 0.8 + d, z0, z1]);
    for (let i = 0; i < 14; i++) { const r = 5 * Math.cos(i / 14 * 1.5), c = (a + b) / 2, z0 = h + 1 + 6 * Math.sin(i / 14 * 1.5), z1 = h + 1 + 6 * Math.sin((i + 1) / 14 * 1.5); for (const [p, q] of [[r, r * 0.42], [r * 0.42, r], [r * 0.75, r * 0.75]]) bins.frame.push([c - p, c - q, c + p, c + q, z0, z1]); }
    for (const q of [z + 2, z + 14.5]) bins.glass.push([a + 1.6, a - 0.15, a + 4.8, a, q, q + 7.4], [a + 6.2, a - 0.15, a + 9.4, a, q, q + 7.4], [a - 0.15, a + 1.6, a, a + 4.8, q, q + 7.4], [a - 0.15, a + 6.2, a, a + 9.4, q, q + 7.4]);
  },
  colors: { brick: 0x7f5a42, stone: 0xcbbda4, frame: 0x3a3f3c }, sf: 23784, price: 100000, start: { t: { fed: false, ohio: false } },
  pictures: [['assets/buildings/broadway-study.jpg', 1440, 1080, '3D study made for this site. The <a href="https://neo-trans.blog/2023/04/03/slavic-village-properties-back-on-market/">NEOtrans article</a> shows the building.']],
  notes: `
<h3>This building is for sale</h3>
<p>The <a href="https://realmo.com/listing/5362-broadway-ave-cleveland-oh-44127/15762412">listing</a> asks $100,000 (seen on December 24, 2026) for 23,784 SF. It says that the building is condemned and needs a full gut, so $200 per SF may be too low. Have an engineer look at the structure first.</p>
<h3>What is real in the model</h3>
<p>Three floors of 1885, homes above shops, with a turret at the corner of Barkwill Avenue and a <a href="https://neo-trans.blog/2023/04/03/slavic-village-properties-back-on-market/">warehouse added at the back around 1920</a>. The ground floor was once a nickelodeon. The outline of about 51 by 122 feet follows the lot in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. Three floors of that size give about 18,700 SF, so the listed area probably counts a basement, which is not in the model. The costs use the full 23,784 SF.</p>
<p>The brown brick and the round turret in bands of pale stone, with its dark dome, follow a street photo from the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">city's 2022 property survey</a>. The bay windows in that photo are not drawn. The other windows, core, corridors, homes, shop and floor heights are estimated.</p>
<h3>One design only</h3>
<p>The building is 51 feet wide, so a courtyard would take the space of the homes it lights.</p>
<h3>Its costs and rules</h3>
<p>Purchase: the asking price. Market rents are downtown averages and are probably high for this neighborhood. The <a href="https://en.wikipedia.org/wiki/Broadway_Avenue_Historic_District_(Cleveland,_Ohio)">Broadway Avenue Historic District</a> reaches Barkwill Avenue, but it was not confirmed that this corner is inside it, so the historic credits start turned off. If it is, turn them on.</p>`,
});
