/* =================== 콘셉트 B · Brawl-style pop 2.5D ===================
   그림만 바꿉니다. 충돌 · 조작 · 진행 · 소리 · 수치는 그대로입니다.
   윤곽 #261910 · 2톤 셀 셰이딩 · 따뜻한 접촉 그림자 · 민트/금 바닥 고리 */
const BR_INK='#261910';

function brRing(x,y,rx,col){
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x,y,rx,rx*0.38,0,0,6.28);
  ctx.fillStyle=col==='#ffd24a'?'rgba(255,210,74,.16)':'rgba(90,255,220,.16)'; ctx.fill();
  ctx.lineWidth=3.2; ctx.strokeStyle=col; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x,y,rx*0.72,rx*0.26,0,0,6.28);
  ctx.lineWidth=1.6; ctx.strokeStyle='rgba(255,255,255,.75)'; ctx.stroke();
  ctx.restore();
}
function brShade(pathFn, shade){
  ctx.save(); pathFn(); ctx.clip();
  ctx.fillStyle=shade; ctx.fillRect(-80,-80,160,160);
  ctx.restore();
}
function brHi(x,y,rx,ry,rot){
  ctx.save(); ctx.globalAlpha=0.38; ctx.fillStyle='#fff';
  ctx.beginPath(); ctx.ellipse(x,y,rx,ry,rot||0,0,6.28); ctx.fill();
  ctx.restore();
}
function brWheel(x,y,r){
  ctx.beginPath(); ctx.arc(x,y,r,0,6.28); outlineFill('#8a5a32',2.6);
  ctx.beginPath(); ctx.arc(x,y,r*0.72,0,6.28); ctx.fillStyle='#c49258'; ctx.fill();
  ctx.strokeStyle=BR_INK; ctx.lineWidth=1.7;
  for(let k=0;k<8;k++){ const a=k*Math.PI/4; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+Math.cos(a)*r*0.78,y+Math.sin(a)*r*0.78); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(x,y,r*0.22,0,6.28); outlineFill('#e6c48a',1.6);
}

/* ---- 주인공: 민트 띠 모자 · 보안관 별 · 줄무늬 판초 ---- */
drawHero_0=function(h,t,opts){
  opts=opts||{}; { const chId=opts.ch!==undefined?opts.ch:h.ch; if(chId&&chId!=='hero'&&HC.has(chId)){ drawHeroCh(h,t,opts,chId); return; } }
  const LK=opts.look!==undefined?opts.look:h.look, LP=LK?lookPal(LK):null;
  const PAL=Object.assign({cape:'#3eae74',pon:'#6fd49a',scarf:'#ffb15a',hair:'#8a5534',brim:'#efc56a',hat:'#f6d27a',band:'#5fe0c4',skin:'#ffe0c0',boot:'#8a542c'},opts.pal||{});
  if(LP){ if(LP.boot) PAL.boot=LP.boot; if(opts.pal){ if(LP.band) PAL.band=LP.hat; } else { if(LP.hat){ PAL.hat=LP.hat; PAL.brim=LP.brim; PAL.band=LP.band; } if(LP.pon){ PAL.pon=LP.pon; PAL.cape=LP.cape; } } }
  const rolling=h.roll>0, mv=Math.hypot(h.dx||0,h.dy||0), moving=mv>0.1;
  const ph=(h.step||t*0)*1, sq=moving?Math.sin(ph*2)*0.06:Math.sin(t*3)*0.025;
  const blinkInv=h.inv>0&&!rolling&&Math.floor(t*24)%2===0;
  ctx.save(); ctx.translate(h.x,h.y);
  softShadow(ctx,0,16,22,7.5,0.42);
  if(rolling){ const f=1-h.roll/(h.rollMax||0.28); ctx.translate(0,-4-Math.sin(f*Math.PI)*6); ctx.rotate(f*-6.28*(h.rdx>=0?-1:1)); ctx.scale(0.9,0.9); }
  else { ctx.translate(0,moving?-Math.abs(Math.sin(ph))*2.4:0); ctx.scale(1-sq,1+sq); }
  if(blinkInv||(h.hurt>0&&Math.floor(t*30)%2===0)) ctx.globalAlpha=0.6;
  if(h.hurt>0.18||(typeof HF_FLASH!=='undefined'&&HF_FLASH&&!rolling)) FLASH=true;
  const fl=Math.sin(t*8)*2+(moving?3:0);
  ctx.beginPath(); ctx.moveTo(-12,-4); ctx.quadraticCurveTo(-20-fl,8,-16-fl*0.5,16); ctx.lineTo(16+fl*0.5,16); ctx.quadraticCurveTo(20+fl,8,12,-4); ctx.closePath(); outlineFill(PAL.cape,3.1);
  brShade(()=>{ ctx.beginPath(); ctx.moveTo(2,-2); ctx.lineTo(16+fl*0.5,16); ctx.lineTo(4,16); ctx.closePath(); }, 'rgba(20,70,40,.28)');
  // 줄무늬 판초
  ctx.beginPath(); ctx.moveTo(-14,-2); ctx.lineTo(14,-2); ctx.lineTo(18,13); ctx.lineTo(-18,13); ctx.closePath(); outlineFill(PAL.pon,3.1);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-14,-2); ctx.lineTo(14,-2); ctx.lineTo(18,13); ctx.lineTo(-18,13); ctx.closePath(); ctx.clip();
  ctx.fillStyle=FLASH?'#fff':'#fff6dc'; ctx.fillRect(-18,2,38,3.2);
  ctx.fillStyle=FLASH?'#fff':'#3eae74'; ctx.fillRect(-18,6.2,38,2.4);
  ctx.fillStyle=FLASH?'#fff':'#fff6dc'; ctx.fillRect(-18,9.4,38,2.6);
  ctx.fillStyle='rgba(20,70,40,.22)'; ctx.fillRect(4,-2,16,16);
  ctx.restore();
  const lg=moving&&!rolling?Math.sin(ph)*3:0;
  ell(-6,15-Math.max(0,lg),5.2,3.6,PAL.boot,2.4); ell(6,15-Math.max(0,-lg),5.2,3.6,PAL.boot,2.4);
  brHi(-7,14-Math.max(0,lg),2.2,1.1,-0.3);
  if(LP&&LP.pon&&opts.pal){ ctx.beginPath(); ctx.moveTo(-14,0); ctx.lineTo(-9,-3); ctx.lineTo(15,10); ctx.lineTo(10,12); ctx.closePath(); outlineFill(LP.pon,2); }
  ctx.beginPath(); ctx.moveTo(-9,-3); ctx.lineTo(9,-3); ctx.lineTo(0,7); ctx.closePath(); outlineFill(PAL.scarf,2.4);
  starPath(0,3.2,5.2,0); outlineFill('#ffe14a',1.7); starPath(0,3.2,2.2,0); ctx.fillStyle='#fff6c0'; ctx.fill();
  // 얼굴
  ell(0,-15,17.6,15.6,PAL.skin,3.4);
  brShade(()=>{ ctx.beginPath(); ctx.ellipse(0,-15,17.6,15.6,0,0,6.28); ctx.rect(3,-32,20,34); }, 'rgba(150,80,40,.16)');
  brHi(-6,-22,6,3.2,-0.4);
  if(!FLASH){ ell(-10.5,-10,3.5,2.2,'rgba(255,120,140,.55)',0); ell(10.5,-10,3.5,2.2,'rgba(255,120,140,.55)',0); }
  ctx.beginPath(); ctx.moveTo(-15,-17); ctx.quadraticCurveTo(-8,-12,-2,-20); ctx.quadraticCurveTo(6,-14,15,-17); ctx.lineTo(15,-22); ctx.lineTo(-15,-22); ctx.closePath(); outlineFill(PAL.hair,2.4);
  if(h.blink>0&&h.blink<0.14){ ctx.strokeStyle=BR_INK; ctx.lineWidth=2.4; for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*6-3,-11); ctx.lineTo(s*6+3,-11); ctx.stroke(); } }
  else for(const s of[-1,1]){ ell(s*6,-11,2.7,3.6,BR_INK,0); ell(s*6-0.8,-12.5,1.05,1.05,'#fff',0); }
  ctx.strokeStyle=BR_INK; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,-6.4,3.1,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
  // 모자
  ctx.save(); ctx.translate(0,-26); ctx.rotate(-0.06+(moving?Math.sin(ph)*0.03:0));
  ctx.beginPath(); ctx.ellipse(0,2,25,6.8,0,0,6.28); outlineFill(PAL.brim,3.1);
  ctx.beginPath(); ctx.moveTo(-12,2); ctx.quadraticCurveTo(-13,-15,-5,-15); ctx.quadraticCurveTo(0,-9,5,-15); ctx.quadraticCurveTo(13,-15,12,2); ctx.closePath(); outlineFill(PAL.hat,3.1);
  brHi(-4,-10,5,2.2,-0.3);
  ctx.fillStyle=FLASH?'#fff':PAL.band; rr(-12,-3.2,24,4.8,1.5); ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.restore();
  const gun=opts.gun||(R?R.gun:'revolver');
  if(!rolling){ ctx.save(); ctx.translate(0,3); const a=h.aim; const flp=Math.cos(a)<0; ctx.rotate(a); ctx.translate(-(h.recoil||0)*4,0); if(flp) ctx.scale(1,-1);
    if(opts.glow){ ctx.shadowColor=opts.glow; ctx.shadowBlur=10*scale*dpr; }
    if(gun==='gat') HW.setSpin(h.spinPh||0);
    if(gun==='dual'||gun==='twin'){ ctx.save(); ctx.translate(-2,-7); gunSprite(gun); ell(2,1,4,4,'#ffe0c4',2.2); ctx.restore(); ctx.save(); ctx.translate(0,5); gunSprite(gun); ell(2,1,4.4,4.2,'#ffe0c4',2.4); ctx.restore(); }
    else { gunSprite(gun); ell(2,1,4.6,4.4,'#ffe0c4',2.4); } ctx.restore(); }
  FLASH=false; ctx.restore();
};

