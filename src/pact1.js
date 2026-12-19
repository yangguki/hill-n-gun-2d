/* ===== v18-8 · 1막 「폴 가족 사건」 + 첫 5분 흐름 =====
   새 세이브: 먼지마을 폴 가족 목장에서 바로 싸움 → 사건 소개 → 단서 3개 → 목격자 쥐돌이(구르기) → 발자국 길 · 더 강한 총
   → 보스 빈털터리 밥(폭탄) → 가족 상봉 · 톱니 흠집 · 키로 · 편지 「내일 새 의뢰 도착」 → 의뢰 게시판 → 붉은 협곡 사건.
   기존 세이브는 그대로(done:1, old:1). 대전 · 넷코드 손대지 않음. */
/* v18-10: 폴 가족 목장은 먼지마을(map 'town') 안 · 싸움(0단계 · 4~6단계)은 마을 문 밖 넓은 황야 */
const A1_HOME={x:360,y:860}, A1_BARREL={x:112,y:905}, A1_FORK={x:800,y:1250}, A1_FAKE={x:930,y:1110}, A1_HIDE={x:1040,y:1420}, A1_CHEST={x:835,y:1300};
const A1_BOX={x0:110,x1:660,y0:880,y1:1040};
const A1_BOB_HP=3000;
const A1_CLUE=[
  {x:570,y:880,n:'매듭째 풀린 밧줄',d:'마구간 기둥의 밧줄이 끊기지 않고 매듭째 풀려 있어요.',who:'판초',line:'밧줄이 안 끊겼어. 풀렸다는 건, 말이 아는 사람이라는 거야.'},
  {x:220,y:985,n:'빈 목줄 · 소시지 부스러기',d:'비스킷의 빈 목줄 옆으로 소시지 부스러기가 길처럼 떨어져 있어요.',who:'판초',line:'소시지로 꾀어냈구나. 비스킷이 제일 좋아하는 거잖아.'},
  {x:620,y:1010,n:'이상한 말발굽 자국',d:'발굽 자국은 마을 쪽을 보는데, 번개는 마을 밖으로 사라졌어요.',who:'판초',line:'발굽 자국이 앞으로 가는데 말은 뒤로 갔다고? 말이 마술사야?'}];
const A1_STEP=['총은 알아서 쏴요 · 무법자를 물리쳐요','폴 가족 집으로 가요','반짝이는 단서를 찾아요','헛간 통 뒤의 목격자를 잡아요','발자국 길을 따라가요','빈털터리 밥을 붙잡아요','사건 마무리','해결!'];
function a1Init(){ if(!save) return null; if(save.a1&&typeof save.a1==='object') return save.a1;
  const j=save.j||{}, w=save.w||{}, jo=w.jo||{};
  const old=!!window.__noAct1||!!j.started||(j.xp|0)>0||Object.keys(j.caught||{}).length>0||!!(jo.wit||jo.entered||jo.boss);
  save.a1=old?{done:1,old:1,st:7}:{st:0,clue:[0,0,0],log:{},v:1};
  if(!old&&save.j&&save.j.onb==null) save.j.onb={skip:1,a1:1};
  persist(); return save.a1; }
function a1S(){ return (save&&save.a1)||a1Init()||{done:1}; }
function a1On(){ const a=save&&save.a1; return !!(a&&!a.done&&jOn()); }
function a1Done(){ const a=save&&save.a1; return !a||!!a.done; }
function a1Act(){ return a1On()&&WD&&WD.map==='wild'&&!WD.cv; }
function a1Hold(){ return a1Act(); }
function a1Here(){ return a1On()&&WD&&(WD.map==='wild'||WD.map==='town'||WD.map==='a1w')&&!WD.cv; }
function a1HoldDyn(){ return a1Act()&&a1S().st<5; }
function a1New(){ jInit(); const a=a1Init(); return !!(a&&!a.done&&jOn()&&!save.j.started); }
function a1Log(k){ const a=a1S(); a.log=a.log||{}; if(!a.log[k]){ a.log[k]=1; persist(); } }
function a1Set(st){ const a=a1S(); a.st=st; persist(); if(window.__a1Log) window.__a1Log.push(['st',st]); }
/* ---- 시작 ---- */
function a1Start(){ const j=save.j; j.started=true; if(j.onb==null) j.onb={skip:1,a1:1}; const w=wInitSave(); w.map='town'; w.x=TOWN_START.x; w.y=TOWN_START.y; persist();
  toWild({heal:true}); WD.banner={s:'1막 · 폴 가족 사건',sub:'먼지마을 · 마을 문 밖 목장 길에서 총소리가!',t:0}; WD.tReg=0; jToast('노란 화살표를 따라 마을 문으로 · 마을 안에선 싸우지 않아요'); if(window.__a1Log) window.__a1Log.push(['start']); }
function a1R(){ const D=WD; if(!D.a1) D.a1={t:0,foes:[],tele:[],doors:[],say:null,fol:null,m:null,chest:null,bob:null,mins:[],endT:0}; return D.a1; }
function a1Foe(x,y,o){ const M=WMAPS.wild; x=clamp(x,60,M.w-60); y=clamp(y,60,M.h-60);
  const e={g:-3,x,y,hx:x,hy:y,hp:o.hp,max:o.hp,r:13,col:W_EC[0],reg:0,lead:false,star:false,spd:o.spd||50,fire:o.fire!=null?o.fire:999,agg:true,hit:0,face:-1,wt:0,wx:x,wy:y,ph:Math.random()*3,a1o:o.tag||1};
  WD.en.push(e); WD.fx.push({k:'poof',x,y,t:0}); return e; }
function a1Say(s,who,dur){ const R=a1R(); R.say={s,who:who||'bob',t:0,d:dur||3.2}; }
/* ---- 매 프레임 ---- */
function a1Step(dt){ const tw=!!(WD&&WD.map==='town'&&!WD.cv), wl=!!(WD&&WD.map==='wild'&&!WD.cv), aw=!!(WD&&WD.map==='a1w'&&!WD.cv); if(!a1On()||!(tw||wl||aw)) { if((tw||wl||aw)&&save.a1&&save.a1.mouse) a1Follow(dt); return; } if(aw){ const a=a1S(); if(a.mouse) a1Follow(dt); return; }
  const D=WD, h=D.h, a=a1S(), R=a1R(); R.t+=dt; if(R.say){ R.say.t+=dt; if(R.say.t>R.say.d) R.say=null; }
  if(a.mouse) a1Follow(dt);
  if(wl&&a.st===0){ // 마을 문 밖: 바로 싸움
    if(!R.sp&&R.t>0.5){ R.sp=1; const dir=h.x<W_TOWN.x+400?1:-1; for(let i=0;i<3;i++) R.foes.push(a1Foe(h.x+dir*(230+i*34),h.y-60+i*60,{hp:14,spd:44})); jToast('무법자가 목장에 나타났어요! 총은 알아서 쏴요'); }
    if(R.sp&&R.foes.every(e=>e.dead||!D.en.includes(e))){ a1Set(1); D.banner={s:'좋아요!',sub:'먼지마을 폴 가족 목장에서 누가 손을 흔들어요',t:0}; jToast('노란 화살표를 따라 먼지마을로 돌아가요'); }
    else if(R.sp&&R.t>45){ for(const e of R.foes) if(!e.dead) wKill(e); } }
  if(tw&&a.st===3) a1MouseStep(dt);
  if(tw) return;
  if(a.st===4) a1TrackStep(dt);
  if(a.st===5) a1BossStep(dt);
  if(a.st===6&&R.endT>0){ R.endT-=dt; if(R.endT<=0) a1EndOv(1); }
  // 바닥 예고 원
  for(const q of R.tele){ q.t+=dt; if(q.t>=q.d&&!q.done){ q.done=true; for(let k=0;k<3;k++) D.fx.push({k:'poof',x:q.x+rand(-q.r*0.5,q.r*0.5),y:q.y+rand(-q.r*0.3,q.r*0.3),t:0}); if(Math.hypot(h.x-q.x,(h.y-q.y)*1.3)<q.r) wHurtHero(1); } }
  R.tele=R.tele.filter(q=>q.t<q.d+0.35);
  for(const d of R.doors){ d.t+=dt; if(d.t>=1.1&&!d.sp){ d.sp=1; const alive=R.mins.filter(e=>!e.dead).length; for(let k=0;k<Math.min(2,4-alive);k++) R.mins.push(a1Foe(d.x+(k?22:-22),d.y+10,{hp:20,spd:62,fire:1.8,tag:'min'})); } }
  R.doors=R.doors.filter(d=>d.t<2.2); R.mins=R.mins.filter(e=>!e.dead&&D.en.includes(e)); }
