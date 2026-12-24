import { designs, room, strip, grid } from './study.js';

// Stone Block, West Lakeside Avenue. Outline and floors come from public sources; the inside is a study.
// A neighbor of four floors stands against the rear wall of the west part, so that wall has windows only from level 5.
const W = 205, D = 86, REAR = 70, FREE = 5, LEVELS = [0.5, ...Array.from({ length: 5 }, (_, i) => 15.5 + i * 12.5)], TOP = 78;
const outer = [strip('S', 1.3, 1.3, 203.7, 28, [true, true]), strip('W', 1.3, 33.5, 28, 52.5), strip('N', 1.3, 58, 80.7, 84.7, [true, true]), strip('E', 177, 33.5, 203.7, 57.7)];
const inner = [strip('E', 93, 33.5, 119.7, 68.7), strip('W', 144.8, 33.5, 171.5, 68.7)], court = [121, 34.8, 143.5, REAR];
const core = [room('Elevators', [33.5, 33.5, 57.5, 43], 'S'), room('Shafts', [33.5, 43, 57.5, 52.5]), room('Stair 1', [57.5, 33.5, 68.5, 52.5], ['S', 60]), room('Stair 2', [177, 57.7, 203.7, 68.7], ['W', 62])];
const closets = [room('Storage lockers', [68.5, 33.5, 87.5, 52.5], ['S', 76]), room('Storage', [80.7, 58, 87.5, 68.7], ['E', 62])];

const front = i => (i ? { mat: 'brick', windows: [[1.8, 6], [7.7, 11.9]], sill: 2.4, head: 9.6, stone: true, ...(i === 4 && { arch: 1.6 }) } : { mat: 'frame', windows: [[1.4, 12.3]], sill: 1.4, head: 12.4 });
const LINES = [{ mat: 'pale', out: 0.8, z0: LEVELS[1] - 1.4, z1: LEVELS[1] - 0.2 }, { mat: 'pale', out: 0.6, z0: LEVELS[5] - 0.8, z1: LEVELS[5] - 0.2 }, { mat: 'pale', out: 2, z0: TOP - 1, z1: TOP + 0.8 }];
const rear = f => i => ({ mat: 'brick', windows: f.at === D || (f.at === REAR && i >= FREE - 1) ? [[1.8, 5.8], [7.9, 11.9]] : [], sill: 2.6, head: 9.4, stone: true });
const faces = f => (f.side === 'S' || (f.side === 'W' && f.at === 0) || (f.side === 'E' && f.at === W) ? { bay: 13.67, floor: front, parapet: 3.4, bands: LINES, piers: [{ mat: 'brick', width: 2.2, out: 0.5, z0: LEVELS[1], z1: TOP - 1 }] } : { bay: 13.67, parapet: 2, floor: rear(f) });

const base = {
  id: 'stone-block', name: 'Stone Block', address: '425 W Lakeside Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks: [[0, 0, 82, D], [82, 0, W, REAR]], faces, core,
  ground: {
    rooms: [
      room('West 4th restaurant', [1.3, 1.3, 58, 28], ['N', 30]), room('Lobby', [58, 1.3, 78, 28], ['N', 65, 6]), room('Lakeside shop', [78, 1.3, 128, 28], ['N', 100]), room('Lakeside market', [128, 1.3, 170, 28], ['N', 150]), room('West 6th corner restaurant', [170, 1.3, 203.7, 28], ['N', 173]),
      room('Storage', [68.5, 33.5, 87.5, 52.5], ['S', 76]), room('Waste room', [80.7, 58, 87.5, 68.7], ['E', 62]), room('Fitness room', [28, 58, 80.7, 84.7], ['S', 50]),
      room('Laundry', [93, 33.5, 116, 51], ['W', 41]), room('Bike room', [93, 51, 116, 68.7], ['W', 58]), room('Building services', [116, 33.5, 130, 68.7], ['S', 121]),
      room('Indoor parking', [130, 33.5, 171.5, 68.7], ['E', 36, 18]), room('Garage entrance', [177, 33.5, 203.7, 57.7], ['W', 36, 18]),
    ],
    strips: [strip('S', 1.3, 1.3, 58, 28, [true, false]), strip('S', 78, 1.3, 128, 28), strip('S', 128, 1.3, 170, 28), strip('S', 170, 1.3, 203.7, 28, [false, true])],
    flex: [['W', 1.3, 33.5, 28, 58, 'sh'], ['W', 1.3, 58, 28, 84.7]],
  },
  garage: [['E', W, 37, 53]], columns: grid([28, 100, 150], [14]).concat([[54, 71]]), door: 63, doorWidth: 10, units: [[20, 14], [100, 14], [30, 66], [180, 40]], streets: ['S', 'E', 'W'], view: [0.55, 0.42, 0.9],
  colors: { brick: 0x86382c, stone: 0xb9a68c, frame: 0x3c4a48, pale: 0xd9ccb4 }, sf: 92800, price: 5422800,
  cost: 'The owner plans about $3.1 million of light interior updates. That is not a full conversion.',
  pictures: [['assets/buildings/stone-block-study.jpg', 1440, 1080, '3D study made for this site. No photo with an open license was found.']],
  notes: `
<h3>This building is taken</h3>
<p>It already holds <a href="https://content.govdelivery.com/attachments/OHIOGOVERNOR/2025/06/25/file_attachments/3302830/Historic%20Round%2034.pdf">apartments, businesses, cafes and restaurants</a>. It was renovated with historic credits more than two decades ago, and in June 2025 it won $250,000 more for interior updates of $3.1 million. This page is an independent study of the empty shell and is not connected to its owner.</p>
<h3>What is real in the model</h3>
<p>The outline, 205 feet along Lakeside, and the six floors come from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. Together they give about 92,800 SF. A four-floor neighbor stands against part of the rear wall, so the study places windows there only from level 5.</p>
<p>Its year of construction was not confirmed. The red brick, the arched fifth floor and the deep cornice follow a street photo of one front from the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">city's 2022 property survey</a>. The other fronts are assumed to match. The core, corridors, homes, shops, parking and floor heights are estimated.</p>
<h3>Its costs</h3>
<p>Purchase: $5,422,800, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>, already renovated. A new courtyard could cost the project its historic credits.</p>`,
};
const levels = [2, 3, 4, 5, 6], dark = level => (level < FREE ? [room('Storage lockers', [93, 33.5, 132, 68.7], ['S', 112]), room('Storage lockers', [132, 33.5, 171.5, 68.7], ['S', 150])] : []);
export default designs(base, [
  { key: 'yard', name: 'Side courtyard', note: 'A garden above the ground floor, against the neighbor. Homes look into it from both sides on every upper floor.', courts: [court], homes: [{ levels, strips: [...outer, ...inner] }], rooms: () => closets },
  { key: 'solid', name: 'No courtyard', note: 'Levels 5 and 6 rise above the neighbor, so homes there use the rear wall. Below, that area has no windows and holds storage lockers.', homes: [{ levels: [2, 3, 4], strips: outer }, { levels: [5, 6], strips: [...outer, strip('N', 93, 33.5, 171.5, 68.7)] }], rooms: level => [...closets, ...dark(level)] },
  { key: 'glazed', name: 'Glass-roofed court', note: 'The same court under a glass roof, so residents can use it all year. The homes on the lower floors get less daylight.', glazed: true, courts: [court], homes: [{ levels, strips: [...outer, ...inner] }], rooms: () => closets },
]);
