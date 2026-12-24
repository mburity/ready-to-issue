import { designs, room, strip } from './study.js';

// Johnson Block: three joined buildings at West 6th Street and St. Clair Avenue, 1851 to 1854. Outline and floors come from public sources; the inside is a study.
// A neighbor stands against the west wall. Another, of one floor, covers the ground floor at the rear.
const W = 155, D = 77, LEVELS = [0.5, 15.5, 28.5, 41.5], TOP = 54;
const core = [room('Stair 1', [6.8, 32, 25.3, 45], ['S', 8]), room('Elevators', [60, 32, 76, 45], 'S'), room('Shafts', [76, 32, 86, 45]), room('Stair 2', [102.5, 32, 121, 45], ['S', 104])];
const homes = [{ levels: [2, 3, 4], strips: [strip('S', 1.3, 1.3, 153.7, 26.5, [false, true]), strip('N', 1.3, 50.5, 153.7, 75.7, [false, true])] }];
const lockers = [room('Storage', [86, 32, 102.5, 45], ['S', 92]), room('Storage lockers', [121, 32, 148.2, 45], ['S', 133])];
// one corridor: the stairs and elevators stand at the two ends, behind the rear wall
const ends = [room('Stair 1', [1.3, 41.4, 12.3, 75.7], ['S', 5]), room('Elevators', [12.3, 41.4, 28.3, 51], 'S'), room('Shafts', [12.3, 51, 28.3, 75.7]), room('Stair 2', [142.7, 41.4, 153.7, 75.7], ['S', 147])];
const deep = [{ levels: [2, 3, 4], strips: [strip('S', 1.3, 1.3, 153.7, 35.9, [false, true]), strip('N', 35, 41.4, 142.7, 75.7)] }];

const BAY = W / 11, tall = i => (i ? { mat: 'brick', windows: [[1.8, 5.8], [8.3, 12.3]], sill: 2.2, head: 9.8, arch: i === 3 ? 1.8 : 0, stone: true } : { mat: 'frame', windows: [[1.3, BAY - 1.3]], sill: 1.4, head: 12.2 });
const LINES = [{ mat: 'stone', out: 0.8, z0: LEVELS[1] - 1.6, z1: LEVELS[1] - 0.3 }, { mat: 'stone', out: 2, z0: TOP - 1, z1: TOP + 0.8 }];
const faces = f => (f.side === 'S' || f.side === 'E' ? { bay: f.side === 'S' ? BAY : D / 5.5, floor: tall, parapet: 3.4, bands: LINES, piers: [{ mat: 'brick', width: 1.4, out: 0.5, z0: LEVELS[1], z1: TOP - 1 }] }
  : { bay: f.side === 'N' ? BAY : 14, parapet: 1.8, floor: i => ({ mat: 'brick', windows: i && f.side === 'N' ? [[1.8, 5.8], [8.3, 12.3]] : [], sill: 2.4, head: 9.4, stone: true }) });

