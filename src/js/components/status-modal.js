/*
 * Dynamic Status API, Sidebar Widget & Draggable Status Modal (status.exe / logs.bat)
 * -----------------------------------------------------------------------------------
 * Fetches status updates from Cloudflare Worker proxy with sessionStorage
 * stale-while-revalidate caching, 10s arcade loading sync, and infinite-scroll logs.
 *
 * Authored by Maryam Rezaee (https://maryamrezaee.me)
 */

const WORKER_URL = 'https://msmrexe-statusexe-proxy.ms-maryamrezaee.workers.dev/';
const POSTS_PER_FETCH = 10;
const INITIAL_DELAY_MS = 10000;

export function initStatusModal() {
    const modal = document.getElementById('status-modal');
    const sbToggle = document.getElementById('status-toggle');
    const btnEnlarge = document.getElementById('sb-btn-enlarge');
    const btnSbClose = document.querySelector('label[for="status-toggle"]');
    const btnPause = document.getElementById('status-pause-btn');
    const sbStatus = document.getElementById('sb-status');

    const btnMin = document.getElementById('modal-min-btn');
    const btnClose = document.getElementById('modal-close-btn');
    const btnLogs = document.getElementById('header-btn-access-logs');
    const btnBack = document.getElementById('modal-back-btn');

    const stateSingle = document.getElementById('modal-state-single');
    const stateHistory = document.getElementById('modal-state-history');
    const modalTitle = document.getElementById('modal-title-text');

    if (!modal || !sbStatus) return;

    const $ = window.jQuery;

    function clearTooltip(el) {
        if ($ && el) $(el).trigger('mouseleave');
    }

    function resetModalState() {
        stateHistory.classList.remove('active');
        stateSingle.classList.add('active');
        modalTitle.innerText = 'status.exe';
        btnBack.style.display = 'none';
        btnLogs.style.display = 'flex';
    }

    // --- 1. Sidebar & Modal Button Controls ---
    if (btnSbClose) {
        btnSbClose.addEventListener('click', () => clearTooltip(btnSbClose));
    }

    if (btnPause) {
        btnPause.addEventListener('click', () => {
            sbStatus.classList.toggle('is-paused');
            const icon = btnPause.querySelector('i');
            const isPaused = sbStatus.classList.contains('is-paused');
            if (icon) {
                icon.className = isPaused ? 'fi fi-rr-play' : 'fi fi-rr-pause';
            }
            if ($) {
                $(btnPause).tooltipster('content', isPaused ? 'resume animations' : 'pause animations');
                $(btnPause).trigger('mouseleave');
            }
        });
    }

    if (btnEnlarge) {
        btnEnlarge.addEventListener('click', () => {
            clearTooltip(btnEnlarge);
            if (sbToggle) sbToggle.checked = true;
            modal.classList.remove('hidden');
            resetModalState();
        });
    }

    if (btnMin) {
        btnMin.addEventListener('click', () => {
            clearTooltip(btnMin);
            modal.classList.add('hidden');
            if (sbToggle) sbToggle.checked = false;
        });
    }

    if (btnClose) {
        btnClose.addEventListener('click', () => {
            clearTooltip(btnClose);
            modal.classList.add('hidden');
        });
    }

    if (btnLogs) {
        btnLogs.addEventListener('click', () => {
            clearTooltip(btnLogs);
            stateSingle.classList.remove('active');
            stateHistory.classList.add('active');
            modalTitle.innerText = 'logs.bat';
            btnBack.style.display = 'flex';
            btnLogs.style.display = 'none';
        });
    }

    if (btnBack) {
        btnBack.addEventListener('click', () => {
            clearTooltip(btnBack);
            resetModalState();
        });
    }

    // --- 2. Draggable Modal Logic (Mouse + Touch) ---
    const header = document.querySelector('.modal-drag-handle');
    if (header) {
        let isDragging = false;
        let startX = 0;
        let startY = 0;
        let initialX = 0;
        let initialY = 0;

        function startDrag(e) {
            if (
                e.target.closest('.status-close') ||
                e.target.closest('#modal-back-btn') ||
                e.target.closest('#header-btn-access-logs')
            ) {
                return;
            }

            isDragging = true;
            document.body.style.userSelect = 'none';
            document.body.style.webkitUserSelect = 'none';

            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;

            startX = clientX;
            startY = clientY;

            const computedStyle = window.getComputedStyle(modal);
            initialX = parseFloat(computedStyle.left) || 0;
            initialY = parseFloat(computedStyle.top) || 0;
        }

        function moveDrag(e) {
            if (!isDragging) return;
            e.preventDefault();

            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;

            modal.style.left = initialX + (clientX - startX) + 'px';
            modal.style.top = initialY + (clientY - startY) + 'px';
        }

        function endDrag() {
            isDragging = false;
            document.body.style.userSelect = '';
            document.body.style.webkitUserSelect = '';
        }

        header.addEventListener('mousedown', startDrag);
        document.addEventListener('mousemove', moveDrag);
        document.addEventListener('mouseup', endDrag);

        header.addEventListener('touchstart', startDrag, { passive: false });
        document.addEventListener('touchmove', moveDrag, { passive: false });
        document.addEventListener('touchend', endDrag);
    }

    // --- 3. Formatting & Marquee Update Helpers ---
    function formatTumblrDate(unixTimestamp) {
        const d = new Date(unixTimestamp * 1000);
        const dot = '<span class="date-dot">·</span>';
        return (
            d.getFullYear() +
            dot +
            String(d.getMonth() + 1).padStart(2, '0') +
            dot +
            String(d.getDate()).padStart(2, '0')
        );
    }

    function formatTumblrTime(unixTimestamp) {
        const d = new Date(unixTimestamp * 1000);
        return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }

    function updateMarqueeText(text) {
        const marquee = document.getElementById('sidebar-marquee-text');
        if (!marquee) return;

        marquee.innerText = text;
        const capsule = marquee.closest('.status-capsule');
        if (capsule && capsule.parentNode) {
            const newCapsule = capsule.cloneNode(true);
            capsule.parentNode.replaceChild(newCapsule, capsule);
        }
    }

    function parsePostData(post) {
        let title = post['regular-title'];
        let body = post['regular-body'] || '';
        if (!title) {
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = body;
            const firstChild = tempDiv.firstElementChild;
            if (firstChild && (firstChild.tagName === 'H1' || firstChild.tagName === 'H2')) {
                title = firstChild.innerText;
                firstChild.remove();
                body = tempDiv.innerHTML;
            } else {
                title = 'system update';
            }
        }
        return { title, body };
    }

    // --- 4. 10-Second Initial Sync Delay ---
    const pageLoadTime = Date.now();
    let initialWaitComplete = false;
    let pendingProcessCallback = null;

    function runWithInitialDelay(callback) {
        if (initialWaitComplete) {
            callback();
            return;
        }
        pendingProcessCallback = callback;
        const elapsed = Date.now() - pageLoadTime;
        const timeToWait = Math.max(0, INITIAL_DELAY_MS - elapsed);
        setTimeout(() => {
            initialWaitComplete = true;
            if (pendingProcessCallback) {
                pendingProcessCallback();
                pendingProcessCallback = null;
            }
        }, timeToWait);
    }

    let currentLogOffset = 0;
    let isFetchingLogs = false;
    let allLogsLoaded = false;

    function processStatusData(data, isAppend = false) {
        const executeProcess = () => {
            if (!data || !data.posts || data.posts.length === 0) {
                allLogsLoaded = true;
                isFetchingLogs = false;
                return;
            }
            if (data.posts.length < POSTS_PER_FETCH) {
                allLogsLoaded = true;
            }

            if (!isAppend) {
                const latest = data.posts[0];
                const latestData = parsePostData(latest);

                updateMarqueeText(latestData.title);

                document.getElementById('single-title').innerText = latestData.title;
                document.getElementById('single-date').innerHTML = formatTumblrDate(latest['unix-timestamp']);

                const singleTimeEl = document.getElementById('single-time');
                if (singleTimeEl) singleTimeEl.innerText = formatTumblrTime(latest['unix-timestamp']);

                const singleBody = document.getElementById('single-body');
                singleBody.innerHTML = latestData.body;
                if (!latestData.body || latestData.body.trim() === '') {
                    singleBody.classList.add('is-empty');
                } else {
                    singleBody.classList.remove('is-empty');
                }
            }

            const feed = document.getElementById('history-feed');
            if (feed) {
                if (!isAppend) feed.innerHTML = '';

                data.posts.forEach((post) => {
                    const postData = parsePostData(post);
                    const box = document.createElement('div');
                    box.className = 'history-post-box';

                    const bodyHtml =
                        postData.body && postData.body.trim() !== ''
                            ? '<div class="status-post-body entry">' + postData.body + '</div>'
                            : '';

                    box.innerHTML =
                        '<div class="history-meta-row">' +
                            '<div class="history-date-tag">' + formatTumblrDate(post['unix-timestamp']) + '</div>' +
                            '<div class="history-time-val">' + formatTumblrTime(post['unix-timestamp']) + '</div>' +
                        '</div>' +
                        '<div class="history-title">' + postData.title + '</div>' +
                        bodyHtml;

                    feed.appendChild(box);
                });
            }

            isFetchingLogs = false;
        };

        if (!isAppend) {
            runWithInitialDelay(executeProcess);
        } else {
            executeProcess();
        }
    }

    // --- 5. Stale-While-Revalidate Fetch ---
    function fetchStatusData(offset) {
        isFetchingLogs = true;
        const isAppend = offset > 0;
        const cacheKey = 'status_data_' + offset;
        const cachedDataStr = sessionStorage.getItem(cacheKey);

        if (cachedDataStr) {
            try {
                processStatusData(JSON.parse(cachedDataStr), isAppend);
            } catch (e) {}
        }

        const fetchUrl =
            WORKER_URL + '?offset=' + offset + '&limit=' + POSTS_PER_FETCH + '&_nocache=' + Date.now();

        fetch(fetchUrl)
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Worker returned status: ' + response.status);
                }
                return response.json();
            })
            .then((data) => {
                const freshDataStr = JSON.stringify(data);
                if (freshDataStr !== cachedDataStr) {
                    try {
                        sessionStorage.setItem(cacheKey, freshDataStr);
                    } catch (e) {}
                    processStatusData(data, isAppend);
                } else {
                    isFetchingLogs = false;
                }
            })
            .catch((err) => {
                console.error('Status fetch error:', err);
                if (cachedDataStr) {
                    isFetchingLogs = false;
                    return;
                }

                const executeError = () => {
                    isFetchingLogs = false;
                    if (!isAppend) {
                        updateMarqueeText('failed to fetch status...');
                    }
                };

                if (!isAppend) {
                    runWithInitialDelay(executeError);
                } else {
                    executeError();
                }
            });
    }

    fetchStatusData(0);

    // --- 6. Infinite Scroll Listener for logs.bat ---
    const historyFeed = document.getElementById('history-feed');
    if (historyFeed) {
        historyFeed.addEventListener('scroll', () => {
            if (isFetchingLogs || allLogsLoaded) return;
            if (historyFeed.scrollTop + historyFeed.clientHeight >= historyFeed.scrollHeight - 50) {
                currentLogOffset += POSTS_PER_FETCH;
                fetchStatusData(currentLogOffset);
            }
        });
    }
}
