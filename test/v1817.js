// v18-17 「갑자기 예전 맵으로 돌아가요」 고침: 새 황야(a1w · a2w · a3w) · 고을(jo) · 마을(town) 이 예전 황야('wild')로 튕기지 않아요
// 저장 → 새로고침 · 호루라기 · 쓰러졌다 일어나기 · 마을 시설 · 세계 지도 · 보스 이긴 뒤 · 예전 저장 모양 · ?wide=0 · 서비스 워커 · 창 여러 개
const L=require('./lib.js'), fs=require('fs'), http=require('http'), path=require('path'), puppeteer=require('puppeteer-core');
const ROOT='/workspace/healngun-western-demo/v17/', SH=ROOT+'shots/v1817/'; fs.mkdirSync(SH,{recursive:true});
const FILE='file://'+ROOT+'index.html';
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x).slice(0,260):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x).slice(0,900):''); } };
const BAN=[String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)];
const A1D={done:1,board:1,st:7,clue:[1,1,1],log:{board:1},v:1,bob:1,paid:1}, A2D={st:3,v:1,fox:1,done:1}, A3D={st:3,v:1,met:1,done:1,dok:1,seal:1};
const P={a1w:[400,2000],a2w:[400,2000],a3w:[2300,1900],town:[1480,905],jo:[340,900],wild:[900,1000]};
// [이름, 저장 모양, 저장된 지도, 새로 열었을 때 기대하는 지도]
const RELOAD=[
 ['1막 진행 · a1w',{a1:{st:3,clue:[1,0,0],log:{},v:1}},'a1w','a1w'],
 ['1막 진행 · 마을',{a1:{st:3,clue:[1,0,0],log:{},v:1}},'town','town'],
 ['1막 보스 이긴 직후(done) · a1w',{a1:A1D,a2:{st:0,v:1}},'a1w','a1w'],
 ['2막 진행 · a2w',{a1:A1D,a2:{st:1,v:1}},'a2w','a2w'],
 ['2막 진행 · 1막 지도(a1w)에 남은 저장',{a1:A1D,a2:{st:1,v:1}},'a1w','a1w'],
 ['2막 보스 이긴 직후(done) · a2w',{a1:A1D,a2:A2D},'a2w','a2w'],
 ['2막 진행 · 예전 조선 문틀 먼저 지나감(jo.entered) · a2w',{a1:A1D,a2:{st:1,v:1},jo:{entered:1}},'a2w','a2w'],
 ['2막 진행 · jo.boss=1 · a2w',{a1:A1D,a2:{st:1,v:1},jo:{boss:1,entered:1}},'a2w','a2w'],
 ['3막 진행 · a3w',{a1:A1D,a2:A2D,a3:{st:1,v:1,met:1},jo:{entered:1}},'a3w','a3w'],
 ['3막 진행 · 도깨비 고을',{a1:A1D,a2:A2D,a3:{st:1,v:1,met:1},jo:{entered:1}},'jo','jo'],
 ['3막 보스 이긴 직후(done) · a3w',{a1:A1D,a2:A2D,a3:A3D,jo:{entered:1}},'a3w','a3w'],
 ['3막 끝 · 도깨비 고을',{a1:A1D,a2:A2D,a3:A3D,jo:{entered:1}},'jo','jo'],
 ['3막 끝 · 마을',{a1:A1D,a2:A2D,a3:A3D,jo:{entered:1}},'town','town'],
 // 예전 황야('wild')로 저장돼 있는데 새 황야가 있는 막이면 → 그 막의 새 황야 (호루라기 같은 예전 길로 튕겨 있던 저장도 고쳐져요)
 ['1막 진행 · 예전 황야로 저장돼 있음',{a1:{st:3,clue:[1,0,0],log:{},v:1}},'wild','a1w'],
 ['2막 진행 · 예전 황야로 저장돼 있음',{a1:A1D,a2:{st:1,v:1}},'wild','a2w'],
 ['3막 진행 · 예전 황야로 저장돼 있음',{a1:A1D,a2:A2D,a3:{st:1,v:1,met:1},jo:{entered:1}},'wild','a3w'],
 // 예전 황야가 맞는 곳 (일부러 남겨 둔 것)
 ['3막 아직 안 시작(st0) · 예전 황야',{a1:A1D,a2:A2D,a3:{st:0,v:1}},'wild','wild'],
 ['세 막 모두 끝 · 예전 황야',{a1:A1D,a2:A2D,a3:A3D,jo:{entered:1}},'wild','wild'],
 ['예전 저장(1막 건너뜀 a1.old) · 예전 황야',{a1:{done:1,old:1,st:7}},'wild','wild'],
 ['v18-10 모양 저장(a1 없음, 진행 있음) · 예전 황야',{a1:null},'wild','wild'],
 ['1막 진행 · 조선 입장 기록 없이 jo 위치가 저장돼 있으면 → 1막 황야로 안전하게 (옛 황야 아님)',{a1:{st:3,clue:[1,0,0],log:{},v:1}},'jo','a1w'],
];
async function boot(vp,q){ const A=await L.launch({journey:true,story:true,act1:true,road:true,a1w:true,vp}); const pg=A.pg, errs=[];
  pg.on('pageerror',e=>errs.push(e.message)); pg.on('dialog',d=>d.accept());
  await pg.goto(FILE+(q||'')); await W(700); await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await W(600);
  await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); }); await W(300); await pg.evaluate(()=>{ const b=document.getElementById('bClose'); if(b) b.click(); }); await W(100);
  return {A,pg,errs}; }
