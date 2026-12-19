
/* =================== 수동 조작 (가로 모드 · 멀티터치) =================== */
// 왼쪽: 이동 스틱(떠 있는 스틱) / 오른쪽: 조준·사격 스틱 / 버튼: 구르기 · 장전 · 다이너마이트(누른 채 드래그해 조준)
const COARSE=(()=>{ try{ return matchMedia('(pointer:coarse)').matches||('ontouchstart' in window); }catch(e){ return false; } })();
const CT={touch:COARSE,mv:null,aim:null,dyn:null,ang:-1.57,mouse:{x:0,y:0,seen:false,down:false,id:null},pressed:{},touchRecent:COARSE};
const SR=48, DYN_RANGE=250;
const RL_IDLE=1.4, TAP_T=0.20, TAP_PX=22;
function isAiF(f){ return !!(f&&VS&&!VS.net&&f.id===1); }
function rlMode(f){ if(isAiF(f)) return 'manual'; if(story3()) return 'auto'; if(f&&f.ctl&&f.ctl.rl) return f.ctl.rl; return save.rlMode==='auto'?'auto':'manual'; }
function fireMode(f){ if(isAiF(f)) return 'hold'; if(story3()) return 'auto'; if(f&&f.ctl&&f.ctl.fm) return f.ctl.fm; const m=save.fireMode; return (m==='auto'||m==='aim'||m==='hold')?m:'hold'; }
function setRlMode(v){ save.rlMode=v==='auto'?'auto':'manual'; persist(); }
function setFireMode(v){ save.fireMode=(v==='auto'||v==='aim'||v==='hold')?v:'hold'; persist(); }
function rlLabel(m){ return (m||rlMode())==='auto'?'자동 장전':'수동 장전'; }
function fireLabel(m){ return {auto:'자동 발사',aim:'조준 발사',hold:'누르고 발사'}[m||fireMode()]||'누르고 발사'; }
function rlChips(){ const c=rlMode(); return '<div class="chips">'+[['manual','수동 장전'],['auto','자동 장전']].map(([id,n])=>'<button class="chip'+(c===id?' on':'')+'" data-rl="'+id+'">'+n+'</button>').join('')+'</div>'; }
function fireChips(){ const c=fireMode(); return '<div class="chips">'+[['auto','자동 발사'],['aim','조준 발사'],['hold','누르고 발사']].map(([id,n])=>'<button class="chip'+(c===id?' on':'')+'" data-fm="'+id+'" title="'+({auto:'가까운 보이는 적을 자동 조준·발사',aim:'스틱을 당겨 조준하고 떼면 발사 · 짧게 탭하면 가까운 적',hold:'조준 스틱을 누르고 있는 동안 발사'}[id])+'">'+n+'</button>').join('')+'</div>'; }
function ctlSets(mini){ return '<div class="set"><span>장전'+(mini?'':'<br><span class="mini">자동: 빈 탄창·잠시 안 쏘면 장전 (PERFECT 없음)</span>')+'</span>'+rlChips()+'</div>'+
  '<div class="set"><span>발사'+(mini?'':'<br><span class="mini">자동: 보이는 가까운 적 · 조준: 떼서 발사 (브롤)</span>')+'</span>'+fireChips()+'</div>'; }
function bindCtl(re){ ov.querySelectorAll('[data-rl]').forEach(el=>el.onclick=()=>{ setRlMode(el.dataset.rl); sfx.click(); re(); });
  ov.querySelectorAll('[data-fm]').forEach(el=>el.onclick=()=>{ setFireMode(el.dataset.fm); sfx.click(); re(); }); }
