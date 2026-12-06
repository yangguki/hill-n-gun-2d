
/* =================== 아이콘 (코드로 그림) =================== */
const iconCache={};
function withCtx(c,fn){ const o=ctx; ctx=c; try{ fn(); } finally { ctx=o; } }
function iconFor(id,bgc){
  const key=id+(bgc||''); if(iconCache[key]) return iconCache[key];
  const c=document.createElement('canvas'); c.width=c.height=112; const x=c.getContext('2d'); x.scale(2,2);
  const pal={ric:'#ffe38a',ricdmg:'#ffe38a',wall:'#ffe38a',boom:'#ffc9a0',cluster:'#ffc9a0',powder:'#ffc9a0',highcrit:'#ffd0a0',wind:'#ffd0a0',capture:'#ffd0a0',rollrl:'#bfe4ff',boot:'#bfe4ff',rollinv:'#bfe4ff',
    eye:'#ffd0dc',vital:'#ffd0dc',luckyshot:'#ffd0dc',vest:'#c8f3d4',bandage:'#c8f3d4',candy:'#c8f3d4',mag:'#e8e0ff',fast:'#e8e0ff',dmg:'#e8e0ff',pierce:'#e8e0ff',rate:'#e8e0ff',lucky:'#fff0a0',haggle:'#fff0a0',
    lock:'#e0d6c4',herb:'#c8f3d4',wagon:'#ffe9c8',camp:'#ffd9b0',duel:'#d8ecff',hat:'#e8d8c0',card:'#fff0c8',star:'#fff0a0'};
  withCtx(x,()=>{
    const g=x.createRadialGradient(22,20,4,27,27,26); g.addColorStop(0,'#fff'); g.addColorStop(0.35,bgc||pal[id]||'#fff'); g.addColorStop(1,bgc||pal[id]||'#fff');
    x.beginPath(); x.arc(27,27,24,0,6.3); x.fillStyle=g; x.fill(); x.lineWidth=2.6; x.strokeStyle=INK; x.stroke();
    x.save(); x.translate(27,27); drawIconBody(id); x.restore();
  });
  const url=c.toDataURL(); iconCache[key]=url; return url;
}
function bolt(){ ctx.beginPath(); ctx.moveTo(3,-15); ctx.lineTo(-9,3); ctx.lineTo(-1,3); ctx.lineTo(-4,15); ctx.lineTo(9,-4); ctx.lineTo(1,-4); ctx.closePath(); }
function dynStick(rot,s){ ctx.save(); ctx.rotate(rot); ctx.scale(s,s); rr(-5,-9,10,20,3); outlineFill('#e8573f',2.2); ctx.fillStyle='#fff3d0'; ctx.fillRect(-5,-2,10,3); ctx.beginPath(); ctx.moveTo(0,-9); ctx.quadraticCurveTo(4,-14,8,-13); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); ell(8.5,-13.5,3,3,'#ffe34c',1.4); ctx.restore(); }
function drawIconBody(id){
  const st=(w,col)=>{ ctx.lineWidth=w; ctx.strokeStyle=col||INK; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.stroke(); };
  if(id==='ric'||id==='ricdmg'){ ctx.beginPath(); ctx.moveTo(-14,10); ctx.lineTo(-2,-8); ctx.lineTo(6,6); ctx.lineTo(15,-10); st(4.5); st(2.5,'#ff9a3c'); ctx.beginPath(); ctx.moveTo(15,-10); ctx.lineTo(9,-9); ctx.moveTo(15,-10); ctx.lineTo(14,-4); st(3.5); if(id==='ricdmg'){ starPath(-2,-8,6,0); outlineFill('#ffe34c',1.6); starPath(6,6,6,0); outlineFill('#ffe34c',1.6); } }
  else if(id==='wall'){ rr(8,-16,8,32,2); outlineFill('#b9a38a',2.2); ctx.beginPath(); ctx.moveTo(-14,-12); ctx.lineTo(7,0); ctx.lineTo(-14,12); st(4); st(2,'#ffe34c'); }
  else if(id==='boom'){ dynStick(-0.5,1); }
  else if(id==='cluster'){ dynStick(-0.6,0.7); ctx.save(); ctx.translate(-8,4); dynStick(0.3,0.6); ctx.restore(); ctx.save(); ctx.translate(9,6); dynStick(0.9,0.6); ctx.restore(); }
  else if(id==='powder'){ ctx.beginPath(); ctx.moveTo(-14,8); ctx.lineTo(4,-2); st(5); st(2.5,'#e6a64c'); starPath(8,-4,10,0.2); outlineFill('#ffb347',2); starPath(8,-4,5,0.2); ctx.fillStyle='#fff3a0'; ctx.fill(); }
  else if(id==='highcrit'||id==='wind'){ ctx.beginPath(); ctx.moveTo(-15,12); ctx.lineTo(-3,-8); ctx.lineTo(4,2); ctx.lineTo(9,-4); ctx.lineTo(17,12); ctx.closePath(); outlineFill('#e9b56f',2.4); if(id==='highcrit'){ starPath(8,-12,8,0); outlineFill('#ffe34c',1.6); } else { for(const y of[-14,-7]){ ctx.beginPath(); ctx.moveTo(-14,y); ctx.quadraticCurveTo(2,y-5,12,y); st(2.4,'#fff'); } } }
  else if(id==='capture'){ ctx.beginPath(); ctx.moveTo(-8,14); ctx.lineTo(-8,-14); st(3); ctx.beginPath(); ctx.moveTo(-8,-14); ctx.lineTo(12,-8); ctx.lineTo(-8,-1); ctx.closePath(); outlineFill('#ffd42a',2.4); }
  else if(id==='rollrl'){ ctx.beginPath(); ctx.arc(0,0,11,0.3,5.4); st(5); st(3,'#4da3e8'); ctx.beginPath(); ctx.moveTo(8,-12); ctx.lineTo(13,-4); ctx.lineTo(4,-5); ctx.closePath(); outlineFill('#4da3e8',1.5); }
  else if(id==='boot'){ ctx.beginPath(); ctx.moveTo(-8,-14); ctx.lineTo(2,-14); ctx.lineTo(2,2); ctx.lineTo(14,8); ctx.lineTo(14,14); ctx.lineTo(-8,14); ctx.closePath(); outlineFill('#b9784a',2.4); ctx.beginPath(); ctx.moveTo(-14,-4); ctx.lineTo(-10,-4); ctx.moveTo(-15,3); ctx.lineTo(-10,3); st(2.2); }
  else if(id==='rollinv'){ for(let i=2;i>=0;i--){ ctx.globalAlpha=1-i*0.3; ctx.beginPath(); ctx.arc(-8+i*-0+i*6-6,0,9,0,6.3); outlineFill('#79d9a2',2); } ctx.globalAlpha=1; ctx.beginPath(); ctx.arc(8,0,10,0,6.3); outlineFill('#79d9a2',2.4); }
  else if(id==='eye'){ ctx.beginPath(); ctx.moveTo(-16,0); ctx.quadraticCurveTo(0,-14,16,0); ctx.quadraticCurveTo(0,14,-16,0); outlineFill('#fff',2.4); ell(0,0,6,6,'#5a8ad0',2); ell(0,0,2.6,2.6,INK,0); ell(-2,-2,1.2,1.2,'#fff',0); }
  else if(id==='vital'){ ctx.beginPath(); ctx.arc(0,0,13,0,6.3); st(3); ctx.beginPath(); ctx.arc(0,0,6,0,6.3); st(3,'#ff7a5c'); ctx.beginPath(); ctx.moveTo(-17,0); ctx.lineTo(-9,0); ctx.moveTo(17,0); ctx.lineTo(9,0); ctx.moveTo(0,-17); ctx.lineTo(0,-9); ctx.moveTo(0,17); ctx.lineTo(0,9); st(3); }
  else if(id==='luckyshot'){ ctx.beginPath(); ctx.moveTo(-5,12); ctx.lineTo(-5,-3); ctx.quadraticCurveTo(0,-14,5,-3); ctx.lineTo(5,12); ctx.closePath(); outlineFill('#e6a64c',2.2); starPath(10,-10,7,0.3); outlineFill('#ffe34c',1.6); }
  else if(id==='herb'){ ctx.save(); ctx.rotate(-0.55); ctx.beginPath(); ctx.moveTo(0,13); ctx.quadraticCurveTo(-15,2,-2,-16); ctx.quadraticCurveTo(9,0,0,13); ctx.closePath(); outlineFill('#5aaa4a',2.4);
    ctx.beginPath(); ctx.moveTo(0,12); ctx.quadraticCurveTo(-3,0,0,-12); ctx.lineWidth=1.7; ctx.strokeStyle='#2f6a28'; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(7,3); ctx.rotate(0.75); ctx.beginPath(); ctx.moveTo(0,11); ctx.quadraticCurveTo(-12,1,1,-14); ctx.quadraticCurveTo(8,1,0,11); ctx.closePath(); outlineFill('#8fe3a8',2.2);
    ctx.beginPath(); ctx.moveTo(0,10); ctx.quadraticCurveTo(-2,0,0,-10); ctx.lineWidth=1.5; ctx.strokeStyle='#2f7a3f'; ctx.stroke(); ctx.restore(); }
  else if(id==='vest'||id==='bandage'||id==='candy'){ if(id==='bandage'){ ctx.save(); ctx.rotate(-0.6); rr(-15,-6,30,12,5); outlineFill('#fff4d6',2.4); ctx.restore(); plusPath(0,0,6); outlineFill('#4fcf86',1.6); } else if(id==='candy'){ starPath(0,0,15,0); outlineFill('#ffe38a',2.4); plusPath(0,1,6); outlineFill('#4fcf86',1.6); } else { plusPath(0,0,14); outlineFill('#4fcf86',2.6); } }
  else if(id==='mag'){ for(const dx of[-10,0,10]){ ctx.beginPath(); ctx.moveTo(dx-4,12); ctx.lineTo(dx-4,-5); ctx.quadraticCurveTo(dx,-15,dx+4,-5); ctx.lineTo(dx+4,12); ctx.closePath(); outlineFill('#e6a64c',2); } }
  else if(id==='dmg'){ ctx.beginPath(); for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?7:15; ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);} ctx.closePath(); outlineFill('#ff8f6b',2.4); }
  else if(id==='fast'){ bolt(); outlineFill('#ffd42a',2.4); }
  else if(id==='rate'){ ctx.save(); ctx.translate(-5,0); bolt(); outlineFill('#ffd42a',2); ctx.restore(); ctx.save(); ctx.translate(7,2); ctx.scale(0.7,0.7); bolt(); outlineFill('#ffb347',2.4); ctx.restore(); }
  else if(id==='pierce'){ ctx.beginPath(); ctx.moveTo(-15,0); ctx.lineTo(13,0); st(4); ctx.beginPath(); ctx.moveTo(15,0); ctx.lineTo(7,-6); ctx.lineTo(7,6); ctx.closePath(); outlineFill('#8f7fd0',2); ctx.beginPath(); ctx.arc(-3,0,7,0,6.3); outlineFill('rgba(255,255,255,.7)',2); }
  else if(id==='lucky'){ ell(0,0,13,13,'#ffd42a',2.6); ctx.beginPath(); ctx.arc(0,0,7,0,6.3); st(2,'#d9a000'); }
  else if(id==='haggle'){ ell(-5,3,10,10,'#ffd42a',2.4); T('$',-5,3,12,INK,'center',0); ctx.beginPath(); ctx.moveTo(6,-14); ctx.lineTo(15,-5); st(3); ctx.beginPath(); ctx.moveTo(15,-14); ctx.lineTo(6,-5); st(3); }
  else if(id==='lock'){ rr(-11,-2,22,16,4); outlineFill('#b9a98f',2.6); ctx.beginPath(); ctx.arc(0,-3,7,Math.PI,0); st(3); ell(0,6,2.4,2.4,INK,0); }
  else if(id==='wagon'){ rr(-14,-8,28,14,3); outlineFill('#c98f5a',2.4); ell(-8,10,5,5,'#8a5a38',2.4); ell(8,10,5,5,'#8a5a38',2.4); ctx.beginPath(); ctx.moveTo(-14,-8); ctx.quadraticCurveTo(0,-20,14,-8); outlineFill('#fff',2.4); }
  else if(id==='camp'){ ctx.beginPath(); ctx.moveTo(0,-14); ctx.quadraticCurveTo(12,-2,6,8); ctx.quadraticCurveTo(0,14,-6,8); ctx.quadraticCurveTo(-12,-2,0,-14); outlineFill('#ff9a3c',2.4); ctx.beginPath(); ctx.moveTo(0,-4); ctx.quadraticCurveTo(5,2,2,7); ctx.quadraticCurveTo(-3,7,-3,2); ctx.closePath(); ctx.fillStyle='#ffe34c'; ctx.fill(); ctx.beginPath(); ctx.moveTo(-14,13); ctx.lineTo(14,9); ctx.moveTo(-14,9); ctx.lineTo(14,13); st(3.5,'#8a5a38'); }
  else if(id==='duel'){ for(const s of[-1,1]){ ctx.save(); ctx.scale(s,1); ctx.beginPath(); ctx.moveTo(-2,6); ctx.lineTo(-2,-6); ctx.lineTo(13,-6); ctx.lineTo(13,0); ctx.lineTo(5,0); ctx.lineTo(5,10); ctx.lineTo(-2,10); ctx.closePath(); outlineFill('#8aa3c4',2.2); ctx.restore(); } }
  else if(id==='hat'){ ell(0,6,17,6,'#6b5a45',2.4); ctx.beginPath(); ctx.moveTo(-9,6); ctx.quadraticCurveTo(-9,-12,0,-11); ctx.quadraticCurveTo(9,-12,9,6); ctx.closePath(); outlineFill('#8a7560',2.2); }
  else if(id==='card'){ ctx.save(); ctx.rotate(-0.15); rr(-10,-14,20,28,4); outlineFill('#fffaea',2.4); starPath(0,0,7,0); outlineFill('#ffcf1f',1.6); ctx.restore(); }
  else if(id==='star'){ starPath(0,0,14,0); outlineFill('#ffe34c',2.4); }
  else if(GUNS[id]){ ctx.save(); ctx.scale(0.95,0.95); ctx.translate(-14,2); gunSprite(id); ctx.restore(); }
}

