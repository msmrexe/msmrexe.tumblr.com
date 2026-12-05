/*
 * Internal Links Fix
 * ------------------
 * Forces same-hostname links to open in the same tab (_self) instead of new tabs.
 *
 * Authored by Maryam Rezaee (https://maryamrezaee.me)
 */

export function initInternalLinks() {
    document.querySelectorAll('a').forEach((link) => {
        if (link.hostname === window.location.hostname) {
            link.removeAttribute('target');
            link.target = '_self';
        }
    });
}
