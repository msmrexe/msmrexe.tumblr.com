/*
 * Main Theme JavaScript Entry Point
 * Bundled by esbuild -> dist/theme.min.js
 */

import './utils/cursors.js';
import './core/vendor-bundle.js';
import { initPixelutionCore } from './core/pixelution-core.js';
import { initBootLoader } from './components/boot-loader.js';
import { initInternalLinks } from './utils/internal-links.js';
import { initBackToTop } from './components/back-to-top.js';
import { initAvatarProtect } from './utils/avatar-protect.js';
import { initCopyrightYear } from './utils/copyright-year.js';
import { initMobileNav } from './components/mobile-nav.js';
import { initPinnedToggle } from './components/pinned-toggle.js';
import { initNoteCount } from './components/note-count.js';
import { initStatusModal } from './components/status-modal.js';
import { initMoodPlayer } from './components/mood-player.js';
import { initScrollbars } from './utils/scrollbars.js';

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
