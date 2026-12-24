import { study, room, strip } from './study.js';

// 1740 East 17th Street, a rooming house over a tavern. Area and floors come from the broker; the inside is a study.
const W = 32, D = 112, LEVELS = [0.5, 13.5, 24.5], TOP = 35.5;
const strips = [strip('S', 1.3, 1.3, 30.7, 27.3, [true, true]), strip('E', 6.8, 41.5, 30.7, 70.5), strip('N', 1.3, 84.6, 30.7, 110.7, [true, true])];
const core = [room('Elevator', [6.8, 32.8, 14.8, 41.5], 'S'), room('Stair 1', [14.8, 32.8, 30.7, 41.5], ['S', 16]), room('Stair 2', [6.8, 70.5, 30.7, 79.1], ['N', 8])];
const upper = { mat: 'brick', windows: [[1.8, 4.9], [5.8, 8.9]], sill: 2.2, head: 8.6, stone: true };
const front = i => (i ? upper : { mat: 'frame', windows: [[1.2, 9.5]], sill: 1.6, head: 10.6 }), side = i => ({ ...upper, sill: i ? 2.4 : 3, head: i ? 8.4 : 9.6 });
const LINES = [{ mat: 'stone', out: 0.7, z0: LEVELS[1] - 1.4, z1: LEVELS[1] - 0.2 }, { mat: 'stone', out: 1.6, z0: TOP - 1, z1: TOP + 0.8 }];
const faces = f => (f.side === 'S' ? { bay: W / 3, floor: front, parapet: 3.2, bands: LINES } : { bay: f.side === 'N' ? W / 3 : D / 10, parapet: 1.6, floor: side });

export default study({
  id: 'east-17th', name: '1740 East 17th', address: '1740 E 17th St, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks: [[0, 0, W, D]], faces, core, homes: [{ levels: [2, 3], strips, mix: [{ b2: 1 }, { b1: 1 }, { b1: 1 }] }],
  ground: {
    rooms: [room('Tavern restaurant', [1.3, 1.3, 19.5, 27.3], ['N', 3]), room('Lobby', [19.5, 1.3, 30.7, 27.3], ['N', 23]), room('Bike room', [6.8, 41.5, 30.7, 51.5], ['W', 45]), room('Building services', [6.8, 51.5, 30.7, 61], ['W', 55]), room('Waste room', [6.8, 61, 30.7, 70.5], ['W', 64])],
    strips: [strip('S', 1.3, 1.3, 19.5, 27.3, [true, false])], flex: [['N', 1.3, 84.6, 30.7, 110.7]],
  },
  door: 23, doorWidth: 5, units: [[12, 14], [12, 90]], streets: ['S', 'E'], view: [0.62, 0.45, 0.9], trees: [[8, -9]],
  colors: { brick: 0x743f33, stone: 0xcabca3, frame: 0x373c3a }, sf: 10813, price: 585000, start: { t: { fed: false, ohio: false } },
  pictures: [['assets/buildings/east-17th-study.jpg', 1440, 1080, '3D study made for this site. The <a href="https://www.stoufferrealty.com/real-estate/5166032/1740-e-17th-cleveland-oh-44114/">broker\'s page</a> shows the building.']],
  notes: `
<h3>This building is for sale</h3>
<p>The <a href="https://realmo.com/listing/1740-e-17th-st-cleveland-oh-44114/20733281">listing</a> asks $585,000 (seen on December 24, 2026) for 10,813 SF on three brick floors, between Playhouse Square and Cleveland State University.</p>
<h3>It may not be empty</h3>
<p>It was built as a rooming house. A <a href="https://www.cleveland.com/entertainment/2019/02/the-simpsons-danny-greene-and-moes-tavern-a-tale-of-cleveland-history.html">2019 article</a> counted about 30 tenants above the tavern. Ask who lives there now. A project would need a plan and a budget to rehouse them, which this study does not include.</p>
<h3>What is real in the model</h3>
<p>The area and floors come from the listing, and the outline of 32 by 112 feet from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. The year is given as 1900 by the listing and 1890 by the article. The dark brick and shop front follow a street photo from the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">city's 2022 property survey</a>. It shows few windows in the front part of the side wall, where the study opens new ones. The core, corridors, homes, tavern and floor heights are estimated. The side walls stand close to the edge of the lot, so check that windows are allowed there.</p>
<h3>One design only</h3>
<p>The building is 32 feet wide, too narrow for a courtyard or a second row of homes.</p>
<h3>Its costs</h3>
<p>Purchase: the asking price. Its historic status was not found, so the historic credits start turned off.</p>`,
});