/* ---- 무법자: 모자 · 두건 · 코트 · 라이플 ---- */
drawOutlaw_0=function(x,y,s,col,opts){
  opts=opts||{}; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  if(opts.shadow!==false) softShadow(ctx,0,18,21,7.2,0.4);
  const coat=opts.poncho||'#6d6280';
  ctx.beginPath(); ctx.moveTo(-14,-3); ctx.lineTo(14,-3); ctx.lineTo(19,15); ctx.lineTo(-19,15); ctx.closePath(); outlineFill(coat,3.1);
  brShade(()=>{ ctx.beginPath(); ctx.moveTo(3,-2); ctx.lineTo(19,15); ctx.lineTo(6,15); ctx.closePath(); }, 'rgba(20,12,28,.28)');
  ctx.fillStyle='rgba(255,255,255,.28)'; ctx.fillRect(-16,5,32,2.4);
  // 라이플 (그림만)
  if(!opts.miner){ ctx.save(); ctx.translate(12,2); ctx.rotate(-0.55); rr(-2,-2.2,26,4.2,1.6); outlineFill('#8aa0b4',1.8); rr(-8,-2.6,8,5,1.5); outlineFill('#8a542c',1.6); ctx.restore(); }
  ell(0,-14,16.2,14.6,opts.skin||'#ffd8b8',3.1);
  brHi(-5,-20,5,2.4,-0.4);
  if(opts.miner){ ctx.beginPath(); ctx.moveTo(-14,-10); ctx.quadraticCurveTo(-16,6,0,8); ctx.quadraticCurveTo(16,6,14,-10); ctx.quadraticCurveTo(0,-2,-14,-10); outlineFill('#c4844a',2.6); }
  else { ctx.beginPath(); ctx.moveTo(-15,-8); ctx.quadraticCurveTo(0,2,15,-8); ctx.lineTo(12,-1); ctx.quadraticCurveTo(0,8,-12,-1); ctx.closePath(); outlineFill(col||'#d7c4a0',2.6); }
  const ey=opts.eyesClosed;
  for(const sx of[-1,1]){ if(ey){ ctx.strokeStyle=BR_INK; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(sx*6-3,-13); ctx.lineTo(sx*6+3,-12); ctx.stroke(); } else { ell(sx*6,-13.2,2.5,3.2,BR_INK,0); ell(sx*6-0.8,-14.3,0.9,0.9,'#fff',0); } ctx.strokeStyle=BR_INK; ctx.lineWidth=2.3; ctx.beginPath(); ctx.moveTo(sx*6-4,-18.2+sx*1.2); ctx.lineTo(sx*6+4,-18.2-sx*1.2); ctx.stroke(); }
  if(opts.miner){ ctx.save(); ctx.translate(0,-25); ctx.beginPath(); ctx.moveTo(-17,4); ctx.quadraticCurveTo(-16,-14,0,-14); ctx.quadraticCurveTo(16,-14,17,4); ctx.closePath(); outlineFill('#ffcf4a',3); rr(-19,1,38,5,2.5); outlineFill('#e0a800',2.4); ell(0,-6,5,5,'#fff6c0',2.4); ctx.restore(); }
  else { ctx.save(); ctx.translate(0,-26);
    ctx.beginPath(); ctx.ellipse(0,2,25,6.8,0,0,6.28); outlineFill(opts.hat||'#4a4258',3.1);
    ctx.beginPath(); ctx.moveTo(-12,2); ctx.quadraticCurveTo(-13,-15,-5,-15); ctx.quadraticCurveTo(0,-9,5,-15); ctx.quadraticCurveTo(13,-15,12,2); ctx.closePath(); outlineFill(opts.hat2||'#655a78',3.1);
    brHi(-4,-10,4.5,2,-0.3);
    ctx.fillStyle=FLASH?'#fff':(col||'#d7c4a0'); rr(-12,-3,24,4.4,1.4); ctx.fill(); ctx.restore(); }
  ctx.restore();
};

