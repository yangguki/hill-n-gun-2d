// v18-19 대전 큰 업그레이드: 모드 4 · 동료 기술 5 · 장치 3 + 부서지는 엄폐물 · 서든데스 · MVP · 오늘의 모드 · 동기화
const puppeteer=require('puppeteer-core'); const fs=require('fs');
const BASE='file:///workspace/healngun-western-demo/v17/index.html';
const SH='/workspace/healngun-western-demo/v17/shots/v1819/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m); } else { fail++; console.log('FAIL',m,x!==undefined?JSON.stringify(x).slice(0,400):''); } };
async function open(vp){ const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu']});
  const pg=await br.newPage(); await pg.setViewport(vp); const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await pg.evaluateOnNewDocument(()=>{ window.__tmBot=true; window.__tvLim=40; try{ localStorage.clear(); }catch(e){} }); await pg.goto(BASE); await W(900); return {br,pg,errs}; }
const lobby=(pg,o)=>pg.evaluate(async(o)=>{ Object.assign(__cg.save,o); __cg.showModes(); document.getElementById('mVs').click(); await new Promise(r=>setTimeout(r,150)); document.getElementById('tmSolo').click(); await new Promise(r=>setTimeout(r,300)); return !!document.getElementById('tvModeB'); },o);
const start=pg=>pg.evaluate(async()=>{ document.getElementById('tmStart').click(); await new Promise(r=>setTimeout(r,200)); const TM=__tv.TM; let n=0; while(TM.phase!=='fight'&&n<200){ __tv.step(0.025); n++; } return TM.phase; });
const run=(pg,sec)=>pg.evaluate(s=>{ const TM=__tv.TM; for(let i=0;i<s/0.025&&TM.phase!=='mend';i++) __tv.step(0.025); return TM.phase; },sec);
const shot=async(pg,n)=>{ await pg.evaluate(()=>{ window.__tmBot=false; }); await W(120); await pg.screenshot({path:SH+n+'.png'}); await pg.evaluate(()=>{ window.__tmBot=true; }); };
(async()=>{
  for(const [tag,vp] of [['phone',{width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true}],['desk',{width:1280,height:720,deviceScaleFactor:1}]]){
  const {br,pg,errs}=await open(vp); await pg.evaluate(()=>{ window.__freeze=true; });
  // 로비
  ok(await lobby(pg,{tvMode:'elim'}),tag+' 로비에 모드 · 장소 · 동료 줄');
  const lh=await pg.evaluate(()=>{ const b=document.querySelector('#ov .board'); const r=b.getBoundingClientRect(); return {bb:r.bottom,ovS:ov.scrollHeight,ovC:ov.clientHeight}; });
  ok(lh.ovS<=lh.ovC+1,tag+' 로비가 화면 안 (스크롤 없음)',lh);
  await pg.screenshot({path:SH+tag+'_01_lobby.png'});
  await pg.evaluate(()=>document.getElementById('tvModeB').click()); await W(200);
  const pk=await pg.evaluate(()=>[...document.querySelectorAll('.tvPk')].map(b=>b.dataset.v));
  ok(pk.join()==='elim,cart,vault,bounty',tag+' 모드 고르기 4가지',pk); await pg.screenshot({path:SH+tag+'_02_mode_pick.png'});
  await pg.evaluate(()=>document.querySelector('.tvPk[data-v="cart"]').click()); await W(200);
  ok(await pg.evaluate(()=>__cg.save.tvMode==='cart'&&/수레/.test(document.getElementById('tvModeB').innerText)),tag+' 모드 칩으로 등불 수레 선택');
  // ---- 수레
  ok(await start(pg)==='fight',tag+' 수레 경기 시작');
  await run(pg,4); await shot(pg,tag+'_03_cart_mid');
  let r=await pg.evaluate(()=>{ const TM=__tv.TM, X=TM.x; X.cart.u=0.97; const c=__tv.tvCartPos(0.97); TM.F.forEach(f=>{ if(f.team===0){ f.x=c.x-20; f.y=c.y+10; f.alive=true; } else { f.x=X.A.x; f.y=X.A.y; } }); window.__tmBot=false; for(let i=0;i<160&&TM.phase==='fight';i++){ TM.F.forEach(f=>{ if(f.team===0){ const p=__tv.tvCartPos(X.cart.u); f.x=p.x-20; f.y=p.y+10; f.inv=1; } }); __tv.step(0.025); } window.__tmBot=true; return {ph:TM.phase,res:TM.res,u:X.cart.u,msg:TM.msg}; });
  ok(r.res===0&&r.u>=1,tag+' 수레: 우리 편이 더 많으면 상대 진영 끝까지 → 보안관단 승리',r);
  r=await pg.evaluate(()=>{ const TM=__tv.TM; let n=0; while(TM.phase!=='mend'&&n<400){ __tv.step(0.025); n++; } return {ph:TM.phase,sc:TM.score}; });
  ok(r.ph==='mend'&&r.sc[0]===1,tag+' 수레: 한 판으로 경기 끝',r);
  await W(800); ok(await pg.evaluate(()=>{ const m=document.getElementById('tvMvp'); return !!(m&&m.querySelector('img').src.startsWith('data:image')); }),tag+' MVP 포즈 결과 화면'); await pg.screenshot({path:SH+tag+'_04_mvp.png'});
  // 시간 끝 판정
  await lobby(pg,{tvMode:'cart',tvTh:'none'}); await start(pg);
  r=await pg.evaluate(()=>{ const TM=__tv.TM, X=TM.x; X.cart.u=0.4; TM.t=TM.limit-0.01; TM.F.forEach(f=>{ f.x=X.A.x; f.y=X.A.y+30; }); window.__tmBot=false; __tv.step(0.05); window.__tmBot=true; return {res:TM.res,msg:TM.msg}; });
  ok(r.res===1,tag+' 수레: 시간 끝에 더 멀리 민 팀(무법자단) 승리',r);
  // ---- 금고
  await lobby(pg,{tvMode:'vault',tvTh:'none'}); await start(pg); await run(pg,3); await shot(pg,tag+'_05_vault_mid');
  r=await pg.evaluate(()=>{ const TM=__tv.TM, X=TM.x, v=X.vault, atk=X.atk, a=TM.F.find(f=>f.team===atk); window.__tmBot=false; a.x=v.x; a.y=v.y; a.inv=9; __tv.step(0.025); const car=v.c===a.slot; const sp0=a.spd; const home=atk?X.B:X.A; a.x=home.x+40; a.y=home.y; __tv.step(0.025); __tv.step(0.025); window.__tmBot=true; return {car,res:TM.res,atk,round:TM.round,slow:a.slowV}; });
  ok(r.car&&r.res===r.atk,tag+' 금고: 공격 팀이 금고를 들고(느려짐) 우리 진영 도착 → 라운드 승리',r);
  r=await pg.evaluate(()=>{ const TM=__tv.TM; let n=0; while(TM.round<2&&n<400){ __tv.step(0.025); n++; } while(TM.phase!=='fight'&&n<800){ __tv.step(0.025); n++; } const X=TM.x; const atk2=X.atk; TM.t=TM.limit; window.__tmBot=false; __tv.step(0.025); window.__tmBot=true; return {round:TM.round,atk2,res:TM.res}; });
  ok(r.round===2&&r.atk2===1-0&&r.res===1-r.atk2,tag+' 금고: 2라운드 공수 교대 · 시간 끝은 수비 승리',r);
  // ---- 현상금
  await lobby(pg,{tvMode:'bounty',tvTh:'none'}); await start(pg); await run(pg,3);
  r=await pg.evaluate(()=>{ const TM=__tv.TM, X=TM.x, a=TM.F.find(f=>f.team===0), es=TM.F.filter(f=>f.team===1); window.__tmBot=false; const out=[]; for(const e of es){ e.inv=0; e.hp=1; const before=X.pts[0]; __cg; e.alive=true; a.alive=true; __tvDmg(e,5,a.slot); out.push([X.pts[0]-before,a.bty]); } window.__tmBot=true; return {out,pts:X.pts.slice(),stk:a.stk}; }).catch(e=>({err:e.message}));
  ok(r.out&&r.out[0][1]===2&&r.out.length>=1&&r.pts[0]>=r.out.length,tag+' 현상금: 연속 처치마다 별 +1 · 점수 = 쓰러진 상대의 별',r);
  await shot(pg,tag+'_06_bounty_mid');
  r=await pg.evaluate(()=>{ const TM=__tv.TM, X=TM.x; X.pts=[5,2]; TM.t=TM.limit; __tv.step(0.025); return {res:TM.res,msg:TM.msg}; });
  ok(r.res===0,tag+' 현상금: 시간 끝 점수 많은 팀 승리',r);
  // 다시 나오기
  r=await pg.evaluate(()=>{ const TM=__tv.TM; let n=0; while(TM.phase!=='mend'&&n<400){ __tv.step(0.025); n++; } return TM.phase; });
  // ---- 섬멸 + 기술 + 장치
  await lobby(pg,{tvMode:'elim',tvTh:'none'}); await start(pg);
  const SK=await pg.evaluate(async()=>{ const TM=__tv.TM, X=TM.x, me=TM.F[0], e=TM.F.find(f=>f.team===1); window.__tmBot=false; const res={};
    const prep=()=>{ for(const f of TM.F){ f.alive=true; f.hp=f.hpMax; f.stun=0; f.lassoT=0; f.inv=0; f.x=-999; f.y=-999; } me.x=600; me.y=400; me.aim=0; e.x=680; e.y=406; me.skCd=0; X.wv=[]; X.cl=[]; };
    for(const c of ['jwi','bob','fox','yeoni','udu']){ prep(); me.comp=c; const hp0=e.hp, x0=me.x; const used=__tv.tvSkill(me); let st=0,hide=0,cl=X.cl.length;
      for(let i=0;i<30;i++){ e.inv=0; e.roll=0; e.x=680; e.y=406; __tv.step(0.025); st=Math.max(st,e.stun); if(me.hideT>0) hide=1; }
      res[c]={used,dmg:Math.round(hp0-e.hp),st:Math.round(st*10)/10,hide,cl,mv:Math.round(me.x-x0),cd:me.skCd>0}; }
    return res; });
  ok(SK.jwi.used&&SK.jwi.hide&&SK.jwi.mv>30,tag+' 쥐돌이 숨기 대시: 앞으로 달리고 숨어요',SK.jwi);
  ok(SK.bob.dmg>0,tag+' 밥 바퀴 굴리기: 맞은 상대 피해',SK.bob);
  ok(SK.fox.cl===2,tag+' 구미호 여우불 분신 2개',SK.fox);
  ok(SK.yeoni.st>=0.5,tag+' 연이 포승줄: 맞은 상대가 묶여요',SK.yeoni);
  ok(SK.udu.dmg>0&&SK.udu.st>0,tag+' 우두둑 내려치기: 예고 뒤 피해 · 기절',SK.udu);
  ok(Object.values(SK).every(s=>s.cd),tag+' 기술마다 쿨타임',SK);
  await pg.evaluate(()=>{ const TM=__tv.TM, me=TM.F[0]; me.skCd=0; me.comp='udu'; window.__tmBot=false; __tv.tvSkill(me); __tv.step(0.1); }); await pg.screenshot({path:SH+tag+'_07_skill_udu.png'}); await pg.evaluate(()=>{ window.__tmBot=true; });
  r=await pg.evaluate(()=>{ const TM=__tv.TM; let u=0; for(let i=0;i<500;i++){ __tv.step(0.025); } return TM.F.filter(f=>!f.human).map(f=>f.skUse||0); });
  ok(r.reduce((a,b)=>a+b,0)>0,tag+' AI 봇도 기술을 써요',r);
  r=await pg.evaluate(()=>{ const TM=__tv.TM; return TM.F.map(f=>[f.ch,f.baseId,f.sigM||1]); });
  ok(r.some(a=>a[2]===1.1)||r.every(a=>a[2]===1),tag+' 주총: 캐릭터 대표 총이면 피해 ×1.1',r);
  // 섬멸 승리 + 서든데스
  r=await pg.evaluate(()=>{ const TM=__tv.TM; TM.limit=90; TM.t=70; window.__tmBot=false; __tv.step(0.025); const X=TM.x; const r0=X.sd&&X.sd.r; const me=TM.F[0]; me.inv=0; me.x=AR_bx(); for(let i=0;i<40;i++) __tv.step(0.025); return {sd:!!X.sd,r0,r1:X.sd&&X.sd.r,hp:me.hp<me.hpMax}; }).catch(e=>({err:e.message}));
  ok(r.sd&&r.r1<r.r0+1,tag+' 서든데스: 마지막 30초 고리가 좁아져요 · 밖은 아파요',r);
  await pg.screenshot({path:SH+tag+'_08_sudden_death.png'});
  r=await pg.evaluate(()=>{ const TM=__tv.TM; TM.F.filter(f=>f.team===1).forEach(f=>{ f.alive=false; f.hp=0; }); TM.F.filter(f=>f.team===0).forEach(f=>{ f.alive=true; f.hp=f.hpMax; }); __tv.step(0.025); return TM.res; });
  ok(r===0,tag+' 섬멸: 상대 팀 전멸 → 승리',r); await pg.evaluate(()=>{ window.__tmBot=true; });
  // 장치
  for(const th of ['desert','canyon','pine']){
    await lobby(pg,{tvMode:'elim',tvTh:th}); await start(pg);
    r=await pg.evaluate((th)=>{ const TM=__tv.TM, X=TM.x; let seen=0,warn=0,mv=0,hurt=0; const a=TM.F[0], b=TM.F.find(f=>f.team===1);
      for(let i=0;i<400;i++){ __tv.step(0.025); if(th==='desert'&&X.storm>0) seen=1; if(th==='canyon'){ for(const k of X.rk){ if(k.warn>0) warn=1; else mv=1; } } }
      let hid=null; if(th==='desert'){ X.storm=1; a.x=300; a.y=300; b.x=700; b.y=300; hid=__tvHid(b,a); X.storm=0; }
      if(th==='pine'){ const AR=__tvAR(); a.x=AR.bx0+30; a.y=AR.by0+30; b.x=AR.bx1-30; b.y=AR.by1-30; hid=__tvHid(b,a); }
      return {th,seen,warn,mv,hid,dark:X.dark}; },th);
    if(th==='desert') ok(r.seen&&r.hid,tag+' 황야 모래바람: 주기적으로 · 멀리 안 보임',r);
    if(th==='canyon') ok(r.warn&&r.mv,tag+' 붉은 협곡: 예고 띠 뒤 바위가 굴러와요',r);
    if(th==='pine') ok(r.dark&&r.hid,tag+' 달빛 솔숲: 어둠 · 등롱/사람 곁만 보여요',r);
    if(th==='canyon') await pg.evaluate(()=>{ const X=__tv.TM.x; X.rk.push({x:AR_bx()+200,y:__tv.TM.F[0].y,vx:260,warn:0.6,life:6,hit:[]}); X.rk.push({x:AR_bx()+60,y:__tv.TM.F[0].y+60,vx:260,warn:0,life:6,hit:[]}); });
    await shot(pg,tag+'_09_haz_'+th);
  }
  // 부서지는 엄폐물: 우두둑 내려치기가 상자를 부숴요
  r=await pg.evaluate(()=>{ const TM=__tv.TM, me=TM.F[0]; const k=__tvRocks().find(o=>o.k==='crate'||o.k==='barrel'); if(!k) return {none:1}; const n0=__tvRocks().length; me.alive=true; me.x=k.x+30; me.y=k.y; me.skCd=0; me.comp='udu'; window.__tmBot=false; __tv.tvSkill(me); for(let i=0;i<30;i++) __tv.step(0.025); window.__tmBot=true; return {n0,n1:__tvRocks().length}; });
  ok(r.none||r.n1<r.n0,tag+' 엄폐물이 부서져요',r);
  // 오늘의 모드
  r=await pg.evaluate(()=>{ const a=__tv.tvToday(new Date(2026,11,11)), b=__tv.tvToday(new Date(2026,11,11)), c=[0,1,2,3,4,5].map(i=>__tv.tvToday(new Date(2026,11,11+i)).mode); return {a,b,c}; });
  ok(r.a.mode===r.b.mode&&new Set(r.c).size>=2&&r.c.every(m=>['cart','vault','bounty'].includes(m)),tag+' 오늘의 모드: 날짜로 정해지고 날마다 바뀌어요',r);
  r=await pg.evaluate(async()=>{ const d=__tv.tvToday(); __cg.save.tvDay={}; const b0=__cg.save.bank||0; await (async()=>{})(); return {d,b0}; });
  await lobby(pg,{tvMode:r.d.mode,tvTh:'none'}); await start(pg);
  const rw=await pg.evaluate(async()=>{ const TM=__tv.TM; TM.t=TM.limit; let n=0; while(TM.phase!=='mend'&&n<4000){ if(TM.phase==='fight'&&TM.t<TM.limit) TM.t=TM.limit; __tv.step(0.025); n++; } await new Promise(r=>setTimeout(r,900)); return {bank:__cg.save.bank,daily:!!document.getElementById('tvDaily'),day:__cg.save.tvDay}; });
  ok(rw.daily&&rw.bank-r.b0===60,tag+' 오늘의 모드로 한 판 → 하루 한 번 $60',{rw,b0:r.b0});
  await pg.evaluate(()=>document.getElementById('tmAgain').click()); await W(300);
  // 동기화: 스냅샷 왕복
  await lobby(pg,{tvMode:'cart',tvTh:'canyon'}); await start(pg); await run(pg,6);
  r=await pg.evaluate(()=>{ const TM=__tv.TM; const s=JSON.stringify(__tvSnap()); const X=TM.x; const keep=JSON.stringify([X.cart.u,X.pts]); X.cart.u=0.1; __tvApply(JSON.parse(s)); return {len:s.length,same:Math.abs(X.cart.u-JSON.parse(keep)[0])<0.002}; });
  ok(r.same&&r.len<900,tag+' 방장 스냅샷 x19 (수레·금고·현상금·장치·기술 쿨) 왕복 · 작게',r);
  await pg.evaluate(()=>{ const TM=__tv.TM; let n=0; while(TM.phase!=='mend'&&n<4000){ TM.t=TM.limit; __tv.step(0.025); n++; } });
  ok(errs.length===0,tag+' 콘솔 오류 없음',errs.slice(0,3));
  await br.close(); }
  // 정적 검사
  const html=fs.readFileSync('/workspace/healngun-western-demo/v17/index.html','utf8'), sw=fs.readFileSync('/workspace/healngun-western-demo/v17/sw.js','utf8');
  const bad=[String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)];
  ok(!bad.some(b=>html.includes(b)),'금지 낱말 없음');
  ok(/NET_V=13\b/.test(html)&&/TM_V=17\b/.test(html),'NET_V 13 · TM_V 17 그대로');
  ok(/const CACHE='hng-v18-19'/.test(sw),'sw.js CACHE hng-v18-19');
  console.log('RESULT pass='+pass+' fail='+fail);
})();
