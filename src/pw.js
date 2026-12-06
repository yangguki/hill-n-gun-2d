/* =====================================================================
   v6: 무기별 발사 연출 · 외계 무기 6종 · 우주선 보급 이벤트 · 저사양 모드
   ===================================================================== */
const lowfx=()=>!!save.lowfx;
RAR.alien={n:'외계',c:'#7affe0',g:'122,255,224',rk:4};
const _W=id=>HW.wep(id);
/* 외계 무기: 기본 총으로 돌아오는 건 다른 특수 총과 같아요 (탄약 소진). look 은 통계 대체용 */
SPG.orb={name:'별방울 튕김총',rar:'alien',look:'revolver',alien:true,ammo:12,g:{dmg:16,mag:5,rate:1.5,reload:1.4,range:280,spd:280,pellets:1,spread:0.02,burst:1,pref:200}};
SPG.hole={name:'꼬마 별구멍포',rar:'alien',look:'revolver',alien:true,ammo:5,g:{dmg:10,mag:2,rate:0.7,reload:1.8,range:300,spd:200,pellets:1,spread:0,burst:1,pref:220}};
SPG.crystal={name:'수정 메아리총',rar:'alien',look:'revolver',alien:true,ammo:16,g:{dmg:13,mag:8,rate:2.0,reload:1.3,range:360,spd:520,pellets:2,spread:0.12,burst:1,pref:240}};
SPG.goo={name:'우주 젤리총',rar:'alien',look:'revolver',alien:true,ammo:14,g:{dmg:9,mag:6,rate:1.6,reload:1.35,range:260,spd:300,pellets:1,spread:0.04,burst:1,pref:190}};
SPG.beam={name:'별빛 광선총',rar:'alien',look:'revolver',alien:true,ammo:8,g:{dmg:22,mag:4,rate:0.95,reload:1.6,range:520,spd:9999,pellets:1,spread:0,burst:1,pref:300}};
SPG.ufo={name:'꼬마 접시 소환기',rar:'alien',look:'revolver',alien:true,ammo:3,g:{dmg:8,mag:1,rate:0.5,reload:1.7,range:340,spd:220,pellets:1,spread:0,burst:1,pref:260}};
const ALIEN_IDS=['orb','hole','crystal','goo','beam','ufo'];
const isAlien=id=>!!(id&&SPG[id]&&SPG[id].alien);
const visGun=f=>f.sp?f.sp.id:(f.baseId||f.gunId||(typeof R!=='undefined'&&R?R.gun:'revolver'));
const slowMul=f=>(f.slowT>0?0.6:1)*(f.lassoT>0?0.2:1)*(f.heavyT>0?0.55:1)*(f.drawT>0?0.75:1);
const RS={base:1,rare:1.45,epic:1.8,legend:2.2,alien:2.05};
const BASEC={n:'기본',c:'#e8c36a',g:'232,195,106',rk:0};
const wrk=id=>{ const S=SPG[id]; return S?S.rar:'base'; };
const rarOf=id=>RAR[wrk(id)]||BASEC;

/* ---- 소리 (절차 합성) ---- */
let _wsT=0;
function wsnd(id){
  if(typeof tone!=='function') return; const now=performance.now(); const rk=rarOf(id).rk;
  const gap=id==='gat'?16:22; if(now-_wsT<gap) return; _wsT=now;
  const v=0.85+0.18*rk, bass=rk>=3?0.14:rk>=2?0.11:0.08;
  try{
    if(rk>=1) { tone('sine',90,42,0.16,bass*v); if(rk>=3) tone('sine',55,36,0.22,0.1*v); }
    if(id==='steel'){ tone('triangle',2800,1400,0.12,0.07*v); noise&&noise(0.1,0.08*v,'highpass',2800,0,1,null,4000); tone('square',420,180,0.08,0.05*v); }
    else if(id==='silver'){ tone('sine',2100,900,0.2,0.07*v); noise&&noise(0.16,0.08*v,'highpass',3600,0,1,null,5000); tone('triangle',1600,2400,0.1,0.04*v,0.03); }
    else if(id==='gold'){ tone('sine',1568,1568,0.26,0.08*v); tone('sine',2093,2093,0.3,0.06*v,0.03); tone('triangle',3136,2500,0.18,0.04*v,0.06); noise&&noise(0.1,0.06*v,'highpass',2500); }
    else if(id==='storm'){ tone('sawtooth',80,36,0.3,0.2*v); noise&&noise(0.36,0.24*v,'lowpass',2600,0,1,null,220); tone('square',2800,400,0.12,0.05*v,0.04); tone('triangle',1800,900,0.16,0.05*v); }
    else if(id==='snipe'){ tone('sine',2800,280,0.36,0.08*v); tone('triangle',160,50,0.28,0.14*v); noise&&noise(0.18,0.1*v,'highpass',2000); tone('sine',1200,400,0.2,0.04*v,0.05); }
    else if(id==='twin'){ tone('triangle',2000,1400,0.08,0.07*v); tone('sine',2600,2600,0.12,0.05*v,0.02); tone('sine',120,70,0.1,0.06*v); }
    else if(id==='gat'){ tone('sawtooth',68,48,0.08,0.09*v); noise&&noise(0.06,0.1*v,'lowpass',2200,0,1,null,800); }
    else if(id==='orb'){ tone('sine',420,1100,0.18,0.09*v); tone('sine',1400,1900,0.12,0.05*v,0.05); tone('sine',80,50,0.16,0.07*v); }
    else if(id==='hole'){ tone('sine',820,90,0.5,0.13*v); tone('triangle',180,70,0.38,0.07*v); noise&&noise(0.3,0.1*v,'lowpass',600); }
    else if(id==='crystal'){ tone('triangle',1900,2800,0.24,0.07*v); tone('sine',3200,3200,0.26,0.05*v,0.04); tone('sine',900,1600,0.14,0.04*v); }
    else if(id==='goo'){ tone('sine',200,80,0.24,0.13*v); noise&&noise(0.16,0.08*v,'lowpass',900,0,1,null,400); tone('triangle',140,90,0.18,0.05*v); }
    else if(id==='beam'){ tone('sawtooth',320,2400,0.34,0.08*v); tone('sine',2800,3400,0.36,0.06*v); tone('sine',90,50,0.22,0.1*v); noise&&noise(0.2,0.08*v,'highpass',3000); }
    else if(id==='ufo'){ tone('sine',860,2000,0.36,0.08*v); tone('sine',2000,900,0.3,0.06*v,0.1); tone('triangle',400,800,0.2,0.05*v); }
    else if(typeof ESND!=='undefined'&&ESND[id]) ESND[id](v);
  }catch(e){}
}

/* ---- 특수·외계 전용 화려한 입자 풀 (기본 총은 건드리지 않음) ---- */
const WPOOL=[];
function wGet(o){ const p=WPOOL.pop()||{}; for(const k in p) delete p[k]; for(const k in o) p[k]=o[k]; return p; }
function wFree(p){ WPOOL.push(p); }
const wCap=()=>lowfx()?24:80;
function wAdd(o){
  if(!B) return; const L=B.wfx||(B.wfx=[]);
  if(L.length>=wCap()){ wFree(L.shift()); }
  L.push(wGet(o));
}
function rgbOf(id){ return rarOf(id).g; }
function hexRgb(h){ h=h.replace('#',''); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)].join(','); }

