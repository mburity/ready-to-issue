import { study, room, strip } from './study.js';

// Schofield Building, 1901, by Levi Schofield. Outline and floors come from public sources; the inside is a study.
// The Euclid front is slanted in reality; here it is straight, with about the same floor area. A tall neighbor stands against the east side near Euclid.
const W = 100, D = 178, FLOORS = 14, LEVELS = [0.5, ...Array.from({ length: FLOORS - 1 }, (_, i) => 16 + i * 12.2)], TOP = 174.6;
const strips = [strip('S', 1.3, 1.3, 48.7, 28, [true, false]), strip('W', 1.3, 33.5, 28, 144.5), strip('N', 1.3, 150, 98.7, 176.7, [true, true]), strip('E', 49.5, 77.3, 74.7, 114.7)];
const core = [
  room('Elevators', [33.5, 33.5, 48.7, 57.5], 'W'), room('Shafts', [42, 57.5, 48.7, 71.8]), room('Stair 1', [33.5, 57.5, 42, 71.8], ['W', 60]), room('Stair 2', [78, 135.3, 98.7, 144.5], ['N', 80]),
];
const closets = [room('Storage', [33.5, 77.3, 44, 114.7], ['W', 94]), room('Storage lockers', [39, 120.2, 64.7, 139], ['S', 50]), room('Storage', [64.7, 135.3, 78, 144.5], ['N', 70])];

const STREET = { S: 0, W: 0, N: D }, street = f => STREET[f.side] === f.at;
const front = i => (i < 1 ? { mat: 'stone', windows: [[1.4, 14.4]], sill: 1.4, head: 12.8 } : { mat: 'brick', windows: [[1.6, 5], [6.2, 9.6], [10.8, 14.2]], sill: 2.4, head: 9.4, stone: true, ...(i === FLOORS - 1 && { arch: 1.6 }) });
const light = i => ({ mat: 'brick', windows: [[2, 5.4], [7, 10.4]], sill: 2.6, head: i ? 9 : 11, stone: true });
const LINES = [{ mat: 'stone', out: 1, z0: LEVELS[1] - 1.6, z1: LEVELS[1] - 0.2 }, { mat: 'stone', out: 0.8, z0: LEVELS[3] - 0.9, z1: LEVELS[3] - 0.1 }, { mat: 'stone', out: 0.8, z0: LEVELS[11] - 0.9, z1: LEVELS[11] - 0.1 }, { mat: 'stone', out: 3, z0: TOP - 1.4, z1: TOP + 1 }];
const faces = f => (street(f) ? { bay: 15.8, floor: front, parapet: 3.4, bands: LINES, piers: [{ mat: 'brick', width: 2, out: 0.7, z0: LEVELS[1], z1: LEVELS[11] - 0.9 }], dentils: { mat: 'stone', step: 3, width: 1.3, out: 2.2, z0: TOP - 3, z1: TOP - 1.4 } }
  : f.side === 'E' && f.at > 70 ? { bay: 12.4, floor: light, parapet: 2 } : { bay: 12.4, parapet: 2, floor: () => ({ mat: 'brick', windows: [], sill: 3, head: 9 }) });

export default study({
  id: 'schofield', name: 'Schofield Building', address: '2000 E 9th St, Cleveland', size: [W, D], levels: LEVELS, top: TOP,
  blocks: [[0, 0, 50, 76], [0, 76, 76, 116], [0, 116, 66, 134], [0, 134, W, D]], faces, core, homes: [{ levels: Array.from({ length: FLOORS - 1 }, (_, i) => i + 2), strips }], rooms: level => [closets[0], room(level === 2 ? 'Fitness room' : 'Storage lockers', [39, 120.2, 64.7, 139], ['S', 50]), closets[2]],
  ground: {
    rooms: [
      room('Euclid corner shop', [1.3, 1.3, 32, 28], ['N', 16]), room('Lobby', [32, 1.3, 48.7, 28], ['N', 36, 6]), room('East 9th restaurant', [1.3, 33.5, 28, 90], ['E', 64]), room('East 9th market', [1.3, 90, 28, 144.5], ['E', 116]), room('Alpha Court shop', [1.3, 150, 49, 176.7], ['S', 26]),
      room('Waste room', [33.5, 77.3, 44, 95], ['W', 85]), room('Building services', [33.5, 95, 44, 114.7], ['W', 104]),
      room('Laundry', [39, 120.2, 52, 139], ['S', 44]), room('Administration', [52, 120.2, 64.7, 139], ['S', 57]), room('Bike room', [64.7, 135.3, 78, 144.5], ['N', 70]),
    ],
    strips: [strip('S', 1.3, 1.3, 32, 28, [true, false]), strip('W', 1.3, 33.5, 28, 90), strip('W', 1.3, 90, 28, 144.5), strip('N', 1.3, 150, 49, 176.7, [true, false])],
    flex: [['E', 49.5, 77.3, 74.7, 114.7, 'b2'], ['N', 49, 150, 73.85, 176.7], ['N', 73.85, 150, 98.7, 176.7]],
  },
  door: 36, doorWidth: 9, units: [[14, 60], [14, 120], [54, 90], [40, 160]], streets: ['S', 'W', 'N'], trees: [[14, -9]], view: [-0.62, 0.36, 0.9],
  colors: { brick: 0x8a4436, stone: 0xd0bfa4 }, sf: 177500, price: 18823100,
  cost: 'The last renovation cost about $50 million, for a hotel and 52 apartments, and ended in 2016.',
  pictures: [['assets/buildings/schofield-study.jpg', 1440, 1080, '3D study made for this site. No photo with an open license was found.']],
  notes: `
<h3>This building is taken</h3>
<p>Since 2016 it has held <a href="https://freshwatercleveland.com/breaking-ground/Schofield041216.aspx">a hotel with 122 rooms and six suites, and 52 apartments above it</a>. That renovation cost $50 million, with $5 million in Ohio historic credits. This page is an independent study of the empty shell and is not connected to its owner.</p>
<h3>What is real in the model</h3>
<p>Fourteen floors in brick and terra cotta, built in 1901 by the architect Levi Schofield, according to the same article. The outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, about 12,680 SF per floor and 177,500 SF in all. The front on Euclid is slanted in reality and drawn straight here.</p>
<p>The number and size of the windows, the core, corridors, homes, shops, parking and floor heights are estimated. A tall neighbor covers the side near Euclid.</p>
<h3>One design only</h3>
<p>The building already bends around an open light well, so almost every room is close to a window. A new courtyard would remove homes.</p>
<h3>Its costs</h3>
<p>Purchase: $18,823,100, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>, as a finished hotel. An empty building would cost much less, so the return here looks worse than it was before the renovation.</p>`,
});
