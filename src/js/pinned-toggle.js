/*
 * Pinned Post Minimize / Expand Tab Toggle
 * ---------------------------------------
 * Adds a minimize/expand tab to the pinned post and persists state in localStorage.
 *
 * Authored by Maryam Rezaee (https://maryamrezaee.me)
 */

export function initPinnedToggle() {
    const pinnedLabel = document.querySelector('.attr-pinned');
    if (!pinnedLabel) return;

    const pinnedPost = pinnedLabel.closest('article.post');
    if (!pinnedPost) return;

    const tabWrapper = pinnedPost.querySelector('.tbutton-wrapper');
    if (!tabWrapper) return;

    const toggleTab = document.createElement('label');
    toggleTab.className = 'pinned-toggle-tab';
    tabWrapper.insertBefore(toggleTab, tabWrapper.firstChild);

    let isCollapsed = localStorage.getItem('tmblr_pinned_collapsed') === 'true';

    function updatePinnedState() {
        if (isCollapsed) {
            pinnedPost.classList.add('is-minimized');
            toggleTab.innerHTML = '<span><i class="fi fi-rr-plus"></i> expand</span>';
        } else {
            pinnedPost.classList.remove('is-minimized');
            toggleTab.innerHTML = '<span><i class="fi fi-rr-minus"></i> minimise</span>';
        }
    }

    updatePinnedState();

    toggleTab.addEventListener('click', () => {
        isCollapsed = !isCollapsed;
        localStorage.setItem('tmblr_pinned_collapsed', String(isCollapsed));
        updatePinnedState();
    });
}
