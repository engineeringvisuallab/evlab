# EVLab website - HANDOFF

Last update: 2026-12-08 (2nd delivery: scroll showcase)

## Delivery 2 - scroll-driven showcase
- src/components/home/ScrollShowcase.tsx (new): sticky scroll story, 6 scenes (Career Roadmap, EVCity, Learn, Plugin Hub, Resources, Projects). Text slides+fades, image parallax/tilt, accent glow, progress rail, step counter. Uses `motion` (already installed). prefers-reduced-motion -> plain stacked cards.
- src/pages/HomePage.tsx: ScrollShowcase placed after hero, before SixModuleCards.
- To add/edit a scene: edit the SCENES array at top of ScrollShowcase.tsx (N updates automatically).
- Next idea: scenes for Engineers + EV Software, own images per scene.

## Delivery 5 - hover previews + UI polish
- src/components/layout/NavPreview.tsx (new): hover panel for header items. Shows a looping live animation of the page + real names from src/data (courses, plugins, standards, projects, tools, engineers). Work/About have no real page yet, so they show "Coming soon". Edit PREVIEWS there to change text or visual.
- src/components/layout/Navbar.tsx (rewritten): dark glass header (always dark), sliding hover pill (layoutId), scroll progress line, shimmer CTA. Hover opens preview, click still navigates. Preview is desktop (xl) only; mobile keeps the simple menu.
- ScrollVisuals.tsx: ambient glow + gentle float on every Stage; new EngineersVisual and SoftwareVisual.
- ScrollShowcase.tsx: now 8 scenes (added The Engineers, EV Software), 90vh per scene, big faint step number.

## Delivery 4 - scene-specific 3D animations
- src/components/home/ScrollVisuals.tsx (new): one animated visual per scene, all driven by scroll (t = 0..1 inside the scene). Roadmap (path draws, steps light up), EVCity (CSS-3D isometric city grows), Learn (beam bends with load slider), Plugin Hub (plugins fly into an AutoCAD window and draw), Resources (standards fan out, search picks ASCE 7), Projects (truss bridge builds, Design/Analyse/Deliver).
- ScrollShowcase.tsx: SCENES now have `Visual` instead of `image`; texts use real names from src/data/registries (plugins, courses, standards, projects).
- To add a scene: write a visual component taking `{ t }` in ScrollVisuals.tsx (use useSeg(t, a, b) for timing), then add it to SCENES.
- Visuals are drawn on a fixed 600x450 board (Stage) that scales to the frame.

## Delivery 3
- HeroSection.tsx: removed the stats pill (50K+/200+/1000+/500+/24/7) - owner confirmed none are true. Add real numbers back only when verified.

## Delivery 1 - professionalism fixes
- src/components/layout/Navbar.tsx: nav no longer wraps to 2 lines (desktop nav from xl, nowrap labels, search label only on 2xl).
- src/components/home/HeroSection.tsx: stats pill wraps instead of clipping; removed dangling dividers.
- .gitignore (new): node_modules, dist, .env, data/admin-database.json.
- .env.example: real-looking admin password replaced with placeholder.

## TODO for owner (not changed, needs decision)
- Delete data/admin-database.json from the GitHub repo (git rm --cached data/admin-database.json). It has admin email, password hash, audit logs.
- Change the old admin password (it was in .env.example and as default in server.ts line ~59).
- server.ts: default fallback password 'EVLab@2026!Admin' - remove for production.
- Pages /work, /about, /projects, /resources still show PlaceholderPage (Under construction).
- Light navbar on dark hero looks mismatched in default theme.
- GitHub Pages: workflow in .github/workflows/deploy-pages.yml; Settings > Pages > Source = GitHub Actions. public/404.html pathSegmentsToKeep=1 (project site); set 0 for custom domain.