/* ---- 박쥐: 입체 날개 + 고도 그림자 ---- */
const _drawEnemyBody=drawEnemyBody;
drawEnemyBody=function(e,t){
  if(e.type!=='bat') return _drawEnemyBody(e,t);
  const fl=Math.sin(t*22);
  ctx.save();
  softShadow(ctx,6,28,16,5,0.28);
  ctx.translate(0,-16+Math.sin(t*4)*3);
  for(const s of[-1,1]){ ctx.save(); ctx.scale(s,1);
    ctx.beginPath(); ctx.moveTo(4,-2); ctx.quadraticCurveTo(16,-14-fl*6,26,-3-fl*8); ctx.quadraticCurveTo(18,1,21,7-fl*2); ctx.quadraticCurveTo(13,3,10,9); ctx.quadraticCurveTo(8,2,4,4); ctx.closePath();
    outlineFill('#7a62a8',2.7);
    ctx.beginPath(); ctx.moveTo(8,-1); ctx.quadraticCurveTo(16,-8-fl*4,22,-2-fl*5); ctx.quadraticCurveTo(16,0,14,4); ctx.closePath(); ctx.fillStyle='rgba(255,230,255,.28)'; ctx.fill();
    ctx.restore(); }
  ell(0,1,10.5,9.2,'#b7a4dc',3);
  brShade(()=>{ ctx.beginPath(); ctx.ellipse(0,1,10.5,9.2,0,0,6.28); ctx.rect(1,-12,14,24); }, 'rgba(40,20,70,.25)');
  for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*3,-7); ctx.lineTo(s*7,-16); ctx.lineTo(s*8.5,-5); ctx.closePath(); outlineFill('#c4b2e6',2.2); }
  for(const s of[-1,1]){ ell(s*3.6,-1,2.3,2.7,'#fff4a8',1.5); ell(s*3.6,-0.5,1.05,1.25,BR_INK,0); }
  ctx.restore();
};

/* ---- 소품 ---- */
cactusProp=function(x,y,s){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s); softShadow(ctx,1,3,14,4.5,0.34);
  const arm=(sd,top)=>{ ctx.beginPath(); ctx.moveTo(0,-10); ctx.lineTo(sd*11,-10); ctx.lineTo(sd*11,top); ctx.lineWidth=8.2; ctx.strokeStyle=BR_INK; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.stroke(); ctx.lineWidth=4.6; ctx.strokeStyle='#3f9a58'; ctx.stroke(); ctx.lineWidth=1.6; ctx.strokeStyle='rgba(190,255,190,.55)'; ctx.beginPath(); ctx.moveTo(sd*9.2,-12); ctx.lineTo(sd*9.2,top+2); ctx.stroke(); };
  arm(-1,-20); arm(1,-24);
  rr(-6.2,-28,12.4,30,6); outlineFill('#49a862',2.8);
  ctx.save(); rr(-6.2,-28,12.4,30,6); ctx.clip(); ctx.fillStyle='rgba(20,70,36,.28)'; ctx.fillRect(1,-28,8,32); ctx.fillStyle='rgba(210,255,200,.35)'; ctx.fillRect(-5,-26,2.2,24); ctx.restore();
  ctx.strokeStyle='rgba(24,80,40,.45)'; ctx.lineWidth=1.3; for(const xx of[-2.4,2.2]){ ctx.beginPath(); ctx.moveTo(xx,-24); ctx.lineTo(xx,-1); ctx.stroke(); }
  ctx.restore();
};
fenceProp=function(x,y,n){
  for(let i=0;i<n;i++){ softShadow(ctx,x+i*18+3,y+5,8,3,0.28); rr(x+i*18,y-18,6.5,22,2); outlineFill('#a86a38',2.3); ctx.fillStyle='rgba(255,220,160,.35)'; ctx.fillRect(x+i*18+1,y-16,1.6,16); }
  rr(x-2,y-13,n*18,5.2,2); outlineFill('#d4a05c',2.1);
  rr(x-2,y-4,n*18,5.2,2); outlineFill('#c4924e',2.1);
};
crateDeco=function(x,y,s){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s); softShadow(ctx,1,13,18,5,0.32);
  rr(-13,-14,26,26,3); outlineFill('#d09a58',2.8);
  ctx.fillStyle='rgba(90,48,20,.22)'; ctx.fillRect(4,-13,8,24);
  ctx.strokeStyle='rgba(90,50,25,.7)'; ctx.lineWidth=2;
  for(const yy of[-8,-1,6]){ ctx.beginPath(); ctx.moveTo(-11,yy); ctx.lineTo(11,yy); ctx.stroke(); }
  ctx.fillStyle='rgba(255,236,190,.35)'; ctx.fillRect(-11,-12,22,3);
  ctx.restore();
};
drawRock=function(k){
  softShadow(ctx,k.x+2,k.y+k.r*0.78,k.r*1.28,k.r*0.46,0.36);
  const base=AR.kind==='mine'?'#8d7d6c':AR.kind==='canyon'?'#d08960':(terrTheme()==='joseon'?'#b7b19f':'#c4a078');
  ctx.beginPath(); ctx.moveTo(k.x-k.r,k.y+k.r*0.7); ctx.lineTo(k.x-k.r*0.82,k.y-k.r*0.28); ctx.lineTo(k.x-k.r*0.28,k.y-k.r*1.18); ctx.lineTo(k.x+k.r*0.52,k.y-k.r*1.02); ctx.lineTo(k.x+k.r*0.98,k.y-k.r*0.08); ctx.lineTo(k.x+k.r,k.y+k.r*0.7); ctx.closePath(); outlineFill(base,3.4);
  ctx.beginPath(); ctx.moveTo(k.x-k.r*0.28,k.y-k.r*1.18); ctx.lineTo(k.x+k.r*0.52,k.y-k.r*1.02); ctx.lineTo(k.x+k.r*0.18,k.y-k.r*0.38); ctx.lineTo(k.x-k.r*0.48,k.y-k.r*0.28); ctx.closePath(); ctx.fillStyle='rgba(255,244,214,.42)'; ctx.fill(); ctx.lineWidth=2.2; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(k.x+k.r*0.18,k.y-k.r*0.38); ctx.lineTo(k.x+k.r*0.98,k.y-k.r*0.08); ctx.lineTo(k.x+k.r,k.y+k.r*0.7); ctx.lineTo(k.x+k.r*0.2,k.y+k.r*0.55); ctx.closePath(); ctx.fillStyle='rgba(70,36,16,.22)'; ctx.fill();
};

const _wDrawObs=wDrawObs;
wDrawObs=function(o,t){
  if(o.jo||o.tw||o.rd) return _wDrawObs(o,t);
  if(o.k<0.32&&o.reg!==2&&o.reg!==4){ cactusProp(o.x,o.y,0.72+(o.r/22)*0.34); return; }
  if(o.reg===4) return _wDrawObs(o,t);
  const x=o.x, y=o.y, r=o.r;
  softShadow(ctx,x+2,y+8,r*1.15,r*0.38,0.36);
  const col=o.reg===1?'#d88958':(o.reg===2?'#9a8a7c':(o.reg===3?'#e6c26a':'#d2a56e'));
  ctx.beginPath(); ctx.moveTo(x-r,y+6); ctx.lineTo(x-r*0.86,y-r*0.35); ctx.lineTo(x-r*0.2,y-r*0.95); ctx.lineTo(x+r*0.55,y-r*0.82); ctx.lineTo(x+r,y+2); ctx.lineTo(x+r*0.7,y+8); ctx.closePath(); outlineFill(col,2.8);
  ctx.beginPath(); ctx.moveTo(x-r*0.2,y-r*0.95); ctx.lineTo(x+r*0.55,y-r*0.82); ctx.lineTo(x+r*0.15,y-r*0.28); ctx.lineTo(x-r*0.45,y-r*0.32); ctx.closePath(); ctx.fillStyle='rgba(255,244,210,.4)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x+r*0.15,y-r*0.28); ctx.lineTo(x+r,y+2); ctx.lineTo(x+r*0.7,y+8); ctx.lineTo(x+r*0.05,y+4); ctx.closePath(); ctx.fillStyle='rgba(80,40,16,.22)'; ctx.fill();
  if(o.reg===2&&o.k>0.7){ starPath(x+r*0.3,y-r*0.2,4,0.3); outlineFill('#ffe34c',1.4); }
};

