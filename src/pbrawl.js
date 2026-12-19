/* =================== 콘셉트 A · 따뜻한 3/4 서부 카툰 ===================
   그림만 바꿉니다. 충돌 · 조작 · 진행 · 소리 · 수치는 그대로입니다.
   윤곽 #261910 · 접촉 그림자 #5B3A28 · 사암 절벽 · 선인장/바위/덤불 3/4 */
const BR_INK='#261910', BR_SH='#5B3A28';
/* Style 3: 좌상단 서부 석양 · 우하단 #5B3A28 방향성 그림자 */
function caBlob(x,y,rx,ry,a){
  ctx.save(); ctx.translate(x,y); ctx.scale(1,(ry||rx*0.36)/Math.max(1,rx));
  const g=ctx.createRadialGradient(0,0,0,0,0,rx);
  g.addColorStop(0,'rgba(91,58,40,'+a+')');
  g.addColorStop(0.62,'rgba(91,58,40,'+(a*0.42)+')');
  g.addColorStop(1,'rgba(91,58,40,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,rx,0,6.28); ctx.fill(); ctx.restore();
}
function caShadow(x,y,rx,ry,a){
  const al=a==null?0.42:a, R=Math.max(4,rx||12), Y=ry||R*0.36;
  const tall=R>=36, len=tall?Math.min(46,R*0.42):Math.min(16,R*0.38);
  caBlob(x+len*0.72,y+len*0.42,R*(tall?1.18:1.02),Y*(tall?0.72:0.62),al*(tall?0.5:0.42));
  caBlob(x,y,R*0.78,Y*0.9,al*0.72);
}
function caGouache(rnd,w,h,n,warm){
  for(let i=0;i<n;i++){
    const px=rnd()*w, py=rnd()*h, rw=16+rnd()*46, rh=3.2+rnd()*7.5;
    ctx.save(); ctx.translate(px,py); ctx.rotate(rnd()*0.9-0.45);
    ctx.globalAlpha=0.1+rnd()*0.12;
    ctx.fillStyle=rnd()<0.55?(warm?'#fff1c4':'#ffe7b0'):(rnd()<0.5?'#c49258':'#d7a56a');
    ctx.beginPath(); ctx.ellipse(0,0,rw,rh,0,0,6.28); ctx.fill(); ctx.restore();
  }
}
function caSunsetWash(){
  if(!WD||WD.cv||(WD.map!=='town'&&WD.map!=='wild'&&WD.map!=='a1w')) return;
  ctx.save(); ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);
  const g=ctx.createRadialGradient(W*0.06,H*-0.02,8,W*0.18,H*0.12,Math.max(W,H)*0.92);
  g.addColorStop(0,'rgba(255,214,120,.18)');
  g.addColorStop(0.38,'rgba(255,176,84,.07)');
  g.addColorStop(1,'rgba(91,58,40,0)');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  const haze=ctx.createLinearGradient(0,0,0,H*0.34);
  haze.addColorStop(0,'rgba(255,226,176,.16)');
  haze.addColorStop(1,'rgba(255,214,160,0)');
  ctx.fillStyle=haze; ctx.fillRect(0,0,W,H*0.34);
  ctx.restore();
}
function caAmberGlow(x,y,r,a){
  if(lowfx()) return;
  ctx.save();
  const g=ctx.createRadialGradient(x,y,2,x,y,r);
  g.addColorStop(0,'rgba(255,206,110,'+(a||0.55)+')');
  g.addColorStop(0.55,'rgba(255,176,72,'+((a||0.55)*0.28)+')');
  g.addColorStop(1,'rgba(255,160,60,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,6.28); ctx.fill(); ctx.restore();
}
function caAmberWin(x,y,w,h,t){
  caAmberGlow(x+w/2,y+h/2,26,0.42+0.06*Math.sin((t||0)*2.2+x));
  rr(x,y,w,h,2); outlineFill('#ffd27a',2);
  ctx.fillStyle='rgba(255,244,210,.7)'; ctx.fillRect(x+3,y+3,Math.max(3,w*0.22),h-7);
  ctx.fillStyle='rgba(255,186,80,.35)'; ctx.fillRect(x+w*0.55,y+4,w*0.28,h-9);
}
function caHi(x,y,rx,ry,rot){
  ctx.save(); ctx.globalAlpha=0.42; ctx.fillStyle='#fff8e4';
  ctx.beginPath(); ctx.ellipse(x,y,rx,ry,rot||0,0,6.28); ctx.fill(); ctx.restore();
}
function caClipShade(pathFn, shade){
  ctx.save(); pathFn(); ctx.clip(); ctx.fillStyle=shade; ctx.fillRect(-160,-160,320,320); ctx.restore();
}
function caWheel(x,y,r){
  ctx.beginPath(); ctx.arc(x,y,r,0,6.28); outlineFill('#8a542c',2.8);
  ctx.beginPath(); ctx.arc(x,y,r*0.78,0,6.28); ctx.fillStyle='#e0b46a'; ctx.fill();
  ctx.strokeStyle=BR_INK; ctx.lineWidth=1.8; ctx.lineCap='round';
  for(let k=0;k<8;k++){ const a=k*Math.PI/4+0.18; ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*r*0.16,y+Math.sin(a)*r*0.16); ctx.lineTo(x+Math.cos(a)*r*0.74,y+Math.sin(a)*r*0.74); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(x,y,r*0.2,0,6.28); outlineFill('#f3d7a0',1.7);
  ctx.beginPath(); ctx.arc(x-r*0.28,y-r*0.3,r*0.16,0,6.28); ctx.fillStyle='rgba(255,248,220,.45)'; ctx.fill();
}

/* ---- 3/4 소품 ---- */
function caCactus(x,y,s){
  s=(s||1)*1.22; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  caShadow(2,5,20,7,0.42);
  const arm=(sd,ay,up)=>{
    ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.beginPath(); ctx.moveTo(sd*6,ay); ctx.lineTo(sd*18,ay); ctx.quadraticCurveTo(sd*20,ay,sd*20,ay-up);
    ctx.lineWidth=10.2; ctx.strokeStyle=BR_INK; ctx.stroke();
    ctx.lineWidth=6.2; ctx.strokeStyle='#3f9a52'; ctx.stroke();
    ctx.lineWidth=1.8; ctx.strokeStyle='rgba(214,255,196,.62)';
    ctx.beginPath(); ctx.moveTo(sd*18.1,ay-1); ctx.lineTo(sd*18.1,ay-up+3); ctx.stroke();
  };
  arm(-1,-18,18); arm(1,-26,22);
  rr(-8.2,-46,16.4,48,8); outlineFill('#46a85a',3);
  ctx.save(); rr(-8.2,-46,16.4,48,8); ctx.clip();
  ctx.fillStyle='rgba(20,70,36,.3)'; ctx.fillRect(1.6,-46,9,50);
  ctx.fillStyle='rgba(220,255,200,.42)'; ctx.fillRect(-6.8,-42,2.6,36);
  ctx.restore();
  ctx.strokeStyle='rgba(24,80,40,.55)'; ctx.lineWidth=1.35;
  for(const xx of[-3.4,0.2,3.6]){ ctx.beginPath(); ctx.moveTo(xx,-42); ctx.lineTo(xx,-2); ctx.stroke(); }
  ctx.restore();
}
function caRock(x,y,r,col){
  r=(r||16)*1.12; col=col||'#d2a56e';
  caShadow(x+6,y+r*0.42,r*1.35,r*0.38,0.4);
  ctx.beginPath();
  ctx.moveTo(x-r,y+r*0.22);
  ctx.lineTo(x-r*0.72,y-r*0.48);
  ctx.lineTo(x-r*0.12,y-r*1.02);
  ctx.lineTo(x+r*0.52,y-r*0.78);
  ctx.lineTo(x+r*1.02,y-r*0.02);
  ctx.lineTo(x+r*0.7,y+r*0.36);
  ctx.closePath(); outlineFill(col,3);
  ctx.beginPath();
  ctx.moveTo(x-r*0.12,y-r*1.02); ctx.lineTo(x+r*0.52,y-r*0.78); ctx.lineTo(x+r*0.08,y-r*0.22); ctx.lineTo(x-r*0.42,y-r*0.28);
  ctx.closePath(); ctx.fillStyle='rgba(255,244,214,.62)'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x+r*0.08,y-r*0.22); ctx.lineTo(x+r*1.02,y-r*0.02); ctx.lineTo(x+r*0.7,y+r*0.36); ctx.lineTo(x+r*0.02,y+r*0.16);
  ctx.closePath(); ctx.fillStyle='rgba(91,58,40,.42)'; ctx.fill();
  ctx.strokeStyle='rgba(38,25,16,.35)'; ctx.lineWidth=1.4;
  ctx.beginPath(); ctx.moveTo(x-r*0.42,y-r*0.28); ctx.lineTo(x+r*0.08,y-r*0.22); ctx.lineTo(x+r*0.02,y+r*0.16); ctx.stroke();
}
function caBush(x,y,s){
  s=(s||1)*1.18; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  caShadow(1,4,18,6,0.36);
  for(const [dx,dy,r,c] of [[-9,-8,10,'#3d8c46'],[9,-10,10.2,'#4aa356'],[0,-18,11.2,'#5cb864']]){
    ctx.beginPath(); ctx.arc(dx,dy,r,0,6.28); outlineFill(c,2.5);
  }
  caHi(-5,-20,4.6,2.4,-0.4);
  ctx.fillStyle='rgba(20,70,36,.22)'; ctx.beginPath(); ctx.ellipse(6,-8,6,4,0.2,0,6.28); ctx.fill();
  ctx.restore();
}
function caCrate(x,y,s){
  s=(s||1)*1.08; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  caShadow(3,13,20,6,0.38);
  rr(-15,-4,30,16,2); outlineFill('#b88448',2.4);
  rr(-15,-18,30,18,3); outlineFill('#d7a15c',2.8);
  ctx.save(); rr(-15,-18,30,18,3); ctx.clip();
  ctx.fillStyle='rgba(91,58,40,.22)'; ctx.fillRect(6,-18,10,20);
  ctx.strokeStyle='rgba(90,50,25,.75)'; ctx.lineWidth=2;
  for(const yy of[-12,-6]){ ctx.beginPath(); ctx.moveTo(-13,yy); ctx.lineTo(13,yy); ctx.stroke(); }
  ctx.fillStyle='rgba(255,236,190,.4)'; ctx.fillRect(-13,-16,26,3);
  ctx.restore(); ctx.restore();
}
function caBarrel(x,y,hh,ww){
  hh=(hh||26)*1.08; ww=(ww||18)*1.08;
  caShadow(x+2,y+3,ww*0.9,ww*0.3,0.36);
  rr(x-ww/2,y-hh,ww,hh,ww*0.28); outlineFill('#c49258',2.6);
  ctx.save(); rr(x-ww/2,y-hh,ww,hh,ww*0.28); ctx.clip();
  ctx.fillStyle='rgba(91,58,40,.24)'; ctx.fillRect(x+ww*0.12,y-hh,ww*0.42,hh); ctx.restore();
  ctx.strokeStyle=BR_INK; ctx.lineWidth=1.9;
  ctx.beginPath(); ctx.moveTo(x-ww/2,y-hh*0.7); ctx.lineTo(x+ww/2,y-hh*0.7);
  ctx.moveTo(x-ww/2,y-hh*0.3); ctx.lineTo(x+ww/2,y-hh*0.3); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x,y-hh,ww/2,ww*0.18,0,0,6.28); outlineFill('#e0b878',1.9);
}
function caFence(x,y,n){
  n=n||4;
  for(let i=0;i<n;i++){ caShadow(x+i*18+3,y+5,8,3,0.3); rr(x+i*18,y-22,7,26,2); outlineFill('#a86a38',2.4);
    ctx.fillStyle='rgba(255,220,160,.38)'; ctx.fillRect(x+i*18+1.4,y-20,1.7,20); }
  rr(x-2,y-15,n*18,5.4,2); outlineFill('#d4a05c',2.2);
  rr(x-2,y-6,n*18,5.4,2); outlineFill('#c4924e',2.2);
}
function caSign(x,y,label){
  caShadow(x+1,y+3,14,4.5,0.32);
  rr(x-3.4,y-54,6.8,54,2); outlineFill('#8a542c',2.3);
  ctx.beginPath(); ctx.moveTo(x-6,y-48); ctx.lineTo(x+32,y-48); ctx.lineTo(x+40,y-39); ctx.lineTo(x+32,y-30); ctx.lineTo(x-6,y-30); ctx.closePath();
  outlineFill('#e0b06a',2.2);
  if(label) T(label,x+16,y-39,10,'#261910','center',0);
}
function caTuft(x,y,s){
  ctx.save(); ctx.translate(x,y); ctx.scale(s||1,s||1); ctx.lineCap='round';
  ctx.strokeStyle='#5f9344'; ctx.lineWidth=1.8;
  ctx.beginPath(); ctx.moveTo(-3.2,0); ctx.quadraticCurveTo(-4.4,-8,-2.2,-11); ctx.moveTo(0,0); ctx.quadraticCurveTo(0.2,-9,1.2,-13); ctx.moveTo(3.2,0); ctx.quadraticCurveTo(4.4,-7,3.2,-10); ctx.stroke();
  ctx.restore();
}

cactusProp=function(x,y,s){ caCactus(x,y,s); };
fenceProp=function(x,y,n){ caFence(x,y,n); };
crateDeco=function(x,y,s){ caCrate(x,y,s); };
drawRock=function(k){
  const base=AR.kind==='mine'?'#8d7d6c':AR.kind==='canyon'?'#d08960':(terrTheme()==='joseon'?'#b7b19f':'#c4a078');
  caRock(k.x,k.y,k.r,base);
};

