/* =================== v18-5: 조선 차원 마무리 ===================
   관아 마당 구미호(3단계 두목) · 성곽 길 장승 대장군(중간 두목) · 새 적 3종(화승 포수 · 해태 석상 · 부채 도사) ·
   도깨비 고을 장터(방물장수 · 기존 상점 재사용) + 이야기 NPC 2명 · 조선 음악(p1.html PAT.joseon/joboss).
   전부 코드로 그림 · 12세 · 피 없음 · 빨강 등급 없음 · 대전/네트워크와 무관. */
const JO_BOSS={x:2250,y:900}, JO_BCHEST={x:2250,y:1010}, JO_MID={x:1690,y:1030};
const JO_STALL={x:1010,y:930}, JO_NPC=[{x:1205,y:930,n:'국밥집 할매'},{x:1150,y:1105,n:'꼬마 도깨비 똘이'},{x:1300,y:1030,n:'포도청 군관 연이'}];
const JO_HP2={g:44,h:150,u:46}, JO_SPD2={g:52,h:42,u:56};
Object.assign(JO_HP,JO_HP2); Object.assign(JO_SPD,JO_SPD2);
const JO_KHP=1800, JO_JHP=720, JO_STOLEN=500;
const JO_WIT={x:1600,y:1480};
const JO_CLUE=[{x:1960,y:1340,n:'여우 털',d:'푸른빛이 도는 하얀 여우 털이에요. 금고 자물쇠 옆에 붙어 있었대요.'},{x:1840,y:1440,n:'그을린 부적 조각',d:'푸른 불에 탄 부적 조각이에요. 알 수 없는 글자가 반쯤 남았어요.'},{x:1780,y:1660,n:'여우불 발자국',d:'금고에서 남쪽 낡은 문틀까지 이어진 푸른 불 발자국이에요.'}];
function joBusy(){ const D=WD; return !!(D&&(D.jboss||D.jmid)); }
/* ---- 매 프레임 (stepWild 에서) ---- */
function joStep(dt,D,h){ const w=save.w; if(a3Ok()) return a3HubStep(dt,D,h); if(D.card){ D.card.t-=dt; if(D.card.t<=0&&!wOvShown()){ const st=D.card.step; D.card=null; joBossCardOv(st); } }
  if(D.gust){ D.gust.t-=dt; const k=Math.max(0,D.gust.t/0.35); h.x=clamp(h.x+D.gust.vx*k*dt,40,WMAPS.jo.w-40); h.y=clamp(h.y+D.gust.vy*k*dt,40,WMAPS.jo.h-40); if(D.gust.t<=0) D.gust=null; }
  // 구미호
  if(D.jboss&&D.jboss.dead) D.jboss=null; if(D.jmid&&D.jmid.dead) D.jmid=null;
  if(!w.jo.boss&&!D.jboss&&h.x>1900&&Math.hypot(h.x-JO_BOSS.x,h.y-JO_BOSS.y)<640) joBossSpawn();
  if(D.jboss&&(h.x<1860||Math.hypot(h.x-D.jboss.x,h.y-D.jboss.y)>1000)){ joClear(D.jboss); D.jboss=null; setMusic('joseon'); jToast('구미호가 관아 깊숙이 숨었어요 (체력이 다시 차요)'); }
  // 장승 대장군
  if(!w.jo.mid&&!D.jmid&&Math.hypot(h.x-JO_MID.x,h.y-JO_MID.y)<330) joMidSpawn();
  if(D.jmid&&Math.hypot(h.x-JO_MID.x,h.y-JO_MID.y)>650){ joClear(D.jmid); D.jmid=null; if(!D.jboss) setMusic('joseon'); jToast('장승 대장군이 제자리로 돌아갔어요'); } }
function joClear(b){ b.dead=true; const D=WD; for(const e of D.en) if(e.g===-12||(b.jk==='J'&&e.g===-11)) e.dead=true; D.esh=D.esh.filter(s=>!s.jb); }
function joMkFoe(o){ return Object.assign({g:-10,hp:100,max:100,r:14,col:'#9fd0ff',reg:3,lead:false,star:false,jo:1,spd:60,fire:9,agg:true,hit:0,face:1,wt:1,wx:0,wy:0,ph:Math.random()*6,cd:0.8,sw:0,st:'',stT:0,n:0},o); }
function joBossSpawn(){ const D=WD; const e=joMkFoe({jk:'K',jbo:1,boss:true,x:JO_BOSS.x,y:JO_BOSS.y-40,hx:JO_BOSS.x,hy:JO_BOSS.y,hp:JO_KHP,max:JO_KHP,r:34,spd:120,st:'intro',stT:1.4,phase:1,seq:0});
  D.en.push(e); D.jboss=e; D.esh=[]; D.jreg=joRegAt(D.h.x,D.h.y); D.banner={s:'구미호!',sub:'관아 마당의 주인 · 바닥 표시를 보고 굴러서 피해요',t:0}; sfx.warn(); setMusic('joboss'); if(window.__wLog) window.__wLog.push(['joboss']); return e; }
function joMidSpawn(){ const D=WD; const e=joMkFoe({g:-11,jk:'J',jbo:1,boss:true,x:JO_MID.x,y:JO_MID.y,hx:JO_MID.x,hy:JO_MID.y,hp:JO_JHP,max:JO_JHP,r:26,spd:40,st:'intro',stT:1.0,seq:0});
  D.en.push(e); D.jmid=e; D.jreg=joRegAt(D.h.x,D.h.y); D.banner={s:'장승 대장군!',sub:'성곽 길 수문장 · 뛰어오르면 동그라미 밖으로',t:0}; sfx.warn(); setMusic('joboss'); if(window.__wLog) window.__wLog.push(['jomid']); return e; }
// wKill 에서 부름 (두목 쓰러짐)
function joBossDown(e){ const D=WD, w=save.w; if(e.jk==='K'){ if(w.jo.boss) return; w.jo.boss=1; w.jo.bossN=(w.jo.bossN|0)+1; save.bank+=300; joClear(e); D.jboss=null; jXp(300,'jo');
    // 범인 구미호: 훔친 금화를 돌려주고 · 톱니 인장 단서를 남겨요 (첫 클리어 한 번만)
    const first=!w.jo.gold; if(first){ w.jo.gold=1; save.bank+=JO_STOLEN; w.jo.seal=1; for(let k=0;k<14;k++) D.coins.push({x:e.x+rand(-50,50),y:e.y+rand(-30,30),v:0,t:0}); } if(!w.jo.comp){ w.jo.met=1; w.jo.comp=1; w.jo.compNew=1; } persist();
    D.card={t:1.4,step:1,first}; D.banner={s:'구미호를 물리쳤어요!',sub:'현상금 $300 · 경험치 +300 · 관아 마당에 보물 상자가 나타났어요',t:0}; D.fx.push({k:'boom',x:e.x,y:e.y,t:0}); sfx.win(); setMusic('joseon'); if(window.__wLog) window.__wLog.push(['joboss_down']); }
  else if(e.jk==='J'){ const first=!w.jo.mid; w.jo.mid=1; joClear(e); D.jmid=null; save.bank+=first?120:0; persist(); if(first) jXp(120,'jo');
    if(save.gear) for(let i=0;i<2;i++) cvLoot(e.x,e.y,gDrop('mini','field',1,{noMat:1}),i,2);
    D.banner={s:'장승 대장군이 다시 잠들었어요',sub:(first?'현상금 $120 · 경험치 +120 · ':'')+'장비가 떨어졌어요',t:0}; D.fx.push({k:'boom',x:e.x,y:e.y,t:0}); sfx.win(); if(!D.jboss) setMusic('joseon'); if(window.__wLog) window.__wLog.push(['jomid_down']); } }
