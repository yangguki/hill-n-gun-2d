/* =====================================================================
   v11: 시대 보급 이벤트 — 수송기(전시) · 역마차(서부) · 스텔스기(현대) · 포졸 가마(조선)
   경기마다 한 번, 5가지(외계 포함) 중 하나. 맵에 따라 조금 기울여 뽑아요.
   상태 B.sup 는 순수한 값(시간·위치)이라 1v1/3v3 도전자도 그대로 그려요.
   ===================================================================== */
const SUP_ERAS=['ww2','west','modern','joseon'];
const SUP_WARN={ww2:1.5,west:1.3,modern:0.8,joseon:1.4};
const SUP_D={ww2:{fly:4.0,drop:2.0,fall:2.2,alt:230},modern:{fly:1.8,drop:0.9,fall:1.2,alt:270},
  west:{in:2.5,stop:5.5,out:3.0,throwAt:0.6,fall:0.6},joseon:{in:3.0,hand:5.0,out:2.5,putAt:0.8,fall:0.45,flee:1.4}};
function supMapKind(){ if(eVS()) return VS.mapId; if(eTM()){ const t=AR&&AR.tmid; return t==='plaza3'?'arena':(t==='arena'||t==='tall'?t:'big'); } return 'camp'; }
function supWeights(){ const w={ww2:1,west:1,modern:1,joseon:1,alien:1}, m=supMapKind();
  const rule=forcedSup()?null:curRule(); if(rule){ if(rule.all) return w; for(const e of SUP_ERAS) if(!ruleIds(rule,ERA_IDS[e]).length) w[e]=0; if(!ruleIds(rule,ALIEN_IDS).length) w.alien=0; }
  if(m==='arena') w.west*=1.15; else if(m==='tall'||m==='divide') w.joseon*=1.15; else if(m==='big'){ w.ww2*=1.1; w.modern*=1.1; } return w; }
function supPickEra(){
  if(window.__supEra) return window.__supEra; if(window.__ufoAt!=null||window.__ufoId) return 'alien';
  const w=supWeights(); let s=0; for(const k in w) s+=w[k]; if(s<=0){ Math.random(); return null; } let r=Math.random()*s; for(const k in w){ r-=w[k]; if(r<=0&&w[k]>0) return k; } for(const k of ['alien','joseon','modern','west','ww2']) if(w[k]>0) return k; return null; }
function supAfterPlan(){
  B.sup=null; B.supBn=0; const u=B.ufo; if(!u) return; let era;
  if(eVS()&&!window.__supEra){ if(VS.supEra==null) VS.supEra=supPickEra(); era=VS.supEra; } else era=supPickEra();
  if(!era){ B.ufo=null; return; } if(era==='alien') return; B.sup={era,st:'wait',at:u.at,prog:u.prog==null?-1:u.prog,pt:0}; B.ufo=null;
}
function ufoPlan(){ ufoPlan0(); supAfterPlan(); }
function supPlanTM(){
  B.al=null; B.fxs=[]; B.mf=null; B.ufo=null; B.ufoBn=0; B.wfx=[]; B.sup=null; B.supBn=0;
  if(window.__noUfo||!TM.host) return;
  if(TM.supRound==null) TM.supRound=window.__ufoR||(Math.random()<0.5?1:2);
  if(TM.supDone||TM.round<TM.supRound) return;
  const at=window.__ufoAt!=null?window.__ufoAt:Math.min(TM.limit,32)*rand(0.4,0.6);
  if(TM.supEra==null||window.__supEra) TM.supEra=supPickEra()||'none';
  if(TM.supEra==='none'){ TM.supDone=true; return; }
  if(TM.supEra==='alien') B.ufo={st:'wait',at}; else B.sup={era:TM.supEra,st:'wait',at,prog:-1,pt:0};
}
function eAddRock(k){
  AR.rocks.push(k); AR.navDirty=true;
  if(eTM()&&TM.host){ let m=0; for(const o of AR.rocks) if(o.nid>m) m=o.nid; k.nid=m+1; TM.rkIds.add(k.nid);
    tmEv(['rk+',k.nid,k.k,q1(k.x),q1(k.y),k.r,k.hp,k.maxHp,k.lootId||0,k.sup||0,k.alien?1:0,k.gama?1:0]); }
}
function eNudge(c,pad){ for(const f of alAll()){ const d=Math.hypot(f.x-c.x,f.y-c.y), m=c.r+(f.r||12)+(pad||3); if(d<m){ const l=d||1, ux=(f.x-c.x)/l, uy=(f.y-c.y)/l; if(d<1){ f.x=c.x+m; } else { f.x=c.x+ux*m; f.y=c.y+uy*m; } } } }
function supSpotOk(x,y,r){ const bd=alBounds(); if(x<bd.x0+30||x>bd.x1-30||y<bd.y0+30||y>bd.y1-24) return false; for(const k of AR.rocks) if(Math.hypot(x-k.x,y-k.y)<k.r+r+4) return false; if(AR.div&&Math.abs(y-AR.cy)<AR.div.half+r+10) return false; if(AR.area&&!eDuel()&&AR.area(x,y)===-1) return false; return true; }
function supFreeNear(x,y,r){ if(supSpotOk(x,y,r)) return {x,y}; for(let d=12;d<160;d+=12) for(let a=0;a<6.28;a+=0.6){ const nx=x+Math.cos(a)*d, ny=y+Math.sin(a)*d*0.8; if(supSpotOk(nx,ny,r)) return {x:nx,y:ny}; } return {x,y}; }

