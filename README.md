<div align="center">

# Loopwright

**Plan a boiler room. Trace the pipes. See what changes when equipment moves.**

[![Take a 16-second tour of the desktop heating layout](house.jpg)](https://dxnea.github.io/TeploMaster-Open/tour.html)

[**▶ Watch the 16-second tour**](https://dxnea.github.io/TeploMaster-Open/tour.html)　 ·　 [**Open the browser sketcher →**](https://dxnea.github.io/TeploMaster-Open/)

</div>

## What problem does it solve?

Will a storage tank overlap the boiler footprint? How much longer would the pipe run be if you moved the pump? Loopwright gives installers, homeowners and students a small drawing board for comparing ideas before discussing them on site.

**Try it in a minute.** [Open the sample room](https://dxnea.github.io/TeploMaster-Open/), move the tank and watch the route length change. Switch to Plan to check the space it occupies. Export a JSON file to keep your version. No sign-in or installation is required.

| In this open-source repository | In the desktop video |
| --- | --- |
| One adjustable room with four equipment types | A sample house with eight underfloor heating loops |
| Plan and isometric views with symbolic equipment | A 3D boiler room and a close-up of the manifold |
| Footprint checks, approximate route lengths and JSON files | A visual walkthrough of the separate desktop application |

## Explore the room

![Loopwright browser editor with a selected boiler, four routes and live measurements](preview.png)

Start with **Standard room**, explore **Two manifolds** or build an **Empty room** from scratch. Drag equipment in either view. Check the estimated pipe length below the drawing and review conflicts as you move. **Undo** and **Redo** also work across layout changes.

## Inside the desktop example

[![Split view of eight circuits and their routes through the sample house](routes.jpg)](routes.jpg)

**01 · Follow a loop.** Start at the manifold, follow the supply pipe through the doorway and trace the spiral back to the return. The two views show the same layout.

| 02 · Boiler room | 03 · Manifold |
| --- | --- |
| [![Boiler, expansion vessel and pump](room.jpg)](room.jpg) | [![Eight pairs of manifold outlets](manifold.jpg)](manifold.jpg) |
| The wall view puts the boiler, pump and expansion vessel in context. | Each circuit uses two connections. The red and blue runs show the two sides of the loop. |

The desktop preview uses a fictional house and English labels prepared for this tour. The boiler piping is illustrative. The desktop source, project files and model library are private.

## Run locally

Use Node.js 20 or newer. No package installation is required.

```sh
git clone https://github.com/dxnea/TeploMaster-Open.git loopwright
cd loopwright
npm start
```

Open [localhost:4173](http://127.0.0.1:4173). Stop the server with Ctrl+C. The editor loads four local files alongside the HTML page. The server binds to loopback and does not receive your project data.

## Try a layout change

1. Select the tank **p2**. Change its X and Y coordinates to **900** and **900** mm. The footprint check flags the overlap with boiler **p1**.
2. Click **Undo** twice to restore both coordinates. Drag the tank, or focus the drawing and use the arrow keys in 50 mm steps. Hold Shift for 1 mm steps.
3. Switch to **Plan** to inspect the footprint. In **Pipe routes**, choose a destination and add a supply or return. Remove a route with its × button.
4. Click **Export JSON** before closing the page. Import that file to continue later. Reloading starts a fresh sample.

## What the numbers mean

The grid spacing is 500 mm. Coordinates locate the center of each axis-aligned footprint. The equipment illustrations are symbolic. Use the plan for footprint comparisons.

Supply routes travel along X first. Returns travel along Y first. The length indicator adds the horizontal and vertical distances between item centers, counting every link separately. It excludes elevation, bends, connection offsets and waste. Moving an item updates its routes in both views.

The checker detects overlapping footprints and items extending beyond the room. It does not evaluate service clearances, pipe crossings, actual connection compatibility, gas safety, hydraulics or building code compliance. This is a conceptual drawing tool. Have a qualified professional verify a real installation.

## Data format

Import or export a UTF-8 JSON file up to 250 KB. Dimensions and coordinates are integer millimetres. Each room dimension must be between 2,500 and 12,000 mm. The current limits are 80 items and 200 links. Use unique IDs such as `p1` and `p2`. Each ID starts with a lowercase `p` followed by one to six digits without a leading zero. Connect distinct items and use each combination of source, destination and line type only once. Supported kinds are `boiler`, `tank`, `pump` and `manifold`.

```json
{
  "width": 5000,
  "depth": 4000,
  "items": [
    {"id": "p1", "kind": "boiler", "x": 900, "y": 900},
    {"id": "p2", "kind": "tank", "x": 1000, "y": 2800}
  ],
  "links": [{"from": "p1", "to": "p2", "line": "supply"}]
}
```

## Development

Run `npm test` to exercise geometry, validation and routing with the Node.js test runner. The geometry API lives in [engine.js](engine.js). All four illustrations are original SVG fragments in [models.js](models.js). The interface and coordinate transforms live in [app.js](app.js).

This is an early independent edition. It contains no manufacturer CAD assets or customer projects. See [Contributing](CONTRIBUTING.md) and [Security](SECURITY.md).

## License

The browser sketcher is [MIT licensed](LICENSE). The desktop tour and desktop screenshots are provided for viewing only and are excluded from the software license.
