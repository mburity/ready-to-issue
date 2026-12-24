import { designs, room, strip, grid } from './study.js';

// 1192 East 40th Street, 1900. Outline comes from public sources; the inside is a study. A long block of two floors along King Avenue, with a third floor at the front.
// The study cuts a light court into the second floor. The west wall stands 13 ft from the neighbor and has no windows upstairs.
const W = 126, D = 333, FRONT = 45, LEVELS = [0.5, 16, 30], TOP = 43.5, COURT = [33.5, FRONT, 64.7, 284];
const blocks = [[0, 0, W, FRONT]], low = { levels: 2, blocks: [[0, FRONT, W, D]] };
const front = strip('S', 1.3, 1.3, 124.7, 29, [false, true]);
const second = [front, strip('E', 97.2, 34.5, 124.7, 298.5), strip('N', 1.3, 304, 124.7, 331.7, [true, false])], around = [strip('W', 66, 43.7, 91.7, 285.3), strip('E', 6.8, 43.7, 32.2, 285.3)];
const core = [
  room('Stair 1', [6.8, 34.5, 25, 43.7], ['S', 9]), room('Elevators', [25, 34.5, 42, 43.7], 'S'), room('Shafts', [42, 34.5, 50, 43.7]), room('Stair 2', [72, 34.5, 91.7, 43.7], ['S', 86]),
];
const rear = room('Stair 3', [70, 285.3, 91.7, 298.5], ['N', 86]);
const small = room('Storage', [50, 34.5, 72, 43.7], ['S', 60]), lockers = [room('Storage lockers', [28, 285.3, 70, 298.5], ['N', 48]), room('Storage lockers', [6.8, 285.3, 28, 298.5], ['N', 20])], third = [small, room('Storage lockers', [91.7, 34.5, 124.7, 43.7], ['S', 94])];
const BAY = 14, LEDGE = z => [{ mat: 'brick', out: 0.8, z0: z - 1.6, z1: z + 0.2 }, { mat: 'stone', out: 0.5, z0: z + 2.4, z1: z + 3 }], SILL = [{ mat: 'stone', out: 0.4, z0: LEVELS[1] - 0.9, z1: LEVELS[1] - 0.1 }];
const mill = i => ({ mat: 'brick', windows: [[2.4, 11.6]], sill: i ? 2.8 : 3, head: i ? 10.6 : 12, arch: 1.1, stone: true });
const wall = (top, more = []) => ({ bay: BAY, floor: mill, parapet: 2.6, bands: [...SILL, ...LEDGE(top), ...more], piers: [{ mat: 'brick', width: 2.2, out: 0.5, z0: 0, z1: top - 1.6 }] });
const faces = f => {
  if (f.at === FRONT) return { base: f.base ?? 1, bay: BAY, parapet: 1, floor: () => ({ mat: 'brick', windows: [], sill: 2.4, head: 10 }) };
  if (f.side === 'W') return { bay: BAY, parapet: 2.6, floor: () => ({ mat: 'brick', windows: [], sill: 2.4, head: 10 }) };
  return wall(f.upto ? LEVELS[2] : TOP);
};