function supStart(){
  const u=B.sup, sp=ufoPickSpots(); if(!sp.length){ u.st='done'; return; }
  const rule=forcedSup()?null:curRule(), ids=rule?ruleIds(rule,ERA_IDS[u.era]):ERA_IDS[u.era]; if(!ids.length&&!window.__supId){ u.st='done'; return; } u.id=window.__supId||ids[Math.floor(Math.random()*ids.length)];
  u.st='warn'; u.pt=0; u.live=UFO_RECALL; B.supBn=2.8; const bd=alBounds(), dir=Math.random()<0.5?1:-1;
  u.lanes=sp.map(p=>{ const L={sx:p.x,sy:p.y,dir,ph:'wait',pt:0,hits:0,spook:0,dr:null,c:null,g:null,landed:false,x:0};
    const off=(u.era==='ww2'||u.era==='modern')?680:540; L.x0=p.x-dir*off; L.x1=p.x+dir*off; L.x=L.x0; L.px=L.x0; L.xo=L.x1;
    if(u.era==='west'||u.era==='joseon'){ const o=u.era==='west'?56:64; let sg=AR.div?Math.sign(p.y-AR.cy):1; if(!AR.div&&p.y+o>bd.y1-14) sg=-1; L.gy=p.y+sg*o; L.xs=p.x; if(u.era==='joseon') L.xo=L.x0; }
    else { L.gy=p.y; L.alt=Math.round(clamp(p.y-(bd.y0+30),90,SUP_D[u.era].alt)); }
    return L; });
  if(eVS()){ VS.ufoCount=(VS.ufoCount||0)+1; const ai=VS.a.ai; ai.ufoGo=window.__aiUfo!=null?window.__aiUfo:(Math.random()<0.4+0.6*(VS.rv.loot||0.5)); }
  if(window.__supStat){ const s=window.__supStat; s.start=(s.start||0)+1; s.era=u.era; s.id=u.id; }
  exFx('w_'+u.era,u.lanes[0].sx,u.lanes[0].sy,0);
}
function supLaneX(u,L){ const D=SUP_D[u.era];
  if(L.ph==='fly') return L.x0+(L.x1-L.x0)*clamp(L.pt/D.fly,0,1);
  if(L.ph==='in') return L.x0+(L.xs-L.x0)*easeO(L.pt/D.in);
  if(L.ph==='stop'||L.ph==='hand') return L.xs;
  if(L.ph==='out') return L.px+(L.xo-L.px)*easeI(L.pt/(L.od||1));
  if(L.ph==='flee') return L.px+(L.x0-L.px)*clamp(L.pt/D.flee,0,1);
  if(L.ph==='wait') return L.x0; return L.xo; }
function supAlt(u,L){ return L.alt||SUP_D[u.era].alt; }
function supGo(L,ph,dur){ L.px=L.x; L.ph=ph; L.pt=0; L.od=dur; }
function supDrPos(r){ const q=clamp(r.t/r.dur,0,1), x=r.x0+(r.tx-r.x0)*q, y=r.y0+(r.ty-r.y0)*q;
  let z; if(r.k==='chute') z=r.z0*(1-q); else if(r.k==='pod') z=r.z0*Math.pow(1-q,1.6); else z=r.z0*(1-q)+Math.sin(q*Math.PI)*(r.k==='throw'?46:12); return {x,y,z,q}; }
