# Assets & Brand License

This repository separates **original source code**, **third-party vendored code**, and **non-code brand/character/creative assets**.

## 1. Source Code — GNU AGPL-3.0

All original source code in this repository (`index.html`, `styles.css`, `script.js`, `i18n.js`, `hero-astrolabe.js`, `orbit3d.js`, `orbit-postfx.js`) is licensed under the [GNU Affero General Public License v3.0 (AGPL-3.0)](LICENSE).

## 2. Third-Party Vendored Code — MIT License

- `assets/vendor/three.module.min.js` (Three.js `r170`) remains under its original **MIT License**. See [assets/vendor/THREE-LICENSE.txt](assets/vendor/THREE-LICENSE.txt).

## 3. Non-Code Brand, Character & Creative Assets — All Rights Reserved

The following files and embedded brand elements are **not** covered by the AGPL-3.0 code license and remain **All Rights Reserved** by Lyraster / Nanagokyuu (and their respective original illustrators where applicable):

- Brand logos, marks, and social cards: `assets/lyraster-logo.svg`, `assets/lyraster-mark.svg`, `assets/lyraster-social.jpg`, and the inline Lyraster SVG logo/wordmark paths in `index.html`
- Character and project artwork: `assets/mllenoir-card.jpg`, `assets/mllenoir-card.webp`
- Personal avatar: `assets/nanagokyuu-avatar.jpg`
- Site icons derived from Lyraster marks: `favicon.ico`, `apple-touch-icon.png`, `assets/apple-touch-icon.png`, `assets/favicon-*.png`
- Brand names, etymology/character narratives, and original copy (`Lyraster`, `Mlle Noir / Marie-Éléonore`, `Nanagokyuu`)

You may not redistribute, reuse, modify, or host these visual assets or imply official affiliation with Lyraster without explicit prior written permission.

## 4. Requirements for Forks & Public Deployments

If you fork this repository or reuse the AGPL-3.0 source code for your own site, you must:

1. Comply with the terms of the [GNU AGPL-3.0](LICENSE) (including making modified source code publicly available) and retain the Three.js MIT license notice if keeping Three.js.
2. Remove and replace all All-Rights-Reserved assets listed in Section 3 (brand marks, inline SVG wordmark, character artwork, avatar, favicons, and brand copy).
3. Update site-specific metadata and identifiers:
   - `<link rel="canonical">`, Open Graph (`og:url`, `og:image`, `og:title`, `og:description`)
   - Cross-subdomain cookie domain (`.lyraster.com`) in `index.html`, `script.js`, and `i18n.js`
   - Contact email, project links, and founder profile URLs

## Contact

For permission inquiries regarding brand or visual assets, please contact: `contact@lyraster.com` (or `nanagokyuu@lyraster.com`).

---

## 简体中文说明

本仓库对**原创源代码**、**第三方依赖**与**品牌/角色美术资产**实行分层授权：

- **原创源代码**：采用 [GNU AGPL-3.0](LICENSE) 开源许可。
- **第三方依赖**：`assets/vendor/three.module.min.js`（Three.js `r170`）遵循其原始 **MIT 许可协议**（完整许可见 [assets/vendor/THREE-LICENSE.txt](assets/vendor/THREE-LICENSE.txt)）。
- **品牌、角色与美术资产**（Lyraster 标志与内联矢量路径、社交图、`assets/mllenoir-card.*`、`assets/nanagokyuu-avatar.jpg`、各类站点图标以及厂牌/角色设定文案）：**保留所有权利（All Rights Reserved）**，不包含在 AGPL-3.0 授权范围内，未经书面许可不得复用、再分发或冒用厂牌名义。
- 如基于本仓库源码进行 Fork 或二次部署，请遵循 AGPL-3.0 与 MIT 条款，并务必替换上述所有品牌与美术资产、站点 URL、联系方式及 `.lyraster.com` 域名 Cookie 配置。
- 资产与品牌授权咨询请联系：`contact@lyraster.com`（或 `nanagokyuu@lyraster.com`）。
