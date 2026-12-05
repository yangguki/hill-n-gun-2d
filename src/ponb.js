/* =================== v17-4: 초반 5분 '쉽고 재미있게' 안내 (스토리 · 넓은 황야 · 판초 · 3버튼) ===================
   설계서 3절: ① 약한 무리를 바로 쓰러뜨리기 ② 예고된 총알을 구르기로 피하기 ③ 더 좋은 총 보증 + 눈에 보이는 공격력 상승
   ④ 폭탄 첫 사용 안내 + 큰 한 방. 힌트는 단계마다 한 번만 · 넘기기 가능 · 대전/네트워크와 무관 (저장: save.j.onb).
   단계 흐름: k(무리) → d(구르기) → g(총 상자) → s(폭탄) → 끝 */
const ONB_GR=2;            // 보증 총 등급 (0일반 1고급 2희귀 · 빨간 등급 없음). 설계서 기본은 1(고급)
const ONB_TIME=240;        // 이 시간(초)이 지나면 안내가 자연 무리 생기기를 더 막지 않아요
function onbInit(){ const j=save&&save.j; if(!j||(j.onb!=null)) return;
  const old=(j.ctl&&(j.ctl.roll||j.ctl.dyn))||(typeof wCaughtN==='function'&&wCaughtN()>0)||j.xp>0||(j.side&&Object.keys(j.side).length>0);
  j.onb=old?{skip:1}:{k:0,d:0,g:0,s:0}; persist(); }
function onbOn(){ return SC==='wild'&&!!WD&&!WD.cv&&WD.map==='wild'&&!WD.dead&&!!save.j&&!!save.j.onb&&!save.j.onb.skip&&!save.j.onb.all&&jOn(); }
function onbPending(){ const o=save&&save.j&&save.j.onb; return !!(o&&!o.skip&&!o.all&&!o.noHint&&SC==='wild'&&WD&&!WD.cv); }
function onbHold(){ return onbOn()&&!!WD.ob&&WD.ob.t<ONB_TIME; }
function onbStage(){ const o=save.j.onb; return !o.k?'k':!o.d?'d':!o.g?'g':!o.s?'s':''; }
function onbHintsOff(){ const o=save.j&&save.j.onb; if(o){ o.noHint=1; persist(); } }
function onbDps(g){ const m=g.mag||6, n=g.pellets||1; return (g.dmg||10)*(1+0.03*(jLv()-1))*n*m/(m/(g.rate||3)+(g.reload||1.3)); }
function onbFoe(x,y,o){ const M=WMAPS.wild; x=clamp(x,60,M.w-60); y=clamp(y,60,M.h-60);
  const e={g:-2,x,y,hx:x,hy:y,hp:o.hp,max:o.hp,r:o.lead?16:13,col:W_EC[0],reg:0,lead:!!o.lead,star:false,spd:o.spd,fire:9,agg:true,hit:0,face:-1,wt:0,wx:x,wy:y,ph:o.ph||0,ob:o.ob};
  WD.en.push(e); WD.fx.push({k:'poof',x,y,t:0}); return e; }
