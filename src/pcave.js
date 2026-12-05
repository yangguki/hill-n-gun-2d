
/* =================== v17: 선인장 동굴 (3층 · 걸어서 탐험) ===================
   리니지처럼 단서를 따라 직접 찾아요: 소문(마차 · 모닥불) → 현장 단서(박쥐 떼 · 끊긴 광차 레일) → 입구 발견(300px 안에서 반짝)
   · 1층 입구층 1800×1200 · 무리 6 · 상자 1 / 2층 순환로 2000×1300 · 무리 8 · 상자 2 · 미니보스 / 3층 보스층 1600×1200 · 무리 5 · 상자 2 · 보스 「굴착왕 몰」
   · 층마다 계단 옆 모닥불 · 귀환 호루라기 · 보스를 잡으면 입구로 이어지는 지름길이 영구로 열려요
   · 쓰러지면 그 층 모닥불에서 일어나고 코인 10%만 흘려요(40초 안에 주우면 되찾음) · 장비 · 가방은 절대 안 잃어요
   · 비운 방은 그대로, 그 층을 떠난 지 5분이 지나면 다시 채워져요 · 미니보스는 5분마다 · 보스 첫 처치 도장은 영구 */
const CV_ENT={x:1000,y:280}, CV_CLUE_R=560, CV_GLINT_R=300, CV_FIND_R=240;
const CV_SZ=[[1800,1200],[2000,1300],[1600,1200]];
const CV_NOTE=[6,8,5];
const CV_REFILL=300000, CV_MINI_RESP=300000, CV_PILE_T=40000;
const CV_RAW=[
  {rooms:[['e',12,170,72,62,'입구','enter'],['a',112,185,70,50],['b',112,92,70,56],['c',212,112,98,66,'넓은 방'],['d',236,12,74,58,'보물방'],['s',222,196,88,48,'계단']],
   edges:[['e','a'],['e','b'],['b','c'],['a','s'],['c','s'],['c','d']], mob:{a:2,b:2,c:2}, chest:['d']},
  {rooms:[['u',12,186,66,52,'계단','enter'],['p',108,188,62,46],['m',100,100,90,62,'미니보스방','boss'],['q',108,14,62,48],['l',12,60,66,52],['r',232,40,76,52],['k',222,120,86,52,'보물방'],['t',232,194,76,50,'계단']],
   edges:[['u','p'],['p','t'],['p','m'],['m','q'],['q','l'],['q','r'],['r','k'],['k','t'],['l','u']], mob:{p:2,q:2,l:2,r:2}, chest:['k','l']},
  {rooms:[['B',52,10,216,98,'보스방','boss'],['a1',16,140,84,50],['a2',220,140,84,50],['U',116,200,88,46,'계단','enter'],['x',262,208,50,38,'출구']],
   edges:[['U','a1'],['U','a2'],['a1','B'],['a2','B']], mob:{a1:3,a2:2}, chest:['a2','B']}];
const CV_KINDS=[['bat','rat','scorp'],['bat','rat','scorp','snake','mole','cact'],['scorp','snake','mole','cact','arma','bat']];
const CV_MON={bat:{n:'동굴 박쥐',hp:15,coin:3,spd:125,r:12},rat:{n:'도둑 쥐',hp:20,coin:3,spd:105,r:12},scorp:{n:'모래 전갈',hp:30,coin:4,spd:55,r:14},snake:{n:'동굴 방울뱀',hp:24,coin:5,spd:60,r:13},
  mole:{n:'두더지 광부',hp:40,coin:7,spd:50,r:15},cact:{n:'선인장 총잡이',hp:28,coin:5,spd:28,r:15},arma:{n:'술통 아르마딜로',hp:80,coin:9,spd:58,r:17},
  mini:{n:'왕집게 전갈',hp:300,coin:40,spd:45,r:30},boss:{n:'굴착왕 몰',hp:600,coin:80,spd:40,r:34}};
const CV_COL={bat:'#8f7fd0',rat:'#b9a48a',scorp:'#e0b060',snake:'#9fc46a',mole:'#a07a5a',cact:'#79b85a',arma:'#c9a878',mini:'#e8b84a',boss:'#a07a5a'};
W_RN[5]='선인장 동굴'; W_GC[5]=['#8a6e58','#86694f']; W_EC[5]='#c9a878';
function cvF(map){ return map==='cv1'?1:(map==='cv2'?2:(map==='cv3'?3:0)); }
function cvInit(){ if(!save) return null; let c=save.cave; const fl0=()=>({first:0,clr:{},chest:{},left:0,bossDead:0});
  if(!c||typeof c!=='object'||c.v!==1){ c={v:1,rum:0,clue:0,found:0,ent:0,boss:0,mini1:0,miniT:0,lasso:0,coach:0,fl:{1:fl0(),2:fl0(),3:fl0()},drop:null,clears:0}; save.cave=c; }
  c.fl=c.fl||{}; for(const f of[1,2,3]) c.fl[f]=Object.assign(fl0(),c.fl[f]||{}); return c; }
function cvShortOpen(){ return !!(save.cave&&save.cave.boss); }

/* ---- 층 지도 ---- */
const CV_GEO={};
function cvGeo(f){ if(CV_GEO[f]) return CV_GEO[f]; const [Wd,Hd]=CV_SZ[f-1], sx=(Wd-40)/320, sy=(Hd-40)/252, Rw=CV_RAW[f-1], by={};
  const rooms=Rw.rooms.map(a=>{ const r={id:a[0],x:20+a[1]*sx,y:20+a[2]*sy,w:a[3]*sx,h:a[4]*sy,label:a[5]||'',kind:a[6]||''}; r.cx=r.x+r.w/2; r.cy=r.y+r.h/2; by[r.id]=r; return r; });
  const segs=Rw.edges.map(e=>({ax:by[e[0]].cx,ay:by[e[0]].cy,bx:by[e[1]].cx,by:by[e[1]].cy,a:e[0],b:e[1]}));
  const short=f===3?{ax:by.B.cx+200,ay:by.B.cy+40,bx:by.x.cx,by:by.x.cy}:null;
  return (CV_GEO[f]={f,w:Wd,h:Hd,rooms,by,segs,short}); }
function cvDSeg(x,y,s){ const vx=s.bx-s.ax, vy=s.by-s.ay, l=vx*vx+vy*vy||1, q=clamp(((x-s.ax)*vx+(y-s.ay)*vy)/l,0,1); return Math.hypot(x-(s.ax+vx*q),y-(s.ay+vy*q)); }
function cvOkAt(f,x,y){ const G=cvGeo(f), op=cvShortOpen();
  for(const r of G.rooms){ if(r.id==='x'&&f===3&&!op) continue; if(x>r.x+14&&x<r.x+r.w-14&&y>r.y+22&&y<r.y+r.h-12) return true; }
  for(const s of G.segs) if(cvDSeg(x,y,s)<46) return true;
  if(G.short&&op&&cvDSeg(x,y,G.short)<46) return true; return false; }
function cvAllowed(f,x,y){ const p=12; return cvOkAt(f,x,y)&&cvOkAt(f,x+p,y)&&cvOkAt(f,x-p,y)&&cvOkAt(f,x,y+p)&&cvOkAt(f,x,y-p); }
function cvSafe(f,x,y){ const G=cvGeo(f); let best=G.rooms[0], bd=1e9; for(const r of G.rooms){ if(r.id==='x'&&!cvShortOpen()) continue; const d=Math.hypot(r.cx-x,r.cy-y); if(d<bd){ bd=d; best=r; } } return {x:best.cx,y:best.cy}; }
function cvLos(f,x0,y0,x1,y1){ for(let k=1;k<5;k++){ const q=k/5; if(!cvOkAt(f,x0+(x1-x0)*q,y0+(y1-y0)*q)) return false; } return true; }
function cvRoomAt(f,x,y){ const G=cvGeo(f); for(const r of G.rooms) if(x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h) return r; return null; }