function markShot(h){ if(h) h.shotIdle=0; }
function tickAutoReload(h,magMax,startFn,dt){
  if(!h) return; h.shotIdle=(h.shotIdle||0)+dt;
  if(rlMode(h)!=='auto') return;
  if(h.reload>0||h.roll>0||(h.stun>0)||(h.hp!=null&&h.hp<=0)) return;
  if(h.mag<=0||(h.mag<magMax&&h.shotIdle>=RL_IDLE)) startFn(true);
}
function visibleFoe(h){
  if(!h) return null;
  if(SC==='tm'&&TM) return tmFoe(h);
  if(SC==='vs'&&VS){ const o=(h===VS.p||h.id===0)?VS.a:VS.p; if(!o||o.hp<=0) return null;
    const range=(h.gun&&h.gun.range)||320; if(Math.hypot(o.x-h.x,o.y-h.y)>range*1.02) return null;
    if(typeof vsSeen==='function'&&!vsSeen(o,h)) return null; return o; }
  if(B&&B.enemies){ const st=typeof gunStats==='function'?gunStats():null; const range=(st&&st.range)||300; let best=null,bd=range*range;
    for(const e of B.enemies){ if(typeof targetable==='function'? !targetable(e): (e.dead||e.under)) continue;
      const d=(e.x-h.x)**2+(e.y-(h.y-6))**2; if(d>bd) continue;
      if(AR&&AR.bushes&&AR.bushes.length&&typeof vsSeen==='function'&&bushAt(e)&&!vsSeen(e,h)) continue;
      bd=d; best=e; }
    if(!best&&story3()) return jCrate(h,range*0.85);
    return best; }
  return null;
}
function rawAim(h){
  if(CT.aim){ const dx=CT.aim.x-CT.aim.bx, dy=CT.aim.y-CT.aim.by; if(Math.hypot(dx,dy)>=10) CT.ang=Math.atan2(dy,dx); return {has:true,ang:CT.ang,fire:true,drag:!!CT.aimDrag}; }
  const MW=mouseWorld();
  if(CT.mouse.seen&&!CT.touchRecent){ const ang=Math.atan2(MW.y-(h.y-6),MW.x-h.x); return {has:true,ang,fire:CT.mouse.down&&!CT.dyn,drag:!!CT.aimDrag}; }
  return {has:false,ang:h.aim,fire:false,drag:false};
}
function ctlIntent(h,consume){
  const fm=fireMode(h), raw=rawAim(h), tg=visibleFoe(h);
  CT.lock=tg;
  const pulse=!!CT.shotPulse; const tap=!!CT.shotTap; const pang=CT.shotAng;
  if(consume&&CT.shotPulse){ CT.shotPulse=false; CT.shotTap=false; }
  if(fm==='auto'){
    let ang=h.aim, has=false, fire=false;
    if(tg){ ang=Math.atan2(tg.y-(h.y-6),tg.x-h.x); has=true; fire=true; }
    else if(raw.has){ has=true; ang=raw.ang; }
    if(pulse){ fire=true; if(tap&&tg){ ang=Math.atan2(tg.y-(h.y-6),tg.x-h.x); has=true; } else if(pang!=null){ ang=pang; has=true; } }
    return {has,ang,fire,pulse,tg};
  }
  if(fm==='aim'){
    const aiming=!!CT.aim||(CT.mouse.down&&!CT.touchRecent&&!CT.dyn);
    let ang=h.aim, has=false, fire=false;
    if(aiming&&raw.has){ has=true; ang=raw.ang; }
    if(pulse){ fire=true; if(tap&&tg){ ang=Math.atan2(tg.y-(h.y-6),tg.x-h.x); has=true; }
      else if(pang!=null){ ang=pang; has=true; } }
    return {has,ang,fire,pulse,tg};
  }
  return {has:raw.has,ang:raw.has?raw.ang:h.aim,fire:raw.fire,pulse:false,tg};
}
function ctAim(h){ return ctlIntent(h,false); }
function noteAimDown(){ CT.aimDownAt=gT; CT.aimDrag=false; CT.aimDownX=null; }
function noteAimMove(x,y){ if(CT.aimDownX==null){ CT.aimDownX=x; CT.aimDownY=y; } if(Math.hypot(x-(CT.aimDownX||x),y-(CT.aimDownY||y))>=TAP_PX) CT.aimDrag=true; }
function noteAimUp(ang){
  const fm=fireMode(); if(fm!=='aim'&&fm!=='auto') return;
  const dur=gT-(CT.aimDownAt||gT); const tap=!CT.aimDrag&&dur<TAP_T;
  CT.shotPulse=true; CT.shotTap=tap; CT.shotAng=ang!=null?ang:CT.ang;
}
function inPlay(){ return !paused&&((SC==='boss'&&!!TB&&!TB.over&&TB.h.hp>0&&!ov.classList.contains('show'))||(SC==='wild'&&!!WD&&!WD.dead&&!ov.classList.contains('show'))||(SC==='battle'&&B&&B.over<=0&&!B.ended)||(SC==='vs'&&VS&&VS.phase==='fight')||(SC==='tm'&&TM&&TM.phase==='fight'&&TM.F[TM.my].alive&&!TM.F[TM.my].botCtl)); }
function curHero(){ if(SC==='boss') return TB&&TB.h; if(SC==='wild') return WD&&WD.h; return SC==='tm'&&TM?TM.F[TM.my]:(SC==='vs'?VS.p:(B&&B.hero)); }
function ctBtns(){
  if(story3()){ const c=SC==='boss'?{roll:true,dyn:true}:jCtl(), L=[]; // v15 스토리: 이동 스틱 + 구르기 + 폭탄 (하나씩 나타나요)
    const tw=SC==='wild'&&WD&&(WD.map==='town'||a3Hub()); // v18-10 먼지마을: 폭탄 대신 의뢰 · 가까운 NPC가 있으면 대화
    if(tw){ // 마을: 의뢰가 기본. 구르기·대화는 왼쪽에 쌓아 서로 겹치지 않아요
      L.push({id:'quest',x:W-88,y:H-84,r:46,key:'Q',txt:'의뢰',col:'#ffe34c'});
      const near=(a3Hub()?a3Near():townNear())>=0, needRoll=!!c.roll||!!(a1On()&&a1S().st===3);
      if(needRoll) L.push({id:'roll',x:W-200,y:H-72,r:34,key:'Space',txt:'구르기',col:'#bfe4ff'});
      if(near) L.push({id:'talk',x:W-200,y:needRoll?H-168:H-72,r:34,key:'E',txt:'대화',col:'#fff4dc'});
      return L; }
    if(c.roll) L.push({id:'roll',x:W-88,y:H-84,r:42,key:'Space',txt:'구르기',col:'#bfe4ff'});
    if(c.dyn) L.push({id:'dyn',x:W-196,y:H-56,r:33,key:'Q',txt:jYeoni()?'포승줄':'폭탄',col:jYeoni()?'#ead9b0':'#ffc9a0'});
    return L; }
  return [
  {id:'roll',x:W-200,y:H-56,r:29,key:'Space',txt:'구르기',col:'#bfe4ff'},
  {id:'rl',x:W-172,y:H-136,r:28,key:'R',txt:'장전',col:'#ffe38a'},
  {id:'dyn',x:W-86,y:H-190,r:31,key:'Q',txt:'폭탄',col:'#ffc9a0'},
  {id:'punch',x:W-264,y:H-106,r:26,key:'F',txt:'주먹',col:'#ffd6a8'}].concat(SC==='tm'&&TM&&TM.x&&TM.x.sk?[tvBtn()]:[]); }
