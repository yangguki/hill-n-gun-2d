
/* =====================================================================
   v11: 시대 보급 그림 모듈 (HE) — 디자인 시트(art.js)의 코드 그림을 게임용으로 옮김
   실제 국적 마크 없음 · 비행기는 선인장 라운델, 제트기는 말편자 데칼만
   ===================================================================== */
const HE=(()=>{
const INK='#261910';
const LOW=()=>!!(typeof save!=='undefined'&&save&&save.lowfx);
const FONT='"Jua","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic","WenQuanYi Micro Hei",sans-serif';
function rr(ctx,x,y,w,h,r){ r=Math.min(r||0,w/2,h/2); ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function of(ctx,fill,lw){ ctx.lineJoin='round'; ctx.lineCap='round'; ctx.lineWidth=lw||3; ctx.strokeStyle=INK; ctx.fillStyle=fill; ctx.fill(); ctx.stroke(); }
function ell(ctx,x,y,rx,ry,fill,lw,rot){ ctx.beginPath(); ctx.ellipse(x,y,rx,ry,rot||0,0,6.2832); if(lw===0){ ctx.fillStyle=fill; ctx.fill(); } else of(ctx,fill,lw); }
function star(ctx,x,y,r,rot){ ctx.beginPath(); for(let i=0;i<10;i++){ const a=(rot||0)+i*Math.PI/5-Math.PI/2, q=i%2?r*0.45:r; ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q);} ctx.closePath(); }
function T(ctx,s,x,y,size,fill,align,lw){ ctx.font='800 '+size+'px '+FONT; ctx.textAlign=align||'left'; ctx.textBaseline='middle'; ctx.lineJoin='round'; if(lw!==0){ ctx.lineWidth=lw||4; ctx.strokeStyle=INK; ctx.strokeText(s,x,y);} ctx.fillStyle=fill||'#fff'; ctx.fillText(s,x,y); }
function shadow(ctx,x,y,rx,ry,a){ ctx.save(); ctx.translate(x,y); ctx.scale(1,ry/rx); const g=ctx.createRadialGradient(0,0,0,0,0,rx); g.addColorStop(0,'rgba(20,10,8,'+(a||0.32)+')'); g.addColorStop(0.7,'rgba(20,10,8,'+((a||0.32)*0.5)+')'); g.addColorStop(1,'rgba(20,10,8,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,rx,0,6.28); ctx.fill(); ctx.restore(); }
function glow(ctx,x,y,r,rgb,a){ if(LOW()) return; const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,'rgba('+rgb+','+(a==null?0.7:a)+')'); g.addColorStop(0.45,'rgba('+rgb+','+(a==null?0.28:a*0.4)+')'); g.addColorStop(1,'rgba('+rgb+',0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,6.28); ctx.fill(); }

const IDS=['pistol','bolt','smg','lmg','nade','rocket','whip','lasso','coach','buffalo','shoe','derri','silence','fold','carbine','mark','shock','flash','bow','spear','saber','match','singi','bomb'];
const SET=new Set(IDS);
/* 무기 실루엣 (오른쪽을 봄, 손잡이가 원점 근처) */
function weaponSprite(ctx,id,o){
  o=o||{}; ctx.lineJoin='round'; ctx.lineCap='round';
  if(id==='pistol'){ rr(ctx,4,-5,18,8,2); of(ctx,'#6a6a62',2.2); rr(ctx,-6,-1,12,14,3); of(ctx,'#6b4a32',2.2); rr(ctx,2,-7,8,4,1); of(ctx,'#8a8a80',2); ell(ctx,22,-1,2.2,2.2,'#3a3a36',2); }
  else if(id==='bolt'){ rr(ctx,-8,0,14,12,3); of(ctx,'#8a5a32',2.2); rr(ctx,4,-5,38,7,2); of(ctx,'#c4a06a',2.2); rr(ctx,28,-7,16,5,1); of(ctx,'#6a6a62',2); ell(ctx,2+(o.bolt||0)*-5,-6,3,3,'#c4b06a',2); rr(ctx,14,-10,8,4,1); of(ctx,'#4a4a44',2); }
  else if(id==='smg'){ rr(ctx,-4,0,12,12,3); of(ctx,'#5a5a52',2.2); rr(ctx,4,-5,22,8,2); of(ctx,'#6a6a62',2.2); rr(ctx,8,2,8,10,2); of(ctx,'#4a4a44',2); rr(ctx,24,-4,8,5,1); of(ctx,'#8a8a80',2); }
  else if(id==='lmg'){ rr(ctx,-8,2,14,12,3); of(ctx,'#5a5a4a',2.2); rr(ctx,4,-6,30,9,2); of(ctx,'#6a6a58',2.2); rr(ctx,10,2,14,8,2); of(ctx,'#4a4a3a',2); rr(ctx,18,8,16,3,1); of(ctx,'#8a8a70',2); rr(ctx,30,-8,8,4,1); of(ctx,'#4a4a40',2);
    if(o.heat>0){ ctx.save(); ctx.globalAlpha=Math.min(1,o.heat); rr(ctx,30,-6,8,7,2); ctx.fillStyle='rgba(255,140,60,.7)'; ctx.fill(); ctx.restore(); } }
  else if(id==='nade'){ rr(ctx,-6,0,12,12,3); of(ctx,'#8a5a32',2.2); rr(ctx,4,-5,22,8,2); of(ctx,'#c4a06a',2.2); ell(ctx,28,-8,7,7,'#6a7a4a',2.2); ell(ctx,28,-8,3,3,'#c4b06a',1.6); }
  else if(id==='rocket'){ rr(ctx,-10,2,14,10,3); of(ctx,'#5a4a32',2.2); rr(ctx,0,-8,36,12,4); of(ctx,'#7a8a5a',2.4); ell(ctx,36,-2,5,6,'#4a4a40',2.2); rr(ctx,8,-14,16,6,2); of(ctx,'#6a6a50',2); ell(ctx,4,-2,3,3,'#c4b06a',2); }
  else if(id==='whip'){ const c=o.coil||0; ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(16,-16-c*6,28,-4); ctx.quadraticCurveTo(36,6+c*4,48-c*14,-2); ctx.strokeStyle=INK; ctx.lineWidth=5; ctx.stroke(); ctx.strokeStyle='#8a4a28'; ctx.lineWidth=3.2; ctx.stroke(); rr(ctx,-6,-2,10,8,2); of(ctx,'#6a3a1e',2); }
  else if(id==='lasso'){ const s=o.spin||0; ctx.strokeStyle=INK; ctx.lineWidth=3.2; ctx.beginPath(); ctx.ellipse(22,-4,12,8,-0.3+s,0,6.28); ctx.stroke(); ctx.strokeStyle='#c4a06a'; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(22,-4,12,8,-0.3+s,0,6.28); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0,2); ctx.quadraticCurveTo(8,8,16,2); ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.stroke(); rr(ctx,-5,0,8,7,2); of(ctx,'#8a5a32',2); }
  else if(id==='coach'){ rr(ctx,-8,2,12,11,3); of(ctx,'#6a3a1e',2.2); rr(ctx,2,-7,28,7,2); of(ctx,'#4a3a2a',2.2); rr(ctx,2,-1,28,7,2); of(ctx,'#4a3a2a',2.2); ell(ctx,30,-4,2,2,'#c4a06a',1.6); ell(ctx,30,2,2,2,'#c4a06a',1.6); }
  else if(id==='buffalo'){ rr(ctx,-10,0,16,12,3); of(ctx,'#6a3a1e',2.2); rr(ctx,4,-6,44,7,2); of(ctx,'#c4a06a',2.2); rr(ctx,20,-10,14,5,1); of(ctx,'#4a3a2a',2); rr(ctx,36,-8,14,5,1); of(ctx,'#8a8a80',2); }
  else if(id==='shoe'){ ctx.beginPath(); ctx.arc(16,-2,11,0.85,6.0); ctx.lineWidth=5; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=3.2; ctx.strokeStyle='#b8a878'; ctx.stroke(); rr(ctx,8,-12,5,6,1); of(ctx,'#c4b06a',2); rr(ctx,20,-12,5,6,1); of(ctx,'#c4b06a',2); }
  else if(id==='derri'){ rr(ctx,-4,2,8,10,2); of(ctx,'#c4a04a',2.2); rr(ctx,2,-6,16,6,2); of(ctx,'#e8c36a',2.2); rr(ctx,2,0,16,6,2); of(ctx,'#e8c36a',2.2); }
  else if(id==='silence'){ rr(ctx,-6,0,10,11,3); of(ctx,'#3a4450',2.2); rr(ctx,2,-5,18,8,2); of(ctx,'#4a5560',2.2); rr(ctx,8,2,7,9,2); of(ctx,'#2a3340',2); rr(ctx,20,-4,14,5,2); of(ctx,'#6a7884',2); }
  else if(id==='fold'){ rr(ctx,-4,2,10,10,2); of(ctx,'#3a4450',2.2); rr(ctx,4,-6,22,6,2); of(ctx,'#8aa0b0',2.2); rr(ctx,4,0,22,6,2); of(ctx,'#8aa0b0',2.2); rr(ctx,-10,-2,8,4,1); of(ctx,'#4a5560',2); }
  else if(id==='carbine'){ rr(ctx,-10,0,14,11,3); of(ctx,'#3a4450',2.2); rr(ctx,2,-5,30,7,2); of(ctx,'#5a6a78',2.2); rr(ctx,8,2,8,8,2); of(ctx,'#2a3340',2); rr(ctx,18,-10,8,4,1); of(ctx,'#7ec8e8',2); }
  else if(id==='mark'){ rr(ctx,-10,0,14,11,3); of(ctx,'#3a4450',2.2); rr(ctx,4,-5,42,6,2); of(ctx,'#4a5560',2.2); ell(ctx,18,-12,7,4,'#7ec8e8',2.2); ell(ctx,18,-12,3,2,'#dff6ff',0); rr(ctx,36,-8,10,4,1); of(ctx,'#8aa0b0',2); }
  else if(id==='shock'){ rr(ctx,-8,2,12,11,3); of(ctx,'#3a4450',2.2); rr(ctx,2,-8,28,14,5); of(ctx,'#5a6a78',2.4); ell(ctx,30,-1,6,7,'#7ec8e8',2.2); }
  else if(id==='flash'){ rr(ctx,-6,0,10,11,3); of(ctx,'#3a4450',2.2); rr(ctx,2,-6,18,10,3); of(ctx,'#8aa0b0',2.2); ell(ctx,22,-1,5,5,'#ffe9a8',2); }
  else if(id==='bow'){ const d=o.draw||0; ctx.beginPath(); ctx.moveTo(4,-22); ctx.quadraticCurveTo(-6-d*4,-8,4-d*3,0); ctx.quadraticCurveTo(-6-d*4,8,4,22); of(ctx,'#6a3a1e',2.4);
    ctx.beginPath(); ctx.moveTo(4,-22); ctx.lineTo(4-d*14,0); ctx.lineTo(4,22); ctx.strokeStyle='#e8d8b0'; ctx.lineWidth=1.4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4-d*14,0); ctx.lineTo(28-d*14,0); ctx.strokeStyle=INK; ctx.lineWidth=2.2; ctx.stroke(); rr(ctx,20-d*14,-2,10,4,1); of(ctx,'#e8d8b0',1.6); }
  else if(id==='spear'){ rr(ctx,-8,-2,28,5,2); of(ctx,'#8a5a32',2.2); ctx.beginPath(); ctx.moveTo(20,-7); ctx.lineTo(36,0.5); ctx.lineTo(20,8); ctx.closePath(); of(ctx,'#c4a04a',2.2); }
  else if(id==='saber'){ rr(ctx,-6,0,10,8,2); of(ctx,'#5a3a20',2.2); ctx.beginPath(); ctx.moveTo(4,-3); ctx.quadraticCurveTo(22,-10,34,-2); ctx.quadraticCurveTo(22,2,4,3); ctx.closePath(); of(ctx,'#d8d0c4',2.2); rr(ctx,2,-6,6,10,1); of(ctx,'#c4a04a',2); }
  else if(id==='match'){ rr(ctx,-8,0,14,11,3); of(ctx,'#6a3a1e',2.2); rr(ctx,4,-5,34,6,2); of(ctx,'#c4a06a',2.2); ctx.beginPath(); ctx.moveTo(10,-5); ctx.quadraticCurveTo(8,-14,16,-16); ctx.strokeStyle=INK; ctx.lineWidth=2.4; ctx.stroke(); ell(ctx,16,-17,2,2,o.lit?'#ffe34c':'#ffb060',2); }
  else if(id==='singi'){ rr(ctx,-6,0,12,10,3); of(ctx,'#6a3a1e',2.2); rr(ctx,4,-8,22,12,3); of(ctx,'#3a6ea5',2.2); rr(ctx,8,-12,14,5,2); of(ctx,'#5aaa7a',2); ctx.beginPath(); ctx.moveTo(26,-2); ctx.lineTo(40,-8); ctx.strokeStyle=INK; ctx.lineWidth=2.4; ctx.stroke(); ell(ctx,40,-8,3,3,'#e8c36a',2); }
  else if(id==='bomb'){ ell(ctx,14,-2,12,12,'#5a5a58',2.6); ell(ctx,10,-6,4,3,'rgba(255,255,255,.25)',0); rr(ctx,14,-16,4,8,1); of(ctx,'#c4a06a',2); ell(ctx,16,-18,2.4,2.4,'#ffb060',0); }
}

/* ---- 상자 4종 ---- */
function ww2Mark(ctx){ rr(ctx,-13,-10,26,8,2); of(ctx,'#c4b06a',2); ctx.save(); ctx.translate(0,-6); ctx.scale(0.55,0.55); rr(ctx,-2.2,-7,4.4,11,2); ctx.fillStyle=INK; ctx.fill(); rr(ctx,1.5,-3,4,2,1); ctx.fill(); rr(ctx,-5.5,-1,4,2,1); ctx.fill(); ctx.restore(); }
function drawCrate(ctx,x,y,s,kind,dmg){
  s=s||1; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  if(kind==='ww2'){ rr(ctx,-16,-14,32,28,4); of(ctx,'#7a8a5a',2.6); ww2Mark(ctx); rr(ctx,-16,4,32,4,1); ctx.fillStyle='rgba(40,40,20,.35)'; ctx.fill(); }
  else if(kind==='west'){ rr(ctx,-17,-15,34,30,4); of(ctx,'#8a5a32',2.6); rr(ctx,-17,0,34,6,0); ctx.fillStyle='#6a3a1e'; ctx.fill(); ell(ctx,0,6,3,3,'#c4a04a',2); ctx.strokeStyle='rgba(40,20,10,.4)'; ctx.lineWidth=1.4; for(const yy of[-9,-3]){ ctx.beginPath(); ctx.moveTo(-15,yy); ctx.lineTo(15,yy); ctx.stroke(); } }
  else if(kind==='modern'){ glow(ctx,0,0,28,'126,200,232',0.4); rr(ctx,-15,-15,30,30,6); of(ctx,'#3a4450',2.6); rr(ctx,-10,-10,20,20,4); of(ctx,'#7ec8e8',2); ell(ctx,0,0,4,4,'#dff6ff',0); }
  else if(kind==='joseon'){ rr(ctx,-16,-14,32,28,5); of(ctx,'#8a5a32',2.6); ctx.beginPath(); ctx.moveTo(-16,-4); ctx.lineTo(0,-16); ctx.lineTo(16,-4); ctx.lineTo(0,8); ctx.closePath(); of(ctx,'#5aaa7a',2.2); ctx.beginPath(); ctx.moveTo(0,-16); ctx.lineTo(0,8); ctx.strokeStyle='#e8c36a'; ctx.lineWidth=2; ctx.stroke(); }
  if(dmg>0.3){ ctx.strokeStyle=INK; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(-10,-12); ctx.lineTo(-4,-3); ctx.lineTo(-11,6); ctx.stroke(); }
  if(dmg>0.65){ ctx.strokeStyle=INK; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(9,-4); ctx.lineTo(4,6); ctx.lineTo(10,12); ctx.stroke(); }
  ctx.restore();
}
function roundel(ctx,x,y,r){ ell(ctx,x,y,r,r,'#e8d8b0',2); ell(ctx,x,y,r*0.72,r*0.72,'#7a8a5a',1.6); ctx.save(); ctx.translate(x,y); ctx.scale(r/14,r/14); rr(ctx,-2.2,-7,4.4,11,2); ctx.fillStyle='#e8d8b0'; ctx.fill(); rr(ctx,1.5,-3,4,2,1); ctx.fill(); rr(ctx,-5.5,-1,4,2,1); ctx.fill(); ctx.restore(); }
function drawPlane(ctx,x,y,s,o){
  o=o||{}; s=s||1; ctx.save(); ctx.translate(x,y); ctx.scale(s*(o.flip?-1:1),s); ctx.rotate(o.rot==null?-0.05:o.rot);
  ctx.beginPath(); ctx.moveTo(-20,0); ctx.lineTo(-8,-8); ctx.lineTo(70,-8); ctx.lineTo(90,0); ctx.lineTo(70,8); ctx.lineTo(-8,8); ctx.closePath(); of(ctx,'#7a8a5a',3);
  ctx.beginPath(); ctx.moveTo(10,-8); ctx.lineTo(22,-8); ctx.lineTo(22,8); ctx.lineTo(10,8); ctx.closePath(); ctx.fillStyle='#e8d8b0'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(20,0,78,14,0,0,6.28); of(ctx,'#8a9a68',3); ctx.beginPath(); ctx.ellipse(86,0,16,9,0,0,6.28); of(ctx,'#e8d8b0',2.6);
  ctx.beginPath(); ctx.moveTo(-50,-2); ctx.lineTo(-70,-26); ctx.lineTo(-52,-26); ctx.lineTo(-40,0); ctx.closePath(); of(ctx,'#7a8a5a',2.6);
  ctx.beginPath(); ctx.moveTo(-50,2); ctx.lineTo(-66,16); ctx.lineTo(-50,16); ctx.lineTo(-40,0); ctx.closePath(); of(ctx,'#7a8a5a',2.4);
  rr(ctx,-68,-24,12,6,1); ctx.fillStyle='#e8d8b0'; ctx.fill();
  ell(ctx,18,16,10,8,'#5a5a4a',2.4); ell(ctx,18,-16,10,8,'#5a5a4a',2.4);
  ctx.globalAlpha=0.7; const ph=(o.t||0)*40; for(const yy of[-16,16]){ ctx.strokeStyle='#e8d8b0'; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(28,yy,10,3,0.4+Math.sin(ph)*0.3,0,6.28); ctx.stroke(); } ctx.globalAlpha=1;
  roundel(ctx,50,-2,9); roundel(ctx,-10,-2,7);
  for(const wx of[0,16,32]) ell(ctx,wx,-4,3.2,2.4,'#d8e8f0',1.6);
  if(o.smoke){ ctx.globalAlpha=0.7; ell(ctx,-80,-10,16,10,'#f0f0ee',0); ell(ctx,-100,-4,22,12,'#e8e8e4',0); ctx.globalAlpha=1; }
  ctx.restore();
}
function drawChute(ctx,x,y,s,kind,sway,dmg){
  s=s||1; ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.rotate(sway||0);
  ctx.beginPath(); ctx.moveTo(-28,-48); ctx.quadraticCurveTo(0,-76,28,-48); ctx.lineTo(22,-40); ctx.quadraticCurveTo(0,-48,-22,-40); ctx.closePath(); of(ctx,'#c4b06a',2.6);
  ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-8,-62); ctx.quadraticCurveTo(0,-66,8,-62); ctx.stroke();
  for(const a of[-18,-6,6,18]){ ctx.beginPath(); ctx.moveTo(a,-44); ctx.lineTo(a*0.35,-12); ctx.strokeStyle=INK; ctx.lineWidth=1.4; ctx.stroke(); }
  ctx.restore(); drawCrate(ctx,x,y,s*0.85,kind||'ww2',dmg);
}
function drawHorse(ctx,x,y,s,flip,ph,spook){
  s=s||1; ctx.save(); ctx.translate(x,y); ctx.scale(flip?-s:s,s); if(spook) ctx.rotate(-0.18);
  const lg=Math.sin(ph||0)*5;
  shadow(ctx,0,22,20,6,0.3);
  rr(ctx,-18,-10,36,18,8); of(ctx,'#8a5a32',2.6);
  ctx.beginPath(); ctx.moveTo(12,-8); ctx.lineTo(20,-22); ctx.lineTo(30,-18); ctx.lineTo(32,-12); ctx.lineTo(22,-12); ctx.lineTo(16,0); ctx.closePath(); of(ctx,'#8a5a32',2.6);
  ell(ctx,26,-18,2,2,INK,0); ell(ctx,30,-14,2,1.4,'#3a2a20',0);
  ctx.beginPath(); ctx.moveTo(14,-20); ctx.quadraticCurveTo(8,-16,12,-6); ctx.strokeStyle='#5a3a20'; ctx.lineWidth=3; ctx.stroke();
  rr(ctx,-14+lg*0.5,6,6,16,2); of(ctx,'#6a4a2a',2.2); rr(ctx,6-lg*0.5,6,6,16,2); of(ctx,'#6a4a2a',2.2);
  ell(ctx,-11+lg*0.5,22,4,2.2,'#3a2a18',2); ell(ctx,9-lg*0.5,22,4,2.2,'#3a2a18',2);
  ctx.beginPath(); ctx.moveTo(-18,-4); ctx.quadraticCurveTo(-28,0,-26,12); ctx.strokeStyle='#5a3a20'; ctx.lineWidth=3; ctx.stroke();
  ctx.restore();
}
function wheel(ctx,wx,wy,r,rot){ ell(ctx,wx,wy,r,r,'#c4a06a',3); ell(ctx,wx,wy,r*0.28,r*0.28,'#6a3a1e',2); ctx.strokeStyle=INK; ctx.lineWidth=2; for(let i=0;i<6;i++){ const a=i*Math.PI/3+(rot||0); ctx.beginPath(); ctx.moveTo(wx,wy); ctx.lineTo(wx+Math.cos(a)*r*0.85,wy+Math.sin(a)*r*0.85); ctx.stroke(); } }
/* 역마차: 원점 = 지붕 위 짐칸 근처, dir=1 이면 오른쪽으로 달림 */
function drawCoach(ctx,x,y,s,o){
  o=o||{}; s=s||1; ctx.save(); ctx.translate(x,y); ctx.scale((o.dir<0?-1:1)*s,s);
  shadow(ctx,0,30,82,12,0.35);
  const ph=o.ph||0, bob=o.moving?Math.sin(ph*2)*1.4:0;
  drawHorse(ctx,72,4+bob,1,false,ph,o.spook); drawHorse(ctx,104,6-bob,0.95,false,ph+1.3,o.spook);
  ctx.beginPath(); ctx.moveTo(40,0); ctx.lineTo(80,0); ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.stroke();
  ctx.translate(-36,bob*0.5);
  rr(ctx,0,-28,70,40,6); of(ctx,'#8a4a28',3); rr(ctx,6,-22,20,16,3); of(ctx,'#e8d0a0',2.4); rr(ctx,36,-22,20,16,3); of(ctx,'#e8d0a0',2.4); rr(ctx,20,-40,30,14,4); of(ctx,'#6a3a1e',2.6);
  if(o.cargo) drawCrate(ctx,35,-52,0.62,'west');
  // 마부 대신 빈 자리 + 고삐 (사람 없음, 피해 대상 아님)
  rr(ctx,58,-34,14,8,2); of(ctx,'#6a3a1e',2);
  const wr=o.moving?ph*3:0; wheel(ctx,14,20,14,wr); wheel(ctx,56,20,14,wr);
  ctx.restore();
}
function drawJet(ctx,x,y,s,o){
  o=o||{}; s=s||1; ctx.save(); ctx.translate(x,y); ctx.scale(s*(o.flip?-1:1),s); ctx.rotate(o.rot==null?-0.06:o.rot); if(o.cloak) ctx.globalAlpha=0.6;
  glow(ctx,-70,0,28,'126,200,232',0.55);
  ctx.beginPath(); ctx.moveTo(-58,-6); ctx.lineTo(-86-Math.sin((o.t||0)*60)*6,0); ctx.lineTo(-58,6); ctx.closePath(); of(ctx,'#c8f0ff',2);
  ctx.beginPath(); ctx.moveTo(-60,0); ctx.lineTo(-10,-10); ctx.lineTo(70,0); ctx.lineTo(-10,10); ctx.closePath(); of(ctx,'#4a5560',3);
  ctx.beginPath(); ctx.moveTo(-40,0); ctx.lineTo(-8,-6); ctx.lineTo(50,0); ctx.lineTo(-8,6); ctx.closePath(); of(ctx,'#8aa0b0',2.4);
  ctx.beginPath(); ctx.moveTo(-10,-8); ctx.lineTo(-30,-28); ctx.lineTo(10,-8); ctx.closePath(); of(ctx,'#5a6570',2.6);
  ctx.beginPath(); ctx.moveTo(-10,8); ctx.lineTo(-30,28); ctx.lineTo(10,8); ctx.closePath(); of(ctx,'#5a6570',2.6);
  ctx.beginPath(); ctx.moveTo(24,-4); ctx.quadraticCurveTo(40,-8,52,-1); ctx.quadraticCurveTo(40,2,24,3); ctx.closePath(); of(ctx,'#c8e8f8',2.2);
  ctx.strokeStyle='#c4b06a'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(8,0,5,0.8,6.0); ctx.stroke();
  ctx.restore();
}
function drawPod(ctx,x,y,s,o){
  o=o||{}; s=s||1; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  glow(ctx,0,0,26,'126,200,232',0.45);
  ctx.beginPath(); ctx.moveTo(0,-18); ctx.lineTo(12,-6); ctx.lineTo(10,14); ctx.lineTo(0,20); ctx.lineTo(-10,14); ctx.lineTo(-12,-6); ctx.closePath(); of(ctx,'#3a4450',2.6);
  rr(ctx,-6,-4,12,8,2); of(ctx,'#7ec8e8',2);
  if(o.burn){ const f=6+Math.sin((o.t||0)*50)*2; ell(ctx,-8,16+f*0.5,3,f*0.6,'#c8f0ff',0); ell(ctx,8,16+f*0.5,3,f*0.6,'#c8f0ff',0); } else { ell(ctx,-8,16,3,4,'#c8f0ff',0); ell(ctx,8,16,3,4,'#c8f0ff',0); }
  ctx.restore();
}
function drawPozol(ctx,x,y,s,o){
  o=o||{}; s=s||1; const pal={robe:'#3d8a5a',sash:'#c48a4a',hat:'#f0e0c0',hatband:'#3a3028',skin:'#ffe0c4',hair:'#3a2a20'};
  ctx.save(); ctx.translate(x,y); ctx.scale((o.flip?-1:1)*s,s);
  const ph=o.ph||0, lg=o.walk?Math.sin(ph)*3:0; ctx.translate(0,o.walk?-Math.abs(Math.sin(ph))*2:0);
  shadow(ctx,0,16,14,5,0.3);
  ctx.beginPath(); ctx.moveTo(-12,-4); ctx.quadraticCurveTo(-16,10,-12,18); ctx.lineTo(12,18); ctx.quadraticCurveTo(16,10,12,-4); ctx.closePath(); of(ctx,pal.robe,2.8);
  rr(ctx,-13,2,26,5,2); of(ctx,pal.sash,2);
  ell(ctx,-6,16-Math.max(0,lg),5,3.2,'#3a2a18',2.2); ell(ctx,6,16-Math.max(0,-lg),5,3.2,'#3a2a18',2.2);
  ell(ctx,0,-14,13,13,pal.skin,2.8); ell(ctx,-8,-10,3,2,'rgba(255,130,150,.5)',0); ell(ctx,8,-10,3,2,'rgba(255,130,150,.5)',0);
  if(o.bow){ ctx.strokeStyle=INK; ctx.lineWidth=2; for(const sg of[-1,1]){ ctx.beginPath(); ctx.moveTo(sg*5-2.5,-12); ctx.lineTo(sg*5+2.5,-12); ctx.stroke(); } }
  else for(const sg of[-1,1]){ ell(ctx,sg*5,-12,2.3,o.sweat?3.6:3,INK,0); ell(ctx,sg*5-0.7,-13.2,0.9,0.9,'#fff',0); }
  ctx.strokeStyle=INK; ctx.lineWidth=1.8; ctx.beginPath(); if(o.sweat){ ctx.ellipse(0,-7,2.2,2.8,0,0,6.28); } else ctx.arc(0,-8,2.2,0.2*Math.PI,0.8*Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-12,-18); ctx.quadraticCurveTo(0,-16,12,-18); ctx.lineTo(12,-22); ctx.lineTo(-12,-22); ctx.closePath(); of(ctx,pal.hair,2.2);
  ctx.beginPath(); ctx.ellipse(0,-22,16,5,0,0,6.28); of(ctx,pal.hat,2.6); rr(ctx,-8,-32,16,12,4); of(ctx,pal.hat,2.6); rr(ctx,-8,-24,16,4,1); ctx.fillStyle=pal.hatband; ctx.fill();
  if(o.sweat){ ell(ctx,12,-30,2,3,'#c8e8f8',1.6); }
  if(o.carry){ ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-12,-2); ctx.lineTo(-18,-14); ctx.stroke(); ctx.beginPath(); ctx.moveTo(12,-2); ctx.lineTo(16,-14); ctx.stroke(); }
  ctx.restore();
}
/* 가마: 원점 = 가마 몸체 바닥 중심 */
function drawGama(ctx,x,y,s,o){
  o=o||{}; s=s||1; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  if(!o.noShadow) shadow(ctx,0,26,58,10,0.35);
  if(o.poles!==false){ rr(ctx,-80,-6,160,6,2); of(ctx,'#8a5a32',2.4); }
  rr(ctx,-36,-22,72,36,5); of(ctx,'#c98a52',3);
  rr(ctx,-36,-22,12,8,2); ctx.fillStyle='#3a6ea5'; ctx.fill(); rr(ctx,24,-22,12,8,2); ctx.fillStyle='#3d8a5a'; ctx.fill();
  rr(ctx,-36,6,12,8,2); ctx.fillStyle='#3d8a5a'; ctx.fill(); rr(ctx,24,6,12,8,2); ctx.fillStyle='#3a6ea5'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-42,-22); ctx.lineTo(0,-40); ctx.lineTo(42,-22); ctx.closePath(); of(ctx,'#6a3a1e',2.8);
  rr(ctx,-8,-28,16,6,2); of(ctx,'#e8c36a',2);
  rr(ctx,-10,-10,20,14,3); of(ctx,o.empty?'#5a3a24':'#e8d0a0',2.2);
  ctx.restore();
}
/* 내려놓은 가마(엄폐물): 다리 받침 + 몸체 */
function drawGamaRest(ctx,x,y,s,hit){
  ctx.save(); if(hit>0) ctx.translate(Math.sin(hit*90)*1.2,0);
  shadow(ctx,x,y+14,46,12,0.36);
  for(const sx of[-24,24]){ rr(ctx,x+sx-3,y-2,6,14,2); of(ctx,'#6a3a1e',2); }
  drawGama(ctx,x,y-2,(s||1)*0.72,{noShadow:true,empty:true});
  ctx.restore();
}
/* ---- 투사체 ---- */
function drawProj(ctx,k,x,y,a,o){
  o=o||{}; ctx.save(); ctx.translate(x,y);
  if(k==='nade'){ ctx.rotate(o.rot||0); ell(ctx,0,0,6,6,'#6a7a4a',2); rr(ctx,-2,-8,4,4,1); of(ctx,'#c4b06a',1.4); }
  else if(k==='bomb'){ ctx.rotate(o.rot||0); ell(ctx,0,0,9,9,'#5a5a58',2.4); ell(ctx,-3,-3,3,2,'rgba(255,255,255,.3)',0); rr(ctx,-1.5,-13,3,5,1); of(ctx,'#c4a06a',1.4); if(o.lit){ glow(ctx,0,-14,10,'255,180,60',0.7); ell(ctx,0,-14,2.4,2.4,Math.floor((o.t||0)*14)%2?'#fff3a0':'#ffb060',0); } }
  else if(k==='rocket'){ ctx.rotate(a); rr(ctx,-12,-4.5,22,9,3); of(ctx,'#7a8a5a',2); ell(ctx,11,0,4,4.5,'#4a4a40',1.8); ctx.beginPath(); ctx.moveTo(-12,-4); ctx.lineTo(-17,-8); ctx.lineTo(-14,0); ctx.lineTo(-17,8); ctx.lineTo(-12,4); ctx.closePath(); of(ctx,'#5a6a40',1.6); glow(ctx,-18,0,12,'255,160,60',0.7); ell(ctx,-18,0,4+Math.sin((o.t||0)*60),2.6,'#ffd27a',0); }
  else if(k==='singi'){ ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-18,0); ctx.lineTo(12,0); ctx.strokeStyle=INK; ctx.lineWidth=2.4; ctx.stroke(); rr(ctx,-6,-3.5,12,7,2); of(ctx,'#3a6ea5',1.6); ctx.beginPath(); ctx.moveTo(12,-4); ctx.lineTo(19,0); ctx.lineTo(12,4); ctx.closePath(); of(ctx,'#c4a06a',1.4); glow(ctx,-20,0,10,'255,200,80',0.7); ell(ctx,-20,0,3.6,2.2,'#ffe34c',0); }
  else if(k==='lasso'){ const r=9+Math.sin((o.t||0)*20)*1.5; ctx.rotate((o.t||0)*9); ctx.beginPath(); ctx.ellipse(0,0,r,r*0.7,0,0,6.28); ctx.strokeStyle=INK; ctx.lineWidth=4; ctx.stroke(); ctx.strokeStyle='#c4a06a'; ctx.lineWidth=2.4; ctx.stroke(); }
  else if(k==='shoe'){ ctx.rotate((o.t||0)*16); ctx.beginPath(); ctx.arc(0,0,8,0.8,6.0); ctx.lineWidth=4.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=2.6; ctx.strokeStyle='#d8c898'; ctx.stroke(); }
  else if(k==='shock'){ glow(ctx,0,0,16,'126,200,232',0.6); ell(ctx,0,0,6,6,'#7ec8e8',2); ell(ctx,0,0,2.4,2.4,'#fff',0); }
  else if(k==='flash'){ ctx.rotate(a); rr(ctx,-6,-4,12,8,3); of(ctx,'#8aa0b0',1.8); ell(ctx,6,0,3,3.4,'#ffe9a8',1.4); }
  else if(k==='arrow'){ ctx.rotate(a); const L=o.len||26; ctx.beginPath(); ctx.moveTo(-L,0); ctx.lineTo(4,0); ctx.strokeStyle=INK; ctx.lineWidth=2.6; ctx.stroke(); ctx.strokeStyle='#e8d8b0'; ctx.lineWidth=1.3; ctx.stroke(); ctx.beginPath(); ctx.moveTo(10,0); ctx.lineTo(1,-4); ctx.lineTo(1,4); ctx.closePath(); of(ctx,'#c4a06a',1.4); ctx.beginPath(); ctx.moveTo(-L,0); ctx.lineTo(-L-5,-4); ctx.moveTo(-L,0); ctx.lineTo(-L-5,4); ctx.moveTo(-L+4,0); ctx.lineTo(-L-1,-4); ctx.moveTo(-L+4,0); ctx.lineTo(-L-1,4); ctx.strokeStyle='#5aaa7a'; ctx.lineWidth=1.8; ctx.stroke(); }
  ctx.restore();
}
return {INK,IDS,has:id=>SET.has(id),weaponSprite,drawCrate,drawPlane,drawChute,drawHorse,drawCoach,drawJet,drawPod,drawPozol,drawGama,drawGamaRest,drawProj,roundel,glow,ell,rr,of,star,T,shadow};
})();
