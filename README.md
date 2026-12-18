# TeploMaster Open

Sketch a boiler room, move equipment and compare pipe routes in a browser. Switch between a measured floor plan and an isometric view without rebuilding the layout. The app runs on localhost with no account, cloud storage or runtime dependencies.

![An isometric boiler room with four pieces of equipment, supply and return lines, and a footprint inspector](preview.png)

## Run locally

Use Node.js 20 or newer. No package installation is required.

```sh
git clone https://github.com/dxnea/TeploMaster-Open.git
cd TeploMaster-Open
npm start
```

Open [localhost:4173](http://127.0.0.1:4173). Stop the server with Ctrl+C. The browser loads four local files alongside the HTML page. The server binds to loopback and does not receive your project data.

## Try a layout change

1. Select the tank **p2**. Change its X and Y coordinates to **900** and **900** mm. The footprint check flags the overlap with boiler **p1**.
2. Click **Undo**. Move the tank by clicking the floor or using the arrow keys in 50 mm steps. Hold Shift for 1 mm steps.
3. Switch to **Plan** to inspect the footprint. In **Pipe routes**, choose a destination and add a supply or return. Remove a route with its × button.
4. Click **Export JSON** before closing the page. Import that file to continue later. Reloading starts a fresh sample.

## What the numbers mean

The grid spacing is 500 mm. Coordinates locate the center of each axis-aligned footprint. The equipment illustrations are symbolic. Use the plan for footprint comparisons.

Supply routes travel along X first. Returns travel along Y first. The length indicator adds the horizontal and vertical distances between item centers, counting every link separately. It excludes elevation, bends, connection offsets and waste. Moving an item updates its routes in both views.

The checker detects overlapping footprints and items extending beyond the room. It does not evaluate service clearances, pipe crossings, actual connection compatibility, gas safety, hydraulics or building code compliance. This is a conceptual drawing tool. Have a qualified professional verify a real installation.

## Data format

Import or export a UTF-8 JSON file up to 250 KB. Dimensions and coordinates are integer millimetres. Each room dimension must be between 2,500 and 12,000 mm. The current limits are 80 items and 200 links. Use unique IDs such as `p1` and `p2`. Supported kinds are `boiler`, `tank`, `pump` and `manifold`.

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

This is an early independent edition. It contains no manufacturer CAD assets or customer projects. Planned work includes explicit pipe waypoints, optional service envelopes and a print layout. See [Contributing](CONTRIBUTING.md) and [Security](SECURITY.md).

## License

[MIT](LICENSE) © 2026 TeploMaster Open contributors.