/* ---- 장소: 계단 · 모닥불 · 상자 · 출구 · 지름길 ---- */
function cvSpots(f){ const R=cvGeo(f).by;
  if(f===1) return {exit:{x:R.e.x+70,y:R.e.cy+20},arrive:{x:R.e.cx+40,y:R.e.cy+30},camp:{x:R.e.cx+20,y:R.e.y+70},down:{x:R.s.cx+70,y:R.s.cy},fromDown:{x:R.s.cx-60,y:R.s.cy+10}};
  if(f===2) return {up:{x:R.u.cx-70,y:R.u.cy+10},arrive:{x:R.u.cx+60,y:R.u.cy+20},camp:{x:R.u.cx,y:R.u.y+64},down:{x:R.t.cx+60,y:R.t.cy+10},fromDown:{x:R.t.cx-60,y:R.t.cy+10}};
  return {up:{x:R.U.cx-80,y:R.U.cy+8},arrive:{x:R.U.cx+60,y:R.U.cy+14},camp:{x:R.U.cx+10,y:R.U.y+60},short:{x:R.x.cx,y:R.x.cy+6}}; }
function cvChestPos(f,id){ const r=cvGeo(f).by[id]; return id==='B'?{x:r.cx+150,y:r.cy+20}:{x:r.cx+(f===2&&id==='l'?-40:30),y:r.cy+8}; }
function cvPois(f){ const S=cvSpots(f), C=cvInit(), F=C.fl[f], L=[];
  if(S.exit) L.push({key:'c1exit',k:'cexit',cv:1,x:S.exit.x,y:S.exit.y,r:52});
  if(S.up) L.push({key:'c'+f+'up',k:'cup',cv:1,x:S.up.x,y:S.up.y,r:50});
  if(S.down) L.push({key:'c'+f+'down',k:'cdown',cv:1,x:S.down.x,y:S.down.y,r:50});
  L.push({key:'c'+f+'camp',k:'ccamp',cv:1,x:S.camp.x,y:S.camp.y,r:46});
  for(const id of CV_RAW[f-1].chest){ if(F.chest[id]) continue; if(id==='B'&&!F.bossDead) continue; const p=cvChestPos(f,id); L.push({key:'c'+f+'ch'+id,k:'cchest',cv:1,id,x:p.x,y:p.y,r:40,boss:id==='B'}); }
  if(S.short&&cvShortOpen()) L.push({key:'c3short',k:'cshort',cv:1,x:S.short.x,y:S.short.y,r:48});
  return L; }
function cvTarget(f){ const S=cvSpots(f), F=save.cave.fl[f];
  if(f===1) return {x:S.down.x,y:S.down.y,n:'2층 계단'};
  if(f===2) return {x:S.down.x,y:S.down.y,n:'3층 계단'};
  const R=cvGeo(3).by; if(!F.bossDead) return {x:R.B.cx,y:R.B.cy,n:CV_MON.boss.n};
  if(!F.chest.B){ const p=cvChestPos(3,'B'); return {x:p.x,y:p.y,n:'보스 상자'}; }
  return {x:S.short.x,y:S.short.y,n:'지름길 출구'}; }

/* ---- 무리 ---- */
function cvGroups(f){ const G=cvGeo(f), Rw=CV_RAW[f-1], C=cvInit(), F=C.fl[f], L=[]; let id=0;
  for(const rid in Rw.mob){ const r=G.by[rid], n=Rw.mob[rid]; for(let i=0;i<n;i++){ const gx=r.cx+(i-(n-1)/2)*Math.min(150,r.w/(n+0.5)), K=CV_KINDS[f-1], kind=K[(id*5+f*3+i)%K.length];
      L.push({id,x:gx,y:r.cy+(i%2?18:-10),n:f===1?2:3,reg:5,on:false,resp:0,cv:f,kind,room:rid,clr:!!F.clr[id]}); id++; } }
  return L.slice(0,CV_NOTE[f-1]); }
function cvMk(kind,x,y,f,o){ o=o||{}; const M=CV_MON[kind], hpm=Math.pow(1.15,f-1)*(o.lead?1.5:1), hp=Math.round(M.hp*(o.bossy?1:hpm));
  return Object.assign({g:o.g!=null?o.g:-1,kind,cv:f,x,y,hx:x,hy:y,hp,max:hp,r:M.r*(o.lead?1.12:1),col:CV_COL[kind],reg:5,lead:!!o.lead,star:false,spd:M.spd,fire:1+Math.random()*1.4,agg:false,hit:0,face:1,wt:Math.random()*2,wx:x,wy:y,ph:Math.random()*6,st:'',stT:0,cd:Math.random()*1.5,bk:0,bkx:0,bky:0},o.ex||{}); }
function cvSpawn(g){ g.on=true; const K=CV_KINDS[g.cv-1], rnd=seeded(77+g.id*13+g.cv*101);
  for(let k=0;k<g.n;k++){ const a=k/g.n*6.28+g.id, kind=k===0?g.kind:K[Math.floor(rnd()*K.length)];
    WD.en.push(cvMk(kind,g.x+Math.cos(a)*44,g.y+Math.sin(a)*30,g.cv,{g:g.id,lead:k===0})); } }
function cvMiniAlive(){ const C=save.cave; return !C.miniT||Date.now()-C.miniT>CV_MINI_RESP; }
// 층에 들어올 때마다 (다시 채우기 · 첫 입장 경험치 · 흘린 코인 · 보스)
function cvOnEnter(f){ const C=cvInit(), F=C.fl[f], D=WD; let neu=false;
  if(F.left&&Date.now()-F.left>CV_REFILL){ F.clr={}; F.chest={}; F.bossDead=0; for(const g of D.groups) g.clr=false; if(window.__wLog) window.__wLog.push(['refill',f]); }
  F.left=0;
  for(const g of D.groups) if(!g.clr&&!F.clr[g.id]) cvSpawn(g); else g.clr=true;
  const R=cvGeo(f).by;
  if(f===2&&cvMiniAlive()) D.en.push(cvMk('mini',R.m.cx,R.m.cy,2,{g:-2,bossy:1,ex:{boss:'mini',room:'m',act:false,sum:6}}));
  if(f===3&&!F.bossDead) D.en.push(cvMk('boss',R.B.cx-40,R.B.cy,3,{g:-3,bossy:1,ex:{boss:'boss',room:'B',act:false,st:'up',stT:2}}));
  if(!F.first){ F.first=1; neu=true; persist(); const r=jXp(15,'cave'); setTimeout(()=>{ if(WD===D) jToast(f+'층 첫 탐험 · 경험치 +15'); },700); }
  if(C.drop&&C.drop.map===D.map&&Date.now()-C.drop.t<CV_PILE_T) D.pile={x:C.drop.x,y:C.drop.y,v:C.drop.v,t0:C.drop.t};
  persist(); if(window.__wLog) window.__wLog.push(['floor',f,neu?1:0]); return neu; }
function cvLeaveFloor(){ const D=WD; if(!D) return; const f=cvF(D.map); if(!f) return; save.cave.fl[f].left=Date.now(); persist(); }

