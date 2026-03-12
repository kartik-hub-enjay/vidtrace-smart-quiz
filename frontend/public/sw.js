importScripts('https://storage.googleapis.com/workbox-cdn/releases/7.0.0/workbox-sw.js');

workbox.routing.registerRoute(
  ({ request }) => request.destination === 'document',
  new workbox.strategies.NetworkFirst({ cacheName: 'pages-cache' })
);

workbox.routing.registerRoute(
  ({ request }) => ['script', 'style', 'image'].includes(request.destination),
  new workbox.strategies.CacheFirst({ cacheName: 'vidtrace-assets-v1' })
);
