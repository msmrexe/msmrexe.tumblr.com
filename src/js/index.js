/*
 * Main Theme JavaScript Entry Point
 * Bundled by esbuild -> dist/theme.min.js
 */

import './cursors.js';
import './vendor-bundle.js';
import { initPixelutionCore } from './pixelution-core.js';
import { initBootLoader } from './boot-loader.js';
import { initInternalLinks } from './internal-links.js';
import { initBackToTop } from './back-to-top.js';
import { initAvatarProtect } from './avatar-protect.js';
import { initCopyrightYear } from './copyright-year.js';
import { initMobileNav } from './mobile-nav.js';
import { initPinnedToggle } from './pinned-toggle.js';
import { initNoteCount } from './note-count.js';
import { initStatusModal } from './status-modal.js';
import { initMoodPlayer } from './mood-player.js';
import { initScrollbars } from './scrollbars.js';

document.addEventListener('DOMContentLoaded', () => {
    initBootLoader();
    initPixelutionCore();
    initInternalLinks();
    initBackToTop();
    initAvatarProtect();
    initCopyrightYear();
    initMobileNav();
    initPinnedToggle();
    initNoteCount();
    initStatusModal();
    initMoodPlayer();
    initScrollbars();
});