/* ---- 오가기 ---- */
function cvEnter(){ const C=cvInit(), w=save.w; C.ent=1; wStash(); w.map='cv1'; const S=cvSpots(1); w.x=Math.round(S.arrive.x); w.y=Math.round(S.arrive.y); w.hp=WD?WD.h.hp:wMaxHp(); wNear0=null; persist(); sfx.zone();
  if(window.__wLog) window.__wLog.push(['cave','in']); toWild({banner:'선인장 동굴 1층',sub:'입구층 · 박쥐 · 도둑 쥐 · 모래 전갈'}); }
function cvGo(f,dir){ cvLeaveFloor(); const w=save.w, S=cvSpots(f), p=dir==='down'?S.arrive:S.fromDown; w.map='cv'+f; w.x=Math.round(p.x); w.y=Math.round(p.y); w.hp=WD?WD.h.hp:wMaxHp(); wNear0=dir==='down'?('c'+f+'up'):('c'+f+'down'); persist(); sfx.roll();
  toWild({banner:'선인장 동굴 '+f+'층',sub:['입구층','순환로 · 가운데 미니보스방','보스층 · 굴착왕 몰'][f-1]}); }
function cvExit(short){ cvLeaveFloor(); const w=save.w; w.map='wild'; w.x=CV_ENT.x+10; w.y=CV_ENT.y+96; w.hp=WD?WD.h.hp:wMaxHp(); wNear0='cave1'; persist(); sfx.click(); if(window.__wLog) window.__wLog.push(['cave',short?'short':'out']);
  toWild({banner:short?'지름길로 동굴 입구에 나왔어요':'동굴 밖으로 나왔어요',sub:'모래 황야'}); }
function cvTrigger(p){ const f=cvF(WD.map), C=save.cave;
  const yesNo=(title,sub,yes,fn)=>{ showOv('<div class="card paper" style="max-width:460px"><img src="'+caveImg()+'" style="width:56px"><h2 style="margin:2px 0">'+title+'</h2><p>'+sub+'</p><div class="row"><button class="big" id="cvGo" style="flex:1.3;margin:0">'+yes+'</button><button class="big sm" id="bClose" style="flex:1;margin:0">아직</button></div></div>','center');
    $('cvGo').onclick=()=>{ sfx.click(); hideOv(); fn(); }; $('bClose').onclick=wClose; };
  if(p.k==='cexit') return yesNo('동굴 입구','밖은 모래 황야예요','밖으로 나가기',()=>cvExit(false));
  if(p.k==='cdown') return yesNo((f+1)+'층으로 내려가는 계단',f===1?'고리 모양 복도 · 가운데 미니보스방':'보스층 · 굴착왕 몰이 땅속에 있대요','내려가기',()=>cvGo(f+1,'down'));
  if(p.k==='cup') return yesNo((f-1)+'층으로 올라가는 계단','올라가도 비운 방은 그대로예요','올라가기',()=>cvGo(f-1,'up'));
  if(p.k==='cshort') return yesNo('지름길 문','굴착왕 몰이 파 놓은 굴 · 동굴 입구로 바로 이어져요','입구로 나가기',()=>cvExit(true));
  if(p.k==='ccamp'){ const h=WD.h; h.hp=h.maxHp; wStash(); sfx.coin();
    showOv('<div class="card paper" style="max-width:460px"><img src="'+iconFor('camp')+'" style="width:52px"><h2 style="margin:2px 0">동굴 모닥불 · '+f+'층</h2><p>따뜻하게 쉬었어요 · 체력이 가득!<br><span class="mini">이 층에서 쓰러지면 여기서 다시 일어나요</span></p><button class="big" id="bClose">좋아요</button></div>','center'); $('bClose').onclick=wClose; return; }
  if(p.k==='cchest') return cvChest(f,p); }
function cvChest(f,p){ const C=save.cave, F=C.fl[f]; if(F.chest[p.id]) return; F.chest[p.id]=1; sfx.coin(); WD.fx.push({k:'poof',x:p.x,y:p.y,t:0});
  const n=p.boss?2:(Math.random()<0.5?2:1), min=f===3?2:0; for(let i=0;i<n;i++){ const it=gDrop('c'+f,'cave',1,{min:min,noMat:min>0}); cvLoot(p.x,p.y,it,i,n); }
  const coin=Math.round((10+f*8)*(1+gStats().luck/100)); WD.coins.push({x:p.x,y:p.y+6,v:coin,t:0});
  if(f===1&&p.id==='d'&&!C.lasso){ C.lasso=1; if(stUnlock('lasso','cave')) setTimeout(()=>jToast('보물방에서 새 무기: '+wName('lasso')+'!'),600); }
  if(p.boss&&!C.coach){ C.coach=1; if(stUnlock('coach','cave')) setTimeout(()=>jToast('보스 상자에서 새 무기: '+wName('coach')+'!'),600); }
  persist(); if(window.__wLog) window.__wLog.push(['chest',f,p.id,n]); }
// 바닥에 떨어진 장비 (등급 빛기둥 · 가까이 가면 빨려 와요)
function cvLoot(x,y,it,i,n){ if(!it) return; if(!WD){ gTake(it); return; } const a=(n>1?(i/(n-1)-0.5)*1.6:0)-1.57+rand(-0.25,0.25); WD.loot.push({x,y,it,t:0,vx:Math.cos(a)*90,vy:Math.sin(a)*60,z:0}); if(it.g>=2&&it.mat==null) sfx.win(); }
function cvStepLoot(dt){ const D=WD, h=D.h;
  for(const L of D.loot){ L.t+=dt; if(L.t<0.5){ L.x+=L.vx*dt; L.y+=L.vy*dt; L.vx*=0.9; L.vy*=0.9; } const d=Math.hypot(h.x-L.x,h.y-L.y);
    if(L.t>0.6&&d<120&&!L.full){ L.x+=(h.x-L.x)/(d||1)*Math.min(d,380*dt); L.y+=(h.y-L.y)/(d||1)*Math.min(d,380*dt); }
    if(L.t>0.6&&d<22&&!L.got){ if(gTake(L.it)) L.got=true; else L.full=true; }
    if(L.full&&!gBagFull()) L.full=false; }
  D.loot=D.loot.filter(L=>!L.got);
  if(D.pile){ const P=D.pile; if(Date.now()-P.t0>CV_PILE_T){ D.pile=null; save.cave.drop=null; persist(); } else if(Math.hypot(h.x-P.x,h.y-P.y)<26){ save.bank+=P.v; D.pile=null; save.cave.drop=null; persist(); sfx.coin(); jToast('흘린 코인을 되찾았어요 +$'+P.v); } } }

