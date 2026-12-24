import { study, room, strip } from './study.js';

// 4180 Lorain Avenue, a loft warehouse of four floors with a one-story wing around it. Floors, areas and outline come from public sources and the front from a street photo; the inside is a study.
const W = 97, D = 100, EDGE = 38, REAR = 68, LEVELS = [0.5, 17, 29.5, 42], TOP = 54.5;
const blocks = [[EDGE, 0, W, REAR]], low = { levels: 1, blocks: [[0, 0, EDGE, D], [EDGE, REAR, W, D]] };
const strips = [strip('S', 39.3, 1.3, 95.7, 23.8, [true, false]), strip('N', 39.3, 43.2, 95.7, 66.7, [false, true])];
const core = [room('Stair 1', [44.8, 29.3, 61.3, 37.7], ['W', 32]), room('Elevator', [61.3, 29.3, 69.8, 37.7], 'S'), room('Shafts', [69.8, 29.3, 73.7, 37.7]), room('Stair 2', [73.7, 29.3, 90.2, 37.7], ['E', 32])];
// The front: a wide bay of five lights between two narrow bays of three, in every upper floor.
const lights = (from, n, w, gap = 0.5) => Array.from({ length: n }, (_, i) => [from + i * (w + gap), from + i * (w + gap) + w]);
const upper = [...lights(3.2, 3, 3), ...lights(18.6, 5, 4), ...lights(45.8, 3, 3)];
const blank = { bay: 100, floor: () => ({ mat: 'brick', windows: [], sill: 3, head: 9 }) };
const LINES = [{ mat: 'brick', out: 0.5, z0: LEVELS[1] + 0.2, z1: LEVELS[1] + 0.7 }, { mat: 'brick', out: 0.5, z0: LEVELS[1] + 1.2, z1: LEVELS[1] + 1.7 }, { mat: 'stone', out: 1, z0: TOP + 0.4, z1: TOP + 1.2 }];
const faces = f => {
  if (f.upto) {
    if (f.side === 'S') return { bay: W, parapet: 2, floor: () => ({ mat: 'brick', windows: [[3.4, 13], [15.4, 25], [41.4, 53], [56.4, 78], [81.4, 94]], sill: 2, head: 13, stone: true }), bands: [{ mat: 'stone', out: 0.6, z0: LEVELS[1] - 1, z1: LEVELS[1] - 0.2 }] };
    return f.side === 'N' ? { bay: W / 12, parapet: 1.6, floor: () => ({ mat: 'brick', windows: [[1.4, 6.7]], sill: 2.4, head: 10.4, stone: true }) } : { ...blank, parapet: 1.6 };
  }
  if (f.side === 'S') return { base: 1, bay: W - EDGE, parapet: 3, floor: () => ({ mat: 'brick', windows: upper, sill: 3, head: 9 }), bands: LINES };
  if (f.side === 'N') return { base: 1, bay: (W - EDGE) / 7, parapet: 1.6, floor: () => ({ mat: 'brick', windows: [[1.5, 6.9]], sill: 2.6, head: 9.4, stone: true }) };
  return f.side === 'W' ? { base: 1, bay: REAR / 7, parapet: 2, floor: () => ({ mat: 'brick', windows: [[2.4, 7.3]], sill: 2.8, head: 9.2, stone: true }) } : { base: 1, ...blank, parapet: 2 };
};

