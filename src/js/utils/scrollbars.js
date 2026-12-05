/*
 * Interactive Scrollbar State & Cross-Device Page Scrollbar Controller
 * --------------------------------------------------------------------
 * 1. Toggles lightweight state classes (.is-scrolling, .is-sb-touch) on the root
 *    <html> element and scrollable containers for unified idle/active feedback.
 * 2. Mounts a custom DOM full-page pixel scrollbar (#page-scrollbar) so the root
 *    scrollbar appears consistently on Android, iOS, Firefox, and desktop browsers,
 *    with smooth track-click sliding, 1:1 thumb dragging, and post-boot reveal.
 *
 * Authored by Maryam Rezaee (https://maryamrezaee.me)
 */

const SCROLL_IDLE_MS = 700;
const TOUCH_IDLE_MS = 650;
const PAGE_THUMB_MIN_PX = 28;
const TRACK_SLIDE_MIN_MS = 420;
const TRACK_SLIDE_MAX_MS = 700;
const DRAG_THRESHOLD_PX = 3;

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
    let slideRafId = null;
    let dragState = null;
    let lastThumbHeight = -1;
    let lastThumbTop = -1;
    let lastHidden = null;

    const prefersReducedMotion =
        typeof window.matchMedia === 'function'
            ? window.matchMedia('(prefers-reduced-motion: reduce)')
            : null;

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

    function applyThumbGeometry(thumbHeight, thumbTop) {
        if (thumbHeight !== lastThumbHeight) {
            lastThumbHeight = thumbHeight;
            thumb.style.height = thumbHeight + 'px';
        }
        if (thumbTop !== lastThumbTop) {
            lastThumbTop = thumbTop;
            thumb.style.transform = 'translate3d(0, ' + thumbTop + 'px, 0)';
        }
    }

    function updateThumb() {
        rafId = null;
        if (root.classList.contains('is-booting')) return;

        const metrics = getMetrics();
        const shouldHide = metrics.maxScroll <= 1;
        if (shouldHide !== lastHidden) {
            lastHidden = shouldHide;
            container.classList.toggle('is-hidden', shouldHide);
        }
        if (shouldHide || metrics.trackHeight <= 0) return;

        const scrollTop = window.scrollY || root.scrollTop || 0;
        const progress = Math.min(1, Math.max(0, scrollTop / metrics.maxScroll));
        const thumbTop = Math.round(progress * metrics.maxThumbTop);

        applyThumbGeometry(metrics.thumbHeight, thumbTop);
    }

    function scheduleUpdate() {
        if (rafId !== null) return;
        rafId = requestAnimationFrame(updateThumb);
    }

    function cancelSlide() {
        if (slideRafId !== null) {
            cancelAnimationFrame(slideRafId);
            slideRafId = null;
        }
    }

    function getTargetScrollY(clientY, offsetY, metrics, trackTop) {
        const desiredTop = clientY - trackTop - offsetY;
        const clampedTop = Math.max(0, Math.min(metrics.maxThumbTop, desiredTop));
        const ratio = clampedTop / metrics.maxThumbTop;
        return ratio * metrics.maxScroll;
    }

    function animateScrollTo(targetY) {
        cancelSlide();
        const startY = window.scrollY || root.scrollTop || 0;
        const deltaY = targetY - startY;

        if (Math.abs(deltaY) < 1 || (prefersReducedMotion && prefersReducedMotion.matches)) {
            window.scrollTo(0, targetY);
            pulseClass(root, 'is-scrolling', scrollTimers, SCROLL_IDLE_MS);
            scheduleUpdate();
            return;
        }

        const duration = Math.min(
            TRACK_SLIDE_MAX_MS,
            Math.max(TRACK_SLIDE_MIN_MS, Math.round(Math.abs(deltaY) * 0.25))
        );
        const startTime = performance.now();

        function step(now) {
            const elapsed = now - startTime;
            const t = Math.min(1, elapsed / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            const currentY = startY + deltaY * eased;

            window.scrollTo(0, currentY);
            pulseClass(root, 'is-scrolling', scrollTimers, SCROLL_IDLE_MS);

            const metrics = getMetrics();
            if (metrics.maxScroll > 0 && metrics.trackHeight > 0) {
                const progress = Math.min(1, Math.max(0, currentY / metrics.maxScroll));
                const rawTop = progress * metrics.maxThumbTop;
                const thumbTop = t < 1 ? Math.round(rawTop * 2) / 2 : Math.round(rawTop);
                applyThumbGeometry(metrics.thumbHeight, thumbTop);
            }

            if (t < 1) {
                slideRafId = requestAnimationFrame(step);
            } else {
                slideRafId = null;
            }
        }

        slideRafId = requestAnimationFrame(step);
    }

    function scrollToPointerY(clientY) {
        if (!dragState) return;
        const trackRect = track.getBoundingClientRect();
        const metrics = getMetrics();
        if (metrics.maxScroll <= 0 || metrics.maxThumbTop <= 0) return;

        const targetY = getTargetScrollY(clientY, dragState.offsetY, metrics, trackRect.top);
        window.scrollTo(0, targetY);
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

        dragState = {
            pointerId: e.pointerId,
            offsetY,
            startClientY: e.clientY,
            dragging: onThumb,
        };
        container.classList.add('is-dragging');
        root.classList.add('is-sb-dragging');

        if (container.setPointerCapture) {
            try {
                container.setPointerCapture(e.pointerId);
            } catch (_) {
                // Ignore if pointer capture is unsupported in this browser
            }
        }

        if (onThumb) {
            cancelSlide();
            scrollToPointerY(e.clientY);
        } else {
            const trackRect = track.getBoundingClientRect();
            const targetY = getTargetScrollY(e.clientY, offsetY, metrics, trackRect.top);
            animateScrollTo(targetY);
        }
    });

    window.addEventListener('pointermove', (e) => {
        if (!dragState || e.pointerId !== dragState.pointerId) return;
        if (!dragState.dragging) {
            if (Math.abs(e.clientY - dragState.startClientY) < DRAG_THRESHOLD_PX) return;
            dragState.dragging = true;
            cancelSlide();
        }
        scrollToPointerY(e.clientY);
    });

    window.addEventListener('pointerup', stopDragging);
    window.addEventListener('pointercancel', stopDragging);

    window.addEventListener('wheel', cancelSlide, { passive: true });
    window.addEventListener('touchstart', cancelSlide, { passive: true });
    window.addEventListener('keydown', (e) => {
        if (
            e.key === 'ArrowUp' ||
            e.key === 'ArrowDown' ||
            e.key === 'PageUp' ||
            e.key === 'PageDown' ||
            e.key === 'Home' ||
            e.key === 'End' ||
            e.key === ' '
        ) {
            cancelSlide();
        }
    });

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
}