/* ---- 땅 · 절벽 ---- */
function caTrailOn(pts,w){
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));
  ctx.strokeStyle='rgba(168,122,70,.22)'; ctx.lineWidth=w+16; ctx.stroke();
  ctx.strokeStyle='rgba(214,176,112,.42)'; ctx.lineWidth=w; ctx.stroke();
  ctx.strokeStyle='rgba(236,206,150,.28)'; ctx.lineWidth=w*0.42; ctx.stroke();
  ctx.restore();
}
let CA_WILD=null;
function caWildGround(){
  if(CA_WILD) return CA_WILD;
  const M=WMAPS.wild, S=1.15, [c,x]=mkCanvas(M.w,M.h,S), rnd=seeded(77);
  withCtx(x,()=>{
    ctx.fillStyle='#e8c078'; ctx.fillRect(0,0,M.w,M.h);
    caGouache(rnd,M.w,M.h,520,true);
    for(let i=0;i<160;i++){
      const px=rnd()*M.w, py=40+rnd()*(M.h-60), rx=90+rnd()*180, ry=32+rnd()*54;
      const g=ctx.createRadialGradient(px,py,8,px,py,rx);
      const warm=rnd()<0.55;
      g.addColorStop(0, warm?'rgba(255,232,180,.48)':'rgba(176,124,68,.22)');
      g.addColorStop(1,'rgba(230,196,132,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(px,py,rx,ry,rnd()*0.8-0.4,0,6.28); ctx.fill();
    }
    for(let i=0;i<3600;i++){
      ctx.fillStyle=rnd()<0.5?'rgba(156,112,64,.16)':'rgba(255,244,214,.2)';
      ctx.fillRect(rnd()*M.w, rnd()*M.h, 1.3+rnd(), 1.2);
    }
    // 모래 언덕 결 · 잔물결
    ctx.save(); ctx.globalAlpha=0.22; ctx.strokeStyle='#c9a066'; ctx.lineWidth=2.2;
    for(let i=0;i<46;i++){ const y=160+rnd()*(M.h-220), x=rnd()*M.w, w=80+rnd()*160;
      ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+w*0.5,y-8-rnd()*10,x+w,y+rnd()*6-3); ctx.stroke(); }
    ctx.restore();
    caTrailOn([[W_TOWN.x+80,W_TOWN.y],[620,1180],[1000,900],[1320,1180]],34);
    caTrailOn([[1320,1180],[1800,1100],[2200,1320]],28);
    caTrailOn([[1000,520],[1000,300]],22);
    // 낡은 마차 바퀴 자국
    ctx.save(); ctx.lineCap='round';
    const tracks=[[[W_TOWN.x+90,W_TOWN.y+8],[640,1190],[1020,910],[1310,1188]],[[1340,1188],[1810,1110],[2190,1328]]];
    for(const pts of tracks){ for(const off of[-7,7]){ ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]+off):ctx.moveTo(p[0],p[1]+off)); ctx.strokeStyle='rgba(150,108,62,.28)'; ctx.lineWidth=3.2; ctx.stroke(); } }
    ctx.restore();
    for(let i=0;i<820;i++){
      const px=40+rnd()*(M.w-80), py=150+rnd()*(M.h-180);
      if(Math.hypot(px-CV_ENT.x,py-CV_ENT.y)<70) continue;
      caTuft(px,py,0.75+rnd()*0.45);
    }
    for(let i=0;i<640;i++){
      const px=50+rnd()*(M.w-100), py=160+rnd()*(M.h-200);
      ctx.beginPath(); ctx.ellipse(px,py,1.6+rnd()*2.4,1.1+rnd()*1.4,rnd(),0,6.28);
      ctx.fillStyle=rnd()<0.5?'rgba(168,128,78,.38)':'rgba(214,186,132,.42)'; ctx.fill();
    }
  });
  return (CA_WILD=c);
}
function caCliffFace(x,y,w,h,flip){
  ctx.save();
  const top=Math.min(22,h*0.28);
  ctx.fillStyle=flip?'#c9844e':'#f0d2a0'; ctx.fillRect(x,y,w,top);
  const g=ctx.createLinearGradient(flip?x+w:x,0,flip?x:x+w,0);
  g.addColorStop(0,flip?'#6e4028':'#8a5230'); g.addColorStop(0.45,'#b56e3e'); g.addColorStop(1,flip?'#e0a86a':'#c9844e');
  ctx.fillStyle=g; ctx.fillRect(x,y+top,w,h-top);
  ctx.fillStyle='rgba(255,236,196,.28)'; ctx.fillRect(x,y,w,4);
  ctx.fillStyle='rgba(91,58,40,.34)'; ctx.fillRect(flip?x:x+w-7,y+top,7,h-top);
  ctx.strokeStyle='rgba(38,25,16,.32)'; ctx.lineWidth=1.6;
  for(let px=x+16;px<x+w-8;px+=38){ ctx.beginPath(); ctx.moveTo(px,y+top+4); ctx.lineTo(px+5,y+h-8); ctx.stroke(); }
  ctx.strokeStyle=BR_INK; ctx.lineWidth=3.2; ctx.strokeRect(x,y,w,h);
  ctx.fillStyle='rgba(91,58,40,.32)'; ctx.fillRect(x+6,y+h-2,w,10);
  ctx.restore();
}
function caNorthCliff(M,x0,x1){
  const top=68, face=108, h=top+face, xa=Math.max(0,x0-8), xb=Math.min(M.w,x1+8); if(xb<=xa) return;
  const lip=x=>{ const wob=Math.sin(x*0.016)*8+Math.sin(x*0.037)*5; return h-12+wob; };
  ctx.save();
  ctx.beginPath(); ctx.moveTo(xa,0); ctx.lineTo(xb,0); ctx.lineTo(xb,top-6);
  for(let x=xb;x>=xa;x-=16) ctx.lineTo(x,top-4+Math.sin(x*0.02)*3);
  ctx.closePath();
  const tg=ctx.createLinearGradient(0,0,0,top);
  tg.addColorStop(0,'#f6e0b0'); tg.addColorStop(1,'#e8c48a');
  ctx.fillStyle=tg; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle='rgba(255,244,214,.35)'; ctx.fillRect(xa,4,xb-xa,8);
  ctx.strokeStyle='rgba(196,146,88,.28)'; ctx.lineWidth=2;
  for(let x=xa;x<xb;x+=54){ ctx.beginPath(); ctx.moveTo(x,10); ctx.quadraticCurveTo(x+22,6,x+48,12); ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(xa,top-8);
  for(let x=xa;x<=xb;x+=16) ctx.lineTo(x,top-4+Math.sin(x*0.02)*3);
  ctx.lineTo(xb,lip(xb));
  for(let x=xb;x>=xa;x-=16) ctx.lineTo(x,lip(x));
  ctx.closePath();
  const g=ctx.createLinearGradient(0,top,0,h);
  g.addColorStop(0,'#c9844e'); g.addColorStop(0.35,'#a86438'); g.addColorStop(0.72,'#8a5230'); g.addColorStop(1,'#6e4028');
  ctx.fillStyle=g; ctx.fill();
  ctx.save(); ctx.clip();
  const bands=[['#d49258',top],['#b56e3e',top+28],['#8a5230',top+58],['#7a462c',top+86]];
  for(const [col,yy] of bands){ ctx.fillStyle=col; ctx.globalAlpha=0.38; ctx.fillRect(xa,yy,xb-xa,16); }
  ctx.globalAlpha=1;
  ctx.fillStyle='rgba(255,214,150,.16)'; ctx.fillRect(xa,top, (xb-xa)*0.42, face);
  ctx.fillStyle='rgba(91,58,40,.22)'; ctx.fillRect(xa+(xb-xa)*0.62, top, (xb-xa)*0.38, face);
  ctx.strokeStyle='rgba(38,25,16,.3)'; ctx.lineWidth=1.7;
  for(let x=Math.floor(xa/46)*46;x<xb;x+=46){ ctx.beginPath(); ctx.moveTo(x,top+4); ctx.lineTo(x+7,h-16); ctx.stroke(); }
  ctx.restore();
  ctx.beginPath();
  for(let x=xa;x<=xb;x+=16){ if(x===xa) ctx.moveTo(x,top-4+Math.sin(x*0.02)*3); else ctx.lineTo(x,top-4+Math.sin(x*0.02)*3); }
  ctx.strokeStyle='rgba(255,236,196,.7)'; ctx.lineWidth=3; ctx.stroke();
  ctx.beginPath();
  for(let x=xa;x<=xb;x+=16){ if(x===xa) ctx.moveTo(x,lip(x)); else ctx.lineTo(x,lip(x)); }
  ctx.strokeStyle=BR_INK; ctx.lineWidth=3.6; ctx.stroke();
  ctx.fillStyle='rgba(91,58,40,.34)';
  ctx.beginPath();
  for(let x=xa;x<=xb;x+=16){ if(x===xa) ctx.moveTo(x,lip(x)+2); else ctx.lineTo(x,lip(x)+4); }
  ctx.lineTo(xb+8,h+18); ctx.lineTo(xa+10,h+18); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function caCanyonRidge(x,y0,y1){
  if(y1<=y0) return;
  ctx.save();
  const face=(ox,ww,top,bot,col)=>{
    ctx.beginPath(); ctx.moveTo(x+ox-ww,y0);
    for(let y=y0;y<=y1;y+=22){ const wob=Math.sin(y*0.03+ox)*6; ctx.lineTo(x+ox-ww+wob,y); }
    ctx.lineTo(x+ox+ww,y1); 
    for(let y=y1;y>=y0;y-=22){ const wob=Math.sin(y*0.028+ox)*5; ctx.lineTo(x+ox+ww*0.72+wob,y); }
    ctx.closePath();
    const g=ctx.createLinearGradient(x+ox-ww,0,x+ox+ww,0);
    g.addColorStop(0,'#f3d7a4'); g.addColorStop(0.45,col); g.addColorStop(1,'#8a5230');
    ctx.fillStyle=g; ctx.fill();
    ctx.save(); ctx.clip();
    for(let i=0;i<5;i++){ ctx.fillStyle=i%2?'rgba(91,58,40,.16)':'rgba(255,226,170,.22)'; ctx.fillRect(x+ox-ww,y0+i*((y1-y0)/5),ww*2.2,(y1-y0)/10); }
    ctx.restore();
    ctx.strokeStyle=BR_INK; ctx.lineWidth=3.2; ctx.stroke();
  };
  ctx.fillStyle='rgba(91,58,40,.28)';
  ctx.beginPath(); ctx.moveTo(x-20,y0); ctx.lineTo(x+58,y0); ctx.lineTo(x+70,y1); ctx.lineTo(x-8,y1); ctx.closePath(); ctx.fill();
  face(0,46,'#d49258','#8a5230','#d49258');
  face(-18,28,'#e8b878','#c9844e','#e0a86a');
  ctx.restore();
}
let CA_DECO=null;
function caWildDeco(){
  if(CA_DECO) return CA_DECO;
  const rnd=seeded(4242), L=[], M=WMAPS.wild;
  for(let i=0;i<280;i++){
    const x=80+rnd()*(M.w-160), y=170+rnd()*(M.h-220), k=rnd();
    if(Math.hypot(x-W_TOWN.x,y-W_TOWN.y)<220) continue;
    if(Math.hypot(x-CV_ENT.x,y-CV_ENT.y)<120) continue;
    L.push({x,y,k:k<0.38?'bush':(k<0.72?'tuft':(k<0.9?'peb':'crate')),s:0.95+rnd()*0.45,v:rnd()});
  }
  for(const p of W_SHOP){ L.push({x:p[0]-62,y:p[1]+22,k:'barrel',s:1}); L.push({x:p[0]+58,y:p[1]+18,k:'crate',s:1}); L.push({x:p[0]+84,y:p[1]+26,k:'crate',s:0.78}); }
  L.push({x:CV_ENT.x-128,y:CV_ENT.y+62,k:'cactus',s:1.08});
  L.push({x:CV_ENT.x+132,y:CV_ENT.y+68,k:'cactus',s:0.9});
  L.push({x:CV_ENT.x+58,y:CV_ENT.y+96,k:'sign',s:1,lab:'광산'});
  L.push({x:CV_ENT.x-52,y:CV_ENT.y+92,k:'rock',s:1});
  return (CA_DECO=L);
}
function caDrawDeco(x0,x1,y0,y1){
  for(const o of caWildDeco()){
    if(o.x<x0-50||o.x>x1+50||o.y<y0-50||o.y>y1+50) continue;
    if(o.k==='bush') caBush(o.x,o.y,o.s);
    else if(o.k==='tuft') caTuft(o.x,o.y,o.s);
    else if(o.k==='peb'){ ctx.beginPath(); ctx.ellipse(o.x,o.y,3.4,2.2,0,0,6.28); ctx.fillStyle='#cbb58a'; ctx.fill(); }
    else if(o.k==='crate'&&o.v>0.92) caCrate(o.x,o.y,0.72);
    else if(o.k==='barrel') caBarrel(o.x,o.y,26,18);
    else if(o.k==='crate') caCrate(o.x,o.y,o.s);
    else if(o.k==='cactus') caCactus(o.x,o.y,o.s);
    else if(o.k==='rock') caRock(o.x,o.y,16,'#d2a56e');
    else if(o.k==='sign') caSign(o.x,o.y,o.lab);
  }
}
function caDrawWildFloor(D,M,t,x0,x1,y0,y1){
  const star=D.map==='star';
  const xa=Math.max(0,x0), ya=Math.max(0,y0), xb=Math.min(M.w,x1), yb=Math.min(M.h,y1);
  if(star){
    ctx.fillStyle='#4a3a78'; ctx.fillRect(xa,ya,xb-xa+1,yb-ya+1);
    for(let gy=Math.floor(ya/80);gy<=Math.floor(yb/80);gy++) for(let gx=Math.floor(xa/80);gx<=Math.floor(xb/80);gx++){
      const hs=wHash(gx,gy); ctx.fillStyle='rgba(255,255,255,'+(0.25+0.25*Math.sin(t*2+hs*9))+')';
      ctx.fillRect(gx*80+hs*60,gy*80+wHash(gx+3,gy)*60,2.2,2.2);
    }
    return;
  }
  const c=caWildGround(), S=1.15;
  if(xb>xa&&yb>ya) ctx.drawImage(c,xa*S,ya*S,(xb-xa)*S,(yb-ya)*S,xa,ya,xb-xa,yb-ya);
  const r=wRegAt('wild',(xa+xb)/2,(ya+yb)/2);
  if(r===1){ ctx.fillStyle='rgba(196,112,64,.1)'; ctx.fillRect(xa,ya,xb-xa,yb-ya); }
  else if(r===2){ ctx.fillStyle='rgba(150,140,128,.1)'; ctx.fillRect(xa,ya,xb-xa,yb-ya); }
  if(x0<50) caCliffFace(0,Math.max(0,y0),48,Math.min(M.h,y1)-Math.max(0,y0),false);
  if(x1>M.w-50) caCliffFace(M.w-48,Math.max(0,y0),48,Math.min(M.h,y1)-Math.max(0,y0),true);
  if(y1>M.h-48) caCliffFace(Math.max(0,x0),M.h-42,Math.min(M.w,x1)-Math.max(0,x0),42,true);
  if(W_BX1>x0-50&&W_BX1<x1+50) caCanyonRidge(W_BX1,Math.max(150,y0),Math.min(M.h-20,y1));
  if(W_BX2>x0-50&&W_BX2<x1+50) caCanyonRidge(W_BX2,Math.max(150,y0),Math.min(M.h-20,y1));
  caDrawDeco(x0,x1,y0,y1);
  if(visSafe(1200,520,560,x0,x1,y0,y1)) cvDrawRails(t);
  if(y0<170) caNorthCliff(M,x0,x1);
  caDustMotes(t,xa,ya,xb,yb);
}
function caDustMotes(t,x0,y0,x1,y1){
  if(lowfx()) return;
  ctx.save();
  for(let i=0;i<18;i++){
    const px=x0+((i*97+t*18*(0.4+(i%5)*0.12))%(Math.max(40,x1-x0)));
    const py=y0+((i*53+Math.sin(t*0.7+i)*16)%(Math.max(40,y1-y0)));
    ctx.globalAlpha=0.18+0.12*Math.sin(t*2+i);
    ctx.fillStyle=i%3?'#fff4d0':'#e8c888';
    ctx.beginPath(); ctx.arc(px,py,1.1+(i%3)*0.4,0,6.28); ctx.fill();
  }
  ctx.restore();
}
function visSafe(x,y,m,x0,x1,y0,y1){ return x>x0-m&&x<x1+m&&y>y0-m&&y<y1+m; }
function brawlWildRim(){}

/* ---- 주인공 ---- */
drawHero_0=function(h,t,opts){
  opts=opts||{}; { const chId=opts.ch!==undefined?opts.ch:h.ch; if(chId&&chId!=='hero'&&HC.has(chId)){ drawHeroCh(h,t,opts,chId); return; } }
  const LK=opts.look!==undefined?opts.look:h.look, LP=LK?lookPal(LK):null;
  const PAL=Object.assign({cape:'#3eae74',pon:'#f4ead0',scarf:'#ffb15a',hair:'#8a5534',brim:'#e8c878',hat:'#f0d48a',band:'#5fe0c4',skin:'#ffe0c0',boot:'#5a3420'},opts.pal||{});
  if(LP){ if(LP.boot) PAL.boot=LP.boot; if(opts.pal){ if(LP.band) PAL.band=LP.hat; } else { if(LP.hat){ PAL.hat=LP.hat; PAL.brim=LP.brim; PAL.band=LP.band; } if(LP.pon){ PAL.pon=LP.pon; PAL.cape=LP.cape; } } }
  const pon=(PAL.pon==='#79d9a2'||PAL.pon==='#6fd49a'||PAL.pon==='#3eae74')?'#f4ead0':PAL.pon;
  const rolling=h.roll>0, mv=Math.hypot(h.dx||0,h.dy||0), moving=mv>0.1;
  const ph=(h.step||t*0)*1, sq=moving?Math.sin(ph*2)*0.06:Math.sin(t*3)*0.025;
  const blinkInv=h.inv>0&&!rolling&&Math.floor(t*24)%2===0;
  ctx.save(); ctx.translate(h.x,h.y);
  caShadow(1,18,28,9,0.48);
  if(moving&&!rolling&&!lowfx()){
    const puff=0.35+0.25*Math.abs(Math.sin(ph));
    ctx.fillStyle='rgba(214,176,112,'+puff+')';
    ctx.beginPath(); ctx.ellipse(-10,18,6.4,2.8,0,0,6.28); ctx.ellipse(11,19,5.4,2.5,0,0,6.28); ctx.fill();
    ctx.globalAlpha=0.35; ctx.beginPath(); ctx.arc(-14,16,2.2,0,6.28); ctx.arc(15,17,1.8,0,6.28); ctx.fill(); ctx.globalAlpha=1;
  }
  ctx.scale(1.28,1.28);
  if(rolling){ const f=1-h.roll/(h.rollMax||0.28); ctx.translate(0,-4-Math.sin(f*Math.PI)*6); ctx.rotate(f*-6.28*(h.rdx>=0?-1:1)); ctx.scale(0.9,0.9); }
  else { ctx.translate(0,moving?-Math.abs(Math.sin(ph))*2.4:0); ctx.scale(1-sq,1+sq); }
  if(blinkInv||(h.hurt>0&&Math.floor(t*30)%2===0)) ctx.globalAlpha=0.6;
  if(h.hurt>0.18||(typeof HF_FLASH!=='undefined'&&HF_FLASH&&!rolling)) FLASH=true;
  const lg=moving&&!rolling?Math.sin(ph)*3:0;
  ell(-6,16-Math.max(0,lg),5.6,4,PAL.boot,2.5); ell(6,16-Math.max(0,-lg),5.6,4,PAL.boot,2.5);
  ctx.beginPath(); ctx.moveTo(-16,-2); ctx.lineTo(16,-2); ctx.lineTo(20,15); ctx.lineTo(-20,15); ctx.closePath(); outlineFill(pon,3.2);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-16,-2); ctx.lineTo(16,-2); ctx.lineTo(20,15); ctx.lineTo(-20,15); ctx.closePath(); ctx.clip();
  ctx.fillStyle=FLASH?'#fff':'#3eae74'; ctx.fillRect(-22,2.4,44,3.2);
  ctx.fillStyle=FLASH?'#fff':'#f7f0dc'; ctx.fillRect(-22,5.8,44,2.6);
  ctx.fillStyle=FLASH?'#fff':'#3eae74'; ctx.fillRect(-22,8.6,44,2.7);
  ctx.fillStyle='rgba(91,58,40,.18)'; ctx.fillRect(6,-2,16,18);
  ctx.restore();
  if(LP&&LP.pon&&opts.pal){ ctx.beginPath(); ctx.moveTo(-14,0); ctx.lineTo(-9,-3); ctx.lineTo(15,10); ctx.lineTo(10,12); ctx.closePath(); outlineFill(LP.pon,2); }
  ctx.beginPath(); ctx.moveTo(-8,-2); ctx.lineTo(8,-2); ctx.lineTo(0,6); ctx.closePath(); outlineFill('#e8c878',2.2);
  starPath(0,3.6,5.8,0); outlineFill('#ffe14a',1.8); starPath(0,3.6,2.4,0); ctx.fillStyle='#fff6c0'; ctx.fill();
  ell(0,-16,18.4,16.2,PAL.skin,3.5);
  caClipShade(()=>{ ctx.beginPath(); ctx.ellipse(0,-16,18.4,16.2,0,0,6.28); ctx.rect(3,-34,22,36); }, 'rgba(150,80,40,.16)');
  caHi(-6,-23,6.2,3.3,-0.4);
  if(!FLASH){ ell(-11,-10.5,3.6,2.3,'rgba(255,120,140,.55)',0); ell(11,-10.5,3.6,2.3,'rgba(255,120,140,.55)',0); }
  ctx.beginPath(); ctx.moveTo(-16,-18); ctx.quadraticCurveTo(-8,-13,-2,-21); ctx.quadraticCurveTo(6,-15,16,-18); ctx.lineTo(16,-23); ctx.lineTo(-16,-23); ctx.closePath(); outlineFill(PAL.hair,2.5);
  if(h.blink>0&&h.blink<0.14){ ctx.strokeStyle=BR_INK; ctx.lineWidth=2.4; for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*6-3,-12); ctx.lineTo(s*6+3,-12); ctx.stroke(); } }
  else for(const s of[-1,1]){ ell(s*6.2,-12,2.8,3.7,BR_INK,0); ell(s*6.2-0.8,-13.5,1.1,1.1,'#fff',0); }
  ctx.strokeStyle=BR_INK; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,-7,3.2,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
  ctx.save(); ctx.translate(0,-27); ctx.rotate(-0.06+(moving?Math.sin(ph)*0.03:0));
  ctx.beginPath(); ctx.ellipse(0,2,27.5,7.4,0,0,6.28); outlineFill(PAL.brim,3.2);
  ctx.beginPath(); ctx.moveTo(-12.5,2); ctx.quadraticCurveTo(-13.5,-17,-5,-17); ctx.quadraticCurveTo(0,-10,5,-17); ctx.quadraticCurveTo(13.5,-17,12.5,2); ctx.closePath(); outlineFill(PAL.hat,3.2);
  caHi(-4,-11,5.2,2.3,-0.3);
  ctx.fillStyle=FLASH?'#fff':PAL.band; rr(-12.5,-3.4,25,5,1.6); ctx.fill(); ctx.lineWidth=1.7; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.restore();
  const gun=opts.gun||(R?R.gun:'revolver');
  if(!rolling){ ctx.save(); ctx.translate(0,3); const a=h.aim; const flp=Math.cos(a)<0; ctx.rotate(a); ctx.translate(-(h.recoil||0)*4,0); if(flp) ctx.scale(1,-1);
    if(opts.glow){ ctx.shadowColor=opts.glow; ctx.shadowBlur=10*scale*dpr; }
    if(gun==='gat') HW.setSpin(h.spinPh||0);
    if(gun==='dual'||gun==='twin'){ ctx.save(); ctx.translate(-2,-7); gunSprite(gun); ell(2,1,4,4,'#ffe0c4',2.2); ctx.restore(); ctx.save(); ctx.translate(0,5); gunSprite(gun); ell(2,1,4.4,4.2,'#ffe0c4',2.4); ctx.restore(); }
    else { gunSprite(gun); ell(2,1,4.6,4.4,'#ffe0c4',2.4); } ctx.restore(); }
  FLASH=false; ctx.restore();
};