function supDrop(u,L,x){ const D=SUP_D[u.era]; let r;
  if(u.era==='ww2'||u.era==='modern'){ let tx=L.sx, ty=L.sy; if(Math.abs(x-L.sx)>8){ const p=supFreeNear(clamp(x,L.sx-90,L.sx+90),L.sy,24); tx=p.x; ty=p.y; } r={k:u.era==='ww2'?'chute':'pod',x0:x,y0:L.sy,z0:supAlt(u,L),tx,ty,t:0,dur:D.fall,sc:0}; }
  else if(u.era==='west') r={k:'throw',x0:x+L.dir*8,y0:L.gy,z0:62,tx:L.sx,ty:L.sy,t:0,dur:D.fall,sc:1};
  else r={k:'put',x0:x,y0:L.gy,z0:18,tx:L.sx,ty:L.sy,t:0,dur:D.fall,sc:1};
  L.dr=r; exFx('d_'+u.era,x,L.gy,0);
}
function supLand(u,L){ const r=L.dr; L.landed=true; const p=supFreeNear(r.tx,r.ty,22);
  const c={k:'crate',x:p.x,y:p.y,r:22,hp:90,maxHp:90,hit:0,blast:0,loot:true,lootId:u.id,sup:u.era}; L.c=c; eAddRock(c); eNudge(c);
  exFx('l_'+u.era,c.x,c.y,0); if(window.__supStat){ const s=window.__supStat; s.land=(s.land||0)+1; }
}
function supGama(u,L){ // 포졸이 놀라 가마를 내려놓음 → 엄폐물 (부서지지 않음)
  const y=L.gy-6; let x=null; for(const o of [0,24,-24,48,-48,80,-80,120,-120]){ const xx=L.x+o; if(Math.hypot(xx-L.sx,y-L.sy)<60) continue; if(supSpotOk(xx,y,30)){ x=xx; break; } }
  let gy=y; if(x==null){ outer: for(let d=24;d<=220;d+=14) for(let k=0;k<12;k++){ const an=k*0.5236, xx=L.x+Math.cos(an)*d, yy=y+Math.sin(an)*d*0.7; if(Math.hypot(xx-L.sx,yy-L.sy)<60) continue; if(supSpotOk(xx,yy,30)){ x=xx; gy=yy; break outer; } } }
  if(x==null) return; const g={k:'rock',x,y:gy,r:30,hp:2,maxHp:2,hit:0,blast:0,gama:true}; L.g=g; eAddRock(g); eNudge(g,4);
  if(window.__supStat){ const s=window.__supStat; s.gama=(s.gama||0)+1; }
}
function supHitbox(u,L){
  if(u.era==='ww2'&&L.ph==='fly'&&!L.dr) return {x:L.x+30*L.dir,y:L.sy-supAlt(u,L),w:70,h:20};
  if(u.era==='modern'&&L.ph==='fly') return {x:L.x+20*L.dir,y:L.sy-supAlt(u,L),w:66,h:16};
  if(u.era==='west'&&(L.ph==='in'||L.ph==='stop')&&!L.spook) return {x:L.x,y:L.gy-26,w:74,h:30};
  if(u.era==='joseon'&&(L.ph==='in'||L.ph==='hand')&&!L.spook) return {x:L.x,y:L.gy-24,w:92,h:26};
  return null; }
