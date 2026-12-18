// ネット優先（更新がすぐ届く）。取得できないときだけキャッシュを使う。
const C='bio-drill-v21';
const FILES=['./','index.html','style.css','bcalc.js','data_bio.js','data_kiso2.js','graph_kiso.js','data_bio2.js','data_tbl.js','data_bio3.js','exp_more.js','data_tbl2.js','data_k5.js','calc_more.js','exp_v2.js','tf.js','res.js','res2.js','res3.js','exp_more2.js','variety.js','fx.js','app.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','icon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('./'))))});
