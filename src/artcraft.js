import { designs, room, strip, grid } from './study.js';

// ArtCraft Building, 1914. Outline, floors and area come from public sources; the inside is a study.
// The building has a small light court at the rear. The study makes it deeper above the ground floor.
const W = 270, D = 150, CUT = 66, YARD = 107, C = [107, 167], FLOORS = 7, LEVELS = [0.5, ...Array.from({ length: FLOORS - 1 }, (_, i) => 16 + i * 13)], TOP = 16 + (FLOORS - 1) * 13;
const blocks = [[0, 0, W, YARD], [0, YARD, C[0], D], [C[1], YARD, W, D]];
const strips = [
  strip('S', 1.3, 1.3, 135, 32.3, [true, false]), strip('S', 135, 1.3, 268.7, 32.3, [false, true]), strip('W', 1.3, 37.8, 32.3, 112.2), strip('E', 237.7, 37.8, 268.7, 112.2),
  strip('N', 1.3, 117.7, 105.7, 148.7, [true, true]), strip('N', 168.3, 117.7, 268.7, 148.7, [true, true]),
], around = [strip('E', 74.7, 66, 105.7, 112.2), strip('W', 168.3, 66, 198.3, 112.2), strip('N', 107, 37.8, 167, 64.7)];
const cores = [[37.8, 69.2], [203.8, 232.2]];
const core = cores.flatMap(([a, b], i) => {
  const m = (a + b) / 2;
  return [room(`Stair ${2 * i + 1}`, [a, 37.8, m, 49.8], ['S', a + 3]), room('Elevators', [m, 37.8, b, 49.8], 'S'), room(`Stair ${2 * i + 2}`, [a, 102.2, m, 112.2], ['N', a + 3]), room('Shafts', [m, 102.2, b, 112.2])];
});
const middle = cores.map(([a, b]) => [a, 49.8, b, 102.2]), nooks = [[74.7, 37.8, 107, 66], [167, 37.8, 198.3, 66]];

const loft = i => ({ mat: 'brick', windows: [[1.8, 16.2]], sill: i ? 2.4 : 2, head: i ? 11 : 13, stone: true });
const LINES = z => [{ mat: 'stone', out: 0.7, z0: LEVELS[1] - 1.8, z1: LEVELS[1] - 0.4 }, { mat: 'stone', out: 0.6, z0: LEVELS[6] - 0.8, z1: LEVELS[6] }, { mat: 'stone', out: 1.6, z0: z - 0.6, z1: z + 0.8 }];
const street = () => ({ bay: 18, parapet: 4, floor: loft, bands: LINES(TOP), piers: [{ mat: 'brick', width: 2.6, out: 0.7, z0: 0, z1: TOP - 0.6 }] });
const faces = f => (f.side === 'N' && f.at === YARD ? { bay: 15, parapet: 3, floor: loft } : { ...street(), bands: f.side === 'N' ? [] : LINES(TOP) });

