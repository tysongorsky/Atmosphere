# Windows setup: Atmosphere + Compact XT desk

This guide walks through a first local-network setup on the Windows PC. The Compact XT-inspired page is served by Atmosphere at `/compact-xt.html`.

## What runs where

- **Atmosphere** runs on the Windows PC and controls the audience-facing phone display.
- **OpenCue** runs on the Windows lighting PC and controls the physical DMX fixtures through the ENTTEC DMX USB Pro.
- **Compact XT page** runs in a browser on the Windows PC, Mac, or iPad. It connects to both systems.
- **Audience phones** open the Atmosphere audience page and must be able to reach the Windows PC over the church Wi-Fi.

Atmosphere audience control does not send DMX to stage fixtures. OpenCue is still responsible for the physical rig.

## 1. Install the software

1. Install Node.js 20 or newer from https://nodejs.org/.
2. Install Git from https://git-scm.com/ if you want to clone the repository.
3. Install OpenCue on the Windows lighting PC and connect the ENTTEC DMX USB Pro.
4. Put the Windows PC and the control device on the same trusted local network.

## 2. Get Atmosphere onto Windows

Open PowerShell and run:

```powershell
cd $HOME\Downloads
git clone https://github.com/tysongorsky/Atmosphere.git
cd Atmosphere
npm install
```

If you already downloaded or cloned Atmosphere, open PowerShell in that existing project folder instead. Do not clone a second copy over your existing folder.

## 3. Set a private staff PIN

Atmosphere reads the administrator PIN from the `ADMIN_PIN` environment variable. Set your own PIN in the PowerShell window before starting the server:

```powershell
$env:ADMIN_PIN = "CHOOSE-YOUR-OWN-PIN"
```

Replace the example text with a private PIN. Do not use the example PIN from `config.example.json` for a live setup. Do not put your real PIN in GitHub, screenshots, or shared files. This environment-variable setting lasts only for that PowerShell window.

The app can run using `config.example.json` without creating `config.json`. If you need custom settings, copy the example:

```powershell
Copy-Item config.example.json config.json
```

Keep `config.json` local and do not commit secrets.

## 4. Start Atmosphere

In the Atmosphere project folder, run:

```powershell
npm start
```

Keep this PowerShell window open while using the app. The default web port is 3000.

On the Windows PC, test these pages:

- Audience display: http://localhost:3000/
- Admin dashboard: http://localhost:3000/admin.html
- Compact XT desk: http://localhost:3000/compact-xt.html

If the page does not load, check the PowerShell output for startup errors before continuing.

## 5. Find the Windows PC's LAN address

Open a second PowerShell or Command Prompt window and run:

```powershell
ipconfig
```

Find the IPv4 Address for the network adapter actually connected to your church LAN. Example only: `192.168.1.50`.

On your iPad or Mac, open:

```text
http://192.168.1.50:3000/compact-xt.html
```

Replace the example address with the Windows PC's actual IPv4 address. Keep the iPad/Mac on the same trusted network. For audience phones, open `http://192.168.1.50:3000/` using that same address.

If the page works on the Windows PC but not on another device, check Windows Firewall and Wi-Fi client isolation. Allow the Node.js app or TCP port 3000 on the private church network. Do not expose the admin server to the public internet. A guest Wi-Fi network may block devices from reaching one another; ask the network administrator to allow audience devices to reach this server, or use a properly isolated setup designed for the event.

## 6. Connect Atmosphere from the desk

1. Open `/compact-xt.html` from the Atmosphere server address, not a separate static web host.
2. In the Atmosphere panel, leave the server URL set to the page's current address.
3. Enter the staff PIN you set with `ADMIN_PIN`.
4. Select **Connect Atmosphere**.
5. Choose an audience colour, brightness, and effect.
6. Select **Send to Atmosphere**.
7. Open the audience page on a phone to confirm that it receives the update.
8. Use **Audience Blackout** to test the audience blackout control.