function onbDir(){ const M=WMAPS.wild; return WD.h.x<M.w*0.5?1:-1; }
function onbDone(st,delay){ const o=save.j.onb, R=WD.ob; o[st]=1; R.hint=null; R.next=R.t+(delay||1); R.sp=false; if(onbStage()==='') o.all=1; persist(); if(window.__onbLog) window.__onbLog.push(['done',st]); }
function onbStep(dt){
  if(!onbOn()) return; const D=WD, h=D.h, o=save.j.onb, R=D.ob||(D.ob={t:0,next:2.2,fx:[],marks:[],n:{},atks:0,dodged:0,rolled:false,sp:false,chest:null,up:null,pay:null,flash:0}); R.t+=dt;
  for(const f of R.fx) f.t+=dt; R.fx=R.fx.filter(f=>f.t<(f.life||1)); if(R.up) R.up.t+=dt; if(R.pay) R.pay.t+=dt; R.flash=Math.max(0,R.flash-dt*2.2);
  const st=onbStage(); if(!st) return;
  if(h.roll>0&&R.marks.length&&!R.rolled){ R.rolled=true; jToast('구르는 동안은 무적이에요!'); }
  // ① 약한 무리 3마리 — 바로 쏘고 쓰러뜨려요
  if(st==='k'){
    if(!R.sp&&R.t>=R.next){ R.sp=true; R.t0=R.t; const dir=onbDir(); for(let k=0;k<3;k++) onbFoe(h.x+dir*(300+k*26),h.y+(k-1)*70,{hp:14,spd:46,ph:k,ob:'k'}); if(window.__onbLog) window.__onbLog.push(['spawn','k']); }
    if(R.sp){ for(const e of D.en) if(e.ob==='k'&&!e.dead) e.fire=9;
      const left=D.en.filter(e=>e.ob==='k'&&!e.dead).length;
      if(!left){ jToast('좋아요! 총은 알아서 쏴요 · 코인을 모아요'); onbDone('k',1.6); }
      else if(R.t-R.t0>50){ for(const e of D.en) if(e.ob==='k') e.dead=true; onbDone('k',1); } }
    return; }
  // ② 예고된 총알 — 바닥 노란 원이 뜨고, 총알이 천천히 날아와요. 굴러서 피해요
  if(st==='d'){
    if(!R.sp&&R.t>=R.next){ R.sp=true; R.t0=R.t; R.atk=R.t+1.0; const dir=onbDir(); R.foe=onbFoe(h.x+dir*290,h.y-30,{hp:220,spd:34,lead:true,ob:'d'}); if(window.__onbLog) window.__onbLog.push(['spawn','d']); }
    if(R.sp){ const e=R.foe; if(!e||e.dead){ if(!R.atks) { onbDone('d',1); } else onbDone('d',1.2); return; }
      e.fire=9; const d=Math.hypot(e.x-h.x,e.y-h.y);
      if(R.t>=R.atk&&d<420&&!R.marks.length){ R.atk=R.t+2.3; R.atks++; const x=h.x, y=h.y, dd=Math.hypot(x-e.x,y-(e.y-8)), sp=clamp(dd/0.95,150,420), a=Math.atan2(y-(e.y-8),x-e.x);
        R.marks.push({x,y,t:0,d:0.95,hp0:h.hp}); D.esh.push({x:e.x,y:e.y-8,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:0.95+0.3,ob:1}); sfx.warn&&sfx.warn(); if(R.atks===1) wReveal('roll'); if(window.__onbLog) window.__onbLog.push(['tele',R.atks]); }
      for(const m of R.marks){ m.t+=dt; if(m.t>=m.d&&!m.done){ m.done=true; const dist=Math.hypot(h.x-m.x,h.y-m.y), ok=h.hp>=m.hp0&&(dist>30||h.roll>0||R.rolled);
          if(ok){ R.dodged++; D.fx.push({k:'crit',x:h.x,y:h.y-30,t:0}); jToast(R.rolled?'구르기 성공! 구르는 동안은 무적이에요 ✦':'피했어요! 노란 원이 뜨면 움직여요 ✦'); if(window.__onbLog) window.__onbLog.push(['dodge']); }
          else { R.fails=(R.fails|0)+1; jToast('괜찮아요! 노란 원이 보이면 구르기 버튼!'); } } }
      R.marks=R.marks.filter(m=>!m.done||m.t<m.d+0.35);
      if(R.dodged>=1||(R.fails|0)>=2||R.atks>=3&&R.marks.every(m=>m.done)||R.t-R.t0>45){ if(e){ e.ob=null; e.hp=Math.min(e.hp,46); e.max=Math.max(e.hp,46); e.fire=1.4; } R.marks=[]; onbDone('d',1.4); } }
    return; }
  // ③ 더 좋은 총 — 반짝이는 상자 → 바로 장착 → 공격력 상승을 보여줘요
  if(st==='g'){
    if(!R.sp&&R.t>=R.next){ R.sp=true; R.t0=R.t; const G=gInit(), cur=G.eq.gun, gr=Math.max(ONB_GR,((cur&&cur.g)|0)+1), cw=wGun().id, k=GUNS[cw]?cw:'revolver';
      const it=gMk('gun',Math.min(3,gr),1,k); const dir=onbDir(); R.chest={x:clamp(h.x+dir*150,60,WMAPS.wild.w-60),y:clamp(h.y-14,60,WMAPS.wild.h-60),it,open:false,t:0}; WD.fx.push({k:'poof',x:R.chest.x,y:R.chest.y,t:0}); sfx.zone&&sfx.zone(); if(window.__onbLog) window.__onbLog.push(['spawn','g',it.g]); }
    const C=R.chest; if(C){ C.t+=dt;
      if(!C.open&&Math.hypot(h.x-C.x,h.y-C.y)<46){ C.open=true; C.t=0; R.dps0=onbDps(wGun().g); R.nm0=wGun().g.name; sfx.win(); D.fx.push({k:'poof',x:C.x,y:C.y,t:0}); cvLoot(C.x,C.y-10,C.it,0,1); if(window.__onbLog) window.__onbLog.push(['open']); }
      if(C.open){ const G=gInit(), inBag=G.bag.some(q=>q.id===C.it.id), worn=G.eq.gun&&G.eq.gun.id===C.it.id;
        if(!inBag&&!worn&&C.t>6){ WD.loot=WD.loot.filter(L=>L.it!==C.it); gTake(C.it,true); }
        if(inBag){ const r=gEquip(C.it.id); if(r==='ok'||r==='same'){ const b=onbDps(wGun().g); R.up={t:0,a:R.dps0,b,name:C.it.n,g:C.it.g}; WD.banner={s:'더 강한 총!',sub:C.it.n+' · 초당 피해 '+Math.round(R.dps0)+' → '+Math.round(b),t:0}; jToast('더 강한 총! 초당 피해 +'+Math.round((b/R.dps0-1)*100)+'%'); sfx.win(); onbDone('g',3.8); if(window.__onbLog) window.__onbLog.push(['gun',Math.round(R.dps0*10)/10,Math.round(b*10)/10]); R.chest=null; return; } else if(r==='lv'){ R.chest=null; onbDone('g',2); return; } }
        else if(worn){ R.chest=null; onbDone('g',2); return; } }
      if(R.t-R.t0>90){ R.chest=null; onbDone('g',1); } }
    return; }
  // ④ 폭탄 첫 사용 — 버튼 강조, 몰려오는 적, 큰 한 방
  if(st==='s'){
    if(!R.sp&&R.t>=R.next){ R.sp=true; R.t0=R.t; R.tries=(R.tries|0)+1; R.thrown=false; const dir=onbDir(), cx=h.x+dir*280, cy=h.y-10;
      for(let k=0;k<5;k++){ const a=k/5*6.28; onbFoe(cx+Math.cos(a)*32,cy+Math.sin(a)*26,{hp:56,spd:40,ph:k,ob:'s'}); }
      wReveal('dyn'); R.tg={x:cx,y:cy}; if(window.__onbLog) window.__onbLog.push(['spawn','s']); }
    if(R.sp){ const L=D.en.filter(e=>e.ob==='s'&&!e.dead); for(const e of L) e.fire=9;
      if(L.length){ let sx=0,sy=0; for(const e of L){ sx+=e.x; sy+=e.y; } R.tg={x:sx/L.length,y:sy/L.length}; }
      if(!L.length&&!R.pay){ if(R.tries>=3||R.t-R.t0>2){ onbDone('s',1); } else { R.sp=false; R.next=R.t+1.2; } }
      if(R.t-R.t0>75){ for(const e of D.en) if(e.ob==='s') e.dead=true; onbDone('s',1); } }
    return; }
}
// 폭탄이 터질 때 (dyn 루프에서) — 첫 폭탄이면 큰 한 방 연출
function onbOnDyn(){ const D=WD, R=D&&D.ob; if(!onbOn()||!R||onbStage()!=='s'||!R.sp) return; const q=D.dyn[D.dyn.length-1]; if(q){ q.ob=1; R.thrown=true; } }
function onbBoom(q,dmg){ const D=WD, R=D.ob; if(!R||!q.ob) return; const near=D.en.filter(e=>!e.dead&&!e.under&&Math.hypot(e.x-q.x,e.y-q.y)<84), n=near.length, kills=near.filter(e=>e.hp<=dmg).length;
  R.flash=1; R.pay={t:0,n:Math.max(kills,n)}; R.fx.push({k:'big',x:q.x,y:q.y,t:0,life:0.9});
  for(let i=0;i<(lowfx()?6:12);i++){ const a=i/12*6.28+Math.random()*0.4; R.fx.push({k:'star',x:q.x,y:q.y-10,vx:Math.cos(a)*(150+Math.random()*120),vy:Math.sin(a)*(110+Math.random()*80)-90,t:0,life:0.9,s:7+Math.random()*5,rot:Math.random()*6}); }
  for(const e of near) for(let k=0;k<3;k++) D.coins.push({x:e.x+rand(-12,12),y:e.y+rand(-10,10),v:2,t:0});
  if(kills>=3){ jXp(8,'onb'); jToast('한 번에 '+kills+'마리! 모여 있을 때 던지면 최고예요 ✦'); WD.fx.push({k:'crit',x:q.x,y:q.y-40,t:0}); onbDone('s',2); if(window.__onbLog) window.__onbLog.push(['bomb',kills]); }
  else if(window.__onbLog) window.__onbLog.push(['bombWeak',kills]); }
