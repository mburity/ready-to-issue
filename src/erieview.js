import { designs, room, strip, grid } from './study.js';

// 55 Erieview Plaza, 1971. Area, floors and year come from the broker; the inside is a study.
// Sister buildings stand against the east and west walls, so there are windows only at the front and at the rear.
const W = 122, D = 94, FLOORS = 7, LEVELS = [0.5, ...Array.from({ length: FLOORS - 1 }, (_, i) => 14.5 + i * 12)], TOP = 86.5;
const outer = [strip('S', 1.3, 1.3, 120.7, 28), strip('N', 1.3, 66, 120.7, 92.7)], inner = [strip('E', 30, 33.5, 55.5, 60.5), strip('W', 76.5, 33.5, 102, 60.5)], court = [56.8, 34.8, 75.2, 59.2], middle = [30, 33.5, 102, 60.5];
const core = [room('Elevators', [1.3, 33.5, 24.5, 43.5], 'S'), room('Stair 1', [1.3, 43.5, 12.3, 60.5], ['N', 5]), room('Shafts', [12.3, 43.5, 24.5, 60.5]), room('Stair 2', [107.5, 33.5, 120.7, 50], ['W', 36])];
const closet = room('Storage', [107.5, 50, 120.7, 60.5], ['W', 54]);
const BAY = W / 20, office = i => (i ? { mat: 'pale', windows: [[1.3, BAY - 1.3]], sill: 2.6, head: 9.4 } : { mat: 'frame', windows: [[0.4, BAY - 0.4]], sill: 0.6, head: 11.4 });
const faces = f => (f.side === 'S' || f.side === 'N' ? { bay: BAY, floor: office, parapet: 3, piers: [{ mat: 'pale', width: 0.5, out: 0.3, z0: LEVELS[1], z1: TOP + 3 }, { mat: 'frame', width: 1.4, out: 0.9, z0: 0, z1: LEVELS[1] }], bands: [{ mat: 'frame', out: 0.9, z0: LEVELS[1] - 2.6, z1: LEVELS[1] - 0.2 }] } : { bay: 13, parapet: 3, floor: () => ({ mat: 'pale', windows: [], sill: 3, head: 9 }) });

const base = {
  id: 'erieview', name: '55 Erieview Plaza', address: '55 Erieview Plaza, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks: [[0, 0, W, D]], faces, core, bulkhead: 'pale',
  ground: {
    rooms: [
      room('Plaza restaurant', [1.3, 1.3, 50, 28], ['N', 28]), room('Lobby', [50, 1.3, 72, 28], ['N', 58, 6]), room('Plaza shop', [72, 1.3, 120.7, 28], ['N', 94]),
      room('Laundry', [30, 33.5, 52, 60.5], ['S', 40]), room('Fitness room', [52, 33.5, 78, 60.5], ['S', 64]), room('Bike room', [78, 33.5, 102, 47], ['S', 90]), room('Administration', [78, 47, 102, 60.5], ['N', 88]), room('Building services', [1.3, 66, 28, 92.7], ['S', 14]), room('Waste room', [107.5, 50, 120.7, 60.5], ['W', 54]),
    ],
    strips: [strip('S', 1.3, 1.3, 50, 28), strip('S', 72, 1.3, 120.7, 28)], flex: [0, 1, 2].map(i => ['N', 28 + i * 30.9, 66, 58.9 + i * 30.9, 92.7]),
  },
  columns: grid([25, 97], [15]), door: 56, doorWidth: 10, units: [[20, 14], [90, 14], [20, 72], [90, 72]], streets: ['S'], view: [0.55, 0.42, 0.9],
  colors: { brick: 0xc9c7c1, stone: 0xd4d2cc, pale: 0xe6e4de, frame: 0x363b45 }, sf: 80500, price: 1900000, start: { t: { fed: false, ohio: false } },
  pictures: [['assets/buildings/erieview-study.jpg', 1440, 1080, '3D study made for this site. The <a href="https://realmo.com/listing/55-erieview-plz-cleveland-oh-44114/12972913">listing</a> shows the building.']],
  notes: `
<h3>This building is for sale</h3>
<p>The <a href="https://realmo.com/listing/55-erieview-plz-cleveland-oh-44114/12972913">listing</a> asks $1,900,000 (seen on December 24, 2026) for 80,500 SF. It says that the building will be delivered fully vacant for conversion to apartments. The same page still names some tenants, so confirm that with the broker.</p>
<h3>What is real in the model</h3>
<p><a href="https://searchampsites.com/sites/55-erieview-plaza-50993ccc/">Seven floors of 11,500 SF, from 1971</a>, plus a lower level of about 10,000 SF that is not in the model. The outline of about 122 by 94 feet follows the lot in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. Connected buildings stand on both sides, so the study places windows only at the front and at the rear.</p>
<p>The white panels, narrow windows and dark colonnade follow a street photo from the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">city's 2022 property survey</a>. The spacing of the windows, core, corridors, homes, shops and floor heights are estimated. A buyer would also need to close the connections to the buildings next door.</p>
<h3>Its costs and rules</h3>
<p>Purchase: the asking price. This is an office block of 1971 with no historic listing found, so the historic credits start turned off. The survey lists the zoning as SI, so check with the city before planning homes.</p>`,
};
const levels = Array.from({ length: FLOORS - 1 }, (_, i) => i + 2);
export default designs(base, [
  { key: 'yard', name: 'Courtyard', note: 'A garden above the ground floor opens the dark middle, and two more homes per floor look into it. The court is small for its height, so the lower homes get little sun.', courts: [court], homes: [{ levels, strips: [...outer, ...inner] }], rooms: () => [closet] },
  { key: 'solid', name: 'No courtyard', note: 'The floors stay whole. The middle has no windows, so it holds storage lockers.', homes: [{ levels, strips: outer }], rooms: () => [closet, room('Storage lockers', [30, 33.5, 66, 60.5], ['S', 46]), room('Storage lockers', [66, 33.5, 102, 60.5], ['S', 82])] },
  { key: 'atrium', name: 'Atrium', note: 'The middle opens from level 2 to a glass roof, and the corridors become galleries with railings.', atria: [middle], homes: [{ levels, strips: outer }], rooms: () => [closet] },
]);