const _wDrawPoi=wDrawPoi;
wDrawPoi=function(p,t){
  if(p.k!=='shop') return _wDrawPoi(p,t);
  const x=p.x, y=p.y;
  ctx.save(); ctx.translate(x,y); softShadow(ctx,2,16,48,11,0.36);
  rr(-42,-24,84,28,5); outlineFill('#c48445',2.8);
  ctx.fillStyle='rgba(70,36,16,.2)'; ctx.fillRect(8,-22,32,24);
  ctx.beginPath(); ctx.moveTo(-40,-24); ctx.quadraticCurveTo(-40,-64,0,-66); ctx.quadraticCurveTo(40,-64,40,-24); ctx.closePath(); outlineFill('#fff6e4',2.8);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-40,-24); ctx.quadraticCurveTo(-40,-64,0,-66); ctx.quadraticCurveTo(40,-64,40,-24); ctx.closePath(); ctx.clip();
  ctx.fillStyle='#7ddec8'; for(const xx of[-28,-8,12]) ctx.fillRect(xx,-64,8,42);
  ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fillRect(-36,-60,70,4);
  ctx.restore();
  brWheel(-26,8,12); brWheel(26,8,12);
  ctx.restore(); wPlate(x,y-78,'상점 마차');
};

cvDrawEntrance=function(t,found){
  const x=CV_ENT.x, y=CV_ENT.y, d=Math.hypot(WD.h.x-x,WD.h.y-y);
  ctx.save(); ctx.translate(x,y); softShadow(ctx,2,16,74,15,0.36);
  // 층진 사암
  ctx.beginPath(); ctx.moveTo(-70,14); ctx.lineTo(-62,-28); ctx.lineTo(-40,-50); ctx.lineTo(0,-62); ctx.lineTo(42,-48); ctx.lineTo(64,-26); ctx.lineTo(70,14); ctx.closePath(); outlineFill('#d7a56c',2.8);
  ctx.beginPath(); ctx.moveTo(-48,-8); ctx.lineTo(-36,-36); ctx.lineTo(0,-46); ctx.lineTo(38,-34); ctx.lineTo(50,-6); ctx.closePath(); ctx.fillStyle='rgba(255,230,180,.28)'; ctx.fill();
  ctx.fillStyle='rgba(80,40,16,.2)'; ctx.beginPath(); ctx.moveTo(18,-40); ctx.lineTo(42,-28); ctx.lineTo(52,10); ctx.lineTo(28,8); ctx.closePath(); ctx.fill();
  // 나무 버팀
  rr(-30,-8,8,24,2); outlineFill('#8a542c',2.2); rr(22,-8,8,24,2); outlineFill('#8a542c',2.2); rr(-32,-14,64,8,2); outlineFill('#a86a38',2.2);
  ctx.beginPath(); ctx.moveTo(-22,14); ctx.quadraticCurveTo(-22,-28,0,-30); ctx.quadraticCurveTo(22,-28,22,14); ctx.closePath(); ctx.fillStyle=found?'#241810':'#3a2a22'; ctx.fill(); ctx.lineWidth=2.6; ctx.strokeStyle=BR_INK; ctx.stroke();
  // 레일
  ctx.strokeStyle='#6a5340'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(-16,16); ctx.lineTo(-28,34); ctx.moveTo(16,16); ctx.lineTo(28,34); ctx.stroke();
  ctx.strokeStyle='#8a6a48'; ctx.lineWidth=3; for(let i=0;i<3;i++){ const yy=18+i*6; ctx.beginPath(); ctx.moveTo(-18-i*3,yy); ctx.lineTo(18+i*3,yy); ctx.stroke(); }
  ctx.restore();
  if(!found){ cactusProp(x-28,y+20,0.95); cactusProp(x+24,y+24,0.78);
    if(d<CV_GLINT_R+60){ const a=clamp(1-(d-CV_FIND_R)/(CV_GLINT_R-CV_FIND_R+60),0,1); ctx.save(); ctx.globalAlpha=a; for(let k=0;k<5;k++){ const ang=t*1.6+k*1.26; starPath(x+Math.cos(ang)*34,y-18+Math.sin(ang)*20,4.5,t); outlineFill('#fff4c8',1.2); } ctx.restore(); } }
  else { wPlate(x,y-78,'선인장 동굴'+(save.cave.boss?' · 도장 ✔':'')); if(WD.cvFound&&WD.cvFound.t<1.6){ const q=WD.cvFound.t; ctx.save(); ctx.translate(x,y-30); ctx.rotate(-0.2); ctx.scale(1+1.2*(1-clamp(q*2,0,1)),1+1.2*(1-clamp(q*2,0,1))); rr(-46,-14,92,28,6); ctx.fillStyle='rgba(255,255,255,.8)'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='#2f7a3f'; ctx.stroke(); T('발견!',0,1,16,'#2f7a3f','center',0); ctx.restore(); } }
};
cvDrawBats=function(t){
  for(let k=0;k<5;k++){ const a=t*1.1+k*1.26, x=CV_ENT.x+Math.cos(a)*(60+k*8), y=CV_ENT.y-90+Math.sin(a*1.3)*22-k*4, fl=Math.sin(t*16+k)*0.6;
    softShadow(ctx,x+8,CV_ENT.y-8,12,4,0.22);
    ctx.save(); ctx.translate(x,y);
    for(const sg of[-1,1]){ ctx.save(); ctx.scale(sg,1); ctx.rotate(fl*0.5); ctx.beginPath(); ctx.moveTo(2,0); ctx.quadraticCurveTo(10,-9,16,-3); ctx.quadraticCurveTo(11,1,13,5); ctx.closePath(); outlineFill('#6d58a0',1.8); ctx.restore(); }
    ell(0,0,4.4,4,'#b7a4dc',1.8); ctx.restore(); }
};
cvDrawRails=function(t){
  ctx.save(); ctx.lineCap='round';
  for(let i=0;i<CV_RAIL.length-1;i++){ if(i===2) continue; const a=CV_RAIL[i], b=CV_RAIL[i+1], l=Math.hypot(b[0]-a[0],b[1]-a[1]), nx=-(b[1]-a[1])/l*8, ny=(b[0]-a[0])/l*8;
    ctx.strokeStyle='#5c4634'; ctx.lineWidth=3.2;
    for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(a[0]+nx*s,a[1]+ny*s); ctx.lineTo(b[0]+nx*s,b[1]+ny*s); ctx.stroke(); }
    for(let q=0.12;q<1;q+=0.22){ const x=a[0]+(b[0]-a[0])*q, y=a[1]+(b[1]-a[1])*q; ctx.beginPath(); ctx.moveTo(x-nx*1.7,y-ny*1.7); ctx.lineTo(x+nx*1.7,y+ny*1.7); ctx.strokeStyle='#8a6844'; ctx.lineWidth=4.2; ctx.stroke(); } }
  ctx.restore();
};