/* ---- 무법자 · 보스 ---- */
drawOutlaw_0=function(x,y,s,col,opts){
  opts=opts||{}; ctx.save(); ctx.translate(x,y); ctx.scale(s*1.22,s*1.22);
  if(opts.shadow!==false) caShadow(1,20,24,8,0.46);
  const coat=opts.poncho||(opts.gold?'#3a2a58':'#4a3a68');
  ell(-6.4,17,5.2,3.6,'#2a2430',2.3); ell(6.4,17,5.2,3.6,'#2a2430',2.3);
  ctx.beginPath(); ctx.moveTo(-15,-4); ctx.lineTo(15,-4); ctx.lineTo(21,17); ctx.lineTo(-21,17); ctx.closePath(); outlineFill(coat,3.2);
  caClipShade(()=>{ ctx.beginPath(); ctx.moveTo(3,-3); ctx.lineTo(21,17); ctx.lineTo(6,17); ctx.closePath(); }, 'rgba(20,12,28,.32)');
  if(opts.gold){ ctx.strokeStyle='#e0b040'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(-16,8); ctx.lineTo(16,8); ctx.stroke(); }
  if(!opts.miner){ ctx.save(); ctx.translate(12,3); ctx.rotate(-0.58); rr(-2,-2.4,30,4.6,1.6); outlineFill('#8aa0b4',1.9); rr(-10,-3,10,5.4,1.5); outlineFill('#8a542c',1.7); ctx.restore(); }
  ell(0,-15,16.8,15,opts.skin||'#7aa0c8',3.2);
  caHi(-5,-21,5.2,2.5,-0.4);
  if(opts.miner){ ctx.beginPath(); ctx.moveTo(-14,-10); ctx.quadraticCurveTo(-16,6,0,8); ctx.quadraticCurveTo(16,6,14,-10); ctx.quadraticCurveTo(0,-2,-14,-10); outlineFill('#c4844a',2.6); }
  else { ctx.beginPath(); ctx.moveTo(-16,-8); ctx.quadraticCurveTo(0,5,16,-8); ctx.lineTo(13,1); ctx.quadraticCurveTo(0,11,-13,1); ctx.closePath(); outlineFill(col||'#3aa8a0',2.7); }
  const ey=opts.eyesClosed;
  for(const sx of[-1,1]){ if(ey){ ctx.strokeStyle=BR_INK; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(sx*6-3,-14); ctx.lineTo(sx*6+3,-13); ctx.stroke(); } else { ell(sx*6.2,-14,2.6,3.3,'#fff4c8',1.2); ell(sx*6.2,-14,1.25,1.65,BR_INK,0); } ctx.strokeStyle=BR_INK; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(sx*6-4,-19.2+sx*1.2); ctx.lineTo(sx*6+4,-19.2-sx*1.2); ctx.stroke(); }
  if(opts.miner){ ctx.save(); ctx.translate(0,-26); ctx.beginPath(); ctx.moveTo(-17,4); ctx.quadraticCurveTo(-16,-14,0,-14); ctx.quadraticCurveTo(16,-14,17,4); ctx.closePath(); outlineFill('#ffcf4a',3); rr(-19,1,38,5,2.5); outlineFill('#e0a800',2.4); ell(0,-6,5,5,'#fff6c0',2.4); ctx.restore(); }
  else { ctx.save(); ctx.translate(0,-27);
    const brim=opts.gold?32:28.5;
    ctx.beginPath(); ctx.ellipse(0,2,brim,opts.gold?8.2:7.4,0,0,6.28); outlineFill(opts.hat||'#2a2430',3.2);
    ctx.beginPath(); ctx.moveTo(-13,2); ctx.quadraticCurveTo(-14,-17,-5,-17); ctx.quadraticCurveTo(0,-10,5,-17); ctx.quadraticCurveTo(14,-17,13,2); ctx.closePath(); outlineFill(opts.hat2||'#3a3248',3.2);
    caHi(-4,-11,4.8,2.1,-0.3);
    ctx.fillStyle=FLASH?'#fff':(opts.gold?'#e0b040':'#3aa8a0'); rr(-13,-3.2,26,4.6,1.5); ctx.fill();
    if(opts.gold){ ctx.strokeStyle='#e0b040'; ctx.lineWidth=1.6; ctx.stroke(); }
    ctx.restore(); }
  ctx.restore();
};

