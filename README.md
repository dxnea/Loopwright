<div align="center">

# Loopwright

**Heating layout software for installers and designers · In development**

[![Eight floor heating circuits in a sample home](house.jpg)](https://dxnea.github.io/TeploMaster-Open/)

[**▶ Watch the 16-second desktop preview**](https://dxnea.github.io/TeploMaster-Open/)

</div>

## Why Loopwright?

Once a floor is finished, it is hard to tell which pipes pass through a doorway or which manifold connections serve a particular room. Loopwright helps installers plan the routes, compare the drawing with the work on site and keep a record of what lies beneath the floor.

## From the floor plan to the manifold

[![A plan and 3D view of the same eight floor heating circuits](routes.jpg)](routes.jpg)

**Follow the pipe.** The preview shows eight loops across seven rooms. Trace a supply line through the doorway, around the spiral and back to the manifold.

| Inside the boiler room | At the manifold |
| --- | --- |
| [![Boiler, expansion vessel and pump](room.jpg)](room.jpg) | [![Eight pairs of manifold outlets](manifold.jpg)](manifold.jpg) |
| Check equipment placement and see where the pipework turns down to the floor. | Identify the supply and return connections for each loop. |

## Development status

The desktop application is in development. The footage uses a fictional home and English labels prepared for the tour. The boiler piping is illustrative. A qualified professional must verify any real installation.

This repository contains the open geometry prototype and its tests. It covers equipment footprints, orthogonal routes and approximate pipe lengths. The desktop source, equipment library and customer projects are private. There is no public desktop build yet.

## For contributors

Run `npm test` with Node.js 20 or later. No dependency installation is needed. The geometry functions are in [engine.js](engine.js), with examples in [engine.test.js](engine.test.js). Measurements are in millimetres. Pipe lengths use horizontal distances between equipment centers and exclude elevation, fittings and waste.

Please use synthetic layouts when reporting a problem. See [Contributing](CONTRIBUTING.md) and [Security](SECURITY.md).

## License

The open prototype is available under the [MIT license](LICENSE). Desktop screenshots and video are excluded from the software license.