function brawlWildRim(D,M,x0,x1,y0,y1){
  if(!M||D.cv||D.map==='star'||D.map==='jo'||D.map==='town') return;
  const band=(x,y,w,h,flip)=>{
    ctx.save(); ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip();
    const g=ctx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'#c9844e'); g.addColorStop(0.45,'#e0a86a'); g.addColorStop(1,'#f0d2a0');
    ctx.fillStyle=g; ctx.fillRect(x,y,w,h);
    ctx.fillStyle='rgba(90,46,20,.18)';
    for(let i=0;i<4;i++){ const yy=y+8+i*(h/4); ctx.fillRect(x,yy,w,3); }
    ctx.strokeStyle=BR_INK; ctx.lineWidth=3; ctx.strokeRect(x+1,y+1,w-2,h-2);
    ctx.restore();
  };
  if(y0<70) band(Math.max(0,x0),0,Math.min(M.w,x1)-Math.max(0,x0),46);
  if(x0<50) band(0,Math.max(0,y0),36,Math.min(M.h,y1)-Math.max(0,y0));
  if(x1>M.w-50) band(M.w-36,Math.max(0,y0),36,Math.min(M.h,y1)-Math.max(0,y0));
  // 북쪽 나무 울타리
  if(y0<120){ const xA=Math.max(20,x0), xB=Math.min(M.w-20,x1); for(let x=Math.floor(xA/28)*28;x<xB;x+=28){ rr(x,52,7,28,2); outlineFill('#a86a38',2); } rr(xA,58,xB-xA,5,2); outlineFill('#d4a05c',2); rr(xA,70,xB-xA,5,2); outlineFill('#c4924e',2); }
}

/* ---- 바닥 고리 ---- */
const _drawHero=drawHero;
drawHero=function(h,t,opts){ if(h&&!(h.roll>0)) brRing(h.x,h.y+10,24,'#5fffe0'); return _drawHero(h,t,opts); };
const _wDrawFoe=wDrawFoe;
wDrawFoe=function(e,t){ if(e&&!e.dead&&!e.under) brRing(e.x,e.y+8,e.lead||e.boss?28:20,e.lead||e.boss?'#ffd24a':'#ffb347'); return _wDrawFoe(e,t); };
const _drawEnemy=drawEnemy;
drawEnemy=function(e){ if(e&&!e.dead&&!e.under) brRing(e.x,e.y+(e.r||14)*0.7,e.boss?34:18,e.boss?'#ffd24a':'#ffb347'); return _drawEnemy(e); };

/* ---- 전투 효과 ---- */
fxMuzzleStar=function(x,y,a,s,al){
  ctx.save(); ctx.globalAlpha=al; ctx.translate(x,y); ctx.rotate(a);
  ctx.beginPath(); for(let i=0;i<10;i++){ const r=i%2?4.2*s:12*s, q=-Math.PI/2+i*Math.PI/5; ctx.lineTo(Math.cos(q)*r+5*s,Math.sin(q)*r); } ctx.closePath();
  ctx.fillStyle='#ffe34c'; ctx.fill(); ctx.lineWidth=2.2; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(5*s,0,3*s,0,6.28); ctx.fillStyle='#fffef2'; ctx.fill();
  ctx.restore();
};
const _wDrawBeam=wDrawBeam;
wDrawBeam=function(s,t){
  const L=0.09, x0=s.x-s.vx*L, y0=s.y-s.vy*L;
  ctx.save(); ctx.lineCap='round';
  ctx.globalAlpha=0.28; ctx.strokeStyle=s.star?'#ffe08a':'#7dffe8'; ctx.lineWidth=14; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(s.x,s.y); ctx.stroke();
  ctx.restore();
  _wDrawBeam(s,t);
};
wDrawSpark=function(f){
  const q=clamp(f.t/0.28,0,1); if(q>=1) return;
  ctx.save(); ctx.translate(f.x,f.y); ctx.globalAlpha=1-q*0.85;
  ctx.strokeStyle='#fff'; ctx.lineWidth=2.6; ctx.lineCap='round';
  for(let k=0;k<7;k++){ const a=f.a+Math.PI+(k-3)*0.42, r0=3+q*7, r1=10+q*18; ctx.beginPath(); ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0); ctx.lineTo(Math.cos(a)*r1,Math.sin(a)*r1); ctx.stroke(); }
  starPath(0,0,7*(1-q)+3,q*2); ctx.fillStyle='#fff6c8'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=BR_INK; ctx.stroke();
  if(f.n>0){ const lab='-'+f.n; T(lab,8,-20-q*20,20,'#ffe27a','center',4.5); }
  ctx.restore();
};

