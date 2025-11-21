const CACHE_NAME = 'hamsue-v1';
const urlsToCache = [
  '/',
  '/manifest.json',
  '/icon1.png',
  '/apple-icon.png',
];

// نصب Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
  self.skipWaiting();
});

// فعال‌سازی Service Worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// رهگیری درخواست‌ها
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      // اگه تو cache بود، برگردون
      if (response) {
        return response;
      }

      // اگه نبود، از شبکه بگیر
      return fetch(event.request).then((response) => {
        // اگه درخواست معتبر نبود، برگردون
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }

        // کپی از response بساز و تو cache ذخیره کن
        const responseToCache = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });

        return response;
      });
    })
  );
});

// پوش نوتیفیکیشن
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'همسو';
  const options = {
    body: data.body || 'پیام جدید دارید',
    icon: '/icon1.png',
    badge: '/icon1.png',
    vibrate: [200, 100, 200],
    data: data.url || '/',
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// کلیک روی نوتیفیکیشن
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data)
  );
});
