/*
 * Dynamic Footer Copyright Year
 * -----------------------------
 * Keeps the footer copyright year current without document.write().
 *
 * Authored by Maryam Rezaee (https://maryamrezaee.me)
 */

export function initCopyrightYear() {
    const yearEl = document.getElementById('copyright-year');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }
}
