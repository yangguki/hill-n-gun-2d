// v17-4 초반 5분 안내: 약한 무리 · 예고된 총알+구르기 · 보증 총+공격력 상승 · 폭탄 첫 사용 · 힌트 한 번/넘기기 · 대전·네트워크 무관
const L=require('./lib.js'), H=require('./story_lib.js'), fs=require('fs');
const SH='/workspace/healngun-western-demo/v17/shots/onboard/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f) f(); __w.stepWild(0.025); } return __w.WD; };
window.__until=(max,cond)=>{ let n=Math.round(max/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); __w.stepWild(0.025); if(cond()) return true; } return false; };`;
const closeInfo=()=>{ const ov=document.getElementById('ov'), b=document.getElementById('bClose'); if(!b||!ov.classList.contains('show')) return {show:ov.classList.contains('show')}; const r=b.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return {show:true,full:r.top>=0&&r.bottom<=innerHeight+1&&r.height>=30,hit:!!(hit&&(hit===b||b.contains(hit)))}; };
const shot=async(pg,n)=>{ await pg.evaluate(()=>{ window.__freeze=false; }); await W(160); await pg.evaluate(()=>{ window.__freeze=true; }); await pg.screenshot({path:SH+n}); };
async function fresh(pg){ await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(()=>{ window.__onbLog=[]; window.__wLog=[]; window.__gLog=[]; window.__freeze=true; }); }
async function enter(pg){ await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); }); await W(150); }
(async()=>{
  const A=await L.launch({journey:true,story:true}); const pg=A.pg; let r;
  const src=fs.readFileSync('/workspace/healngun-western-demo/v17/index.html','utf8');
  await fresh(pg);
  // 0) 새 시작: 안내 상태 · 오프닝 닫기
  await enter(pg);
  r=await pg.evaluate(()=>({o:__onb.o,ov:document.getElementById('ov').classList.contains('show'),tut:1}));
  ok(r&&r.o&&r.o.k===0&&r.o.d===0&&r.o.g===0&&r.o.s===0,'새 시작: 안내 4단계가 모두 아직 안 한 상태',r.o);
  await pg.evaluate(()=>{ document.getElementById('bClose').click(); });
  // ① 약한 무리
  r=await pg.evaluate(()=>{ const D=__w.WD; const nat0=D.en.length; __ws(1.0); return {nat0,groupsHeld:__onb.hold(),en:D.en.length}; });
  ok(r.nat0===0&&r.en===0&&r.groupsHeld,'처음에는 자연 무리를 잠깐 막고 안내 무리를 준비해요',r);
  await pg.evaluate(()=>{ __until(6,()=>__w.WD.en.some(e=>e.ob==='k')); });
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, E=D.en.filter(e=>e.ob==='k'); return {n:E.length,dx:E.map(e=>Math.round(Math.abs(e.x-h.x))),hp:E.map(e=>e.max),vis:E.every(e=>Math.abs(e.x-h.x)<460&&Math.abs(e.y-h.y)<200),cam:[Math.round(D.cam.x),Math.round(D.cam.y)]}; });
  ok(r.n===3&&r.vis&&r.hp.every(v=>v<=16),'약한 적 3마리(체력 14)가 화면 안 가까이에서 와요',r);
  await shot(pg,'1_roam_kill.png');
  const kill0=await pg.evaluate(()=>0);
  r=await pg.evaluate(()=>{ const D=__w.WD, hp0=D.h.hp, bank0=__onb.save.bank; const done=__until(40,()=>__onb.stage()!=='k'); return {done,st:__onb.stage(),hp:D.h.hp,hp0,bank:__onb.save.bank-bank0,t:Math.round(D.ob.t*10)/10,kills:D.kills}; });
  ok(r.done&&r.st==='d'&&r.kills>=3,'가만히 있어도 자동 사격으로 쓰러뜨리고 다음 단계로',r);
  ok(r.hp===r.hp0,'이 무리는 쏘지 않아요 (체력 그대로)',r);
  ok(r.bank>0,'쓰러뜨리면 코인이 나와요',r);
  ok(r.t<30,'30초 안에 끝나요',r);
  // ② 예고된 총알
  r=await pg.evaluate(()=>{ const D=__w.WD; D.h.x=D.h.x; const c0=__onb.save.j.ctl.roll; __until(8,()=>D.ob.marks.length>0); const m=D.ob.marks[0]; return {c0,mark:!!m,d:m&&m.d,esh:D.esh.length,dmg:D.h.hp,hint:__onb.hint(),log:__onbLog.filter(e=>e[0]==='tele').length}; });
  ok(r.mark&&r.d>=0.9&&r.log===1,'바닥에 노란 원이 먼저 뜨고 (약 1초 예고)',r);
  ok(r.esh===1&&r.c0===false,'총알은 천천히 날아오고 구르기 버튼이 이때 열려요',r);
  r=await pg.evaluate(()=>{ const j=__onb.save.j; return {roll:j.ctl.roll,hint:__onb.hint()}; });
  ok(r.roll===true&&r.hint&&/구르기/.test(r.hint.a),'구르기 버튼이 열리고 짧은 힌트가 떠요',r);
  await shot(pg,'2_telegraph_roll_hint.png');
  // 힌트 넘기기 → 한 번만
  r=await pg.evaluate(()=>{ const q=__onb.rect(); const x=q.sx+q.sw/2, y=q.sy+q.sh/2; const hit=__onb.hit(x,y); return {hit,hint:__onb.hint(),h:q.sh,w:q.sw}; });
  ok(r.hit&&r.hint===null&&r.h>=44&&r.w>=44,'「넘기기」(44px 이상)로 힌트를 끌 수 있어요',r);
  // 구르기로 피하기 (원이 뜨면 구른다)
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.ob.dodged=0; h.hp=h.maxHp; let rolled=false; const hp0=h.hp; const lg=__onbLog.length;
    __until(12,()=>{ const m=D.ob.marks.find(q=>!q.done); if(m&&m.t>0.5&&!rolled){ rolled=true; h.rollCd=0; __w.wRoll(); } return __onb.stage()!=='d'; });
    return {st:__onb.stage(),rolled,hp:h.hp,hp0,dodged:__onbLog.some(e=>e[0]==='dodge'),h2:__onb.hint()}; });
  ok(r.rolled&&r.dodged&&r.hp===r.hp0&&r.st==='g','원이 뜰 때 구르면 총알이 안 맞고 (하트 그대로) 다음 단계로',r);
  // 실패해도 막히지 않기 — 별도 시나리오는 아래 (서 있기)
  // ③ 더 좋은 총
  await pg.evaluate(()=>{ __ws(2.0); });
  r=await pg.evaluate(()=>{ const R=__w.WD.ob, h=__w.WD.h, C=R.chest; return {chest:!!C,g:C&&C.it.g,k:C&&C.it.k,dist:C&&Math.round(Math.hypot(C.x-h.x,C.y-h.y)),hint:__onb.hint(),dps0:Math.round(__onb.dps(__w.wGun().g)*10)/10,eqg:__w.G.eq.gun.g,eqn:__w.G.eq.gun.n}; });
  ok(r.chest&&r.g>=2&&r.dist<260&&r.hint&&/상자/.test(r.hint.a),'반짝이는 상자가 가까이에 나타나요 (희귀 이상, 힌트)',r);
  await shot(pg,'3_chest.png');
  r=await pg.evaluate(()=>{ const D=__w.WD, R=D.ob, C=R.chest; const before=__onb.dps(__w.wGun().g), nm0=__w.G.eq.gun.n, bagN=__w.G.bag.length; D.h.x=C.x-30; D.h.y=C.y+10; __until(6,()=>__onb.stage()!=='g'); const after=__onb.dps(__w.wGun().g); return {st:__onb.stage(),before:Math.round(before*10)/10,after:Math.round(after*10)/10,up:Math.round((after/before-1)*100),eq:__w.G.eq.gun.n,eqg:__w.G.eq.gun.g,nm0,banner:D.banner&&D.banner.s,sub:D.banner&&D.banner.sub,panel:!!R.up,bag:__w.G.bag.length-bagN}; });
  ok(r.st==='s'&&r.eqg>=2&&r.eq!==r.nm0,'상자를 열면 새 총을 바로 들어요',r);
  ok(r.up>=15&&r.banner==='더 강한 총!'&&/→/.test(r.sub),'공격력이 눈에 띄게 올라요 + 「더 강한 총!」 알림 + 숫자 비교',r);
  await shot(pg,'4_stronger_gun.png');
  r=await pg.evaluate(()=>{ const G=__w.G, L=__w.gQsList(); return {slot0:L[0]&&L[0].it&&L[0].it.n,on:L.map(q=>!!q.on)}; });
  ok(r.on.some(Boolean),'퀵 슬롯에도 새 총이 들어가요 (든 총이 한 칸)',r);
  // ④ 폭탄
  r=await pg.evaluate(()=>{ __until(8,()=>(__w.WD.ob.sp&&__w.WD.en.filter(e=>e.ob==='s').length===5)); const D=__w.WD, R=D.ob; return {st:__onb.stage(),dyn:__onb.save.j.ctl.dyn,n:D.en.filter(e=>e.ob==='s').length,hint:__onb.hint(),tg:!!R.tg,banner:D.banner&&D.banner.s}; });
  ok(r.st==='s'&&r.dyn===true&&r.n===5,'폭탄 버튼이 열리고 적 5마리가 한데 몰려와요',r);
  ok(r.hint&&/폭탄/.test(r.hint.a),'「폭탄 버튼을 눌러요!」 힌트 + 버튼 강조',r);
  await pg.evaluate(()=>{ __ws(1.2); }); await shot(pg,'5_skill_hint.png');
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, E=D.en.filter(e=>e.ob==='s'&&!e.dead); let sx=0,sy=0; for(const e of E){ sx+=e.x; sy+=e.y; } return {alive:E.length,spread:Math.round(Math.max(...E.map(e=>Math.hypot(e.x-sx/E.length,e.y-sy/E.length)))),dist:Math.round(Math.hypot(sx/E.length-h.x,sy/E.length-h.y))}; });
  ok(r.alive===5&&r.spread<90,'적이 아직 모여 있어요 (한 방에 쓸 수 있게)',r);
  // 폭탄 버튼을 실제로 탭
  r=await pg.evaluate(()=>{ const b=__boss.btns().find(q=>q.id==='dyn'); const D=__w.WD, h=D.h; h.dynCd=0; const bank0=__onb.save.bank; __cg.touchSim('pointerdown',9,b.x,b.y); __cg.touchSim('pointerup',9,b.x,b.y); const th=D.dyn.length; __ws(0.5); return {thrown:th,bank0}; });
  ok(r.thrown===1,'폭탄 버튼 탭 → 던져요 (적이 모인 곳으로 자동)',r);
  await pg.evaluate(()=>{ __ws(0.03); });
  r=await pg.evaluate(()=>{ const R=__w.WD.ob; return {pay:!!R.pay,n:R.pay&&R.pay.n,flash:R.flash,fx:R.fx.length,left:__w.WD.en.filter(e=>e.ob==='s'&&!e.dead).length,st:__onb.stage(),all:__onb.o.all}; });
  ok(r.pay&&r.n>=3&&r.left===0,'큰 한 방: 한꺼번에 쓰러뜨리고 「쾅! N마리」',r);
  ok(r.fx>=5&&r.flash>0,'큰 폭발 + 별 + 화면 번쩍',r);
  await shot(pg,'6_big_boom.png');
  r=await pg.evaluate(()=>{ __ws(3.5); return {all:__onb.o.all,o:__onb.o,hint:__onb.hint(),t:Math.round(__w.WD.ob.t),log:__onbLog.map(e=>e[0]+(e[1]!=null?':'+e[1]:'')).join(' ')}; });
  ok(r.all===1&&r.hint===null,'안내가 모두 끝나요 (더는 힌트 없음)',r);
  ok(r.t<=240,'처음 5분 안(약 4분 이하)에 네 단계가 끝나요',r.t);
  // 다시 들어와도 한 번만
  await pg.evaluate(()=>{ __w.wStash(); }); await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(()=>{ window.__onbLog=[]; window.__freeze=true; });
  await enter(pg); await pg.evaluate(()=>{ const b=document.getElementById('bClose'); if(b) b.click(); __ws(6); });
  r=await pg.evaluate(()=>({o:__onb.o,en:__w.WD.en.filter(e=>e.ob).length,hint:__onb.hint(),log:__onbLog.filter(e=>e[0]==='spawn').length}));
  ok(r.o&&r.o.all===1&&r.en===0&&r.hint===null&&r.log===0,'저장 후 다시 들어와도 안내는 반복되지 않아요',r);
  // 예전 진행 저장: 건너뛰기
  await fresh(pg);
  await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); document.getElementById('bClose').click(); __onb.save.j.ctl.roll=true; __onb.save.j.onb=null; __w.toWild(); __ws(6); });
  r=await pg.evaluate(()=>({o:__onb.o,en:__w.WD.en.filter(e=>e.ob).length}));
  ok(r.o&&r.o.skip===1&&r.en===0,'이미 구르기를 아는 예전 저장은 안내를 건너뛰어요',r);
  // 서 있으면 맞아도 막히지 않기 + 일시정지 「초반 안내 끄기」
  await fresh(pg); await enter(pg);
  await pg.evaluate(()=>{ document.getElementById('bClose').click(); __until(40,()=>__onb.stage()==='d'); });
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; h.hp=h.maxHp; __until(14,()=>D.ob.atks>=1&&D.ob.marks.length>0); document.getElementById('pauseB').click(); return {hintBefore:!!__onb.hint(),btn:!!document.getElementById('wOnbOff')}; });
  ok(r.hintBefore&&r.btn,'일시정지 창에 「초반 안내 끄기」 버튼이 있어요',r);
  r=await pg.evaluate(closeInfo); ok(r.show&&r.full&&r.hit,'일시정지 창 닫기 버튼이 844×390 화면 안에서 눌려요',r);
  await W(450); await pg.screenshot({path:SH+'7_pause_phone.png'});
  r=await pg.evaluate(()=>{ document.getElementById('wOnbOff').click(); const a=__onb.hint(); document.getElementById('bClose').click(); return {hint:a,noHint:__onb.o.noHint,sc:__net.SC}; });
  ok(r.hint===null&&r.noHint===1&&r.sc==='wild','안내 끄기를 누르면 힌트가 사라져요 (게임은 계속)',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; h.hp=h.maxHp; const hp0=h.hp; const ok=__until(40,()=>__onb.stage()==='g'); return {ok,hp:h.hp,hp0,atks:D.ob.atks}; });
  ok(r.ok&&r.atks<=3&&r.hp>=r.hp0-2,'서 있기만 해도 두 번 맞은 뒤에는 다음 단계로 (최대 하트 2개 · 막히지 않아요)',r);
  // 대전 · 네트워크 · 캐시
  ok(/const NET_V\s*=\s*13/.test(src)||/NET_V=13/.test(src),'NET_V 13 그대로');
  ok(/TM_V\s*=\s*17/.test(src)||/TM_V=17/.test(src),'TM_V 17 그대로');
  r=await pg.evaluate(()=>{ __w.wStash(); __cg.showModes(); return {vs:!!document.getElementById('mVs')}; });
  const sw=fs.readFileSync('/workspace/healngun-western-demo/v17/sw.js','utf8'); ok(/CACHE='hng-v18-12'/.test(sw),'캐시 hng-v18-12');
  // 폰 · 데스크톱 스샷
  await fresh(pg); await enter(pg);
  await pg.evaluate(()=>{ document.getElementById('bClose').click(); __until(40,()=>__onb.stage()==='d'); __until(8,()=>__w.WD.ob.marks.length>0); });
  await shot(pg,'8_phone_844x390.png');
  await pg.setViewport({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false}); await W(900);
  if(await pg.evaluate(()=>typeof window.__ws!=='function')){ await pg.evaluate(H.helpers); await pg.evaluate(SIM); }
  await pg.evaluate(()=>{ window.__onbLog=[]; window.__freeze=true; });
  await enter(pg); await pg.evaluate(()=>{ const b=document.getElementById('bClose'); if(b) b.click(); __until(40,()=>__onb.stage()==='d'); __until(8,()=>__w.WD.ob.marks.length>0); __cg.resize(); __ws(0.3); });
  r=await pg.evaluate(()=>({sc:__net.SC,w:innerWidth,hint:!!__onb.hint(),marks:__w.WD.ob.marks.length}));
  ok(r.sc==='wild'&&r.w===1280&&r.hint&&r.marks>=1,'데스크톱 크기에서도 예고 원 + 힌트가 보여요',r);
  await shot(pg,'9_desktop.png');
  r=await pg.evaluate(()=>{ const s=document.body.innerText+document.documentElement.innerHTML; return [String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)].some(w=>s.includes(w)); });
  ok(!r,'금지어 없음');
  ok(A.errs.filter(e=>/pageerror|loop error/.test(e)).length===0,'페이지 오류 없음',A.errs.filter(e=>/pageerror|loop error/.test(e)).slice(0,5));
  console.log('\nRESULT onboarding: '+pass+' pass, '+fail+' fail'); await A.br.close(); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