/* =================== 지형 (지역마다 다름) =================== */
const TOP=58;
let AR={kind:'desert',area:()=>0,conns:[],high:[1],zone:{x:433,y:230,r:46},rails:[],lanterns:[],rocks:[],bushes:[]};
function buildArena(ri,boss){
  const reg=REGIONS[ri], kind=reg.id; AR={kind,ri,boss,conns:[],high:[1],rails:[],lanterns:[],rocks:[],bushes:[]};
  if(kind==='desert'){
    const cx=W/2, cy=TOP+Math.round((H-TOP)*0.5)+4, rx=Math.min(168,W*0.2), ry=82; Object.assign(AR,{cx,cy,rx,ry});
    AR.area=(x,y)=>{ const a=(x-cx)/rx,b=(y-cy)/ry; return a*a+b*b<1?1:0; };
    AR.conns=[
      {x:cx-rx-34,y:cy+2,w:66,h:46,ends:{0:{x:cx-rx-30,y:cy+25},1:{x:cx-rx+32,y:cy+25}},k:'ramp'},
      {x:cx+rx-32,y:cy+2,w:66,h:46,ends:{0:{x:cx+rx+30,y:cy+25},1:{x:cx+rx-32,y:cy+25}},k:'ramp'},
      {x:cx-24,y:cy+ry-30,w:48,h:56,ends:{0:{x:cx,y:cy+ry+22},1:{x:cx,y:cy+ry-26}},k:'ramp'}];
    AR.zone={x:cx,y:cy-4,r:46};
    if(boss) AR.rocks=[{x:W*0.12,y:cy+30,r:25},{x:W*0.88,y:cy+30,r:25},{x:W*0.3,y:H-50,r:20},{x:W*0.7,y:H-50,r:20}];
    else AR.rocks=[{x:W*0.12,y:H-110,r:18},{x:W*0.9,y:TOP+60,r:16}];
  } else if(kind==='canyon'){
    const gy=TOP+Math.round((H-TOP)*0.46), half=22; Object.assign(AR,{gy,half});
    AR.area=(x,y)=>y<gy-half?1:(y>gy+half?0:-1);
    for(const bx of[W*0.2,W*0.5,W*0.8]) AR.conns.push({x:bx-19,y:gy-half-22,w:38,h:2*half+44,ends:{1:{x:bx,y:gy-half-12},0:{x:bx,y:gy+half+12}},k:'bridge'});
    AR.zone={x:W*0.5,y:Math.round((TOP+gy-half)/2)+10,r:44};
    AR.rocks=boss?[{x:W*0.33,y:gy+half+66,r:22},{x:W*0.67,y:gy+half+66,r:22}]:[{x:W*0.34,y:gy+half+60,r:20},{x:W*0.66,y:gy+half+60,r:20}];
  } else {
    const cy=TOP+Math.round((H-TOP)*0.42), hw=Math.min(190,W*0.24), px1=W/2-hw, px2=W/2+hw, py1=cy-54, py2=cy+38; Object.assign(AR,{cy,px1,px2,py1,py2});
    AR.area=(x,y)=>(x>px1&&x<px2&&y>py1&&y<py2)?1:0;
    AR.conns=[{x:px1+12,y:py2-26,w:44,h:60,ends:{1:{x:px1+34,y:py2-16},0:{x:px1+34,y:py2+24}},k:'ladder'},
              {x:px2-56,y:py2-26,w:44,h:60,ends:{1:{x:px2-34,y:py2-16},0:{x:px2-34,y:py2+24}},k:'ladder'},
              {x:W/2-22,y:py2-26,w:44,h:60,ends:{1:{x:W/2,y:py2-16},0:{x:W/2,y:py2+24}},k:'ladder'}];
    AR.zone={x:W/2,y:cy-12,r:44};
    if(!boss){ const r1=py2+62; AR.rails.push(r1); if(H-46>r1+78) AR.rails.push(H-46); }
    AR.lanterns=[{x:px1+6,y:py1-4},{x:px2-6,y:py1-4},{x:26,y:H*0.62},{x:W-26,y:H*0.62},{x:W*0.25,y:H-30},{x:W*0.75,y:H-30}];
    AR.rocks=boss?[{x:W*0.14,y:H-120,r:22},{x:W*0.86,y:H-120,r:22}]:[];
  }
}
const areaAt=(x,y)=>AR.area(x,y);
const inRect=(r,x,y)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
const connAt=(x,y)=>AR.conns.find(r=>inRect(r,x,y));
function okMove(e,nx,ny){
  if(nx<(AR.bx0||14)||nx>(AR.bx1||W-14)||ny<(AR.by0||TOP)||ny>(AR.by1||H-18)) return false;
  if(AR.div&&ny>AR.div.y0-(e.r||10)*0.5&&ny<AR.div.y1+(e.r||10)*0.5) return false;
  for(const k of AR.rocks){ if(Math.hypot(nx-k.x,ny-k.y)<k.r+(e.r||10)*0.7) return false; }
  if(e.fly) return true;
  const a=areaAt(e.x,e.y), b=areaAt(nx,ny), cn=connAt(nx,ny);
  if(b===-1&&!cn) return false;
  if(a===b) return true;
  return !!(cn&&connAt(e.x,e.y));
}
function tryMove(e,nx,ny){
  if(okMove(e,nx,ny)){e.x=nx;e.y=ny;return true;}
  if(okMove(e,nx,e.y)){e.x=nx;return true;}
  if(okMove(e,e.x,ny)){e.y=ny;return true;}
  return false;
}
function navTo(e,tx,ty){
  if(e.fly) return {x:tx,y:ty};
  const ae=areaAt(e.x,e.y), at=areaAt(tx,ty), ce=connAt(e.x,e.y), ct=connAt(tx,ty);
  if(ae===at&&ae!==-1) return {x:tx,y:ty};
  if(ce){ if(ct===ce) return {x:tx,y:ty}; const end=ce.ends[at]; return end||{x:tx,y:ty}; }
  if(ct&&ct.ends[ae]) return ct.ends[ae];
  let best=null,bc=1e9; for(const c of AR.conns){ const a=c.ends[ae], b=c.ends[at]; if(!a||!b) continue; const cost=Math.hypot(e.x-a.x,e.y-a.y)+Math.hypot(b.x-tx,b.y-ty); if(cost<bc){bc=cost;best=a;} }
  return best||{x:tx,y:ty};
}
function validSpawn(){
  for(let i=0;i<14;i++){ const side=pick(['l','r','b','t','l','r']); let x,y;
    if(side==='l'){x=18;y=rand(TOP+20,H-80);} else if(side==='r'){x=W-18;y=rand(TOP+20,H-80);} else if(side==='b'){x=rand(30,W-30);y=H-24;} else {x=rand(30,W-30);y=TOP+8;}
    const a=areaAt(x,y); if(a===-1) continue; if(AR.kind!=='canyon'&&a===1) continue; if(B&&Math.hypot(x-B.hero.x,y-B.hero.y)<120) continue; return {x,y}; }
  return {x:18,y:H-100};
}

