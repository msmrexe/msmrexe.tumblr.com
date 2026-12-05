/*
 * Pixelution Theme Core Script
 * ----------------------------
 * Original source: https://cdn.jsdelivr.net/gh/echxn/yeolithm@master/src/js/pixelution.js
 * Created by: yeoli-thm (https://yeolithm.com/)
 * Copyright (c) 2023 yeoli-thm
 *
 * De-minified and modularized for readability and maintenance.
 */

export function initPixelutionCore() {
    const $ = window.jQuery;
    if (!$) return;

    $.fn.exists = function () {
        return this.length > 0;
    };

    const bodyStyle = window.getComputedStyle(document.body);
    const audioBgRgb = bodyStyle.getPropertyValue('--postAudioPlayerBgColor');
    const audioIframeStyles = {
        background: 'rgba(0,0,0,0)',
        color: 'rgb(' + audioBgRgb + ')',
    };

    const $body = $('body');
    const $menuToggle = $body.find('input#menutoggle');
    const $menuButton = $body.find('label.menu_button');

    // --- 1. Tooltips (Tooltipster + Follower + Discovery) ---
    function initTooltips() {
        $('[data-tooltip]').each(function () {
            const $el = $(this);
            if (!$el.attr('title')) {
                $el.attr('title', $el.attr('data-tooltip'));
            }
        });

        $('[title]').tooltipster({
            anchor: 'top-left',
            offset: [14, -18],
            plugins: ['follower'],
            animationDuration: 300,
            delay: 100,
            updateAnimation: null,
            trigger: 'custom',
            triggerOpen: { click: true, mouseenter: true, tap: false, touchstart: false },
            triggerClose: { click: false, mouseleave: true, originClick: false, scroll: true, tap: true, touchleave: true },
        });
    }

    initTooltips();
    $.tooltipster.group('tooltip');
    $body.on('mouseover', '#sidebar, .notes', initTooltips);

    // --- 2. Helpers for Post Processing ---
    $.fn.isEmpty = function (parentSelector, childSelector) {
        return this.find(parentSelector).each(function () {
            if ($(this).children().length === 1 && !$.trim($(this).find(childSelector).html()).length) {
                $(this).parent().hide();
            }
        });
    };

    $.fn.photoset = function () {
        return this.find('.photo-slideshow:not(.processed)').pxuPhotoset({
            lightbox: true,
            highRes: true,
            rounded: false,
            exif: false,
            captions: false,
            gutter: '4px',
            photoset: '.photo-slideshow',
            photoWrap: '.photo-data',
            photo: '.pxu-photo',
        });
    };

    $.fn.video = function () {
        return this.find('.tmblr-embed:not(.processed)').each(function () {
            const $embed = $(this);
            if ($embed.find('.instagram-media').exists()) {
                $embed.addClass('processed');
            } else {
                const $iframe = $embed.find('iframe');
                const w = $iframe.width();
                const h = $iframe.height();
                $iframe.wrap('<div class="vid-resize"/>');
                if (w && h) {
                    $embed.find('.vid-resize').css({
                        'padding-Bottom': Math.floor((h / w) * 100) + '%',
                    });
                }
                $embed.addClass('processed');
            }
        });
    };

    // --- 3. Sidebar Circular / Heart Ring Text ---
    (function renderSidebarRingText() {
        const shape = $body.attr('data-shape');
        if (!shape) return;
        const svgTextEl = document.getElementById(shape + 'text');
        const text = bodyStyle.getPropertyValue('--sidebarImageText');
        if (!svgTextEl || !text) return;

        const len = text.length;
        if (!len) return;

        const remainder = 59 % len;

        if (len <= 19) {
            let spacingMultiplier;
            switch (len) {
                case 1: spacingMultiplier = 41; break;
                case 2: spacingMultiplier = 15; break;
                case 3: spacingMultiplier = 8; break;
                case 4: spacingMultiplier = 5; break;
                case 5: spacingMultiplier = 3; break;
                case 6:
                case 7:
                case 8: spacingMultiplier = 2; break;
                default: spacingMultiplier = 1;
            }

            const totalGap = remainder + len * spacingMultiplier;
            const repeatCount = (59 - remainder) / len - spacingMultiplier;
            const gapDivisor = repeatCount - 1;

            for (let idx = 1; idx <= repeatCount; idx++) {
                const dx = idx === 1 ? 0 : totalGap / gapDivisor + 0.2 + 'ch';
                const tspan = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
                tspan.setAttributeNS(null, 'dx', dx);
                tspan.appendChild(document.createTextNode(text));
                svgTextEl.appendChild(tspan);
            }
        } else {
            const dx = (59 - len) / 2 + 'ch';
            const tspan = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
            tspan.setAttributeNS(null, 'dx', dx);
            tspan.appendChild(document.createTextNode(text));
            svgTextEl.appendChild(tspan);
        }
    })();

    // --- 4. Post Initialization (Notes, Photosets, Video, Audio) ---
    $('.post:not(.appended)').each(function () {
        const $post = $(this);

        $post.isEmpty('li.trail-content', '.entry');
        $post.isEmpty('.info-entry', 'a');

        if ($post.find('.ajax-notes:not(.processed)').exists()) {
            $.ajax({
                url: $post.attr('data-notesURL'),
                success: function (html) {
                    $post.find('.notes-loading').remove();
                    $post.find('.ajax-notes').html(html).addClass('processed');
                },
            });
        }

        $post.photoset();
        $post.video();

        // Native audio iframe styling
        if ($post.hasClass('audio')) {
            $post.find('iframe.tumblr_audio_player').load(function () {
                const $audioIframe = $(this);
                $audioIframe
                    .contents()
                    .find('.audio-player')
                    .css(audioIframeStyles)
                    .find('.progress')
                    .css({ background: 'rgba(0,0,0,0)' });
                $audioIframe.css({ opacity: '1' });
            });
        }

        // NPF custom SVG audio player
        $post.find('.audio-caption:not(.processed)').each(function () {
            const $caption = $(this);

            if ($caption.find('.album-cover').exists()) {
                const coverSrc = $caption.find('.album-cover').attr('src');
                $caption.addClass('has--cover').attr('style', 'background-image:url(' + coverSrc + ')');
            }

            $caption.append(
                '<div class="svgaudiobutton">' +
                    '<svg class="playbutton"><use xlink:href="#playButton"/></svg>' +
                    '<svg class="pausebutton"><use xlink:href="#pauseButton"/></svg>' +
                '</div>'
            );

            const $btn = $caption.find('.svgaudiobutton');
            const audioSrc = $caption.next('audio').children('source').attr('src');
            const audioObj = new Audio(audioSrc);

            audioObj.addEventListener('canplay', function () {
                $btn.addClass('playable');
            });

            audioObj.addEventListener('timeupdate', function () {
                if (audioObj.currentTime === audioObj.duration) {
                    $btn.removeClass('playing').addClass('paused');
                }
            });

            $btn.on('click', function () {
                if (!audioObj.paused) {
                    $btn.removeClass('playing').addClass('paused');
                    audioObj.pause();
                } else {
                    $btn.removeClass('paused').addClass('playing');
                    audioObj.play();
                }
            });

            $caption.addClass('processed');
        });

        $post.addClass('appended');
    });

    // --- 5. Menu Toggle Tooltip Sync ---
    $menuToggle.on('change', function () {
        $menuButton.tooltipster('content', this.checked ? 'bio' : 'menu');
    });
}
