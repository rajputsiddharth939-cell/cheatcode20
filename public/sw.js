// Cheaters Club push service worker. Notifications only, no caching tricks.
self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = {}; }
  const title = data.title || "Cheaters Club";
  const options = {
    body: data.body || "Your Cheaters Club card has an update.",
    icon: "/favicon-192.svg",
    badge: "/favicon-96.svg",
    data: { url: data.url || "/cheaters-club" },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/cheaters-club";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.includes("/cheaters-club") && "focus" in client) return client.focus();
      }
      return clients.openWindow(url);
    })
  );
});
