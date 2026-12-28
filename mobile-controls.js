/* Shadowrun Chronicles: optional mobile lock-screen and Bluetooth controls.
   Load this after the existing inline player script in index.html. */
(() => {
  'use strict';
  const audio = document.getElementById('global-audio');
  if (!audio || !('mediaSession' in navigator)) return;
  const session = navigator.mediaSession;
  const nowTitle = document.getElementById('now-title');
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const toggle = document.getElementById('toggle');
  const on = (action, handler) => { try { session.setActionHandler(action, handler); } catch (_) {} };
  const click = element => { if (element) element.click(); };
  const update = () => {
    const src = audio.currentSrc || audio.src;
    const isSeason2 = src.includes('/season-02/');
    if ('MediaMetadata' in window) {
      const artwork = new URL('modules/universal-brotherhood/' +
        (isSeason2 ? 'season-02/' : 'season-01/') + 'cover.jpg', document.baseURI).href;
      session.metadata = new MediaMetadata({
        title: nowTitle?.textContent || 'Shadowrun Chronicles',
        artist: 'Shadowrun Chronicles',
        album: 'Universal Brotherhood · Season ' + (isSeason2 ? '2' : '1'),
        artwork: [{ src: artwork, type: 'image/jpeg' }]
      });
    }
    session.playbackState = audio.paused ? 'paused' : 'playing';
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      try { session.setPositionState({ duration: audio.duration,
        position: Math.min(audio.currentTime, audio.duration), playbackRate: audio.playbackRate }); } catch (_) {}
    }
  };
  on('play', () => audio.play().catch(() => {}));
  on('pause', () => audio.pause());
  on('previoustrack', () => click(prev));
  on('nexttrack', () => click(next));
  on('seekbackward', event => { audio.currentTime = Math.max(0, audio.currentTime - (event.seekOffset || 15)); });
  on('seekforward', event => { if (Number.isFinite(audio.duration)) audio.currentTime = Math.min(audio.duration, audio.currentTime + (event.seekOffset || 15)); });
  on('seekto', event => { if (Number.isFinite(event.seekTime)) audio.currentTime = event.seekTime; });
  audio.addEventListener('loadedmetadata', update);
  audio.addEventListener('play', update);
  audio.addEventListener('pause', update);
  audio.addEventListener('ratechange', update);
  audio.addEventListener('timeupdate', () => { if (Math.floor(audio.currentTime) % 5 === 0) update(); });
})();
