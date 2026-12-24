import { designs, room, strip } from './study.js';

// Liberty Textiles Building, 1874. Floors and areas come from the press; the inside is a study.
// A neighbor stands against the west wall. The lot on the east side is a parking lot, so that wall has windows.
const W = 49, D = 112, LEVELS = [0.5, 14.5, 27, 39.5], TOP = 52;
const strips = [strip('S', 1.3, 1.3, 47.7, 28, [false, true]), strip('E', 21, 33.5, 47.7, 78.5), strip('N', 1.3, 84, 47.7, 110.7, [true, false])];
const core = [room('Stair 1', [1.3, 33.5, 15.5, 50], ['E', 35]), room('Elevator', [1.3, 50, 15.5, 58.5], 'E'), room('Shafts', [1.3, 58.5, 15.5, 62]), room('Stair 2', [1.3, 62, 15.5, 78.5], ['E', 74])];
const front = i => (i ? { mat: 'pale', windows: [[1.6, 5.2], [7, 10.6]], sill: 1.8, head: 10, arch: 1.8, stone: true } : { mat: 'frame', windows: [[1.2, 11]], sill: 1.2, head: 11.6 });
const plain = i => ({ mat: 'brick', windows: [[1.8, 5.2], [7.2, 10.6]], sill: i ? 2.4 : 2.8, head: i ? 9 : 10, stone: true });
const LINES = [...LEVELS.slice(1).map(z => ({ mat: 'stone', out: 0.8, z0: z - 1.4, z1: z - 0.2 })), { mat: 'stone', out: 2, z0: TOP - 1.2, z1: TOP + 0.8 }];
const faces = f => (f.side === 'S' ? { bay: W / 4, floor: front, parapet: 3.6, bands: LINES, dentils: { mat: 'stone', step: 2.4, width: 1, out: 1.6, z0: TOP - 2.6, z1: TOP - 1.2 } } : { bay: f.side === 'N' ? W / 4 : D / 9, parapet: 1.6, floor: f.side === 'W' ? () => ({ mat: 'brick', windows: [], sill: 3, head: 9 }) : plain });

const base = {
  id: 'liberty', name: 'Liberty Textiles Building', address: '1277 W 6th St, Cleveland', size: [W, D], levels: LEVELS, top: TOP, blocks: [[0, 0, W, D]], faces, core, homes: [{ levels: [2, 3, 4], strips }],
  ground: {
    rooms: [room('West 6th restaurant', [1.3, 1.3, 34, 28], ['N', 17]), room('Lobby', [34, 1.3, 47.7, 28], ['N', 38, 6]), room('Bike room', [21, 33.5, 47.7, 42], ['W', 37]), room('Building services', [21, 42, 47.7, 49], ['W', 44]), room('Waste room', [21, 49, 47.7, 56], ['W', 51])],
    strips: [strip('S', 1.3, 1.3, 34, 28)], flex: [['E', 21, 56, 47.7, 78.5], ['N', 1.3, 84, 24.5, 110.7], ['N', 24.5, 84, 47.7, 110.7]],
  },
  door: 38, doorWidth: 8, units: [[24, 14], [28, 60], [8, 92]], streets: ['S'], view: [0.62, 0.45, 0.9], trees: [[12, -9]],
  colors: { brick: 0x9a5a44, stone: 0xc4b7a2, pale: 0xd3c7b4, frame: 0x34403c }, sf: 26701, price: 414600, inputs: { hard: 319.32, ohioMax: 868472, aff: 0, rb1: 2.48 }, published: 'It is set so that the total matches the $11 million announced in 2021.',
  cost: 'The owner planned about $11 million in 2021.',
  pictures: [['assets/buildings/liberty-study.jpg', 1440, 1080, '3D study made for this site. No photo with an open license was found.']],
  notes: `
<h3>This building is taken</h3>
<p>Its owner had a plan approved in 2021 for <a href="https://www.cleveland.com/realestate-news/2021/03/cleveland-landmarks-commission-oks-renovation-to-add-apartments-in-liberty-textile-building-in-warehouse-district.html">20 market-rate apartments and shops, about $11 million</a>, with state and federal historic credits. Apartments are listed there now as Liberty Lofts. This page is an independent study and is not connected to it.</p>
<h3>What is real in the model</h3>
<p>Built in 1874, with four floors of <a href="https://neo-trans.blogspot.com/2021/02/warehouse-district-building-conversion.html">about 5,300 SF each and a basement of 5,201 SF</a>. The basement is not in the model, which has about 21,500 SF. The outline, 49 by 112 feet, comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>.</p>
<p>The pale stone front with round arches follows a street photo from the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">city's 2022 property survey</a>. The other walls, core, corridors, homes, shops and floor heights are estimated. The study places windows on the wall beside the parking lot. If a building goes up there, the homes on that side lose them.</p>
<h3>One design only</h3>
<p>The building is 49 feet wide, so a courtyard would take the space of the homes it lights.</p>
<h3>The real project in numbers</h3>
<p>Total: <a href="https://www.cleveland.com/realestate-news/2021/03/cleveland-landmarks-commission-oks-renovation-to-add-apartments-in-liberty-textile-building-in-warehouse-district.html">about $11 million</a>, announced in 2021, or $550,000 for each of 20 apartments. The state cut its historic credit from almost $2 million to $868,472.</p>
<p>Rents asked: <a href="https://www.apartments.com/liberty-lofts-cleveland-oh/wp9mglj/">from $1,345 for 604 SF</a> up to <a href="https://www.zillow.com/apartments/cleveland-oh/liberty-lofts/9QpkS2">$2,095 for 779 SF</a>, all with one bedroom (seen in December 2026).</p>
<p>The developer has not published its return. Every return on this page is calculated here, with the rents and running costs under Inputs.</p>
<h3>Its costs</h3>
<p>Purchase: $414,600, the value of the parcel in the <a href="https://services3.arcgis.com/dty2kHktVXHrqO8i/ArcGIS/rest/services/Citywide_Property_Survey_2022/FeatureServer">2022 property survey</a>, before the renovation. The costs count 26,701 SF, with the basement. Construction, $319 per SF, is what is left of the total after the purchase and the other costs, which are estimated. The one-bedroom rent, $2.48 per SF, is the average of four advertised rents.</p>`,
};
const flex = base.ground.flex;
export default designs(base, [
  { key: 'real', name: 'Published program', note: 'The 20 apartments of the real project. The ones listed for rent have one bedroom and 604 to 779 SF, and this plan follows that size. No floor plan was found, so their place is a guess. In reality some space is in the basement.', ground: { ...base.ground, flex: [[...flex[0], 'sh'], flex[1], flex[2]] }, mixes: [[{ b1: 2 }, { b1: 2 }, { b1: 2 }]] },
  { key: 'plan', name: 'Study plan', note: 'The mix of homes with the best return on the same floors.' },
]);
