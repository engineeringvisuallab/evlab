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
- `/` home: Software section (9 tool cards) and Plugins section (Plugin Hub, Plugin packs).
- Tools at `/<route>`: `wtp`, `stp`, `minicad`, `bim`, `gis`, `boq`, `waterflow`, `sheet`, `planner`. A small button at the bottom-left of every tool goes back to the list.
- `/plugins` is the Plugin Hub, `/plugins/packs` is the plugin packs page. Download files are in `public/downloads/`.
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
- `src/data/registries/plugins.json` is kept: it feeds the nav hover preview, the chooser card count and `registryLookup`.
- The EVLab build (`tsc -b && vite build`) passes.

## Where to edit an address
1. `src/data/softwareSite.ts` in EVLab (`SOFTWARE_SITE_URL`).
2. `src/config.ts` in the software project (`EVLAB_SITE_URL`, `GITHUB_URL`).

## Things to know
- **Workspace and tools now share one origin**, so the Workspace's shared project data (browser storage) and tool-to-tool transfers can work. Core adapters (`src/core/adapters`) are still Phase 1 descriptors only; wiring real transfers is future work (the owner said they will settle the Workspace later).
- **Tools share data on the software site** (for example publishing to BIM) because they all sit on one origin there.
- **Unused npm packages in EVLab:** `maplibre-gl`, `@turf/turf`, `jspdf`, `idb`, `idb-keyval`, `three`, `@react-three/*`, `jszip` and others were added for the tools/plugins. Some may still be used elsewhere in EVLab, so search `src/` for each name and remove only the ones with no matches, then run `npm install`.

## Test checklist
- EVLab: `/ev-software` shows two cards; Software goes to `/ev-software/tools` and each card opens the software site in a new tab; Plugins opens `<url>/plugins`; `/plugins`, `/ev-software/workspace` and `/ev-software/about` forward to the software site.
- Software site: home lists 9 tools, the workspace cards and the plugins section; `/workspace` loads and each sidebar tab opens; `/about` loads; each `/<route>` loads; refresh on a tool address works; BIM page works; `/plugins` loads, a plugin detail opens, a download works, `/plugins/packs` loads.
