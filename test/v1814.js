// v18-14 2막 「붉은 협곡 금고 털이」: 1막과 같은 공식 (paw.js 지역 설정 엔진 · AW_CFG.a2w)
// · 1막 끝 → 마을 문 → 새 넓은 황야 붉은 협곡(a2w · 다른 길 · 다른 색 · 다른 소품) · 호킨스 은행 매복 → 증언
// · 끝없는 무리(1막보다 조금 어려움 · 상한) · 보급 상자 → 화려한 무기(새 별빛 고리 포함)
// · 사건 3곳(다리 통행소 무리 3번 · 푸른 불 쉼터 버티기 · 여우불 발자국 따라가기) → 단서 → 결계 → 넓은 보스 아레나 구미호
const L=require('./lib.js'), fs=require('fs');
const ROOT='/workspace/healngun-western-demo/v17/', SH=ROOT+'shots/v1814/'; fs.mkdirSync(SH,{recursive:true});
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
  const boot=async()=>{ await pg.reload(); await W(900); await pg.evaluate(SIM); await pg.evaluate(()=>{ window.ovTxt=()=>document.getElementById('ov').innerText; window.__awLog=[]; window.__a1Log=[]; window.__a2Log=[]; window.__tbLog=[]; window.__wLog=[]; }); };
  const shot=async(n,keep)=>{ if(!keep) await pg.evaluate(()=>{ if(__j.J) __j.J.toast=null; if(__w.WD) __w.WD.banner=null; }); await pg.evaluate(()=>{ if(__st.SC==='wild') __w.drawWild(performance.now()/1000); }); await W(380); await pg.screenshot({path:SH+n+suf+'.png'}); };
  if(suf==='_phone'){
    const src=fs.readFileSync(ROOT+'index.html','utf8'), a2=fs.readFileSync(ROOT+'src/pa2.js','utf8'), aw=fs.readFileSync(ROOT+'src/paw.js','utf8');
    ok(/NET_V=13,/.test(src)&&/TM_V=17,/.test(src),'NET_V 13 · TM_V 17 그대로');
    ok(!BAN.some(w=>src.includes(w)||a2.includes(w)||aw.includes(w)),'금지어 없음 (index.html · pa2.js · paw.js)');
    ok(!/#e8573f|#ff3b30|#d22\b|#c00\b|crimson|blood|kenney|red cross|2차 대전/i.test(a2),'붉은 협곡 그림에 빨간 경고색 · 피 · 외부 에셋 · 실제 전쟁 이름 없음');
    ok(/pact1\.js pa2\.js pa3\.js pbrawl\.js p7\.js/.test(fs.readFileSync(ROOT+'build.sh','utf8')),'build.sh 에 pa2.js');
    ok(/CACHE='hng-v18-21'/.test(fs.readFileSync(ROOT+'sw.js','utf8')),'캐시 이름 hng-v18-21');
    ok(/AW_CFG\.a2w=/.test(a2)&&!/function awStep|function awHordeStep|function awChunk/.test(a2),'2막은 같은 엔진(paw.js)을 설정으로 써요 · 복사 없음');
  }
  await pg.evaluate(()=>localStorage.clear()); await boot();
  // ---- 1) 1막 해결 뒤 마을: 2막 의뢰가 열려요
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); __cl(); const S=__j.save; S.j.tut.move=1; S.a1={done:1,board:1,st:7,clue:[1,1,1],log:{board:1},v:1,bob:1,paid:1}; S.j.caught=Object.assign(S.j.caught||{},{0:1,1:1}); window.__freeze=true; __w.persist&&__w.persist(); const D=__ws(1.0); return {map:D.map,want:__w.a2Want(),tg:__w.wTarget().n,wm:__w.wmObjText(),u:__w.wmU()}; });
  ok(r.map==='town'&&r.want&&/붉은 협곡/.test(r.tg),'1막 해결 → 먼지마을 · 2막 「붉은 협곡 금고 털이」 · 화살표: 마을 문 → 붉은 협곡',r);
  ok(/붉은 협곡/.test(r.wm.t+r.wm.s),'세계 지도 목표: 2막 붉은 협곡',r.wm);
  await shot('01_case2_town');
  // ---- 2) 마을 문 → 새 황야 a2w (1막 황야와 다른 길 · 다른 색 · 다른 소품)
  r=await pg.evaluate(()=>{ __w.tp(__w.TOWN_GATE.x-10,__w.TOWN_GATE.y); __ws(0.3); const D=__w.WD, C=__w.AW_CFG; const dk={}; for(const o of __w.awDeco('a2w').L) dk[o.k]=(dk[o.k]||0)+1; const ok2={}; for(const o of D.obs.L) ok2[o.k]=(ok2[o.k]||0)+1;
    return {map:D.map,M:__w.WMAPS.a2w,obs:D.obs.L.length,deco:__w.awDeco('a2w').L.length,dk,ok2,base:[C.a1w.pal.base,C.a2w.pal.base],name:__w.joMapName?__w.joMapName('a2w',D.h.x,D.h.y):'',ph:C.a2w.ph()}; });
  ok(r.map==='a2w'&&r.M.w>=4400&&r.M.h>=2900&&r.ph==='wit','마을 문 → 새 넓은 황야 붉은 협곡 a2w (4600×3000)',r);
  ok(r.obs>150&&r.deco>300&&r.dk.hoodoo>10&&r.dk.rmesa>5&&(r.dk.arch|0)>0&&r.ok2.rboul>10&&r.base[0]!==r.base[1],'붉은 협곡 그림체: 첨탑 바위 · 메사 · 돌 아치 · 향나무 · 용설란 · 다른 땅색',r);
  r=await pg.evaluate(()=>{ const R=__w.A2_ROADS, R1=__w.AW_ROADS, M=__w.WMAPS.a2w; const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<40; const ends=[]; R.forEach((r,i)=>{ ends.push({i,p:r.p[0]}); ends.push({i,p:r.p[r.p.length-1]}); });
    const onOther=(e)=>R.some((r,j)=>j!==e.i&&r.p.some(p=>near(p,e.p)));
    const dead=ends.filter(e=>!onOther(e)&&e.p[0]>20&&e.p[0]<M.w-20).length;
    const nodes=[]; const nid=p=>{ let k=nodes.findIndex(n=>near(n,p)); if(k<0){ nodes.push(p); k=nodes.length-1; } return k; };
    const par=[]; const f=x=>par[x]===x?x:(par[x]=f(par[x])); let cyc=0; const edges=[];
    for(const r of R){ const ids=r.p.map(nid).filter((v,i,a)=>i===0||v!==a[i-1]); for(let i=1;i<ids.length;i++) edges.push([ids[i-1],ids[i]]); }
    for(let i=0;i<nodes.length;i++) par[i]=i; for(const [a,b] of edges){ const x=f(a), y=f(b); if(x===y) cyc++; else par[x]=y; }
    const forks=R.filter((r,i)=>R.some((q,j)=>j!==i&&q.p.slice(1,-1).some(p=>near(p,r.p[0])||near(p,r.p[r.p.length-1])))).length;
    const widths=[...new Set(R.map(r=>r.hw))].length; let bend=0; for(const r of R){ for(let i=1;i<r.p.length-1;i++){ const a=Math.atan2(r.p[i][1]-r.p[i-1][1],r.p[i][0]-r.p[i-1][0]), b=Math.atan2(r.p[i+1][1]-r.p[i][1],r.p[i+1][0]-r.p[i][0]); let d=Math.abs(b-a); if(d>Math.PI) d=6.283-d; if(d>0.25) bend++; } }
    const same=R.reduce((s,r)=>s+r.p.filter(p=>R1.some(q=>q.p.some(z=>near(z,p)))).length,0), all=R.reduce((s,r)=>s+r.p.length,0);
    return {roads:R.length,dead,cyc,forks,widths,bend,bed:R.filter(r=>r.bed).length,maxW:Math.max(...R.map(r=>r.hw)),same,all}; });
  ok(r.roads>=10&&r.forks>=8,'길이 여러 갈래 (길 '+r.roads+' · 갈림 '+r.forks+')',r);
  ok(r.dead>=3&&r.cyc>=2,'막다른 길 '+r.dead+'곳 · 고리 '+r.cyc+'개',r);
  ok(r.widths>=8&&r.bend>=25&&r.bed>=1&&r.maxW>=80,'폭이 다양 · 굽은 길 · 넓은 마른 강바닥',r);
  ok(r.same/r.all<0.2,'1막 황야와 다른 길 모양 (겹치는 점 '+r.same+'/'+r.all+')',r);
  // ---- 3) 호킨스 은행 매복 → 증언
  r=await pg.evaluate(()=>{ const D=__w.WD; let mx=0, el=0; __ws(50,()=>{ D.h.hp=D.h.maxHp; D.h.inv=1; mx=Math.max(mx,D.en.filter(e=>!e.dead).length); if(D.en.some(e=>e.elite&&e.boss2)) el=1; return __w.awSv().amb===1; }); return {amb:__w.awSv().amb,mx,el,tg:__w.awTarget().n,log:__awLog.map(e=>e.join(':'))}; });
  ok(r.amb===1&&r.el&&/호킨스/.test(r.tg),'은행 앞 무법자 무리 + 똘마니 대장 → 화살표: 호킨스',r);
  r=await pg.evaluate(()=>{ __w.tp(__w.A2_HAWK.x+30,__w.A2_HAWK.y+20); __ws(0.3); const t=ovTxt(); const n=__cl(); return {t:t.slice(0,80),n,st:__w.a2.st,wit:__j.save.w.jo.wit,ph:__w.AW_CFG.a2w.ph()}; });
  ok(/호킨스/.test(r.t)&&/푸른 불꽃/.test(r.t)&&r.st===1&&r.wit===1&&r.ph==='inc','호킨스 증언 카드 → 사건 수첩 · 사건 지대(1단계)',r);
  r=await pg.evaluate(()=>({info:__w.awMiniInfo(),tg:__w.awTarget().n,obj:__w.awObjTxt()}));
  ok(r.info.map==='a2w'&&r.info.inc.length===3&&r.info.inc.every(i=>!i.done)&&/사건/.test(r.tg)&&/0\/3/.test(r.obj),'미니맵 사건 3곳 · 목표 줄 · 화살표는 가까운 사건',r);
  await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; __w.tp(1330,2330); __ws(0.1); D.en=[]; }); await shot('02_wild_overview');
  // ---- 4) 무리: 1막보다 조금 어려움 · 상한 · 마물 대장 · 보급 → 새 무기 별빛 고리
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, R=__w.awR(); __w.tp(2060,2010); let mx=0; const kinds={}; let el=0; const k0=__w.awSv().kills; R.eN=24; let cr=0; let hpM=0;
    __ws(34,()=>{ h.hp=h.maxHp; h.inv=1; const a=D.en.filter(e=>!e.dead); mx=Math.max(mx,a.length); for(const e of a){ if(e.rk) kinds[e.rk]=1; if(e.elite) el=1; } if(R.crate) cr=1; if(R.crate&&mx>=14&&el&&__w.awSv().kills-k0>=22) return true; });
    const C=__w.AW_CFG; return {mx,cap:__w.awCap(),kinds:Object.keys(kinds),el,kills:__w.awSv().kills-k0,crate:cr&&!!R.crate,hard:{hp:[C.a1w.hpM,C.a2w.hpM],el:[C.a1w.eliteN,C.a2w.eliteN],w:[C.a1w.want0,C.a2w.want0],t:[C.a1w.tier0,C.a2w.tier0]}}; });
  ok(r.kills>=10&&r.mx>=8,'무리가 계속 몰려와요 (처치 '+r.kills+' · 최대 '+r.mx+')',r);
  ok(r.mx<=r.cap+4,'화면 위 무리 상한 '+r.cap+' 지켜요',r);
  ok(r.kinds.length>=4&&r.el,'여러 종류 무리 + 마물 대장',r);
  ok(r.hard.hp[1]>r.hard.hp[0]&&r.hard.el[1]<r.hard.el[0]&&r.hard.w[1]>r.hard.w[0]&&r.hard.t[1]>r.hard.t[0],'1막보다 조금 어려워요 (체력 · 대장 · 수 · 시작 단계)',r.hard);
  NUM['horde'+suf]=r;
  ok(r.crate,'처치 20 → 보급 상자',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, R=__w.awR(), c=R.crate; c.t=2; c.land=1; __w.tp(c.x,c.y); __ws(0.1); return {pw:R.pw&&R.pw.k,t:R.pw&&R.pw.t}; });
  ok(r.pw==='orb'&&r.t>10,'2막 첫 보급: 새 무기 별빛 고리',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, R=__w.awR(); D.en=[]; D.sh=[]; for(let i=0;i<12;i++){ const a=i/12*6.28; const e=__w.rdFoe(['gob','gun','slime','brute'][i%4],h.x+Math.cos(a)*(80+i*2),h.y+Math.sin(a)*(52+i),{}); e.hp=e.max=5000; e.spd=0; } const ring=D.en.slice(), hp0=ring.reduce((s,e)=>s+e.hp,0); R.pw={k:'orb',t:18,cd:0,spin:0,ang:0}; let sh=0; const s0=D.shots|0; h.roll=0; h.reload=0; h.fireCd=0;
    __ws(1.6,()=>{ h.hp=h.maxHp; h.inv=1; sh=Math.max(sh,D.sh.length,(D.shots|0)-s0); }); return {hits:R.pw.hits|0,dmg:Math.round(hp0-ring.reduce((s,e)=>s+Math.max(0,e.hp),0)),sh,orb:__w.awOrbPos(h,R.pw,0)}; });
  ok(r.hits>=6&&r.dmg>0&&r.sh>=1,'별빛 고리: 빛 구슬 6개가 돌며 때리고 총도 같이 쏴요',r);
  await pg.evaluate(()=>{ const D=__w.WD, h=D.h, R=__w.awR(); D.en=[]; for(let i=0;i<16;i++){ const a=i/16*6.28; const e=__w.rdFoe(['gob','gun','slime','boom','imp','sham','brute'][i%7],h.x+Math.cos(a)*(110+i*10),h.y+Math.sin(a)*(70+i*6),{}); e.hp=e.max=5000; e.spd=0; } R.pw={k:'orb',t:14,cd:0,spin:0,ang:0}; __ws(0.4,()=>{ h.hp=h.maxHp; }); }); await shot('04_horde_power_orb');
  r=await pg.evaluate(()=>{ const R=__w.awR(); R.pw.t=0.01; __ws(0.1); __w.WD.en=[]; return {pw:R.pw}; });
  ok(!r.pw,'무기 시간이 끝나면 원래 총으로',r);
  // ---- 5) 사건 1: 협곡 다리 통행소 (무리 3번 · 대장)
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.en=[]; const P=__w.A2_INC.toll; __w.tp(P.x-40,P.y+60); __ws(1.2,()=>{ h.hp=h.maxHp; h.inv=1; }); const q=__w.awR().inc.toll; return {on:!!(q&&q.on),obj:__w.awObjTxt()}; });
  ok(r.on&&/통행소/.test(r.obj),'다리 통행소에 다가가면 사건 시작 · 목표 줄',r);
  await pg.evaluate(()=>{ const D=__w.WD, h=D.h; __ws(4,()=>{ h.hp=h.maxHp; h.inv=1; }); }); await shot('03_incident_toll');
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, P=__w.A2_INC.toll; let el='', wv=0; __ws(200,()=>{ h.hp=h.maxHp; h.inv=1; const q=__w.awR().inc.toll; if(q){ wv=Math.max(wv,q.wv|0); const e=q.foes.find(e=>e.boss2); if(e) el=e.boss2; } const al=q?q.cur.filter(e=>!e.dead):[]; if(al.length){ al.sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y)); const e=al[0], dd=Math.hypot(e.x-h.x,e.y-h.y); if(dd>140){ h.x+=(e.x-h.x)/dd*5; h.y+=(e.y-h.y)/dd*5; } } if(Math.hypot(h.x-P.x,h.y-P.y)>420){ h.x=P.x-40; h.y=P.y+60; } return __w.awSv().inc.toll>=2; }); const t=ovTxt(); __cl(); const q=__w.awR().inc.toll; const s0=D.shots|0; __ws(2,()=>{ h.hp=h.maxHp; h.inv=1; }); const dbg={shots:(D.shots|0)-s0,ov:ovTxt().slice(0,40),lock:D.lock&&[D.lock.rk,Math.round(D.lock.x-h.x),Math.round(D.lock.y-h.y),D.lock.awz||'',Math.round(D.lock.hp)],fc:h.fireCd,roll:h.roll,rl:h.reload,pw:__w.awR().pw&&__w.awR().pw.k,dead:D.dead,sc:__st.SC}; return {dbg,done:__w.awSv().inc.toll,el,wv,t:t.slice(0,90),clue:__j.save.w.jo.clue[0],gun:__w.a2.gun,rem:q&&{sp:q.sp,wt:q.wt,cur:q.cur.filter(e=>!e.dead).map(e=>[e.rk,Math.round(e.x-P.x),Math.round(e.y-P.y),Math.round(e.hp),e.st,!!e.under,D.en.includes(e)])}}; });
  ok(r.done===2&&/통행소 털이 대장/.test(r.el)&&r.wv>=2,'무리 3번 + 통행소 털이 대장 → 사건 해결',r);
  ok(/사건 해결/.test(r.t)&&/여우 털/.test(r.t)&&r.clue===1&&r.gun===1,'해결 카드 · 단서 1 여우 털 · 통행소 상자 총',r);
  // ---- 6) 사건 2: 푸른 불 쉼터 (원 안에서 버티기)
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.en=[]; const P=__w.A2_INC.shrine; __w.tp(P.x,P.y+40); let el='', h50=0; __ws(60,()=>{ h.hp=h.maxHp; h.inv=1; h.x=P.x; h.y=P.y+40; const q=__w.awR().inc.shrine; if(q){ const e=q.foes.find(e=>e.boss2); if(e) el=e.boss2; if(q.hold>7&&!h50){ h50=1; } } return __w.awSv().inc.shrine>=2; }); const t=ovTxt(); __cl(); return {done:__w.awSv().inc.shrine,el,t:t.slice(0,90),clue:__j.save.w.jo.clue[1]}; });
  ok(r.done===2&&/부름이/.test(r.el)&&/부적/.test(r.t)&&r.clue===1,'푸른 불 쉼터: 원 안에 14초 버티기 + 부름이 → 단서 2 부적 조각',r);
  // ---- 7) 사건 3: 여우불 발자국 (차례로 밟기 · 마지막 지킴이)
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.en=[]; const S=__w.A2_STEPS; __w.tp(S[0][0],S[0][1]+60); __ws(0.4,()=>{ h.hp=h.maxHp; h.inv=1; }); const on=!!(__w.awR().inc.trail&&__w.awR().inc.trail.on); const tg0=__w.awTarget().n; const got=[]; let el='';
    for(let i=0;i<S.length;i++){ __w.tp(S[i][0],S[i][1]); __ws(i===S.length-1?60:0.4,()=>{ h.hp=h.maxHp; h.inv=1; h.x=S[i][0]; h.y=S[i][1]; const q=__w.awR().inc.trail; if(q&&q.el) el=q.el.boss2; return (__w.awSv().ft|0)>i; }); got.push(__w.awSv().ft|0); }
    const t=ovTxt(); __cl(); return {on,tg0,got,el,done:__w.awSv().inc.trail,t:t.slice(0,140),st:__w.a2.st,clue:__j.save.w.jo.clue[2]}; });
  ok(r.on&&/발자국 1\/5/.test(r.tg0)&&r.got.join()==='1,2,3,4,5'&&/지킴이/.test(r.el),'여우불 발자국 5개를 차례로 · 마지막은 지킴이',r);
  ok(r.done===2&&r.st===2&&/북서쪽 낡은 문틀/.test(r.t)&&r.clue===1,'단서 3개 → 범인은 여우 · 은신처 위치가 드러나요 (결계 풀림)',r);
  r=await pg.evaluate(()=>({tg:__w.awTarget().n,info:__w.awMiniInfo(),open:__w.awBossOpen?__w.awBossOpen():__w.AW_CFG.a2w.bossOpen(),obj:__w.awObjTxt()}));
  ok(/낡은 문틀/.test(r.tg)&&r.info.boss&&r.info.inc.every(i=>i.done)&&r.open&&/문틀/.test(r.obj),'미니맵 사건 완료 · 보스 별표 · 목표선은 낡은 문틀로',r);
  await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; __w.tp(1250,960); __ws(0.4,()=>{ D.h.hp=D.h.maxHp; }); }); await shot('07_barrier_open');
  // ---- 8) 넓은 보스 아레나 · 구미호
  r=await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; __w.tp(__w.A2_BOSS.x,__w.A2_BOSS.y+170); __ws(0.3); const T=__boss.TB; return {sc:__st.SC,kind:T&&T.kind,wide:__boss.wide,Wv:__boss.W,props:T&&[...new Set(T.props.map(p=>p.k))]}; });
  ok(r.sc==='boss'&&r.kind==='fox'&&r.wide&&r.wide.aw>=2*r.Wv-2&&r.wide.ah>=600,'낡은 문틀 → 넓은 보스 아레나 구미호 (가로 '+(r.wide&&r.wide.aw)+')',r);
  ok(r.props.includes('lant')&&r.props.includes('hoodoo')&&!r.props.includes('crate'),'아레나 소품도 협곡 (석등 · 첨탑 바위)',r.props);
  await pg.evaluate(()=>{ __bs(1.0,()=>{ __boss.TB.h.inv=1; }); __boss.TB.banner=null; __boss.draw(); }); await W(300); await pg.screenshot({path:SH+'05_boss_wide'+suf+'.png'});
  r=await pg.evaluate(()=>{ const T=__boss.TB, h=T.h, b=T.b, out={}; const reset=()=>{ T.marks=[]; T.dash=null; b.st='idle'; b.stT=999; };
    reset(); __boss.pat('fire'); out.fire=T.marks.map(m=>m.kind); out.fr=T.marks.map(m=>Math.round(m.r*__boss.PS(m.y)));
    __bs(3,()=>{ h.inv=1; h.hp=h.maxHp; }); reset(); __boss.pat('clone'); out.clone=T.marks.map(m=>m.kind);
    __bs(2,()=>{ h.inv=1; h.hp=h.maxHp; }); reset(); const x0=b.x; __boss.pat('tail'); out.tail=T.marks.map(m=>m.kind); let dash=0; __bs(2.5,()=>{ h.inv=1; h.hp=h.maxHp; if(T.dash) dash=1; return b.st==='idle'; }); out.dash=dash; out.moved=Math.round(Math.abs(b.x-x0)); out.log=T.log.filter(e=>e[0]==='pat'||e[0]==='dash').map(e=>e[1]||e[0]); return out; });
  ok(r.fire.length>=5&&r.fire.every(k=>k==='orb')&&Math.min(...r.fr)>=30,'패턴 1 여우불 비: 파란 예고 원 5개+ (폰에서도 큼)',r);
  ok(r.clone.length>=3&&r.clone.every(k=>k==='clone'),'패턴 2 분신 고리: 분신 자리 예고',r);
  ok(r.tail[0]==='lane'&&r.dash&&r.moved>60,'패턴 3 꼬리 돌진: 예고 띠 → 돌진',r);
  r=await pg.evaluate(()=>{ const T=__boss.TB, h=T.h, b=T.b; T.marks=[]; T.dash=null; b.st='idle'; b.stT=999; __boss.pat('fire'); __boss.pat('tail'); __bs(0.45,()=>{ h.inv=1; }); return T.marks.map(m=>m.kind); });
  await pg.evaluate(()=>{ __boss.draw(); }); await W(250); await pg.screenshot({path:SH+'06_boss_telegraph'+suf+'.png'});
  ok(r.includes('orb')&&r.includes('lane'),'예고 화면: 원 + 띠',r);
  r=await pg.evaluate(()=>{ const T=__boss.TB, h=T.h, b=T.b; T.marks=[]; T.dash=null; b.st='idle'; b.stT=0.2; b.hp=Math.round(b.max*0.51); __bs(8,()=>{ h.inv=1; h.hp=h.maxHp; return b.ph>1; }); const ban=T.banner&&T.banner.s; __bs(6,()=>{ h.inv=1; h.hp=h.maxHp; return T.vents.some(v=>v.st==='tele'||v.st==='blow'); }); return {ph:b.ph,ban,vent:T.vents.filter(v=>v.st!=='hide').length,hud:T.o.hud}; });
  ok(r.ph===2&&/아홉 꼬리/.test(r.ban)&&r.vent>=3,'50% 아래 2단계 · 푸른 불 화로',r);
  r=await pg.evaluate(()=>new Promise(res=>{ const T=__boss.TB; __boss.setHp(0); for(let i=0;i<400;i++){ T.h.hp=T.h.maxHp; T.h.inv=1; __boss.step(0.025); if(document.getElementById('tbWin')) break; } const wt=ovTxt(); const b=document.getElementById('bClose'); if(b) b.click();
    setTimeout(()=>{ const D=__w.WD, jo=__j.save.w.jo; const o={wt:wt.slice(0,40),sc:__st.SC,map:D&&D.map,ov:ovTxt().slice(0,40),boss:jo.boss,gold:jo.gold,seal:jo.seal,comp:jo.comp,a2:Object.assign({},__w.a2)}; const nx=document.getElementById('joNext'); if(nx) nx.click(); setTimeout(()=>{ o.ov2=ovTxt().slice(0,30); __cl(); o.compNew=jo.compNew; o.u=__w.wmU(); o.want=__w.a2Want(); o.wm=__w.wmObjText(); res(o); },60); },80); }));
  ok(/구미호를 붙잡았어요/.test(r.wt)&&r.sc==='wild'&&r.map==='a2w','보스 승리 → 붉은 협곡으로',r);
  ok(/구미호/.test(r.ov)&&/연이/.test(r.ov2)&&r.boss===1&&r.gold===1&&r.seal===1&&r.comp===1&&r.a2.done===1&&r.compNew===0,'범인 구미호 카드 · 금화 · 톱니 인장 · 동료 연이 · 2막 해결',r);
  ok(r.u>=4&&!r.want,'세계 지도 진행: 4 붉은 협곡 마을까지 (2막 반영)',r);
  // ---- 9) 해결 뒤: 협곡 끝 장면 · 마을로
  r=await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; __w.tp(__w.A2_BOSS.x,__w.A2_BOSS.y+260); __ws(0.3); return {map:D.map,tg:__w.awTarget().n}; });
  ok(r.map==='a2w'&&/먼지마을/.test(r.tg),'해결 뒤 협곡 · 화살표: 먼지마을',r);
  // 예전 세이브(1막 old)는 예전 흐름 그대로
  r=await pg.evaluate(()=>{ const S=__j.save; const a1=S.a1, a2=S.a2, jo=Object.assign({},S.w.jo); S.a2=null; S.w.jo.boss=0; S.a1=Object.assign({},a1,{old:1}); const w1=__w.a2Want(); S.a1=a1; const w2=__w.a2Want(); S.a2=a2; Object.assign(S.w.jo,jo); return {w1,w2}; });
  ok(!r.w1&&r.w2,'예전 세이브(1막 old)는 2막 새 황야로 가지 않아요',r);
  ok(!errs.length,'콘솔 오류 없음',errs.slice(0,4));
  await A.br.close();
}
(async()=>{ await run({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},'_phone'); await run({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desk');
  fs.writeFileSync(ROOT+'test/out_v1814.json',JSON.stringify(NUM,null,1)); console.log('NUM',JSON.stringify(NUM));
  console.log('RESULT v1814: '+pass+' pass, '+fail+' fail'); process.exit(fail?1:0); })().catch(e=>{ console.log('ERR',e); process.exit(1); });
