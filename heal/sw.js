/* HILL N GUN 서비스 워커
 * 캐시 우선(app shell)으로 오프라인 싱글플레이가 되게 합니다.
 * 게임을 새로 올리면 아래 CACHE 문자열을 반드시 바꾸세요. (예: hng-v17-3 → hng-v18-9)
 * v18-17: 문서(index.html)는 네트워크 우선(캐시 무시하고 새로 확인) → 오프라인·느릴 때만 캐시. 설치할 때도 브라우저 HTTP 캐시를 건너뛰어요
 *   (예전엔 HTTP 캐시에 남은 옛 index.html 이 새 캐시 이름으로 저장돼 '갑자기 예전 판'이 나올 수 있었어요).
 * 같은 출처 GET만 처리합니다. PeerJS 브로커·WebRTC·그 밖의 교차 출처 요청은 가로채지 않습니다.
 */
const CACHE='hng-exp-heal-1';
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
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    // v18-17: addAll 은 HTTP 캐시를 그대로 써서 옛 파일이 새 캐시에 들어갈 수 있어요 → 항상 서버에서 새로 받아요
    await Promise.all(SHELL.map(async u=>{ const res=await fetch(new Request(u,{cache:'reload'})); if(!res.ok) throw new Error('shell '+u+' '+res.status); await cache.put(u,res); }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

const NET_WAIT=4000; // 문서는 이만큼만 기다려 보고 안 오면 캐시로
function isAppDoc(res){ try{ return res&&res.ok&&res.type==='basic'&&/text\/html/i.test(res.headers.get('Content-Type')||''); }catch(e){ return false; } }
async function shellMatch(req){
  const cache=await caches.open(CACHE); // 지금 버전 캐시만 봐요 (옛 캐시가 남아 있어도 안 섞여요)
  return (await cache.match('./index.html',{ignoreSearch:true}))||(await cache.match('./',{ignoreSearch:true}))||(await cache.match(req,{ignoreSearch:true}));
}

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
      // v18-17: 네트워크 우선 (HTTP 캐시를 다시 확인) · 실패/느림이면 이 버전의 캐시
      try{
        const net=fetch(req,{cache:'no-cache'});
        const res=await Promise.race([net,new Promise((_,rej)=>setTimeout(()=>rej(new Error('slow')),NET_WAIT))]);
        if(isAppDoc(res)){ const copy=res.clone(); event.waitUntil((async()=>{ try{ const c=await caches.open(CACHE); await c.put('./index.html',copy); }catch(e){} })()); }
        return res;
      }catch(e){
        const cached=await shellMatch(req);
        if(cached) return cached;
        try{ return await fetch(req); }catch(e2){
          return new Response('오프라인입니다. 연결을 확인한 뒤 다시 열어 주세요.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
        }
      }
    }
    const cache=await caches.open(CACHE);
    const cached=await cache.match(req,{ignoreSearch:true});
    if(cached) return cached;
    try{ return await fetch(req); }catch(e){
      return Response.error();
    }
  })());
});
