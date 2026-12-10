var C = "author-v65";
var F = ["./", "./index.html", "index.html", "./sheets.html", "sheets.html", "manifest.json", "icon.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(C).then(function (c) {
      return c.addAll(F);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (k) {
      return Promise.all(
        k.filter(function (x) { return x !== C; }).map(function (x) { return caches.delete(x); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;

  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request).then(function (resp) {
        if (resp && resp.status === 200 && resp.type === "basic") {
          var copy = resp.clone();
          caches.open(C).then(function (c) { c.put(e.request, copy); });
        }
        return resp;
      }).catch(function () {
        var url = e.request.url || "";
        if (url.indexOf("sheets.html") > -1) {
          return caches.match("sheets.html") || caches.match("./sheets.html");
        }
        return caches.match("index.html") || caches.match("./index.html");
      })
    );
    return;
  }

  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (r) {
      if (r) return r;
      return fetch(e.request).then(function (resp) {
        if (resp && resp.status === 200 && resp.type === "basic") {
          var copy = resp.clone();
          caches.open(C).then(function (c) { c.put(e.request, copy); });
        }
        return resp;
      });
    })
  );
});