const _drawEnemyBody=drawEnemyBody;
drawEnemyBody=function(e,t){
  if(e.type!=='bat') return _drawEnemyBody(e,t);
  const fl=Math.sin(t*22);
  ctx.save();
  caShadow(8,34,20,6,0.34);
  ctx.translate(0,-18+Math.sin(t*4)*3); ctx.scale(1.2,1.2);
  for(const s of[-1,1]){ ctx.save(); ctx.scale(s,1);
    ctx.beginPath(); ctx.moveTo(4,-2); ctx.quadraticCurveTo(16,-14-fl*6,30,-3-fl*8); ctx.quadraticCurveTo(18,1,23,8-fl*2); ctx.quadraticCurveTo(13,3,10,10); ctx.quadraticCurveTo(8,2,4,4); ctx.closePath();
    outlineFill('#7a62a8',2.8);
    ctx.beginPath(); ctx.moveTo(8,-1); ctx.quadraticCurveTo(16,-8-fl*4,24,-2-fl*5); ctx.quadraticCurveTo(16,0,14,4); ctx.closePath(); ctx.fillStyle='rgba(255,230,255,.32)'; ctx.fill();
    ctx.restore(); }
  ell(0,1,12,10.2,'#b7a4dc',3.1);
  caClipShade(()=>{ ctx.beginPath(); ctx.ellipse(0,1,12,10.2,0,0,6.28); ctx.rect(1,-12,16,26); }, 'rgba(40,20,70,.25)');
  for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*3,-8); ctx.lineTo(s*7.4,-18); ctx.lineTo(s*9,-5); ctx.closePath(); outlineFill('#c4b2e6',2.3); }
  for(const s of[-1,1]){ ell(s*4,-1,2.8,3.2,'#fff4a8',1.6); ell(s*4,-0.4,1.2,1.4,BR_INK,0); }
  ctx.restore();
};

wDrawFoe_0=function(e,t){
  if(e.rk) return rdDrawFoe(e,t); if(e.a1k) return a1DrawFoe(e,t); if(e.cv) return cvDrawFoe(e,t); if(e.jk) return joDrawFoe(e,t);
  const bob=Math.sin(t*(e.agg?9:3.2)+(e.ph||e.x))* (e.agg?1.6:0.8);
  if(e.lead){ ctx.save(); ctx.beginPath(); ctx.ellipse(e.x,e.y+30,34,11,0,0,6.28); ctx.lineWidth=3.4; ctx.strokeStyle='#ffd24a'; ctx.stroke(); ctx.beginPath(); ctx.ellipse(e.x,e.y+30,25,7.5,0,0,6.28); ctx.lineWidth=1.6; ctx.strokeStyle='rgba(255,236,160,.7)'; ctx.stroke(); ctx.restore(); }
  ctx.save();
  if(e.hit>0) FLASH=true;
  if(e.star){
    const b=Math.sin(t*5+e.ph)*3; ctx.translate(e.x,e.y); caShadow(0,14,16,5,0.32); ctx.translate(0,b);
    ctx.beginPath(); ctx.ellipse(0,0,14,15,0,0,6.28); outlineFill(e.hit>0?'#fffef4':e.col,2.6);
    for(const sx of[-5,5]){ ctx.beginPath(); ctx.moveTo(sx,-13); ctx.lineTo(sx*1.8,-24); ctx.lineWidth=2; ctx.strokeStyle=BR_INK; ctx.stroke(); ctx.beginPath(); ctx.arc(sx*1.8,-25,3,0,6.28); outlineFill('#ffe34c',1.4); }
    ctx.beginPath(); ctx.arc(-4*e.face,-2,4,0,6.28); ctx.arc(5*e.face,-2,4,0,6.28); ctx.fillStyle='#fff'; ctx.fill(); ctx.fillStyle=BR_INK; ctx.beginPath(); ctx.arc(-3*e.face,-1.5,1.8,0,6.28); ctx.arc(6*e.face,-1.5,1.8,0,6.28); ctx.fill();
  } else {
    ctx.translate(e.x,e.y+bob); if(e.face<0) ctx.scale(-1,1);
    if(e.agg&&!lowfx()){ ctx.fillStyle='rgba(214,176,112,.4)'; ctx.beginPath(); ctx.ellipse(-8,18,5,2.2,0,0,6.28); ctx.ellipse(9,19,4.4,2,0,0,6.28); ctx.fill(); }
    drawOutlaw(0,-2,e.lead?1.28:1.02,e.col||'#3aa8a0',e.reg===2?{miner:true}:(e.lead?{hat:'#1e1a24',hat2:'#3a3248',gold:true,poncho:'#3a2a58'}:{hat:'#2a2430',hat2:'#3a3248',poncho:'#4a3a68'}));
  }
  FLASH=false;
  ctx.restore();
  if(e.hit>0){ ctx.save(); ctx.globalAlpha=Math.min(0.72,e.hit*7); ctx.beginPath(); ctx.ellipse(e.x,e.y-18,e.lead?28:20,e.lead?34:24,0,0,6.28); ctx.fillStyle='#ffffff'; ctx.fill(); ctx.restore(); }
  if(e.hp<e.max){ const w=e.lead?48:32; rr(e.x-w/2,e.y-(e.lead?58:46),w,e.lead?9:7,4); ctx.fillStyle=BR_INK; ctx.fill(); rr(e.x-w/2+1.5,e.y-(e.lead?56.5:44.5),(w-3)*clamp(e.hp/e.max,0,1),e.lead?6:4,3); ctx.fillStyle='#ffd24c'; ctx.fill(); }
};

const _a1DrawFoe=a1DrawFoe;
a1DrawFoe=function(e,t){
  ctx.save(); if(e.hit>0) ctx.globalAlpha=0.72;
  caShadow(e.x,e.y+4,28,8,0.38);
  ctx.translate(e.x,e.y); if(e.face<0) ctx.scale(-1,1);
  drawOutlaw_0(0,2,1.12,'#3aa8a0',{shadow:false,hat:'#2a2430',hat2:'#3a3248',poncho:'#4a3a68',skin:'#7aa0c8'});
  ctx.restore();
  if(e.hp<e.max){ const w=36; rr(e.x-w/2,e.y-52,w,7,3); ctx.fillStyle=BR_INK; ctx.fill(); rr(e.x-w/2+1,e.y-51,(w-2)*clamp(e.hp/e.max,0,1),5,2); ctx.fillStyle='#ffd24c'; ctx.fill(); }
};

/* ---- 황야 장애물 · 상점 · 동굴 ---- */
wDrawObs=function(o,t){
  if(o.jo||o.tw||o.rd){
    if(o.tw) return townDrawObs(o,t);
    if(o.rd) return rdDrawObs(o,t);
    return joDrawObs(o,t);
  }
  if(o.reg===4){ ctx.save(); ctx.translate(o.x,o.y); caShadow(0,6,o.r,o.r*0.35,0.3); for(let k=0;k<3;k++){ const a=-0.5+k*0.5; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-6*(o.r/22),4); ctx.lineTo(0,-30*(o.r/22)-(k===1?8:0)); ctx.lineTo(6*(o.r/22),4); ctx.closePath(); outlineFill(k===1?'#c9a6ff':'#9fe8ff',2.2); ctx.restore(); } ctx.restore(); return; }
  if(o.k<0.32&&o.reg!==2){ caCactus(o.x,o.y,0.98+(o.r/22)*0.38); return; }
  if(o.k>0.78&&o.reg!==2){ caBush(o.x,o.y,0.95+(o.r/22)*0.28); return; }
  const col=o.reg===1?'#d88958':(o.reg===2?'#9a8a7c':(o.reg===3?'#e6c26a':'#d2a56e'));
  caRock(o.x,o.y,o.r*0.98,col);
  if(o.reg===2&&o.k>0.7){ starPath(o.x+o.r*0.3,o.y-o.r*0.2,4,0.3); outlineFill('#ffe34c',1.4); }
};

const _wDrawPoi=wDrawPoi;
wDrawPoi=function(p,t){
  if(p.k!=='shop') return _wDrawPoi(p,t);
  const x=p.x, y=p.y;
  ctx.save(); ctx.translate(x,y); caShadow(2,18,58,14,0.42);
  caBarrel(-58,12,26,17); caCrate(56,14,0.95); caCrate(78,18,0.72);
  rr(-50,-8,100,22,4); outlineFill('#c48445',2.8);
  ctx.fillStyle='rgba(91,58,40,.22)'; ctx.fillRect(12,-6,34,18);
  ctx.strokeStyle='rgba(90,50,25,.55)'; ctx.lineWidth=1.6;
  for(const yy of[-2,4]){ ctx.beginPath(); ctx.moveTo(-46,yy); ctx.lineTo(46,yy); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-48,-8); ctx.quadraticCurveTo(-50,-72,0,-76); ctx.quadraticCurveTo(50,-72,48,-8); ctx.closePath(); outlineFill('#fff6e4',3);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-48,-8); ctx.quadraticCurveTo(-50,-72,0,-76); ctx.quadraticCurveTo(50,-72,48,-8); ctx.closePath(); ctx.clip();
  ctx.fillStyle='#7ddec8'; ctx.fillRect(-50,-22,100,9);
  ctx.fillStyle='rgba(255,255,255,.38)'; ctx.fillRect(-42,-68,84,5);
  ctx.fillStyle='rgba(91,58,40,.12)'; ctx.fillRect(16,-70,32,62);
  ctx.restore();
  caWheel(-30,10,15); caWheel(30,10,15);
  ctx.restore(); wPlate(x,y-90,'상점 마차');
};

cvDrawEntrance=function(t,found){
  const x=CV_ENT.x, y=CV_ENT.y, d=Math.hypot(WD.h.x-x,WD.h.y-y);
  ctx.save(); ctx.translate(x,y); caShadow(4,30,124,24,0.46);
  ctx.beginPath(); ctx.moveTo(-122,24); ctx.lineTo(-112,-38); ctx.lineTo(-74,-86); ctx.lineTo(-18,-118); ctx.lineTo(44,-108); ctx.lineTo(92,-66); ctx.lineTo(120,-16); ctx.lineTo(114,24); ctx.closePath(); outlineFill('#d7a56c',3.4);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-122,24); ctx.lineTo(-112,-38); ctx.lineTo(-74,-86); ctx.lineTo(-18,-118); ctx.lineTo(44,-108); ctx.lineTo(92,-66); ctx.lineTo(120,-16); ctx.lineTo(114,24); ctx.closePath(); ctx.clip();
  const bands=[['#f3cc96',-118],['#e0a86a',-96],['#d49258',-74],['#c9844e',-52],['#e8b878',-30],['#c47a45',-8],['#ddb07a',14]];
  for(const [col,yy] of bands){ ctx.fillStyle=col; ctx.fillRect(-130,yy,260,24); }
  ctx.fillStyle='rgba(255,236,196,.28)'; ctx.fillRect(-118,-96,88,70);
  ctx.fillStyle='rgba(91,58,40,.26)'; ctx.fillRect(36,-70,96,96);
  ctx.strokeStyle='rgba(90,50,25,.28)'; ctx.lineWidth=1.5;
  for(let i=0;i<7;i++){ ctx.beginPath(); ctx.moveTo(-120,-108+i*20); ctx.quadraticCurveTo(0,-102+i*20,120,-110+i*20); ctx.stroke(); }
  ctx.restore();
  // 목재 버팀 · 처마
  rr(-50,-8,13,40,2); outlineFill('#8a542c',2.4); rr(37,-8,13,40,2); outlineFill('#8a542c',2.4);
  rr(-56,-20,112,14,3); outlineFill('#a86a38',2.4);
  ctx.fillStyle='rgba(255,226,170,.35)'; ctx.fillRect(-52,-18,104,3);
  ctx.strokeStyle='#6a4428'; ctx.lineWidth=2.2;
  ctx.beginPath(); ctx.moveTo(-44,28); ctx.lineTo(-44,-6); ctx.moveTo(44,28); ctx.lineTo(44,-6); ctx.stroke();
  // 동굴 안쪽 깊이 + 등불
  ctx.beginPath(); ctx.moveTo(-36,24); ctx.quadraticCurveTo(-36,-48,0,-58); ctx.quadraticCurveTo(36,-48,36,24); ctx.closePath();
  const cave=ctx.createRadialGradient(0,-8,4,0,6,42); cave.addColorStop(0,found?'#3a2418':'#4a3224'); cave.addColorStop(1,found?'#1a100c':'#2a1c16');
  ctx.fillStyle=cave; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle=BR_INK; ctx.stroke();
  if(!lowfx()){ const glow=0.22+0.08*Math.sin(t*3); ctx.globalAlpha=glow; ctx.beginPath(); ctx.ellipse(0,-6,16,20,0,0,6.28); ctx.fillStyle='#ffd27a'; ctx.fill(); ctx.globalAlpha=1; }
  ctx.fillStyle='rgba(255,210,120,.18)'; ctx.beginPath(); ctx.moveTo(-16,24); ctx.quadraticCurveTo(-14,-18,0,-28); ctx.quadraticCurveTo(10,-8,8,24); ctx.fill();
  rr(-8,-22,16,10,2); outlineFill('#ffe9a8',1.6);
  for(let k=0;k<3;k++){ starPath(-22+k*22,-78,7.4,0.2); outlineFill('#ffe34c',1.6); }
  ctx.restore();
  if(!found){ caCactus(x-78,y+40,1.02); caCactus(x+76,y+44,0.86);
    if(d<CV_GLINT_R+60){ const a=clamp(1-(d-CV_FIND_R)/(CV_GLINT_R-CV_FIND_R+60),0,1); ctx.save(); ctx.globalAlpha=a; for(let k=0;k<5;k++){ const ang=t*1.6+k*1.26; starPath(x+Math.cos(ang)*40,y-22+Math.sin(ang)*24,5,t); outlineFill('#fff4c8',1.2); } ctx.restore(); } }
  else { wPlate(x,y-124,'선인장 동굴'+(save.cave.boss?' · 도장 ✔':'')); if(WD.cvFound&&WD.cvFound.t<1.6){ const q=WD.cvFound.t; ctx.save(); ctx.translate(x,y-36); ctx.rotate(-0.2); ctx.scale(1+1.2*(1-clamp(q*2,0,1)),1+1.2*(1-clamp(q*2,0,1))); rr(-46,-14,92,28,6); ctx.fillStyle='rgba(255,255,255,.8)'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='#2f7a3f'; ctx.stroke(); T('발견!',0,1,16,'#2f7a3f','center',0); ctx.restore(); } }
};
cvDrawBats=function(t){
  for(let k=0;k<5;k++){ const a=t*1.1+k*1.26, x=CV_ENT.x+Math.cos(a)*(78+k*10), y=CV_ENT.y-118+Math.sin(a*1.3)*26-k*5, fl=Math.sin(t*16+k)*0.6;
    caShadow(x+6,CV_ENT.y+8,16,5,0.28);
    ctx.save(); ctx.translate(x,y); ctx.scale(1.35,1.35);
    for(const sg of[-1,1]){ ctx.save(); ctx.scale(sg,1); ctx.rotate(fl*0.5); ctx.beginPath(); ctx.moveTo(3,0); ctx.quadraticCurveTo(14,-12,22,-3); ctx.quadraticCurveTo(14,2,16,8); ctx.quadraticCurveTo(10,3,3,4); ctx.closePath(); outlineFill('#6d58a0',2); ctx.restore(); }
    ell(0,0,6.2,5.4,'#b7a4dc',2);
    ell(-2.2,-0.5,1.5,1.7,'#fff4a8',0); ell(2.2,-0.5,1.5,1.7,'#fff4a8',0);
    ctx.restore(); }
};
cvDrawRails=function(t){
  ctx.save(); ctx.lineCap='round';
  for(let i=0;i<CV_RAIL.length-1;i++){ if(i===2) continue; const a=CV_RAIL[i], b=CV_RAIL[i+1], l=Math.hypot(b[0]-a[0],b[1]-a[1]), nx=-(b[1]-a[1])/l*11, ny=(b[0]-a[0])/l*11;
    ctx.strokeStyle='rgba(91,58,40,.28)'; ctx.lineWidth=16;
    ctx.beginPath(); ctx.moveTo(a[0],a[1]+4); ctx.lineTo(b[0],b[1]+4); ctx.stroke();
    ctx.strokeStyle='#5c4634'; ctx.lineWidth=4.6;
    for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(a[0]+nx*s,a[1]+ny*s); ctx.lineTo(b[0]+nx*s,b[1]+ny*s); ctx.stroke(); }
    ctx.strokeStyle='#d4b07a'; ctx.lineWidth=1.7;
    for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(a[0]+nx*s,a[1]+ny*s-1.2); ctx.lineTo(b[0]+nx*s,b[1]+ny*s-1.2); ctx.stroke(); }
    for(let q=0.08;q<1;q+=0.14){ const x=a[0]+(b[0]-a[0])*q, y=a[1]+(b[1]-a[1])*q; ctx.beginPath(); ctx.moveTo(x-nx*1.9,y-ny*1.9); ctx.lineTo(x+nx*1.9,y+ny*1.9); ctx.strokeStyle='#8a6844'; ctx.lineWidth=5.4; ctx.stroke(); ctx.strokeStyle='#c4a06a'; ctx.lineWidth=1.4; ctx.stroke(); } }
  ctx.restore();
};