export default study({
  id: 'lorain', name: '4180 Lorain Avenue', address: '4180 Lorain Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, low, faces, core, homes: [{ levels: [2, 3, 4], strips }],
  ground: {
    rooms: [
      room('Corner cafe restaurant', [1.3, 1.3, 27, 23.8], ['N', 12]), room('Lobby', [27, 1.3, 39.3, 23.8], ['N', 30, 6]), room('Lorain shop', [39.3, 1.3, 67, 23.8], ['N', 52]), room('Side shop', [67, 1.3, 95.7, 23.8], ['N', 80]),
      room('Fitness room', [1.3, 29.3, 39.3, 45], ['E', 36]), room('Bike room', [1.3, 45, 39.3, 57], ['E', 49]), room('Laundry', [1.3, 57, 39.3, 68.5], ['E', 61]),
      room('Storage lockers', [44.8, 43.2, 69, 68.5], ['S', 55]), room('Building services', [69, 43.2, 87.2, 68.5], ['S', 75]), room('Waste room', [87.2, 43.2, 95.7, 68.5], ['S', 90]),
    ],
    strips: [strip('S', 1.3, 1.3, 27, 23.8), strip('S', 39.3, 1.3, 95.7, 23.8)], flex: [['N', 1.3, 74, 25.55, 98.7], ['N', 25.55, 74, 49.8, 98.7], ['N', 49.8, 74, 72.7, 98.7], ['N', 72.7, 74, 95.7, 98.7]],
  },
  door: 33, doorWidth: 6, units: [[48, 8], [80, 50]], streets: ['S'], view: [-0.62, 0.42, 0.9], trees: [[8, -9], [20, -9]],
  extra: bins => {                                   // brick piers between the bays, with stone brackets under the roof, and the stone frame of the door
    for (const [a, b] of [[38, 40.4], [52.4, 55.4], [79.6, 82.6], [94.6, 97]]) {
      bins.brick.push([a, -0.6, b, 0, 0, TOP + 0.4]);
      bins.stone.push([a - 0.2, -1.2, a + 0.6, 0, TOP - 2.4, TOP + 0.4], [b - 0.6, -1.2, b + 0.2, 0, TOP - 2.4, TOP + 0.4]);
    }
    bins.stone.push([28.6, -0.7, 30, 0, 0, 11], [36, -0.7, 37.4, 0, 0, 11], [28.2, -1, 37.8, 0, 11, 12], [29.6, -0.9, 36.4, 0, 12, 12.9], [31.4, -0.9, 34.6, 0, 12.9, 13.7]);
  },
  colors: { brick: 0x8a4536, stone: 0xc3b8a2, frame: 0x59605d }, sf: 21657, price: 1800000, start: { t: { fed: false, ohio: false } },
  pictures: [['assets/buildings/lorain-study.jpg', 1440, 1080, '3D study made for this site. The <a href="https://realmo.com/listing/4180-lorain-ave-cleveland-oh-44113/13435766">listing</a> shows the building.']],
  notes: `
<h3>This building is for sale</h3>
<p>The <a href="https://realmo.com/listing/4180-lorain-ave-cleveland-oh-44113/13435766">listing</a> gives $1,800,000 in its summary (seen on December 24, 2026) but asks buyers to call for the price, so confirm it. It has been on the market for almost two years. The county valued it at $283,900 in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>.</p>
<h3>What is real in the model</h3>
<p>A brick and concrete loft warehouse of four floors, about 4,000 SF each, with a one-story part beside and behind it, 21,657 SF in total. The front follows a street photo from the same survey: three bays of long windows, stone brackets under the roof and a stone doorway in the lower wing. The size of the ground floor comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. The year was not found.</p>
<p>The split between the tall and the low part is measured from the photo and the floor areas. The windows at the back, core, corridors, homes, shops and floor heights are estimated. On the street, glass block sits high in the wall today. The study opens the wall below it for shop windows.</p>
<h3>One design only</h3>
<p>The four floors are only 59 feet wide, so a courtyard would take the space of the homes it lights.</p>
<h3>Its costs and rules</h3>
<p>The asking price is about $83 per SF, which weighs on the return. The lot has a yard of about 90 feet behind the building that can take the cars. In June 2026 the state gave <a href="https://content.govdelivery.com/attachments/OHIOGOVERNOR/2026/06/23/file_attachments/3692549/OHPTC%20Round%2036%20Awards.pdf">$400,000 in historic credits</a> to the Schaefer Wagon Company factory at 4166-80 Lorain, which covers this address, for a $4 million project with an arts-focused shop. Ask whether the sale includes that project. The historic credits start turned off here.</p>`,
});
