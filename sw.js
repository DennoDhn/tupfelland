// AUTOMATISCH ERZEUGT von tools/build.mjs – nicht von Hand bearbeiten.
// Offline-Strategie: Beim Installieren wird alles Nötige in den Cache gelegt
// (ca. 1581 KB). Danach kommt alles aus dem Cache – schnell und ohne Internet.
const CACHE = 'tupfelland-ad8c6b6901';
const ASSETS = [
 "./",
 "index.html",
 "manifest.webmanifest",
 "styles/app.css",
 "src/art/characters.js",
 "src/art/defs.js",
 "src/art/kit.js",
 "src/art/pictures.js",
 "src/art/places.js",
 "src/art/scenery.js",
 "src/core/ambience.js",
 "src/core/audio.js",
 "src/core/fx.js",
 "src/core/music.js",
 "src/core/scene.js",
 "src/core/settings.js",
 "src/core/voice.js",
 "src/core/world.js",
 "src/main.js",
 "src/parents/parents.js",
 "src/scenes/buch.js",
 "src/scenes/garten.js",
 "src/scenes/haus.js",
 "src/scenes/malhaus.js",
 "src/scenes/map.js",
 "src/scenes/start.js",
 "src/scenes/teich.js",
 "src/scenes/wiese.js",
 "audio/voice/abend_hallo.mp3",
 "audio/voice/alle_gefunden.mp3",
 "audio/voice/an_ente.mp3",
 "audio/voice/an_eule.mp3",
 "audio/voice/an_frosch.mp3",
 "audio/voice/an_fuchs.mp3",
 "audio/voice/an_hase.mp3",
 "audio/voice/an_hund.mp3",
 "audio/voice/an_igel.mp3",
 "audio/voice/an_katze.mp3",
 "audio/voice/an_kuh.mp3",
 "audio/voice/an_maus.mp3",
 "audio/voice/an_pferd.mp3",
 "audio/voice/an_schaf.mp3",
 "audio/voice/an_schwein.mp3",
 "audio/voice/ballon.mp3",
 "audio/voice/buch_1.mp3",
 "audio/voice/buch_2.mp3",
 "audio/voice/buch_3.mp3",
 "audio/voice/buch_4.mp3",
 "audio/voice/buch_5.mp3",
 "audio/voice/buch_6.mp3",
 "audio/voice/buch_7.mp3",
 "audio/voice/buch_8.mp3",
 "audio/voice/buch_ende.mp3",
 "audio/voice/buch_tipp.mp3",
 "audio/voice/c_blau.mp3",
 "audio/voice/c_braun.mp3",
 "audio/voice/c_gelb.mp3",
 "audio/voice/c_gruen.mp3",
 "audio/voice/c_lila.mp3",
 "audio/voice/c_orange.mp3",
 "audio/voice/c_rosa.mp3",
 "audio/voice/c_rot.mp3",
 "audio/voice/c_weiss.mp3",
 "audio/voice/f_apfel.mp3",
 "audio/voice/f_birne.mp3",
 "audio/voice/f_orange.mp3",
 "audio/voice/f_pflaume.mp3",
 "audio/voice/garten_fertig.mp3",
 "audio/voice/garten_intro.mp3",
 "audio/voice/garten_ja_1.mp3",
 "audio/voice/garten_ja_2.mp3",
 "audio/voice/garten_ja_3.mp3",
 "audio/voice/garten_wohin.mp3",
 "audio/voice/hallo_1.mp3",
 "audio/voice/hallo_2.mp3",
 "audio/voice/hallo_3.mp3",
 "audio/voice/kuckuck.mp3",
 "audio/voice/mal_intro.mp3",
 "audio/voice/mal_neu.mp3",
 "audio/voice/mal_schoen.mp3",
 "audio/voice/mond.mp3",
 "audio/voice/nacht_1.mp3",
 "audio/voice/nacht_2.mp3",
 "audio/voice/nacht_3.mp3",
 "audio/voice/nacht_4.mp3",
 "audio/voice/ort_buch.mp3",
 "audio/voice/ort_garten.mp3",
 "audio/voice/ort_haus.mp3",
 "audio/voice/ort_malhaus.mp3",
 "audio/voice/ort_teich.mp3",
 "audio/voice/ort_wiese.mp3",
 "audio/voice/schneemann.mp3",
 "audio/voice/sonne.mp3",
 "audio/voice/sterne_intro.mp3",
 "audio/voice/teich_gross.mp3",
 "audio/voice/teich_intro.mp3",
 "audio/voice/teich_klein.mp3",
 "audio/voice/tupf_hallo.mp3",
 "audio/voice/tupf_kichern.mp3",
 "audio/voice/wiese_intro.mp3",
 "audio/voice/wolke.mp3",
 "audio/voice/z_1.mp3",
 "audio/voice/z_2.mp3",
 "audio/voice/z_3.mp3",
 "audio/voice/z_4.mp3",
 "audio/voice/z_5.mp3",
 "icons/apple-touch-icon.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon-maskable-512.png",
 "icons/icon-maskable.svg",
 "icons/icon.svg"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('tupfelland-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => (req.mode === 'navigate' ? caches.match('./') : Response.error())))
  );
});