function hitBtn(x,y){ for(const b of ctBtns()) if(Math.hypot(x-b.x,y-b.y)<=b.r+7) return b; return null; }
function actRoll(){ if(SC==='boss'){ if(TB) tbRoll(); return; } if(SC==='wild'){ wRoll(); return; } if(SC==='tm'){ tmPress('roll'); return; } if(netPress('roll')) return; if(SC==='battle') doRoll(); else if(SC==='vs'){ const m=ctMove(); if(Math.hypot(m.x,m.y)>0.1) vsRoll(VS.p,m.x,m.y); else vsRoll(VS.p); } }
function actReload(){ if(SC==='boss') return; if(SC==='tm'){ tmPress('reload'); return; } if(netPress('reload')) return; if(SC==='battle') startReload(); else if(SC==='vs') vsReload(VS.p); }
function actDyn(x,y){ if(SC==='boss'){ if(TB) tbDyn(x,y); return; } if(SC==='wild'){ wDyn(x,y); return; } if(SC==='tm'){ tmPress('dyn',x,y); return; } if(netPress('dyn',x,y)) return; if(SC==='battle') doDyn(x,y); else if(SC==='vs') vsDyn(VS.p,x,y); }
function stickVec(s){ const dx=s.x-s.bx, dy=s.y-s.by, l=Math.hypot(dx,dy); if(l<6) return {x:0,y:0,m:0,l}; const m=Math.min(1,(l-6)/(SR-6)); return {x:dx/l*m,y:dy/l*m,m,l}; }
function ctMove(){
  let x=0,y=0; if(keys.ArrowLeft||keys.a||keys.A)x--; if(keys.ArrowRight||keys.d||keys.D)x++; if(keys.ArrowUp||keys.w||keys.W)y--; if(keys.ArrowDown||keys.s||keys.S)y++;
  if(x||y){ const l=Math.hypot(x,y); return {x:x/l,y:y/l}; }
  if(CT.mv){ const v=stickVec(CT.mv); return {x:v.x,y:v.y}; }
  return {x:0,y:0};
}
function dynTarget(h){ const t=dynTarget0(h); if(t&&SC!=='wild'&&SC!=='boss') t.y=Math.max((AR.by0||TOP)+8,Math.min((AR.by1||H-8)-2,t.y)); return t; }
function dynTarget0(h){
  const d=CT.dyn; if(!d) return null;
  if(d.src==='btn'){ const dx=d.x-d.cx, dy=d.y-d.cy, l=Math.hypot(dx,dy);
    if(l<=16&&story3()) return jDynAuto(h);
    if(l>16){ const a=Math.atan2(dy,dx), r=clamp(60+(l-16)*2.6,60,DYN_RANGE*(h.dynR||1)); return {x:h.x+Math.cos(a)*r,y:h.y+Math.sin(a)*r}; }
    return {x:h.x+Math.cos(h.aim)*170,y:h.y+Math.sin(h.aim)*170}; }
  if(story3()&&d.src==='key') return jDynAuto(h);
  if(!CT.mouse.seen) return {x:h.x+Math.cos(h.aim)*170,y:h.y+Math.sin(h.aim)*170};
  const MW=mouseWorld();
  const dx=MW.x-h.x, dy=MW.y-h.y, l=Math.hypot(dx,dy)||1, r=Math.min(l,DYN_RANGE*(h.dynR||1)); return {x:h.x+dx/l*r,y:h.y+dy/l*r};
}
function throwDyn(){ const h=curHero(); if(!h||!CT.dyn) return; const t=dynTarget(h); CT.dyn=null; if(t&&inPlay()) actDyn(t.x,t.y); }
function ctDown(id,x,y,type,btn){
  if(!inPlay()) return false;
  if(typeof onbHit==='function'&&(()=>{ const tc=hudFrom(W/2,0,x,y); return onbHit(tc.x,tc.y); })()){ if(type!=='mouse'){ CT.touch=true; CT.touchRecent=true; } return true; }
  { const tl=hudTLP(x,y); if((typeof gQsHit==='function'&&gQsHit(tl.x,tl.y))||uiGunHit(hudBRP(x,y).x,hudBRP(x,y).y)){ /* 우하 '총 바꾸기' 버튼은 우하 기준 */ if(type!=='mouse'){ CT.touch=true; CT.touchRecent=true; } else { CT.mouse.seen=true; CT.touchRecent=false; } gQsCycle(); return true; } }
  const BR=hudBRP(x,y), MV=hudMvP(x,y);
  if(type==='mouse'){ CT.mouse.x=x; CT.mouse.y=y; CT.mouse.seen=true; CT.touchRecent=false;
    if(btn===2){ if(!CT.dyn) CT.dyn={id,src:'mouse'}; return true; }
    const b=hitBtn(BR.x,BR.y); if(b){ pressBtn(b,id,BR.x,BR.y); return true; }
    if(story3()){ if(!CT.mv) CT.mv={id,bx:MV.x,by:MV.y,x:MV.x,y:MV.y}; return true; }
    CT.mouse.down=true; CT.mouse.id=id; noteAimDown(); noteAimMove(x,y); return true; }
  CT.touch=true; CT.touchRecent=true;
  const b=hitBtn(BR.x,BR.y); if(b){ pressBtn(b,id,BR.x,BR.y); return true; }
  if(story3()){ if(!CT.mv) CT.mv={id,bx:MV.x,by:MV.y,x:MV.x,y:MV.y}; return true; }
  if(x<W*0.4){ if(!CT.mv) CT.mv={id,bx:MV.x,by:MV.y,x:MV.x,y:MV.y}; }
  else if(!CT.aim){ CT.aim={id,bx:MV.x,by:MV.y,x:MV.x,y:MV.y}; noteAimDown(); noteAimMove(x,y); }
  return true;
}
function pressBtn(b,id,x,y){ CT.pressed[b.id]=id; if(b.id==='roll') actRoll(); else if(b.id==='rl') actReload(); else if(b.id==='punch') actPunch(); else if(b.id==='sk'){ if(SC==='tm') tmPress('sk'); } else if(b.id==='quest'){ if(a3Hub()) a3QuestOv(); else townQuestOv(); } else if(b.id==='talk'){ if(a3Hub()) a3TalkNear(); else { const i=townNear(); if(i>=0) townTalkOv(i); } } else if(b.id==='dyn'&&!CT.dyn) CT.dyn={id,src:'btn',cx:b.x,cy:b.y,x:(typeof HUD_ON==='function'&&HUD_ON())?b.x:x,y:(typeof HUD_ON==='function'&&HUD_ON())?b.y:y,p0:(typeof HUD_ON==='function'&&HUD_ON())?{x,y}:null}; }
// v18-16: 넓은 화면에서 폭탄 버튼을 '누른 자리'를 기준으로 끌기를 재요 (누를 때와 움직일 때의 좌표 기준이 달라도 탭이면 자동 조준)
function hudDynDrag(d,BR){ if(d&&d.p0){ return {x:d.cx+BR.x-d.p0.x, y:d.cy+BR.y-d.p0.y}; } return BR; }
function ctMoveEv(id,x,y,type){ const MV=hudMvP(x,y), BR=hudBRP(x,y);
  if(type==='mouse'){ CT.mouse.x=x; CT.mouse.y=y; CT.mouse.seen=true; CT.touchRecent=false; if(CT.mouse.down) noteAimMove(x,y); }
  if(CT.mv&&CT.mv.id===id){ CT.mv.x=MV.x; CT.mv.y=MV.y; const dx=MV.x-CT.mv.bx, dy=MV.y-CT.mv.by, l=Math.hypot(dx,dy); if(l>SR*1.5){ CT.mv.bx+=dx/l*(l-SR*1.5); CT.mv.by+=dy/l*(l-SR*1.5); } }
  if(CT.aim&&CT.aim.id===id){ CT.aim.x=MV.x; CT.aim.y=MV.y; noteAimMove(MV.x,MV.y); const dx=MV.x-CT.aim.bx, dy=MV.y-CT.aim.by, l=Math.hypot(dx,dy); if(l>SR*1.8){ CT.aim.bx+=dx/l*(l-SR*1.8); CT.aim.by+=dy/l*(l-SR*1.8); } }
  if(CT.dyn&&CT.dyn.id===id&&CT.dyn.src==='btn'){ const q=hudDynDrag(CT.dyn,BR); CT.dyn.x=q.x; CT.dyn.y=q.y; }
}
function releaseAim(from,id){
  let ang=CT.ang;
  if(from==='stick'&&CT.aim){ const dx=CT.aim.x-CT.aim.bx, dy=CT.aim.y-CT.aim.by; if(Math.hypot(dx,dy)>=10) ang=Math.atan2(dy,dx); }
  const MW=mouseWorld();
  if(from==='mouse'){ const h=curHero(); if(h&&CT.mouse.seen) ang=Math.atan2(MW.y-(h.y-6),MW.x-h.x); }
  noteAimUp(ang);
}
function ctUp(id){
  for(const k of Object.keys(CT.pressed)) if(CT.pressed[k]===id) delete CT.pressed[k];
  if(CT.mv&&CT.mv.id===id) CT.mv=null;
  if(CT.aim&&CT.aim.id===id){ releaseAim('stick',id); CT.aim=null; }
  if(CT.dyn&&CT.dyn.id===id) throwDyn();
  if(CT.mouse.id===id){ if(CT.mouse.down) releaseAim('mouse',id); CT.mouse.down=false; CT.mouse.id=null; }
}
function ctReset(){ CT.mv=null; CT.aim=null; CT.dyn=null; CT.pressed={}; CT.mouse.down=false; CT.mouse.id=null; CT.shotPulse=false; CT.shotTap=false; CT.lock=null; CT.aimDrag=false; }