function a1Follow(dt){ const D=WD, h=D.h; if(jHeroCh()==='jwi') return; const R=a1R(); if(!R.fol) R.fol={x:h.x-40,y:h.y+8,step:0,mv:0};
  const f=R.fol, tx=h.x-(h.face||1)*42, ty=h.y+10, dx=tx-f.x, dy=ty-f.y, d=Math.hypot(dx,dy);
  if(d>500){ f.x=tx; f.y=ty; } else if(d>8){ const sp=Math.min(d*4,330); f.x+=dx/d*sp*dt; f.y+=dy/d*sp*dt; f.step+=dt*12; f.mv=1; f.face=dx>=0?1:-1; } else f.mv=0; }
/* ---- 쥐돌이 (목격자) ---- */
function a1MouseStep(dt){ const D=WD, h=D.h, R=a1R(); if(!R.m) R.m={x:A1_BARREL.x+4,y:A1_BARREL.y+6,st:'peek',t:0,step:0,face:1};
  const m=R.m, d=Math.hypot(h.x-m.x,h.y-m.y); m.t+=dt;
  if(m.st==='peek'){ if(d<170){ m.st='run'; m.t=0; wReveal('roll'); jToast('쥐돌이가 도망쳐요! 구르기로 따라잡아요'); a1Say('으악! 난 아무것도 안 봤어!','jwi',2.4); } return; }
  if(m.st==='run'){ const tired=m.t>8, sp=tired?120:205; let ax=(m.x-h.x)/(d||1), ay=(m.y-h.y)/(d||1);
    const wob=Math.sin(m.t*2.3)*0.6; let vx=ax-ay*wob, vy=ay+ax*wob;
    const B=A1_BOX, pad=40; if(m.x<B.x0+pad) vx+=1.6; if(m.x>B.x1-pad) vx-=1.6; if(m.y<B.y0+pad) vy+=1.6; if(m.y>B.y1-pad) vy-=1.6;
    const l=Math.hypot(vx,vy)||1; if(d<380){ m.x+=vx/l*sp*dt; m.y+=vy/l*sp*dt; m.step+=dt*16; m.face=vx>=0?1:-1; }
    m.x=clamp(m.x,B.x0,B.x1); m.y=clamp(m.y,B.y0,B.y1);
    if(d<46+(h.roll>0?14:0)){ m.st='caught'; m.t=0; WD.fx.push({k:'poof',x:m.x,y:m.y,t:0}); sfx.win&&sfx.win(); setTimeout(()=>{ if(SC==='wild'&&!a1S().mouse) a1MouseOv(); },350); } } }
/* ---- 발자국 길 · 똘마니 · 총 상자 ---- */
function a1TrackStep(dt){ const D=WD, h=D.h, a=a1S(), R=a1R();
  if(a.fork&&!a.gun){ if(!R.trk){ R.trk=1; for(let i=0;i<3;i++) R.mins.push(a1Foe(A1_CHEST.x-40+i*40,A1_CHEST.y-50+(i%2)*30,{hp:24,spd:52,fire:2.4+i*0.5,tag:'trk'})); jToast('밧줄 든 똘마니들! 총은 가까운 적을 알아서 쏴요'); }
    if(!R.chest&&R.trk&&R.mins.every(e=>e.dead||!D.en.includes(e))){ R.chest={x:A1_CHEST.x,y:A1_CHEST.y,open:false,t:0}; D.fx.push({k:'poof',x:A1_CHEST.x,y:A1_CHEST.y,t:0}); jToast('똘마니가 상자를 떨어뜨렸어요!'); }
    if(R.chest&&!R.chest.open&&Math.hypot(h.x-R.chest.x,h.y-R.chest.y)<50) a1GunGet(); } }
function a1GunGet(){ const R=a1R(), a=a1S(); if(R.chest) R.chest.open=true; const G=gInit(), cur=G.eq.gun, gr=Math.min(3,Math.max(2,((cur&&cur.g)|0)+1)), cw=wGun().id, k=GUNS[cw]?cw:'revolver';
  const it=gMk('gun',gr,1,k); gTake(it,true); gEquip(it.id); a.gun=1; a1Set(5); WD.banner={s:'총이 더 강해졌어!',sub:it.n+' 장착 · 발자국 길 끝 바위틈으로!',t:0}; sfx.win&&sfx.win(); a1Log('gun');
  if(window.__a1Log) window.__a1Log.push(['gun',it.g]); }
/* ---- 보스: 빈털터리 밥 ---- */
function a1BossStep(dt){ const D=WD, h=D.h, a=a1S(), R=a1R(), dh=Math.hypot(h.x-A1_HIDE.x,h.y-A1_HIDE.y);
  R.gunT=(R.gunT||0)+dt;
  if(!R.bob&&!a.bob&&dh<200&&R.gunT>1.5&&!window.__noArena&&SC==='wild'){ a1BobArena(); return; } // v18-11: 태엽 장군 판 구도의 아레나
  if(!R.bob&&!a.bob&&dh<200&&R.gunT>1.5){ const hp0=a.bobHp>0?a.bobHp:A1_BOB_HP; const e={g:-3,a1k:'bob',boss:true,x:A1_HIDE.x,y:A1_HIDE.y,hx:A1_HIDE.x,hy:A1_HIDE.y,hp:hp0,max:A1_BOB_HP,r:24,col:W_EC[0],reg:0,spd:70,fire:99,agg:true,hit:0,face:-1,ph:0,t:0,cd:1.6,pat:0,phase:hp0<A1_BOB_HP*0.5?2:1,bombM:hp0<A1_BOB_HP*0.5?2:1,doorT:4};
    R.bob=e; D.en.push(e); D.fx.push({k:'poof',x:e.x,y:e.y,t:0}); D.banner={s:'빈털터리 밥!',sub:'노란 원은 먼지 구름 · 굴러서 피해요',t:0}; a1Say('내 주머니엔 먼지밖에 없었어. 그래서 네 금고가 반짝여 보였지.','bob',4); setMusic&&setMusic('boss'); a1Log('bob'); }
  if(R.bob&&!R.bob.dead&&(dh>950||D.dead)){ a.bobHp=Math.round(R.bob.hp); persist(); D.en=D.en.filter(e=>e!==R.bob); R.bob=null; R.tele=[]; for(const e of R.mins) e.dead=true; jToast('밥이 바위틈으로 숨었어요 · 다시 가 봐요'); } }
function a1AI(e,dt,D,h){ if(e.a1k!=='bob') return; e.t+=dt; const R=a1R(), dx=h.x-e.x, dy=h.y-e.y, d=Math.hypot(dx,dy)||1;
  // 화면 안에 보이도록: 판초 옆(가로) 190px 근처에서 어슬렁 (폰 세로 390에서도 안 잘려요)
  const side=e.x>=h.x?1:-1, tx=clamp(h.x+side*190,e.hx-300,e.hx+300), ty=clamp(h.y-20+Math.sin(e.t*0.8)*40,e.hy-200,e.hy+200), mx=tx-e.x, my=ty-e.y, ml=Math.hypot(mx,my);
  if(ml>6){ const sp=e.spd*(ml>120?1.4:1); e.x+=mx/ml*Math.min(sp*dt,ml); e.y+=my/ml*Math.min(sp*dt,ml); } e.face=dx>=0?1:-1;
  if(e.phase===1&&e.hp<e.max*0.5){ e.phase=2; e.bombM=2; e.doorT=1.5; h.hp=h.maxHp; jToast('루시가 물병을 던져 줬어요 · 체력 회복!'); wReveal('dyn'); D.banner={s:'열쇠 조각이 반짝!',sub:'톱니 문 그림자에서 똘마니가 · 자루가 약점! 폭탄을 던져요',t:0}; a1Say('잠깐! 이건 훔친 게 아니라 빌린 거야! …영원히!','bob',3.6); if(!save.j.ctl.dyn){ save.j.ctl.dyn=true; persist(); } }
  e.cd-=dt; if(e.cd<=0&&d<520){ const p2=e.phase===2; e.pat=(e.pat+1)%2;
    if(e.pat===0){ e.cd=p2?2.3:3.0; R.tele.push({x:h.x,y:h.y,r:50,t:0,d:1.0}); for(let k=0;k<(p2?2:0);k++){ const aa=Math.random()*6.28, rr0=rand(80,140); R.tele.push({x:h.x+Math.cos(aa)*rr0,y:h.y+Math.sin(aa)*rr0*0.7,r:46,t:-0.15*k,d:0.95}); } e.throwT=0.4; }
    else { e.cd=p2?2.2:2.8; const n=p2?5:3, a0=Math.atan2(dy,dx), sp=p2?160:140; for(let k=0;k<n;k++){ const aa=a0+(k-(n-1)/2)*0.2; D.esh.push({k:'coin',x:e.x,y:e.y-20,vx:Math.cos(aa)*sp,vy:Math.sin(aa)*sp,life:3.2}); } e.throwT=0.4; if(thrW('es',0.12)) sfx.eshot(); } }
  if(e.throwT>0) e.throwT-=dt;
  if(e.phase===2){ e.doorT-=dt; if(e.doorT<=0){ e.doorT=7; if(R.mins.filter(q=>!q.dead).length<4){ const aa=Math.random()*6.28; R.doors.push({x:clamp(e.x+Math.cos(aa)*130,60,WMAPS.wild.w-60),y:clamp(e.y+Math.sin(aa)*90,60,WMAPS.wild.h-60),t:0}); } } }
  if(window.__a1Log&&!e._lg){ e._lg=1; window.__a1Log.push(['bob']); } }
