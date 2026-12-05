
/* =================== v5: 특수 총 · 전리품 · 주먹 =================== */
const RAR={rare:{n:'레어',c:'#5ab4ff',g:'90,180,255',rk:1},epic:{n:'에픽',c:'#c78bff',g:'199,139,255',rk:2},legend:{n:'전설',c:'#ffc93a',g:'255,201,58',rk:3}};
// look: 손에 든 모양(기본 총 종류). dm/rm/mg/rl/rng: 기본 총 대비 배율, ammo: 주워서 쓸 수 있는 총 발수
const SPG={
  steel:{name:'강철 레버',rar:'rare',look:'lever',dm:1.2,rm:1.2,mg:1.2,rl:0.85,rng:1.1,ammo:21},
  silver:{name:'은빛 샷건',rar:'rare',look:'shotgun',dm:1.15,rm:1.15,mg:1.5,rl:0.85,rng:1.05,ammo:14},
  gold:{name:'황금 리볼버',rar:'epic',look:'revolver',dm:1.35,rm:1.25,mg:1,rl:0.8,rng:1.15,ammo:24},
  storm:{name:'폭풍 샷건',rar:'epic',look:'shotgun',dm:1.2,rm:1.3,mg:2,rl:0.8,rng:1.1,pel:2,ammo:20},
  snipe:{name:'저격 라이플',rar:'epic',look:'rifle',dm:1.35,rm:1.2,mg:1.25,rl:0.8,rng:1.15,ammo:12},
  twin:{name:'황금 쌍권총',rar:'legend',look:'dual',dm:1.25,rm:1.25,mg:1.5,rl:0.8,rng:1.2,ammo:48},
  gat:{name:'미니 개틀링',rar:'legend',look:'dual',dm:0.85,rm:1.9,mg:3,rl:0.85,rng:1.1,ammo:72,burst:6}
};
const SPLIST=Object.keys(SPG);
const PUNCH={cd:0.95,wind:0.11,reach:30,dmg:6,stun:0.5,kb:230};
const _spc={};
function spGun(id){ if(_spc[id]) return _spc[id]; const S=SPG[id]; if(S.alien||S.era) return (_spc[id]=Object.assign({sp:id,name:S.name},S.g)); const b=VG[S.look];
  return (_spc[id]=Object.assign({},b,{name:S.name,sp:id,dmg:b.dmg*S.dm,rate:b.rate*S.rm,mag:Math.max(2,Math.round(b.mag*S.mg)),reload:b.reload*S.rl,range:b.range*S.rng,pellets:b.pellets+(S.pel||0),burst:S.burst||b.burst})); }
const spRank=f=>f&&f.sp?RAR[SPG[f.sp.id].rar].rk:0;
function rollSp(guar){ const r=Math.random(); const tier=guar?(r<0.2?'legend':(r<0.65?'epic':'rare')):(r<0.13?'legend':(r<0.5?'epic':'rare'));
  const rule=curRule(); // v14: 무기 규칙 (null = v13 그대로)
  if(!rule){ const ids=SPLIST.filter(i=>SPG[i].rar===tier); return ids[Math.floor(Math.random()*ids.length)]; }
  const pool=ruleIds(rule,(rule.all||rule.ext)?Object.keys(SPG):SPLIST); if(!pool.length){ Math.random(); return null; }
  const al=pool.filter(i=>SPG[i].alien); if(al.length&&Math.random()<0.12*Math.min(1,al.length/3)) return al[Math.floor(Math.random()*al.length)];
  let ids=pool.filter(i=>SPG[i].rar===tier); if(!ids.length) ids=pool.filter(i=>!SPG[i].alien); if(!ids.length) ids=pool; return ids[Math.floor(Math.random()*ids.length)]; }
const isVsF=f=>!!f.baseGun;
function fullMag(f){ return f.sp?Math.min(f.gun.mag,f.sp.ammo):f.gun.mag; }