/* ---- 그리기 ---- */
function onbHintOf(){ if(!onbOn()||!WD.ob) return null; const o=save.j.onb, R=WD.ob, st=onbStage(); if(!st||o.noHint||o['h'+st]) return null;
  if(st==='d'&&R.atks>0&&!R.rolled&&R.foe&&!R.foe.dead) return {a:'노란 원이 뜨면 구르기 버튼!',b:'구르는 동안은 총알이 맞지 않아요'};
  if(st==='g'&&R.chest&&!R.chest.open) return {a:'반짝이는 상자로 가 봐요!',b:'더 센 총이 들어 있어요'};
  if(st==='s'&&R.sp&&!R.thrown) return {a:'폭탄 버튼을 눌러요!',b:'몰려온 적에게 자동으로 던져요'};
  return null; }
function onbHintRect(){ const w=Math.min(340,W-330), x=W/2-w/2, y=TOP+66; return {x,y,w,h:46,sx:x+w-76,sy:y-2,sw:76,sh:50}; }
function onbHit(x,y){ if(SC!=='wild'||!WD||!onbOn()) return false; const hh=onbHintOf(); if(!hh) return false; const r=onbHintRect();
  if(x>=r.sx&&x<=r.sx+r.sw&&y>=r.sy&&y<=r.sy+r.sh){ save.j.onb['h'+onbStage()]=1; persist(); sfx.click(); if(window.__onbLog) window.__onbLog.push(['skipHint',onbStage()]); return true; } return false; }
