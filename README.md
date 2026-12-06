# www.angadkambli.com

Source of my personal site, served by GitHub Pages behind Cloudflare.

- Jekyll with the [Minimal](https://github.com/pages-themes/minimal) theme (`remote_theme`), a custom layout in `_layouts/default.html`, and overrides for the phone layout and dark mode in `assets/css/site.css`.
- The sidebar (role, links, write-ups) lives in `_config.yml`; the page itself is `index.md`.
- "Latest on Substack" reads `_data/substack.json`. `.github/workflows/substack.yml` refreshes it daily from <https://kambli.substack.com/feed> with `scripts/fetch-substack.mjs` (Node 18+, no dependencies; also runs locally).
- Other repositories publish their own GitHub Pages under this domain: `/VibeWeb/`, `/ProcSDF/`, `/GLSL-shaders/`, `/WASM-particle-system/` and `/Blender-miscellaneous/`. Moving this site off GitHub Pages would break those paths.

Started from the [quick-portfolio](https://github.com/evanca/quick-portfolio) template.
