/*
 * Avatar Interaction Protection
 * -----------------------------
 * Disables the right-click context menu on sidebar and post avatar images.
 *
 * Authored by Maryam Rezaee (https://maryamrezaee.me)
 */

export function initAvatarProtect() {
    document
        .querySelectorAll('#sb-image a.sbimage img, .attr-author-portrait img, .answer-author-portrait img')
        .forEach((img) => {
            img.addEventListener('contextmenu', (e) => e.preventDefault());
        });
}