/* ---- 새 적 3종 ---- */
function joAI2(e,dt,D,h,d,ux,uy,go){
  if(e.jk==='g'){ // 화승 포수: 느리고 예고된 한 방 (조준선 1.2초 · 마지막 0.4초는 고정)
    if(e.st==='aim'){ e.sw-=dt; if(e.sw>0.4){ e.ax=h.x; e.ay=h.y-6; } if(e.sw<=0){ const a=Math.atan2(e.ay-(e.y-10),e.ax-e.x); D.esh.push({x:e.x+Math.cos(a)*24,y:e.y-10+Math.sin(a)*24,vx:Math.cos(a)*175,vy:Math.sin(a)*175,life:3.2,k:'ball'}); D.fx.push({k:'poof',x:e.x+Math.cos(a)*28,y:e.y-12+Math.sin(a)*28,t:0}); if(thrW('es',0.12)) sfx.eshot(); e.st=''; e.cd=2.4; } return; }
    if(d>330) go(1,ux,uy); else if(d<200) go(-0.7,ux,uy); else { const s=Math.sin(e.ph*0.9+e.g)*0.5; e.x+=-uy*s*e.spd*dt; e.y+=ux*s*e.spd*dt; }
    if(e.cd<=0&&d<430){ e.st='aim'; e.sw=1.2; e.ax=h.x; e.ay=h.y-6; } return; }
  if(e.jk==='h'){ // 해태 석상: 단단 · 흔들며 예고 → 돌진 → 쉼
    if(e.st==='wind'){ e.sw-=dt; if(e.sw>0.4){ e.dvx=ux; e.dvy=uy; } if(e.sw<=0){ e.st='dash'; e.sw=0.62; e.hitOnce=false; } return; }
    if(e.st==='dash'){ e.sw-=dt; e.x+=e.dvx*360*dt; e.y+=e.dvy*360*dt; e.face=e.dvx>=0?1:-1; if(!e.hitOnce&&Math.hypot(h.x-e.x,h.y-e.y)<30){ e.hitOnce=true; wHurtHero(1); } if(e.sw<=0){ e.st='rest'; e.sw=1.1; D.fx.push({k:'poof',x:e.x,y:e.y+8,t:0}); } return; }
    if(e.st==='rest'){ e.sw-=dt; if(e.sw<=0){ e.st=''; e.cd=0.8; } return; }
    if(d>240||e.cd>0) go(1,ux,uy); if(e.cd<=0&&d<310){ e.st='wind'; e.sw=0.85; e.dvx=ux; e.dvy=uy; } return; }
  if(e.jk==='u'){ // 부채 도사: 부채꼴 바람 예고 → 밀어내기 + 나뭇잎 3장
    if(e.st==='gwind'){ e.sw-=dt; if(e.sw<=0){ const a=Math.atan2(e.gy,e.gx), ah=Math.atan2(h.y-e.y,h.x-e.x); let da=Math.abs(ah-a); if(da>Math.PI) da=6.283-da;
        if(d<290&&da<0.6&&h.roll<=0){ D.gust={vx:e.gx*480,vy:e.gy*480,t:0.35}; if(window.__wLog) window.__wLog.push(['gust']); }
        for(const o of[-0.3,0,0.3]) D.esh.push({x:e.x+e.gx*18,y:e.y-8+e.gy*18,vx:Math.cos(a+o)*200,vy:Math.sin(a+o)*200,life:1.6,k:'leaf'}); D.fx.push({k:'poof',x:e.x+e.gx*40,y:e.y+e.gy*40,t:0}); sfx.roll(); e.st=''; e.cd=3.2; } return; }
    if(d>270) go(1,ux,uy); else if(d<170) go(-0.8,ux,uy); else { const s=Math.cos(e.ph*1.1+e.g)*0.6; e.x+=-uy*s*e.spd*dt; e.y+=ux*s*e.spd*dt; }
    if(e.cd<=0&&d<300){ e.st='gwind'; e.sw=0.8; e.gx=ux; e.gy=uy; } return; } }
/* ---- 두목 AI ---- */
function joBossAI(e,dt,D,h){ const dx=h.x-e.x, dy=h.y-e.y, d=Math.hypot(dx,dy)||1, ux=dx/d, uy=dy/d;
  e.cd=Math.max(0,(e.cd||0)-dt);
  if(e.jk==='k') return joCloneAI(e,dt,D,h,d,ux,uy);
  if(e.jk==='J') return joMidAI(e,dt,D,h,d,ux,uy);
  // ---- 구미호 ----
  const P=e.hp>e.max*0.66?1:(e.hp>e.max*0.33?2:3); e.stT-=dt;
  if(P>e.phase){ e.phase=P; e.st='shift'; e.stT=1.2; for(const q of D.en) if(q.g===-12) q.dead=true; D.esh=D.esh.filter(s=>!s.jb);
    D.banner={s:P===2?'구미호 2단계!':'구미호 마지막 단계!',sub:P===2?'분신 돌진 · 선 밖으로 굴러요':'여우불 고리 · 빈틈으로 빠져나가요',t:0}; sfx.warn(); if(window.__wLog) window.__wLog.push(['jophase',P]); }
  const SEQ=[[ 'fan','sweepIn','fan','sweepIn'],['fan','clone','sweepIn','fan','clone'],['ring','clone','fan','sweepIn','ring','fan']][e.phase-1];
  const nextAtk=()=>{ const k=SEQ[e.seq%SEQ.length]; e.seq++; e.rep=0; e.st=k;
    if(k==='fan'){ e.stT=e.phase===1?0.75:0.6; e.aim=Math.atan2(dy,dx); }
    else if(k==='sweepIn') e.stT=0.5;
    else if(k==='ring'){ e.stT=0.85; e.gap=Math.random()*6.28; }
    else if(k==='clone') joCloneStart(e,D,h); };
  if(e.st!=='dash') e.face=dx>=0?1:-1;
  const keep=()=>{ const want=d>300?1:(d<200?-0.8:0), s=Math.sin(e.t2=(e.t2||0)+dt)*0.8; e.x+=(ux*want-uy*s)*e.spd*0.6*dt; e.y+=(uy*want+ux*s)*e.spd*0.6*dt; };
  switch(e.st){
    case 'intro': if(e.stT<=0){ e.st='idle'; e.stT=0.4; } break;
    case 'shift': if(e.stT<=0){ e.st='idle'; e.stT=0.5; } break;
    case 'idle': keep(); if(e.stT<=0) nextAtk(); break;
    case 'fan': if(e.stT<=0){ const n=[5,7,9][e.phase-1], sp=[170,190,205][e.phase-1];
        for(let k=0;k<n;k++){ const a=e.aim+(k-(n-1)/2)*0.17; D.esh.push({x:e.x,y:e.y-26,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:3.4,k:'fire',jb:1}); } sfx.eshot();
        if(e.phase===3&&!e.rep){ e.rep=1; e.stT=0.55; e.aim=Math.atan2(dy,dx); } else { e.st='idle'; e.stT=e.phase===1?1.1:0.8; } } break;
    case 'sweepIn': e.x+=ux*430*dt*(d>150?1:0); e.y+=uy*430*dt*(d>150?1:0); if(d<=150||e.stT<=0){ e.st='sweep'; e.stT=0.85; e.aim=Math.atan2(dy,dx); } break;
    case 'sweep': if(e.stT<=0){ let da=Math.abs(Math.atan2(dy,dx)-e.aim); if(da>Math.PI) da=6.283-da; if(d<215&&da<1.25) wHurtHero(1);
        D.fx.push({k:'poof',x:e.x+Math.cos(e.aim)*110,y:e.y+Math.sin(e.aim)*110,t:0}); sfx.roll(); e.swT=0.35; e.st='idle'; e.stT=0.9; } break;
    case 'ring': if(e.stT<=0){ const n=18; for(let k=0;k<n;k++){ const a=e.gap+k/n*6.283+(e.rep?Math.PI/n:0); if(k<3) continue; D.esh.push({x:e.x,y:e.y-24,vx:Math.cos(a)*150,vy:Math.sin(a)*150,life:3.6,k:'fire',jb:1}); } sfx.eshot();
        if(!e.rep){ e.rep=1; e.stT=0.6; } else { e.st='idle'; e.stT=0.9; } } break;
    case 'clone': if(e.stT<=0){ e.st='dash'; e.stT=0.6; e.hitOnce=false; } break;
    case 'dash': e.x+=e.dvx*620*dt; e.y+=e.dvy*620*dt; if(!e.hitOnce&&d<e.r+12){ e.hitOnce=true; wHurtHero(1); } if(e.stT<=0){ e.st='idle'; e.stT=0.9; for(const q of D.en) if(q.g===-12&&!q.dead){ q.dead=true; D.fx.push({k:'poof',x:q.x,y:q.y,t:0}); } } break; }
  if(e.swT>0) e.swT-=dt;
  e.x=clamp(e.x,1900,WMAPS.jo.w-60); e.y=clamp(e.y,140,WMAPS.jo.h-80); }
function joCloneStart(e,D,h){ const n=e.phase===3?3:2, a0=Math.random()*6.283, R=300; D.fx.push({k:'poof',x:e.x,y:e.y-20,t:0});
  const put=(q,a)=>{ q.x=clamp(h.x+Math.cos(a)*R,1900,WMAPS.jo.w-60); q.y=clamp(h.y+Math.sin(a)*R*0.8,140,WMAPS.jo.h-80); const dx=h.x-q.x, dy=h.y-q.y, L=Math.hypot(dx,dy)||1; q.dvx=dx/L; q.dvy=dy/L; q.face=dx>=0?1:-1; q._ox=null; };
  e.st='clone'; e.stT=0.95; put(e,a0);
  for(let i=1;i<=n;i++){ const c=joMkFoe({g:-12,jk:'k',x:0,y:0,hx:0,hy:0,hp:30,max:30,r:24,st:'clone',stT:0.95,spd:0}); put(c,a0+i/(n+1)*6.283); D.en.push(c); D.fx.push({k:'poof',x:c.x,y:c.y-20,t:0}); }
  sfx.warn(); }
function joCloneAI(e,dt,D,h,d){ e.stT-=dt; if(e.st==='clone'){ if(e.stT<=0){ e.st='dash'; e.stT=0.6; e.hitOnce=false; } return; }
  if(e.st==='dash'){ e.x+=e.dvx*620*dt; e.y+=e.dvy*620*dt; if(!e.hitOnce&&d<e.r+10){ e.hitOnce=true; wHurtHero(1); } if(e.stT<=0){ e.dead=true; D.fx.push({k:'poof',x:e.x,y:e.y,t:0}); } } }
