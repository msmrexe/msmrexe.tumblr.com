/*
 * Live Note Count Optimistic Update
 * ---------------------------------
 * Watches for .like_button class changes triggered by real user interaction
 * and updates the post's displayed note count immediately.
 *
 * Authored by Maryam Rezaee (https://maryamrezaee.me)
 */

export function initNoteCount() {
    ['mouseover', 'touchstart', 'focus'].forEach((eventType) => {
        document.addEventListener(
            eventType,
            (e) => {
                if (e.target.closest) {
                    const likeBtn = e.target.closest('.like_button');
                    if (likeBtn) likeBtn.dataset.userInteracted = 'true';
                }
            },
            { capture: true, passive: true }
        );
    });

    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.attributeName !== 'class') return;

            const target = mutation.target;
            if (!target.classList.contains('like_button')) return;
            if (target.dataset.userInteracted !== 'true') return;
            if (mutation.oldValue === null) return;

            const post = target.closest('.post');
            if (!post) return;

            const noteCountEl = post.querySelector('.nc_button a, .nc_button label');
            if (!noteCountEl) return;

            const hadLiked = mutation.oldValue.split(' ').includes('liked');
            const isLiked = target.classList.contains('liked');
            if (hadLiked === isLiked) return;

            const currentText = noteCountEl.innerText;
            const match = currentText.match(/[\d,]+/);
            const currentCount = match ? parseInt(match[0].replace(/,/g, ''), 10) : 0;
            const newCount = isLiked ? currentCount + 1 : Math.max(0, currentCount - 1);

            let newText;
            if (match) {
                newText = currentText.replace(match[0], newCount.toLocaleString());
                if (newCount === 1) {
                    newText = newText.replace('notes', 'note');
                } else if (!newText.includes('notes')) {
                    newText = newText.replace('note', 'notes');
                }
            } else {
                newText = newCount + (newCount === 1 ? ' note' : ' notes');
            }

            noteCountEl.innerText = newText;
        });
    });

    observer.observe(document.body, {
        attributes: true,
        attributeOldValue: true,
        attributeFilter: ['class'],
        subtree: true,
    });
}
