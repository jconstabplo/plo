/* PLO Reports Portal: opens the newest page from the web every time, and the last one when there is no internet.
   Only the locked page is kept here. No case data, key or password is ever stored by this file. */
const BOX = "plo-page-1";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(BOX).then((c) => c.add(new Request(new URL("./", self.registration.scope).href, { cache: "no-cache" }))).catch(() => {})); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const q = e.request;
  if (q.method !== "GET" || q.headers.has("range")) return;
  const home = new URL("./", self.registration.scope).href, u = new URL(q.url), at = u.origin + u.pathname, nav = q.mode === "navigate", rest = at.startsWith(home) ? at.slice(home.length) : "?";
  const main = nav && (rest === "" || rest === "index.html"), ver = !nav && /^v\d+\.html$/.test(rest) && q.cache !== "no-store";
  if (!main && !ver) return;
  const key = main ? home : at;
  e.respondWith((async () => {
    try {
      /* a network that neither answers nor refuses: after 6 seconds the saved page opens instead of a blank wait */
      const kept = await caches.match(key), ask = fetch(at, { cache: "no-cache", credentials: "same-origin" });
      const r = await (kept ? Promise.race([ask, new Promise((_, no) => setTimeout(() => no(new Error("slow")), 6000))]) : ask);
      if (!r.ok) { if (ver) return r; throw new Error("answer " + r.status); }
      const c = await caches.open(BOX), k = r.clone();
      e.waitUntil((async () => {
        await c.put(key, k);
        const old = (await c.keys()).map((x) => x.url).filter((x) => /\/v\d+\.html$/.test(x) && x !== key).sort();
        if (ver) for (const x of old.slice(0, -1)) await c.delete(x);
      })().catch(() => {}));
      return r;
    } catch (x) {
      const old = await caches.match(key);
      return old || Response.error();
    }
  })());
});
