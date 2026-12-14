// Shot Caller offline helper: keeps the app and its reading tools on the phone so it opens fast, even with weak signal.
const CACHE='shotcaller-v1';
const CORE=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','privacy.html'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url); if(u.origin!==location.origin) return;          // card lookups and pictures go straight to Scryfall
  const page=r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)||u.pathname.endsWith('.html');
  if(page){ // newest version when online, saved copy when offline
    e.respondWith(fetch(r).then(res=>{ const copy=res.clone(); caches.open(CACHE).then(c=>c.put(r,copy)); return res; }).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));
    return; }
  // the scanner, fonts and icons rarely change: use the saved copy, fetch it once if missing
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{ if(res.ok){ const copy=res.clone(); caches.open(CACHE).then(c=>c.put(r,copy)); } return res; })));
});