function onbDrawGround(t){ if(!onbOn()||!WD.ob) return; const R=WD.ob, st=onbStage();
  for(const m of R.marks){ const p=clamp(m.t/m.d,0,1), a=m.done?clamp(1-(m.t-m.d)/0.35,0,1):1; ctx.save(); ctx.globalAlpha=a; ctx.beginPath(); ctx.arc(m.x,m.y,34,0,6.28); ctx.fillStyle='rgba(255,216,74,'+(0.14+0.2*p)+')'; ctx.fill();
    ctx.lineWidth=7; ctx.strokeStyle='rgba(59,42,42,.55)'; ctx.stroke(); ctx.setLineDash([14,9]); ctx.lineDashOffset=-t*30; ctx.lineWidth=4.2; ctx.strokeStyle='#ffd84a'; ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(m.x,m.y,34*p,0,6.28); ctx.lineWidth=2.4; ctx.strokeStyle='rgba(255,240,150,.95)'; ctx.stroke(); ctx.restore(); }
  if(st==='s'&&R.sp&&!R.thrown&&R.tg){ const pu=0.5+0.5*Math.sin(t*6); ctx.save(); ctx.beginPath(); ctx.arc(R.tg.x,R.tg.y,84,0,6.28); ctx.fillStyle='rgba(255,216,74,'+(0.08+0.07*pu)+')'; ctx.fill(); ctx.setLineDash([12,9]); ctx.lineDashOffset=-t*24; ctx.lineWidth=3.4; ctx.strokeStyle='rgba(255,216,74,.9)'; ctx.stroke(); ctx.setLineDash([]); ctx.restore(); } }
