/*
 * DeepFry GitHub Pages helper.
 * 1. Adds COOP/COEP to every response so the threaded Godot build is cross-origin isolated.
 * 2. Serves index.wasm / index.pck from their gzip copies, decompressing on the fly,
 *    which keeps the repository small while Godot still sees plain files.
 */
if (typeof window === 'undefined') {
  self.addEventListener('install', () => self.skipWaiting());
  self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
  self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;
    event.respondWith(respond(request, url));
  });

  const ISOLATION = {
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Embedder-Policy': 'require-corp',
    'Cross-Origin-Resource-Policy': 'same-origin',
  };

  async function respond(request, url) {
    if (url.pathname.endsWith('/index.wasm')) {
      return serveGzip(url.pathname + '.gz', 'application/wasm');
    }
    if (url.pathname.endsWith('.gz') || url.pathname.endsWith('.br')) {
      return fetch(request);
    }
    try {
      const response = await fetch(request);
      if (response.type === 'opaque' || response.status === 0) return response;
      const headers = new Headers(response.headers);
      for (const [name, value] of Object.entries(ISOLATION)) headers.set(name, value);
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    } catch (error) {
      return new Response('Network error: ' + error.message, {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', ...ISOLATION },
      });
    }
  }

  async function serveGzip(path, contentType) {
    let source;
    try {
      source = await fetch(path, { cache: 'force-cache' });
    } catch (error) {
      return failure(502, 'Cannot download ' + path + ': ' + error.message);
    }
    if (!source.ok) return failure(source.status, 'Missing file ' + path + ' (' + source.status + ')');
    if (typeof DecompressionStream === 'undefined') {
      return failure(500, 'This browser cannot decompress gzip in a service worker.');
    }
    const body = source.body.pipeThrough(new DecompressionStream('gzip'));
    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        ...ISOLATION,
      },
    });
  }

  function failure(status, message) {
    console.error(message);
    return new Response(message, {
      status,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
} else {
  (() => {
    const reloadKey = 'deepfry-pages-reloaded';
    const reloadOnce = () => {
      if (sessionStorage.getItem(reloadKey)) return;
      sessionStorage.setItem(reloadKey, '1');
      window.location.reload();
    };
    if (window.crossOriginIsolated) {
      sessionStorage.removeItem(reloadKey);
      return;
    }
    if (!('serviceWorker' in navigator)) {
      console.warn('Service worker unsupported: the threaded build cannot start.');
      return;
    }
    if (navigator.serviceWorker.controller) return;
    navigator.serviceWorker.addEventListener('controllerchange', reloadOnce);
    navigator.serviceWorker.register('sw.js', { scope: './' }).then((registration) => {
      if (registration.active) reloadOnce();
    }).catch((error) => {
      console.error('Could not register sw.js:', error);
    });
  })();
}