/* ---- 몬스터 행동 ---- */
function cvShot(D,x,y,a,sp,k,life){ D.esh.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:life||2.4,k}); }
function cvTouch(e,h,dx,dy,d){ if(e.under||d>e.r+11) return false; if(wHurtHero(1)){ e.bk=0.7; e.bkx=-dx/d; e.bky=-dy/d; return true; } return false; }
function cvAI(e,dt,D,h){ const f=e.cv, dx=h.x-e.x, dy=h.y-e.y, d=Math.hypot(dx,dy)||1, ux=dx/d, uy=dy/d; e.stT-=dt; e.cd-=dt;
  if(e.boss){ return cvBossAI(e,dt,D,h,dx,dy,d,ux,uy); }
  if(!e.agg&&d<300&&cvLos(f,e.x,e.y,h.x,h.y)) e.agg=true; if(e.agg&&(d>650||Math.hypot(e.x-e.hx,e.y-e.hy)>700)) e.agg=false;
  if(e.bk>0){ e.bk-=dt; e.x+=e.bkx*e.spd*0.9*dt; e.y+=e.bky*e.spd*0.9*dt; return; }
  if(!e.agg){ e.wt-=dt; if(e.wt<=0){ e.wt=1.4+Math.random()*2.2; e.wx=e.hx+rand(-90,90); e.wy=e.hy+rand(-60,60); } const wx=e.wx-e.x, wy=e.wy-e.y, wl=Math.hypot(wx,wy); if(wl>6){ e.x+=wx/wl*e.spd*0.4*dt; e.y+=wy/wl*e.spd*0.4*dt; e.face=wx>=0?1:-1; } return; }
  e.face=dx>=0?1:-1; const mv=(s)=>{ e.x+=ux*s*dt; e.y+=uy*s*dt; };
  switch(e.kind){
    case 'bat': { const w=Math.sin(e.ph*5)*0.8; e.x+=(ux-uy*w)*e.spd*dt; e.y+=(uy+ux*w)*e.spd*dt; cvTouch(e,h,dx,dy,d); break; }
    case 'rat': mv(e.spd); cvTouch(e,h,dx,dy,d); break;
    case 'scorp': if(d>170) mv(e.spd); else if(d<110) mv(-e.spd*0.6); if(e.cd<=0&&d<280){ e.cd=2.6; const a=Math.atan2(dy,dx); for(let k=-1;k<=1;k++) cvShot(D,e.x,e.y-10,a+k*0.2,170,'tail'); if(thrW('es',0.12)) sfx.eshot(); } break;
    case 'snake': if(e.st==='dash'){ e.x+=e.dvx*300*dt; e.y+=e.dvy*300*dt; cvTouch(e,h,dx,dy,d); if(e.stT<=0){ e.st='back'; e.stT=0.8; } }
      else if(e.st==='rattle'){ if(e.stT<=0){ e.st='dash'; e.stT=0.45; e.dvx=ux; e.dvy=uy; } }
      else if(e.st==='back'){ mv(-70); if(e.stT<=0) e.st=''; }
      else { if(d>150) mv(e.spd); if(d<210&&e.cd<=0){ e.st='rattle'; e.stT=0.6; e.cd=2.2; if(thrW('rat',0.5)) sfx.warn(); } } break;
    case 'mole': if(e.under){ if(e.stT<=0){ e.under=false; e.cd=1.2; } else { e.x+=(Math.cos(e.ph)*0.6+ux)*90*dt; e.y+=(Math.sin(e.ph)*0.6+uy)*90*dt; } break; }
      if(d>230) mv(e.spd); if(e.cd<=0&&d<320){ e.cd=2.8; cvShot(D,e.x,e.y-14,Math.atan2(dy,dx),190,'pick',2); if(Math.random()<0.5){ e.under=true; e.stT=1.4; } } break;
    case 'cact': { const s=Math.sin(e.ph*0.9)*0.5; e.x+=-uy*s*e.spd*dt; e.y+=ux*s*e.spd*dt; if(e.cd<=0&&d<340){ e.cd=1.7; cvShot(D,e.x,e.y-12,Math.atan2(dy,dx),210,''); if(thrW('es',0.12)) sfx.eshot(); } break; }
    case 'arma': if(e.st==='roll'){ e.x+=e.dvx*320*dt; e.y+=e.dvy*320*dt; cvTouch(e,h,dx,dy,d); if(e.stT<=0){ e.st=''; e.cd=2.5; } }
      else if(e.st==='wind'){ if(e.stT<=0){ e.st='roll'; e.stT=0.9; e.dvx=ux; e.dvy=uy; sfx.roll(); } }
      else { if(d>120) mv(e.spd); if(d<270&&e.cd<=0){ e.st='wind'; e.stT=0.6; } } break; } }
function cvBossAI(e,dt,D,h,dx,dy,d,ux,uy){ const f=e.cv, R=cvGeo(f).by[e.room], inRoom=h.x>R.x&&h.x<R.x+R.w&&h.y>R.y&&h.y<R.y+R.h;
  if(!e.act){ if(inRoom){ e.act=true; D.banner={s:CV_MON[e.kind].n+'!',sub:e.boss==='boss'?'땅속에서 튀어나와요 · 바위를 굴러서 피해요':'미니보스 · 꼬리 탄이 부채꼴로 와요',t:0}; sfx.warn(); setMusic('boss'); if(window.__wLog) window.__wLog.push(['bossOn',e.boss]); } else return; }
  if(!inRoom&&d>720){ e.act=false; e.hp=e.max; e.under=false; e.st='up'; e.x=e.hx; e.y=e.hy; setMusic('mine'); return; }
  e.face=dx>=0?1:-1; const rage=e.hp<e.max*0.5, keep=()=>{ e.x=clamp(e.x,R.x+40,R.x+R.w-40); e.y=clamp(e.y,R.y+40,R.y+R.h-30); };
  if(e.boss==='mini'){ if(d>140){ e.x+=ux*e.spd*dt; e.y+=uy*e.spd*dt; }
    if(e.cd<=0){ e.cd=rage?1.6:2.2; const a=Math.atan2(dy,dx); for(let k=-2;k<=2;k++) cvShot(D,e.x,e.y-14,a+k*0.18,175,'tail'); sfx.eshot(); }
    e.sum-=dt; if(e.sum<=0){ e.sum=9; if(D.en.filter(q=>q.g===-4&&!q.dead).length<3) for(let k=0;k<2;k++) D.en.push(cvMk('rat',e.x+rand(-50,50),e.y+40,f,{g:-4,ex:{agg:true}})); }
    cvTouch(e,h,dx,dy,d); keep(); return; }
  // 굴착왕 몰: 위(바위 던지기) → 파고들기 → 땅속(무적, 따라옴) → 튀어나옴(바위 고리)
  if(e.st==='up'){ if(d>150){ e.x+=ux*e.spd*dt; e.y+=uy*e.spd*dt; } if(e.cd<=0){ e.cd=0.9; const a=Math.atan2(dy,dx); for(let k=-1;k<=1;k++) cvShot(D,e.x,e.y-18,a+k*0.16,200,'rock',2.6); sfx.throw(); } if(e.stT<=0){ e.st='dig'; e.stT=0.5; } }
  else if(e.st==='dig'){ if(e.stT<=0){ e.st='under'; e.under=true; e.stT=rage?1.6:2.2; } }
  else if(e.st==='under'){ e.x+=ux*170*dt; e.y+=uy*170*dt; if(e.stT<=0||d<30){ e.st='up'; e.under=false; e.stT=3; e.cd=0.8; const n=rage?14:10; for(let k=0;k<n;k++) cvShot(D,e.x,e.y-8,k/n*6.28+e.ph,150,'rock',2.8); sfx.boom(); D.fx.push({k:'boom',x:e.x,y:e.y,t:0}); if(d<e.r+16) wHurtHero(1); } }
  keep(); }
