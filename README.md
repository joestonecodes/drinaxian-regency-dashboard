# Drinaxian Regency Dashboard

A React and Electron dashboard for tracking the political, military, and economic state of a Drinax campaign in the Trojan Reach.

## Features

- Political status grid for tracked worlds, including attitude, UWP, trade codes, patrons, fighting strength, social ceiling, allegiance code, and calculated asset value.
- Regency metrics for total asset value, total fighting strength, tracked worlds, and known patrons.
- Editable world state stored locally in the browser or desktop app.
- Custom worlds, subsectors, and side missions.
- Hover summaries for UWP, trade code, and metric abbreviations.
- Traveller Map and Traveller Wiki links/details for world lookups.
- Windows desktop packaging through Electron Builder.

## Tech Stack

- React 19
- Vite 7
- Tailwind CSS 3
- Electron 38
- Electron Builder
- Lucide React icons

## Getting Started

Install dependencies:

```bash
npm install
```

Run the web app locally:

```bash
npm run dev
```

Build the web bundle:

```bash
npm run build
```

Run the desktop app after building:

```bash
npm run desktop
```

Package the Windows desktop app:

```bash
npm run package:desktop
```

Packaged output is written to `release/`.

## Project Structure

```text
electron/          Electron main/preload process files
src/               React application source
src/data/          Seed world, subsector, and mission data
index.html         Vite entry HTML
tailwind.config.js Theme tokens and Tailwind setup
vite.config.js     Vite configuration
```

## Notes

Generated folders such as `node_modules/`, `dist/`, `release/`, and local test/output artifacts are intentionally ignored by Git.