function supVehHit(u,L,b){
  if(u.era==='ww2'){ L.hits++; exFx('ping',b.x,b.y,0); if(L.hits>=3&&!L.dr){ L.smoke=1; exFx('planehit',L.x,L.sy-supAlt(u,L),0); supDrop(u,L,L.x); } }
  else if(u.era==='modern'){ exFx('ping',b.x,b.y,0); }
  else if(u.era==='west'){ L.hits++; exFx('ping',b.x,b.y,0); if(L.hits>=2){ L.spook=1; exFx('neigh',L.x,L.gy-70,0); if(!L.dr) supDrop(u,L,L.x); supGo(L,'out',2.0); } }
  else if(u.era==='joseon'){ L.spook=1; exFx('eek',L.x,L.gy-60,0); supGama(u,L); if(!L.dr){ L.dr={k:'put',x0:L.g?L.g.x:L.x,y0:L.gy,z0:18,tx:L.sx,ty:L.sy,t:0,dur:0.5,sc:1}; } supGo(L,'flee',SUP_D.joseon.flee); }
}
function supScatter(u,L,p){ const r=L.dr, pod=r.k==='pod', a0=rand(0,6.28);
  for(let i=0;i<12;i++){ const a=a0+i*0.52, d=pod?rand(20,40):rand(40,80), nx=r.tx+Math.cos(a)*d, ny=r.ty+Math.sin(a)*d*0.8; if(!supSpotOk(nx,ny,24)) continue;
    r.x0=p.x; r.y0=p.y; r.z0=p.z; r.tx=nx; r.ty=ny; r.dur=Math.max(0.3,r.dur-r.t); r.t=0; r.k=pod?'pod':'chute'; break; }
  r.sc=1; exFx('scat',p.x,p.y-p.z,0); if(window.__supStat){ const s=window.__supStat; s.scat=(s.scat||0)+1; }
}
function supActive(){ if(eTM()) return TM.phase==='fight'; if(eVS()) return VS.phase==='fight'; return !!B&&!B.ended&&!(B.over>0)&&SC==='battle'; }
function supStep(dt){
  const u=B.sup; if(!u||u.st==='done') return; if(B.supBn>0) B.supBn-=dt; if(!supActive()) return;
  if(u.st==='wait'){ let go; if(eTM()) go=TM.t>=u.at; else if(eVS()) go=VS.t>=u.at; else { const pr=Math.max(B.total?B.killed/B.total:0,B.zoneProg||0); go=(u.prog>=0&&!B.boss&&pr>=u.prog)||B.t>=u.at; } if(go) supStart(); return; }
  u.pt+=dt;
  if(u.st==='warn'){ if(u.pt>=SUP_WARN[u.era]){ u.st='run'; u.pt=0; for(const L of u.lanes){ L.ph=(u.era==='ww2'||u.era==='modern')?'fly':'in'; L.pt=0; } exFx('r_'+u.era,u.lanes[0].sx,u.lanes[0].sy,0); } return; }
  const D=SUP_D[u.era];
  for(const L of u.lanes){ L.pt+=dt; L.x=supLaneX(u,L);
    if(u.era==='ww2'||u.era==='modern'){ if(L.ph==='fly'){ if(!L.dr&&L.pt>=D.drop) supDrop(u,L,L.x); if(L.pt>=D.fly) L.ph='gone'; } }
    else if(u.era==='west'){ if(L.ph==='in'&&L.pt>=D.in){ L.ph='stop'; L.pt=0; exFx('whoa',L.x,L.gy-70,0); } else if(L.ph==='stop'){ if(!L.dr&&L.pt>=D.throwAt) supDrop(u,L,L.x); if(L.pt>=D.stop) supGo(L,'out',D.out); } else if(L.ph==='out'&&L.pt>=L.od) L.ph='gone'; }
    else { if(L.ph==='in'&&L.pt>=D.in){ L.ph='hand'; L.pt=0; } else if(L.ph==='hand'){ if(!L.dr&&L.pt>=D.putAt) supDrop(u,L,L.x); if(L.pt>=1.5&&!L.bowed){ L.bowed=1; exFx('bow',L.x,L.gy-62,0); } if(L.pt>=D.hand) supGo(L,'out',D.out); } else if(L.ph==='out'&&L.pt>=L.od) L.ph='gone'; else if(L.ph==='flee'&&L.pt>=D.flee) L.ph='gone'; }
    if(L.dr&&!L.landed){ L.dr.t+=dt; if(L.dr.t>=L.dr.dur) supLand(u,L); }
  }
  supHits(u);
  if(!u.landedAll&&u.lanes.every(L=>L.landed)){ u.landedAll=true; u.live=UFO_RECALL; if(eVS()) VS.ufoDone=true; if(eTM()) TM.supDone=true; }
  if(u.landedAll){ u.live-=dt; const gone=u.lanes.every(L=>L.ph==='gone'), left=u.lanes.filter(L=>L.c&&AR.rocks.includes(L.c));
    if(u.live<=0&&left.length){ for(const L of left){ const i=AR.rocks.indexOf(L.c); if(i>=0){ AR.rocks.splice(i,1); exFx('fade',L.c.x,L.c.y,0); } L.c=null; } AR.navDirty=true; }
    if(gone&&(!left.length||u.live<=0)) u.st='done'; }
}
function supHits(u){
  const BL=eBulList(); if(!BL.length) return;
  for(const L of u.lanes){
    const r=L.dr; if(r&&!L.landed&&!r.sc&&r.t<r.dur*0.85){ const p=supDrPos(r), cy=p.y-p.z; for(let j=BL.length-1;j>=0;j--){ const b=BL[j]; if(Math.hypot(b.x-p.x,b.y-cy)<20+(b.r||4)){ eRmBul(BL,j); supScatter(u,L,p); break; } } }
    const hb=supHitbox(u,L); if(!hb) continue;
    for(let j=BL.length-1;j>=0;j--){ const b=BL[j]; if(Math.abs(b.x-hb.x)<hb.w&&Math.abs(b.y-hb.y)<hb.h){ eRmBul(BL,j); supVehHit(u,L,b); break; } }
  }
}
function supPseudo(a){ const u=B.sup; if(!u||!u.lanes||u.landedAll) return null; if(!(u.st==='warn'||u.st==='run')) return null;
  let best=null,bd=1e9; const side=AR.div?Math.sign(a.y-AR.cy):0; for(const L of u.lanes){ if(L.landed) continue; if(side&&Math.sign(L.sy-AR.cy)!==side) continue; const d=Math.hypot(L.sx-a.x,L.sy-a.y); if(d<bd){ bd=d; best=L; } }
  return best?{x:best.sx,y:best.sy,r:22,sup:true,pseudo:true}:null; }

