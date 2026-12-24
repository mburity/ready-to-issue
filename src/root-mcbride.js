import { designs, room, strip, grid } from './study.js';

// Root-McBride Building, 1884. Outline and floors come from public sources; the inside is a study.
// Neighbors stand against the east and north walls, so there are windows only on West 6th Street and on the lane.
const W = 112, D = 150, FLOORS = 6, LEVELS = [0.5, ...Array.from({ length: FLOORS - 1 }, (_, i) => 15.5 + i * 13)], TOP = 81;
const outer = [strip('S', 1.3, 1.3, 110.7, 28, [true, false]), strip('W', 1.3, 33.5, 28, 148.7)];
const around = [strip('N', 44.5, 33.5, 105.2, 60.2), strip('S', 44.5, 116.5, 105.2, 143.2)], court = [45.8, 61.5, 103.9, 115.2];
const core = [room('Stair 1', [33.5, 33.5, 44.5, 52], ['W', 37]), room('Elevators', [33.5, 52, 44.5, 76], 'W'), room('Shafts', [33.5, 76, 44.5, 88]), room('Stair 2', [33.5, 93, 44.5, 112], ['W', 98])];
const closets = [room('Storage', [33.5, 112, 44.5, 143.2], ['W', 126])];

const front = i => (i ? { mat: 'brick', windows: [[1.6, 6.2], [7.8, 12.4]], sill: 2.4, head: 9.8, stone: true, ...(i === FLOORS - 1 && { arch: 1.6 }) } : { mat: 'stone', windows: [[1.4, 12.6]], sill: 1.6, head: 12.4 });
const lane = i => ({ mat: 'brick', windows: [[2, 6.2], [7.8, 12]], sill: i ? 2.6 : 3, head: i ? 9.4 : 11, stone: true });
const LINES = [{ mat: 'stone', out: 0.8, z0: LEVELS[1] - 1.4, z1: LEVELS[1] - 0.2 }, { mat: 'stone', out: 0.5, z0: LEVELS[5] - 0.8, z1: LEVELS[5] - 0.2 }, { mat: 'stone', out: 2, z0: TOP - 1, z1: TOP + 0.8 }];
const faces = f => (f.side === 'S' ? { bay: 14, floor: front, parapet: 3.6, bands: LINES, piers: [{ mat: 'brick', width: 1.8, out: 0.6, z0: LEVELS[1], z1: TOP - 1 }] }
  : f.side === 'W' ? { bay: 13.64, floor: lane, parapet: 2 } : { bay: 14, parapet: 2, floor: () => ({ mat: 'brick', windows: [], sill: 3, head: 9 }) });

const base = {
  id: 'root-mcbride', name: 'Root-McBride Building', address: '1240 W 6th St, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks: [[0, 0, W, D]], faces, core,
  ground: {
    rooms: [
      room('Corner restaurant', [1.3, 1.3, 46, 28], ['N', 29.5]), room('Lobby', [46, 1.3, 64, 28], ['N', 52, 6]), room('West 6th shop', [64, 1.3, 110.7, 28], ['N', 84]),
      room('Laundry', [44.5, 33.5, 66, 60], ['S', 53]), room('Fitness room', [66, 33.5, 110.7, 60], ['S', 86]), room('Bike room', [44.5, 60, 72, 92.5], ['S', 60]),
      room('Waste room', [72, 60, 105.2, 92.5], ['N', 80]), room('Indoor parking', [44.5, 92.5, 110.7, 148.7], ['W', 122, 18]), room('Garage entrance', [1.3, 112, 44.5, 148.7], ['E', 122, 18]),
      room('Building services', [33.5, 88, 44.5, 93], ['W', 89]),
    ],
    strips: [strip('S', 1.3, 1.3, 46, 28, [true, false]), strip('S', 64, 1.3, 110.7, 28)],
    flex: [['W', 1.3, 33.5, 28, 59.6], ['W', 1.3, 59.6, 28, 85.8], ['W', 1.3, 85.8, 28, 112]],
  },
  garage: [['W', 0, 124, 140]], columns: grid([20, 88], [14]).concat(grid([60, 88], [100, 124])), door: 50, doorWidth: 10, units: [[70, 14], [10, 60], [70, 125], [10, 120]], streets: ['S'], view: [-0.62, 0.42, 0.9],
  colors: { brick: 0x96543f, stone: 0xcdbfa6 }, sf: 100800, price: 3724500,
  pictures: [['assets/buildings/root-mcbride-study.jpg', 1440, 1080, '3D study made for this site. No photo with an open license was found.']],
  notes: `
<h3>This building is taken</h3>
<p>It has been the <a href="https://www.riderta.com/history">main office of the regional transit authority</a> since 1997. No plan to sell it was found. This page is an independent study and is not connected to its owner.</p>
<h3>What is real in the model</h3>
<p>A wholesale house <a href="https://warehousedistrict.org/newspage/where-in-the-warehouse-district">designed in 1884 by Cudell &amp; Richardson</a>. The outline, 112 by 150 feet, and the six floors come from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. Together they give about 100,800 SF.</p>
<p>Neighbors stand against the back and one side, so the study places windows only on West 6th Street and on the lane. No open photo was found, so the windows and materials are an estimate, like the core, corridors, homes, shops, parking and floor heights.</p>
<h3>Its costs</h3>
<p>Purchase: $3,724,500, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. An owner would probably ask for more. A new courtyard could cost the project its historic credits.</p>`,
};
const levels = [2, 3, 4, 5, 6];
export default designs(base, [
  { key: 'yard', name: 'Courtyard', note: 'A garden above the ground floor, against the wall of the neighbor. Without it, two sides of the building have no daylight.', courts: [court], homes: [{ levels, strips: [...outer, ...around] }], rooms: () => closets },
  { key: 'solid', name: 'No courtyard', note: 'Homes only on the street and on the lane. More than half of each floor has no windows, so it holds storage lockers.', homes: [{ levels, strips: outer }], rooms: () => [room('Storage', [33.5, 112, 44.5, 148.7], ['W', 126]), room('Storage lockers', [44.5, 33.5, 110.7, 91], ['S', 80]), room('Storage lockers', [44.5, 91, 110.7, 148.7], ['S', 80])] },
  { key: 'glazed', name: 'Glass-roofed court', note: 'The same court under a glass roof, so residents can use it all year. The homes on the lower floors get little daylight.', glazed: true, courts: [court], homes: [{ levels, strips: [...outer, ...around] }], rooms: () => closets },
]);
