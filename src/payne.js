import { makeLayout, typicalFloors, strip, box, poly, roomWalls } from './layout.js';
import { shelves, cafe, plant, sofaSet, table, shopFloor } from './fittings.js';
import { windowsOf } from './windows.js';
import { massing, entrance } from './massing.js';
import { START_COST } from './costs.js';

// 2630 Payne Avenue. Area, floors and ceiling height come from the broker; the outline and everything inside are a study.
// Levels 2 to 4 wrap a courtyard that sits on the roof of the ground floor. Everything but stairs, elevators and waste is on the ground.
const W = 148, D = 110, LEVELS = [1, 15, 28.6, 42.2], TOP = 55.8;
const COURT = [59.5, 44.3, 88.5, 74.7];
const strips = [
  strip('S', 1.3, 1.3, 146.7, 28, [true, true]), strip('N', 1.3, 82, 146.7, 108.7, [true, true]),
  strip('W', 1.3, 34, 28.3, 76), strip('E', 119.7, 34, 146.7, 76),
  strip('E', 34, 44.2, 58.2, 75.8), strip('W', 89.8, 44.2, 114, 75.8),      // facing the courtyard
];
const upper = [2, 3, 4], projectMix = { st: 14, b1: 5, b2: 2, b3: 1 };

const LIFTS = [[62.6, 34.7, 69.4, 42.2], [70.6, 34.7, 77.4, 42.2]], LIFT_DOORS = [[64.2, 33.9, 67.8, 34.2], [72.2, 33.9, 75.8, 34.2]];
const STAIRS = [{ along: 'x', up: [34.7, 38.6], down: [39, 43.5], y0: 41, y1: 51 }, { along: 'x', up: [34.7, 38.6], down: [39, 43.5], y0: 97, y1: 107 }];
const CORE = [box('lift', 'Elevator', 62, 34, 69.8, 42.6), box('lift', 'Elevator', 70.2, 34, 78, 42.6), box('stair', 'Stair 1', 34, 34, 58, 44), box('stair', 'Stair 2', 90, 34, 114, 44), box('support', 'Shafts', 58.4, 34, 61.8, 42.6)];
const LIFT_WALLS = [[61.8, 34, 62.2, 43], [69.8, 34, 70.2, 43], [77.8, 34, 78.2, 43], [58.2, 33.8, 64.2, 34.2], [67.8, 33.8, 72.2, 34.2]];
const seat = (x, y) => [['wood', x, y, x + 6, y + 1.6, 1.3, 1.5], ['dark', x + 0.5, y + 0.3, x + 0.8, y + 1.3, 0, 1.3], ['dark', x + 5.2, y + 0.3, x + 5.5, y + 1.3, 0, 1.3]];
const UPPER = {
  spaces: [...CORE, box('support', 'Waste and utilities', 78.4, 34, 89.6, 42.6)],
  walls: [...LIFT_WALLS, [75.8, 33.8, 82, 34.2], [85, 33.8, 89.8, 34.2], [58.2, 42.6, 89.8, 43], ...roomWalls(34, 34, 58.2, 44.2, 'W', 36), ...roomWalls(89.8, 34, 114, 44.2, 'E', 36)],
  fittings: [0, 1, 2].map(i => ['dark', 79 + i * 2.4, 38.6, 81 + i * 2.4, 42, 0, 3.6]),
  columns: [], stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS,
};
const COURT_LEVEL = {
  ...UPPER, spaces: [...UPPER.spaces, box('court', 'Shared courtyard', ...COURT)],
  fittings: [...UPPER.fittings, ...cafe(69, 60), ...cafe(79, 60), ...seat(71, 48.2), ...seat(71, 69.2)],
};

