# Datahall

A first-person game for Windows about building and running a data center. You start with one rack, one server and an empty room with a good view. The game itself is in European Portuguese.

![Back of a rack with individual ports and cables](docs/rack-ports.jpg)
![Inside a server](docs/server-inside.jpg)
![Office with staff at work](docs/office-staff.jpg)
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
- Hire staff you can see at work: technicians, salespeople, programmers and support.
- Write features for your services by putting lines of code in the right order.
- Decorate and rearrange the office, and upgrade your PC.
- Watch traffic move along the cables, and see on the PC or tablet which machine uses the network and what is wrong.
- Play with friends in the same data center.
- Deal with failed disks, bad cables, power cuts, DDoS attacks and heat.

## Controls

| Key | Action |
| --- | --- |
| WASD, Shift | Walk, run |
| C | Crouch |
| Mouse wheel | Zoom |
| E or left click | Use, pick up, connect a cable |
| Right click | Unplug or drop a cable |
| X | Unmount a device, remove a disk, move furniture |
| N | Name a device or rack |
| B | Power a device on or off |
| R | Open the server in front of you, or rotate furniture |
| Q | Switch disk type |
| 1 to 6 | Cable colour |
| T / G | Tablet / next tablet page |
| V | Game speed |
| M | Sell what you are carrying |
| H | Help |
| F11 | Full screen |

## Multiplayer

One player hosts and up to seven others join. The host runs the simulation and keeps the save.

- The game uses TCP port **5123**.
- On the same network, the host only has to accept the Windows Firewall prompt.
- Over the internet, the host must forward TCP 5123 on the router to their computer. Set a password in that case. Traffic is not encrypted, so a VPN is the safer option.
- Everyone needs the same game version.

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
| `src/data2.js` | Coding exercises, staff roles, furniture, PC tiers |
| `src/cmds.js` | Every action that changes the game, run by the host in multiplayer |
| `src/sim.js` | Power, network, economy, incidents, tutorial |
| `src/models.js` | Procedural 3D models for devices, racks and cables |
| `src/world.js` | Room, office, landscape and lighting |
| `src/game.js` | Player, aiming, interactions, main loop, saves |
| `src/bench.js` | Opening servers, part swaps and other animations |
| `src/ui.js` | HUD, office PC and tablet |
| `src/menu.js` | Main menu, saves and settings |
| `src/furn.js` | Furniture models and placement rules |
| `src/people.js` | Characters, pathfinding and staff behaviour |
| `src/net.js` | Multiplayer protocol |
| `src/audio.js` | Synthesised sound |
| `src/electron.js` | Electron window and the port 5123 server |

`build.js` bundles everything into `app/index.html` and `app/main.js`, which are generated and not committed. Built with [three.js](https://threejs.org) and [Electron](https://www.electronjs.org).