/* ---- 길 사막 소품 ---- */
function brCactus(x,y,h,arms){ caCactus(x,y,h/52); }
function brFacetRock(x,y,r,col){ caRock(x,y,r,col); }
function brMesa(x,y,w,h){
  caShadow(x+10,y+8,w*1.12,w*0.26,0.36);
  const tw=w*0.62, lip=h*0.22;
  const face=()=>{ ctx.beginPath(); ctx.moveTo(x-w,y); ctx.lineTo(x-w*0.9,y-h+lip); ctx.lineTo(x-tw,y-h); ctx.lineTo(x+tw*0.78,y-h*0.98); ctx.lineTo(x+w*0.9,y-h+lip*0.9); ctx.lineTo(x+w,y); ctx.closePath(); };
  face(); outlineFill('#b56e3e',3);
  ctx.save(); face(); ctx.clip();
  ctx.fillStyle='#8a5230'; ctx.fillRect(x-w-2,y-h,w*2+4,h+4);
  const bands=['#c9844e','#a86438','#8a5230','#7a462c'];
  for(let i=0;i<bands.length;i++){ ctx.fillStyle=bands[i]; ctx.fillRect(x-w-2,y-h+lip+i*((h-lip)/bands.length),w*2+4,(h-lip)/bands.length+1.2); }
  ctx.fillStyle='rgba(255,214,150,.18)'; ctx.fillRect(x-w,y-h,w*0.7,h);
  ctx.fillStyle='rgba(91,58,40,.38)'; ctx.fillRect(x+w*0.28,y-h,w,h+4);
  ctx.restore();
  face(); ctx.lineWidth=3; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x-tw,y-h); ctx.lineTo(x+tw*0.78,y-h*0.98); ctx.lineTo(x+tw*0.58,y-h+lip*0.35); ctx.lineTo(x-tw*0.88,y-h+lip*0.42); ctx.closePath(); outlineFill('#f6ddb0',2.2);
  ctx.fillStyle='rgba(255,244,214,.4)'; ctx.beginPath(); ctx.moveTo(x-tw*0.7,y-h+2); ctx.lineTo(x-tw*0.1,y-h+1); ctx.lineTo(x-tw*0.2,y-h+lip*0.28); ctx.lineTo(x-tw*0.78,y-h+lip*0.3); ctx.closePath(); ctx.fill();
}
function brBarrel(x,y,hh,ww){ caBarrel(x,y,hh,ww); }

const _rdDrawObs=rdDrawObs;
rdDrawObs=function(o,t){
  if(o.dr|| (WD&&WD.map==='rdf') || (WD&&WD.map==='a3w')) return _rdDrawObs(o,t);
  const x=o.x, y=o.y, s=o.s||1;
  if(o.k==='sign') return _rdDrawObs(o,t);
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  if(o.k==='sag') caCactus(0,0,1.15);
  else if(o.k==='bcac') caBush(0,0,1);
  else if(o.k==='rock') caRock(0,-4,16,'#d2a56e');
  else { ctx.restore(); return _rdDrawObs(o,t); }
  ctx.restore();
};
const _rdDrawDeco=rdDrawDeco;
rdDrawDeco=function(o){
  if(o.dr||(WD&&(WD.map==='rdf'||WD.map==='a3w'||WD.map==='a2w'))) return _rdDrawDeco(o);
  const s=o.s||1, v=o.v||0;
  ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s*(o.k==='fence'||o.k==='wheel'?o.f:1),s);
  if(o.k==='cclus'){ caCactus(-20,0,0.9); caCactus(2,-2,1.25); caCactus(22,1,0.75); }
  else if(o.k==='sags') caCactus(0,0,1.05+v*0.08);
  else if(o.k==='pcac'||o.k==='barrelc') caBush(0,0,1);
  else if(o.k==='rpile'){ caRock(-12,-4,12,'#c99662'); caRock(10,-6,11,'#e0b888'); caRock(0,-16,10,'#d2a56e'); }
  else if(o.k==='mesa') brMesa(0,0,64,50);
  else if(o.k==='dmound') brMesa(0,0,34,26);
  else if(o.k==='wheel'){ caShadow(2,2,22,5,0.3); ctx.save(); ctx.translate(0,-18); ctx.rotate(-0.16); caWheel(0,0,18); ctx.restore(); }
  else if(o.k==='fence') caFence(-34,4,4);
  else if(o.k==='barrels'){ caBarrel(-10,0,28,20); caBarrel(14,0,24,18); }
  else if(o.k==='post') caSign(0,0);
  else if(o.k==='dbush') caBush(0,0,1);
  else { ctx.restore(); return _rdDrawDeco(o); }
  ctx.restore();
};

const _rdDrawFoe=rdDrawFoe;
rdDrawFoe=function(e,t){
  if(!e||WD.map==='rdf'||WD.map==='a3w') return _rdDrawFoe(e,t);
  const s=e.r/14; ctx.save(); ctx.translate(e.x,e.y); caShadow(2,4,e.r*1.15,e.r*0.38,0.36);
  ctx.scale(e.face<0?-s:s,s);
  if(e.rk==='gun'||e.rk==='gob'||e.rk==='imp'||e.rk==='brute'||e.rk==='sham'){
    const big=e.rk==='brute'||e.elite;
    drawOutlaw_0(0,2,big?1.18:0.95,'#3aa8a0',{shadow:false,hat:big?'#1e1a24':'#2a2430',hat2:'#3a3248',poncho:big?'#3a2a58':'#4a3a68',gold:!!big,skin:'#7aa0c8'});
    if(e.st==='aim'){ ctx.fillStyle='#fff6a8'; ctx.beginPath(); ctx.arc(18,-14,3+Math.sin(t*30)*1.2,0,6.28); ctx.fill(); }
  } else if(e.rk==='boom'){ caCactus(0,4,0.72); }
  else if(e.rk==='slime'){ caRock(0,2,14,'#e0b86a'); }
  else { ctx.restore(); return _rdDrawFoe(e,t); }
  ctx.restore();
  if(e.hit>0){ ctx.save(); ctx.globalAlpha=Math.min(0.7,e.hit*6); ctx.beginPath(); ctx.ellipse(e.x,e.y-e.r*1.1,e.r*1.05,e.r*1.25,0,0,6.28); ctx.fillStyle='#ffffff'; ctx.fill(); ctx.restore(); }
  if((e.elite||e.rk==='brute')&&e.hp<e.max){ const w=e.elite?54:34; rr(e.x-w/2,e.y-e.r*2.9-6,w,7,3); ctx.fillStyle=BR_INK; ctx.fill(); rr(e.x-w/2+1,e.y-e.r*2.9-5,(w-2)*clamp(e.hp/e.max,0,1),5,2); ctx.fillStyle='#ffd24c'; ctx.fill(); }
  if(e.elite) wPlate(e.x,e.y-e.r*2.9-20,'무법자 두목');
};