function joMidAI(e,dt,D,h,d,ux,uy){ e.stT-=dt; const rage=e.hp<e.max*0.5, sp=rage?1.35:1;
  if(rage&&!e.raged){ e.raged=true; D.banner={s:'장승 대장군이 화났어요!',sub:'포졸을 불러요 · 더 빨라져요',t:0}; sfx.warn();
    for(let k=0;k<2;k++) D.en.push(joMkFoe({g:-11,jk:'p',x:e.x+(k?60:-60),y:e.y+50,hx:e.x,hy:e.y,hp:JO_HP.p,max:JO_HP.p,spd:JO_SPD.p,cd:1})); }
  const SEQ=['hopT','slamT','hopT','slamT','hopT'];
  switch(e.st){
    case 'intro': if(e.stT<=0){ e.st='idle'; e.stT=0.6; } break;
    case 'idle': if(d>120&&Math.hypot(e.x+ux*20-e.hx,e.y+uy*20-e.hy)<420){ e.x+=ux*e.spd*sp*dt; e.y+=uy*e.spd*sp*dt; } e.face=ux>=0?1:-1; if(e.stT<=0){ const k=SEQ[e.seq++%SEQ.length]; e.st=k; e.stT=(k==='hopT'?0.95:0.8)/sp; if(k==='hopT'){ e.tx=h.x; e.ty=h.y; } else e.aim=Math.atan2(h.y-e.y,h.x-e.x); } break;
    case 'hopT': if(e.stT<=0){ e.st='hop'; e.stT=0.45; e.sx=e.x; e.sy=e.y; } break;
    case 'hop': { const q=clamp(1-e.stT/0.45,0,1); e.x=e.sx+(e.tx-e.sx)*q; e.y=e.sy+(e.ty-e.sy)*q; e.z=Math.sin(q*Math.PI)*70;
      if(e.stT<=0){ e.z=0; e.x=e.tx; e.y=e.ty; e._ox=null; if(Math.hypot(h.x-e.tx,h.y-e.ty)<95) wHurtHero(1); sfx.rock(); D.fx.push({k:'boom',x:e.x,y:e.y,t:0});
        const n=rage?12:9; for(let k=0;k<n;k++){ const a=k/n*6.283+e.seq; D.esh.push({x:e.x,y:e.y-6,vx:Math.cos(a)*150,vy:Math.sin(a)*150,life:2.2,k:'rock',jb:1}); } e.st='idle'; e.stT=1.1/sp; } } break;
    case 'slamT': if(e.stT<=0){ for(const o of[-0.38,0,0.38]) for(const v of[200,250,300]) D.esh.push({x:e.x,y:e.y-6,vx:Math.cos(e.aim+o)*v,vy:Math.sin(e.aim+o)*v,life:2.2,k:'rock',jb:1}); sfx.rock(); D.fx.push({k:'poof',x:e.x,y:e.y+10,t:0}); e.st='idle'; e.stT=1.2/sp; } break; } }
/* ---- 그리기: 바닥 예고 (모든 위험은 바닥에 먼저 보여요) ---- */
function joTeleFill(a){ return 'rgba(255,196,70,'+a+')'; }
function joDrawTele(t){ const D=WD; if(!D) return; ctx.save();
  for(const e of D.en){ if(e.dead) continue; const k=e.jk;
    if(k==='g'&&e.st==='aim'){ const a=Math.atan2(e.ay-(e.y-10),e.ax-e.x), L=460, lock=e.sw<=0.4; ctx.beginPath(); ctx.moveTo(e.x+Math.cos(a)*22,e.y-10+Math.sin(a)*22); ctx.lineTo(e.x+Math.cos(a)*L,e.y-10+Math.sin(a)*L);
      ctx.lineWidth=lock?7:3; ctx.setLineDash(lock?[]:[10,8]); ctx.strokeStyle=lock?'rgba(255,150,30,.75)':'rgba(255,214,90,.65)'; ctx.stroke(); ctx.setLineDash([]); }
    else if(k==='h'&&e.st==='wind'){ joArrow(e.x,e.y,e.dvx,e.dvy,250,40,1-e.sw/0.85); }
    else if(k==='u'&&e.st==='gwind'){ joSector(e.x,e.y,Math.atan2(e.gy,e.gx),0.6,290,1-e.sw/0.8,'rgba(160,230,255,'); }
    else if(k==='J'){ if(e.st==='hopT'||e.st==='hop'){ const q=e.st==='hop'?1:1-e.stT/0.95; ctx.beginPath(); ctx.ellipse(e.tx,e.ty,95,95*0.8,0,0,6.28); ctx.fillStyle=joTeleFill(0.12+0.18*q); ctx.fill(); ctx.lineWidth=4; ctx.setLineDash([12,8]); ctx.strokeStyle='rgba(255,150,30,.85)'; ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.ellipse(e.tx,e.ty,95*q,95*0.8*q,0,0,6.28); ctx.fillStyle=joTeleFill(0.25); ctx.fill(); }
      else if(e.st==='slamT') for(const o of[-0.38,0,0.38]) joArrow(e.x,e.y,Math.cos(e.aim+o),Math.sin(e.aim+o),420,26,1-e.stT/0.8); }
    else if(k==='K'||k==='k'){
      if(e.st==='fan'){ const n=[5,7,9][(e.phase||1)-1]; for(let i=0;i<n;i++){ const a=e.aim+(i-(n-1)/2)*0.17; ctx.beginPath(); ctx.moveTo(e.x,e.y-20); ctx.lineTo(e.x+Math.cos(a)*360,e.y-20+Math.sin(a)*360); ctx.lineWidth=5; ctx.strokeStyle='rgba(120,210,255,.45)'; ctx.stroke(); } }
      else if(e.st==='sweep') joSector(e.x,e.y,e.aim,1.25,215,1-e.stT/0.85,'rgba(255,196,70,');
      else if(e.st==='clone') joArrow(e.x,e.y,e.dvx,e.dvy,640,44,1-e.stT/0.95);
      else if(e.st==='ring'){ const q=1-e.stT/0.85; ctx.beginPath(); ctx.arc(e.x,e.y-10,60+q*120,0,6.28); ctx.lineWidth=4; ctx.setLineDash([10,8]); ctx.strokeStyle='rgba(120,210,255,'+(0.3+0.5*q)+')'; ctx.stroke(); ctx.setLineDash([]);
        const g=e.gap+(e.rep?Math.PI/18:0)+1/18*6.283; ctx.beginPath(); ctx.moveTo(e.x,e.y-10); ctx.arc(e.x,e.y-10,190,g-0.32,g+0.32); ctx.closePath(); ctx.fillStyle='rgba(170,255,190,'+(0.18+0.25*q)+')'; ctx.fill(); } } }
  ctx.restore(); }
function joArrow(x,y,ux,uy,L,wd,q){ const nx=-uy, ny=ux; ctx.beginPath(); ctx.moveTo(x+nx*wd/2,y+ny*wd/2); ctx.lineTo(x+ux*L+nx*wd/2,y+uy*L+ny*wd/2); ctx.lineTo(x+ux*(L+22),y+uy*(L+22)); ctx.lineTo(x+ux*L-nx*wd/2,y+uy*L-ny*wd/2); ctx.lineTo(x-nx*wd/2,y-ny*wd/2); ctx.closePath();
  ctx.fillStyle=joTeleFill(0.1+0.22*q); ctx.fill(); ctx.lineWidth=3; ctx.setLineDash([12,8]); ctx.strokeStyle='rgba(255,150,30,.8)'; ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+ux*L*q,y+uy*L*q); ctx.lineWidth=wd*0.55; ctx.strokeStyle=joTeleFill(0.3); ctx.stroke(); }
function joSector(x,y,a,ha,R,q,c){ ctx.beginPath(); ctx.moveTo(x,y); ctx.arc(x,y,R,a-ha,a+ha); ctx.closePath(); ctx.fillStyle=c+(0.1+0.16*q)+')'; ctx.fill(); ctx.lineWidth=3.5; ctx.setLineDash([12,8]); ctx.strokeStyle='rgba(255,150,30,.8)'; ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(x,y); ctx.arc(x,y,R*q,a-ha,a+ha); ctx.closePath(); ctx.fillStyle=c+'0.22)'; ctx.fill(); }
/* ---- 그리기: 관아 마당 바닥 ---- */
function joDrawYardFloor(t,x0,x1,y0,y1){ if(x1<1860) return; ctx.save();
  const X=1960, Y=560, Wd=580, Hd=700; rr(X,Y,Wd,Hd,18); ctx.fillStyle='#cfc8b6'; ctx.fill(); ctx.lineWidth=5; ctx.strokeStyle=INK; ctx.stroke();
  ctx.save(); rr(X,Y,Wd,Hd,18); ctx.clip(); ctx.strokeStyle='rgba(110,100,80,.35)'; ctx.lineWidth=2; for(let yy=Y;yy<Y+Hd;yy+=46){ ctx.beginPath(); ctx.moveTo(X,yy); ctx.lineTo(X+Wd,yy); ctx.stroke(); for(let xx=X+((yy/46)%2?0:30);xx<X+Wd;xx+=60){ ctx.beginPath(); ctx.moveTo(xx,yy); ctx.lineTo(xx,yy+46); ctx.stroke(); } } ctx.restore();
  ctx.beginPath(); ctx.ellipse(JO_BOSS.x,JO_BOSS.y,150,110,0,0,6.28); ctx.lineWidth=3; ctx.setLineDash([14,10]); ctx.strokeStyle='rgba(90,140,170,.55)'; ctx.stroke(); ctx.setLineDash([]);
  ctx.restore(); }
