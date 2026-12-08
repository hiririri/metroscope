# MetroScope — Liquid Atlas

A map-first, mobile HTML prototype for personal Paris Métro journey tracking. Reconstructed from the V3 conversation prototype as a standalone project, without build tools or runtime dependencies.

## Run

Open `index.html` directly in a modern browser, or (recommended for consistent browser storage):

```sh
python -m http.server 8080
```

Open http://localhost:8080. For a mobile preview use browser developer tools, 402 × 874 CSS pixels.

## Tests

With Node.js 18+ installed (no npm install necessary):

```sh
node --test tests/*.test.js
```

## Structure

- `css/tokens.css`: palette, glass material, spacing tokens.
- `css/app.css`: responsive layout and component styles.
- `js/network.js`: 16 illustrative line definitions and sample station geometry.
- `js/model.js`: seed records, Paris date handling, filtering, validation and edge counts.
- `js/art.js`: train front SVG illustrations and interface icons.
- `js/app.js`: rendering, navigation, map, forms and local storage.
- `tests/model.test.js`: unit tests of the data model.
- `AGENTS.md`: design rules for Kilo/other coding agents.

## Features

Atlas with segment-level frequency illumination; map zoom/pan; visited/frequency modes; 7/30-day and lifetime filters; clickable train portraits and line/station details; glass tab bar, controls, fleet strip and bottom sheets; personal activity heatmap; local ride creation/editing/deletion; JSON export. Saving the first journey replaces the demo view with a personal atlas. The latest Journal entry offers repeat and return trips, and saving a new ride can surface a previous note from the same station. Records are stored in the browser's localStorage when available.

## On-device ride detection

Open **Ride detection** on Atlas. **Watch a sample ride** replays three station observations without requesting location or adding to the journal. **Enable location detection** uses browser geolocation over HTTPS or localhost. While the page is active, the app matches fixes to supported station anchors locally. Three distinct stops in order on one uniquely matching line create an inferred ticket. Further matches extend the ticket. The app stores station indices, observation times and the journey summary in browser storage. Raw coordinates stay transient. Stop detection in the same panel.

This prototype infers the route from station proximity. A parallel surface trip can look similar. Underground signal gaps can prevent a match, and a suspended browser cannot provide continuous background tracking.

## Limitations

This is a demo, not a journey planner. Atlas draws geographic traces for its 16 Métro lines. Journey entry uses selected stations. Older combined branch termini on lines 7 and 13 contribute only to the common trunk. Offline traces and station anchors are adapted from Île-de-France Mobilités under Licence Ouverte 2.0. [Rail traces](https://data.iledefrance-mobilites.fr/explore/dataset/traces-du-reseau-ferre-idf/) · [Station locations](https://data.iledefrance-mobilites.fr/explore/dataset/emplacement-des-gares-idf/) Fleet assignments and colors are illustrative, not live-verified. Train portraits are stylized SVGs, not exact reproductions. Each record describes a single line ride, not a multi-transfer journey. Detected duration spans the first and last matched observations. Manual entries can use estimated duration. No external API, real passenger congestion, login or sync. Liquid Glass is a CSS approximation, not the native iOS material or optical refraction. Local data is not encrypted. Browser storage for file:// URLs may vary; prefer localhost. The code is a standalone reconstruction rather than a byte-identical export of the chat widget.

## Publish to GitHub

Create an empty private repository named `metroscope` on GitHub (without README/license). Then run inside this directory:

```sh
git remote add origin https://github.com/YOUR_USERNAME/metroscope.git
git push -u origin main
```

Or, with authenticated GitHub CLI:

```sh
gh repo create metroscope --private --source=. --remote=origin --push
```
