import { designs, room, strip, pair, grid, COMMONS } from './study.js';

// Hoyt Block, 1875. Outline and floors come from public sources; the inside is a study.
const W = 112, D = 148, COURT = [30, 35.8, 54, 111.7, 1], LIGHT = [46.9, 120.3, 65.7, D, 1], LEVELS = [0.5, 17, 31, 45], TOP = 59, LOW = 2;      // the rear neighbor hides level 2
const blocks = [[0, 0, W, 120.3], [24, 120.3, W, D]];
const front = strip('S', 1.3, 1.3, 110.7, 28.5, [false, true]), east = strip('E', 83.7, 34.5, 110.7, 113), rear = strip('N', 25.3, 119, 110.7, 146.7, [false, true]), split = [strip('N', 25.3, 119, 45.6, 146.7, [false, true]), strip('N', 67, 119, 110.7, 146.7, [true, true])], lit = [pair('E', 25.3, 119, 45.6, 146.7), pair('W', 67, 119, 83.7, 146.7)], side2 = pair('E', 83.7, 119, 110.7, 146.7);
const west = pair('E', 1.3, 47, 28.7, 101), middle = strip('W', 55.3, 47, 78, 113), outer = [front, east];      // the homes on the garden reach the wall of the neighbor
const core = [
  room('Stair 1', [7.3, 34.5, 28.7, 45.7], ['S', 9]), room('Stair 2', [7.3, 102.3, 28.7, 113], ['N', 9]), room('Shafts', [55.3, 34.5, 61, 45.7]), room('Elevators', [61, 34.5, 78, 45.7], 'S'),
];
const LEDGE = [{ mat: 'stone', out: 1, z0: 15.4, z1: 16.8 }, { mat: 'stone', out: 0.6, z0: 30, z1: 30.8 }, { mat: 'stone', out: 0.6, z0: 44, z1: 44.8 }, { mat: 'frame', out: 2.4, z0: TOP - 0.8, z1: TOP + 1.4 }];
const italian = i => (i ? { mat: 'pale', windows: [[1.9, 5.9]], sill: 2, head: 10.4, arch: 2, stone: true } : { mat: 'stone', windows: [[0.9, 6.9]], sill: 1.2, head: 13 });
const side = i => (i ? italian(i) : { mat: 'pale', windows: [[1.9, 5.9]], sill: 2.6, head: 11.4, arch: 2 });
const dress = { bay: 7.8, parapet: 2.6, bands: LEDGE, dentils: { mat: 'frame', step: 3.9, width: 1.1, out: 2, z0: TOP - 2.6, z1: TOP - 0.8 } };
const faces = f => (f.side === 'S' && f.at === 0 ? { ...dress, floor: italian } : f.side === 'E' && f.at === W ? { ...dress, floor: side }
  : f.side === 'N' && f.at === D ? { bay: 10.8, parapet: 1, floor: i => ({ mat: 'brick', windows: i >= LOW ? [[3, 7.8]] : [], sill: 2.4, head: 10, stone: true }) } : { bay: 12, parapet: 1, floor: () => ({ mat: 'brick', windows: [], sill: 2.4, head: 10 }) });