function a1Kill(e){ const D=WD, R=a1R(), a=a1S(); e.dead=true; WD.kills++; for(let k=0;k<12;k++) D.coins.push({x:e.x+rand(-30,30),y:e.y+rand(-20,20),v:4,t:0});
  for(let k=0;k<6;k++) D.fx.push({k:k%2?'crit':'poof',x:e.x+rand(-26,26),y:e.y-20+rand(-20,10),t:0}); sfx.win&&sfx.win();
  for(const q of R.mins) if(!q.dead){ q.dead=true; D.fx.push({k:'poof',x:q.x,y:q.y,t:0}); } R.tele=[]; R.doors=[]; D.esh=D.esh.filter(s=>s.k!=='coin');
  a.bob=1; R.bobDown={x:e.x,y:e.y,t:0}; a1Say('아야… 이건 아야지, 반짝이는 별이다 별.','bob',3); a1Set(6); a1Log('caught'); R.endT=1.6; setMusic&&setMusic('desert'); if(window.__a1Log) window.__a1Log.push(['bobDown']); }
/* ---- POI ---- */
function a1Pois(L){ if(!save.a1) return; const a=save.a1;
  if(!a1On()) return;
  if(a.st===4&&!a.fork) L.push({key:'a1fork',k:'a1',sub:'fork',x:A1_FORK.x,y:A1_FORK.y,r:70}); }
function a1PoisTown(L){ const a=save.a1; if(!a||!a1On()) return;
  if(a.st===2) A1_CLUE.forEach((c,i)=>{ if(!a.clue[i]) L.push({key:'a1c'+i,k:'a1',sub:'clue',i,x:c.x,y:c.y,r:36}); }); }
function a1Trig(p){ const a=a1S(); if(!a1On()) return;
  if(p.sub==='clue'&&a.st===2) return a1ClueOv(p.i);
  if(p.sub==='fork'&&a.st===4&&!a.fork) return a1ForkOv(); }
function a1Target(){ const a=a1S(), R=WD?a1R():{}, tw=!!(WD&&WD.map==='town'), aw=!!(WD&&WD.map==='a1w'), M=TOWN_NPC[0];
  if(aw) return awTarget();
  if(a.st===0) return tw?{x:TOWN_GATE.x,y:TOWN_GATE.y,n:'마을 문 밖 목장 길'}:null;
  if(a.st===1) return tw?{x:M.x,y:M.y,n:'폴 가족 · 마사'}:{x:W_TOWN.x,y:W_TOWN.y,n:'먼지마을'};
  if(a.st>=2&&a.st<=3&&!tw) return {x:W_TOWN.x,y:W_TOWN.y,n:'먼지마을'};
  if(a.st>=4&&a.st<=5&&tw) return {x:TOWN_GATE.x,y:TOWN_GATE.y,n:awWant()?'마을 문 → 뜨거운 황야':'마을 문 → 발자국 길'};
  if(a.st===2){ const i=A1_CLUE.findIndex((c,k)=>!a.clue[k]); if(i>=0) return {x:A1_CLUE[i].x,y:A1_CLUE[i].y,n:'단서 '+(a1ClueN()+1)+'/3'}; }
  if(a.st===3){ const m=R.m; return m?{x:m.x,y:m.y,n:'목격자 쥐돌이'}:{x:A1_BARREL.x,y:A1_BARREL.y,n:'헛간 통 뒤'}; }
  if(a.st===4){ if(!a.fork) return {x:A1_FORK.x,y:A1_FORK.y,n:'갈림길'}; if(!a.gun) return R.chest?{x:R.chest.x,y:R.chest.y,n:'상자'}:{x:A1_CHEST.x,y:A1_CHEST.y,n:'똘마니'}; return {x:A1_HIDE.x,y:A1_HIDE.y,n:'바위틈 은신처'}; }
  if(a.st===5) return {x:A1_HIDE.x,y:A1_HIDE.y,n:'빈털터리 밥'};
  return null; }
function a1ClueN(){ const a=a1S(); return (a.clue||[]).filter(Boolean).length; }
/* ---- 카드 ---- */
const A1_IMG={};
function a1Img(k){ if(A1_IMG[k]) return A1_IMG[k]; const W0=96,H0=96; const [c,x]=mkCanvas(W0,H0,2);
  withCtx(x,()=>{ const g=ctx.createRadialGradient(W0/2,H0*0.5,4,W0/2,H0*0.5,W0*0.7); g.addColorStop(0,'#fffbe8'); g.addColorStop(1,'#f3dfb0'); ctx.fillStyle=g; ctx.fillRect(0,0,W0,H0);
    ctx.save(); ctx.translate(W0/2,H0*0.84);
    if(['masa','hank','lucy','kiro','sheriff','shop','cook','guard','vill'].includes(k)){ ctx.scale(1.55,1.55); a1Person(0,0,k,0,{}); }
    else if(k==='bob'||k==='bobd'){ ctx.scale(1.2,1.2); a1BobBody(0,0,0,{down:k==='bobd',face:1}); }
    else if(k==='horse'){ ctx.translate(0,-6); ctx.scale(1.25,1.25); a1Horse(0,0,0,1); }
    else if(k==='dog'){ ctx.scale(1.9,1.9); a1Dog(0,0,0,1); }
    else if(k==='vault'){ ctx.scale(1.6,1.6); a1Vault(0,0); }
    else if(k==='scratch'){ ctx.translate(0,-36); a1Scratch(); }
    else if(k==='letter'){ ctx.translate(0,-38); a1Letter(); }
    else if(k==='note'){ ctx.translate(0,-38); a1Note(); }
    else if(k==='rope'||k==='leash'||k==='hoof'){ ctx.translate(0,-30); ctx.scale(1.7,1.7); a1ClueArt(['rope','leash','hoof'].indexOf(k),0); }
    ctx.restore(); });
  return A1_IMG[k]=c.toDataURL(); }
function a1Por(k,big){ const s=big?84:48; let src; if(k==='pancho') src=chImg('hero',true); else if(k==='jwi') src=chImg('jwi',true); else src=a1Img(k);
  return '<img src="'+src+'" style="width:'+s+'px;height:'+s+'px;border-radius:10px;border:2px solid #261910;background:#fff6dc;flex:none">'; }
const A1_NM={pancho:'판초',masa:'마사',hank:'행크',lucy:'루시',jwi:'쥐돌이',bob:'밥',kiro:'키로 할아버지'};
function a1Line(k,s){ return '<div style="display:flex;gap:8px;align-items:center;margin:4px 0">'+a1Por(k)+'<div style="flex:1;text-align:left;font-size:13.5px"><b>'+A1_NM[k]+'</b> 「'+s+'」</div></div>'; }
function a1Card(title,body,btn,fn,extra){ paused=true; ctReset();
  showOv('<div class="board paper" style="max-width:620px"><div class="plank wood">'+title+'</div><div class="boardIn" style="max-height:62vh;overflow:auto">'+body+'</div>'+(extra||'')+'<button class="big" id="bClose">'+btn+'</button></div>','center');
  $('bClose').onclick=()=>{ sfx.click(); paused=false; hideOv(); if(fn) fn(); }; }
function a1IntroOv(){ a1Log('case');
  a1Card('1막 · 폴 가족 사건','<div style="display:flex;gap:10px;align-items:center;margin-bottom:4px">'+'<img src="'+a1Img('note')+'" style="width:84px;height:84px;border-radius:8px;border:2px solid #261910;flex:none"><div style="flex:1;text-align:left"><b style="font-size:16px">하룻밤 사이 금고, 말, 강아지가 사라졌어요!</b><p class="mini" style="margin:3px 0">게시판 쪽지: 「비스킷을 찾아 주세요. 사례는 제 용돈 전부.」 — 루시</p></div></div>'+
    a1Line('lucy','비스킷은 제일 용감해요. 천둥 칠 때만 빼고요.')+a1Line('hank','금고 열쇠? 내 모자 안에… 어, 모자가 어디 갔지?')+a1Line('masa','금고는 잃어도 돼요. 그 애 강아지는 안 돼요.'),
    '단서 찾기 시작!',()=>{ a1Set(2); jToast('반짝이는 곳에 다가가면 단서를 살펴봐요 · 0/3'); }); }
function a1FamilyOv(){ const a=a1S(), n=a1ClueN();
  const L=a.st===2?a1Line('masa','일단 앉아서 밥부터 드세요. 단서는 '+n+'/3개 찾았네요.'):a.st===3?a1Line('lucy','헛간 통 뒤에서 뭔가 찍찍거렸어요!'):a1Line('hank','번개는 제일 느린 말이에요. 멀리는 못 갔을 거예요.');
  WD.h.hp=WD.h.maxHp; a1Card('폴 가족 집',L+'<p class="mini" style="text-align:center;margin:4px 0">체력이 가득 찼어요</p>','계속하기'); }