/* ---- 그리기: 적 · 두목 ---- */
function joDrawFoe2(e,t){ const k=e.jk; ctx.save(); if(e.hit>0) ctx.globalAlpha=0.72; const b=Math.sin(t*6+e.ph)*1.6;
  if(k==='K'||k==='k'){ joDrawFox(e,t); ctx.restore(); return; }
  ctx.translate(e.x,e.y);
  if(k==='J'){ joDrawJangseung(e,t); ctx.restore(); return; }
  if(e.face<0) ctx.scale(-1,1);
  if(k==='g'){ softShadow(ctx,0,15,15,5,0.3); ell(-5,14,4.6,3.2,'#2c2a32',2); ell(5,14,4.6,3.2,'#2c2a32',2);
    rr(-11,-4+b,22,18,6); outlineFill('#5b6f86',2.8); ctx.fillStyle='#e0b040'; ctx.fillRect(-11,4+b,22,3);
    const aim=e.st==='aim'; ctx.save(); ctx.translate(6,0+b); ctx.rotate(aim?-0.05:0.5); rr(-6,-3,40,6,2); outlineFill('#4a4a52',2); rr(-14,-4,14,8,3); outlineFill('#9a6a3e',2); ctx.restore();
    if(aim&&!lowfx()){ joFlame(8,-6+b,0.35,t*3,1); }
    ell(0,-14+b,11,10.5,'#f3d6b6',2.6); ell(-4,-13+b,1.7,2.2,INK,0); ell(4,-13+b,1.7,2.2,INK,0); ctx.beginPath(); ctx.moveTo(-5,-8+b); ctx.lineTo(5,-8+b); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0,-21+b,17,5.5,0,0,6.28); outlineFill('#2f2f38',2.6); ctx.beginPath(); ctx.ellipse(0,-25+b,8,8,0,Math.PI,0); ctx.closePath(); outlineFill('#2f2f38',2.6); ell(0,-33+b,3,3,'#e0b040',1.6); }
  else if(k==='h'){ const sh=e.st==='wind'?Math.sin(t*50)*1.6:0, lean=e.st==='dash'?0.18:0; softShadow(ctx,0,18,22,6,0.32); ctx.translate(sh,0); ctx.rotate(lean);
    for(const dx of[-12,-4,6,13]) ell(dx,15,4.6,3.6,'#8e8e86',2);
    ell(-4,4+b*0.4,20,14,'#b8b8ae',2.8); ctx.fillStyle='rgba(120,160,90,.55)'; ctx.beginPath(); ctx.ellipse(-12,0,6,3.5,0.4,0,6.28); ctx.fill();
    ctx.save(); ctx.translate(-22,-2); ctx.rotate(-0.8); ell(0,0,7,4,'#a3a39a',2.2); ctx.restore();
    for(let i=0;i<7;i++){ const a=-2.6+i*0.55; ell(10+Math.cos(a)*14,-12+Math.sin(a)*13,6,6,'#9a9a90',2.2); }
    ell(10,-12,13,12,'#c4c4ba',2.8); ctx.beginPath(); ctx.moveTo(8,-24); ctx.lineTo(10,-34); ctx.lineTo(13,-24); ctx.closePath(); outlineFill('#e6e0c8',2);
    for(const sx of[5,15]){ ell(sx,-14,3.4,3.6,'#fff',1.6); ell(sx+0.8,-13.4,1.6,1.8,INK,0); } ctx.beginPath(); ctx.arc(10,-5,5,0.2,2.9); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke();
    if(e.st==='rest'){ ctx.fillStyle='rgba(255,255,255,.8)'; T('z',22,-30,12,INK,'center',0); } }
  else if(k==='u'){ const fl=Math.sin(t*2.5+e.ph)*3; softShadow(ctx,0,15,14,4,0.25); ctx.translate(0,-4+fl);
    ctx.beginPath(); ctx.moveTo(-13,16); ctx.quadraticCurveTo(-14,-4,-9,-6); ctx.lineTo(9,-6); ctx.quadraticCurveTo(14,-4,13,16); ctx.closePath(); outlineFill('#f2ecdc',2.8); ctx.fillStyle='#6a8cb8'; ctx.fillRect(-12,6,24,3);
    ell(0,-14,10.5,10,'#f3d6b6',2.6); ctx.beginPath(); ctx.moveTo(-7,-10); ctx.quadraticCurveTo(0,8,7,-10); ctx.closePath(); outlineFill('#ffffff',2); ctx.beginPath(); ctx.arc(-4,-15,1.8,0.2,2.9); ctx.arc(4,-15,1.8,0.2,2.9); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke();
    rr(-9,-31,18,10,2); outlineFill('#2f2f38',2.4); rr(-6,-38,12,8,2); outlineFill('#2f2f38',2.4);
    const up=e.st==='gwind'; ctx.save(); ctx.translate(14,-4); ctx.rotate(up?-0.9-Math.sin(t*20)*0.1:-0.2); ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,20,-2.2,-0.9); ctx.closePath(); outlineFill('#fff4c8',2.4);
    ctx.strokeStyle='#6a8cb8'; ctx.lineWidth=1.6; for(let i=0;i<5;i++){ const a=-2.2+i*0.33; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(a)*19,Math.sin(a)*19); ctx.stroke(); } ctx.restore();
    if(up&&!lowfx()){ ctx.strokeStyle='rgba(160,230,255,.9)'; ctx.lineWidth=2.4; for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(30+i*8,-12+i*6,6+i*2,t*8+i,t*8+i+3.5); ctx.stroke(); } } }
  ctx.restore();
  if(e.hp<e.max){ const w=30; ctx.fillStyle=INK; ctx.fillRect(e.x-w/2-1,e.y-44,w+2,6); ctx.fillStyle='#8fe3a8'; ctx.fillRect(e.x-w/2,e.y-43,w*clamp(e.hp/e.max,0,1),4); } }
function joDrawFox(e,t){ const S=e.sc||(e.jk==='K'?1.85:1.6), clone=e.jk==='k', dash=e.st==='dash', ph=e.phase||2;
  if(clone) ctx.globalAlpha=0.62;
  softShadow(ctx,e.x,e.y+12,40,10,0.3);
  ctx.translate(e.x,e.y); ctx.scale(S,S); if(e.face<0) ctx.scale(-1,1); if(dash) ctx.rotate(0.12);
  if(!clone&&ph===3&&!lowfx()){ ctx.beginPath(); ctx.arc(0,-16,40+Math.sin(t*6)*3,0,6.28); ctx.fillStyle='rgba(120,210,255,.18)'; ctx.fill(); }
  const nt=clone?5:9, sweep=e.swT>0?Math.sin((0.35-e.swT)/0.35*Math.PI)*0.9:0;
  for(let i=0;i<nt;i++){ const a=-2.55+i/(nt-1)*1.5+Math.sin(t*2.2+i)*0.06-sweep; ctx.save(); ctx.translate(-8,-4); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0,-4); ctx.quadraticCurveTo(18,-12,34,-2); ctx.quadraticCurveTo(18,9,0,4); ctx.closePath(); outlineFill(clone?'#dff2ff':'#fff3e0',2);
    ctx.beginPath(); ctx.moveTo(24,-6); ctx.quadraticCurveTo(31,-5,34,-2); ctx.quadraticCurveTo(30,3,24,4); ctx.closePath(); ctx.fillStyle='#8fdcff'; ctx.fill(); ctx.restore(); }
  ell(-4,11,4,3,'#e8d8c0',1.8); ell(6,11,4,3,'#e8d8c0',1.8);
  ell(0,-2,13,13,clone?'#e8f6ff':'#fff6ea',2.6); ell(2,1,7,8,'#ffffff',0);
  rr(-11,-12,22,6,3); outlineFill('#6a5acd',2); ell(0,-8,3,3,'#e0b040',1.4);
  ctx.save(); ctx.translate(4,-22);
  for(const sx of[-1,1]){ ctx.beginPath(); ctx.moveTo(sx*4,-6); ctx.lineTo(sx*9,-22); ctx.lineTo(sx*13,-4); ctx.closePath(); outlineFill('#fff6ea',2.2); ctx.beginPath(); ctx.moveTo(sx*6,-7); ctx.lineTo(sx*9,-17); ctx.lineTo(sx*11,-6); ctx.closePath(); ctx.fillStyle='#ffd8c8'; ctx.fill(); }
  ell(0,0,12,10,'#fff6ea',2.6); ctx.beginPath(); ctx.moveTo(6,2); ctx.quadraticCurveTo(16,4,15,7); ctx.quadraticCurveTo(10,9,4,7); ctx.closePath(); outlineFill('#fff6ea',2); ell(15,6,1.8,1.4,INK,0);
  ctx.lineWidth=1.8; ctx.strokeStyle=INK; for(const sx of[-3.5,5]){ ctx.beginPath(); ctx.moveTo(sx-3,-1); ctx.quadraticCurveTo(sx,-3.5,sx+3,-1.5); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0,-9); ctx.quadraticCurveTo(2,-5,0,-3); ctx.quadraticCurveTo(-2,-5,0,-9); ctx.fillStyle='#5cc8ff'; ctx.fill();
  ctx.restore();
  if(!lowfx()&&!clone) for(let i=0;i<3;i++){ const a=t*1.8+i*2.09; joFlame(Math.cos(a)*26,-16+Math.sin(a)*10,0.42,t*2+i,1); }
  if(e.st==='shift'&&!clone){ ctx.beginPath(); ctx.arc(0,-14,30+((t*60)%20),0,6.28); ctx.lineWidth=3; ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.stroke(); } }
