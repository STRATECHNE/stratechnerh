/* Stratéchne RH · Service worker
   Guarda só os arquivos do app (telas, estilos, ícones). Dados NÃO passam por aqui:
   ficam no offline.js, criptografados. Chamadas /api/ nunca são guardadas pelo service worker. */
const CACHE='stratechne-rh-v101-1';
const CORE=['/','/styles.css','/offline.js','/admissao.js','/base.js','/escalas.js','/rh.js','/certimport.js',
 '/manifest.webmanifest','/icons/apple-touch-icon.png','/icons/icon-192.png','/icons/icon-512.png','/icons/icon-maskable-512.png','/icons/favicon-32.png','/stratechne-st.png','/logo.webp','/fonts/playfair-display-latin-wght-normal.woff2','/fonts/montserrat-latin-wght-normal.woff2'];
const PAGE=()=>'/';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>fetch(u,{cache:'reload'}).then(r=>{if(r.ok)return c.put(u,r);}).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const req=e.request,u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==self.location.origin||u.pathname.startsWith('/api/'))return;
  if(req.mode==='navigate'){
    const page=PAGE(u.pathname);
    e.respondWith(fetch(req).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(page,c));}return r;})
      .catch(()=>caches.match(page).then(r=>r||caches.match('/'))));
    return;
  }
  /* arquivos do app: com internet, sempre a versão mais nova (e guarda cópia); sem internet, a cópia guardada */
  e.respondWith(fetch(req).then(r=>{if(r.ok&&/\.(js|css|png|webp|woff2|webmanifest)$/.test(u.pathname)){const c=r.clone();caches.open(CACHE).then(x=>x.put(u.pathname,c));}return r;})
    .catch(()=>caches.match(u.pathname).then(hit=>hit||Response.error())));
});
