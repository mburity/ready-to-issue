import { designs, room, strip } from './study.js';

// Warner & Swasey, the five-story factory along Carnegie Avenue. The footprint comes from OpenStreetMap;
// the rest is a study: core, corridors, homes and facade details are estimated.
const W = 397, D = 58, TOP = 72.75;
const LEVELS = [2.5, 19.5, 33.5, 47, 60];             // from the elevations of the architect; the street is about 2.5 feet below the first floor
const ENDS = [47.2, 352.2];                            // the front has a pavilion of three bays at each end
const west = [[1.3, 1.3], [180, 1.3], [180, 26.3], [99.8, 26.3], [99.8, 56.7], [13.7, 56.7], [13.7, 32.1], [1.3, 32.1]];
const east = [[290, 1.3], [395.7, 1.3], [395.7, 32.1], [383.3, 32.1], [383.3, 56.7], [290, 56.7]];
// The front between the pavilions: 21 bays with one wide arched window on each floor, and pairs of plain windows on the last.
const factory = i => (i === 4 ? { mat: 'brick', windows: [[1.9, 6.8], [7.7, 12.6]], sill: 2.6, head: 9.6, stone: true }
  : { mat: 'brick', windows: [[1.8, 12.7]], sill: i ? 2.6 : 3.6, head: i ? 10.9 : 13.6, arch: i ? 1.7 : 2.3, stone: true });
const tower = i => ({ mat: 'brick', windows: i ? [[4.6, 11]] : [[3.6, 12]], sill: i ? 2.6 : 3.6, head: i ? 10 : 13, arch: i ? 0 : 3, stone: true });
// The rear, toward the parking: new glass fronts between light columns on the ground floor, and wide arched windows above.
const rear = i => (i === 0 ? { mat: 'pale', windows: [[1.1, 13.55]], sill: 0.4, head: 12.6 }
  : i === 4 ? { mat: 'brick', windows: [[1.9, 6.9], [7.75, 12.75]], sill: 2.6, head: 9.6, stone: true }
    : { mat: 'brick', windows: [[2.2, 12.45]], sill: 2.6, head: 10.9, arch: 1.4, stone: true });