/* ---- 그리기: 조준선 / 다이너마이트 포물선 / 스틱 / 버튼 ---- */
function drawLock(tg){
  if(!tg) return; const pu=0.5+0.5*Math.sin(gT*10); ctx.save(); ctx.translate(tg.x,tg.y-6);
  ctx.strokeStyle='rgba(255,220,60,'+(0.85+0.15*pu)+')'; ctx.lineWidth=3; ctx.lineCap='round';
  const r=22+pu*2; for(const [sx,sy] of[[-1,-1],[1,-1],[-1,1],[1,1]]){ ctx.beginPath(); ctx.moveTo(sx*(r-7),sy*r); ctx.lineTo(sx*r,sy*r); ctx.lineTo(sx*r,sy*(r-7)); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0,0,5,0,6.28); ctx.strokeStyle='rgba(255,240,160,.95)'; ctx.lineWidth=2; ctx.stroke();
  ctx.restore();
}
function drawAimCone(h,ang,range){
  const ox=h.x+Math.cos(ang)*22, oy=h.y-6+Math.sin(ang)*22, len=Math.min(range||260,300);
  const half=0.13; ctx.save(); ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+Math.cos(ang-half)*len,oy+Math.sin(ang-half)*len); ctx.arc(ox,oy,len,ang-half,ang+half); ctx.closePath();
  const g=ctx.createLinearGradient(ox,oy,ox+Math.cos(ang)*len,oy+Math.sin(ang)*len); g.addColorStop(0,'rgba(255,230,90,.42)'); g.addColorStop(0.55,'rgba(255,230,90,.12)'); g.addColorStop(1,'rgba(255,230,90,0)');
  ctx.fillStyle=g; ctx.fill();
  ctx.strokeStyle='rgba(255,236,140,.7)'; ctx.lineWidth=1.6; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+Math.cos(ang-half)*len,oy+Math.sin(ang-half)*len); ctx.moveTo(ox,oy); ctx.lineTo(ox+Math.cos(ang+half)*len,oy+Math.sin(ang+half)*len); ctx.stroke();
  ctx.strokeStyle='rgba(255,255,230,.95)'; ctx.lineWidth=3; ctx.setLineDash([5,7]); ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+Math.cos(ang)*len,oy+Math.sin(ang)*len); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(ox+Math.cos(ang)*len,oy+Math.sin(ang)*len,6,0,6.28); ctx.fillStyle='rgba(255,230,90,.9)'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke();
  ctx.restore();
}
function drawAimLine(h,range){
  const fm=fireMode(h), a=ctlIntent(h,false);
  if(fm==='auto'&&a.tg) drawLock(a.tg);
  const aiming=!!CT.aim||(CT.mouse.down&&!CT.touchRecent&&!CT.dyn);
  if(fm==='aim'&&aiming&&a.has){ h.aim=a.ang; drawAimCone(h,a.ang,range); }
  else if(fm==='auto'&&a.tg){ const ang=a.ang, ox=h.x+Math.cos(ang)*22, oy=h.y-6+Math.sin(ang)*22, tx=a.tg.x, ty=a.tg.y-6;
    ctx.save(); ctx.strokeStyle='rgba(255,220,80,.55)'; ctx.lineWidth=2; ctx.setLineDash([3,6]); ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(tx,ty); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
  else if(fm!=='aim'&&a.has){ const ang=h.aim, ox=h.x+Math.cos(ang)*22, oy=h.y-6+Math.sin(ang)*22, len=Math.min(range||260,280);
    ctx.save(); ctx.lineCap='round'; const g=ctx.createLinearGradient(ox,oy,ox+Math.cos(ang)*len,oy+Math.sin(ang)*len); g.addColorStop(0,'rgba(255,255,255,.55)'); g.addColorStop(1,'rgba(255,255,255,0)');
    ctx.strokeStyle=g; ctx.lineWidth=2.4; ctx.setLineDash([2,8]); ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+Math.cos(ang)*len,oy+Math.sin(ang)*len); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
  const MW=mouseWorld();
  if(!CT.touchRecent&&CT.mouse.seen&&(fm!=='auto'||aiming)){ const mx=MW.x,my=MW.y; ctx.save(); ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.arc(mx,my,9,0,6.28); ctx.moveTo(mx-15,my); ctx.lineTo(mx-5,my); ctx.moveTo(mx+5,my); ctx.lineTo(mx+15,my); ctx.moveTo(mx,my-15); ctx.lineTo(mx,my-5); ctx.moveTo(mx,my+5); ctx.lineTo(mx,my+15); ctx.stroke(); ctx.strokeStyle=INK; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(mx,my,10.5,0,6.28); ctx.stroke(); ctx.restore(); }
}
function drawDynPreview(h,cd){
  if(!CT.dyn) return; const t=dynTarget(h); if(!t) return; const ready=!(cd>0), x0=h.x, y0=h.y-8;
  ctx.save(); const pulse=0.5+0.5*Math.sin(gT*14);
  ctx.setLineDash([]); for(let i=1;i<=18;i++){ const f=i/18, x=x0+(t.x-x0)*f, y=y0+(t.y-y0)*f-Math.sin(f*Math.PI)*50; ctx.beginPath(); ctx.arc(x,y,i%2?2.6:3.6,0,6.28); ctx.fillStyle=ready?'rgba(255,240,170,'+(0.35+0.5*f)+')':'rgba(220,220,220,.5)'; ctx.fill(); if(i%2===0){ ctx.lineWidth=1.2; ctx.strokeStyle='rgba(60,40,40,.6)'; ctx.stroke(); } }
  // 착탄 표시
  ctx.beginPath(); ctx.ellipse(t.x,t.y,66,66*0.78,0,0,6.28); ctx.fillStyle=ready?'rgba(255,120,50,'+(0.16+0.1*pulse)+')':'rgba(180,180,180,.18)'; ctx.fill();
  ctx.setLineDash([7,6]); ctx.lineDashOffset=-gT*20; ctx.lineWidth=3; ctx.strokeStyle=ready?'rgba(255,100,40,.95)':'rgba(190,190,190,.8)'; ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(t.x,t.y,5,0,6.28); outlineFill(ready?'#ffe34c':'#ddd',2);
  if(!ready) T('준비 중 '+cd.toFixed(1)+'s',t.x,t.y-70*0.78-10,12,'#fff','center',3.5);
  ctx.restore();
}
function drawStick(s,gx,gy,label){
  const act=!!s, bx=act?s.bx:gx, by=act?s.by:gy; ctx.save(); ctx.globalAlpha=act?0.96:0.62;
  ctx.beginPath(); ctx.arc(bx,by+3,SR+6,0,6.28); ctx.fillStyle='rgba(40,24,12,.18)'; ctx.fill();
  ctx.beginPath(); ctx.arc(bx,by,SR+6,0,6.28); ctx.fillStyle='rgba(255,246,220,.3)'; ctx.fill(); ctx.lineWidth=3.6; ctx.strokeStyle='rgba(59,42,42,.8)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(bx,by,SR,0,6.28); ctx.lineWidth=2; ctx.strokeStyle='rgba(255,246,220,.7)'; ctx.stroke();
  let kx=bx, ky=by; if(act){ const dx=s.x-bx, dy=s.y-by, l=Math.hypot(dx,dy)||1, m=Math.min(l,SR); kx=bx+dx/l*m; ky=by+dy/l*m; }
  ctx.beginPath(); ctx.arc(kx,ky+3,23,0,6.28); ctx.fillStyle=UI_LIP; ctx.fill(); ctx.lineWidth=3.4; ctx.strokeStyle=INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(kx,ky,23,0,6.28); const g=ctx.createRadialGradient(kx-7,ky-9,3,kx,ky,25); g.addColorStop(0,'#fffaf0'); g.addColorStop(1,act?'#f0c878':'#eadbb4'); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=3.4; ctx.strokeStyle=INK; ctx.stroke();
  if(!act&&label) T(label,bx,by+SR+18,12,'#fff7d0','center',3.6);
  ctx.restore();
}
function ctInfo(){
  if(SC==='boss'&&TB){ const h=TB.h; return {rollP:h.rollCd/0.9,dynP:h.dynCd/4.5,punchP:0,mag:h.mag,magMax:6,reloading:h.reload>0}; }
  if(SC==='wild'&&WD){ const h=WD.h; return {rollP:h.rollCd/0.9,dynP:h.dynCd/4.5,punchP:0,mag:h.mag,magMax:6,reloading:h.reload>0}; }
  if((SC==='vs'&&VS)||(SC==='tm'&&TM)){ const p=curHero(); return {rollP:p.rollCd/p.rollCdMax, dynP:p.dynCd/p.dynMax, punchP:p.punchCd/PUNCH.cd, mag:p.mag, magMax:p.gun.mag, reloading:p.reload>0}; }
  if(B){ const h=B.hero; return {rollP:h.rollCd/rollCd(), dynP:h.dynCd/dynCd(), punchP:(h.punchCd||0)/(PUNCH.cd*0.9), mag:h.mag, magMax:gunStats().mag, reloading:h.reload>0}; }
  return {rollP:0,dynP:0,mag:0,magMax:0,reloading:false};
}
function drawControls(){
  const inf=ctInfo(), touch=CT.touch;
  const s3=story3();
  if(s3){ if(touch||CT.mv||COARSE) hudBL(()=>drawStick(CT.mv,112,H-88,'이동')); }
  else if(touch){ const lab=fireMode()==='auto'?'탭 사격':(fireMode()==='aim'?'조준 · 떼서 발사':'조준 · 사격'); hudBL(()=>drawStick(CT.mv,112,H-88,'이동')); hudBR(()=>drawStick(CT.aim,W-98,H-92,lab)); }
  const HB=hudPush(W,H);
  for(const b of ctBtns()){
    const down=CT.pressed[b.id]!=null||(b.id==='dyn'&&CT.dyn), cdp=b.id==='roll'?inf.rollP:(b.id==='dyn'?inf.dynP:(b.id==='punch'?inf.punchP:0));
    const RV=SC==='wild'?WD:B, rv=s3&&RV&&RV.jRev&&RV.jRev[b.id]!=null?RV.t-RV.jRev[b.id]:99;
    if(rv<6){ const pu=0.5+0.5*Math.sin(gT*8); ctx.save(); ctx.beginPath(); ctx.arc(b.x,b.y,b.r+8+pu*6,0,6.28); ctx.lineWidth=4; ctx.strokeStyle='rgba(255,230,80,'+(0.5+0.5*pu)+')'; ctx.stroke(); ctx.restore();
      const ax=b.x-b.r-30-pu*8; ctx.save(); ctx.translate(ax,b.y-b.r-8); ctx.rotate(0.7); ctx.beginPath(); ctx.moveTo(18,0); ctx.lineTo(0,-10); ctx.lineTo(0,-4); ctx.lineTo(-14,-4); ctx.lineTo(-14,4); ctx.lineTo(0,4); ctx.lineTo(0,10); ctx.closePath(); outlineFill('#ffe34c',2.4); ctx.restore(); }
    const pop=rv<0.45?1+0.6*Math.sin(rv/0.45*Math.PI):1;
    let extra=null;
    if(b.id==='rl'){ const empty=inf.mag<=0; extra=()=>{ const pu=0.5+0.5*Math.sin(gT*12); if(empty&&!inf.reloading){ ctx.beginPath(); ctx.arc(0,0,b.r+4+pu*3,0,6.28); ctx.lineWidth=3; ctx.strokeStyle='rgba(255,170,60,'+(0.6+0.4*pu)+')'; ctx.stroke(); }
      T(inf.reloading?'…':String(inf.mag),0,b.r*0.28,inf.reloading?16:17,empty&&!inf.reloading?'#c0601a':INK,'center',0); }; }
    uiBtn(Object.assign({},b,{txt:b.id==='rl'?'':b.txt}),{down,cd:cdp,pop,alpha:down?1:(touch?0.86:0.9),touch,extra});
  }
  { const g=uiGunBtn(); if(g) uiBtn(g,{down:CT.pressed.gun!=null,cd:typeof _qsCd!=='undefined'?_qsCd/QS_CD:0,alpha:touch?0.86:0.9,touch:true}); }
  hudPop(HB);
  hudTL(()=>{ if(typeof gQsDraw==='function') gQsDraw(); });
}
