const CACHE_NAME = 'racunica-080925';
const NOTIFICATION_TAG = 'racunica-bill-reminder';

const ESSENTIAL_RESOURCES = [];

self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Caching essential resources');
        return cache.addAll(ESSENTIAL_RESOURCES);
      })
      .then(() => {
        console.log('Service Worker: Installation complete');
      })
      .catch((error) => {
        console.error('Service Worker: Installation failed', error);
      })
  );
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((cacheName) => cacheName !== CACHE_NAME)
            .map((cacheName) => caches.delete(cacheName))
        );
      })
      .then(() => {
        console.log('Service Worker: Activation complete');
      })
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return;
  }

  if (!event.request.url.startsWith(self.location.origin)) {
    return;
  }

  if (event.request.url.includes('/api/')) {
    return;
  }

  if (event.request.url.includes('/sw.js')) {
    event.respondWith(
      fetch(event.request, { cache: 'no-cache' })
    );
    return;
  }

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .catch(() => {
          return new Response('App is offline - please check your connection');
        })
    );
    return;
  }

});

self.addEventListener('push', (event) => {
  
  if (!event.data) {
    console.log('Push event has no data');
    return;
  }

  let notificationData;
  
  try {
    notificationData = event.data.json();
  } catch (error) {
    console.error('Failed to parse push data as JSON:', error);
    notificationData = {
      title: 'Računi - Podsetnik',
      body: event.data.text() || 'Imate neplaćene račune',
      icon: '/icon-192.png',
      badge: '/icon-96.png'
    };
  }

  const {
    title,
    body,
    icon = '/icon-192.png',
    badge = '/icon-96.png',
    data = {},
    actions = []
  } = notificationData;

  const notificationOptions = {
    body,
    icon,
    badge,
    data: {
      ...data,
      timestamp: Date.now()
    },
    actions,
    tag: NOTIFICATION_TAG,
    renotify: true,
    requireInteraction: true,
    vibrate: [200, 100, 200],
    
    // Serbian localization
    lang: 'sr-RS',
    dir: 'ltr'
  };

  event.waitUntil(
    self.registration.showNotification(title, notificationOptions)
      .catch((error) => {
        console.error('Failed to show notification:', error);
      })
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification clicked', event);
  
  const notification = event.notification;
  const action = event.action;

  notification.close();

  if (action === 'view_bills') {
    event.waitUntil(
      clients.openWindow('/bills')
    );
  } else {
    event.waitUntil(
      clients.matchAll({
        type: 'window',
        includeUncontrolled: true
      }).then((clientList) => {
        for (const client of clientList) {
          if (client.url === self.location.origin && 'focus' in client) {
            return client.focus();
          }
        }
        
        // Otherwise open new window
        if (clients.openWindow) {
          return clients.openWindow('/bills');
        }
      })
    );
  }
});

self.addEventListener('notificationclose', (event) => {
  console.log('Service Worker: Notification closed', event);
  
  // Send analytics data here
  // const notification = event.notification;
  
  // Optional: Send close event to analytics
  // const data = notification.data || {};
});

// Background sync
self.addEventListener('sync', (event) => {
  console.log('Service Worker: Background sync', event.tag);

  // Runs when app reconnects
});


self.addEventListener('message', (event) => {
  console.log('Service Worker: Message received', event.data);
  
  const { type } = event.data;
  // const payload = event.data.payload;
  
  switch (type) {
    case 'SKIP_WAITING':
      self.skipWaiting();
      break;
      
    case 'GET_VERSION':
      event.ports[0].postMessage({ version: CACHE_NAME });
      break;
      
    case 'CLEAR_NOTIFICATIONS':
      self.registration.getNotifications({ tag: NOTIFICATION_TAG })
        .then((notifications) => {
          notifications.forEach((notification) => {
            notification.close();
          });
        });
      break;
      
    default:
      console.log('Service Worker: Unknown message type:', type);
  }
});