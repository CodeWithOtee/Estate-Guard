// Estate Visitor Control - Service Worker
// Version: 1.0.0

const CACHE_VERSION = 'v1';
const CACHE_NAME = `estate-visitor-control-${CACHE_VERSION}`;
const OFFLINE_CACHE = `offline-${CACHE_VERSION}`;
const RUNTIME_CACHE = `runtime-${CACHE_VERSION}`;

// Assets to cache immediately on install
const PRECACHE_ASSETS = [
    '/',
    '/offline',
    '/icon-192.png',
    '/icon-512.png',
    '/manifest.json',
];

// API endpoints that should be cached
const CACHEABLE_API_ROUTES = [
    '/api/passes',
    '/api/history',
    '/api/admin/residents',
];

// IndexedDB for offline queue
const DB_NAME = 'estate-offline-db';
const DB_VERSION = 1;
const QUEUE_STORE = 'offline-queue';

// ============================================
// INSTALL - Cache essential assets
// ============================================
self.addEventListener('install', (event) => {
    console.log('[SW] Installing service worker...');

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[SW] Precaching assets');
                return cache.addAll(PRECACHE_ASSETS);
            })
            .then(() => self.skipWaiting())
            .catch(() => {
                console.error('[SW] Precache failed');
            })
    );
});

// ============================================
// ACTIVATE - Clean up old caches
// ============================================
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating service worker...');

    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames
                        .filter((name) => {
                            // Delete old caches
                            return name.startsWith('estate-') && name !== CACHE_NAME && name !== OFFLINE_CACHE && name !== RUNTIME_CACHE;
                        })
                        .map((name) => {
                            console.log('[SW] Deleting old cache:', name);
                            return caches.delete(name);
                        })
                );
            })
            .then(() => self.clients.claim())
    );
});

// ============================================
// FETCH - Network-first with cache fallback
// ============================================
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }

    // Handle API requests
    if (url.pathname.startsWith('/api/')) {
        event.respondWith(handleApiRequest(request));
        return;
    }

    // Handle static assets and pages
    event.respondWith(handleStaticRequest(request));
});

// ============================================
// API Request Handler - Network-first
// ============================================
async function handleApiRequest(request) {
    const url = new URL(request.url);

    try {
        // Try network first
        const networkResponse = await fetch(request);

        // Cache successful GET responses for specific routes
        if (networkResponse.ok && shouldCacheApiRoute(url.pathname)) {
            const cache = await caches.open(RUNTIME_CACHE);
            cache.put(request, networkResponse.clone());
        }

        return networkResponse;
    } catch (error) {
        console.log('[SW] Network failed, trying cache:', url.pathname);

        // Try cache fallback
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }

        // Return offline response
        return new Response(
            JSON.stringify({
                error: 'Offline',
                message: 'You are currently offline. This request will be retried when connection is restored.'
            }),
            {
                status: 503,
                headers: { 'Content-Type': 'application/json' }
            }
        );
    }
}

// ============================================
// Static Request Handler - Cache-first
// ============================================
async function handleStaticRequest(request) {
    try {
        // Try cache first for static assets
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }

        // Try network
        const networkResponse = await fetch(request);

        // Cache successful responses
        if (networkResponse.ok) {
            const cache = await caches.open(RUNTIME_CACHE);
            cache.put(request, networkResponse.clone());
        }

        return networkResponse;
    } catch {
        console.log('[SW] Failed to fetch:', request.url);

        // Try cache again
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }

        // Return offline page for navigation requests
        if (request.mode === 'navigate') {
            const offlinePage = await caches.match('/offline');
            if (offlinePage) {
                return offlinePage;
            }
        }

        return new Response('Offline', { status: 503 });
    }
}

// ============================================
// PUSH NOTIFICATIONS
// ============================================
self.addEventListener('push', (event) => {
    if (!event.data) return;

    const data = event.data.json();
    const title = data.title || 'Estate Visitor Control';
    const options = {
        body: data.body,
        icon: data.icon || '/icon-192.png',
        badge: data.badge || '/icon-192.png',
        data: data.data,
        vibrate: [200, 100, 200],
        tag: 'estate-notification',
        requireInteraction: true,
        actions: [
            {
                action: 'view',
                title: 'View',
            },
            {
                action: 'dismiss',
                title: 'Dismiss',
            },
        ],
    };

    event.waitUntil(
        self.registration.showNotification(title, options)
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    if (event.action === 'view' || !event.action) {
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// ============================================
// BACKGROUND SYNC - Retry failed requests
// ============================================
self.addEventListener('sync', (event) => {
    console.log('[SW] Background sync triggered:', event.tag);

    if (event.tag === 'sync-offline-queue') {
        event.waitUntil(syncOfflineQueue());
    }
});

// ============================================
// HELPER FUNCTIONS
// ============================================

function shouldCacheApiRoute(pathname) {
    return CACHEABLE_API_ROUTES.some(route => pathname.startsWith(route));
}

async function syncOfflineQueue() {
    try {
        const db = await openDatabase();
        const queue = await getAllFromStore(db, QUEUE_STORE);

        console.log('[SW] Syncing offline queue:', queue.length, 'items');

        for (const item of queue) {
            try {
                const response = await fetch(item.url, {
                    method: item.method,
                    headers: item.headers,
                    body: item.body,
                });

                if (response.ok) {
                    // Remove from queue on success
                    await deleteFromStore(db, QUEUE_STORE, item.id);
                    console.log('[SW] Synced:', item.url);
                }
            } catch (error) {
                console.error('[SW] Failed to sync:', item.url, error);
            }
        }

        // Notify clients that sync is complete
        const clients = await self.clients.matchAll();
        clients.forEach(client => {
            client.postMessage({
                type: 'SYNC_COMPLETE',
                count: queue.length,
            });
        });
    } catch (error) {
        console.error('[SW] Sync failed:', error);
    }
}

// IndexedDB helpers
function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(QUEUE_STORE)) {
                db.createObjectStore(QUEUE_STORE, { keyPath: 'id', autoIncrement: true });
            }
        };
    });
}

function getAllFromStore(db, storeName) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.getAll();

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
    });
}

function deleteFromStore(db, storeName, id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.delete(id);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve();
    });
}

// ============================================
// MESSAGE HANDLER - Communication with app
// ============================================
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }

    if (event.data && event.data.type === 'QUEUE_REQUEST') {
        // Queue a request for later sync
        event.waitUntil(queueRequest(event.data.request));
    }
});

async function queueRequest(requestData) {
    try {
        const db = await openDatabase();
        const transaction = db.transaction(QUEUE_STORE, 'readwrite');
        const store = transaction.objectStore(QUEUE_STORE);

        await store.add({
            url: requestData.url,
            method: requestData.method,
            headers: requestData.headers,
            body: requestData.body,
            timestamp: Date.now(),
        });

        console.log('[SW] Request queued:', requestData.url);

        // Register for background sync
        if ('sync' in self.registration) {
            await self.registration.sync.register('sync-offline-queue');
        }
    } catch (error) {
        console.error('[SW] Failed to queue request:', error);
    }
}

console.log('[SW] Service Worker loaded');
