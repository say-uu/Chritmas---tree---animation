# Christmas Tree Animation

A festive, full-screen canvas animation with a glowing star, twinkling spiral lights, and gentle snowfall. Built with HTML, CSS, and JavaScript.

## Quick Start

- Open `index.html` directly in your browser, or run a tiny static server:

```bash
# From the Christmas folder
npx serve .
# or
python -m http.server 8000
```

Then visit http://localhost:8000

## Music (optional)

1. Place an audio file named `music.mp3` in this folder (same folder as `index.html`).
2. Click the "Play Music" button (top-right). Browsers require a user gesture before audio can start.
3. The last choice is remembered; if you enable it once, it will auto-start after your first click/keypress on future visits.

Notes:

- Don’t include copyrighted recordings unless you own the rights. Public-domain carols are fine, but specific recordings may still be copyrighted.
- You can find public-domain/CC recordings on Wikimedia Commons or Free Music Archive (check the specific license and attribution requirements).

## Customize

Edit values in `script.js` under `state.settings`:

- `snowDensity` – flakes per pixel (default `0.00008`)
- `lightCount` – number of lights (default `500`)
- `twinkleSpeed` – twinkle animation speed
- `spiralTurns` – how many times the light spiral wraps the tree

Colors can be adjusted in `COLORS` near the top of `script.js`.

## Accessibility & Performance

- DPI-aware rendering and responsive layout
- Honors `prefers-reduced-motion` (reduces density and animation speed)
- If performance lags, reduce `lightCount` and `snowDensity`.
