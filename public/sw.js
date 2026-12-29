// Cheaters Club push service worker. Notifications only, no caching tricks.
function safeUrl(raw) {
  try {
    const url = new URL(raw || "/cheaters-club", self.location.origin);
    // Only ever open same-origin pages from a push payload.
    return url.origin === self.location.origin ? url.href : self.location.origin + "/cheaters-club";
  } catch (e) {
    return self.location.origin + "/cheaters-club";
  }
}

self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = {}; }
  const title = data.title || "Cheaters Club";
  const options = {
    body: data.body || "Your Cheaters Club card has an update.",
    icon: "/favicon-512.png?v=20261229-buffuicon",
    badge: "/favicon-192.png?v=20261229-buffuicon",
    data: { url: safeUrl(data.url) },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = safeUrl(event.notification.data && event.notification.data.url);
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        try {
          const clientUrl = new URL(client.url);
          if (clientUrl.origin === self.location.origin && clientUrl.pathname.startsWith("/cheaters-club") && "focus" in client) return client.focus();
        } catch (e) { /* ignore unparseable client URLs */ }
      }
      return clients.openWindow(url);
    })
  );
});
