// v18-6 군관 연이 (스토리 주인공) 테스트 — 잠김/해금 고르기 · 저장 · 대전/온라인 제외 · 편전/회피 걸음/포승줄(황야 + 수배 전투) · 시험 버튼 · 금지어/버전
const L=require('./lib.js'), H=require('./story_lib.js'), fs=require('fs');
const SH='/workspace/healngun-western-demo/v17/shots/yeoni186/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
const OVS=`window.ovShow=()=>document.getElementById('ov').classList.contains('show');`;
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f) f(); __w.stepWild(0.025); } return __w.WD; };`;
const BAN=[String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)];
async function run(vp,suf){
  const A=await L.launch({journey:true,story:true,vp}); const pg=A.pg; let r;
  const boot=async()=>{ await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(OVS); };
  await pg.evaluate(()=>localStorage.clear()); await boot();
  const shot=async n=>{ await pg.evaluate(()=>{ if(window.__j&&__j.J) __j.J.toast=null; if(__w.WD) __w.WD.banner=null; }); await W(350); await pg.screenshot({path:SH+n+suf+'.png'}); };
  // ---- 구조: 대전/온라인에 안 나와요
  r=await pg.evaluate(()=>({n:__ch.CH_LIST.length,has:__ch.CH_LIST.some(c=>c.id==='yeoni'),ok:__ch.chOk('yeoni'),draw:__ch.HC.has('yeoni'),chars:__ch.HC.CHARS.some(c=>c.id==='yeoni'),rnd:Array.from({length:60},()=>__ch.chRand()).includes('yeoni'),by:__ch.chById('yeoni').short,btn:(__cg.showModes(),!!document.getElementById('mYn'))}));
  ok(r.n===11&&!r.has&&r.ok==='hero'&&!r.chars&&!r.rnd&&r.draw&&r.by==='연이','연이는 CH_LIST/CHARS 밖 · chOk 가 거절(대전 · 온라인에 못 들어가요) · 그림은 있어요',r);
  ok(r.btn,'시작 화면에 [연이 시험] 버튼',r.btn);
  const src=fs.readFileSync('/workspace/healngun-western-demo/v17/index.html','utf8');
  ok(/NET_V=13,/.test(src)&&/TM_V=17,/.test(src),'NET_V 13 · TM_V 17 그대로');
  ok(!BAN.some(w=>src.includes(w)),'금지어 없음');
  // ---- 잠긴 고르기
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b) b.click(); window.__freeze=true; const j=__j.save.j; j.onb={skip:1}; j.tut.move=1; j.pend=[]; j.ctl.roll=true; j.ctl.dyn=true; __j.jHeroPick(); const t=document.getElementById('ov').innerText; return {t:t.slice(0,300),lock:!!document.getElementById('jhYeoniLock'),btn:!!document.getElementById('jhYeoni'),yn:__w.jYeoni(),hc:__j.jHeroCh?1:0}; });
  ok(r.lock&&!r.btn&&/구미호를 잡으면 해금/.test(r.t)&&/\?\?\?/.test(r.t)&&!r.yn,'고르기: 잠긴 연이 = 실루엣 + "구미호를 잡으면 해금"',r.t);
  await shot('01_pick_locked');
  r=await pg.evaluate(()=>{ __w.yeoniSet(true); return {sy:__j.save.sy||'',yn:__w.jYeoni()}; });
  ok(r.sy===''&&!r.yn,'잠겨 있으면 고를 수 없어요 (저장도 안 돼요)',r);
  // ---- 해금 뒤
  r=await pg.evaluate(()=>{ document.getElementById('bClose').click(); __j.save.w.jo.comp=1; __j.jHeroPick(); const b=document.getElementById('jhYeoni'); const ok1=!!b; const lock=!!document.getElementById('jhYeoniLock'); return {ok1,lock}; });
  ok(r.ok1&&!r.lock,'구미호를 잡으면(해금 flag) 연이 카드가 열려요',r);
  await shot('02_pick_unlocked');
  r=await pg.evaluate(()=>{ document.getElementById('jhYeoni').click(); const ch=__j.jHeroCh(); const info=!!document.getElementById('jhYeoniInfo'); const sy=__j.save.sy; const lab=__w.ctBtns?0:0; return {ch,info,sy,on:!!document.querySelector('#jhYeoni.on'),yn:__w.jYeoni()}; });
  ok(r.ch==='yeoni'&&r.sy==='yeoni'&&r.on&&r.info&&r.yn,'연이를 고르면 주인공이 바뀌고 · 설명이 나와요 · 선택 저장',r);
  await shot('03_pick_selected');
  r=await pg.evaluate(()=>{ const k=document.querySelector('[data-jh="hero"]'); k.click(); return {ch:__j.jHeroCh(),sy:__j.save.sy||'',my:__ch.myCh()}; });
  ok(r.ch==='hero'&&r.sy===''&&r.my==='hero','판초 카드를 누르면 다시 판초 (기본 주인공)',r);
  r=await pg.evaluate(()=>{ document.getElementById('jhYeoni').click(); return {ch:__j.jHeroCh(),my:__ch.myCh(),vs:__ch.chOk(__j.save.sy)}; });
  ok(r.ch==='yeoni'&&r.my==='hero'&&r.vs==='hero','연이를 골라도 대전용 캐릭터(myCh)는 판초 그대로',r);
  // ---- 새로 열어도 저장
  await boot();
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b) b.click(); return {sy:__j.save.sy,comp:__j.save.w.jo.comp,ch:__j.jHeroCh()}; });
  ok(r.sy==='yeoni'&&r.comp===1&&r.ch==='yeoni','새로 열어도 연이 선택과 해금이 그대로',r);
  // ---- 황야 키트
  await pg.evaluate(()=>{ window.__freeze=true; const j=__j.save.j; j.onb={skip:1}; j.tut.move=1; j.pend=[]; j.ctl.roll=true; j.ctl.dyn=true; const b=document.getElementById('bClose'); if(b) b.click(); });
  const mk=`window.__foe=(x,y,o)=>{ const D=__w.WD; D.groups.forEach(g=>{ g.on=false; g.resp=999; }); D.en=D.en.filter(e=>false); const e=Object.assign({g:-1,x,y,hx:x,hy:y,hp:9999,max:9999,r:15,col:'#c8a070',reg:0,lead:false,spd:90,fire:99,agg:true,hit:0,face:1,wt:2,wx:x,wy:y,ph:0},o||{}); D.en.push(e); return e; };`;
  await pg.evaluate(mk);
  const kit=async yn=>pg.evaluate((yn)=>{ __j.save.sy=yn?'yeoni':''; const D=__w.WD, h=D.h; D.esh=[]; D.sh=[]; __w.tp(1500,1500); __ws(0.1); const e=__foe(h.x+170,h.y,{spd:0,fire:99}); h.hp=h.maxHp=99; h.mag=99; D.shots=0; let ar=false; __ws(4.0,()=>{ h.hp=99; e.hp=9999; if(D.sh.some(s=>s.ar)||(D.lastShot&&D.lastShot.ar)) ar=true; }); const shots=D.shots, dmg=(D.sh[0]||{}).dmg; const gs=__w.yeoniG; return {shots,ar,dmg}; },yn);
  const a=await kit(false), b=await kit(true);
  ok(b.shots>=a.shots*1.1&&b.ar&&!a.ar,'편전: 4초에 판초보다 10%+ 더 빨리 쏴요 · 화살 모양 탄',{pon:a,yeoni:b});
  r=await pg.evaluate(()=>{ const g0=__w.wGun?0:0; const G={rate:3,dmg:10,spread:0.04,range:320,spd:540}; const y=__w.yeoniG(G); return {rate:y.rate/G.rate,dmg:y.dmg/G.dmg,spread:y.spread/G.spread,power:(y.rate*y.dmg)/(G.rate*G.dmg)}; });
  ok(r.rate===1.25&&r.dmg>0.8&&r.dmg<0.9&&r.spread<0.6&&r.power>0.95&&r.power<1.12,'편전 힘은 판초와 비슷 (속도 ×1.25 · 한 발 ×0.84 · 퍼짐 ×0.55 → 합계 ×1.05)',r);
  const roll=async yn=>pg.evaluate((yn)=>{ __j.save.sy=yn?'yeoni':''; const D=__w.WD, h=D.h; D.en=[]; D.esh=[]; __w.tp(1500,1500); __ws(0.1); h.rollCd=0; h.roll=0; const x0=h.x; window.__touchMove&&0; __w.wRoll(); const cd=h.rollCd, mx=h.rollMax, sp=h.rsp, inv=h.inv; __ws(0.6); return {cd:+cd.toFixed(2),mx,sp,inv:+inv.toFixed(2),dist:Math.round(Math.hypot(h.x-x0,0))}; },yn);
  const ra=await roll(false), rb=await roll(true);
  ok(rb.mx<ra.mx&&rb.cd<ra.cd&&rb.sp>ra.sp&&rb.inv>=0.3&&rb.dist>=60&&rb.dist<=ra.dist*1.05,'회피 걸음: 더 짧고(0.22초) 더 자주(쿨 0.62) · 무적은 그대로 · 거리 비슷',{pon:ra,yeoni:rb});
  r=await pg.evaluate(()=>{ __j.save.sy='yeoni'; const bs=__w.ctBtns? 0:0; return 0; });
  r=await pg.evaluate(()=>({lab:(typeof __j.ctBtns==='function'?__j.ctBtns():[]).map(b=>b.txt)}));
  ok(r.lab.includes('포승줄')&&!r.lab.includes('폭탄'),'버튼 이름: 폭탄 → 포승줄 (3버튼 그대로)',r);
  // 포승줄: 묶으면 안 움직이고, +20% 피해
  r=await pg.evaluate(()=>{ __j.save.sy='yeoni'; const D=__w.WD, h=D.h; D.esh=[]; D.sh=[]; __w.tp(1500,1500); __ws(0.1); h.dynCd=0; h.hp=h.maxHp=99; const e=__foe(h.x+170,h.y,{spd:120,fire:99,hp:500}); const e2=__foe(h.x+170,h.y,{spd:120,fire:99,hp:500}); 
    const far=D.en[D.en.length-1]; D.en.length=0; const A=Object.assign({},far,{x:h.x+170,y:h.y,hx:h.x+170,hy:h.y,hp:500}); const Bf=Object.assign({},far,{x:h.x+170,y:h.y+260,hx:h.x+170,hy:h.y+260,hp:500}); D.en.push(A,Bf);
    __w.yeoniWThrow(A.x,A.y); const cd=h.dynCd; __ws(0.6,()=>{ h.hp=99; }); const sn=A.snare, x1=A.x, y1=A.y, bx=Bf.x; __ws(1.0,()=>{ h.hp=99; }); const moved=Math.hypot(A.x-x1,A.y-y1);
    A.hp=500; A.snare=2; D.sh.push({x:A.x,y:A.y,vx:0,vy:0,life:1,dmg:10,pierce:0}); __ws(0.03); const dA=500-A.hp; Bf.hp=500; D.sh.push({x:Bf.x,y:Bf.y,vx:0,vy:0,life:1,dmg:10,pierce:0}); __ws(0.03); const dB=500-Bf.hp;
    return {cd:+cd.toFixed(1),sn:+(sn||0).toFixed(2),moved:+moved.toFixed(1),dA,dB,fx:D.fx.length}; });
  ok(r.cd>=4.8&&r.cd<=5.3&&r.sn>1.5&&r.moved<1,'포승줄(황야): 쿨 5.2초 · 맞은 적은 약 2.6초 꼼짝 못 해요',r);
  ok(Math.abs(r.dA-12)<0.8&&Math.abs(r.dB-10)<0.8,'묶인 적은 피해 +20% (10 → 12)',r);
  await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.en=[]; D.esh=[]; __w.tp(1500,1500); __ws(0.1); const e=__foe(h.x+150,h.y-10,{spd:0,hp:9999}); h.dynCd=0; __w.yeoniWThrow(e.x,e.y); __ws(0.5,()=>{ h.hp=99; e.hp=9999; }); window.__sn=e; });
  await shot('05_snare_wild');
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.en=[]; D.esh=[]; __w.tp(1500,1500); __ws(0.1); const e=__foe(h.x+170,h.y,{spd:100,boss:true,r:30,hp:9999}); const ex=e.x; h.dynCd=0; __w.yeoniWThrow(e.x,e.y); __ws(0.6,()=>{ h.hp=99; e.hp=9999; }); const s0=e.x; __ws(1.2,()=>{ h.hp=99; e.hp=9999; }); const d1=Math.abs(e.x-s0); e.snare=0; const s1=e.x; __ws(1.2,()=>{ h.hp=99; e.hp=9999; }); const d2=Math.abs(e.x-s1); return {d1:Math.round(d1),d2:Math.round(d2),r:+(d1/(d2||1)).toFixed(2)}; });
  ok(r.d2>10?r.r<0.7:true,'큰 적(두목)은 묶는 대신 느려져요 (약 45% 속도)',r);
  // 전투 장면 그림: 연이가 걷고 쏘는 모습
  await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.en=[]; D.esh=[]; D.sh=[]; D.fx=[]; __w.tp(1500,1500); __ws(0.2); const e=__foe(h.x+190,h.y-30,{spd:0,hp:99999,col:'#c8a070'}); const e2=__foe(h.x+260,h.y+50,{spd:0,hp:99999}); D.en.push(Object.assign({},e2)); window.__e2=e; __ws(0.45,()=>{ h.hp=99; D.en.forEach(q=>q.hp=99999); }); });
  await shot('04_combat_arrows');
  await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.en=[]; D.sh=[]; D.fx=[]; const e=__foe(h.x+150,h.y-10,{spd:0,hp:9999}); const e2=Object.assign({},e,{x:h.x+215,y:h.y+40,hx:h.x+215,hy:h.y+40,hp:9999}); D.en.push(e2); h.dynCd=0; __w.yeoniWThrow(e.x,e.y); __ws(0.62,()=>{ h.hp=99; }); });
  await shot('06_snare_ring');
  // ---- 전투(수배): 같은 키트
  await boot();
  r=await pg.evaluate(()=>{ __j.save.sy='yeoni'; __j.save.w=__j.save.w||{}; const c=__cg; __j.jGo(0,true); for(let i=0;i<40;i++) c.step(0.025); const B=__st.B; return {sc:__st.SC,yn:__w.jYeoni(),hasB:!!B}; });
  ok(r.hasB,'수배 전투가 시작돼요',r);
  r=await pg.evaluate(()=>{ const c=__cg, B=__st.B, h=B.hero; const e=B.enemies[0]; if(e){ e.x=h.x+120; e.y=h.y; e.hp=e.maxHp=9999; } let n=0, ar=0; for(let i=0;i<80;i++){ h.inv=1; if(e){ e.hp=9999; e.x=h.x+120; e.y=h.y; e.stun=0; } c.step(0.025); ar=Math.max(ar,B.bullets.filter(b=>b.yn).length); } h.rollCd=0; h.roll=0; c.doRoll(); const rm=h.rollMax, rcd=h.rollCd; return {ar,rm:+rm.toFixed(3),rcd:+rcd.toFixed(2)}; });
  ok(r.ar>0&&r.rm<0.25&&r.rcd<=1.3,'전투: 화살 탄 · 구르기 짧게(0.22초) · 쿨 -30%',r);
  r=await pg.evaluate(()=>{ const c=__cg, B=__st.B, h=B.hero; const e=B.enemies.find(q=>!q.boss&&!q.dead)||B.enemies[0]; if(!e) return {none:1}; e.x=h.x+130; e.y=h.y; e.hp=e.maxHp=9999; e.stun=0; h.dynCd=0; c.doDyn(e.x,e.y); const cd=h.dynCd; for(let i=0;i<30;i++){ h.inv=1; c.step(0.025); } const sn=e.snU>B.t, stun=e.stun>0; const x1=e.x; for(let i=0;i<20;i++){ h.inv=1; e.hp=9999; c.step(0.025); } return {cd:+cd.toFixed(1),sn,stun,moved:+Math.abs(e.x-x1).toFixed(1)}; });
  ok(r.cd>=4.5&&r.cd<=5.6&&r.sn&&r.moved<8,'전투: 포승줄로 묶으면 꼼짝 못 해요 (쿨 약 5초)',r);
  await shot('07_snare_battle');
  // ---- 시험 버튼
  await pg.evaluate(()=>localStorage.clear()); await boot();
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mYn').click(); return 0; }); await W(900);
  r=await pg.evaluate(()=>({sc:__st.SC,sy:__j.save.sy,comp:__j.save.w&&__j.save.w.jo.comp,yn:__w.jYeoni(),map:__w.WD&&__w.WD.map,lab:__j.ctBtns().map(b=>b.txt)}));
  ok(r.sc==='wild'&&r.sy==='yeoni'&&r.comp===1&&r.yn&&r.lab.includes('포승줄'),'[연이 시험]: 해금 + 연이로 황야 시작 (저장)',r);
  await pg.evaluate(()=>{ window.__freeze=true; const D=__w.WD; D.groups.forEach(g=>{ g.on=false; g.resp=999; }); __ws(0.3); });
  await shot('08_yeoni_test_start');
  // ---- v18-7: 황야 일시정지에서 주인공 바꾸기 (연이↔판초) · 화면이 멈추지 않아요
  const SH7='/workspace/healngun-western-demo/v17/shots/yeoni187/';
  require('fs').mkdirSync(SH7,{recursive:true});
  const shot7=async n=>{ await pg.evaluate(()=>{ if(window.__j&&__j.J) __j.J.toast=null; if(__w.WD) __w.WD.banner=null; }); await W(350); await pg.screenshot({path:SH7+n+suf+'.png'}); };
  const midSwap=async (to)=>{
    return pg.evaluate((to)=>{
      const D=__w.WD; D.groups.forEach(g=>{ g.on=false; g.resp=999; }); D.en=[]; D.esh=[]; D.sh=[];
      window.__freeze=true;
      if(!document.getElementById('ov').classList.contains('show')) __cg.togglePause();
      document.getElementById('wHero').click();
      if(to==='yeoni') document.getElementById('jhYeoni').click();
      else document.querySelector('[data-jh="hero"]').click();
      const picked={ch:__j.jHeroCh(), ovOn:document.getElementById('ov').classList.contains('show'), pauseTxt:document.getElementById('pauseB').textContent};
      document.getElementById('bClose').click();
      return {picked, paused:__cg.paused, ov:document.getElementById('ov').classList.contains('show'), pauseTxt:document.getElementById('pauseB').textContent, ch:__j.jHeroCh(), lab:__j.ctBtns().map(b=>b.txt), t0:D.t, sc:__st.SC};
    },to);
  };
  const framesAdvance=async ()=>{
    const t0=await pg.evaluate(()=>{ window.__freeze=false; return __w.WD.t; });
    await W(400);
    return pg.evaluate((t0)=>{ const t1=__w.WD.t; window.__freeze=true; return {t0,t1,dt:+(t1-t0).toFixed(3),paused:__cg.paused}; },t0);
  };
  // 연이 → 판초
  r=await midSwap('hero');
  ok(r.picked.ovOn&&r.ch==='hero'&&r.paused===false&&r.ov===false&&r.pauseTxt==='II'&&r.sc==='wild','황야: 연이→판초 후 오버레이가 닫히고 일시정지가 풀려요',r);
  ok(r.lab.includes('폭탄')&&!r.lab.includes('포승줄'),'황야: 판초로 바꾸면 버튼이 폭탄으로 바뀌어요',r.lab);
  await shot7('01_after_swap_pancho');
  r=await framesAdvance();
  ok(r.dt>0.1&&!r.paused,'황야: 연이→판초 뒤 프레임이 진행돼요 (화면이 안 멈춰요)',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; h.roll=0; h.rollCd=0; h.dynCd=0; h.reload=0; h.fireCd=0; h.mag=99; D.sh=[]; D.dyn=[];
    __w.wRoll(); const roll={mx:h.rollMax,cd:+h.rollCd.toFixed(2)};
    const e={g:-1,x:h.x+160,y:h.y,hx:h.x+160,hy:h.y,hp:9999,max:9999,r:15,col:'#c8a070',reg:0,lead:false,spd:0,fire:99,agg:true,hit:0,face:1,wt:2,wx:h.x,wy:h.y,ph:0};
    D.en=[e]; __ws(0.6,()=>{ h.hp=h.maxHp; e.hp=9999; });
    const shots=D.shots, ar=D.sh.some(s=>s.ar);
    h.dynCd=0; __w.wDyn(e.x,e.y); const rope=!!(D.dyn[0]&&D.dyn[0].rope);
    return {roll,ar,rope,lab:__j.ctBtns().map(b=>b.txt)}; });
  ok(r.roll.mx>=0.28&&r.roll.cd>=0.8&&!r.ar&&!r.rope,'황야: 판초 키트(보통 구르기 · 총탄 · 폭탄)가 바로 동작해요',r);
  // 판초 → 연이
  r=await midSwap('yeoni');
  ok(r.ch==='yeoni'&&r.paused===false&&r.ov===false&&r.pauseTxt==='II','황야: 판초→연이 후 일시정지가 풀려요',r);
  ok(r.lab.includes('포승줄')&&!r.lab.includes('폭탄'),'황야: 연이로 바꾸면 버튼이 포승줄로 바뀌어요',r.lab);
  await shot7('02_after_swap_yeoni');
  r=await framesAdvance();
  ok(r.dt>0.1&&!r.paused,'황야: 판초→연이 뒤 프레임이 진행돼요',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.groups.forEach(g=>{ g.on=false; g.resp=999; });
    __w.tp(1500,1500); h.roll=0; h.rollCd=0; h.dynCd=0; h.reload=0; h.fireCd=0; h.mag=99; D.sh=[]; D.dyn=[]; D.fx=[]; D.en=[]; D.esh=[];
    __w.wRoll(); const roll={mx:h.rollMax,cd:+h.rollCd.toFixed(2)};
    h.roll=0; h.rollCd=0; // 구르기 값은 확인만, 사격 체크는 멈춘 뒤
    const e={g:-1,x:h.x+160,y:h.y,hx:h.x+160,hy:h.y,hp:9999,max:9999,r:15,col:'#c8a070',reg:0,lead:false,spd:0,fire:99,agg:true,hit:0,face:1,wt:2,wx:h.x,wy:h.y,ph:0};
    D.en=[e]; D.shots=0; let ar=false; __ws(1.2,()=>{ h.hp=h.maxHp; e.hp=9999; if(D.sh.some(s=>s.ar)||(D.lastShot&&D.lastShot.ar)) ar=true; });
    h.dynCd=0; __w.yeoniWThrow(e.x,e.y); __ws(0.55,()=>{ h.hp=h.maxHp; e.hp=9999; });
    return {roll,ar,sn:e.snare>0,shots:D.shots,lab:__j.ctBtns().map(b=>b.txt)}; });
  ok(r.roll.mx<=0.23&&r.roll.cd<=0.7&&r.ar&&r.sn,'황야: 연이 키트(회피 걸음 · 편전 화살 · 포승줄)가 바로 동작해요',r);
  // 길 지도 [주인공] 경로도 멈추지 않아요
  r=await pg.evaluate(()=>{ window.__freeze=true; const c=document.getElementById('bClose'); if(c) c.click();
    window.__jMap=true; __j.toJourney();
    const heroBtn=document.getElementById('hero'); if(heroBtn) heroBtn.click(); else __j.jHeroPick();
    document.querySelector('[data-jh="hero"]').click();
    document.getElementById('bClose').click();
    const a={sc:__st.SC,ch:__j.jHeroCh(),ov:document.getElementById('ov').classList.contains('show'),paused:__cg.paused};
    const heroBtn2=document.getElementById('hero'); if(heroBtn2) heroBtn2.click(); else __j.jHeroPick();
    document.getElementById('jhYeoni').click(); document.getElementById('bClose').click();
    const b={sc:__st.SC,ch:__j.jHeroCh(),ov:document.getElementById('ov').classList.contains('show'),paused:__cg.paused};
    window.__jMap=false; return {a,b}; });
  ok(r.a.sc==='journey'&&r.a.ch==='hero'&&!r.a.ov&&!r.a.paused&&r.b.sc==='journey'&&r.b.ch==='yeoni'&&!r.b.ov&&!r.b.paused,'길 지도 [주인공]: 양쪽 모두 닫히고 지도가 그대로예요',r);

  // ---- 대전은 판초 그대로 (연이가 새지 않아요)
  r=await pg.evaluate(()=>{ const m=__ch.chApply({hpMax:10,hp:10,spd:100,rollMax:0.28,rollCdMax:1,dynMax:8},__j.save.sy); return {ch:m.ch}; });
  ok(r.ch==='hero','대전 쪽 chApply 에 연이를 넣어도 판초로 떨어져요',r);
  ok(A.errs.length===0,'콘솔 오류 없음',A.errs.slice(0,4));
  await A.br.close(); }
(async()=>{ await run({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},'_phone'); await run({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desktop'); console.log('RESULT',pass,'pass',fail,'fail'); process.exit(fail?1:0); })();