function joDrawJangseung(e,t){ const z=e.z||0, sq=e.st==='hopT'?0.9:1, rage=e.raged;
  softShadow(ctx,0,14,30-z*0.1,8,0.35); ctx.translate(0,-z); ctx.scale(1/sq*0.98,sq);
  rr(-30,2,60,14,5); outlineFill('#a8a294',2.6);
  rr(-17,-82,34,88,6); outlineFill('#c8955c',3); ctx.strokeStyle='rgba(90,55,25,.35)'; ctx.lineWidth=1.6; for(const dx of[-9,8]){ ctx.beginPath(); ctx.moveTo(dx,-70); ctx.lineTo(dx+1,0); ctx.stroke(); }
  rr(-12,-50,24,46,3); outlineFill('#f4ecd6',2); ['대','장','군'].forEach((c,i)=>T(c,0,-40+i*14,12,INK,'center',0));
  ell(0,-96,24,22,'#d9a46a',3); ctx.beginPath(); ctx.ellipse(0,-116,22,7,0,0,6.28); outlineFill('#2f2f38',2.6); rr(-13,-134,26,18,4); outlineFill('#2f2f38',2.6);
  ctx.lineWidth=3.4; ctx.strokeStyle=INK; for(const sx of[-1,1]){ ctx.beginPath(); ctx.moveTo(sx*4,-108); ctx.lineTo(sx*17,rage?-104:-110); ctx.stroke(); ell(sx*10,-100,6,6,'#fff',2); ell(sx*10,-99,2.6,2.8,INK,0); }
  ell(0,-92,5,4,'#c08850',2); ctx.beginPath(); rr(-13,-86,26,9,4); outlineFill('#fff',2); ctx.strokeStyle=INK; ctx.lineWidth=1.4; for(const dx of[-6,0,6]){ ctx.beginPath(); ctx.moveTo(dx,-86); ctx.lineTo(dx,-77); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-14,-88); ctx.quadraticCurveTo(-20,-80,-24,-84); ctx.moveTo(14,-88); ctx.quadraticCurveTo(20,-80,24,-84); ctx.lineWidth=3; ctx.stroke(); }
function joDrawShot(s,t){ if(s.k==='ball'){ if(!lowfx()){ ctx.beginPath(); ctx.arc(s.x-s.vx*0.06,s.y-s.vy*0.06,5,0,6.28); ctx.fillStyle='rgba(230,230,230,.45)'; ctx.fill(); }
    ctx.beginPath(); ctx.arc(s.x,s.y,7,0,6.28); ctx.fillStyle='#3a3a44'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle='#ffd27a'; ctx.stroke(); ctx.beginPath(); ctx.arc(s.x-2,s.y-2,2,0,6.28); ctx.fillStyle='#9a9aa8'; ctx.fill(); }
  else { ctx.save(); ctx.translate(s.x,s.y); ctx.rotate(t*10+s.x*0.01); ctx.beginPath(); ctx.ellipse(0,0,7,3.6,0,0,6.28); ctx.fillStyle='#8fd06e'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore(); } }
/* ---- 두목 체력 막대 (아래 가운데 · 폰에서도 잘 보여요) ---- */
function joHud(t){ const D=WD, list=[D.jboss,D.jmid].filter(b=>b&&!b.dead); if(!list.length) return; const b=list[0];
  const R=joHudRect(), w=R.w-16, x=R.x+8, y=R.y+24; ctx.save();
  woodPlate(x-8,y-24,w+16,44); T(b.jk==='K'?'구미호':'장승 대장군',x+4,y-11,13,'#fff4c8','left',3);
  if(b.jk==='K') for(let i=1;i<=3;i++){ ctx.beginPath(); ctx.arc(x+w-46+i*14,y-11,5,0,6.28); ctx.fillStyle=i<=b.phase?'#8fdcff':'rgba(255,255,255,.25)'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); }
  if(b.jk==='K') T(b.phase+'단계',x+w-58,y-11,11,'#fff4c8','right',3);
  rr(x,y-1,w,12,6); ctx.fillStyle=INK; ctx.fill(); rr(x+2,y+1,Math.max(0,(w-4)*clamp(b.hp/b.max,0,1)),8,4); ctx.fillStyle=b.jk==='K'?'#8fdcff':'#e0b040'; ctx.fill();
  if(b.jk==='K') for(const f of[0.33,0.66]){ ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fillRect(x+w*f-1,y,2,10); }
  ctx.restore(); }
// 스틱(왼쪽 아래)과 구르기 · 폭탄(오른쪽 아래) 사이 빈칸에 맞춰요
function joHudRect(){ const L0=196, R0=W-244, w=Math.min(376,R0-L0); return {x:L0+(R0-L0-w)/2,y:H-70,w,h:44,W,H}; }
/* ---- 장터 · 사람들 ---- */
function joPois2(L){ const w=save.w;
  L.push({key:'shop3',k:'jshop',x:JO_STALL.x,y:JO_STALL.y+30,r:46});
  JO_NPC.forEach((n,i)=>L.push({key:'jnpc'+i,k:'jnpc',i,x:n.x,y:n.y+20,r:40}));
  if(w.jo.boss) L.push({key:'jbchest',k:'jbchest',x:JO_BCHEST.x,y:JO_BCHEST.y,r:50}); }
function joTarget(){ const w=save.w; if(!w.jo.chest) return {x:JO_CHEST.x,y:JO_CHEST.y,n:'고을 상자'};
  if(!w.jo.mid) return {x:JO_MID.x,y:JO_MID.y,n:'장승 대장군'}; if(!w.jo.boss) return {x:JO_BOSS.x,y:JO_BOSS.y,n:'구미호 · 관아 마당'};
  if(!w.jo.bchest) return {x:JO_BCHEST.x,y:JO_BCHEST.y,n:'구미호 보물 상자'}; return {x:JO_BACK.x,y:JO_BACK.y,n:'황야로 가는 문'}; }
function joDrawStall(x,y,t){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,30,70,12,0.3);
  joDrawNpc(2,0,8,t,1);
  rr(-62,4,124,30,4); outlineFill('#a8703c',2.8); ctx.fillStyle='rgba(255,255,255,.18)'; ctx.fillRect(-58,8,116,3);
  for(const dx of[-58,54]){ rr(dx,-56,5,62,2); outlineFill('#8a5a38',2); }
  ctx.beginPath(); ctx.moveTo(-72,-50); ctx.quadraticCurveTo(0,-72,72,-50); ctx.lineTo(66,-36); ctx.quadraticCurveTo(0,-54,-66,-36); ctx.closePath(); outlineFill('#f4ecd6',2.8);
  ctx.save(); ctx.clip(); for(let k=-72;k<72;k+=24){ ctx.fillStyle='#5b7fb0'; ctx.fillRect(k,-74,12,40); } ctx.restore();
  ctx.beginPath(); ctx.ellipse(-36,2,13,4,0,0,6.28); outlineFill('#2f2f38',2); ctx.beginPath(); ctx.ellipse(-36,-2,6,5,0,Math.PI,0); outlineFill('#2f2f38',2);
  ell(-6,0,7,7,'#e0b040',2); ell(-6,-6,4,2,'#6a5acd',1.4); rr(10,-6,14,10,2); outlineFill('#8fd06e',2); ell(40,-1,8,5,'#fff6ea',2); ell(40,-5,3,3,'#5cc8ff',0);
  ctx.restore(); }
