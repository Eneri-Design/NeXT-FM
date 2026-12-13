// NeXT FM service worker. Bump V when you want every visitor to refresh cached files.
const V="nextfm-v5",PRE=["./","index.html","about.html","shows.html","presenters.html","podcasts.html","news.html","advertise.html","competitions.html","events.html","careers.html","contact.html","style.css","app.js","manifest.webmanifest","favicon.ico","favicon-32.png","apple-touch-icon.png","assets/icon-192.png","assets/icon-512.png","assets/logo-next-fm-orange.png","assets/logo-next-fm-white.png","assets/dstv-logo.png","assets/fonts/ubuntu-latin-300-normal.woff2","assets/fonts/ubuntu-latin-400-normal.woff2","assets/fonts/ubuntu-latin-500-normal.woff2","assets/fonts/ubuntu-latin-700-normal.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const put=(r,x)=>{if(x.ok){const c=x.clone();caches.open(V).then(k=>k.put(r,c))}return x};
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
 if(r.method!="GET"||u.origin!=location.origin)return; // the live stream, weather and banner sheet are never touched
 const fresh=["document","script","style"].includes(r.destination)||u.pathname.endsWith(".webmanifest");
 if(fresh){e.respondWith(Promise.race([fetch(r).then(x=>put(r,x)),new Promise((_,j)=>setTimeout(j,4500))]).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("index.html"))));return}
 e.respondWith(caches.match(r).then(m=>{const n=fetch(r).then(x=>put(r,x)).catch(()=>m);return m||n}))});
