# Ready to Issue

A catalogue of historic buildings in Cleveland. The first page shows 16 buildings on a map or in a grid. Superior Lofts, at 1729 Superior Ave, opens as an interactive study with a 3D model, furnished floors, an editable unit mix, and returns with each tax incentive on or off. The other 15 are placeholders.

**Site:** https://mburity.github.io/ready-to-issue/

## Open in VS Code

1. Clone the repository and open the folder in VS Code.
2. Install the recommended extension, Live Server.
3. Click **Go Live** in the bottom right corner.

There is no build step: the site is plain HTML, CSS and JavaScript. Whatever lands on `main` is published.

## Files

| Path | What it does |
|---|---|
| `src/buildings.js` | Buildings on the first page, with photo credits |
| `src/home.js` | Map and catalogue |
| `src/app.js` | Superior Lofts page |
| `src/model.js` | Financial model and starting inputs |
| `src/layout.js` | Homes on each floor, and how a new mix is fitted |
| `src/plan.js` | Fixed walls, stairs, elevators, support rooms and shops |
| `src/furniture.js` | Illustrative partitions and furniture in the homes |
| `src/scene.js` | 3D scene (three.js) |
| `data/` | Building shell exported from the Rhino model |
| `tools/export_rhino.py` | Rebuilds `data/` from the `.3dm` (`pip install rhino3dm`) |
| `tests/` | `npm test` |

## Credits

Map: OpenFreeMap, OpenMapTiles and OpenStreetMap contributors. Building photos: Wikimedia Commons, cropped; authors and licenses are in `src/buildings.js` and on each card, and the photos keep their own licenses. Libraries in `vendor/`: three.js (MIT) and MapLibre GL JS (BSD 3-Clause).

This is an academic study, not an appraisal or investment advice. Sources and simplifications are in the site's **Sources** tab.