// 처치 (wKill 에서 불러요)
function cvKill(e){ const D=WD, C=save.cave, f=e.cv, F=C.fl[f], st=gStats(); e.dead=true; WD.kills++; save.w.kills=(save.w.kills||0)+1;
  const v=Math.round(CV_MON[e.kind].coin*(e.lead?2:1)*(1+(st.luck+st.coin)/100)), nc=e.boss?6:(e.lead?3:1);
  for(let k=0;k<nc;k++) D.coins.push({x:e.x+rand(-14,14),y:e.y+rand(-10,10),v:Math.ceil(v/nc),t:0});
  for(let k=0;k<(e.boss?6:1);k++) D.fx.push({k:'poof',x:e.x+rand(-20,20)*(e.boss?1:0),y:e.y+rand(-16,16)*(e.boss?1:0),t:0}); sfx.hit();
  if(e.boss==='mini'){ const first=!C.mini1; C.mini1=1; C.miniT=Date.now(); for(let i=0;i<2;i++) cvLoot(e.x,e.y,gDrop('mini','cave',1,{noMat:1}),i,2); if(first) jXp(40,'cave');
    D.banner={s:CV_MON.mini.n+' 쓰러뜨림!',sub:(first?'경험치 +40 · ':'')+'장비 2개 · 5분 뒤 다시 나타나요',t:0}; setMusic('mine'); for(const q of D.en) if(q.g===-4) q.dead=true; persist(); if(window.__wLog) window.__wLog.push(['mini',first?1:0]); return; }
  if(e.boss==='boss'){ const first=!C.boss; F.bossDead=1; C.clears=(C.clears|0)+1;
    for(let i=0;i<3;i++) cvLoot(e.x,e.y,gDrop(first?'boss1':'boss2','boss',1,{noMat:1,min:first&&i===0?3:0}),i,3);
    if(first){ C.boss=1; jXp(200,'cave'); if(save.j&&save.j.side) save.j.side.s1=1; WD.stamp={cave:1,x:e.hx,y:e.hy,t:0}; } else jXp(40,'cave');
    D.banner={s:first?'굴착왕 몰 생포! 도장 쾅!':'굴착왕 몰을 또 물리쳤어요',sub:first?'경험치 +200 · 지름길이 열렸어요 · 보스 상자가 나왔어요':'경험치 +40 · 보스 상자가 나왔어요',t:0};
    D.esh=[]; sfx.win(); setMusic('mine'); D.fx.push({k:'boom',x:e.x,y:e.y,t:0}); persist(); if(window.__wLog) window.__wLog.push(['boss',first?1:0]); return; }
  if(Math.random()<(e.lead?G_DROP.lead:G_DROP.mob)) cvLoot(e.x,e.y,gDrop('c'+f,'cave',1),0,1);
  const g=D.groups[e.g]; if(g&&!D.en.some(q=>q.g===e.g&&!q.dead&&q!==e)){ g.on=false; g.clr=true; F.clr[g.id]=1; persist(); jXp(6,'cave'); jToast('동굴 무리를 물리쳤어요! 경험치 +6'); } }

/* ---- 황야의 단서: 소문 → 박쥐 · 레일 → 입구 ---- */
const CV_RAIL=[[1420,700],[1330,610],[1250,540],[1170,470],[1100,400],[1050,340]];
function cvWildStep(dt){ const C=cvInit(), h=WD.h, d=Math.hypot(h.x-CV_ENT.x,h.y-CV_ENT.y), dr=Math.min(d,...CV_RAIL.map(p=>Math.hypot(h.x-p[0],h.y-p[1])));
  if(!C.clue&&(d<CV_CLUE_R||dr<200)){ C.clue=1; persist(); jToast('박쥐 떼가 맴돌아요… 땅에는 끊긴 광차 레일 자국이!'); if(window.__wLog) window.__wLog.push(['clue']); }
  if(!C.found&&d<CV_FIND_R){ C.found=1; persist(); sfx.win(); jXp(5,'codex'); WD.banner={s:'선인장 동굴 발견!',sub:'3층짜리 동굴 · 권장 Lv1~3 · 도장이 찍혔어요',t:0}; WD.cvFound={t:0}; if(window.__wLog) window.__wLog.push(['caveFound']); } }
function cvEntOv(){ const C=cvInit(), F=C.fl;
  showOv('<div class="board paper" style="max-width:600px"><div class="plank wood">선인장 동굴 · 3층</div><div class="boardIn"><div style="display:flex;gap:12px;align-items:center"><img src="'+caveImg()+'" style="width:84px;height:84px"><div style="flex:1;text-align:left">'+
    '<b style="font-size:16px">선인장 뒤에 숨은 바위틈</b><p style="margin:4px 0;font-size:13px">1층 입구층 · 2층 순환로(미니보스) · 3층 보스층 <b>굴착왕 몰</b>. 권장 Lv1~3 · 랜턴 없이 들어가요.</p>'+
    '<p class="mini" style="margin:2px 0">층마다 계단 옆 모닥불 · 귀환 호루라기 '+save.gear.wh+'개 · 쓰러지면 코인 10%만 흘려요(장비 · 가방은 그대로)'+(C.boss?' · <b>보스 도장 ✔</b> · 지름길 열림':'')+'</p></div></div></div>'+
    '<div class="row"><button class="big" id="cvIn" style="flex:1.4;margin:0">들어가기!</button><button class="big sm" id="bClose" style="flex:1;margin:0">나중에</button></div></div>','center');
  $('cvIn').onclick=()=>{ audioInit(); sfx.click(); hideOv(); cvEnter(); }; $('bClose').onclick=wClose; }

/* ---- 그리기 ---- */
function cvDrawFloor(f,t,x0,x1,y0,y1){ const G=cvGeo(f), op=cvShortOpen();
  ctx.fillStyle='#2a2026'; ctx.fillRect(x0-60,y0-60,x1-x0+120,y1-y0+120);
  const segs=G.segs.concat(G.short&&op?[G.short]:[]);
  ctx.lineCap='round';
  for(const s of segs){ ctx.strokeStyle='#1c1418'; ctx.lineWidth=116; ctx.beginPath(); ctx.moveTo(s.ax,s.ay); ctx.lineTo(s.bx,s.by); ctx.stroke(); }
  for(const r of G.rooms){ if(r.id==='x'&&!op) continue; rr(r.x-6,r.y-6,r.w+12,r.h+12,30); ctx.fillStyle='#1c1418'; ctx.fill(); }
  for(const s of segs){ ctx.strokeStyle=s===G.short?'#7a6048':'#86694f'; ctx.lineWidth=100; ctx.beginPath(); ctx.moveTo(s.ax,s.ay); ctx.lineTo(s.bx,s.by); ctx.stroke(); }
  for(const r of G.rooms){ if(r.id==='x'&&!op) continue; rr(r.x,r.y,r.w,r.h,26); ctx.fillStyle=r.kind==='boss'?'#7d634e':'#8a6e58'; ctx.fill();
    if(lowfx()) continue; const rnd=seeded(f*100+r.id.charCodeAt(0));
    for(let k=0;k<Math.round(r.w*r.h/26000);k++){ const px=r.x+30+rnd()*(r.w-60), py=r.y+30+rnd()*(r.h-50); ctx.fillStyle='rgba(60,40,30,.22)'; ctx.beginPath(); ctx.ellipse(px,py,8+rnd()*10,3+rnd()*3,0,0,6.28); ctx.fill(); }
    for(let k=0;k<3;k++){ const px=r.x+24+rnd()*(r.w-48); ctx.beginPath(); ctx.moveTo(px-9,r.y+6); ctx.lineTo(px,r.y+30+rnd()*14); ctx.lineTo(px+9,r.y+6); ctx.closePath(); ctx.fillStyle='#5a4638'; ctx.fill(); }
    if(rnd()<0.6){ const px=r.x+r.w-40, py=r.y+40; for(let k=0;k<3;k++){ ctx.save(); ctx.translate(px+k*8-8,py); ctx.rotate(-0.4+k*0.4); ctx.beginPath(); ctx.moveTo(-4,6); ctx.lineTo(0,-12-k*3); ctx.lineTo(4,6); ctx.closePath(); outlineFill(k===1?'#c9a6ff':'#9fe8ff',1.6); ctx.restore(); } } }
  // 바닥 레일 자국 (1층 · 2층)
  if(f<3&&!lowfx()){ ctx.strokeStyle='rgba(70,50,40,.55)'; ctx.lineWidth=3; for(const s of G.segs.slice(0,2)){ for(const o of[-9,9]){ ctx.beginPath(); const l=Math.hypot(s.bx-s.ax,s.by-s.ay)||1, nx=-(s.by-s.ay)/l*o, ny=(s.bx-s.ax)/l*o; ctx.moveTo(s.ax+nx,s.ay+ny); ctx.lineTo(s.ax+(s.bx-s.ax)*0.6+nx,s.ay+(s.by-s.ay)*0.6+ny); ctx.stroke(); } } }
  for(const r of G.rooms) if(r.label&&r.id!=='x'||(r.id==='x'&&op)) { if(r.x+r.w<x0||r.x>x1||r.y+r.h<y0||r.y>y1) continue; ctx.save(); ctx.globalAlpha=0.55; T(r.label||'',r.cx,r.y+18,12,'#fff4c8','center',3); ctx.restore(); }
  if(f===3&&!op){ const R=G.by.B; ctx.save(); ctx.translate(R.cx+R.w/2-12,R.cy+30); for(let k=0;k<4;k++){ ctx.beginPath(); ctx.arc(k*6-4,(k%2)*10,14,0,6.28); outlineFill('#5a4638',2); } ctx.restore(); } }