function a1ClueOv(i){ const a=a1S(), c=A1_CLUE[i]; a.clue[i]=1; persist(); a1Log('c'+i); sfx.win&&sfx.win(); const n=a1ClueN();
  a1Card('단서 '+n+'/3 · '+c.n,'<div style="display:flex;gap:10px;align-items:center"><img src="'+a1Img(['rope','leash','hoof'][i])+'" style="width:84px;height:84px;border-radius:8px;border:2px solid #261910;flex:none"><p style="flex:1;text-align:left;margin:0;font-size:13.5px">'+c.d+'</p></div>'+a1Line('pancho',c.line)+(n>=3?'<p class="mini" style="text-align:center;margin:4px 0"><b>단서 3개 모두 찾았어요!</b> 헛간 통 뒤에서 찍찍 소리가…</p>':''),
    n>=3?'목격자를 찾아요':'계속 찾기',()=>{ if(n>=3){ a1Set(3); jToast('헛간 통 뒤에 누가 숨어 있어요!'); } else jToast('다음 단서 · '+n+'/3'); }); }
function a1MouseOv(){ const a=a1S(); a1Log('jwi');
  a1Card('목격자: 쥐돌이',a1Line('jwi','나 쥐 아니야. 헛간 관리 담당이야!')+'<p class="mini" style="text-align:center;margin:2px 0">판초가 시계방 비스킷 부스러기를 건넸어요. 쥐돌이가 진정했어요.</p>'+
    a1Line('jwi','그 아저씨가 자루를 멨는데 자루에서 멍멍 소리가 났어. 멍멍! 진짜!')+a1Line('jwi','그리고 빈 주머니 노래를 흥얼거렸어. 「주머니엔 먼지~ 먼지뿐~」')+a1Line('pancho','고장 난 건 고치면 돼. 사라진 건… 찾으면 되고. 같이 가자!'),
    '쥐돌이와 같이 가요',()=>{ a.mouse=1; save.j.met=save.j.met||{}; save.j.met.jwi=1; a1Set(4); const R=a1R(); R.m=null; R.fol={x:WD.h.x-40,y:WD.h.y+8,step:0}; WD.banner={s:'쥐돌이가 동료가 됐어요!',sub:awWant()?'마을 문 밖 뜨거운 황야 · 사건 3곳을 풀어 단서를 모아요':'마을 문 밖 발자국 길을 따라 갈림길로',t:0}; }); }
function a1ForkOv(){ const a=a1S(); a.fork=1; persist(); a1Log('fork');
  a1Card('갈림길 · 진짜 길은?','<p style="margin:2px 0;font-size:13.5px">발굽 자국은 마을 쪽(북쪽)을 보지만, 자루 끌린 자국과 소시지 냄새는 협곡 입구(남동쪽)로 이어져요.</p>'+
    a1Line('jwi','말발굽 신발이 거꾸로야. 말이 거꾸로 걸은 게 아니라 신발이 거꾸로야!')+a1Line('pancho','그럼 진짜 길은 협곡 입구 바위틈이야. 가자!'),'진짜 길로!',()=>{ jToast('밧줄 든 똘마니들이 길을 막았어요!'); }); }
function a1EndOv(k){ const a=a1S(); paused=true; ctReset();
  if(k===1) return a1Card('빈털터리 밥을 붙잡았어요!','<div style="display:flex;gap:10px;align-items:center">'+a1Por('bobd',true)+'<div style="flex:1;text-align:left;font-size:13px"><b>그날 밤의 진실</b><br>· 행크 모자 속 열쇠로 헛간 문을 열었어요<br>· 비스킷은 소시지로 꾀어 자루에 담았어요<br>· 번개는 밥을 알아서 밧줄을 풀어 따라갔고, 말굽은 거꾸로 신겼어요</div></div>'+
    a1Line('bob','아야… 이건 아야지, 반짝이는 별이다 별.')+a1Line('lucy','밥 아저씨, 소시지 값은 일해서 갚으세요.'),'다음',()=>a1EndOv(2));
  if(k===2){ if(!a.paid){ a.paid=1; save.bank=(save.bank||0)+150; const it=gMk('acc',1,1); it.n='폴 가족 감사 선물 · 작은 톱니'; gTake(it,true); jXp(200,'a1'); persist(); }
    return a1Card('가족 상봉!','<div style="display:flex;gap:8px;justify-content:center;margin:2px 0 6px">'+a1Por('vault',true)+a1Por('horse',true)+a1Por('dog',true)+'</div><p style="text-align:center;margin:2px 0;font-size:13.5px">금고 · 번개 · 비스킷을 모두 되찾았어요! 비스킷은 붙잡힌 밥 옆에서 꼬리를 흔들어요.</p>'+
      a1Line('masa','고마워요. 이제 정말 앉아서 밥부터 드세요.')+a1Line('pancho','잃어버린 건 찾아 줘야지.')+
      '<p class="mini" style="text-align:center;margin:4px 0">루시가 헛간 구석에 쥐돌이 집을 만들어 줬어요 · <b>쥐돌이가 동료로 합류!</b> (쉴 때 「주인공 바꾸기」에서 골라도 돼요)</p>'+
      '<div class="row" style="justify-content:center;gap:10px;font-size:13px"><b>보상</b> 💰 $150 · 경험치 +200 · 폴 가족 감사 선물 (작은 톱니) · 수사 수첩 1쪽</div>','다음',()=>a1EndOv(3)); }
  if(k===3) return a1Card('헛간 문의 톱니 흠집','<div style="display:flex;gap:10px;align-items:center"><img src="'+a1Img('scratch')+'" style="width:84px;height:84px;border-radius:8px;border:2px solid #261910;flex:none"><p style="flex:1;text-align:left;margin:0;font-size:13.5px">헛간 문에 톱니 모양 흠집이 <b>7개</b>. 열쇠 조각은 밥이 「째깍」이라는 사람에게 받았대요.<br>그 순간 판초의 톱니 목걸이가 처음으로 <b>째깍</b> 소리를 냈어요.</p></div>'+
    a1Line('kiro','오늘도 마을이 조용하구나. 새로 열린 문 소식은 없니?')+a1Line('pancho','…문? 무슨 문이요, 키로 할아버지?'),'다음',()=>a1EndOv(4));
  if(k===4) return a1Card('편지 · 내일 새 의뢰 도착','<div style="display:flex;gap:10px;align-items:center"><img src="'+a1Img('letter')+'" style="width:84px;height:84px;border-radius:8px;border:2px solid #261910;flex:none"><div style="flex:1;text-align:left;font-size:13.5px"><b style="font-size:16px">내일 새 의뢰 도착</b><p style="margin:4px 0">「판초 수사관님께 — 붉은 협곡에서 금고가 털렸소. 게시판을 확인해 주시오. — 호킨스」</p></div></div>','의뢰 게시판 열기',()=>a1BoardOv());
}
function a1BoardOv(){ const a=a1S(), nb=J_LIST[2], open=(typeof a2Ok==='function'&&!(save.a1&&save.a1.old)&&!window.__noA2W&&!window.__noA1W)||wRegOpen(wRegAt('wild',JO_WIT.x,JO_WIT.y));
  a1Card('먼지마을 의뢰 게시판','<div style="text-align:left;font-size:13.5px">'+
    '<div style="padding:6px 8px;border:2px dashed #8a6a48;border-radius:8px;margin:4px 0;opacity:.8">✔ <b>폴 가족 사건</b> · 해결! 금고 · 번개 · 비스킷 되찾음</div>'+
    '<div style="padding:6px 8px;border:2px solid #261910;border-radius:8px;margin:4px 0;background:#fff3c4"><b style="color:#2f6fb0">NEW</b> <b>붉은 협곡 금고 털이</b> · 의뢰인 호킨스 · 붉은 협곡 서쪽<br><span class="mini">'+(open?'호킨스를 찾아가 이야기를 들어요':'Lv이 오르면 붉은 협곡 길이 열려요 · 그동안 현상수배범을 잡아 경험치를 모아요')+'</span></div>'+
    (nb?'<div style="padding:6px 8px;border:2px solid #8a6a48;border-radius:8px;margin:4px 0">수배 전단 · <b>'+nb.name+'</b> · 노란 화살표가 은신처를 가리켜요</div>':'')+'</div>','의뢰 받기',()=>a1Finish()); }
function a1Finish(){ const a=a1S(); if(a.done) return; a.done=1; a.board=1; a.st=7; const j=save.j; j.met=j.met||{}; j.met.jwi=1; j.caught=j.caught||{}; j.caught[0]=1; j.caught[1]=1; persist(); a1Log('board');
  WD.banner={s:'1막 해결!',sub:'새 의뢰: 붉은 협곡 금고 털이',t:0}; jToast('수사 수첩에 「폴 가족 사건」이 기록됐어요'); if(window.__a1Log) window.__a1Log.push(['done']); }
