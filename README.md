# msmrexe.tumblr.com

Modular, self-hosted theme assets and build pipeline for [msmrexe.tumblr.com](https://msmrexe.tumblr.com) / [me.maryamrezaee.me](https://me.maryamrezaee.me), based on **Pixelution Theme** by [yeoli-thm](https://yeolithm.com/) and revamped by Maryam Rezaee.

## Repository Structure

```text
├── _headers                     # Cloudflare Pages CORS & cache headers (copied to dist/_headers)
├── .node-version                # Pins Node 22 for Cloudflare Pages builds
├── build.mjs                    # Production esbuild script (minified CSS/JS + fonts + _headers -> dist/)
├── dev.mjs                      # Local watch + preview server for preview/
├── package.json                 # Build & dev dependencies (esbuild)
├── backup/                      # Untouched originals & downloaded vendor files
│   ├── original-theme-index.html
│   ├── original-theme-contact.html
│   └── vendor/
├── preview/                     # Gitignored local HTML snapshots for testing before pushing
│   ├── index.html
│   └── contact.html
└── src/
    ├── theme.html               # Lean Tumblr main theme HTML (paste into Tumblr Edit HTML)
    ├── contact.html             # Lean /contact custom page HTML (paste into Tumblr Custom Page)
    ├── fonts/                   # Self-hosted font binaries (.woff, .woff2, .eot)
    ├── vendor/                  # Self-hosted vendor CSS & JS with upstream credits
    ├── css/
    │   ├── index.css            # Entry point -> dist/theme.min.css
    │   ├── contact.css          # Entry point -> dist/contact.min.css
    │   ├── 00-fonts.css         # @font-face declarations + UIcons + Tooltipster CSS
    │   ├── 01-base.css          # Reset, background, scrollbar, typography, terminal bullets
    │   ├── 02-layout.css        # Container, sticky sidebar, avatar SVG, title, bio/menu, pagination
    │   ├── 03-posts.css         # Post cards, tabs, trails, NPF blocks, audio, notes, pinned collapse
    │   ├── 04-components.css    # status.exe, draggable modal & logs.bat, back-to-top, glitch boot loader
    │   ├── 05-contact.css       # /contact 2-column layout, pixel buttons, return-home button
    │   └── 06-responsive.css    # Tablet squish zone (901-1200px) & mobile layout (<= 900px)
    └── js/
        ├── index.js             # Entry point -> dist/theme.min.js
        ├── contact.js           # Entry point -> dist/contact.min.js
        ├── vendor-bundle.js     # Exposes jQuery 1.12.4 and loads Tooltipster + PXU Photoset
        ├── pixelution-core.js   # De-minified Pixelution core (tooltips, photosets, videos, audio, ring text)
        ├── cursors.js           # Random pixel cursor sets
        ├── boot-loader.js       # Glitch boot loader & lingering cursor cleanup
        ├── mobile-nav.js        # Mobile sticky #sb-infobox scroll & ghost height interpolation
        ├── pinned-toggle.js     # Pinned post minimize/expand tab + localStorage state
        ├── status-modal.js      # status.exe widget, Cloudflare Worker API & logs.bat timeline
        ├── note-count.js        # Live optimistic note count updates on like/unlike
        ├── mood-player.js       # Mood audio player with localStorage persistence (null-guarded)
        ├── back-to-top.js       # Back-to-top button visibility & smooth scroll
        ├── internal-links.js    # Forces same-hostname links to open in _self
        ├── avatar-protect.js    # Disables right-click context menu on avatars
        └── copyright-year.js    # Updates footer copyright year dynamically
```

## Local Development

1. Install dependencies (first time only):
   ```bash
   npm install
   ```
2. Start the esbuild watch + preview server:
   ```bash
   npm run dev
   ```
3. Open `http://127.0.0.1:8000/preview/` (home) or `http://127.0.0.1:8000/preview/contact.html` (contact). Editing any file in `src/css/` or `src/js/` rebuilds `dist/` automatically; refresh the browser to inspect changes.
4. Build production bundles manually:
   ```bash
   npm run build
   ```

## Credits

- **Pixelution Theme** — Created by [yeoli-thm](https://yeolithm.com/) ([original CSS/JS](https://github.com/echxn/yeolithm))
- **PXU Photoset Extended** — [Pixel Union](https://github.com/pixelunion/Extended-Tumblr-Photoset) (MIT License)
- **Tooltipster** — [Caleb Jacob and Louis Ameline](https://github.com/iamceege/tooltipster) (MIT License)
- **jQuery v1.12.4** — [jQuery Foundation](https://jquery.org/license) (MIT License)
- **UIcons Regular Rounded** — [Flaticon](https://www.flaticon.com/uicons)
- **Fonts** — Share Tech Mono, Ubuntu Mono, Source Sans Pro (via cdnfonts), PT Sans (via Google Fonts)