function cvDrawPoi(p,t){ const x=p.x, y=p.y;
  if(p.k==='ccamp'){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,8,26,7,0.3); for(const a of[-0.4,0.4]){ ctx.save(); ctx.rotate(a); rr(-16,-3,32,7,3); outlineFill('#8a5a38',2); ctx.restore(); } const fl=1+Math.sin(t*12)*0.1; ctx.beginPath(); ctx.moveTo(-10,0); ctx.quadraticCurveTo(-12,-18*fl,0,-30*fl); ctx.quadraticCurveTo(12,-18*fl,10,0); ctx.closePath(); outlineFill('#ffb347',2.2); ctx.restore();
    if(!lowfx()){ const g=ctx.createRadialGradient(x,y-10,4,x,y-10,120); g.addColorStop(0,'rgba(255,200,110,.28)'); g.addColorStop(1,'rgba(255,200,110,0)'); ctx.fillStyle=g; ctx.fillRect(x-120,y-130,240,240); }
    wPlate(x,y-48,'동굴 모닥불'); return; }
  if(p.k==='cdown'||p.k==='cup'){ ctx.save(); ctx.translate(x,y); rr(-34,-20,68,40,8); outlineFill('#3a2c2a',2.6); for(let k=0;k<4;k++){ rr(-28+k*3,-14+k*8,56-k*6,6,2); ctx.fillStyle=p.k==='cdown'?'#6a5444':'#a08670'; ctx.fill(); }
    ctx.beginPath(); if(p.k==='cdown'){ ctx.moveTo(-8,-34); ctx.lineTo(8,-34); ctx.lineTo(0,-24); } else { ctx.moveTo(-8,-24); ctx.lineTo(8,-24); ctx.lineTo(0,-34); } ctx.closePath(); outlineFill('#ffe34c',1.8); ctx.restore();
    const f=cvF(WD.map); wPlate(x,y-50,p.k==='cdown'?'▼ '+(f+1)+'층 계단':'▲ '+(f-1)+'층 계단'); return; }
  if(p.k==='cexit'||p.k==='cshort'){ ctx.save(); ctx.translate(x,y); const pu=0.5+0.5*Math.sin(t*3); ctx.beginPath(); ctx.ellipse(0,-4,34,40,0,Math.PI,0); ctx.lineTo(34,10); ctx.lineTo(-34,10); ctx.closePath(); outlineFill('#5a4638',2.6);
    ctx.beginPath(); ctx.ellipse(0,0,24,30,0,Math.PI,0); ctx.lineTo(24,10); ctx.lineTo(-24,10); ctx.closePath(); ctx.fillStyle='rgba(255,236,170,'+(0.55+0.25*pu)+')'; ctx.fill(); ctx.restore(); wPlate(x,y-54,p.k==='cexit'?'동굴 입구 · 밖으로':'지름길 · 입구로'); return; }
  if(p.k==='cchest'){ jDrawChest(x,y+Math.sin(t*3+x)*2,p.boss?1.5:1.25,t,false); if(p.boss&&!lowfx()){ ctx.save(); ctx.globalAlpha=0.3+0.2*Math.sin(t*4); ctx.beginPath(); ctx.ellipse(x,y+8,40,12,0,0,6.28); ctx.fillStyle='#ffc247'; ctx.fill(); ctx.restore(); } wPlate(x,y-42,p.boss?'보스 상자':'동굴 상자'); return; } }
