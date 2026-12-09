// v16 넓은 황야 테스트 — 자유 이동 · 카메라 · 미니맵/화살표 · 무법자 무리 · 은신처 → CAUGHT → 다음 은신처 · 장소 닫기
//  · 숨은 차원의 문 → 별나라 · 두목 코메트 → 새 무기 · 돌아가는 문 · 쓰러짐 · 일시정지 · v15 저장 이어하기 · PC WASD · 그리기 성능
const L=require('./lib.js'), H=require('./story_lib.js'), fs=require('fs');
const SH='/workspace/healngun-western-demo/v17/shots/wild/'; fs.mkdirSync(SH,{recursive:true});
const LK='/workspace/healngun-western-demo/v17/shots/lock/'; fs.mkdirSync(LK,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
function closeInfo(){ const ov=document.getElementById('ov'), R=ov.getBoundingClientRect();
  const b=document.getElementById('bClose')||document.getElementById('lvOk')||document.getElementById('toJ');
  if(!b||!ov.classList.contains('show')) return {show:ov.classList.contains('show'),btn:null};
  const r=b.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
  return {show:true,btn:b.id,txt:b.innerText,full:r.top>=R.top-2&&r.bottom<=R.bottom+2&&r.left>=R.left-2&&r.right<=R.right+2&&r.height>8,hit:!!(hit&&(hit===b||b.contains(hit)))}; }
const ovShow=()=>document.getElementById('ov').classList.contains('show');
async function fresh(pg){ await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(()=>{ window.__wLog=[]; window.__jLog=[]; }); }
// 페이지 안: 황야를 dt 씩 진행 (그리기는 계속 · 진행만 손으로)
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f) f(); __w.stepWild(0.025); } return __w.WD; };`;
(async()=>{
  const A=await L.launch({journey:true,story:true}); const pg=A.pg; let r;
  await fresh(pg); await pg.evaluate(SIM);
  // 1) 오프닝 → 황야
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); return {sc:__st.SC,t:document.getElementById('ov').innerText.slice(0,40),map:__w.WD&&__w.WD.map}; });
  ok(r.sc==='wild'&&r.map==='wild'&&/쥐돌이/.test(r.t),'새 저장: 전단 오프닝 → 넓은 황야',r);
  r=await pg.evaluate(closeInfo); ok(r.btn==='bClose'&&r.full&&r.hit,'오프닝 [황야로 나간다!] 버튼 화면 안',r);
  await pg.evaluate(()=>document.getElementById('bClose').click()); await W(200);
  r=await pg.evaluate(()=>{ const M=__w.WMAPS.wild, D=__w.WD; return {w:M.w,h:M.h,sw:__j.W,st:__j.save.j.started,ov:document.getElementById('ov').classList.contains('show'),ip:__st.SC}; });
  ok(r.st&&!r.ov&&r.w>=r.sw*4&&r.h>=390*5,'황야는 화면보다 훨씬 커요 ('+r.w+'x'+r.h+')',r);
  // 2) 이동 스틱 → 주인공 이동 · 카메라 따라감
  r=await pg.evaluate(()=>{ const D=__w.WD, x0=D.h.x, c0=D.cam.x; __j.CT.mv={id:1,bx:112,by:300,x:170,y:300}; __ws(1.6); __j.CT.mv=null; return {dx:Math.round(D.h.x-x0),dc:Math.round(D.cam.x-c0),tut:__j.save.j.tut.move,camx:Math.round(__tm.CAM.x)}; });
  ok(r.dx>200&&r.dc>100&&r.tut===1,'스틱으로 자유 이동 · 카메라가 따라와요',r);
  r=await pg.evaluate(()=>{ const t=__w.wTarget(); return {t,i:__j.jIdx()}; });
  ok(r.t&&r.t.i===0&&/쥐돌이/.test(r.t.n),'목표 = 첫 은신처 (화살표 · 미니맵)',r);
  await pg.evaluate(()=>{ __w.tp(560,1260); __ws(0.3); }); await W(350);
  await pg.screenshot({path:SH+'01_wild_overview_minimap.png'});
  // (초반 안내는 test/onboarding.js 에서 따로 검사 — 여기서는 끄고 자연 무리만 본다)
  await pg.evaluate(()=>{ __j.save.j.onb={skip:1}; const D=__w.WD; D.en=D.en.filter(e=>e.g!==-2); D.esh=[]; D.ob=null; });
  // 3) 무법자 무리와 싸움 → 코인 · 경험치 · 구르기/폭탄 등장
  r=await pg.evaluate(()=>{ const D=__w.WD, g=D.groups[0]; __w.tp(g.x+420,g.y); __ws(0.3); const on=g.on, n=D.en.filter(e=>e.g===0).length; __w.tp(g.x+250,g.y); const b0=__j.save.bank, k0=D.kills; let shot=0;
    __ws(6,()=>{ D.h.hp=Math.max(D.h.hp,3); if(D.sh.length) shot++; }); return {on,n,kills:D.kills-k0,bank:Math.round(__j.save.bank-b0),shot,roll:__j.save.j.ctl.roll,esh:D.esh.length}; });
  ok(r.on&&r.n>=2,'가까이 가면 무법자 무리가 나타나요',r);
  ok(r.shot>10&&r.kills>=1,'총은 가까운 적을 자동으로 쏴요 · 무법자 쓰러짐',r);
  ok(r.bank>0,'쓰러진 무법자 코인 → 금고',r);
  ok(r.roll===true,'적 총알이 오면 구르기 버튼 등장',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, g=D.groups[1]; __w.tp(g.x+420,g.y); __ws(0.3); __w.tp(g.x+60,g.y+160); __ws(1.2,()=>{ D.h.hp=6; }); return 1; }); await W(120);
  await pg.screenshot({path:SH+'02_fight_outlaws.png'});
  r=await pg.evaluate(()=>{ __j.save.j.ctl.dyn=true; const D=__w.WD; D.h.rollCd=0; D.h.dynCd=0; return 1; });
  await pg.keyboard.press(' '); r=await pg.evaluate(()=>({roll:__w.WD.h.roll>0||__w.WD.h.rollCd>0}));
  ok(r.roll,'Space → 구르기',r);
  await pg.keyboard.down('q'); await W(60); await pg.keyboard.up('q'); r=await pg.evaluate(()=>({dyn:__w.WD.dyn.length,cd:__w.WD.h.dynCd}));
  ok(r.dyn===1&&r.cd>4,'Q → 폭탄 (적이 모인 곳 자동)',r);
  r=await pg.evaluate(()=>{ const D=__w.WD; const k0=D.kills; __ws(1,()=>{ D.h.hp=6; }); return {boom:D.dyn.length,kills:D.kills-k0}; });
  ok(r.boom===0,'폭탄 터짐',r);
  // 터치 버튼: 구르기 · 폭탄 위치가 화면 안
  r=await pg.evaluate(()=>__j.ctBtns().map(b=>({id:b.id,x:Math.round(b.x),y:Math.round(b.y),in:b.x+b.r<=__j.W&&b.y+b.r<=400})));
  ok(r.length===2&&r.every(b=>b.in),'3버튼 (스틱 · 구르기 · 폭탄) 그대로',r);
  // 4) 은신처 → 출발 → 생포 → CAUGHT → 다음 은신처
  r=await pg.evaluate(()=>{ const D=__w.WD; D.en.forEach(e=>e.dead=true); D.en=[]; D.esh=[]; D.groups.forEach(g=>{ g.on=false; g.resp=999; }); const p=__w.W_HIDE[0]; __w.tp(p[0],p[1]+20); __ws(0.1); return {t:document.getElementById('ov').innerText.slice(0,60),start:!!document.getElementById('jStart')}; });
  ok(r.start&&/쥐돌이/.test(r.t),'은신처에 닿으면 수배 전단 (출발 · 닫기)',r);
  r=await pg.evaluate(closeInfo); ok(r.full&&r.hit,'은신처 전단 닫기 화면 안',r);
  r=await pg.evaluate(()=>{ document.getElementById('bClose').click(); __ws(0.5); const again=document.getElementById('ov').classList.contains('show'); const p=__w.W_HIDE[0]; __w.tp(p[0],p[1]+200); __ws(0.2); __w.tp(p[0],p[1]+10); __ws(0.1); const back=document.getElementById('ov').classList.contains('show'); return {again,back}; });
  ok(!r.again&&r.back,'닫으면 그 자리에서 다시 안 열려요 · 떠났다 돌아오면 다시 열려요',r);
  r=await pg.evaluate(()=>{ document.getElementById('jStart').click(); const sc=__st.SC, ji=__st.R&&__st.R.jIdx; const o=__autoRun(); return {sc,ji,sc2:__st.SC,toJ:document.getElementById('toJ')&&document.getElementById('toJ').innerText,c0:!!__j.save.j.caught[0]}; });
  ok(r.sc==='battle'&&r.ji===0&&r.sc2==='result'&&r.c0&&/황야로/.test(r.toJ),'출발 → 전투 → 생포 → 결과 [황야로]',r);
  r=await pg.evaluate(()=>{ document.getElementById('toJ').click(); const D=__w.WD; return {sc:__st.SC,stamp:D.stamp&&D.stamp.i,idx:__j.jIdx(),t:__w.wTarget(),x:Math.round(D.h.x),y:Math.round(D.h.y),ov:document.getElementById('ov').classList.contains('show')}; });
  ok(r.sc==='wild'&&r.stamp===0&&r.idx===1&&r.t.i===1&&!r.ov,'황야로 돌아오면 CAUGHT 도장 · 다음 은신처가 목표',r);
  await W(1300); await pg.screenshot({path:SH+'03_hideout_caught.png'});
  r=await pg.evaluate(()=>{ const P=__w.wPois(); return {h0:P.some(p=>p.key==='h0'),h1:P.some(p=>p.key==='h1'),h2:P.some(p=>p.key==='h2'),s0:P.some(p=>p.key==='s0')}; });
  ok(r.h0&&r.h1&&!r.h2&&r.s0,'잡은 은신처 + 다음 은신처만 보여요 · 샛길(보물) 열림',r);
  await pg.evaluate(()=>{ while(document.getElementById('lvOk')) document.getElementById('lvOk').click(); __ws(0.6); while(document.getElementById('lvOk')) document.getElementById('lvOk').click(); });
  // 5) 장소: 보물 · 상점 · 모닥불 · 마을
  r=await pg.evaluate(()=>{ const p=__w.W_SIDE.s0; __w.tp(p[0],p[1]+10); __ws(0.1); const o=!!document.getElementById('jOpen'); const b0=__j.save.bank; if(o) document.getElementById('jOpen').click(); const t=document.getElementById('ov').innerText.slice(0,40); return {o,t,coin:__j.save.bank-b0,lan:__j.save.story.ev.lantern}; });
  ok(r.o&&r.coin>0&&r.lan,'보물 상자: 금고 · 광산 랜턴',r);
  r=await pg.evaluate(closeInfo); ok(r.full&&r.hit,'보물 닫기 화면 안',r); await pg.evaluate(()=>document.getElementById('bClose').click());
  r=await pg.evaluate(()=>{ const p=__w.W_SHOP[0], D=__w.WD; D.h.hp=2; __j.save.bank=Math.max(__j.save.bank,100); __w.tp(p[0],p[1]+10); __ws(0.1); return {t:document.getElementById('ov').innerText.slice(0,30),items:document.querySelectorAll('[data-ws]').length,gear:document.querySelectorAll('[data-wg]').length}; });
  ok(/상점 마차/.test(r.t)&&r.items===4&&r.gear>=5,'상점 마차 열림 (소모품 4 + 장비)',r);
  r=await pg.evaluate(closeInfo); ok(r.btn==='bClose'&&/떠나기/.test(r.txt)&&r.full&&r.hit,'상점 [떠나기] 화면 안',r);
  await pg.screenshot({path:SH+'04_shop_wagon.png'});
  r=await pg.evaluate(()=>{ const b0=__j.save.bank; document.querySelector('[data-ws="herb"]').click(); return {hp:__w.WD.h.hp,paid:b0-__j.save.bank,still:!!document.getElementById('bClose')}; });
  ok(r.hp===6&&r.paid===25&&r.still,'약초 사기 → 체력 가득',r);
  r=await pg.evaluate(()=>{ document.getElementById('ov').click(); return !document.getElementById('ov').classList.contains('show'); }); ok(r,'상점: 바깥 누르면 닫혀요');
  r=await pg.evaluate(()=>{ const p=__w.W_SHOP[0]; __w.tp(p[0]+180,p[1]+180); __ws(0.25); __w.near0=null; if(__w.WD) __w.WD.near=null; __w.tp(p[0],p[1]+10); __ws(0.1); return document.getElementById('ov').classList.contains('show'); });
  await pg.keyboard.press('Escape'); r=await pg.evaluate(()=>({ov:document.getElementById('ov').classList.contains('show'),sc:__st.SC,p:document.getElementById('pauseB').textContent==='▶'})); ok(!r.ov&&r.sc==='wild'&&!r.p,'상점: Escape 로 닫혀요',r);
  r=await pg.evaluate(()=>{ const p=__w.W_CAMP[0], D=__w.WD; D.h.hp=1; __w.tp(p[0],p[1]); __ws(0.1); return {hp:D.h.hp,camp:__j.save.w.camp,t:document.getElementById('ov').innerText.slice(0,10)}; });
  ok(r.hp===6&&r.camp.x>600&&/모닥불/.test(r.t),'모닥불: 체력 가득 · 다시 일어날 곳',r);
  r=await pg.evaluate(closeInfo); ok(r.full&&r.hit,'모닥불 닫기 화면 안',r); await pg.evaluate(()=>document.getElementById('bClose').click());
  r=await pg.evaluate(()=>{ const p=__w.W_TOWN; __w.tp(p.x,p.y+10); __ws(0.1); if(__w.WD.map==='town') __w.townTalkOv(__w.TOWN_NPC.findIndex(n=>n.id==='sheriff')); const t=!!document.getElementById('wTown'); document.getElementById('wTown').click(); const sc=__st.SC; const go=[...document.querySelectorAll('#panel .pb')].map(b=>b.innerText.replace(/\s+/g,' ')).join('|'); return {t,sc,go}; });
  ok(r.t&&r.sc==='village'&&/황야로/.test(r.go),'마을 입구 → 마을 · [황야로] 버튼',r);
  r=await pg.evaluate(()=>{ const b=[...document.querySelectorAll('#panel .pb')].find(b=>/황야로/.test(b.innerText)); b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); b.click(); const D=__w.WD; return {sc:__st.SC,x:Math.round(D.h.x),y:Math.round(D.h.y),ov:document.getElementById('ov').classList.contains('show')}; });
  ok(r.sc==='wild'&&!r.ov,'마을 → 황야 (마을 앞에서 이어서)',r);
  // v17: 예전 샛길 동굴(s1)은 선인장 동굴로 바뀌어요 — 단서를 따라 찾기 전엔 입구가 안 보여요
  r=await pg.evaluate(()=>{ __j.save.j.caught[1]=1; __ws(0.05); const a=__w.wPois().map(p=>p.k+':'+(p.key||'')); __j.save.cave.rum=1; __j.save.cave.found=1; const b=__w.wPois().filter(p=>p.k==='centr').length; return {s1:a.some(x=>/s1/.test(x)),centr0:a.some(x=>/^centr/.test(x)),centr:b}; });
  ok(!r.s1&&!r.centr0&&r.centr===1,'v17: 옛 동굴 대신 선인장 동굴 입구 (찾은 뒤에만)',r);
  await pg.evaluate(()=>{ __j.save.cave.rum=0; __j.save.cave.found=0; });
  await pg.evaluate(()=>{ while(document.getElementById('lvOk')) document.getElementById('lvOk').click(); if(document.getElementById('bClose')) document.getElementById('bClose').click(); });
  // 6) 숨은 차원의 문
  r=await pg.evaluate(()=>{ const j=__j.save.j; delete j.caught[1]; const on0=__w.wGateOn(); __w.tp(__w.W_GATE.x-100,__w.W_GATE.y+80); __ws(0.3); const f0=__j.save.w.gate.found; return {on0,f0}; });
  ok(!r.on0&&!r.f0,'수배범 3명 전에는 문이 없어요',r);
  r=await pg.evaluate(()=>{ const j=__j.save.j; j.caught[1]=1; j.caught[2]=1; __w.tp(__w.W_GATE.x-520,__w.W_GATE.y+300); __ws(0.3); const on=__w.wGateOn(), f1=__j.save.w.gate.found; return {on,f1,rum:__j.save.w.gate.rum}; });
  ok(r.on&&!r.f1&&r.rum,'3명 잡으면 문이 생겨요 (소문) · 아직 숨어 있음',r);
  r=await pg.evaluate(()=>{ while(document.getElementById('lvOk')) document.getElementById('lvOk').click(); __w.tp(__w.W_GATE.x-150,__w.W_GATE.y+130); __ws(0.3); return {f:__j.save.w.gate.found,ban:__w.WD.banner&&__w.WD.banner.s,poi:__w.wPois().some(p=>p.k==='gate'),t:__w.wTarget()}; });
  ok(r.f&&/차원의 문 발견/.test(r.ban)&&r.poi,'가까이 가면 차원의 문 발견!',r);
  await W(250); await pg.screenshot({path:SH+'05_gate_discovered.png'});
  r=await pg.evaluate(()=>{ while(document.getElementById('lvOk')) document.getElementById('lvOk').click(); __w.tp(__w.W_GATE.x,__w.W_GATE.y+20); __ws(0.1); return {e:!!document.getElementById('wEnter')}; });
  ok(r.e,'문에 닿으면 [들어가기] · [나중에]',r);
  r=await pg.evaluate(closeInfo); ok(r.full&&r.hit,'차원의 문 닫기 화면 안',r);
  // 7) 별나라
  r=await pg.evaluate(()=>{ document.getElementById('wEnter').click(); const D=__w.WD; return {sc:__st.SC,map:D.map,boss:!!D.boss,ent:__j.save.w.gate.entered,t:__w.wTarget().n}; });
  ok(r.sc==='wild'&&r.map==='star'&&r.boss&&r.ent&&/코메트/.test(r.t),'들어가면 별나라 (새 지도 · 두목 목표)',r);
  await pg.evaluate(()=>__ws(0.5)); await W(300); await pg.screenshot({path:SH+'06_star_enter.png'});
  r=await pg.evaluate(()=>{ const D=__w.WD, g=D.groups[0]; __w.tp(g.x,g.y+420); __ws(0.3); const n=D.en.filter(e=>e.star).length; return {n,M:__w.WMAPS.star}; });
  ok(r.n>=2,'별나라 외계 꼬마 무리',r);
  r=await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; D.groups.forEach(g=>{ g.on=false; g.resp=999; }); const b=D.boss; __w.tp(b.hx-220,b.hy+60); __ws(2.5,()=>{ D.h.hp=6; }); return {act:b.act,hp:Math.round(b.hp),max:b.max,esh:D.esh.length}; }); await W(100);
  ok(r.act&&r.hp<r.max&&r.esh>3,'두목 코메트: 별 총알 패턴 · 내 총이 맞아요',r);
  await pg.screenshot({path:SH+'07_star_boss.png'});
  r=await pg.evaluate(()=>{ const D=__w.WD; const had=__st.stHas?null:null; D.boss.hp=3; __ws(1,()=>{ D.h.hp=6; }); return {down:__j.save.w.star.boss,boss:!!D.boss,chest:__w.wPois().some(p=>p.k==='schest')}; });
  ok(r.down&&!r.boss&&r.chest,'코메트 생포 → 무기 상자',r);
  r=await pg.evaluate(()=>{ while(document.getElementById('lvOk')) document.getElementById('lvOk').click(); const p=__w.wPois().find(p=>p.k==='schest'); __w.tp(p.x,p.y+10); __ws(0.1); return {t:document.getElementById('ov').innerText.slice(0,40),carry:!!document.getElementById('wCarry'),wep:__j.save.story.wep.crystal}; });
  ok(/새 무기/.test(r.t)&&r.carry&&r.wep,'새 무기: 수정 메아리총 (보관함에도)',r);
  await W(200); await pg.screenshot({path:SH+'08_star_new_weapon.png'});
  r=await pg.evaluate(()=>{ document.getElementById('wCarry').click(); return {g:__w.wGun().id,ov:document.getElementById('ov').classList.contains('show')}; });
  ok(r.g==='crystal'&&!r.ov,'바로 들고 다니기 → 황야 총도 새 무기',r);
  r=await pg.evaluate(()=>{ while(document.getElementById('lvOk')) document.getElementById('lvOk').click(); __w.tp(__w.S_BACK.x,__w.S_BACK.y+10); __ws(0.1); const b=!!document.getElementById('wBack'); document.getElementById('wBack').click(); const D=__w.WD; return {b,map:D.map,x:Math.round(D.h.x),ov:document.getElementById('ov').classList.contains('show'),near:D.near}; });
  ok(r.b&&r.map==='wild'&&r.x>3700&&r.x<4000&&!r.ov,'별나라 문 → 황야 차원의 문 앞으로',r);
  // 8) 쓰러짐 → 모닥불에서 다시
  r=await pg.evaluate(()=>{ const D=__w.WD; D.h.hp=1; D.h.inv=0; D.esh.push({x:D.h.x,y:D.h.y-6,vx:0,vy:0,life:1}); __ws(0.05); return {dead:D.dead}; }); await W(900);
  r=await pg.evaluate(()=>Object.assign({dead:__w.WD.dead},(()=>{ const ov=document.getElementById('ov'); return {t:ov.innerText.slice(0,20)}; })()));
  ok(r.dead&&/쓰러졌어요/.test(r.t),'쓰러지면 안내 (금고 그대로)',r);
  r=await pg.evaluate(closeInfo); ok(r.full&&r.hit,'쓰러짐 안내 버튼 화면 안',r);
  r=await pg.evaluate(()=>{ document.getElementById('bClose').click(); const D=__w.WD, c=__j.save.w.camp; return {dead:D.dead,hp:D.h.hp,dx:Math.round(Math.abs(D.h.x-c.x))}; });
  ok(!r.dead&&r.hp===6&&r.dx<2,'모닥불에서 다시 일어나요',r);
  // 9) 일시정지 (Escape) → 계속하기
  await pg.keyboard.press('Escape'); r=await pg.evaluate(()=>({p:document.getElementById('pauseB').textContent==='▶',t:document.getElementById('ov').innerText.slice(0,20)}));
  ok(r.p&&/쉬는 중/.test(r.t),'Escape → 일시정지 판',r);
  r=await pg.evaluate(closeInfo); ok(r.btn==='bClose'&&r.full&&r.hit,'일시정지 [계속하기] 화면 안',r);
  await pg.screenshot({path:SH+'09_pause.png'});
  await pg.keyboard.press('Escape'); r=await pg.evaluate(()=>({p:document.getElementById('pauseB').textContent==='▶',ov:document.getElementById('ov').classList.contains('show')})); ok(!r.p&&!r.ov,'Escape → 계속',r);
  r=await pg.evaluate(()=>{ __w.wPause(); document.getElementById('wHero').click(); const pick=document.querySelectorAll('[data-jh]').length; document.getElementById('bClose').click(); return {pick,p:document.getElementById('pauseB').textContent==='▶',ov:document.getElementById('ov').classList.contains('show')}; });
  ok(r.pick>=1&&!r.p&&!r.ov,'일시정지 → 주인공 바꾸기 → 닫으면 계속',r);
  // 10) 대전 Lv5 · 모든 캐릭터
  r=await pg.evaluate(()=>{ __j.save.j.xp=Math.max(__j.save.j.xp,__j.J_NEED[4]); __cg.showModes(); const v=document.getElementById('mVs').innerText; return {v,lv:__j.jLv()}; });
  ok(r.lv>=5&&!/Lv5에 열려요/.test(r.v),'Lv5 → 대전 열림',r);
  // 11) 성능: 적이 많은 화면 그리기 시간
  r=await pg.evaluate(async()=>{ __w.toWild(); const D=__w.WD; D.groups.forEach(g=>{ g.resp=0; }); for(const g of D.groups.slice(0,3)) __w.wSpawn(g); __w.tp(900,1000); __ws(0.5,()=>{ D.h.hp=6; }); const S=__w.W_STAT; S.draw=0; S.n=0; await new Promise(r=>setTimeout(r,2000)); return {avg:+(S.draw/Math.max(1,S.n)).toFixed(2),n:S.n,en:D.en.length,obs:__w.wObs('wild').L.length}; });
  ok(r.n>20&&r.avg<6,'그리기 평균 '+r.avg+'ms/프레임 (보이는 것만 그려요 · 바위 '+r.obs+'개)',r);
  await pg.screenshot({path:SH+'10_phone_844x390.png'});
  // 15) 지역 레벨 잠금 (협곡 Lv4 · 광산 Lv7 · 전설 Lv11)
  r=await pg.evaluate(()=>{ while(document.getElementById('lvOk')) document.getElementById('lvOk').click(); const b=document.getElementById('bClose'); if(b) b.click();
    const j=__j.save.j; j.xp=0; j.pend=[]; j.caught={}; j.side={}; const w=__j.save.w; w.gate={found:0,entered:0,hint:0,rum:0}; w.lockSeen=[0]; w.map='wild'; w.reloc=0; window.__wLog=[];
    __w.toWild(); return {lv:__j.jLv(),open1:__w.wRegOpen(1),open2:__w.wRegOpen(2),open3:__w.wRegOpen(3),segs:__w.wLockSegs().map(s=>({r:s.r,lv:s.lv,n:s.n}))}; });
  ok(r.lv===1&&!r.open1&&!r.open2&&!r.open3&&r.segs.some(s=>s.r===1&&s.lv===4&&/협곡/.test(s.n))&&r.segs.some(s=>s.r===2&&s.lv===7)&&r.segs.some(s=>s.r===3&&s.lv===11),'Lv1: 세 지역 모두 보안관 로프 (Lv4 · Lv7 · Lv11 표지판)',r);
  r=await pg.evaluate(()=>{ window.__wLog=[]; __j.J.toast=null; __w.tp(__w.W_BX1-50,1200); __j.CT.mv={id:1,bx:100,by:200,x:220,y:200}; __ws(2.2); __j.CT.mv=null;
    return {x:Math.round(__w.WD.h.x),toast:__j.J.toast&&__j.J.toast.s,bump:window.__wLog.some(a=>a[0]==='bump'&&a[1]===1),allow:__w.wAllowed(__w.WD.h.x,__w.WD.h.y),bx:__w.W_BX1}; });
  ok(r.x<r.bx&&r.allow&&r.bump&&/Lv4/.test(r.toast),'Lv1: 협곡 로프에 막히고 짧은 안내가 떠요',r);
  await pg.evaluate(()=>{ __w.tp(__w.W_BX1-80,1200); __ws(0.2); }); await W(200);
  await pg.screenshot({path:LK+'01_canyon_barrier.png'});
  await W(200); await pg.screenshot({path:LK+'02_bump_toast.png'});
  await pg.evaluate(()=>{ __w.tp(900,1200); __ws(0.15); }); await W(250);
  await pg.screenshot({path:LK+'03_minimap_locked.png'});
  r=await pg.evaluate(()=>{ const b=document.getElementById('bClose')||document.getElementById('lvOk'); if(b) b.click();
    __j.save.j.xp=__j.J_NEED[3]; __j.save.j.pend=[]; __j.save.j.caught={}; __j.save.w.lockSeen=[0,1]; __j.save.w.gate={found:0,entered:0,hint:0,rum:0}; __w.toWild();
    const D=__w.WD; D.en=[]; D.groups.forEach(g=>{ g.on=false; g.resp=999; }); D.h.hp=D.h.maxHp;
    __w.tp(__w.W_BX1-40,900); __j.CT.mv={id:1,bx:100,by:200,x:220,y:200}; __ws(2); __j.CT.mv=null;
    return {lv:__j.jLv(),inC:D.h.x>__w.W_BX1+8,open2:__w.wRegOpen(2)}; });
  ok(r.lv===4&&r.inC&&!r.open2,'Lv4: 협곡으로 들어갈 수 있어요',r);
  await W(1700);
  r=await pg.evaluate(()=>{ const b=document.getElementById('bClose'); if(b) b.click();
    const D=__w.WD; D.en=[]; D.dead=false; D.h.hp=D.h.maxHp; window.__wLog=[]; __j.J.toast=null;
    __w.tp(__w.W_BX2-50,900); __j.CT.mv={id:1,bx:100,by:200,x:220,y:200}; __ws(2); __j.CT.mv=null;
    return {mx:Math.round(D.h.x),toast:__j.J.toast&&__j.J.toast.s,bump:window.__wLog.some(a=>a[0]==='bump'&&a[1]===2),bx2:__w.W_BX2,allow:__w.wAllowed(D.h.x,D.h.y),ov:document.getElementById('ov').classList.contains('show')}; });
  ok(r.mx<r.bx2&&r.allow&&r.bump&&/Lv7/.test(r.toast),'Lv4: 광산은 Lv7 로프에 막혀요',r);
  r=await pg.evaluate(()=>{ const j=__j.save.j; j.caught={0:1,1:1,2:1}; j.xp=__j.J_NEED[3]; j.pend=[]; __j.save.w.gate={found:0,entered:0,hint:0,rum:0}; __w.toWild();
    const path=__w.wGatePath(__w.W_GATE.x,__w.W_GATE.y), gateOk=__w.wAllowed(__w.W_GATE.x,__w.W_GATE.y), can6=__w.wAllowed(__w.W_HIDE[6][0],__w.W_HIDE[6][1]);
    __w.tp(__w.W_BX2-40,160); __j.CT.mv={id:1,bx:100,by:200,x:220,y:200}; __ws(2.2); __j.CT.mv=null;
    const inPath=__w.WD.h.x>__w.W_BX2&&__w.WD.h.y<=__w.W_COR_Y;
    const x=__w.WD.h.x; __w.tp(x,__w.W_COR_Y-20); __j.CT.mv={id:1,bx:100,by:200,x:100,y:300}; __ws(1.8); __j.CT.mv=null;
    return {path,gateOk,can6,inPath,south:Math.round(__w.WD.h.y),cor:__w.W_COR_Y,x:Math.round(__w.WD.h.x)}; });
  ok(r.path&&r.gateOk&&!r.can6&&r.inPath&&r.south<=r.cor+1,'오솔길로 차원의 문은 갈 수 있고, 광산 본줄·3장 은신처는 막혀요',r);
  r=await pg.evaluate(()=>{ __w.tp(__w.W_GATE.x-80,__w.W_GATE.y); __ws(0.35); return {f:!!__j.save.w.gate.found,ban:__w.WD.banner&&__w.WD.banner.s}; });
  ok(r.f&&/차원의 문 발견/.test(r.ban),'오솔길 끝에서 차원의 문을 발견해요',r);
  await pg.evaluate(()=>{ __w.tp(__w.W_GATE.x-70,__w.W_GATE.y+20); __ws(0.2); const b=document.getElementById('bClose'); if(b) b.click(); }); await W(200);
  await pg.screenshot({path:LK+'04_corridor_gate.png'});
  r=await pg.evaluate(()=>{ __j.save.j.xp=__j.J_NEED[2]; __j.save.j.pend=[]; __j.save.j.caught={}; __j.save.w.lockSeen=[0]; __j.save.w.gate={found:0,entered:0,hint:0,rum:0}; __w.toWild();
    const lv0=__j.jLv(); __w.tp(__w.W_BX1-80,1200); __j.jXp(__j.J_NEED[3]-__j.save.j.xp+5,'test');
    let n=0; while(document.getElementById('lvOk')&&n++<6) document.getElementById('lvOk').click(); __ws(0.15);
    const u=__w.WD.unlock; return {lv0,lv:__j.jLv(),r:u&&u.r,toast:__j.J.toast&&__j.J.toast.s,open:__w.wRegOpen(1),rope:__w.wLockSegs().some(s=>s.r===1)}; });
  ok(r.lv0===3&&r.lv>=4&&r.r===1&&/열렸어요/.test(r.toast)&&r.open&&!r.rope,'레벨 업하면 로프가 열리고 효과가 나와요',r);
  await W(120); await pg.screenshot({path:LK+'05_unlock_effect.png'});
  r=await pg.evaluate(()=>{ const b=document.getElementById('bClose')||document.getElementById('lvOk'); if(b) b.click();
    __j.save.j.xp=__j.J_NEED[6]; __j.save.j.pend=[]; __j.save.w.lockSeen=[0,1,2]; __w.toWild();
    const D=__w.WD; D.en=[]; D.groups.forEach(g=>{ g.on=false; g.resp=999; }); D.h.hp=D.h.maxHp;
    __w.tp(__w.W_BX2-40,800); __j.CT.mv={id:1,bx:100,by:200,x:220,y:200}; __ws(2); __j.CT.mv=null;
    return {lv:__j.jLv(),inM:D.h.x>__w.W_BX2+8,open3:__w.wRegOpen(3)}; });
  ok(r.lv===7&&r.inM&&!r.open3,'Lv7: 광산으로 들어갈 수 있어요',r);
  await W(1700);
  r=await pg.evaluate(()=>{ const b=document.getElementById('bClose'); if(b) b.click();
    const D=__w.WD; D.en=[]; D.dead=false; D.h.hp=D.h.maxHp; window.__wLog=[]; __j.J.toast=null;
    __w.tp(__w.W_BX2-50,1600); __j.CT.mv={id:1,bx:100,by:200,x:220,y:200}; __ws(2); __j.CT.mv=null;
    return {lx:Math.round(D.h.x),toast:__j.J.toast&&__j.J.toast.s,bump:window.__wLog.some(a=>a[0]==='bump'&&a[1]===3),bx2:__w.W_BX2,allow:__w.wAllowed(D.h.x,D.h.y)}; });
  ok(r.lx<r.bx2&&r.allow&&r.bump&&/Lv11/.test(r.toast),'Lv7: 전설의 땅은 Lv11 로프에 막혀요',r);
  r=await pg.evaluate(()=>{ __j.save.j.xp=__j.J_NEED[10]; __j.save.j.pend=[]; __j.save.w.lockSeen=[0,1,2,3]; __w.toWild();
    __w.tp(__w.W_BX2-40,1700); __j.CT.mv={id:1,bx:100,by:200,x:220,y:200}; __ws(2); __j.CT.mv=null;
    return {lv:__j.jLv(),inL:__w.WD.h.x>__w.W_BX2+8&&__w.WD.h.y>__w.W_BY,open3:__w.wRegOpen(3),rope:__w.wLockSegs().length}; });
  ok(r.lv>=11&&r.inL&&r.open3&&r.rope===0,'Lv11: 전설의 땅까지 열려요 · 로프 없음',r);
  await pg.evaluate(()=>{ __w.tp(900,1200); __j.save.j.xp=0; __j.save.j.pend=[]; __j.save.w.lockSeen=[0]; __w.toWild(); __ws(0.1); }); await W(200);
  await pg.screenshot({path:LK+'06_phone_844x390.png'});

  // 12) 콘솔 오류 없음

  ok(A.errs.filter(e=>!/favicon|manifest|service|AudioContext|autoplay/i.test(e)).length===0,'콘솔 오류 없음',A.errs.slice(0,5));
  await A.br.close();

  // 13) v15 저장 이어하기
  const B2=await L.launch({journey:true,story:true}); const p2=B2.pg;
  await p2.evaluate(()=>{ localStorage.clear(); const s=JSON.parse(localStorage.getItem('hillNGunWestern.v3')||'null')||{}; });
  await p2.evaluate(()=>{ const s=JSON.parse(JSON.stringify(window.__j.save)); s.j={v:1,started:true,caught:{0:1,1:1,2:1,3:1,4:1},side:{s0:1,s1:1},xp:700,met:{hero:1,jwi:1,sam:1},ctl:{roll:true,dyn:true},adv:false,tut:{move:1},day:{d:'',n:0},pend:[],seen:{}}; delete s.w; s.bank=321; localStorage.setItem('hillNGunWestern.v3',JSON.stringify(s)); });
  await p2.reload(); await W(900);
  r=await p2.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const D=__w.WD, w=__j.save.w; return {sc:__st.SC,ov:document.getElementById('ov').classList.contains('show'),idx:__j.jIdx(),t:__w.wTarget().i,gate:__w.wGateOn(),found:w.gate.found,migr:w.migr,seen:__w.wSeen('wild',__w.W_HIDE[3][0],__w.W_HIDE[3][1]),bank:__j.save.bank,lv:__j.jLv(),x:Math.round(D.h.x)}; });
  ok(r.sc==='wild'&&!r.ov&&r.idx===5&&r.t===5&&r.gate&&!r.found&&r.migr&&r.seen&&r.bank===321,'v15 저장 → 황야: 잡은 기록 · 금고 · 레벨 그대로 · 잡은 은신처 주변은 가 본 곳',r);
  ok(r.x<600,'v15 저장: 마을 앞에서 시작',r);
  // 막힌 지역에 서 있던 예전 저장 → 안전한 곳으로
  r=await p2.evaluate(()=>{ const s=JSON.parse(localStorage.getItem('hillNGunWestern.v3')); s.j.xp=0; s.j.pend=[]; s.j.caught={}; s.w={v:1,map:'wild',x:3200,y:800,hp:6,camp:{map:'wild',x:3380,y:1320},seen:{wild:{},star:{}},gate:{found:0,entered:0,hint:0},star:{boss:0,chest:0},kills:0}; localStorage.setItem('hillNGunWestern.v3',JSON.stringify(s)); });
  await p2.reload(); await W(900);
  r=await p2.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b) b.click();
    const D=__w.WD, w=__j.save.w, p=w.camp; return {x:Math.round(D.h.x),y:Math.round(D.h.y),ok:__w.wAllowed(D.h.x,D.h.y),campOk:__w.wAllowed(p.x,p.y),reloc:!!w.reloc,toast:__j.J.toast&&__j.J.toast.s,lv:__j.jLv()}; });
  ok(r.ok&&r.campOk&&r.lv===1&&r.x<800,'예전 저장이 막힌 광산에 있으면 안전한 곳으로 옮겨요',r);
  await B2.br.close();

  // 14) PC: WASD 이동 · 마우스 없이 자동 사격
  const D2=await L.launch({journey:true,story:true,vp:{width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false}}); const dp=D2.pg;
  await fresh(dp);
  await dp.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); document.getElementById('bClose').click(); window.__freeze=false; });
  const x0=await dp.evaluate(()=>__w.WD.h.x); await dp.keyboard.down('d'); await W(900); await dp.keyboard.up('d');
  const y0=await dp.evaluate(()=>__w.WD.h.y); await dp.keyboard.down('s'); await W(600); await dp.keyboard.up('s');
  r=await dp.evaluate(([x0,y0])=>({dx:Math.round(__w.WD.h.x-x0),dy:Math.round(__w.WD.h.y-y0)}),[x0,y0]);
  ok(r.dx>80&&r.dy>50,'PC: WASD 로 이동',r);
  await dp.evaluate(()=>{ __w.tp(700,1250); }); await W(500); await dp.screenshot({path:SH+'11_desktop_wild.png'});
  r=await dp.evaluate(()=>{ __w.wPause(); return document.getElementById('ov').classList.contains('show'); }); await dp.keyboard.press('Escape');
  r=await dp.evaluate(()=>({ov:document.getElementById('ov').classList.contains('show'),p:document.getElementById('pauseB').textContent==='▶'})); ok(!r.ov&&!r.p,'PC: 일시정지 Escape 로 닫기',r);
  await D2.br.close();
  console.log('\nRESULT',pass,'pass',fail,'fail'); process.exit(fail?1:0);
})().catch(e=>{ console.log('ERROR',e); process.exit(1); });
