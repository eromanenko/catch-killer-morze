const CACHE_NAME = 'catch-killer-v0.9.3';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',

  // CSS
  './css/bootstrap.min.css',
  './css/style.css',
  './css/phone.css',

  // JS
  './js/jquery-4.0.0.slim.min.js',
  './js/html5-qrcode.min.js',
  './js/phone.js',
  './js/horoscope.js',
  './js/alice.js',
  './js/premium.js',
  './css/premium.css',
  './assets/premium/fon.webp',
  './assets/premium/lock.webp',
  './assets/premium/logo.webp',
  './assets/premium/Oswald-VariableFont_wght.woff2',
  './assets/premium/poster.webp',
  './css/alice.css',
  './assets/alice/asinastra.otf',
  './assets/alice/dracon.webp',
  './assets/alice/flag.webp',
  './assets/alice/fon.webp',
  './assets/alice/kod_1.webp',
  './assets/alice/kod_2.webp',
  './assets/alice/kod_3.webp',
  './assets/alice/kod_4.webp',
  './assets/alice/kod_5.webp',
  './assets/alice/kod_6.webp',
  './assets/alice/kod_7.webp',
  './assets/alice/konvert.webp',
  './assets/alice/title.webp',
  './js/qr-scanner.js',
  './js/qr-scanner.js?v=2',

  // Assets
  './assets/icon-128.png',
  './assets/birka.webp',
  './assets/list.webp',
  './assets/papka.webp',

  // Audio
  './audio/5506203050.mp3',
  './audio/5508144909.mp3',
  './audio/5508756314.mp3',
  './audio/5508808080.mp3',
  './audio/5508947279.mp3',
  './audio/75095.mp3',
  './audio/75148.mp3',
  './audio/casper_klaus.mp3',
  './audio/final.mp3',
  './audio/frost.mp3',
  './audio/grim.mp3',
  './audio/marina_m.mp3',
  './audio/morgan-morze.mp3',
  './audio/nevern.mp3',
  './audio/nevern_dop.mp3',
  './audio/start.mp3',
  './audio/tompson.mp3',
  './audio/valdemar.mp3'
];

// Тяжёлые файлы: кэшируем в фоне, чтобы не блокировать установку SW
const HEAVY_ASSETS = [
  './audio/premium.mp4'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(ASSETS_TO_CACHE);
      // best-effort, не валим установку если не удалось
      await Promise.allSettled(HEAVY_ASSETS.map((url) => cache.add(url)));
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(cacheNames.map((name) => (name !== CACHE_NAME ? caches.delete(name) : undefined)))
    )
  );
  self.clients.claim();
});

// Поддержка Range-запросов (видео/аудио) из кэша
async function rangeResponse(request, response) {
  const range = request.headers.get('range');
  if (!range || response.status !== 200) return response;
  const buf = await response.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  let start = m && m[1] ? parseInt(m[1], 10) : 0;
  let end = m && m[2] ? parseInt(m[2], 10) : buf.byteLength - 1;
  end = Math.min(end, buf.byteLength - 1);
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`,
      'Content-Length': String(end - start + 1),
    },
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  const isMedia = /\.(mp3|mp4|webm)$/i.test(new URL(req.url).pathname);

  if (isMedia) {
    // cache-first для медиа
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) =>
        cached ? rangeResponse(req, cached) : fetch(req)
      )
    );
    return;
  }

  // network-first для остального: свежий код, офлайн — из кэша
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((r) => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))
      )
  );
});