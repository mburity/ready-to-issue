import { designs, room, strip, fill } from './study.js';

// 2630 Payne Avenue. Area, floors and ceiling height come from the broker; the outline and everything inside are a study.
// Levels 2 to 4 wrap a courtyard that sits on the roof of the ground floor. Everything but stairs, elevators and waste is on the ground.
const W = 148, D = 110, LEVELS = [1, 15, 28.6, 42.2], TOP = 55.8;
const COURT = [59.5, 44.3, 88.5, 74.7];
const around = [strip('E', 34, 44.2, 58.2, 75.8), strip('W', 89.8, 44.2, 114, 75.8)];
const strips = [
  strip('S', 1.3, 1.3, 146.7, 28, [true, true]), strip('N', 1.3, 82, 146.7, 108.7, [true, true]),
  strip('W', 1.3, 34, 28.3, 76), strip('E', 119.7, 34, 146.7, 76),
];

const west = [[1.3, 1.3], [61.6, 1.3], [61.6, 33.6], [33.6, 33.6], [33.6, 76], [1.3, 76]];
const wall = i => ({ mat: 'brick', windows: [[1.9, 16.6]], sill: i ? 3 : 2.4, head: i ? 11 : 11.4, stone: true });
const face = { bay: 18.5, floor: wall, parapet: 3, piers: [{ mat: 'brick', width: 3, out: 0.5, z0: 0, z1: TOP + 1 }], bands: [{ mat: 'stone', out: 0.7, z0: 13.2, z1: 14 }, { mat: 'stone', out: 0.7, z0: TOP - 0.4, z1: TOP + 0.4 }] };
const lifts = room('Elevators', [62, 34, 78, 42.6], 'S');
const base = {
  id: 'payne', name: '2630 Payne', address: '2630 Payne Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks: [[0, 0, W, D]], faces: () => face,
  core: [lifts, room('Stair 1', [34, 34, 58, 44], ['W', 36]), room('Stair 2', [90, 34, 114, 44], ['E', 36]), room('Shafts', [58, 34, 62, 42.6])],
  ground: {
    core: [lifts, room('Stair 1', [34, 34, 58, 44], ['N', 53]), room('Stair 2', [90, 34, 114, 44], ['N', 92]), room('Shafts', [58, 34, 62, 42.6])],
    rooms: [
      room('West shop', west, ['E', 14]), room('East shop', west.map(([x, y]) => [W - x, y]).reverse(), ['W', 14]), room('Lobby', [62, 1.3, 86, 34], ['N', 79, 6]), room('Shafts', [86, 34, 90, 44]),
      room('West shop support', [34, 49, 55.8, 76], ['W', 60]), room('Laundry', [55.8, 49, 78, 76], ['E', 58]), room('Building services', [84, 49, 92, 62], ['W', 54]), room('Waste room', [84, 62, 92, 76], ['N', 86.5]), room('East shop support', [92, 49, 114, 76], ['E', 60]),
      room('Bike room', [1.3, 82, 33.8, 108.7], ['S', 20]), room('Building services', [33.8, 82, 50, 108.7], ['S', 40]), room('Loading', [50, 82, 78, 108.7], ['S', 61, 6]), room('Storage lockers', [78, 82, 98, 108.7], ['S', 86]), room('Fitness room', [98, 82, 146.7, 108.7], ['S', 120]),
    ],
    strips: [strip('S', 1.3, 1.3, 61.6, 28, [true, false]), strip('S', 86.4, 1.3, 146.7, 28, [false, true]), strip('W', 1.3, 34, 28.3, 76), strip('E', 119.7, 34, 146.7, 76)],
  },
  garage: [['N', D, 56, 72]], door: 74, units: [[22, 24], [112, 24], [68, 88]], columns: [18.5, 37, 55.5, 92.5, 111, 129.5].map(x => [x, 27.5]),
  streets: ['S', 'E'], trees: [[18, -9], [46, -9], [102, -9], [130, -9]], view: [0.62, 0.72, 0.9], height: 60, colors: { brick: 0x8a5442, stone: 0xd8cdb8, pale: 0xe2dccd },
  sf: 65188, price: 2000000, start: { t: { fed: false, ohio: false } },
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
const levels = [2, 3, 4], waste = room('Waste and utilities', [78, 34, 90, 42.6], ['S', 82]);
const garden = { courts: [COURT], homes: [{ levels, strips: [...strips, ...around] }], rooms: () => [waste] };
export default designs(base, [
  { key: 'yard', name: 'Courtyard, more homes', note: 'A garden of 29 by 30 feet above the ground floor. Homes look into it from two sides, and most are studios, to fit as many as possible.', ...garden, mixes: [fill(garden.homes[0].strips, { st: 0.76, b1: 0.2, b2: 0.09, b3: 0.04 })] },
  { key: 'large', name: 'Courtyard, larger homes', note: 'The same garden with fewer, larger homes. This mix returns more.', ...garden },
  { key: 'solid', name: 'No courtyard', note: 'The floors stay whole, as today. The middle has no windows, so it holds storage lockers.', homes: [{ levels, strips }], rooms: () => [waste, room('Storage lockers', [34, 49, 114, 76], ['N', 70])] },
  { key: 'atrium', name: 'Atrium', note: 'The middle opens from level 2 to a glass roof, with railed galleries around it. With three floors, daylight should reach level 2.', atria: [[34, 49, 114, 76]], homes: [{ levels, strips }], rooms: () => [waste] },
]);

