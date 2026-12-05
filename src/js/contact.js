/*
 * Contact Page JavaScript Entry Point (/contact)
 * Bundled by esbuild -> dist/contact.min.js
 */

import './cursors.js';
import './vendor-bundle.js';
import { initPixelutionCore } from './pixelution-core.js';
import { initInternalLinks } from './internal-links.js';
import { initBackToTop } from './back-to-top.js';
import { initAvatarProtect } from './avatar-protect.js';
import { initCopyrightYear } from './copyright-year.js';
import { initMoodPlayer } from './mood-player.js';
import { initScrollbars } from './scrollbars.js';

document.addEventListener('DOMContentLoaded', () => {
    initPixelutionCore();
    initInternalLinks();
    initBackToTop();
    initAvatarProtect();
    initCopyrightYear();
    initMoodPlayer();
    initScrollbars();
});
