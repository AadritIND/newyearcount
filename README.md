# Midnight - 2027 New Year Countdown

An interactive paper collage for the 2026 to 2027 countdown.

Live site: **https://newyearcount.vercel.app/**

## What's inside

- Count down in Mumbai (IST) or choose another city. Preview the last ten seconds, year flip and fireworks anytime.
- Drag the four stickers. Tap the auto for a ride, the cat for a prediction, the headphones for sound or the heart for a burst of hearts.
- Tap the poster to launch fireworks. Choose a colour scheme, enter fullscreen or pin a wish saved in your browser.
- Make a personal 2027 bingo card. Tap to mark goals, hold to swap, shuffle remaining goals or export a PNG.
- The phone layout rearranges the poster. Reduced motion settings are respected.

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
sky.js          canvas confetti, fireworks, and Web Audio sound effects
app.js          UI state, cities, wishes, scenes, and controls
party.js        sticker interactions, ticker and bingo card export
assets/         artwork and self-hosted fonts (with licenses)
```

## Credits

Fonts: Manrope and Space Grotesk (SIL Open Font License, see `assets/LICENSE-*.txt`).
