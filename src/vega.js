import { designs, room, strip } from './study.js';

// 3506 Vega Avenue, the last building of the Leisy brewery. Area, year and outline come from public sources and the west side from a street photo; the inside is a study.
const W = 215, D = 149, A = 44, B = 161, C = 44, LEVELS = [0.5, 17, 34], TOP = 51, COURT = [104, 60.6, 157, 88.9];
const blocks = [[A, 0, B, D], [B, C, W, D]], low = { levels: 1, blocks: [[0, 30, A, 88]] };
const outer = [strip('S', 45.3, 1.3, 159.7, 27.3, [true, true]), strip('W', 45.3, 32.8, 71.3, 116.2), strip('N', 45.3, 121.7, 213.7, 147.7, [true, true]), strip('E', 188.9, 45.3, 213.7, 116.2, [true, false])];
const inner = [strip('N', 102.7, 32.8, 152.8, 59.3), strip('S', 102.7, 90.2, 158.3, 116.2), strip('E', 76.8, 59.3, 102.7, 90.2), strip('W', 158.3, 59.3, 183.4, 90.2)];
const core = [
  room('Stair 1', [76.8, 32.8, 93.3, 41.3], ['W', 35]), room('Elevators', [76.8, 41.3, 85.3, 59.3], 'W'), room('Shafts', [93.3, 32.8, 102.7, 59.3]),
  room('Stair 2', [159.7, 45.3, 183.4, 53.8], ['N', 162]), room('Stair 3', [166.9, 107.7, 183.4, 116.2], ['E', 110]),
];
const lockers = room('Storage lockers', [76.8, 90.2, 102.7, 116.2], ['W', 102]);
// Dark brick with groups of narrow windows between flat piers.
const group = i => ({ mat: 'brick', windows: [[2.2, 5.8], [6.7, 10.3], [11.2, 14.8]], sill: 2.8, head: i === 1 ? 13 : 11.4, stone: true });
const blank = { bay: 100, floor: () => ({ mat: 'brick', windows: [], sill: 3, head: 9 }) };
const LINES = [{ mat: 'stone', out: 0.6, z0: TOP + 1.4, z1: TOP + 2.2 }];
const faces = f => {
  if (f.upto && f.at === 0 && f.side === 'W') return { bay: 58, parapet: 1.4, floor: () => ({ mat: 'metal', windows: [[4, 14], [16.5, 26.5]], sill: 1.4, head: 12 }) };
  if (f.upto && ((f.side === 'S' && f.at === 30) || (f.side === 'N' && f.at === 88))) return { ...blank, parapet: 1.4 };
  return { bay: (f.to - f.from) / Math.max(1, Math.round((f.to - f.from) / 17)), parapet: 2.4, floor: group, bands: LINES };
};

const base = {
  id: 'vega', name: 'Leisy Bottling Plant', address: '3506 Vega Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, low, faces, core,
  ground: {
    rooms: [
      room('Vega shop', [45.3, 1.3, 88, 27.3], ['N', 60]), room('Lobby', [88, 1.3, 105, 27.3], ['N', 93, 6]), 
      room('Building services', [102.7, 32.8, 113.5, 59.3], ['S', 106]), room('Laundry', [113.5, 32.8, 125, 59.3], ['S', 118]),
      room('Waste room', [158.3, 91.6, 183.4, 100], ['E', 94]),
      room('Taproom restaurant', [[1.3, 31.3], [45.3, 31.3], [45.3, 32.8], [71.3, 32.8], [71.3, 59.3], [1.3, 59.3]]), room('Garage entrance', [1.3, 59.3, 45.3, 86.7], ['E', 62, 20]), room('Indoor parking', [[45.3, 59.3], [125, 59.3], [125, 32.8], [152.8, 32.8], [152.8, 59.3], [183.4, 59.3], [183.4, 91.6], [158.3, 91.6], [158.3, 116.2], [45.3, 116.2]], ['W', 62, 20], ['N', 120]),
    ],
    strips: [strip('S', 45.3, 1.3, 88, 27.3, [true, false])],
    flex: [['S', 105, 1.3, 132, 27.3], ['S', 132, 1.3, 159.7, 27.3], ...[0, 1, 2, 3, 4, 5, 6].map(i => ['N', 45.3 + i * 24.057, 121.7, 45.3 + (i + 1) * 24.057, 147.7]), ...[0, 1, 2].map(i => ['E', 188.9, 45.3 + i * 23.633, 213.7, 45.3 + (i + 1) * 23.633])],
  },
  garage: [['W', 0, 62, 82]], door: 96, doorWidth: 10, units: [[84, 66], [120, 104], [190, 90]], streets: ['S', 'E'], view: [-0.72, 0.42, 0.8], trees: [[60, -9], [124, -9], [148, -9]],
  colors: { brick: 0x6b4034, stone: 0xa99a86, frame: 0x35403f, metal: 0x7c3b32 }, sf: 99869, price: 3495000, start: { t: { fed: false, ohio: false } },
  pictures: [['assets/buildings/vega-study.jpg', 1440, 1080, '3D study made for this site. The <a href="https://neo-trans.blog/2024/05/29/platform-brewery-property-is-on-tap/">NEOtrans article</a> shows the building.']],
  notes: `
<h3>This building is for sale</h3>
<p>The <a href="https://realmo.com/listing/3506-vega-ave-cleveland-oh-44113/21139614">listing</a> asks $3,495,000 (seen on December 24, 2026) for 99,869 SF. Platform Beer <a href="https://neo-trans.blog/2024/05/29/platform-brewery-property-is-on-tap/">stopped brewing here in February 2024</a>. In November 2025 the press reported the site <a href="https://www.crainscleveland.com/real-estate/platform-beer-co-site-under-contract/">under contract</a> to a buyer, and no sale was found, so ask whether it is still available.</p>
<h3>What is real in the model</h3>
<p>It was built from 1903 on for the Leisy brewery, and is one of its few buildings still standing. The west side follows a street photo from the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">city's 2022 property survey</a>: three floors above the parking lot and a low wing with loading docks. The outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, and the ceilings of 15 to 17 feet from the listing.</p>
<p>The listing counts five levels. The three in the model have about 72,000 SF, so about 28,000 SF should be on lower levels without windows, which are not drawn. The costs use the full area. It was not confirmed that every part of the outline rises three floors. The ground slopes, but the model is flat. The other sides, core, corridors, homes, shops and parking are estimated.</p>
<h3>Its costs and rules</h3>
<p>The zoning is general industry, so homes need a change of zoning or a variance. Whether it allows a hotel was not checked: ask the city before planning one. A highway runs to the south: plan for noise. Its historic status was not found, so the historic credits start turned off.</p>`,
};

