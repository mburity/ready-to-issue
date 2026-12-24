import { designs, room, strip } from './study.js';

// 1231 Superior Avenue, 1926. Area, floors and year come from the broker; the inside is a study.
// Neighbors stand against both long sides, so there are windows only on the street and at the rear.
const W = 48, D = 120, LEVELS = [0.5, 15, 28], TOP = 41;
const ends = [strip('S', 1.3, 1.3, 46.7, 28), strip('N', 1.3, 92, 46.7, 118.7)], around = [strip('N', 6.8, 33.5, 28, 52), strip('S', 6.8, 68, 36, 86.5)];
const core = [room('Elevator', [28, 33.5, 36, 43], 'S'), room('Shafts', [28, 43, 36, 52]), room('Stair 1', [36, 33.5, 46.7, 52], ['S', 41]), room('Stair 2', [36, 68, 46.7, 86.5], ['N', 41])];
const front = i => (i ? { mat: 'brick', windows: [[2, 14]], sill: 2.4, head: 10.4, stone: true } : { mat: 'stone', windows: [[1.4, 14.6]], sill: 1.6, head: 11.4 });
const LINES = [{ mat: 'stone', out: 0.8, z0: 13.2, z1: 14.6 }, { mat: 'stone', out: 1.4, z0: TOP - 0.8, z1: TOP + 0.8 }];
const faces = f => (f.side === 'S' ? { bay: 16, floor: front, parapet: 3.6, bands: LINES, piers: [{ mat: 'brick', width: 2, out: 0.5, z0: 14.6, z1: TOP - 0.8 }] }
  : f.side === 'N' ? { bay: 16, floor: () => ({ mat: 'brick', windows: [[2, 7], [9, 14]], sill: 2.8, head: 9.6, stone: true }) } : { bay: 15, floor: () => ({ mat: 'brick', windows: [], sill: 3, head: 9 }) });

const base = {
  id: 'superior-1231', name: '1231 Superior', address: '1231 Superior Ave E, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks: [[0, 0, W, D]], faces, core,
  ground: {
    rooms: [room('Street shop', [1.3, 1.3, 34, 28], ['N', 14]), room('Lobby', [34, 1.3, 46.7, 28], ['N', 38, 5]), room('Building services', [6.8, 33.5, 28, 52], ['W', 42]), room('Bike room', [6.8, 68, 22, 86.5], ['W', 76]), room('Waste room', [22, 68, 36, 86.5], ['N', 27])],
    strips: [strip('S', 1.3, 1.3, 34, 28)], flex: [['N', 1.3, 92, 24, 118.7], ['N', 24, 92, 46.7, 118.7]],
  },
  door: 40, doorWidth: 7, units: [[10, 14], [10, 100]], streets: ['S'], view: [0.55, 0.62, 0.9], trees: [[12, -9]],
  colors: { brick: 0xb5a48e, stone: 0xe6e2d8, pale: 0xe4dccd }, sf: 17298, price: 1399000, start: { t: { fed: false, ohio: false } },
  pictures: [['assets/buildings/superior-1231-study.jpg', 1440, 1080, '3D study made for this site. The <a href="https://crescorealestate.com/properties/1231-superior-avenue-e/">broker\'s page</a> shows the building.']],
  notes: `
<h3>This building is for sale</h3>
<p>The <a href="https://crescorealestate.com/properties/1231-superior-avenue-e/">broker</a> asks $1,399,000 (seen on December 24, 2026) for 17,298 SF on three floors, built in 1926, with a freight elevator. The second floor has finished offices and the third is an open shell.</p>
<h3>What is real in the model</h3>
<p>The area, the floors and the year come from the broker. The width of 48 feet comes from the lot in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>, and the depth from the area of a floor. Neighbors stand against both long sides, according to <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, so the study places no windows there.</p>
<p>The front, in pale brick over a white ground floor with one wide window in each bay, follows a street photo from the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">city's 2022 property survey</a>. A <a href="https://www.cityof.com/oh/cleveland/hmw-law-7444285">law firm</a> has its office there. The core, corridors, homes, shop and floor heights are estimated.</p>
<h3>Its costs and rules</h3>
<p>Purchase: the asking price. The parcel was worth $400,000 in the same survey. Its historic status was not found, so the historic credits start turned off. The courtyard would count against them. The survey lists the zoning as SI, so check with the city before planning homes.</p>`,
};
const levels = [2, 3], middle = [6.8, 52, 46.7, 68];
export default designs(base, [
  { key: 'yard', name: 'Courtyard', note: 'A garden cut in the middle, from the ground up. Without it the building has windows only at its two ends. Two more homes per floor look into it.', courts: [[8.1, 53.3, W, 66.7, 1, [['W', 58]]]], homes: [{ levels, strips: [...ends, ...around] }] },
  { key: 'solid', name: 'No courtyard', note: 'Homes only on the street and at the rear. The middle has no windows, so it holds storage lockers.', homes: [{ levels, strips: ends }], rooms: () => [room('Storage lockers', [6.8, 33.5, 28, 52], ['W', 42]), room('Storage lockers', [6.8, 68, 36, 86.5], ['W', 76]), room('Storage', middle, ['W', 58])],
    ground: { ...base.ground, rooms: [...base.ground.rooms, room('Storage lockers', middle, ['W', 58])] } },
  { key: 'atrium', name: 'Atrium', note: 'The middle opens from level 2 to a glass roof, with railed galleries around it. The homes stay at the two ends.', atria: [middle], homes: [{ levels, strips: ends }], rooms: () => [room('Storage lockers', [6.8, 33.5, 28, 52], ['W', 42]), room('Storage lockers', [6.8, 68, 36, 86.5], ['W', 76])],
    ground: { ...base.ground, rooms: [...base.ground.rooms, room('Storage lockers', middle, ['W', 58])] } },
]);
