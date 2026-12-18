/* سرویس‌ورکر: فقط ظاهر سایت (HTML، CSS، JS) را برای کار بدون اینترنت نگه می‌دارد.
   فایل‌های صوتی و فونت آنلاین ذخیره نمی‌شوند. اول شبکه، و اگر قطع بود نسخه ذخیره‌شده. */
const CACHE = "luqman-v2";
const AUDIO_CACHE = "luqman-audio-v1";
const SHELL = ["./", "index.html", "style.css", "script.js", "admin.html", "arabic.html"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== AUDIO_CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (/\.mp3$/i.test(url.pathname)) { e.respondWith(serveAudio(req)); return; }
  if (req.headers.has("range")) return;
  e.respondWith(
    fetch(req)
      .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("index.html")))
  );
});

/* صوت: اگر کاربر دانلود کرده باشد از حافظه (با پشتیبانی Range برای پرش به ثانیه آیه)، وگرنه از شبکه */
async function serveAudio(req) {
  const cache = await caches.open(AUDIO_CACHE);
  const hit = await cache.match(req.url);
  if (!hit) return fetch(req);
  const range = req.headers.get("range");
  if (!range) return hit;
  const buf = await hit.arrayBuffer();
  const size = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  if (!m) return hit;
  let start, end;
  if (m[1] === "") { start = Math.max(0, size - Number(m[2])); end = size - 1; }
  else { start = Number(m[1]); end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1); }
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
  return new Response(buf.slice(start, end + 1), { status: 206, headers: {
    "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Content-Length": String(end - start + 1),
    "Content-Range": `bytes ${start}-${end}/${size}` } });
}
