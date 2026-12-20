# Handoff: software, plugins and workspace now have their own website

Written 2026-12-19. Read this first in the next chat about the software/plugins website.

## Decision
The 9 EVLab tools (open source), the Plugin Hub and the EV Software Workspace live together on **one separate GitHub Pages site**.
This EVLab site only lists them and links out.

| Site | Repository name | Address |
|---|---|---|
| EVLab (this project) | evlab | https://engineeringvisuallab.github.io/evlab/ |
| EVLab Software, Plugins & Workspace | engineering-visual-softwares | https://engineeringvisuallab.github.io/engineering-visual-softwares |

The repository name must match the address (the build takes its base path from the repository name).
Earlier notes used "engineering-visual-software" (singular) and a separate plugins site; both are dropped.

## The standalone project (delivered as `engineering-visual-softwares.zip`)
Vite + React + Tailwind v4. Pages:
- `/` home: Software section (tool cards), Workspace cards and Plugins section (one card per plugin).
- Tools at `/<route>`:
  - React tools inside the app: `wtp`, `stp`, `bim`, `waterflow`, `boq`, `planner`. A small button at the bottom-left of each goes back to the list.
  - Static tools (plain HTML/JS from the owner's own repositories, copied unchanged into `public/<route>/`): `cad` (EVLab CAD), `gis` (EVLab GIS), `infra` (EVLab Infra), `potato` (EVLab Potato: EVWrite/EVCell/EVPresent), `3dhub` (EVLab 3D Hub). They have no "back" button of their own.
  - Replaced (same category, new version kept): Mini CAD -> EVLab CAD, old GIS -> EVLab GIS, Sheet -> EVLab Potato (its EVCell is the spreadsheet). The old React Mini CAD, GIS and Sheet code and the Mini CAD -> BIM bridge were removed (BIM now takes WTP only). Packages only they used (`maplibre-gl`, `@turf/turf`, `idb`, `jspdf`) were dropped.
  - **SurveyCAD is not published yet.** The uploaded zip is missing about 17 source files that `src/app.js` imports (for example `core/geometry.js`, `state/project-store.js`, `io/exporters.js`, `survey/traverse.js`, `survey/leveling.js`, `survey/feature-codes.js`, `surface/*.js`, `reports/report.js`). Ask the owner for the complete repository, then follow "Adding another static tool" in the software project's README (route `surveycad`, icon `Ruler`, status `beta`).
- `/plugins` lists the plugins, `/plugins/<id>` is one plugin (`evarchit`, `evfurniture`, `evmech`, `evmep`). The old Plugin Hub (all earlier plugins, the Software Groups / Suite Bundles grouping, the visualizers and the `/plugins/packs` page) was removed on request; only the four plugins below are published.
  - Plugins are SketchUp extensions: **EVArchit 0.14.0** (doors, windows, walls, gates, stairs, facade, balcony, railing, opening), **EVFurniture 0.1.0** (EV-Chair, 20 types), **EVMech 0.13.0** (valves, pipes, connect, line summary), **EVMEP 0.6.0** (pipes, fittings, route, edit for building services). Each has a `.rbz` in `public/downloads/` and an animated manual in `public/plugins/<id>/`.
  - **Adding a plugin later:** copy the `.rbz` to `public/downloads/`, copy its manual (with the files it loads, same relative folders) to `public/plugins/<id>/<ExtName>/manual/`, and add an entry to `src/data/registries/plugins.json` (copy an existing entry). The list page, home cards and detail pages are built from that file; no code change. Copy the same JSON to EVLab (`src/data/registries/plugins.json`).
  - Each plugin page shows the owner's own caveats from the plugin HANDOFF files: not yet verified in real SketchUp; EVMech's DN/PN tables and EVMEP's pipe sizes were typed from memory and must be checked against the standards before real use. Keep these notes until the owner says they are resolved.
  - No licence or price is stated for the plugins in the supplied zips, so none is shown on the site; ask the owner before adding one.
- `/workspace` (and `/workspace/<tab>`, tabs: dashboard, projects, registry, transfers, datasets, validation, audit, storage, drive, sdk, proving_bench, tests, settings) is the EV Software Workspace; `/about` is its intro page. The Core code (`src/core`, `src/sdk`, `src/apps`, `src/components/workspace`, `src/components/common`, `src/components/layout/Core*.tsx`, `src/types/*`) moved with it. Its "All Software" sidebar button goes to `/`.
- Includes a README with publish steps, a GitHub Actions workflow (builds and deploys on push to `main`), `public/404.html` + decode script in `index.html` so deep links and refreshes work on GitHub Pages, and `src/config.ts` with links back to EVLab.
- Installed and built with `npm run build` (tsc + vite), also with `VITE_BASE_PATH=/engineering-visual-softwares/`. Not opened in a browser.

## What changed in this EVLab project
- Removed: `src/software/`, `src/plugin-hub/`, `src/pages/SoftwarePage.tsx`, `src/pages/PluginsPage.tsx`, `public/downloads/`, and the whole EV Software Workspace / Core code (`src/core`, `src/sdk`, `src/apps`, `src/components/workspace`, `src/components/common`, `src/components/layout/Core*.tsx`, `src/pages/EVSoftwareWorkspacePage.tsx`, `src/pages/EVSoftwareLandingPage.tsx`, and the Core types in `src/types/`). Run `remove_software_plugins_workspace.bat` from the project root.
- `src/data/softwareSite.ts` is the single config: `SOFTWARE_SITE_URL` (tools open at `<url>/<route>` in a new tab), optional `TOOL_URLS` overrides, `softwarePageUrl(path)` for any page of that site (e.g. `plugins`, `workspace/audit`, `about`), and `pluginsUrl()`.
- `/ev-software/tools` lists the tools (cards link out, plus links to the workspace and intro page on the software site). `/ev-software` is the chooser with two cards (Software, Plugins); the Plugins card opens `<url>/plugins`.
- Old `/plugins`, `/ev-software/workspace[/<tab>]` and `/ev-software/about` addresses show `src/pages/ExternalSitePage.tsx`, which forwards to the matching page on the software site.
- `src/App.tsx`: tool, BIM and plugin routes removed; Workspace "Open" buttons use `openTool(route)`.
- `tsconfig.app.json`: added `"node"` to `types` (code in `src/core` and `src/learn` uses `process`/`NodeJS`; the removed tools used to pull those types in indirectly).
- `src/data/registries/plugins.json` is kept and holds the same four plugins as the software site: it feeds the nav hover preview, the chooser card count and `registryLookup`. Keep it identical to the software site's copy.
- The EVLab build (`tsc -b && vite build`) passes.

## Registry
`src/data/evlab-tools.json` is the tool list. It exists in both projects and must be kept identical: the software site renders cards from it, EVLab shows the same cards (name, tagline, field, status) and links out to `<SOFTWARE_SITE_URL>/<route>`. The `kind` field (`react` or `static`) is only used by the software site.

## Where to edit an address
1. `src/data/softwareSite.ts` in EVLab (`SOFTWARE_SITE_URL`).
2. `src/config.ts` in the software project (`EVLAB_SITE_URL`, `GITHUB_URL`).

## Things to know
- **Workspace and tools now share one origin**, so the Workspace's shared project data (browser storage) and tool-to-tool transfers can work. Core adapters (`src/core/adapters`) are still Phase 1 descriptors only; wiring real transfers is future work (the owner said they will settle the Workspace later).
- **Tools share data on the software site** (for example publishing a WTP design to BIM) because they all sit on one origin there.
- **Unused npm packages in EVLab:** `maplibre-gl`, `@turf/turf`, `jspdf`, `idb`, `idb-keyval`, `three`, `@react-three/*`, `jszip` and others were added for the tools/plugins. Some may still be used elsewhere in EVLab, so search `src/` for each name and remove only the ones with no matches, then run `npm install`.

## Test checklist
- EVLab: `/ev-software` shows two cards; Software goes to `/ev-software/tools` and each card opens the software site in a new tab; Plugins opens `<url>/plugins`; `/plugins`, `/ev-software/workspace` and `/ev-software/about` forward to the software site.
- Software site: home lists 11 tools (open each static one: `/cad/`, `/gis/`, `/infra/`, `/potato/`, `/3dhub/`; GIS and 3D Hub need internet for their CDN libraries), the workspace cards and the plugins section; `/workspace` loads and each sidebar tab opens; `/about` loads; each `/<route>` loads; refresh on a tool address works; BIM page works; `/plugins` loads, a plugin page opens, its `.rbz` downloads and its manual opens.
