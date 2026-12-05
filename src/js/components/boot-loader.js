/*
 * Glitch Boot Loader Cleanup
 * --------------------------
 * Removes the boot overlay after its 1.6s wipe animation (+100ms buffer),
 * unlocks body scrolling, and removes the lingering cursor after 5s.
 *
 * Authored by Maryam Rezaee (https://maryamrezaee.me)
 */

export function initBootLoader() {
    setTimeout(() => {
        const loader = document.getElementById('glitch-loader');
        if (loader) loader.remove();
        document.documentElement.classList.remove('is-booting');
    }, 1700);

    setTimeout(() => {
        const cursor = document.getElementById('lingering-cursor');
        if (cursor) cursor.remove();
    }, 5000);
}