const base = {
  id: 'johnson-block', name: 'Johnson Block', address: '1352-1388 W 6th St, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks: [[0, 0, W, D]], faces, core, homes,
  ground: {
    rooms: [
      room('West 6th restaurant', [1.3, 1.3, 58, 26.5], ['N', 30]), room('Lobby', [58, 1.3, 78, 26.5], ['N', 65, 6]), room('West 6th shop', [78, 1.3, 114, 26.5], ['N', 96]), room('St. Clair corner restaurant', [114, 1.3, 153.7, 26.5], ['N', 118]),
      room('Fitness room', [1.3, 50.5, 44, 75.7], ['S', 22]), room('Laundry', [44, 50.5, 68, 75.7], ['S', 55]), room('Bike room', [68, 50.5, 96, 75.7], ['S', 80]), room('Building services', [96, 50.5, 121.5, 75.7], ['S', 108]),
      room('Storage', [25.3, 32, 60, 45], ['S', 42]), room('Waste room', [86, 32, 102.5, 45], ['N', 92]),
    ],
    strips: [strip('S', 1.3, 1.3, 58, 26.5), strip('S', 78, 1.3, 114, 26.5), strip('S', 114, 1.3, 153.7, 26.5, [false, true])],
    flex: [['E', 127, 32, 153.7, 53.8, 'sh'], ['E', 127, 53.8, 153.7, 75.7, 'sh']],
  },
  door: 63, doorWidth: 10, units: [[30, 14], [120, 14], [40, 56], [128, 56]], streets: ['S', 'E'], view: [0.62, 0.42, 0.9],
  colors: { brick: 0x8f5a45, stone: 0xb3aca0, frame: 0x3c4a4a }, sf: 46900, price: 3869900,
  cost: 'The owner plans about $17.1 million for 54 apartments on the three upper floors.',
  pictures: [['assets/buildings/johnson-block-study.jpg', 1440, 1080, '3D study made for this site. No photo with an open license was found.']],
  notes: `
<h3>This building is taken</h3>
<p>In June 2025 its project won <a href="https://content.govdelivery.com/attachments/OHIOGOVERNOR/2025/06/25/file_attachments/3302830/Historic%20Round%2034.pdf">$2 million in Ohio historic credits</a>. The plan is 54 market-rate apartments on the three upper floors, for $17.1 million, with the shops staying on the ground floor. This page is an independent study and is not connected to it.</p>
<h3>What is real in the model</h3>
<p>Three joined buildings, <a href="https://neo-trans.blog/2025/06/25/fenn-tower-leads-historic-tax-credit-winners/">built between 1851 and 1854</a>, with four floors. The outline, about 155 by 77 feet, comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. Together they give about 46,900 SF.</p>
<p>The three fronts differ in reality and are drawn as one here. The arched top floor, stone sills and dark shop fronts follow a street photo of one of them from the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">city's 2022 property survey</a>. The core, corridors, homes, shops and floor heights are estimated. A neighbor covers one end, and another covers the ground floor at the rear.</p>
<h3>Its costs</h3>
<p>Purchase: $3,869,900, the value of the parcels in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. An owner would probably ask for more.</p>`,
};
export default designs(base, [
  { key: 'single', name: 'One corridor', note: 'A single corridor in the middle and deeper homes on both sides. The stairs and elevators move to the ends.', core: ends, homes: deep, rooms: () => [room('Storage', [28.3, 41.4, 35, 75.7], ['S', 30])],
    ground: {
      rooms: [
        room('West 6th restaurant', [1.3, 1.3, 58, 35.9], ['N', 40]), room('Lobby', [58, 1.3, 78, 35.9], ['N', 65, 6]), room('West 6th shop', [78, 1.3, 114, 35.9], ['N', 96]), room('St. Clair corner restaurant', [114, 1.3, 153.7, 35.9], ['N', 124]),
        room('Waste room', [28.3, 41.4, 48, 75.7], ['S', 36]), room('Laundry', [48, 41.4, 68, 75.7], ['S', 56]), room('Bike room', [68, 41.4, 90, 75.7], ['S', 78]), room('Fitness room', [90, 41.4, 122, 75.7], ['S', 104]), room('Building services', [122, 41.4, 142.7, 75.7], ['S', 130]),
      ],
      strips: [strip('S', 1.3, 1.3, 58, 35.9), strip('S', 78, 1.3, 114, 35.9), strip('S', 114, 1.3, 153.7, 35.9, [false, true])],
    } },
  { key: 'double', name: 'Two corridors', note: 'Homes on both long sides, each with its own corridor. Stairs, elevators and lockers fill the dark middle.', rooms: () => [room('Storage lockers', [25.3, 32, 60, 45], ['S', 42]), ...lockers] },
  { key: 'atrium', name: 'Atrium', note: 'The dark middle opens from level 2 to a glass roof, and the two corridors become galleries with railings. The well is 13 feet wide.', atria: [[25.3, 32, 60, 45], [121, 32, 148.2, 45]], rooms: () => lockers.slice(0, 1) },
]);
