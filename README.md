# Datahall

A first-person game for Windows about building and running a data center. You start with one rack, one server and an empty room with a good view. The game itself is in European Portuguese.

![Back of a rack with individual ports and cables](docs/rack-ports.jpg)
![Inside a server](docs/server-inside.jpg)
![Office with a view over the lake](docs/office-view.jpg)

## What you do

- Place 42U racks and mount switches, firewalls, servers, storage and UPS units.
- Run every cable port to port: RJ45, SFP+, C13/C14 and industrial power feeds. Power and network only work if the wiring is right.
- Serve clients who ask for VPSs, websites, databases, dedicated servers, storage or whole racks.
- Launch your own services by filling in simple code templates. Mistakes are explained in plain language.
- Use the office PC to configure and buy, and the tablet to see stats for whatever you point at.
- Buy more floor space, including a second hall.
- Slide a server out, take the lid off and fit RAM or a faster CPU by hand.
- Keep nightly backups on another machine and restore them when data is lost.
- Deal with failed disks, bad cables, power cuts, DDoS attacks and heat.

## Controls

| Key | Action |
| --- | --- |
| WASD, Shift | Walk, run |
| C | Crouch |
| Mouse wheel | Zoom |
| E or left click | Use, pick up, connect a cable |
| Right click | Unplug or drop a cable |
| X | Unmount a device or remove a disk |
| B | Power a device on or off |
| R | Open the server in front of you (RAM, CPU) |
| Q | Switch disk type |
| 1 to 6 | Cable colour |
| T / G | Tablet / overview mode |
| V | Game speed |
| M | Sell what you are carrying |
| H | Help |
| F11 | Full screen |

## Run and build

Requires Node.js 22.12 or later.

```
npm ci
npm start        # build and run
npm run dist     # portable Windows build: dist/Datahall.exe
```

The executable is not code-signed, so Windows SmartScreen shows a warning the first time.

## Code layout

| File | Contents |
| --- | --- |
| `src/data.js` | Equipment, prices, client requests, service templates |
| `src/sim.js` | Power, network, economy, incidents, tutorial |
| `src/models.js` | Procedural 3D models for devices, racks and cables |
| `src/world.js` | Room, office, landscape and lighting |
| `src/game.js` | Player, aiming, interactions, main loop, saves |
| `src/bench.js` | Opening servers, part swaps and other animations |
| `src/ui.js` | HUD, office PC and tablet |
| `src/audio.js` | Synthesised sound |
| `app/main.js` | Electron window |

`build.js` bundles everything into a single `app/index.html`, which is generated and not committed. Built with [three.js](https://threejs.org) and [Electron](https://www.electronjs.org).
