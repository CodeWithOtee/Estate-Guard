# 🔌 Offline Mode Documentation

## Overview

The Estate Visitor Control app now features **full offline support** with intelligent caching, background sync, and offline queue management. This ensures the app remains functional even without internet connectivity.

## Features

### ✅ What Works Offline

1. **View Cached Data**
   - Previously loaded visitor passes
   - Recent history
   - Resident information
   - Cached QR codes

2. **Create New Content**
   - Create visitor passes (synced when online)
   - Scan QR codes
   - Log entries/exits (queued for sync)
   - Take notes/incidents

3. **App Shell**
   - Full UI remains accessible
   - Navigation works normally
   - Forms are functional
   - All static assets cached

### ⚠️ Limitations When Offline

- Cannot fetch new data from server
- Real-time updates disabled
- Push notifications won't arrive
- Email/SMS sharing delayed until online
- New user authentication requires connection

## How It Works

### 1. Service Worker Architecture

The app uses a **Network-First** strategy with cache fallback:

```
Request → Try Network → Success? Cache & Return
                      ↓ Fail?
                   Try Cache → Found? Return
                             ↓ Not Found?
                          Offline Response
```

### 2. Caching Strategy

**Precached Assets (Immediate):**
- App shell (HTML, CSS, JS)
- Icons and manifest
- Offline fallback page

**Runtime Cache (On-Demand):**
- API responses
- User data
- Images and media
- Dynamic content

**Cache Versioning:**
- Version: `v1`
- Old caches automatically cleaned on update

### 3. Background Sync

When offline, failed requests are:
1. Queued in IndexedDB
2. Automatically retried when connection restored
3. Synced in background (even if app closed)

## User Experience

### Online Status Indicator

The app displays a status banner at the top-right:

- **🟢 Online**: No indicator (normal operation)
- **🟡 Offline Mode**: Yellow banner with queue count
- **🔵 Syncing**: Blue banner with spinner
- **🟢 Back Online**: Green confirmation

### Offline Page

If you navigate to an uncached page while offline, you'll see:
- Friendly offline message
- List of available offline features
- Retry button
- Automatic retry when connection restored

## Technical Details

### Service Worker Events

**Install:**
```javascript
- Precache essential assets
- Skip waiting for activation
```

**Activate:**
```javascript
- Clean up old caches
- Claim all clients
```

**Fetch:**
```javascript
- Network-first for API
- Cache-first for static assets
- Offline fallback for failures
```

**Sync:**
```javascript
- Process offline queue
- Retry failed requests
- Notify app of completion
```

**Push:**
```javascript
- Show notifications
- Handle user interactions
```

### IndexedDB Structure

**Database:** `estate-offline-db`
**Version:** 1
**Store:** `offline-queue`

**Queue Item Schema:**
```typescript
{
  id: number (auto-increment),
  url: string,
  method: string,
  headers: object,
  body: string | null,
  timestamp: number
}
```

### API Integration

Use the `useOfflineSync` hook in your components:

```typescript
import { useOfflineSync } from '@/lib/hooks/useOfflineSync';

function MyComponent() {
  const { isOnline, isSyncing, queuedItems, queueRequest } = useOfflineSync();
  
  const handleSubmit = async (data) => {
    if (!isOnline) {
      // Queue for later sync
      await queueRequest('/api/passes', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      toast.success('Saved! Will sync when online.');
    } else {
      // Normal API call
      await fetch('/api/passes', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    }
  };
}
```

## Testing Offline Mode

### Chrome DevTools

1. Open DevTools (F12)
2. Go to **Network** tab
3. Select **Offline** from throttling dropdown
4. Test app functionality

### Application Tab

1. Open DevTools → **Application**
2. View **Service Workers** status
3. Inspect **Cache Storage**
4. Check **IndexedDB** queue

### Manual Testing

1. **Disconnect Wi-Fi/Ethernet**
2. Navigate through the app
3. Create a visitor pass
4. Reconnect internet
5. Verify automatic sync

## Performance Metrics

### Cache Sizes

- **Precache**: ~500KB (app shell)
- **Runtime Cache**: ~2-5MB (user data)
- **Total Limit**: 50MB (browser quota)

### Sync Performance

- **Queue Processing**: ~100ms per item
- **Retry Interval**: Immediate on reconnect
- **Background Sync**: Up to 12 hours retention

## Browser Support

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| Service Worker | ✅ | ✅ | ✅ | ✅ |
| Cache API | ✅ | ✅ | ✅ | ✅ |
| IndexedDB | ✅ | ✅ | ✅ | ✅ |
| Background Sync | ✅ | ❌ | ❌ | ✅ |
| Push Notifications | ✅ | ✅ | ❌ | ✅ |

**Note:** On browsers without Background Sync, sync happens when app is reopened.

## Troubleshooting

### Service Worker Not Registering

**Check:**
- HTTPS enabled (required for SW)
- `/sw.js` file exists in public folder
- No console errors
- Browser supports Service Workers

**Fix:**
```bash
# Clear browser cache
# Hard reload: Ctrl+Shift+R (Windows) / Cmd+Shift+R (Mac)
```

### Cache Not Updating

**Solution:**
```javascript
// In DevTools → Application → Service Workers
// Click "Unregister" then reload page
```

### Offline Queue Not Syncing

**Check:**
1. Online status indicator shows "Online"
2. IndexedDB has queued items
3. No console errors
4. Service Worker is active

**Manual Trigger:**
```javascript
// In console:
navigator.serviceWorker.ready.then(reg => {
  reg.sync.register('sync-offline-queue');
});
```

## Best Practices

### For Developers

1. **Always handle offline state**
   ```typescript
   if (!navigator.onLine) {
     // Queue or show message
   }
   ```

2. **Provide feedback**
   ```typescript
   toast.info('Offline - changes will sync later');
   ```

3. **Optimize cache size**
   - Only cache essential data
   - Set expiration policies
   - Clean old entries

4. **Test offline scenarios**
   - Create content offline
   - Navigate while offline
   - Verify sync on reconnect

### For Users

1. **Check status indicator** before important actions
2. **Wait for sync** after reconnecting
3. **Don't close app** immediately after reconnecting
4. **Clear cache** if experiencing issues

## Future Enhancements

- [ ] Periodic background sync
- [ ] Conflict resolution for simultaneous edits
- [ ] Offline-first data layer
- [ ] Selective sync (priority queue)
- [ ] Cache size management UI
- [ ] Offline analytics

## Resources

- [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Cache API](https://developer.mozilla.org/en-US/docs/Web/API/Cache)
- [Background Sync](https://developer.chrome.com/docs/workbox/modules/workbox-background-sync/)
- [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)

---

**Version:** 1.0.0  
**Last Updated:** 2025-11-28  
**Status:** ✅ Production Ready