/* ---- 연출 · 소리 (exFx 에서 이어받음) ---- */
function supFxL(k,x,y,s){
  const lf=lowfx();
  if(k.startsWith('w_')){ const e=k.slice(2); if(typeof sfx.warn==='function') sfx.warn();
    if(e==='ww2'){ tone('sawtooth',90,110,1.4,0.03,0.2); tone('sine',600,600,0.18,0.05,0.1); tone('sine',800,800,0.18,0.05,0.35); }
    else if(e==='west'){ tone('triangle',520,520,0.12,0.06,0.1); tone('triangle',660,660,0.12,0.06,0.25); tone('triangle',780,780,0.2,0.06,0.4); }
    else if(e==='modern'){ tone('sine',1400,1400,0.08,0.05,0.05); tone('sine',1400,1400,0.08,0.05,0.2); tone('sine',1800,1800,0.12,0.05,0.35); }
    else { tone('sine',440,440,0.25,0.06,0.1); tone('sine',587,587,0.25,0.06,0.4); tone('sine',659,659,0.35,0.05,0.7); } }
  else if(k==='r_ww2'){ tone('sawtooth',70,95,3.0,0.035); noise&&noise(3.0,0.03,'lowpass',500); }
  else if(k==='r_modern'){ noise&&noise(1.6,0.08,'bandpass',1800,0,1,null,600); tone('sawtooth',300,120,1.4,0.03); }
  else if(k==='r_west'){ for(let i=0;i<8;i++) tone('triangle',180,160,0.06,0.05,i*0.3); }
  else if(k==='r_joseon'){ tone('triangle',300,300,0.1,0.05); tone('triangle',360,360,0.1,0.05,0.5); }
  else if(k==='d_ww2'||k==='d_modern'){ tone('sine',900,400,0.4,0.05); }
  else if(k==='d_west'){ text(x,y-80,'받아라!','#ffe0b0',13,0.8); tone('triangle',500,300,0.2,0.05); }
  else if(k==='d_joseon'){ text(x,y-70,'여기 있소!','#d8ffe8',13,0.9); }
  else if(k.startsWith('l_')){ const e=k.slice(2), c=ERA[e]; burst(x,y,lf?4:10,[c.c,'#fff','#ffe34c'],200,7); puff(x,y+8,lf?2:5,'#e8d3a8'); addP({k:'ring',x,y,vx:0,vy:0,life:0.5,max:0.5,c:c.c,s:52,rot:0,vr:0,g:0}); if(!lf) addLight(x,y,110,0.35); shake(4); sfx.perfect&&sfx.perfect(); tone('sine',1568,1568,0.25,0.06,0.05); text(x,y-40,c.n+' 보급!',c.c,14,1.0); }
  else if(k==='ping'){ for(let i=0;i<(lf?2:4);i++){ const a=rand(0,6.28), sp=rand(100,200); wAdd({k:'spark2',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0.2,max:0.2,c:'#fff3c0'}); } tone('triangle',2800,2200,0.06,0.04); text(x,y-10,'팅!','#fff',11,0.4); }
  else if(k==='planehit'){ puff(x,y,lf?2:6,'#9a9a90'); text(x,y-24,'덜컹! 일찍 떨어뜨려요','#ffe9a8',13,1.0); }
  else if(k==='neigh'){ text(x,y,'히힝!','#ffe0b0',17,1.1); tone('sawtooth',900,1400,0.25,0.05); tone('sawtooth',1300,700,0.3,0.05,0.25); }
  else if(k==='whoa'){ text(x,y,'워워~','#fff',13,0.8); }
  else if(k==='eek'){ text(x,y,'히익!','#d8ffe8',17,1.1); tone('sine',800,1600,0.2,0.05); text(x,y-22,'가마는 두고 갑니다!','#fff',11,1.2); }
  else if(k==='bow'){ text(x,y,'수고하시오!','#d8ffe8',12,1.0); }
  else if(k==='fade'){ puff(x,y,lf?2:5,'#e8d3a8'); text(x,y-30,'보급이 사라졌어요','#fff',12,0.9); }
}