const west = [[1.3, 1.3], [61.6, 1.3], [61.6, 33.6], [33.6, 33.6], [33.6, 76], [1.3, 76]];
const shopSF = 2 * (60.3 * 32.3 + 32.3 * 42.4);
const machines = Array.from({ length: 7 }, (_, i) => [['white', 56.4, 50 + i * 3.4, 59.2, 53 + i * 3.4, 0, 3.2], ['dark', 59.2, 50.8 + i * 3.4, 59.26, 52.2 + i * 3.4, 1, 2.2]]).flat();
const GROUND = {
  spaces: [poly('retail', 'West shop', ...west), poly('retail', 'East shop', ...west.map(([x, y]) => [W - x, y])), box('lobby', 'Lobby', 62, 1.3, 86, 33.8), box('lobby', 'Elevator hall', 78.2, 34, 85.8, 44), ...CORE,
    box('support', 'Shafts', 86.2, 34.2, 89.6, 43.8), box('support', 'West shop support', 34.2, 49.2, 55.6, 75.8), box('support', 'Laundry', 56, 49.2, 78, 75.8), box('support', 'Mail and parcels', 84.2, 49.2, 92, 61.8),
    box('support', 'Waste room', 84.2, 62.2, 92, 75.8), box('support', 'East shop support', 92.4, 49.2, 113.8, 75.8),
    box('support', 'Bike room', 1.3, 82, 33.6, 108.7), box('support', 'Building services', 34, 82, 49.8, 108.7), box('support', 'Loading', 50.2, 82, 78, 108.7), box('support', 'Storage lockers', 78.4, 82, 98, 108.7), box('support', 'Fitness room', 98.4, 82, 146.7, 108.7)],
  walls: [...LIFT_WALLS, [75.8, 33.8, 78.2, 34.2], [58.2, 42.6, 78.2, 43], [58.2, 43.8, 78.2, 44.2], [85.8, 33.8, 86.2, 44.2], [86.2, 33.8, 89.8, 34.2], [86.2, 43.8, 89.8, 44.2],
    ...roomWalls(34, 34, 58.2, 44.2, 'N', 53), ...roomWalls(89.8, 34, 114, 44.2, 'N', 92),
    // service hall behind the stairs, shop support on both sides, laundry in the middle
    [33.8, 44.4, 34.2, 60], [33.8, 63, 34.2, 76.2], [113.8, 44.4, 114.2, 60], [113.8, 63, 114.2, 76.2],
    [34.2, 48.8, 78.4, 49.2], [83.8, 48.8, 113.8, 49.2], [55.6, 49.2, 56, 76.2], [78, 49.2, 78.4, 58], [78, 61, 78.4, 76.2], [83.8, 49.2, 84.2, 54], [83.8, 57, 84.2, 76.2], [92, 49.2, 92.4, 76.2], [84.2, 61.8, 92, 62.2],
    [34.2, 75.8, 44, 76.2], [47, 75.8, 78, 76.2], [84.2, 75.8, 86.5, 76.2], [89.5, 75.8, 101, 76.2], [104, 75.8, 113.8, 76.2],
    [61.6, 1.3, 62, 14], [61.6, 17, 62, 33.8], [86, 1.3, 86.4, 14], [86, 17, 86.4, 33.8], [1.3, 75.8, 33.8, 76.2], [114.2, 75.8, 146.7, 76.2],
    [1.3, 81.8, 20, 82.2], [23, 81.8, 40, 82.2], [43, 81.8, 61, 82.2], [67, 81.8, 86, 82.2], [89, 81.8, 120, 82.2], [123, 81.8, 146.7, 82.2],
    [33.6, 82.2, 34, 108.7], [49.8, 82.2, 50.2, 108.7], [78, 82.2, 78.4, 108.7], [98, 82.2, 98.4, 108.7]],
  fittings: [...sofaSet(64, 8), ['wood', 82.6, 20, 85.2, 29, 0, 3.4], ...plant(64, 4), ...plant(84, 4),
    ...machines, ...table(66, 53, 74, 56, 3), ...table(66, 64, 74, 67, 3), ...shelves(63, 73.6, 77.4, 75.4, 4),
    ...shelves(84.8, 59.8, 91.4, 61.6, 2), ...shelves(90, 50, 91.8, 58, 3), ...[0, 1, 2].map(i => ['dark', 88.6, 63 + i * 3.4, 91.6, 66 + i * 3.4, 0, 3.6]),
    ...Array.from({ length: 11 }, (_, i) => ['metal', 4 + i * 2.4, 101, 4.3 + i * 2.4, 107, 0, 3]), ['metal', 36, 98, 40, 106, 0, 4], ['metal', 43, 98, 47, 106, 0, 4],
    ...[88, 95, 102].flatMap(y => shelves(80, y, 96, y + 2, 5)), ...[106, 114, 122, 130].map(x => ['dark', x, 98, x + 3, 105, 0, 2.6])],
  shops: [...[10, 24, 38, 52].flatMap(x => cafe(x, 9)), ['wood', 8, 20, 48, 22.6, 0, 3.5], ...shopFloor(3, 38, 32, 75), ...shopFloor(88, 3, 146, 32), ...shopFloor(116, 38, 146, 75),
    ...[35, 107].flatMap(x => [50, 66].flatMap(y => shelves(x + 1, y, x + 3, y + 8, 2))), ...[42, 96].flatMap(x => [54, 60, 66].map(y => ['shelf', x, y, x + 8, y + 2.4, 0, 4]))],
  columns: [18.5, 37, 55.5, 92.5, 111, 129.5].map(x => [x, 27.5]), stairs: STAIRS, lifts: LIFTS, liftDoors: LIFT_DOORS,
};
const wall = i => ({ mat: 'brick', windows: [[1.9, 16.6]], sill: i ? 3 : 2.4, head: i ? 11 : 11.4, stone: true });
const side = { bay: 18.5, floor: wall, parapet: 3, piers: [{ mat: 'brick', width: 3, out: 0.5, z0: 0, z1: TOP + 1 }], bands: [{ mat: 'stone', out: 0.7, z0: 13.2, z1: 14 }, { mat: 'stone', out: 0.7, z0: TOP - 0.4, z1: TOP + 0.4 }] };
const court = { base: 1, bay: 15.2, parapet: 2, floor: () => ({ mat: 'pale', windows: [[2, 13.2]], sill: 2.4, head: 11 }) };
const FACES = [{ side: 'S', at: 0, from: 0, to: W, ...side }, { side: 'N', at: D, from: 0, to: W, ...side }, { side: 'W', at: 0, from: 0, to: D, ...side }, { side: 'E', at: W, from: 0, to: D, ...side },
      { side: 'E', at: COURT[0], from: COURT[1], to: COURT[3], ...court }, { side: 'W', at: COURT[2], from: COURT[1], to: COURT[3], ...court },
      { side: 'N', at: COURT[1], from: COURT[0] - 1.3, to: COURT[2] + 1.3, ...court, floor: () => ({ mat: 'pale', windows: [], sill: 2.4, head: 11 }) },
      { side: 'S', at: COURT[3], from: COURT[0] - 1.3, to: COURT[2] + 1.3, ...court, floor: i => ({ mat: 'pale', windows: [[2, 13.2]], sill: i === 1 ? 0.3 : 2.4, head: 11 }) }];