/* ---- 장비 / 해제 ---- */
function equipSp(f,id,ammo,quiet){
  const S=SPG[id], Rr=RAR[S.rar]; f.sp={id,ammo:ammo!=null?ammo:S.ammo}; if(S.alien&&window.__ufoStat) window.__ufoStat['eq'+(f.id==null?'H':f.id)]=(window.__ufoStat['eq'+(f.id==null?'H':f.id)]||0)+1;
  if(isVsF(f)){ f.gun=spGun(id); f.gunId=S.look; f.mag=Math.min(f.gun.mag,f.sp.ammo); f.reload=0; f.rlTried=false; f.perf=false; f.fireT=Math.max(f.fireT,0.2); }
  else { _gs=null; f.reload=0; f.rlTried=false; f.perf=false; f.mag=Math.min(gunStats().mag,f.sp.ammo); f.fireT=Math.max(f.fireT,0.2); }
  if(quiet) return;
  text(f.x,f.y-62,'★ '+S.name,Rr.c,16,1.2); text(f.x,f.y-80,Rr.n+' 획득!','#fff',11,1.0);
  addP({k:'ring',x:f.x,y:f.y,vx:0,vy:0,life:0.45,max:0.45,c:Rr.c,s:46,rot:0,vr:0,g:0}); burst(f.x,f.y-8,12,[Rr.c,'#fff','#ffe9a8'],220,7); addLight(f.x,f.y,110,0.3);
  if(f.id===0||!isVsF(f)){ sfx.perfect(); shake(2); } else { meDo(f.id,'sfx.perfect'); meDo(f.id,'shake',2); }
}
function revertSp(f,msg,quiet){
  if(!f.sp) return; f.sp=null;
  if(isVsF(f)){ f.gun=f.baseGun; f.gunId=f.baseId; f.mag=f.gun.mag; f.reload=0; f.rlTried=false; }
  else { _gs=null; f.reload=0; f.rlTried=false; f.mag=gunStats().mag; }
  if(msg&&!quiet) text(f.x,f.y-54,msg,'#ffd0a0',13,0.9);
}
function vsFire1(f,ang){ vsFire0(f,ang); if(f.sp){ f.sp.ammo--; if(f.sp.ammo<=0) revertSp(f,'탄약 소진! 기본 총으로'); } }
function fireGun1(){ fireGun0(); const h=B.hero; if(h.sp){ h.sp.ammo--; if(h.sp.ammo<=0) revertSp(h,'탄약 소진! 기본 총으로'); } }

/* ---- 바닥의 총 ---- */
function spawnDrop(x,y,id,o){ o=o||{}; if(!AR.drops) AR.drops=[]; const ang=o.ang!=null?o.ang:rand(0,6.28), sp=o.pop===false?0:rand(80,130);
  const d={x,y,id,ammo:o.ammo!=null?o.ammo:SPG[id].ammo,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp*0.75,z:0,vz:o.pop===false?0:240,t:0,nop:o.nop==null?-1:o.nop,nopT:o.nopT||0,life:o.life||55};
  AR.drops.push(d); const Rr=RAR[SPG[id].rar]; burst(x,y-6,8,[Rr.c,'#fff'],160,6); addP({k:'ring',x,y,vx:0,vy:0,life:0.4,max:0.4,c:Rr.c,s:36,rot:0,vr:0,g:0}); addLight(x,y,90,0.25); return d; }
