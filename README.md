# Lyraster Official Site

Source code for [lyraster.com](https://lyraster.com/) — the official website of **Lyraster**, an independent doujin circle and experimental workshop founded by [Nanagokyuu](https://nanagokyuu.lyraster.com/).

Sister repository: [nanagokyuu/homepage](https://github.com/nanagokyuu/homepage) ([nanagokyuu.lyraster.com](https://nanagokyuu.lyraster.com/)).

## Features & Architecture

- **Zero-build static architecture** — Pure vanilla HTML, CSS, and native ES Modules with a vendored `three.module.min.js` (`r170`), no bundler required.
- **2D Optical Astrolabe (`hero-astrolabe.js`)** — Pure 2D Canvas celestial dial with 5 interactive pluckable lyre strings, acoustic resonance ripples, and automatic light/dark palette adaptation.
- **Lazy-loaded 3D Etymology Observatory (`orbit3d.js` & `orbit-postfx.js`)** — Real-time WebGL closed-loop star orbit tracing `Lyric → Lyra → Vega → Aster → Shion (詩音)`, custom GLSL photosphere & diffraction shaders, and a zero-addon 16-bit HalfFloat HDR Bloom + ACES Filmic post-processing pipeline.
- **Trilingual i18n (`zh` / `en` / `ja`)** — Live localization across DOM copy, 3D star labels, meridian ruler, and node dossier cards, synchronized across `*.lyraster.com` via shared cookies.
- **Adaptive Themes & Accessibility** — Pre-paint light/dark theme bootstrap, live GMST/LST sidereal telemetry, auto-inverting header over the dark observatory chamber, mobile navigation drawer, and `prefers-reduced-motion` support.

## Project Structure

```text
.
├── index.html                        # Semantic markup, SVG symbol defs, pre-paint bootstrap
├── styles.css                        # Design tokens, themes, layout, observatory HUD, responsive rules
├── script.js                         # Theme sync, lazy WebGL loader, scroll state, mobile nav, cursor
├── i18n.js                           # zh / en / ja dictionary, orbit node copy, language switcher
├── hero-astrolabe.js                 # 2D Canvas optical astrolabe & resonant lyre strings
├── orbit3d.js                        # 3D WebGL etymology orbit, shaders, camera & raycast controls
├── orbit-postfx.js                   # Procedural nebula bake & HalfFloat HDR Bloom / ACES pipeline
├── assets/
│   ├── vendor/
│   │   ├── three.module.min.js       # Vendored Three.js r170 (MIT)
│   │   └── THREE-LICENSE.txt         # Full MIT license for Three.js
│   └── ...                           # Brand marks, social card, artwork, avatar, PNG favicons
├── favicon.ico
├── apple-touch-icon.png
├── LICENSE                           # GNU AGPL-3.0 license (source code)
└── ASSETS-LICENSE.md                 # Copyright terms for brand, artwork & character assets
```

## Local Preview & Deployment

Serve the directory over HTTP (required for ES Modules and dynamic `import()`):

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

The site is pure static files and can be deployed directly to Cloudflare Pages, GitHub Pages, Vercel, or Nginx.

> **Cache busting note:** When modifying `styles.css`, `script.js`, `i18n.js`, `hero-astrolabe.js`, `orbit3d.js`, or `orbit-postfx.js`, keep the `?v=...` query strings synchronized across `index.html`, `script.js`, and `orbit3d.js`.

## Forking & Customization

If you fork this repository under the AGPL-3.0 code license to build your own site, please make sure to replace all brand and domain-specific items before publishing:

- Brand marks, inline SVG logo in `index.html`, artwork, avatar, and favicons (`assets/lyraster-*`, `assets/mllenoir-card.*`, `assets/nanagokyuu-avatar.jpg`, `favicon.ico`, `apple-touch-icon.png`, `assets/favicon-*.png`)
- Brand copy, project entries, founder info, and contact links in `index.html`, `i18n.js`, and `orbit3d.js`
- `canonical` / Open Graph URLs in `index.html`
- `.lyraster.com` cross-subdomain cookie logic in `index.html`, `script.js`, and `i18n.js`

## License

- **Original source code** is intentionally licensed under the [GNU Affero General Public License v3.0 (AGPL-3.0)](LICENSE).
- **Third-party vendored library** `assets/vendor/three.module.min.js` (Three.js `r170`) remains under its original **MIT License** ([assets/vendor/THREE-LICENSE.txt](assets/vendor/THREE-LICENSE.txt)).
- **Brand marks, character artwork, avatar, icons, and brand copy** are **All Rights Reserved** and are not covered by AGPL-3.0. See [ASSETS-LICENSE.md](ASSETS-LICENSE.md) for full details.

## Contact

- Circle / Studio: `contact@lyraster.com`
- Founder (Nanagokyuu): `nanagokyuu@lyraster.com`
- Website: [lyraster.com](https://lyraster.com/)