function flashMuzzleBits(vk,mx,my,ang,own,rk){
  const lf=lowfx(), n=lf?1: (rk>=4?7:rk>=3?6:rk>=2?5:4);
  const col=rk>=4?'#7affe0':rk>=3?'#ffe34c':rk===2?'#e0c0ff':'#ffffff';
  const rgb=rgbOf(vk);
  // 충격파 고리 + 지면 광원
  wAdd({k:'shock',x:mx,y:my,t:0.16+0.03*rk,max:0.16+0.03*rk,r:10,R:28+rk*10,rgb,own});
  wAdd({k:'bloom',x:mx,y:my+10,t:0.22+0.04*rk,max:0.22+0.04*rk,r:36+rk*10,rgb,own});
  if(!lf) addLight(mx,my,80+rk*28,0.14+0.03*rk);
  // 불꽃·연기
  if(!lf){ sparks(mx,my,n,col,ang,0.7,240+rk*50); puff(mx-Math.cos(ang)*6,my-Math.sin(ang)*6,rk>=3?3:2,'#d9c6a0'); }
  else sparks(mx,my,2,col,ang,0.5,180);
  // 총별 모티프
  if(vk==='gold'||vk==='twin'){
    const nn=lf?2:(vk==='twin'?5:6);
    for(let i=0;i<nn;i++){ const a=ang+rand(-0.9,0.9), sp=rand(80,220); wAdd({k:'coin',x:mx,y:my,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-40,t:0.4,max:0.4,s:rand(3.2,5.5),rot:rand(0,6),vr:rand(-10,10)}); }
  } else if(vk==='storm'){
    wAdd({k:'bolt',x:mx,y:my,a:ang,t:0.16,max:0.16,s:1+0.2*rk});
  } else if(vk==='snipe'){
    const dx=Math.cos(ang), dy=Math.sin(ang); let len=560;
    if(typeof AR!=='undefined'&&AR.rocks){ for(const k of AR.rocks){ const rx=k.x-mx, ry=k.y-my, t=rx*dx+ry*dy; if(t<0||t>len) continue; const d=Math.abs(rx*dy-ry*dx); if(d<k.r){ const tt=Math.max(0,t-Math.sqrt(Math.max(0,k.r*k.r-d*d))); if(tt<len) len=tt; } } }
    wAdd({k:'laser',x0:mx,y0:my,x1:mx+dx*len,y1:my+dy*len,t:0.28,max:0.28,rgb:'200,150,255'});
    wAdd({k:'glint',x:mx,y:my,t:0.18,max:0.18});
  } else if(vk==='gat'){
    if(!lf||Math.random()<0.5){ const ca=ang+1.2+rand(-0.3,0.3); wAdd({k:'casing',x:mx-Math.cos(ang)*8,y:my-4,vx:Math.cos(ca)*80+rand(-20,20),vy:rand(-180,-80),t:0.5,max:0.5,rot:rand(0,6),vr:rand(-14,14),g:520}); }
    wAdd({k:'heat',x:mx,y:my,a:ang,t:0.2,max:0.2});
  } else if(vk==='silver'){
    const nn=lf?2:5; for(let i=0;i<nn;i++){ const a=ang+rand(-0.8,0.8), sp=rand(90,240); wAdd({k:'shard',x:mx,y:my,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0.32,max:0.32,s:rand(2.5,4.5),rot:rand(0,6),vr:rand(-12,12),c:'#eef4ff'}); }
  } else if(vk==='steel'){
    const nn=lf?2:6; for(let i=0;i<nn;i++){ const a=ang+rand(-0.6,0.6), sp=rand(140,280); wAdd({k:'spark2',x:mx,y:my,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0.22,max:0.22,c:'#cfe4ff'}); }
  } else if(rk>=4){
    const nn=lf?2:5; for(let i=0;i<nn;i++){ const a=rand(0,6.28), sp=rand(40,140); wAdd({k:'neon',x:mx,y:my,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0.35,max:0.35,c:i%2?'#7affe0':'#ff9ad8',s:rand(2,3.5)}); }
  }
}

function muzzleFx(vk,mx,my,ang,own){
  const w=_W(vk); if(!w) return; const rk=rarOf(vk).rk, flash=rk>=1;
  const sc=flash?(RS[wrk(vk)]||1)*(vk==='storm'||vk==='silver'?1.15:1)*(lowfx()?0.72:1.35)
                 :(RS[wrk(vk)]||1)*(w.id==='shotgun'||w.id==='storm'||w.id==='silver'?1.1:1)*1.15;
  const m=B.muzzles[B.muzzles.length-1]; const mm=(m&&m.k==null&&Math.abs(m.x-mx)<30&&Math.abs(m.y-my)<30)?m:null;
  const o=mm||{x:mx,y:my,a:ang}; o.x=mx; o.y=my; o.a=ang; o.k=HW.muzzleKind(w); o.sc=sc; o.vk=vk; o.own=own;
  o.t=o.max=flash?(0.1+0.03*rk)*(vk==='gat'?0.8:1):(0.075+0.02*rk); if(!mm) B.muzzles.push(o);
  if(B.muzzles.length>(lowfx()?6:14)) B.muzzles.shift();
  if(!flash){
    if(rk>=2&&!lowfx()) addLight(mx,my,70+rk*26,0.12);
    if(!lowfx()){
      if(rk>=1) sparks(mx,my,2+rk,'#'+(rk>=3?'ffe34c':rk===4?'7affe0':'ffffff'),ang,0.6,200+rk*40);
      if(own===0){ const rgb=rarOf(vk).g, big=(w.id==='shotgun'||w.id==='rifle'||w.id==='flare'||w.id==='snipe'||w.id==='storm'||w.id==='beam');
        if(rk>=1||big){ const a=(0.07+0.035*rk)*(w.id==='gat'?0.5:1); if(!B.mf||B.mf.a<a){ B.mf={t:0.09,max:0.09,a,rgb}; } } }
    }
    if(own===0||own===undefined){ const ex=Math.max(0,(w.shake||1.5)-1.8)*0.8; if(ex>0&&(rk>=1)) shake(ex); }
    if(rk>=1||vk==='gat') wsnd(vk);
    return;
  }
  flashMuzzleBits(vk,mx,my,ang,own,rk);
  if(own===0&&!lowfx()){
    const a=(0.1+0.05*rk)*(vk==='gat'?0.45:1);
    if(!B.mf||B.mf.a<a){ B.mf={t:rk>=3?0.12:0.1,max:rk>=3?0.12:0.1,a,rgb:rgbOf(vk),chroma:rk>=3}; }
  }
  if(own===0||own===undefined){
    const kick=rk>=3?(vk==='gat'?2.2:3.4+0.5*(rk-3)): (rk===2?1.6:0.9);
    if(kick>0&&!lowfx()) shake(kick);
  }
  wsnd(vk);
}
function tagBullets(L,n0,vk,rkMul){ for(let i=n0;i<L.length;i++){ L[i].vk=vk; L[i].rm=rkMul; L[i].spk=0; } }

