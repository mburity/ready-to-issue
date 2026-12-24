import { study, room, strip } from './study.js';

// 1720 Columbus Road, a saw works on the Flats. Floors, area and outline come from public sources and the front from a street photo; the inside is a study.
// Neighbors stand against both sides, so light comes only from the street and the back.
const W = 76, D = 67, BAY = W / 12, LEVELS = [0.5, 13, 24.5], TOP = 36, HEAD = [9.2, 8.6, 8.6];
const strips = [strip('S', 1.3, 1.3, 74.7, 23.9), strip('N', 1.3, 43.1, 74.7, 65.7)];
const core = [room('Stair 1', [6.8, 29.4, 23.3, 37.6], ['W', 32]), room('Elevator', [23.3, 29.4, 31.7, 37.6], 'S'), room('Stair 2', [52.7, 29.4, 69.2, 37.6], ['E', 32])];
const front = i => ({ mat: 'brick', windows: [[1.55, 4.8]], sill: i ? 2 : 1.6, head: HEAD[i], stone: true });
const back = i => ({ mat: 'brick', windows: [[1.6, 6.8]], sill: 2.4, head: HEAD[i], stone: true });
const LINES = [{ mat: 'stone', out: 0.5, z0: TOP - 0.6, z1: TOP }, { mat: 'metal', out: 0.7, z0: TOP + 3, z1: TOP + 3.6 }];
const faces = f => (f.side === 'S' ? { bay: BAY, floor: front, parapet: 3.6, bands: LINES } : f.side === 'N' ? { bay: W / 9, parapet: 1.6, floor: back } : { bay: D, parapet: 1.6, floor: () => ({ mat: 'brick', windows: [], sill: 3, head: 9 }) });

export default study({
  id: 'columbus', name: '1720 Columbus Road', address: '1720 Columbus Rd, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks: [[0, 0, W, D]], faces, core, homes: [{ levels: [2, 3], strips }],
  rooms: () => [room('Storage lockers', [31.7, 29.4, 52.7, 37.6], ['N', 40])],
  ground: {
    rooms: [room('Columbus Road shop', [1.3, 1.3, 32, 23.9], ['N', 16]), room('Lobby', [32, 1.3, 44, 23.9], ['N', 35, 6]), room('Corner cafe restaurant', [44, 1.3, 74.7, 23.9], ['N', 58]), room('Waste room', [31.7, 29.4, 52.7, 37.6], ['N', 40]), room('Bike room', [1.3, 43.1, 14, 65.7], ['S', 6]), room('Building services', [14, 43.1, 26.3, 65.7], ['S', 18])],
    strips: [strip('S', 1.3, 1.3, 32, 23.9), strip('S', 44, 1.3, 74.7, 23.9)], flex: [['N', 26.3, 43.1, 50.5, 65.7], ['N', 50.5, 43.1, 74.7, 65.7]],
  },
  door: 38, doorWidth: 6, units: [[10, 12], [54, 48]], streets: ['S'], view: [-0.62, 0.4, 0.9], trees: [],
  extra: bins => {                                   // a pressed metal hood with a small gable over every window of the front
    LEVELS.forEach((z, i) => {
      for (let k = 0; k < 12; k++) {
        const a = k * BAY + 1.2, b = a + 3.95, h = z + HEAD[i];
        if (!i && Math.abs((a + b) / 2 - 38) < 5) continue;
        bins.stone.push([a, -0.9, b, 0, h + 0.1, h + 0.7], [a + 0.5, -0.7, b - 0.5, 0, h + 0.7, h + 1.1], [a + 1.2, -0.7, b - 1.2, 0, h + 1.1, h + 1.5], [a, -0.6, a + 0.45, 0, h - 1.4, h + 0.1], [b - 0.45, -0.6, b, 0, h - 1.4, h + 0.1]);
      }
    });
  },
  colors: { brick: 0x7c3a30, stone: 0xb9b3a6, frame: 0x3b3f3e }, sf: 15000, price: 1050000,
  cost: 'The owners planned 45 apartments over this lot and the ones beside it; no cost was found.',
  pictures: [['assets/buildings/columbus-study.jpg', 1440, 1080, '3D study made for this site. The <a href="https://neo-trans.blog/2022/03/03/the-pine-to-grow-on-flats-columbus-rd-peninsula/">NEOtrans article</a> shows the building.']],
  notes: `
<h3>This building is for sale, in a package</h3>
<p>It is offered with 1730 and 1736 Columbus Road for <a href="https://www.cushmanwakefield.com/en/united-states/properties/for-sale/office/oh/cleveland/1720-1736-columbus-road/17201736-columbus-road-the-pine-s">$2,100,000</a> (seen on December 24, 2026). The price here is this building's share by floor area, about 15,000 of 30,000 SF, so $1,050,000. The seller also has <a href="https://neo-trans.blog/2022/03/03/the-pine-to-grow-on-flats-columbus-rd-peninsula/">drawings ready for a permit</a> with new floors on top and 45 apartments on the three lots. This page studies only the old building as it stands.</p>
<h3>What is real in the model</h3>
<p>Three brick floors with twelve windows in a row, metal hoods over the windows and 15,000 SF. Sources disagree on the year: 1865 or 1867 in the press and an older listing, about 1880 in the <a href="https://neo-trans.blog/wp-content/uploads/2025/04/Cleveland-Centre-HD-National-Register-Nomination.pdf">National Register nomination</a>, which records a saw works here in 1881. The front follows a street photo from the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">city's 2022 property survey</a>, where most windows are boarded. The outline of 76 by 67 feet is this lot's share of a row that <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> draws as one shape.</p>
<p>The windows at the back, core, corridors, homes, shops and floor heights are estimated. The lot is narrow behind the building, so check that windows are allowed there.</p>
<h3>One design only</h3>
<p>Neighbors close both sides and the building is 67 feet deep, so a courtyard would take more space than it lights.</p>
<h3>Its costs and rules</h3>
<p>It is a contributing building of the <a href="https://historypointer.com/nris/resource/13001117">Cleveland Centre Historic District</a>, listed in 2014, so the historic credits start turned on. They still need approval, and new floors on top would make that harder. The Flats are close to the river: check the flood map.</p>`,
});
