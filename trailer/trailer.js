// Version 1.0 · 22. Dezember 2026
// Zeigt den offiziellen YouTube-Player zur Kennung hinter dem # und meldet der einbettenden Seite nur Start, Pause, Ende und Fehler.
// Die Kennung steht hinter dem #, damit sie nicht beim Webspeicher ankommt.
(function () {
  'use strict';
  const YT = 'https://www.youtube.com';
  const kennung = location.hash.slice(1);
  const melde = (event, info) => { if (parent !== window) parent.postMessage(JSON.stringify({ event, info }), '*'); };
  if (!/^[A-Za-z0-9_-]{11}$/.test(kennung)) { melde('onError', 2); return; }
  const f = document.createElement('iframe');
  f.allow = 'autoplay; encrypted-media';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.title = 'Trailer';
  let ruf = 0, zustand = null, zeit = null;
  const setze = (z) => { if (z !== zustand) { zustand = z; melde('onStateChange', z); } };
  addEventListener('message', (e) => {
    if (e.origin !== YT || e.source !== f.contentWindow) return;
    let n; try { n = JSON.parse(e.data); } catch (x) { return; }
    if (!n || typeof n !== 'object') return;
    clearInterval(ruf);
    if (n.event === 'onReady') melde('onReady');
    if (n.event === 'onError') { zustand = null; melde('onError', Number(n.info)); return; }
    const i = n.info && typeof n.info === 'object' ? n.info : {};
    const z = n.event === 'onStateChange' ? n.info : i.playerState;
    if (Number.isInteger(z)) setze(z);
    // Der Start kann vor dem ersten Gruß liegen, dann verrät ihn nur die laufende Zeit
    if (typeof i.currentTime === 'number') {
      if (zustand !== 0 && zustand !== 2 && zeit !== null && i.currentTime > zeit) setze(1);
      zeit = i.currentTime;
    }
  });
  f.addEventListener('load', () => {
    const gruss = () => f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), YT);
    clearInterval(ruf); gruss(); ruf = setInterval(gruss, 250);
  });
  f.src = YT + '/embed/' + kennung + '?enablejsapi=1&autoplay=1&controls=0&playsinline=1&rel=0&hl=de&origin=' + encodeURIComponent(location.origin);
  document.body.appendChild(f);
})();