function cvDrawFoe(e,t){ const k=e.kind, s=e.boss?2:(e.lead?1.12:1); ctx.save(); if(e.hit>0) ctx.globalAlpha=0.7; ctx.translate(e.x,e.y);
  if(e.under){ softShadow(ctx,0,6,e.r,e.r*0.4,0.35); for(let q=0;q<5;q++){ ctx.beginPath(); ctx.arc(Math.cos(q*1.3+t*6)*e.r*0.6,2+Math.sin(q*2.1)*3,e.r*0.32,0,6.28); outlineFill('#7a5e48',2); } ctx.restore(); return; }
  softShadow(ctx,0,e.r*0.8,e.r*1.1,e.r*0.35,0.3); if(e.face<0) ctx.scale(-1,1); ctx.scale(s,s);
  const C=e.col, eye=(x,y,r)=>{ ctx.beginPath(); ctx.arc(x,y,r,0,6.28); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle=INK; ctx.stroke(); ctx.beginPath(); ctx.arc(x+r*0.3,y,r*0.5,0,6.28); ctx.fillStyle=INK; ctx.fill(); };
  if(k==='bat'){ const fl=Math.sin(t*18+e.ph)*0.6; ctx.translate(0,-14+Math.sin(t*5+e.ph)*3); for(const sg of[-1,1]){ ctx.save(); ctx.scale(sg,1); ctx.rotate(fl*0.5); ctx.beginPath(); ctx.moveTo(4,0); ctx.quadraticCurveTo(14,-12,22,-4); ctx.quadraticCurveTo(18,0,20,6); ctx.quadraticCurveTo(12,2,4,6); ctx.closePath(); outlineFill('#6a5aa8',1.8); ctx.restore(); } ctx.beginPath(); ctx.ellipse(0,0,8,8,0,0,6.28); outlineFill(C,2); eye(-3,-1,2.4); eye(3,-1,2.4); }
  else if(k==='rat'){ ctx.beginPath(); ctx.ellipse(0,-6,14,9,0,0,6.28); outlineFill(C,2.2); ctx.beginPath(); ctx.arc(10,-10,6,0,6.28); outlineFill('#d8c8b0',2); ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-13,-4); ctx.quadraticCurveTo(-24,-2,-22,-12); ctx.stroke(); eye(8,-9,2.4); ctx.beginPath(); ctx.arc(16,-6,1.8,0,6.28); ctx.fillStyle='#e8a0b8'; ctx.fill(); }
  else if(k==='scorp'||k==='mini'){ ctx.beginPath(); ctx.ellipse(0,-6,13,8,0,0,6.28); outlineFill(C,2.2); ctx.strokeStyle=INK; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(-10,-8); ctx.quadraticCurveTo(-22,-24,-6,-28); ctx.stroke(); ctx.beginPath(); ctx.arc(-5,-28,3.6,0,6.28); outlineFill('#c9a6ff',1.6);
    for(const sg of[-1,1]){ ctx.beginPath(); ctx.arc(15,-6+sg*5,4.5,0,6.28); outlineFill(C,1.8); } for(let q=-1;q<=1;q++){ ctx.beginPath(); ctx.moveTo(q*5,0); ctx.lineTo(q*6-2,5); ctx.stroke(); } eye(6,-9,2.2); if(k==='mini'){ starPath(0,-17,4,0); outlineFill('#ffe34c',1.2); } }
  else if(k==='snake'){ const w=e.st==='rattle'?Math.sin(t*40)*2:0; ctx.strokeStyle=INK; ctx.lineWidth=9; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(-16,0); ctx.quadraticCurveTo(-6,-10+w,2,-2); ctx.quadraticCurveTo(8,4,10,-8); ctx.stroke(); ctx.strokeStyle=C; ctx.lineWidth=6; ctx.stroke(); ctx.beginPath(); ctx.ellipse(12,-11,6,5,0,0,6.28); outlineFill(C,2); eye(13,-12,1.8); for(let q=0;q<3;q++){ ctx.beginPath(); ctx.arc(-17-q*3,1-q,2,0,6.28); outlineFill('#e8d8a0',1); } }
  else if(k==='mole'){ ctx.beginPath(); ctx.ellipse(0,-10,13,13,0,0,6.28); outlineFill(C,2.2); ctx.beginPath(); ctx.arc(9,-9,3.6,0,6.28); outlineFill('#e8a0b8',1.4); rr(-10,-26,20,7,3); outlineFill('#ffd24a',1.6); ctx.beginPath(); ctx.arc(0,-23,3,0,6.28); ctx.fillStyle='#fff4c8'; ctx.fill(); eye(3,-13,2); }
  else if(k==='cact'){ rr(-9,-28,18,30,8); outlineFill(C,2.2); rr(-17,-20,7,12,3); outlineFill(C,1.8); rr(10,-24,7,12,3); outlineFill(C,1.8); ctx.beginPath(); ctx.ellipse(0,-30,13,3.5,0,0,6.28); outlineFill('#a8703e',1.8); rr(-6,-37,12,8,3); outlineFill('#a8703e',1.8); eye(-3,-19,2); eye(4,-19,2); }
  else if(k==='arma'){ const rl=e.st==='roll'; if(rl){ ctx.rotate(t*14); ctx.beginPath(); ctx.arc(0,-12,15,0,6.28); outlineFill(C,2.4); ctx.strokeStyle=INK; ctx.lineWidth=1.6; for(let q=-1;q<=1;q++){ ctx.beginPath(); ctx.arc(0,-12,15,q*0.8-0.3,q*0.8+0.3); ctx.stroke(); } }
    else { ctx.beginPath(); ctx.ellipse(0,-10,17,12,0,Math.PI,0); ctx.lineTo(17,-6); ctx.lineTo(-17,-6); ctx.closePath(); outlineFill(C,2.4); for(let q=-1;q<=1;q++){ ctx.beginPath(); ctx.moveTo(q*7,-21); ctx.lineTo(q*7,-6); ctx.strokeStyle=INK; ctx.lineWidth=1.4; ctx.stroke(); } ctx.beginPath(); ctx.ellipse(18,-8,6,4,0,0,6.28); outlineFill('#e8d8b8',1.8); eye(19,-9,1.6); if(e.st==='wind'){ T('!',0,-30,14,'#ffe34c','center',3); } } }
  else if(k==='boss'){ ctx.beginPath(); ctx.ellipse(0,-12,15,14,0,0,6.28); outlineFill(C,2); ctx.beginPath(); ctx.arc(11,-11,3.6,0,6.28); outlineFill('#e8a0b8',1.2); ctx.beginPath(); ctx.ellipse(0,-27,10,3,0,0,6.28); outlineFill('#ffd24a',1.4); ctx.beginPath(); ctx.moveTo(-8,-27); ctx.lineTo(-6,-36); ctx.lineTo(-2,-30); ctx.lineTo(0,-38); ctx.lineTo(2,-30); ctx.lineTo(6,-36); ctx.lineTo(8,-27); ctx.closePath(); outlineFill('#ffd24a',1.4); eye(3,-14,2.2); eye(-4,-14,2); for(const sg of[-1,1]){ ctx.beginPath(); ctx.ellipse(sg*13,-2,5,3.4,0,0,6.28); outlineFill('#f0d0b0',1.4); } }
  ctx.restore();
  if(!e.boss&&e.hp<e.max){ const w=28; ctx.fillStyle=INK; ctx.fillRect(e.x-w/2-1,e.y-e.r*2.5-8,w+2,6); ctx.fillStyle='#8fe3a8'; ctx.fillRect(e.x-w/2,e.y-e.r*2.5-7,w*clamp(e.hp/e.max,0,1),4); }
  if(e.boss&&!e.act&&!e.under) wPlate(e.x,e.y-e.r*2-30,(e.boss==='boss'?'보스 · ':'미니보스 · ')+CV_MON[e.kind].n,'#ffe9a0'); }
function cvDrawLoot(L,t){ const it=L.it, gr=it.mat!=null?it.mat:it.g, col=G_GR[gr].c, b=Math.sin(t*5+L.x)*2.5;
  if(gr>=2&&!lowfx()){ ctx.save(); ctx.globalAlpha=0.4+0.15*Math.sin(t*4); const g=ctx.createLinearGradient(0,L.y-90,0,L.y); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(1,col); ctx.fillStyle=g; ctx.fillRect(L.x-9,L.y-90,18,88); ctx.restore(); }
  ctx.save(); ctx.translate(L.x,L.y-8+b); ctx.scale(1.3,1.3); ctx.beginPath(); ctx.ellipse(0,10,12,4,0,0,6.28); ctx.fillStyle='rgba(0,0,0,.2)'; ctx.fill();
  if(it.mat!=null){ ctx.scale(0.55,0.55); gDrawMat(gr); }
  else { ctx.beginPath(); ctx.moveTo(-11,-2); ctx.quadraticCurveTo(-13,10,0,10); ctx.quadraticCurveTo(13,10,11,-2); ctx.quadraticCurveTo(0,-8,-11,-2); ctx.closePath(); outlineFill('#e8d0a8',2); ctx.beginPath(); ctx.moveTo(-6,-5); ctx.lineTo(0,-12); ctx.lineTo(6,-5); ctx.closePath(); outlineFill(col,1.8); ctx.beginPath(); ctx.arc(0,3,4.5,0,6.28); outlineFill(col,1.6); }
  ctx.restore();
  if(it.mat==null) for(let k=0;k<=gr;k++){ starPath(L.x+(k-gr/2)*8,L.y-28+b,3.2,0); outlineFill(col,1.1); }
  if(L.full) T('가방 가득',L.x,L.y-40,10,'#fff4c8','center',3); }
