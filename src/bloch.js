import { designs, room, strip, grid, every } from './study.js';

// Bloch Building, 1911. Outline and floors come from public sources; the inside is a study.
// A neighbor of three floors stands against the first 67 ft of the west wall, so that part has no windows.
const W = 122, D = 168, BLIND = 67, LEVELS = [0.5, 15.5, 29.5], TOP = 44;
const ends = [strip('S', 1.3, 1.3, 120.7, 28, [false, true]), strip('N', 1.3, 140, 120.7, 166.7, [true, true])], sides = [strip('W', 1.3, 70, 28, 134.5), strip('E', 94, 33.5, 120.7, 134.5)];
const around = [strip('N', 44.5, 33.5, 88.5, 60.2), strip('S', 44.5, 107.8, 88.5, 134.5)], court = [45.8, 61.5, 87.2, 106.5];
const core = [room('Stair 1', [33.5, 33.5, 44.5, 52], ['W', 37]), room('Elevators', [33.5, 52, 44.5, 68], 'W'), room('Shafts', [33.5, 68, 44.5, 78]), room('Stair 2', [33.5, 116, 44.5, 134.5], ['W', 120])];
const closets = [room('Storage lockers', [1.3, 33.5, 28, 70], ['E', 50]), room('Storage', [33.5, 78, 44.5, 116], ['W', 96])];

const mill = i => ({ mat: 'brick', windows: [[1.7, 12.3]], sill: i ? 2.2 : 3, head: i ? 12 : 13, stone: true });
const LINES = [{ mat: 'stone', out: 0.6, z0: LEVELS[1] - 1.4, z1: LEVELS[1] - 0.4 }, { mat: 'stone', out: 1.2, z0: TOP - 0.8, z1: TOP + 0.6 }];
const faces = f => (f.side === 'S' || f.side === 'E' ? { bay: f.side === 'S' ? W / 9 : 14, floor: mill, parapet: 3.4, bands: LINES, piers: [{ mat: 'brick', width: 2, out: 0.6, z0: 0, z1: TOP - 0.8 }] }
  : f.side === 'N' ? { bay: W / 9, parapet: 2, floor: mill } : { bay: D, parapet: 2, floor: i => ({ ...mill(i), windows: every(BLIND + 3, D - 14, 14).map(y => [y + 1.7, y + 12.3]) }) });

const base = {
  id: 'bloch', name: 'Bloch Building', address: '2310 Superior Ave E, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks: [[0, 0, W, D]], faces, core,
  ground: {
    rooms: [
      room('Superior Avenue shop', [1.3, 1.3, 52, 28], ['N', 30]), room('Lobby', [52, 1.3, 70, 28], ['N', 58, 6]), room('Corner restaurant', [70, 1.3, 120.7, 28], ['N', 90]),
      room('Fitness room', [1.3, 33.5, 28, 70], ['E', 50]), room('Laundry', [44.5, 33.5, 66, 60], ['S', 53]), room('Bike room', [66, 33.5, 88.5, 60], ['S', 76]),
      room('Waste room', [33.5, 78, 44.5, 96], ['W', 85]), room('Building services', [33.5, 96, 44.5, 116], ['W', 104]),
      room('Storage', [33.5, 134.5, 44.5, 166.7], ['W', 150]), room('Indoor parking', [44.5, 60, 88.5, 166.7], ['E', 100]),
    ],
    strips: [strip('S', 1.3, 1.3, 52, 28), strip('S', 70, 1.3, 120.7, 28, [false, true])],
    flex: [...[0, 1, 2].map(i => ['W', 1.3, 70 + i * 32.2, 28, 102.2 + i * 32.2]), ...[0, 1, 2, 3].map(i => ['E', 94, 33.5 + i * 33.3, 120.7, 66.8 + i * 33.3])],
  },
  garage: [['N', D, 50, 66]], columns: grid([20, 104], [14]).concat(grid([66], [80, 100, 120, 145])), door: 56, doorWidth: 10, units: [[60, 20], [100, 60], [10, 90], [60, 150]], streets: ['S', 'E'], view: [0.62, 0.42, 0.9],
  colors: { brick: 0x7d4c3c, stone: 0xcbbfa9 }, sf: 60450, price: 965800,
  pictures: [['assets/buildings/bloch-study.jpg', 1440, 1080, '3D study made for this site. The <a href="https://theblochbuilding.com/">building\'s own page</a> shows it.']],
  notes: `
<h3>Is it for sale?</h3>
<p>No sale listing was found. The building is in use as <a href="https://theblochbuilding.com/">studios and offices for creative businesses</a>. This page is an independent study and is not connected to the owner.</p>
<h3>What is real in the model</h3>
<p>It was <a href="https://www.propertyshark.com/cre/commercial-property/us/oh/cleveland/2310-superior-avenue/">built around 1911</a> in the garment district. The outline, about 122 by 168 feet, and the three floors come from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. Together they give about 60,450 SF. The owner gives 80,000 SF, which may include a basement that is not in the model.</p>
<p>The brick and the factory windows from pier to pier follow a street photo from the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">city's 2022 property survey</a>. The core, corridors, homes, shops, parking and floor heights are estimated. A neighbor stands against the front part of one side, so the study places no windows there.</p>
<h3>Its costs and rules</h3>
<p>Purchase: $965,800, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. An owner would probably ask for more. The same survey lists the zoning as SI, so check with the city before planning homes. A new courtyard could cost the project its historic credits.</p>`,
};
const levels = [2, 3];
export default designs(base, [
  { key: 'yard', name: 'Courtyard', note: 'A garden above the ground floor opens the dark middle. Homes look into it from both ends.', courts: [court], homes: [{ levels, strips: [...ends, ...sides, ...around] }], rooms: () => closets },
  { key: 'solid', name: 'No courtyard', note: 'The floors stay whole. The middle has no windows, so it holds storage lockers.', homes: [{ levels, strips: [...ends, ...sides] }], rooms: () => [...closets, room('Storage lockers', [44.5, 33.5, 88.5, 84], ['E', 58]), room('Storage lockers', [44.5, 84, 88.5, 134.5], ['E', 108])] },
  { key: 'glazed', name: 'Glass-roofed court', note: 'The same court under a glass roof, so residents can use it all year. The homes around it get daylight through the glass.', glazed: true, courts: [court], homes: [{ levels, strips: [...ends, ...sides, ...around] }], rooms: () => closets },
]);
