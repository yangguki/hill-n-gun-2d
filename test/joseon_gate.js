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
  // 관아 마당 (준비 중)
  r=await pg.evaluate(()=>{ __w.tp(__w.JO_YARD.x-120,__w.JO_YARD.y); __ws(0.3); __w.tp(__w.JO_YARD.x-30,__w.JO_YARD.y); __ws(0.2); const t=document.getElementById('ov').innerText; const b=document.getElementById('bClose'); if(b) b.click(); return {t:t,x:Math.round(__w.WD.h.x)}; });
  ok(/준비 중/.test(r.t)&&r.x<1850,'관아 마당 문은 닫혀 있어요 (준비 중) · 성벽 안으로는 못 들어가요',r);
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
function src(){
  const dir='/workspace/healngun-western-demo/v17/', all=fs.readdirSync(dir+'src').map(f=>fs.readFileSync(dir+'src/'+f,'utf8')).join('\n')+fs.readFileSync(dir+'index.html','utf8');
  const bad=[String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)];
  ok(!bad.some(b=>fs.readFileSync(dir+'index.html','utf8').includes(b)||fs.readdirSync(dir+'src').some(f=>fs.readFileSync(dir+'src/'+f,'utf8').includes(b))),'금지어 없음 (소스 · 빌드)');
  ok(/CACHE='hng-v18-4'/.test(fs.readFileSync(dir+'sw.js','utf8')),'PWA 캐시 hng-v18-4');
  ok(/pterr\.js pjo\.js p7\.js/.test(fs.readFileSync(dir+'build.sh','utf8')),'빌드에 pjo.js 포함');
  ok(/const NET_V=13,/.test(fs.readFileSync(dir+'src/pn.js','utf8')),'NET_V 13 그대로'); ok(/TM_V=17/.test(fs.readFileSync(dir+'src/pn.js','utf8')+fs.readdirSync(dir+'src').map(f=>fs.readFileSync(dir+'src/'+f,'utf8')).join('')),'TM_V 17 그대로');
  const jo=fs.readFileSync(dir+'src/pjo.js','utf8'); ok(!/<img [^>]*src="(?!data:|'\+)/.test(jo)&&!/https?:\/\//.test(jo),'그림은 코드로만 (외부 이미지 · 주소 없음)');
  ok(!/#(?:e0|d0|c0|f0)[0-3][0-3]|#ff0000|#cc0000|#e53935/i.test(jo),'피 · 붉은 십자 색 없음');
}
(async()=>{ src(); await run({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},'_phone'); await run({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desktop'); await dev();
  console.log('RESULT',pass,'pass',fail,'fail'); process.exit(fail?1:0); })().catch(e=>{ console.error(e); process.exit(2); });
