/*
 * Interactive Scrollbar State Controller
 * --------------------------------------
 * Toggles lightweight state classes (.is-scrolling, .is-sb-touch, .is-sb-edge)
 * on the root <html> element and scrollable containers so CSS @property tokens
 * can animate smoothly on scroll movement, touch gestures, and edge proximity.
 *
 * Authored by Maryam Rezaee (https://maryamrezaee.me)
 */

const SCROLL_IDLE_MS = 700;
const TOUCH_IDLE_MS = 650;
const EDGE_PROXIMITY_PX = 44;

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