function onbList(list,vis,t){ if(!onbOn()||!WD.ob) return; const C=WD.ob.chest; if(!C||C.open||!vis(C.x,C.y,80)) return; list.push({y:C.y,f:()=>onbDrawChest(C,t)}); }
function onbDrawChest(C,t){ const col=G_GR[C.it.g].c, b=Math.abs(Math.sin(t*3))*3;
  if(!lowfx()){ ctx.save(); ctx.globalAlpha=0.45+0.15*Math.sin(t*4); const g=ctx.createLinearGradient(0,C.y-110,0,C.y); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(1,col); ctx.fillStyle=g; ctx.fillRect(C.x-14,C.y-110,28,108); ctx.restore(); }
  ctx.save(); ctx.translate(C.x,C.y); softShadow(ctx,0,6,22,7,0.3); ctx.translate(0,-b);
  rr(-17,-20,34,24,5); outlineFill('#b97a3e',3); rr(-17,-20,34,10,5); outlineFill('#d89a56',3); ctx.fillStyle='#ffd84a'; ctx.fillRect(-3,-12,6,10); ctx.strokeStyle=INK; ctx.lineWidth=1.6; ctx.strokeRect(-3,-12,6,10);
  ctx.restore();
  ctx.save(); ctx.translate(C.x,C.y-46-b+Math.sin(t*6)*4); ctx.beginPath(); ctx.moveTo(-11,-9); ctx.lineTo(11,-9); ctx.lineTo(0,8); ctx.closePath(); outlineFill('#ffe34c',2.6); ctx.restore(); }
function onbDrawFx(t){ if(!WD||!WD.ob) return; for(const f of WD.ob.fx){ const q=f.t/(f.life||1);
    if(f.k==='big'){ const R=40+150*(1-Math.pow(1-Math.min(1,q*1.4),3)), al=1-Math.max(0,(q-0.5)/0.5); ctx.save(); ctx.globalAlpha=al; const L=[]; for(let i=0;i<8;i++){ const a=i/8*6.28+f.x, d=R*0.55; L.push([f.x+Math.cos(a)*d,f.y-R*0.2+Math.sin(a)*d*0.8,R*0.42]); }
      ctx.beginPath(); for(const [x,y,r] of L){ ctx.moveTo(x+r,y); ctx.arc(x,y,r,0,6.28); } ctx.moveTo(f.x+R*0.6,f.y-R*0.2); ctx.arc(f.x,f.y-R*0.2,R*0.6,0,6.28); ctx.lineWidth=6; ctx.strokeStyle=INK; ctx.stroke(); ctx.fillStyle='#ff9d3c'; ctx.fill();
      ctx.beginPath(); for(const [x,y,r] of L){ ctx.moveTo(x+r*0.75,y-r*0.15); ctx.arc(x,y-r*0.15,r*0.75,0,6.28); } ctx.fillStyle='#ffc94a'; ctx.fill(); ctx.beginPath(); ctx.arc(f.x,f.y-R*0.3,R*0.5,0,6.28); ctx.fillStyle='#fff2b8'; ctx.fill(); ctx.restore(); }
    else if(f.k==='star'){ f.x+=f.vx*0.016; f.y+=f.vy*0.016; f.vy+=6; ctx.save(); ctx.globalAlpha=q<0.6?1:(1-q)/0.4; starPath(f.x,f.y,f.s,f.rot+f.t*6); outlineFill('#ffd93a',2.2); ctx.restore(); } } }
