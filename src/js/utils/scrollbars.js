/*
 * Interactive Scrollbar State & Cross-Device Page Scrollbar Controller
 * --------------------------------------------------------------------
 * 1. Toggles lightweight state classes (.is-scrolling, .is-sb-touch, .is-sb-edge)
 *    on the root <html> element and scrollable containers so CSS @property tokens
 *    animate smoothly on scroll movement, touch gestures, and edge proximity.
 * 2. Mounts a custom DOM full-page pixel scrollbar (#page-scrollbar) so the root
 *    scrollbar appears consistently on Android, iOS, Firefox, and desktop browsers,
 *    with configurable right-edge clearance and post-boot reveal.
 *
 * Authored by Maryam Rezaee (https://maryamrezaee.me)
 */

const SCROLL_IDLE_MS = 700;
const TOUCH_IDLE_MS = 650;
const EDGE_PROXIMITY_PX = 44;
const PAGE_THUMB_MIN_PX = 28;

function isScrollableElement(el) {
    if (!el || el === document.documentElement || el === document.body) return false;
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    const overflowX = style.overflowX;
    const canScrollY = (overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight;
    const canScrollX = (overflowX === 'auto' || overflowX === 'scroll') && el.scrollWidth > el.clientWidth;
    return canScrollY || canScrollX;
}

function findScrollableAncestor(startNode) {
    let current = startNode instanceof Element ? startNode : null;
    while (current && current !== document.body && current !== document.documentElement) {
        if (isScrollableElement(current)) return current;
        current = current.parentElement;
    }
    return document.documentElement;
}

function mountPageScrollbar(root, pulseClass, scrollTimers) {
    if (!document.body || document.getElementById('page-scrollbar')) return;

    const container = document.createElement('div');
    container.id = 'page-scrollbar';
    container.setAttribute('aria-hidden', 'true');

    const track = document.createElement('div');
    track.className = 'page-scrollbar-track';

    const thumb = document.createElement('div');
    thumb.className = 'page-scrollbar-thumb';

    track.appendChild(thumb);
    container.appendChild(track);
    document.body.appendChild(container);

    let rafId = null;
    let dragState = null;

    function getMetrics() {
        const scrollHeight = root.scrollHeight;
        const clientHeight = root.clientHeight;
        const maxScroll = Math.max(0, scrollHeight - clientHeight);
        const trackHeight = track.clientHeight;
        const thumbHeight =
            trackHeight > 0 && scrollHeight > 0
                ? Math.max(PAGE_THUMB_MIN_PX, Math.min(trackHeight, Math.round((clientHeight / scrollHeight) * trackHeight)))
                : 0;
        const maxThumbTop = Math.max(0, trackHeight - thumbHeight);
        return { scrollHeight, clientHeight, maxScroll, trackHeight, thumbHeight, maxThumbTop };
    }

    function updateThumb() {
        rafId = null;
        if (root.classList.contains('is-booting')) return;

        const metrics = getMetrics();
        if (metrics.maxScroll <= 1) {
            container.classList.add('is-hidden');
            return;
        }

        container.classList.remove('is-hidden');
        if (metrics.trackHeight <= 0) return;

        const scrollTop = window.scrollY || root.scrollTop || 0;
        const progress = Math.min(1, Math.max(0, scrollTop / metrics.maxScroll));
        const thumbTop = Math.round(progress * metrics.maxThumbTop);

        thumb.style.height = metrics.thumbHeight + 'px';
        thumb.style.transform = 'translate3d(0, ' + thumbTop + 'px, 0)';
    }

    function scheduleUpdate() {
        if (rafId !== null) return;
        rafId = requestAnimationFrame(updateThumb);
    }

    function scrollToPointerY(clientY) {
        if (!dragState) return;
        const trackRect = track.getBoundingClientRect();
        const metrics = getMetrics();
        if (metrics.maxScroll <= 0 || metrics.maxThumbTop <= 0) return;

        const desiredTop = clientY - trackRect.top - dragState.offsetY;
        const clampedTop = Math.max(0, Math.min(metrics.maxThumbTop, desiredTop));
        const ratio = clampedTop / metrics.maxThumbTop;

        window.scrollTo(0, ratio * metrics.maxScroll);
        pulseClass(root, 'is-scrolling', scrollTimers, SCROLL_IDLE_MS);
        scheduleUpdate();
    }

    function stopDragging(e) {
        if (!dragState) return;
        if (e && e.pointerId !== undefined && e.pointerId !== dragState.pointerId) return;
        dragState = null;
        container.classList.remove('is-dragging');
        root.classList.remove('is-sb-dragging');
    }

    container.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (root.classList.contains('is-booting')) return;

        const metrics = getMetrics();
        if (metrics.maxScroll <= 0 || metrics.maxThumbTop <= 0) return;

        e.preventDefault();

        const thumbRect = thumb.getBoundingClientRect();
        const hitPad = e.pointerType === 'touch' ? 6 : 0;
        const onThumb = e.clientY >= thumbRect.top - hitPad && e.clientY <= thumbRect.bottom + hitPad;
        const offsetY = onThumb ? e.clientY - thumbRect.top : metrics.thumbHeight / 2;

        dragState = { pointerId: e.pointerId, offsetY };
        container.classList.add('is-dragging');
        root.classList.add('is-sb-dragging');

        if (container.setPointerCapture) {
            try {
                container.setPointerCapture(e.pointerId);
            } catch (_) {
                // Ignore if pointer capture is unsupported in this browser
            }
        }

        scrollToPointerY(e.clientY);
    });

    window.addEventListener('pointermove', (e) => {
        if (!dragState || e.pointerId !== dragState.pointerId) return;
        scrollToPointerY(e.clientY);
    });

    window.addEventListener('pointerup', stopDragging);
    window.addEventListener('pointercancel', stopDragging);

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('load', scheduleUpdate, { passive: true });

    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', scheduleUpdate, { passive: true });
    }

    if (typeof ResizeObserver === 'function') {
        const ro = new ResizeObserver(scheduleUpdate);
        ro.observe(root);
        ro.observe(document.body);
    }

    if (typeof MutationObserver === 'function') {
        let wasBooting = root.classList.contains('is-booting');
        const mo = new MutationObserver(() => {
            const isBooting = root.classList.contains('is-booting');
            if (wasBooting && !isBooting) {
                wasBooting = false;
                updateThumb();
            } else {
                wasBooting = isBooting;
            }
        });
        mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    }

    updateThumb();
}