function joDrawNpc(kind,x,y,t,s){ s=s||1; ctx.save(); ctx.translate(x,y); ctx.scale(s,s); const b=Math.sin(t*3+kind)*1.2;
  if(kind===3){ // 금고 주인 호킨스 영감: 서부 카우보이 모자 · 하얀 콧수염 · 조끼
    softShadow(ctx,0,14,13,4,0.25); ell(-5,13,4.4,3,'#6a4a2a',1.8); ell(5,13,4.4,3,'#6a4a2a',1.8);
    rr(-11,-4+b,22,18,6); outlineFill('#9a8a6a',2.6); rr(-8,-2+b,16,14,4); outlineFill('#5a4a3a',2.2); ctx.fillStyle='#e0b040'; ctx.beginPath(); ctx.arc(0,3+b,1.8,0,6.28); ctx.fill();
    ell(0,-14+b,10.5,10,'#f0cfae',2.6); ctx.beginPath(); ctx.moveTo(-8,-10+b); ctx.quadraticCurveTo(0,-4+b,8,-10+b); ctx.quadraticCurveTo(0,-13+b,-8,-10+b); outlineFill('#f4f4f0',1.8);
    ctx.lineWidth=1.6; ctx.strokeStyle=INK; for(const sx of[-4,4]){ ctx.beginPath(); ctx.arc(sx,-16+b,1.8,0.2,2.9); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0,-21+b,18,5,0,0,6.28); outlineFill('#8a6a3a',2.6); ctx.beginPath(); ctx.ellipse(0,-25+b,9,8,0,Math.PI,0); ctx.closePath(); outlineFill('#8a6a3a',2.6); rr(-9,-24+b,18,3,1); outlineFill('#4a3a2a',1.4);
    ctx.save(); ctx.translate(13,-2+b); ell(0,0,6,5,'#e0b040',2); ctx.restore(); ctx.restore(); return; }
  if(kind===4){ // 포도청 군관 연이: 감색 철릭 · 흰 갓끈 전립 · 등에 짧은 활(편전)
    softShadow(ctx,0,14,13,4,0.25); ell(-5,13,4,3,'#2f3a5a',1.8); ell(5,13,4,3,'#2f3a5a',1.8);
    ctx.save(); ctx.translate(-12,-4+b); ctx.rotate(-0.35); ctx.beginPath(); ctx.arc(0,0,14,-1.2,1.2); ctx.lineWidth=3.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=1.6; ctx.strokeStyle='#e8c88a'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(Math.cos(-1.2)*14,Math.sin(-1.2)*14); ctx.lineTo(Math.cos(1.2)*14,Math.sin(1.2)*14); ctx.lineWidth=1; ctx.strokeStyle='#fff'; ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-13,14); ctx.quadraticCurveTo(-12,-2,-8,-4); ctx.lineTo(8,-4); ctx.quadraticCurveTo(12,-2,13,14); ctx.closePath(); outlineFill('#3f5a8f',2.6); ctx.fillStyle='#e0b040'; ctx.fillRect(-12,5,24,2.6); ctx.fillStyle='#f4f4f0'; ctx.fillRect(-12,8,24,1.6);
    rr(-10,-8+b,20,10,4); outlineFill('#3f5a8f',2.4); ctx.beginPath(); ctx.moveTo(-8,-8+b); ctx.lineTo(0,2+b); ctx.lineTo(8,-8+b); ctx.lineWidth=2; ctx.strokeStyle='#f4f4f0'; ctx.stroke();
    ell(0,-18+b,10.5,10,'#f3d6b6',2.6); ctx.lineWidth=1.6; ctx.strokeStyle=INK; for(const sx of[-4,4]){ ctx.beginPath(); ctx.arc(sx,-18+b,1.8,0.2,2.9); ctx.stroke(); } ctx.beginPath(); ctx.arc(0,-13+b,2.6,0.2,2.9); ctx.stroke(); ell(-6,-14+b,2,1.4,'#ffc8b8',0); ell(6,-14+b,2,1.4,'#ffc8b8',0);
    ctx.save(); ctx.translate(10,-26+b); ctx.rotate(0.5); ctx.beginPath(); ctx.ellipse(0,0,3,9,0,0,6.28); outlineFill('#2f2f38',2); ctx.restore();
    ctx.beginPath(); ctx.ellipse(0,-23+b,15,5,0,0,6.28); outlineFill('#3a3a46',2.6); ctx.beginPath(); ctx.ellipse(0,-27+b,8,7,0,Math.PI,0); ctx.closePath(); outlineFill('#3a3a46',2.6); ctx.beginPath(); ctx.moveTo(-8,-20+b); ctx.quadraticCurveTo(0,-14+b,8,-20+b); ctx.lineWidth=1.6; ctx.strokeStyle='#fff'; ctx.stroke(); ell(0,-34+b,2.4,3.6,'#8fdcff',1.4);
    ctx.restore(); return; }
  if(kind===1){ softShadow(ctx,0,14,12,4,0.25); ell(-5,13,4,3,'#3f6a8a',1.8); ell(5,13,4,3,'#3f6a8a',1.8); ell(0,4+b,11,11,'#8fd0f0',2.6); rr(-10,6+b,20,7,3); outlineFill('#e0b040',2);
    ctx.save(); ctx.translate(12,0+b); ctx.rotate(0.5); rr(-2.5,-16,6,22,3); outlineFill('#b98450',2); ctx.restore();
    ell(0,-10+b,12,11,'#8fd0f0',2.6); ctx.beginPath(); ctx.moveTo(-3,-20+b); ctx.lineTo(0,-28+b); ctx.lineTo(3,-20+b); ctx.closePath(); outlineFill('#fff2c8',2);
    for(const sx of[-4.5,4.5]){ ell(sx,-11+b,3.2,3.6,'#fff',1.4); ell(sx+0.6,-10.6+b,1.5,1.7,INK,0); } ctx.beginPath(); ctx.arc(0,-5+b,4,0.2,2.9); ctx.lineWidth=1.8; ctx.strokeStyle=INK; ctx.stroke(); ell(-8,-6+b,2.4,1.6,'#ffc8b8',0); ell(8,-6+b,2.4,1.6,'#ffc8b8',0); }
  else { const top=kind===0?'#f6efd8':'#ffe08a', skirt=kind===0?'#8a7ab8':'#4f6a9a'; softShadow(ctx,0,14,13,4,0.25);
    ctx.beginPath(); ctx.moveTo(-13,14); ctx.quadraticCurveTo(-12,-2,-8,-4); ctx.lineTo(8,-4); ctx.quadraticCurveTo(12,-2,13,14); ctx.closePath(); outlineFill(skirt,2.6);
    rr(-10,-8+b,20,10,4); outlineFill(top,2.4); ctx.beginPath(); ctx.moveTo(0,-6+b); ctx.lineTo(4,2+b); ctx.lineWidth=2.4; ctx.strokeStyle=kind===0?'#6a5acd':'#e07a9a'; ctx.stroke();
    if(kind===0){ rr(-9,-2,18,12,3); outlineFill('#fff',2); }
    ell(0,-18+b,10.5,10,'#f3d6b6',2.6); ctx.beginPath(); ctx.arc(0,-21+b,10.5,Math.PI*1.05,Math.PI*1.95); ctx.lineWidth=5; ctx.strokeStyle=kind===0?'#d8d8d8':'#2f2f38'; ctx.stroke(); ell(-9,-14+b,4,4,kind===0?'#d8d8d8':'#2f2f38',1.6);
    ctx.lineWidth=1.6; ctx.strokeStyle=INK; for(const sx of[-4,4]){ ctx.beginPath(); ctx.arc(sx,-18+b,1.8,0.2,2.9); ctx.stroke(); } ctx.beginPath(); ctx.arc(0,-13+b,2.6,0.2,2.9); ctx.stroke(); ell(-6,-14+b,2,1.4,'#ffc8b8',0); ell(6,-14+b,2,1.4,'#ffc8b8',0);
    if(kind===0){ ctx.save(); ctx.translate(14,-2+b); ell(0,0,8,4,'#f4ecd6',2); if(!lowfx()){ ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=1.6; for(const dx of[-3,3]){ ctx.beginPath(); ctx.moveTo(dx,-4); ctx.quadraticCurveTo(dx+3,-9-Math.sin(t*3)*2,dx,-14); ctx.stroke(); } } ctx.restore(); } }
  ctx.restore(); }
let _joNpcImg={}; function joNpcImg(k){ if(_joNpcImg[k]) return _joNpcImg[k]; const [c,x]=mkCanvas(80,80,2); withCtx(x,()=>joDrawNpc(k,40,60,0,1.9)); return (_joNpcImg[k]=c.toDataURL()); }
const JO_TALK=[
  {n:'국밥집 할매',base:['어서 와요, 먼 데서 온 보안관 양반. 국밥 한 그릇 먹고 가요!'],
   mid:'성곽 길 장승 대장군이 깨어났대요. 폴짝 뛰어오르면 바닥 동그라미 밖으로 나가요.',
   boss:'관아 마당 구미호는 꼬리가 아홉이래요. 바닥에 부채꼴이 보이면 뒤로 물러나요.',
   done:'구미호가 잠잠해지니 고을이 조용하네요. 고마워요, 보안관 양반!'},
  {n:'꼬마 도깨비 똘이',base:['나는 착한 도깨비 똘이! 방망이로 뚝딱 하면… 아직은 아무것도 안 나와.','화승 포수는 쏘기 전에 줄이 생겨. 줄이 진해지면 옆으로 비켜!','부채 도사 바람에 밀리면 벽 쪽은 조심해~','해태 석상이 부르르 떨면 곧 돌진이야!'],
   mid:'장승 대장군은 화나면 포졸을 불러. 포졸부터 치워!',boss:'구미호가 셋으로 나뉘면 진짜는 하나뿐이야. 선 밖으로 굴러!',done:'구미호 누나도 이제 착해질까? 히히.'}];
function joTalkLine(i){ const w=save.w, T0=JO_TALK[i], c=w.jo.talk[i]|0; const extra=w.jo.boss?T0.done:(!w.jo.mid?T0.mid:T0.boss); const L=T0.base.concat([extra]); return L[c%L.length]; }
function joTalkOv(i){ if(i===2) return joYeonOv(); const w=save.w, T0=JO_TALK[i], line=joTalkLine(i); w.jo.talk[i]=(w.jo.talk[i]|0)+1; let heal='';
  if(i===0&&WD.h.hp<WD.h.maxHp){ WD.h.hp=WD.h.maxHp; heal='<br><b style="color:#2f7a3f">따뜻한 국밥 · 체력이 가득!</b>'; sfx.coin(); }
  persist(); if(window.__wLog) window.__wLog.push(['talk',i]);
  showOv('<div class="card paper" style="max-width:500px"><div style="display:flex;gap:12px;align-items:center;text-align:left"><img src="'+joNpcImg(i)+'" style="width:76px;height:76px"><div style="flex:1"><b style="font-size:16px">'+T0.n+'</b><p style="margin:4px 0;font-size:14px">「'+line+'」'+heal+'</p></div></div><button class="big" id="bClose">고마워요</button></div>','center'); $('bClose').onclick=wClose; }
function joBossChestOv(){ const w=save.w; let got=false;
  if(!w.jo.bchest){ w.jo.bchest=1; got=true; save.bank+=200; persist(); if(save.gear) for(let i=0;i<3;i++) cvLoot(WD.h.x+rand(-20,20),WD.h.y-6,gDrop('boss1','boss',1,{noMat:1,min:i===0?3:0}),i,3); jXp(150,'jo'); sfx.win(); }
  showOv('<div class="card paper" style="max-width:480px"><img src="'+jChestImg()+'" style="width:80px"><h2 style="margin:2px 0">'+(got?'구미호 보물 상자!':'이미 열어 본 보물 상자예요')+'</h2><p>'+(got?'금고 +$200 · 경험치 +150'+(save.gear?'<br>장비 3개가 떨어졌어요 (하나는 영웅 이상)':''):'관아 마당의 보물은 한 번만 받아요')+'</p><button class="big" id="bClose">닫기</button></div>','center'); $('bClose').onclick=wClose; }
