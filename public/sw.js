// Service worker sederhana: membuat aplikasi bisa dipasang dan cangkangnya tetap terbuka saat sinyal buruk.
// Permintaan ke Supabase (domain lain) tidak pernah disentuh, jadi data selalu segar dan aman.
const V = 'kasbank-v2'
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(['/', '/manifest.webmanifest', '/icons/icon-192.png'])).then(() => self.skipWaiting()))
})
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', e => {
  const r = e.request
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return
  if (r.mode === 'navigate') {            // halaman: coba jaringan dulu agar selalu versi terbaru
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put('/', cp)); return res }).catch(() => caches.match('/')))
    return
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {   // aset ber-hash: simpan, pakai dari cache
    if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)) }
    return res
  })))
})