const windows = windowsOf(FACES);
const exterior = () => {
  const [x0, y0, x1, y1] = COURT;
  const bins = massing({
    blocks: [[0, 0, W, y0], [0, y0 - 1, x0, y1 + 1], [x1, y0 - 1, W, y1 + 1], [0, y1, W, D]], levels: LEVELS, top: TOP,
    faces: FACES,
  });
  entrance(bins, 74, LEVELS[0], 10);
  // the ground floor runs under the courtyard, which has planters around its edge
  bins.slab.push([x0 - 0.4, y0 - 0.4, x1 + 0.4, y1 + 0.4, 0.1, 1], [x0 - 0.4, y0 - 0.4, x1 + 0.4, y1 + 0.4, 14.1, 15]);
  bins.green = [];
  for (const [a, b, c, d] of [[60.5, 45.6, 69.5, 47.8], [78.5, 45.6, 87.5, 47.8], [60.5, 71.2, 68, 73.4], [80, 71.2, 87.5, 73.4], [60.5, 52, 62.7, 67], [85.3, 52, 87.5, 67]]) {
    bins.stone.push([a, b, c, d, 15, 16.5]); bins.green.push([a + 0.3, b + 0.3, c - 0.3, d - 0.3, 16.5, 17.9]);
  }
  bins.brick.push([61, 32.6, 79, 43.4, TOP - 0.2, TOP + 7]); bins.stone.push([60.6, 32.2, 79.4, 43.8, TOP + 7, TOP + 7.6]);
  bins.metal = [[22, 24, 34, 32, TOP - 0.2, TOP + 5.5], [112, 24, 124, 32, TOP - 0.2, TOP + 5.5], [68, 88, 82, 96, TOP - 0.2, TOP + 5.5]];
  return bins;
};