/* ---- 그리기 ---- */
function supDrawGround(){
  const u=B.sup; if(!u||!u.lanes||u.st==='done'||u.st==='wait') return; const c=ERA[u.era], t=B.t||0;
  for(const L of u.lanes){ if(L.landed) continue; const r=L.dr, tx=r?r.tx:L.sx, ty=r?r.ty:L.sy, pu=0.5+0.5*Math.sin(t*9);
    ctx.save(); ctx.globalAlpha=0.16+0.1*pu; ctx.fillStyle=c.c; ctx.beginPath(); ctx.ellipse(tx,ty+4,56,23,0,0,6.28); ctx.fill(); ctx.globalAlpha=0.85; ctx.setLineDash([8,7]); ctx.lineDashOffset=-t*30; ctx.lineWidth=3; ctx.strokeStyle=c.c; ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth=2; ctx.strokeStyle='#fff'; ctx.beginPath(); ctx.moveTo(tx-10,ty+4); ctx.lineTo(tx+10,ty+4); ctx.moveTo(tx,ty-4); ctx.lineTo(tx,ty+12); ctx.stroke(); ctx.restore();
    if(r){ const p=supDrPos(r); softShadow(ctx,p.x,p.y+14,18*(1-0.5*clamp(p.z/260,0,1)),6,0.28); } }
}
function supDrawSky(){
  const u=B.sup; if(!u||!u.lanes||u.st==='wait'||u.st==='warn'||u.st==='done') return; const t=B.t||0, D=SUP_D[u.era];
  for(const L of u.lanes){
    if(L.dr&&!L.landed){ const p=supDrPos(L.dr), sway=Math.sin(t*3+L.sx)*0.12;
      if(L.dr.k==='chute') HE.drawChute(ctx,p.x,p.y-p.z,1,'ww2',sway,0);
      else if(L.dr.k==='pod') HE.drawPod(ctx,p.x,p.y-p.z,1,{burn:p.q>0.55,t});
      else HE.drawCrate(ctx,p.x,p.y-p.z,0.9,u.era,0); }
    if(L.ph==='wait'||L.ph==='gone') continue;
    if(u.era==='ww2') HE.drawPlane(ctx,L.x,L.sy-supAlt(u,L),1,{flip:L.dir<0,t,smoke:!!L.smoke});
    else if(u.era==='modern') HE.drawJet(ctx,L.x,L.sy-supAlt(u,L),1,{flip:L.dir<0,t});
    else if(u.era==='west'){ const mv=L.ph!=='stop'; HE.drawCoach(ctx,L.x,L.gy-30,0.9,{dir:L.ph==='out'||L.ph==='in'||L.ph==='stop'?L.dir:L.dir,ph:mv?t*12:0,moving:mv,spook:!!L.spook,cargo:!L.dr}); }
    else { const back=L.ph==='out'||L.ph==='flee', fl=back?L.dir>0:L.dir<0, walk=L.ph!=='hand', ph=t*(L.ph==='flee'?20:11), bow=L.ph==='hand'&&L.pt>1.5&&L.pt<2.6;
      if(!L.g) HE.drawGama(ctx,L.x,L.gy-25,1,{empty:L.ph==='out'||!!L.dr});
      for(const sx of[-68,68]) HE.drawPozol(ctx,L.x+sx,L.gy-17,1,{flip:fl,ph:ph+(sx>0?1.6:0),walk,carry:!L.g,sweat:!!L.spook,bow}); }
  }
}
function supDrawCrateObj(k){
  const c=ERA[k.sup], dm=1-k.hp/k.maxHp, pu=0.5+0.5*Math.sin((B.t||0)*4); softShadow(ctx,k.x,k.y+k.r*0.85,k.r*1.35,k.r*0.45,0.32);
  ctx.save(); ctx.globalAlpha=0.35+0.2*pu; ctx.beginPath(); ctx.ellipse(k.x,k.y+k.r*0.8,k.r*1.4,k.r*0.5,0,0,6.28); ctx.strokeStyle=c.c; ctx.lineWidth=2.4; ctx.stroke(); ctx.restore();
  HE.drawCrate(ctx,k.x,k.y-2,k.r/16*0.95,k.sup,dm);
  starPath(k.x,k.y-k.r-12+pu*2,5+pu,B.t||0); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle=c.c; ctx.stroke();
}
function supHud(){
  const u=B.sup; if(!u) return; const c=ERA[u.era];
  if(B.supBn>0){ const k=B.supBn, a=clamp(k/0.4,0,1)*clamp((2.8-k)/0.15,0,1), pop=1+Math.max(0,0.3-(2.8-k))*0.6; ctx.save(); ctx.globalAlpha=a; ctx.translate(W/2-(W<800?65:0),H*0.2+10); ctx.scale(pop,pop);
    rr(-150,-21,300,42,13); ctx.fillStyle='#3b2a2a'; ctx.fill(); rr(-145,-16,290,32,10); ctx.fillStyle=c.c; ctx.fill(); rr(-145,-16,290,12,8); ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fill();
    T(c.bn,0,1,20,'#3b2a2a','center',0); ctx.restore(); }
  if(eDuel()&&u.lanes&&(u.st==='warn'||u.st==='run')){ const p=VS.p; if(!p) return;
    for(const L of u.lanes){ if(L.landed&&!(L.c)) continue; if(AR.div&&Math.sign(L.sy-AR.cy)!==Math.sign(p.y-AR.cy)) continue; const sx=L.sx-CAM.x, sy=L.sy-CAM.y; if(sx>16&&sx<W-16&&sy>TOP&&sy<H-16) continue;
      const a=Math.atan2(sy-H/2,sx-W/2), ex=clamp(W/2+Math.cos(a)*W,26,W-26-(W<800?130:0)), ey=clamp(H/2+Math.sin(a)*H,70,H-26); ctx.save(); ctx.translate(ex,ey); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(12,0); ctx.lineTo(-8,-9); ctx.lineTo(-8,9); ctx.closePath(); outlineFill(c.c,2.4); ctx.restore(); T('보급',ex,ey-14,9,'#fff','center',3); } }
}
// 도전자(1v1 · 3v3): 스냅샷 사이 보간
function supGuestAnim(dt){
  if(B.supBn>0) B.supBn-=dt; const u=B.sup; if(!u||!u.lanes) return; if(u.st==='warn'){ u.pt+=dt; return; } if(u.st!=='run'&&u.st!=='live') return;
  for(const L of u.lanes){ L.pt+=dt; L.x=supLaneX(u,L); if(L.dr&&!L.landed) L.dr.t=Math.min(L.dr.dur,L.dr.t+dt); }
}
function guestAnim(dt){
  exGuestAnim(dt); supGuestAnim(dt);
  if(!eTM()) return; // 1v1 은 netGuestStep 에서 외계 탄 · 접시 · 우주선을 움직여요
  if(B.ufoBn>0) B.ufoBn-=dt;
  if(B.al&&B.al.sh) for(const s of B.al.sh){ s.x+=s.vx*dt; s.y+=s.vy*dt; }
  if(B.al&&B.al.dr) for(const d of B.al.dr){ if(d.gone>0){ d.x+=(d.vx||0)*dt; d.y+=(d.vy||0)*dt; } else if(d.tgt&&d.tgt.x!=null){ d.ph=(d.ph||0)+dt*3; const hx=d.tgt.x+Math.sin(d.ph*0.7)*20, hy=d.tgt.y-50+Math.sin(d.ph)*5, k=Math.min(1,dt*5); d.x+=(hx-d.x)*k; d.y+=(hy-d.y)*k; } }
  const u=B.ufo; if(u&&u.ships&&u.st!=='done'&&u.st!=='wait'){ u.pt+=dt; const D=UFO_DUR[u.st], q=D?clamp(u.pt/D,0,1):0;
    for(const s of u.ships){ if(u.st==='arrive'||u.st==='rarrive'){ const e=easeO(q); s.x=s.hx-380*(1-e); s.y=s.hy-140*(1-e)+Math.sin(B.t*5)*2; } else if(u.st==='leave'||u.st==='rleave'){ const e=easeI(q); s.x=s.hx+380*e; s.y=s.hy-150*e; } else { s.x=s.hx; s.y=s.hy+Math.sin(B.t*3)*3; } } }
  if(AR.drops) for(const d of AR.drops){ d.t=(d.t||0)+dt; }
}