const patch=(pg,st,map,camp)=>pg.evaluate((st,map,camp,P)=>{ const KEY='hillNGunWestern.v3'; const sv=JSON.parse(localStorage.getItem(KEY)); if(st.a1===null) delete sv.a1; else sv.a1=st.a1; if(st.a2) sv.a2=st.a2; else delete sv.a2; if(st.a3) sv.a3=st.a3; else delete sv.a3;
  sv.w=sv.w||{}; sv.w.jo=sv.w.jo||{}; sv.w.jo.entered=st.jo&&st.jo.entered?1:0; sv.w.jo.boss=st.jo&&st.jo.boss?1:0; sv.j=sv.j||{}; sv.j.started=true; if(st.a1===null){ sv.j.xp=300; }
  sv.w.map=map; sv.w.x=P[map][0]; sv.w.y=P[map][1]; sv.w.camp=camp||{map:map==='jo'?'jo':'wild',x:900,y:1000}; localStorage.setItem(KEY,JSON.stringify(sv)); },st,map,camp,P);
const enter=async pg=>{ await pg.reload(); await W(700); await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); }); await W(450); await pg.evaluate(()=>{ for(let i=0;i<3;i++){ const b=document.getElementById('bClose'); if(b) b.click(); } }); await W(80); return pg.evaluate(()=>({sc:__st.SC,map:__w.WD&&__w.WD.map})); };
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f&&f()===true) break; if(__st.SC==='wild') __w.stepWild(0.025); else break; } };`;
async function run(vp,suf){
  let {A,pg,errs}=await boot(vp); await pg.evaluate(SIM);
  // ---- 1) 저장 → 새로고침 (모든 막 · 모든 상태)
  const bad=[]; let n=0;
  for(const [name,st,map,want] of RELOAD){ await patch(pg,st,map); const r=await enter(pg); n++; if(r.map!==want) bad.push({name,map,want,got:r.map}); await pg.evaluate(SIM); }
  ok(bad.length===0,'저장 → 새로고침 '+RELOAD.length+'가지 상태: 새 황야·고을·마을은 그대로, 예전 황야는 일부러 남긴 곳만'+suf,bad.length?bad:{n});
  // ---- 2) 귀환 호루라기: 같은 지도 안에서
  const wh=[];
  for(const [name,st,map] of [RELOAD[0],RELOAD[3],RELOAD[8],RELOAD[9],RELOAD[1]]){
    await patch(pg,st,map,{map:'wild',x:900,y:1000}); const r0=await enter(pg); await pg.evaluate(SIM);
    const r=await pg.evaluate(()=>{ __w.G.wh=2; __w.WD.en=[]; window.__freeze=true; __w.WD.whis={t:0,hp:__w.WD.h.hp}; __ws(3.4); return {map:__w.WD.map,x:Math.round(__w.WD.h.x),y:Math.round(__w.WD.h.y),wh:__w.G.wh}; });
    wh.push({name,before:r0.map,after:r.map,wh:r.wh}); if(r.map!==map) wh[wh.length-1].BAD=1; await pg.evaluate(()=>{ window.__freeze=false; }); }
  ok(wh.every(q=>!q.BAD&&q.wh===1),'귀환 호루라기: 1막 · 2막 · 3막 황야 · 도깨비 고을 · 마을에서 불어도 같은 지도에 남아요 (예전 황야로 안 가요)'+suf,wh);
  // 모닥불(camp)이 같은 지도에 있으면 거기로
  await patch(pg,RELOAD[3][1],'a2w',{map:'a2w',x:1500,y:1400}); await enter(pg); await pg.evaluate(SIM);
  let r=await pg.evaluate(()=>{ __w.G.wh=2; __w.WD.en=[]; window.__freeze=true; __w.WD.whis={t:0,hp:__w.WD.h.hp}; __ws(3.4); return {map:__w.WD.map,x:Math.round(__w.WD.h.x),y:Math.round(__w.WD.h.y)}; });
  ok(r.map==='a2w'&&Math.abs(r.x-1500)<30&&Math.abs(r.y-1400)<30,'호루라기: 같은 지도의 모닥불이 있으면 그 모닥불로'+suf,r);
  // 예전 황야에 있고 camp 가 새 황야에 남아 있어도 예전 황야에 남아요 (세 막 끝난 뒤)
  await patch(pg,RELOAD[17][1],'wild',{map:'a3w',x:300,y:900}); await enter(pg); await pg.evaluate(SIM);
  r=await pg.evaluate(()=>{ __w.G.wh=2; __w.WD.en=[]; window.__freeze=true; __w.WD.whis={t:0,hp:__w.WD.h.hp}; __ws(3.4); return {map:__w.WD.map}; });
  ok(r.map==='wild','막이 끝난 뒤 예전 황야에서 부는 호루라기는 새 황야 모닥불로 데려가지 않아요'+suf,r);
  // ---- 3) 쓰러졌다 다시 일어나기
  const dd=[];
  for(const [name,st,map] of [RELOAD[0],RELOAD[3],RELOAD[8]]){
    await patch(pg,st,map,{map:'wild',x:900,y:1000}); await enter(pg); await pg.evaluate(SIM);
    const m=await pg.evaluate(async()=>{ __w.WD.en=[]; window.__freeze=true; __w.WD.h.hp=0; __ws(0.3); await new Promise(r=>setTimeout(r,900)); const b=document.getElementById('bClose'); if(b) b.click(); await new Promise(r=>setTimeout(r,150)); return __w.WD.map; }); dd.push({name,map:m}); await pg.evaluate(()=>{ window.__freeze=false; }); }
  ok(dd.every((q,i)=>q.map===[RELOAD[0],RELOAD[3],RELOAD[8]][i][2]),'쓰러졌다 다시 일어나기: 1막 · 2막 · 3막 황야 모두 같은 새 황야 문 앞에서'+suf,dd);
  // ---- 4) 마을 시설(pause → 마을) 갔다 돌아오기 · 세계 지도 열고 닫기 · 길 지도 호출(toJourney)
  await patch(pg,RELOAD[1][1],'town'); await enter(pg); await pg.evaluate(SIM);
  r=await pg.evaluate(async()=>{ __w.townToVillage(); await new Promise(r=>setTimeout(r,100)); const a=__st.SC; __j.toJourney(); await new Promise(r=>setTimeout(r,200)); return {mid:a,map:__w.WD&&__w.WD.map,sc:__st.SC}; });
  ok(r.map==='town'&&r.sc==='wild','마을 시설 → 황야로: 막이 진행 중이면 마을로 돌아와요 (예전 황야 아님)'+suf,r);
  await patch(pg,RELOAD[17][1],'town'); await enter(pg);
  r=await pg.evaluate(async()=>{ __w.townToVillage(); await new Promise(r=>setTimeout(r,100)); __j.toJourney(); await new Promise(r=>setTimeout(r,200)); return {map:__w.WD&&__w.WD.map}; });
  ok(r.map==='wild','세 막이 모두 끝나면 마을 시설 → 황야로 는 예전 황야 (일부러 남긴 길)'+suf,r);
  const wm=[];
  for(const [name,st,map] of [RELOAD[0],RELOAD[3],RELOAD[8],RELOAD[10]]){ await patch(pg,st,map); await enter(pg); await pg.evaluate(SIM);
    const m=await pg.evaluate(async()=>{ __w.wmOpen(); await new Promise(r=>setTimeout(r,120)); __w.wmClose(); await new Promise(r=>setTimeout(r,80)); __w.wStash(); __j.toJourney(); await new Promise(r=>setTimeout(r,150)); return __w.WD.map; }); wm.push({name,map:m}); }
  ok(wm.every((q,i)=>q.map===[RELOAD[0],RELOAD[3],RELOAD[8],RELOAD[10]][i][2]),'세계 지도 열고 닫은 뒤 · 길 지도(toJourney) 호출 뒤에도 같은 새 황야'+suf,wm);
  // ---- 5) 마을 문 → 막이 진행 중이면 새 황야 · 다 끝나면 예전 황야 (일부러 남긴 길)
  const te=[];
  for(const [name,st,exp] of [[RELOAD[0][0],RELOAD[0][1],'a1w'],[RELOAD[3][0],RELOAD[3][1],'a2w'],[RELOAD[17][0],RELOAD[17][1],'wild']]){ await patch(pg,st,'town'); await enter(pg); await pg.evaluate(SIM);
    const m=await pg.evaluate(async()=>{ __w.townExit(); await new Promise(r=>setTimeout(r,200)); return __w.WD.map; }); te.push({name,exp,map:m}); }
  ok(te.every(q=>q.map===q.exp),'마을 문 밖: 막 진행 중이면 새 황야(a1w · a2w) · 세 막이 다 끝나면 예전 황야'+suf,te);
  // ---- 6) 3막 보스를 이긴 뒤 → 새로고침해도 달빛 솔숲
  await patch(pg,{a1:A1D,a2:A2D,a3:{st:2,v:1,met:1},jo:{entered:1}},'a3w'); await enter(pg); await pg.evaluate(SIM);
  r=await pg.evaluate(async()=>{ __w.awEnter({map:'a3w'}); for(const k of ['lamp','jar','cart']) __w.awSv().inc[k]=2; __w.tp(__w.A3_BOSS.x,__w.A3_BOSS.y+170); __ws(0.4); const sc=__st.SC; if(sc!=='boss') return {sc}; const T=__boss.TB; __boss.setHp(0); for(let i=0;i<400;i++){ T.h.hp=T.h.maxHp; T.h.inv=1; __boss.step(0.025); if(document.getElementById('tbWin')) break; } const b=document.getElementById('bClose'); if(b) b.click(); await new Promise(r=>setTimeout(r,600)); for(let i=0;i<3;i++){ const c=document.getElementById('bClose'); if(c) c.click(); } return {sc:__st.SC,map:__w.WD&&__w.WD.map,done:__w.a3.done}; });
  ok(r.sc==='wild'&&r.map==='a3w'&&r.done===1,'3막 보스를 이기면 달빛 솔숲에 남아요 (3막 해결)'+suf,r);
  const r2=await enter(pg); ok(r2.map==='a3w','… 그 직후 새로고침해도 달빛 솔숲 (예전엔 예전 황야로 튕김)'+suf,r2);
  await pg.evaluate(()=>{ __w.WD.banner=null; __w.WD.tr=null; __w.WD.fadeIn=0; }); await pg.screenshot({path:SH+'01_after_boss_reload_a3w'+suf+'.png'});
  ok(errs.length===0,'페이지 오류 없음'+suf,errs.slice(0,3));
  await A.br.close();
}
async function wide0(vp,suf){
  const {A,pg,errs}=await boot(vp,'?wide=0'); await pg.evaluate(SIM);
  const bad=[]; for(const i of [0,3,8,10,13,15]){ const [name,st,map,want]=RELOAD[i]; await patch(pg,st,map); const r=await enter(pg); if(r.map!==want) bad.push({name,want,got:r.map}); await pg.evaluate(SIM); }
  const wf=await pg.evaluate(()=>({on:__wide.on,vs:__wide.vs}));
  ok(!wf.on&&bad.length===0,'?wide=0: 같은 길 안내 (저장 → 새로고침 6가지)'+suf,{wf,bad});
  ok(errs.length===0,'?wide=0 페이지 오류 없음'+suf,errs.slice(0,3)); await A.br.close();
}
async function swTests(){
  const dir=fs.mkdtempSync('/tmp/hng1817sw_'); const put=(n,c)=>fs.writeFileSync(path.join(dir,n),c);
  put('manifest.webmanifest','{"name":"x","start_url":"./","display":"standalone","icons":[]}'); fs.mkdirSync(path.join(dir,'icons')); for(const f of ['icon-192.png','icon-512.png','icon-512-maskable.png','apple-touch-icon.png']) fs.writeFileSync(path.join(dir,'icons',f),'x');
  const swSrc=fs.readFileSync(ROOT+'sw.js','utf8');
  const release=(ver,cache)=>{ put('index.html','<!doctype html><title>'+ver+'</title><script>if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");</script>'); put('sw.js',swSrc.replace(/const CACHE='[^']+'/,"const CACHE='"+cache+"'")); };
  const srv=http.createServer((req,res)=>{ let u=(req.url||'/').split('?')[0]; if(u==='/') u='/index.html'; fs.readFile(path.join(dir,u),(e,d)=>{ if(e){ res.writeHead(404); return res.end('nf'); } const t=u.endsWith('.html')?'text/html; charset=utf-8':u.endsWith('.js')?'text/javascript':u.endsWith('.png')?'image/png':'application/manifest+json'; res.writeHead(200,{'Content-Type':t,'Cache-Control':u==='/sw.js'?'no-cache':'public, max-age=600'}); res.end(d); }); });
  await new Promise(r=>srv.listen(0,r)); const port=srv.address().port, base='http://localhost:'+port+'/';
  const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']}); const pg=await br.newPage();
  release('V1','t-1'); await pg.goto(base); await W(1200); await pg.reload(); await W(800); const t1=await pg.title();
  release('V2','t-2'); await pg.evaluate(async()=>{ const r=await navigator.serviceWorker.getRegistration(); await r.update(); }); await W(1500);
  const names=await pg.evaluate(async()=>Array.from(await caches.keys()));
  await pg.reload(); await W(800); const t2=await pg.title(); await pg.reload(); await W(800); const t3=await pg.title();
  ok(t1==='V1'&&t2==='V2'&&t3==='V2','서비스 워커: 서버가 max-age=600 으로 내려줘도 새 판을 올리면 새 index.html 이 나와요 (HTTP 캐시의 옛 판이 새 캐시에 들어가지 않아요)',{t1,t2,t3});
  ok(names.length===1&&names[0]==='t-2','옛 버전 캐시는 지워지고 새 캐시 하나만 남아요',names);
  await pg.setOfflineMode(true); await pg.reload({waitUntil:'domcontentloaded'}); await W(500); const t4=await pg.title(); await pg.setOfflineMode(false);
  ok(t4==='V2','오프라인에서도 마지막으로 본 판이 열려요 (캐시 대체)',t4);
  put('index.html','<!doctype html><title>V3</title>'); await pg.reload(); await W(700); const t5=await pg.title();
  ok(t5==='V3','네트워크가 되면 문서는 항상 서버 것 (캐시 우선 아님)',t5);
  // 쿼리(?wide=0)로 열어도 같은 문서
  await pg.goto(base+'?wide=0'); await W(500); const t6=await pg.title(); ok(t6==='V3','?wide=0 같은 쿼리로 열어도 같은 문서',t6);
  await br.close(); srv.close();
}
async function multiTab(){
  const br=await require('puppeteer-core').launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
  const a=await br.newPage(), b=await br.newPage(); await a.setViewport({width:844,height:390}); await b.setViewport({width:844,height:390});
  for(const p of [a,b]) await p.evaluateOnNewDocument(()=>{ window.__wAll=true; window.__jAll=true; window.__classic=true; window.__noAct1=true; window.__noRoad=true; window.__noA1W=true; });
  await a.goto(FILE); await W(700); await b.goto(FILE); await W(700);
  await a.evaluate(()=>{ window.__marker=1; });
  await b.evaluate(()=>{ __cg.save.bank=777; __cg.persist(); });
  await a.bringToFront(); await W(200);
  const stale=await a.evaluate(()=>{ document.dispatchEvent(new Event('visibilitychange')); return true; }); await W(900);
  const m=await a.evaluate(()=>({marker:window.__marker||0,bank:__cg.save.bank}));
  ok(m.marker===0&&m.bank===777,'창 두 개: 다른 창이 나중에 저장했으면 낡은 창은 다시 보일 때 새로 불러와서 이어요 (진행이 되돌아가지 않아요)',m);
  await a.bringToFront(); await a.evaluate(()=>{ window.__marker=2; __cg.save.bank=900; __cg.persist(); document.dispatchEvent(new Event('visibilitychange')); }); await W(500);
  const m2=await a.evaluate(()=>({marker:window.__marker||0}));
  ok(m2.marker===2,'내가 방금 저장했으면 다시 불러오지 않아요',m2);
  await br.close();
}
(async()=>{
  const src=fs.readFileSync(ROOT+'index.html','utf8'), sw=fs.readFileSync(ROOT+'sw.js','utf8'), bs=fs.readFileSync(ROOT+'build.sh','utf8');
  ok(/const NET_V=13,/.test(src)&&/TM_V=17,/.test(src),'NET_V 13 · TM_V 17 그대로');
  ok(BAN.every(b=>!src.includes(b)),'금지어 없음');
  ok(/const CACHE='hng-v18-18'/.test(sw)&&/cache:'reload'/.test(sw)&&/cache:'no-cache'/.test(sw)&&!/caches\.match\(/.test(sw),'sw.js: CACHE hng-v18-18 · 설치는 cache:reload · 문서는 네트워크 우선 · 이 버전 캐시만 봐요');
  ok(/function awKeepMap/.test(src)&&/function wSpotFor/.test(src)&&/function wCampFor/.test(src)&&/function revStale/.test(src),'고침 함수들이 들어 있어요 (awKeepMap · wSpotFor · wCampFor · revStale)');
  if(process.env.ONLY==='mt'){ await multiTab(); console.log('RESULT v1817: '+pass+' pass, '+fail+' fail'); process.exit(fail?1:0); }
  await run({width:844,height:390,deviceScaleFactor:1,isMobile:true,hasTouch:true},'_phone');
  await run({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desk');
  await wide0({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desk');
  await swTests();
  await multiTab();
  console.log('RESULT v1817: '+pass+' pass, '+fail+' fail'); process.exit(fail?1:0); })().catch(e=>{ console.log('ERR',e); process.exit(1); });