The same-origin page is intentional: it lets the browser use Atmosphere's HTTP-only admin session cookie without weakening cross-origin security. The PIN is not saved by the page.

## 7. Set up OpenCue for physical stage lights

Do this with the stage clear and have the church's qualified lighting lead supervise fixture commissioning.

1. Launch OpenCue on the Windows lighting PC.
2. Connect the ENTTEC DMX USB Pro and select it as the DMX output interface.
3. In OpenCue, enable the REST API.
4. Enable remote access on the trusted LAN.
5. Enable the setting that allows web pages on other addresses (CORS) if your OpenCue version requires it.
6. Create an OpenCue REST API token. Copy it securely; do not add it to GitHub or a shared file.
7. Patch the fixtures in OpenCue using `../config/patch.csv` in the lighting-test repository as a reference, not as an import file.
8. Confirm every fixture's actual DMX mode and address from its display/manual before output.

The desk's OpenCue API URL should be:

```text
http://192.168.1.50:8000/api/v1
```

Replace the example IP with the Windows PC's actual LAN address. If OpenCue runs on a different computer, use that computer's LAN address instead. Enter the OpenCue API token in the console connection panel and select **Connect**.

The browser keeps the OpenCue token in page memory only. It is not saved in local storage. If the connection fails, verify the API is enabled, the token is valid, the address/port are correct, and Windows Firewall allows the API port on the private LAN.

## 8. Verify in a safe order

- [ ] Atmosphere starts and the audience page opens on the Windows PC.
- [ ] Compact XT desk opens on the Windows PC.
- [ ] Compact XT desk opens on the iPad/Mac using the Windows PC's LAN IP.
- [ ] Staff PIN connects to Atmosphere.
- [ ] A phone on the audience page receives a colour change.
- [ ] OpenCue starts and sees the ENTTEC DMX USB Pro.
- [ ] OpenCue REST API responds to the desk.
- [ ] One stage fixture responds correctly at low intensity.
- [ ] Fixture groups and cue lists are checked before a full rehearsal.

Do not test all fixtures at once as the first test. Confirm each fixture's personality, address, dimmer, colour channels, and movement behavior individually. The UB9H 18-channel map and some Tomshine mover channels are still marked unverified in the fixture reference. Do not guess unknown channel functions. Keep house/emergency lighting independent of console blackout and avoid rapid strobe effects.

## Troubleshooting

### The desk page gives a 404
Confirm Atmosphere is running and open the exact route `/compact-xt.html` on port 3000. Make sure the `public/compact-xt.html` and `public/atmosphere.js` files are present in the same Atmosphere checkout you started.

### Atmosphere says the PIN is invalid
Stop the server, set `$env:ADMIN_PIN` again in the same PowerShell window, and run `npm start` from that window. The PIN must match exactly.

### iPad or phones cannot open the page
Confirm they are on a network that can reach the Windows PC. Check the PC's IPv4 address, Windows Firewall, and wireless client isolation. Do not solve this by exposing the server to the public internet.

### Atmosphere connects but audience phones do not change
Make sure the phones have the audience page open and can maintain a connection to the Atmosphere server. Check the server window for errors and reload the audience page after the server starts.

### OpenCue does not connect
Check the OpenCue API base URL, API token, REST API setting, remote-access setting, CORS setting, and firewall. Confirm that OpenCue is actually listening on the port shown in its settings; 8000 is the documented default in this controller.

### Stage fixtures do not respond
Confirm the ENTTEC interface is selected in OpenCue, DMX output is enabled, the fixture is patched to the correct universe/address/personality, and the DMX cable path is correct. Test one fixture at low intensity.

## Security reminders

- Keep Atmosphere, OpenCue, and their control pages on a trusted private network.
- Never commit staff PINs, session cookies, or OpenCue API tokens.
- Do not expose the admin server or OpenCue REST API directly to the public internet.
- Use a separate, controlled audience network and confirm it can reach only the services it needs.
- Have a qualified adult/technical lead supervise live lighting and network setup.