// The whole building as a hotel: rooms on every facade, the ground floor included, and what serves the guests in the dark middle.
const hotel = {
  tab: 'hotel', door: 90,
  ground: {
    rooms: [
      room('Lobby', [77.3, 1.3, 105, 27.3], ['N', 93, 6]), room('Building services', [102.7, 32.8, 113.5, 59.3], ['S', 106]), room('Laundry', [113.5, 32.8, 125, 59.3], ['S', 118]), room('Waste room', [158.3, 91.6, 183.4, 100], ['E', 94]),
      ...base.ground.rooms.filter(r => /restaurant|garage|parking/i.test(r.name)),
    ],
    strips: [strip('S', 45.3, 1.3, 77.3, 27.3, [true, false]), strip('S', 105, 1.3, 159.7, 27.3, [false, true]), strip('N', 45.3, 121.7, 213.7, 147.7, [true, true]), strip('E', 188.9, 45.3, 213.7, 116.2, [true, false])],
  },
};

export default designs(base, [
  { key: 'courtyard', name: 'Courtyard', note: 'A green courtyard of 53 by 28 feet on the roof of the garage. Four more groups of homes look into it.', courts: [COURT], homes: [{ levels: [2, 3], strips: [...outer, ...inner] }], rooms: () => [lockers] },
  { key: 'solid', name: 'No courtyard', note: 'The floors stay whole. Homes stand along the outer walls and the middle is storage.', homes: [{ levels: [2, 3], strips: outer }], rooms: () => [room('Storage lockers', [76.8, 59.3, 102.7, 116.2], ['W', 102]), room('Storage', [102.7, 32.8, 152.8, 116.2], ['S', 126]), room('Storage', [158.3, 59.3, 183.4, 102.2], ['E', 80])] },
  { ...hotel, key: 'hotel', name: 'Hotel with a courtyard', note: 'Rooms on every floor, the ground floor included. The restaurant serves breakfast, and the garage takes the cars of the guests.', courts: [COURT], homes: [{ levels: [2, 3], strips: [...outer, ...inner] }],
    rooms: level => [room(level === 2 ? 'Fitness room' : 'Linen storage', [76.8, 90.2, 102.7, 116.2], ['W', 102])] },
  { ...hotel, key: 'hotel-solid', name: 'Hotel without a courtyard', note: 'The floors stay whole. Rooms stand along the outer walls and the dark middle has meeting rooms.', homes: [{ levels: [2, 3], strips: outer }],
    rooms: level => [room(level === 2 ? 'Fitness room' : 'Linen storage', [76.8, 59.3, 102.7, 116.2], ['W', 102]), room('Meeting rooms', [102.7, 32.8, 152.8, 116.2], ['S', 126]), room('Meeting room', [158.3, 59.3, 183.4, 102.2], ['E', 80])] },
]);
