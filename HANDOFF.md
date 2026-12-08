# EVLab website - HANDOFF

Last update: 2026-12-08

## Changed in this delivery
- src/components/layout/Navbar.tsx: nav no longer wraps to 2 lines (desktop nav from xl, nowrap labels, search label only on 2xl).
- src/components/home/HeroSection.tsx: stats pill wraps instead of clipping; removed dangling dividers.
- .gitignore (new): node_modules, dist, .env, data/admin-database.json.
- .env.example: real-looking admin password replaced with placeholder.

## TODO for owner (not changed, needs decision)
- Delete data/admin-database.json from the GitHub repo (git rm --cached data/admin-database.json). It has admin email, password hash, audit logs.
- Change the old admin password (it was in .env.example and as default in server.ts line ~59).
- server.ts: default fallback password 'EVLab@2026!Admin' - remove for production.
- Hero stats (50K+ Engineers, 1000+ resources, 24/7 Support) are not verified numbers - replace with real ones.
- Pages /work, /about, /projects, /resources still show PlaceholderPage (Under construction).
- Light navbar on dark hero looks mismatched in default theme.
- GitHub Pages: workflow in .github/workflows/deploy-pages.yml; Settings > Pages > Source = GitHub Actions. public/404.html pathSegmentsToKeep=1 (project site); set 0 for custom domain.