function a1CaseOv(back){ const a=a1S(), L=a.log||{}; const row=(ok,s)=>'<div style="padding:3px 2px;opacity:'+(ok?1:0.45)+'">'+(ok?'✔ ':'· ')+(ok?s:'???')+'</div>';
  showOv('<div class="board paper" style="max-width:560px"><div class="plank wood">수사 수첩 · 폴 가족 사건</div><div class="boardIn" style="text-align:left;font-size:13px">'+
    row(L.case,'의뢰: 루시의 쪽지 — 금고 · 말 번개 · 강아지 비스킷 실종')+row(L.c0,'단서: 매듭째 풀린 밧줄 — 번개는 아는 사람을 따라갔다')+row(L.c1,'단서: 빈 목줄 · 소시지 부스러기 — 비스킷은 소시지에 꾀였다')+row(L.c2,'단서: 이상한 말발굽 자국 — 방향이 거꾸로')+
    row(L.jwi,'목격자 쥐돌이: 멍멍 우는 자루 · 빈 주머니 노래')+row(L.fork,'진짜 길: 말굽을 거꾸로 신겼다 → 협곡 입구 바위틈')+row(L.caught,'범인: 빈털터리 밥 (전 목장 일꾼) · 붙잡음')+row(a.paid,'되찾음: 금고 · 번개 · 비스킷')+row(a.paid,'남은 수수께끼: 헛간 문 톱니 흠집 7개 · 「째깍」')+
    '</div><button class="big" id="bClose">닫기</button></div>','center'); $('bClose').onclick=()=>{ sfx.click(); if(back) back(); else hideOv(); }; }
function a1PauseLine(){ const a=save&&save.a1; if(!a||a.old&&a.done) return ''; return '<p class="mini" style="text-align:center;margin:2px 0">📒 1막 「폴 가족 사건」 · '+(a.done?'해결!':A1_STEP[a.st]||'')+' <button class="big sm" id="a1LogB" style="margin:0 0 0 6px;padding:2px 10px;font-size:12px">수첩</button></p>'; }
/* ---- 화면 위 ---- */
function a1StepTxt(){ const a=a1S(), tw=!!(WD&&WD.map==='town'); return tw&&a.st===0?'마을 문 밖 무법자를 물리쳐요':(tw&&(a.st===4||a.st===5)?'마을 문 밖 발자국 길로':(!tw&&a.st>=1&&a.st<=3?'먼지마을로 돌아가요':A1_STEP[a.st]||'')); }
/* v18-14: 마을 판자 (1막 · 2막 같이 써요) */
function townPlanks(ot,tg){ const area=TOWN_AREA[townAreaAt(WD.h.x,WD.h.y)]||'중앙 광장'; ctx.save(); ctx.font='800 13px '+FONT; const lab='먼지마을 · '+area, lw=Math.max(160,ctx.measureText(lab).width+36); woodPlate(W/2-lw/2,4,lw,26); T(lab,W/2,17,13,'#fff4c8','center',3);
  const dist=tg?Math.max(1,Math.round(Math.hypot(tg.x-WD.h.x,tg.y-WD.h.y)/10)):0, hb=typeof uiHudBottom==='function'?uiHudBottom():68; ctx.font='800 11.5px '+FONT; const ow=Math.min(Math.max(170,ctx.measureText(ot).width+36),W*0.36); const show=typeof gQsShow==='function'&&gQsShow(), ox=10, qy=show?180:hb+22; woodPlate(ox,qy,ow,tg?42:28); T('📒 '+ot,ox+10,qy+14,11.5,'#fff4c8','left',3); if(tg) T('▶ '+(tg.n||'')+' · '+dist+'M',ox+12,qy+31,10.5,'#ffe9b0','left',3); ctx.restore(); }
function a2Chip(t){ if(!WD||WD.tr||WD.map!=='town'||typeof a2Want!=='function'||!a2Want()) return; townPlanks('2막 · '+a2StepTxt(),townTarget()); }
function a1Chip(t){ if(!a1Here()||WD.tr||WD.map==='a1w') return; const a=a1S(), tg=a1Target(), tw=WD.map==='town';
  if(tw){ townPlanks(a1StepTxt(),tg); return; } // v18-13 컨셉: 마을 위쪽 지역 판자 + 왼쪽 목표 판자
  let txt='1막 · '+(a.st===2?'단서 '+a1ClueN()+'/3':a1StepTxt()); if(tg) txt+=' · '+Math.max(1,Math.round(Math.hypot(tg.x-WD.h.x,tg.y-WD.h.y)/10))+'M'; ctx.save(); ctx.font='800 11px '+FONT; const wd=Math.min(W-420,Math.max(150,ctx.measureText(txt).width+44)), x=W/2-wd/2, y=4;
  rr(x,y,wd,22,11); ctx.fillStyle='rgba(255,247,222,.94)'; ctx.fill(); ctx.lineWidth=2.2; ctx.strokeStyle=INK; ctx.stroke(); T('📒',x+14,y+12,11,INK,'center',0); T(txt,x+26,y+12,11,INK,'left',0); ctx.restore(); }
function a1Hud(t){ if(!a1Act()) return; const R=a1R(), b=R.bob; if(!b||b.dead) return; const Q=joHudRect(), w=Q.w-16, x=Q.x+8, y=Q.y+24; ctx.save();
  woodPlate(x-8,y-24,w+16,44); T('빈털터리 밥',x+4,y-11,13,'#fff4c8','left',3);
  for(let i=1;i<=2;i++){ ctx.beginPath(); ctx.arc(x+w-34+i*14,y-11,5,0,6.28); ctx.fillStyle=i<=b.phase?'#ffd84c':'rgba(255,255,255,.25)'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); }
  rr(x,y-1,w,12,6); ctx.fillStyle=INK; ctx.fill(); rr(x+2,y+1,Math.max(0,(w-4)*clamp(b.hp/b.max,0,1)),8,4); ctx.fillStyle='#e0b040'; ctx.fill(); ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fillRect(x+w*0.5-1,y,2,10); ctx.restore(); }
/* ---- 바닥 ---- */
function a1DrawGround(t){ if(!WD||WD.map!=='wild'||WD.cv||!save.a1) return; const a=save.a1, on=a1On();
  ctx.save();
  if(on&&a.st>=4&&a.st<6){ ctx.fillStyle='rgba(80,55,30,.45)'; const dots=(x0,y0,x1,y1,n)=>{ for(let i=0;i<n;i++){ const f=i/n; ctx.beginPath(); ctx.ellipse(x0+(x1-x0)*f+(i%2?5:-5),y0+(y1-y0)*f,6,3.5,0.4,0,6.28); ctx.fill(); } };
    dots(W_TOWN.x+140,W_TOWN.y+30,A1_FORK.x,A1_FORK.y,10); dots(A1_FORK.x,A1_FORK.y,A1_FAKE.x,A1_FAKE.y,7); dots(A1_FORK.x,A1_FORK.y,A1_HIDE.x,A1_HIDE.y,12);
    if(a.fork){ T('진짜 길 →',A1_FORK.x+70,A1_FORK.y+58,12,'#fff4c8','center',3); T('가짜 길',A1_FAKE.x-30,A1_FAKE.y+30,11,'rgba(255,244,200,.7)','center',3); } }
  // 바위틈 은신처
  if(on&&a.st>=4&&a.st<6){ const x=A1_HIDE.x, y=A1_HIDE.y-60; for(const [dx,s] of[[-70,40],[70,46],[0,30]]){ ctx.beginPath(); ctx.ellipse(x+dx,y,s,s*0.7,0,0,6.28); outlineFill('#a8907a',2.4); } ctx.beginPath(); ctx.ellipse(x,y+6,18,26,0,0,6.28); ctx.fillStyle='#3e3030'; ctx.fill(); }
  ctx.restore(); if(!on) return; const R=a1R();
  for(const q of R.tele){ if(q.t<0) continue; const f=clamp(q.t/q.d,0,1); ctx.save(); ctx.translate(q.x,q.y); ctx.scale(1,0.62); ctx.beginPath(); ctx.arc(0,0,q.r,0,6.28); ctx.fillStyle='rgba(255,220,80,'+(q.done?0.0:0.14+f*0.2)+')'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='rgba(255,210,60,.9)'; ctx.setLineDash([8,6]); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(0,0,q.r*f,0,6.28); ctx.fillStyle='rgba(255,200,60,.28)'; ctx.fill(); if(q.done){ ctx.globalAlpha=0.7; for(let k=0;k<5;k++){ ctx.beginPath(); ctx.arc(Math.cos(k*1.3)*q.r*0.5,Math.sin(k*1.3)*q.r*0.5,16,0,6.28); ctx.fillStyle='#d9c8a8'; ctx.fill(); } } ctx.restore(); }
  for(const d of R.doors){ ctx.save(); ctx.globalAlpha=clamp(d.t*2,0,1)*clamp((2.2-d.t)*2,0,1)*0.8; ctx.translate(d.x,d.y-30); a1Gear(0,0,30,10,'rgba(70,50,90,.85)'); ctx.beginPath(); ctx.arc(0,0,12,0,6.28); ctx.fillStyle='#2a1e34'; ctx.fill(); ctx.restore(); } }