const base = {
  id: 'artcraft', name: 'ArtCraft Building', address: '2530 Superior Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, faces, core,
  ground: {
    rooms: [
      room('Superior restaurant', [1.3, 1.3, 62, 32.3], ['N', 40]), room('Gallery shop', [62, 1.3, 124, 32.3], ['N', 90]), room('Lobby', [124, 1.3, 146, 32.3], ['N', 131, 8]), room('Maker market', [146, 1.3, 208, 32.3], ['N', 180]), room('Corner shop', [208, 1.3, 268.7, 32.3], ['N', 235]),
      room('Fitness room', middle[0], ['E', 80]), room('Bike room', middle[1], ['W', 80]), room('Administration', [74.7, 37.8, 107, 52], ['W', 42]), room('Building services', [167, 37.8, 198.3, 52], ['E', 42]),
      room('Indoor parking', [[107, 37.8], [167, 37.8], [167, 52], [198.3, 52], [198.3, 112.2], [168.3, 112.2], [168.3, 105.7], [105.7, 105.7], [105.7, 112.2], [74.7, 112.2], [74.7, 52], [107, 52]], ['W', 84, 14], ['E', 84, 14]),
      room('Laundry', [1.3, 117.7, 54, 148.7], ['S', 24]), room('Rear workshop and shop', [54, 117.7, 105.7, 148.7], ['S', 78]), room('Rear workshop and shop', [168.3, 117.7, 220, 148.7], ['S', 185]), room('Waste room', [220, 117.7, 268.7, 148.7], ['S', 240]),
    ],
    strips: [strip('S', 1.3, 1.3, 62, 32.3, [true, false]), strip('S', 62, 1.3, 124, 32.3), strip('S', 146, 1.3, 208, 32.3), strip('S', 208, 1.3, 268.7, 32.3, [false, true]), strip('N', 54, 117.7, 105.7, 148.7, [false, true]), strip('N', 168.3, 117.7, 220, 148.7, [true, false])],
    flex: [0, 1, 2].flatMap(i => [['W', 1.3, 37.8 + i * 24.8, 32.3, 62.6 + i * 24.8, i ? 'b1' : 'sh'], ['E', 237.7, 37.8 + i * 24.8, 268.7, 62.6 + i * 24.8, i ? 'b1' : 'sh']]),
  },
  garage: [['N', YARD, 129, 145]],
  columns: grid([90, 126, 148, 184], [60, 84]).concat(grid([36, 90, 162, 234], [16])), door: 135, doorWidth: 14, units: [[60, 60], [130, 40], [215, 70], [90, 125]], streets: ['S', 'E', 'W'], view: [0.62, 0.42, 0.9],
  extra: bins => {                                                       // the water tower of the sprinklers
    for (const [x, y] of [[84, 14], [94, 14], [84, 24], [94, 24]]) bins.metal.push([x, y, x + 0.8, y + 0.8, TOP - 0.2, TOP + 16]);
    bins.metal.push([82.5, 12.5, 96.5, 26.5, TOP + 16, TOP + 30]);
  },
  colors: { brick: 0x6f4238, stone: 0xc9beab, pale: 0xddd3c2 }, sf: 259800, price: 1848600,
  cost: 'An earlier plan by K&amp;D had 159 homes. Its construction cost was not found.',
  pictures: [['assets/buildings/artcraft-study.jpg', 1440, 1080, '3D study made for this site. No open photo of the building was found.']],
  notes: `
<h3>This building is taken</h3>
<p>It is becoming the <a href="https://neo-trans.blog/2026/05/01/new-construction-renovations-foster-superior-walkability/">new Cleveland police headquarters</a>, a $90 million project. For decades it had low-rent artist studios. Before that, in 2021 and 2022, a developer <a href="https://neo-trans.blog/?p=15479">wanted to make 159 live-work apartments</a> here. This page is an independent study of that other future and is not connected to the city or the owners.</p>
<h3>What is real in the model</h3>
<p>From the same <a href="https://neo-trans.blog/?p=15479">article</a>: seven floors, 259,847 SF, brick, single-pane windows and a water tower on the roof, built in 1914 (another source says 1919). The outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, straightened to right angles.</p>
<p>The dark brick and the wide windows, one in each bay, follow a street photo from the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">city's 2022 property survey</a>. The core, corridors, homes, shops, parking and floor heights are estimated.</p>
<h3>The deeper light court is a proposal</h3>
<p>The building is 150 ft deep and has a small court at the rear. The first design makes this court 41 ft deeper above the ground floor. Cars enter through the real court, which is an assumption. The National Park Service says that such cuts <a href="https://www.nps.gov/subjects/taxincentives/upload/successful-rehab-atria-lightwells-courtyards.pdf">rarely meet its standards</a>, so the historic credits, which start turned on, are not certain.</p>
<h3>Its costs</h3>
<p>Purchase: $1,848,600, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>, before the work began. The construction area counts all 259,800 SF.</p>`,
};
const levels = [2, 3, 4, 5, 6, 7], locker = [...middle, ...nooks].map((r, i) => room('Storage lockers', r, [['E', 80], ['W', 80], ['S', 88], ['S', 180]][i])), courts = [[C[0], CUT, C[1], YARD]];
export default designs(base, [
  { key: 'deep', name: 'Deeper court', note: 'The rear court grows 41 feet toward the street, with a garden on the roof of the parking. Homes look into it from three sides.', courts, homes: [{ levels, strips: [...strips, ...around] }], rooms: () => locker },
  { key: 'atrium', name: 'Court and two atriums', note: 'The deeper court, and the dark middle of each wing opens from level 2 to a glass roof. The corridors along it become galleries with daylight, and the storage goes away.', courts, atria: middle, homes: [{ levels, strips: [...strips, ...around] }], rooms: () => locker.slice(2) },
  { key: 'today', name: 'Current court', note: 'The rear court keeps its size. The middle of the floors has no windows, so it holds storage lockers.', homes: [{ levels, strips }],
    rooms: () => [...locker.slice(0, 2), room('Storage lockers', [[74.7, 37.8], [198.3, 37.8], [198.3, 112.2], [168.3, 112.2], [168.3, 105.7], [105.7, 105.7], [105.7, 112.2], [74.7, 112.2]], ['S', 135])] },
]);
