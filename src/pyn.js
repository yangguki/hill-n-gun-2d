
/* =================== v18-6: 군관 연이 — 스토리 주인공으로 고를 수 있어요 ===================
   · CHARS / CH_LIST 에는 넣지 않음 → 대전 · 친구 대전 · 3대3 · 온라인에는 안 나와요 (chOk 가 'yeoni' 를 거절)
   · 해금: w.jo.comp (구미호를 잡은 뒤) · 선택 저장: save.sy==='yeoni' · 판초가 기본 주인공
   · 키트(스토리 황야/수배 전투): 편전(빠르고 좁게, 피해 -16%) · 회피 걸음(짧고 잦은 구르기) · 포승줄(폭탄 자리, 묶기 + 묶인 적 +20% 피해) */
const YN_ROOT=2.6, YN_SLOW=2.0, YN_AMP=1.2, YN_R=84;
function yeoniUnlocked(){ return !!(save.w&&save.w.jo&&save.w.jo.comp); }
function jYeoni(){ return save.sy==='yeoni'&&yeoniUnlocked()&&jOn(); }
function yeoniSet(on){ if(on&&!yeoniUnlocked()) return false; save.sy=on?'yeoni':''; persist(); return true; }
// 황야: 편전 = 판초의 총보다 빠르고 좁게, 한 발은 약하게 (전체 힘은 비슷)
function yeoniG(G){ return Object.assign({},G,{rate:(G.rate||3)*1.25,dmg:(G.dmg||10)*0.84,spread:(G.spread||0.03)*0.55,range:Math.min(G.range||320,440)*0.95,spd:Math.min((G.spd||540)*1.12,820),ar:1}); }
// 황야: 포승줄 던지기 / 닿으면 묶기
function yeoniWThrow(x,y){ const D=WD, h=D.h; h.dynCd=5.2*(1-gStats().bcd/100); D.dyn.push({x0:h.x,y0:h.y-10,x,y,t:0,d:0.45,rope:1}); sfx.throw(); onbOnDyn(); }
function yeoniWSnare(q){ const D=WD; let n=0; sfx.zone&&sfx.zone();
  for(const e of D.en){ if(e.dead||e.under) continue; if(Math.hypot(e.x-q.x,e.y-q.y)<YN_R+(e.boss?e.r*0.5:0)){ e.snare=(e.boss||e.jbo)?YN_SLOW:YN_ROOT; e.snMax=e.snare; e.agg=true; n++; } }
  D.fx.push({k:'rope',x:q.x,y:q.y,t:0,n}); WD.ynSnared=(WD.ynSnared|0)+n; }
function yeoniBSnare(x,y){ let n=0; sfx.zone&&sfx.zone();
  for(const e of B.enemies){ if(e.dead||e.under) continue; if(Math.hypot(e.x-x,e.y-y)<YN_R+e.r*0.5){ e.snU=B.t+(e.boss?YN_SLOW:YN_ROOT); e.snMax=e.boss?YN_SLOW:YN_ROOT; if(!e.boss){ e.stun=Math.max(e.stun||0,YN_ROOT); e.kx=0; e.ky=0; } n++; } }
  B.parts.push({k:'ring',x,y,vx:0,vy:0,life:0.5,max:0.5,c:'#d9c6a0',s:YN_R,rot:0,vr:0,g:0}); B.ynSnared=(B.ynSnared|0)+n; }
/* ---- 그리기: 포승줄 올가미 · 날아가는 줄 · 화살 · 효과 ---- */
function yeoniDrawRope(e,rem,t){ const mx=e.snMax||YN_ROOT, f=Math.max(0,Math.min(1,rem/mx)); const r=(e.r||14)+7, cy=e.y+(e.r||14)*0.55; ctx.save(); ctx.translate(e.x,cy); ctx.scale(1,0.46);
  if(rem<0.6&&Math.floor(t*14)%2) ctx.globalAlpha=0.5;
  ctx.beginPath(); ctx.arc(0,0,r,0,6.2832); ctx.lineWidth=7; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=4; ctx.strokeStyle='#d9c6a0'; ctx.stroke();
  ctx.setLineDash([5,5]); ctx.lineDashOffset=-t*8; ctx.lineWidth=3.6; ctx.strokeStyle='#9a7a4a'; ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(0,0,r,-1.5708,-1.5708+6.2832*f); ctx.lineWidth=1.8; ctx.strokeStyle='#8fdcff'; ctx.stroke();
  ctx.beginPath(); ctx.arc(r,0,3.6,0,6.28); ctx.fillStyle='#e8c88a'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore(); }
function yeoniDrawRopeFly(x,y,x0,y0,f){ ctx.save(); ctx.beginPath(); ctx.moveTo(x0,y0); ctx.quadraticCurveTo((x0+x)/2,Math.min(y0,y)-26,x,y); ctx.lineWidth=4.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=2.4; ctx.strokeStyle='#d9c6a0'; ctx.stroke();
  ctx.translate(x,y); ctx.beginPath(); ctx.ellipse(0,0,8,5.5,f*9,0,6.28); ctx.lineWidth=3.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=1.8; ctx.strokeStyle='#e8c88a'; ctx.stroke(); ctx.restore(); }
function yeoniDrawArrow(x,y,vx,vy){ const a=Math.atan2(vy,vx); ctx.save(); ctx.translate(x,y); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(-16,0); ctx.lineTo(5,0); ctx.lineWidth=4.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=2; ctx.strokeStyle='#f4ecd0'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10,0); ctx.lineTo(3,-4); ctx.lineTo(3,4); ctx.closePath(); outlineFill('#8fdcff',1.8);
  ctx.beginPath(); ctx.moveTo(-16,0); ctx.lineTo(-20,-4); ctx.moveTo(-16,0); ctx.lineTo(-20,4); ctx.moveTo(-12,0); ctx.lineTo(-16,-3.6); ctx.moveTo(-12,0); ctx.lineTo(-16,3.6); ctx.lineWidth=2; ctx.strokeStyle='#8fdcff'; ctx.stroke(); ctx.restore(); }
function yeoniDrawSnareFx(x,y,q,n){ ctx.save(); ctx.globalAlpha=Math.max(0,1-q); ctx.translate(x,y); ctx.scale(1,0.5); ctx.beginPath(); ctx.arc(0,0,YN_R*(0.35+q*0.65),0,6.28); ctx.lineWidth=5; ctx.strokeStyle='#d9c6a0'; ctx.stroke(); ctx.lineWidth=2; ctx.strokeStyle='#8fdcff'; ctx.stroke(); ctx.restore(); if(q<0.7) T(n?'묶었다!':'',x,y-20-q*18,13,'#fff7c0','center',3); }
Object.assign(window.__w,{yeoniWThrow,yeoniWSnare,yeoniBSnare,jYeoni,yeoniUnlocked,yeoniSet,yeoniG,YN_ROOT,YN_SLOW,YN_AMP,YN_R});
// 시험 시작: 연이를 해금하고(저장) 주인공으로 골라 황야에서 시작 — 「연이 시험」
function yeoniDevStart(){ jInit(); const j=save.j; if(!j.started){ j.started=true; j.onb={skip:1}; } wInitSave(); const w=save.w; w.jo.comp=1; w.jo.met=1; save.sy='yeoni'; j.ctl.roll=true; j.ctl.dyn=true; wNear0=null; persist();
  toWild({banner:'연이 시험',sub:'편전 · 회피 걸음 · 포승줄 (연이가 해금됐어요)'}); }
Object.assign(window.__w,{yeoniDevStart});