/* ---- HUD ---- */
uiWood=function(x,y,w,h){
  ctx.save();
  ctx.fillStyle='rgba(20,10,6,.35)'; rr(x+1,y+4,w,h,12); ctx.fill();
  rr(x,y,w,h,12); const g=ctx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'#5a3a28'); g.addColorStop(0.45,'#3a2418'); g.addColorStop(1,'#2a1810'); ctx.fillStyle=g; ctx.fill();
  ctx.save(); rr(x,y,w,h,12); ctx.clip();
  ctx.fillStyle='rgba(255,255,255,.16)'; ctx.fillRect(x+8,y+3,w-16,3);
  ctx.restore();
  rr(x,y,w,h,12); ctx.lineWidth=3.4; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.restore();
};
uiHud=function(o){
  const x=10, y=8, n=Math.max(1,Math.min(o.max,12)), hw=n*18, pw=Math.max(186,hw+46), ph=o.lv!=null||o.ammo?62:42;
  uiWood(x,y,pw,ph);
  for(let k=0;k<n;k++){ const hx=x+20+k*18, hy=y+18; heartPath(hx,hy,7.2); ctx.fillStyle=k<o.hp?'#ff8eaa':'#6a5348'; ctx.fill(); ctx.lineWidth=2.2; ctx.lineJoin='round'; ctx.strokeStyle=BR_INK; ctx.stroke(); if(k<o.hp){ ctx.fillStyle='rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(hx-3,hy-2.6,1.7,0,6.28); ctx.fill(); } }
  const ry=y+44;
  if(o.lv!=null){
    rr(x+8,ry-11,36,18,8); ctx.fillStyle='#1d6f78'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=BR_INK; ctx.stroke();
    T('Lv'+o.lv,x+26,ry-1,12,'#eafff8','center',0);
    const bx=x+50, bw=pw-50-(o.coins!=null?64:12);
    bar(bx,ry-5,Math.max(40,bw),9,clamp(o.xf||0,0,1),'#5fe0b0','#fff6dc');
  } else if(o.ammo){ const A=o.ammo, mg=Math.min(A.max,14), sp=A.max>10?7:9; for(let i=0;i<mg;i++){ const px=x+14+i*sp; rr(px-2.5,ry-7,5,13,2.5); ctx.fillStyle=i<A.n?(A.col||'#ffcf4a'):'rgba(255,240,210,.35)'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=BR_INK; ctx.stroke(); }
    T(A.rl?'장전…':A.n+'/'+A.max,x+14+mg*sp+6,ry,A.rl?12:15,A.n<=0&&!A.rl?'#ffd27a':'#fff4c8','left',3.2); }
  if(o.coins!=null) T('$'+Math.floor(o.coins),x+pw-10,ry,15,'#ffe9a0','right',3.4);
  return {x,y,w:pw,h:ph};
};
uiBtnBase=function(r,down,col){
  softShadow(ctx,0,r*0.95,r*1.08,r*0.34,0.32);
  if(!down){ ctx.beginPath(); ctx.arc(0,4,r,0,6.28); ctx.fillStyle='#c4a46a'; ctx.fill(); ctx.lineWidth=3.6; ctx.strokeStyle=BR_INK; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0,down?2:0,r,0,6.28);
  const g=ctx.createRadialGradient(-r*0.32,-r*0.42,2,0,0,r*1.15);
  g.addColorStop(0,'#ffffff'); g.addColorStop(0.35,col||'#f7edd0'); g.addColorStop(1,col||'#e7d3a4');
  ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=3.6; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-r*0.28,-r*0.38,r*0.34,r*0.16,-0.5,0,6.28); ctx.fillStyle='rgba(255,255,255,.55)'; ctx.fill();
};
const _uiBtn=uiBtn;
uiBtn=function(b,st){
  const col=b.id==='roll'?'#7ec8f0':b.id==='dyn'?'#ffe08a':b.id==='rl'?'#fff4d2':b.col2;
  return _uiBtn(Object.assign({},b,{col2:col}),st);
};
uiMiniFrame=function(x,y,w,h){
  ctx.fillStyle='rgba(20,10,6,.32)'; rr(x-3,y+2,w+6,h+8,8); ctx.fill();
  ctx.fillStyle='#2a1810'; rr(x-5,y-5,w+10,h+10,10); ctx.fill();
  ctx.strokeStyle='#f6e2b0'; ctx.lineWidth=2; rr(x-1.5,y-1.5,w+3,h+3,6); ctx.stroke();
};
drawStick=function(s,gx,gy,label){
  const act=!!s, bx=act?s.bx:gx, by=act?s.by:gy; ctx.save(); ctx.globalAlpha=act?0.98:0.78;
  ctx.beginPath(); ctx.arc(bx,by+4,SR+8,0,6.28); ctx.fillStyle='rgba(20,10,6,.28)'; ctx.fill();
  ctx.beginPath(); ctx.arc(bx,by,SR+7,0,6.28); ctx.fillStyle='rgba(255,248,230,.42)'; ctx.fill(); ctx.lineWidth=4; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(bx,by,SR,0,6.28); ctx.lineWidth=2.2; ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.stroke();
  let kx=bx, ky=by; if(act){ const dx=s.x-bx, dy=s.y-by, l=Math.hypot(dx,dy)||1, m=Math.min(l,SR); kx=bx+dx/l*m; ky=by+dy/l*m; }
  ctx.beginPath(); ctx.arc(kx,ky+3,24,0,6.28); ctx.fillStyle='#1f8f86'; ctx.fill(); ctx.lineWidth=3.4; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(kx,ky,24,0,6.28); const g=ctx.createRadialGradient(kx-7,ky-9,3,kx,ky,26); g.addColorStop(0,'#d8fff6'); g.addColorStop(1,act?'#3ecfbe':'#7fe0d2'); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=3.4; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(kx-6,ky-8,8,3.4,-0.4,0,6.28); ctx.fillStyle='rgba(255,255,255,.55)'; ctx.fill();
  if(!act&&label) T(label,bx,by+SR+18,13,'#fff7d0','center',3.8);
  ctx.restore();
};

/* ---- 황야 소품: 길 지도(rd) 그림이 실제로 보이는 사막 ---- */
function brCactus(x,y,h,arms){
  softShadow(ctx,x+2,y+3,h*0.42,h*0.14,0.32);
  const body=(cx,top,hh,ww)=>{ rr(cx-ww/2,top,ww,hh,ww*0.45); outlineFill('#3f9a58',2.6);
    ctx.save(); rr(cx-ww/2,top,ww,hh,ww*0.45); ctx.clip();
    ctx.fillStyle='rgba(18,70,36,.28)'; ctx.fillRect(cx+ww*0.08,top,ww*0.5,hh);
    ctx.fillStyle='rgba(210,255,200,.4)'; ctx.fillRect(cx-ww*0.32,top+3,ww*0.16,hh-8); ctx.restore(); };
  body(x,y-h,h,Math.max(10,h*0.28));
  if(arms&1){ const aw=Math.max(7,h*0.18); rr(x-h*0.42,y-h*0.62,h*0.42,aw,aw*0.4); outlineFill('#49a862',2.2); rr(x-h*0.42,y-h*0.86,aw,h*0.28,aw*0.4); outlineFill('#49a862',2.2); }
  if(arms&2){ const aw=Math.max(7,h*0.18); rr(x+h*0.02,y-h*0.72,h*0.4,aw,aw*0.4); outlineFill('#49a862',2.2); rr(x+h*0.28,y-h*0.98,aw,h*0.3,aw*0.4); outlineFill('#3f9a58',2.2); }
}
function brFacetRock(x,y,r,col){
  softShadow(ctx,x+3,y+6,r*1.25,r*0.4,0.34);
  ctx.beginPath(); ctx.moveTo(x-r,y+4); ctx.lineTo(x-r*0.78,y-r*0.42); ctx.lineTo(x-r*0.16,y-r*0.95); ctx.lineTo(x+r*0.55,y-r*0.78); ctx.lineTo(x+r,y-r*0.05); ctx.lineTo(x+r*0.72,y+8); ctx.closePath(); outlineFill(col||'#d2a56e',2.8);
  ctx.beginPath(); ctx.moveTo(x-r*0.16,y-r*0.95); ctx.lineTo(x+r*0.55,y-r*0.78); ctx.lineTo(x+r*0.12,y-r*0.28); ctx.lineTo(x-r*0.42,y-r*0.32); ctx.closePath(); ctx.fillStyle='rgba(255,244,214,.42)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x+r*0.12,y-r*0.28); ctx.lineTo(x+r,y-r*0.05); ctx.lineTo(x+r*0.72,y+8); ctx.lineTo(x+r*0.04,y+3); ctx.closePath(); ctx.fillStyle='rgba(80,40,16,.22)'; ctx.fill();
}
function brMesa(x,y,w,h){
  softShadow(ctx,x+8,y+6,w*1.05,w*0.28,0.32);
  const tw=w*0.68;
  const face=()=>{ ctx.beginPath(); ctx.moveTo(x-w,y); ctx.lineTo(x-w*0.86,y-h*0.42); ctx.lineTo(x-tw,y-h); ctx.lineTo(x+tw*0.7,y-h*0.96); ctx.lineTo(x+w*0.86,y-h*0.36); ctx.lineTo(x+w,y); ctx.closePath(); };
  face(); outlineFill('#c9844c',3);
  ctx.save(); face(); ctx.clip();
  const bands=['#f0c48a','#d49258','#e8b878','#c47a45','#ddb07a'];
  for(let i=0;i<bands.length;i++){ ctx.fillStyle=bands[i]; ctx.fillRect(x-w-2,y-h+i*(h/bands.length),w*2+4,h/bands.length+1.2); }
  ctx.strokeStyle='#6a3a1c'; ctx.lineWidth=2.2;
  for(let i=1;i<bands.length;i++){ const yy=y-h+i*(h/bands.length); ctx.beginPath(); ctx.moveTo(x-w,yy); ctx.lineTo(x+w,yy+1.5); ctx.stroke(); }
  ctx.fillStyle='rgba(90,46,20,.22)'; ctx.fillRect(x+w*0.38,y-h,w,h+4);
  ctx.restore();
  face(); ctx.lineWidth=3; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x-tw,y-h); ctx.lineTo(x+tw*0.7,y-h*0.96); ctx.lineTo(x+tw*0.55,y-h*0.78); ctx.lineTo(x-tw*0.85,y-h*0.8); ctx.closePath(); outlineFill('#f6ddb0',2.2);
}
function brBarrel(x,y,hh,ww){
  softShadow(ctx,x+2,y+3,ww*0.8,ww*0.28,0.3);
  rr(x-ww/2,y-hh,ww,hh,ww*0.22); outlineFill('#c49258',2.4);
  ctx.save(); rr(x-ww/2,y-hh,ww,hh,ww*0.22); ctx.clip(); ctx.fillStyle='rgba(70,36,16,.2)'; ctx.fillRect(x+ww*0.12,y-hh,ww*0.4,hh); ctx.restore();
  ctx.strokeStyle=BR_INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x-ww/2,y-hh*0.72); ctx.lineTo(x+ww/2,y-hh*0.72); ctx.moveTo(x-ww/2,y-hh*0.28); ctx.lineTo(x+ww/2,y-hh*0.28); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x,y-hh,ww/2,ww*0.16,0,0,6.28); outlineFill('#e0b878',1.8);
}

