# Handoff: connecting the EVLab software website

Written 2026-12-19. Read this first in the next chat about the software website.

## Decision
The 9 EVLab tools are open-source and now live on a **separate software website**.
This EVLab site only *lists* them. Clicking a tool opens the software website in a new tab.

## Current state of this project
- `src/software/` (all 9 tools: wtp, stp, minicad, waterflow, gis, boq, bim, sheet, planner) and the old unused `src/pages/SoftwarePage.tsx` are **removed** (done with `remove_software.bat`).
- `src/App.tsx`: the lazy imports, the `/software/<tool>` routes and the `/software/bim` route are removed. Any `/software/*` path now falls through to the generic "not found" placeholder.
- The software website URL is **not set yet**. Until it is, every tool card on `/ev-software/tools` shows "Coming soon" and is not clickable, and the "Open" buttons in the EV Software Workspace do nothing.

## What to do when the software website is ready
1. Open `src/data/softwareSite.ts`.
2. Set `SOFTWARE_SITE_URL` to the site's address, no trailing slash needed:
   `export const SOFTWARE_SITE_URL: string = 'https://software.yourdomain.com'`
3. Each tool opens `SOFTWARE_SITE_URL + '/' + route`. The routes come from `src/data/evlab-tools.json` (`route` field):
   `wtp`, `stp`, `minicad`, `bim`, `gis`, `boq`, `waterflow`, `sheet`, `planner`
   e.g. `https://software.yourdomain.com/wtp`.
4. If a tool has a different address (own subdomain or different path), put the full URL in `TOOL_URLS`:
   `export const TOOL_URLS = { wtp: 'https://wtp.yourdomain.com' }`
   `TOOL_URLS` wins over `SOFTWARE_SITE_URL` for that tool.
5. Run `npm run dev`, open `/ev-software/tools`, click every card, confirm each opens the right page in a new tab.

## Where the pieces are
- `src/data/softwareSite.ts`: the one config file (`SOFTWARE_SITE_URL`, `TOOL_URLS`, `toolUrl()`, `openTool()`).
- `src/data/evlab-tools.json`: list of tools shown as cards (name, tagline, field, status, route, icon, accent). Add or edit a tool here to change the catalogue.
- `src/pages/EVSoftwareToolsPage.tsx`: the catalogue page at `/ev-software/tools`.
- `src/pages/EVSoftwareHubPage.tsx`: `/ev-software`, the chooser with two cards (EV Software / Plugins).
- `src/App.tsx`: `onOpenTool={(route) => openTool(route)}` for the Workspace.
- Nav item "Software & Plugins" (`src/components/layout/navConfig.ts`) is active for `/ev-software`, `/plugins` and `/software`.

## Things to decide / know
- **EV Software Workspace** (`/ev-software/workspace`, EV Software Core: projects, datasets, transfers between tools) is still in this site. Its shared data lives in the browser storage of *this* domain. Tools on a different domain cannot read that storage, so tool-to-tool transfer through the Workspace will not work across the two sites. The Core adapters (`src/core/adapters/index.ts`) are only Phase 1 descriptors and touch no tool code, so nothing breaks today. Decide later: keep the Workspace here as a catalogue/registry only, or move it to the software website too.
- **`/ev-software/about`** is the old text landing page. Still works, wording mentions the tools being inside this site; reword if needed.
- **Unused npm dependencies:** the tools pulled in heavy packages (for example maplibre-gl, @turf/turf, jspdf, jszip, three, @react-three/*, recharts, zustand, katex, idb). Some are still used by other parts (Plugin Hub, Learn labs, home page), so do not delete them blindly. To clean up: search `src/` for each package name and remove only the ones with zero matches, then run `npm install`.
- Footer and Navbar still say "Software & Plugins". No change needed.

## Quick test checklist
- `/ev-software` shows two cards; Software goes to `/ev-software/tools`, Plugins goes to `/plugins`.
- With the URL set: all 9 cards open the software website in a new tab.
- With the URL empty: cards show "Coming soon".
- `npm run build` passes with no missing-import errors for `@/software/...`.
