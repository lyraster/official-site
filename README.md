# Lyraster Official Site

Source code for [lyraster.com](https://lyraster.com/).

Pure static site (vanilla HTML / CSS / ES Modules + Three.js), zero build step, supporting `zh` / `en` / `ja` and light / dark themes.

## Local Preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Structure

- `index.html` — Page structure and semantic markup
- `styles.css` — Layout, typography, light/dark themes, and responsive rules
- `script.js` — Theme sync, scroll interactions, mobile navigation, optical cursor
- `i18n.js` — `zh` / `en` / `ja` translations and language switcher
- `hero-astrolabe.js` — 2D canvas optical astrolabe and interactive lyre strings
- `orbit3d.js` / `orbit-postfx.js` — 3D WebGL etymology orbit and post-processing pipeline
- `assets/` — Brand marks, icons, images, and vendored `three.module.min.js`

## License

- Source code is licensed under the [GNU Affero General Public License v3.0 (AGPL-3.0)](LICENSE).
- Third-party vendored library `assets/vendor/three.module.min.js` (Three.js) remains under its original MIT License.
- Illustrations, character artwork (`assets/mllenoir-card.*`), personal avatar (`assets/nanagokyuu-avatar.jpg`), and Lyraster brand marks (`assets/lyraster-*`) are not covered by the AGPL-3.0 code license and remain all rights reserved.