/* =================== 스탯 =================== */
function heroHigh(){ const h=B&&B.hero; return !!(h&&AR.high.includes(areaAt(h.x,h.y))&&!connAt(h.x,h.y)); }
let _gsT=-1,_gs=null;
function gunStats(){
  const _hsp=B&&B.hero&&B.hero.sp?B.hero.sp.id:null;
  if(B&&_gsT===B.t&&_gs&&_gs.gun===R.gun&&_gs.spid===_hsp) return _gs;
  const g=GUNS[R.gun], c=R.cards, inZone=!!(B&&B.inZone), high=B?heroHigh():false, lv=gunLv(R.gun);
  const zb=inZone?(1.35+0.15*(c.capture||0)):1, hb=high?(1+0.15*(c.wind||0))*(syn('고지대')?1.4:1):1;
  const s={gun:R.gun,high,
    dmg:g.dmg*(1+0.15*lv)*(1+0.2*(c.dmg||0))*zb*hb*jDmgMul()*gDmgB(R.gun),
    mag:g.mag+lv*(g.id==='dual'?2:1)+2*(c.mag||0)+perm('mag')+(syn('사격')?2:0),
    rate:g.rate*(1+0.15*(c.rate||0))*(syn('사격')?1.25:1),
    reload:g.reload*Math.pow(0.75,c.fast||0)*(1-0.08*perm('reload')),
    crit:g.crit+0.1*(c.eye||0)+((high||inZone)?0.3*(c.highcrit||0):0)+(inZone?0.15:0),
    critMul:2+0.6*(c.vital||0),
    pierce:g.pierce+(c.pierce||0)+(high&&syn('고지대')?1:0),
    ric:syn('도탄')?99:(c.ric||0), ricMul:syn('도탄')?0.9:(c.ricdmg?0.95:0.7),
    wall:c.wall?1:0, powder:0.12*(c.powder||0),
    pellets:g.pellets, spread:g.spread, range:g.range*(high?1+0.25*(c.wind||0):1), spd:g.spd, spid:_hsp};
  if(_hsp&&(SPG[_hsp].alien||SPG[_hsp].era)){ const S=SPG[_hsp], g=S.g; s.dmg=g.dmg*0.55*(1+0.2*(c.dmg||0))*zb*hb; s.mag=Math.max(1,Math.min(g.mag,B.hero.sp.ammo)); s.rate=g.rate*(1+0.15*(c.rate||0)); s.reload=g.reload*Math.pow(0.75,c.fast||0); s.pellets=g.pellets; s.spread=g.spread; s.range=g.range*(high?1+0.25*(c.wind||0):1); s.spd=g.spd; s.crit=0; s.pierce=0; }
  else if(_hsp){ const S=SPG[_hsp], g2=GUNS[S.look]; s.dmg=g2.dmg*S.dm*(1+0.2*(c.dmg||0))*zb*hb; s.mag=Math.max(1,Math.min(Math.max(2,Math.round(g2.mag*S.mg)),B.hero.sp.ammo)); s.rate=g2.rate*S.rm*(1+0.15*(c.rate||0)); s.reload=g2.reload*S.rl*Math.pow(0.75,c.fast||0); s.pellets=g2.pellets+(S.pel||0); s.spread=g2.spread; s.range=g2.range*S.rng*(high?1+0.25*(c.wind||0):1); s.spd=g2.spd; s.crit=Math.max(s.crit,0.1); s.pierce=Math.max(s.pierce,g2.pierce); }
  if(jYeoni()){ s.rate*=1.25; s.dmg*=0.84; s.spread*=0.55; s.yn=1; }
  if(B){ _gsT=B.t; _gs=s; } return s;
}