const plain = i => ({ mat: 'brick', windows: i ? [[4.6, 10]] : [], sill: 2.6, head: 10, stone: true });
const belt = [{ mat: 'stone', out: 0.7, z0: 17.6, z1: 19.1 }, { mat: 'stone', out: 0.6, z0: 58, z1: 59.4 }], foot = { mat: 'stone', out: 0.5, z0: 4.8, z1: 5.5 };
const cornice = [{ mat: 'stone', out: 2.2, z0: TOP - 1.2, z1: TOP + 0.6 }, { mat: 'stone', out: 0.7, z0: TOP + 0.6, z1: TOP + 2.2 }];
const dentils = { mat: 'stone', step: 3, width: 1.4, out: 1.7, z0: TOP - 2.5, z1: TOP - 1.2 };
const long = { bay: 14.52, floor: factory, parapet: 1.7, bands: [...belt, foot, ...cornice], piers: [{ mat: 'brick', width: 2.6, out: 0.5, z0: 0, z1: 58 }], dentils };
const back = { ...long, bay: 14.65, floor: rear, bands: [...belt, ...cornice], piers: [{ mat: 'brick', width: 2.6, out: 0.5, z0: 19.1, z1: 58 }, { mat: 'pale', width: 2.2, out: 0.6, z0: 0, z1: 17.6 }] };
const end = { bay: 15.73, floor: tower, parapet: 5.6, bands: [...belt, foot, cornice[0], { mat: 'stone', out: 0.8, z0: TOP + 5, z1: TOP + 6 }], dentils };
const block = { bay: 14.6, floor: plain, parapet: 1.7, bands: cornice };
const pavilion = f => (f.from < ENDS[0] - 1 || f.to > ENDS[1] + 1);
const facade = f => (f.side === 'S' ? (pavilion(f) ? end : long) : f.side === 'N' ? (pavilion(f) ? { ...end, floor: i => (i ? tower(i) : plain(0)) } : back) : end);
/** What stands around the building: rooftop units, the iron fence along the avenue, and the canopy of the residents' entrance at the back. */
const extra = (d, entry) => bins => {
  bins.metal = [70, 130, 190, 310, 350].map(x => [x, 24, x + 12, 32, TOP - 0.2, TOP + 5.5]);
  for (const [a, b] of [[ENDS[0] + 1, 352]]) { for (const z of [0.6, 3.4]) bins.frame.push([a, -4.1, b, -3.95, z, z + 0.15]); for (let x = a; x <= b; x += 1.6) bins.frame.push([x, -4.1, x + 0.12, -3.95, 0, 3.9]); }
  const [a, b] = entry;
  bins.frame.push([a - 1, d + 0.7, b + 1, d + 7, 12.6, 13.4], [a, d + 0.05, a + 0.35, d + 0.4, 0.4, 12.6], [b - 0.35, d + 0.05, b, d + 0.4, 0.4, 12.6], [(a + b) / 2 - 0.2, d + 0.05, (a + b) / 2 + 0.2, d + 0.4, 0.4, 10.2], [a, d + 0.05, b, d + 0.4, 10, 10.4]);
  bins.stone.push([a - 2, d + 0.7, b + 2, d + 9, 0, 0.5]);
};
// The site plan of the architect: about 80 parking places behind the building, where the street east of East 55th Street brings the cars in.
const lot = {
  ground: [[[-12, 72.5], [175, 72.5], [175, 83], [205, 116], [221, 116], [221, 219], [-12, 219]]],
  lawn: [[[-26, 58], [-12, 58], [-12, 219], [-26, 219]], [[-26, 219], [221, 219], [221, 230], [-26, 230]], [[175, 58], [237, 58], [237, 116], [205, 116], [175, 83]], [[34, 107], [43, 107], [43, 148], [34, 148]], [[34, 172], [43, 172], [43, 213], [34, 213]], [[162, 172], [171, 172], [171, 213], [162, 213]]],
  boxes: [['line', 30, 72.3, 175, 72.9, 0, 0.5], ['wood', 183, 74, 191, 76, 0.5, 1.6], ['wood', 199, 74, 207, 76, 0.5, 1.6]],
  rows: [
    { x0: 44, x1: 161.1, y0: 107, y1: 125.5, nose: 1 }, { x0: 44, x1: 161.1, y0: 129, y1: 147.5, nose: -1 }, { x0: 44, x1: 161.1, y0: 172, y1: 190.5, nose: 1 }, { x0: 44, x1: 161.1, y0: 194, y1: 212.5, nose: -1 },
    { x0: 50, x1: 149.1, y0: 73.5, y1: 91.5, nose: -1 }, { x0: 110, x1: 200.1, y0: -11, y1: 7, nose: -1, turned: true }, { x0: 160, x1: 214.1, y0: 202, y1: 220, nose: 1, turned: true },
  ],
};
const LOT_TREES = [[-19, 72], [-19, 105], [-19, 138], [-19, 171], [-19, 204], [38, 112], [38, 142], [38, 177], [38, 207], [166, 178], [166, 206], [212, 226], [120, 225], [60, 225], [185, 66], [200, 80], [214, 98]];
// What the real project found besides the tax credits and the bank loan. Each amount is public, except the last ones, found by subtraction.
const link = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
const CITY_LIST = 'https://signalcleveland.org/cleveland-developers-community-benefit-agreements-list-of-projects-promises/', GRANT = 'https://www.clevelandcitycouncil.gov/resources/news-media/historic-warner-swasey-building-be-restored-new-use', VESTA = 'https://www.clevelandcitycouncil.gov/resources/news-media/council-meeting-highlights-21', PLAN = 'https://www.clevelandohio.gov/sites/clevelandohio/files/planning/2025/07182025%20CPC%20Presentation.pdf';
const NEWS = 'https://neo-trans.blog/2026/06/02/warner-swasey-groundbreaking-arrived/', GAP = 'https://neo-trans.blog/?p=59151', SOURCES = 'https://www.pennrose.com/news-views/news/2025/project-partners-close-the-financial-gap-for-warner-swasey-redevelopment', REST = 13395000;
const FUNDING = [
  { name: 'City of Cleveland', what: 'Loans, a grant and the price of the building', items: [
    { name: 'Housing loan that can be forgiven', amount: 3000000, text: `Published. Approved by the council in 2025. ${link(VESTA, 'City council')}` },
    { name: 'Sale price, lent back', amount: 2236134, text: `Published. The city sold the building and lends the same amount to the project. ${link(NEWS, 'NEOtrans')}` },
    { name: 'Federal recovery grant (ARPA)', amount: 1000000, text: `Published. We assume it is part of the city's total. ${link(GRANT, 'City council')}` },
    { name: 'Other city loans', amount: 5683866, text: `By subtraction: what is left of the ${link(CITY_LIST, '$11.92 million')} that the city gives in all.` },
  ] },
  { name: 'Cuyahoga County', what: 'Housing loan and two grants', items: [
    { name: 'Housing loan (rental assistance and HOME)', amount: 3350000, text: 'Published as a maximum. County resolution R2025-0038.' },
    { name: 'Casino revenue grant', amount: 250000, text: 'Published as a maximum. County resolution R2023-0295.' },
    { name: 'District 8 recovery grant', amount: 150000, text: 'Published as a maximum. County resolution R2024-0397.' },
  ] },
  { name: 'State of Ohio', what: 'Cleanup of the old factory', items: [{ name: 'Brownfield grant', amount: 1465052, text: 'Published. Awarded by the state in June 2022.' }] },
  { name: 'Not broken down in public', what: 'Estimate: the rest of the published total', items: [
    { name: 'All the other sources', amount: REST, text: `Estimate: the $64.11 million minus everything else on this page. The ${link(SOURCES, 'developer names')} what is in it: the extra housing credits of ${link(GAP, 'December 2025')}, which closed a gap of about $4 million, county cleanup money, the Federal Home Loan Bank of Cincinnati, and the Cleveland Foundation. A ${link('https://www.taxcreditadvisor.com/articles/warner-and-swasey-case-study/', 'case study')} adds the part of the developer's fee that is paid later. The amount of each one is not public.` },
  ] },
];
const front = strip('S', 1.3, 1.3, 395.7, 26.3, [true, true]), lifts = [room('Elevator', [110, 32.3, 118, 41.2], 'S'), room('Shafts', [110, 41.2, 118, 56.7]), room('Elevators', [246, 32.3, 262, 41.2], 'S'), room('Shafts', [246, 41.2, 262, 56.7])];
const base = {
  id: 'warner-swasey', name: 'Warner &amp; Swasey Building', address: '5701 Carnegie Ave, Cleveland', size: [W, D], height: 80, levels: LEVELS, top: TOP, blocks: [[0, 0, W, D]], extra: extra(D, [203, 213]), breaks: { S: ENDS, N: ENDS }, faces: facade,
  status: { label: 'Under construction', text: 'Work began in June 2026. The first homes should open in January 2028.' }, outdoor: { lot }, core: [room('Stair 1', [1.3, 32.3, 13.7, 56.7], ['S', 8.5]), room('Stair 2', [236, 32.3, 246, 56.7], ['S', 241.5]), room('Stair 3', [383.3, 32.3, 395.7, 56.7], ['S', 385]), ...lifts],
  ground: {
    rooms: [
      room('West shops', west, ['E', 14]), room('East shops', east, ['W', 14]), room('Administration', [180, 1.3, 196, 26.3], ['N', 187]), room('Lobby', [196, 1.3, 224, 26.3], ['N', 206, 6]),
      room('Bike room', [99.8, 32.3, 110, 56.7], ['S', 103]), room('Fitness room', [172, 32.3, 194, 56.7], ['S', 182]), room('Laundry', [194, 32.3, 209, 56.7], ['S', 200]), room('Building services', [209, 32.3, 222, 56.7], ['S', 214]), room('Waste room', [222, 32.3, 236, 56.7], ['S', 228]),
    ],
    strips: [strip('S', 1.3, 1.3, 180, 26.3, [true, false]), strip('S', 290, 1.3, 395.7, 26.3, [false, true]), strip('N', 13.7, 32.3, 99.8, 56.7), strip('N', 290, 32.3, 383.3, 56.7)],
    flex: [['S', 224, 1.3, 246, 26.3], ['S', 246, 1.3, 268, 26.3], ['S', 268, 1.3, 290, 26.3], ['N', 118, 32.3, 145, 56.7], ['N', 145, 32.3, 172, 56.7], ['N', 262, 32.3, 290, 56.7]],
  },
  columns: Array.from({ length: 23 }, (_, i) => [22.5 + i * 16, 29.3]).filter(([x]) => x < 178 || x > 292), door: 23.6, streets: ['S', 'W'], trees: [...Array.from({ length: 13 }, (_, i) => [8.7 + i * 30, -9]), ...LOT_TREES], view: [-0.62, 0.42, 0.9],
  colors: { brick: 0x7f453b, stone: 0xcfc0a2, pale: 0xe4e5e8 }, context: { pts: [[238, 58.5], [238, 204], [257, 204], [351, 88], [277, 86], [277, 58.5]], height: 44 },
  sf: 121000, price: 2236134, inputs: { hard: 404.76, cont: 0, design: 7.5, staff: 3600, ast: 809, ab1: 1023, ab2: 1303, ab3: 1450, ab4: 1600, ltv: 40, lihtcMax: 2250000, lihtcPrice: 0.91, ohioMax: 2000000 }, start: { t: { lihtc: true, retail: false }, p: { aff: 100 } },
  funding: FUNDING, published: 'With the kitchens and bathrooms, it is set so that the total matches the $64.11 million published for the real project, whose own funding is counted.', cost: 'The architect gives about $52 million for construction.',
  pictures: [
    ['assets/warner-swasey/carnegie.jpg', 960, 640, 'The Carnegie Avenue side. Photo: Tim Evanson, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>, <a href="https://commons.wikimedia.org/wiki/File:South_side_-_south_office_structure_-_Warner_and_Swasey_Building.jpg">Wikimedia Commons</a>'],
    ['assets/warner-swasey/assembly.jpg', 960, 640, 'The assembly hall and the south building. Photo: Tim Evanson, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>, <a href="https://commons.wikimedia.org/wiki/File:Main_assembly_area_and_south_office_structure_-_Warner_and_Swasey_Building.jpg">Wikimedia Commons</a>'],
    ['assets/warner-swasey/north-factory.jpg', 960, 466, 'The north factory. Photo: Tim Evanson, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>, <a href="https://commons.wikimedia.org/wiki/File:North_factory_and_main_assembly_area_-_Warner_and_Swasey_Building.jpg">Wikimedia Commons</a>'],
  ],
  notes: `
<h3>A real project, under construction</h3>
<p>Pennrose and MidTown Cleveland <a href="https://neo-trans.blog/2026/06/02/warner-swasey-groundbreaking-arrived/">began the work in June 2026</a>. The 112 affordable apartments should open in January 2028, and about 28 more homes and some commercial space come in a later phase. This page is an independent study and is not connected to them.</p>
<h3>What is real in the model</h3>
<p>The footprint, about 397 by 58 feet, comes from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, and the five floors from the press. The page studies only this wing, about ${Math.round(W * D * 5 / 1000)},000 SF. The complex has <a href="https://neo-trans.blog/?p=68538">194,000 SF</a>. The attached wedge building appears as a plain gray volume.</p>
<p>In the first design option, the floor plans, floor heights, bays of the facades, rear entrance, roof terrace and parking follow the <a href="${PLAN}">architect's drawings</a> of July 2025, measured by eye to about half a foot. The furniture, the inside of the homes and the ground floor rooms are simplified, and the project may have changed since then.</p>
<h3>The real project in numbers</h3>
<p>Total: <a href="https://signalcleveland.org/cleveland-developers-community-benefit-agreements-list-of-projects-promises/">$64.11 million</a>, or $572,000 for each of 112 homes. Construction: <a href="https://www.clevelandohio.gov/sites/clevelandohio/files/planning/2025/07182025%20CPC%20Presentation.pdf">about $52 million</a>, or $268 per SF of the whole complex and $430 per SF of the part drawn here.</p>
<p>Homes: 56 for seniors on levels 2 and 3 and 56 for families on levels 4 and 5, for incomes of 30% to 60% of the median. The city gives $11.92 million in assistance.</p>
<h3>How it is paid for</h3>
<p>Under Returns, "Real funding" lists what only this project received. The tax credits are calculated here and limited to the awards: $2 million of state historic credits, and housing credits of $1 million and $1.25 million a year for ten years. The developer says that <a href="${SOURCES}">24 sources</a> pay for the building. What is not published by amount appears as one estimate, so the total matches $64.11 million.</p>
<p>No sale and no investor return are counted. The homes must stay affordable for decades, and the tax credit buyers are paid with the credits themselves. Turn the real funding off to see how the building would do without it.</p>
<p>Two state loans of $1.25 million and $1.75 million only cover the construction period, so they are not added. The Port of Cleveland saves sales tax on materials, which is already inside the total.</p>
<h3>How the plan is efficient</h3>
<p>Measured on the <a href="https://www.clevelandohio.gov/sites/clevelandohio/files/planning/2025/07182025%20CPC%20Presentation.pdf">architect's drawing</a>: on a typical floor, the homes take about 73% of the area, counting the block of the elevators. One corridor, about 5 feet wide, serves homes on both sides. The elevators and the main stair stand outside the wing, so they take no windows. Homes average about 610 SF. The one-bedroom homes on the street are 22 feet wide and 26 deep, one bay and a half, in mirrored pairs that share the walls with pipes. The rear side is shallower, so its homes are 29 feet wide and 20 deep. Studios fill the places where a one-bedroom would not fit.</p>
<p>The developer has not published its return. Every return on this page is calculated here, with the rents and running costs under Inputs.</p>
<h3>Its costs</h3>
<p>Purchase: <a href="https://neo-trans.blog/2026/06/02/warner-swasey-groundbreaking-arrived/">$2,236,134</a>, paid to the city for the whole site. All the construction money is counted here, although part of it goes to the rear wing and the site, so the cost per SF looks high. Design is set at 7.5% so that the total reaches $64.1 million.</p>
<p>The mix of incomes comes from the two state proposals (<a href="https://ohiohome.org/ppd/proposals/2020/SeniorUrban/WarnerSwasey.pdf">senior homes</a>, <a href="https://ohiohome.org/ppd/proposals/2022/CentralCity/Warner-SwaseyII.pdf">family homes</a>). The rents are estimated from it at the 2026 limits, without utilities, and 18 senior homes have rent vouchers. The running costs are those of the proposals, raised to 2027 prices. The bank loan is set close to the two in the proposals, about $2.6 million.</p>`,
};
// The architect's typical floor, read from the city's design review file of July 2025. Walls are traced to about half a foot.
// Simplified: the straight front, and the corner homes, which wrap around a stair in reality and are rectangles of the same size here.
const D2 = 55, LINK = [237.6, D2, 276.5, 85.5], S = (x0, x1, c) => strip('S', x0, 1.3, x1, 27.7, c), N = (x0, x1, c) => strip('N', x0, 33.3, x1, 53.7, c);
const stairs = [room('Stair 1', [38.7, 1.3, 47.2, 27.7], ['N', 41]), room('Stair 2', [238.9, 55, 262.8, 66.8], ['E', 58]), room('Stair 3', [352.2, 1.3, 362.7, 27.7], ['N', 355]), room('Elevators', [248.6, 66.8, 256.4, 84.2], 'E'), room('Shafts', [238.9, 66.8, 248.6, 84.2])];
const walls = f => (f.at === D2 || f.side === 'S' || f.at === 0 || f.at === W ? facade(f) : block);
const real = {
  key: 'real', name: 'Real project', note: 'The plan of the architect, Moody Nolan, as shown to the city in July 2025: 28 homes on each of four floors, 112 in all, with the shared terrace and the parking of the site plan. Homes keep every window of the long wing, along one corridor. Elevators and a stair stand in the rear block, outside it.',
  size: [W, 85.5], blocks: [[0, 0, W, D2], LINK], core: stairs, door: 23.6, doorWidth: 7,
  context: { pts: [[238, 86], [238, 204], [257, 204], [351, 88], [277, 86]], height: 44 },
  low: { levels: 1, blocks: [[276.5, D2, 337, 85.5]] },
  // the walls of the ground floor stop below the second, where the one-story part begins
  faces: f => { const s = walls(f); return f.upto ? { ...s, parapet: 0, dentils: null, bands: s.bands.filter(b => b.z1 < 20), piers: s.piers?.map(p => ({ ...p, z1: Math.min(p.z1, 19) })) } : s; },
  extra: bins => {
    extra(D2, [226, 236])(bins);
    // the terrace of the residents, on the roof of the one-story part
    const [x0, y0, x1, y1] = [277.6, 56.4, 335.6, 84.2], z = LEVELS[1];
    for (let y = y0, i = 0; y < y1 - 1; y += 2, i++) bins.stone.push([x0, y, x1, y + 1.9, z, z + 0.15]);
    for (const [a, b, c, d] of [[x1 - 0.2, y0, x1, y1], [x0, y1 - 0.2, x1, y1]]) { bins.glass.push([a, b, c, d, z + 0.2, z + 3.4]); bins.frame.push([a, b, c, d, z + 3.4, z + 3.6]); }
    for (const [x, y] of [[286, 64], [298, 76], [310, 64], [322, 76]]) { bins.frame.push([x - 0.2, y - 0.2, x + 0.2, y + 0.2, z, z + 2.4]); bins.pale.push([x - 1.8, y - 1.8, x + 1.8, y + 1.8, z + 2.4, z + 2.6]); for (const [u, v] of [[-3.4, -0.7], [2, -0.7], [-0.7, -3.4], [-0.7, 2]]) bins.metal.push([x + u, y + v, x + u + 1.4, y + v + 1.4, z + 0.1, z + 1.5]); }
  },
  ground: {
    rooms: [
      room('Future shops', [[1.3, 1.3], [38.7, 1.3], [38.7, 27.7], [60, 27.7], [60, 1.3], [222.6, 1.3], [222.6, 53.7], [1.3, 53.7]], ['E', 34]), room('Building services', [47.2, 1.3, 60, 27.7], ['N', 52]),
      room('Bike room', [222.6, 1.3, 236.7, 30], ['N', 228]), room('Administration', [236.7, 1.3, 297, 30], ['N', 262]), room('Fitness room', [297, 1.3, 322.5, 30], ['N', 308]), room('Community room', [322.5, 1.3, 352.2, 53.7], ['W', 34]),
      room('Mail and parcels', [238.9, 41, 262.8, 53.7], ['S', 248]), room('Storage', [276.5, 41, 322.5, 53.7], ['S', 298]), room('Waste room', [276.5, 55, 296, 84.2], ['W', 60]), room('Building services', [296, 55, 335.7, 84.2], ['W', 60]), room('Building services', [[362.7, 1.3], [395.7, 1.3], [395.7, 53.7], [352.2, 53.7], [352.2, 27.7], [362.7, 27.7]], ['N', 380]),
    ],
    strips: [strip('S', 60, 1.3, 222.6, 27.7), strip('N', 1.3, 33.3, 222.6, 53.7, [true, false])],
  },
  columns: Array.from({ length: 14 }, (_, i) => [18 + i * 14.7, 29.3]).filter(([x]) => x < 36 || x > 62),
  homes: [{ levels: [2, 3, 4, 5], strips: [S(1.3, 38.7, [true, false]), S(47.2, 83.8), S(83.8, 279.9), S(279.9, 352.2), S(362.7, 395.7, [false, true]), N(1.3, 33.1, [true, false]), N(33.1, 207.3), N(207.3, 256.1), N(294, 352.2), N(352.2, 395.7, [false, true])] }],
  mixes: [[{ b2: 1 }, { b2: 1 }, { b1: 9 }, { st: 4 }, { b2: 1 }, { b1: 1 }, { b1: 6 }, { st: 2 }, { b1: 2 }, { b2: 1 }]],
  rooms: () => [room('Laundry', [256.1, 33.3, 266.8, 53.7], ['E', 42]), room('Building services', [276.5, 43.4, 294, 53.7], ['W', 46])],
};
const levels = [2, 3, 4, 5], north = (...runs) => [front, ...runs.map(([a, b]) => strip('N', a, 32.3, b, 56.7))];
export default designs(base, [
  real,
  { key: 'homes', name: 'No courtyard', note: 'The upper floors keep only stairs and elevators. Laundry and the other shared rooms move to the ground floor, and homes take their windows. The building is only 58 feet deep, so a courtyard would not fit.', homes: [{ levels, strips: north([13.7, 110], [118, 236], [262, 383.3]) }], rooms: () => [] },
]);
