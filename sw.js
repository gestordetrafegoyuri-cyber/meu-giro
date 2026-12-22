// Guarda o app no aparelho: abre na hora, sem recarregar a tela. Versão nova baixa em silêncio e entra na abertura seguinte.
// A cada publicação, mude o número aqui e em todos os ?v= do index.html.
const V='meu-giro-13',A=['./','inicio.js','estilo.css','figtree.woff2','supabase.js','config.js','exemplo.js','app.js','manifest.webmanifest','icone-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(a=>new Request(a,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('meu-giro-')&&x!==V).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||/\/lembrete\./.test(u.pathname))return;
 e.respondWith(caches.open(V).then(async c=>(await c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true}))||fetch(r)))});
