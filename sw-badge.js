/* أضيفي في أول sw.js سطر واحد:  importScripts("sw-badge.js");
   يضع نقطة على أيقونة التطبيق لو فات أكتر من يومين من غير فتحه (تظهر على الأجهزة اللي بتدعم المزامنة الدورية). */
const BADGE_AFTER_MS=2*24*3600*1000;
function atharLastOpen(){
  return new Promise(res=>{
    try{
      const r=indexedDB.open("athar-badge",1);
      r.onupgradeneeded=()=>r.result.createObjectStore("kv");
      r.onerror=()=>res(0);
      r.onsuccess=()=>{try{const g=r.result.transaction("kv").objectStore("kv").get("lastOpen");g.onsuccess=()=>res(+g.result||0);g.onerror=()=>res(0)}catch(e){res(0)}};
    }catch(e){res(0)}
  });
}
self.addEventListener("periodicsync",e=>{
  if(e.tag!=="athar-badge")return;
  e.waitUntil((async()=>{
    const last=await atharLastOpen();
    if(last&&Date.now()-last>=BADGE_AFTER_MS&&self.navigator&&navigator.setAppBadge)await navigator.setAppBadge();
  })());
});
