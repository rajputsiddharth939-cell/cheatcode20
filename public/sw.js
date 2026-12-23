// CHEATCODE OG push service worker. Notifications only, no caching tricks.
self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = {}; }
  const title = data.title || "CHEATCODE OG";
  const options = {
    body: data.body || "Your OG card has an update.",
    icon: "/favicon-192.svg",
    badge: "/favicon-96.svg",
    data: { url: data.url || "/loyalty" },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/loyalty";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.includes("/loyalty") && "focus" in client) return client.focus();
      }
      return clients.openWindow(url);
    })
  );
});