// 장터 물건 이름 (기존 상점 재고 그대로 · 이름만 조선풍)
function joShopNames(L){ const N={hat:['선비 갓','도령 복건'],cloth:['두루마기','쾌자'],shoe:['짚신','태사혜']};
  for(const it of L){ if(it.s==='gun') it.n=(it.g?'명품 ':'')+'장인 '+wName(it.k); else if(N[it.s]) it.n=N[it.s][it.g?1:0]; } }
function joShopCons(G,h){ return [{id:'herb',ic:'herb',n:'인삼 탕약',d:'체력을 가득 채워요',c:25,ok:h.hp<h.maxHp,no:h.hp>=h.maxHp?'이미 튼튼해요':''},
  {id:'whistle',ic:'star',wh:1,n:'귀환 호루라기',d:'3초 동안 가만히 있으면 마지막 모닥불로 · 지금 '+G.wh+'개',c:G_WH,ok:G.wh<9,no:G.wh>=9?'가득 가졌어요':''}]; }
Object.assign(window.__w,{joHudRect,joBossSpawn,joMidSpawn,joTarget,joTalkOv,joBossChestOv,joTalkLine,JO_BOSS,JO_BCHEST,JO_MID,JO_STALL,JO_NPC,JO_KHP,JO_JHP});
Object.defineProperty(window.__w,'musMode',{get:()=>MUS.mode,configurable:true}); window.__w.joPat=()=>({joseon:PAT.joseon,joboss:PAT.joboss});

/* =================== v18-5b: 사건 「붉은 협곡 금고 털이」 · 군관 연이 · 범인 구미호 · 톱니 인장 ===================
   설계: 각 마을(구역)에 사건 → 조사 → 범인을 잡으면 동료. 범인들은 차원문으로 드나들어요.
   첫 사건 = 붉은 협곡: 증인 호킨스 → 단서 3개(여우 털 · 그을린 부적 · 여우불 발자국) → 낡은 문틀(조선) → 구미호(범인)
   → 금화 되찾음 + '톱니 인장'(누가 시켰나 · 다음 차원 단서) + 군관 연이 동료 해금(기록 · 카드). */
function joCaseActive(){ const w=save.w; return !!(w&&w.jo&&w.jo.wit&&!w.jo.boss); }
function joPoisWild(L){ const w=save.w; if(!w||!w.jo) return;
  L.push({key:'jwit',k:'jwit',x:JO_WIT.x,y:JO_WIT.y+20,r:44});
  if(w.jo.wit) JO_CLUE.forEach((c,i)=>{ if(!w.jo.clue[i]) L.push({key:'jclue'+i,k:'jclue',i,x:c.x,y:c.y,r:34}); }); }
function joCaseTarget(){ const w=save.w, jo=w.jo, nx=JO_CLUE.findIndex((c,i)=>!jo.clue[i]);
  if(nx>=0&&!joGateInfo().catchOk) return {x:JO_CLUE[nx].x,y:JO_CLUE[nx].y,n:'사건 단서 '+(joClueN()+1)+'/3'};
  if(!jo.entered&&joGateInfo().seen){ const p=joGateXY(); return {x:p.x,y:p.y,n:'낡은 문틀 · 조선'}; } return null; }
function joCasePauseLine(){ const w=save.w; if(!w||!w.jo||!w.jo.wit||w.jo.boss) return ''; return '<p class="mini" style="text-align:center;margin:2px 0">📒 사건 「붉은 협곡 금고 털이」 · 단서 '+joClueN()+'/3'+(joGateInfo().open?' · 문틀이 열려요':'')+'</p>'; }
function joCaseChip(t){ const w=save.w; if(typeof a2Want==='function'&&a2Want()) return; if(a3Hub()) return; if(!joCaseActive()) return; const D=WD; if(D.tr) return;
  const n=joClueN(), jo=D.map==='jo', txt=jo?'사건 수첩 · 범인 구미호를 찾아요':(n<3?'사건 수첩 · 단서 '+n+'/3':(joGateInfo().open?'사건 수첩 · 낡은 문틀로 가요':'사건 수첩 · Lv'+JO_NEED_LV+'이 되면 문틀이 열려요'));
  const wd=Math.min(W-420,jo?236:(n<3?150:236)); ctx.save(); const x=W/2-wd/2, y=4; rr(x,y,wd,22,11); ctx.fillStyle='rgba(255,247,222,.94)'; ctx.fill(); ctx.lineWidth=2.2; ctx.strokeStyle=INK; ctx.stroke();
  if(!jo) for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(x+14+i*13,y+11,4.4,0,6.28); ctx.fillStyle=w.jo.clue[i]?'#8fdcff':'rgba(120,100,70,.25)'; ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle=INK; ctx.stroke(); }
  T('📒',x+(jo?14:56),y+12,11,INK,'center',0); T(txt.replace('사건 수첩 · ',''),x+(jo?26:68),y+12,11,INK,'left',0); ctx.restore(); }
function joDrawClue(i,x,y,t){ ctx.save(); ctx.translate(x,y); const bob=Math.sin(t*3+i)*2;
  ctx.beginPath(); ctx.ellipse(0,6,16,5,0,0,6.28); ctx.fillStyle='rgba(30,20,20,.25)'; ctx.fill();
  ctx.beginPath(); ctx.arc(0,-4+bob,22+Math.sin(t*4)*2,0,6.28); ctx.fillStyle='rgba(143,220,255,.22)'; ctx.fill(); ctx.setLineDash([5,5]); ctx.lineWidth=2; ctx.strokeStyle='rgba(90,170,220,.8)'; ctx.stroke(); ctx.setLineDash([]);
  ctx.translate(0,bob);
  if(i===0){ for(let k=0;k<5;k++){ ctx.save(); ctx.rotate(-0.9+k*0.45); ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(5,-12,0,-20); ctx.quadraticCurveTo(-5,-12,0,0); outlineFill(k%2?'#fff6ea':'#ffe6cc',1.8); ctx.restore(); } ell(0,-1,3,3,'#8fdcff',1.2); }
  else if(i===1){ ctx.rotate(-0.2); ctx.beginPath(); ctx.moveTo(-9,-13); ctx.lineTo(6,-15); ctx.lineTo(10,-2); ctx.lineTo(2,3); ctx.lineTo(-8,1); ctx.closePath(); outlineFill('#f2e6c4',2); ctx.strokeStyle='#4a6ab0'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(-5,-10); ctx.lineTo(4,-11); ctx.moveTo(-4,-5); ctx.lineTo(3,-6); ctx.moveTo(-2,-11); ctx.lineTo(-1,-1); ctx.stroke(); ctx.beginPath(); ctx.moveTo(6,-15); ctx.lineTo(10,-2); ctx.lineTo(4,-3); ctx.closePath(); ctx.fillStyle='#4a3a30'; ctx.fill(); if(!lowfx()) joFlame(8,-8,0.32,t*2,1); }
  else { for(let k=0;k<3;k++){ ctx.save(); ctx.translate(-12+k*12,-2-k*3); ctx.rotate(0.3); ell(0,3,4.4,3.6,'#bfeaff',1.6); for(const dx of[-4,-1.4,1.4,4]) ell(dx,-3,1.5,1.8,'#bfeaff',1.2); ctx.restore(); if(!lowfx()) joFlame(-12+k*12,-12-k*3,0.3,t*2+k,1); } }
  ctx.restore(); }
/* ---- 증인 · 단서 · 수첩 카드 ---- */
function joClueImg(i){ const [c,x]=mkCanvas(64,64,2); withCtx(x,()=>joDrawClue(i,32,40,0)); return c.toDataURL(); }
function joCaseRows(){ const jo=save.w.jo, st=joGateInfo(); const row=(ok,t,d)=>'<div style="display:flex;gap:8px;align-items:center;margin:4px 0;text-align:left"><span style="flex:none;width:22px;height:22px;border-radius:11px;border:2px solid #3b2a2a;background:'+(ok?'#8fe3a8':'#f2d9a0')+';text-align:center;line-height:19px;font-size:12px">'+(ok?'●':'○')+'</span><div style="font-size:13.5px"><b>'+t+'</b>'+(d?'<br><span style="font-size:12px;opacity:.85">'+d+'</span>':'')+'</div></div>';
  let h=row(!!jo.wit,'증인 · 금고 주인 호킨스',jo.wit?'간밤에 푸른 불꽃이 금고를 털고 남쪽으로 사라졌대요.':'붉은 협곡 서쪽에서 기다리고 있어요.');
  JO_CLUE.forEach((c,i)=>{ h+=row(!!jo.clue[i],'단서 '+(i+1)+' · '+(jo.clue[i]?c.n:'???'),jo.clue[i]?c.d:(jo.wit?'붉은 협곡 어딘가에 반짝이는 것이 있어요.':'증인에게 먼저 이야기를 들어요.')); });
  h+=row(st.open||jo.entered,'낡은 문틀 · 조선 차원',jo.entered?'들어갔어요.':(st.open?'문틀이 빛나요! 걸어 들어가요.':'단서 3개(또는 생포 5명) + Lv'+JO_NEED_LV+'가 필요해요.'));
  if(jo.entered||jo.boss) h+=row(!!jo.boss,'범인 · 관아 마당의 구미호',jo.boss?'붙잡았어요! 훔친 금화를 돌려받았어요.':'조선 차원 관아 마당에 숨어 있어요.');
  if(jo.seal) h+=row(true,'톱니 인장',"구미호를 시킨 자의 표식이에요. 다음 차원으로 이어져요.");
  return h; }