/* ---- 마을 ---- */
let CA_TOWN=null;
function caTownGround(){
  if(CA_TOWN) return CA_TOWN;
  const M=WMAPS.town, S=1.25, [c,x]=mkCanvas(M.w,M.h,S), rnd=seeded(1810);
  withCtx(x,()=>{
    ctx.fillStyle='#e6c888'; ctx.fillRect(0,0,M.w,M.h);
    caGouache(rnd,M.w,M.h,460,true);
    for(let i=0;i<70;i++){ const px=rnd()*M.w, py=rnd()*M.h; const g=ctx.createRadialGradient(px,py,6,px,py,70+rnd()*80); g.addColorStop(0,i%2?'rgba(255,230,176,.28)':'rgba(186,138,78,.14)'); g.addColorStop(1,'rgba(228,200,136,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(px,py,80+rnd()*70,30+rnd()*28,rnd(),0,6.28); ctx.fill(); }
    const path=(pts,w)=>{ ctx.lineCap='round'; ctx.lineJoin='round'; for(const [lw,col] of[[w+14,'rgba(168,122,70,.24)'],[w,'#edd4a0'],[w*0.5,'#f3e2b4']]){ ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.lineWidth=lw; ctx.strokeStyle=col; ctx.stroke(); } };
    path([[1200,560],[1400,590],[1480,700],[1480,1300]],96); path([[700,690],[640,780],[560,840],[440,900]],80); path([[900,380],[900,120]],70); path([[620,560],[380,600],[200,640]],60); path([[1120,700],[1300,780],[1440,800]],56);
    const P=TOWN_PLAZA;
    // 광장: 다져진 흙 + 볼록한 석재 림 · 아래쪽 방향 그림자
    ctx.fillStyle='rgba(91,58,40,.28)'; ctx.beginPath(); ctx.ellipse(P.x+14,P.y+16,P.rx+10,P.ry+8,0,0,6.28); ctx.fill();
    const pg=ctx.createRadialGradient(P.x-40,P.y-30,40,P.x,P.y,P.rx*1.18);
    pg.addColorStop(0,'#f0dcb0'); pg.addColorStop(0.55,'#e6cc98'); pg.addColorStop(0.84,'rgba(226,200,148,.55)'); pg.addColorStop(1,'rgba(228,200,136,0)');
    ctx.fillStyle=pg; ctx.beginPath(); ctx.ellipse(P.x,P.y,P.rx*1.18,P.ry*1.18,0,0,6.28); ctx.fill();
    ctx.lineWidth=18; ctx.strokeStyle='#cbb892'; ctx.beginPath(); ctx.ellipse(P.x,P.y+2,P.rx,P.ry,0,0,6.28); ctx.stroke();
    ctx.lineWidth=7; ctx.strokeStyle='#e8d7b0'; ctx.beginPath(); ctx.ellipse(P.x-1,P.y-2,P.rx-2,P.ry-2,0,Math.PI*0.95,Math.PI*1.85); ctx.stroke();
    ctx.lineWidth=6; ctx.strokeStyle='rgba(91,58,40,.38)'; ctx.beginPath(); ctx.ellipse(P.x+2,P.y+4,P.rx+1,P.ry+1,0,Math.PI*0.05,Math.PI*0.85); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(P.x,P.y,P.rx*0.9,P.ry*0.9,0,0,6.28); ctx.clip();
    for(let i=0;i<42;i++){ const px=P.x-P.rx+rnd()*P.rx*2, py=P.y-P.ry+rnd()*P.ry*2; ctx.fillStyle=i%2?'rgba(255,236,196,.34)':'rgba(176,132,78,.16)'; ctx.beginPath(); ctx.ellipse(px,py,28+rnd()*36,12+rnd()*14,rnd(),0,6.28); ctx.fill(); }
    ctx.restore();
    // 우물 둘레 따뜻한 판석
    const wx=930, wy=585;
    ctx.save(); ctx.beginPath(); ctx.ellipse(wx,wy+6,78,42,0,0,6.28); ctx.clip();
    for(let yy=wy-40;yy<wy+52;yy+=13) for(let xx=wx-80+((yy/13)%2?7:0);xx<wx+80;xx+=16){
      ctx.beginPath(); ctx.ellipse(xx+rnd()*2,yy+rnd()*2,7.2,5,0,0,6.28);
      ctx.fillStyle=['#e4d8bc','#d4c6a6','#efe4c8','#cfc0a0'][Math.floor(rnd()*4)]; ctx.fill();
      ctx.lineWidth=1; ctx.strokeStyle='rgba(90,60,30,.28)'; ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(wx,wy+6,78,42,0,0,6.28); ctx.lineWidth=2; ctx.strokeStyle='rgba(120,84,48,.35)'; ctx.stroke();
    // 건물로 이어지는 닳은 흙길
    const worn=(pts,w)=>{ ctx.lineCap='round'; ctx.lineJoin='round'; ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.strokeStyle='rgba(186,142,86,.38)'; ctx.lineWidth=w+8; ctx.stroke(); ctx.strokeStyle='rgba(236,210,156,.55)'; ctx.lineWidth=w; ctx.stroke(); };
    worn([[P.x,P.y],[720,400],[720,360]],28); worn([[P.x,P.y],[1140,400],[1140,360]],28); worn([[P.x,P.y],[560,600],[480,580]],24); worn([[P.x,P.y],[1010,470],[1010,440]],20); worn([[P.x,P.y],[1280,820]],22);
    ctx.fillStyle='#dcc48a'; ctx.fillRect(TOWN_RANCH.x0,TOWN_RANCH.y0,TOWN_RANCH.x1-TOWN_RANCH.x0,TOWN_RANCH.y1-TOWN_RANCH.y0);
    ctx.strokeStyle='rgba(90,60,30,.35)'; ctx.lineWidth=2.2; ctx.strokeRect(TOWN_RANCH.x0,TOWN_RANCH.y0,TOWN_RANCH.x1-TOWN_RANCH.x0,TOWN_RANCH.y1-TOWN_RANCH.y0);
    for(let i=0;i<420;i++){ const px=rnd()*M.w, py=rnd()*M.h; if(Math.hypot((px-P.x)/P.rx,(py-P.y)/P.ry)<0.72) continue; caTuft(px,py,0.7+rnd()*0.4); }
    for(let i=0;i<180;i++){ const px=rnd()*M.w, py=rnd()*M.h; ctx.beginPath(); ctx.ellipse(px,py,1.8+rnd()*2,1.2,0,0,6.28); ctx.fillStyle='rgba(168,128,78,.3)'; ctx.fill(); }
  });
  return (CA_TOWN=c);
}
townDrawFloor=function(t,x0,x1,y0,y1){
  const c=caTownGround(), S=1.25, M=WMAPS.town;
  const sx=Math.max(0,x0), sy=Math.max(0,y0), ex=Math.min(M.w,x1), ey=Math.min(M.h,y1); if(ex<=sx||ey<=sy) return;
  ctx.drawImage(c,sx*S,sy*S,(ex-sx)*S,(ey-sy)*S,sx,sy,ex-sx,ey-sy);
  if(y0<170) caNorthCliff(M,x0,x1);
  caDustMotes(t,sx,sy,ex,ey);
  a1TownGround(t);
};
const _townDrawObs=townDrawObs;
townDrawObs=function(o,t){
  if(o.hid||o.k==='hid') return;
  if(o.k==='cactus'||o.k==='pine'){ caCactus(o.x,o.y,(o.k==='pine'?1.02:0.95)*(o.s||1)); return; }
  if(o.k==='rock'){ caRock(o.x,o.y,15*(o.s||1),'#d2a56e'); return; }
  if(o.k==='bush'){ caBush(o.x,o.y,o.s||1); return; }
  if(o.k==='barrel'){ caBarrel(o.x,o.y,24,18); return; }
  if(o.k==='fence'){
    caShadow(o.x+4,o.y+5,10,3.2,0.3);
    rr(o.x-3.4,o.y-22,6.8,26,2); outlineFill('#c4844a',2.2);
    ctx.fillStyle='rgba(91,58,40,.32)'; ctx.fillRect(o.x+0.6,o.y-20,2.4,22);
    ctx.fillStyle='rgba(255,226,170,.4)'; ctx.fillRect(o.x-2.2,o.y-20,1.6,20);
    if(o.dx||o.dy){
      ctx.strokeStyle=BR_INK; ctx.lineWidth=5.2; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(o.x,o.y-16); ctx.lineTo(o.x+(o.dx||0),o.y-16+(o.dy||0)); ctx.moveTo(o.x,o.y-8); ctx.lineTo(o.x+(o.dx||0),o.y-8+(o.dy||0)); ctx.stroke();
      ctx.strokeStyle='#e0b46a'; ctx.lineWidth=2.6;
      ctx.beginPath(); ctx.moveTo(o.x,o.y-16); ctx.lineTo(o.x+(o.dx||0),o.y-16+(o.dy||0)); ctx.moveTo(o.x,o.y-8); ctx.lineTo(o.x+(o.dx||0),o.y-8+(o.dy||0)); ctx.stroke();
      ctx.strokeStyle='rgba(91,58,40,.35)'; ctx.lineWidth=1.4;
      ctx.beginPath(); ctx.moveTo(o.x,o.y-14.4); ctx.lineTo(o.x+(o.dx||0),o.y-14.4+(o.dy||0)); ctx.stroke();
    }
    return;
  }
  if(o.k==='lamp'){
    caShadow(o.x+6,o.y+3,16,4,0.32);
    caAmberGlow(o.x,o.y-58,36,0.5+0.08*Math.sin(t*3+o.x));
    rr(o.x-2.6,o.y-56,5.2,56,2); outlineFill('#6a4630',2.1);
    ctx.fillStyle='rgba(91,58,40,.3)'; ctx.fillRect(o.x+0.4,o.y-54,1.8,52);
    rr(o.x-8,o.y-70,16,16,3); outlineFill('#ffd27a',2.1);
    ctx.fillStyle='rgba(255,244,210,.7)'; ctx.fillRect(o.x-5,o.y-67,4,10);
    return;
  }
  if(o.k==='well'){
    caShadow(o.x+8,o.y+8,52,14,0.38);
    ctx.beginPath(); ctx.ellipse(o.x+3,o.y-2,38,16,0,0,6.28); ctx.fillStyle='rgba(91,58,40,.28)'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(o.x,o.y-6,36,17,0,0,6.28); outlineFill('#d2c4a6',2.6);
    ctx.save(); ctx.beginPath(); ctx.ellipse(o.x,o.y-6,34,15,0,0,6.28); ctx.clip();
    for(let i=0;i<10;i++){ const a=i/10*6.28; ctx.beginPath(); ctx.ellipse(o.x+Math.cos(a)*22,o.y-6+Math.sin(a)*9,7,4.2,a,0,6.28); ctx.fillStyle=i%2?'#e4d8bc':'#b8aa90'; ctx.fill(); ctx.lineWidth=1; ctx.strokeStyle='rgba(70,48,28,.4)'; ctx.stroke(); }
    ctx.fillStyle='rgba(91,58,40,.28)'; ctx.fillRect(o.x+8,o.y-22,28,28);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(o.x,o.y-12,22,9,0,0,6.28); outlineFill('#4a7a9a',2);
    if(!lowfx()){ ctx.globalAlpha=0.35+0.15*Math.sin(t*2.4); ctx.beginPath(); ctx.ellipse(o.x-4,o.y-14,8,3,0,0,6.28); ctx.fillStyle='#d8f0ff'; ctx.fill(); ctx.globalAlpha=1; }
    rr(o.x-29,o.y-64,6,52,2); outlineFill('#a86a38',2.1); rr(o.x+23,o.y-64,6,52,2); outlineFill('#7a4a2c',2.1);
    ctx.beginPath(); ctx.moveTo(o.x-44,o.y-58); ctx.lineTo(o.x-6,o.y-92); ctx.lineTo(o.x+8,o.y-86); ctx.lineTo(o.x-28,o.y-54); ctx.closePath(); outlineFill('#e0a86a',2.4);
    ctx.beginPath(); ctx.moveTo(o.x-6,o.y-92); ctx.lineTo(o.x+46,o.y-58); ctx.lineTo(o.x+30,o.y-52); ctx.lineTo(o.x+8,o.y-86); ctx.closePath(); outlineFill('#a86438',2.4);
    ctx.strokeStyle='rgba(90,50,25,.32)'; ctx.lineWidth=1.3;
    for(let i=1;i<4;i++){ ctx.beginPath(); ctx.moveTo(o.x-36+i*2,o.y-58-i*7); ctx.lineTo(o.x+2,o.y-86-i*1.2); ctx.stroke(); }
    ctx.strokeStyle='#d8c090'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(o.x,o.y-60); ctx.lineTo(o.x,o.y-28); ctx.stroke();
    rr(o.x-6,o.y-30,12,10,2); outlineFill('#a87a4a',1.6);
    return;
  }
  if(o.k==='board'){
    caShadow(o.x+10,o.y+4,40,8,0.34);
    rr(o.x-30,o.y-10,7,12,2); outlineFill('#8a542c',1.8); rr(o.x+23,o.y-10,7,12,2); outlineFill('#6a4028',1.8);
    ctx.beginPath(); ctx.moveTo(o.x+36,o.y-60); ctx.lineTo(o.x+46,o.y-66); ctx.lineTo(o.x+46,o.y-16); ctx.lineTo(o.x+36,o.y-8); ctx.closePath(); outlineFill('#8a5a34',2);
    rr(o.x-36,o.y-60,72,52,4); outlineFill('#e0b46a',2.4);
    ctx.save(); rr(o.x-36,o.y-60,72,52,4); ctx.clip(); ctx.fillStyle='rgba(255,236,190,.28)'; ctx.fillRect(o.x-36,o.y-60,28,52); ctx.fillStyle='rgba(91,58,40,.16)'; ctx.fillRect(o.x+16,o.y-60,20,52);
    ctx.strokeStyle='rgba(90,50,25,.3)'; ctx.lineWidth=1.3; for(let i=1;i<4;i++){ ctx.beginPath(); ctx.moveTo(o.x-34,o.y-60+i*12); ctx.lineTo(o.x+34,o.y-60+i*12); ctx.stroke(); } ctx.restore();
    for(const [dx,dy,c] of[[-28,-54,'#fff4dc'],[-8,-52,'#fff3c4'],[12,-54,'#fff4dc'],[-20,-32,'#fff3c4'],[4,-32,'#fff4dc']]){ rr(o.x+dx,o.y+dy,16,16,2); outlineFill(c,1.3); }
    return;
  }
  if(o.k==='stall'){
    caShadow(o.x+8,o.y+4,48,9,0.32);
    ctx.beginPath(); ctx.moveTo(o.x+40,o.y-30); ctx.lineTo(o.x+50,o.y-36); ctx.lineTo(o.x+50,o.y-6); ctx.lineTo(o.x+40,o.y); ctx.closePath(); outlineFill('#8a5a34',2);
    rr(o.x-40,o.y-30,80,30,4); outlineFill('#e0b46a',2.2);
    ctx.fillStyle='rgba(255,236,190,.3)'; ctx.fillRect(o.x-38,o.y-28,26,26);
    for(const [dx,c] of[[-26,'#ffd76a'],[-8,'#8fd08a'],[10,'#bcd8ff'],[28,'#f7c08a']]){ ctx.beginPath(); ctx.arc(o.x+dx,o.y-32,7,0,6.28); outlineFill(c,1.4); }
    rr(o.x-46,o.y-78,4,48,1.5); outlineFill('#8a5a38',1.4); rr(o.x+42,o.y-78,4,48,1.5); outlineFill('#6a4028',1.4);
    for(let i=0;i<6;i++){ ctx.beginPath(); ctx.moveTo(o.x-48+i*16,o.y-80); ctx.lineTo(o.x-32+i*16,o.y-80); ctx.lineTo(o.x-32+i*16,o.y-66); ctx.quadraticCurveTo(o.x-40+i*16,o.y-60,o.x-48+i*16,o.y-66); ctx.closePath(); outlineFill(i%2?'#fff4dc':'#5f8ac0',1.4); }
    townTag(o.x,o.y-96,'잡화 장터','#bcd8ff'); return;
  }
  if(o.k==='ranch'){ a1DrawHome(o.x,o.y,t); return; }
  if(o.k==='bld'){ townBld(o.b,t); return; }
  return _townDrawObs(o,t);
};
function caSideWall(x,y,w,h,d,col){
  ctx.beginPath();
  ctx.moveTo(x+w/2,y-h); ctx.lineTo(x+w/2+d,y-h-d*0.42); ctx.lineTo(x+w/2+d,y-d*0.42); ctx.lineTo(x+w/2,y); ctx.closePath();
  outlineFill(col,2.6);
  ctx.fillStyle='rgba(91,58,40,.22)'; ctx.fill();
}
function caRoof34(x,y,w,h,roof){
  const rise=54, d=16;
  ctx.beginPath(); ctx.moveTo(x-w/2-16,y-h+8); ctx.lineTo(x-w/2+14,y-h-rise); ctx.lineTo(x+4,y-h-rise+2); ctx.lineTo(x-6,y-h+6); ctx.closePath();
  outlineFill(roof,2.8);
  ctx.fillStyle='rgba(255,236,190,.28)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x+4,y-h-rise+2); ctx.lineTo(x+w/2-10,y-h-rise+6); ctx.lineTo(x+w/2+18,y-h+8); ctx.lineTo(x+w/2+d,y-h+2); ctx.lineTo(x+10,y-h-rise-d*0.15); ctx.closePath();
  outlineFill(roof,2.8);
  ctx.save(); ctx.clip(); ctx.fillStyle='rgba(91,58,40,.28)'; ctx.fillRect(x,y-h-rise-8,w,rise+24); ctx.restore();
  ctx.strokeStyle='rgba(90,50,25,.28)'; ctx.lineWidth=1.3;
  for(let i=1;i<5;i++){ ctx.beginPath(); ctx.moveTo(x-w/2-8,y-h+6-i*11); ctx.lineTo(x+w/2+8,y-h+8-i*11); ctx.stroke(); }
}
townBld=function(b,t){
  const x=b.x, y=b.y, w=b.w, h=b.h; ctx.save();
  ctx.fillStyle='rgba(91,58,40,.3)'; ctx.beginPath(); ctx.ellipse(x+w*0.28,y+12,w*0.58,15,0.12,0,6.28); ctx.fill();
  caShadow(x+w*0.22,y+14,w*0.66,16,0.42);
  if(b.tower){
    for(const dx of[-26,26]){ rr(x+dx-3.5,y-h+40,7,h-40,2); outlineFill('#8a542c',2.2); }
    caSideWall(x,y-h+46,72,58,12,'#8a6a48');
    rr(x-36,y-h-12,72,58,6); outlineFill(b.wall||'#e8d2a0',2.8);
    ctx.fillStyle='rgba(255,236,190,.22)'; ctx.fillRect(x-32,y-h-8,22,48);
    caAmberWin(x-16,y-h+4,32,18,t);
    caRoof34(x,y-h+46,72,58,b.roof||'#c9844e');
    ctx.restore(); townTag(x,y-h-52,b.sign); return;
  }
  if(b.clock){
    caSideWall(x,y,w,h,14,'#b9a078');
    rr(x-w/2,y-h,w,h,4); outlineFill(b.wall,2.8);
    ctx.save(); rr(x-w/2,y-h,w,h,4); ctx.clip(); ctx.fillStyle='rgba(255,236,190,.2)'; ctx.fillRect(x-w/2,y-h,w*0.34,h);
    ctx.fillStyle='rgba(91,58,40,.2)'; ctx.fillRect(x+w*0.18,y-h,w*0.36,h);
    ctx.strokeStyle='rgba(90,50,25,.22)'; ctx.lineWidth=1.3; for(let i=1;i<h/18;i++){ ctx.beginPath(); ctx.moveTo(x-w/2+3,y-h+i*18); ctx.lineTo(x+w/2-3,y-h+i*18); ctx.stroke(); } ctx.restore();
    caRoof34(x,y,w,h,b.roof);
    ctx.beginPath(); ctx.arc(x,y-h+38,26,0,6.28); outlineFill('#fff4dc',2.5);
    caAmberWin(x-30,y-96,18,22,t); caAmberWin(x+12,y-96,18,22,t);
    rr(x-13,y-40,26,40,3); outlineFill('#8a542c',2.3);
    ctx.restore(); townTag(x,y-h-78,b.sign); return;
  }
  rr(x-w/2-6,y-10,w+18,12,3); outlineFill('#e0b46a',2.1);
  ctx.fillStyle='rgba(91,58,40,.22)'; ctx.fillRect(x+w/2-4,y-8,16,8);
  ctx.strokeStyle='rgba(90,50,25,.35)'; ctx.lineWidth=1.3; for(let i=1;i<5;i++){ ctx.beginPath(); ctx.moveTo(x-w/2-2,y-10+i*2.2); ctx.lineTo(x+w/2+2,y-10+i*2.2); ctx.stroke(); }
  caSideWall(x,y,w,h,16,'#a07848');
  rr(x-w/2,y-h,w,h,4); outlineFill(b.wall,3);
  ctx.save(); rr(x-w/2,y-h,w,h,4); ctx.clip();
  ctx.fillStyle='rgba(255,236,190,.26)'; ctx.fillRect(x-w/2,y-h,w*0.32,h);
  ctx.fillStyle='rgba(91,58,40,.18)'; ctx.fillRect(x+w*0.22,y-h,w*0.3,h);
  ctx.strokeStyle='rgba(90,50,25,.32)'; ctx.lineWidth=1.5;
  for(let i=1;i<h/14;i++){ ctx.beginPath(); ctx.moveTo(x-w/2+3,y-h+i*14); ctx.lineTo(x+w/2-3,y-h+i*14); ctx.stroke(); }
  ctx.restore();
  caRoof34(x,y,w,h,b.roof);
  rr(x-18,y-50,36,50,3); outlineFill('#8a542c',2.4);
  ctx.fillStyle='#ffd76a'; ctx.beginPath(); ctx.arc(x+10,y-26,2.2,0,6.28); ctx.fill();
  caAmberWin(x-w/2+18,y-h+28,30,26,t);
  caAmberWin(x+w/2-48,y-h+28,30,26,t);
  const awnOn=b.awn||b.id==='diner'||b.id==='sheriff'||b.id==='store';
  if(awnOn){ const ac=b.id==='diner'?'#d8a050':(b.id==='sheriff'?'#6f8aa8':'#4f9a8a');
    for(let i=0;i<Math.floor(w/22);i++){ const ax=x-w/2+6+i*22; ctx.beginPath(); ctx.moveTo(ax,y-64); ctx.lineTo(ax+22,y-64); ctx.lineTo(ax+22,y-50); ctx.quadraticCurveTo(ax+11,y-44,ax,y-50); ctx.closePath(); outlineFill(i%2?'#fff4dc':ac,1.7); } }
  ctx.font='800 11px '+FONT; const sw=Math.max(54,ctx.measureText(b.sign).width+18);
  rr(x-sw/2,y-h-78,sw,18,4); outlineFill('#e8c878',2);
  ctx.restore(); townTag(x,y-h-70,b.sign);
};
a1DrawHome=function(x,y,t){
  const a=save.a1||{}, done=!!a.paid||!!a.done&&!a.old; ctx.save();
  const bx=x-165, by=y-30; caShadow(bx+16,by+6,78,14,0.34);
  caSideWall(bx,by,124,82,14,'#8a5a34');
  rr(bx-62,by-82,124,82,4); outlineFill('#d4a05c',2.8);
  ctx.save(); rr(bx-62,by-82,124,82,4); ctx.clip(); ctx.fillStyle='rgba(255,236,190,.2)'; ctx.fillRect(bx-62,by-82,36,82); ctx.strokeStyle='rgba(90,50,25,.45)'; ctx.lineWidth=2; for(let i=1;i<6;i++){ ctx.beginPath(); ctx.moveTo(bx-58,by-82+i*13); ctx.lineTo(bx+58,by-82+i*13); ctx.stroke(); } ctx.restore();
  caRoof34(bx,by,124,82,'#8a542c');
  rr(bx-24,by-54,48,54,2); outlineFill('#e0b878',2.3);
  ctx.strokeStyle='rgba(90,50,25,.55)'; ctx.lineWidth=2; for(const yy of[-40,-26,-12]){ ctx.beginPath(); ctx.moveTo(bx-20,by+yy); ctx.lineTo(bx+20,by+yy); ctx.stroke(); }
  const sx=x+160, sy=y-20; caShadow(sx+12,sy+4,68,12,0.32);
  for(const dx of[-48,48]){ rr(sx+dx-4,sy-64,8,64,2); outlineFill('#8a542c',2.1); }
  ctx.beginPath(); ctx.moveTo(sx-62,sy-64); ctx.lineTo(sx-8,sy-92); ctx.lineTo(sx+8,sy-86); ctx.lineTo(sx-40,sy-60); ctx.closePath(); outlineFill('#d4a05c',2.4);
  ctx.beginPath(); ctx.moveTo(sx-8,sy-92); ctx.lineTo(sx+66,sy-64); ctx.lineTo(sx+50,sy-58); ctx.lineTo(sx+8,sy-86); ctx.closePath(); outlineFill('#8a542c',2.4);
  rr(sx-46,sy-30,92,8,2); outlineFill('#d4a05c',2);
  if(done) a1Horse(sx,sy+4,t,1);
  caShadow(x+18,y+6,92,16,0.36);
  caSideWall(x,y,148,94,16,'#c4a878');
  rr(x-74,y-94,148,94,4); outlineFill('#f0e0b4',3);
  ctx.save(); rr(x-74,y-94,148,94,4); ctx.clip(); ctx.fillStyle='rgba(255,236,190,.22)'; ctx.fillRect(x-74,y-94,42,94); ctx.fillStyle='rgba(91,58,40,.16)'; ctx.fillRect(x+20,y-94,54,94); ctx.restore();
  caRoof34(x,y,148,94,'#c9844e');
  rr(x-16,y-46,32,46,3); outlineFill('#8a542c',2.3);
  caAmberWin(x-50,y-72,24,22,t); caAmberWin(x+32,y-72,24,22,t);
  rr(x-82,y-4,164,8,3); outlineFill('#d4a05c',2.1);
  ctx.restore();
  if(done){ a1Dog(x+30,y+82,t,1); a1Vault(x-86,y+40); }
  wPlate(x,y-158,'폴 가족 목장');
};
a1Person=function(x,y,k,t,o){
  const kid=k==='lucy', sc=kid?0.9:1.16, bob=Math.sin(t*3+x)*1.2;
  ctx.save(); ctx.translate(x,y); ctx.scale(sc,sc); caShadow(1,6,20,6.5,0.4);
  const body={masa:'#6fa0c8',hank:'#4f78a8',lucy:'#f0c850',kiro:'#8a7a9a',sheriff:'#8a6a48',shop:'#6aa080',cook:'#f4efe4',guard:'#7a8a9a',vill:'#c98a50'}[k]||'#c98a50';
  ell(-5.6,4,4.8,3.2,'#5a3420',2.2); ell(5.6,4,4.8,3.2,'#5a3420',2.2);
  ctx.beginPath(); ctx.moveTo(-14,-10+bob); ctx.lineTo(14,-10+bob); ctx.lineTo(17,5); ctx.lineTo(-17,5); ctx.closePath(); outlineFill(body,2.7);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-14,-10+bob); ctx.lineTo(14,-10+bob); ctx.lineTo(17,5); ctx.lineTo(-17,5); ctx.closePath(); ctx.clip(); ctx.fillStyle='rgba(91,58,40,.16)'; ctx.fillRect(3,-10,15,16); ctx.restore();
  if(k==='sheriff'){ rr(-10,-8+bob,20,12,3); outlineFill('#6a4a30',1.6); starPath(-3,-2+bob,5,0); outlineFill('#ffe14a',1.5); }
  if(k==='cook'){ rr(-9,-8+bob,18,14,3); outlineFill('#ffffff',1.6); ctx.fillStyle='#e8d8b0'; ctx.fillRect(-7,-2+bob,14,2); }
  if(k==='shop'){ rr(-8,-7+bob,16,12,3); outlineFill('#fff4dc',1.5); }
  if(k==='vill'){ rr(-9,-6+bob,18,10,3); outlineFill('#a86a38',1.5); }
  ell(0,-23+bob,13.4,12.2,'#f1c9a0',2.8);
  caHi(-4.2,-28+bob,4.2,2.1,-0.3);
  ell(-11,-18+bob,3.2,2,'rgba(255,140,150,.45)',0); ell(11,-18+bob,3.2,2,'rgba(255,140,150,.45)',0);
  ell(-4.6,-23+bob,1.9,2.4,BR_INK,0); ell(4.6,-23+bob,1.9,2.4,BR_INK,0);
  ell(-5.2,-24+bob,0.7,0.7,'#fff',0); ell(4,-24+bob,0.7,0.7,'#fff',0);
  ctx.strokeStyle=BR_INK; ctx.lineWidth=1.7; ctx.beginPath(); ctx.arc(0,-18.5+bob,2.6,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
  if(k==='sheriff'||k==='guard'||k==='vill'||k==='hank'){ const hc=k==='sheriff'?'#6a4a30':(k==='guard'?'#5a6470':'#e8c878'); ctx.beginPath(); ctx.ellipse(0,-31+bob,20,5,0,0,6.28); outlineFill(hc,2.2); rr(-9,-45+bob,18,15,4); outlineFill(hc,2.2); if(k==='sheriff'){ ctx.fillStyle='#e0b040'; ctx.fillRect(-9,-35+bob,18,2.4); } }
  else if(k==='masa'){ ell(0,-33+bob,11,5.4,'#8a5a38',2.2); ell(0,-39+bob,5.4,5.4,'#8a5a38',2.2); }
  else if(k==='cook'){ rr(-9,-45+bob,18,16,6); outlineFill('#ffffff',2); ell(0,-32+bob,11,4,'#ffffff',1.6); }
  else if(k==='shop'){ ell(0,-33+bob,13,5,'#4f9a8a',2); rr(-9,-38+bob,18,6,3); outlineFill('#4f9a8a',1.5); }
  else if(k==='lucy'){ ell(-12,-24+bob,4,6,'#c98a50',1.8); ell(12,-24+bob,4,6,'#c98a50',1.8); }
  else if(k==='kiro'){ ell(0,-33+bob,12,5,'#e8e4dc',1.8); ctx.beginPath(); ctx.arc(-4.4,-23+bob,3.2,0,6.28); ctx.arc(4.4,-23+bob,3.2,0,6.28); ctx.lineWidth=1.5; ctx.strokeStyle=BR_INK; ctx.stroke(); }
  ctx.restore();
};
townMiniDeco=function(mw,mh){
  const M=WMAPS.town, sx=mw/M.w, sy=mh/M.h; ctx.fillStyle='#e4c888'; ctx.fillRect(0,0,mw,mh);
  ctx.lineCap='round'; ctx.strokeStyle='#edd4a0'; ctx.lineWidth=3;
  for(const pts of[[[1200,560],[1480,640]],[[1480,640],[1480,1300]],[[700,690],[440,900]],[[900,380],[900,120]],[[620,560],[200,640]]]){ ctx.beginPath(); ctx.moveTo(pts[0][0]*sx,pts[0][1]*sy); ctx.lineTo(pts[1][0]*sx,pts[1][1]*sy); ctx.stroke(); }
  ctx.fillStyle='#e8d4a4'; ctx.beginPath(); ctx.ellipse(TOWN_PLAZA.x*sx,TOWN_PLAZA.y*sy,TOWN_PLAZA.rx*sx,TOWN_PLAZA.ry*sy,0,0,6.28); ctx.fill();
  ctx.fillStyle='#dcc48a'; ctx.fillRect(TOWN_RANCH.x0*sx,TOWN_RANCH.y0*sy,(TOWN_RANCH.x1-TOWN_RANCH.x0)*sx,(TOWN_RANCH.y1-TOWN_RANCH.y0)*sy);
  ctx.fillStyle='#b98a5a'; for(const b of TOWN_BLD) ctx.fillRect((b.x-b.w/2)*sx,(b.y-b.h*0.6)*sy,b.w*sx,b.h*0.6*sy);
};

/* ---- 전투 효과 ---- */
fxMuzzleStar=function(x,y,a,s,al){
  ctx.save(); ctx.globalAlpha=al; ctx.translate(x,y); ctx.rotate(a);
  ctx.beginPath(); for(let i=0;i<10;i++){ const r=i%2?5.4*s:16.5*s, q=-Math.PI/2+i*Math.PI/5; ctx.lineTo(Math.cos(q)*r+6*s,Math.sin(q)*r); } ctx.closePath();
  ctx.fillStyle='#ffe34c'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(6*s,0,4.2*s,0,6.28); ctx.fillStyle='#fffef2'; ctx.fill();
  ctx.strokeStyle='#fff'; ctx.lineWidth=1.8; ctx.lineCap='round';
  for(let k=0;k<5;k++){ const q=-0.5+k*0.25; ctx.beginPath(); ctx.moveTo(8*s,0); ctx.lineTo(8*s+Math.cos(q)*14*s,Math.sin(q)*10*s); ctx.stroke(); }
  ctx.restore();
};
wDrawBeam=function(s,t){
  const L=0.14, x0=s.x-s.vx*L, y0=s.y-s.vy*L, gold=!!s.star;
  ctx.save(); ctx.lineCap='round';
  ctx.globalAlpha=0.28; ctx.strokeStyle=gold?'#ffd24c':'#7fe8ff'; ctx.lineWidth=16; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(s.x,s.y); ctx.stroke();
  ctx.globalAlpha=0.9; ctx.strokeStyle=gold?'#ffe9a0':'#c8f6ff'; ctx.lineWidth=6.2; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(s.x,s.y); ctx.stroke();
  ctx.globalAlpha=1; ctx.strokeStyle='#ffffff'; ctx.lineWidth=2.6; ctx.beginPath(); ctx.moveTo(s.x-s.vx*L*0.5,s.y-s.vy*L*0.5); ctx.lineTo(s.x,s.y); ctx.stroke();
  ctx.save(); ctx.translate(s.x,s.y); ctx.rotate(Math.atan2(s.vy,s.vx));
  ctx.beginPath(); ctx.ellipse(0,0,8.4,3.6,0,0,6.28); outlineFill(gold?'#ffe27a':'#b8f4ff',1.7);
  ctx.beginPath(); ctx.ellipse(1.2,0,3.2,1.6,0,0,6.28); ctx.fillStyle='#ffffff'; ctx.fill();
  ctx.restore(); ctx.restore();
};
wDrawSpark=function(f){
  const q=clamp(f.t/0.28,0,1); if(q>=1) return;
  ctx.save(); ctx.translate(f.x,f.y); ctx.globalAlpha=1-q*0.8;
  ctx.strokeStyle='#fff'; ctx.lineWidth=2.8; ctx.lineCap='round';
  for(let k=0;k<8;k++){ const a=f.a+Math.PI+(k-3.5)*0.38, r0=3+q*7, r1=11+q*20; ctx.beginPath(); ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0); ctx.lineTo(Math.cos(a)*r1,Math.sin(a)*r1); ctx.stroke(); }
  starPath(0,0,10*(1-q)+3.2,q*2); ctx.fillStyle='#fff6c8'; ctx.fill(); ctx.lineWidth=1.7; ctx.strokeStyle=BR_INK; ctx.stroke();
  if(f.n>0){ const ny=-26-q*24; T('-'+f.n,10,ny,22,'#fff6c8','center',5.4); }
  ctx.restore();
};
epBolt=function(x,y,vx,vy,o){
  const a=Math.atan2(vy||0,vx||0);
  ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.lineCap='round';
  ctx.globalAlpha=0.32; ctx.strokeStyle='#b48cff'; ctx.lineWidth=11; ctx.beginPath(); ctx.moveTo(-28,0); ctx.lineTo(0,0); ctx.stroke();
  ctx.globalAlpha=0.95; ctx.strokeStyle='#e4ccff'; ctx.lineWidth=3.8; ctx.beginPath(); ctx.moveTo(-18,0); ctx.lineTo(3,0); ctx.stroke();
  ctx.globalAlpha=1; ctx.strokeStyle='#ffffff'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(-8,0); ctx.lineTo(3,0); ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.translate(x,y); ctx.rotate(a);
  ctx.beginPath(); ctx.ellipse(0,0,7.2,3.5,0,0,6.28); outlineFill('#d0b4ff',1.7);
  ctx.beginPath(); ctx.ellipse(1,0,2.6,1.4,0,0,6.28); ctx.fillStyle='#ffffff'; ctx.fill();
  ctx.restore();
};

/* ---- HUD ---- */
uiWood=function(x,y,w,h){
  ctx.save();
  ctx.fillStyle='rgba(91,58,40,.34)'; rr(x+1,y+5,w,h,12); ctx.fill();
  rr(x,y,w,h,12); const g=ctx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'#ddb06a'); g.addColorStop(0.45,'#c48c4a'); g.addColorStop(1,'#a56d3b'); ctx.fillStyle=g; ctx.fill();
  ctx.save(); rr(x,y,w,h,12); ctx.clip();
  ctx.strokeStyle='rgba(90,50,22,.26)'; ctx.lineWidth=1.25;
  for(let yy=y+8;yy<y+h-4;yy+=8){ ctx.beginPath(); ctx.moveTo(x+6,yy); ctx.bezierCurveTo(x+w*0.28,yy-2.2,x+w*0.62,yy+2.2,x+w-6,yy); ctx.stroke(); }
  ctx.strokeStyle='rgba(255,230,180,.18)'; ctx.lineWidth=1;
  for(let yy=y+12;yy<y+h-6;yy+=16){ ctx.beginPath(); ctx.moveTo(x+8,yy); ctx.lineTo(x+w-8,yy+1); ctx.stroke(); }
  ctx.fillStyle='rgba(255,236,190,.5)'; ctx.fillRect(x+8,y+3,w-16,3.2);
  ctx.fillStyle='rgba(90,50,22,.18)'; ctx.fillRect(x+6,y+h-5,w-12,3);
  ctx.strokeStyle='rgba(255,244,214,.35)'; ctx.lineWidth=1.6; rr(x+3,y+3,w-6,h-6,9); ctx.stroke();
  ctx.restore();
  rr(x,y,w,h,12); ctx.lineWidth=3.4; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.restore();
};
uiHud=function(o){
  const x=10, y=8, n=Math.max(1,Math.min(o.max,12)), hw=n*18, pw=Math.max(196,hw+52), ph=o.lv!=null||o.ammo?64:42;
  uiWood(x,y,pw,ph);
  for(let k=0;k<n;k++){ const hx=x+20+k*18, hy=y+18; heartPath(hx,hy,7.4); ctx.fillStyle=k<o.hp?'#ff9a8a':'#e6d0b8'; ctx.fill(); ctx.lineWidth=2.3; ctx.lineJoin='round'; ctx.strokeStyle=BR_INK; ctx.stroke(); if(k<o.hp){ ctx.fillStyle='rgba(255,255,255,.88)'; ctx.beginPath(); ctx.arc(hx-3,hy-2.7,1.8,0,6.28); ctx.fill(); } }
  const ry=y+45;
  if(o.lv!=null){
    T('Lv'+o.lv,x+12,ry,15,'#ffe34c','left',3.4);
    const bx=x+52, bw=pw-52-(o.coins!=null?66:12), xf=clamp(o.xf||0,0,1);
    bar(bx,ry-5,Math.max(40,bw),9,xf,'#5fe0b0','#fff6dc');
    if(xf>0.04){ ctx.save(); ctx.globalAlpha=0.45; ctx.fillStyle='#d8ffe8'; rr(bx+2,ry-4,Math.max(4,(bw-4)*xf),3,2); ctx.fill(); ctx.restore(); }
  } else if(o.ammo){ const A=o.ammo, mg=Math.min(A.max,14), sp=A.max>10?7:9; for(let i=0;i<mg;i++){ const px=x+14+i*sp; rr(px-2.5,ry-7,5,13,2.5); ctx.fillStyle=i<A.n?(A.col||'#ffcf4a'):'rgba(255,240,210,.45)'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=BR_INK; ctx.stroke(); }
    T(A.rl?'장전…':A.n+'/'+A.max,x+14+mg*sp+6,ry,A.rl?12:15,A.n<=0&&!A.rl?'#ffd27a':'#fff4c8','left',3.2); }
  if(o.coins!=null) T('$'+Math.floor(o.coins),x+pw-10,ry,15,'#fff4c8','right',3.4);
  return {x,y,w:pw,h:ph};
};
uiBtnBase=function(r,down,col){
  caShadow(0,r*0.95,r*1.1,r*0.34,0.34);
  if(!down){ ctx.beginPath(); ctx.arc(0,4.2,r,0,6.28); ctx.fillStyle='#e0c48a'; ctx.fill(); ctx.lineWidth=3.6; ctx.strokeStyle=BR_INK; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0,down?2:0,r,0,6.28);
  const g=ctx.createRadialGradient(-r*0.32,-r*0.42,2,0,0,r*1.15);
  g.addColorStop(0,'#ffffff'); g.addColorStop(0.4,col||'#fff6dc'); g.addColorStop(1,col||'#f0dca8');
  ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=3.6; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0,down?2:0,r-3.2,0,6.28); ctx.lineWidth=1.5; ctx.strokeStyle='rgba(255,255,255,.45)'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-r*0.28,-r*0.38,r*0.34,r*0.16,-0.5,0,6.28); ctx.fillStyle='rgba(255,255,255,.6)'; ctx.fill();
};
const _uiBtn=uiBtn;
uiBtn=function(b,st){
  const col=b.id==='roll'?'#8fd4f4':b.id==='dyn'?'#ffe08a':b.id==='rl'?'#ffe9a0':b.col2;
  return _uiBtn(Object.assign({},b,{col2:col}),st);
};
uiMiniFrame=function(x,y,w,h){
  ctx.fillStyle='rgba(91,58,40,.28)'; rr(x-3,y+2,w+6,h+8,8); ctx.fill();
  ctx.fillStyle='#fff6dc'; rr(x-5,y-5,w+10,h+10,10); ctx.fill();
  ctx.strokeStyle=BR_INK; ctx.lineWidth=3; rr(x-5,y-5,w+10,h+10,10); ctx.stroke();
};
drawStick=function(s,gx,gy,label){
  const act=!!s, bx=act?s.bx:gx, by=act?s.by:gy; ctx.save(); ctx.globalAlpha=act?0.98:0.86;
  ctx.beginPath(); ctx.arc(bx,by+4,SR+8,0,6.28); ctx.fillStyle='rgba(91,58,40,.22)'; ctx.fill();
  ctx.beginPath(); ctx.arc(bx,by,SR+7,0,6.28); ctx.fillStyle='rgba(255,248,230,.72)'; ctx.fill(); ctx.lineWidth=4; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(bx,by,SR,0,6.28); ctx.lineWidth=2.2; ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.stroke();
  let kx=bx, ky=by; if(act){ const dx=s.x-bx, dy=s.y-by, l=Math.hypot(dx,dy)||1, m=Math.min(l,SR); kx=bx+dx/l*m; ky=by+dy/l*m; }
  ctx.beginPath(); ctx.arc(kx,ky+3,24,0,6.28); ctx.fillStyle='#c49258'; ctx.fill(); ctx.lineWidth=3.4; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(kx,ky,24,0,6.28); const g=ctx.createRadialGradient(kx-7,ky-9,3,kx,ky,26); g.addColorStop(0,'#f0d2a0'); g.addColorStop(1,act?'#c49258':'#d4a86a'); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=3.4; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(kx-6,ky-8,8,3.4,-0.4,0,6.28); ctx.fillStyle='rgba(255,255,255,.45)'; ctx.fill();
  if(!act&&label){ rr(bx-22,by+SR+8,44,18,9); ctx.fillStyle='#fff6dc'; ctx.fill(); ctx.lineWidth=2.2; ctx.strokeStyle=BR_INK; ctx.stroke(); T(label,bx,by+SR+17,12,BR_INK,'center',0); }
  ctx.restore();
};
jDrawTut=function(){
  if(!story3()||!jOn()||!save.j) return; const j=save.j;
  if(!j.tut.move){
    paperPlate(W/2-176,TOP+18,352,46);
    T('왼쪽 아래를 끌어서 움직여요',W/2,TOP+34,14,BR_INK,'center',0);
    T('총은 가까운 적을 알아서 쏴요!',W/2,TOP+52,12,'#2f7a3f','center',0);
  }
};

