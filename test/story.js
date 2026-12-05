// v14 스토리 모드 테스트 — 해금 저장/마이그레이션 · 수배 4단계 · 보관함 · 마을 성장 · 동굴 · 대전 무기 규칙(혼자)
// 사용: node story.js   (스크린샷 → ../shots/story/)
const L=require('./lib.js'), H=require('./story_lib.js'), fs=require('fs');
const SH='/workspace/healngun-western-demo/v16/shots/story/'; fs.mkdirSync(SH,{recursive:true});
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
const W=ms=>new Promise(r=>setTimeout(r,ms));
async function fresh(pre){ const o=await L.launch({story:true}); if(pre){ await o.pg.evaluate(pre); await o.pg.reload(); await W(900); } await o.pg.evaluate(H.helpers); return o; }
(async()=>{
  // ---------- 1) 새 저장 ----------
  let A=await fresh(()=>{ localStorage.clear(); });
  let r=await A.pg.evaluate(()=>{ const S=__st; return {wep:Object.keys(S.save.story.wep),guns:Object.keys(S.save.guns),lv:S.townLv(),slots:S.stSlots(),open:[1,2,3,4].map(S.tierOpen),posts:S.V.bounties.length,v:S.save.story.v,n:S.W_ALL.length}; });
  ok(r.wep.join()==='revolver'&&r.guns.join()==='revolver','새 저장: 리볼버만 해금 (샷건·라이플 잠김)',r);
  ok(r.lv===1&&r.slots===3&&r.posts===3&&r.open.join()==='true,false,false,false','새 저장: 마을 Lv1 · 보관함 3칸 · 전단 3장 · ★만 열림',r);
  ok(r.n===43&&r.v===1,'도감 43종 · 저장 버전 1',r);
  await A.pg.evaluate(()=>__cg.toVillage()); await W(500); await A.pg.screenshot({path:SH+'01_town_lv1.png'});
  // 스토리 무기 규칙: 아무것도 해금 안 했으면 특수 총 드롭·보급 없음, 보물 상자는 코인
  r=await A.pg.evaluate(()=>{ const S=__st, C=__cg; C.toVillage(); C.startRun(); const rule=S.curRule(); const rolls=[]; for(let i=0;i<50;i++) rolls.push(C.rollSp(true)); const lk=S.AR.rocks.find(k=>k.loot); const c0=S.B.coins.length; if(lk) C.vsBreak(lk,0); return {rule:rule&&[...rule.ids],rolls:[...new Set(rolls)],ufo:!!S.B.ufo,sup:!!S.B.sup,lk:!!lk,lid:lk&&lk.lootId,coins:S.B.coins.length-c0,drops:(S.AR.drops||[]).length}; });
  ok(r.rolls.length===1&&r.rolls[0]===null&&!r.ufo&&!r.sup,'스토리: 해금 안 한 특수 총은 드롭 안 됨 · 시대/외계 보급 이벤트 없음',r);
  ok(r.lk&&r.coins>=6&&r.drops===0,'스토리: 보물 상자는 무기 대신 코인',r);
  // 첫 ★ 수배 끝까지 (튜토리얼 동굴 포함)
  r=await A.pg.evaluate(()=>{ const S=__st, C=__cg; C.toVillage(); const bi=S.V.bounties.findIndex(b=>b.t===1); S.V.sel=bi; C.startRun(); const run=__autoRun(); return {run,wep:Object.keys(S.save.story.wep),pros:S.save.story.prosper,tier:S.save.story.bnt.tier,tut:S.save.story.ev.tut,res:(document.querySelector('#ov h2')||{}).innerText,open2:S.tierOpen(2),slots:S.save.story.slots}; });
  ok(r.run.stages.join()==='zone0,cave:dark,zone1,boss2'&&r.run.sc==='result','★ 수배: 황야 3스테이지 + 1구역 뒤 튜토리얼 동굴(어둠 보물 수색)',r.run);
  ok(r.wep.includes('lasso')&&r.wep.includes('shotgun')&&r.tut,'튜토리얼 동굴 → 올가미 해금 · 첫 ★ 생포 → 샷건 해금',r.wep);
  ok(/생포 성공/.test(r.res)&&r.open2&&r.pros===40,'생포 성공 화면 · ★★ 열림 · 번영 40 (생포10+동굴20+무기5×2)',{res:r.res,pros:r.pros});
  ok(r.slots.join()==='lasso,shotgun','새 무기는 빈 보관함 칸에 자동으로',r.slots);
  await A.pg.evaluate(()=>{ window.__freeze=false; }); await W(400); await A.pg.screenshot({path:SH+'08_result_loot.png'}); await A.pg.evaluate(()=>{ window.__freeze=true; });
  // 들고 가는 특수 무기 (올가미)
  r=await A.pg.evaluate(()=>{ const S=__st, C=__cg; C.toVillage(); S.save.story.carry='lasso'; C.toVillage(); S.V.sel=0; C.startRun(); return {gun:S.R.gun,sp:S.B.hero.sp&&S.B.hero.sp.id,ammo:S.B.hero.sp&&S.B.hero.sp.ammo}; });
  ok(r.gun==='revolver'&&r.sp==='lasso'&&r.ammo>0,'보관함의 올가미를 들고 출발 → 전투 시작 때 장착 (기본 총은 리볼버)',r);
  r=await A.pg.evaluate(()=>{ const S=__st, C=__cg; const rule=S.curRule(); const rolls=new Set(); for(let i=0;i<200;i++) rolls.add(C.rollSp(true)); return {ids:[...rule.ids],rolls:[...rolls]}; });
  ok(r.rolls.length===1&&r.rolls[0]==='lasso','런 중 드롭은 해금한 무기(올가미)만',r);
  await A.pg.evaluate(()=>{ const S=__st; S.save.story.carry='revolver'; __cg.toVillage(); });
  // 반복 수배 70% · 전리품 없음
  r=await A.pg.evaluate(()=>{ const S=__st; const done=Object.keys(S.save.story.bnt.done)[0]; const p=S.stMkPost(1,done,'#fff',-1,''); return p?{rw:p.reward,rep:p.repeat,loot:p.loot}:null; });
  ok(r&&r.rep&&r.rw===110&&r.loot.length===0,'이미 생포한 현상범: 현상금 70% ($150→$110 반올림) · 전리품 없음',r);
  // ★★ 수배: 협곡부터 · 시작 카드 2장
  r=await A.pg.evaluate(()=>{ const S=__st, C=__cg; C.toVillage(); let L=S.V.bounties; let i=L.findIndex(b=>b.t===2); for(let k=0;k<10&&i<0;k++){ S.V.bounties=S.makeBounties(); L=S.V.bounties; i=L.findIndex(b=>b.t===2); } S.V.sel=i; C.startRun(); return {stage:S.R.stage,first:S.R.first,last:S.R.last,cards:S.R.cardsTotal,reg:S.B.reg.id,zm:+S.B.zm.toFixed(2)}; });
  ok(r.stage===3&&r.last===5&&r.cards>=2&&r.reg==='canyon','★★ 수배: 협곡 1구역에서 시작 · 시작 카드 2장',r);
  for(let i=0;i<20;i++) await A.pg.evaluate(()=>__cg.step(0.05));
  await A.pg.evaluate(()=>{ window.__freeze=false; }); await W(1800); await A.pg.evaluate(()=>{ window.__freeze=true; }); await A.pg.screenshot({path:SH+'04_bounty_stage.png'});
  r=await A.pg.evaluate(()=>{ const S=__st; window.__caveForce=true; const run=__autoRun(); window.__caveForce=false; return {run,wep:Object.keys(S.save.story.wep),open3:S.tierOpen(3),lantern:S.save.story.ev.lantern}; });
  ok(r.run.sc==='result'&&r.wep.includes('rifle')&&r.wep.includes('steel'),'★★ 첫 생포 → 라이플 + 강철 레버 해금',r.wep);
  ok(r.run.caveBlocked===true&&!r.lantern,'랜턴이 없으면 동굴에 못 들어감 (지나치기)',r.run);
  ok(r.open3,'★★ 생포 후 ★★★ 열림');
  // ---------- 2) 마이그레이션 (v13 저장) ----------
  await A.br.close();
  A=await fresh(()=>{ localStorage.clear(); localStorage.setItem('hillNGunWestern.v3',JSON.stringify({bank:777,best:6,runs:9,clears:2,perm:{hp:1},unlocked:{hp:true,mag:true,reload:true},build:{store:true,smith:true},gunLv:{revolver:2},guns:{revolver:1,shotgun:1,rifle:1,dual:1,lever:1},deputy:0,drink:'',music:true,sound:true,assist:0,rlMode:'manual',fireMode:'hold',vs:{unlock:2,wins:{0:1},best:{},played:3,fmt:3,gun:'revolver',perk:'none',rival:0}})); });
  r=await A.pg.evaluate(()=>{ const S=__st, s=S.save.story; return {bank:S.save.bank,wep:Object.keys(s.wep),src:s.wep.dual&&s.wep.dual.src,slots:s.slots,pros:s.prosper,lv:S.townLv(),open:[1,2,3,4].map(S.tierOpen),gunLv:S.save.gunLv.revolver,saved:!!JSON.parse(localStorage.getItem('hillNGunWestern.v3')).story}; });
  ok(r.bank===777&&r.gunLv===2&&r.wep.length===5&&r.src==='legacy'&&r.saved,'v13 저장 → 금고·강화 유지, 가진 총 5개를 legacy 해금으로 옮김, 저장됨',r);
  ok(r.slots.length===3&&r.pros===110&&r.lv===2&&r.open.join()==='true,true,true,false','마이그레이션: 보관함 3칸 채움 · 건물 2채+두목 2회 → 번영 110 (Lv2) · ★~★★★ 열림',r);
  await A.br.close();
  // ---------- 3) 마을 성장 · 건물 증축 ----------
  A=await fresh(()=>{ localStorage.clear(); });
  r=await A.pg.evaluate(()=>{ const S=__st, C=__cg, s=S.save.story; S.save.bank=99999; C.toVillage();
    C.openBuilding('store'); document.getElementById('doBuild').click(); const p1=s.prosper;
    C.openBuilding('store'); const upDis=!document.getElementById('bUp').classList.contains('on');
    s.bnt.tier[1]=1; S.stProsper(90); C.toVillage(); const pend=document.getElementById('lvOk')?1:0; if(pend) document.getElementById('lvOk').click();
    C.openBuilding('store'); document.getElementById('bUp').click(); const lvA=S.bLv('store');
    C.openBuilding('store'); const up3=document.getElementById('bUp'); const cap3=!up3.classList.contains('on');
    C.openBuilding('board'); document.getElementById('bUp').click(); S.V.bounties=S.makeBounties();
    C.openBuilding('museum'); const musLock=document.getElementById('doBuild').classList.contains('dis'); 
    return {p1,upDis,pend,lvA,cap3,board:S.V.bounties.length,musLock,disc:S.bLv('store')}; });
  ok(r.p1===30&&r.upDis,'건물 짓기 → 번영 +30 · 마을 Lv1 에선 증축 잠김',r);
  ok(r.pend===1&&r.lvA===2&&r.cap3,'번영 100 → 마을 Lv2 알림 · 잡화점 Lv2 증축 · Lv3 은 마을 Lv4 필요',r);
  ok(r.board===4&&!r.musLock,'현상수배 Lv2 → 전단 4장 · 마을 Lv2 에 무기 전시관 부지 열림',r);
  r=await A.pg.evaluate(()=>{ const S=__st, C=__cg, s=S.save.story; s.prosper=320; C.toVillage(); while(document.getElementById('lvOk')) document.getElementById('lvOk').click(); return {lv:S.townLv()}; });
  await A.pg.evaluate(()=>{ __cg.toVillage(); while(document.getElementById('lvOk')) document.getElementById('lvOk').click(); }); await W(500); await A.pg.screenshot({path:SH+'02_town_lv3.png'});
  r=await A.pg.evaluate(()=>{ const S=__st, C=__cg, s=S.save.story; s.prosper=1200; s.bnt.tier={1:1,2:1,3:1}; for(const b of ['store','smith','saloon','sheriff','museum']) S.save.build[b]=true; for(const b of ['board','gunshop','store','smith','saloon','sheriff','museum']) s.bld[b]=3; s.pend=[]; C.toVillage();
    return {lv:S.townLv(),slots:S.stSlots(),posts:S.V.bounties.length,open4:S.tierOpen(4),smith:document.querySelector('canvas')?1:0}; });
  ok(r.lv===5&&r.slots===6&&r.posts===5&&r.open4,'마을 Lv5 · 총포상 Lv3 + 마을 Lv4 → 보관함 6칸 · 전단 5장 · ★★★★ 열림',r);
  await W(700); await A.pg.screenshot({path:SH+'03_town_lv5.png'});
  await A.pg.evaluate(()=>__cg.openBuilding('board')); await W(300); await A.pg.screenshot({path:SH+'05_bounty_board.png'});
  // ★★★★ 전설: 라이벌 생포 → 대결 라이벌 해금
  r=await A.pg.evaluate(()=>{ const S=__st, C=__cg, s=S.save.story; s.bnt.tier={1:1,2:1,3:1}; C.toVillage(); let L=S.V.bounties, i=-1; for(let k=0;k<30;k++){ i=L.findIndex(b=>b.t===4&&b.rid===1); if(i>=0) break; S.V.bounties=S.makeBounties(); L=S.V.bounties; } S.V.sel=i; const bn=L[i]; const u0=S.save.vs.unlock; C.startRun(); const st={first:S.R.first,last:S.R.last}; const run=__autoRun({skipCave:true}); return {i,name:bn&&bn.name,st,run,u0,u1:S.save.vs.unlock,wep:['twin','gat'].filter(S.stHas),shards:s.shards}; });
  ok(r.i>=0&&r.st.first===0&&r.st.last===8&&r.run.stages.filter(x=>!x.startsWith('cave')).length===9&&r.run.sc==='result','★★★★ 전설 (선인장 샘): 9스테이지 끝까지',r);
  ok(r.u1>=3&&r.wep.length===1&&r.shards===1,'전설 생포 → 대결 라이벌 해금 · 전설 전리품(황금 쌍권총) · 차원 조각 훅 +1',r);
  await A.br.close();
  // ---------- 4) 동굴 3종 · 숨은 상자 · 실패 ----------
  A=await fresh(()=>{ localStorage.clear(); });
  const caveRun=async(m,o)=>A.pg.evaluate((m,o)=>{ const S=__st, C=__cg, s=S.save.story; s.ev.tut=true; s.ev.lantern=true; C.toVillage(); S.V.sel=0; C.startRun(); window.__autoBattle();
    if(S.SC==='cards') __pickCard(); window.__caveForce=true; window.__caveM=m; S.R.caveOffer=null; S.R.caveReg={}; S.stCaveRoll(__cg.STAGES[0]); window.__caveForce=false; window.__caveM=null; const off=JSON.parse(JSON.stringify(S.R.caveOffer));
    C.runEvent('cave'); const hp0=S.R.hp; document.getElementById('cvGo').click(); const inCave=!!(S.B&&S.B.cave); const dark=!!S.B.reg.dark;
    if(o.shot) return {off,inCave,dark};
    window.__autoBattle(o); const ov=document.getElementById('ov').innerText; const un=!!document.getElementById('unOk'); if(un) document.getElementById('unOk').click(); else if(document.getElementById('cvOut')) document.getElementById('cvOut').click();
    return {off,inCave,dark,ov:ov.slice(0,120),un,sc:S.SC,stage:S.R.stage,hp:S.R.hp,hp0,wep:Object.keys(s.wep),caves:s.ev.caves}; },m,o||{});
  r=await caveRun('dark',{hidden:true});
  ok(r.inCave&&r.dark&&r.off.reward==='coach'&&r.off.hidden==='derri','어둠 보물 수색: 광산 어둠 동굴 · 보물 역마차 엽총 · 숨은 상자 데린저',r.off);
  ok(r.wep.includes('coach')&&r.wep.includes('derri')&&r.un&&r.sc==='battle'&&r.stage===1,'보물 + 숨은 상자 → 두 무기 해금 화면 → 다음 스테이지로',r);
  r=await caveRun('cart',{});
  ok(r.off.m==='cart'&&r.wep.includes('whip')&&r.caves===2,'광차 호위: 광차가 끝까지 → 채찍 해금',r);
  r=await caveRun('bats',{fastBats:true});
  ok(r.off.m==='bats'&&r.wep.includes('shoe'),'박쥐 떼 버티기: 시간 끝 → 편자 해금',r);
  r=await caveRun('cart',{cartDie:true});
  ok(/아쉬워요|나왔어요/.test(r.ov)||r.sc==='battle','광차가 부서지면 보물 없이 출구로 (손해 없음)',r.ov);
  r=await caveRun('dark',{die:true});
  ok(r.hp===r.hp0&&r.sc==='battle'&&/빠져나왔어요/.test(r.ov),'동굴에서 쓰러져도 → 들어가기 전 체력으로 복귀 · 다음 스테이지 계속',r);
  // 스크린샷: 동굴 (어둠 / 광차)
  await A.pg.evaluate(()=>{ __st.save.story.wep={revolver:{src:'start',t:0}}; __st.save.story.slots=[]; });
  r=await caveRun('dark',{shot:true}); for(let i=0;i<60;i++) await A.pg.evaluate(()=>{ __hp(); __cg.step(0.05); }); await A.pg.evaluate(()=>{ const h=__st.B.hero; h.x=__cg.W*0.42; h.y=260; }); await W(500); await A.pg.screenshot({path:SH+'06_cave_dark.png'});
  r=await caveRun('cart',{shot:true}); for(let i=0;i<80;i++) await A.pg.evaluate(()=>{ __hp(); const C=__st.B.cave, h=__st.B.hero; h.x=C.cart.x+30; h.y=C.cart.y+26; __cg.step(0.05); }); await W(500); await A.pg.screenshot({path:SH+'06b_cave_cart.png'});
  // 지도: 동굴 입구 노드
  r=await A.pg.evaluate(()=>{ const S=__st, C=__cg; C.toVillage(); S.V.sel=0; C.startRun(); window.__autoBattle(); if(S.SC==='cards') __pickCard(); window.__caveForce=true; S.R.caveReg={}; S.stCaveRoll(C.STAGES[0]); window.__caveForce=false; C.toMap(); return {n:document.querySelectorAll('.pb').length,off:!!S.R.caveOffer}; });
  await W(600); await A.pg.screenshot({path:SH+'07_map_cave.png'});
  await A.pg.evaluate(()=>__cg.runEvent('cave')); await W(300); await A.pg.screenshot({path:SH+'07b_cave_intro.png'});
  // 무기 해금 화면
  await A.pg.evaluate(()=>{ __cg.toVillage(); __st.showUnlock(['buffalo','gold'],'새 무기 해금!','동굴 숨은 상자 · 수배 전리품',()=>{}); }); await W(400); await A.pg.screenshot({path:SH+'09_weapon_unlock.png'});
  await A.br.close();
  // ---------- 5) 총포상 보관함 · 도감 ----------
  A=await fresh(()=>{ localStorage.clear(); });
  r=await A.pg.evaluate(()=>{ const S=__st, C=__cg, s=S.save.story; for(const id of ['shotgun','rifle','lasso','gold','storm']) S.stUnlock(id,'test'); C.toVillage(); const sl0=s.slots.slice();
    C.openBuilding('gunshop'); const inBtns=document.querySelectorAll('[data-in]').length; document.querySelector('[data-in]').click(); const full=/가득/.test(document.getElementById('ov').innerText);
    document.querySelector('[data-out="rifle"]').click(); document.querySelector('[data-in="gold"]').click(); const sl1=s.slots.slice();
    document.querySelector('[data-carry="'+sl1[sl1.length-1]+'"]').click(); const carry=s.carry; return {sl0,inBtns,full,sl1,carry}; });
  ok(r.sl0.length===3&&r.inBtns===2&&r.full,'보관함 3칸이 차면 창고 무기는 못 넣음 (안내)',r);
  ok(r.sl1.length===3&&!r.sl1.includes('rifle')&&r.sl1.includes('gold')&&r.carry===r.sl1[2],'빼기 → 넣기 → 들고 갈 무기 선택',r);
  await A.pg.evaluate(()=>__cg.openBuilding('gunshop')); await W(300); await A.pg.screenshot({path:SH+'10_armory.png'});
  r=await A.pg.evaluate(()=>{ document.getElementById('toCodex').click(); const t=document.getElementById('ov').innerText; return {cnt:/6\/43/.test(t),q:(t.match(/\?\?\?/g)||[]).length}; });
  ok(r.cnt&&r.q===37,'무기 도감: 6/43 · 모르는 무기 37개는 ???',r);
  await W(300); await A.pg.screenshot({path:SH+'11_codex.png'});
  // ---------- 6) 대전 무기 규칙 (혼자 + 봇) ----------
  r=await A.pg.evaluate(()=>{ const S=__st, T=__tm; __cg.showModes(); T.tmCreate(true); const chips=[...document.querySelectorAll('.tmWr')].map(b=>b.dataset.wr+(b.classList.contains('on')?'*':'')); const note=(document.getElementById('tmWrN')||{}).innerText;
    const res=S.tmWrResolve(); const lob=document.querySelector('.lob').getBoundingClientRect().bottom; return {chips,note,res,lob}; });
  ok(r.chips.join()==='base,mine*,all'&&r.res.wr==='base'&&r.res.fb===1&&/6개 미만/.test(r.note),'로비 무기 규칙 칩 (기본·내 해금·전체), 기본값 내 해금 · 해금 5개라 기본으로',r);
  ok(r.lob<=390,'무기 규칙 줄 추가 후에도 로비 390px 안',r.lob);
  await W(600); await A.pg.screenshot({path:SH+'12_versus_rule_lobby.png'});
  r=await A.pg.evaluate(()=>{ const S=__st, T=__tm; for(const id of ['silver','snipe','coach','whip']) S.stUnlock(id,'test'); T.showTmLobby(); const res=S.tmWrResolve(); return {res,note:(document.getElementById('tmWrN')||{}).innerText}; });
  ok(r.res.wr==='mine'&&r.res.wp.length===7&&/공통 해금 7개/.test(r.note),'특수·시대 해금 7개 → 내 해금 규칙 (기본 총은 세지 않음)',r);
  r=await A.pg.evaluate(async()=>{ const S=__st, T=__tm; window.__tmLimit=8; window.__noUfo=false; T.tmStartGame(); await new Promise(z=>setTimeout(z,300)); const TM=T.TM; const allow=new Set(S.stUnlockList()); const got=new Set(); for(let i=0;i<300;i++) got.add(__cg.rollSp(true)); const bad=[...got].filter(x=>!allow.has(x)); return {wr:TM.g.wr,n:TM.g.wp.length,got:[...got],bad,sc:T.SC}; });
  ok(r.sc==='tm'&&r.wr==='mine'&&r.bad.length===0&&r.got.length>=5,'경기: 상자 무기는 해금한 것만 (300번 뽑기)',r);
  r=await A.pg.evaluate(async()=>{ const S=__st, T=__tm; T.tmQuit(); __cg.showModes(); T.tmCreate(true); S.tmSetWr('all'); const on=(document.querySelector('.tmWr.on')||{}).dataset.wr; T.tmStartGame(); await new Promise(z=>setTimeout(z,300)); const got=new Set(); for(let i=0;i<600;i++) got.add(__cg.rollSp(true)); const era=[...got].filter(x=>__cg.SPG[x].era).length, al=[...got].filter(x=>__cg.SPG[x].alien).length; const w=__cg.supWeights(); T.tmQuit(); return {on,saved:S.save.tmWr,n:got.size,era,al,w}; });
  ok(r.on==='all'&&r.saved==='all'&&r.era>=10&&r.al>=3&&Object.values(r.w).every(v=>v===1),'전체 규칙: 상자에서 시대·외계 무기도 · 보급 시대 고르게 · 선택 저장',r);
  r=await A.pg.evaluate(async()=>{ const S=__st, T=__tm; __cg.showModes(); T.tmCreate(true); S.tmSetWr('base'); T.tmStartGame(); await new Promise(z=>setTimeout(z,300)); const got=new Set(); for(let i=0;i<300;i++) got.add(__cg.rollSp(true)); const r={wr:T.TM.g.wr,rule:S.curRule(),got:[...got].sort()}; T.tmQuit(); S.tmSetWr('mine'); return r; });
  ok(r.wr==='base'&&r.rule===null&&r.got.join()===['gat','gold','silver','snipe','steel','storm','twin'].join(),'기본 규칙: v13 그대로 (특수 총 7종)',r);
  ok(!A.errs.length,'콘솔 오류 0',A.errs.slice(0,5));
  await A.br.close();
  console.log('\n결과: '+pass+' 통과 / '+fail+' 실패'); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(2); });