function cvDrawPile(P,t){ const left=Math.max(0,Math.ceil((CV_PILE_T-(Date.now()-P.t0))/1000)); ctx.save(); ctx.translate(P.x,P.y); ctx.beginPath(); ctx.moveTo(-12,6); ctx.quadraticCurveTo(-14,-10,0,-12); ctx.quadraticCurveTo(14,-10,12,6); ctx.closePath(); outlineFill('#c9a070',2.2); T('$',0,-2,11,INK,'center',0); ctx.restore(); T('흘린 코인 $'+P.v+' · '+left+'초',P.x,P.y-26,10.5,'#ffe9a0','center',3); }
// 황야 쪽: 레일 자국(바닥) · 박쥐 떼(위) · 가려진 입구
function cvDrawRails(t){ ctx.save(); ctx.strokeStyle='rgba(90,60,40,.55)'; ctx.lineWidth=3;
  for(let i=0;i<CV_RAIL.length-1;i++){ if(i===2) continue; const a=CV_RAIL[i], b=CV_RAIL[i+1], l=Math.hypot(b[0]-a[0],b[1]-a[1]), nx=-(b[1]-a[1])/l*8, ny=(b[0]-a[0])/l*8;
    for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(a[0]+nx*s,a[1]+ny*s); ctx.lineTo(b[0]+nx*s,b[1]+ny*s); ctx.stroke(); }
    for(let q=0.15;q<1;q+=0.3){ const x=a[0]+(b[0]-a[0])*q, y=a[1]+(b[1]-a[1])*q; ctx.beginPath(); ctx.moveTo(x-nx*1.6,y-ny*1.6); ctx.lineTo(x+nx*1.6,y+ny*1.6); ctx.strokeStyle='rgba(120,80,50,.5)'; ctx.lineWidth=4; ctx.stroke(); ctx.strokeStyle='rgba(90,60,40,.55)'; ctx.lineWidth=3; } }
  ctx.restore(); }
function cvDrawBats(t){ for(let k=0;k<5;k++){ const a=t*1.1+k*1.26, x=CV_ENT.x+Math.cos(a)*(60+k*8), y=CV_ENT.y-90+Math.sin(a*1.3)*22-k*4, fl=Math.sin(t*16+k)*0.6;
  ctx.save(); ctx.translate(x,y); for(const sg of[-1,1]){ ctx.save(); ctx.scale(sg,1); ctx.rotate(fl*0.5); ctx.beginPath(); ctx.moveTo(2,0); ctx.quadraticCurveTo(9,-8,14,-3); ctx.quadraticCurveTo(10,0,12,4); ctx.closePath(); ctx.fillStyle='#4a3c6a'; ctx.fill(); ctx.restore(); } ctx.beginPath(); ctx.arc(0,0,4,0,6.28); ctx.fillStyle='#4a3c6a'; ctx.fill(); ctx.restore(); } }
function cvDrawEntrance(t,found){ const x=CV_ENT.x, y=CV_ENT.y, d=Math.hypot(WD.h.x-x,WD.h.y-y);
  ctx.save(); ctx.translate(x,y); softShadow(ctx,0,14,70,14,0.3);
  ctx.beginPath(); ctx.moveTo(-62,12); ctx.quadraticCurveTo(-58,-52,0,-58); ctx.quadraticCurveTo(58,-52,62,12); ctx.closePath(); outlineFill('#c9a878',2.6);
  ctx.beginPath(); ctx.moveTo(-24,12); ctx.quadraticCurveTo(-24,-30,0,-32); ctx.quadraticCurveTo(24,-30,24,12); ctx.closePath(); ctx.fillStyle=found?'#2a2026':'#4a3a34'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore();
  if(!found){ cactusProp(x-26,y+18,0.9); cactusProp(x+22,y+22,0.75); ctx.save(); ctx.translate(x,y+14); for(let k=0;k<5;k++){ ctx.beginPath(); ctx.arc(-28+k*14,0,13,0,6.28); outlineFill('#9fb85a',2); } ctx.restore();
    if(d<CV_GLINT_R+60){ const a=clamp(1-(d-CV_FIND_R)/(CV_GLINT_R-CV_FIND_R+60),0,1); ctx.save(); ctx.globalAlpha=a; for(let k=0;k<5;k++){ const ang=t*1.6+k*1.26; starPath(x+Math.cos(ang)*34,y-18+Math.sin(ang)*20,4.5,t); outlineFill('#fff4c8',1.2); } ctx.restore(); } }
  else { wPlate(x,y-76,'선인장 동굴'+(save.cave.boss?' · 도장 ✔':'')); if(WD.cvFound&&WD.cvFound.t<1.6){ const q=WD.cvFound.t; ctx.save(); ctx.translate(x,y-30); ctx.rotate(-0.2); ctx.scale(1+1.2*(1-clamp(q*2,0,1)),1+1.2*(1-clamp(q*2,0,1))); rr(-46,-14,92,28,6); ctx.fillStyle='rgba(255,255,255,.8)'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='#2f7a3f'; ctx.stroke(); T('발견!',0,1,16,'#2f7a3f','center',0); ctx.restore(); } } }
function cvDrawDark(){ if(lowfx()) return; const h=WD.h, sx=h.x-WD.cam.x, sy=h.y-WD.cam.y-10; const g=ctx.createRadialGradient(sx,sy,150,sx,sy,Math.max(W,H)*0.75); g.addColorStop(0,'rgba(20,12,20,0)'); g.addColorStop(1,'rgba(20,12,20,.62)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
function cvDrawBossBar(){ const b=WD.en.find(e=>e.boss&&e.act&&!e.dead); if(!b) return; const w=Math.min(300,W-160); woodPlate(W/2-w/2-10,TOP+8,w+20,40); T(CV_MON[b.kind].n+(b.under?' · 땅속!':''),W/2,TOP+20,12,'#fff4c8','center',3); bar(W/2-w/2,TOP+30,w,9,b.hp/b.max,'#c9a6ff'); }
function cvMiniBase(f,mw,mh){ const G=cvGeo(f), [c,x]=mkCanvas(mw,mh,2), sx=mw/G.w, sy=mh/G.h, op=cvShortOpen();
  withCtx(x,()=>{ ctx.fillStyle='#2a2026'; ctx.fillRect(0,0,mw,mh); ctx.lineCap='round'; ctx.strokeStyle='#a0846a'; ctx.lineWidth=100*sx; for(const s of G.segs.concat(G.short&&op?[G.short]:[])){ ctx.beginPath(); ctx.moveTo(s.ax*sx,s.ay*sy); ctx.lineTo(s.bx*sx,s.by*sy); ctx.stroke(); }
    for(const r of G.rooms){ if(r.id==='x'&&!op) continue; ctx.fillStyle=r.kind==='boss'?'#b09070':'#a0846a'; ctx.fillRect(r.x*sx,r.y*sy,r.w*sx,r.h*sy); } }); return c; }

Object.defineProperty(window.__w,'C',{get(){ return save.cave; }}); Object.defineProperty(window.__w,'G',{get(){ return save.gear; }});
Object.assign(window.__w,{gHeroSync,gDmgB,gHpB,gStoryRun,_tset:(k,v)=>{ if(k==='R') R=v; else if(k==='SC') SC=v; else if(k==='B') B=v; else if(k==='VS') VS=v; },CV_ENT,CV_RAIL,CV_MON,cvGeo,cvSpots,cvPois,cvEnter,cvGo,cvExit,cvOkAt,cvAllowed,cvChestPos,cvLos,cvF,cvLoot,cvKill,gDrop,gTake,gMk,gEquip,gUnequip,gSell,gStats,gBagOv,gShopOv,gShopStock,gWhistle,gLook,lookOk,gRollGrade,gGradeW,gPick,gBuyP,gSellP,gBagMax,gEqGun,gInit,cvInit,G_TAB,G_PITY,G_GR,G_LOOK,G_BUY,G_SELL,G_GDM,G_KIND,gOpenBag,gQsCycle,gQsPick,gQsSet,gQsClear,gQsSwap,gQsList,gQsFix,gQsShow,gQsPos,gQsHit,gQsWear,gQsDraw,gBagQsTap,wFireAt,wHurtHero,wKill,NV:{NET_V,NET_PREFIX,TM_V,TM_PREFIX},mkFighter,maxHpNow});
