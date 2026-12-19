// v18-8 1막 「폴 가족 사건」 + 첫 5분 흐름 — 새 세이브 → 바로 싸움 → 사건 소개 → 단서 3개 → 쥐돌이(구르기) → 갈림길 · 똘마니 · 더 강한 총 → 빈털터리 밥(폭탄) → 상봉 · 톱니 흠집 · 키로 · 편지 → 의뢰 게시판
const L=require('./lib.js'), fs=require('fs');
const SH='/workspace/healngun-western-demo/v17/shots/act1188/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
const OVS=`window.ovShow=()=>document.getElementById('ov').classList.contains('show'); window.ovTxt=()=>document.getElementById('ov').innerText;`;
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f&&f()===true) break; __w.stepWild(0.025); } return __w.WD; };`;
const BAN=[String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)];
const ROOT='/workspace/healngun-western-demo/v17/';
async function run(vp,suf){
  const A=await L.launch({journey:true,story:true,act1:true,vp}); const pg=A.pg; let r;
  const boot=async()=>{ await pg.reload(); await W(900); await pg.evaluate(SIM); await pg.evaluate(OVS); await pg.evaluate(()=>{ window.__a1Log=[]; }); };
  await pg.evaluate(()=>localStorage.clear()); await boot();
  const shot=async(n,keep)=>{ if(!keep) await pg.evaluate(()=>{ if(window.__j&&__j.J) __j.J.toast=null; if(__w.WD) __w.WD.banner=null; }); await W(380); await pg.screenshot({path:SH+n+suf+'.png'}); };
  const close=async()=>pg.evaluate(()=>{ const b=document.getElementById('bClose'); if(b){ b.click(); return true; } return false; });
  if(suf==='_phone'){
    const src=fs.readFileSync(ROOT+'index.html','utf8'), a1=fs.readFileSync(ROOT+'src/pact1.js','utf8');
    ok(/NET_V=13,/.test(src)&&/TM_V=17,/.test(src),'NET_V 13 · TM_V 17 그대로');
    ok(!BAN.some(w=>src.includes(w)),'금지어 없음 (index.html)');
    ok(!/#e8573f|#ff3b30|#d22|#c00|crimson|blood/i.test(a1),'1막 그림에 빨간색 · 피 없음');
    ok(/ptown\.js pact1\.js pa2\.js pa3\.js pbrawl\.js p7\.js/.test(fs.readFileSync(ROOT+'build.sh','utf8')),'build.sh 에 pact1.js');
    ok(fs.readFileSync(ROOT+'sw.js','utf8').includes("hng-v18-20"),'캐시 이름 hng-v18-20');
  }
  // ---- 새 세이브 → 1막 바로 시작 (전단 카드 없음)
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); return {sc:__st.SC,a1:JSON.parse(JSON.stringify(__w.a1)),ov:ovShow(),map:__w.WD&&__w.WD.map,onb:__j.save.j.onb,started:__j.save.j.started,ctl:__j.save.j.ctl}; });
  ok(r.sc==='wild'&&r.map==='town'&&!r.ov&&r.a1.st===0&&!r.a1.done,'새 세이브: 먼지마을(전투 없는 마을)에서 카드 없이 시작 (1막 0단계)',r);
  ok(r.onb&&r.onb.skip&&r.started,'예전 초반 안내 대신 1막 흐름 (onb.skip)',r.onb);
  r=await pg.evaluate(()=>{ __j.save.j.tut.move=1; const D=__ws(1.0); return {foes:D.en.length,tg:__w.wTarget()&&__w.wTarget().n}; });
  ok(r.foes===0&&/마을 문/.test(r.tg||''),'마을엔 적 없음 · 화살표: 마을 문 밖 목장 길',r);
  r=await pg.evaluate(()=>{ __w.tp(__w.TOWN_GATE.x-10,__w.TOWN_GATE.y); __ws(0.2); return __w.WD.map; });
  ok(r==='wild','마을 문을 지나면 황야 (목장 길)',r);
  r=await pg.evaluate(()=>{ __j.save.j.tut.move=1; const D=__ws(1.0); return {foes:__w.a1R.foes.length,ban:D.banner&&D.banner.s}; });
  ok(r.foes===3,'문 밖 1초 안에 무법자 3명 (설명 없이 바로 싸움)',r);
  await shot('01_opening_action',true);
  r=await pg.evaluate(()=>{ const b0=__j.save.bank; let t=0; __ws(20,()=>{ t+=0.025; return __w.a1.st>=1; }); const D=__w.WD; return {st:__w.a1.st,t:+t.toFixed(1),coins:D.coins.length,kills:D.kills,b0,b1:__j.save.bank,tg:__w.wTarget()}; });
  ok(r.st===1&&r.t<12,'자동 사격으로 10초쯤에 첫 싸움 끝 → 1단계',r);
  ok(r.coins>0||r.b1>r.b0,'첫 적이 코인을 떨어뜨려요',r);
  ok(r.tg&&r.tg.n==='먼지마을','노란 화살표: 먼지마을로 돌아가기',r.tg);
  r=await pg.evaluate(()=>{ __w.tp(__w.W_TOWN.x,__w.W_TOWN.y); __ws(0.3); return {map:__w.WD.map,tg:__w.wTarget()&&__w.wTarget().n,foes:__w.WD.en.length}; });
  ok(r.map==='town'&&/마사/.test(r.tg||'')&&r.foes===0,'먼지마을 입구 → 마을 안 · 화살표: 폴 가족 마사',r);
  r=await pg.evaluate(()=>__w.wPois().filter(p=>p.k==='hide'||p.k==='jwit').length);
  ok(r===0,'1막 동안 현상수배 은신처 · 붉은 협곡 증인은 숨겨요',r);
  // ---- 사건 소개
  r=await pg.evaluate(()=>{ const n=__w.TOWN_NPC[0]; __w.tp(n.x+30,n.y+20); __ws(0.3); const i=__w.townNear(); __w.townTalkOv(i); return {ov:ovShow(),t:ovTxt(),i}; });
  ok(r.ov&&/금고, 말, 강아지/.test(r.t)&&/비스킷은 제일 용감해요/.test(r.t)&&/모자가 어디 갔지/.test(r.t)&&/강아지는 안 돼요/.test(r.t),'집에 가면 사건 카드 (한 줄 사건 + 루시 · 행크 · 마사)',r.t.slice(0,80));
  await shot('02_case_intro',true);
  await close(); r=await pg.evaluate(()=>({st:__w.a1.st,log:__w.a1.log,tg:__w.wTarget()}));
  ok(r.st===2&&r.log.case&&/단서 1\/3/.test(r.tg.n),'조사 시작 → 2단계 · 수첩 기록 · 화살표 단서 1/3',r);
  // ---- 단서 3개
  for(let i=0;i<3;i++){
    r=await pg.evaluate(i=>{ __w.tp(__w.A1_HOME.x,__w.A1_HOME.y+150); __ws(0.1); const c=__w.A1_CLUE[i]; __w.tp(c.x,c.y+20); __ws(0.3); return {ov:ovShow(),t:ovTxt()}; },i);
    ok(r.ov&&new RegExp('단서 '+(i+1)+'/3').test(r.t),'단서 '+(i+1)+' 카드',r.t.slice(0,60));
    if(i===0){ ok(/풀렸다는 건, 말이 아는 사람/.test(r.t),'판초: 밧줄 대사'); }
    if(i===2){ ok(/말이 마술사야/.test(r.t),'판초: 발굽 대사'); }
    if(i===0){ await pg.evaluate(()=>{ document.getElementById('bClose').click(); }); await pg.evaluate(()=>{ __w.tp(__w.A1_CLUE[1].x-60,__w.A1_CLUE[1].y-10); __ws(0.2); }); await shot('03_clue_sparkle'); 
      // 중간 저장 · 다시 열기
      await boot(); r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b&&!/1막/.test(ovTxt())) b.click(); return {sc:__st.SC,st:__w.a1.st,c:__w.a1.clue,ov:ovShow()}; });
      ok(r.sc==='wild'&&r.st===2&&r.c[0]===1&&!r.c[1],'중간에 껐다 켜도 1막 진행 그대로 (단서 1/3)',r);
      continue; }
    await close(); }
  r=await pg.evaluate(()=>({st:__w.a1.st,n:__w.a1ClueN(),tg:__w.wTarget()}));
  ok(r.st===3&&r.n===3,'단서 3개 → 3단계 (목격자)',r);
  // ---- 쥐돌이: 도망 → 구르기로 잡기
  r=await pg.evaluate(()=>{ const b=__w.A1_BARREL; __w.tp(b.x+20,b.y+150); __ws(0.3); const m=__w.a1R.m; return {m:m&&m.st,roll:__j.save.j.ctl.roll}; });
  ok(r.m==='run'&&r.roll,'가까이 가면 쥐돌이가 도망 · 구르기 버튼이 열려요',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, m=__w.a1R.m, d0=Math.hypot(h.x-m.x,h.y-m.y); __ws(1.0); return {d0,d1:Math.hypot(h.x-m.x,h.y-m.y),sp:205}; });
  ok(r.d1>r.d0-20,'걷기만으로는 안 잡혀요 (쥐돌이가 더 빨라요)',r);
  await pg.evaluate(()=>{ const D=__w.WD, h=D.h, m=__w.a1R.m; __w.tp(m.x-90,m.y+30); __ws(0.15); });
  await shot('04_jwi_chase',true);
  r=await pg.evaluate(()=>{ let rolls=0; const D=__w.WD, h=D.h; __ws(14,()=>{ const m=__w.a1R.m; if(!m||m.st!=='run') return true; const dx=m.x-h.x, dy=m.y-h.y, d=Math.hypot(dx,dy)||1;
      if(h.roll>0){ h.rvx=dx/d; h.rvy=dy/d; } else { h.x+=dx/d*180*0.025; h.y+=dy/d*180*0.025; if(h.rollCd<=0&&d<200){ __w.wRoll(); h.rvx=dx/d; h.rvy=dy/d; rolls++; } } }); return {m:__w.a1R.m&&__w.a1R.m.st,rolls}; });
  ok(r.m==='caught'&&r.rolls>=1,'구르기로 따라잡아 쥐돌이를 잡았어요',r);
  await W(600);
  r=await pg.evaluate(()=>({ov:ovShow(),t:ovTxt()}));
  ok(r.ov&&/헛간 관리 담당이야/.test(r.t)&&/멍멍! 진짜!/.test(r.t),'쥐돌이 증언 카드 (헛간 관리 담당 · 멍멍)',r.t.slice(0,60));
  await shot('05_jwi_testimony',true);
  await close(); r=await pg.evaluate(()=>{ __ws(1.2); return {st:__w.a1.st,mouse:__w.a1.mouse,met:__j.save.j.met.jwi,fol:!!(__w.a1R&&__w.a1R.fol)}; });
  ok(r.st===4&&r.mouse&&r.met&&r.fol,'쥐돌이 합류: 동료로 따라와요 · 주인공 고르기에도 등록(met)',r);
  r=await pg.evaluate(()=>{ const tg=__w.wTarget().n; __w.tp(__w.TOWN_GATE.x-10,__w.TOWN_GATE.y); __ws(0.2); return {tg,map:__w.WD.map}; });
  ok(/마을 문/.test(r.tg)&&r.map==='wild','4단계: 화살표 마을 문 → 문 밖 발자국 길',r);
  // ---- 갈림길 · 똘마니 · 총 상자
  r=await pg.evaluate(()=>{ __w.tp(__w.A1_FORK.x,__w.A1_FORK.y+40); __ws(0.3); return {ov:ovShow(),t:ovTxt()}; });
  ok(r.ov&&/신발이 거꾸로야/.test(r.t),'갈림길: 쥐돌이 「말발굽 신발이 거꾸로야」',r.t.slice(0,50));
  await close();
  r=await pg.evaluate(()=>{ const h=__w.WD.h; __w.tp(__w.A1_CHEST.x-40,__w.A1_CHEST.y+70); const g0=__j.save.gear.eq.gun; let t=0; __ws(40,()=>{ t+=0.025; h.hp=h.maxHp; return !!__w.a1R.chest; }); return {t:+t.toFixed(1),chest:!!__w.a1R.chest,dyn:__j.save.j.ctl.dyn,g0:g0?g0.g:-1}; });
  ok(r.chest&&!r.dyn,'똘마니 3명을 자동 사격으로 → 상자 · 폭탄은 아직 안 열려요',r);
  r=await pg.evaluate(()=>{ const c=__w.a1R.chest; __w.tp(c.x,c.y+20); __ws(0.2); const it=__j.save.gear.eq.gun; return {gun:__w.a1.gun,g:it&&it.g,ban:__w.WD.banner&&__w.WD.banner.s,tg:__w.wTarget()}; });
  ok(r.gun&&r.g>=2&&r.g<=3&&r.ban==='총이 더 강해졌어!','상자 → 더 강한 총 장착 「총이 더 강해졌어!」 (빨간 등급 없음)',r);
  // ---- 보스: 빈털터리 밥
  await shot('06_gun_up',true);
  r=await pg.evaluate(()=>{ __ws(2.5); const b=__w.a1R.bob; return {b:!!b,st:__w.a1.st,tg:__w.wTarget().n}; });
  ok(!r.b&&r.st===5,'총을 받으면 5단계 · 은신처 가기 전엔 밥 없음',r);
  // v18-11: 은신처 가까이 → 태엽 장군 판 구도의 「빈털터리 밥 · 바퀴 통메카」 아레나
  r=await pg.evaluate(()=>{ __w.tp(__w.A1_HIDE.x-40,__w.A1_HIDE.y+170); __ws(0.5); const T=__boss.TB; return {sc:__st.SC,kind:T&&T.kind,hp:T&&T.b.hp,max:T&&T.b.max,say:T&&T.say&&T.say.s}; });
  ok(r.sc==='boss'&&r.kind==='bob'&&r.hp===r.max&&/먼지밖에 없었어/.test(r.say||''),'바위틈 가까이 → 밥 아레나 등장 · 「내 주머니엔 먼지밖에…」',r);
  await pg.evaluate(()=>{ for(let i=0;i<56;i++){ __boss.TB.h.hp=__boss.TB.h.maxHp; __boss.step(0.025); } }); await shot('07_boss_p1',true);
  r=await pg.evaluate(()=>{ const T=__boss.TB, h=T.h; let t=0, marks=0, pats={}; for(let i=0;i<3600;i++){ t+=0.025; h.hp=h.maxHp; h.inv=0.5; __boss.step(0.025); marks=Math.max(marks,T.marks.length); if(T.b.pat) pats[T.b.pat]=1; if(T.b.ph===2) break; } return {t:+t.toFixed(1),ph:T.b.ph,marks,pats:Object.keys(pats),say:T.say&&T.say.s}; });
  ok(r.ph===2&&r.marks>0&&r.pats.length>=2,'1단계: 노란 예고 원 (포탄 · 쿵 · 먼지 통) 뒤에 공격',r);
  ok(/빌린 거야/.test(r.say||''),'2단계: 「훔친 게 아니라 빌린 거야!」',r);
  await pg.evaluate(()=>{ for(let i=0;i<64;i++){ __boss.TB.h.hp=__boss.TB.h.maxHp; __boss.step(0.025); } }); await shot('08_boss_p2',true);
  r=await pg.evaluate(()=>{ const T=__boss.TB, h=T.h; let t=0; for(let i=0;i<6000;i++){ t+=0.025; h.hp=h.maxHp; h.inv=0.5; __boss.step(0.025); if(document.getElementById('tbWin')) break; } const b=document.getElementById('bClose'); const txt=ovTxt(); if(b) b.click(); return {t:+t.toFixed(1),txt,sc:__st.SC,st:__w.a1.st,bob:__w.a1.bob}; });
  ok(r.bob&&r.st===6&&r.sc==='wild'&&/밥을 잡았어요/.test(r.txt),'밥 통메카를 멈추고 붙잡았어요 → 황야로',r);
  await pg.evaluate(()=>{ __ws(0.8); }); await shot('09_boss_down',true);
  // ---- 엔딩 카드
  r=await pg.evaluate(()=>{ const b0=__j.save.bank, x0=__j.save.j.xp; __ws(1.4); return {ov:ovShow(),t:ovTxt(),b0,x0}; });
  ok(r.ov&&/아야지, 반짝이는 별이다 별/.test(r.t)&&/소시지 값은 일해서 갚으세요/.test(r.t),'엔딩 1: 밥 「반짝이는 별」 · 루시 「소시지 값」',r.t.slice(0,60));
  const b0=r.b0, x0=r.x0; await close();
  r=await pg.evaluate(()=>({t:ovTxt(),bank:__j.save.bank,xp:__j.save.j.xp,bag:__j.save.gear.bag.some(it=>/감사 선물/.test(it.n))}));
  ok(/가족 상봉/.test(r.t)&&/금고 · 번개 · 비스킷/.test(r.t)&&/찾아 줘야지/.test(r.t),'엔딩 2: 가족 상봉 (금고 · 번개 · 비스킷) · 판초 「잃어버린 건 찾아 줘야지」',r.t.slice(0,60));
  ok(r.bank>=b0+150&&r.xp>=x0+200&&r.bag,'보상: $150 · 경험치 +200 · 폴 가족 감사 선물',{bank:r.bank-b0,xp:r.xp-x0,bag:r.bag});
  await shot('10_reunion',true); await close();
  r=await pg.evaluate(()=>ovTxt());
  ok(/톱니 모양 흠집/.test(r)&&/째깍/.test(r)&&/새로 열린 문 소식은 없니/.test(r),'엔딩 3: 톱니 흠집 7개 · 목걸이 째깍 · 키로 카메오',r.slice(0,40));
  await shot('11_gear_kiro',true); await close();
  r=await pg.evaluate(()=>ovTxt());
  ok(/내일 새 의뢰 도착/.test(r),'엔딩 4: 편지 「내일 새 의뢰 도착」',r.slice(0,40));
  await shot('12_ending_letter',true); await close();
  r=await pg.evaluate(()=>ovTxt());
  ok(/의뢰 게시판/.test(r)&&/폴 가족 사건/.test(r)&&/붉은 협곡 금고 털이/.test(r),'의뢰 게시판: ✔ 폴 가족 사건 · NEW 붉은 협곡 금고 털이',r.slice(0,60));
  await shot('13_request_board',true); await close();
  r=await pg.evaluate(()=>{ __ws(0.5); const j=__j.save.j; return {done:__w.a1.done,c0:j.caught[0],met:j.met.jwi,idx:__j.jIdx(),pois:__w.wPois().filter(p=>p.k==='jwit'||p.k==='hide').map(p=>p.key),tg:__w.wTarget()&&__w.wTarget().n,a1on:__w.a1On(),ov:ovShow()}; });
  ok(r.done&&!r.a1on&&!r.ov,'1막 끝 (done)',r);
  ok(r.c0&&r.idx===2&&r.met,'쥐돌이는 동료 · 밥은 1막에서 붙잡음 → 다음 수배범(3번째)으로',r);
  ok(r.pois.includes('jwit')&&r.pois.includes('h2'),'붉은 협곡 증인(호킨스) · 다음 은신처가 열려요',r.pois);
  // ---- 수첩 · 쉬기
  r=await pg.evaluate(()=>{ __w.wPause(); const b=document.getElementById('a1LogB'); const t0=ovTxt(); if(b) b.click(); const t=ovTxt(); return {b:!!b,t0:/폴 가족 사건/.test(t0),t}; });
  ok(r.b&&r.t0&&/수사 수첩/.test(r.t)&&/범인: 빈털터리 밥/.test(r.t)&&!/\?\?\?/.test(r.t),'쉬기 → 수사 수첩: 1막 기록 모두 채워짐',r.t.slice(0,60));
  await shot('14_case_log',true);
  await close(); await pg.evaluate(()=>{ const b=document.getElementById('bClose'); if(b) b.click(); });
  // ---- 주인공 고르기에 쥐돌이
  r=await pg.evaluate(()=>{ __w.wPause(); document.getElementById('wHero').click(); const t=ovTxt(); const has=!!document.querySelector('[data-jh="jwi"]'); const b=document.getElementById('bClose'); if(b) b.click(); const b2=document.getElementById('bClose'); if(b2) b2.click(); return {has,t:/쥐돌이/.test(t),paused:__cg.paused}; });
  ok(r.has||r.t,'주인공 고르기에 쥐돌이 (이야기 주인공 · 대전 영향 없음)',r);
  // ---- 다시 열어도 그대로
  await boot();
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b) b.click(); __ws(1); return {sc:__st.SC,done:__w.a1.done,foes:__w.WD?__w.WD.en.filter(e=>e.a1o).length:-1}; });
  ok(r.done&&r.foes===0,'다시 열어도 1막 해결 상태 그대로',r);
  // ---- 예전 세이브: 1막 건너뜀
  r=await pg.evaluate(()=>{ const s=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>{ try{ return !!JSON.parse(localStorage.getItem(k)).j; }catch(e){ return false; } }))); return !!s; });
  await pg.evaluate(()=>{ const k=Object.keys(localStorage).find(k=>{ try{ return !!JSON.parse(localStorage.getItem(k)).j; }catch(e){ return false; } }); const s=JSON.parse(localStorage.getItem(k)); delete s.a1; s.j.started=true; s.j.xp=300; s.j.caught={0:1,1:1,2:1}; localStorage.setItem(k,JSON.stringify(s)); });
  await boot();
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b) b.click(); __ws(1); return {a1:__w.a1,on:__w.a1On(),foes:__w.WD?__w.WD.en.filter(e=>e.a1o).length:-1,idx:__j.jIdx(),pois:__w.wPois().some(p=>p.k==='jwit')}; });
  ok(r.a1&&r.a1.done&&r.a1.old&&!r.on&&r.foes===0&&r.idx===3&&r.pois,'예전 세이브: 1막 건너뛰고 진행 그대로 (붉은 협곡 · 수배 순서 유지)',r);
  const errs=A.errs.filter(e=>!/favicon|ERR_FILE_NOT_FOUND|peer|AudioContext|autoplay/i.test(e));
  ok(errs.length===0,'콘솔 오류 없음'+suf,errs.slice(0,4));
  await A.br.close(); }
(async()=>{ try{ await run({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},'_phone'); await run({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desk'); }catch(e){ fail++; console.log('FAIL exception',e&&e.stack); }
  console.log('RESULT',pass,'pass',fail,'fail'); process.exit(fail?1:0); })();
