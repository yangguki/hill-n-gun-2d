
/* =================== 그리기: 캐릭터 =================== */
function gunSprite(type){
  if(HE.has(type)){ HE.weaponSprite(ctx,type); return; }
  if(HW.has(type)){ HW.gunSprite(ctx,type); return; }
  if(type==='revolver'){ rr(2,-4,12,8,3); outlineFill('#c9a063',2.6); rr(10,-4.5,16,6,2.5); outlineFill('#8aa0b8',2.6); ell(9,-1,5,5.5,'#ffd75a',2.4); rr(-1,2,7,10,3); outlineFill('#9a6a3a',2.6); }
  else if(type==='shotgun'){ rr(-4,-3,16,9,3); outlineFill('#a8703c',2.6); rr(10,-5,24,4.2,2); outlineFill('#8aa0b8',2.4); rr(10,-0.5,24,4.2,2); outlineFill('#8aa0b8',2.4); rr(8,-1,6,6,2); outlineFill('#c9a063',2.2); }
  else if(type==='rifle'){ rr(-6,-3,18,8,3); outlineFill('#a8703c',2.6); rr(10,-3.4,32,5.6,2.4); outlineFill('#7f93aa',2.6); rr(16,-8.5,12,4.5,2); outlineFill('#4a5568',2.2); ell(18,-6.2,1.8,1.8,'#bfe4ff',0); }
  else if(type==='dual'){ rr(1,-3.5,10,7,3); outlineFill('#e0b870',2.4); rr(8,-3.5,13,5,2); outlineFill('#c4d2e0',2.4); rr(0,2,6,8,3); outlineFill('#7a5232',2.4); }
  else if(type==='lever'){ rr(-6,-3,16,8,3); outlineFill('#b97a48',2.6); rr(8,-3.6,30,5.6,2.4); outlineFill('#9a8a6a',2.6); rr(8,1.5,26,3.4,1.6); outlineFill('#c9a063',2); ctx.beginPath(); ctx.ellipse(4,8,5,4,0,0,6.28); ctx.lineWidth=2.6; ctx.strokeStyle=INK; ctx.stroke(); }
  else if(type==='flare'){ rr(0,-3,10,8,3); outlineFill('#e86a4a',2.6); rr(8,-6,18,11,5); outlineFill('#ff9a5c',2.6); ell(26,-0.5,3,5,'#ffe34c',2); rr(0,2,7,10,3); outlineFill('#8a5a38',2.6); }
}
function drawHero(h,t,opts){ MUTE++; try{ return drawHero_0(h,t,opts); } finally { MUTE--; } }
function drawHero_0(h,t,opts){
  opts=opts||{}; { const chId=opts.ch!==undefined?opts.ch:h.ch; if(chId&&chId!=='hero'&&HC.has(chId)){ drawHeroCh(h,t,opts,chId); return; } } const LK=opts.look!==undefined?opts.look:h.look, LP=LK?lookPal(LK):null; const PAL=Object.assign({cape:'#4fb87e',pon:'#79d9a2',scarf:'#ff9a5c',hair:'#9c6a45',brim:'#e1b36a',hat:'#f0c984',band:'#79d9a2',skin:'#ffe0c4',boot:'#9a6a3a'},opts.pal||{});
  if(LP){ if(LP.boot) PAL.boot=LP.boot; if(opts.pal){ if(LP.band) PAL.band=LP.hat; } else { if(LP.hat){ PAL.hat=LP.hat; PAL.brim=LP.brim; PAL.band=LP.band; } if(LP.pon){ PAL.pon=LP.pon; PAL.cape=LP.cape; } } } const rolling=h.roll>0; const mv=Math.hypot(h.dx||0,h.dy||0); const moving=mv>0.1;
  const ph=(h.step||t*0)*1; const sq=moving?Math.sin(ph*2)*0.06:Math.sin(t*3)*0.025;
  const blinkInv=h.inv>0&&!rolling&&Math.floor(t*24)%2===0;
  ctx.save(); ctx.translate(h.x,h.y);
  softShadow(ctx,0,16,20,7,0.38);
  if(rolling){ const f=1-h.roll/(h.rollMax||0.28); ctx.translate(0,-4-Math.sin(f*Math.PI)*6); ctx.rotate(f*-6.28*(h.rdx>=0?-1:1)); ctx.scale(0.9,0.9); }
  else { ctx.translate(0,moving?-Math.abs(Math.sin(ph))*2.4:0); ctx.scale(1-sq,1+sq); }
  if(blinkInv||(h.hurt>0&&Math.floor(t*30)%2===0)) ctx.globalAlpha=0.6;
  if(h.hurt>0.18||(typeof HF_FLASH!=='undefined'&&HF_FLASH&&!rolling)) FLASH=true;
  // 망토(초록) - 펄럭임
  const fl=Math.sin(t*8)*2+(moving?3:0);
  ctx.beginPath(); ctx.moveTo(-12,-4); ctx.quadraticCurveTo(-20-fl,8,-16-fl*0.5,16); ctx.lineTo(16+fl*0.5,16); ctx.quadraticCurveTo(20+fl,8,12,-4); ctx.closePath(); outlineFill(PAL.cape,3);
  // 판초
  ctx.beginPath(); ctx.moveTo(-14,-2); ctx.lineTo(14,-2); ctx.lineTo(18,12); ctx.lineTo(-18,12); ctx.closePath(); outlineFill(PAL.pon,3);
  ctx.fillStyle=FLASH?'#fff':'#fff4d6'; ctx.fillRect(-16,4,32,3); ctx.fillStyle=FLASH?'#fff':'#ffcf4a'; ctx.fillRect(-17,8,34,2.5);
  // 장화 (걷기)
  const lg=moving&&!rolling?Math.sin(ph)*3:0;
  ell(-6,15-Math.max(0,lg),5,3.6,PAL.boot,2.4); ell(6,15-Math.max(0,-lg),5,3.6,PAL.boot,2.4);
  if(LP&&LP.pon&&opts.pal){ ctx.beginPath(); ctx.moveTo(-14,0); ctx.lineTo(-9,-3); ctx.lineTo(15,10); ctx.lineTo(10,12); ctx.closePath(); outlineFill(LP.pon,2); }
  ctx.beginPath(); ctx.moveTo(-9,-3); ctx.lineTo(9,-3); ctx.lineTo(0,7); ctx.closePath(); outlineFill(PAL.scarf,2.4);
  // 머리
  ell(0,-15,17.5,15.5,PAL.skin,3.4);
  if(!FLASH){ ell(-10.5,-10,3.4,2.2,'rgba(255,130,150,.5)',0); ell(10.5,-10,3.4,2.2,'rgba(255,130,150,.5)',0); }
  ctx.beginPath(); ctx.moveTo(-15,-17); ctx.quadraticCurveTo(-8,-12,-2,-20); ctx.quadraticCurveTo(6,-14,15,-17); ctx.lineTo(15,-22); ctx.lineTo(-15,-22); ctx.closePath(); outlineFill(PAL.hair,2.4);
  if(h.blink>0&&h.blink<0.14){ ctx.strokeStyle=INK; ctx.lineWidth=2.4; for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*6-3,-11);ctx.lineTo(s*6+3,-11);ctx.stroke();} }
  else for(const s of[-1,1]){ ell(s*6,-11,2.6,3.5,INK,0); ell(s*6-0.8,-12.4,1,1,'#fff',0); }
  ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,-7,2.6,0.2*Math.PI,0.8*Math.PI); ctx.stroke();
  // 모자
  ctx.save(); ctx.translate(0,-26); ctx.rotate(-0.06+(moving?Math.sin(ph)*0.03:0));
  ctx.beginPath(); ctx.ellipse(0,2,24,6.5,0,0,6.28); outlineFill(PAL.brim,3);
  ctx.beginPath(); ctx.moveTo(-12,2); ctx.quadraticCurveTo(-12,-14,-5,-14); ctx.quadraticCurveTo(0,-9,5,-14); ctx.quadraticCurveTo(12,-14,12,2); ctx.closePath(); outlineFill(PAL.hat,3);
  ctx.fillStyle=FLASH?'#fff':PAL.band; ctx.fillRect(-12,-3,24,4.5); ctx.restore();
  // 팔과 총
  const gun=opts.gun||(R?R.gun:'revolver');
  if(!rolling){ ctx.save(); ctx.translate(0,3); const a=h.aim; const flp=Math.cos(a)<0; ctx.rotate(a); ctx.translate(-(h.recoil||0)*4,0); if(flp) ctx.scale(1,-1);
    if(opts.glow){ ctx.shadowColor=opts.glow; ctx.shadowBlur=10*scale*dpr; }
    if(gun==='gat') HW.setSpin(h.spinPh||0);
    if(gun==='dual'||gun==='twin'){ ctx.save(); ctx.translate(-2,-7); gunSprite(gun); ell(2,1,4,4,'#ffe0c4',2.2); ctx.restore(); ctx.save(); ctx.translate(0,5); gunSprite(gun); ell(2,1,4.4,4.2,'#ffe0c4',2.4); ctx.restore(); }
    else { gunSprite(gun); ell(2,1,4.6,4.4,'#ffe0c4',2.4); } ctx.restore(); }
  FLASH=false; ctx.restore();
}
function drawDeputy(p,t){ MUTE++; try{ return drawDeputy_0(p,t); } finally { MUTE--; } }
function drawDeputy_0(p,t){
  ctx.save(); ctx.translate(p.x,p.y); softShadow(ctx,0,13,14,5,0.3); const mv=Math.hypot(p.dx,p.dy)>0.1; const b=mv?-Math.abs(Math.sin(t*14))*2:Math.sin(t*3)*0.8; ctx.translate(0,b); ctx.scale(0.86,0.86);
  ctx.beginPath(); ctx.moveTo(-13,-2); ctx.lineTo(13,-2); ctx.lineTo(16,12); ctx.lineTo(-16,12); ctx.closePath(); outlineFill('#7fb6e0',3);
  starPath(-6,4,5,0); outlineFill('#ffd42a',1.6);
  ell(-6,14,4.6,3.4,'#6a4a32',2.2); ell(6,14,4.6,3.4,'#6a4a32',2.2);
  ell(0,-14,15,13.5,'#f6d2b0',3);
  ctx.beginPath(); ctx.moveTo(-9,-6); ctx.quadraticCurveTo(0,-2,9,-6); ctx.lineWidth=3; ctx.strokeStyle='#8a5a38'; ctx.stroke();
  if(p.blink>0&&p.blink<0.14){ ctx.strokeStyle=INK; ctx.lineWidth=2.2; for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*5.5-3,-12);ctx.lineTo(s*5.5+3,-12);ctx.stroke();} } else for(const s of[-1,1]){ ell(s*5.5,-12,2.3,3,INK,0); ell(s*5.5-0.7,-13,0.9,0.9,'#fff',0); }
  ctx.save(); ctx.translate(0,-25); ctx.beginPath(); ctx.ellipse(0,2,22,6,0,0,6.28); outlineFill('#7a6050',3); ctx.beginPath(); ctx.moveTo(-11,2); ctx.quadraticCurveTo(-11,-12,0,-12); ctx.quadraticCurveTo(11,-12,11,2); ctx.closePath(); outlineFill('#94765f',3); ctx.restore();
  ctx.save(); ctx.translate(0,3); ctx.rotate(p.aim); ctx.translate(-p.recoil*3,0); if(Math.cos(p.aim)<0) ctx.scale(1,-1); gunSprite('revolver'); ell(2,1,4.3,4.1,'#f6d2b0',2.2); ctx.restore();
  ctx.restore();
}
function drawOutlaw(x,y,s,col,opts){ MUTE++; try{ return drawOutlaw_0(x,y,s,col,opts); } finally { MUTE--; } }
function drawOutlaw_0(x,y,s,col,opts){
  opts=opts||{}; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  if(opts.shadow!==false) softShadow(ctx,0,18,20,7,0.36);
  ctx.beginPath(); ctx.moveTo(-13,-2); ctx.lineTo(13,-2); ctx.lineTo(18,14); ctx.lineTo(-18,14); ctx.closePath(); outlineFill(opts.poncho||'#8a7d9a',3);
  ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fillRect(-16,6,32,3);
  ell(0,-14,16,14.5,opts.skin||'#ffdcc0',3);
  if(opts.miner){ ctx.beginPath(); ctx.moveTo(-14,-10); ctx.quadraticCurveTo(-16,6,0,8); ctx.quadraticCurveTo(16,6,14,-10); ctx.quadraticCurveTo(0,-2,-14,-10); outlineFill('#b97a48',2.6); }
  else { ctx.beginPath(); ctx.moveTo(-15,-9); ctx.quadraticCurveTo(0,-1,15,-9); ctx.lineTo(13,-3); ctx.quadraticCurveTo(0,6,-13,-3); ctx.closePath(); outlineFill(col||'#c9c4d6',2.6); }
  const ey=opts.eyesClosed;
  for(const sx of[-1,1]){ if(ey){ ctx.strokeStyle=INK; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(sx*6-3,-13); ctx.lineTo(sx*6+3,-12); ctx.stroke(); } else { ell(sx*6,-13,2.5,3.2,INK,0); ell(sx*6-0.8,-14.2,0.9,0.9,'#fff',0); } ctx.strokeStyle=INK; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(sx*6-4,-18+sx*1.2); ctx.lineTo(sx*6+4,-18-sx*1.2); ctx.stroke(); }
  if(opts.miner){ ctx.save(); ctx.translate(0,-25); ctx.beginPath(); ctx.moveTo(-17,4); ctx.quadraticCurveTo(-16,-14,0,-14); ctx.quadraticCurveTo(16,-14,17,4); ctx.closePath(); outlineFill('#ffcf4a',3); rr(-19,1,38,5,2.5); outlineFill('#e0a800',2.4); ell(0,-6,5,5,'#fff6c0',2.4); ctx.restore(); }
  else { ctx.save(); ctx.translate(0,-26); ctx.beginPath(); ctx.ellipse(0,2,24,6.5,0,0,6.28); outlineFill(opts.hat||'#5d5266',3);
    ctx.beginPath(); ctx.moveTo(-12,2); ctx.quadraticCurveTo(-12,-14,-5,-14); ctx.quadraticCurveTo(0,-9,5,-14); ctx.quadraticCurveTo(12,-14,12,2); ctx.closePath(); outlineFill(opts.hat2||'#7a6d86',3);
    ctx.fillStyle=FLASH?'#fff':(col||'#c9c4d6'); ctx.fillRect(-12,-3,24,4.5); ctx.restore(); }
  ctx.restore();
}
function drawEnemyBody(e,t){
  const d=e.dir||1;
  if(e.type==='rat'){
    const run=Math.sin(t*14);
    ctx.save(); ctx.scale(d,1);
    ctx.beginPath(); ctx.moveTo(-9,6); ctx.quadraticCurveTo(-22,6+run*2,-20,-6); ctx.lineWidth=3.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=1.6; ctx.strokeStyle=FLASH?'#fff':'#e8a9b0'; ctx.stroke();
    ell(-4,13,4,3,'#a9a2b2',2.2); ell(6,13+run,4,3,'#a9a2b2',2.2);
    ell(0,4,12,10,'#b8b1c2',3); ell(0,7,6,5,'#e8e2ee',0);
    for(const s of[-1,1]){ ell(s*8,-10,6,6.5,'#b8b1c2',2.8); ell(s*8,-10,3.2,3.6,'#ffc2cf',0); }
    ell(0,-3,12,10,'#b8b1c2',3);
    rr(-12,-8,24,6.5,3); outlineFill('#3b3a52',2);
    for(const s of[-1,1]){ ell(s*5,-5,2.3,2.5,'#fff',0); ell(s*5+0.5,-5,1.2,1.4,INK,0); }
    ell(5,2,2,1.6,'#ff8fab',1.6); ctx.restore();
  } else if(e.type==='cactus'){
    const sway=Math.sin(t*3)*1.5; const tg=e.telegraph>0&&Math.floor(t*20)%2===0;
    ctx.save(); ctx.translate(sway,0);
    for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*9,2); ctx.lineTo(s*17,2); ctx.lineTo(s*17,-8); ctx.lineWidth=7.5; ctx.strokeStyle=INK; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.stroke(); ctx.lineWidth=4; ctx.strokeStyle=FLASH?'#fff':'#7fd38a'; ctx.stroke(); }
    rr(-11,-14,22,32,10); outlineFill(tg?'#e9ffb8':'#7fd38a',3);
    ctx.strokeStyle='rgba(60,140,80,.5)'; ctx.lineWidth=2; for(const x of[-4,4]){ ctx.beginPath(); ctx.moveTo(x,-10); ctx.lineTo(x,14); ctx.stroke(); }
    for(const s of[-1,1]){ ell(s*4.5,-3,2.2,2.8,INK,0); ell(s*4.5-0.6,-4,0.8,0.8,'#fff',0); }
    ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,3,2.5,0.2*Math.PI,0.8*Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0,-14,15,4.5,0,0,6.28); outlineFill('#c98f5a',2.6); ctx.beginPath(); ctx.moveTo(-8,-14); ctx.quadraticCurveTo(-8,-26,0,-24); ctx.quadraticCurveTo(8,-26,8,-14); ctx.closePath(); outlineFill('#dba56c',2.6);
    ctx.save(); ctx.translate(d*14,-6); rr(0,-2,10,4,1.5); outlineFill('#8aa0b8',1.8); ctx.restore();
    if(tg){ ctx.save(); ctx.globalAlpha=0.8; T('!',0,-36,18,'#fff3b0','center',4); ctx.restore(); }
    ctx.restore();
  } else if(e.type==='coyote'){
    const wag=Math.sin(t*(e.wind>0?30:8))*0.3; const crouch=e.wind>0?3:0;
    ctx.save(); ctx.scale(d,1); ctx.translate(0,crouch);
    ctx.save(); ctx.translate(-10,6); ctx.rotate(0.6+wag); ell(-8,0,11,5.5,'#e8a864',2.8); ell(-15,0,4,4,'#fff4df',0); ctx.restore();
    ell(-2,6,14,9,'#e8a864',3); ell(5,13,3.4,3,'#c98a4c',2); ell(-8,13,3.4,3,'#c98a4c',2);
    for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*4+2,-8); ctx.lineTo(s*12+2,-24); ctx.lineTo(s*14+2,-6); ctx.closePath(); outlineFill('#e8a864',2.8); }
    ell(2,-3,14,10.5,'#e8a864',3); ell(10,0,7,5,'#fff1d4',2); ell(14,-1,2.4,2,INK,0);
    for(const s of[-1,1]) { ell(s*4+3,-6,2.3,2.8,INK,0); ell(s*4+2.4,-7,0.8,0.8,'#fff',0); }
    ctx.beginPath(); ctx.moveTo(-8,3); ctx.lineTo(10,3); ctx.lineTo(1,12); ctx.closePath(); outlineFill('#ffd45a',2.2);
    ctx.restore();
  } else if(e.type==='armadillo'){
    const rolling=e.dashV>0, wob=Math.sin(t*4)*1.4;
    ctx.save(); ctx.scale(d,1);
    if(rolling){ ctx.rotate(t*16); ell(0,0,18,18,'#9ea6c4',3.2); ctx.strokeStyle='rgba(60,70,110,.6)'; ctx.lineWidth=2.6; for(let k=0;k<3;k++){ ctx.beginPath(); ctx.arc(0,0,18,k*2.1,k*2.1+1); ctx.lineTo(0,0); ctx.stroke(); } ell(0,0,6,6,'#c98f5a',2.4); }
    else { if(e.wind>0) ctx.translate(Math.sin(t*50)*2,0);
      ell(-9,15,5,3.4,'#8f93a8',2.4); ell(8,15,5,3.4,'#8f93a8',2.4);
      ell(9,-3,10,8.5,'#c9c4d6',2.8); ell(16,-2,2.2,2,INK,0);
      for(const s of[-1,1]) ell(9+s*3,-7,2,2.5,INK,0);
      ell(0,5+wob*0.3,20,14,'#9ea6c4',3.2);
      ctx.strokeStyle='rgba(60,70,110,.55)'; ctx.lineWidth=2.4; for(const x of[-10,-3,4]){ ctx.beginPath(); ctx.moveTo(x,-7); ctx.quadraticCurveTo(x+4,5,x,17); ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(11,-12,10,4,0,0,6.28); outlineFill('#c98f5a',2.4); }
    ctx.restore();
  } else if(e.type==='goat'){
    const tg=e.telegraph>0; ctx.save(); ctx.scale(d,1); if(tg) ctx.rotate(-0.25);
    ell(-7,14,3.4,4,'#8a7a6a',2.2); ell(7,14,3.4,4,'#8a7a6a',2.2);
    ell(-2,5,15,11,'#f2ece2',3); for(const [x,y] of[[-10,0],[-4,-2],[3,0],[-8,8]]) ell(x,y,4,3.4,'#fffaf0',0);
    ell(9,-7,9,9,'#f2ece2',3); ell(14,-3,4,3.4,'#e8d8c8',2);
    for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(6+s*3,-13); ctx.quadraticCurveTo(0+s*2,-26,-8,-16); ctx.lineWidth=5; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=2.6; ctx.strokeStyle=FLASH?'#fff':'#c9a063'; ctx.stroke(); }
    ell(10,-9,2,2.6,INK,0); ell(9.4,-10,0.7,0.7,'#fff',0);
    ctx.beginPath(); ctx.moveTo(14,0); ctx.lineTo(13,6); ctx.lineTo(16,2); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke();
    if(tg){ ell(-2,-20,7,6,'#b9a38a',2.4); }
    ctx.restore(); if(tg){ ctx.save(); T('!',0,-40,18,'#fff3b0','center',4); ctx.restore(); }
  } else if(e.type==='bat'){
    const fl=Math.sin(t*22); ctx.save(); ctx.translate(0,-14+Math.sin(t*4)*3);
    for(const s of[-1,1]){ ctx.save(); ctx.scale(s,1); ctx.beginPath(); ctx.moveTo(4,-2); ctx.quadraticCurveTo(14,-12-fl*6,24,-4-fl*8); ctx.quadraticCurveTo(18,0,20,6-fl*2); ctx.quadraticCurveTo(13,2,10,8); ctx.quadraticCurveTo(8,2,4,4); ctx.closePath(); outlineFill('#8a7aa8',2.6); ctx.restore(); }
    ell(0,0,10,9,'#a898c8',3); for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*3,-7); ctx.lineTo(s*7,-15); ctx.lineTo(s*8,-5); ctx.closePath(); outlineFill('#a898c8',2.2); }
    for(const s of[-1,1]){ ell(s*3.6,-1,2.2,2.6,'#fff6a0',1.4); ell(s*3.6,-0.6,1,1.2,INK,0); }
    ctx.restore();
  } else if(e.type==='mole'){
    if(e.st==='under'||e.st==='pop'){ const p=e.st==='pop'; ell(0,6,16,7,'#9a8268',2.6); for(let k=0;k<5;k++){ ell(-10+k*5,4+Math.sin(t*12+k)*1.5,3.5,3,'#b39a7e',1.8); }
      if(p){ ctx.save(); const f=0.5+0.5*Math.sin(t*30); ctx.strokeStyle='rgba(255,120,60,'+(0.5+f*0.5)+')'; ctx.lineWidth=3; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.arc(0,4,30,0,6.28); ctx.stroke(); ctx.restore(); T('!',0,-18,18,'#fff3b0','center',4); } }
    else { ctx.save(); ctx.scale(d,1); ell(0,6,15,12,'#8a7468',3); ell(0,9,9,6,'#c9b3a0',0); ell(-8,15,5,3,'#f0b8b0',2); ell(8,15,5,3,'#f0b8b0',2);
      ell(4,-5,12,10,'#8a7468',3); ell(13,-3,4,3.4,'#ffb3c0',2.2); for(const s of[-1,1]) ell(4+s*4,-7,1.6,1.6,INK,0);
      ctx.beginPath(); ctx.moveTo(-6,-12); ctx.quadraticCurveTo(4,-22,14,-12); ctx.lineTo(14,-10); ctx.lineTo(-6,-10); ctx.closePath(); outlineFill('#ffcf4a',2.4); ell(4,-15,3,3,'#fff6c0',1.6);
      ctx.save(); ctx.translate(-12,0); ctx.rotate(-0.6+Math.sin(t*6)*0.3); rr(-1.5,-14,3,16,1.5); outlineFill('#9a6a3a',1.8); ctx.beginPath(); ctx.moveTo(-8,-14); ctx.quadraticCurveTo(0,-19,8,-14); ctx.lineWidth=3.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=1.8; ctx.strokeStyle=FLASH?'#fff':'#a8b8c8'; ctx.stroke(); ctx.restore();
      ctx.restore(); }
  }
}
function drawBossBody(e,t){
  if(e.bk==='gatling'){
    softShadow(ctx,0,40,60,13,0.35);
    rr(-44,10,88,30,9); outlineFill('#b9784a',3.5); ctx.strokeStyle='rgba(90,50,30,.5)'; ctx.lineWidth=2.5; for(const x of[-22,0,22]){ ctx.beginPath(); ctx.moveTo(x,12); ctx.lineTo(x,38); ctx.stroke(); }
    for(const s of[-1,1]){ ctx.beginPath(); ctx.arc(s*38,38,13,0,6.28); outlineFill('#8a5a38',3.4); ctx.beginPath(); ctx.arc(s*38,38,4,0,6.28); outlineFill('#d6b07a',2); for(let k=0;k<8;k++){ const a=k*0.785+t*0.5; ctx.beginPath(); ctx.moveTo(s*38,38); ctx.lineTo(s*38+Math.cos(a)*12,38+Math.sin(a)*12); ctx.lineWidth=2.2; ctx.strokeStyle=INK; ctx.stroke(); } }
    drawOutlaw(0,-6,1.7,e.col,{shadow:false,hat:'#4b4458',hat2:'#65597a',poncho:'#7b6f8f'});
    ctx.save(); ctx.translate(0,16); ctx.rotate(e.aim); rr(-6,-9,28,18,6); outlineFill('#7f93aa',3.4);
    const sp=t*(e.phase===2?18:11); for(let k=0;k<4;k++){ const yy=Math.sin(sp+k*1.57)*7; rr(20,yy-2.4,40,5,2.4); outlineFill(k%2?'#a9b8c9':'#6f8199',2.4); }
    ctx.beginPath(); ctx.arc(60,0,9,0,6.28); ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.stroke(); ctx.beginPath(); ctx.arc(-10,0,10,0,6.28); outlineFill('#ffd45a',3);
    ctx.restore();
  } else if(e.bk==='train'){
    softShadow(ctx,0,30,58,10,0.35);
    // 핸드카
    rr(-46,8,92,18,6); outlineFill('#9a6a3a',3.2); for(const s of[-1,1]){ ell(s*30,28,10,10,'#6a6a7a',3); ell(s*30,28,3,3,'#c9c4d6',1.6); }
    const pump=Math.sin(t*5)*0.35; ctx.save(); ctx.translate(0,6); ctx.rotate(pump); rr(-34,-3,68,6,3); outlineFill('#7a5232',2.6); ctx.restore(); rr(-4,-8,8,16,3); outlineFill('#8a7d9a',2.4);
    drawOutlaw(-2,-16+Math.sin(t*5)*2,1.55,e.col,{shadow:false,hat:'#3f3a4a',hat2:'#5a5266',poncho:'#a0503c'});
    // 금자루
    ell(28,-2,12,11,'#d9b878',2.8); T('$',28,0,12,'#7a5a20','center',0);
    ctx.save(); ctx.translate(-6,-4); ctx.rotate(e.aim); gunSprite('revolver'); ctx.restore();
  } else {
    softShadow(ctx,0,34,44,11,0.35);
    const wk=Math.sin(t*4);
    // 등에 다이너마이트 다발
    ctx.save(); ctx.translate(22,-10); ctx.rotate(0.3); for(let k=0;k<4;k++){ rr(-12+k*6,-16,7,26,3); outlineFill('#e8573f',2.2); } ctx.restore();
    ell(-12,28+Math.max(0,wk)*-3,8,5,'#6a4a32',2.6); ell(12,28+Math.max(0,-wk)*-3,8,5,'#6a4a32',2.6);
    drawOutlaw(0,-2+Math.abs(wk)*-2,1.75,e.col,{shadow:false,miner:true,poncho:'#7a6a5a',skin:'#ffd8b8'});
    // 손에 든 다이너마이트
    ctx.save(); ctx.translate(-30,6); ctx.rotate(-0.4+Math.sin(t*3)*0.2); rr(-5,-12,10,24,3); outlineFill('#e8573f',2.4); ctx.beginPath(); ctx.moveTo(0,-12); ctx.quadraticCurveTo(4,-18,8,-18); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore();
    starPath(-22,-16,4+Math.sin(t*30)*1.5,t*5); ctx.fillStyle='#ffe34c'; ctx.fill();
  }
}
function drawEnemy(e){ MUTE++; try{ return drawEnemy_0(e); } finally { MUTE--; } }
function drawEnemy_0(e){
  if(e.spawnT>0) ctx.globalAlpha=0.4;
  ctx.save(); ctx.translate(e.x,e.y);
  if(e.flash>0) FLASH=true;
  if(e.boss){ const sc=1+e.bump*0.03; ctx.scale(sc,sc); drawBossBody(e,e.t); }
  else{
    if(!e.under) softShadow(ctx,0,e.r*0.85,e.r*1.05,5.5,e.fly?0.18:0.32);
    const sc=1+e.bump*0.14; const sq=e.mv?Math.sin(e.t*13)*0.06:Math.sin(e.t*3)*0.03; const es=e.elite?1.2:1;
    ctx.scale(sc*es*(1-sq),sc*es*(1+sq)); if(e.stun>0) ctx.rotate(Math.sin(e.t*30)*0.08);
    if(e.elite&&!FLASH){ ctx.save(); ctx.globalAlpha=0.35+0.15*Math.sin(e.t*6); ctx.beginPath(); ctx.arc(0,0,e.r/es+8,0,6.28); ctx.fillStyle='#ffe34c'; ctx.fill(); ctx.restore(); }
    drawEnemyBody(e,e.t);
    if(e.elite){ ctx.save(); ctx.translate(0,-e.r/es-14); ctx.beginPath(); ctx.moveTo(-8,4); ctx.lineTo(-8,-4); ctx.lineTo(-4,0); ctx.lineTo(0,-6); ctx.lineTo(4,0); ctx.lineTo(8,-4); ctx.lineTo(8,4); ctx.closePath(); outlineFill('#ffd42a',2); ctx.restore(); }
  }
  FLASH=false; ctx.restore(); ctx.globalAlpha=1;
  if(!e.boss&&!e.under&&e.hp<e.maxHp){ const w=Math.max(24,e.r*1.8), y=e.y-e.r-18; rr(e.x-w/2-2,y-2,w+4,8,4); ctx.fillStyle=INK; ctx.fill(); ctx.fillStyle='#fff'; ctx.fillRect(e.x-w/2,y,w,4); ctx.fillStyle=e.elite?'#ffcf1f':'#8fe3a8'; ctx.fillRect(e.x-w/2,y,w*clamp(e.hp/e.maxHp,0,1),4); }
}