function maybeLoot(k){
  if(k.k==='tnt'||!AR||window.__noDrops) return; if(!AR.drops) AR.drops=[]; let id=null;
  if(k.caveLoot) id=k.caveLoot; else if(k.loot) id=k.lootId||rollSp(true);
  else { const base=({crate:0.24,barrel:0.17,rock:0.18})[k.k]||0; if(AR.drops.filter(d=>!d.sup).length<3&&Math.random()<Math.min(0.65,base+(AR.pity||0)*0.12)) id=rollSp(); }
  if(id){ AR.pity=0; const d=spawnDrop(k.x,k.y,id,{}); if(k.sup||k.alien) d.sup=true; text(k.x,k.y-24,k.sup?ERA[k.sup].n+' 보급 무기!':'총 발견!',k.sup?ERA[k.sup].c:'#fff',13,0.9); if(k.unlock&&B&&B.cave) caveGot(id,k.x,k.y); }
  else { AR.pity=(AR.pity||0)+1; if((k.loot||k.coinBox)&&SC==='battle'&&B&&B.hero&&!B.vs){ const n=k.coinBox?10:6; for(let i=0;i<n;i++) dropCoin(k.x,k.y,k.coinBox||3); text(k.x,k.y-24,'코인 상자!','#ffe34c',13,0.9); } }
}
function wantSp(f,d){ const r=RAR[SPG[d.id].rar].rk; if(!f.sp||d.sup) return true; const cr=spRank(f); if(r>cr) return true; return r===cr&&f.sp.ammo<SPG[f.sp.id].ammo*0.3&&d.ammo>f.sp.ammo*1.5; }
function pickDrop(f,d){ const old=f.sp; if(old) spawnDrop(f.x,f.y,old.id,{ammo:old.ammo,nop:f.id,nopT:1.3}); equipSp(f,d.id,d.ammo); }
function stepDrops(dt,fs){
  const L=AR.drops; if(!L||!L.length) return;
  for(let i=L.length-1;i>=0;i--){ const d=L[i]; d.t+=dt; d.life-=dt; if(d.nopT>0) d.nopT-=dt;
    if(d.z>0||d.vz!==0){ d.vz-=640*dt; d.z+=d.vz*dt; if(d.z<=0){ d.z=0; d.vz=Math.abs(d.vz)>100?-d.vz*0.36:0; } }
    if(d.vx||d.vy){ const nx=d.x+d.vx*dt, ny=d.y+d.vy*dt; if(okMove({x:d.x,y:d.y,r:6},nx,ny)){ d.x=nx; d.y=ny; } else { d.vx*=-0.25; d.vy*=-0.25; } const q=Math.pow(0.06,dt); d.vx*=q; d.vy*=q; if(Math.abs(d.vx)+Math.abs(d.vy)<8) d.vx=d.vy=0; }
    if(d.life<=0){ L.splice(i,1); continue; }
    if(d.t<0.4||d.z>12) continue;
    for(const f of fs){ if(f.hp<=0&&f.hp!==undefined&&isVsF(f)) continue; if(d.nop===f.id&&d.nopT>0) continue; if(Math.hypot(f.x-d.x,f.y-d.y)<f.r+15&&wantSp(f,d)){ L.splice(i,1); pickDrop(f,d); break; } }
  }
}

/* ---- 주먹 ---- */
function vsPunch(f){
  if(!VS||VS.phase!=='fight'||f.punchCd>0||f.roll>0||f.stun>0||f.hp<=0) return false; const o=f.id===0?VS.a:VS.p;
  f.punchCd=PUNCH.cd; f.punchW=PUNCH.wind; f.punchT=0.3; const d=Math.hypot(o.x-f.x,o.y-f.y);
  f.punchAng=d<f.r+o.r+PUNCH.reach+22?Math.atan2(o.y-f.y,o.x-f.x):f.aim; f.aim=f.punchAng; f.face=Math.cos(f.aim)>=0?1:-1; f.rev=Math.max(f.rev,0.8); sfx.roll(); return true; }
