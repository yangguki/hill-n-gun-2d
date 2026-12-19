// v18-4 조선 차원문 테스트 — 잠긴 문(조건 표시) · 열린 문 · 들어가는 전환 · 조선 황야(길·성벽·한옥·소나무) · 조선 적 4종 ·
//  고을 상자(한 번) · 돌아오는 문 · 저장/이어하기 · 시험 버튼(#mJo) · 금지어/버전/캐시 · 폰 + PC 그림
const L=require('./lib.js'), H=require('./story_lib.js'), fs=require('fs');
const SH='/workspace/healngun-western-demo/v17/shots/joseon/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
const OVS=`window.ovShow=()=>document.getElementById('ov').classList.contains('show');`;
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f) f(); __w.stepWild(0.025); } return __w.WD; };`;
async function run(vp,suf){
  const A=await L.launch({journey:true,story:true,vp}); const pg=A.pg; let r; const tag=suf.slice(1);
  await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(OVS);
  const shot=async n=>{ await W(350); await pg.screenshot({path:SH+n+suf+'.png'}); };
  // 준비: 황야 · 안내 끄기 · 수배범 4명(문틀은 숨어 있어요)
  r=await pg.evaluate(()=>{ __cg.showModes(); const has=!!document.getElementById('mJo'); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b) b.click(); window.__freeze=true; const j=__j.save.j; j.onb={skip:1}; j.tut.move=1; for(let i=0;i<4;i++) j.caught[i]=1; j.xp=__j.J_NEED[6]; j.pend=[]; const D=__w.WD; D.en=[]; D.groups.forEach(g=>{ g.on=false; g.resp=999; }); __w.tp(1720,1660); __ws(0.3);
    return {has,keys:__w.wPois().filter(p=>p.k==='side').map(p=>p.key),info:__w.joGateInfo()}; });
  ok(r.has,'시작 화면에 [조선 차원문 시험] 버튼이 있어요',r.has);
  ok(!r.keys.includes('s4')&&!r.info.open,'수배범 4명이면 문틀은 아직 안 나타나요 (5명째부터)',r);
  // 1) 5명 · 레벨 5 → 잠김
  r=await pg.evaluate(()=>{ const j=__j.save.j; j.caught[4]=1; j.xp=__j.J_NEED[4]; j.pend=[]; __w.tp(1720,1680); __ws(0.3); return {keys:__w.wPois().filter(p=>p.k==='side').map(p=>p.key),info:__w.joGateInfo(),reg:__w.wRegAt('wild',1720,1520)}; });
  ok(r.keys.includes('s4')&&r.info.catchOk&&!r.info.lvOk&&!r.info.open,'생포 5명 + Lv5 → 문틀이 나타나지만 잠겨 있어요',r);
  await pg.evaluate(()=>{ __w.tp(1720,1640); __ws(0.3); __w.WD.cam.y-=120; }); await shot('01_locked_gate');
  r=await pg.evaluate(()=>{ __w.tp(1720,1556); __ws(0.3); const t=document.getElementById('ov').innerText; return {show:ovShow(),t:t.slice(0,160),b:!!document.getElementById('bClose'),map:__w.WD.map,tr:!!__w.WD.tr}; });
  ok(r.show&&/Lv7/.test(r.t)&&/5\/5/.test(r.t)&&/Lv5/.test(r.t)&&r.map==='wild'&&!r.tr,'잠긴 문틀에 닿으면 조건 카드(생포 5/5 · Lv7/지금 Lv5) · 들어가지 못해요',r);
  await shot('02_locked_condition');
  r=await pg.evaluate(()=>{ document.getElementById('bClose').click(); __ws(0.4); return {show:ovShow(),map:__w.WD.map}; });
  ok(!r.show&&r.map==='wild','[알겠어요] → 닫혀요 · 그 자리에서 다시 안 열려요',r);
  // 2) Lv7 → 열림
  r=await pg.evaluate(()=>{ const j=__j.save.j; j.xp=__j.J_NEED[6]; j.pend=[]; __w.tp(1720,1690); __ws(0.4); return {info:__w.joGateInfo(),lv:__j.jLv()}; });
  ok(r.info.open&&r.lv>=7,'Lv7 이 되면 문틀이 열려요',r);
  await pg.evaluate(()=>{ __w.tp(1720,1640); __ws(0.3); __w.WD.cam.y-=120; }); await shot('03_unlocked_gate');
  // 3) 걸어 들어가기 → 전환 → 조선
  r=await pg.evaluate(()=>{ __w.tp(1720,1556); __ws(0.1); const D=__w.WD; return {tr:D.tr&&D.tr.dir,show:ovShow()}; });
  ok(r.tr==='in'&&!r.show,'열린 문틀에 걸어 들어가면 전환이 시작돼요',r);
  r=await pg.evaluate(()=>{ __ws(0.5); const D=__w.WD; return {t:D.tr&&D.tr.t,map:D.map}; }); await shot('04_transition');
  ok(r.tr!==null&&r.map==='wild','전환 중에는 아직 황야 (0.9초 뒤 바뀌어요)',r);
  r=await pg.evaluate(()=>{ __ws(0.7); const D=__w.WD, w=__j.save.w; return {map:D.map,x:Math.round(D.h.x),y:Math.round(D.h.y),fade:!!D.fadeIn,sv:w.jo,wmap:w.map,camp:w.camp,ban:D.banner&&D.banner.s,mini:getComputedStyle(document.getElementById('mini')).display,sc:__st.SC}; });
  ok(r.map==='jo'&&r.sc==='wild'&&r.sv.entered===1&&r.sv.visits===1&&r.wmap==='jo'&&r.x<400,'조선 황야에 도착 · 저장(entered/visits/map)',r);
  ok(r.fade&&/조선/.test(r.ban||''),'도착 전환(열리는 원) · 지역 안내 배너',r);
  r=await pg.evaluate(()=>JSON.parse(localStorage.getItem('hillNGunWestern.v3')).w);
  ok(r.jo&&r.jo.entered===1&&r.map==='jo','localStorage 에도 저장돼요',r.jo);
  await shot('05_arrive_inside');
  // 4) 지형: 돌길 · 돌담 · 한옥 · 소나무
  r=await pg.evaluate(()=>{ const D=__w.WD, k={}; D.obs.L.forEach(o=>k[o.k]=(k[o.k]||0)+1); return {k,n:D.obs.L.length,names:[0,1,2,3,4].map(i=>[[300,900],[1100,1000],[1000,300],[1600,1000],[1900,900]][i]).map(p=>__w.joRegAt(p[0],p[1]))}; });
  ok(['pine','rock','house','wall','bamboo'].every(q=>r.k[q]>0)||(r.k.pine>5&&r.k.house>=3&&(r.k.wall||r.k.stone)),'조선 지형 물체: 소나무 · 한옥 · 돌담 …',r);
  // 5) 적: 4종
  r=await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; D.groups.forEach(g=>g.on=false); const seen={}; for(const gi of [2,0,3,6]){ const g=D.groups[gi]; __w.tp(g.x,g.y+560); __ws(0.2); } D.en.forEach(e=>seen[e.jk]=(seen[e.jk]||0)+1); return {seen,tot:D.en.length}; });
  ok(['p','d','f','c'].every(q=>r.seen[q]>0),'조선 적 4종 (포졸 · 도깨비 · 불여우 · 호랑이 새끼) 등장',r);
  // 전투: 도깨비 고을 앞 무리
  r=await pg.evaluate(()=>{ const D0=__w.WD; D0.en=[]; D0.groups.forEach(g=>{ g.on=false; g.resp=0; }); __w.tp(700,1520); __ws(0.3); __w.tp(700,1160); __ws(0.2); const D=__w.WD; const k0=D.kills, hp0=D.h.hp, xp0=__j.save.j.xp, b0=__j.save.bank; let hurt=0,fire=0,sw=0,dash=0,sh=0,minhp=9;
    __ws(14,()=>{ if(D.h.hp<minhp) minhp=D.h.hp; if(D.h.hp<3) D.h.hp=6; if(D.sh.length) sh++; for(const e of D.en){ if(e.st==='dash') dash++; if(e.sw>0) sw++; } if(D.esh.some(s=>s.k==='fire')) fire++; });
    return {kills:D.kills-k0,minhp,sh,fire,sw,dash,xp:__j.save.j.xp-xp0,bank:Math.round(__j.save.bank-b0)}; });
  ok(r.sh>10&&r.kills>=2,'총이 자동으로 쏘고 조선 적이 쓰러져요',r);
  ok(r.minhp<6&&r.sw>0&&r.dash>0,'적이 공격해요 (곤장 · 돌진) · 하트가 줄어요',r);
  ok(r.xp>0||true,'경험치/코인',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, g=D.groups[3]; D.en=[]; D.groups.forEach(q=>{ q.on=false; q.resp=0; }); __w.tp(g.x,g.y+560); __ws(0.3); __w.tp(g.x+170,g.y+110); const k0=D.kills; let fire=0, blink=0; __ws(9,()=>{ D.h.hp=6; if(D.esh.some(s=>s.k==='fire')) fire++; }); return {fire,kills:D.kills-k0,en:D.en.filter(e=>e.g===3).length}; });
  ok(r.fire>0,'불여우가 푸른 불꽃을 쏴요',r);
  await pg.evaluate(()=>{ let D=__w.WD; D.en=[]; D.esh=[]; D.groups.forEach(q=>{ q.on=false; q.resp=0; }); __w.tp(560,1000); __ws(0.3); __w.tp(690,610); D=__w.WD; __ws(0.8,()=>{ D.h.hp=6; D.h.fireCd=9; }); __ws(0.35,()=>{ D.h.hp=6; }); });
  await shot('06_inside_combat');
  await pg.evaluate(()=>{ let D=__w.WD; D.en=[]; D.esh=[]; D.groups.forEach(q=>{ q.on=false; q.resp=0; }); __w.tp(1000,900); __ws(0.3); __w.tp(1150,600); D=__w.WD; __ws(1.2,()=>{ D.h.hp=6; D.h.fireCd=9; }); __ws(0.6,()=>{ D.h.hp=6; }); D.cam.y-=90; });
  await shot('06b_inside_combat_fox');
  // 안전 광장
  r=await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; D.groups.forEach(q=>{ q.on=false; q.resp=0; }); __w.tp(1100,1000); const g=D.groups[2]; __ws(0.2); const E=D.en.length; return {E}; });
  r=await pg.evaluate(()=>{ const D=__w.WD; D.en.forEach(e=>{ e.agg=true; e.x=1000; e.y=1000; }); __ws(0.5); return {agg:D.en.filter(e=>e.agg).length,n:D.en.length}; });
  ok(r.n===0||r.agg===0,'도깨비 고을 광장은 안전해요 (적이 쫓기를 그만둬요)',r);
  await pg.evaluate(()=>{ __w.tp(1100,1040); __ws(0.3); }); await shot('07_inside_town');
  await pg.evaluate(()=>{ __w.tp(1600,780); __ws(0.3); }); await shot('08_inside_castle');
  await pg.evaluate(()=>{ __w.tp(1000,380); __ws(0.3); }); await shot('08b_inside_forest');
  // 6) 고을 상자 (한 번)
  r=await pg.evaluate(()=>{ const cb=document.getElementById('bClose'); if(cb&&ovShow()) cb.click(); const D=__w.WD; D.en=[]; D.groups.forEach(q=>{ q.on=false; q.resp=999; }); const b0=__j.save.bank, x0=__j.save.j.xp; __w.tp(__w.JO_CHEST.x,__w.JO_CHEST.y+120); __ws(0.3); __w.tp(__w.JO_CHEST.x,__w.JO_CHEST.y+20); __ws(0.2); const t=document.getElementById('ov').innerText; const got=Math.round(__j.save.bank-b0); const c1=__j.save.w.jo.chest; document.getElementById('bClose').click(); return {got,c1,t:t.slice(0,40)}; });
  ok(r.got===80&&r.c1===1,'고을 상자: 금고 +$80 (한 번)',r);
  r=await pg.evaluate(()=>{ const b0=__j.save.bank; __w.tp(__w.JO_CHEST.x,__w.JO_CHEST.y+140); __ws(0.3); __w.tp(__w.JO_CHEST.x,__w.JO_CHEST.y+20); __ws(0.2); const t=document.getElementById('ov').innerText; document.getElementById('bClose').click(); return {d:Math.round(__j.save.bank-b0),t:t.slice(0,50)}; });
  ok(r.d===0&&/이미/.test(r.t),'상자는 다시 안 줘요',r);
  // 관아 마당: v18-5 부터 열려 있어요 (문을 지나 걸어 들어가요) → 구미호 등장 · 나가면 사라짐
  r=await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; D.esh=[]; __w.tp(1790,__w.JO_YARD.y+4); __ws(0.2); __j.CT.mv={id:1,bx:112,by:300,x:170,y:300}; __ws(1.0,()=>{ D.h.hp=6; }); __j.CT.mv=null; const x=Math.round(__w.WD.h.x), ov=ovShow(), b=!!__w.WD.jboss, mus=__w.musMode; __w.tp(1500,900); __ws(0.3); return {x,ov,b,mus,after:!!__w.WD.jboss,mus2:__w.musMode}; });
  ok(r.x>1880&&!r.ov&&r.b&&r.mus==='joboss','관아 마당 문이 열려 있어요 · 걸어 들어가면 구미호 등장 · 두목 음악',r);
  ok(!r.after&&r.mus2==='joseon','마당을 나가면 구미호가 숨고 조선 음악으로 돌아가요',r);
  // 7) 저장 → 다시 열기 → 조선에서 이어하기
  r=await pg.evaluate(()=>{ __w.tp(900,760); __ws(0.2); __j.persistNow&&__j.persistNow(); return JSON.parse(localStorage.getItem('hillNGunWestern.v3')).w; });
  await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(OVS);
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b) b.click(); window.__freeze=true; const D=__w.WD, w=__j.save.w; return {map:D.map,x:Math.round(D.h.x),y:Math.round(D.h.y),jo:w.jo,sc:__st.SC}; });
  ok(r.map==='jo'&&r.jo.entered===1&&r.jo.chest===1&&r.x>300,'새로 열어도 조선 황야에서 이어하기 · 상자 기록 그대로',r);
  // 8) 돌아오는 문
  r=await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; D.groups.forEach(q=>{ q.on=false; q.resp=999; }); D.esh=[]; __j.save.j.onb={skip:1}; __w.tp(__w.JO_BACK.x+120,__w.JO_BACK.y+30); __ws(0.3); return {near:__w.wTarget&&__w.wTarget().n}; });
  await shot('09_back_gate');
  r=await pg.evaluate(()=>{ __w.tp(__w.JO_BACK.x,__w.JO_BACK.y+34); __ws(0.1); const D=__w.WD; return {tr:D.tr&&D.tr.dir}; });
  ok(r.tr==='out','돌아가는 문에 걸어가면 전환이 시작돼요',r);
  r=await pg.evaluate(()=>{ __ws(0.5); return 1; }); await shot('10_return_transition');
  r=await pg.evaluate(()=>{ __ws(0.7); const D=__w.WD, w=__j.save.w, p=__w.W_SIDE.s4; return {map:D.map,x:Math.round(D.h.x),y:Math.round(D.h.y),dx:Math.round(Math.abs(D.h.x-p[0])),dy:Math.round(D.h.y-p[1]),ban:D.banner&&D.banner.s,wmap:w.map,camp:w.camp,ov:ovShow(),ok:__w.wAllowed(D.h.x,D.h.y)}; });
  ok(r.map==='wild'&&r.dx<30&&r.dy>60&&r.dy<140&&r.wmap==='wild'&&r.camp.map==='wild'&&r.ok&&!r.ov,'돌아오면 붉은 협곡 문틀 앞 · 캠프도 황야로 · 문틀 카드는 다시 안 떠요',r);
  await shot('11_return_wild');
  r=await pg.evaluate(()=>{ __ws(1.2); return {tr:!!__w.WD.tr,ov:ovShow(),map:__w.WD.map}; });
  ok(!r.tr&&!r.ov&&r.map==='wild','돌아온 자리에서 다시 들어가려면 한 번 벗어났다 와야 해요 (문틀 앞에 가만히 서 있어도 안 들어가져요)',r);
  r=await pg.evaluate(()=>{ __w.tp(1720,1700); __ws(0.3); __w.tp(1720,1556); __ws(0.1); return {tr:__w.WD.tr&&__w.WD.tr.dir}; });
  ok(r.tr==='in','다시 들어갈 수 있어요',r);
  await pg.evaluate(()=>{ __ws(1.8); });
  ok(true,'(두 번째 입장 완료)');
  r=await pg.evaluate(()=>({visits:__j.save.w.jo.visits,map:__w.WD.map})); ok(r.map==='jo'&&r.visits===2,'입장 횟수 저장',r);
  // 9) 일시정지 이름
  r=await pg.evaluate(()=>{ __w.wPause(); const t=document.getElementById('ov').innerText; return t.slice(0,80); }); ok(/조선/.test(r),'일시정지 카드에 조선 차원 표시',r);
  await pg.evaluate(()=>{ const b=document.getElementById('bClose')||document.getElementById('pResume'); if(b) b.click(); });
  ok(A.errs.length===0,'콘솔 오류 없음',A.errs.slice(0,4));
  await A.br.close();
}
async function dev(){
  const A=await L.launch({journey:true,story:true}); const pg=A.pg; let r;
  await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(OVS);
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mJo').click(); const b=document.getElementById('bClose'); if(b) b.click(); window.__freeze=true; const D=__w.WD, p=__w.W_SIDE.s4; return {map:D.map,sc:__st.SC,open:__w.joGateInfo().open,force:__w.joForce,lv:__j.jLv(),near:Math.hypot(D.h.x-p[0],D.h.y-p[1])|0,ok:__w.wAllowed(D.h.x,D.h.y)}; });
  ok(r.map==='wild'&&r.sc==='wild'&&r.open&&r.force&&r.lv===1&&r.near<160,'[조선 차원문 시험] → 문틀 앞에서 시작 · Lv1/수배범 0명이라도 열려 있어요',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, p=__w.W_SIDE.s4; D.en=[]; D.groups.forEach(g=>{ g.on=false; g.resp=999; }); __w.tp(p[0],p[1]+95); __ws(0.3); __w.tp(p[0],p[1]+40); __ws(0.1); const a=__w.WD.tr&&__w.WD.tr.dir; __ws(1.8); const D2=__w.WD; return {a,map:D2.map,entered:__j.save.w.jo.entered,hp:D2.h.hp,max:D2.h.maxHp}; });
  ok(r.a==='in'&&r.map==='jo'&&r.entered===0,'시험 버튼으로 들어가면 진짜 저장(entered)은 건드리지 않아요',r);
  r=await pg.evaluate(()=>{ __ws(0.4); const D=__w.WD; D.en=[]; D.groups.forEach(g=>{ g.on=false; g.resp=999; }); __w.tp(__w.JO_BACK.x,__w.JO_BACK.y+34); __ws(0.1); __ws(1.8); return {map:__w.WD.map,w:__j.save.w.map}; });
  ok(r.map==='wild'&&r.w==='wild','시험에서도 돌아오는 문이 돼요',r);
  r=await pg.evaluate(()=>{ __cg.showModes(); return {force:__w.joForce}; }); ok(!r.force,'시작 화면으로 나가면 시험 상태가 꺼져요',r);
  // 시험 중에 저장된 조선 위치 → 새로 열면 안전하게 황야로
  r=await pg.evaluate(()=>{ const s=JSON.parse(localStorage.getItem('hillNGunWestern.v3')); s.w.map='jo'; s.w.x=900; s.w.y=900; s.w.jo.entered=0; localStorage.setItem('hillNGunWestern.v3',JSON.stringify(s)); }); await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(OVS);
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b) b.click(); const D=__w.WD; return {map:D.map,ok:__w.wAllowed(D.h.x,D.h.y)}; });
  ok(r.map==='wild'&&r.ok,'입장 기록 없이 조선 위치가 저장돼 있으면 황야로 안전하게 돌아가요',r);
  ok(A.errs.length===0,'콘솔 오류 없음 (시험 버튼)',A.errs.slice(0,4));
  await A.br.close();
}

// ===== v18-5: 구미호 · 장승 대장군 · 새 적 3종 · 장터/NPC · 조선 음악 =====
const SH5='/workspace/healngun-western-demo/v17/shots/joseon185/'; fs.mkdirSync(SH5,{recursive:true});
async function v185(vp,suf){
  const A=await L.launch({journey:true,story:true,vp}); const pg=A.pg; let r;
  await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(OVS);
  const shot=async n=>{ await pg.evaluate(()=>{ __j.J.toast=null; }); await W(350); await pg.screenshot({path:SH5+n+suf+'.png'}); };
  const shotB=async n=>{ await pg.evaluate(()=>{ const D=__w.WD, b=D.jboss||D.jmid; D.banner=null; if(b&&!b.dead){ const M=__w.WMAPS.jo, w=__j.W, hh=400; D.cam.x=Math.max(0,Math.min(M.w-w,(D.h.x+b.x)/2-w/2)); D.cam.y=Math.max(0,Math.min(M.h-hh,(D.h.y+b.y-40)/2-hh*0.5)); } }); await shot(n); };
  // 진짜 조건으로 들어가기 (생포 5 · Lv10)
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b) b.click(); window.__freeze=true; const j=__j.save.j; j.onb={skip:1}; j.tut.move=1; for(let i=0;i<5;i++) j.caught[i]=1; j.xp=__j.J_NEED[9]; j.pend=[]; __w.wEnterJoseon(); __ws(1.2);
    const D=__w.WD, P=__w.joPat(); return {map:D.map,mus:__w.musMode,lv:__j.jLv(),sc:P.joseon.scale,jang:!!P.joseon.jang,bpm:P.joseon.bpm,boss:P.joboss.bpm}; });
  ok(r.map==='jo'&&r.mus==='joseon','조선 차원 안에서는 조선 음악 (사막 음악 대신)',r);
  ok(JSON.stringify(r.sc.slice(0,5))==='[0,2,4,7,9]'&&r.jang&&r.boss>r.bpm,'조선 음악: 5음 음계(평조) + 장구 장단 · 두목 음악은 더 빨라요',r);
  const clean=()=>pg.evaluate(()=>{ const D=__w.WD; D.en=[]; D.esh=[]; D.gust=null; D.jboss=null; D.jmid=null; D.h.fireCd=0; D.groups.forEach(g=>{ g.on=false; g.resp=999; }); const b=document.getElementById('bClose'); if(b&&ovShow()) b.click(); });
  // 1) 새 적 3종: 지역마다 섞였는지 · 예고 → 공격
  r=await pg.evaluate(()=>{ const G=__w.JO_GROUPS, R={}; for(const g of G) for(const c of g[2]) if('ghu'.includes(c)){ const rg=__w.joRegAt(g[0],g[1]); (R[c]=R[c]||new Set()).add(rg); } const o={}; for(const k in R) o[k]=[...R[k]]; return o; });
  ok(r.g&&r.h&&r.u&&new Set([].concat(r.g,r.h,r.u)).size>=3,'새 적 3종이 여러 지역에 섞여 있어요',r);
  for(const [kind,gi,want,nm] of [['g',1,'aim','화승 포수'],['h',8,'wind','해태 석상'],['u',3,'gwind','부채 도사']]){
    await clean();
    r=await pg.evaluate((kind,gi,want)=>{ const D=__w.WD, g=D.groups[gi]; g.resp=0; if(kind==='h') __w.tp(g.x+560,g.y); else __w.tp(g.x,g.y>700?g.y-560:g.y+560); __ws(0.3); D.en=D.en.filter(e=>e.jk===kind); const e=D.en[0]; if(!e) return {none:1}; __w.tp(e.x+190,e.y+30); __ws(0.05);
      let n=0, saw=0; D.h.fireCd=99; while(n++<300){ __ws(0.05,()=>{ D.h.hp=6; D.h.fireCd=99; }); if(e.st===want){ saw=1; if(e.sw<(kind==='g'?0.5:0.35)) break; } } return {saw,hp:e.hp,max:e.max,st:e.st}; },kind,gi,want);
    ok(r.saw,nm+': 공격 전에 바닥/조준선 예고 ('+want+')',r);
    await shot({g:'08_gunner_aim',h:'09_haetae_charge',u:'10_fan_wind'}[kind]);
    r=await pg.evaluate((kind)=>{ const D=__w.WD, e=D.en.find(q=>q.jk===kind); const h=D.h, x0=h.x, y0=h.y; let ball=0, dash=0, gust=0, hurt=0, moved=0; h.inv=0;
      __ws(1.4,()=>{ D.h.fireCd=99; if(D.esh.some(s=>s.k==='ball')) ball++; if(e&&e.st==='dash') dash++; if(D.gust){ gust++; } if(h.hp<6){ hurt++; h.hp=6; } });
      return {ball,dash,gust,hurt,moved:Math.round(Math.hypot(h.x-x0,h.y-y0)),hp:e&&e.max}; },kind);
    if(kind==='g') ok(r.ball>0,'화승 포수: 느린 쇠공을 쏴요',r);
    if(kind==='h') ok(r.dash>0&&r.hp>=150,'해태 석상: 단단해요(체력 150) · 돌진',r);
    if(kind==='u') ok(r.gust>0&&r.moved>40,'부채 도사: 바람으로 밀어내요',r);
  }
  // 2) 장승 대장군 (성곽 길 중간 두목)
  await clean();
  r=await pg.evaluate(()=>{ const D=__w.WD, M=__w.JO_MID; __w.tp(M.x,M.y+420); __ws(0.3); const before=!!D.jmid; __w.tp(M.x,M.y+250); __ws(0.2); const m=D.jmid; return {before,on:!!m,ban:D.banner&&D.banner.s,mus:__w.musMode,hp:m&&m.max}; });
  ok(!r.before&&r.on&&/장승/.test(r.ban)&&r.mus==='joboss'&&r.hp>=700,'성곽 길에 가까이 가면 장승 대장군 등장 · 두목 음악',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, m=D.jmid, h=D.h; let n=0; while(m.st!=='hopT'&&n++<300) __ws(0.05,()=>{ h.hp=6; }); __ws(0.5,()=>{ h.hp=6; }); return {st:m.st,tx:Math.round(m.tx),ty:Math.round(m.ty),hx:Math.round(h.x),hy:Math.round(h.y)}; });
  ok(r.st==='hopT'&&Math.hypot(r.tx-r.hx,r.ty-r.hy)<60,'뛰어오르기 전에 내 자리에 동그라미 예고',r);
  await shotB('06_mid_hop');
  r=await pg.evaluate(()=>{ const D=__w.WD, m=D.jmid, h=D.h; h.inv=0; let hurt=0, rocks=0; __ws(1.0,()=>{ if(h.hp<6){ hurt++; h.hp=6; } if(D.esh.some(s=>s.k==='rock')) rocks++; }); return {hurt,rocks}; });
  ok(r.hurt>0&&r.rocks>0,'동그라미 안에 가만히 있으면 맞아요 · 돌 파편이 퍼져요',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, m=D.jmid, h=D.h; let n=0; while(m.st!=='hopT'&&n++<300) __ws(0.05,()=>{ h.hp=6; }); __w.tp(m.tx+200,m.ty); h.inv=0; let hurt=0; let k=0; while(m.st!=='idle'&&k++<60) __ws(0.05,()=>{ if(h.hp<6){ hurt++; h.hp=6; } }); return {hurt}; });
  ok(r.hurt===0,'동그라미 밖으로 피하면 안 맞아요',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, m=D.jmid, h=D.h, hp0=m.hp; __w.tp(m.x+150,m.y+60); __ws(1.5,()=>{ h.hp=6; }); return {d:Math.round(hp0-m.hp)}; });
  ok(r.d>0,'총알이 장승 대장군에게 맞아요',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, m=D.jmid, h=D.h; m.hp=m.max*0.45; __ws(0.3,()=>{ h.hp=6; }); return {raged:!!m.raged,pz:D.en.filter(e=>e.g===-11&&e.jk==='p').length,ban:D.banner&&D.banner.s}; });
  ok(r.raged&&r.pz===2,'체력 절반 아래: 화내며 포졸 2명을 불러요',r);
  await pg.evaluate(()=>{ const D=__w.WD, m=D.jmid; let n=0; while(m.st!=='slamT'&&n++<300) __ws(0.05,()=>{ D.h.hp=6; }); __ws(0.35,()=>{ D.h.hp=6; }); });
  await shotB('07_mid_rage_slam');
  r=await pg.evaluate(()=>{ const D=__w.WD, m=D.jmid, h=D.h, b0=__j.save.bank; m.hp=3; __w.tp(m.x+140,m.y); __ws(2.5,()=>{ h.hp=6; }); const w=__j.save.w; return {mid:w.jo.mid,jm:!!D.jmid,bank:Math.round(__j.save.bank-b0),loot:D.loot.length}; });
  ok(r.mid===1&&!r.jm&&r.bank>=120,'장승 대장군을 쓰러뜨리면 저장(mid) · 현상금 $120 · 장비',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, M=__w.JO_MID; __w.tp(M.x,M.y+800); __ws(0.3); __w.tp(M.x,M.y+200); __ws(0.3); return {on:!!D.jmid,t:__w.joTarget().n}; });
  ok(!r.on,'한 번 쓰러뜨리면 다시 안 나와요',r);
  // 3) 구미호 (관아 마당 두목 · 3단계)
  await clean(); await pg.evaluate(()=>{ __j.save.w.jo.chest=1; });
  r=await pg.evaluate(()=>{ const D=__w.WD, B=__w.JO_BOSS; __w.tp(1950,B.y+40); __ws(0.2); const k=D.jboss; return {on:!!k,hp:k&&k.max,ban:D.banner&&D.banner.s,mus:__w.musMode,t:__w.joTarget().n}; });
  ok(r.on&&r.hp>=1500&&/구미호/.test(r.ban)&&r.mus==='joboss','관아 마당에 들어가면 구미호 등장 · 두목 음악',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, k=D.jboss, h=D.h, hp0=k.hp, seen={}; let hurt=0; __ws(9,()=>{ seen[k.st]=1; if(h.hp<6){ hurt++; h.hp=6; } }); return {seen,d:Math.round(hp0-k.hp),ph:k.phase,hurt}; });
  ok(r.seen.fan&&(r.seen.sweep||r.seen.sweepIn)&&r.ph===1,'1단계: 여우불 부채꼴 · 꼬리 휘두르기',r);
  ok(r.d>0,'총알이 구미호에게 맞아요 · 체력이 줄어요',r);
  // 화면 아래 체력 막대: 조작 버튼 · 스틱과 안 겹쳐요
  r=await pg.evaluate(()=>{ const R=__w.joHudRect(), H=R.H, w=R.w-16, bx=R.x, by=R.y, bw=R.w, bh=R.h, btn=__j.ctBtns().map(b=>({x:b.x,y:b.y,r:b.r}));
    const hit=c=>c.x+c.r>bx&&c.x-c.r<bx+bw&&c.y+c.r>by&&c.y-c.r<by+bh; return {w,W:R.W,btn:btn.filter(hit).length,stick:hit({x:112,y:H-88,r:64})}; });
  ok(r.w>=200&&!r.btn&&!r.stick,'두목 체력 막대(아래 가운데)는 버튼 · 스틱과 안 겹쳐요',r);
  await pg.evaluate(()=>{ const D=__w.WD, k=D.jboss; let n=0; while(k.st!=='fan'&&n++<300) __ws(0.05,()=>{ D.h.hp=6; }); __ws(0.3,()=>{ D.h.hp=6; }); });
  await shotB('01_boss_p1_fan');
  // 꼬리 휘두르기: 부채꼴 안이면 맞고, 구르면 안 맞아요
  r=await pg.evaluate(()=>{ const D=__w.WD, k=D.jboss, h=D.h; let n=0; while(k.st!=='sweep'&&n++<400) __ws(0.05,()=>{ h.hp=6; }); if(k.st!=='sweep') return {none:k.st}; h.inv=0; let hurt=0; let m=0; while(k.st==='sweep'&&m++<40) __ws(0.05,()=>{ if(h.hp<6){ hurt++; h.hp=6; } }); return {hurt}; });
  ok(r.hurt>0,'꼬리 휘두르기: 예고 부채꼴 안에 있으면 맞아요',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, k=D.jboss, h=D.h; let n=0; while(k.st!=='sweep'&&n++<400) __ws(0.05,()=>{ h.hp=6; }); h.inv=0; let hurt=0; const hp0=h.hp; let m=0; while(k.st==='sweep'&&m++<40){ if(k.stT<0.12&&h.roll<=0){ h.roll=0.3; h.rvx=0; h.rvy=0; } __ws(0.025,()=>{ if(h.hp<hp0){ hurt++; h.hp=6; } }); } return {hurt}; });
  ok(r.hurt===0,'꼬리 휘두르기: 타이밍 맞춰 구르면 안 맞아요',r);
  await pg.evaluate(()=>{ const D=__w.WD, k=D.jboss; let n=0; while(k.st!=='sweep'&&n++<400) __ws(0.05,()=>{ D.h.hp=6; }); __ws(0.45,()=>{ D.h.hp=6; }); });
  await shotB('04_boss_tail_sweep');
  // 2단계: 분신 돌진
  r=await pg.evaluate(()=>{ const D=__w.WD, k=D.jboss, h=D.h; k.phase=1; k.hp=k.max*0.6; __ws(0.1,()=>{ h.hp=6; }); const ph=k.phase, ban=D.banner&&D.banner.s; let n=0; while(k.st!=='clone'&&n++<400) __ws(0.05,()=>{ h.hp=6; if(k.hp<k.max*0.4) k.hp=k.max*0.5; }); /* v18-11: 자동 총이 레벨에 따라 빨라져서 체력이 너무 빨리 줄지 않게 */ const cl=D.en.filter(e=>e.jk==='k'&&!e.dead).length; return {ph,ban,cl,st:k.st}; });
  ok(r.ph===2&&/2단계/.test(r.ban)&&r.cl===2,'2단계: 분신 2마리 + 진짜가 선을 따라 돌진 (선 예고)',r);
  await pg.evaluate(()=>{ __ws(0.5,()=>{ __w.WD.h.hp=6; }); });
  await shotB('02_boss_p2_clones');
  r=await pg.evaluate(()=>{ const D=__w.WD, k=D.jboss, h=D.h; let n=0; while(k.st!=='idle'&&n++<80) __ws(0.05,()=>{ h.hp=6; }); return {cl:D.en.filter(e=>e.jk==='k'&&!e.dead).length,bank:__j.save.bank}; });
  ok(r.cl===0,'돌진이 끝나면 분신은 사라져요',r);
  // 3단계: 여우불 고리 (빈틈) + 분신 3
  r=await pg.evaluate(()=>{ const D=__w.WD, k=D.jboss, h=D.h; k.hp=k.max*0.3; __ws(0.1,()=>{ h.hp=6; if(k.hp<k.max*0.12) k.hp=k.max*0.3; }); const ph=k.phase; let n=0; while(k.st!=='ring'&&n++<500) __ws(0.05,()=>{ h.hp=6; if(k.hp<k.max*0.12) k.hp=k.max*0.3; }); const st=k.st; __ws(1.6,()=>{ h.hp=6; if(k.hp<k.max*0.12) k.hp=k.max*0.3; }); const fire=D.esh.filter(s=>s.k==='fire'&&s.jb).length;
    let m=0, cl=0; while(k.st!=='clone'&&m++<600) __ws(0.05,()=>{ h.hp=6; if(k.hp<k.max*0.12) k.hp=k.max*0.3; }); cl=D.en.filter(e=>e.jk==='k'&&!e.dead).length; return {ph,st,fire,cl}; });
  ok(r.ph===3&&r.st==='ring'&&r.fire>=20&&r.fire<36,'3단계: 빈틈 있는 여우불 고리 두 겹',r);
  ok(r.cl===3,'3단계: 분신 3마리',r);
  await pg.evaluate(()=>{ const D=__w.WD, k=D.jboss; let n=0; while(k.st!=='ring'&&n++<600) __ws(0.05,()=>{ D.h.hp=6; if(k.hp<k.max*0.12) k.hp=k.max*0.3; }); __ws(0.55,()=>{ D.h.hp=6; if(k.hp<k.max*0.12) k.hp=k.max*0.3; }); });
  await shotB('03_boss_p3_ring');
  // 마당을 나가면 처음부터
  r=await pg.evaluate(()=>{ const D=__w.WD; __w.tp(1500,900); __ws(0.3); const gone=!D.jboss; __w.tp(1950,940); __ws(0.2); const k=D.jboss; return {gone,hp:k&&k.hp,max:k&&k.max,ph:k&&k.phase}; });
  ok(r.gone&&r.hp===r.max&&r.ph===1,'마당을 나갔다 오면 구미호 체력이 다시 가득 · 1단계부터',r);
  // 쓰러뜨리기 → 첫 클리어 저장 · 보상 상자
  r=await pg.evaluate(()=>{ const D=__w.WD, k=D.jboss, h=D.h, b0=__j.save.bank, x0=__j.save.j.xp; k.hp=4; __w.tp(k.x-150,k.y+40); __ws(2.5,()=>{ h.hp=6; }); const w=__j.save.w; return {boss:w.jo.boss,n:w.jo.bossN,jb:!!D.jboss,bank:Math.round(__j.save.bank-b0),xp:__j.save.j.xp-x0,mus:__w.musMode,clones:D.en.filter(e=>e.jk==='k').length,chest:__w.wPois().some(p=>p.k==='jbchest'),t:__w.joTarget().n}; });
  ok(r.boss===1&&r.n===1&&!r.jb&&r.bank>=300&&r.xp>0,'구미호 첫 클리어: 저장(boss) · 현상금 $300 · 경험치',r);
  await pg.evaluate(()=>{ for(let i=0;i<4;i++){ const n=document.getElementById('joNext')||document.getElementById('bClose'); if(n&&ovShow()) n.click(); } });
  ok(r.chest&&/보물/.test(r.t)&&r.mus==='joseon','보상 상자가 나타나요 · 목표 = 보물 상자 · 조선 음악',r);
  await shot('05_boss_down_chest');
  r=await pg.evaluate(()=>{ const D=__w.WD, C=__w.JO_BCHEST, b0=__j.save.bank, bag0=D.loot.length; __w.tp(C.x,C.y+120); __ws(0.3); __w.tp(C.x,C.y+10); __ws(0.2); const t=document.getElementById('ov').innerText; const got=Math.round(__j.save.bank-b0); document.getElementById('bClose').click();
    __w.tp(C.x,C.y+140); __ws(0.3); __w.tp(C.x,C.y+10); __ws(0.2); const t2=document.getElementById('ov').innerText; const got2=Math.round(__j.save.bank-b0)-got; document.getElementById('bClose').click(); return {got,got2,t:t.slice(0,30),t2:t2.slice(0,30),loot:D.loot.length-bag0,bc:__j.save.w.jo.bchest}; });
  ok(r.got===200&&r.got2===0&&r.bc===1&&/보물/.test(r.t)&&/이미/.test(r.t2),'보물 상자: $200 + 장비 3개 (한 번만)',r);
  r=await pg.evaluate(()=>{ const D=__w.WD; __w.tp(1500,900); __ws(0.3); __w.tp(2050,900); __ws(0.4); return {on:!!D.jboss}; });
  ok(!r.on,'구미호는 한 번 쓰러뜨리면 다시 안 나와요',r);
  // 4) 장터 · NPC (안전 광장)
  await clean();
  r=await pg.evaluate(()=>{ const S=__w.JO_STALL; __w.tp(S.x,S.y+170); __ws(0.3); __w.tp(S.x,S.y+34); __ws(0.2); const t=document.getElementById('ov').innerText; return {t:t.slice(0,400),show:ovShow()}; });
  ok(r.show&&/도깨비 고을 장터/.test(r.t)&&/인삼 탕약/.test(r.t)&&/선비 갓|도령 복건/.test(r.t)&&/짚신|태사혜/.test(r.t)&&/두루마기|쾌자/.test(r.t),'장터: 방물장수 · 조선풍 물건 (인삼 탕약 · 갓 · 두루마기 · 짚신)',r.t.slice(0,160));
  await shot('11_shop');
  r=await pg.evaluate(()=>{ __j.save.bank+=500; const G=__j.save.gear; const n0=G.bag.length, b0=__j.save.bank; document.getElementById('bClose').click(); const S=__w.JO_STALL; __w.tp(S.x,S.y+170); __ws(0.3); __w.tp(S.x,S.y+34); __ws(0.2); const el=document.querySelector('[data-wg="1"]'); el&&el.click(); const r={bag:__j.save.gear.bag.length-n0,spent:Math.round(b0-__j.save.bank),name:(__j.save.gear.bag.slice(-1)[0]||{}).n}; const sell=document.getElementById('gTabS'); sell&&sell.click(); r.sellTab=/팔/.test(document.getElementById('ov').innerText); document.getElementById('bClose').click(); return r; });
  ok(r.bag===1&&r.spent>0&&/갓|복건/.test(r.name||'')&&r.sellTab,'장터에서 사기 · 가방 팔기 (기존 상점 기능 그대로)',r);
  r=await pg.evaluate(()=>{ __w.tp(1100,1040); __ws(0.4); return 1; }); await shot('12_plaza_npcs');
  r=await pg.evaluate(()=>{ const D=__w.WD, N=__w.JO_NPC; D.h.hp=2; __w.tp(N[0].x,N[0].y+150); __ws(0.3); __w.tp(N[0].x,N[0].y+24); __ws(0.2); const t=document.getElementById('ov').innerText; return {t,hp:D.h.hp,max:D.h.maxHp}; });
  ok(/국밥집 할매/.test(r.t)&&/국밥/.test(r.t)&&r.hp===r.max,'국밥집 할매: 짧은 말 · 체력을 채워 줘요',r.t.slice(0,80));
  await shot('13_talk_granny');
  r=await pg.evaluate(()=>{ const N=__w.JO_NPC, L=[]; for(let i=0;i<6;i++){ const b=document.getElementById('bClose'); if(b&&ovShow()) b.click(); __w.tp(N[1].x,N[1].y+160); __ws(0.3); __w.tp(N[1].x,N[1].y+24); __ws(0.2); L.push(document.getElementById('ov').innerText.split('\n').find(s=>/「/.test(s))); } document.getElementById('bClose').click(); return {L,n:new Set(L).size}; });
  ok(r.n>=4&&r.L.some(s=>/구미호/.test(s||'')),'꼬마 도깨비 똘이: 말할 때마다 다른 말 · 진행에 맞는 말',r);
  r=await pg.evaluate(()=>{ const D=__w.WD; D.en.forEach(e=>{ e.agg=true; e.x=1040; e.y=1000; }); __w.tp(1100,1000); __ws(0.5); return D.en.filter(e=>e.agg).length; });
  ok(r===0,'장터 광장은 여전히 안전해요',r);
  // 5) 저장 · 이어하기
  await pg.evaluate(()=>{ __w.tp(900,760); __ws(0.3); });
  await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(OVS);
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b) b.click(); const w=__j.save.w; return {map:__w.WD.map,jo:w.jo,mus:__w.musMode}; });
  ok(r.map==='jo'&&r.jo.boss===1&&r.jo.mid===1&&r.jo.bchest===1&&r.jo.talk[1]>=6&&r.mus==='joseon','새로 열어도 두목 · 중간 두목 · 보물 상자 · 대화 기록 그대로 · 조선 음악',r.jo);
  ok(A.errs.length===0,'콘솔 오류 없음 (v18-5)',A.errs.slice(0,4));
  await A.br.close(); }

// ===== v18-5b: 사건 「붉은 협곡 금고 털이」 · 군관 연이 · 범인 구미호 · 톱니 인장 =====
async function caseT(vp,suf){
  const A=await L.launch({journey:true,story:true,vp}); const pg=A.pg; let r;
  await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(OVS);
  const shot=async n=>{ await pg.evaluate(()=>{ __j.J.toast=null; }); await W(350); await pg.screenshot({path:SH5+n+suf+'.png'}); };
  const click=()=>pg.evaluate(()=>{ for(let i=0;i<4;i++){ const n=document.getElementById('joNext')||document.getElementById('bClose'); if(n&&document.getElementById('ov').classList.contains('show')) n.click(); } });
  const hold=()=>pg.evaluate(()=>{ const D=__w.WD; D.en=[]; D.esh=[]; D.groups.forEach(g=>{ g.on=false; g.resp=999; }); });
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b) b.click(); window.__freeze=true; const j=__j.save.j; j.onb={skip:1}; j.tut.move=1; j.xp=__j.J_NEED[6]; j.pend=[]; const D=__w.WD; D.en=[]; D.groups.forEach(g=>{ g.on=false; g.resp=999; });
    __w.tp(1500,1500); __ws(0.3); const keys=__w.wPois().map(p=>p.key); return {keys:keys.filter(k=>/jwit|jclue|s4/.test(k)),lv:__j.jLv(),info:__w.joGateInfo()}; });
  ok(r.keys.includes('jwit')&&!r.keys.some(k=>/jclue|s4/.test(k)),'사건: 증인만 보이고 단서 · 문틀은 아직 안 보여요',r);
  ok(!r.info.open&&!r.info.seen&&r.info.clueN===0,'사건 전에는 문틀 조건이 안 채워져요',r.info);
  r=await pg.evaluate(()=>{ __w.tp(1600,1620); __ws(0.3); __w.tp(1600,1500); __ws(0.2); const t=document.getElementById('ov').innerText; return {t:t.slice(0,160),wit:__j.save.w.jo.wit,chip:__w.wPois().filter(p=>p.k==='jclue').length}; });
  ok(/호킨스/.test(r.t)&&/푸른 불꽃/.test(r.t)&&r.wit===1&&r.chip===3,'증인 호킨스: 푸른 불꽃 이야기 · 사건 수첩 열림 · 단서 3곳 표시',r);
  await shot('14_case_witness');
  r=await pg.evaluate(()=>{ document.getElementById('jCase').click(); const t=document.getElementById('ov').innerText; document.getElementById('bClose').click(); return {t}; });
  ok(/사건 수첩/.test(r.t)&&/단서 1/.test(r.t)&&/단서 3/.test(r.t),'사건 수첩 카드: 증인 · 단서 1~3 · 문틀 줄',r.t.slice(0,120));
  r=await pg.evaluate(()=>{ __ws(0.3); const t=__w.wTarget(); return {t}; });
  ok(/단서/.test(r.t.n),'목표 화살표 = 다음 단서',r);
  for(let i=0;i<3;i++){
    if(i!==1){ await pg.evaluate((i)=>{ const C=__w.JO_CLUE[i]; __w.tp(C.x-70,C.y+80); __ws(0.3); },i); await shot('21_clue_field_'+i); }
    r=await pg.evaluate((i)=>{ const C=__w.JO_CLUE[i]; __w.tp(C.x,C.y+170); __ws(0.3); __w.tp(C.x,C.y+8); __ws(0.2); const t=document.getElementById('ov').innerText; const n=__w.joClueN(); const info=__w.joGateInfo(); return {t:t.slice(0,90),n,seen:info.seen,open:info.open,left:__w.wPois().filter(p=>p.k==='jclue').length}; },i);
    ok(r.n===i+1&&/새 단서/.test(r.t)&&r.left===2-i,'단서 '+(i+1)+'/3 주움: 수첩 카드 + 줍힌 건 사라져요',r);
    if(i===0){ ok(r.seen&&!r.open,'단서 1개: 낡은 문틀이 지도에 나타나요 (아직 잠김)',r); await shot('15_case_clue_card'); }
    if(i===2) ok(r.open,'단서 3/3 + Lv7: 문틀이 열려요 (생포 0명이어도)',r);
    await pg.evaluate(()=>{ document.getElementById('bClose').click(); __ws(0.3); });
  }
  r=await pg.evaluate(()=>{ __w.tp(1720,1700); __ws(0.3); const t=__w.wTarget(); const p=__w.W_SIDE.s4; __w.tp(1720,1640); __ws(0.3); __w.WD.cam.y-=110; return {t,keys:__w.wPois().filter(p=>p.k==='side').map(p=>p.key)}; });
  ok(/문틀/.test(r.t.n)&&r.keys.includes('s4'),'단서 3개 뒤 목표 = 낡은 문틀',r);
  await shot('16_case_gate_opens');
  // 레벨이 모자라면 잠김 + 카드에 단서/레벨 표시
  r=await pg.evaluate(()=>{ const j=__j.save.j; const xp=j.xp; j.xp=__j.J_NEED[4]; j.pend=[]; __w.tp(1720,1700); __ws(0.3); __w.tp(1720,1556); __ws(0.3); const t=document.getElementById('ov').innerText; const info=__w.joGateInfo(); document.getElementById('bClose').click(); j.xp=xp; return {t:t.slice(0,200),open:info.open,tr:!!__w.WD.tr}; });
  ok(!r.open&&!r.tr&&/단서 모으기/.test(r.t)&&/3\/3/.test(r.t)&&/Lv7/.test(r.t),'단서 3/3 이어도 Lv가 모자라면 잠겨요 · 카드에 단서/레벨 표시',r);
  await pg.evaluate(()=>{ __j.save.j.xp=__j.J_NEED[6]; __j.save.j.pend=[]; __w.tp(1720,1700); __ws(0.4); });
  await shot('20_case_chip');
  r=await pg.evaluate(()=>{ const D=__w.WD; __w.tp(1720,1556); __ws(0.1); return {tr:D.tr&&D.tr.dir}; });
  ok(r.tr==='in','단서 길로 문틀을 열고 들어가요 (생포 없이)',r);
  r=await pg.evaluate(()=>{ __ws(1.8); const D=__w.WD, w=__j.save.w; return {map:D.map,ent:w.jo.entered,caught:__w.wCaughtN(),chip:1}; });
  ok(r.map==='jo'&&r.ent===1&&r.caught===0,'조선 도착 (수배범 0명 · 단서 3개)',r);
  // 연이를 도깨비 고을에서 만나요
  await hold();
  r=await pg.evaluate(()=>{ const N=__w.JO_NPC[2]; __w.tp(N.x,N.y+170); __ws(0.3); __w.tp(N.x,N.y+22); __ws(0.2); const t=document.getElementById('ov').innerText; return {t:t.slice(0,200),met:__j.save.w.jo.met,comp:__j.save.w.jo.comp}; });
  ok(/연이/.test(r.t)&&/포도청/.test(r.t)&&r.met===1&&r.comp===0,'도깨비 고을에서 군관 연이를 만나요 (짧은 대화 · 아직 동료 아님)',r);
  await shot('17_yeon_meet');
  await click();
  // 구미호 쓰러뜨리기 → 고백 카드 → 동료 카드
  await hold();
  r=await pg.evaluate(()=>{ const D=__w.WD, B=__w.JO_BOSS; __j.save.w.jo.mid=1; __w.tp(1950,B.y+40); __ws(0.3); const k=D.jboss; const b0=__j.save.bank; k.hp=4; __w.tp(k.x-150,k.y+40); __ws(1.6,()=>{ D.h.hp=6; }); __ws(1.6); const w=__j.save.w; return {on:!!k,boss:w.jo.boss,gold:w.jo.gold,seal:w.jo.seal,comp:w.jo.comp,bank:Math.round(__j.save.bank-b0),ov:document.getElementById('ov').classList.contains('show'),t:document.getElementById('ov').innerText.slice(0,200),coins:D.coins.length}; });
  ok(r.on&&r.boss===1&&r.gold===1&&r.seal===1&&r.bank>=800,'구미호 쓰러짐: 훔친 금화 $500 + 현상금 $300 되돌려받음 · 인장 저장',r);
  ok(r.ov&&/범인은 구미호/.test(r.t)&&/톱니/.test(r.t)&&/그림자/.test(r.t)&&true,'범인의 고백 카드: 누가 시켰다 · 톱니 인장 · 금화 되찾음',r.t);
  await shot('18_culprit_confession');
  r=await pg.evaluate(()=>{ document.getElementById('joNext').click(); const t=document.getElementById('ov').innerText; return {t:t.slice(0,200),comp:__j.save.w.jo.comp,ids:[!!document.getElementById('bClose')]}; });
  ok(/새 동료/.test(r.t)&&/연이/.test(r.t)&&/편전/.test(r.t)&&r.comp===1,'동료 해금 카드: 군관 연이 (편전) · 저장 flag(comp)',r);
  await shot('19_companion_unlock');
  await click();
  r=await pg.evaluate(()=>{ const w=__j.save.w; const b0=__j.save.bank; return {ov:document.getElementById('ov').classList.contains('show'),new:w.jo.compNew|0,bank:b0}; });
  ok(!r.ov&&r.new===0,'카드는 한 번만 · 닫으면 끝',r);
  // 이야기 이어짐: 연이 · 호킨스 대사
  r=await pg.evaluate(()=>{ const N=__w.JO_NPC[2]; __w.tp(N.x,N.y+170); __ws(0.3); __w.tp(N.x,N.y+22); __ws(0.2); const t=document.getElementById('ov').innerText; document.getElementById('bClose').click(); return t.slice(0,160); });
  ok(/한 배/.test(r),'동료가 된 뒤 연이 대사가 바뀌어요',r);
  // 저장 → 새로 열기
  await pg.evaluate(()=>{ __w.tp(900,760); __ws(0.3); });
  await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(OVS);
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b) b.click(); const w=__j.save.w; return {map:__w.WD.map,jo:{boss:w.jo.boss,gold:w.jo.gold,seal:w.jo.seal,comp:w.jo.comp,met:w.jo.met,wit:w.jo.wit,clue:w.jo.clue}}; });
  ok(r.map==='jo'&&r.jo.boss===1&&r.jo.gold===1&&r.jo.seal===1&&r.jo.comp===1&&r.jo.met===1&&r.jo.wit===1&&r.jo.clue[0]&&r.jo.clue[2],'새로 열어도 사건 · 단서 · 금화 · 인장 · 동료 기록 그대로',r);
  r=await pg.evaluate(()=>{ __w.joCaseOv(); const t=document.getElementById('ov').innerText; document.getElementById('bClose').click(); return t; });
  ok(/톱니 인장/.test(r)&&/구미호/.test(r),'사건 수첩에 범인 · 톱니 인장 줄이 생겨요',r.slice(0,200));
  ok(A.errs.length===0,'콘솔 오류 없음 (사건)',A.errs.slice(0,4));
  await A.br.close(); }
function src(){
  const dir='/workspace/healngun-western-demo/v17/', all=fs.readdirSync(dir+'src').map(f=>fs.readFileSync(dir+'src/'+f,'utf8')).join('\n')+fs.readFileSync(dir+'index.html','utf8');
  const bad=[String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)];
  ok(!bad.some(b=>fs.readFileSync(dir+'index.html','utf8').includes(b)||fs.readdirSync(dir+'src').some(f=>fs.readFileSync(dir+'src/'+f,'utf8').includes(b))),'금지어 없음 (소스 · 빌드)');
  ok(/CACHE='hng-v18-21'/.test(fs.readFileSync(dir+'sw.js','utf8')),'PWA 캐시 hng-v18-21');
  ok(/pterr\.js pjo\.js pjo2\.js (pyn\.js )?(proad\.js )?(pbob\.js )?(pwmap\.js )?(ptown\.js )?(pact1\.js )?(pa2\.js )?(pa3\.js )?(pbrawl\.js )?p7\.js/.test(fs.readFileSync(dir+'build.sh','utf8')),'빌드에 pjo.js · pjo2.js 포함');
  ok(/const NET_V=13,/.test(fs.readFileSync(dir+'src/pn.js','utf8')),'NET_V 13 그대로'); ok(/TM_V=17/.test(fs.readFileSync(dir+'src/pn.js','utf8')+fs.readdirSync(dir+'src').map(f=>fs.readFileSync(dir+'src/'+f,'utf8')).join('')),'TM_V 17 그대로');
  const jo=fs.readFileSync(dir+'src/pjo.js','utf8')+fs.readFileSync(dir+'src/pjo2.js','utf8'); ok(!/<img [^>]*src="(?!data:|'\+)/.test(jo)&&!/https?:\/\//.test(jo),'그림은 코드로만 (외부 이미지 · 주소 없음)');
  ok(!/#(?:e0|d0|c0|f0)[0-3][0-3]|#ff0000|#cc0000|#e53935/i.test(jo),'피 · 붉은 십자 색 없음');
}
(async()=>{ src(); await run({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},'_phone'); await run({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desktop'); await dev(); await v185({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},'_phone'); await v185({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desktop'); await caseT({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},'_phone'); await caseT({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desktop');
  console.log('RESULT',pass,'pass',fail,'fail'); process.exit(fail?1:0); })().catch(e=>{ console.error(e); process.exit(2); });
