// v17 선인장 동굴 테스트 — 단서(소문 → 박쥐 · 레일 → 입구) · 3층 걸어서 탐험 · 계단 · 모닥불 · 상자 · 미니보스 · 보스 굴착왕 몰
//  · 지름길 · 귀환 호루라기 · 쓰러짐(코인 10% 흘림 · 40초) · 다시 채우기(5분) · 잠금 지역 아님 · 모든 장소에 걸어서 닿음 · 이어하기
const L=require('./lib.js'), H=require('./story_lib.js'), fs=require('fs');
const SH='/workspace/healngun-western-demo/v17/shots/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f) f(); __w.stepWild(0.025); } return __w.WD; };`;
function closeInfo(){ const ov=document.getElementById('ov'), R=ov.getBoundingClientRect(); const b=document.getElementById('bClose');
  if(!b||!ov.classList.contains('show')) return {show:ov.classList.contains('show'),btn:null};
  const r=b.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
  return {show:true,btn:b.id,full:r.top>=R.top-2&&r.bottom<=R.bottom+2&&r.left>=R.left-2&&r.right<=R.right+2&&r.height>8,hit:!!(hit&&(hit===b||b.contains(hit)))}; }
async function fresh(pg){ await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(()=>{ window.__wLog=[]; window.__jLog=[]; window.__gLog=[]; window.__freeze=true; }); }
const shot=async(pg,n)=>{ await pg.evaluate(()=>{ window.__freeze=false; }); await W(260); await pg.evaluate(()=>{ window.__freeze=true; }); await pg.screenshot({path:SH+n}); };
(async()=>{
  const A=await L.launch({journey:true,story:true}); const pg=A.pg; let r;
  await fresh(pg);
  await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); document.getElementById('bClose').click(); __j.save.j.tut=Object.assign(__j.save.j.tut||{},{move:1,shoot:1,roll:1}); });
  // 1) 처음엔 지도에 없음
  r=await pg.evaluate(()=>{ const P=__w.wPois(); __j.save.j.caught[1]=1; const P2=__w.wPois(); return {cave:P.some(p=>p.key==='cave1'),s1:P2.some(p=>p.key==='s1'),found:__w.C.found,rum:__w.C.rum,reg:__w.wRegAt('wild',__w.CV_ENT.x,__w.CV_ENT.y),open:__w.wAllowed(__w.CV_ENT.x,__w.CV_ENT.y+60,'wild')}; });
  ok(!r.cave&&!r.s1&&!r.found&&!r.rum,'처음엔 동굴이 지도에 없어요 (예전 선인장 동굴 샛길도 사라짐)',r);
  ok(r.reg===0&&r.open,'선인장 동굴은 처음부터 열린 모래 황야(잠금 없음)에 있어요',r);
  // 2) 소문: 마차
  r=await pg.evaluate(()=>{ const p=__w.W_SHOP[0]; __w.tp(p[0],p[1]+10); __ws(0.1); const t=document.getElementById('ov').innerText; const c=__w.C.rum; document.getElementById('bClose').click(); __ws(0.05); return {t:t.slice(0,160),rum:c,log:__wLog.filter(q=>q[0]==='rumor')}; });
  ok(r.rum===1&&/박쥐/.test(r.t)&&/레일/.test(r.t),'1단계 소문: 마차 주인이 박쥐 · 레일 이야기 → 작은 지도에 물음표',r);
  // 3) 현장 단서: 레일 자국 · 박쥐 떼
  r=await pg.evaluate(()=>{ const q=__w.CV_RAIL[1]; __w.tp(q[0],q[1]); __ws(0.3); return {clue:__w.C.clue,found:__w.C.found,toast:__j.J.toast&&__j.J.toast.s}; });
  ok(r.clue===1&&!r.found&&/박쥐|레일/.test(r.toast),'2단계 현장 단서: 끊긴 광차 레일 · 박쥐 떼 (아직 입구는 숨어 있음)',r);
  await pg.evaluate(()=>{ __w.tp(1270,210); __ws(0.05); __w.WD.banner=null; __j.J.toast=null; });
  await shot(pg,'01_cave_clue.png');
  // 4) 발견: 가까이 가면 반짝 → 도장
  r=await pg.evaluate(()=>{ __w.tp(__w.CV_ENT.x+20,__w.CV_ENT.y+200); __ws(0.3); const f=__w.C.found, P=__w.wPois(); return {found:f,poi:P.some(p=>p.key==='cave1'),ban:__w.WD.banner&&__w.WD.banner.s,log:__wLog.filter(q=>q[0]==='caveFound').length}; });
  ok(r.found===1&&r.poi&&/발견/.test(r.ban),'3단계 발견: 300px 안에서 반짝 → "선인장 동굴 발견!" · 입구가 지도에',r);
  // 5) 입구 → 1층
  r=await pg.evaluate(()=>{ __w.tp(__w.CV_ENT.x,__w.CV_ENT.y+20); __ws(0.1); const t=document.getElementById('ov').innerText; const has=!!document.getElementById('cvIn'); return {t:t.slice(0,80),has}; });
  ok(r.has&&/선인장 동굴/.test(r.t),'입구에 닿으면 동굴 안내판 (들어가기 · 나중에)',r);
  r=await pg.evaluate(closeInfo); ok(r.full&&r.hit,'동굴 안내판 [나중에] 버튼이 화면 안',r);
  r=await pg.evaluate(()=>{ const xp0=__j.save.j.xp; document.getElementById('cvIn').click(); __ws(0.1); const D=__w.WD; return {map:D.map,cv:D.cv,groups:D.groups.length,en:D.en.length,xp:__j.save.j.xp-xp0,lan:__st.save.story.ev.lantern}; });
  ok(r.map==='cv1'&&r.groups===6&&r.en>=12,'1층 입구층: 무리 6 (박쥐 · 쥐 · 전갈) · 랜턴 없이 입장',r);
  ok(r.xp===15,'층 첫 입장 경험치 +15',r);
  // 6) 모든 층: 장소가 길 위에 있고 걸어서 닿아요 (20px 격자 BFS)
  r=await pg.evaluate(()=>{ const out=[]; for(const f of[1,2,3]){ const G=__w.cvGeo(f), S=__w.cvSpots(f), step=20, nx=Math.ceil(G.w/step), ny=Math.ceil(G.h/step), seen=new Uint8Array(nx*ny);
      const ok=(x,y)=>__w.cvAllowed(f,x,y); const st=S.arrive||S.fromDown; const q=[[Math.round(st.x/step),Math.round(st.y/step)]]; seen[q[0][1]*nx+q[0][0]]=1;
      while(q.length){ const [i,j]=q.pop(); for(const [di,dj] of[[1,0],[-1,0],[0,1],[0,-1]]){ const a=i+di,b=j+dj; if(a<0||b<0||a>=nx||b>=ny||seen[b*nx+a]) continue; if(!ok(a*step,b*step)) continue; seen[b*nx+a]=1; q.push([a,b]); } }
      const reach=(p)=>{ for(let dj=-3;dj<=3;dj++) for(let di=-3;di<=3;di++){ const a=Math.round(p.x/step)+di,b=Math.round(p.y/step)+dj; if(a>=0&&b>=0&&a<nx&&b<ny&&seen[b*nx+a]) return true; } return false; };
      const pts=[]; for(const k in S) pts.push([k,S[k]]); const R=__w.cvGeo(f).by; for(const id of['d','k','l','a2','B']) if(R[id]&&(f===1&&id==='d'||f===2&&(id==='k'||id==='l')||f===3&&(id==='a2'||id==='B'))) pts.push(['chest'+id,__w.cvChestPos(f,id)]);
      for(const g of __w.cvGeo(f).rooms){ if(g.id==='x') continue; pts.push(['room'+g.id,{x:g.cx,y:g.cy}]); }
      const bad=pts.filter(([k,p])=>k!=='short'&&!reach(p)).map(q=>q[0]); out.push({f,n:pts.length,bad}); } return out; });
  ok(r.every(q=>q.bad.length===0),'3개 층: 계단 · 모닥불 · 상자 · 모든 방에 걸어서 닿아요',r);
  // 7) 싸움
  r=await pg.evaluate(()=>{ const D=__w.WD, g=D.groups[0], k0=D.kills, b0=__j.save.bank; __w.tp(g.x+60,g.y+20); const s0=D.shots; __ws(9,()=>{ const Q=__w.WD; Q.h.hp=Math.max(Q.h.hp,4); Q.h.inv=0; }); const shot=D.shots-s0;
    return {kills:D.kills-k0,bank:Math.round(__j.save.bank-b0),shot,kinds:[...new Set(D.en.map(e=>e.kind))],clr:Object.keys(__w.C.fl[1].clr).length}; });
  ok(r.kills>=2&&r.bank>0&&r.shot>5,'동굴 무리와 싸움: 자동 사격 · 코인',r);
  // 8) 보물방 상자 → 전리품 + 올가미
  r=await pg.evaluate(()=>{ const p=__w.cvChestPos(1,'d'), D=__w.WD; for(const e of D.en) e.dead=true; D.en=[]; const n0=__w.G.bag.length; __w.tp(p.x-80,p.y+10); __ws(0.05); __w.tp(p.x,p.y+4); __ws(0.1); const L0=D.loot.length; return {loot:L0,chest:__w.C.fl[1].chest.d,lasso:__st.stHas('lasso'),n0}; });
  ok(r.loot>=1&&r.chest===1,'보물방 상자: 바닥에 등급 빛 전리품',r);
  ok(r.lasso,'선인장 동굴 보물방에서 올가미 해금',r);
  await pg.evaluate(()=>{ const D=__w.WD; __w.tp(D.h.x+60,D.h.y+50); for(const L of D.loot){ L.t=0.3; } __w.WD.banner=null; });
  r=await pg.evaluate(()=>{ const D=__w.WD, n0=__w.G.bag.length+__w.G.mat.reduce((a,b)=>a+b,0); const p=__w.cvChestPos(1,'d'); __w.tp(p.x,p.y+60); __ws(1.6); return {left:D.loot.length,got:__w.G.bag.length+__w.G.mat.reduce((a,b)=>a+b,0)-n0}; });
  ok(r.left===0&&r.got>=1,'가까이 가면 전리품이 빨려 와서 가방으로',r);
  // 9) 계단 ▼ → 2층
  r=await pg.evaluate(()=>{ const S=__w.cvSpots(1); __w.tp(S.down.x,S.down.y); __ws(0.1); const has=!!document.getElementById('cvGo'); if(has) document.getElementById('cvGo').click(); __ws(0.1); const D=__w.WD; return {has,map:D.map,groups:D.groups.length,mini:D.en.filter(e=>e.boss==='mini').length,near:__w.near0}; });
  ok(r.has&&r.map==='cv2'&&r.groups===8&&r.mini===1,'계단 ▼ → 2층 순환로: 무리 8 · 미니보스 1',r);
  await pg.evaluate(()=>{ const D=__w.WD, g=D.groups[0]; __w.tp(g.x-120,g.y+30); __ws(0.4,()=>{ D.h.hp=6; }); D.banner=null; __j.J.toast=null; });
  await shot(pg,'02_cave_floor.png');
  // 10) 미니보스
  r=await pg.evaluate(()=>{ const D=__w.WD, m=D.en.find(e=>e.boss==='mini'), R=__w.cvGeo(2).by.m, xp0=__j.save.j.xp; for(const e of D.en) if(!e.boss) e.dead=true; __w.tp(R.cx-120,R.cy); __ws(0.3,()=>{ D.h.hp=6; });
    const act=m.act; m.hp=20; __ws(4,()=>{ D.h.hp=6; D.h.inv=0.5; }); return {act,dead:m.dead||m.hp<=0,xp:__j.save.j.xp-xp0,miniT:!!__w.C.miniT,loot:D.loot.length,first:__w.C.mini1}; });
  ok(r.act&&r.dead&&r.xp>=40&&r.miniT&&r.loot>=1,'미니보스 왕집게 전갈: 방에 들어가면 깨어나요 → 처치 경험치 +40 · 장비 2개',r);
  // 11) 3층 보스
  r=await pg.evaluate(()=>{ const S=__w.cvSpots(2); __w.tp(S.down.x,S.down.y); __ws(0.1); document.getElementById('cvGo').click(); __ws(0.1); const D=__w.WD; return {map:D.map,groups:D.groups.length,boss:D.en.filter(e=>e.boss==='boss').length,hp:(D.en.find(e=>e.boss)||{}).max}; });
  ok(r.map==='cv3'&&r.groups===5&&r.boss===1&&r.hp===600,'3층 보스층: 무리 5 · 굴착왕 몰 (체력 600)',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, b=D.en.find(e=>e.boss==='boss'), R=__w.cvGeo(3).by.B; for(const e of D.en) if(!e.boss) e.dead=true; __w.tp(R.cx+120,R.cy+20); let under=0,ring=0; __ws(7,()=>{ D.h.hp=6; if(b.under) under++; if(D.esh.length>8) ring++; }); return {act:b.act,under,ring,hp:b.hp}; });
  ok(r.act&&r.under>0&&r.ring>0,'굴착왕 몰: 땅속으로 파고들었다가 튀어나와 바위 고리',r);
  await pg.evaluate(()=>{ const D=__w.WD, b=D.en.find(e=>e.boss==='boss'); b.under=false; b.st='up'; b.stT=3; __w.tp(b.x+150,b.y+40); D.banner=null; });
  await shot(pg,'03_boss.png');
  r=await pg.evaluate(()=>{ const D=__w.WD, b=D.en.find(e=>e.boss==='boss'), xp0=__j.save.j.xp; __gLog.length=0; b.hp=1; b.under=false; b.st='up'; b.stT=3; __ws(3,()=>{ D.h.hp=6; D.h.inv=0.5; b.under=false; if(b.st!=='up'){ b.st='up'; b.stT=3; } });
    const drops=__gLog.filter(q=>q[0]==='drop'&&q[1]==='boss1'); return {dead:b.dead,boss:__w.C.boss,xp:__j.save.j.xp-xp0,drops:drops.map(q=>q[3]),short:__w.wPois().some(p=>p.k==='cshort'),chest:__w.wPois().some(p=>p.k==='cchest'&&p.boss),side:__j.save.j.side.s1}; });
  ok(r.dead&&r.boss===1&&r.xp>=200,'보스 첫 처치: 도장 영구 · 경험치 +200',r);
  ok(r.drops.length===3&&Math.max(...r.drops)>=3,'보스 첫 처치 전리품 3개 · 1개는 영웅 이상 확정',r);
  ok(r.short&&r.chest,'보스를 잡으면 지름길 출구와 보스 상자가 열려요',r);
  r=await pg.evaluate(()=>{ const p=__w.cvChestPos(3,'B'); __gLog.length=0; __w.tp(p.x,p.y); __ws(0.1); const d=__gLog.filter(q=>q[0]==='drop'); return {d:d.map(q=>[q[1],q[3]]),coach:__st.stHas('coach')}; });
  ok(r.d.length===2&&r.d.every(q=>q[1]>=2),'보스 상자(동굴 완주): 2개 모두 희귀 이상',r);
  ok(r.coach,'보스 상자에서 역마차 산탄 해금',r);
  await pg.evaluate(()=>{ const D=__w.WD; for(const L of D.loot) L.got=true; D.loot=[]; const R=__w.cvGeo(3).by.B; __w.tp(R.cx-150,R.cy+30); const its=[__w.gMk('gun',4,4,'rifle'),__w.gMk('hat',3,3),__w.gMk('cloth',2,3),__w.gMk('shoe',1,2),__w.gMk('acc',0,1)]; its.forEach((it,i)=>__w.cvLoot(R.cx+40,R.cy,it,i,its.length)); for(let i=0;i<20;i++){ for(const L of D.loot){ L.t+=0.025; if(L.t<0.5){ L.x+=L.vx*0.025; L.y+=L.vy*0.025; } } } D.loot.forEach((L,i)=>{ L.x=R.cx-40+i*62; L.y=R.cy+(i%2)*26; L.t=0.55; }); D.banner=null; D.bq=[]; __j.J.toast=null; });
  await pg.evaluate(()=>{ let g=0; while(document.getElementById('lvOk')&&g++<20) document.getElementById('lvOk').click(); window.__pend=__j.save.j.pend.slice(); __j.save.j.pend=[]; });
  await shot(pg,'04_loot_drop.png');
  await pg.evaluate(()=>{ __j.save.j.pend=window.__pend; });
  await pg.evaluate(()=>{ let g=0; while(document.getElementById('lvOk')&&g++<20) document.getElementById('lvOk').click(); });
  await pg.evaluate(()=>{ __w.WD.loot=[]; });

  // 12) 지름길 → 입구
  r=await pg.evaluate(()=>{ const S=__w.cvSpots(3); __ws(1.5); __w.tp(S.short.x,S.short.y); __ws(0.1); const has=!!document.getElementById('cvGo'); if(has) document.getElementById('cvGo').click(); __ws(0.1); const D=__w.WD; return {has,map:D.map,x:Math.round(D.h.x),y:Math.round(D.h.y),d:Math.round(Math.hypot(D.h.x-__w.CV_ENT.x,D.h.y-__w.CV_ENT.y))}; });
  ok(r.has&&r.map==='wild'&&r.d<140,'지름길 → 동굴 입구 바로 앞 황야로',r);
  // 13) 귀환 호루라기: 가만히 3초 → 모닥불 · 움직이면 멈춤
  r=await pg.evaluate(()=>{ __w.G.wh=2; document.getElementById('bClose')&&document.getElementById('bClose').click(); __w.cvEnter(); __ws(0.1); const D=__w.WD; __w.gWhistle(); __j.CT.mv={id:1,bx:112,by:300,x:170,y:300}; __ws(0.5); __j.CT.mv=null; const can=!D.whis&&D.map==='cv1';
    __w.gWhistle(); __ws(3.2); const W2=__w.WD; return {can,map:W2.map,wh:__w.G.wh,camp:__w.near0,x:Math.round(W2.h.x),y:Math.round(W2.h.y),hp:W2.h.hp===W2.h.maxHp}; });
  ok(r.can,'호루라기 부는 중 움직이면 멈춰요',r);
  ok(r.map==='wild'&&r.wh===1&&r.hp,'귀환 호루라기: 3초 가만히 → 모닥불(황야)로 · 체력 가득 · 1개 씀',r);
  // 14) 동굴에서 쓰러짐 → 코인 10% · 모닥불 · 40초 안에 줍기
  r=await pg.evaluate(()=>{ __w.cvEnter(); __ws(0.1); const D=__w.WD; __j.save.bank=500; const S=__w.cvSpots(1), R=__w.cvGeo(1).by.c; __w.tp(R.cx,R.cy); __ws(0.05); D.h.hp=1; D.h.inv=0; D.h.roll=0; const G=__w.G; const eq=JSON.stringify(G.eq), bag=G.bag.length;
    __w.wHurtHero(1); return {dead:D.dead,bank:__j.save.bank,drop:__w.C.drop&&__w.C.drop.v,eq:eq===JSON.stringify(G.eq),bag:G.bag.length===bag}; });
  ok(r.dead&&r.bank===450&&r.drop===50&&r.eq&&r.bag,'쓰러지면 코인 10%만 흘려요 · 장비 · 가방은 그대로',r);
  await W(900);
  r=await pg.evaluate(()=>{ const t=document.getElementById('ov').innerText; document.getElementById('bClose').click(); __ws(0.1); const D=__w.WD, S=__w.cvSpots(1); return {t:t.slice(0,90),map:D.map,dc:Math.round(Math.hypot(D.h.x-S.camp.x,D.h.y-S.camp.y)),pile:!!D.pile}; });
  ok(r.map==='cv1'&&r.dc<120&&r.pile&&/40초/.test(r.t),'그 층 모닥불에서 일어나요 · 흘린 코인 자루가 남아 있어요',r);
  r=await pg.evaluate(()=>{ const D=__w.WD; for(const e of D.en) e.dead=true; D.en=[]; __w.tp(D.pile.x,D.pile.y); __ws(0.1); return {bank:__j.save.bank,drop:__w.C.drop}; });
  ok(r.bank===500&&!r.drop,'40초 안에 주우면 되찾아요',r);
  // 15) 다시 채우기: 층을 떠난 지 5분
  r=await pg.evaluate(()=>{ const F=__w.C.fl[1]; const c0=Object.keys(F.clr).length; __w.cvExit(false); __ws(0.1); F.left=Date.now()-60000; __w.cvEnter(); __ws(0.1); const kept=Object.keys(__w.C.fl[1].clr).length; const en1=__w.WD.en.length;
    __w.cvExit(false); __ws(0.1); __w.C.fl[1].left=Date.now()-301000; __w.cvEnter(); __ws(0.1); return {c0,kept,en1,clr:Object.keys(__w.C.fl[1].clr).length,en2:__w.WD.en.length,chest:__w.C.fl[1].chest.d||0}; });
  ok(r.c0>=1&&r.kept===r.c0,'비운 방은 그대로 (5분 전엔 안 채워져요)',r);
  ok(r.clr===0&&r.en2>r.en1&&r.chest===0,'층을 떠난 지 5분 지나면 무리 · 상자가 다시 채워져요',r);
  // 16) 미니보스 5분 · 보스 재도전(보증 없음)
  r=await pg.evaluate(()=>{ __w.C.miniT=Date.now()-60000; __w.cvGo(2,'down'); __ws(0.1); const a=__w.WD.en.some(e=>e.boss==='mini'); __w.C.miniT=Date.now()-301000; __w.cvGo(2,'down'); __ws(0.1); const b=__w.WD.en.some(e=>e.boss==='mini'); return {a,b}; });
  ok(!r.a&&r.b,'미니보스는 5분마다 다시 나타나요',r);
  r=await pg.evaluate(()=>{ __w.C.fl[3].left=Date.now()-301000; __w.C.fl[3].bossDead=1; __w.cvGo(3,'down'); __ws(0.1); const D=__w.WD, b=D.en.find(e=>e.boss==='boss'); if(!b) return {b:false}; __gLog.length=0; const xp0=__j.save.j.xp; b.act=true; b.hp=0; __w.wKill(b); const d=__gLog.filter(q=>q[0]==='drop').map(q=>q[1]); return {b:true,d,xp:__j.save.j.xp-xp0,stamp:__w.C.boss}; });
  ok(r.b&&r.d.length===3&&r.d.every(s=>s==='boss2')&&r.xp===40&&r.stamp===1,'보스 재도전: 보증 없는 재도전 표 · 경험치 +40 · 도장은 그대로',r);
  // 17) 저장 이어하기: 동굴 안에서 새로고침
  r=await pg.evaluate(()=>{ __w.wStash(); return __w.WD.map; });
  await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(()=>{ window.__freeze=true; });
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); return {sc:__st.SC,map:__w.WD&&__w.WD.map,boss:__w.C.boss,lasso:__st.stHas('lasso')}; });
  ok(r.sc==='wild'&&r.map==='cv3'&&r.boss===1&&r.lasso,'새로고침해도 동굴 3층에서 이어해요 (도장 · 해금 유지)',r);
  // 18) 일시정지 → 동굴 밖으로
  r=await pg.evaluate(()=>{ __w.wPause(); const t=document.getElementById('wTownB').innerText; document.getElementById('wTownB').click(); __ws(0.1); return {t,map:__w.WD.map,paused:__st.paused}; });
  ok(/동굴 밖/.test(r.t)&&r.map==='wild','동굴 안 일시정지: [동굴 밖으로] 버튼',r);
  // 19) 폰 화면 (작은 지도 · 버튼 · 어둠)
  r=await pg.evaluate(()=>{ __w.cvGo(1,'up'); __ws(0.1); const D=__w.WD, R=__w.cvGeo(1).by.b; __w.tp(R.cx,R.cy+40); D.banner=null; __j.J.toast=null; return D.map; });
  await shot(pg,'07_phone_cave.png');
  ok(A.errs.filter(e=>/pageerror/.test(e)).length===0,'페이지 오류 없음',A.errs.slice(0,5));
  console.log('\nRESULT cave: '+pass+' pass, '+fail+' fail'); await A.br.close(); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
