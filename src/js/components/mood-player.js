/*
 * Mood Audio Player
 * -----------------
 * Multi-mood playlist audio player with localStorage persistence.
 * Null-guarded so it safely idles on pages where #mood-sidebar HTML is not yet mounted.
 *
 * Authored by Maryam Rezaee (https://maryamrezaee.me)
 */

const PLAYLISTS = {
    'eerie scores': [
        { title: "Salem's Secret", artist: 'Peter Gundry', url: "https://file.garden/aocOaRnyrX67DvRf/Tumblr%20Blog%20Playlists/eerie%20scores/Peter%20Gundry%20-%20Salem's%20Secret.mp3" },
        { title: 'Víðbláinn', artist: 'Peter Gundry', url: 'https://file.garden/aocOaRnyrX67DvRf/Tumblr%20Blog%20Playlists/eerie%20scores/Peter%20Gundry%20-%20Vi%CC%81%C3%B0bla%CC%81inn.mp3' },
    ],
    'lowkey synth': [
        { title: 'Final Set', artist: 'Trent Reznor and Atticus Ross', url: 'https://file.garden/aocOaRnyrX67DvRf/Tumblr%20Blog%20Playlists/lowkey%20synth/Trent%20Reznor%20and%20Atticus%20Ross%20-%20Final%20Set.mp3' },
        { title: 'Fate', artist: 'Fairmont', url: 'https://file.garden/aocOaRnyrX67DvRf/Tumblr%20Blog%20Playlists/lowkey%20synth/Fairmont%20-%20Fate.mp3' },
    ],
    'electric hype': [
        { title: "Salem's Secret", artist: 'Peter Gundry', url: "https://file.garden/aocOaRnyrX67DvRf/Tumblr%20Blog%20Playlists/eerie%20scores/Peter%20Gundry%20-%20Salem's%20Secret.mp3" },
    ],
    'moody alt-rock': [
        { title: "Salem's Secret", artist: 'Peter Gundry', url: "https://file.garden/aocOaRnyrX67DvRf/Tumblr%20Blog%20Playlists/eerie%20scores/Peter%20Gundry%20-%20Salem's%20Secret.mp3" },
    ],
    'dark cinematic': [
        { title: "Salem's Secret", artist: 'Peter Gundry', url: "https://file.garden/aocOaRnyrX67DvRf/Tumblr%20Blog%20Playlists/eerie%20scores/Peter%20Gundry%20-%20Salem's%20Secret.mp3" },
    ],
    'uplifting epics': [
        { title: "Salem's Secret", artist: 'Peter Gundry', url: "https://file.garden/aocOaRnyrX67DvRf/Tumblr%20Blog%20Playlists/eerie%20scores/Peter%20Gundry%20-%20Salem's%20Secret.mp3" },
    ],
    'bluesy indie': [
        { title: "Salem's Secret", artist: 'Peter Gundry', url: "https://file.garden/aocOaRnyrX67DvRf/Tumblr%20Blog%20Playlists/eerie%20scores/Peter%20Gundry%20-%20Salem's%20Secret.mp3" },
    ],
    'deep chill': [
        { title: "Salem's Secret", artist: 'Peter Gundry', url: "https://file.garden/aocOaRnyrX67DvRf/Tumblr%20Blog%20Playlists/eerie%20scores/Peter%20Gundry%20-%20Salem's%20Secret.mp3" },
    ],
};

function shuffle(array) {
    let current = array.length;
    while (current !== 0) {
        const random = Math.floor(Math.random() * current);
        current--;
        const temp = array[current];
        array[current] = array[random];
        array[random] = temp;
    }
    return array;
}