export function initScrollbars() {
    const root = document.documentElement;
    if (root.getAttribute('data-custom-scrollbar') !== 'true') return;

    const scrollTimers = new WeakMap();
    const touchTimers = new WeakMap();
    let activeTouchTarget = null;

    function pulseClass(el, className, timerMap, delayMs) {
        if (!el || !el.classList) return;
        el.classList.add(className);
        const prev = timerMap.get(el);
        if (prev) clearTimeout(prev);
        timerMap.set(
            el,
            setTimeout(() => {
                el.classList.remove(className);
                timerMap.delete(el);
            }, delayMs)
        );
    }

    mountPageScrollbar(root, pulseClass, scrollTimers);

    // 1. Page & container scroll movement
    window.addEventListener(
        'scroll',
        () => {
            pulseClass(root, 'is-scrolling', scrollTimers, SCROLL_IDLE_MS);
        },
        { passive: true }
    );

    document.addEventListener(
        'scroll',
        (e) => {
            const target = e.target;
            if (target === document || target === root || target === document.body) {
                pulseClass(root, 'is-scrolling', scrollTimers, SCROLL_IDLE_MS);
            } else if (target instanceof Element) {
                pulseClass(target, 'is-scrolling', scrollTimers, SCROLL_IDLE_MS);
            }
        },
        { passive: true, capture: true }
    );

    // 2. Touch interaction feedback
    document.addEventListener(
        'touchstart',
        (e) => {
            activeTouchTarget = findScrollableAncestor(e.target);
            const prev = touchTimers.get(activeTouchTarget);
            if (prev) {
                clearTimeout(prev);
                touchTimers.delete(activeTouchTarget);
            }
            activeTouchTarget.classList.add('is-sb-touch');
        },
        { passive: true }
    );

    document.addEventListener(
        'touchmove',
        () => {
            if (activeTouchTarget) {
                activeTouchTarget.classList.add('is-sb-touch');
            }
        },
        { passive: true }
    );

    const endTouch = () => {
        if (!activeTouchTarget) return;
        const target = activeTouchTarget;
        activeTouchTarget = null;
        pulseClass(target, 'is-sb-touch', touchTimers, TOUCH_IDLE_MS);
    };

    document.addEventListener('touchend', endTouch, { passive: true });
    document.addEventListener('touchcancel', endTouch, { passive: true });

    // 3. Desktop pointer edge proximity for root page scrollbar
    document.addEventListener(
        'pointermove',
        (e) => {
            if (e.pointerType === 'touch') return;
            const nearRight = window.innerWidth - e.clientX <= EDGE_PROXIMITY_PX;
            const nearBottom = window.innerHeight - e.clientY <= EDGE_PROXIMITY_PX;
            if (nearRight || nearBottom) {
                root.classList.add('is-sb-edge');
            } else {
                root.classList.remove('is-sb-edge');
            }
        },
        { passive: true }
    );

    document.addEventListener(
        'mouseleave',
        () => {
            root.classList.remove('is-sb-edge');
        },
        { passive: true }
    );
}
