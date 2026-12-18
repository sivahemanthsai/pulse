/* eslint-disable no-restricted-globals */
import { clientsClaim } from "workbox-core";
import { precacheAndRoute } from "workbox-precaching";
import { registerRoute } from "workbox-routing";
import { StaleWhileRevalidate, NetworkFirst, CacheFirst } from "workbox-strategies";
import { ExpirationPlugin } from "workbox-expiration";

clientsClaim();

// Precache CRA static assets
precacheAndRoute(self.__WB_MANIFEST);

// ✅ Cache API responses (tasks, submissions, attendance)
registerRoute(
  ({ url }) =>
    url.origin === "http://localhost:5000" && url.pathname.startsWith("/api"),
  new NetworkFirst({
    cacheName: "api-cache",
    networkTimeoutSeconds: 10, // fallback quickly if offline
    plugins: [
      new ExpirationPlugin({
        maxEntries: 50, // keep last 50 API calls
        maxAgeSeconds: 60 * 5, // 5 minutes
      }),
    ],
  })
);

// ✅ Cache uploaded files/images
registerRoute(
  ({ request }) => request.destination === "image",
  new CacheFirst({
    cacheName: "image-cache",
    plugins: [
      new ExpirationPlugin({
        maxEntries: 30, // only keep 30 images
        maxAgeSeconds: 60 * 60 * 24, // 1 day
      }),
    ],
  })
);

// ✅ Cache Google Fonts (if used in your app)
registerRoute(
  ({ url }) =>
    url.origin.includes("fonts.googleapis.com") ||
    url.origin.includes("fonts.gstatic.com"),
  new StaleWhileRevalidate({
    cacheName: "google-fonts-cache",
  })
);

// ✅ Fallback: if offline and request fails, return basic response
self.addEventListener("fetch", (event) => {
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() =>
        caches.match("/index.html")
      )
    );
  }
});