function a1TownGround(t){ const a=save.a1; if(!a||!a1On()) return; ctx.save();
  if(a.st===2&&!a.clue[1]){ ctx.fillStyle='#c98a5a'; for(let i=0;i<9;i++){ ctx.beginPath(); ctx.arc(A1_CLUE[1].x+20+i*16,A1_CLUE[1].y+10+Math.sin(i*1.7)*6,2.6,0,6.28); ctx.fill(); } }
  if(a.st>=2&&a.st<6){ ctx.fillStyle='rgba(80,55,30,.4)'; for(let i=0;i<9;i++){ const f=i/9; ctx.beginPath(); ctx.ellipse(A1_CLUE[2].x+f*(TOWN_GATE.x-A1_CLUE[2].x)*0.25+(i%2?5:-5),A1_CLUE[2].y-f*60,6,3.5,0.4,0,6.28); ctx.fill(); } }
  ctx.restore(); }
function a1Gear(x,y,r,n,col){ ctx.beginPath(); for(let i=0;i<n*2;i++){ const aa=i/(n*2)*6.28, rr1=i%2?r:r*0.8; ctx.lineTo(x+Math.cos(aa)*rr1,y+Math.sin(aa)*rr1); } ctx.closePath(); ctx.fillStyle=col; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); }
/* ---- 그림 목록 ---- */
function a1DrawList(list,t,vis){ if(!WD||(WD.map!=='wild'&&WD.map!=='town')||WD.cv||!save.a1) return; const a=save.a1, R=a1R();
  if(a1On()&&a.st===3&&R.m) list.push({y:R.m.y,f:()=>a1DrawMouse(R.m,t)});
  if(a1On()&&a.st===3&&!R.m&&WD.map==='town') list.push({y:A1_BARREL.y,f:()=>a1Barrel(A1_BARREL.x,A1_BARREL.y,t,true)});
  if(R.fol&&a.mouse&&jHeroCh()!=='jwi') list.push({y:R.fol.y,f:()=>a1DrawFol(R.fol,t)});
  if(R.bobDown&&a1On()&&a.st===6){ const q=R.bobDown; list.push({y:q.y,f:()=>{ ctx.save(); ctx.translate(q.x,q.y); ctx.scale(1.15,1.15); a1BobBody(0,0,t,{down:true,face:1}); ctx.restore(); if(R.say&&R.say.who==='bob') a1Bubble(q.x,q.y-112,R.say.s); }}); }
  if(R.chest&&a1On()) list.push({y:R.chest.y,f:()=>a1DrawChest(R.chest,t)});
  if(R.say&&R.say.who==='jwi'&&R.m) list.push({y:99999,f:()=>a1Bubble(R.m.x,R.m.y-56,R.say.s)}); }
function a1Bubble(x,y,s){ ctx.save(); ctx.font='800 12px '+FONT; const w=Math.min(300,ctx.measureText(s).width+20); const cx=WD&&WD.cam?WD.cam.x:0, cy=WD&&WD.cam?WD.cam.y:0, px=x; y=Math.max(y,cy+96); x=clamp(x,cx+w/2+8,cx+W-w/2-(y<cy+210?210:8)); rr(x-w/2,y-26,w,24,10); ctx.fillStyle='#fffbe8'; ctx.fill(); ctx.lineWidth=2.2; ctx.strokeStyle=INK; ctx.stroke(); const tx0=clamp(px,x-w/2+12,x+w/2-12); ctx.beginPath(); ctx.moveTo(tx0-6,y-2); ctx.lineTo(tx0,y+8); ctx.lineTo(tx0+6,y-2); ctx.fillStyle='#fffbe8'; ctx.fill(); T(s,x,y-14,12,INK,'center',0); ctx.restore(); }
function a1DrawPoi(p,t){ const a=save.a1||{}; if(p.sub==='home') return a1DrawHome(p.x,p.y,t);
  if(p.sub==='clue'){ ctx.save(); ctx.translate(p.x,p.y); a1ClueArt(p.i,t); const s=0.6+Math.sin(t*6+p.i)*0.4; ctx.globalAlpha=0.9; for(let k=0;k<3;k++){ const aa=t*1.5+k*2.1; a1Spark(Math.cos(aa)*22,-16+Math.sin(aa)*10,4+s*3); } ctx.restore(); wPlate(p.x,p.y-44,'단서?'); return; }
  if(p.sub==='fork'){ ctx.save(); ctx.translate(p.x,p.y); rr(-3,-50,6,50,2); outlineFill('#9a6a40',2); rr(-30,-50,34,14,3); outlineFill('#d8b080',2); rr(-4,-34,34,14,3); outlineFill('#d8b080',2); ctx.restore(); wPlate(p.x,p.y-64,'갈림길'); } }
function a1Spark(x,y,s){ ctx.beginPath(); ctx.moveTo(x,y-s*2); ctx.lineTo(x+s*0.5,y-s*0.5); ctx.lineTo(x+s*2,y); ctx.lineTo(x+s*0.5,y+s*0.5); ctx.lineTo(x,y+s*2); ctx.lineTo(x-s*0.5,y+s*0.5); ctx.lineTo(x-s*2,y); ctx.lineTo(x-s*0.5,y-s*0.5); ctx.closePath(); ctx.fillStyle='#fff6a8'; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle='#c9a020'; ctx.stroke(); }
function a1DrawHome(x,y,t){ const a=save.a1||{}, done=!!a.paid||!!a.done&&!a.old; ctx.save();
  // 헛간 (왼쪽)
  const bx=x-165, by=y-30; softShadow(ctx,bx,by+2,70,14,0.3); rr(bx-60,by-80,120,80,4); outlineFill('#b88352',2.6); ctx.beginPath(); ctx.moveTo(bx-68,by-80); ctx.lineTo(bx,by-122); ctx.lineTo(bx+68,by-80); ctx.closePath(); outlineFill('#7a5638',2.6);
  rr(bx-26,by-56,52,56,2); outlineFill('#d9b080',2.2); ctx.beginPath(); ctx.moveTo(bx-26,by-56); ctx.lineTo(bx+26,by); ctx.moveTo(bx+26,by-56); ctx.lineTo(bx-26,by); ctx.lineWidth=2.2; ctx.strokeStyle=INK; ctx.stroke();
  if(done||a.old){ ctx.strokeStyle='rgba(60,40,30,.7)'; ctx.lineWidth=1.6; for(let i=0;i<7;i++){ ctx.beginPath(); ctx.moveTo(bx+10+i*2.2,by-40+i*3); ctx.lineTo(bx+16+i*2.2,by-36+i*3); ctx.stroke(); } }
  // 마구간 (오른쪽)
  const sx=x+160, sy=y-20; softShadow(ctx,sx,sy+2,60,12,0.3); for(const dx of[-48,48]){ rr(sx+dx-4,sy-62,8,62,2); outlineFill('#9a6a40',2); } ctx.beginPath(); ctx.moveTo(sx-60,sy-62); ctx.lineTo(sx,sy-86); ctx.lineTo(sx+60,sy-62); ctx.closePath(); outlineFill('#8a6a48',2.4); rr(sx-44,sy-28,88,8,2); outlineFill('#c9a06a',1.8);
  if(done) a1Horse(sx,sy+4,t,1); else { ctx.beginPath(); ctx.moveTo(sx+30,sy-24); ctx.quadraticCurveTo(sx+40,sy-6,sx+30,sy+2); ctx.lineWidth=3; ctx.strokeStyle='#c8a060'; ctx.stroke(); }
  // 집
  softShadow(ctx,x,y+2,84,16,0.32); rr(x-72,y-92,144,92,4); outlineFill('#e8d2a0',2.8); ctx.beginPath(); ctx.moveTo(x-84,y-92); ctx.lineTo(x,y-140); ctx.lineTo(x+84,y-92); ctx.closePath(); outlineFill('#6f8aa8',2.8);
  rr(x-14,y-44,28,44,3); outlineFill('#8a5a38',2.2); for(const dx of[-48,34]){ rr(x+dx,y-70,22,20,2); outlineFill('#bfe0f0',2); }
  rr(x-80,y-4,160,8,3); outlineFill('#b98a5a',2); rr(x+40,y-124,12,22,2); outlineFill('#a08070',2);
  ctx.restore();
  // 가족
  if(done){ a1Dog(x+30,y+82,t,1); a1Vault(x-86,y+40); }
  wPlate(x,y-154,'폴 가족 목장');
 }
