# Midnight — 2027 New Year Countdown

An interactive New Year countdown that rolls 2026 into 2027 over a neon Mumbai skyline.

Live site: **https://newyearcount.vercel.app/**

## What's inside

- **Live countdown** to midnight in Mumbai (IST) or any of 17 cities, with automatic New Year rollover.
- **Midnight preview** — replay the final 10 seconds and the fireworks finale anytime.
- **Interactive fireworks** — click anywhere on the sky to launch fireworks, with optional synthesized sound effects.
- **Three scenes** — Mumbai nights, Lunar escape, and Northern lights.
- **Wishes** — pin a New Year wish to the sky (saved locally in your browser).
- **Works everywhere** — responsive layout, keyboard shortcuts, reduced-motion support, and no build step.

## Run locally

The site is plain HTML, CSS, and JavaScript with no dependencies.

```powershell
# from the repo root
python -m http.server 8080
# open http://localhost:8080
```

## How updates go live

This repo is connected to the Vercel project **newyearcount**.

Every push to the `main` branch automatically triggers a production deployment, so the live site updates in about a minute. No manual deploy is needed.

## Project layout

```
index.html      page markup and SVG icons
style.css       layout, themes, and animations
time.js         time-zone aware countdown math
sky.js          canvas starfield, fireworks, and Web Audio sound effects
app.js          UI state, cities, wishes, scenes, and controls
assets/         scene artwork and self-hosted fonts (with licenses)
```

## Local checks

Verified in Chrome at desktop (1440×900) and mobile (390×844):

- no console errors or failed requests
- countdown, preview rollover, fireworks, scenes, city picker, and wishes work
- no horizontal overflow at either viewport

## Credits

Fonts: Manrope and Space Grotesk (SIL Open Font License, see `assets/LICENSE-*.txt`).
