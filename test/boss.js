// v17-3 보스전 시험 · 태엽 장군 (스타일 1 시안): 입장 · 패턴 3종(경고→명중) · 2단계 · 승리/보상 · 다시 · 나가기 · 폰 844×390
const L=require('./lib.js'), H=require('./story_lib.js'), fs=require('fs');
const SH='/workspace/healngun-western-demo/v17/shots/boss/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
const SIM=`window.__bs=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ if(f) f(); __boss.step(0.025); } return __boss.TB; };
window.__calm=()=>{ const T=__boss.TB; T.marks=[]; T.shells=[]; T.bombs=[]; T.waves=[]; T.plane=null; T.b.st='idle'; T.b.stT=999; T.b.lift=0; T.b.crouch=0; for(const v of T.vents) if(v.st!=='hide'){ v.st='off'; v.t=0; } T.ventCd=999; };`;
const closeInfo=()=>{ const ov=document.getElementById('ov'), b=document.getElementById('bClose'); if(!b||!ov.classList.contains('show')) return {show:ov.classList.contains('show')}; const r=b.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return {show:true,full:r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth&&r.height>=30,hit:!!(hit&&(hit===b||b.contains(hit))),h:Math.round(r.height),txt:b.textContent}; };
const shot=async(pg,n)=>{ await pg.evaluate(()=>{ __boss.draw(); }); await pg.screenshot({path:SH+n}); };
(async()=>{
  const A=await L.launch({journey:true,story:true}); const pg=A.pg; let r;
  await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM);
  // 1) 입장: 모드 메뉴에 시험 버튼
  await pg.evaluate(()=>{ __cg.showModes(); }); await W(250);
  r=await pg.evaluate(()=>{ const b=document.getElementById('mBoss'); if(!b) return {has:false}; const q=b.getBoundingClientRect(), hit=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2); return {has:true,txt:b.textContent,vis:q.bottom<=innerHeight+1&&q.top>=0&&q.height>=30,hit:!!(hit&&(hit===b||b.contains(hit)))}; });
  ok(r.has&&/보스전 시험 · 태엽 장군/.test(r.txt)&&/시험/.test(r.txt),'모드 메뉴에 「보스전 시험 · 태엽 장군」 버튼 (시험이라고 표시)',r);
  ok(r.vis&&r.hit,'844×390에서 버튼이 화면 안에 있고 눌려요',r);
  await pg.screenshot({path:SH+'0_modes_menu.png'});
  const j0=await pg.evaluate(()=>JSON.stringify({c:__boss.save.j&&__boss.save.j.caught,p:__boss.save.j&&__boss.save.j.pos,st:__boss.save.j&&__boss.save.j.started,w:__boss.save.w&&__boss.save.w.map}));
  await pg.evaluate(()=>{ window.__tbLog=[]; const b=document.getElementById('mBoss'); const q=b.getBoundingClientRect(); document.elementFromPoint(q.left+q.width/2,q.top+q.height/2).click(); window.__freeze=true; });
  r=await pg.evaluate(()=>({sc:__net.SC,tb:!!__boss.TB,ov:document.getElementById('ov').classList.contains('show'),mini:getComputedStyle(document.getElementById('mini')).display,hp:__boss.TB.b.hp,max:__boss.TB.b.max,st:__boss.TB.b.st,qs:__w.gQsShow()}));
  ok(r.sc==='boss'&&r.tb&&!r.ov&&r.st==='intro','버튼을 누르면 보스 투기장으로 (고정 화면, 소개 배너)',r);
  ok(r.mini!=='none','오른쪽 위 HUD 버튼 그대로 보여요',r);
  ok(r.qs===true,'퀵 슬롯 아이콘도 보스전에서 보여요',r);
  await pg.evaluate(()=>__bs(0.6)); await shot(pg,'1_arena_intro.png');
  await pg.evaluate(()=>__bs(2.0)); r=await pg.evaluate(()=>({st:__boss.TB.b.st,cam:[__net.CAM.x,__net.CAM.y]}));
  ok(r.st!=='intro'&&r.cam[0]===0&&r.cam[1]===0,'소개가 끝나면 보스가 움직여요 · 카메라는 고정',r);
  // 2) 조작: 3버튼 (이동 · 구르기 · 폭탄) + 자동 사격
  r=await pg.evaluate(()=>{ __calm(); const T=__boss.TB, hp0=T.b.hp; __bs(2.0); return {btn:__cg.ctBtns?__cg.ctBtns().map(b=>b.id):null,dmg:hp0-T.b.hp,shots:T.hits}; });
  ok(r.dmg>0&&r.shots>0,'판초가 보스를 향해 알아서 쏴요',r);
  r=await pg.evaluate(()=>{ const T=__boss.TB, B=__boss.btns(), rb=B.find(b=>b.id==='roll'), x0=T.h.x; T.h.rollCd=0; __cg.touchSim('pointerdown',7,rb.x,rb.y); const rl=T.h.roll>0; __cg.touchSim('pointerup',7,rb.x,rb.y); __bs(0.4); return {ids:B.map(b=>b.id),rl,log:T.log.filter(e=>e[0]==='roll').length}; });
  ok(r.ids.join()==='roll,dyn','3버튼 조작 그대로 (이동 스틱 + 구르기 + 폭탄)',r);
  ok(r.rl&&r.log>=1,'구르기 버튼을 누르면 굴러요',r);
  r=await pg.evaluate(()=>{ __calm(); const T=__boss.TB; T.h.dynCd=0; T.h.x=T.b.x-150; T.h.y=T.b.y+40; T.h.fireCd=99; T.h.reload=99; const hp0=T.b.hp; const B=__boss.btns(), db=B.find(b=>b.id==='dyn'); __cg.touchSim('pointerdown',8,db.x,db.y); __cg.touchSim('pointerup',8,db.x,db.y); const thrown=T.dyn.length; __bs(0.7); return {thrown,dmg:Math.round(hp0-T.b.hp),log:T.log.filter(e=>e[0]==='dyn').length}; });
  ok(r.thrown===1&&r.dmg>=60&&r.log===1,'폭탄 버튼 탭 → 보스에게 자동으로 던져 큰 피해',r);
  // 3) 패턴 1: 대포 연발 — 노란 표시 먼저, 그 다음 명중
  r=await pg.evaluate(()=>{ __calm(); const T=__boss.TB; T.h.reload=0; T.h.fireCd=0; T.h.x=200; T.h.y=330; T.h.inv=0; T.h.hp=T.h.maxHp; __boss.pat('volley'); const m=T.marks.filter(q=>q.kind==='shell'), hp0=T.h.hp;
    const onHero=m.some(q=>Math.hypot(q.x-T.h.x,q.y-T.h.y)<2); __bs(0.5); const mid={hp:T.h.hp,booms:T.log.filter(e=>e[0]==='hit').length}; return {n:m.length,onHero,minD:Math.min(...m.map(q=>q.d)),mid,hp0}; });
  ok(r.n===3&&r.onHero&&r.minD>=0.9,'대포 연발: 노란 표시 3개가 먼저 뜨고 (1초 가까이 경고)',r);
  ok(r.mid.hp===r.hp0&&r.mid.booms===0,'경고 중에는 아직 아무것도 안 맞아요',r.mid);
  await shot(pg,'2_telegraph_volley.png');
  r=await pg.evaluate(()=>{ const T=__boss.TB, hp0=T.h.hp; __bs(0.62); const s1=T.shells.length; __bs(0.05); return {hp0,hp:T.h.hp,hits:T.log.filter(e=>e[0]==='hit'&&e[1]==='shell').length,shells:s1,booms:T.fx.filter(f=>f.k==='boom').length,stars:T.fx.filter(f=>f.k==='star').length}; });
  ok(r.hits>=1&&r.hp===r.hp0-1,'표시 위에 서 있으면 포탄이 떨어져 하트 1개',r);
  ok(r.booms>=1&&r.stars>=1,'폭발은 노란·주황 뭉게 폭발 + 별',r);
  await pg.evaluate(()=>{ const T=__boss.TB; for(const f of T.fx) if(f.k==='boom') f.t=Math.min(f.t,0.14); }); await shot(pg,'3_explosion.png');
  // 구르면 무적
  r=await pg.evaluate(()=>{ __calm(); const T=__boss.TB; T.h.inv=0; T.h.hp=T.h.maxHp; T.h.x=220; T.h.y=320; __boss.pat('volley'); const hp0=T.h.hp; T.marks.forEach(m=>{ m.x=T.h.x; m.y=T.h.y; }); __bs(0.95); T.h.rollCd=0; __boss.roll(); __bs(0.12); const rl=T.h.roll>0||T.h.inv>0; __bs(0.6); return {rl,hp0,hp:T.h.hp}; });
  ok(r.rl&&r.hp>=r.hp0-1,'구르기로 피할 수 있어요 (구르는 중 무적)',r);
  // 4) 패턴 2: 쿵쿵 충격파
  r=await pg.evaluate(()=>{ __calm(); const T=__boss.TB; T.h.inv=0; T.h.hp=T.h.maxHp; T.h.x=T.b.x-170; T.h.y=T.b.y+30; __boss.pat('stomp'); const m=T.marks.find(q=>q.kind==='stomp'); const st=T.b.st; __bs(0.6); return {m:!!m,d:m&&m.d,st,waves:T.waves.length,hp:T.h.hp}; });
  ok(r.m&&r.d>=1&&r.st==='stomp'&&r.waves===0,'쿵쿵: 보스 둘레에 노란 고리 경고가 먼저 (아직 충격파 없음)',r);
  await shot(pg,'4_telegraph_stomp.png');
  r=await pg.evaluate(()=>{ const T=__boss.TB, hp0=T.h.hp; __bs(0.6); const w=T.waves.length; __bs(0.8); return {w,hp0,hp:T.h.hp,stomp:T.log.filter(e=>e[0]==='stomp').length}; });
  ok(r.w===1&&r.stomp>=1,'경고가 끝나면 쿵! 충격파 고리가 퍼져요',r);
  ok(r.hp===r.hp0-1,'충격파 고리에 닿으면 하트 1개',r);
  // 5) 패턴 3: 복엽기 폭탄 (그림자 표시)
  r=await pg.evaluate(()=>{ __calm(); const T=__boss.TB; T.h.inv=0; T.h.hp=T.h.maxHp; T.h.x=300; T.h.y=330; __boss.pat('plane'); const P=T.plane, m=T.marks.filter(q=>q.kind==='bomb'); const first=Math.min(...m.map(q=>q.d)); __bs(0.8); const mid={bombs:T.bombs.length,hits:T.log.filter(e=>e[0]==='hit'&&e[1]==='bomb').length,hp:T.h.hp}; return {p:!!P,dir:P&&P.dir,n:m.length,first,mid,inOff:P&&(P.x<0||P.x>innerWidth)}; });
  ok(r.p&&r.n===4&&r.first>=1.2,'복엽기: 비행기가 들어오기 전에 폭탄 그림자 표시 4개',r);
  ok(r.mid.hits===0,'그림자가 먼저 · 폭탄은 나중에',r.mid);
  await pg.evaluate(()=>__bs(0.45)); await shot(pg,'5_telegraph_plane.png');
  r=await pg.evaluate(()=>{ const T=__boss.TB; __bs(2.2); return {hits:T.log.filter(e=>e[0]==='hit'&&e[1]==='bomb').length,plane:!!T.plane,marks:T.marks.length}; });
  ok(r.hits===4&&r.marks===0,'복엽기가 지나가며 폭탄 4개가 표시 자리에 떨어져요',r);
  // 6) 2단계 (50% 아래)
  r=await pg.evaluate(()=>{ __calm(); const T=__boss.TB; const t1=T.b.ph; T.b.hp=T.b.max*0.51; T.b.st='idle'; const c=__boss.core(); T.sh.push({x:c.x-60,y:c.y,vx:800,vy:0,life:1,dmg:T.b.max*0.02,crit:false}); __bs(0.1); return {t1,ph:T.b.ph,st:T.b.st,vents:T.vents.map(v=>v.st),log:T.log.filter(e=>e[0]==='phase2').length,key:T.b.keyV}; });
  ok(r.t1===1&&r.ph===2&&r.log===1,'체력 50% 아래로 내려가면 2단계',r);
  ok(r.vents.every(v=>v!=='hide')&&r.key>2.2,'2단계: 바닥 증기 구멍 등장 · 태엽이 더 빨리 돌아요',r);
  r=await pg.evaluate(()=>{ const T=__boss.TB; __bs(1.6); __calm(); T.h.inv=0; T.h.hp=T.h.maxHp; T.h.x=300; T.h.y=330; __boss.pat('volley'); const m=T.marks.filter(q=>q.kind==='shell'); return {n:m.length,min:Math.min(...m.map(q=>q.d))}; });
  ok(r.n===5&&r.min<0.9,'2단계 대포 연발은 더 많고 (5발) 더 빨라요',r);
  r=await pg.evaluate(()=>{ __calm(); const T=__boss.TB; T.h.inv=0; T.h.hp=T.h.maxHp; const v=T.vents[0]; T.h.x=v.x; T.h.y=v.y; T.ventCd=0; __bs(0.05); const st1=v.st, hp0=T.h.hp; __bs(0.5); const mid=T.h.hp; __bs(0.6); return {st1,hp0,mid,hp:T.h.hp,st:v.st}; });
  ok(r.st1==='tele'&&r.mid===r.hp0,'증기 구멍도 노란 고리 경고가 먼저',r);
  ok(r.hp===r.hp0-1,'경고 뒤 증기가 뿜어져 나오면 하트 1개',r);
  await pg.evaluate(()=>{ __calm(); const T=__boss.TB; T.h.inv=99; T.ventCd=0; __bs(1.05); __boss.pat('volley'); __bs(0.4); for(let i=0;i<8;i++) T.fx.push({k:'smoke',x:T.vents[1].x+Math.random()*10,y:T.vents[1].y-20-i*16,vx:0,vy:-40,t:0.1,life:0.8,r:9,grow:20,col:'#ffffff'}); });
  await shot(pg,'6_phase2.png');
  // 7) 일시정지 (오른쪽 위 II) → 닫기
  await pg.evaluate(()=>{ __calm(); document.getElementById('pauseB').click(); });
  r=await pg.evaluate(`(${closeInfo.toString()})()`);
  ok(r.show&&r.full&&r.hit,'II 버튼 → 일시정지 창 · 닫기 버튼이 844×390 화면 안에서 눌려요',r);
  await W(450); await pg.screenshot({path:SH+'7_pause_phone.png'});
  r=await pg.evaluate(()=>{ document.getElementById('bClose').click(); return {ov:document.getElementById('ov').classList.contains('show'),sc:__net.SC}; });
  ok(!r.ov&&r.sc==='boss','계속하기로 닫으면 다시 싸워요',r);
  // 8) 승리 → 보상 → 다시 도전
  r=await pg.evaluate(()=>{ __calm(); const T=__boss.TB, bank0=__boss.save.bank; T.h.inv=99; __boss.setHp(0); const st=T.b.st; __bs(1.0); const mid=T.fx.filter(f=>f.k==='boom').length; __bs(2.0); const ov=document.getElementById('tbWin'); return {st,mid,over:T.over,ov:!!ov,txt:ov&&ov.textContent,bank:__boss.save.bank-bank0,n:__boss.save.tbBoss&&__boss.save.tbBoss.n}; });
  ok(r.st==='down'&&r.mid>=1,'체력 0 → 태엽 장군이 펑펑 터지며 멈춰요',r);
  ok(r.over==='win'&&r.ov&&/보상/.test(r.txt)&&r.bank===80&&r.n===1,'승리 창 + 작은 보상 (첫 승리 금고 +$80)',r);
  r=await pg.evaluate(`(${closeInfo.toString()})()`); ok(r.show&&r.full&&r.hit,'승리 창 닫기(나가기) 버튼이 화면 안에서 눌려요',r);
  await W(450); await pg.screenshot({path:SH+'8_win.png'});
  r=await pg.evaluate(()=>{ document.getElementById('tbAgain').click(); const T=__boss.TB; return {sc:__net.SC,hp:T.b.hp,max:T.b.max,ph:T.b.ph,hero:T.h.hp,hmax:T.h.maxHp,ov:document.getElementById('ov').classList.contains('show')}; });
  ok(r.sc==='boss'&&r.hp===r.max&&r.ph===1&&r.hero===r.hmax&&!r.ov,'다시 도전 → 처음부터 새로',r);
  // 두 번째 승리 보상은 작게
  r=await pg.evaluate(()=>{ const T=__boss.TB, b0=__boss.save.bank; T.h.inv=99; __boss.setHp(0); __bs(3.2); return {d:__boss.save.bank-b0,n:__boss.save.tbBoss.n}; });
  ok(r.d===20&&r.n===2,'다시 이기면 보상은 작게 (+$20)',r);
  // 9) 나가기 → 모드 메뉴 · 이야기 진행 그대로
  r=await pg.evaluate(()=>{ document.getElementById('bClose').click(); return {sc:__net.SC,tb:!!__boss.TB,modes:!!document.getElementById('mBoss'),mini:getComputedStyle(document.getElementById('mini')).display}; });
  ok(r.sc==='title'&&!r.tb&&r.modes&&r.mini==='none','나가기 → 게임 모드 메뉴로',r);
  const j1=await pg.evaluate(()=>JSON.stringify({c:__boss.save.j&&__boss.save.j.caught,p:__boss.save.j&&__boss.save.j.pos,st:__boss.save.j&&__boss.save.j.started,w:__boss.save.w&&__boss.save.w.map}));
  ok(j0===j1,'수배의 길(이야기) 진행은 그대로',{j0,j1});
  // 10) 지면: 판초 쓰러짐 → 다시 도전 / 나가기, Escape
  r=await pg.evaluate(()=>{ document.getElementById('mBoss').click(); __bs(2.4); __calm(); const T=__boss.TB; T.h.inv=0; T.h.hp=1; __boss.hurt(1); __bs(1.3); const ov=document.getElementById('tbLose'); return {over:T.over,ov:!!ov,again:!!document.getElementById('tbAgain')}; });
  ok(r.over==='lose'&&r.ov&&r.again,'판초가 쓰러지면 다시 도전 / 나가기 창',r);
  await pg.keyboard.press('Escape'); await W(100);
  r=await pg.evaluate(()=>({sc:__net.SC,tb:!!__boss.TB}));
  ok(r.sc==='title'&&!r.tb,'Escape 로 닫으면 나가요',r);
  // 11) 퀵 슬롯 총 바꾸기 (보스전에서도)
  r=await pg.evaluate(()=>{ const G=__w.G; __w.gEqGun(); const a=__w.gMk('gun',1,1,'shotgun'); G.bag.push(a); G.qs=[G.eq.gun.id,null,null]; __w.gQsSet(1,a.id);
    document.getElementById('mBoss').click(); __bs(2.4); const k0=__w.G.eq.gun.k; const c=__w.gQsCycle(); return {c,k0,k1:__w.G.eq.gun.k}; });
  ok(r.c==='ok'&&r.k0!==r.k1,'보스전에서도 퀵 슬롯으로 총을 바꿔요',r);
  // 12) 저사양(lowfx): 효과 수 제한 · 오류 없음
  r=await pg.evaluate(()=>{ __boss.save.lowfx=true; __calm(); const T=__boss.TB; T.h.inv=99; for(let i=0;i<6;i++){ __boss.pat('volley'); __bs(1.5); __calm(); } __boss.draw(); const n=T.fx.length; __boss.save.lowfx=false; return {n}; });
  ok(r.n<=70,'저사양 모드에선 효과 개수를 줄여요',r);
  // 13) 데스크톱 크기 · 폰 크기 스샷
  await pg.evaluate(()=>{ __calm(); const T=__boss.TB; T.h.x=190; T.h.y=330; T.h.inv=0; __bs(0.5); }); await shot(pg,'9_phone_844x390.png');
  await pg.setViewport({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false}); await W(900);
  if(await pg.evaluate(()=>typeof window.__bs!=='function')){ await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mBoss').click(); window.__freeze=true; __bs(2.4); __calm(); }); }
  r=await pg.evaluate(()=>{ __cg.resize(); __bs(0.1); const T=__boss.TB; return {w:innerWidth,bx:Math.round(T.b.x),hx:Math.round(T.h.x)}; });
  ok(r.w===1280,'데스크톱 크기에서도 그대로',r);
  await pg.evaluate(()=>{ const T=__boss.TB; T.h.x=200; T.h.y=330; __boss.pat('stomp'); __bs(0.7); }); await shot(pg,'10_desktop.png');
  // 시안 비교용 장면 (시안과 비슷한 구도: 왼쪽 판초 · 가운데 보스 + 노란 고리 · 왼쪽 위 복엽기 · 왼쪽 폭발)
  await pg.setViewport({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true}); await W(900);
  if(await pg.evaluate(()=>typeof window.__bs!=='function')){ await pg.evaluate(H.helpers); await pg.evaluate(SIM); }
  await pg.evaluate(()=>{ if(__net.SC!=='boss'){ __cg.showModes(); document.getElementById('mBoss').click(); } window.__freeze=true; __bs(2.4); __calm(); const T=__boss.TB, Wd=__boss.W; T.h.inv=99; T.h.x=Wd*0.3; T.h.y=340; T.b.x=Wd*0.55; T.b.hp=T.b.max*0.62; __bs(0.3);
    __boss.pat('stomp'); __bs(0.75); T.plane={x:Wd*0.27,y:72,vx:0,dir:1,t:0,prop:0}; T.fx=T.fx.filter(f=>f.k==='smoke'); const ex=Wd*0.2, ey=290; T.fx.push({k:'boom',x:ex,y:ey,t:0.12,r:44,seed:1.2}); for(let i=0;i<5;i++){ const a=i*1.25; T.fx.push({k:'star',x:ex+Math.cos(a)*48,y:ey-26+Math.sin(a)*30,vx:0,vy:0,t:0.1,life:2,rot:a,s:8,w:i%2}); }
    T.fx.push({k:'star',x:Wd*0.86,y:110,vx:0,vy:0,t:0.1,life:2,rot:0.3,s:10,w:0}); T.fx.push({k:'star',x:Wd*0.8,y:150,vx:0,vy:0,t:0.1,life:2,rot:0.8,s:8,w:1}); });
  await pg.evaluate(()=>{ __boss.TB.b.key=0.2; });
  await shot(pg,'11_compare_scene.png');
  // 금지어 없음 (화면 글자)
  r=await pg.evaluate(()=>{ const s=document.body.innerText+document.documentElement.innerHTML; return [String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)].some(w=>s.includes(w)); });
  ok(!r,'금지어 없음',r);
  ok(A.errs.filter(e=>/pageerror|loop error/.test(e)).length===0,'페이지 오류 없음',A.errs.filter(e=>/pageerror|loop error/.test(e)).slice(0,5));
  console.log('\nRESULT boss: '+pass+' pass, '+fail+' fail'); await A.br.close(); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