/* v4: 캠페인 지형 — 덤불(은폐) · 부술 수 있는 상자/통 */
function addCampaignTerrain(){
  const A=AR, S=A.zone, sx=W*0.5, sy=H-64; const sp=seeded(11+A.ri*7+(A.boss?3:0));
  const okSpot=(x,y,r)=>{ if(x<26||x>W-26||y<TOP+24||y>H-30) return false; if(A.area(x,y)===-1) return false; if(connAt(x,y)) return false; if(Math.hypot(x-S.x,y-S.y)<(S.r||40)+r+26&&!A.boss) return false; if(Math.hypot(x-sx,y-sy)<r+70) return false;
    for(const k of A.rocks) if(Math.hypot(x-k.x,y-k.y)<k.r+r+22) return false; for(const b of A.bushes) if(Math.hypot(x-b.x,y-b.y)<b.r+r+10) return false; if(A.high&&A.high.length&&A.area(x,y)>=1&&A.kind!=='desert') return false; return true; };
  const tryAdd=(n,mk,r)=>{ let t=0,c=0; while(c<n&&t++<80){ const x=26+sp()*(W-52), y=TOP+24+sp()*(H-TOP-54); if(okSpot(x,y,r)){ mk(x,y); c++; } } };
  if(A.kind!=='mine') tryAdd(A.boss?2:3,(x,y)=>A.bushes.push({x,y,r:30,seed:sp()*9}),30);
  tryAdd(A.boss?2:2,(x,y)=>A.rocks.push(mkObj(sp()<0.5?'crate':'barrel',x,y)),22);
  tryAdd(1,(x,y)=>{ const k=mkObj('crate',x,y); k.loot=true; k.lootId=rollSp(true); A.rocks.push(k); },24);
  A.drops=[]; A.pity=0;
}