function onbBtnHi(id,t){ const b=ctBtns().find(q=>q.id===id); if(!b) return; if(WD.jRev&&WD.jRev[id]!=null&&WD.t-WD.jRev[id]<6) return; const pu=0.5+0.5*Math.sin(t*8);
  ctx.save(); ctx.beginPath(); ctx.arc(b.x,b.y,b.r+8+pu*6,0,6.28); ctx.lineWidth=4; ctx.strokeStyle='rgba(255,230,80,'+(0.5+0.5*pu)+')'; ctx.stroke();
  ctx.translate(b.x-b.r-30-pu*8,b.y-b.r-8); ctx.rotate(0.7); ctx.beginPath(); ctx.moveTo(18,0); ctx.lineTo(0,-10); ctx.lineTo(0,-4); ctx.lineTo(-14,-4); ctx.lineTo(-14,4); ctx.lineTo(0,4); ctx.lineTo(0,10); ctx.closePath(); outlineFill('#ffe34c',2.4); ctx.restore(); }
function onbDrawHud(t){ if(!WD||!WD.ob) return; const R=WD.ob;
  if(R.flash>0){ ctx.save(); ctx.globalAlpha=R.flash*0.55; ctx.fillStyle='#fff6c8'; ctx.fillRect(0,0,W,H); ctx.restore(); }
  const hh=onbHintOf(); if(hh){ const r=onbHintRect(), st=onbStage(); if(st==='d') onbBtnHi('roll',t); if(st==='s') onbBtnHi('dyn',t);
    paperPlate(r.x,r.y,r.w,r.h); T(hh.a,r.x+(r.w-60)/2,r.y+16,14,INK,'center',0); T(hh.b,r.x+(r.w-60)/2,r.y+34,11,'#2f7a3f','center',0);
    rr(r.x+r.w-66,r.y+9,58,28,9); outlineFill('#fff1c8',2.2); T('넘기기',r.x+r.w-37,r.y+23,11.5,INK,'center',0); }
  if(R.up&&R.up.t<6.5){ const u=R.up, a=clamp(Math.min(u.t*4,(6.5-u.t)*2),0,1), w=Math.min(330,W-300), x=W/2-w/2, y=TOP+66, p=clamp((u.t-0.5)/1.2,0,1), mx=Math.max(u.a,u.b)*1.05, bw=w-110;
    ctx.save(); ctx.globalAlpha=a; paperPlate(x,y,w,64); T('더 강한 총!  '+u.name,x+w/2,y+14,13,G_GR[u.g].c==='#b9bec5'?INK:INK,'center',0);
    T('전',x+12,y+34,10.5,INK,'left',0); rr(x+30,y+29,bw*(u.a/mx),9,4); outlineFill('#c9ccd2',1.8);
    T('후',x+12,y+53,10.5,INK,'left',0); rr(x+30,y+48,Math.max(6,bw*(u.a+(u.b-u.a)*p)/mx),9,4); outlineFill(G_GR[u.g].c,1.8);
    T(Math.round(u.a),x+bw+38,y+34,11,INK,'left',0); T(Math.round(u.a+(u.b-u.a)*p)+'  ▲ +'+Math.round((u.b/u.a-1)*100)+'%',x+bw+38,y+53,11,'#2f7a3f','left',0); ctx.restore(); }
  if(R.pay&&R.pay.t<2.6){ const p=R.pay, a=clamp((2.6-p.t)*2,0,1), s=1+0.4*Math.max(0,1-p.t*5); ctx.save(); ctx.globalAlpha=a; ctx.translate(W/2,H*0.36); ctx.scale(s,s); T('쾅!  '+p.n+'마리 한 번에!',0,0,26,'#ffe34c','center',5); ctx.restore(); } }
window.__onb={get save(){ return save; },get ob(){ return WD&&WD.ob; },stage:()=>save.j&&save.j.onb?onbStage():null,get o(){ return save.j&&save.j.onb; },init:onbInit,on:onbOn,hint:onbHintOf,rect:onbHintRect,hit:onbHit,dps:onbDps,hold:onbHold,get ONB_GR(){ return ONB_GR; }};
