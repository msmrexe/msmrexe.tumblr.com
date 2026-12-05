/*
 * Contact Page JavaScript Entry Point (/contact)
 * Bundled by esbuild -> dist/contact.min.js
 */

import './utils/cursors.js';
import './core/vendor-bundle.js';
import { initPixelutionCore } from './core/pixelution-core.js';
import { initInternalLinks } from './utils/internal-links.js';
import { initBackToTop } from './components/back-to-top.js';
import { initAvatarProtect } from './utils/avatar-protect.js';
import { initCopyrightYear } from './utils/copyright-year.js';
import { initMoodPlayer } from './components/mood-player.js';
import { initScrollbars } from './utils/scrollbars.js';

document.addEventListener('DOMContentLoaded', () => {
    initPixelutionCore();
    initInternalLinks();
    initBackToTop();
    initAvatarProtect();
    initCopyrightYear();
    initMoodPlayer();
    initScrollbars();
});