/* ---- 발사 래퍼 (듀얼) ---- */
function vsFire(f,ang){
  markShot(f); const vk=visGun(f), id=f.sp&&f.sp.id;
  if(id&&isEra(id)){ eraFire(f,ang,id); return; }
  if(f.dazT>0) ang+=rand(-0.3,0.3);
  if(id&&isAlien(id)){ alienFire(f,ang,id,true); f.sp.ammo--; if(f.sp.ammo<=0) revertSp(f,'탄약 소진! 기본 총으로'); return; }
  const n0=VS.bullets.length, g=f.gun; vsFire1(f,ang);
  tagBullets(VS.bullets,n0,vk,RS[wrk(vk)]||1);
  const b=VS.bullets[n0]; if(vk==='gat'){ f.spin=Math.min(1,(f.spin||0)+0.1); f.fireT=1/(g.rate*(0.4+0.6*f.spin)); }
  if(b) muzzleFx(vk,b.sx,b.sy,ang,f.id); else muzzleFx(vk,f.x+Math.cos(ang)*26,f.y-6+Math.sin(ang)*26,ang,f.id);
}
/* ---- 발사 래퍼 (캠페인) ---- */
function fireGun(){
  const h=B.hero; markShot(h); const vk=h.sp?h.sp.id:R.gun, id=h.sp&&h.sp.id;
  if(id&&isEra(id)){ const st=gunStats(); eraFire(h,magnetAngle(h,h.aim,st),id); return; }
  if(id&&isAlien(id)){ const st=gunStats(), base=magnetAngle(h,h.aim,st); alienFire(h,base,id,false); h.sp.ammo--; if(h.sp.ammo<=0) revertSp(h,'탄약 소진! 기본 총으로'); return; }
  const n0=B.bullets.length, st=gunStats(); fireGun1();
  tagBullets(B.bullets,n0,vk,RS[wrk(vk)]||1);
  if(jYeoni()) for(let i=n0;i<B.bullets.length;i++) B.bullets[i].yn=1;
  const b=B.bullets[n0]; if(vk==='gat'){ h.spin=Math.min(1,(h.spin||0)+0.1); h.fireT=1/(st.rate*(0.4+0.6*h.spin)); }
  if(b) muzzleFx(vk,b.px,b.py,Math.atan2(b.vy,b.vx),0); else muzzleFx(vk,h.x+Math.cos(h.aim)*26,h.y-6+Math.sin(h.aim)*26,h.aim,0);
}
function wImpact(b,x,y){
  if(!b||!b.vk||!B) return; const w=_W(b.vk); if(!w) return; const rk=rarOf(b.vk).rk;
  const L=(B.fxs||(B.fxs=[])); const lim=lowfx()?4:14; while(L.length>=lim) L.shift();
  const sc=(b.rm||1)*(rk>=1?(lowfx()?1.05:1.35):0.9);
  L.push({x,y,k:HW.impactKind(w),t:rk>=1?0.4:0.32,max:rk>=1?0.4:0.32,s:sc,rk});
  if(rk>=1){
    wAdd({k:'hit',x,y,t:0.18,max:0.18,r:16+rk*6,rgb:rgbOf(b.vk)});
    if(!lowfx()){ addLight(x,y,50+rk*16,0.16); if(rk>=2) puff(x,y,2,'#d9c6a0'); }
  }
}
function drawBulletsFx(L,vs){
  ctx.lineCap='round';
  for(const b of L){
    if(b.hide) continue;
    if(b.yn&&!vs){ yeoniDrawArrow(b.x,b.y,b.vx,b.vy); continue; }
    if(!b.vk){ const tl=b.flare?0.05:0.035; ctx.strokeStyle=(vs&&b.own===1)?'rgba(255,140,90,.6)':(b.crit?'rgba(255,200,40,.55)':(b.flare?'rgba(255,150,80,.55)':(b.dep?'rgba(150,200,255,.5)':'rgba(255,245,170,.5)'))); ctx.lineWidth=b.r*1.4; ctx.beginPath(); ctx.moveTo(b.x-b.vx*tl,b.y-b.vy*tl); ctx.lineTo(b.x,b.y); ctx.stroke();
      ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,6.28); outlineFill((vs&&b.own===1)?'#ffb089':(b.crit?'#ffcf1f':(b.flare?'#ff9a5c':(b.dep?'#bfe4ff':'#fff7b0'))),2); continue; }
    if(b.vk==='bow'){ const a=Math.atan2(b.vy,b.vx); if(vs&&b.own===1){ ctx.save(); ctx.globalAlpha=0.9; ctx.strokeStyle='#ff7a4a'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.arc(b.x,b.y,9,0,6.28); ctx.stroke(); ctx.restore(); } HE.drawProj(ctx,'arrow',b.x,b.y,a,{len:22+(b.q||0)*10}); continue; }
    const w=_W(b.vk); if(!w) continue; const a=Math.atan2(b.vy,b.vx), rm=b.rm||1, rk=rarOf(b.vk).rk, flash=rk>=1;
    const len=(lowfx()?20:30)*(0.8+0.35*rm)*(flash?(lowfx()?1.15:1.7):1);
    if(flash){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.85;
      HW.drawTrail(ctx,b.x,b.y,a,len,w.col,HW.trailKind(w));
      if(!lowfx()) HW.drawTrail(ctx,b.x,b.y,a,len*0.55,w.acc||w.col,HW.trailKind(w));
      ctx.restore(); }
    else HW.drawTrail(ctx,b.x,b.y,a,len,w.col,HW.trailKind(w));
    // 적 탄은 항상 윤곽이 또렷하게
    if(vs&&b.own===1){ ctx.save(); ctx.globalAlpha=0.95; ctx.strokeStyle='#ff7a4a'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.arc(b.x,b.y,Math.max(6,b.r*rm+5),0,6.28); ctx.stroke(); ctx.restore(); }
    const br=Math.max(4,b.r*(b.crit?1.0:0.95))*(0.92+0.1*rm)*(flash&&!lowfx()?1.12:1);
    HW.drawBullet(ctx,b.x,b.y,a,br,b.crit?'#ffe34c':w.col,w.acc,HW.projKind(w));
  }
}
function drawMuzzles(){
  for(const m of B.muzzles){
    const rk=m.vk?rarOf(m.vk).rk:0, flash=rk>=1, a0=clamp(m.t/(m.max||0.08),0,1);
    ctx.save();
    ctx.globalAlpha=a0*(flash?(m.own===0?0.8:0.88):1);
    if(flash) ctx.globalCompositeOperation='lighter';
    if(m.k) HW.muzzleFlash(ctx,m.x,m.y,m.a,m.k,m.sc||1);
    else { const s=m.big?1.5:1; ctx.translate(m.x,m.y); ctx.rotate(m.a); ctx.beginPath(); ctx.moveTo(0,-6*s); ctx.lineTo(16*s,0); ctx.lineTo(0,6*s); ctx.lineTo(5*s,0); ctx.closePath(); ctx.fillStyle='#fff3a0'; ctx.fill(); ctx.beginPath(); ctx.arc(2,0,7*s,0,6.28); ctx.fillStyle='rgba(255,230,120,.6)'; ctx.fill(); }
    ctx.restore();
    fxMuzzleStar(m.x,m.y,m.a,(m.big?1.3:0.9)*(m.sc||1),a0*0.95);
  }
}
function drawWfx(){
  const L=B.fxs; if(L) for(const f of L){ ctx.save(); ctx.globalAlpha=clamp(f.t/f.max*1.4,0,1)*(f.rk>=1?0.9:1); const k=1.15-0.3*(f.t/f.max); if(f.rk>=1) ctx.globalCompositeOperation='lighter'; HW.impactBurst(ctx,f.x,f.y,f.k,f.s*k); ctx.restore(); }
  const WX=B.wfx; if(!WX||!WX.length) return;
  const t=B.t||0;
  for(const p of WX){
    const a=clamp(p.t/p.max,0,1);
    ctx.save(); ctx.globalAlpha=a*(p.own===0?0.75:0.85);
    if(p.k==='shock'){ ctx.globalCompositeOperation='lighter'; const r=p.r+(p.R-p.r)*(1-a); ctx.beginPath(); ctx.ellipse(p.x,p.y+4,r,r*0.42,0,0,6.28); ctx.strokeStyle='rgba('+p.rgb+','+(0.7*a)+')'; ctx.lineWidth=2.4; ctx.stroke(); }
    else if(p.k==='bloom'){ ctx.globalCompositeOperation='lighter'; const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r); g.addColorStop(0,'rgba('+p.rgb+','+(0.35*a)+')'); g.addColorStop(1,'rgba('+p.rgb+',0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(p.x,p.y,p.r,p.r*0.45,0,0,6.28); ctx.fill(); }
    else if(p.k==='hit'){ if(!lowfx()){ ctx.save(); ctx.globalCompositeOperation='source-over'; fxSmoke(p.x,p.y-(1-a)*8,5+(1-a)*7,a*0.8); ctx.restore(); } ctx.globalCompositeOperation='lighter'; const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r); g.addColorStop(0,'rgba(255,255,255,'+(0.45*a)+')'); g.addColorStop(0.5,'rgba('+p.rgb+','+(0.35*a)+')'); g.addColorStop(1,'rgba('+p.rgb+',0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.28); ctx.fill(); }
    else if(p.k==='coin'){ ctx.translate(p.x,p.y); ctx.rotate(p.rot||0); starPath(p.x?0:0,0,p.s,0); ctx.fillStyle='#ffe34c'; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle='#b86a00'; ctx.stroke(); }
    else if(p.k==='bolt'){ ctx.globalCompositeOperation='lighter'; ctx.translate(p.x,p.y); ctx.rotate(p.a||0); ctx.strokeStyle='#efe8ff'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(4,-10); ctx.lineTo(18,0); ctx.lineTo(8,8); ctx.lineTo(26,2); ctx.stroke(); ctx.strokeStyle='rgba(180,140,255,.8)'; ctx.lineWidth=1.4; ctx.stroke(); }
    else if(p.k==='laser'){ ctx.globalCompositeOperation='lighter'; ctx.lineCap='round'; ctx.strokeStyle='rgba(200,150,255,'+(0.35*a)+')'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(p.x0,p.y0); ctx.lineTo(p.x1,p.y1); ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,'+(0.7*a)+')'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(p.x0,p.y0); ctx.lineTo(p.x1,p.y1); ctx.stroke(); }
    else if(p.k==='glint'){ ctx.globalCompositeOperation='lighter'; ctx.translate(p.x,p.y); ctx.rotate(t*8); ctx.strokeStyle='rgba(255,255,255,'+a+')'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(-10,0); ctx.lineTo(10,0); ctx.moveTo(0,-10); ctx.lineTo(0,10); ctx.stroke(); ctx.beginPath(); ctx.arc(0,0,4,0,6.28); ctx.fillStyle='rgba(255,255,255,'+(0.7*a)+')'; ctx.fill(); }
    else if(p.k==='casing'){ ctx.translate(p.x,p.y); ctx.rotate(p.rot||0); rr(-3,-1.2,6,2.4,0.8); ctx.fillStyle='#c9a063'; ctx.fill(); ctx.strokeStyle='#5a3e2a'; ctx.lineWidth=1; ctx.stroke(); }
    else if(p.k==='heat'){ ctx.globalCompositeOperation='lighter'; ctx.translate(p.x,p.y); ctx.rotate(p.a||0); const g=ctx.createRadialGradient(8,0,0,8,0,22); g.addColorStop(0,'rgba(255,180,60,'+(0.45*a)+')'); g.addColorStop(1,'rgba(255,120,20,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(8,0,22,0,6.28); ctx.fill(); }
    else if(p.k==='shard'){ ctx.translate(p.x,p.y); ctx.rotate(p.rot||0); ctx.beginPath(); ctx.moveTo(p.s,0); ctx.lineTo(-p.s*0.4,-p.s*0.6); ctx.lineTo(-p.s*0.4,p.s*0.6); ctx.closePath(); ctx.fillStyle=p.c; ctx.globalAlpha=a*0.9; ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=0.8; ctx.stroke(); }
    else if(p.k==='spark2'){ ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=p.c; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx*0.03,p.y-p.vy*0.03); ctx.stroke(); }
    else if(p.k==='neon'||p.k==='twinkle'){ ctx.globalCompositeOperation='lighter'; ctx.beginPath(); ctx.arc(p.x,p.y,p.s||2.5,0,6.28); ctx.fillStyle=p.c; ctx.fill(); }
    else if(p.k==='orbit'){ ctx.globalCompositeOperation='lighter'; ctx.beginPath(); ctx.arc(p.x,p.y,p.s||2.2,0,6.28); ctx.fillStyle=p.c||'#7affe0'; ctx.fill(); }
    ctx.restore();
  }
}
/* 화면 번쩍: 기본 총은 예전과 같고, 전설·외계는 짧은 색수차 펄스. 저사양에선 끔. 적을 가리지 않게 가장자리만. */
function drawMF(){
  const m=B.mf; if(!m||lowfx()) return; const a=clamp(m.t/m.max,0,1)*m.a;
  if(m.chroma){
    ctx.save(); ctx.globalCompositeOperation='screen'; ctx.globalAlpha=a*1.1;
    const g=ctx.createRadialGradient(W/2,H/2,H*0.35,W/2,H/2,W*0.7);
    g.addColorStop(0,'rgba('+m.rgb+',0)'); g.addColorStop(0.7,'rgba('+m.rgb+',0.15)'); g.addColorStop(1,'rgba('+m.rgb+',0.55)');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='rgba(255,80,110,0.18)'; ctx.fillRect(-3,0,W,H);
    ctx.fillStyle='rgba(80,160,255,0.18)'; ctx.fillRect(3,0,W,H);
    ctx.restore();
  } else {
    const g=ctx.createRadialGradient(W/2,H/2,H*0.2,W/2,H/2,W*0.6); g.addColorStop(0,'rgba('+m.rgb+',0)'); g.addColorStop(1,'rgba('+m.rgb+','+(a*1.6)+')'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='rgba('+m.rgb+','+(a*0.55)+')'; ctx.fillRect(0,0,W,H);
  }
}
function stepWfx(dt){
  if(!B) return;
  const L=B.wfx; if(L){ for(let i=L.length-1;i>=0;i--){ const p=L[i]; p.t-=dt;
    if(p.vx!=null){ p.x+=p.vx*dt; p.y+=p.vy*dt; if(p.g) p.vy+=p.g*dt; if(p.vr) p.rot=(p.rot||0)+p.vr*dt; p.vx*=0.98; }
    if(p.t<=0){ wFree(L.splice(i,1)[0]); } } }
  if(lowfx()) return;
  const shed=L2=>{ if(!L2) return; for(const b of L2){ const rk=b.vk?rarOf(b.vk).rk:0; if(rk<1) continue; b.spk=(b.spk||0)+dt; const gap=rk>=4?0.03:rk>=3?0.045:0.07; if(b.spk<gap) continue; b.spk=0;
    const c=rk>=4?(Math.random()<0.5?'#7affe0':'#ff9ad8'):(rk>=3?'#ffe34c':'#ffffff');
    wAdd({k:'twinkle',x:b.x+rand(-3,3),y:b.y+rand(-3,3),vx:rand(-20,20),vy:rand(-20,20),t:0.2,max:0.2,c,s:rand(1.6,2.8)}); } };
  if(typeof VS!=='undefined'&&VS&&VS.bullets) shed(VS.bullets);
  if(B.bullets) shed(B.bullets);
  if(B.al&&B.al.sh){ for(const s of B.al.sh){ s.spk=(s.spk||0)+dt; if(s.spk>0.04){ s.spk=0; const c=s.t==='goo'?'#b6ff6a':s.t==='crystal'?'#f3c8ff':s.t==='hole'?'#c9a6ff':'#7affe0';
    wAdd({k:'twinkle',x:s.x+rand(-4,4),y:s.y+rand(-4,4),vx:rand(-16,16),vy:rand(-16,16),t:0.22,max:0.22,c,s:rand(1.8,3)});
    // 궤도 반짝이
    const ang=(B.t||0)*8+s.x; wAdd({k:'orbit',x:s.x+Math.cos(ang)*12,y:s.y+Math.sin(ang)*8,t:0.12,max:0.12,c,s:2}); } } }
}

/* =====================================================================
   외계 무기 6종 (듀얼 / 캠페인 공용). B.al = {sh:탄, well:중력우물, pud:웅덩이, beam:광선, dr:접시}
   ===================================================================== */
const alB=()=>B.al||(B.al={sh:[],well:null,pud:[],beam:[],dr:[]});
const alInVS=()=>SC==='vs'&&!!VS;
const alTM=()=>SC==='tm'&&!!TM;
const alDuel=()=>alInVS()||alTM();
const alGuest=()=>(alInVS()&&netG())||(alTM()&&!TM.host);
const alAct=()=>alTM()?TM.phase==='fight':(alInVS()?VS.phase==='fight':(!!B&&!B.ended&&!(B.over>0)&&SC==='battle'));
function alFoes(own){ if(alTM()){ const me=TM.F[own]; return TM.F.filter(f=>f.alive&&(!me||f.team!==me.team)); } if(alInVS()){ const o=own===0?VS.a:VS.p; return o.hp>0?[o]:[]; } return B.enemies.filter(e=>!e.dead&&targetable(e)); }
function alAll(){ if(alTM()) return TM.F.filter(f=>f.alive); if(alInVS()) return [VS.p,VS.a]; const L=[B.hero]; for(const e of B.enemies) if(!e.dead) L.push(e); return L; }
function alHurt(t,d,x,y,own,crit){ if(alTM()) tmDamage(t,d,own,!!crit,x,y); else if(alInVS()) vsDamage(t,d,x,y,own,!!crit); else damageEnemy(t,d,!!crit,'gun',{vx:t.x-x,vy:t.y-y,kb:30}); }
function alBounds(){ return alDuel()?{x0:AR.bx0,x1:AR.bx1,y0:AR.by0,y1:AR.by1}:{x0:4,x1:W-4,y0:TOP,y1:H-4}; }
let alFx=(x,y,k,s)=>{ const L=(B.fxs||(B.fxs=[])); const lim=lowfx()?4:14; while(L.length>=lim) L.shift(); L.push({x,y,k,t:0.34,max:0.34,s:s||1}); };
function alienFire(f,ang,id,vs){
  const g=vs?f.gun:gunStats(), A=alB(), own=vs?f.id:0, pm=f.perf?1.2:1;
  f.mag--; f.fireT=1/g.rate; f.recoil=1; f.rev=Math.max(f.rev,1.0); if(f.mag<=0) f.perf=false;
  const dmg=g.dmg*pm*(vs?(f.dmgMul||1):1), mx=f.x+Math.cos(ang)*26, my=f.y-6+Math.sin(ang)*26, sp=g.spd;
  const mk=(t,a,r,life,o)=>Object.assign({t,own,x:mx,y:my,sx:mx,sy:my,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r,d:dmg,life,bn:0,cdT:0},o||{});
  if(id==='orb') A.sh.push(mk('orb',ang+rand(-g.spread,g.spread),7,g.range/sp*3.0,{bn:3}));
  else if(id==='hole') A.sh.push(mk('hole',ang,8,g.range/sp*1.05));
  else if(id==='crystal'){ for(let i=0;i<2;i++) A.sh.push(mk('crystal',ang+(i?1:-1)*0.06+rand(-0.02,0.02),5.5,g.range/sp*2.2,{bn:3})); }
  else if(id==='goo') A.sh.push(mk('goo',ang+rand(-g.spread,g.spread),8,g.range/sp));
  else if(id==='beam') alBeam(f,own,ang,mx,my,dmg,g.range,vs);
  else if(id==='ufo') alDrone(f,own,ang,mx,my,dmg,vs);
  muzzleFx(id,mx,my,ang,own); wsnd(id);
  if(id==='beam'){ f.slowT=Math.max(f.slowT||0,0.28); if(vs) meDo(own,'shake',2.4); else if(own===0) shake(2.4); }
}
function alBounce(s){
  s.bn--; s.bc=(s.bc||0)+1;
  if(s.t==='orb'){ s.d*=0.8; alFx(s.x,s.y,'orb',0.55); if(thr('alb',0.05)) tone('sine',600+s.bc*200,900+s.bc*220,0.1,0.06); }
  else { if(!s.ech){ s.ech=true; s.d*=1.25; text(s.x,s.y-14,'메아리 +25%','#f3c8ff',10.5,0.5); } alFx(s.x,s.y,'crystal',0.55); if(thr('alb',0.05)){ tone('triangle',1900,2600,0.14,0.05); tone('sine',2900,2900,0.14,0.03,0.03); } }
}
function alReflect(s,nx,ny){ const dot=s.vx*nx+s.vy*ny; if(dot<0){ s.vx-=2*dot*nx; s.vy-=2*dot*ny; } }
function alWell(x,y,own){ const A=alB(); const R0=72; A.well={x,y,own,r:R0,t:1.2,max:1.2}; alFx(x,y,'hole',0.8); wsnd('hole'); }
function alPuddle(x,y,own){ const A=alB(); if(A.pud.length>=4) A.pud.shift(); A.pud.push({x,y,own,r:30,t:2.4,max:2.4,tk:0.5}); alFx(x,y,'goo',0.9); }
function alBeam(f,own,ang,mx,my,dmg,range,vs){
  const A=alB(), dx=Math.cos(ang), dy=Math.sin(ang); let len=range;
  // 가장 가까운 엄폐물에서 멈춤 (부술 수 있는 건 피해)
  let hitK=null; for(const k of AR.rocks){ const rx=k.x-mx, ry=k.y-my, t=rx*dx+ry*dy; if(t<0||t>len) continue; const d=Math.abs(rx*dy-ry*dx); if(d<k.r){ const tt=Math.max(0,t-Math.sqrt(Math.max(0,k.r*k.r-d*d))); if(tt<len){ len=tt; hitK=k; } } }
  let bt=null, bd=len; for(const t of alFoes(own)){ const ty=t.y-(vs?2:0), rx=t.x-mx, ry=ty-my, tt=rx*dx+ry*dy; if(tt<0||tt>len+t.r) continue; const d=Math.abs(rx*dy-ry*dx); if(d<t.r+4&&tt<bd+t.r){ bt=t; bd=Math.max(0,tt); } }
  if(bt&&!(vs&&bt.inv>0)){ len=Math.min(len,bd); alHurt(bt,dmg,mx,my,own,false); } else if(bt&&vs){ text(bt.x,bt.y-48,'피했다!','#bfe4ff',14,0.7); }
  if(hitK&&hitK.k&&hitK.k!=='rock'&&!bt) vsHitObj(hitK,dmg*0.7,own);
  const ex=mx+dx*len, ey=my+dy*len; A.beam.push({x0:mx,y0:my,x1:ex,y1:ey,t:0.28,max:0.28,own}); alFx(ex,ey,'beam',1);
  if(!lowfx()) burst(ex,ey,5,['#f5ffff','#7affe0','#ff7ad2'],150,5);
}
function alDrone(f,own,ang,mx,my,dmg,vs){
  const A=alB(); let tg=null;
  if(vs&&alInVS()){ const o=own===0?VS.a:VS.p; if(o.hp>0) tg=o; if(A.dr.some(d=>d.tgt===o)) { text(f.x,f.y-50,'이미 접시가 있어요','#cfe',11,0.6); return; } }
  else { let bd=1e9; for(const e of alFoes(own)){ if(A.dr.some(d=>d.tgt===e)) continue; const dx=e.x-f.x, dy=e.y-f.y, dd=Math.hypot(dx,dy); const sc=dd*(1+Math.abs(angDiff(Math.atan2(dy,dx),ang))*1.4); if(sc<bd){ bd=sc; tg=e; } } }
  if(!tg){ text(f.x,f.y-50,'표적 없음','#cfe',11,0.6); return; }
  A.dr.push({own,tgt:tg,x:mx,y:my,vx:Math.cos(ang)*220,vy:Math.sin(ang)*220,t:4,zaps:4,zapT:0.75,fz:0,d:dmg,ph:rand(0,6),hp:1,gone:0});
}
function swatDrone(f){ if(!B||!B.al) return; for(const d of B.al.dr){ if(d.tgt!==f||d.gone>0) continue; if(Math.hypot(d.x-f.x,d.y-(f.y-30))<80){ alSwat(d,f); } } }
function alSwat(d,f){ d.gone=0.9; const a=Math.atan2(d.y-f.y,d.x-f.x); d.vx=Math.cos(a)*520; d.vy=-120+Math.sin(a)*200; text(d.x,d.y-18,'접시가 날아갔다!','#7affe0',13,0.9); burst(d.x,d.y,6,['#7affe0','#fff','#ffd24a'],160,6); if(thr('swat',0.2)){ tone('sine',1700,300,0.35,0.07); } }
function stepAlien(dt){
  if(!B) return; stepWfx(dt); const vs=alDuel();
  if(B.mf){ B.mf.t-=dt; if(B.mf.t<=0) B.mf=null; }
  if(B.fxs){ for(let i=B.fxs.length-1;i>=0;i--){ B.fxs[i].t-=dt; if(B.fxs[i].t<=0) B.fxs.splice(i,1); } }
  const fs=alTM()?TM.F:(vs?[VS.p,VS.a]:[B.hero]); for(const f of fs){ f.slowT=Math.max(0,(f.slowT||0)-dt); if(f.lassoT>0) f.lassoT-=dt; if(f.dazT>0) f.dazT-=dt; if(f.heavyT>0) f.heavyT-=dt; if(f.drawT>0) f.drawT-=dt; const gv=visGun(f)==='gat'; if(gv||f.spin>0){ f.spin=Math.max(0,(f.spin||0)-dt*(gv?0.9:3)); f.spinPh=(f.spinPh||0)+dt*(6+34*f.spin); } }
  if(!vs) for(const e of B.enemies){ if(e.slowT>0) e.slowT=Math.max(0,e.slowT-dt); if(e.lassoT>0) e.lassoT-=dt; }
  if(alInVS()&&VS.phase==='rend'&&!VS.rdRec){ VS.rdRec=true; if(VS.t>2&&VS.res) (VS.rd||(VS.rd=[])).push(VS.t); }
  if(vs&&!alAct()&&B.al&&!alGuest()){ B.al.sh.length=0; B.al.well=null; B.al.pud.length=0; B.al.dr.length=0; if(B.al.ex) B.al.ex.length=0; }
  if(B.al&&alAct()&&!alGuest()){ stepAlienCore(dt,vs); exStep(dt); }
  if(alGuest()) guestAnim(dt); exVis(dt);
  if(B.al){ for(let i=B.al.beam.length-1;i>=0;i--){ B.al.beam[i].t-=dt; if(B.al.beam[i].t<=0) B.al.beam.splice(i,1); } }
}
function stepAlienCore(dt,vs){
  const A=B.al, bd=alBounds();
  for(let i=A.sh.length-1;i>=0;i--){
    const s=A.sh[i]; s.x+=s.vx*dt; s.y+=s.vy*dt; s.life-=dt; s.cdT=Math.max(0,s.cdT-dt); s.rot=(s.rot||0)+dt*8; let end=null;
    const bnc=(s.t==='orb'||s.t==='crystal')&&s.bn>0;
    if(s.x<bd.x0||s.x>bd.x1){ if(bnc){ s.vx=-s.vx; s.x=clamp(s.x,bd.x0,bd.x1); alBounce(s); } else end='wall'; }
    if(!end&&(s.y<bd.y0||s.y>bd.y1)){ if(bnc&&s.bn>0){ s.vy=-s.vy; s.y=clamp(s.y,bd.y0,bd.y1); alBounce(s); } else end='wall'; }
    if(!end) for(const k of AR.rocks.slice()){ const d=Math.hypot(s.x-k.x,s.y-k.y); if(d<k.r+s.r*0.5){
        if(k.k!=='rock'&&k.hp>0) vsHitObj(k,s.d*0.6,s.own);
        if((s.t==='orb'||s.t==='crystal')&&s.bn>0){ const l=d||1, nx=(s.x-k.x)/l, ny=(s.y-k.y)/l; alReflect(s,nx,ny); s.x=k.x+nx*(k.r+s.r*0.5+1); s.y=k.y+ny*(k.r+s.r*0.5+1); alBounce(s); } else end='rock'; break; } }
    if(!end) for(const t of alFoes(s.own)){ const ty=t.y-(vs?2:0); if(vs&&t.inv>0) continue; const d=Math.hypot(t.x-s.x,ty-s.y); if(d<t.r+s.r){
        if(s.t==='orb'){ if(s.cdT>0) continue; alHurt(t,s.d,s.x-s.vx*0.01,s.y-s.vy*0.01,s.own,false); alFx(s.x,s.y,'orb',0.8);
          if(s.bn>0){ const l=d||1, nx=(s.x-t.x)/l, ny=(s.y-ty)/l; alReflect(s,nx,ny); s.x=t.x+nx*(t.r+s.r+1); s.y=ty+ny*(t.r+s.r+1); alBounce(s); s.cdT=0.3; } else end='hit'; }
        else if(s.t==='crystal'){ alHurt(t,s.d,s.x-s.vx*0.01,s.y-s.vy*0.01,s.own,false); alFx(s.x,s.y,'crystal',0.9); end='hit'; }
        else if(s.t==='hole'){ alHurt(t,s.d,s.x-s.vx*0.01,s.y-s.vy*0.01,s.own,false); end='hit'; }
        else if(s.t==='goo'){ alHurt(t,s.d,s.x-s.vx*0.01,s.y-s.vy*0.01,s.own,false); end='hit'; }
        break; } }
    if(!end&&s.life<=0) end='life';
    if(end){
      if(s.t==='hole') alWell(s.x,s.y,s.own);
      else if(s.t==='goo'){ const fo=alFoes(s.own); let px=s.x,py=s.y; for(const t of fo){ if(Math.hypot(t.x-s.x,t.y-s.y)<t.r+s.r+6){ px=t.x; py=t.y+(vs?10:t.r*0.5); } } alPuddle(px,py,s.own); }
      else if(end!=='life'||s.bn===0){ alFx(s.x,s.y,s.t==='orb'?'orb':'crystal',0.8); }
      A.sh.splice(i,1);
    }
  }
  // 중력우물: 사람과 탄을 끌어당긴 뒤 오므라들며 피해
  const w=A.well; if(w){ w.t-=dt; const pl=alTM()?alAll():(alInVS()?[VS.p,VS.a]:alFoes(w.own));
    for(const t of pl){ if(vs&&t.hp<=0) continue; const dx=w.x-t.x, dy=w.y-t.y, d=Math.hypot(dx,dy); if(d<w.r+t.r&&d>3){ const k=Math.min(d-2,100*dt*(1-0.4*d/(w.r+t.r))*(t.boss?0.3:1)); tryMove(t,t.x+dx/d*k,t.y+dy/d*k); } }
    const BL=[alTM()?TM.bullets:(vs?VS.bullets:B.bullets)]; if(!vs&&B.eb) BL.push(B.eb);
    for(const L of BL) for(const b of L){ const dx=w.x-b.x, dy=w.y-b.y, d=Math.hypot(dx,dy); if(d<w.r&&d>4){ const sp=Math.hypot(b.vx,b.vy)||1; b.vx+=dx/d*420*dt; b.vy+=dy/d*420*dt; const n=Math.hypot(b.vx,b.vy)||1; b.vx*=sp/n; b.vy*=sp/n; } }
    for(const s of A.sh){ if(s.t==='hole') continue; const dx=w.x-s.x, dy=w.y-s.y, d=Math.hypot(dx,dy); if(d<w.r&&d>4){ const sp=Math.hypot(s.vx,s.vy)||1; s.vx+=dx/d*420*dt; s.vy+=dy/d*420*dt; const n=Math.hypot(s.vx,s.vy)||1; s.vx*=sp/n; s.vy*=sp/n; } }
    if(!lowfx()&&Math.random()<dt*14){ const a=rand(0,6.28); addP({k:'dot',x:w.x+Math.cos(a)*w.r*0.9,y:w.y+Math.sin(a)*w.r*0.6,vx:-Math.cos(a)*90,vy:-Math.sin(a)*60,life:0.3,max:0.3,c:'#c9a6ff',s:3,rot:0,vr:0,g:0}); }
    if(w.t<=0){ A.well=null; alFx(w.x,w.y,'hole',1.1); if(thr('wellend',0.1)) { tone('sine',140,520,0.2,0.1); } shake(alInVS()&&w.own!==0?3:2);
      for(const t of alFoes(w.own)){ const ty=t.y-(vs?2:0); if(vs&&t.inv>0) continue; if(Math.hypot(t.x-w.x,ty-w.y)<w.r*0.85+t.r) alHurt(t,12*(alInVS()?(w.own===0?VS.p.dmgMul:VS.a.dmgMul):1),w.x,w.y,w.own,false); } } }
  // 젤리 웅덩이: 이동·구르기 40% 느리게, 초당 3 피해
  for(let i=A.pud.length-1;i>=0;i--){ const p=A.pud[i]; p.t-=dt; p.tk-=dt;
    const tick=p.tk<=0; if(tick) p.tk=1;
    for(const t of alFoes(p.own)){ if(Math.hypot(t.x-p.x,(t.y+8)-p.y)<p.r+t.r*0.6){ t.slowT=Math.max(t.slowT||0,0.25); if(tick&&!(vs&&t.inv>0)) alHurt(t,3,p.x,p.y,p.own,false); } }
    if(p.t<=0) A.pud.splice(i,1); }
  // 꼬마 접시: 목표 위에 머물며 4번 찌릿
  for(let i=A.dr.length-1;i>=0;i--){ const d=A.dr[i]; d.ph+=dt*3; d.fz=Math.max(0,d.fz-dt);
    if(d.gone>0){ d.gone-=dt; d.x+=d.vx*dt; d.y+=d.vy*dt; if(d.gone<=0) A.dr.splice(i,1); continue; }
    const t=d.tgt; if((t.hp!=null&&t.hp<=0)||t.dead){ d.gone=0.5; d.vx=0; d.vy=-160; continue; }
    d.t-=dt; const hx=t.x+Math.sin(d.ph*0.7)*20, hy=t.y-50+Math.sin(d.ph)*5, k=Math.min(1,dt*5); d.x+=(hx-d.x)*k; d.y+=(hy-d.y)*k;
    if(vs){ const L=alTM()?TM.bullets:VS.bullets; for(let j=L.length-1;j>=0;j--){ const b=L[j]; if((alTM()?b.team!==t.team:b.own!==t.id)) continue; if(Math.hypot(b.x-d.x,b.y-d.y)<15+b.r){ L.splice(j,1); if(alTM()) tmEv(['x',b.id]); d.gone=0.7; d.vx=b.vx*0.25; d.vy=b.vy*0.25-60; text(d.x,d.y-18,'접시 격추!','#7affe0',13,0.9); burst(d.x,d.y,8,['#7affe0','#fff','#ffd24a'],170,6); break; } } if(d.gone>0) continue; }
    d.zapT-=dt; if(d.zaps>0&&d.zapT<=0){ d.zaps--; d.zapT=0.9; d.fz=0.28; if(!(vs&&t.inv>0)){ alHurt(t,d.d,d.x,d.y,d.own,false); alFx(t.x,t.y-t.r-6,'zap',1); } else text(t.x,t.y-48,'피했다!','#bfe4ff',13,0.6); if(thr('zap',0.08)){ tone('sawtooth',1400,300,0.14,0.06); tone('sine',2400,1200,0.1,0.04,0.02); } if(!lowfx()) burst(t.x,t.y-t.r-4,4,['#7affe0','#fff'],120,4); }
    if(d.t<=0||(d.zaps<=0&&d.zapT<=-0.35)){ d.gone=0.6; d.vx=0; d.vy=-200; } }
}
function drawAlien(){
  const A=B.al; drawWfx(); if(!A) return; exDraw();
  for(const p of A.pud){ ctx.save(); ctx.globalAlpha=clamp(p.t/0.4,0,1)*0.92; HW.impactBurst(ctx,p.x,p.y,'goo',p.r/28); ctx.restore(); }
  const w=A.well; if(w){ const a=clamp(w.t/0.3,0,1)*clamp((w.max-w.t)/0.15+0.2,0,1), sc=w.r/72, spin=B.t*2.2;
    ctx.save(); ctx.translate(w.x,w.y); ctx.globalAlpha=a;
    // 은하 소용돌이
    ctx.save(); ctx.globalCompositeOperation='lighter';
    const rg=ctx.createRadialGradient(0,0,2,0,0,w.r*1.05); rg.addColorStop(0,'rgba(20,8,40,0.85)'); rg.addColorStop(0.35,'rgba(100,60,180,0.45)'); rg.addColorStop(1,'rgba(80,40,160,0)'); ctx.fillStyle=rg; ctx.beginPath(); ctx.ellipse(0,0,w.r,w.r*0.72,0,0,6.28); ctx.fill();
    ctx.rotate(spin);
    for(let arm=0;arm<3;arm++){ ctx.save(); ctx.rotate(arm*2.094); ctx.strokeStyle='rgba(200,160,255,0.55)'; ctx.lineWidth=2; ctx.beginPath();
      for(let i=0;i<18;i++){ const u=i/18, ang=u*4.2, rr=4+u*w.r*0.95; const px=Math.cos(ang)*rr, py=Math.sin(ang)*rr*0.7; i?ctx.lineTo(px,py):ctx.moveTo(px,py); }
      ctx.stroke(); ctx.restore(); }
    ctx.restore();
    ctx.save(); ctx.globalAlpha=a; ctx.rotate(B.t*3); HW.impactBurst(ctx,0,0,'hole',sc*(0.8+0.5*(w.t/w.max))); ctx.restore();
    if(!lowfx()){ for(let i=0;i<8;i++){ const ang=spin*1.7+i*0.785, rr=w.r*(0.25+0.6*((i*0.37+B.t)%1)); starPath(Math.cos(ang)*rr,Math.sin(ang)*rr*0.7,2.4,0); ctx.fillStyle=i%2?'#fff6c0':'#c9a6ff'; ctx.globalAlpha=a*0.85; ctx.fill(); } }
    // 일렁이는 고리
    ctx.globalAlpha=0.55*a; ctx.strokeStyle='#c9a6ff'; ctx.lineWidth=2; ctx.setLineDash([6,6]); ctx.lineDashOffset=-B.t*40;
    const pr=w.r*(0.5+0.5*w.t/w.max); ctx.beginPath(); ctx.ellipse(0,0,pr,pr*0.7,0,0,6.28); ctx.stroke();
    ctx.setLineDash([]); ctx.beginPath(); ctx.ellipse(0,0,pr*1.15,pr*0.82,0,0,6.28); ctx.strokeStyle='rgba(255,210,80,.4)'; ctx.stroke();
    ctx.restore(); }
  for(const s of A.sh){ const a=Math.atan2(s.vy,s.vx), wi=_W(s.t);
    ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.9;
    HW.drawTrail(ctx,s.x,s.y,a,lowfx()?36:58,wi.col,HW.trailKind(wi));
    ctx.restore();
    HW.drawBullet(ctx,s.x,s.y,a+(s.t==='crystal'?s.rot:0),s.t==='hole'?10:s.r+2,wi.col,wi.acc,HW.projKind(wi)); }
  for(const b of A.beam){ const a=clamp(b.t/b.max,0,1); ctx.save(); ctx.lineCap='round'; ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=0.28*a; ctx.strokeStyle='#7affe0'; ctx.lineWidth=22; ctx.beginPath(); ctx.moveTo(b.x0,b.y0); ctx.lineTo(b.x1,b.y1); ctx.stroke();
    ctx.globalAlpha=0.4*a; ctx.strokeStyle='#fff'; ctx.lineWidth=14; ctx.beginPath(); ctx.moveTo(b.x0,b.y0); ctx.lineTo(b.x1,b.y1); ctx.stroke();
    const g=ctx.createLinearGradient(b.x0,b.y0,b.x1,b.y1); g.addColorStop(0,'#f5ffff'); g.addColorStop(0.5,'#7affe0'); g.addColorStop(1,'#ff7ad2');
    ctx.globalAlpha=a; ctx.strokeStyle=g; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(b.x0,b.y0); ctx.lineTo(b.x1,b.y1); ctx.stroke();
    ctx.strokeStyle='#fff'; ctx.lineWidth=2.4; ctx.stroke();
    if(!lowfx()){ const dx=b.x1-b.x0, dy=b.y1-b.y0, len=Math.hypot(dx,dy)||1, ux=dx/len, uy=dy/len, px=-uy, py=ux;
      ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=1.2; ctx.beginPath();
      for(let i=0;i<7;i++){ const u=(i*0.16+(B.t*3)%1)%1, x=b.x0+ux*len*u, y=b.y0+uy*len*u, o=((i%2)?1:-1)*((i*5+B.t*40)%8); i?ctx.lineTo(x+px*o,y+py*o):ctx.moveTo(x,y); }
      ctx.stroke(); }
    ctx.restore(); }
  for(const d of A.dr){ ctx.save(); if(d.gone>0) ctx.rotate(0); const zap=d.fz>0; HW.drawMiniUfo(ctx,d.x,d.y,1.15,zap); if(d.gone>0){ ctx.globalAlpha=0.5; } if(zap&&d.tgt){ ctx.strokeStyle='#7affe0'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(d.x,d.y+8); ctx.lineTo(d.x+rand(-5,5),(d.y+d.tgt.y)/2); ctx.lineTo(d.tgt.x,d.tgt.y-d.tgt.r-2); ctx.stroke(); } ctx.restore(); }
}

/* =====================================================================
   우주선 보급 이벤트: 경고 링 → 접시 도착 → 빔으로 상자 내림 → 25초 뒤 안 부수면 회수
   ===================================================================== */
const UFO_DUR={warn:2.6,arrive:1.4,beam:1.3,hover:0.6,leave:1.2,rarrive:1.0,rbeam:1.2,rleave:1.2};
const UFO_RECALL=25;
const easeO=q=>1-Math.pow(1-clamp(q,0,1),3), easeI=q=>Math.pow(clamp(q,0,1),2.2);
function ufoFree(x,y,fs,minF){
  if(alDuel()){ if(x<AR.bx0+46||x>AR.bx1-46||y<AR.by0+50||y>AR.by1-46) return false; } else { if(x<46||x>W-46||y<TOP+60||y>H-90) return false; if(AR.area&&AR.area(x,y)===-1) return false; if(typeof connAt==='function'&&connAt(x,y)) return false; }
  for(const k of AR.rocks) if(Math.hypot(x-k.x,y-k.y)<k.r+44) return false;
  for(const b of AR.bushes||[]) if(Math.hypot(x-b.x,y-b.y)<b.r+30) return false;
  for(const f of fs) if(Math.hypot(x-f.x,y-f.y)<minF) return false;
  if(!alDuel()&&AR.zone&&!AR.boss&&Math.hypot(x-AR.zone.x,y-AR.zone.y)<(AR.zone.r||40)+58) return false;
  if(AR.div&&Math.abs(y-AR.cy)<AR.div.half+14+50) return false;
  return true;
}
function ufoPickSpots(){
  const vs=alDuel(), fs=alTM()?alAll():(vs?[VS.p,VS.a]:[B.hero]); const out=[];
  for(const minF of [90,60,0]){
    let best=null,bs=1e9;
    for(let i=0;i<90;i++){
      let x,y;
      if(vs){ const R0=AR.div?190:150; x=AR.cx+rand(-R0,R0); y=AR.div?AR.cy+AR.div.half+14+rand(60,170):AR.cy+rand(-R0*0.75,R0*0.75); }
      else { x=rand(W*0.2,W*0.8); y=rand(TOP+80,H-130); }
      if(!ufoFree(x,y,fs,minF)) continue;
      if(vs&&AR.div){ if(!ufoFree(x,2*AR.cy-y,fs,minF)) continue; }
      const sc=vs?Math.hypot(x-AR.cx,y-AR.cy):Math.hypot(x-W/2,y-(TOP+H)/2); if(sc<bs){ bs=sc; best={x,y}; }
    }
    if(best){ out.push(best); if(vs&&AR.div) out.push({x:best.x,y:2*AR.cy-best.y}); return out; }
  }
  return out;
}
function ufoPlan0(){
  B.al=null; B.fxs=[]; B.mf=null; B.ufo=null; B.ufoBn=0; B.wfx=[]; if(alInVS()) VS.rdRec=false;
  if(window.__noUfo) return;
  if(alInVS()){
    if(VS.ufoRound==null) VS.ufoRound=window.__ufoR||(Math.random()<0.5?1:2);
    if(!VS.ufoDone&&VS.round>=VS.ufoRound) { const rd=VS.rd||[], est=clamp(rd.length?rd.reduce((x,y)=>x+y,0)/rd.length:24,12,40); B.ufo={st:'wait',at:window.__ufoAt!=null?window.__ufoAt:Math.min(VS.limit,est)*rand(0.4,0.6)}; }
  } else {
    B.ufo={st:'wait',prog:window.__ufoAt!=null?-1:rand(0.4,0.6),at:window.__ufoAt!=null?window.__ufoAt:(B.boss?rand(20,32):rand(40,60))};
  }
}
function ufoCrateObj(id,x,y){ return {k:'crate',x,y,r:22,hp:90,maxHp:90,hit:0,blast:0,loot:true,lootId:id,alien:true}; }
function ufoStart(){
  const u=B.ufo, sp=ufoPickSpots(); if(!sp.length){ u.st='done'; return; }
  const rule=forcedSup()?null:curRule(), AL=rule?ruleIds(rule,ALIEN_IDS):ALIEN_IDS; if(!AL.length&&!window.__ufoId){ u.st='done'; return; }
  const id=window.__ufoId||AL[Math.floor(Math.random()*AL.length)];
  u.id=id; u.ships=sp.map((p,i)=>{ const hy=alDuel()?Math.max(AR.by0+22,p.y-170):Math.max(TOP+50,p.y-165); return {sx:p.x,sy:p.y,hx:p.x,hy,x:p.x-380,y:hy-140,c:null,id:id}; });
  u.st='warn'; u.pt=0; u.live=UFO_RECALL; u.started=B.t; B.ufoBn=2.8; if(window.__ufoStat) window.__ufoStat.start=(window.__ufoStat.start||0)+1;
  if(alInVS()){ VS.ufoCount=(VS.ufoCount||0)+1; const ai=VS.a.ai; ai.ufoGo=window.__aiUfo!=null?window.__aiUfo:(Math.random()<0.4+0.6*(VS.rv.loot||0.5)); }
  if(typeof sfx.warn==='function'){ sfx.warn(); setTimeout(()=>{ try{ if(B&&B.ufo===u) sfx.warn(); }catch(e){} },420); }
  tone('sine',500,1000,0.5,0.06,0.15); tone('sine',1000,500,0.5,0.05,0.65);
}
function ufoDropCrates(u){ if(alInVS()) VS.ufoDone=true; if(alTM()) TM.supDone=true; if(window.__ufoStat) window.__ufoStat.land=(window.__ufoStat.land||0)+1;
  for(const s of u.ships){ const c=ufoCrateObj(s.id,s.sx,s.sy); s.c=c; eAddRock(c);
    for(const f of alAll()){ const d=Math.hypot(f.x-c.x,f.y-c.y), m=c.r+(f.r||12)+3; if(d<m){ const l=d||1, ux=(f.x-c.x)/l, uy=(f.y-c.y)/l; if(d<1){ f.x=c.x+m; } else { f.x=c.x+ux*m; f.y=c.y+uy*m; } } }
    burst(c.x,c.y,10,['#7affe0','#fff','#c9a6ff','#ffe34c'],200,7); puff(c.x,c.y+8,5,'#e8d3a8'); addP({k:'ring',x:c.x,y:c.y,vx:0,vy:0,life:0.5,max:0.5,c:'#7affe0',s:52,rot:0,vr:0,g:0}); addLight(c.x,c.y,110,0.35); }
  AR.navDirty=true; shake(4); u.landed=true; u.live=UFO_RECALL; sfx.perfect&&sfx.perfect(); tone('sine',1568,1568,0.25,0.06,0.05);
}
function stepUfo(dt){
  supStep(dt);
  const u=B.ufo; if(!u||u.st==='done') return; if(B.ufoBn>0) B.ufoBn-=dt;
  if(alTM()&&TM.phase!=='fight') return;
  const vs=alInVS(); if(vs&&VS.phase!=='fight') return; if(!vs&&!alTM()&&(B.ended||B.over>0)) return;
  if(u.st==='wait'){
    let go=false; if(alTM()) go=TM.t>=u.at; else if(vs) go=VS.t>=u.at; else { const pr=Math.max(B.total?B.killed/B.total:0,B.zoneProg||0); go=(u.prog>=0&&!B.boss&&pr>=u.prog)||B.t>=u.at; }
    if(go) ufoStart(); return; }
  if(u.landed){ u.live-=dt; }
  u.pt+=dt; const D=UFO_DUR[u.st];
  const q=D?clamp(u.pt/D,0,1):0, nx=n=>{ u.st=n; u.pt=0; };
  for(const s of u.ships){
    if(u.st==='arrive'||u.st==='rarrive'){ const e=easeO(q); s.x=s.hx-380*(1-e); s.y=s.hy-140*(1-e)+Math.sin(B.t*5)*2; }
    else if(u.st==='leave'||u.st==='rleave'){ const e=easeI(q); s.x=s.hx+380*e; s.y=s.hy-150*e; }
    else { s.x=s.hx; s.y=s.hy+Math.sin(B.t*3)*3; }
  }
  if(u.st==='warn'&&u.pt>=D){ nx('arrive'); tone('sine',300,1400,0.8,0.05); }
  else if(u.st==='arrive'&&u.pt>=D){ nx('beam'); tone('sawtooth',160,320,1.3,0.04); }
  else if(u.st==='beam'&&u.pt>=D){ ufoDropCrates(u); nx('hover'); }
  else if(u.st==='hover'&&u.pt>=D){ nx('leave'); }
  else if(u.st==='leave'&&u.pt>=D){ nx('live'); }
  else if(u.st==='live'){
    const left=u.ships.filter(s=>s.c&&AR.rocks.includes(s.c));
    if(!left.length){ u.st='done'; return; }
    if(u.live<=0){ nx('rarrive'); for(const s of u.ships){ if(!(s.c&&AR.rocks.includes(s.c))) s.c=null; } text(left[0].sx,left[0].sy-50,'보급이 회수돼요!','#7affe0',14,1.2); tone('sine',1400,500,0.6,0.06); } }
  else if(u.st==='rarrive'&&u.pt>=D){ nx('rbeam'); for(const s of u.ships){ if(s.c){ const i=AR.rocks.indexOf(s.c); if(i>=0) AR.rocks.splice(i,1); s.rc=s.c; } } AR.navDirty=true; tone('sawtooth',320,160,1.2,0.04); }
  else if(u.st==='rbeam'&&u.pt>=D){ for(const s of u.ships){ if(s.rc){ burst(s.sx,s.sy-80,8,['#7affe0','#fff'],150,6); s.rc=null; } } u.recalled=true; nx('rleave'); }
  else if(u.st==='rleave'&&u.pt>=D){ u.st='done'; if(window.__ufoStat) window.__ufoStat.recall=(window.__ufoStat.recall||0)+1; }
}
function ufoPseudo(a){
  const u=B.ufo; if(!u||!u.ships||!['warn','arrive','beam'].includes(u.st)) return null;
  let best=null,bd=1e9; const side=AR.div?Math.sign(a.y-AR.cy):0;
  for(const s of u.ships){ if(side&&Math.sign(s.sy-AR.cy)!==side) continue; const d=Math.hypot(s.sx-a.x,s.sy-a.y); if(d<bd){ bd=d; best=s; } }
  return best?{x:best.sx,y:best.sy,r:22,alien:true,pseudo:true}:null;
}
function ufoAIpick(a){
  if(!a.ai.ufoGo) return null; const side=AR.div?Math.sign(a.y-AR.cy):0;
  let best=null,bd=1e9; for(const k of AR.rocks){ if(!k.alien&&!k.sup) continue; if(side&&Math.sign(k.y-AR.cy)!==side) continue; const d=Math.hypot(k.x-a.x,k.y-a.y); if(d<bd){ bd=d; best=k; } }
  return best||ufoPseudo(a)||supPseudo(a);
}
function aiCrateTarget2(a,lt,seen,dist,th){
  const ai=a.ai; if(lt||ai.mode!=='engage'||ai.melee||a.mag<=0||a.reload>0||th) return null;
  const al=ufoAIpick(a); if(al){ if(seen&&dist<150) return null; return al; }
  if(!a.sp&&(!seen||dist>260)) return aiCrateTarget(a); return null;
}
function drawAlienCrateObj(k){
  const dm=1-k.hp/k.maxHp, pu=0.5+0.5*Math.sin(B.t*4); softShadow(ctx,k.x,k.y+k.r*0.85,k.r*1.35,k.r*0.45,0.32);
  ctx.save(); ctx.translate(0,Math.sin(B.t*2.4+k.x)*1.5); HW.drawAlienCrate(ctx,k.x,k.y-2,k.r/16*0.95,B.t);
  ctx.restore();
  if(dm>0.3){ ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(k.x-k.r*0.5,k.y-k.r*0.9); ctx.lineTo(k.x-k.r*0.2,k.y-k.r*0.3); ctx.lineTo(k.x-k.r*0.6,k.y+k.r*0.2); ctx.stroke(); }
  if(dm>0.65){ ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(k.x+k.r*0.4,k.y-k.r*0.2); ctx.lineTo(k.x+k.r*0.1,k.y+k.r*0.5); ctx.lineTo(k.x+k.r*0.5,k.y+k.r*0.9); ctx.stroke(); }
  starPath(k.x,k.y-k.r-12+pu*2,5+pu,B.t); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle='#7affe0'; ctx.stroke();
}
/* 땅에 그리는 것: 경고 링 */
function drawUfoGround(){
  supDrawGround();
  const u=B.ufo; if(!u||!u.ships||!['warn','arrive','beam'].includes(u.st)) return;
  for(const s of u.ships){ const pu=0.5+0.5*Math.sin(B.t*9), a=u.st==='warn'?(0.82+0.18*pu):1, rr0=u.st==='beam'?46:62; ctx.save(); ctx.globalAlpha=0.16+0.1*pu; ctx.fillStyle='#7affe0'; ctx.beginPath(); ctx.ellipse(s.sx,s.sy+4,rr0*0.95,rr0*0.4,0,0,6.28); ctx.fill(); ctx.globalAlpha=clamp(a,0,1); HW.drawWarningRing(ctx,s.sx,s.sy+4,rr0,B.t); ctx.restore(); }
}
/* 하늘에 그리는 것: 접시 · 빔 · 내려오는/올라가는 상자 */
function drawUfoSky(){
  supDrawSky();
  const u=B.ufo; if(!u||!u.ships||u.st==='done'||u.st==='wait'||u.st==='warn'||u.st==='live') return;
  for(const s of u.ships){
    const q=clamp(u.pt/(UFO_DUR[u.st]||1),0,1); let alpha=1; if(u.st==='leave'||u.st==='rleave') alpha=1-easeI(q)*0.7;
    const beamOn=(u.st==='beam'||u.st==='rbeam'), top=s.hy+16, bot=s.sy+10;
    if(beamOn){ const g=Math.min(1,q*4), y1=top+(bot-top)*g; ctx.save(); ctx.globalAlpha=0.9; if(lowfx()) ctx.globalAlpha=0.6; HW.drawBeamColumn(ctx,s.x,top,y1,B.t); ctx.restore();
      if(u.st==='beam'){ const z=(1-easeO(q))*(s.sy-top-8); HW.drawAlienCrate(ctx,s.sx,s.sy-z,1.25,B.t); }
      else { const z=easeI(q)*(s.sy-top-8); if(s.rc) HW.drawAlienCrate(ctx,s.sx,s.sy-z,1.25*(1-0.4*q),B.t); } }
    ctx.save(); ctx.globalAlpha=alpha; HW.drawUFO(ctx,s.x,s.y,0.62,B.t); ctx.restore();
  }
}
/* 화면 위 안내: 배너 · 멀리 있을 때 방향 화살표 */
function drawUfoHud(){
  supHud();
  const u=B.ufo; if(!u) return;
  if(B.ufoBn>0){ const k=B.ufoBn, a=clamp(k/0.4,0,1)*clamp((2.8-k)/0.15,0,1), pop=1+Math.max(0,0.3-(2.8-k))*0.6; ctx.save(); ctx.globalAlpha=a; ctx.translate(W/2-(W<800?65:0),H*0.2+10); ctx.scale(pop,pop);
    rr(-124,-21,248,42,13); ctx.fillStyle='#3b2a2a'; ctx.fill(); rr(-119,-16,238,32,10); ctx.fillStyle='#ffcf4a'; ctx.fill(); rr(-119,-16,238,12,8); ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fill();
    T('외계 보급이다!',0,1,21,'#3b2a2a','center',0); ctx.restore(); }
  if(alDuel()&&u.ships&&['warn','arrive','beam','hover','leave','live'].includes(u.st)){
    const p=VS.p; for(const s of u.ships){ if(AR.div&&Math.sign(s.sy-AR.cy)!==Math.sign(p.y-AR.cy)) continue; const sx=s.sx-CAM.x, sy=s.sy-CAM.y; if(sx>16&&sx<W-16&&sy>TOP&&sy<H-16) continue;
      const a=Math.atan2(sy-H/2,sx-W/2), ex=clamp(W/2+Math.cos(a)*W,26,W-26-(W<800?130:0)), ey=clamp(H/2+Math.sin(a)*H,70,H-26); ctx.save(); ctx.translate(ex,ey); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(12,0); ctx.lineTo(-8,-9); ctx.lineTo(-8,9); ctx.closePath(); outlineFill('#7affe0',2.4); ctx.restore(); T('보급',ex,ey-14,9,'#d8fff4','center',3); }
  }
}