export function initMoodPlayer() {
    const sidebar = document.getElementById('mood-sidebar');
    const toggleBtn = document.getElementById('mood-toggle');
    const audio = document.getElementById('mood-audio');
    const playBtn = document.getElementById('mood-play-btn');
    const nextBtn = document.getElementById('mood-next-btn');
    const prevBtn = document.getElementById('mood-prev-btn');
    const playIcon = playBtn ? playBtn.querySelector('i') : null;
    const titleDisplay = document.getElementById('mood-title');
    const artistDisplay = document.getElementById('mood-artist');
    const tracklistEl = document.getElementById('mood-tracklist');
    const moodButtons = document.querySelectorAll('.mood-select');
    const playerSection = document.getElementById('mood-player-section');

    if (!sidebar && !audio && !moodButtons.length) return;

    let currentMood = localStorage.getItem('tmblr_mood') || null;
    let currentQueue = [];
    try {
        currentQueue = JSON.parse(localStorage.getItem('tmblr_queue')) || [];
    } catch (e) {
        currentQueue = [];
    }
    let trackIndex = parseInt(localStorage.getItem('tmblr_track_idx'), 10) || 0;
    const savedTime = parseFloat(localStorage.getItem('tmblr_time')) || 0;
    const wasPlaying = localStorage.getItem('tmblr_playing') === 'true';

    if (toggleBtn && sidebar) {
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('is-open');
        });
    }

    function renderTracklist() {
        if (!tracklistEl) return;
        tracklistEl.innerHTML = '';
        currentQueue.forEach((track, index) => {
            const li = document.createElement('li');
            if (index === trackIndex) li.className = 'is-playing';

            li.innerHTML =
                '<div class="info-label"><span style="text-transform: none;">' + track.title + '</span></div>' +
                '<div class="info-entry" style="text-transform: none; justify-content: flex-end;">' + track.artist + '</div>';

            li.addEventListener('click', () => {
                trackIndex = index;
                localStorage.setItem('tmblr_track_idx', String(trackIndex));
                loadTrack(true);
            });
            tracklistEl.appendChild(li);
        });
    }

    function loadTrack(playImmediately = false) {
        if (!currentQueue.length || !currentMood || !audio) return;

        const track = currentQueue[trackIndex];
        if (!track) return;

        if (audio.src !== track.url) {
            audio.src = track.url;
        }

        if (titleDisplay) titleDisplay.innerText = track.title;
        if (artistDisplay) artistDisplay.innerText = track.artist;

        moodButtons.forEach((b) => b.classList.remove('current--page'));
        const activeBtn = document.querySelector('.mood-select[data-mood="' + currentMood + '"]');
        if (activeBtn) activeBtn.classList.add('current--page');

        renderTracklist();

        if (playImmediately) {
            audio
                .play()
                .then(() => {
                    if (playIcon) playIcon.className = 'fi fi-rr-pause';
                    localStorage.setItem('tmblr_playing', 'true');
                })
                .catch(() => {
                    if (playIcon) playIcon.className = 'fi fi-rr-play';
                    localStorage.setItem('tmblr_playing', 'false');
                });
        }
    }

    if (currentMood && currentQueue.length > 0) {
        if (playerSection) playerSection.style.display = 'block';
        loadTrack(false);
        if (savedTime > 0 && audio) audio.currentTime = savedTime;
        if (wasPlaying) {
            setTimeout(() => loadTrack(true), 250);
        }
    }

    moodButtons.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const mood = btn.getAttribute('data-mood');
            if (!mood || !PLAYLISTS[mood]) return;

            if (currentMood === mood) {
                currentMood = null;
                if (audio) audio.pause();
                if (playIcon) playIcon.className = 'fi fi-rr-play';
                localStorage.removeItem('tmblr_mood');
                localStorage.setItem('tmblr_playing', 'false');
                moodButtons.forEach((b) => b.classList.remove('current--page'));
                if (playerSection) playerSection.style.display = 'none';
            } else {
                currentMood = mood;
                currentQueue = shuffle([...PLAYLISTS[mood]]);
                trackIndex = 0;
                localStorage.setItem('tmblr_mood', currentMood);
                localStorage.setItem('tmblr_queue', JSON.stringify(currentQueue));
                localStorage.setItem('tmblr_track_idx', String(trackIndex));

                if (playerSection) playerSection.style.display = 'block';
                loadTrack(true);
            }
        });
    });

    if (playBtn) {
        playBtn.addEventListener('click', () => {
            if (!currentQueue.length || !audio) return;
            if (audio.paused) {
                audio.play();
                if (playIcon) playIcon.className = 'fi fi-rr-pause';
                localStorage.setItem('tmblr_playing', 'true');
            } else {
                audio.pause();
                if (playIcon) playIcon.className = 'fi fi-rr-play';
                localStorage.setItem('tmblr_playing', 'false');
            }
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (!currentQueue.length) return;
            trackIndex = (trackIndex + 1) % currentQueue.length;
            localStorage.setItem('tmblr_track_idx', String(trackIndex));
            loadTrack(true);
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (!currentQueue.length) return;
            trackIndex = (trackIndex - 1 + currentQueue.length) % currentQueue.length;
            localStorage.setItem('tmblr_track_idx', String(trackIndex));
            loadTrack(true);
        });
    }

    if (audio) {
        audio.addEventListener('timeupdate', () => {
            localStorage.setItem('tmblr_time', String(audio.currentTime));
        });

        audio.addEventListener('ended', () => {
            if (!currentQueue.length) return;
            trackIndex = (trackIndex + 1) % currentQueue.length;
            localStorage.setItem('tmblr_track_idx', String(trackIndex));
            loadTrack(true);
        });
    }
}