/* ---- 1v1: 거울 변환 ---- */
function supDe(U){ const u=JSON.parse(JSON.stringify(U)); if(u.lanes) for(const L of u.lanes){ const s=mP(L.sx,L.sy), gy=mP(L.sx,L.gy)[1];
    for(const k of ['x0','x1','xs','px','xo','x']) if(L[k]!=null) L[k]=mP(L[k],L.sy)[0];
    L.sx=s[0]; L.sy=s[1]; L.gy=gy; if(NM.k!=='y') L.dir=-L.dir;
    if(L.dr){ const a=mP(L.dr.x0,L.dr.y0), b=mP(L.dr.tx,L.dr.ty); L.dr.x0=a[0]; L.dr.y0=a[1]; L.dr.tx=b[0]; L.dr.ty=b[1]; }
    L.c=L.c?true:null; L.g=L.g?true:null; } return u; }
function exDe(e){ const o=Object.assign({},e);
  const P=(kx,ky,h)=>{ if(o[kx]!=null&&o[ky]!=null){ const q=h?mPh(o[kx],o[ky],h):mP(o[kx],o[ky]); o[kx]=q[0]; o[ky]=q[1]; } };
  if(o.k==='lob'){ P('x','y'); P('x0','y0'); P('tx','ty'); } else { P('x','y',6); P('ex','ey'); }
  if(o.vx!=null){ const v=mV(o.vx,o.vy); o.vx=v[0]; o.vy=v[1]; } if(o.ang!=null) o.ang=mA(o.ang);
  if(o.own!=null) o.own=swapO(o.own); if(o.fo!=null) o.fo=swapO(o.fo); return o; }

/* ---- 3v3: 직렬화 (전투원 → '#S슬롯', 바위 → 1) ---- */
function tmSer(o){
  if(o==null||typeof o!=='object') return typeof o==='number'?Math.round(o*100)/100:o;
  if(o.slot!=null&&o.team!=null&&o.hpMax!=null) return '#S'+o.slot; if(o.maxHp!=null&&o.k) return 1;
  if(Array.isArray(o)) return o.map(tmSer); const r={}; for(const k in o){ const v=o[k]; if(typeof v==='function') continue; r[k]=tmSer(v); } return r; }
function tmDe(o){ if(typeof o==='string'&&o.startsWith('#S')) return TM.F[+o.slice(2)]||null; if(o==null||typeof o!=='object') return o; if(Array.isArray(o)) return o.map(tmDe); const r={}; for(const k in o) r[k]=tmDe(o[k]); return r; }
function tmExtraSnap(base,force){
  const X=TM.lastX||(TM.lastX={}); const put=(key,val)=>{ const s=val==null?'null':JSON.stringify(tmSer(val)); if(force||s!==X[key]){ X[key]=s; base[key]=JSON.parse(s); } };
  put('al',B.al); put('u',B.ufo); put('sv',B.sup); put('dr',AR.drops||[]);
  if(tvOn()){ const s19=JSON.stringify(tvSnap()); if(force||s19!==X.x19){ X.x19=s19; base.x19=JSON.parse(s19); } }
  if(B.supBn>0) base.sb=Math.round(B.supBn*100)/100; if(B.ufoBn>0) base.ub=Math.round(B.ufoBn*100)/100;
}
function tmExtraApply(m){
  if(m.al!==undefined) B.al=m.al?tmDe(m.al):null; if(m.u!==undefined) B.ufo=m.u?tmDe(m.u):null; if(m.sv!==undefined) B.sup=m.sv?tmDe(m.sv):null;
  if(m.dr!==undefined) AR.drops=(m.dr||[]).map(d=>Object.assign({},d));
  if(m.x19) tvApply(m.x19);
  if(m.sb) B.supBn=Math.max(B.supBn||0,m.sb); if(m.ub) B.ufoBn=Math.max(B.ufoBn||0,m.ub);
}
function tmEraEv(e){ const k=e[0];
  if(k==='mz'){ const f=TM.F[e[1]]; if(f&&(f.vis!==false||f.team===TM.F[TM.my].team)){ f.recoil=1; muzzleFx(e[2],e[3],e[4],e[5],f.slot===TM.my?0:2); } return true; }
  if(k==='fx'){ exFxL(e[1],e[2],e[3],e[4]); return true; }
  if(k==='rk+'){ if(AR.rocks.some(o=>o.nid===e[1])) return true; const o=mkObj(e[2],e[3],e[4],e[5]); o.nid=e[1]; o.hp=e[6]; o.maxHp=e[7]; if(e[8]){ o.loot=true; o.lootId=e[8]; } if(e[9]) o.sup=e[9]; if(e[10]) o.alien=true; if(e[11]) o.gama=true; AR.rocks.push(o); TM.rkIds.add(o.nid); AR.navDirty=true; return true; }
  if(k==='sp'){ const f=TM.F[e[1]]; if(!f) return true; if(e[2]){ const had=f.sp&&f.sp.id===e[2]; f.sp={id:e[2],ammo:e[3]}; f.gun=spGun(e[2]); f.gunId=SPG[e[2]].look; if(!had){ const S=SPG[e[2]], Rr=RAR[S.rar]; text(f.x,f.y-62,'★ '+S.name,Rr.c,15,1.1); addP({k:'ring',x:f.x,y:f.y,vx:0,vy:0,life:0.45,max:0.45,c:Rr.c,s:46,rot:0,vr:0,g:0}); burst(f.x,f.y-8,8,[Rr.c,'#fff'],200,6); if(f.slot===TM.my) sfx.perfect(); } } else { f.sp=null; f.gun=f.baseGun; f.gunId=f.baseId; } return true; }
  return false; }
