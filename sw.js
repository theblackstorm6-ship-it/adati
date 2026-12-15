// opens at once from the saved copy and refreshes it in the background (a new version shows on the next open);
// the first open, and offline, use whatever is available
const C='adati-v5';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.hostname.endsWith('supabase.co'))return;
  const fresh=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r});
  e.waitUntil(fresh.catch(()=>{}));
  e.respondWith(caches.match(e.request).then(hit=>hit||fresh));
});
// daily reminder from the habit-push edge function
self.addEventListener('push',e=>{
  const d=e.data?e.data.json():{};
  e.waitUntil(self.registration.showNotification(d.title||'عاداتي',{body:d.body||'',icon:'icon-180.png',lang:'ar',dir:'rtl'}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')));
});