function a1Person(x,y,k,t,o){ ctx.save(); ctx.translate(x,y); const bob=Math.sin(t*3+x)*1; softShadow(ctx,0,2,12,4,0.3);
  const kid=k==='lucy', sc=kid?0.78:1; ctx.scale(sc,sc);
  const skin='#f1c9a0';
  rr(-7,-12,5,12,2); outlineFill('#5a4a3a',1.8); rr(2,-12,5,12,2); outlineFill('#5a4a3a',1.8);
  const body={masa:'#6fa0c8',hank:'#4f78a8',lucy:'#f0c850',kiro:'#8a7a9a',sheriff:'#8a6a48',shop:'#6aa080',cook:'#f4efe4',guard:'#7a8a9a',vill:'#c98a50'}[k]||'#888';
  rr(-11,-38+bob,22,28,8); outlineFill(body,2.2);
  if(k==='masa'){ rr(-7,-30+bob,14,18,4); outlineFill('#fbf4e0',1.6); }
  if(k==='hank'){ rr(-8,-38+bob,4,12,2); outlineFill('#3f5f88',1.4); rr(4,-38+bob,4,12,2); outlineFill('#3f5f88',1.4); }
  if(k==='kiro'){ rr(-8,-34+bob,16,20,3); outlineFill('#c8a878',1.6); }
  if(k==='shop'||k==='cook'){ rr(-7,-30+bob,14,20,4); outlineFill(k==='shop'?'#fff4dc':'#ffffff',1.6); }
  if(k==='sheriff'){ ctx.save(); ctx.translate(-5,-28+bob); ctx.beginPath(); for(let i=0;i<10;i++){ const aa=i/10*6.28-1.57, r=i%2?2:4.5; ctx.lineTo(Math.cos(aa)*r,Math.sin(aa)*r); } ctx.closePath(); ctx.fillStyle='#ffd84c'; ctx.fill(); ctx.lineWidth=1; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore(); }
  ell(0,-48+bob,11,11,skin,2.2);
  ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(-4,-49+bob,1.6,0,6.28); ctx.arc(4,-49+bob,1.6,0,6.28); ctx.fill();
  if(k==='masa'){ ell(0,-58+bob,10,5,'#8a5a38',2); ell(0,-64+bob,5,5,'#8a5a38',2); }
  if(k==='hank'){ ctx.fillStyle='#6a4a30'; rr(-6,-44+bob,12,3,1.5); ctx.fill(); ctx.beginPath(); ctx.arc(-11,-46+bob,2,0,6.28); ctx.fillStyle='#bfe0f0'; ctx.fill(); // 모자 거꾸로 들고
    ctx.save(); ctx.translate(14,-30+bob); ctx.rotate(Math.PI); ell(0,0,9,3,'#8a6a48',1.6); rr(-5,-8,10,8,2); outlineFill('#8a6a48',1.6); ctx.restore(); }
  if(k==='lucy'){ ell(-11,-50+bob,4,6,'#c98a50',1.8); ell(11,-50+bob,4,6,'#c98a50',1.8); ell(0,-57+bob,10,4,'#c98a50',1.8); ctx.beginPath(); ctx.moveTo(10,-26+bob); ctx.quadraticCurveTo(20,-14,16,-4); ctx.lineWidth=2; ctx.strokeStyle='#4f78a8'; ctx.stroke(); }
  if(k==='sheriff'||k==='guard'||k==='vill'){ const hc=k==='sheriff'?'#6a4a30':(k==='guard'?'#5a6470':'#e8c878'); ell(0,-57+bob,17,4.5,hc,1.8); rr(-8,-70+bob,16,13,4); outlineFill(hc,1.8); if(k==='sheriff'){ ctx.fillStyle='#ffd84c'; ctx.fillRect(-8,-61+bob,16,2.4); } }
  if(k==='cook'){ ell(0,-60+bob,10,4,'#ffffff',1.6); rr(-8,-76+bob,16,16,6); outlineFill('#ffffff',1.6); }
  if(k==='shop'){ ell(0,-58+bob,10,4.5,'#4f9a8a',1.6); rr(-9,-62+bob,18,6,3); outlineFill('#4f9a8a',1.4); }
  if(k==='kiro'){ ell(0,-40+bob,9,6,'#f4f0e8',1.8); ctx.beginPath(); ctx.arc(-4,-49+bob,3.4,0,6.28); ctx.arc(4,-49+bob,3.4,0,6.28); ctx.lineWidth=1.4; ctx.strokeStyle=INK; ctx.stroke(); ell(0,-58+bob,9,4,'#e8e4dc',1.6);
    ctx.save(); ctx.translate(13,-44+bob); ctx.rotate(Math.sin(t*5)*0.4-0.4); ell(0,-6,4,4,skin,1.6); ctx.restore(); }
  ctx.restore(); }
function a1Horse(x,y,t,happy){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,2,30,6,0.3); const sw=Math.sin(t*2)*2;
  for(const dx of[-18,-8,10,20]){ rr(dx-3,-20,6,20,2); outlineFill('#7a5034',1.8); }
  ell(0,-28,28,13,'#9a6a44',2.4); ctx.save(); ctx.translate(24,-38); ctx.rotate(-0.5); rr(-6,-20,14,26,6); outlineFill('#9a6a44',2.2); ctx.restore();
  ell(34,-56,9,7,'#9a6a44',2.2); ctx.fillStyle='#fbf4e0'; ctx.beginPath(); ctx.ellipse(37,-56,3,5,0.3,0,6.28); ctx.fill(); ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(32,-59,1.6,0,6.28); ctx.fill();
  ctx.beginPath(); ctx.moveTo(18,-58); ctx.quadraticCurveTo(10,-46,16,-34); ctx.lineWidth=5; ctx.strokeStyle='#4a3020'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-28,-30); ctx.quadraticCurveTo(-38,-22+sw,-34,-10); ctx.stroke();
  ctx.restore(); }
function a1Dog(x,y,t,wag){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,1,12,3,0.3); const w=Math.sin(t*14)*0.6;
  ctx.save(); ctx.translate(-9,-12); ctx.rotate(-0.8+w); rr(-2,-10,4,10,2); outlineFill('#e0c08a',1.6); ctx.restore();
  for(const dx of[-6,4]){ rr(dx-2,-6,4,6,1.5); outlineFill('#d8b47a',1.4); } ell(0,-11,11,7,'#e8cc96',2); ell(9,-19,7,6,'#e8cc96',2); ell(5,-19,3,5,'#b88a5a',1.4,0.3); ell(14,-18,2,1.6,INK,0);
  ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(10,-21,1.3,0,6.28); ctx.fill(); rr(-1,-15,8,3,1.5); ctx.fillStyle='#4f78a8'; ctx.fill(); ctx.restore(); }
function a1Vault(x,y){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,2,16,4,0.3); rr(-14,-28,28,28,4); outlineFill('#8c949c',2.2); ctx.beginPath(); ctx.arc(2,-14,6,0,6.28); outlineFill('#c9ced4',1.6); ctx.beginPath(); ctx.moveTo(2,-14); ctx.lineTo(6,-18); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); rr(-10,-4,6,4,1); outlineFill('#5a6068',1.2); ctx.restore(); }
function a1Barrel(x,y,t,peek){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,2,16,5,0.3); if(peek){ const p=Math.max(0,Math.sin(t*1.6))*6; ell(-6,-34-p,5,6,'#a8a0a8',1.6); ell(6,-34-p,5,6,'#a8a0a8',1.6); ell(0,-30-p,8,6,'#b8b0b8',1.8); }
  rr(-15,-32,30,32,8); outlineFill('#a87a4a',2.2); for(const yy of[-24,-9]){ ctx.fillStyle='#6a5040'; ctx.fillRect(-15,yy,30,3); } ctx.restore();
  if(peek) T('!',x+14,y-46,16,'#ffe34c','center',3); }
function a1DrawMouse(m,t){ a1Barrel(A1_BARREL.x,A1_BARREL.y,t,false); if(m.st==='peek'){ a1Barrel(A1_BARREL.x,A1_BARREL.y,t,true); return; }
  ctx.save(); ctx.translate(m.x,m.y); softShadow(ctx,0,2,12,4,0.3); ctx.translate(0,-Math.abs(Math.sin(m.step))*3); ctx.scale(0.72*(m.face<0?-1:1),0.72); HC.draw(ctx,'jwi',{view:'front',pose:'idle',shadow:false,noGun:true,step:m.step,moving:m.st==='run'}); ctx.restore();
  if(m.st==='run'){ ctx.fillStyle='#bfe0f0'; ctx.beginPath(); ctx.arc(m.x-12,m.y-42,2.6,0,6.28); ctx.arc(m.x+14,m.y-38,2,0,6.28); ctx.fill(); if(m.t>8) T('헥헥',m.x,m.y-58,11,'#fff4c8','center',3); } }
