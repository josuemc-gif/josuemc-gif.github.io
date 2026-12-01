
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const pwaServiceWorker = {
  name: 'autodash-pwa-service-worker',
  apply: 'build',
  generateBundle(_options, bundle) {
    const precacheFiles = [...new Set([
      'index.html',
      'manifest.webmanifest',
      'pwa-icon-192.png',
      'pwa-icon-512.png',
      ...Object.values(bundle)
        .filter((item) => item.fileName !== 'sw.js' && (item.type === 'asset' || item.type === 'chunk'))
        .map((item) => item.fileName),
    ])]
    const cacheName = `autodash-shell-${Date.now().toString(36)}`
    const source = `
const SHELL_CACHE = ${JSON.stringify(cacheName)}
const RUNTIME_CACHE = 'autodash-runtime'
const PRECACHE_URLS = ${JSON.stringify(precacheFiles)}.map((path) => new URL(path, self.registration.scope).href)
const INDEX_URL = new URL('index.html', self.registration.scope).href

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith('autodash-shell-') && key !== SHELL_CACHE)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then((response) => response.ok
        ? response
        : caches.match(INDEX_URL).then((cached) => cached || response))
        .catch(() => caches.match(INDEX_URL).then((cached) => cached || Response.error())),
    )
    return
  }

  if (request.headers.has('range')) return

  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      if (!response.ok || response.type !== 'basic') return response
      return caches.open(RUNTIME_CACHE)
        .then((cache) => cache.put(request, response.clone()))
        .then(() => response)
    })),
  )
})
`

    this.emitFile({ type: 'asset', fileName: 'sw.js', source })
  },
}

export default defineConfig({
  base: '/',
  plugins: [react(), pwaServiceWorker],
  server: {
    port: 5173,
    strictPort: true,
  },
})
