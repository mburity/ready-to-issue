// First-page buildings. Entries with `href` open; the others are placeholders.
// Names and addresses follow the National Register listings, positions the outlines in OpenStreetMap; `source` is the photo's page.
const COMMONS = 'https://commons.wikimedia.org/wiki/File:';
const CC = (kind, version) => ({ license: `CC ${kind} ${version}`, licenseUrl: `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/` });
const b = (id, name, address, at, file, credit, license) => ({ id, name, address, at, source: COMMONS + encodeURIComponent(file.replaceAll(' ', '_')), credit, ...license });

export const BUILDINGS = [
  { ...b('superior-lofts', 'Superior Lofts', '1729 Superior Ave', [41.50643, -81.68131], 'Grossman Paper Box Company.jpg', 'Nyttend', { license: 'public domain' }),
    href: '#/superior-lofts', note: 'Paper box factory, four floors, 62,864 SF.', alt: 'Red brick facade of 1729 Superior Avenue' },
  { ...b('rockefeller', 'Rockefeller Building', '614 W Superior Ave', [41.49803, -81.69758], '614 West Superior.jpg', 'Cards84664', CC('BY-SA', '4.0')),
    href: '#/rockefeller', note: 'Office tower, 17 floors, 304,586 SF.' },
  { ...b('perry-payne', 'Perry-Payne Building', '740 W Superior Ave', [41.49757, -81.69852], 'Perry-Payne Bldg.jpg', 'LeeG7144', CC('BY-SA', '3.0')),
    href: '#/perry-payne', note: 'Light-court office block of 1889, eight floors, about 106,400 SF.' },
  { ...b('western-reserve', 'Western Reserve Building', '1468 W 9th St', [41.49731, -81.69937], 'Western Reserve Bldg.jpg', 'LeeG7144', CC('BY-SA', '3.0')),
    href: '#/western-reserve', note: 'Burnham office block, eight floors, 73,200 SF studied.' },
  { ...b('bingham', 'Bingham Company Warehouse', '1278 W 9th St', [41.49893, -81.70169], 'The Bingham - Cleveland.jpg', 'Tim Evanson', CC('BY-SA', '2.0')),
    href: '#/bingham', note: 'Hardware warehouse, eight floors, about 419,000 SF studied.' },
  { ...b('hoyt', 'Hoyt Block', '608 W St. Clair Ave', [41.4997, -81.69906], 'Hoyt Block.jpg', 'Eli Pousson', CC('BY-SA', '2.0')),
    href: '#/hoyt', note: 'Cast-iron storefronts, four floors, about 59,200 SF.' },
  { ...b('may-company', 'May Company Building', '158 Euclid Ave', [41.49879, -81.69154], 'May Company Building Cleveland April 2023.jpg', 'Percival Kestreltail', CC('BY-SA', '4.0')),
    href: '#/may-company', note: 'Department store, eight floors, 545,800 SF studied.' },
  { ...b('park', 'Park Building', '140 Public Square', [41.49903, -81.69261], 'Park Building corner.jpg', 'Ohio Office of Redevelopment', CC('BY', '2.0')),
    href: '#/park', note: 'Corner of Public Square, nine floors, about 46,500 SF.' },
  { ...b('arcade', 'Cleveland Arcade', '401 Euclid Ave', [41.50041, -81.69057], 'Cleveland Arcade facade - Cleveland, Ohio - DSC07967.JPG', 'Daderot', { license: 'CC0' }),
    href: '#/arcade', note: 'Two towers and a glass-roofed arcade, about 269,300 SF.' },
  { ...b('superior-building', 'Superior Building', '815 Superior Ave', [41.50245, -81.68945], 'Superior Bldg.jpg', 'LeeG7144', CC('BY-SA', '3.0')),
    href: '#/superior-building', note: 'Office tower, 22 floors, about 322,000 SF.' },
  { ...b('caxton', 'Caxton Building', '812 Huron Rd', [41.49822, -81.68613], 'Caxton Bldg.jpg', 'LeeG7144', CC('BY-SA', '3.0')),
    href: '#/caxton', note: 'Printers’ building, eight floors, about 206,000 SF.' },
  { ...b('halle', 'Halle Building', '1228 Euclid Ave', [41.50014, -81.68397], '1910 Euclid Ave facade - Halle Building (46478420584).jpg', 'Tim Evanson', CC('BY-SA', '2.0')),
    href: '#/halle', note: 'Terracotta department store, 11 floors, 258,800 SF studied.' },
  { ...b('warner-swasey', 'Warner & Swasey Building', '5701 Carnegie Ave', [41.50182, -81.64988], 'South side - south office structure - Warner and Swasey Building.jpg', 'Tim Evanson', CC('BY-SA', '2.0')),
    href: '#/warner-swasey', note: 'Machine-tool factory, five floors, 115,130 SF studied.' },
  { ...b('richman', 'Richman Brothers Factory', '1600 E 55th St', [41.5156, -81.65245], 'Richman Brothers abandoned factory.jpg', 'Nyttend', { license: 'public domain' }),
    href: '#/richman', note: 'Clothing factory, five floors, 186,330 SF studied.' },
  { id: 'east-40th', name: '1192 East 40th', address: '1192 E 40th St', at: [41.51879, -81.66718], href: '#/east-40th', note: 'Brick factory for sale, two and three floors, 79,905 SF.', alt: '3D study of 1192 East 40th', caption: '3D study, no open photo found' },
  { id: 'payne', name: '2630 Payne', address: '2630 Payne Ave', at: [41.5071, -81.6702], href: '#/payne', note: 'Garment factory for sale, four floors, 65,188 SF.', alt: '3D study of 2630 Payne', caption: '3D study, no open photo found' },
  { ...b('old-river', 'Upson-Walton Building', '1294 Old River Rd', [41.498, -81.7029], 'Old River Road in the Flats.jpg', 'Nyttend', { license: 'public domain' }),
    href: '#/old-river', note: 'Riverside warehouse for sale, three floors, 22,075 SF.' },
  { ...b('joseph-feiss', 'Joseph & Feiss Clothcraft Shops', '2149 W 53rd St', [41.47317, -81.72078], 'Cleveland - Joseph and Feiss Clothcraft Warehouse (OHPTC) - 27366139434.jpg', 'Ohio Redevelopment Projects', CC('BY', '2.0')),
    href: '#/joseph-feiss', note: 'Clothing factory with a tower, four floors, 78,000 SF.' },
  { ...b('blanket', 'Northern Ohio Blanket Mills', '3160 W 33rd St', [41.46784, -81.70645], 'Northern Ohio Blanket Mills.JPG', 'Cricchetti', CC('BY-SA', '3.0')),
    href: '#/blanket', note: 'L-shaped wool mill, three floors, about 124,500 SF.' },
];
