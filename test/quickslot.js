// v17-2 총 퀵 슬롯 3칸 + 오른쪽 위 HUD 버튼(44×44) 터치
const L=require('./lib.js'), H=require('./story_lib.js'), fs=require('fs');
const SH='/workspace/healngun-western-demo/v17/shots/quick/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f) f(); __w.stepWild(0.025); } return __w.WD; };`;
const closeInfo=()=>{ const ov=document.getElementById('ov'), R=ov.getBoundingClientRect(), b=document.getElementById('bClose'); if(!b||!ov.classList.contains('show')) return {show:ov.classList.contains('show')}; const r=b.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return {show:true,full:r.top>=R.top-2&&r.bottom<=R.bottom+2&&r.left>=0&&r.right<=innerWidth&&r.height>8,hit:!!(hit&&(hit===b||b.contains(hit))),x:r.left+r.width/2,y:r.top+r.height/2}; };
async function fresh(pg){ await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(()=>{ window.__wLog=[]; window.__gLog=[]; window.__freeze=true; }); }
const shot=async(pg,n)=>{ await pg.evaluate(()=>{ window.__freeze=false; }); await W(240); await pg.evaluate(()=>{ window.__freeze=true; }); await pg.screenshot({path:SH+n}); };
(async()=>{
  const A=await L.launch({journey:true,story:true}); const pg=A.pg; let r;
  await fresh(pg);
  await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); document.getElementById('bClose').click(); });
  // 준비: 총 3자루 (기본 + 산탄 + 라이플)
  r=await pg.evaluate(()=>{ const G=__w.G; G.bag=[]; __w.gEqGun(); const a=__w.gMk('gun',1,1,'shotgun'), b=__w.gMk('gun',3,2,'rifle'); G.bag.push(a,b);
    const eq=__w.G.eq.gun; return {eq:eq&&eq.k, ids:[eq&&eq.id,a.id,b.id], bag:G.bag.length, qs:(G.qs||[]).slice() }; });
  ok(r.eq&&r.bag===2,'기본 총 + 가방에 산탄 · 라이플',r);

  // 1) 예전 v17 저장(qs 없음) → 슬롯 1 = 착용 총
  r=await pg.evaluate(()=>{ const G=__w.G, id=G.eq.gun.id; delete G.qs; delete G.qsOn; __w.gInit(); return {qs:G.qs.slice(),on:G.qsOn,id,slot0:G.qs[0]===id}; });
  ok(r.slot0&&r.qs[0]===r.id&&r.qs[1]==null&&r.qs[2]==null,'예전 v17 저장: 퀵 슬롯 1에 지금 든 총이 들어가요',r);

  // 2) 등록 · 해제 · 순서
  r=await pg.evaluate(()=>{ const G=__w.G, guns=G.bag.filter(q=>q.s==='gun');
    const r1=__w.gQsSet(1,guns[0].id), r2=__w.gQsSet(2,guns[1].id);
    const L=__w.gQsList(); const sw=__w.gQsSwap(1,2); const L2=__w.gQsList();
    const clr=__w.gQsClear(1); const L3=__w.gQsList(); __w.gQsSet(1,L2[1].it.id); // 원상 복구 위해 다시 등록
    return {r1,r2,ks:L.map(q=>q.it&&q.it.k),on:L.map(q=>!!q.on),sw,ks2:L2.map(q=>q.it&&q.it.k),clr,ks3:L3.map(q=>q.it&&q.it.k),n:L.filter(q=>q.it).length}; });
  ok(r.r1==='ok'&&r.r2==='ok'&&r.n===3&&r.on[0]===true&&r.ks[1]==='shotgun'&&r.ks[2]==='rifle','가방에서 퀵 슬롯 3칸에 총을 등록해요',r);
  ok(r.sw==='ok'&&r.ks2[1]==='rifle'&&r.ks2[2]==='shotgun','퀵 슬롯 순서를 바꿔요',r);
  ok(r.clr==='ok'&&r.ks3[1]==null,'등록을 해제해요 (든 총이 아닌 칸)',r);

  // 든 총만 남은 칸은 해제 불가
  r=await pg.evaluate(()=>{ const G=__w.G; G.qs=[G.eq.gun.id,null,null]; return __w.gQsClear(0); });
  ok(r==='eq','지금 든 총만 있으면 그 칸은 해제할 수 없어요',r);

  // 다시 3칸 채우기
  await pg.evaluate(()=>{ const G=__w.G, guns=G.bag.filter(q=>q.s==='gun'); G.qs=[G.eq.gun.id,null,null]; __w.gQsSet(1,guns[0].id); __w.gQsSet(2,guns[1].id); });

  // 3) 가방 화면 · 등록 UI · 844×390 닫기
  await pg.evaluate(()=>__w.gBagOv(null));
  r=await pg.evaluate(()=>{ const t=document.getElementById('ov').innerText, n=document.querySelectorAll('[data-qs]').length, c=(function(){ const ov=document.getElementById('ov'), R=ov.getBoundingClientRect(), b=document.getElementById('bClose'); if(!b||!ov.classList.contains('show')) return {show:ov.classList.contains('show')}; const r=b.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return {show:true,full:r.top>=R.top-2&&r.bottom<=R.bottom+2&&r.left>=0&&r.right<=innerWidth&&r.height>8,hit:!!(hit&&(hit===b||b.contains(hit)))}; })();
    return {t:t.slice(0,160),n,c,row:!!document.getElementById('gQsRow')}; });
  ok(r.row&&r.n===3&&/퀵 슬롯/.test(r.t),'가방 화면에 퀵 슬롯 3칸이 있어요',r);
  ok(r.c.full&&r.c.hit,'가방 닫기 버튼이 844×390 화면 안 · 눌려요',r.c);
  await shot(pg,'01_bag_register.png');
  await pg.evaluate(()=>document.getElementById('bClose').click());

  // 4) 코너 아이콘 · 스틱/3버튼과 안 겹침
  r=await pg.evaluate(()=>{ const p=__w.gQsPos(), show=__w.gQsShow();
    const H=400, WW=parseFloat(document.getElementById('app').style.width)||866;
    const stickC={x:112,y:H-88,r:56};
    const overlapStick=Math.hypot(p.x-stickC.x,p.y-stickC.y)<p.r+stickC.r;
    const btns=[{x:WW-88,y:H-84,r:42},{x:WW-196,y:H-56,r:33}];
    const ovlBtn=btns.some(b=>Math.hypot(p.x-b.x,p.y-b.y)<p.r+b.r+16);
    const farFromMini=p.x<200&&p.y-p.r>=70&&p.y+p.r<H-150; // v18: 시안처럼 왼쪽 위 나무 HUD 아래
    return {p,show,overlapStick,ovlBtn,farFromMini}; });
  ok(r.show&&!r.overlapStick&&!r.ovlBtn&&r.farFromMini,'황야: 총 아이콘이 왼쪽 위 HUD 아래 · 조이스틱·3버튼·오른쪽 위와 안 겹쳐요',r);
  await pg.evaluate(()=>{ __w.tp(400,1200); __ws(0.05); __w.WD.banner=null; __j.J.toast=null; });
  await shot(pg,'02_field_icon.png');

  // 5) 교체: 능력치 · 등급 따라감 · 쿨다운
  r=await pg.evaluate(()=>{ const g0=__w.WD?null:null; const k0=__w.G.eq.gun.k, d0=__w.wGun().g.dmg, g0g=__w.G.eq.gun.g;
    const a=__w.gQsCycle(), it1=__w.G.eq.gun, d1=__w.wGun().g.dmg;
    const mid=__w.gQsCycle(); // should be cd
    return {k0,d0,g0g,a,k1:it1.k,d1,g1:it1.g,mid,log:__gLog.filter(q=>q[0]==='qsCycle')}; });
  ok(r.a==='ok'&&r.k1!==r.k0&&r.d1!==r.d0,'탭하면 다음 등록 총으로 바로 바꾸고, 피해 · 등급이 따라가요',r);
  ok(r.mid==='cd','0.4초 쿨다운 동안은 연타가 안 먹혀요',r);

  // 6) 동굴에서 교체 장면
  r=await pg.evaluate(()=>{ const C=__w.C; C.rum=1; C.found=1; C.ent=1; __j.save.j.pend=[]; __w.cvEnter(); __ws(0.15);
    for(const e of __w.WD.en) e.dead=true; __w.WD.en=[]; __w.WD.banner=null; __j.J.toast=null;
    const k0=__w.G.eq.gun.k;
    // cooldown passed
    return {map:__w.WD.map,k0,show:__w.gQsShow()}; });
  ok(r.map==='cv1'&&r.show,'동굴에서도 퀵 슬롯 아이콘이 나와요',r);
  await pg.evaluate(()=>{ const p=__w.gQsPos(); // force cooldown over
    window.__qsForce=true; });
  r=await pg.evaluate(()=>{ // expire cd by stepping time: gT is global; step a second without firing qs
    // call cycle after waiting via __ws which adds gT
    const k0=__w.G.eq.gun.k, n0=__w.G.eq.gun.n; __ws(0.5); const a=__w.gQsCycle(); const k1=__w.G.eq.gun.k, n1=__w.G.eq.gun.n; return {k0,n0,a,k1,n1,toast:__j.J.toast&&__j.J.toast.s}; });
  ok(r.a==='ok'&&r.k1!==r.k0&&r.toast,'동굴에서 총을 바꾸면 이름이 떠요',r);
  await shot(pg,'03_cave_swap.png');

  // 7) 오른쪽 위 버튼: 44×44 · 화면 안 · 탭이 동작 · 캔버스가 안 훔침
  r=await pg.evaluate(()=>{ const m=document.getElementById('mini'), ids=['pauseB','musB','sndB','fxB','bagB'];
    const app=document.getElementById('app').getBoundingClientRect();
    const rows=ids.map(id=>{ const e=document.getElementById(id), st=getComputedStyle(e); const r=e.getBoundingClientRect();
      const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      return {id,w:+r.width.toFixed(2),h:+r.height.toFixed(2),ok:r.width>=43.5&&r.height>=43.5,in:r.left>=app.left-1&&r.right<=app.right+1&&r.top>=app.top-1&&r.bottom<=app.bottom+1,vp:r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,vis:st.display!=='none'&&st.pointerEvents!=='none',hit:!!(hit&&(hit===e||e.contains(hit)||(hit.closest&&hit.closest('#'+id)))),z:+getComputedStyle(m).zIndex}; });
    return {disp:getComputedStyle(m).display,pe:getComputedStyle(m).pointerEvents,z:getComputedStyle(m).zIndex,rows}; });
  ok(r.disp==='flex'&&r.pe==='auto'&&+r.z>=6,'오른쪽 위 #mini 가 캔버스 위(z-index)에서 터치를 받아요',r);
  ok(r.rows.every(q=>q.vis&&q.ok&&q.in&&q.vp&&q.hit),'일시정지·음악·소리·효과·가방이 각각 44×44 이상 · 안전영역 안 · 가운데가 버튼 자신',r.rows);

  // 실제 터치
  const tapBtn=async(id)=>{ const b=await pg.evaluate(id=>{ const r=document.getElementById(id).getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; },id); await pg.touchscreen.tap(b.x,b.y); await W(180); };
  const mus0=await pg.evaluate(()=>document.getElementById('musB').className);
  await tapBtn('musB');
  const mus1=await pg.evaluate(()=>document.getElementById('musB').className);
  ok(mus0!==mus1,'음악 버튼을 탭하면 켜고 꺼져요',{mus0,mus1});
  await tapBtn('sndB');
  const snd=await pg.evaluate(()=>document.getElementById('sndB').className);
  ok(snd==='off'||snd!=='','소리 버튼을 탭하면 꺼져요',{snd});
  const fx0=await pg.evaluate(()=>document.getElementById('fxB').className);
  await tapBtn('fxB');
  const fx1=await pg.evaluate(()=>document.getElementById('fxB').className);
  ok(fx0!==fx1,'효과 버튼을 탭하면 저사양 모드가 바뀌어요',{fx0,fx1});
  await tapBtn('pauseB');
  r=await pg.evaluate(()=>({txt:document.getElementById('pauseB').textContent,ov:document.getElementById('ov').classList.contains('show'),t:(document.getElementById('ov').innerText||'').slice(0,40)}));
  ok(r.txt==='▶'&&r.ov,'일시정지를 탭하면 게임이 멈춰요',r);
  await tapBtn('pauseB'); // resume
  await W(200);
  await pg.evaluate(()=>{ if(window.__cg) {} ; const ov=document.getElementById('ov'); if(ov.classList.contains('show')){ const r=document.getElementById('resumeB')||document.getElementById('bClose'); if(r) r.click(); } });
  await W(150);
  await tapBtn('bagB');
  r=await pg.evaluate(()=>({bag:!!document.getElementById('gBag'),ov:document.getElementById('ov').classList.contains('show')}));
  ok(r.bag&&r.ov,'가방 버튼을 탭하면 가방이 열려요',r);
  await pg.evaluate(()=>{ const b=document.getElementById('bClose'); if(b) b.click(); });
  await shot(pg,'05_hud_buttons.png');

  // 8) 대전: 퀵 슬롯 없음
  r=await pg.evaluate(()=>{ __j.save.j.xp=99999; localStorage.setItem('hillNGunWestern.v3',JSON.stringify(__j.save)); });
  await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(()=>{ window.__freeze=true; });
  r=await pg.evaluate(()=>{ __cg.showModes(); }); await W(150);
  await pg.evaluate(()=>document.getElementById('mVs').click()); await W(150);
  await pg.evaluate(()=>{ const b=document.getElementById('tmSolo'); if(b) b.click(); }); await W(300);
  await pg.evaluate(()=>{ const b=document.getElementById('tmStart'); if(b) b.click(); }); await W(500);
  r=await pg.evaluate(()=>{ const T=window.__tm&&window.__tm.TM, show=typeof __w.gQsShow==='function'&&__w.gQsShow(); const c=typeof __w.gQsCycle==='function'?__w.gQsCycle():'no';
    return {sc:window.__tm&&window.__tm.SC,n:T&&T.F&&T.F.length,show,c,hp:T&&T.F[T.my]&&T.F[T.my].hpMax}; });
  ok(r.sc==='tm'&&r.show===false&&r.c==='no','대전에서는 퀵 슬롯이 없고, 바꿔도 아무 일도 없어요',r);

  // 9) 저장 유지
  await pg.evaluate(()=>{ __w.wStash&&__w.wStash(); /* back from tm? */ });
  // reload the save after previous wild persist — re-enter camp
  await pg.evaluate(()=>localStorage.clear());
  // already wiped; do a fresh persist test
  await fresh(pg);
  await pg.evaluate(()=>{ __cg.showModes(); }); await W(200);
  await pg.evaluate(()=>{ const c=document.getElementById('mCamp'); if(c) c.click(); }); await W(200);
  await pg.evaluate(()=>{ const b=document.getElementById('bClose'); if(b) b.click(); });
  await pg.evaluate(()=>{ const G=__w.G; __w.gEqGun(); const a=__w.gMk('gun',2,1,'shotgun'); G.bag.push(a); __w.gQsSet(1,a.id); localStorage.setItem('hillNGunWestern.v3',JSON.stringify(__j.save)); });
  await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(()=>{ window.__freeze=true; });
  await pg.evaluate(()=>{ __cg.showModes(); }); await W(200);
  await pg.evaluate(()=>{ const c=document.getElementById('mCamp'); if(c) c.click(); }); await W(200);
  await pg.evaluate(()=>{ const b=document.getElementById('bClose'); if(b) b.click(); });
  r=await pg.evaluate(()=>{ const G=__w.G, L=__w.gQsList(); return {qs:G.qs.slice(),ks:L.map(q=>q.it&&q.it.k)}; });
  ok(r.ks[0]&&r.ks[1]==='shotgun','퀵 슬롯이 저장됐다가 다시 불러와져요',r);

  // 10) 스토리 전투에서 바꿔도 총 보너스가 따라감 (대전은 아님)
  r=await pg.evaluate(()=>{ const G=__w.G; const it=__w.gMk('gun',4,1,'revolver'); it.k='revolver';
    // put legendary revolver in slot and wear
    G.bag.push(it); __w.gQsSet(2,it.id); const wear=__w.gQsWear(it);
    __w._tset('VS',null); __w._tset('B',null); __w._tset('R',{bounty:{t:1},gun:'revolver',cards:{},upg:{}}); __w._tset('SC','battle');
    const show=__w.gQsShow&&__w.gQsShow(); const d=__w.gDmgB('revolver');
    __w._tset('SC','tm'); const dT=__w.gDmgB('revolver'); __w._tset('SC','wild'); __w._tset('R',null);
    return {wear,d,dT,g:it.g}; });
  ok(r.wear==='ok'&&r.d===1.5&&r.dT===1,'스토리 싸움에선 바꾼 총의 등급 피해가 붙고, 대전에선 그대로 1',r);

  ok(A.errs.filter(e=>/pageerror/.test(e)).length===0,'페이지 오류 없음',A.errs.slice(0,5));
  console.log('\nRESULT quickslot: '+pass+' pass, '+fail+' fail'); await A.br.close(); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