const _rdDrawObs=rdDrawObs;
rdDrawObs=function(o,t){
  if(o.dr|| (WD&&WD.map==='rdf') || (WD&&WD.map==='a3w')) return _rdDrawObs(o,t);
  const x=o.x, y=o.y, s=o.s||1;
  if(o.k==='sign') return _rdDrawObs(o,t);
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  if(o.k==='sag') brCactus(0,0,58,3);
  else if(o.k==='bcac'){ softShadow(ctx,1,2,12,4,0.3); ctx.beginPath(); ctx.ellipse(0,-12,12,13,0,0,6.28); outlineFill('#49a862',2.4); ctx.fillStyle='rgba(210,255,200,.35)'; ctx.beginPath(); ctx.ellipse(-4,-16,3,5,-0.4,0,6.28); ctx.fill(); ctx.fillStyle='#f7c46a'; ctx.beginPath(); ctx.arc(0,-24,3,0,6.28); ctx.fill(); }
  else if(o.k==='rock') brFacetRock(0,-4,16,'#d2a56e');
  else if(o.k==='dtree'||o.k==='brush') { ctx.restore(); return _rdDrawObs(o,t); }
  else { ctx.restore(); return _rdDrawObs(o,t); }
  ctx.restore();
};

const _rdDrawDeco=rdDrawDeco;
rdDrawDeco=function(o){
  if(o.dr||(WD&&(WD.map==='rdf'||WD.map==='a3w'||WD.map==='a2w'))) return _rdDrawDeco(o);
  const s=o.s||1, v=o.v||0;
  ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s*(o.k==='fence'||o.k==='wheel'?o.f:1),s);
  if(o.k==='cclus'){ brCactus(-20,0,42,1); brCactus(2,-2,64,3); brCactus(22,1,34,2); }
  else if(o.k==='sags') brCactus(0,0,52+v*6,v%3);
  else if(o.k==='pcac'||o.k==='barrelc'){ softShadow(ctx,1,2,14,4,0.28); ctx.beginPath(); ctx.ellipse(0,-12,13,14,0,0,6.28); outlineFill('#49a862',2.4); ctx.strokeStyle='rgba(24,80,40,.4)'; ctx.lineWidth=1.3; for(const dx of[-5,0,5]){ ctx.beginPath(); ctx.moveTo(dx,-24); ctx.lineTo(dx,0); ctx.stroke(); } ctx.fillStyle='#f0c46a'; ctx.beginPath(); ctx.arc(0,-26,3,0,6.28); ctx.fill(); }
  else if(o.k==='rpile'){ brFacetRock(-12,-4,12,'#c99662'); brFacetRock(10,-6,11,'#e0b888'); brFacetRock(0,-16,10,'#d2a56e'); }
  else if(o.k==='mesa') brMesa(0,0,64,50);
  else if(o.k==='dmound') brMesa(0,0,34,26);
  else if(o.k==='wheel'){ softShadow(ctx,2,2,22,5,0.28); ctx.save(); ctx.translate(0,-18); ctx.rotate(-0.16); brWheel(0,0,18); ctx.restore(); }
  else if(o.k==='fence') fenceProp(-34,4,4);
  else if(o.k==='barrels'){ brBarrel(-10,0,28,20); brBarrel(14,0,24,18); }
  else if(o.k==='post'){ softShadow(ctx,1,2,10,3,0.26); rr(-3,-46,6,46,2); outlineFill('#8a542c',2.2); ctx.beginPath(); ctx.moveTo(-4,-40); ctx.lineTo(26,-40); ctx.lineTo(32,-34); ctx.lineTo(26,-28); ctx.lineTo(-4,-28); ctx.closePath(); outlineFill('#e0b06a',2); }
  else { ctx.restore(); return _rdDrawDeco(o); }
  ctx.restore();
};

