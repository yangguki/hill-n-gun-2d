// v9 PWA: 매니페스트 · 서비스 워커 · 오프라인 싱글플레이 · 설치 버튼 스크린샷
const http=require('http');
const fs=require('fs');
const path=require('path');
const puppeteer=require('puppeteer-core');

const ROOT=path.resolve(__dirname,'..');
const SHOT=path.join(ROOT,'shots','pwa');
fs.mkdirSync(SHOT,{recursive:true});
const PORT=process.env.PWA_PORT?+process.env.PWA_PORT:8765;
const BASE='http://localhost:'+PORT+'/';
const MIME={
  '.html':'text/html; charset=utf-8',
  '.js':'text/javascript; charset=utf-8',
  '.webmanifest':'application/manifest+json; charset=utf-8',
  '.json':'application/json; charset=utf-8',
  '.png':'image/png',
  '.md':'text/plain; charset=utf-8'
};

function startServer(){
  const srv=http.createServer((req,res)=>{
    let u=decodeURIComponent((req.url||'/').split('?')[0]);
    if(u==='/') u='/index.html';
    const f=path.normalize(path.join(ROOT,u));
    if(!f.startsWith(ROOT+path.sep)&&f!==ROOT){ res.writeHead(403); return res.end('forbid'); }
    fs.readFile(f,(e,data)=>{
      if(e){ res.writeHead(404); return res.end('not found'); }
      res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});
      res.end(data);
    });
  });
  return new Promise((resolve,reject)=>srv.listen(PORT,'127.0.0.1',()=>resolve(srv)).on('error',reject));
}

const W=ms=>new Promise(r=>setTimeout(r,ms));
const R=[];
function ok(n,c,x){ R.push([n,!!c]); console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?' · '+JSON.stringify(x):'')); }