// 방장: 3v3 장비 바뀜 → 이벤트
const _eqSp0=equipSp, _rvSp0=revertSp;
equipSp=function(f,id,ammo,quiet){ _eqSp0(f,id,ammo,quiet); if(eTM()&&TM.host&&f.slot!=null) tmEv(['sp',f.slot,id,f.sp?f.sp.ammo:0]); };
revertSp=function(f,msg,quiet){ const had=!!f.sp; _rvSp0(f,msg,quiet); if(had&&eTM()&&TM.host&&f.slot!=null) tmEv(['sp',f.slot,0,0]); };

/* ---- 3v3 봇: 바닥 총 · 보급 상자 ---- */
function tmBotLoot(f,out,los,d,rv){
  if(!f.alive) return; const L=(rv&&rv.loot!=null)?rv.loot:1; if(L<=0) return;
  const mid=los&&d<240;
  // 보통(L=1): 기존과 같음. 쉬움은 전투 중에도 보급에 한눈팜. 고수는 전투 중엔 발밑만.
  const dropR=mid?(L>=1.2?70:L>=1?120:280):(L>=1?420:340);
  let tgt=null, bd=1e9;
  for(const q of AR.drops||[]){ if(!wantSp(f,q)||(q.nop===f.id&&q.nopT>0)) continue; const dd=Math.hypot(q.x-f.x,q.y-f.y); if(dd<bd&&dd<dropR){ bd=dd; tgt=q; } }
  let crate=null; if(!tgt&&!f.sp){ for(const k of AR.rocks){ if(!(k.sup||k.alien||k.loot)||k.hp<=0) continue; const dd=Math.hypot(k.x-f.x,k.y-f.y);
    const lim=(k.sup||k.alien)?(mid&&L>=1.2?160:520):(mid&&L>=1?0:300); if(dd<bd&&dd<lim){ bd=dd; crate=k; } } }
  if(tgt){ const nd=navDir(f,tgt.x,tgt.y); out.mx=nd.x; out.my=nd.y; return; }
  if(crate&&!(los&&d<260)){ const cd=Math.hypot(crate.x-f.x,crate.y-f.y);
    if(cd>150||!crateLOS(f,crate)){ const nd=navDir(f,crate.x,crate.y); out.mx=nd.x; out.my=nd.y; }
    else if(f.mag>0&&f.reload<=0&&f.fireT<=0){ out.has=true; out.aim=Math.atan2(crate.y-(f.y-6),crate.x-f.x); out.fire=true; } }
}

/* ---- 작은 도우미 ---- */
const _thrM={};
function ethr(k,s){ const n=(typeof B!=='undefined'&&B&&B.t)||performance.now()/1000; if(_thrM[k]!=null&&n-_thrM[k]<s&&n>=_thrM[k]) return false; _thrM[k]=n; return true; }
// 새로 들어온 도전자: 보급/외계/바닥 총 상태 전부
function tmFullX(){ const o={}; tmExtraSnap(o,true); return o; }
// 광장 3v3: 점대칭 나무 상자 한 쌍에 보급 총 (시드 고정이라 방장·도전자 같음)
function tmPlazaLoot(){
  if(window.__noDrops) return; const cx=AR.cx, cy=AR.cy; let k=null,bd=1e9;
  for(const r of AR.rocks){ if(r.k!=='crate') continue; const d=Math.hypot(r.x-(cx-150),r.y-(cy-70)); if(d<bd){ bd=d; k=r; } }
  if(!k) return; let m=null; for(const r of AR.rocks){ if(r.k==='crate'&&r!==k&&Math.hypot(r.x-(2*cx-k.x),r.y-(2*cy-k.y))<6) m=r; }
  const id=rollSp(true); k.loot=true; k.lootId=id; if(m){ m.loot=true; m.lootId=id; }
}
