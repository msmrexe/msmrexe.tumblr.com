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
    │   ├── index.css                    # Entry point -> dist/theme.min.css
    │   ├── contact.css                  # Entry point -> dist/contact.min.css
    │   ├── base/
    │   │   ├── fonts.css                # @font-face declarations + UIcons + Tooltipster CSS
    │   │   ├── base.css                 # Reset, background, typography, terminal bullets
    │   │   └── scrollbars.css           # Custom scrollbar styling
    │   ├── layout/
    │   │   ├── layout.css               # Container, sticky sidebar, avatar SVG, title, bio/menu, pagination
    │   │   ├── posts.css                # Post cards, tabs, trails, NPF blocks, audio, notes, pinned collapse
    │   │   └── responsive.css           # Tablet squish zone (901-1200px) & mobile layout (<= 900px)
    │   ├── components/
    │   │   ├── status-widget.css        # status.exe sidebar widget
    │   │   ├── status-modal.css         # Draggable status modal & logs.bat timeline
    │   │   ├── back-to-top.css          # Back-to-top button
    │   │   ├── boot-loader.css          # Glitch boot loader & lingering cursor
    │   │   └── message-helpers.css      # Custom message page text & icon helpers
    │   └── pages/
    │       └── contact.css              # /contact 2-column layout, pixel buttons, return-home button
    └── js/
        ├── index.js                     # Entry point -> dist/theme.min.js
        ├── contact.js                   # Entry point -> dist/contact.min.js
        ├── core/
        │   ├── vendor-bundle.js         # Exposes jQuery 1.12.4 and loads Tooltipster + PXU Photoset
        │   └── pixelution-core.js       # De-minified Pixelution core (tooltips, photosets, videos, audio, ring text)
        ├── components/
        │   ├── back-to-top.js           # Back-to-top button visibility & smooth scroll
        │   ├── boot-loader.js           # Glitch boot loader & lingering cursor cleanup
        │   ├── mobile-nav.js            # Mobile sticky #sb-infobox scroll & ghost height interpolation
        │   ├── mood-player.js           # Mood audio player with localStorage persistence (null-guarded)
        │   ├── note-count.js            # Live optimistic note count updates on like/unlike
        │   ├── pinned-toggle.js         # Pinned post minimize/expand tab + localStorage state
        │   └── status-modal.js          # status.exe widget, Cloudflare Worker API & logs.bat timeline
        ├── utils/
        │   ├── avatar-protect.js        # Disables right-click context menu on avatars
        │   ├── copyright-year.js        # Updates footer copyright year dynamically
        │   ├── cursors.js               # Random pixel cursor sets
        │   ├── internal-links.js        # Forces same-hostname links to open in _self
        │   └── scrollbars.js            # Custom scrollbar initialization
        └── shims/
            ├── jquery.js                # esbuild shim for global jQuery
            └── tooltipster.js           # esbuild shim for Tooltipster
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