function vsResolvePunch(f){
  swatDrone(f);
  const o=f.id===0?VS.a:VS.p; if(VS.phase!=='fight'||o.hp<=0) return; const dx=o.x-f.x, dy=o.y-f.y, d=Math.hypot(dx,dy)||1;
  const tx=f.x+Math.cos(f.punchAng)*(f.r+PUNCH.reach), ty=f.y-6+Math.sin(f.punchAng)*(f.r+PUNCH.reach); puff(tx,ty,2,'#fff');
  if(d>f.r+o.r+PUNCH.reach||Math.abs(angDiff(Math.atan2(dy,dx),f.punchAng))>1.1) return;
  if(o.inv>0||o.roll>0){ text(o.x,o.y-48,'피했다!','#bfe4ff',14,0.7); return; }
  vsDamage(o,PUNCH.dmg,f.x,f.y,f.id,false); if(o.hp<=0) return;
  o.kx+=dx/d*PUNCH.kb; o.ky+=dy/d*PUNCH.kb; o.stun=PUNCH.stun*(f.stunM||1); o.punchW=0; if(o.ai){ o.ai.wind=0; o.ai.burst=0; }
  burst(o.x,o.y-10,10,['#fff','#ffe34c','#ffb347'],210,7); addP({k:'ring',x:o.x,y:o.y-6,vx:0,vy:0,life:0.3,max:0.3,c:'#fff',s:34,rot:0,vr:0,g:0}); sfx.crit(); shake(5); B.hitStop=Math.max(B.hitStop,0.05);
  if(o.sp){ const old=o.sp; revertSp(o,null,true); spawnDrop(o.x,o.y,old.id,{ammo:old.ammo,ang:Math.atan2(dy,dx)+rand(-0.9,0.9),nop:o.id,nopT:1.0}); text(o.x,o.y-64,'총을 떨어뜨렸다!','#ffd24a',17,1.2); }
  else text(o.x,o.y-48,'퍽!','#fff',16,0.7);
}
function vsPunchTick(f,dt){ f.punchCd=Math.max(0,f.punchCd-dt); f.punchT=Math.max(0,f.punchT-dt); f.stun=Math.max(0,f.stun-dt); if(f.punchW>0){ f.punchW-=dt; if(f.punchW<=0){ f.punchW=0; vsResolvePunch(f); } } }
// 캠페인 주먹
function campPunch(){
  if(!B||B.over>0||B.ended||SC!=='battle') return false; const h=B.hero; if(h.punchCd>0||h.roll>0) return false;
  h.punchCd=PUNCH.cd*0.9; h.punchW=PUNCH.wind; h.punchT=0.3; let best=null,bd=1e9; for(const e of B.enemies){ if(e.dead||e.under||e.spawnT>0) continue; const d=Math.hypot(e.x-h.x,e.y-h.y); if(d<bd&&d<h.r+e.r+PUNCH.reach+26){ bd=d; best=e; } }
  h.punchAng=best?Math.atan2(best.y-h.y,best.x-h.x):h.aim; h.aim=h.punchAng; h.face=Math.cos(h.aim)>=0?1:-1; h.rev=Math.max(h.rev,0.8); sfx.roll(); return true; }
function campPunchTick(dt){
  const h=B.hero; h.punchCd=Math.max(0,(h.punchCd||0)-dt); h.punchT=Math.max(0,(h.punchT||0)-dt);
  if(h.punchW>0){ h.punchW-=dt; if(h.punchW<=0){ h.punchW=0; let hit=false;
    for(const e of B.enemies){ if(e.dead||e.under||e.spawnT>0) continue; const dx=e.x-h.x, dy=e.y-h.y, d=Math.hypot(dx,dy)||1; if(d>h.r+e.r+PUNCH.reach||Math.abs(angDiff(Math.atan2(dy,dx),h.punchAng))>1.2) continue; hit=true;
      damageEnemy(e,e.boss?18:14+B.zone*2,false,'punch'); if(!e.boss&&!e.dead){ e.kx+=dx/d*320; e.ky+=dy/d*320; e.stun=0.9; }
      burst(e.x,e.y-8,8,['#fff','#ffe34c'],190,6); addP({k:'ring',x:e.x,y:e.y,vx:0,vy:0,life:0.3,max:0.3,c:'#fff',s:32,rot:0,vr:0,g:0});
      if(e.carry&&!e.dead){ const id=e.carry; e.carry=null; spawnDrop(e.x,e.y,id,{ang:Math.atan2(dy,dx)+rand(-0.8,0.8),nop:-9,nopT:0}); text(e.x,e.y-e.r-30,'총을 떨어뜨렸다!','#ffd24a',17,1.2); } else if(!e.dead) text(e.x,e.y-e.r-22,'퍽!','#fff',15,0.6); }
    if(hit){ sfx.crit(); shake(4); B.hitStop=Math.max(B.hitStop,0.04); } } }
}
function actPunch(){ if(!inPlay()) return; if(SC==='tm'){ tmPress('punch'); return; } if(netPress('punch')) return; if(SC==='battle') campPunch(); else if(SC==='vs') vsPunch(VS.p); }

