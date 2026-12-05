/*
 * Random Pixel Cursor Sets
 * ------------------------
 * Picks a random pixel cursor sprite pair (default + hover) on load
 * and injects it into <head>.
 *
 * Authored by Maryam Rezaee (https://maryamrezaee.me)
 */

(function initRandomCursors() {
    const cursorSets = [
        // SET 1
        {
            bodyFallback: "url('https://64.media.tumblr.com/434b3c0c8e55d1222ef303f1bf46e967/c422d903476db0de-45/s75x75_c1/492505137d8bdc8df7040d387f3383c9ace69ee2.pnj')",
            bodyHiRes: "url('https://64.media.tumblr.com/1d631bea3b58eec6c225a9b0c965a937/c422d903476db0de-2a/s250x400/94c3f40748a3fcb01427c7f7c4503609752da9e8.pnj')",
            hoverFallback: "url('https://64.media.tumblr.com/4ccb4bf48432aed704db439ebfe8f9b7/c422d903476db0de-a7/s75x75_c1/db4fe384cf1a1db77c7bb4ebdb9b99966ea82614.pnj')",
            hoverHiRes: "url('https://64.media.tumblr.com/236fa3e8e7fff8738c140b56d63a119c/c422d903476db0de-cb/s250x400/9399046a3253bb3f68e4549f2f37a0cabf5c2af1.pnj')",
            scale: '4x',
        },
        // SET 2
        {
            bodyFallback: "url('https://64.media.tumblr.com/b1d81668e737024b72b730f0732e7b8b/c422d903476db0de-dd/s75x75_c1/13e7501de1da321bc194bd724a03738e727720df.pnj')",
            bodyHiRes: "url('https://64.media.tumblr.com/596fc63d990b1eeccf0160c2a8f519a7/c422d903476db0de-bb/s100x200/cc62bdbc299463ca0500122783f45d158757ea11.pnj')",
            hoverFallback: "url('https://64.media.tumblr.com/912d580e3d3f6cd4a29e525d5cb4e564/c422d903476db0de-b8/s75x75_c1/70072b2d2f9c826dd3842edb8abdd2f3a36bbacf.pnj')",
            hoverHiRes: "url('https://64.media.tumblr.com/931d218a269ba25746120889283c3304/c422d903476db0de-17/s250x400/aac6e468c1298c93360eaeb8d108fd53aca02b31.pnj')",
            scale: '4x',
        },
        // SET 3
        {
            bodyFallback: "url('https://64.media.tumblr.com/361f43bb60ab651f95192d3ea4c1a6f7/c422d903476db0de-5a/s75x75_c1/449d74d5751dd98a347ff4118875841c4d20881d.pnj')",
            bodyHiRes: "url('https://64.media.tumblr.com/959efc24368689bd1e440b9ca665993e/c422d903476db0de-ad/s250x400/e982a4d9903c030c691c9a3a3f99a2282c648a54.pnj')",
            hoverFallback: "url('https://64.media.tumblr.com/f6400017fa37fa6300fc3a08cadce923/c422d903476db0de-3b/s75x75_c1/247356ebe2d09b693c74edb6994faa40cb63c244.pnj')",
            hoverHiRes: "url('https://64.media.tumblr.com/ac76ef3960588727ce270f2a3caa1572/c422d903476db0de-72/s250x400/81d13631a7be776aa3b2e383f91293fb464924e7.pnj')",
            scale: '4x',
        },
        // SET 4
        {
            bodyFallback: "url('https://64.media.tumblr.com/246c3c5dac9a97bc99009f31f3738889/c422d903476db0de-d8/s75x75_c1/b21308c8d6dc0be51265f6a241323d1839b3b14e.pnj')",
            bodyHiRes: "url('https://64.media.tumblr.com/f5cc4698170126f3b2137c44597112fd/c422d903476db0de-f6/s250x400/fba5c60d214963ad5b79a655b303146920689a15.pnj')",
            hoverFallback: "url('https://64.media.tumblr.com/f4cc5a4a0b5c9f946528c7283aa1cc12/c422d903476db0de-ee/s75x75_c1/d62b2349a084e012f78145a1fa13b90f626cbb3d.pnj')",
            hoverHiRes: "url('https://64.media.tumblr.com/229ac0782b14e41f84e1fd864a5b524e/c422d903476db0de-47/s250x400/55a11567269c2436c88b9e192b32dee0238c6ae8.pnj')",
            scale: '4x',
        },
        // SET 5
        {
            bodyFallback: "url('https://64.media.tumblr.com/e394d764a42b934c3132b71ef2d427e3/c422d903476db0de-0e/s75x75_c1/cb0d3f28d7d1b8a2f3f0470aac935961f8663bb3.pnj')",
            bodyHiRes: "url('https://64.media.tumblr.com/8abb03020540ead35454fdd1120c68b8/c422d903476db0de-41/s250x400/9370a1748159c5b8e14534b8cacae4b93bf08dac.pnj')",
            hoverFallback: "url('https://64.media.tumblr.com/352fdc912fe52ea7cbb4f010b4b568d2/c422d903476db0de-81/s75x75_c1/23f3a0c7a5e8b38034f74fb2e183922d511f7d52.pnj')",
            hoverHiRes: "url('https://64.media.tumblr.com/c703803f0ac4260045c291eb235e8da2/c422d903476db0de-fc/s250x400/ee0e955c99261c51723918bc722a71a0ee65318d.pnj')",
            scale: '4x',
        },
    ];

    const randomSet = cursorSets[Math.floor(Math.random() * cursorSets.length)];
    const style = document.createElement('style');

    style.textContent = `
        html, body, #page-scrollbar {
            cursor: ${randomSet.bodyFallback}, auto;
            cursor: -webkit-image-set(${randomSet.bodyHiRes} ${randomSet.scale}), auto;
            cursor: image-set(${randomSet.bodyHiRes} ${randomSet.scale}), auto;
        }
        a, button, label, input, .tbutton-wrapper label,
        #page-scrollbar .page-scrollbar-track,
        #page-scrollbar .page-scrollbar-thumb,
        html.is-sb-dragging,
        html.is-sb-dragging * {
            cursor: ${randomSet.hoverFallback}, auto !important;
            cursor: -webkit-image-set(${randomSet.hoverHiRes} ${randomSet.scale}), auto !important;
            cursor: image-set(${randomSet.hoverHiRes} ${randomSet.scale}), auto !important;
        }
    `;

    document.head.appendChild(style);
})();
