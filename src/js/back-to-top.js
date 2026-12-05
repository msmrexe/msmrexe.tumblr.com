/*
 * Back to Top Button
 * ------------------
 * Shows #back-to-top after scrolling 400px and smoothly scrolls to top on click.
 *
 * Authored by Maryam Rezaee (https://maryamrezaee.me)
 */

export function initBackToTop() {
    const bttButton = document.getElementById('back-to-top');
    if (!bttButton) return;

    const updateVisibility = () => {
        if (window.scrollY > 400) {
            bttButton.classList.add('is-visible');
        } else {
            bttButton.classList.remove('is-visible');
        }
    };

    window.addEventListener('scroll', updateVisibility, { passive: true });
    updateVisibility();

    bttButton.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}