/* ---- 사막 무리: 실루엣은 그대로, 윤곽·셀 셰이딩만 ---- */
const _rdDrawFoe=rdDrawFoe;
rdDrawFoe=function(e,t){
  if(!e||WD.map==='rdf'||WD.map==='a3w') return _rdDrawFoe(e,t);
  const s=e.r/14; ctx.save(); ctx.translate(e.x,e.y); softShadow(ctx,2,3,e.r*1.1,e.r*0.36,0.34);
  const fl=(e.st==='wind'||e.st==='fuse'||e.st==='cast'||e.st==='aim')&&Math.sin(t*30)>0; ctx.scale(e.face<0?-s:s,s);
  const bob=Math.sin(t*8+e.ph)*1.2;
  if(e.rk==='gun'){ drawOutlaw_0(0,2,0.92,'#d7c4a0',{shadow:false,hat:'#4a4258',hat2:'#655a78',poncho:'#6d6280'}); if(e.st==='aim'){ ctx.fillStyle='#fff6a8'; ctx.beginPath(); ctx.arc(18,-14,3+Math.sin(t*30)*1.2,0,6.28); ctx.fill(); } }
  else if(e.rk==='gob'||e.rk==='imp'){ const sk=e.rk==='imp'?'#e0bf72':'#7dcc62';
    rr(-8,-20+bob,16,18,7); outlineFill('#8a6040',2.2); ctx.beginPath(); ctx.arc(0,-26+bob,10.5,0,6.28); outlineFill(sk,2.4);
    brShade(()=>{ ctx.beginPath(); ctx.arc(0,-26+bob,10.5,0,6.28); ctx.rect(1,-40,16,24); }, 'rgba(30,70,24,.22)');
    for(const sd of[-1,1]){ ctx.beginPath(); ctx.moveTo(sd*8,-30+bob); ctx.lineTo(sd*19,-34+bob); ctx.lineTo(sd*9,-23+bob); ctx.closePath(); outlineFill(sk,2); }
    ctx.fillStyle='#ffe34c'; ctx.beginPath(); ctx.arc(-3.5,-27+bob,2.1,0,6.28); ctx.arc(4,-27+bob,2.1,0,6.28); ctx.fill(); ctx.fillStyle=BR_INK; ctx.beginPath(); ctx.arc(-3,-27+bob,0.9,0,6.28); ctx.arc(4.5,-27+bob,0.9,0,6.28); ctx.fill();
    ctx.save(); ctx.translate(10,-12+bob); ctx.rotate(0.6); rr(-2,-14,4,14,2); outlineFill('#a8784a',1.6); ctx.restore(); }
  else if(e.rk==='slime'){ const q=e.sq||0; ctx.scale(1+q*0.18,1-q*0.16); ctx.beginPath(); ctx.moveTo(-15,0); ctx.quadraticCurveTo(-16,-24,0,-26); ctx.quadraticCurveTo(16,-24,15,0); ctx.closePath(); outlineFill('#f0b850',2.6);
    ctx.fillStyle='rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-6,-18,4,2.4,-0.5,0,6.28); ctx.fill();
    ctx.fillStyle=BR_INK; ctx.beginPath(); ctx.arc(-4,-12,1.8,0,6.28); ctx.arc(5,-12,1.8,0,6.28); ctx.fill(); }
  else if(e.rk==='brute'){ const sh=e.st==='wind'?Math.sin(t*40)*1.5:0; ctx.translate(sh,0);
    for(const dx of[-7,7]){ rr(dx-4,-10,8,10,3); outlineFill('#8a6a44',2); }
    ctx.beginPath(); ctx.ellipse(0,-22,15,15,0,0,6.28); outlineFill('#c49662',2.6);
    brShade(()=>{ ctx.beginPath(); ctx.ellipse(0,-22,15,15,0,0,6.28); ctx.rect(2,-40,18,32); }, 'rgba(80,40,16,.2)');
    rr(-13,-34,26,8,4); outlineFill('#8a5a34',2);
    for(const sd of[-1,1]){ ctx.beginPath(); ctx.moveTo(sd*8,-34); ctx.quadraticCurveTo(sd*20,-40,sd*18,-52); ctx.quadraticCurveTo(sd*13,-42,sd*4,-36); ctx.closePath(); outlineFill('#f4ead0',2); }
    ctx.fillStyle=e.st==='wind'?'#fff6a8':'#ffd24c'; ctx.beginPath(); ctx.arc(-5,-26,2.6,0,6.28); ctx.arc(6,-26,2.6,0,6.28); ctx.fill();
    if(e.elite){ ctx.beginPath(); ctx.moveTo(-9,-50); ctx.lineTo(-6,-58); ctx.lineTo(-2,-52); ctx.lineTo(1,-60); ctx.lineTo(4,-52); ctx.lineTo(8,-58); ctx.lineTo(10,-50); ctx.closePath(); outlineFill('#ffd24c',1.8); } }
  else if(e.rk==='boom'){ ctx.beginPath(); ctx.ellipse(0,-12,13,12,0,0,6.28); outlineFill(fl?'#fff6a8':'#49a862',2.6);
    ctx.strokeStyle='rgba(24,80,40,.45)'; ctx.lineWidth=1.4; for(const dx of[-6,0,6]){ ctx.beginPath(); ctx.moveTo(dx,-23); ctx.lineTo(dx,-1); ctx.stroke(); }
    ctx.strokeStyle=BR_INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,-24); ctx.quadraticCurveTo(5,-30,3,-34); ctx.stroke(); ctx.fillStyle='#ffe34c'; ctx.beginPath(); ctx.arc(3,-35,2.8,0,6.28); ctx.fill();
    ctx.fillStyle=BR_INK; ctx.beginPath(); ctx.arc(-4,-12,1.6,0,6.28); ctx.arc(4,-12,1.6,0,6.28); ctx.fill(); }
  else if(e.rk==='sham'){ ctx.translate(0,Math.sin(t*3+e.ph)*3-4);
    ctx.beginPath(); ctx.moveTo(-10,0); ctx.lineTo(-6,-26); ctx.lineTo(6,-26); ctx.lineTo(10,0); ctx.closePath(); outlineFill('#7a5ab0',2.4);
    ctx.beginPath(); ctx.arc(0,-29,8,0,6.28); outlineFill('#7dcc62',2.2); ctx.beginPath(); ctx.moveTo(-9,-31); ctx.lineTo(0,-46); ctx.lineTo(9,-31); ctx.closePath(); outlineFill('#5a3e90',2);
    rr(11,-40,3,40,1.5); outlineFill('#8a5a38',1.6); ctx.beginPath(); ctx.arc(12.5,-43,6,0,6.28); outlineFill('#e0c8ff',1.8); }
  else { ctx.restore(); return _rdDrawFoe(e,t); }
  ctx.restore();
  if(e.hit>0){ ctx.save(); ctx.globalAlpha=Math.min(0.7,e.hit*6); ctx.beginPath(); ctx.ellipse(e.x,e.y-e.r*1.1,e.r*1.05,e.r*1.25,0,0,6.28); ctx.fillStyle='#ffffff'; ctx.fill(); ctx.restore(); }
  if((e.elite||e.rk==='brute')&&e.hp<e.max){ const w=e.elite?54:34; rr(e.x-w/2,e.y-e.r*2.9-6,w,6,3); ctx.fillStyle=BR_INK; ctx.fill(); rr(e.x-w/2+1,e.y-e.r*2.9-5,(w-2)*clamp(e.hp/e.max,0,1),4,2); ctx.fillStyle='#ffd24c'; ctx.fill(); }
  if(e.elite) wPlate(e.x,e.y-e.r*2.9-20,'마물 대장');
};

/* ---- 보스 시험 소품 · 협곡 테두리 ---- */
tbDrawProp=function(p){ const K=typeof tbK==='function'?tbK():null; if(K&&K.prop&&K.prop(p)) return; const s=tbPS(p.y)*(p.sm?0.8:1); ctx.save(); ctx.translate(p.x,p.y); ctx.scale(s,s);
  if(p.k==='crate'||p.k==='crate2'){ const z=p.k==='crate2'?1.25:1; crateDeco(0,2,z); if(z>1) crateDeco(16,-2,0.72); }
  else if(p.k==='cactus') cactusProp(0,2,1.05);
  else brFacetRock(0,0,p.r,'#d2a56e');
  ctx.restore(); };

const _tbBuildBg=tbBuildBg;
let brTbBg=null;
tbBuildBg=function(){
  const c=_tbBuildBg(); if(brTbBg===c) return c; brTbBg=c;
  const rs=c.width/W, g=c.getContext('2d'); g.save(); g.setTransform(rs,0,0,rs,0,0);
  const cliff=(y,h,flip)=>{ const grd=g.createLinearGradient(0,y,0,y+h); grd.addColorStop(0,flip?'#f0d2a0':'#c9844e'); grd.addColorStop(1,flip?'#c9844e':'#f0d2a0'); g.fillStyle=grd; g.fillRect(0,y,W,h);
    g.fillStyle='rgba(90,46,20,.16)'; for(let i=0;i<3;i++) g.fillRect(0,y+6+i*(h/3),W,3);
    g.strokeStyle=BR_INK; g.lineWidth=3; g.beginPath(); g.moveTo(0,flip?y+h:y); g.lineTo(W,flip?y+h:y); g.stroke(); };
  cliff(168,28,false); cliff(H-36,36,true);
  g.restore(); return c;
};

const _drawArenaStatic=drawArenaStatic;
drawArenaStatic=function(){
  _drawArenaStatic();
  if(!AR||AR.kind==='mine') return;
  ctx.save();
  const band=(y,h)=>{ const g=ctx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'#c9844e'); g.addColorStop(0.5,'#e0a86a'); g.addColorStop(1,'#f0d2a0'); ctx.fillStyle=g; ctx.fillRect(0,y,W,h);
    ctx.fillStyle='rgba(90,46,20,.16)'; for(let i=0;i<3;i++) ctx.fillRect(0,y+5+i*(h/3),W,2.4);
    ctx.strokeStyle=BR_INK; ctx.lineWidth=3; ctx.strokeRect(0,y,W,h); };
  band(54,22); band(H-28,28);
  ctx.restore();
};

if(typeof AW_CFG!=='undefined'&&AW_CFG.a1w){ AW_CFG.a1w.pal.base='#e6c48a'; AW_CFG.a1w._CH.clear(); }
const _tbDrawMech=tbDrawMech;
tbDrawMech=function(b,t){ if(b) brRing(b.x,b.y+6,48,'#ffd24a'); return _tbDrawMech(b,t); };
