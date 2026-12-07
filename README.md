# Atmosphere

Atmosphere is a complete Progressive Web App and lighting-control server for immersive audience experiences. It provides an audience-facing light display, admin controls, and live scene updates.

## Start here on Windows

For the full Windows installation, private PIN setup, iPad/Mac access, audience-phone testing, OpenCue connection, firewall troubleshooting, and safe commissioning steps, follow the **[Windows setup guide](docs/WINDOWS-SETUP.md)**.

### Requirements

- Node.js 20 or newer (npm is included with Node.js)

### Install and run

```powershell
npm install
$env:ADMIN_PIN = "CHOOSE-YOUR-OWN-PIN"
npm start
```

Set your own private PIN in the same PowerShell window before starting the server. Do not use the example PIN for a live setup, and never commit your PIN or session cookies to GitHub.

Then open:

- Audience page: http://localhost:3000/
- Admin dashboard: http://localhost:3000/admin.html
- Compact XT-inspired desk: http://localhost:3000/compact-xt.html

The server uses port 3000 by default. To run in development mode with file watching, use `npm run dev` instead of `npm start`.

## Features

- Audience-facing light display with colour, brightness, pulse, and fade effects
- Admin dashboard for scene and lighting control
- Art-Net DMX listener on UDP port 6454
- sACN/E1.31 DMX listener on UDP port 5568
- ESP-NET DMX listener on UDP port 3333
- WebSocket live updates between audience and admin views
- PWA support with manifest and service worker
- HTML, CSS, and vanilla JavaScript front end
- Node.js server runtime with Express and WebSockets

## Configuration

The app reads `config.json` if present and otherwise falls back to `config.example.json`. Copy the example only if you need local configuration overrides:

```powershell
Copy-Item config.example.json config.json
```

Keep local settings and secrets out of GitHub. The `ADMIN_PIN` environment variable overrides the PIN in the config file.

Key settings include:

- `port`: HTTP port for the app
- `artnet.listenPort`: UDP port for Art-Net input
- `sacn.listenPort`: UDP port for sACN input
- `espnet.listenPort`: UDP port for ESP-NET input (default 3333)
- `espnet.universe`: ESP-NET universe to accept
- `espnet.opcode`: ESP-NET DMX opcode (default 0)
- `lighting.defaultChannels`: default DMX values for the live scene
- `videos`: video cue list

ESP-NET can be disabled with `"enabled": false` under `espnet`. The listener accepts `ES`-prefixed frames with a one-byte opcode, little-endian 16-bit universe and payload length, and 1–512 DMX channel bytes. To send a sample frame, run `npm run simulate:espnet` (or set `ESPNET_HOST`, `ESPNET_PORT`, and `ESPNET_UNIVERSE`).

## Testing

Run the automated tests:

```powershell
npm test
```

Additional scripts:

```powershell
npm run simulate:artnet
npm run simulate:sacn
npm run simulate:espnet
npm run loadtest
```

## Compact XT desk integration

Atmosphere serves the Compact XT-inspired operator page at `/compact-xt.html`. Open it from the Atmosphere server's own address, for example `http://<server-ip>:3000/compact-xt.html`, and use the staff PIN to connect.

The Atmosphere panel controls the audience phone display. It does not send DMX to physical stage fixtures. Use the separate OpenCue connection in the desk for the physical stage rig.

See [Compact XT integration](docs/COMPACT-XT.md) for the API mapping and [Windows setup guide](docs/WINDOWS-SETUP.md) for the complete setup.

## Security

- Keep Atmosphere on a trusted private network.
- Do not publish the staff PIN, session cookie, or admin API to the public internet.
- Never commit private `config.json` files or secrets.
- Have a qualified technical lead supervise live rig commissioning and operation.

## License

This project is licensed personal only reach out to tyson@neighbourhoodchurch.ca for rights to use this software