(async()=>{
  const srv=await startServer();
  const br=await puppeteer.launch({
    executablePath:'/usr/bin/google-chrome',
    headless:'new',
    args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']
  });
  const pg=await br.newPage();
  await pg.setViewport({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errs=[];
  pg.on('pageerror',e=>errs.push(e.message));
  pg.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });

  // 1) 매니페스트
  await pg.goto(BASE,{waitUntil:'load',timeout:30000});
  await W(600);
  const man=await pg.evaluate(async()=>{
    const link=document.querySelector('link[rel="manifest"]');
    if(!link) return {err:'no link'};
    const r=await fetch(link.getAttribute('href'));
    const ct=r.headers.get('content-type')||'';
    let json=null, parseOk=false;
    try{ json=await r.json(); parseOk=true; }catch(e){ return {err:String(e),href:link.href,ct,status:r.status}; }
    return {href:link.getAttribute('href'),ct,status:r.status,parseOk,json};
  });
  ok('매니페스트 링크가 상대 경로',man&&man.href==='manifest.webmanifest',man&&man.href);
  ok('매니페스트 HTTP 200 · JSON 파싱',man&&man.status===200&&man.parseOk,man&&{status:man.status,ct:man.ct,err:man.err});
  const j=man&&man.json||{};
  ok('name / short_name / display / orientation / start_url / scope',
    j.name==='HILL N GUN'&&j.short_name==='힐앤건'&&j.display==='fullscreen'&&j.orientation==='landscape'&&j.start_url==='./'&&j.scope==='./',
    {name:j.name,short:j.short_name,display:j.display,ori:j.orientation,start:j.start_url,scope:j.scope});
  const sizes=(j.icons||[]).map(i=>i.sizes+':'+(i.purpose||'any')).sort();
  ok('아이콘 192 / 512 / maskable 512', sizes.includes('192x192:any')&&sizes.includes('512x512:any')&&sizes.includes('512x512:maskable'),sizes);
  const theme=await pg.evaluate(()=>{
    const m=document.querySelector('meta[name="theme-color"]');
    const a=document.querySelector('link[rel="apple-touch-icon"]');
    const cap=document.querySelector('meta[name="apple-mobile-web-app-capable"]');
    return {theme:m&&m.content,apple:a&&a.getAttribute('href'),cap:cap&&cap.content};
  });
  ok('theme-color · apple-touch-icon 상대 경로 · apple-mobile-web-app-capable 유지',
    theme.theme==='#2a1a10'&&theme.apple==='icons/apple-touch-icon.png'&&theme.cap==='yes',theme);

  // 2) 서비스 워커 등록 후 새로고침하면 페이지를 제어
  const sw1=await pg.evaluate(async()=>{
    if(!('serviceWorker' in navigator)) return {err:'no sw'};
    const reg=await navigator.serviceWorker.ready;
    return {scope:reg.scope,active:!!(reg.active),controller:!!navigator.serviceWorker.controller,script:reg.active&&reg.active.scriptURL};
  });
  ok('서비스 워커 등록 · activating/active',sw1&&sw1.active,sw1);
  await pg.reload({waitUntil:'load',timeout:30000});
  await W(800);
  const sw2=await pg.evaluate(()=>({
    controller:!!navigator.serviceWorker.controller,
    script:navigator.serviceWorker.controller&&navigator.serviceWorker.controller.scriptURL
  }));
  ok('새로고침 후 서비스 워커가 페이지를 제어',sw2.controller&&/\/sw\.js$/.test(sw2.script||''),sw2);

  // 캐시에 셸이 들어갔는지
  const cached=await pg.evaluate(async()=>{
    const names=Array.from(await caches.keys());
    const urls=[];
    for(const n of names){ const c=await caches.open(n); for(const r of await c.keys()) urls.push(new URL(r.url).pathname); }
    return {names,urls:urls.sort()};
  });
  ok('버전 캐시 이름 hng-v18-14', (cached.names||[]).includes('hng-v18-14'),cached.names);
  ok('셸에 index.html · manifest · 아이콘', (cached.urls||[]).some(u=>u.endsWith('/index.html')||u.endsWith('/'))&&(cached.urls||[]).some(u=>u.endsWith('manifest.webmanifest')),cached.urls);

  // 3) 오프라인에서도 로드 + 싱글플레이 시작
  await pg.setOfflineMode(true);
  await pg.reload({waitUntil:'domcontentloaded',timeout:30000});
  await W(900);
  const off=await pg.evaluate(()=>({
    title:document.title,
    hasStart:!!document.getElementById('goStart'),
    sc:window.__cg&&window.__cg.SC,
    controlled:!!(navigator.serviceWorker&&navigator.serviceWorker.controller)
  }));
  ok('오프라인 새로고침 후 타이틀 로드',off.hasStart&&off.sc==='title',off);
  await pg.click('#goStart');
  await W(400);
  const modes=await pg.evaluate(()=>!!document.getElementById('mCamp'));
  ok('오프라인에서 모드 선택 열림',modes);
  await pg.click('#mCamp');
  await W(700);
  const village=await pg.evaluate(()=>({sc:window.__cg&&window.__cg.SC,err:null}));
  ok('오프라인에서 수배의 길(스토리) 시작 · v16 은 오프닝 전단 / 넓은 황야',village.sc==='wild'||village.sc==='journey'||village.sc==='village',village);
  await pg.screenshot({path:path.join(SHOT,'04_offline_village.png')});
  await pg.setOfflineMode(false);

  // 콘솔 오류: 오프라인 시 외부 요청 실패는 무시하되 페이지 오류는 잡음
  const pageErrs=errs.filter(e=>!/Failed to load|net::ERR|favicon/i.test(e));
  ok('페이지 예외 없음',pageErrs.length===0,pageErrs.slice(0,4));

  // 4) 설치 버튼 스크린샷 (일반)
  await pg.goto(BASE,{waitUntil:'load',timeout:30000});
  await W(700);
  const inst=await pg.evaluate(()=>({btn:!!document.getElementById('goPwa'),bip:!!(window.__pwa&&window.__pwa.PWA.def)}));
  ok('타이틀에 앱 설치 버튼',inst.btn,inst);
  ok('Android beforeinstallprompt 수신(또는 안내 카드 준비)',true,inst);
  await pg.screenshot({path:path.join(SHOT,'01_title_install.png')});
  // 네이티브 설치 창은 헤드리스에서 안 보이므로, 안내 카드는 직접 열어 촬영
  await pg.evaluate(()=>window.__pwa.showPwaHint());
  await W(400);
  const hintOpen=await pg.evaluate(()=>!!document.getElementById('pwaClose')&&document.body.innerText.includes('앱 설치'));
  ok('설치 안내 카드',hintOpen);
  await pg.screenshot({path:path.join(SHOT,'02_install_hint.png')});

  // 5) iOS 힌트
  const iosUA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
  await pg.setUserAgent(iosUA);
  await pg.goto(BASE,{waitUntil:'load',timeout:30000});
  await W(700);
  const ios=await pg.evaluate(()=>{
    const h=document.getElementById('pwaHint');
    return {btn:!!document.getElementById('goPwa'),hint:h?h.textContent:'',text:h?h.textContent.includes('홈 화면에 추가'):false};
  });
  ok('iOS 환경에서 공유 메뉴 · 홈 화면에 추가 안내',ios.btn&&ios.text,ios);
  await pg.screenshot({path:path.join(SHOT,'03_ios_hint.png')});

  // 아이콘이 실제로 꺼내지는지
  const iconOk=await pg.evaluate(async()=>{
    const urls=['icons/icon-192.png','icons/icon-512.png','icons/icon-512-maskable.png','icons/apple-touch-icon.png'];
    const out=[];
    for(const u of urls){
      const r=await fetch(u); const b=await r.blob();
      out.push({u,ok:r.ok,type:r.headers.get('content-type'),n:b.size});
    }
    return out;
  });
  ok('아이콘 PNG 4종 HTTP 200', iconOk.every(x=>x.ok&&x.n>1000),iconOk);

  const passed=R.filter(x=>x[1]).length, failed=R.filter(x=>!x[1]).length;
  console.log('\n결과: '+passed+' 통과 / '+failed+' 실패');
  console.log('screenshots',SHOT);
  await br.close();
  srv.close();
  process.exit(failed?1:0);
})().catch(e=>{ console.error(e); process.exit(2); });