const base = {
  id: 'hoyt', name: 'Hoyt Block', address: '608 W St. Clair Ave, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, faces, core,
  ground: {
    rooms: [
      room('St. Clair restaurant', [1.3, 1.3, 47.3, 28.5], ['E', 14]), room('Lobby', [[47.3, 1.3], [63.3, 1.3], [63.3, 28.5], [55.3, 28.5], [55.3, 11.3], [47.3, 11.3]], ['N', 56.5, 6]), room('Waste room', [47.3, 17.3, 55.3, 28.5], 'N'), room('Building services', [47.3, 11.3, 55.3, 17.3], 'E'), room('Corner shop', [63.3, 1.3, 110.7, 28.5], ['W', 14]),
    ],
    strips: [strip('S', 1.3, 1.3, 47.3, 28.5), strip('S', 63.3, 1.3, 110.7, 28.5, [false, true])],
    flex: [['E', 83.7, 34.5, 110.7, 62.6, 'sh'], ['E', 83.7, 62.6, 110.7, 90.8], ['E', 83.7, 90.8, 110.7, 113, 'st'], ['E', 83.7, 119, 110.7, 146.7, 'b1', 'low']],
  },
  columns: grid([23.4, 86.8], [15]), door: 55, units: [[60, 20], [62, 108], [90, 60]], streets: ['S', 'E'], trees: [[121, 24], [121, 52], [121, 80], [121, 108]], view: [0.62, 0.42, 0.9],
  colors: { brick: 0x8a5a48, stone: 0xc5cbbf, pale: 0xe4ded0, frame: 0x6f8f86 }, sf: 59200, price: 3543600,
  pictures: [['assets/buildings/hoyt.jpg', 720, 540, COMMONS('Hoyt Block.jpg', 'Eli Pousson', 'CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/')]],
  notes: `
<h3>Is it for sale?</h3>
<p>It is a renovated office building with restaurants on the street. No sale listing was found, so this page is an independent study and is not connected to the owner.</p>
<h3>What is real in the model</h3>
<p>From the <a href="https://files.officespace.com/files/s/os-uploads.s3.amazonaws.com/a759/402e/hoyt_block_fact_sheet_2016.pdf">owner's fact sheet</a>: about 56,000 rentable SF on four floors around a four-story atrium. The outline comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> and leaves about 59,200 SF around the atrium.</p>
<p>The arched windows follow a photo. The size and place of the atrium are a guess, and the model draws it as a courtyard down to the ground floor. The west wall stands against the neighbor and has no windows. The core, corridors, homes, shops and floor heights are estimated.</p>
<h3>Its costs</h3>
<p>Purchase: $3,543,600, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. An owner would probably ask for more. The building is already in good condition, so $200 per SF may be high for it.</p>`,
};
// The rear neighbor hides levels 1 and 2. A second small garden brings daylight there; without it, the ground floor holds a workshop and level 2 lockers.
const upstairs = level => (level === 2 ? [room('Storage lockers', [25.3, 119, 83.7, 146.7], ['S', 50])] : []);
const homes = (strips, second, third) => [{ levels: [2], strips: [...strips, side2, ...second] }, { levels: [3, 4], strips: [...strips, ...third] }], street = base.ground.flex;
const lockers = room('Storage lockers', [[1.3, 45.7], [28.7, 45.7], [28.7, 34.5], [55.3, 34.5], [55.3, 45.7], [78, 45.7], [78, 113], [28.7, 113], [28.7, 102.3], [1.3, 102.3]], ['S', 42]);
const garden = [['E', 1.3, 47, 28.7, 74, 'b1', 'low'], ['E', 1.3, 74, 28.7, 101, 'b1', 'high'], ['W', 55.3, 47, 78, 80], ['W', 55.3, 80, 78, 113], ['E', 25.3, 119, 45.6, 146.7, 'b1', 'low'], ['W', 67, 119, 83.7, 146.7, 'st', 'low']];
// Without the garden, the dark middle of the ground floor is an indoor market behind the lobby.
const market = room('Indoor market', lockers.pts, ['S', 44, 8]), dark = [market, room('Workshop', [25.3, 119, 71, 146.7], ['S', 46, 6]), room('Laundry', [71, 119, 83.7, 146.7], ['S', 76])];
export default designs(base, [
  { key: 'yard', name: 'Courtyards', note: 'The atrium becomes an open garden from the ground up, and a small second garden opens the dark rear wing. Homes look into both from two sides, on the ground floor too.', courts: [COURT, LIGHT], homes: homes([...outer, west, middle], lit, split),
    ground: { ...base.ground, flex: [...street, ...garden] } },
  { key: 'solid', name: 'No courtyard', note: 'The floors close over the atrium. The middle has no windows, so it holds an indoor market on the ground floor and storage lockers above, and homes stay on the outer walls.', homes: homes(outer, [], [rear]), rooms: level => [...upstairs(level), lockers],
    ground: { ...base.ground, rooms: [...base.ground.rooms, ...dark] } },
]);