const base = {
  id: 'east-40th', name: '1192 East 40th', address: '1192 E 40th St, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, low, faces, core,
  ground: {
    rooms: [
      rear, room('East 40th workshop and shop', [1.3, 1.3, 50, 29], ['N', 30]), room('Lobby', [50, 1.3, 68, 29], ['N', 56, 6]), room('Corner restaurant', [68, 1.3, 124.7, 29], ['N', 100]),
      room('Laundry', [50, 34.5, 72, 43.7], ['S', 60]), room('Bike room', [58, 43.7, 91.7, 74], ['E', 56]), room('Storage lockers', [6.8, 43.7, 58, 74], ['W', 56]),
      room('Indoor parking', [6.8, 74, 91.7, 285.3], ['E', 170, 14]), room('Building services', [28, 285.3, 70, 298.5], ['N', 48]), room('Storage lockers', [6.8, 285.3, 28, 298.5], ['N', 20]),
      room('Waste room', [1.3, 304, 24, 331.7], ['S', 12]), room('Rear workshop and shop', [24, 304, 74, 331.7], ['S', 50]), room('Corner workshop and shop', [74, 304, 124.7, 331.7], ['S', 100]),
    ],
    strips: [strip('S', 1.3, 1.3, 50, 29), strip('S', 68, 1.3, 124.7, 29, [false, true]), strip('N', 24, 304, 74, 331.7), strip('N', 74, 304, 124.7, 331.7, [true, false])],
    flex: Array.from({ length: 10 }, (_, i) => ['E', 97.2, 34.5 + i * 26.4, 124.7, 60.9 + i * 26.4, i % 3 ? 'b1' : 'sh']),
  },
  columns: grid([28, 49, 70], [14, 95, 116, 137, 158, 179, 200, 221, 242, 263, 318]), door: 59, doorWidth: 12, units: [[60, 16], [96, 20]], streets: ['S', 'E'], trees: [[24, -9], [92, -9], ...[60, 100, 140, 180, 220, 260, 300].map(y => [136, y])], view: [0.75, 0.5, 0.9],
  colors: { brick: 0x9a5140, stone: 0xb9a890, pale: 0xe2dccd }, sf: 79905, price: 2400000, start: { t: { fed: false, ohio: false } },
  pictures: [['assets/buildings/east-40th-study.jpg', 1440, 1080, '3D study made for this site. No open photo of the building was found.']],
  notes: `
<h3>This building is for sale</h3>
<p>It is <a href="https://www.commercialcafe.com/commercial-property/us/oh/cleveland/1192-east-40th-street/">listed at $2.4 million</a> (seen on December 24, 2026): a brick industrial building of 1900, 79,905 SF on about one acre, with two freight elevators and ceilings of 12 to 16 ft. This page is an independent study and is not connected to the seller.</p>
<h3>The zoning needs a check</h3>
<p>The listing says the land is zoned GI-B3, General Industrial. Homes would probably need a change of zoning or a variance, so ask the City of Cleveland first.</p>
<h3>The light court is a proposal</h3>
<p>The second floor is 126 ft deep, too deep for homes with windows. The study opens a court of about 31 × 239 ft above the ground floor. It is not known if the building is on the National Register, and the National Park Service says that new courts <a href="https://www.nps.gov/subjects/taxincentives/upload/successful-rehab-atria-lightwells-courtyards.pdf">rarely meet its standards</a>, so the federal and Ohio credits start turned off. Turn them on to see what they would change.</p>
<h3>What is real in the model</h3>
<p>The outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, and the area, year, brick and ceilings from the listing. The listing has a three-story office part of 5,593 SF per floor; the model places it on East 40th Street, which is a guess.</p>
<p>No open photo was found, so the windows are an estimate based on similar factories. The core, corridors, homes, shops and parking are estimated too.</p>
<h3>Its costs</h3>
<p>Purchase: the asking price, $2,400,000. The parcel is worth $206,800 in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. Construction counts the 79,905 SF of the listing, although the court removes about 7,500 SF.</p>`,
};
const homes = strips => [{ levels: [2], strips }, { levels: [3], strips: [front] }], upstairs = more => level => (level === 2 ? [small, rear, ...lockers, ...more] : third);
export default designs(base, [
  { key: 'yard', name: 'Courtyard', note: 'A long garden is cut into the second floor, on the roof of the parking, and homes look into it from two sides.', courts: [COURT], homes: homes([...second, ...around]), rooms: upstairs([]) },
  { key: 'solid', name: 'No courtyard', note: 'The second floor stays whole. Its middle has no windows, so it holds storage lockers.', homes: homes(second), rooms: upstairs([room('Storage lockers', [6.8, 43.7, 91.7, 285.3], ['E', 160])]) },
  { key: 'winter', name: 'Winter garden', note: 'The long garden on the second floor is covered with glass, and the homes keep their inner windows.', courts: [COURT], glazed: true, homes: homes([...second, ...around]), rooms: upstairs([]) },
]);
