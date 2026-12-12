/* বাংলাদেশ Civ — সার্ভিস ওয়ার্কার (অফলাইন ক্যাশ) v7 */
const CACHE = "bdciv-v9";
const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./v3.js",
  "./v4.js",
  "./v5.js",
  "./data.js",
  "./geo.js",
  "./upazila.js",
  "./favicon.svg",
  "./og-banner.svg",
  "./manifest.json",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(ASSETS.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  // পেজ নেভিগেশন: নেটওয়ার্ক-ফার্স্ট; নেটওয়ার্ক ব্যর্থ হলেই ক্যাশ, কখনো undefined নয়
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put("./index.html", copy));
          }
          return res;
        })
        .catch(() =>
          caches.match("./index.html", { ignoreSearch: true })
            .then((hit) => hit || caches.match("./", { ignoreSearch: true }))
            .then((hit) => hit || new Response("অফলাইন — ইন্টারনেট সংযোগ নেই, আবার চেষ্টা করুন", {
              status: 503,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            }))
        )
    );
    return;
  }

  // অন্যান্য রিসোর্স: ক্যাশ-ফার্স্ট + ব্যাকগ্রাউন্ডে আপডেট
  e.respondWith(
    caches.match(e.request).then((hit) => {
      const net = fetch(e.request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      }).catch(() => hit || new Response("", { status: 504 }));
      return hit || net;
    })
  );
});
