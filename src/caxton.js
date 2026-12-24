import { designs, room, strip, grid, every, COMMONS } from './study.js';

// Caxton Building, 1903. Outline and floors come from public sources; the inside is a study.
const W = 127, D = 228, COURT = [50, 83, 145], LEVELS = [1, ...Array.from({ length: 7 }, (_, i) => 17 + i * 13)], TOP = 108;
const blocks = [[0, 0, W, 83], [50, 83, W, 145], [0, 145, W, D]];
const ring = (n, s) => [strip('S', 1.3, 1.3, 125.7, n, [true, true]), strip('N', 1.3, s, 125.7, 226.7, [true, true])];
const tower = [room('Elevators', [84, 44.5, 92, 60], 'W'), room('Stair 1', [84, 60, 92, 80], ['W', 61]), room('Shafts', [84, 80, 92, 92]), room('Stair 2', [84, 158, 92, 178], ['W', 174])];
const middle = room('Storage lockers', [84, 92, 92, 158], ['W', 120]);
const LEDGE = [{ mat: 'stone', out: 0.9, z0: 28.6, z1: 30 }, { mat: 'stone', out: 1.2, z0: 94.4, z1: 95.6 }, { mat: 'stone', out: 3.4, z0: TOP - 1.4, z1: TOP + 0.6 }];
const huron = i => (i === 0 ? { mat: 'stone', windows: [[2.6, 22.8]], sill: 1.6, head: 13 } : i === 1 ? { mat: 'stone', windows: [[3, 8], [10.2, 15.2], [17.4, 22.4]], sill: 2.6, head: 9.6 }
  : i === 7 ? { mat: 'brick', windows: [[3, 7.2], [8, 12.2], [13.2, 17.4], [18.2, 22.4]], sill: 2.4, head: 9.6, arch: 1.8 } : { mat: 'brick', windows: [[2.8, 22.6]], sill: 2.6, head: 9.8, stone: true });
const plain = mat => i => ({ mat, windows: [[2, 12]], sill: 2.6, head: i ? 9.8 : 11.5, stone: true });
const faces = f => (f.side === 'S' && f.at === 0 ? { bay: 25.4, floor: huron, parapet: 2, bands: LEDGE, piers: [{ mat: 'brick', width: 4.6, out: 0.6, z0: 30, z1: 94.4 }, { mat: 'stone', width: 4.6, out: 0.6, z0: 0, z1: 28.6 }], dentils: { mat: 'stone', step: 3.2, width: 1.4, out: 2.6, z0: TOP - 3, z1: TOP - 1.4 } }
  : f.side === 'E' || (f.side === 'W' && f.at === 0) ? { bay: 14, floor: plain('pale'), piers: [{ mat: 'pale', width: 2.6, out: 0.4, z0: 0, z1: TOP }] } : { bay: 14, floor: plain('pale') });