function a1DrawFol(f,t){ ctx.save(); ctx.translate(f.x,f.y); softShadow(ctx,0,2,11,4,0.3); ctx.translate(0,f.mv?-Math.abs(Math.sin(f.step))*2.4:0); ctx.scale(0.66*((f.face||1)<0?-1:1),0.66); HC.draw(ctx,'jwi',{view:'front',pose:'idle',shadow:false,noGun:true,step:f.step,moving:!!f.mv}); ctx.restore(); }
function a1DrawChest(c,t){ ctx.save(); ctx.translate(c.x,c.y); softShadow(ctx,0,2,20,6,0.3); rr(-18,-24,36,24,4); outlineFill('#b07a48',2.4); if(c.open){ ctx.beginPath(); ctx.moveTo(-18,-24); ctx.lineTo(-14,-38); ctx.lineTo(18,-38); ctx.lineTo(18,-24); outlineFill('#8a5a38',2); } else { rr(-18,-32,36,10,4); outlineFill('#8a5a38',2.2); rr(-4,-26,8,8,2); outlineFill('#ffd84c',1.6); a1Spark(14,-40,3+Math.sin(t*6)*1.5); } ctx.restore(); if(!c.open) wPlate(c.x,c.y-52,'상자'); }
function a1ClueArt(i,t){ if(i===0){ rr(-3,-40,6,40,2); outlineFill('#9a6a40',2); ctx.beginPath(); ctx.arc(0,-26,6,0,6.28); ctx.lineWidth=3; ctx.strokeStyle='#d8b070'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(4,-24); ctx.quadraticCurveTo(18,-10,10,0); ctx.quadraticCurveTo(0,6,14,6); ctx.stroke(); }
  else if(i===1){ ctx.beginPath(); ctx.ellipse(0,-4,12,6,0,0,6.28); ctx.lineWidth=3.4; ctx.strokeStyle='#4f78a8'; ctx.stroke(); ell(10,-4,3,3,'#ffd84c',1.2); ctx.fillStyle='#c98a5a'; for(let k=0;k<4;k++){ ctx.beginPath(); ctx.arc(18+k*7,0+Math.sin(k)*3,2.2,0,6.28); ctx.fill(); } }
  else { ctx.fillStyle='rgba(70,45,25,.7)'; for(let k=0;k<3;k++){ ctx.save(); ctx.translate(-14+k*14,-4-k*6); ctx.beginPath(); ctx.arc(0,0,7,Math.PI*0.15,Math.PI*0.85,true); ctx.lineWidth=3.4; ctx.strokeStyle='rgba(70,45,25,.8)'; ctx.stroke(); ctx.restore(); } T('?',16,-22,14,'#fff4c8','center',3); } }
function a1Scratch(){ rr(-40,-34,80,70,4); outlineFill('#b88352',2.4); for(let i=0;i<4;i++){ ctx.fillStyle='rgba(90,60,40,.25)'; ctx.fillRect(-38,-30+i*18,76,2); } ctx.strokeStyle='#261910'; ctx.lineWidth=2.2;
  for(let i=0;i<7;i++){ const aa=-1.2+i*0.4, r0=22; ctx.beginPath(); ctx.moveTo(Math.cos(aa)*r0,Math.sin(aa)*r0); ctx.lineTo(Math.cos(aa)*(r0+8),Math.sin(aa)*(r0+8)); ctx.stroke(); } a1Gear(0,0,12,7,'rgba(255,216,76,.6)'); }
function a1Letter(){ rr(-38,-24,76,52,4); outlineFill('#fbf4e0',2.4); ctx.beginPath(); ctx.moveTo(-38,-24); ctx.lineTo(0,6); ctx.lineTo(38,-24); ctx.lineWidth=2.2; ctx.strokeStyle=INK; ctx.stroke(); ctx.beginPath(); ctx.arc(0,6,8,0,6.28); outlineFill('#4f78a8',2); a1Gear(0,6,5,7,'#ffd84c'); T('내일',-20,18,9,INK,'center',0); }
function a1Note(){ rr(-34,-36,68,72,3); outlineFill('#fff3c4',2.4); ctx.beginPath(); ctx.arc(0,-32,4,0,6.28); outlineFill('#4f78a8',1.6); ctx.strokeStyle='rgba(60,40,30,.7)'; ctx.lineWidth=2; for(let i=0;i<4;i++){ ctx.beginPath(); ctx.moveTo(-24,-16+i*11); ctx.lineTo(18-(i%2)*10,-16+i*11); ctx.stroke(); } a1Dog(10,30,0,0); }
function a1BobBody(x,y,t,o){ const hit=o.hit, dn=o.down, p2=o.p2, thr=o.thr; ctx.save(); ctx.translate(x,y); if(o.face<0) ctx.scale(-1,1); const bb=Math.sin(t*4)*1.5;
  if(dn){ ctx.rotate(-0.2); }
  // 자루
  ctx.save(); ctx.translate(-16,-40+bb); ctx.rotate(Math.sin(t*3)*0.08); ell(0,0,16,20,'#d9c48e',2.4); ctx.beginPath(); ctx.moveTo(-4,-18); ctx.lineTo(4,-18); ctx.lineWidth=3; ctx.strokeStyle='#8a6a48'; ctx.stroke(); for(const [px,py] of[[-6,4],[6,8]]){ rr(px-4,py-3,8,6,2); outlineFill('#c9a46a',1.2); }
  if(p2){ ctx.globalAlpha=0.5+Math.sin(t*10)*0.3; ctx.beginPath(); ctx.arc(0,0,22,0,6.28); ctx.lineWidth=3; ctx.strokeStyle='#ffd84c'; ctx.stroke(); ctx.globalAlpha=1; } ctx.restore();
  rr(-9,-18,7,18,2); outlineFill('#5a4a3a',1.8); rr(3,-18,7,18,2); outlineFill('#5a4a3a',1.8);
  rr(-13,-54+bb,26,40,9); outlineFill('#8d7356',2.4); rr(-4,-44+bb,8,8,2); outlineFill('#c9a46a',1.2);
  ctx.fillStyle='#f4efe4'; for(const sx of[-1,1]){ ctx.beginPath(); ctx.moveTo(sx*12,-24+bb); ctx.lineTo(sx*20,-20+bb); ctx.lineTo(sx*13,-14+bb); ctx.closePath(); ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); }
  ctx.save(); ctx.translate(14,-46+bb); ctx.rotate(thr?-1.6:0.3); rr(-3,0,6,20,3); outlineFill('#8d7356',1.8); ctx.restore();
  ell(0,-66+bb,12,12,'#f1c9a0',2.4); ctx.fillStyle='rgba(90,70,60,.55)'; for(let k=0;k<7;k++){ ctx.beginPath(); ctx.arc(-6+k*2,-58+bb+(k%2),0.9,0,6.28); ctx.fill(); }
  ctx.fillStyle=INK; if(dn){ T('×',-5,-67+bb,9,INK,'center',0); T('×',5,-67+bb,9,INK,'center',0); } else { ctx.beginPath(); ctx.arc(-4,-68+bb,1.8,0,6.28); ctx.arc(5,-68+bb,1.8,0,6.28); ctx.fill(); }
  ctx.beginPath(); ctx.arc(1,-61+bb,3,0.2,2.9); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke();
  ell(0,-77+bb,17,4,'#6b5a48',2); rr(-10,-92+bb,20,16,4); outlineFill('#6b5a48',2); ctx.beginPath(); ctx.arc(4,-86+bb,2.4,0,6.28); ctx.fillStyle='#f3dfb0'; ctx.fill();
  if(p2&&!dn){ ctx.save(); ctx.translate(-2,-30+bb); a1Gear(0,0,5,7,'#ffd84c'); ctx.restore(); }
  if(dn){ for(let k=0;k<3;k++){ const aa=t*3+k*2.1; a1Spark(Math.cos(aa)*16,-96+Math.sin(aa)*5,3); } }
  ctx.restore(); }
function a1DrawFoe(e,t){ const R=a1R(); ctx.save(); if(e.hit>0) ctx.globalAlpha=0.7; softShadow(ctx,e.x,e.y+2,26,7,0.34); ctx.translate(e.x,e.y); ctx.scale(1.15,1.15); a1BobBody(0,0,t,{face:e.face,p2:e.phase===2,thr:e.throwT>0}); ctx.restore();
  if(R.say&&R.say.who==='bob') a1Bubble(e.x,e.y-112,R.say.s); }
function a1DrawCoin(s,t){ ctx.save(); ctx.translate(s.x,s.y); ctx.scale(Math.abs(Math.cos(t*10+s.x*0.05))*0.8+0.2,1); ctx.beginPath(); ctx.arc(0,0,6.5,0,6.28); ctx.fillStyle='#ffd84c'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); ctx.fillStyle='#c9a020'; ctx.fillRect(-1,-3,2,6); ctx.restore(); }
function a1DrawTop(t){ if(!a1Act()) return; const R=a1R(); if(R.bobDown&&!R.bob){} }
Object.assign(window.__w,{a1Here,a1PoisTown,a1Init,a1On,a1Done,a1New,a1Start,a1Step,a1Target,a1Pois,a1Trig,a1Finish,a1BoardOv,a1EndOv,a1CaseOv,a1GunGet,a1ClueN,a1MouseOv,a1ForkOv,A1_HOME,A1_CLUE,A1_BARREL,A1_FORK,A1_HIDE,A1_CHEST,A1_BOB_HP});
Object.defineProperty(window.__w,'a1',{get(){ return save&&save.a1; },configurable:true});
Object.defineProperty(window.__w,'a1R',{get(){ return WD&&WD.a1; },configurable:true});