export default {
  id: 'payne', name: '2630 Payne', address: '2630 Payne Ave, Cleveland',
  size: [W, D], height: 60, streets: ['S', 'E'], trees: [[18, -9], [46, -9], [102, -9], [130, -9]], view: [0.62, 0.72, 0.9],
  levels: LEVELS, top: TOP,
  windows, layout: makeLayout({
    windows, upper, strips, project: typicalFloors(upper, strips, projectMix), projectMix: Object.fromEntries(Object.entries(projectMix).map(([k, n]) => [k, n * upper.length])),
    groundStrips: [strip('S', 1.3, 1.3, 61.6, 28, [true, false]), strip('S', 86.4, 1.3, 146.7, 28, [false, true]), strip('W', 1.3, 34, 28.3, 75.8), strip('E', 119.7, 34, 146.7, 75.8)],
  }),
  residentialMix: { st: 47, b1: 19, b2: 7, b3: 3 },
  plan: level => [GROUND, COURT_LEVEL][level - 1] ?? UPPER,
  exterior, colors: { brick: 0x8a5442, stone: 0xd8cdb8 },
  finance: { sf: 65188, retail: Math.round(shopSF), inputs: { price: 2000000, hard: START_COST } },
  cost: 'No cost has been published for this building.',
  start: { t: { fed: false, ohio: false } },
  pictures: [['assets/payne/model.jpg', 960, 640, 'The 3D study on this site. No photo with an open license was found. The <a href="https://2630payne.com/">seller\'s page</a> shows the building.'], ['assets/payne/level-2.jpg', 960, 640, 'Level 2 of the study, with homes around the new courtyard'], ['assets/payne/ground.jpg', 960, 640, 'Ground floor of the study: shops with their own support rooms, and the laundry in the middle']],
  notes: `
<h3>This building is for sale</h3>
<p>Garment factory from 1921. The <a href="https://2630payne.com/">seller's page</a> asks $2 million for the building and two small lots, and gives 65,188 SF on four floors, semi-industrial zoning and one freight elevator. An <a href="https://www.healthtechcorridor.com/wp-content/uploads/2020/07/2630-Payne.pdf">older brochure</a> gives ceilings of 12 feet 7 inches. Whether it is empty today is not stated.</p>
<h3>The courtyard is a proposal</h3>
<p>The building has no courtyard today. This study opens one of 29 by 30 feet through levels 2 to 4, on the roof of the ground floor, so homes can also be placed in the middle of the plan. The structure has not been checked. The construction cost still counts the full 65,188 SF, although the courtyard removes about ${Math.round((COURT[2] - COURT[0]) * (COURT[3] - COURT[1]) * 3 / 100) * 100} SF, to leave room for the cost of opening it.</p>
<h3>Its historic credits are not certain</h3>
<p>The building is at the edge of the Midtown Historic District and is still being checked, so the federal and Ohio credits start turned off. The National Park Service says that new courtyards <a href="https://www.nps.gov/subjects/taxincentives/upload/successful-rehab-atria-lightwells-courtyards.pdf">rarely meet its standards</a>, so opening one could cost the project these credits. Turn them on to see what they would change.</p>
<h3>What is real in the model</h3>
<p>The area, the number of floors, the ceiling height and the position on the parcel, with the long side on East 27th Street. OpenStreetMap shows an irregular outline of about 17,200 SF, simplified here to 148 by 110 feet. The facade, the homes, the shops and the rooms are estimated. In commercial or mixed use, check the zoning first.</p>`,
};
