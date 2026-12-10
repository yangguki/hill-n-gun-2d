// v18-16 넓은 화면 기본 켜짐: 월드 0.79배 · HUD/조작 0.85배 · ?wide=0 이면 예전 화면 · 데스크톱 마우스 조준 · 오른쪽 위 버튼 누르는 영역 44px
const L=require('./lib.js'), fs=require('fs');
const ROOT='/workspace/healngun-western-demo/v17/', SH=ROOT+'shots/v1816/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x).slice(0,300):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x).slice(0,900):''); } };
const SIM=`window.__ws=(sec)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(__st.SC==='wild') __w.stepWild(0.025); else if(__st.SC==='boss') __boss.step(0.025); else break; } };
window.__cl=()=>{ for(let i=0;i<6;i++){ const b=document.getElementById('bClose'); if(b) b.click(); else break; } };`;
const BAN=[String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)];
const FILE='file:///workspace/healngun-western-demo/v17/index.html';
async function open(vp,q){ const A=await L.launch({journey:true,story:true,act1:true,road:true,a1w:true,vp}); const pg=A.pg, errs=[];
  pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{ if(m.type()==='error'&&!/favicon|ERR_FILE|net::/.test(m.text())) errs.push(m.text()); }); pg.on('dialog',d=>d.accept());
  await pg.goto(FILE+q); await W(900); await pg.evaluate(SIM);
  await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); __cl(); window.__freeze=true; });
  const cv=await pg.evaluate(()=>{ const r=document.getElementById('c').getBoundingClientRect(); return {l:r.left,t:r.top,k:r.width/__wide.W,W:__wide.W,H:__wide.H}; });
  const fire=(type,id,x,y,pty)=>pg.evaluate((type,id,x,y,pty)=>{ document.getElementById('c').dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:pty||'touch',clientX:x,clientY:y,bubbles:true,cancelable:true,button:0})); },type,id,cv.l+x*cv.k,cv.t+y*cv.k,pty);
  return {A,pg,errs,cv,fire}; }
const toA3=pg=>pg.evaluate(()=>{ const S=__j.save; S.j.tut.move=1; S.a1={done:1,board:1,st:7,clue:[1,1,1],log:{board:1},v:1,bob:1,paid:1}; S.j.caught=Object.assign(S.j.caught||{},{0:1,1:1}); S.a2={st:3,v:1,fox:1,done:1}; const jo=S.w.jo; jo.boss=1; jo.seal=1; jo.comp=1; jo.gold=1; jo.wit=1; jo.clue=[1,1,1]; S.a3={st:1,v:1,met:1}; __w.awEnter({map:'a3w'}); __ws(0.2); __w.WD.en=[]; });
async function shot(pg,n){ await pg.evaluate(()=>{ if(__j.J) __j.J.toast=null; if(__st.SC==='wild'&&__w.WD){ __w.WD.banner=null; __w.WD.tr=null; __w.WD.fadeIn=0; __w.drawWild(performance.now()/1000); } else if(__st.SC==='boss'){ __boss.TB.banner=null; __boss.draw(); } }); await W(350); await pg.screenshot({path:SH+n}); }

