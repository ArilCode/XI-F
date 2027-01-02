// Selalu coba jaringan dulu; cache hanya dipakai saat offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        const salin = r.clone();
        if (r.ok) caches.open('kelas-v1').then(c => c.put(e.request, salin));
        return r;
      })
      .catch(() => caches.match(e.request)),
  );
});
