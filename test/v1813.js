// v18-13 1막 첫 사건: 컨셉 v2 화면(마을 HUD · 길 싸움 HUD · 보스 화면) · 넓은 보스 아레나(카메라 따라감)
// · 마을 문 밖 새 넓은 황야(a1w · 자유로운 길: 굽은 길 · 갈림길 · 막다른 길 · 고리) · 끝없는 무리 · 작은 사건 3곳 → 단서 → 보스
// · 처치 수 보급 상자 → 화려한 무기(개틀링 · 산탄 폭풍 · 연쇄 번개 · 로켓 다발) · 스크린샷(폰 844x390 + 데스크톱)
const L=require('./lib.js'), fs=require('fs');
const ROOT='/workspace/healngun-western-demo/v17/', SH=ROOT+'shots/v1813/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f&&f()===true) break; if(__st.SC!=='wild') break; __w.stepWild(0.025); } return __w.WD; };
window.__bs=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ if(f&&f()===true) break; __boss.step(0.025); } return __boss.TB; };
window.__cl=()=>{ let n=0; for(let i=0;i<6;i++){ const b=document.getElementById('bClose'); if(b){ b.click(); n++; } else break; } return n; };`;
const BAN=[String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)];
const NUM={};
async function run(vp,suf){
  const A=await L.launch({journey:true,story:true,act1:true,road:true,a1w:true,vp}); const pg=A.pg; let r; const errs=[];
  pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{ if(m.type()==='error'&&!/favicon|ERR_FILE|net::/.test(m.text())) errs.push(m.text()); }); pg.on('dialog',d=>d.accept());
  const boot=async()=>{ await pg.reload(); await W(900); await pg.evaluate(SIM); await pg.evaluate(()=>{ window.ovTxt=()=>document.getElementById('ov').innerText; window.__awLog=[]; window.__a1Log=[]; window.__tbLog=[]; }); };
  const shot=async(n,keep)=>{ if(!keep) await pg.evaluate(()=>{ if(__j.J) __j.J.toast=null; if(__w.WD) __w.WD.banner=null; }); await pg.evaluate(()=>{ if(__st.SC==='wild') __w.drawWild(performance.now()/1000); }); await W(380); await pg.screenshot({path:SH+n+suf+'.png'}); };
  if(suf==='_phone'){
    const src=fs.readFileSync(ROOT+'index.html','utf8'), aw=fs.readFileSync(ROOT+'src/paw.js','utf8');
    ok(/NET_V=13,/.test(src)&&/TM_V=17,/.test(src),'NET_V 13 · TM_V 17 그대로');
    ok(!BAN.some(w=>src.includes(w)||aw.includes(w)),'금지어 없음 (index.html · paw.js)');
    ok(!/#e8573f|#ff3b30|#d22\b|#c00\b|crimson|blood|kenney|red cross/i.test(aw),'새 황야 그림에 빨간색 · 피 · 외부 에셋 없음');
    ok(/pui\.js paw\.js pterr\.js/.test(fs.readFileSync(ROOT+'build.sh','utf8')),'build.sh 에 paw.js');
    ok(/CACHE='hng-v18-18'/.test(fs.readFileSync(ROOT+'sw.js','utf8')),'캐시 이름 hng-v18-18');
  }
  await pg.evaluate(()=>localStorage.clear()); await boot();
  // ---- 1) 마을 (컨셉 v2: 지역 판자 · 왼쪽 목표 판자 · 큰 의뢰 버튼 · 전투 없음)
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); __cl(); __j.save.j.tut.move=1; window.__freeze=true; const D=__ws(1.0); const B=__boss.btns(); return {map:D.map,en:D.en.length,st:__w.a1.st,btn:B}; });
  const q=r.btn.find(b=>b.id==='quest');
  ok(r.map==='town'&&r.en===0&&r.st===0,'먼지마을에서 시작 · 적 없음',r);
  ok(q&&q.r>=44&&!r.btn.some(b=>b.id==='dyn'),'마을: 큰 의뢰 버튼(폭탄 대신 · 컨셉 v2)',r.btn);
  await shot('01_town');
  // ---- 2) 마을 문 → 새 황야 a1w
  r=await pg.evaluate(()=>{ __w.tp(__w.TOWN_GATE.x-10,__w.TOWN_GATE.y); __ws(0.3); const D=__w.WD; return {map:D.map,x:Math.round(D.h.x),y:Math.round(D.h.y),obs:D.obs.L.length,deco:__w.awDeco().L.length,old:!!D.groups.length,M:__w.WMAPS.a1w}; });
  ok(r.map==='a1w'&&r.M.w>=4000&&r.M.h>=2600,'마을 문 → 예전 황야가 아닌 새 넓은 황야 a1w (4200×2800)',r);
  ok(r.obs>150&&r.deco>300&&!r.old,'사막 갈림길 그림체: 선인장 · 바위 · 바퀴 · 통 · 메사 장식이 많아요',r);
  // 길 모양: 굽은 길 · 갈림길 · 막다른 길 · 고리 (십자가 아님)
  r=await pg.evaluate(()=>{ const R=__w.AW_ROADS, M=__w.WMAPS.a1w; const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<40; const ends=[]; R.forEach((r,i)=>{ ends.push({i,p:r.p[0]}); ends.push({i,p:r.p[r.p.length-1]}); });
    const onOther=(e)=>R.some((r,j)=>j!==e.i&&r.p.some(p=>near(p,e.p)));
    const dead=ends.filter(e=>!onOther(e)&&e.p[0]>20&&e.p[0]<M.w-20).length;
    // 그래프 고리: 갈림 점(노드) 묶기
    const nodes=[]; const nid=p=>{ let k=nodes.findIndex(n=>near(n,p)); if(k<0){ nodes.push(p); k=nodes.length-1; } return k; };
    const par=[]; const f=x=>par[x]===x?x:(par[x]=f(par[x])); let cyc=0; const edges=[];
    for(const r of R){ const ids=r.p.map(nid).filter((v,i,a)=>i===0||v!==a[i-1]); for(let i=1;i<ids.length;i++) edges.push([ids[i-1],ids[i]]); }
    for(let i=0;i<nodes.length;i++) par[i]=i; for(const [a,b] of edges){ const x=f(a), y=f(b); if(x===y) cyc++; else par[x]=y; }
    const deg={}; for(const r of R){ for(const p of [r.p[0],r.p[r.p.length-1]]){ const k=nid(p); deg[k]=(deg[k]||0)+1; } } const forks=R.filter((r,i)=>R.some((q,j)=>j!==i&&q.p.slice(1,-1).some(p=>near(p,r.p[0])||near(p,r.p[r.p.length-1])))).length;
    const widths=[...new Set(R.map(r=>r.hw))].length; let bend=0; for(const r of R){ for(let i=1;i<r.p.length-1;i++){ const a=Math.atan2(r.p[i][1]-r.p[i-1][1],r.p[i][0]-r.p[i-1][0]), b=Math.atan2(r.p[i+1][1]-r.p[i][1],r.p[i+1][0]-r.p[i][0]); let d=Math.abs(b-a); if(d>Math.PI) d=6.283-d; if(d>0.25) bend++; } }
    return {roads:R.length,dead,cyc,forks,widths,bend}; });
  ok(r.roads>=8&&r.forks>=6,'길이 여러 갈래로 갈라져요 (길 '+r.roads+' · 갈림 '+r.forks+')',r);
  ok(r.dead>=3,'막다른 길 '+r.dead+'곳',r);
  ok(r.cyc>=2,'돌아오는 고리 길 '+r.cyc+'개',r);
  ok(r.widths>=6&&r.bend>=20,'길 폭이 다양하고 굽어 있어요 (십자가 아님)',r);
  // ---- 3) 0단계: 문 밖 무리 → 마을로
  r=await pg.evaluate(()=>{ const D=__w.WD; let mx=0; __ws(40,()=>{ D.h.hp=D.h.maxHp; mx=Math.max(mx,D.en.filter(e=>!e.dead).length); return __w.a1.st===1; }); return {st:__w.a1.st,mx,log:__awLog.map(e=>e[0]),tg:__w.wTarget().n}; });
  ok(r.st===1&&r.log.includes('amb')&&/먼지마을/.test(r.tg),'문 밖 무법자 무리 10명 → 1단계 · 화살표: 먼지마을 문',r);
  r=await pg.evaluate(()=>{ __w.tp(__w.AW_GATE.x+20,__w.AW_GATE.y); __ws(0.3); return __w.WD.map; });
  ok(r==='town','황야 문 → 먼지마을로 돌아가요',r);
  // 마을 단계는 1막 테스트(act1_188)가 봐요 → 4단계로
  r=await pg.evaluate(()=>{ const a=__w.a1; a.st=4; a.mouse=1; a.clue=[1,1,1]; __w.tp(__w.TOWN_GATE.x-10,__w.TOWN_GATE.y); __ws(0.3); const D=__w.WD; return {map:D.map,tg:__w.wTarget().n,info:__w.awMiniInfo()}; });
  ok(r.map==='a1w'&&/사건/.test(r.tg)&&r.info.inc.length===3&&r.info.inc.every(i=>!i.done),'4단계: 새 황야 · 미니맵에 사건 3곳 표시 · 화살표는 가까운 사건',r);
  // 갈림길 모습 (길 개관)
  await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; __w.tp(1150,1330); __ws(0.1); D.en=[]; }); await shot('02_wild_roads');
  // ---- 4) 무리: 끝없이 · 여러 종류 · 마물 대장 · 상한
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, R=__w.awR(); __w.tp(1700,1240); let mx=0; const kinds={}; let el=0; const k0=__w.awSv().kills; R.eN=30; let cr=0;
    __ws(30,()=>{ h.hp=h.maxHp; h.inv=1; const a=D.en.filter(e=>!e.dead); mx=Math.max(mx,a.length); for(const e of a){ if(e.rk) kinds[e.rk]=1; if(e.elite) el=1; } if(R.crate) cr=1; if(R.crate&&mx>=14&&el&&__w.awSv().kills-k0>=25) return true; });
    return {mx,cap:__w.awCap(),kinds:Object.keys(kinds),el,kills:__w.awSv().kills-k0,crate:cr&&!!R.crate,log:__awLog.filter(e=>e[0]==='crate')}; });
  ok(r.kills>=15&&r.mx>=8,'무리가 계속 몰려와요 (처치 '+r.kills+' · 최대 '+r.mx+')',r);
  ok(r.mx<=r.cap+4,'화면 위 무리 상한 '+r.cap+' 지켜요',r);
  ok(r.kinds.length>=4&&r.el,'여러 종류 무리 + 마물 대장',r);
  NUM['horde'+suf]=r;
  ok(r.crate&&r.log.length&&r.log[0][1]>=20,'처치 20 → 보급 상자가 떨어져요',r);
  await pg.evaluate(()=>{ const D=__w.WD, R=__w.awR(), c=R.crate; c.t=0.6; c.land=0; }); await shot('04_supply_crate_fall',true);
  await pg.evaluate(()=>{ const D=__w.WD, R=__w.awR(); R.crate.t=2; R.crate.land=1; D.en=D.en.slice(0,8); }); await shot('05_supply_crate');
  r=await pg.evaluate(()=>{ const D=__w.WD, R=__w.awR(), c=R.crate; __w.tp(c.x,c.y); __ws(0.1); return {pw:R.pw&&R.pw.k,t:R.pw&&R.pw.t,crate:!!R.crate,log:__awLog.filter(e=>e[0]==='open')}; });
  ok(r.pw==='gat'&&!r.crate&&r.t>10,'상자를 밟으면 화려한 무기 (첫 보급: 개틀링 · 시간제)',r);
  // ---- 5) 무기 4종: 눈에 띄게 다른 효과
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, R=__w.awR(), out={}; __w.tp(2000,1230); 
    const ring=()=>{ D.en=[]; D.sh=[]; for(let i=0;i<12;i++){ const a=i/12*6.28; const e=__w.rdFoe(['gob','gun','slime','brute'][i%4],h.x+Math.cos(a)*(150+i*6),h.y+Math.sin(a)*(90+i*4),{}); e.hp=e.max=5000; e.spd=0; } };
    for(const k of __w.AW_PW_ORD){ ring(); R.pw={k,t:18,cd:0,spin:0}; R.zap=[]; R.rk=[]; let sh=0, sg=0, zap=0, rk=0, boom=0, maxSh=0; const ringE=D.en.slice(); const hp0=ringE.reduce((s,e)=>s+e.hp,0);
      __ws(1.2,()=>{ h.hp=h.maxHp; h.inv=1; for(const s of D.sh){ if(s._c) continue; s._c=1; if(s.col==='gat') sh++; if(s.col==='sg') sg++; } maxSh=Math.max(maxSh,D.sh.length); zap=Math.max(zap,...R.zap.map(z=>z.pts.length),0); rk=Math.max(rk,R.rk.length); boom+=D.fx.filter(f=>f.k==='boom'&&f.t===0).length; for(const e of D.en){ e.x=e.x; } });
      out[k]={maxSh,sh,sg,zap,rk,boom,dmg:Math.round(hp0-ringE.reduce((s,e)=>s+Math.max(0,e.hp),0))}; }
    return out; });
  ok(r.gat.sh>=14&&r.gat.dmg>0,'개틀링: 총알 비 (금빛 줄기 여러 발)',r.gat);
  ok(r.sg.sg>=18&&r.sg.maxSh>=9&&r.sg.dmg>0,'산탄 폭풍: 한 번에 9줄기 부채꼴',r.sg);
  ok(r.chain.zap>=4&&r.chain.dmg>0,'연쇄 번개: 적 여러 마리를 줄줄이',r.chain);
  ok(r.rkt.rk>=2&&r.rkt.dmg>0,'로켓 다발: 따라가는 로켓 · 펑',r.rkt);
  for(const [k,n] of [['gat','06_power_gatling'],['sg','07_power_shotgun'],['chain','08_power_chain'],['rkt','09_power_rockets']]){
    await pg.evaluate((k)=>{ const D=__w.WD, h=D.h, R=__w.awR(); D.en=[]; D.sh=[]; R.zap=[]; R.rk=[]; for(let i=0;i<14;i++){ const a=i/14*6.28; const e=__w.rdFoe(['gob','gun','slime','boom','imp'][i%5],h.x+Math.cos(a)*(140+i*9),h.y+Math.sin(a)*(80+i*5),{}); e.hp=e.max=5000; e.spd=0; } R.pw={k,t:14,cd:0,spin:0}; __ws(k==='rkt'?0.5:0.35,()=>{ h.hp=h.maxHp; h.inv=0; }); },k);
    await shot(n); }
  r=await pg.evaluate(()=>{ const R=__w.awR(); R.pw.t=0.01; __ws(0.1); return {pw:R.pw}; });
  ok(!r.pw,'무기 시간이 끝나면 원래 총으로',r);
  // ---- 6) 사건 1: 멈춘 역마차 (지키기)
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.en=[]; const P=__w.AW_INC.wagon; __w.tp(P.x+60,P.y+90); let shotT=0; __ws(1.5,()=>{ h.hp=h.maxHp; h.inv=1; }); const R=__w.awR(); return {on:!!(R.inc.wagon&&R.inc.wagon.on),txt:__w.awTarget().n}; });
  ok(r.on,'멈춘 역마차에 다가가면 사건 시작 (지키기)',r);
  await pg.evaluate(()=>{ const D=__w.WD, h=D.h; __ws(5,()=>{ h.hp=h.maxHp; h.inv=1; }); }); await shot('03_incident_wagon');
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; __ws(90,()=>{ h.hp=h.maxHp; h.inv=1; return __w.awSv().inc.wagon>=2; }); const t=ovTxt(); const n=__cl(); const q=__w.awR().inc.wagon; return {done:__w.awSv().inc.wagon,t:t.slice(0,60),n,dead:__w.WD.dead,sc:__st.SC,q:q&&{k:q.kills,sp:q.spawned,f:q.foes.length,al:q.foes.filter(e=>!e.dead).length,pos:q.foes.filter(e=>!e.dead).map(e=>[Math.round(e.x),Math.round(e.y),e.rk,Math.round(e.hp)])},h:[Math.round(__w.WD.h.x),Math.round(__w.WD.h.y)],fc:__w.WD.h.fireCd,rl:__w.WD.h.reload,lock:!!__w.WD.lock,sh:__w.WD.sh.length,pw:__w.awR().pw,roll:__w.WD.h.roll,ov:document.getElementById('ov').className}; });
  ok(r.done===2&&/사건 해결/.test(r.t)&&r.n>=1,'역마차 지키기 끝 → 사건 해결 카드 · 단서 1/3',r);
  // ---- 7) 사건 2: 무법자 캠프 (정리 · 대장)
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.en=[]; const P=__w.AW_INC.camp; __w.tp(P.x,P.y+260); let el=0; __ws(110,()=>{ h.hp=h.maxHp; h.inv=1; const q=__w.awR().inc.camp; if(q&&q.foes.some(e=>e.elite)) el=1; if(q&&q.on&&D.h.y>P.y+120){ D.h.y-=4; } return __w.awSv().inc.camp>=2; }); const t=ovTxt(); __cl(); const q=__w.awR().inc.camp; return {done:__w.awSv().inc.camp,el,t:t.slice(0,60),gun:__w.a1.gun,rem:q&&q.foes.filter(e=>!e.dead).map(e=>[e.rk,Math.round(Math.hypot(e.x-h.x,e.y-h.y)),Math.round(e.hp),e.st,!!e.under,D.en.includes(e)]),h:[Math.round(h.x),Math.round(h.y)],dead:D.dead,ov:document.getElementById('ov').className}; });
  ok(r.done===2&&r.el&&/캠프/.test(r.t),'무법자 캠프 정리 (대장 포함) → 사건 해결',r);
  ok(r.gun===1,'캠프 상자: 더 좋은 총',r);
  // ---- 8) 사건 3: 흩어진 단서 3조각
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.en=[]; const P=__w.AW_INC.clue; __w.tp(P.x,P.y-200); __ws(0.5,()=>{ h.hp=h.maxHp; h.inv=1; }); const on=!!(__w.awR().inc.clue&&__w.awR().inc.clue.on); const got=[];
    for(const c of __w.AW_CLUES){ __w.tp(c[0],c[1]); __ws(0.3,()=>{ h.hp=h.maxHp; h.inv=1; }); got.push(__w.awSv().cl.filter(Boolean).length); }
    const t=ovTxt(); __cl(); return {on,got,done:__w.awSv().inc.clue,t:t.slice(0,80),st:__w.a1.st}; });
  ok(r.on&&r.got.join()==='1,2,3'&&r.done===2,'흩어진 단서 3조각을 모아요',r);
  ok(r.st===5&&/은신처/.test(r.t),'단서 3개 → 빈털터리 밥 은신처가 드러나요 (5단계)',r);
  r=await pg.evaluate(()=>({tg:__w.awTarget().n,info:__w.awMiniInfo(),open:__w.awSv()&&true}));
  ok(/밥/.test(r.tg)&&r.info.boss&&r.info.inc.every(i=>i.done),'미니맵: 사건 완료 표시 · 보스 별표 · 목표선은 은신처로',r);
  await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; __w.tp(3480,940); __ws(0.4,()=>{ D.h.hp=D.h.maxHp; }); }); await shot('10_boss_road_open');
  // ---- 9) 넓은 보스 아레나
  r=await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; __w.tp(__w.AW_BOSS.x,__w.AW_BOSS.y+170); __ws(0.3); const T=__boss.TB; return {sc:__st.SC,kind:T&&T.kind,wide:__boss.wide,Wv:__boss.W,cam:T&&JSON.parse(JSON.stringify(T.cam))}; });
  ok(r.sc==='boss'&&r.kind==='bob'&&r.wide&&r.wide.aw>=2*r.Wv-2&&r.wide.ah>=600,'은신처 → 넓은 보스 아레나 (가로 '+(r.wide&&r.wide.aw)+' · 화면 '+r.Wv+')',r);
  await pg.evaluate(()=>{ __bs(0.8); __boss.draw(); }); await W(300); await pg.screenshot({path:SH+'11_boss_wide'+suf+'.png'});
  r=await pg.evaluate(()=>{ const T=__boss.TB, h=T.h, A=__boss.wide; __bs(1.6,()=>{ h.hp=h.maxHp; h.inv=1; }); const c0=T.cam.x; h.x=A.aw*0.85; h.y=A.ah*0.8; __bs(1.5,()=>{ h.hp=h.maxHp; h.inv=1; }); const c1=JSON.parse(JSON.stringify(T.cam)); return {c0,c1,hx:h.x,hy:h.y,bx:T.b.x,aw:A.aw}; });
  ok(r.c1.x>r.c0+300&&r.c1.y>40,'카메라가 넓은 아레나 안에서 주인공을 따라가요',r);
  ok(r.hx>r.aw*0.7,'주인공이 넓은 바닥을 가로질러 움직여요',r);
  r=await pg.evaluate(()=>{ const T=__boss.TB, h=T.h; T.marks=[]; T.b.st='idle'; T.b.stT=999; __boss.pat('volley'); const n=T.marks.length; const rs=T.marks.map(m=>Math.round(m.r*__boss.PS(m.y))); __bs(0.3,()=>{ h.inv=1; }); return {n,rs,cam:T.cam}; });
  ok(r.n>=2&&Math.min(...r.rs)>=30,'예고 원이 휴대폰에서도 크게 보여요',r);
  await pg.evaluate(()=>{ __boss.draw(); }); await W(250); await pg.screenshot({path:SH+'12_boss_telegraph'+suf+'.png'});
  // 이기면 사건 끝
  r=await pg.evaluate(()=>new Promise(res=>{ const T=__boss.TB; __boss.setHp(0); for(let i=0;i<400;i++){ T.h.hp=T.h.maxHp; T.h.inv=1; __boss.step(0.025); if(document.getElementById('tbWin')) break; } const b=document.getElementById('bClose')||document.querySelector('#tbWin button'); if(b) b.click();
    setTimeout(()=>{ const D=__w.WD; const st=__w.a1.st, map=D&&D.map, sc=__st.SC; __ws(2.5); setTimeout(()=>res({st,map,sc,ov:ovTxt().slice(0,40),bob:__w.a1.bob}),60); },80); }));
  ok(r.sc==='wild'&&r.map==='a1w'&&r.st===6&&/밥을 붙잡았어요/.test(r.ov),'보스 승리 → 황야로 · 1막 첫 사건 해결 카드',r);
  ok(!errs.length,'콘솔 오류 없음',errs.slice(0,4));
  await A.br.close();
}
(async()=>{ await run({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},'_phone'); await run({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desk');
  fs.writeFileSync(ROOT+'test/out_v1813.json',JSON.stringify(NUM,null,1)); console.log('NUM',JSON.stringify(NUM));
  console.log('RESULT v1813: '+pass+' pass, '+fail+' fail'); process.exit(fail?1:0); })().catch(e=>{ console.log('ERR',e); process.exit(1); });