const _wDrawHud=wDrawHud;
wDrawHud=function(t){
  _wDrawHud(t);
  if(!WD) return;
  const hud={x:10,y:8,w:210,h:64};
  const name=(typeof joMapName==='function'?joMapName(WD.map,WD.h.x,WD.h.y):'모래 황야');
  ctx.font='800 11px '+FONT; const tw=Math.max(128,ctx.measureText(name).width+22);
  const py=hud.y+hud.h+6;
  rr(hud.x,py,tw,22,11); ctx.fillStyle='#3a2418'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=BR_INK; ctx.stroke();
  ctx.fillStyle='rgba(255,226,170,.18)'; rr(hud.x+3,py+2,tw-6,6,6); ctx.fill();
  T(name,hud.x+tw/2,py+11,11,'#fff4c8','center',0);
};
const _wDrawMini=wDrawMini;
wDrawMini=function(t){
  _wDrawMini(t);
  if(!WD) return;
  const mw=Math.min(150,Math.round(W*0.2)), mh=Math.round(mw*WMAPS[WD.map].h/WMAPS[WD.map].w), x=W-mw-10, y=(typeof miniHudBottom==='function'?miniHudBottom():50);
  const label=(WD.cv?'선인장 동굴 '+WD.cv+'층':joMapName(WD.map,WD.h.x,WD.h.y));
  const tg=typeof wTarget==='function'?wTarget():null;
  ctx.font='800 10.5px '+FONT; const tw=Math.max(mw, ctx.measureText(label).width+16);
  const fy=y+mh+6, fh=tg?46:26, fw=Math.max(tw,mw)+10;
  rr(x+mw/2-fw/2,fy-2,fw,fh,10); ctx.fillStyle='rgba(255,246,220,.96)'; ctx.fill(); ctx.lineWidth=2.2; ctx.strokeStyle=BR_INK; ctx.stroke();
  rr(x+mw/2-tw/2,fy+2,tw,20,8); ctx.fillStyle='#3a2418'; ctx.fill(); ctx.lineWidth=2.2; ctx.strokeStyle=BR_INK; ctx.stroke();
  T(label,x+mw/2,fy+12,10.5,'#fff4c8','center',0);
  if(tg){ let obj='목표: '+tg.n; ctx.font='800 10px '+FONT; const maxW=fw-14; if(ctx.measureText(obj).width>maxW){ while(obj.length>4&&ctx.measureText(obj+'…').width>maxW) obj=obj.slice(0,-1); obj+='…'; } T(obj,x+mw/2,fy+34,10,'#6a4420','center',0); }
};

