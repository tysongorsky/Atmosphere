# Compact XT desk integration

## Open the operator desk

Start Atmosphere and open:

`http://<atmosphere-server-ip>:3000/compact-xt.html`

The page is served by the Atmosphere Express app, so its API calls are same-origin and the browser can use the HTTP-only staff session cookie without cross-origin configuration.

## Connect

1. Enter the staff PIN configured for Atmosphere.
2. Select **Connect Atmosphere**.
3. Choose an audience colour, brightness, and effect.
4. Select **Send to Atmosphere** to update the audience display.
5. Select **Audience Blackout** to send the blackout state.

The PIN is not saved by the page. The browser receives the existing `ng_session` cookie from `POST /api/admin/login`.

## Data mapping

The desk sends the six-channel scene representation expected by `mapDMXToState`:

| Channel | Meaning |
|---:|---|
| 1 | Red |
| 2 | Green |
| 3 | Blue |
| 4 | Brightness |
| 5 | Video cue |
| 6 | Effect: 0 Off, 1 Solid, 2 Slow pulse, 3 Gentle fade |

The API route `POST /api/admin/lighting` updates Atmosphere's audience state and broadcasts it to connected audience WebSocket clients.

## Scope

This is an audience-display integration. Atmosphere's admin lighting route updates the PWA's displayed scene; it does not transmit DMX to the physical stage fixtures. Keep OpenCue responsible for the physical stage rig.

## Security

- Keep Atmosphere on a trusted private network.
- Do not publish the staff PIN, session cookie, or admin API to the public internet.
- Prefer opening the desk from the Atmosphere host at `/compact-xt.html`. A separately hosted page may be blocked by browser cross-origin and cookie rules.
