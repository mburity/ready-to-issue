# Ready to Issue

A catalogue of historic buildings in Cleveland. The first page shows 22 buildings on a map or in a grid. All of them open as an interactive study, with a 3D model, furnished floors, an editable unit mix, homes that can become offices or shops, and returns with each tax incentive on or off:

- **Superior Lofts**, a four-floor paper box factory, drawn from the project's Rhino model.
- **Rockefeller Building**, a 17-floor office tower, and **Warner & Swasey**, a five-floor factory. Both are drawn from published measurements, with estimated floor plans, and already belong to other developers. The studies are independent.
- **Richman Brothers**, the empty E-shaped factory on East 55th Street, and two buildings for sale: **2630 Payne** and the **Upson-Walton Building** on Old River Road. Floor plans are estimated.

The other 12 are placeholders.

**Site:** https://mburity.github.io/ready-to-issue/

## Open in VS Code

1. Clone the repository and open the folder in VS Code.
2. Install the recommended extension, Live Server.
3. Click **Go Live** in the bottom right corner.

There is no build step: the site is plain HTML, CSS and JavaScript. Whatever lands on `main` is published. Run `npm run version` before you push, so browsers do not keep old files.

## Files

| Path | What it does |
|---|---|
| `src/buildings.js` | Buildings on the first page, with photo credits |
| `src/home.js` | Map and catalogue |
| `src/app.js` | Building page |
| `src/superior.js`, `src/rockefeller.js`, `src/warner-swasey.js`, `src/richman.js`, `src/payne.js`, `src/old-river.js` | One building each: floors, homes, fixed rooms, costs, pictures and sources |
| `src/model.js` | Financial model and shared starting inputs |
| `src/breakdown.js` | Splits the model's totals into development costs, OPEX and NOI, by year |
| `src/costs.js` | Starting construction cost, the same in every building |
| `src/layout.js` | How a unit mix is fitted on the floors |
| `src/massing.js` | Simple exteriors for buildings without a Rhino model |
| `src/textures.js` | Brick, stone, wood, fabric, street and sky, drawn in the browser |
| `src/daylight.js` | Light: a quick sun while the view moves, then soft daylight added up over many renders. Add `?fine` before the `#` to wait for it on a slow computer |
| `src/furniture.js`, `src/fittings.js` | Illustrative partitions and furniture |
| `src/scene.js`, `src/boxes.js` | 3D scene (three.js) |
| `data/` | Superior Lofts shell exported from the Rhino model |
| `tools/export_rhino.py` | Rebuilds `data/` from the `.3dm` (`pip install rhino3dm`) |
| `tools/version.mjs` | Stamps `index.html` so browsers load the new files together |
| `tests/` | `npm test` |

## Add a building

Copy `src/hoyt.js`. `study()` in `src/study.js` builds everything from a short description, in feet:

- `blocks`: rectangles of the plan. The facades follow from them, and `faces` gives each one its windows. `low` holds wings with fewer floors.
- `homes`: levels and runs of facade (`strip`). They fill with homes on their own.
- `core`, `rooms` and `ground.rooms`: rooms with their doors, such as `room('Laundry', [x0, y0, x1, y1], 'S')`. The name decides the furniture. Leave the corridors empty.
- price, area, pictures and notes with their sources.

Then add it to `SITES` in `src/app.js` and in the tests, add its entry with an `href` to `src/buildings.js`, and add its outline to `src/parcels.js`. The first six buildings are written out by hand.

### Design options

A building can have several designs of the same shell. Its file exports `designs(base, [{ key, name, note, ...changes }])`; the first one opens by default, and the page lists them below the unit mix with their homes and return. A change can be new `courts` (gardens cut into the floors), `atria` (wells under a glass roof), `homes`, `rooms` or `core`. `yards()` fills a dark band with homes and small courtyards. The construction cost counts the full floor area in every design.

`npm run optimize [building ...]` finds the starting unit mix with the best return for each design and writes `src/best.js`. It keeps studios at 45% or less, homes with two or more bedrooms at 20% or more, and 3-bedrooms at 10% or less, because studios earn the most per square foot and an unlimited search picks only them.

## Credits

Map: OpenFreeMap, OpenMapTiles and OpenStreetMap contributors. Building photos: Wikimedia Commons, trimmed to fit; authors and licenses are in `src/buildings.js` on each card and under each picture, and the photos keep their own licenses. Libraries in `vendor/`: three.js (MIT) and MapLibre GL JS (BSD 3-Clause).

This is an academic study, not an appraisal or investment advice. Sources and simplifications are at the end of the site's **Costs** tab.

## Facades, walls and parcels

- `src/windows.js` holds the rule for interior walls: they end on the nearest pier, then on a mullion, and otherwise step sideways near the facade. A building passes its windows to `makeLayout` as `windows`, made from its list of `FACES` with `windowsOf`.
- `src/parcels.js` holds the parcel view of each building: lot outline, neighbors, parking and streets. It is generated from the 2022 Cleveland property survey and from Overture Maps (OpenStreetMap), in the coordinates of each model.