tbDrawProp=function(p){ const K=typeof tbK==='function'?tbK():null; if(K&&K.prop&&K.prop(p)) return; const s=tbPS(p.y)*(p.sm?0.8:1); ctx.save(); ctx.translate(p.x,p.y); ctx.scale(s,s);
  if(p.k==='crate'||p.k==='crate2'){ const z=p.k==='crate2'?1.25:1; caCrate(0,2,z); if(z>1) caCrate(16,-2,0.72); }
  else if(p.k==='cactus') caCactus(0,2,1.05);
  else caRock(0,0,p.r,'#d2a56e');
  ctx.restore(); };

if(typeof awChunk==='function'){
  const _awChunk=awChunk;
  awChunk=function(i,j,m){
    const c=_awChunk(i,j,m);
    if((m||'a1w')!=='a1w'||c._s3) return c;
    const g=c.getContext('2d'), S=(typeof AW_GS==='number'?AW_GS:1.25), CS=(typeof AW_CS==='number'?AW_CS:512);
    g.save(); g.setTransform(S,0,0,S,0,0);
    const rnd=seeded(i*917+j*313+11);
    for(let k=0;k<36;k++){
      g.globalAlpha=0.08+rnd()*0.08; g.fillStyle=rnd()<0.55?'#fff1c4':'#c49258';
      g.beginPath(); g.ellipse(rnd()*CS, rnd()*CS, 18+rnd()*36, 3.5+rnd()*6, rnd()*0.8-0.4, 0, 6.28); g.fill();
    }
    g.restore(); c._s3=1; return c;
  };
}
if(typeof AW_CFG!=='undefined'&&AW_CFG.a1w){ AW_CFG.a1w.pal.base='#e6c48a'; AW_CFG.a1w._CH.clear(); }