async function run(vp,suf){
  if(suf==='_phone'){
    const src=fs.readFileSync(ROOT+'index.html','utf8');
    ok(/NET_V=13,/.test(src)&&/TM_V=17,/.test(src),'NET_V 13 · TM_V 17 그대로');
    ok(!BAN.some(w=>src.includes(w)),'금지어 없음');
    ok(/CACHE='hng-v18-18'/.test(fs.readFileSync(ROOT+'sw.js','utf8')),'캐시 이름 hng-v18-18');
    ok(/ponb\.js pwide\.js pui\.js paw\.js/.test(fs.readFileSync(ROOT+'build.sh','utf8')),'build.sh 에 pwide.js (ponb.js 뒤 · pui.js 앞)');
  }
  // ---------- 기본 = 넓은 화면
  let {A,pg,errs,cv,fire}=await open(vp,'');
  let r=await pg.evaluate(()=>({vs:__wide.vs,hs:__wide.hs,on:__wide.on}));
  ok(r.on&&r.vs===0.79&&r.hs===0.85,'기본(플래그 없음): 넓은 화면 켜짐 · 월드 0.79 · HUD 0.85',r);
  await toA3(pg);
  // 보이는 월드 범위 = W/0.79 × H/0.79
  r=await pg.evaluate(()=>{ const D=__w.WD; __w.tp(2300,1960); __ws(0.3); const z=__wide.vs; return {map:D.map,cam:[D.cam.x,D.cam.y],vw:__wide.W/z,vh:__wide.H/z,hero:[D.h.x,D.h.y]}; });
  const lin=1/0.79;
  ok(r.map==='a3w'&&Math.abs(r.vw/cv.W-lin)<0.001,'달빛 솔숲: 화면에 보이는 월드 가로·세로가 '+lin.toFixed(3)+'배 (면적 '+((lin*lin-1)*100).toFixed(0)+'% 더)',r);
  await shot(pg,'01_wild_a3'+suf+'.png');
  // 가장자리: 네 모서리로 가서 화면 네 귀퉁이 픽셀이 바탕색인지 (틈 없음) — 카메라 범위 검사
  r=await pg.evaluate(()=>{ const M=__w.WMAPS.a3w, z=__wide.vs, out=[]; for(const [x,y] of [[5,5],[M.w-5,5],[5,M.h-5],[M.w-5,M.h-5],[M.w/2,5]]){ __w.tp(x,y); __ws(0.5); const c=__w.WD.cam; out.push({x,y,cam:[Math.round(c.x),Math.round(c.y)],inMap:c.x>=-0.5&&c.y>=-0.5&&c.x+__wide.W/z<=M.w+0.5&&c.y+__wide.H/z<=M.h+0.5}); } return out; });
  ok(r.every(o=>o.inMap),'지도 가장자리 다섯 곳: 보이는 범위가 지도 밖으로 나가지 않아요 (틈 없음)',r);
  await pg.evaluate(()=>{ __w.tp(5,__w.WMAPS.a3w.h-5); __ws(0.5); }); await shot(pg,'05_edge_corner'+suf+'.png');
  // 조작: 이동 스틱 — 손가락 위치에 스틱이 그려져요 (아래 왼쪽 · 위쪽 왼쪽)
  await pg.evaluate(()=>{ __w.tp(2300,1960); __ws(0.3); __w.WD.en=[]; });
  const stickAt=async(sx,sy)=>{ await fire('pointerdown',11,sx,sy); const st=await pg.evaluate(()=>{ const s=__ctS.mv; if(!s) return null; const k=__wide.hs; return {bx:s.bx,by:s.by,vx:k*s.bx,vy:__wide.H-k*(__wide.H-s.by)}; }); await fire('pointerup',11,sx,sy); return st; };
  const s1=await stickAt(0.85*112,cv.H-0.85*88), s2=await stickAt(120,150);
  ok(s1&&Math.abs(s1.vx-0.85*112)<1.5&&Math.abs(s1.vy-(cv.H-0.85*88))<1.5&&s2&&Math.abs(s2.vx-120)<1.5&&Math.abs(s2.vy-150)<1.5,'이동 스틱: 아래 왼쪽 · 위쪽 왼쪽 모두 손가락 밑에 그려져요',{s1,s2});
  // 오른쪽 위 DOM 버튼: 보이는 크기 0.85배 · 누르는 영역 44px 이상
  r=await pg.evaluate(()=>{ const m=document.getElementById('mini'); const bs=[...m.querySelectorAll('button')].filter(b=>getComputedStyle(b).display!=='none');
    return bs.map(b=>{ const r=b.getBoundingClientRect(), cs=getComputedStyle(b,'::after'); const ex=(parseFloat(cs.left)||0)*0; const hx=-parseFloat(cs.left), hy=-parseFloat(cs.top); const mr=m.getBoundingClientRect(), k=mr.width/m.offsetWidth;
      return {id:b.id,vis:[Math.round(r.width),Math.round(r.height)],hit:[Math.round(r.width+2*hx*k),Math.round(r.height+2*hy*k)]}; }); });
  ok(r.length>=4&&r.every(b=>b.hit[0]>=44&&b.hit[1]>=44)&&r.every(b=>b.vis[0]<44||suf==='_desk'),'오른쪽 위 버튼: 누르는 영역 가로·세로 44px 이상',r);
  // 미니맵 탭 (보이는 미니맵 가운데)
  r=await pg.evaluate(()=>{ const q=__w.WD.miniRect, k=__wide.hs; return {vx:__wide.W-k*(__wide.W-(q.x+q.w/2)),vy:k*(q.y+q.h/2)}; });
  await fire('pointerdown',12,r.vx,r.vy); await W(300);
  let wm=await pg.evaluate(()=>!!(__w.WMS&&__w.WMS.open));
  ok(wm,'미니맵 탭 → 세계 지도 열려요',{wm});
  await pg.evaluate(()=>{ if(__w.WMS&&__w.WMS.open) __w.wmClose(); __cl(); });
  // 총 슬롯 (왼쪽 위) 탭
  r=await pg.evaluate(()=>{ const G=__w.G; __w.gEqGun(); if(!G.bag.some(q=>q.s==='gun')) G.bag.push(__w.gMk('gun',1,1,'shotgun')); const guns=G.bag.filter(q=>q.s==='gun'); G.qs=[G.eq.gun.id,null,null]; __w.gQsSet(1,guns[0].id); const k=__wide.hs; return {qs:G.qs.slice(),eq:G.eq.gun&&G.eq.gun.id,vx:k*34,vy:k*100}; });
  await fire('pointerdown',13,r.vx,r.vy); await fire('pointerup',13,r.vx,r.vy); await W(100);
  const eq1=await pg.evaluate(()=>__w.G.eq.gun&&__w.G.eq.gun.id);
  ok(r.eq&&eq1&&eq1!==r.eq,'총 슬롯(왼쪽 위) 탭 → 다음 총으로 바뀌어요',{before:r.eq,after:eq1});
  // 1막 뜨거운 황야 · 고을
  await pg.evaluate(()=>{ const S=__j.save; S.a1={st:1,v:1}; S.a2=null; S.a3=null; S.w.jo.boss=0; __w.awEnter({map:'a1w'}); __ws(0.3); __w.WD.en=[]; });
  r=await pg.evaluate(()=>({map:__w.WD.map})); ok(r.map==='a1w','1막 뜨거운 황야 들어감',r);
  await shot(pg,'02_wild_a1'+suf+'.png');
  await pg.evaluate(()=>{ const S=__j.save; S.a1={done:1,board:1,st:7,clue:[1,1,1],log:{board:1},v:1,bob:1,paid:1}; S.a2={st:3,v:1,fox:1,done:1}; S.a3={st:1,v:1,met:1}; const jo=S.w.jo; jo.boss=1; jo.seal=1; jo.comp=1; __w.a3EnterHub('town'); __ws(2.0); if(__w.WD){ __w.WD.tr=null; __w.WD.fadeIn=0; } __w.tp(1100,1000); __ws(0.3); });
  r=await pg.evaluate(()=>({map:__w.WD.map,hub:__w.a3Hub()})); ok(r.map==='jo'&&r.hub,'도깨비 고을 들어감',r);
  await shot(pg,'03_hub'+suf+'.png');
  // 보스 아레나 · 구르기 버튼
  await pg.evaluate(()=>{ __j.save.a3.st=2; __w.awEnter({map:'a3w'}); for(const k of ['lamp','jar','cart']) __w.awSv().inc[k]=2; __w.tp(__w.A3_BOSS.x,__w.A3_BOSS.y+170); __ws(0.4); });
  r=await pg.evaluate(()=>({sc:__st.SC,wide:!!(__boss.TB&&__boss.TB.wide)})); ok(r.sc==='boss'&&r.wide,'넓은 보스 아레나',r);
  await shot(pg,'04_boss'+suf+'.png');
  const rb=await pg.evaluate(()=>{ const b=__ctS.btns().find(b=>b.id==='roll'), k=__wide.hs; return b?{vx:__wide.W-k*(__wide.W-b.x),vy:__wide.H-k*(__wide.H-b.y)}:null; });
  let rolled=false; if(rb){ const c0=await pg.evaluate(()=>__boss.TB.h.rollCd); await fire('pointerdown',14,rb.vx,rb.vy); await W(60); rolled=await pg.evaluate(c=>{ const h=__boss.TB.h; return h.roll>0||h.rollCd>c; },c0); await fire('pointerup',14,rb.vx,rb.vy); }
  ok(!!rb&&rolled,'구르기 버튼 탭 (보이는 버튼 위치) → 구르기',{rb,rolled});
  // 데스크톱 마우스 조준: 마우스 아래 월드 지점 쪽으로 조준
  if(suf==='_desk'){
    const aimChk=async(label)=>{ const o=await pg.evaluate(()=>{ const sc=__st.SC; const h=sc==='boss'?__boss.TB.h:__w.WD.h; const c=sc==='boss'?(__boss.TB.cam||{x:0,y:0}):{x:__w.WD.cam.x,y:__w.WD.cam.y}; return {sc,h:[h.x,h.y],c:[c.x,c.y],z:__wide.vs}; });
      const sx=o.h[0]?0:0; const px=(o.h[0]-o.c[0])*o.z+160*o.z, py=(o.h[1]-6-o.c[1])*o.z-90*o.z; // 판초 오른쪽 위 방향의 화면 점
      await pg.mouse.move(cv.l+px*cv.k,cv.t+py*cv.k); await pg.evaluate(()=>{ window.__freeze=false; }); await W(300); await pg.evaluate(()=>{ window.__freeze=true; });
      const a=await pg.evaluate(()=>{ const h=__st.SC==='boss'?__boss.TB.h:__w.WD.h; const MW=__wide.mouseWorld(); return {raw:__wide.rawAim(h).ang,seen:__ctS.mouse.seen,mouse:[__ctS.mouse.x,__ctS.mouse.y],MW,h:[h.x,h.y-6],cam:__wide.cam()}; }).then(o=>{ global.__dbg=o; return o.raw; });
      const d0=global.__dbg;
      const want=Math.atan2((d0.MW.y)-d0.h[1],(d0.MW.x)-d0.h[0]); let d=Math.abs(a-want)%(2*Math.PI); if(d>Math.PI) d=2*Math.PI-d; return {px,py,o,dbg:global.__dbg,label,aim:Math.round(a*100)/100,want:Math.round(want*100)/100,diffDeg:Math.round(d*180/Math.PI)}; };
    // back to wild
    const r1=await aimChk('boss');
    ok(r1.diffDeg<=3,'데스크톱 마우스 조준(보스 아레나): 마우스 아래 지점을 향해요',r1);
    await pg.evaluate(()=>{ if(__st.SC==='boss') __boss.quit(); }); await W(400); await pg.evaluate(()=>{ __w.awEnter({map:'a3w'}); __w.tp(2300,1960); __ws(0.3); __w.WD.en=[]; window.__freeze=true; });
    const gw=await pg.evaluate(()=>{ const h=__w.WD.h, c=__w.WD.cam, z=__wide.vs; return {px:(h.x-c.x)*z-140*z,py:(h.y-6-c.y)*z+100*z}; });
    await pg.mouse.move(cv.l+gw.px*cv.k,cv.t+gw.py*cv.k); await pg.evaluate(()=>{ window.__freeze=false; }); await W(300); await pg.evaluate(()=>{ window.__freeze=true; });
    const rw=await pg.evaluate(()=>{ const h=__w.WD.h, MW=__wide.mouseWorld(), raw=__wide.rawAim(h).ang, want=Math.atan2(MW.y-(h.y-6),MW.x-h.x); let d=Math.abs(raw-want)%(2*Math.PI); if(d>Math.PI) d=2*Math.PI-d; return {map:__w.WD.map,raw:Math.round(raw*100)/100,want:Math.round(want*100)/100,diffDeg:Math.round(d*180/Math.PI)}; });
    ok(rw.map==='a3w'&&rw.diffDeg<=3,'데스크톱 마우스 조준(달빛 솔숲): 마우스 아래 지점을 향해요',rw);
  }
  // 오른쪽 아래 '총 바꾸기' 버튼 (퀵 슬롯 총 2개일 때) · 폭탄 버튼: 보이는 버튼 위치에서 탭
  await pg.evaluate(()=>{ const S=__j.save; S.a1={done:1,board:1,st:7,clue:[1,1,1],log:{board:1},v:1,bob:1,paid:1}; S.a2={st:3,v:1,fox:1,done:1}; S.a3={st:1,v:1,met:1}; __w.awEnter({map:'a3w'}); __ws(0.5); __w.WD.en=[]; __j.save.j.ctl.dyn=true; });
  r=await pg.evaluate(()=>{ const G=__w.G; __w.gEqGun(); const a=__w.gMk('gun',1,1,'shotgun'); G.bag.push(a); __w.gQsSet(1,a.id); const b=__ui.uiGunBtn(); if(!b) return {b:null}; const k=__wide.hs; return {b,vx:__wide.W-k*(__wide.W-b.x),vy:__wide.H-k*(__wide.H-b.y),e0:G.eq.gun&&G.eq.gun.id}; });
  if(r.b){ await fire('pointerdown',31,r.vx,r.vy); await fire('pointerup',31,r.vx,r.vy); await W(100); }
  const ge=await pg.evaluate(()=>__w.G.eq.gun&&__w.G.eq.gun.id);
  ok(r.b&&ge&&ge!==r.e0,"오른쪽 아래 '총 바꾸기' 버튼 탭 (보이는 버튼 위치) → 다음 총",{b:r.b,before:r.e0,after:ge});
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; h.dynCd=0; const b=__ctS.btns().find(q=>q.id==='dyn'); if(!b) return {b:null}; const k=__wide.hs; const n0=D.dyn.length; return {b,vx:__wide.W-k*(__wide.W-b.x),vy:__wide.H-k*(__wide.H-b.y),n0,hx:h.x,hy:h.y}; });
  let bm=null; if(r.b){ await fire('pointerdown',32,r.vx,r.vy); await fire('pointermove',32,r.vx+2,r.vy+1); await fire('pointerup',32,r.vx+2,r.vy+1); await W(60);
    bm=await pg.evaluate(n0=>{ const D=__w.WD; const d=D.dyn[D.dyn.length-1]; return {n:D.dyn.length-n0,tx:d&&Math.round(d.x),ty:d&&Math.round(d.y)}; },r.n0); }
  ok(r.b&&bm&&bm.n>=1,'폭탄 버튼 탭 (보이는 버튼 위치, 살짝 흔들림) → 던져요',{bm});
  ok(!errs.length,'콘솔 오류 없음 (기본)',errs.slice(0,3));
  await A.br.close();
  // ---------- ?wide=0 = 예전 화면
  ({A,pg,errs,cv,fire}=await open(vp,'?wide=0'));
  r=await pg.evaluate(()=>({vs:__wide.vs,hs:__wide.hs,on:__wide.on}));
  ok(!r.on&&r.vs===1&&r.hs===1,'?wide=0: 예전 화면 (월드 1 · HUD 1)',r);
  await toA3(pg);
  r=await pg.evaluate(()=>{ __w.tp(2300,1960); __ws(0.3); const c=__w.WD.cam, h=__w.WD.h; return {dx:Math.round(h.x-c.x-__wide.W/2),dy:Math.round(h.y-c.y-__wide.H*0.55)}; });
  ok(Math.abs(r.dx)<=1&&Math.abs(r.dy)<=1,'?wide=0: 카메라가 예전처럼 판초를 화면 가운데(가로)·55%(세로)에 둬요',r);
  const s3=await stickAt(112,cv.H-88);
  ok(s3&&Math.abs(s3.bx-112)<1.5&&Math.abs(s3.by-(cv.H-88))<1.5,'?wide=0: 이동 스틱 예전 위치',s3);
  await shot(pg,'06_wide0_wild_a3'+suf+'.png');
  ok(!errs.length,'콘솔 오류 없음 (?wide=0)',errs.slice(0,3));
  await A.br.close();
}
(async()=>{ await run({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},'_phone'); await run({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desk');
  console.log('RESULT v1816: '+pass+' pass, '+fail+' fail'); process.exit(fail?1:0); })().catch(e=>{ console.log('ERR',e); process.exit(1); });
