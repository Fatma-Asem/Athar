/* أثر: ملف الخدمة. يحفظ هيكل التطبيق فقط ويجلب الجديد أولًا حتى لا تبقى نسخة قديمة */
const V="athar-v1";
const SHELL=["./","index.html","about.html","terms.html","privacy.html","site.webmanifest","favicon.ico","favicon-32.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>null)))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin)return;          /* الواجهات والصوت والخطوط من الشبكة مباشرة */
  if(/\/tafsir\/|\.json$/.test(u.pathname)&&!/webmanifest/.test(u.pathname))return;   /* ملفات التفسير الكبيرة لا تُحفظ هنا */
  const html=r.mode==="navigate"||/\.html$/.test(u.pathname)||u.pathname.endsWith("/");
  if(html){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match("index.html"))));
  }else{
    e.respondWith(caches.match(r).then(m=>{const f=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>m);return m||f}));
  }
});