function joCaseOv(title,sub,ico){ showOv('<div class="board paper" style="max-width:520px"><div class="plank wood">사건 수첩 · 붉은 협곡 금고 털이</div><div class="boardIn">'+(title?'<div style="display:flex;gap:10px;align-items:center;margin:0 0 4px;text-align:left">'+(ico?'<img src="'+ico+'" style="width:56px;height:56px">':'')+'<div><b style="font-size:16px">'+title+'</b>'+(sub?'<p style="margin:3px 0 0;font-size:12.5px">'+sub+'</p>':'')+'</div></div>':'')+joCaseRows()+'</div><button class="big" id="bClose">수첩 닫기</button></div>','center'); $('bClose').onclick=wClose; }
function joWitOv(){ const w=save.w, jo=w.jo; let first=!jo.wit; if(first){ jo.wit=1; persist(); if(window.__wLog) window.__wLog.push(['jowit']); }
  const n=joClueN(); let line;
  if(jo.boss) line='구미호가 범인이었다니… 금화를 되찾아 줘서 고맙소, 보안관! 그 톱니 인장은 조심해서 간수하시오.';
  else if(first) line='간밤에 내 금고가 털렸소! 사람 그림자는 안 보이고, 푸른 불꽃만 둥둥 떠다니다 남쪽으로 사라졌지. 금고 근처를 둘러봐 주시오. 반짝이는 게 있을 거요.';
  else if(n<3) line='아직 단서가 '+(3-n)+'개 더 있을 거요. 푸른 불꽃이 지나간 자리를 살펴보시오.';
  else line='그렇다면 남쪽 낡은 문틀이 수상하오. 저 너머로 푸른 불꽃이 들어갔을 거요. 다만 Lv'+JO_NEED_LV+'은 되어야 안전할 게요.';
  showOv('<div class="card paper" style="max-width:500px"><div style="display:flex;gap:12px;align-items:center;text-align:left"><img src="'+joNpcImg(3)+'" style="width:76px;height:76px"><div style="flex:1"><b style="font-size:16px">금고 주인 호킨스</b><p style="margin:4px 0;font-size:14px">「'+line+'」</p>'+(first?'<p class="mini" style="margin:2px 0;color:#2f7a3f"><b>사건 수첩이 열렸어요 · 단서 0/3</b></p>':'')+'</div></div><div class="row"><button class="big sm" id="jCase" style="flex:1;margin:0">사건 수첩</button><button class="big" id="bClose" style="flex:1;margin:0">알겠소</button></div></div>','center'); $('bClose').onclick=wClose; $('jCase').onclick=()=>{ sfx.click(); joCaseOv(); }; }
function joClueGet(i){ const jo=save.w.jo; if(jo.clue[i]) return; jo.clue[i]=1; persist(); sfx.card&&sfx.card(); const n=joClueN(); if(window.__wLog) window.__wLog.push(['joclue',i]);
  const lv=jLv(); let sub=JO_CLUE[i].d; if(n>=3) sub+=' → 단서 3개! 낡은 문틀이 반응해요'+(lv<JO_NEED_LV?' (Lv'+JO_NEED_LV+'이 되면 열려요)':'.');
  joCaseOv('새 단서 '+n+'/3 · '+JO_CLUE[i].n,sub,joClueImg(i)); }
/* ---- 연이 ---- */
function joNpcKind(i){ return i===2?4:i; }
function joYeonOv(){ const w=save.w, jo=w.jo; const first=!jo.met; jo.met=1; jo.talk[2]=(jo.talk[2]|0)+1; persist(); if(window.__wLog) window.__wLog.push(['talk',2]);
  let line;
  if(jo.comp) line='이제 한 배를 탔네요, 보안관! 주인공 고르기에서 나를 골라 보세요. 편전 솜씨를 보여 줄게요!';
  else if(first) line='나는 한양 포도청 군관 연이. 우리 포도청 금고도 푸른 불꽃에 털렸어요. 범인은 이 고을 너머 관아 마당에 숨었다는데… 당신도 같은 도둑을 쫓나요?';
  else if(!jo.mid) line='관아로 가는 성곽 길에는 장승 대장군이 버티고 있어요. 먼저 길을 열어 주세요. 뒤에서 도울게요!';
  else line='구미호는 꼬리가 아홉이에요. 분신이 나오면 진짜는 하나뿐이니, 바닥에 그려진 선 밖으로 굴러요!';
  showOv('<div class="card paper" style="max-width:500px"><div style="display:flex;gap:12px;align-items:center;text-align:left"><img src="'+joNpcImg(4)+'" style="width:76px;height:76px"><div style="flex:1"><b style="font-size:16px">포도청 군관 연이</b><p style="margin:4px 0;font-size:14px">「'+line+'」</p></div></div><button class="big" id="bClose">고마워요</button></div>','center'); $('bClose').onclick=wClose; }
/* ---- 구미호 쓰러진 뒤: 범인의 고백 → 동료 해금 카드 ---- */
let _joFoxImg=null; function joFoxImg(){ if(_joFoxImg) return _joFoxImg; const [c,x]=mkCanvas(110,110,2); withCtx(x,()=>{ joDrawFox({jk:'K',x:55,y:84,face:1,phase:1,swT:0,sc:1.3},0); }); return (_joFoxImg=c.toDataURL()); }
let _joSeal=null; function joSealImg(){ if(_joSeal) return _joSeal; const [c,x]=mkCanvas(72,72,2); withCtx(x,()=>{ ctx.save(); ctx.translate(36,36);
  ctx.beginPath(); for(let i=0;i<16;i++){ const a=i/16*6.283, r=i%2?24:30; ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r); } ctx.closePath(); outlineFill('#c8a24a',2.8);
  ctx.beginPath(); ctx.arc(0,0,19,0,6.28); outlineFill('#e6c978',2.4); ctx.beginPath(); ctx.arc(0,0,7,0,6.28); outlineFill('#8a6a2a',2);
  ctx.strokeStyle=INK; ctx.lineWidth=2.4; ctx.lineCap='round'; for(let i=0;i<3;i++){ const a=i/3*6.283-1.57; ctx.beginPath(); ctx.moveTo(Math.cos(a)*9,Math.sin(a)*9); ctx.lineTo(Math.cos(a)*16,Math.sin(a)*16); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-15,12); ctx.lineTo(0,17); ctx.lineTo(15,12); ctx.stroke(); ctx.restore(); }); return (_joSeal=c.toDataURL()); }
function joBossCardOv(step){ const w=save.w, jo=w.jo;
  if(step===1){ showOv('<div class="card paper" style="max-width:540px"><div style="display:flex;gap:12px;align-items:center;text-align:left"><img src="'+joFoxImg()+'" style="width:96px;height:96px"><div style="flex:1"><b style="font-size:17px">범인은 구미호였어요!</b><p style="margin:4px 0;font-size:14px">「…졌다. 금화는 돌려줄게. 문틀을 열어 준 건 내가 아니야. 톱니바퀴 문양 인장을 든 그림자가… 나를 보냈어.」</p></div></div>'+
      '<div style="display:flex;gap:10px;align-items:center;justify-content:center;margin:6px 0;font-size:13.5px"><span><b style="color:#2f7a3f">훔친 금화 $'+JO_STOLEN+' 되찾음!</b></span><span style="display:flex;align-items:center;gap:4px"><img src="'+joSealImg()+'" style="width:44px;height:44px"><b>톱니 인장</b></span></div>'+
      '<p class="mini" style="text-align:center;margin:2px 0">사건 해결 · 인장의 주인은 다른 차원에 있어요 (다음 이야기)</p><button class="big" id="joNext">다음</button></div>','center');
    $('joNext').onclick=()=>{ sfx.click(); if(jo.compNew){ joBossCardOv(2); } else wClose(); }; }
  else { jo.compNew=0; persist(); showOv('<div class="card paper" style="max-width:520px"><div style="display:flex;gap:12px;align-items:center;text-align:left"><img src="'+joNpcImg(4)+'" style="width:84px;height:84px"><div style="flex:1"><b style="font-size:17px">새 동료 · 포도청 군관 연이</b><p style="margin:4px 0;font-size:14px">「같은 도둑을 쫓던 사이였네요. 이제부터 함께 다녀요, 보안관! 내 편전은 조용하고 정확하답니다.」</p><p class="mini" style="margin:2px 0">주인공으로 고를 수 있어요 · 편전 자동 연사 · 회피 걸음 · 포승줄 <b>([주인공] 버튼에서 골라요)</b></p></div></div><button class="big" id="bClose">좋아요!</button></div>','center'); $('bClose').onclick=wClose; sfx.win(); if(window.__wLog) window.__wLog.push(['comp','yeon']); } }
Object.assign(window.__w,{joCaseOv,joWitOv,joClueGet,joYeonOv,joBossCardOv,joClueN,joCaseTarget,JO_WIT,JO_CLUE,JO_STOLEN});
