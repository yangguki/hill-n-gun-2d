// v18-15 3막 「조선 문 · 꺼진 등불 사건」: 1·2막과 같은 공식 (paw.js 지역 설정 엔진 · AW_CFG.a3w)
// · 2막 끝 → 톱니 인장이 가리키는 낡은 문틀(또는 먼지마을 문) → 도깨비 고을(싸움 없는 마을 · 초롱 할배 의뢰 · 연이는 대화만)
// · 고을 동쪽 관아 문 → 넓은 황야 달빛 솔숲(a3w) · 끝없는 무리 · 보급 상자(첫 보급 새 무기 도깨비 방망이)
// · 사건 3곳(꺼진 등롱 거리 불씨 나르기 · 장독대 숨바꼭질 · 홍교 수레 밀기) → 단서 → 방울 결계 → 넓은 보스 아레나 도깨비 왕 우두둑(4패턴 · 50% 2단계)
// · 끝: $400 · +400 · 봉인 조각 → 세계 지도 다음 목표 6 살림골 문
const L=require('./lib.js'), fs=require('fs');
const ROOT='/workspace/healngun-western-demo/v17/', SH=ROOT+'shots/v1815/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x).slice(0,300):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x).slice(0,900):''); } };
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f&&f()===true) break; if(__st.SC!=='wild') break; __w.stepWild(0.025); } return __w.WD; };
window.__bs=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ if(f&&f()===true) break; __boss.step(0.025); } return __boss.TB; };
window.__cl=()=>{ let n=0; for(let i=0;i<6;i++){ const b=document.getElementById('bClose'); if(b){ b.click(); n++; } else break; } return n; };
window.__safe=()=>{ const h=__w.WD.h; h.hp=h.maxHp; h.inv=1; };
window.__kill=(e,sec)=>{ __ws(sec||10,()=>{ __safe(); if(e.dead) return true; e.hp=Math.min(e.hp,1); const h=__w.WD.h; h.x=e.x-90; h.y=e.y; }); return !!e.dead; };`;
const BAN=[String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)];
const NUM={};
async function run(vp,suf){
  const A=await L.launch({journey:true,story:true,act1:true,road:true,a1w:true,vp}); const pg=A.pg; let r; const errs=[];
  pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{ if(m.type()==='error'&&!/favicon|ERR_FILE|net::/.test(m.text())) errs.push(m.text()); }); pg.on('dialog',d=>d.accept());
  const boot=async()=>{ await pg.reload(); await W(900); await pg.evaluate(SIM); await pg.evaluate(()=>{ window.ovTxt=()=>document.getElementById('ov').innerText; window.__awLog=[]; window.__a3Log=[]; window.__tbLog=[]; window.__wLog=[]; }); };
  const shot=async(n,keep)=>{ if(!keep) await pg.evaluate(()=>{ if(__j.J) __j.J.toast=null; if(__w.WD) __w.WD.banner=null; }); await pg.evaluate(()=>{ if(__st.SC==='wild') __w.drawWild(performance.now()/1000); }); await W(380); await pg.screenshot({path:SH+n+suf+'.png'}); };
  const bshot=async(n)=>{ await pg.evaluate(()=>{ __boss.TB.banner=null; __boss.draw(); }); await W(300); await pg.screenshot({path:SH+n+suf+'.png'}); };
  if(suf==='_phone'){
    const src=fs.readFileSync(ROOT+'index.html','utf8'), a3=fs.readFileSync(ROOT+'src/pa3.js','utf8'), aw=fs.readFileSync(ROOT+'src/paw.js','utf8');
    ok(/NET_V=13,/.test(src)&&/TM_V=17,/.test(src),'NET_V 13 · TM_V 17 그대로');
    ok(!BAN.some(w=>src.includes(w)||a3.includes(w)||aw.includes(w)),'금지어 없음 (index.html · pa3.js · paw.js)');
    ok(!/#e8573f|#ff3b30|#d22\b|#c00\b|crimson|blood|kenney|red cross|2차 대전|태극|일장기|욱일/i.test(a3),'3막 그림에 빨간 경고색 · 피 · 외부 에셋 · 실제 나라 표식 없음');
    ok(/pact1\.js pa2\.js pa3\.js pbrawl\.js p7\.js/.test(fs.readFileSync(ROOT+'build.sh','utf8')),'build.sh 에 pa3.js (pa2.js 뒤)');
    ok(/CACHE='hng-v18-20'/.test(fs.readFileSync(ROOT+'sw.js','utf8')),'캐시 이름 hng-v18-20');
    ok(/AW_CFG\.a3w=/.test(a3)&&/TB_K\.dok=/.test(a3)&&!/function awStep|function awHordeStep|function awChunk|function tbStart/.test(a3),'3막은 같은 엔진(paw.js · pboss.js)을 설정으로 써요 · 복사 없음');
  }
  await pg.evaluate(()=>localStorage.clear()); await boot();
  // ---- 1) 2막 해결 뒤 먼지마을 → 문 → 도깨비 고을 (싸움 없는 마을)
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); __cl(); const S=__j.save; S.j.tut.move=1; S.a1={done:1,board:1,st:7,clue:[1,1,1],log:{board:1},v:1,bob:1,paid:1}; S.j.caught=Object.assign(S.j.caught||{},{0:1,1:1});
    S.a2={st:3,v:1,fox:1,done:1}; const jo=S.w.jo; jo.boss=1; jo.seal=1; jo.comp=1; jo.gold=1; jo.wit=1; jo.clue=[1,1,1]; window.__freeze=true; __w.persist&&__w.persist(); const D=__ws(1.0); return {map:D.map,on:__w.a3On(),ok:__w.a3Ok(),wm:__w.wmObjText(),u:__w.wmU()}; });
  ok(r.map==='town'&&r.on&&r.ok&&/조선 문/.test(r.wm.t),'2막 해결 → 3막 열림 · 세계 지도 다음 목표 5 조선 문',r);
  r=await pg.evaluate(()=>{ __w.tp(__w.TOWN_GATE.x-10,__w.TOWN_GATE.y); __ws(0.3); const D=__w.WD; const ban=D.banner&&(D.banner.s+' '+D.banner.sub); __ws(5,()=>{ __safe(); }); return {map:D.map,hub:__w.a3Hub(),groups:D.groups.length,en:D.en.length,ban,tg:__w.wTarget().n,wm:__w.wmObjText(),btn:__w.ctBtns().map(b=>b.id),ent:__j.save.w.jo.entered,log:__a3Log.map(e=>e.join(':'))}; });
  ok(r.map==='jo'&&r.hub&&r.ent===1&&/3막/.test(r.ban),'먼지마을 문 → 3막 · 조선 문 · 도깨비 고을',r);
  ok(r.groups===0&&r.en===0&&r.btn.includes('quest')&&!r.btn.includes('dyn'),'고을은 싸움 없는 마을: 무리 없음 · 폭탄 대신 의뢰 버튼',r);
  ok(/초롱 할배/.test(r.tg)&&/3막/.test(r.wm.t),'화살표: 등불지기 초롱 할배 · 세계 지도 3막',r);
  await pg.evaluate(()=>{ __w.tp(__w.A3_HAL.x+90,__w.A3_HAL.y+30); __ws(0.2); }); await shot('01_hub_entry');
  // 연이: 대화만 (따라오지 않아요)
  r=await pg.evaluate(()=>{ const n=__w.A3_NPC[3]; __w.tp(n.x+60,n.y+30); __ws(0.2); const near=__w.a3Near(), btn=__w.ctBtns().map(b=>b.id); __w.a3TalkNear(); const t=ovTxt(); __cl(); return {near,btn,t:t.slice(0,160),fol:!!(__w.WD.yeoni||__w.WD.comp)}; });
  ok(r.near===3&&r.btn.includes('talk')&&/연이/.test(r.t)&&/이야기만/.test(r.t),'연이와 대화 버튼 · 대화만 (동료로 따라오지 않아요)',r);
  r=await pg.evaluate(()=>{ __w.tp(__w.A3_EXIT.x+4,__w.A3_EXIT.y); __ws(0.3); const m=__w.WD.map, t=__j.J.toast&&__j.J.toast.s; __w.tp(__w.A3_EXIT.x-200,__w.A3_EXIT.y); __ws(0.2); return {m,t}; });
  ok(r.m==='jo'&&/초롱 할배/.test(r.t||''),'의뢰 전엔 관아 문이 안 열려요',r);
  r=await pg.evaluate(()=>{ __w.tp(__w.A3_HAL.x,__w.A3_HAL.y+60); __ws(0.3); const t=ovTxt(); __cl(); return {t:t.slice(0,300),st:__w.a3.st,tg:__w.wTarget().n}; });
  ok(/꺼진 등불 사건/.test(r.t)&&/초롱/.test(r.t)&&r.st===1&&/달빛 솔숲/.test(r.tg),'초롱 할배 의뢰 카드 → 사건 수첩 · 화살표: 달빛 솔숲 가는 문',r);
  // ---- 2) 관아 문 → 달빛 솔숲 a3w
  r=await pg.evaluate(()=>{ __w.tp(__w.A3_EXIT.x+4,__w.A3_EXIT.y); __ws(0.3); const D=__w.WD, C=__w.AW_CFG; const dk={}; for(const o of __w.awDeco('a3w').L) dk[o.k]=(dk[o.k]||0)+1; const ok2={}; for(const o of D.obs.L) ok2[o.k]=(ok2[o.k]||0)+1;
    return {map:D.map,M:__w.WMAPS.a3w,obs:D.obs.L.length,deco:__w.awDeco('a3w').L.length,dk,ok2,base:[C.a1w.pal.base,C.a2w.pal.base,C.a3w.pal.base],ph:C.a3w.ph(),want:__w.awWantMap()}; });
  ok(r.map==='a3w'&&r.M.w===4800&&r.M.h===3200&&r.ph==='inc'&&r.want==='a3w','관아 문 → 새 넓은 황야 달빛 솔숲 a3w (4800×3200)',r);
  ok(r.obs>150&&r.deco>300&&r.dk.pine3>20&&r.dk.bamb>5&&(r.dk.hut|0)>0&&(r.dk.mill|0)>0&&(r.dk.jang|0)>0&&new Set(r.base).size===3,'달빛 솔숲 그림체: 소나무 · 대숲 · 초가 · 물레방아 · 장승 · 다른 땅색',r);
  r=await pg.evaluate(()=>{ const R=__w.A3_ROADS, R1=__w.AW_ROADS, R2=__w.A2_ROADS, M=__w.WMAPS.a3w; const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<40; const ends=[]; R.forEach((r,i)=>{ ends.push({i,p:r.p[0]}); ends.push({i,p:r.p[r.p.length-1]}); });
    const onOther=(e)=>R.some((r,j)=>j!==e.i&&r.p.some(p=>near(p,e.p))); const dead=ends.filter(e=>!onOther(e)&&e.p[0]>20&&e.p[0]<M.w-20).length;
    const nodes=[]; const nid=p=>{ let k=nodes.findIndex(n=>near(n,p)); if(k<0){ nodes.push(p); k=nodes.length-1; } return k; }; const par=[]; const f=x=>par[x]===x?x:(par[x]=f(par[x])); let cyc=0; const edges=[];
    for(const r of R){ const ids=r.p.map(nid).filter((v,i,a)=>i===0||v!==a[i-1]); for(let i=1;i<ids.length;i++) edges.push([ids[i-1],ids[i]]); } for(let i=0;i<nodes.length;i++) par[i]=i; for(const [a,b] of edges){ const x=f(a), y=f(b); if(x===y) cyc++; else par[x]=y; }
    const forks=R.filter((r,i)=>R.some((q,j)=>j!==i&&q.p.slice(1,-1).some(p=>near(p,r.p[0])||near(p,r.p[r.p.length-1])))).length; const widths=[...new Set(R.map(r=>r.hw))].length;
    const same=R.reduce((s,r)=>s+r.p.filter(p=>R1.concat(R2).some(q=>q.p.some(z=>near(z,p)))).length,0), all=R.reduce((s,r)=>s+r.p.length,0); return {roads:R.length,dead,cyc,forks,widths,bed:R.filter(r=>r.bed).length,same,all,cross:__w.a3Cross().length,hong:__w.a3Cross().some(b=>b.hong)}; });
  ok(r.roads>=10&&r.forks>=8&&r.dead>=3&&r.cyc>=2,'자유로운 길: 길 '+r.roads+' · 갈림 '+r.forks+' · 막다른 길 '+r.dead+' · 고리 '+r.cyc,r);
  ok(r.widths>=7&&r.bed>=1&&r.same/r.all<0.2&&r.cross>=3&&r.hong,'폭이 다양 · 넓은 논둑길 · 1·2막과 다른 길 · 개울 다리 '+r.cross+'곳 (홍교 포함)',r);
  await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; __w.tp(2300,1960); __ws(0.1); D.en=[]; }); await shot('02_wild_roads');
  // ---- 3) 무리 · 등불 도깨비 대장 · 보급 → 새 무기 도깨비 방망이
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, R=__w.awR(); __w.tp(1900,1980); let mx=0; const kinds={}; let el=0, boost=0; const k0=__w.awSv().kills; R.eN=20; let cr=0;
    __ws(80,()=>{ __safe(); const a=D.en.filter(e=>!e.dead); mx=Math.max(mx,a.length); for(const e of a){ if(e.rk) kinds[e.rk]=1; if(e.elite) el=1; if(e.lampB) boost=1; } if(R.crate||R.pw){ cr=1; return true; } });
    const C=__w.AW_CFG; return {mx,cap:__w.awCap(),kinds:Object.keys(kinds),el,boost,kills:__w.awSv().kills-k0,crate:cr&&!!(R.crate||R.pw),hard:{hp:[C.a2w.hpM,C.a3w.hpM],el:[C.a2w.eliteN,C.a3w.eliteN],w:[C.a2w.want0,C.a3w.want0]},look:__w.RD_LOOK.a3w}; });
  ok(r.kills>=10&&r.mx>=8&&r.mx<=r.cap+4,'무리가 계속 몰려와요 (처치 '+r.kills+' · 최대 '+r.mx+' · 상한 '+r.cap+')',r);
  ok(r.kinds.length>=4&&r.el&&/도깨비/.test(r.look.gob)&&/장독/.test(r.look.boom),'여러 종류 도깨비 무리 + 대장',r);
  ok(r.hard.hp[1]>r.hard.hp[0]&&r.hard.el[1]<r.hard.el[0]&&r.hard.w[1]>r.hard.w[0],'2막보다 조금 어려워요 (체력 1.25 · 대장 26 · 수 20)',r.hard);
  NUM['horde'+suf]=r; ok(r.crate,'처치 20 → 보급 상자 (20/+30 규칙)',r);
  await pg.evaluate(()=>{ const R=__w.awR(); if(!R.crate){ R.pw=null; R.crate={x:__w.WD.h.x+150,y:__w.WD.h.y,t:0,fall:0.9,land:0}; } const c=R.crate; c.t=2; c.land=1; __w.WD.en=[]; __w.tp(c.x+60,c.y+20); __ws(0.05); }); await shot('03b_supply_crate',true);
  r=await pg.evaluate(()=>{ const R=__w.awR(), c=R.crate; __w.tp(c.x,c.y); __ws(0.1); return {pw:R.pw&&R.pw.k,t:R.pw&&R.pw.t,ord:__w.AW_CFG.a3w.pwOrd,n:__w.AW_PW.bang.n}; });
  ok(r.pw==='bang'&&r.t>10&&r.ord[0]==='bang'&&r.n==='도깨비 방망이','3막 첫 보급: 새 무기 도깨비 방망이 (상자 순서 방망이 → 별빛 고리 → …)',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, R=__w.awR(); D.en=[]; D.sh=[]; for(let i=0;i<12;i++){ const a=i/12*6.28; const e=__w.rdFoe(['gob','gun','slime','brute'][i%4],h.x+Math.cos(a)*104,h.y-12+Math.sin(a)*64,{}); e.hp=e.max=5000; e.spd=0; } const ring=D.en.slice(), hp0=ring.reduce((s,e)=>s+e.hp,0); R.pw={k:'bang',t:18,cd:0,spin:0,ang:0}; let sh=0, sn=0, kb=0; const s0=D.shots|0; h.roll=0;
    __ws(4.6,()=>{ __safe(); sh=Math.max(sh,D.sh.length,(D.shots|0)-s0); if(ring.some(e=>e.snare>0)) sn=1; if(ring.some(e=>e.kb>0)) kb=1; }); return {hits:R.pw.hits|0,bell:R.pw.bellN|0,sn,kb,dmg:Math.round(hp0-ring.reduce((s,e)=>s+Math.max(0,e.hp),0)),sh,pos:__w.a3BangPos(h,R.pw)}; });
  ok(r.hits>=8&&r.dmg>0&&r.kb&&r.sh>=1,'도깨비 방망이: 판초 둘레를 돌며 때리고 튕겨 내요 · 총도 같이 쏴요',r);
  ok(r.bell>=1&&r.sn,'4초마다 방울 소리: 가까운 적이 잠깐 멈춰요',r);
  await pg.evaluate(()=>{ const D=__w.WD, h=D.h, R=__w.awR(); D.en=[]; for(let i=0;i<16;i++){ const a=i/16*6.28; const e=__w.rdFoe(['gob','gun','slime','boom','imp','sham','brute'][i%7],h.x+Math.cos(a)*(120+i*10),h.y+Math.sin(a)*(80+i*6),{elite:i===5}); e.hp=e.max=5000; e.spd=0; } R.pw={k:'bang',t:14,cd:0,spin:0,ang:0,bell:0.35}; __ws(0.5,()=>{ __safe(); }); }); await shot('04_supply_bang');
  r=await pg.evaluate(()=>{ const R=__w.awR(); R.pw.t=0.01; __ws(0.1); __w.WD.en=[]; return {pw:R.pw}; });
  ok(!r.pw,'무기 시간이 끝나면 원래 총으로',r);
  // ---- 4) 사건 1: 꺼진 등롱 거리 (불씨 나르기 · 맞으면 떨어뜨려요)
  r=await pg.evaluate(()=>{ try{ return (()=>{ const D=__w.WD, h=D.h; D.en=[]; const B=__w.A3_BRZ, L=__w.A3_LAMPS; __w.tp(B.x+200,B.y+120); __ws(0.3,()=>{ __safe(); }); const q=()=>__w.awR().inc.lamp; const on=!!(q()&&q().on), tg0=(__w.awTarget()||{n:'NULL'}).n; if(!on) return {on,tg0,ph:__w.AW_CFG.a3w.ph(),inc:Object.keys(__w.awR().inc),map:__w.WD.map,sc:__st.SC,x:h.x,y:h.y,crate:__w.awR().crate};
    __w.tp(B.x+30,B.y+20); __ws(0.2,()=>{ __safe(); }); const c1=q().carry; const obj1=__w.awObjTxt();
    h.x+=140; h.y+=90; __ws(0.05,()=>{ __safe(); }); h.inv=0; h.roll=0; const hp0=h.hp; h.hp=hp0-1; __ws(0.1); const drop=!!q().drop&&!q().carry; h.hp=h.maxHp; q().hp0=h.hp; const dp=q().drop; __ws(0.8,()=>{ __safe(); }); __w.tp(dp.x,dp.y); __ws(0.1,()=>{ __safe(); }); const re=q().carry;
    __w.tp(L[0][0],L[0][1]+10); __ws(0.2,()=>{ __safe(); }); const lit1=__w.awSv().lit.slice(); return {on,tg0,c1,obj1,drop,re,lit1,tg:__w.awTarget().n}; })(); }catch(e){ return {err:e.stack}; } }); if(r.err) console.log('E',r.err);
  ok(r.on&&/화로/.test(r.tg0)&&r.c1===1&&/불씨를 들고/.test(r.obj1),'등롱 거리 사건 시작 · 화로에서 불씨를 들어요',r);
  ok(r.drop&&r.re===1&&r.lit1[0]===1,'맞으면 불씨를 떨어뜨리고 · 다시 주워 첫 등롱을 켜요',r);
  await pg.evaluate(()=>{ const D=__w.WD, L=__w.A3_LAMPS; __w.tp(L[0][0]+30,L[0][1]+20); __ws(0.2,()=>{ __safe(); }); __w.tp(L[0][0]+150,L[0][1]-60); __ws(0.6,()=>{ __safe(); }); }); await shot('05_incident_lamp');
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, L=__w.A3_LAMPS, B=__w.A3_BRZ; for(const i of[1,2]){ __w.tp(L[0][0]+20,L[0][1]); __ws(0.15,()=>{ __safe(); }); __w.tp(L[i][0],L[i][1]+10); __ws(0.2,()=>{ __safe(); }); }
    const q=__w.awR().inc.lamp, el=q.el&&q.el.boss2; __kill(q.el,12); __ws(0.3,()=>{ __safe(); }); const t=ovTxt(); __cl(); return {lit:__w.awSv().lit,el,done:__w.awSv().inc.lamp,t:t.slice(0,200),gun:__w.a3.gun}; });
  ok(r.lit.join()==='1,1,1'&&/등불 도둑 대장/.test(r.el)&&r.done===2,'등롱 3개 (켜진 등롱도 불씨가 돼요) → 등불 도둑 대장 → 사건 해결',r);
  ok(/깃털/.test(r.t)&&r.gun===1,'해결 카드 · 단서 1 쇠 까마귀 깃털 · 상자 총',r);
  // ---- 5) 사건 2: 장독대 숨바꼭질 (방울 → 덜컹대는 장독 · 5번)
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.en=[]; const P=__w.A3_INC.jar; __w.tp(P.x,P.y+150); __ws(0.3,()=>{ __safe(); }); const q=()=>__w.awR().inc.jar; const on=!!(q()&&q().on);
    const wi=(q().cur+1)%8, wj=__w.a3JarXY(P,wi); __w.tp(wj[0],wj[1]); __ws(0.1,()=>{ __safe(); }); const wrong=__j.J.toast&&__j.J.toast.s; __w.tp(P.x,P.y+150); __ws(0.1,()=>{ __safe(); });
    __ws(4,()=>{ __safe(); return q().rat===1; }); const rat=q().rat, tg=__w.awTarget().n; return {on,wrong,rat,tg}; });
  ok(r.on&&/빈 장독/.test(r.wrong||'')&&r.rat===1&&/덜컹대는 장독/.test(r.tg),'장독대 사건 · 빈 장독 · 방울이 울리면 숨은 장독이 덜컹대요',r);
  await pg.evaluate(()=>{ const P=__w.A3_INC.jar, q=__w.awR().inc.jar; q.shk=1; __w.tp(P.x-40,P.y+170); __ws(0.05,()=>{ __safe(); }); }); await shot('06_incident_jars');
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, P=__w.A3_INC.jar, q=()=>__w.awR().inc.jar; const got=[]; let pops=0;
    for(let n=0;n<5;n++){ __ws(5,()=>{ __safe(); return q().rat===1; }); const j=__w.a3JarXY(P,q().cur); __w.tp(j[0],j[1]); __ws(0.1,()=>{ __safe(); }); if(q().pop){ pops++; __kill(q().pop,10); } __w.tp(P.x,P.y+150); __ws(0.1,()=>{ __safe(); }); got.push(__w.awSv().jf|0); }
    const el=q().el, en=el&&el.boss2; if(el) __kill(el,12); __ws(0.3,()=>{ __safe(); }); const t=ovTxt(); __cl(); return {got,pops,en,done:__w.awSv().inc.jar,t:t.slice(0,220)}; });
  ok(r.pops===5&&r.got.join()==='1,2,3,4,5'&&/장독 지킴이/.test(r.en)&&r.done===2,'숨바꼭질 도깨비를 5번 찾아요 (매번 다른 장독) → 장독 지킴이 → 해결',r);
  ok(/방울 조각/.test(r.t)&&/쪽지/.test(r.t),'단서 2 · 깨진 방울 조각 + 째깍의 쪽지',r);
  // ---- 6) 사건 3: 홍교 수레 (곁에서 밀기 · 멀어지면 뒤로 · 노리꾼)
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.en=[]; const c0=__w.a3CartPos(0); __w.tp(c0.x-60,c0.y+30); __ws(0.3,()=>{ __safe(); }); const q=()=>__w.awR().inc.cart; const on=!!(q()&&q().on);
    __ws(4,()=>{ __safe(); const c=__w.a3CartPos(__w.awSv().cf); h.x=c.x-60; h.y=c.y+30; D.en.filter(e=>!e.dead&&!q().foes.includes(e)).forEach(e=>e.dead=true); }); const f1=__w.awSv().cf;
    const c=__w.a3CartPos(f1); const e=__w.rdFoe('gob',c.x+20,c.y+10,{}); e.spd=0; e.hp=e.max=9999; e.awz='cart'; q().foes.push(e); h.x=c.x-420; h.y=c.y+60; __ws(1.5,()=>{ __safe(); h.x=c.x-420; h.y=c.y+60; }); const f2=__w.awSv().cf; e.dead=true; return {on,f1:Math.round(f1),f2:Math.round(f2),obj:__w.awObjTxt(),tg:__w.awTarget().n}; });
  ok(r.on&&r.f1>120&&r.f2<r.f1,'수레 곁에 있으면 굴러가요 · 멀어지면 도깨비가 뒤로 끌어가요 ('+r.f1+' → '+r.f2+')',r);
  await pg.evaluate(()=>{ const D=__w.WD, h=D.h, q=__w.awR().inc.cart; const c=__w.a3CartPos(__w.awSv().cf); h.x=c.x-70; h.y=c.y+40; __ws(0.6,()=>{ __safe(); h.x=c.x-70; h.y=c.y+40; }); }); await shot('07_incident_cart');
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, q=()=>__w.awR().inc.cart; let en='';
    __ws(60,()=>{ __safe(); const Q=q(); if(!Q) return true; if(Q.el&&!Q.el.dead){ en=Q.el.boss2; Q.el.hp=1; h.x=Q.el.x-90; h.y=Q.el.y; return; } const c=__w.a3CartPos(__w.awSv().cf); h.x=c.x-60; h.y=c.y+30; return __w.awSv().inc.cart>=2; });
    const t=ovTxt(); __cl(); return {done:__w.awSv().inc.cart,en,t:t.slice(0,260),st:__w.a3.st,tg:__w.awTarget().n,open:__w.AW_CFG.a3w.bossOpen()}; });
  ok(r.done===2&&/수레 노리꾼/.test(r.en),'반쯤 가면 홍교 수레 노리꾼 → 다리를 건너면 해결',r);
  ok(/사당 지도/.test(r.t)&&r.st===2&&r.open&&/우두둑/.test(r.tg),'단서 3개 → 방울 결계가 풀려요 · 화살표: 달빛 사당 · 우두둑',r);
  // ---- 7) 넓은 보스 아레나 · 도깨비 왕 우두둑
  r=await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; __w.tp(__w.A3_BOSS.x,__w.A3_BOSS.y+170); __ws(0.3); const T=__boss.TB; return {sc:__st.SC,kind:T&&T.kind,wide:__boss.wide,Wv:__boss.W,props:T&&[...new Set(T.props.map(p=>p.k))],hud:T&&T.o.hud}; });
  ok(r.sc==='boss'&&r.kind==='dok'&&r.wide&&r.wide.aw>=2*r.Wv-2&&/우두둑/.test(r.hud),'달빛 사당 → 넓은 보스 아레나 도깨비 왕 우두둑',r);
  ok(r.props.includes('lpost')&&r.props.includes('ctop')&&!r.props.includes('crate'),'아레나 소품: 등롱 기둥 · 돌탑 · 장승 · 장독대',r.props);
  r=await pg.evaluate(()=>{ const T=__boss.TB, h=T.h, b=T.b, out={}; const reset=()=>{ T.marks=[]; T.dk.rings=[]; T.dk.sweep=null; b.st='idle'; b.stT=999; b.club=null; };
    reset(); __boss.pat('slam'); out.slam=T.marks.map(m=>m.kind+':'+m.d); __bs(1.3,()=>{ h.inv=1; h.hp=h.maxHp; }); out.slamLog=T.log.filter(e=>e[1]==='slam').length;
    reset(); __boss.pat('ring'); out.ringT=T.marks.map(m=>m.kind); __bs(1.2,()=>{ h.inv=1; h.hp=h.maxHp; }); out.rings=T.dk.rings.length; out.gap=T.dk.rings[0]&&T.dk.rings[0].gw;
    reset(); __boss.pat('tri'); out.tri=T.marks.map(m=>m.kind); __bs(1.5,()=>{ h.inv=1; h.hp=h.maxHp; }); out.triLog=T.log.filter(e=>e[1]==='tri').length;
    reset(); __boss.pat('spin'); out.spin=T.marks.map(m=>m.kind); let sw=0, a0=null, a1=null; __bs(3,()=>{ h.inv=1; h.hp=h.maxHp; if(T.dk.sweep){ sw=1; if(a0==null) a0=T.dk.sweep.a; a1=T.dk.sweep.a; } return sw&&b.st==='idle'; }); out.sw=sw; out.turn=Math.round(Math.abs(a1-a0)*100)/100;
    // 방울 고리: 빈틈에 서 있으면 안 다쳐요 · 고리 위에 서 있으면 다쳐요
    reset(); h.inv=0; h.roll=0; h.hp=h.maxHp; const R={x:b.x,y:b.y,r:150,w:0,spd:0,max:9999,gap:0,gw:1.0,hit:false}; T.dk.rings.push(R); h.x=b.x+150; h.y=b.y; const hp0=h.hp; __bs(0.05); const inGap=h.hp===hp0; reset(); const R2=Object.assign({},R,{hit:false,gap:Math.PI}); T.dk.rings.push(R2); h.inv=0; h.x=b.x+150; h.y=b.y; __bs(0.05); out.inGap=inGap; out.onRing=h.hp<hp0; reset(); h.hp=h.maxHp; return out; });
  ok(r.slam[0]&&/^slam:1\.1/.test(r.slam[0])&&r.slamLog>=1,'패턴 1 방망이 내려찍기: 파란 원 1.1초 → 쾅',r);
  ok(r.ringT[0]==='bell'&&r.rings===1&&r.gap>0.8,'패턴 2 방울 소리 고리: 예고 → 빈틈 있는 고리',r);
  ok(r.inGap&&r.onRing,'고리 빈틈에 서 있으면 무사 · 고리에 닿으면 다쳐요',r);
  ok(r.tri[0]==='tri'&&r.triLog>=1,'패턴 3 도깨비불 삼각: 파란 삼각 예고 → 선을 따라 불',r);
  ok(r.spin[0]==='fan'&&r.sw&&Math.abs(r.turn-6.28)<0.2,'패턴 4 방망이 회전: 둥근 예고 → 한 바퀴 휩쓸기',r);
  await pg.evaluate(()=>{ const T=__boss.TB, h=T.h, b=T.b; T.marks=[]; b.st='idle'; b.stT=999; __boss.pat('tri'); __boss.pat('slam'); __bs(0.6,()=>{ h.inv=1; h.hp=h.maxHp; }); }); await bshot('08_boss_phase1');
  // 지면 이어하기: 진 뒤 다시 다가가면 깎은 체력 그대로
  r=await pg.evaluate(()=>new Promise(res=>{ const T=__boss.TB; T.marks=[]; T.b.st='idle'; T.b.stT=999; T.b.hp=Math.round(T.b.max*0.8); T.h.inv=0; T.h.roll=0; __boss.heroHp(1); __boss.hurt(1); for(let i=0;i<200;i++){ __boss.step(0.025); if(document.getElementById('bClose')) break; } const lt=ovTxt(); const b=document.getElementById('bClose'); if(b) b.click();
    setTimeout(()=>{ const D=__w.WD; const o={lt:lt.slice(0,60),sc:__st.SC,map:D&&D.map,hp:__w.a3.dokHp}; __w.tp(__w.A3_BOSS.x,__w.A3_BOSS.y+170); __ws(0.3); o.sc2=__st.SC; o.hp2=__boss.TB&&__boss.TB.b.hp; res(o); },500); }));
  ok(r.map==='a3w'&&r.hp>0&&r.sc2==='boss'&&r.hp2===r.hp,'지면 사당 앞으로 · 다시 다가가면 깎은 체력 그대로 이어서',r);
  r=await pg.evaluate(()=>{ const T=__boss.TB, h=T.h, b=T.b; T.marks=[]; b.st='idle'; b.stT=0.2; b.hp=Math.round(b.max*0.51); __bs(10,()=>{ h.inv=1; h.hp=h.maxHp; return b.ph>1; }); const ban=T.banner&&T.banner.s; __bs(6,()=>{ h.inv=1; h.hp=h.maxHp; return T.vents.some(v=>v.st==='tele'||v.st==='blow'); });
    const out={ph:b.ph,ban,vent:T.vents.filter(v=>v.st!=='hide').length}; T.marks=[]; b.st='idle'; b.stT=999; __boss.pat('slam'); __bs(1.6,()=>{ h.inv=1; h.hp=h.maxHp; }); out.slam2=T.log.filter(e=>e[1]==='slam').length;
    T.marks=[]; T.dk.rings=[]; b.st='idle'; b.stT=999; __boss.pat('ring'); __bs(1.0,()=>{ h.inv=1; h.hp=h.maxHp; }); out.rings2=T.dk.rings.length; out.gaps=T.dk.rings.map(R=>Math.round(R.gap*100)/100);
    T.marks=[]; T.dk.rings=[]; b.st='idle'; b.stT=999; __boss.pat('tri'); const m=T.marks[0]; const p0=JSON.stringify(m.a0); __bs(0.5,()=>{ h.inv=1; }); out.rot=m.rot; T.marks=[]; b.st='idle'; b.stT=999; T.dk.sweep=null; __boss.pat('spin'); let a0=null,a1=null; __bs(4,()=>{ h.inv=1; h.hp=h.maxHp; if(T.dk.sweep){ if(a0==null) a0=T.dk.sweep.a; a1=T.dk.sweep.a; } return a0!=null&&b.st==='idle'; }); out.turn2=Math.round(Math.abs(a1-a0)*100)/100; return out; });
  ok(r.ph===2&&/등롱/.test(r.ban)&&r.vent>=3,'50% 아래 2단계: 등롱이 꺼지고 바닥 도깨비불',r);
  ok(r.slam2>=2&&r.rings2===3&&Math.abs(Math.abs(r.gaps[1]-r.gaps[0])-3.14)<0.05&&r.rot>0&&Math.abs(r.turn2-9.42)<0.25,'2단계 패턴: 내려찍기 두 번 · 고리 세 겹 엇갈린 빈틈 · 삼각이 돌아요 · 회전 한 바퀴 반',r);
  await pg.evaluate(()=>{ const T=__boss.TB, h=T.h, b=T.b; T.marks=[]; T.dk.rings=[]; b.st='idle'; b.stT=999; h.x=b.x-230; h.y=b.y+150; __boss.pat('ring'); __boss.pat('tri'); __bs(1.3,()=>{ h.inv=1; h.hp=h.maxHp; }); }); await bshot('09_boss_phase2');
  r=await pg.evaluate(()=>new Promise(res=>{ const T=__boss.TB; __boss.setHp(0); for(let i=0;i<400;i++){ T.h.hp=T.h.maxHp; T.h.inv=1; __boss.step(0.025); if(document.getElementById('tbWin')) break; } const wt=ovTxt(); const b=document.getElementById('bClose'); if(b) b.click();
    setTimeout(()=>{ const D=__w.WD; const o={wt:wt.slice(0,40),sc:__st.SC,map:D&&D.map,ov:ovTxt().slice(0,260),a3:Object.assign({},__w.a3,{aw:0})}; o.bank=__j.save.bank; __cl(); o.u=__w.wmU(); o.wm=__w.wmObjText(); o.obj=__w.wmObj(); res(o); },600); }));
  ok(/우두둑을 달랬어요/.test(r.wt)&&r.sc==='wild'&&r.map==='a3w','보스 승리 → 달빛 솔숲으로',r);
  ok(/봉인 조각/.test(r.ov)&&/살림골/.test(r.ov)&&/400/.test(r.ov)&&r.a3.done===1&&r.a3.seal===1&&r.a3.dok===1,'해결 카드: $400 · +400 · 봉인 조각 · 연이 「이건 살림골이야」',r);
  ok(r.obj===6&&/6 살림골 문/.test(r.wm.t),'세계 지도 다음 목표: 6 살림골 문',r);
  await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; __w.tp(__w.A3_BOSS.x-120,__w.A3_BOSS.y+220); __ws(0.6,()=>{ __safe(); }); }); await shot('10_ending',true);
  // ---- 8) 해결 뒤: 고을 문 → 등불이 환한 도깨비 고을
  r=await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; const tg=__w.awTarget().n; __w.tp(__w.A3_GATE.x,__w.A3_GATE.y); __ws(0.3); const D2=__w.WD; return {tg,map:D2.map,lit:__w.a3Lit(),hub:__w.a3Hub(),htg:__w.wTarget().n}; });
  ok(/도깨비 고을/.test(r.tg)&&r.map==='jo'&&r.hub&&r.lit===8&&/초롱 할배/.test(r.htg),'해결 뒤 고을 문 → 도깨비 고을 · 등불 8/8 · 초롱 할배에게 알리기',r);
  await pg.evaluate(()=>{ __w.tp(1100,1000); __ws(0.3); }); await shot('11_hub_lit');
  // ---- 9) 붉은 협곡 낡은 문틀 길 · 예전 흐름 그대로
  r=await pg.evaluate(()=>{ const S=__j.save, a3=S.a3; S.a3={st:0,v:1}; __w.awEnter({map:'a2w'}); const keys=__w.WD.map==='a2w'?__w.wPois().map(p=>p.key):[]; __w.tp(__w.A2_BOSS.x,__w.A2_BOSS.y+30); __ws(0.3); const m=__w.WD.map; S.a3=a3; return {keys,m}; });
  ok(r.keys.includes('a3door')&&r.m==='jo','2막 끝 붉은 협곡 낡은 문틀(톱니 인장) → 조선 문 · 도깨비 고을',r);
  r=await pg.evaluate(()=>{ const S=__j.save; window.__noA3W=true; const o1=__w.a3Ok(); window.__noA3W=false; const a2=S.a2; S.a2=null; const o2=__w.a3Ok(); S.a2=a2; return {o1,o2}; });
  ok(!r.o1&&!r.o2,'__noA3W · 2막 미해결 세이브는 예전 조선(싸우는 고을) 그대로',r);
  ok(!errs.length,'콘솔 오류 없음',errs.slice(0,4));
  await A.br.close();
}
(async()=>{ await run({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},'_phone'); await run({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desk');
  fs.writeFileSync(ROOT+'test/out_v1815.json',JSON.stringify(NUM,null,1)); console.log('NUM',JSON.stringify(NUM));
  console.log('RESULT v1815: '+pass+' pass, '+fail+' fail'); process.exit(fail?1:0); })().catch(e=>{ console.log('ERR',e); process.exit(1); });