const base = {
  id: 'caxton', name: 'Caxton Building', address: '812 Huron Rd E, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks, faces, core: [...tower, room('Stair 3', [62, 36, 78, 48], ['S', 66])],
  ground: {
    rooms: [
      room('Huron Road restaurant', [1.3, 1.3, 54, 30], ['E', 12]), room('Lobby', [54, 1.3, 73, 30], ['N', 60, 6]), room('East shop', [73, 1.3, 125.7, 30], ['W', 12]),
      room('Administration', [50, 54, 78, 83], ['S', 60]), room('Laundry', [1.3, 36, 40, 48], ['N', 34]), room('Storage lockers', [40, 36, 62, 48], ['N', 56]), room('Storage', [84, 36, 92, 44.5], ['W', 40]), room('Fitness room', [51.3, 83, 78, 145], ['E', 110]), middle,
      room('Bike room', [50, 145, 78, 174], ['N', 60]), room('Building services', [1.3, 180, 50, 192], ['S', 30]), room('Storage lockers', [50, 180, 78, 192], ['S', 60]), room('Waste room', [84, 178, 92, 192], ['E', 184]), room('Indoor parking', [1.3, 198, 125.7, 226.7], ['S', 80]),
    ],
    strips: [strip('S', 1.3, 1.3, 54, 30, [true, false]), strip('S', 73, 1.3, 125.7, 30, [false, true])],
    flex: every(0, 5, 1).map(i => ['E', 98, 36 + i * 27, 125.7, 63 + i * 27, i % 2 ? 'sh' : 'b1']).concat([1.3, 25.65].flatMap(x => [['N', x, 54, x + 24.35, 81.7], ['S', x, 146.3, x + 24.35, 174]])),
  },
  gardens: [[0, 83, 50, 145, 1]], garage: [['E', W, 206, 222]],
  columns: grid([25.4, 101.6], [15]).concat(grid(every(14, 116, 17), [205])), door: 63.5, doorWidth: 13, units: [[30, 14], [90, 205], [30, 205], [62, 110]], streets: ['S', 'E', 'W'], view: [-0.62, 0.38, 0.9],
  colors: { brick: 0xa8805f, stone: 0x8a5f49, pale: 0x6f5548 }, sf: 206000, price: 5244800,
  pictures: [['assets/buildings/caxton.jpg', 720, 540, COMMONS('Caxton Bldg.jpg', 'LeeG7144', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/')]],
  notes: `
<h3>Is it for sale?</h3>
<p>It is a working office building with <a href="https://www.commercialcafe.com/commercial-property/us/oh/cleveland/the-caxton-building/">space for lease</a>. No sale listing was found, so this page is an independent study and is not connected to the owner.</p>
<h3>What is real in the model</h3>
<p><a href="https://en.wikipedia.org/wiki/Caxton_Building">Eight floors, finished in 1903</a> by Frank Barnum's firm for printers and their presses. The outline and its light court come from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. That outline times eight floors gives about 206,000 SF. A broker's page lists 160,000 SF, probably the area for lease.</p>
<p>The bays and windows of the front follow a photo. The core, corridors, homes, shops, parking and floor heights are estimated. The place of the car entrance is a guess.</p>
<h3>Its costs</h3>
<p>Purchase: $5,244,800, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>. An owner would probably ask for more.</p>`,
};
const levels = [2, 3, 4, 5, 6, 7, 8];
/** The ground floor when the third stair stands next to the administration. */
const moved = { ...base.ground, rooms: base.ground.rooms.map(r => ({ Administration: room('Administration', [62, 54, 78, 83], ['S', 70]) })[r.name] ?? (r.pts[0][0] === 40 ? room('Storage lockers', [40, 36, 78, 48], ['N', 60]) : r)) };

export default designs(base, [
  { key: 'deep', name: 'Single corridor', note: 'The outline stays as it is. The wings keep one corridor instead of two, and their homes grow to about 37 feet deep, with less light at the back.', core: [...tower, room('Stair 3', [50, 54, 62, 83], ['S', 53])], ground: moved,
    homes: [{ levels, strips: [...ring(39, 189), strip('E', 98, 44.5, 125.7, 183.5), strip('N', 1.3, 44.5, 50, 81.7, [true, false]), strip('S', 1.3, 146.3, 50, 183.5, [true, false]), strip('W', 51.3, 83, 78, 145)] }],
    rooms: () => [middle, room('Storage lockers', [62, 44.5, 78, 83], ['E', 70]), room('Storage lockers', [50, 145, 78, 183.5], ['N', 60]), room('Storage', [84, 178, 92, 183.5], ['W', 180])] },
  { key: 'wide', name: 'Wider courtyard', note: 'The west court grows from 62 to 97 feet above the ground floor. It takes the place of dark storage and of two corridors, and more homes look into it.',
    courts: [[0, 65.3, 50, 83], [0, 145, 50, 162.7]],
    homes: [{ levels, strips: [...ring(30, 198), strip('E', 98, 36, 125.7, 192), strip('N', 1.3, 36, 50, 64, [true, false]), strip('S', 1.3, 164, 50, 192, [true, false]), strip('W', 51.3, 64, 78, 164)] }],
    rooms: () => [middle, room('Storage lockers', [50, 36, 62, 64], ['S', 54]), room('Storage', [62, 48, 78, 64], ['E', 56]), room('Storage lockers', [50, 164, 78, 192], ['N', 60]), room('Storage', [84, 36, 92, 44.5], ['W', 40]), room('Storage', [84, 178, 92, 192], ['E', 184])] },
  { key: 'today', name: 'Current court', note: 'The outline stays as it is. The middle of the floors is far from the windows, so it holds storage.',
    homes: [{ levels, strips: [...ring(30, 198), strip('E', 98, 36, 125.7, 192), strip('N', 1.3, 54, 50, 81.7, [true, false]), strip('S', 1.3, 146.3, 50, 174, [true, false]), strip('W', 51.3, 83, 78, 145)] }],
    rooms: () => [middle, room('Storage lockers', [1.3, 36, 62, 48], ['N', 56]), room('Storage lockers', [1.3, 180, 78, 192], ['S', 60]), room('Storage lockers', [50, 54, 78, 83], ['S', 60]), room('Storage lockers', [50, 145, 78, 174], ['N', 60]), room('Storage', [84, 36, 92, 44.5], ['W', 40]), room('Storage', [84, 178, 92, 192], ['E', 184])] },
]);
