// First-page buildings. Entries with `href` open; the others are placeholders.
// Names, addresses and positions follow the National Register listings; `source` is the photo's page.
const COMMONS = 'https://commons.wikimedia.org/wiki/File:';
const CC = (kind, version) => ({ license: `CC ${kind} ${version}`, licenseUrl: `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/` });
const b = (id, name, address, at, file, credit, license) => ({ id, name, address, at, source: COMMONS + encodeURIComponent(file.replaceAll(' ', '_')), credit, ...license });

export const BUILDINGS = [
  { ...b('superior-lofts', 'Superior Lofts', '1729 Superior Ave', [41.50639, -81.68111], 'Grossman Paper Box Company.jpg', 'Nyttend', { license: 'public domain' }),
    href: '#/superior-lofts', note: 'Paper box factory, four floors, 62,864 SF.', alt: 'Red brick facade of 1729 Superior Avenue' },
  { ...b('rockefeller', 'Rockefeller Building', '614 W Superior Ave', [41.49806, -81.6975], '614 West Superior.jpg', 'Cards84664', CC('BY-SA', '4.0')),
    href: '#/rockefeller', note: 'Office tower, 17 floors, 304,586 SF.' },
  b('perry-payne', 'Perry-Payne Building', '740 W Superior Ave', [41.49917, -81.69833], 'Perry-Payne Bldg.jpg', 'LeeG7144', CC('BY-SA', '3.0')),
  b('western-reserve', 'Western Reserve Building', '1468 W 9th St', [41.49722, -81.69972], 'Western Reserve Bldg.jpg', 'LeeG7144', CC('BY-SA', '3.0')),
  b('bingham', 'Bingham Company Warehouse', '1278 W 9th St', [41.49889, -81.70139], 'The Bingham - Cleveland.jpg', 'Tim Evanson', CC('BY-SA', '2.0')),
  b('hoyt', 'Hoyt Block', '608 W St. Clair Ave', [41.49972, -81.69889], 'Hoyt Block.jpg', 'Eli Pousson', CC('BY-SA', '2.0')),
  b('may-company', 'May Company Building', '158 Euclid Ave', [41.49861, -81.69194], 'May Company Building Cleveland April 2023.jpg', 'Percival Kestreltail', CC('BY-SA', '4.0')),
  b('park', 'Park Building', '140 Public Square', [41.4989, -81.6925], 'Park Building corner.jpg', 'Ohio Office of Redevelopment', CC('BY', '2.0')),
  b('arcade', 'Cleveland Arcade', '401 Euclid Ave', [41.5, -81.69028], 'Cleveland Arcade facade - Cleveland, Ohio - DSC07967.JPG', 'Daderot', { license: 'CC0' }),
  b('superior-building', 'Superior Building', '815 Superior Ave', [41.50236, -81.68944], 'Superior Bldg.jpg', 'LeeG7144', CC('BY-SA', '3.0')),
  b('caxton', 'Caxton Building', '812 Huron Rd', [41.49833, -81.68611], 'Caxton Bldg.jpg', 'LeeG7144', CC('BY-SA', '3.0')),
  b('halle', 'Halle Building', '1228 Euclid Ave', [41.50036, -81.68386], '1910 Euclid Ave facade - Halle Building (46478420584).jpg', 'Tim Evanson', CC('BY-SA', '2.0')),
  { ...b('warner-swasey', 'Warner & Swasey Building', '5701 Carnegie Ave', [41.50181, -81.64975], 'South side - south office structure - Warner and Swasey Building.jpg', 'Tim Evanson', CC('BY-SA', '2.0')),
    href: '#/warner-swasey', note: 'Machine-tool factory, five floors, 115,130 SF studied.' },
  { ...b('richman', 'Richman Brothers Factory', '1600 E 55th St', [41.51575, -81.65267], 'Richman Brothers abandoned factory.jpg', 'Nyttend', { license: 'public domain' }),
    href: '#/richman', note: 'Clothing factory, five floors, 186,330 SF studied.' },
  { id: 'payne', name: '2630 Payne', address: '2630 Payne Ave', at: [41.5071, -81.6722], href: '#/payne', note: 'Garment factory for sale, four floors, 65,188 SF.', alt: '3D study of 2630 Payne', caption: '3D study, no open photo found' },
  { ...b('old-river', 'Upson-Walton Building', '1294 Old River Rd', [41.49778, -81.7025], 'Old River Road in the Flats.jpg', 'Nyttend', { license: 'public domain' }),
    href: '#/old-river', note: 'Riverside warehouse for sale, three floors, 22,075 SF.' },
  b('joseph-feiss', 'Joseph & Feiss Clothcraft Shops', '2149 W 53rd St', [41.47306, -81.72056], 'Cleveland - Joseph and Feiss Clothcraft Warehouse (OHPTC) - 27366139434.jpg', 'Ohio Redevelopment Projects', CC('BY', '2.0')),
  b('blanket', 'Northern Ohio Blanket Mills', '3160 W 33rd St', [41.46806, -81.70639], 'Northern Ohio Blanket Mills.JPG', 'Cricchetti', CC('BY-SA', '3.0')),
];
