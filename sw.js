/* HILL N GUN 서비스 워커
 * 캐시 우선(app shell)으로 오프라인 싱글플레이가 되게 합니다.
 * 게임을 새로 올리면 아래 CACHE 문자열을 반드시 바꾸세요. (예: hng-v17-3 → hng-v18-9)
 * 같은 출처 GET만 처리합니다. PeerJS 브로커·WebRTC·그 밖의 교차 출처 요청은 가로채지 않습니다.
 */
const CACHE='hng-v18-13';
const SHELL=[
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET') return;
  let url;
  try{ url=new URL(req.url); }catch(e){ return; }
  // 교차 출처(PeerJS 브로커, STUN/TURN, 그 외)는 손대지 않음. WebRTC 자체는 fetch가 아님.
  if(url.origin!==self.location.origin) return;
  // v18-9: 디자이너 샘플(sample-map/)은 서비스 워커가 손대지 않음 → 항상 네트워크에서 새로 받아요 (메인 index.html 로 바뀌지 않음)
  { const scope=new URL(self.registration.scope).pathname; if(url.pathname.startsWith(scope+'sample-map')) return; }

  event.respondWith((async()=>{
    const isDoc=req.mode==='navigate'||req.destination==='document';
    if(isDoc){
      const cached=(await caches.match('./index.html',{ignoreSearch:true}))
        ||(await caches.match('./',{ignoreSearch:true}))
        ||(await caches.match(req,{ignoreSearch:true}));
      if(cached) return cached;
      try{ return await fetch(req); }catch(e){
        return new Response('오프라인입니다. 연결을 확인한 뒤 다시 열어 주세요.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
      }
    }
    const cached=await caches.match(req,{ignoreSearch:true});
    if(cached) return cached;
    try{ return await fetch(req); }catch(e){
      return Response.error();
    }
  })());
});