/* ---- 그리기 ---- */
function drawDrops(){
  const L=AR.drops; if(!L||!L.length) return; const t=B?B.t:0;
  for(const d of L){ if(d.life<6&&Math.floor(d.life*6)%2===0) continue; const S=SPG[d.id], Rr=RAR[S.rar], bob=Math.sin(t*4+d.x)*2.5, zz=d.z+bob+9, pu=0.5+0.5*Math.sin(t*5+d.y);
    ctx.save();
    const g=ctx.createLinearGradient(0,d.y-74,0,d.y); g.addColorStop(0,'rgba('+Rr.g+',0)'); g.addColorStop(1,'rgba('+Rr.g+',0.5)'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(d.x-10,d.y+2); ctx.lineTo(d.x-4,d.y-74); ctx.lineTo(d.x+4,d.y-74); ctx.lineTo(d.x+10,d.y+2); ctx.closePath(); ctx.fill();
    const rg=ctx.createRadialGradient(d.x,d.y+4,2,d.x,d.y+4,28); rg.addColorStop(0,'rgba('+Rr.g+',0.8)'); rg.addColorStop(1,'rgba('+Rr.g+',0)'); ctx.fillStyle=rg; ctx.beginPath(); ctx.ellipse(d.x,d.y+4,28+pu*4,16+pu*2,0,0,6.28); ctx.fill();
    ctx.strokeStyle='rgba('+Rr.g+',0.9)'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.ellipse(d.x,d.y+4,18+pu*3,9+pu*1.5,0,0,6.28); ctx.stroke();
    softShadow(ctx,d.x,d.y+6,12,4,0.3);
    ctx.translate(d.x,d.y-zz); ctx.rotate(-0.3+Math.sin(t*2+d.x)*0.08); ctx.scale(1.2,1.2); ctx.shadowColor=Rr.c; ctx.shadowBlur=11*scale*dpr; ctx.translate(-12,-2); gunSprite(d.id); ctx.shadowBlur=0; ctx.restore();
    for(let i=0;i<2;i++){ const a=t*3+i*3.1+d.x; starPath(d.x+Math.cos(a)*16,d.y-zz-4+Math.sin(a*1.3)*9,3.2+pu*1.4,a); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle=Rr.c; ctx.stroke(); }
    T(S.name,d.x,d.y-zz-24,10,Rr.c,'center',3.4); T(String(d.ammo)+(S.kind==='mel'?'회':'발'),d.x,d.y-zz-35,8.5,'#fff','center',3); if(S.era) T(ERA[S.era].n,d.x,d.y-zz-46,8.5,ERA[S.era].c,'center',3);
  }
}
function drawSpAura(f,t){ if(typeof eDrawStatus==='function'){ eDrawStatus(f); eDrawHold(f); } if(!f.sp) return; const Rr=RAR[SPG[f.sp.id].rar], pu=0.5+0.5*Math.sin(t*5); ctx.save(); ctx.globalAlpha=0.6+0.25*pu; ctx.beginPath(); ctx.ellipse(f.x,f.y+14,21+pu*2,8,0,0,6.28); ctx.fillStyle='rgba('+Rr.g+',0.28)'; ctx.fill(); ctx.strokeStyle=Rr.c; ctx.lineWidth=3; ctx.stroke(); ctx.restore(); if(Math.random()<0.18) addP({k:'dot',x:f.x+rand(-14,14),y:f.y+rand(-4,12),vx:rand(-8,8),vy:rand(-50,-25),life:0.5,max:0.5,c:Rr.c,s:3,rot:0,vr:0,g:0}); }
function drawPunchFx(f){
  if(!(f.punchT>0)) return; const q=1-f.punchT/0.3, ext=(q<0.4?q/0.4:1-(q-0.4)/0.6*0.5)*(f.r+PUNCH.reach+2);
  ctx.save(); ctx.translate(f.x,f.y-6); ctx.rotate(f.punchAng); ctx.lineCap='round';
  ctx.globalAlpha=clamp(1.15-q,0,1)*0.9; ctx.strokeStyle='#fff'; ctx.lineWidth=6; ctx.beginPath(); ctx.arc(0,0,Math.max(6,ext*0.9),-0.75,0.75); ctx.stroke(); ctx.strokeStyle='#ffe34c'; ctx.lineWidth=2.4; ctx.stroke();
  ctx.globalAlpha=1; ctx.translate(ext,0); ctx.beginPath(); ctx.arc(0,0,8,0,6.28); outlineFill('#fff4e0',2.8); ctx.strokeStyle='rgba(120,70,40,.55)'; ctx.lineWidth=1.6; for(const yy of[-3,0,3]){ ctx.beginPath(); ctx.moveTo(1,yy); ctx.lineTo(7,yy); ctx.stroke(); }
  ctx.restore();
}
function drawStunStars(f,t){ if(!(f.stun>0)) return; for(let i=0;i<3;i++){ const a=t*8+i*2.09; starPath(f.x+Math.cos(a)*15,f.y-40+Math.sin(a)*4.5,5.5,a); ctx.fillStyle='#ffe34c'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); } if(f.stun>PUNCH.stun-0.08){ ctx.save(); ctx.globalAlpha=0.55; ctx.beginPath(); ctx.arc(f.x,f.y-4,24,0,6.28); ctx.fillStyle='#fff'; ctx.fill(); ctx.restore(); } }
function drawCarry(e,t){ if(!e.carry) return; const S=SPG[e.carry], Rr=RAR[S.rar], yy=e.y-e.r-(e.boss?44:24)+Math.sin(t*4)*2; ctx.save(); const rg=ctx.createRadialGradient(e.x,yy,1,e.x,yy,15); rg.addColorStop(0,'rgba('+Rr.g+',0.85)'); rg.addColorStop(1,'rgba('+Rr.g+',0)'); ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(e.x,yy,15,0,6.28); ctx.fill(); ctx.translate(e.x,yy); ctx.scale(0.6,0.6); ctx.translate(-12,-2); gunSprite(S.look); ctx.restore(); }
const heroGlow=f=>f.sp?RAR[SPG[f.sp.id].rar].c:null;

/* ---- 지형에서 나오는 전리품 상자 표시 ---- */
function markLoot(rocks,cx,cy,mid){
  if(window.__noDrops) return;
  const tgt={arena:[-60,70],big:[-210,200],tall:[130,-400],divide:[200,130]}[mid]; if(!tgt) return;
  let k=null,bd=1e9; for(const r of rocks){ if(r.k!=='crate') continue; const d=Math.hypot(r.x-(cx+tgt[0]),r.y-(cy+tgt[1])); if(d<bd){ bd=d; k=r; } } if(!k||bd>40) return;
  const mx=mid==='divide'?k.x:2*cx-k.x, my=2*cy-k.y; let m=null; for(const r of rocks){ if(r.k==='crate'&&r!==k&&Math.hypot(r.x-mx,r.y-my)<6) m=r; }
  const id=rollSp(true); k.loot=true; k.lootId=id; if(m){ m.loot=true; m.lootId=id; }
}
