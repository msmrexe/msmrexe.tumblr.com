/*
 * Mobile Sticky Navigation Bar (Spatial Buffer)
 * ---------------------------------------------
 * Fixes #sb-infobox to the top of the viewport when scrolled past on mobile,
 * using a ghost placeholder and requestAnimationFrame height interpolation
 * to prevent layout jumps on unstick.
 *
 * Authored by Maryam Rezaee (https://maryamrezaee.me)
 */

export function initMobileNav() {
    const infobox = document.getElementById('sb-infobox');
    if (!infobox) return;

    const menuToggle = document.getElementById('menutoggle');
    const toggleIcon = infobox.querySelector('.menu_button i:last-child');

    const ghost = document.createElement('div');
    ghost.style.display = 'none';
    infobox.parentNode.insertBefore(ghost, infobox.nextSibling);

    let rafId = null;

    function resetInfoboxStyles() {
        infobox.style.removeProperty('transition');
        infobox.style.removeProperty('height');
        infobox.style.removeProperty('margin-bottom');
        infobox.style.removeProperty('overflow');
    }

    function resetGhostStyles() {
        ghost.style.display = 'none';
        ghost.style.removeProperty('height');
        ghost.style.removeProperty('margin-top');
        ghost.style.removeProperty('margin-bottom');
        ghost.style.removeProperty('overflow');
    }

    window.addEventListener('scroll', () => {
        if (window.innerWidth > 900) {
            infobox.classList.remove('is-scrolled');
            ghost.style.display = 'none';
            if (toggleIcon) toggleIcon.className = 'fi fi-rr-user';
            resetInfoboxStyles();
            return;
        }

        const activeElement = infobox.classList.contains('is-scrolled') ? ghost : infobox;
        const rect = activeElement.getBoundingClientRect();

        if (rect.top <= 15) {
            if (!infobox.classList.contains('is-scrolled')) {
                const computedStyle = window.getComputedStyle(infobox);
                ghost.style.height = infobox.offsetHeight + 'px';
                ghost.style.width = infobox.offsetWidth + 'px';
                ghost.style.order = computedStyle.order;
                ghost.style.marginBottom = computedStyle.marginBottom;
                ghost.style.marginTop = computedStyle.marginTop;
                ghost.style.display = 'block';

                if (menuToggle) menuToggle.checked = false;
                if (toggleIcon) toggleIcon.className = 'fi fi-rr-cross';

                if (rafId) cancelAnimationFrame(rafId);
                resetInfoboxStyles();
                infobox.classList.add('is-scrolled');
            }
        } else if (infobox.classList.contains('is-scrolled')) {
            const startTotalHeight = ghost.offsetHeight;

            // Measure exact target height offscreen without transitions
            const clone = infobox.cloneNode(true);
            clone.style.setProperty('position', 'absolute', 'important');
            clone.style.setProperty('visibility', 'hidden', 'important');
            clone.style.setProperty('width', ghost.offsetWidth + 'px', 'important');
            clone.style.setProperty('transition', 'none', 'important');
            clone.classList.remove('is-scrolled');

            const cloneDesc = clone.querySelector('#desc');
            const cloneMenu = clone.querySelector('#menu');
            if (cloneDesc) cloneDesc.style.setProperty('transition', 'none', 'important');
            if (cloneMenu) cloneMenu.style.setProperty('transition', 'none', 'important');

            const realToggle = infobox.querySelector('#menutoggle');
            const cloneToggle = clone.querySelector('#menutoggle');
            if (realToggle && cloneToggle) cloneToggle.checked = realToggle.checked;

            document.body.appendChild(clone);
            const endTotalHeight = clone.offsetHeight;
            document.body.removeChild(clone);

            resetInfoboxStyles();
            infobox.classList.remove('is-scrolled');
            if (toggleIcon) toggleIcon.className = 'fi fi-rr-user';

            ghost.style.marginTop = '0px';
            ghost.style.marginBottom = '0px';
            ghost.style.overflow = 'hidden';
            ghost.style.removeProperty('transition');

            if (rafId) cancelAnimationFrame(rafId);

            const duration = 350;
            const startTime = performance.now();

            function updateHeight(currentTime) {
                let progress = (currentTime - startTime) / duration;
                if (progress > 1) progress = 1;

                const easeProgress = 1 - Math.pow(1 - progress, 3);
                const currentTargetTotal = startTotalHeight + (endTotalHeight - startTotalHeight) * easeProgress;
                const ghostHeight = Math.max(0, currentTargetTotal - infobox.offsetHeight);

                ghost.style.height = ghostHeight + 'px';

                if (progress < 1) {
                    rafId = requestAnimationFrame(updateHeight);
                } else {
                    resetGhostStyles();
                    rafId = null;
                }
            }

            rafId = requestAnimationFrame(updateHeight);
        }
    });
}
