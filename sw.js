var CACHE = "latribu365-v167";
var FILES = ["./", "./index.html", "./css/app.css", "./js/app.js", "./js/logic.js", "./js/edu-seed.js", "./js/edu-library.js", "./js/catalog.js", "./js/market.js", "./js/seed.js", "./js/content.js", "./js/firebase-init.js", "./manifest.webmanifest", "./favicon.png", "./apple-touch-icon.png", "./icon-192.png", "./icon-512.png", "./img/whatsapp.png", "./img/n21-logo.png", "./img/n21-circle.png", "./img/nav-biz.png", "./img/nav-edu.png", "./img/nav-lead.png", "./img/tx-venta.png", "./img/tx-compra.png", "./img/tx-sacar.png", "./img/tx-ingresar.png", "./img/invoice-icon.png", "./img/quote-icon.png", "./img/n21-mark.png", "./img/quotes/moon.jpg", "./img/quotes/summit.jpg", "./img/quotes/sunrise.jpg", "./img/quotes/desk.jpg", "./img/quotes/calm.jpg", "./img/banks/nequi.png", "./img/banks/bancolombia.png", "./img/banks/daviplata.png", "./img/banks/davivienda.png", "./img/banks/bbva.png", "./img/banks/efectivo.png", "./img/banks/otro.png"];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.addAll(FILES); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  var url = new URL(event.request.url);
  if (url.pathname.indexOf("/api/") === 0) return;
  event.respondWith(
    fetch(event.request, { cache: "no-store" }).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
      return res;
    }).catch(function () {
      return caches.match(event.request).then(function (cached) {
        return cached || caches.match("./index.html");
      });
    })
  );
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var data = event.notification.data || {};
  var filter = data.filter || "";
  var target = "./?open=agenda" + (filter ? "&loyalty=" + encodeURIComponent(filter) : "");
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var client = list[i];
        if (client.url && "focus" in client) {
          client.postMessage({ type: "open-agenda", filter: filter });
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(target);
    })
  );
});
