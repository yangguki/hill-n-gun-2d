/* HILL N GUN · Concept B (Brawl-pop 2.5D cartoon) playable sample.
   Self-contained canvas game. Main demo is untouched. */
(()=>{
const INK='#261910', FONT='system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
const cv=document.getElementById('c'), ctx=cv.getContext('2d');
const mini=document.getElementById('mini'), mctx=mini.getContext('2d');
const WORLD={w:1680,h:940}, CLIFF=168;
let W=1280,H=720,dpr=1,zoom=1;
let t=0, paused=false, musicOn=true, sfxOn=true, fxOn=true;
let camX=0, camY=0;
const keys={};
const mouse={x:0,y:0,down:false,aim:false};
const joy={on:false,id:-1,x:0,y:0};
const audio={ctx:null};

function resize(){
  W=innerWidth; H=innerHeight; dpr=Math.min(devicePixelRatio||1,2.25);
  zoom=Math.min(1, H/560);
  cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr);
}
function toWorld(cx,cy){ return [cx/zoom+camX, cy/zoom+camY]; }
addEventListener('resize',resize); resize();

function beep(freq,dur,type,vol){
  if(!sfxOn) return;
  try{
    if(!audio.ctx) audio.ctx=new (window.AudioContext||window.webkitAudioContext)();
    const a=audio.ctx, o=a.createOscillator(), g=a.createGain();
    o.type=type||'square'; o.frequency.value=freq; g.gain.value=vol||0.04;
    o.connect(g); g.connect(a.destination); o.start();
    g.gain.exponentialRampToValueAtTime(0.0001,a.currentTime+dur);
    o.stop(a.currentTime+dur);
  }catch(e){}
}

function rr(x,y,w,h,r){
  ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}
function fillStroke(col,lw){ ctx.fillStyle=col; ctx.fill(); ctx.lineWidth=lw||3; ctx.strokeStyle=INK; ctx.lineJoin='round'; ctx.stroke(); }
function ell(x,y,rx,ry,col,lw){ ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,6.283); fillStroke(col,lw); }
function shadow(x,y,rx,ry,a){
  ctx.save(); ctx.translate(x,y); ctx.scale(1,(ry||rx*0.34)/Math.max(1,rx));
  const g=ctx.createRadialGradient(0,0,0,0,0,rx);
  g.addColorStop(0,'rgba(91,58,40,'+(a||0.4)+')'); g.addColorStop(1,'rgba(91,58,40,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,rx,0,6.283); ctx.fill(); ctx.restore();
}
function hi(x,y,rx,ry,rot){
  ctx.save(); ctx.globalAlpha=0.45; ctx.fillStyle='#fff8e4';
  ctx.beginPath(); ctx.ellipse(x,y,rx,ry,rot||0,0,6.283); ctx.fill(); ctx.restore();
}
function star(x,y,r,rot){
  ctx.beginPath();
  for(let i=0;i<10;i++){ const a=(rot||0)-Math.PI/2+i*Math.PI/5, rr2=i%2?r*0.42:r; ctx.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2); }
  ctx.closePath();
}
function txt(s,x,y,sz,col,al,ol){
  ctx.font='900 '+sz+'px '+FONT; ctx.textAlign=al||'left'; ctx.textBaseline='middle';
  if(ol){ ctx.lineWidth=ol; ctx.strokeStyle=INK; ctx.lineJoin='round'; ctx.strokeText(s,x,y); }
  ctx.fillStyle=col; ctx.fillText(s,x,y);
}
function ring(x,y,rx,ry,col){
  ctx.save(); ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,6.283);
  ctx.lineWidth=5; ctx.strokeStyle=INK; ctx.stroke();
  ctx.lineWidth=3.2; ctx.strokeStyle=col; ctx.stroke();
  ctx.globalAlpha=0.35; ctx.lineWidth=8; ctx.stroke(); ctx.restore();
}

/* ---------- props ---------- */
function cactus(x,y,s){
  s=s||1; ctx.save(); ctx.translate(x,y); ctx.scale(s,s); shadow(2,6,22,7,0.4);
  const arm=(sd,ay,up)=>{
    ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.beginPath(); ctx.moveTo(sd*6,ay); ctx.lineTo(sd*18,ay); ctx.quadraticCurveTo(sd*21,ay,sd*21,ay-up);
    ctx.lineWidth=11; ctx.strokeStyle=INK; ctx.stroke();
    ctx.lineWidth=6.6; ctx.strokeStyle='#3f9a52'; ctx.stroke();
    ctx.lineWidth=1.8; ctx.strokeStyle='rgba(214,255,196,.7)';
    ctx.beginPath(); ctx.moveTo(sd*18.4,ay-1); ctx.lineTo(sd*18.4,ay-up+3); ctx.stroke();
  };
  arm(-1,-20,20); arm(1,-28,24);
  rr(-9,-50,18,52,9); fillStroke('#46b05c',3.1);
  ctx.save(); rr(-9,-50,18,52,9); ctx.clip();
  ctx.fillStyle='rgba(20,70,36,.28)'; ctx.fillRect(2,-50,10,54);
  ctx.fillStyle='rgba(220,255,200,.45)'; ctx.fillRect(-7.2,-46,2.8,40);
  ctx.restore();
  ctx.strokeStyle='rgba(24,80,40,.55)'; ctx.lineWidth=1.4;
  for(const xx of[-3.6,0.2,3.8]){ ctx.beginPath(); ctx.moveTo(xx,-46); ctx.lineTo(xx,-2); ctx.stroke(); }
  hi(-3,-42,4,2,-0.4); ctx.restore();
}
function bush(x,y,s){
  s=s||1; ctx.save(); ctx.translate(x,y); ctx.scale(s,s); shadow(1,5,18,6,0.34);
  for(const [dx,dy,r,c] of [[-9,-8,10,'#3d8c46'],[9,-10,10.2,'#4aa356'],[0,-18,11.4,'#5cb864']]){
    ctx.beginPath(); ctx.arc(dx,dy,r,0,6.283); fillStroke(c,2.5);
  }
  hi(-5,-20,4.6,2.4,-0.4); ctx.restore();
}
function rock(x,y,r,col){
  r=r||16; col=col||'#e2c49a'; shadow(x+4,y+r*0.38,r*1.28,r*0.4,0.4);
  ctx.beginPath();
  ctx.moveTo(x-r,y+r*0.22); ctx.lineTo(x-r*0.72,y-r*0.48); ctx.lineTo(x-r*0.12,y-r*1.02);
  ctx.lineTo(x+r*0.52,y-r*0.78); ctx.lineTo(x+r*1.02,y-r*0.02); ctx.lineTo(x+r*0.7,y+r*0.36); ctx.closePath();
  fillStroke(col,3);
  ctx.beginPath(); ctx.moveTo(x-r*0.12,y-r*1.02); ctx.lineTo(x+r*0.52,y-r*0.78); ctx.lineTo(x+r*0.08,y-r*0.22); ctx.lineTo(x-r*0.42,y-r*0.28); ctx.closePath();
  ctx.fillStyle='rgba(255,244,214,.55)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x+r*0.08,y-r*0.22); ctx.lineTo(x+r*1.02,y-r*0.02); ctx.lineTo(x+r*0.7,y+r*0.36); ctx.lineTo(x+r*0.02,y+r*0.16); ctx.closePath();
  ctx.fillStyle='rgba(91,58,40,.28)'; ctx.fill();
}
function crate(x,y,s){
  s=s||1; ctx.save(); ctx.translate(x,y); ctx.scale(s,s); shadow(3,13,20,6,0.36);
  rr(-15,-4,30,16,2); fillStroke('#b88448',2.4);
  rr(-15,-18,30,18,3); fillStroke('#d7a15c',2.8);
  ctx.save(); rr(-15,-18,30,18,3); ctx.clip();
  ctx.fillStyle='rgba(91,58,40,.22)'; ctx.fillRect(6,-18,10,20);
  ctx.strokeStyle='rgba(90,50,25,.75)'; ctx.lineWidth=2;
  for(const yy of[-12,-6]){ ctx.beginPath(); ctx.moveTo(-13,yy); ctx.lineTo(13,yy); ctx.stroke(); }
  ctx.fillStyle='rgba(255,236,190,.4)'; ctx.fillRect(-13,-16,26,3);
  ctx.restore(); ctx.restore();
}
function barrel(x,y){
  shadow(x+2,y+3,16,5,0.34);
  rr(x-10,y-28,20,28,6); fillStroke('#c49258',2.6);
  ctx.save(); rr(x-10,y-28,20,28,6); ctx.clip();
  ctx.fillStyle='rgba(91,58,40,.24)'; ctx.fillRect(x+2,y-28,8,28); ctx.restore();
  ctx.strokeStyle=INK; ctx.lineWidth=1.9;
  ctx.beginPath(); ctx.moveTo(x-10,y-20); ctx.lineTo(x+10,y-20); ctx.moveTo(x-10,y-9); ctx.lineTo(x+10,y-9); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x,y-28,10,3.4,0,0,6.283); fillStroke('#e0b878',1.9);
}
function fence(x,y,n){
  n=n||5;
  for(let i=0;i<n;i++){ shadow(x+i*18+3,y+5,8,3,0.28); rr(x+i*18,y-24,7,28,2); fillStroke('#a86a38',2.4);
    ctx.fillStyle='rgba(255,220,160,.38)'; ctx.fillRect(x+i*18+1.4,y-22,1.7,22); }
  rr(x-2,y-16,n*18,5.4,2); fillStroke('#d4a05c',2.2);
  rr(x-2,y-7,n*18,5.4,2); fillStroke('#c4924e',2.2);
}
function wheel(x,y,r){
  ctx.beginPath(); ctx.arc(x,y,r,0,6.283); fillStroke('#8a542c',2.8);
  ctx.beginPath(); ctx.arc(x,y,r*0.78,0,6.283); ctx.fillStyle='#e0b46a'; ctx.fill();
  ctx.strokeStyle=INK; ctx.lineWidth=1.8; ctx.lineCap='round';
  for(let k=0;k<8;k++){ const a=k*Math.PI/4+0.18; ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*r*0.16,y+Math.sin(a)*r*0.16); ctx.lineTo(x+Math.cos(a)*r*0.74,y+Math.sin(a)*r*0.74); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(x,y,r*0.2,0,6.283); fillStroke('#f3d7a0',1.7);
  hi(x-r*0.28,y-r*0.3,r*0.16,r*0.12,0);
}
function wagon(x,y){
  ctx.save(); ctx.translate(x,y); shadow(2,18,62,14,0.42);
  barrel(-58,14); crate(58,16,0.95); crate(80,20,0.72);
  rr(-52,-8,104,22,4); fillStroke('#c48445',2.8);
  ctx.fillStyle='rgba(91,58,40,.22)'; ctx.fillRect(12,-6,34,18);
  ctx.strokeStyle='rgba(90,50,25,.55)'; ctx.lineWidth=1.6;
  for(const yy of[-2,4]){ ctx.beginPath(); ctx.moveTo(-48,yy); ctx.lineTo(48,yy); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-50,-8); ctx.quadraticCurveTo(-52,-74,0,-78); ctx.quadraticCurveTo(52,-74,50,-8); ctx.closePath();
  fillStroke('#fff6e4',3);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-50,-8); ctx.quadraticCurveTo(-52,-74,0,-78); ctx.quadraticCurveTo(52,-74,50,-8); ctx.closePath(); ctx.clip();
  ctx.fillStyle='#7ddec8'; ctx.fillRect(-52,-22,104,9);
  ctx.fillStyle='rgba(255,255,255,.4)'; ctx.fillRect(-42,-70,84,5);
  ctx.fillStyle='rgba(91,58,40,.12)'; ctx.fillRect(16,-72,32,64);
  ctx.restore();
  wheel(-30,12,16); wheel(30,12,16);
  ctx.restore();
  badge(x,y-96,'상점 마차');
}
function badge(x,y,s){
  ctx.font='900 12px '+FONT; const w=Math.max(72,ctx.measureText(s).width+18);
  rr(x-w/2,y-11,w,22,11); fillStroke('#7ddec8',2.4);
  txt(s,x,y+0.5,12,INK,'center');
}
function signpost(x,y){
  shadow(x+1,y+3,16,4.5,0.3);
  rr(x-3.6,y-62,7.2,62,2); fillStroke('#8a542c',2.3);
  ctx.beginPath(); ctx.moveTo(x-8,y-56); ctx.lineTo(x+78,y-56); ctx.lineTo(x+90,y-45); ctx.lineTo(x+78,y-34); ctx.lineTo(x-8,y-34); ctx.closePath();
  fillStroke('#e8c07a',2.3);
  txt('★ Lv4 필요 붉은 협곡',x+38,y-45,11,INK,'center');
}
function tuft(x,y,s){
  ctx.save(); ctx.translate(x,y); ctx.scale(s||1,s||1); ctx.lineCap='round';
  ctx.strokeStyle='#5f9344'; ctx.lineWidth=1.8;
  ctx.beginPath(); ctx.moveTo(-3.2,0); ctx.quadraticCurveTo(-4.4,-8,-2.2,-11); ctx.moveTo(0,0); ctx.quadraticCurveTo(0.2,-9,1.2,-13); ctx.moveTo(3.2,0); ctx.quadraticCurveTo(4.4,-7,3.2,-10); ctx.stroke();
  ctx.restore();
}
function mine(x,y){
  ctx.save(); ctx.translate(x,y); shadow(4,30,120,22,0.44);
  ctx.beginPath(); ctx.moveTo(-118,24); ctx.lineTo(-108,-36); ctx.lineTo(-70,-84); ctx.lineTo(-16,-114); ctx.lineTo(42,-106); ctx.lineTo(88,-66); ctx.lineTo(116,-16); ctx.lineTo(110,24); ctx.closePath();
  fillStroke('#d7a56c',3.3);
  ctx.save(); ctx.clip();
  ctx.fillStyle='rgba(255,230,180,.3)'; ctx.fillRect(-108,-78,96,48);
  ctx.fillStyle='rgba(91,58,40,.24)'; ctx.fillRect(28,-64,92,88);
  const bands=['#f0c48a','#d49258','#e8b878','#c47a45','#ddb07a'];
  for(let i=0;i<bands.length;i++){ ctx.globalAlpha=0.35; ctx.fillStyle=bands[i]; ctx.fillRect(-120,-100+i*24,240,12); }
  ctx.globalAlpha=1; ctx.restore();
  rr(-46,-6,11,36,2); fillStroke('#8a542c',2.3); rr(35,-6,11,36,2); fillStroke('#8a542c',2.3); rr(-50,-16,100,11,2); fillStroke('#a86a38',2.3);
  ctx.beginPath(); ctx.moveTo(-34,24); ctx.quadraticCurveTo(-34,-46,0,-54); ctx.quadraticCurveTo(34,-46,34,24); ctx.closePath();
  ctx.fillStyle='#241810'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle=INK; ctx.stroke();
  ctx.fillStyle='rgba(255,210,120,.14)'; ctx.beginPath(); ctx.moveTo(-18,24); ctx.quadraticCurveTo(-16,-20,0,-26); ctx.quadraticCurveTo(8,-8,6,24); ctx.fill();
  for(let k=0;k<3;k++){ star(-28+k*28,-78,11,0.15); fillStroke('#ffe34c',2); }
  ctx.restore();
}
function rails(x,y){
  ctx.save(); ctx.lineCap='round';
  const pts=[[x,y+18],[x-18,y+70],[x-8,y+128],[x+22,y+188]];
  for(let i=0;i<pts.length-1;i++){
    const a=pts[i], b=pts[i+1], l=Math.hypot(b[0]-a[0],b[1]-a[1])||1, nx=-(b[1]-a[1])/l*11, ny=(b[0]-a[0])/l*11;
    ctx.strokeStyle='rgba(91,58,40,.28)'; ctx.lineWidth=16;
    ctx.beginPath(); ctx.moveTo(a[0],a[1]+4); ctx.lineTo(b[0],b[1]+4); ctx.stroke();
    ctx.strokeStyle='#5c4634'; ctx.lineWidth=4.6;
    for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(a[0]+nx*s,a[1]+ny*s); ctx.lineTo(b[0]+nx*s,b[1]+ny*s); ctx.stroke(); }
    for(let q=0.08;q<1;q+=0.16){ const px=a[0]+(b[0]-a[0])*q, py=a[1]+(b[1]-a[1])*q;
      ctx.beginPath(); ctx.moveTo(px-nx*1.9,py-ny*1.9); ctx.lineTo(px+nx*1.9,py+ny*1.9); ctx.strokeStyle='#8a6844'; ctx.lineWidth=5.4; ctx.stroke(); }
  }
  ctx.restore();
}
function northCliff(){
  ctx.save();
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(WORLD.w,0); ctx.lineTo(WORLD.w,CLIFF-16);
  for(let x=WORLD.w;x>=0;x-=16){ const wob=Math.sin(x*0.016)*8+Math.sin(x*0.037)*5; ctx.lineTo(x,CLIFF-8+wob); }
  ctx.closePath();
  const g=ctx.createLinearGradient(0,0,0,CLIFF);
  g.addColorStop(0,'#6e4028'); g.addColorStop(0.22,'#a86438'); g.addColorStop(0.48,'#d49258'); g.addColorStop(0.74,'#e8b878'); g.addColorStop(1,'#f3d7a4');
  ctx.fillStyle=g; ctx.fill();
  ctx.save(); ctx.clip();
  const bands=[['#8a5230',0],['#c9844e',26],['#e0a86a',54],['#f0c48a',86],['#ddb07a',112]];
  for(const [col,yy] of bands){ ctx.fillStyle=col; ctx.globalAlpha=0.42; ctx.fillRect(0,yy,WORLD.w,18); }
  ctx.globalAlpha=1;
  ctx.strokeStyle='rgba(38,25,16,.28)'; ctx.lineWidth=1.7;
  for(let x=0;x<WORLD.w;x+=46){ ctx.beginPath(); ctx.moveTo(x,4); ctx.lineTo(x+7,CLIFF-16); ctx.stroke(); }
  ctx.fillStyle='rgba(255,236,196,.22)'; ctx.fillRect(0,8,WORLD.w,10);
  ctx.restore();
  ctx.beginPath();
  for(let x=0;x<=WORLD.w;x+=16){ const wob=Math.sin(x*0.016)*8+Math.sin(x*0.037)*5; if(x===0) ctx.moveTo(x,CLIFF-8+wob); else ctx.lineTo(x,CLIFF-8+wob); }
  ctx.strokeStyle=INK; ctx.lineWidth=3.6; ctx.stroke();
  ctx.fillStyle='rgba(91,58,40,.28)';
  ctx.beginPath();
  for(let x=0;x<=WORLD.w;x+=16){ const wob=Math.sin(x*0.016)*8+Math.sin(x*0.037)*5; if(x===0) ctx.moveTo(x,CLIFF-6+wob); else ctx.lineTo(x,CLIFF-4+wob); }
  ctx.lineTo(WORLD.w,CLIFF+18); ctx.lineTo(0,CLIFF+18); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/* ---------- characters ---------- */
function drawHero(h){
  const moving=Math.hypot(h.vx,h.vy)>0.12, rolling=h.roll>0;
  const ph=h.step, sq=moving?Math.sin(ph*2)*0.06:Math.sin(t*3)*0.025;
  ctx.save(); ctx.translate(h.x,h.y);
  shadow(1,16,28,9,0.46);
  ring(0,14,28,10,'#3ad6d2');
  ctx.scale(1.72,1.72);
  if(rolling){ const f=1-h.roll/0.32; ctx.translate(0,-4-Math.sin(f*Math.PI)*6); ctx.rotate(f*-6.28*(h.rdx>=0?-1:1)); ctx.scale(0.9,0.9); }
  else { ctx.translate(0,moving?-Math.abs(Math.sin(ph))*2.4:0); ctx.scale(1-sq,1+sq); }
  if(h.inv>0&&!rolling&&Math.floor(t*20)%2===0) ctx.globalAlpha=0.55;
  const lg=moving&&!rolling?Math.sin(ph)*3:0;
  ell(-6,16-Math.max(0,lg),5.6,4,'#5a3420',2.5); ell(6,16-Math.max(0,-lg),5.6,4,'#5a3420',2.5);
  ctx.beginPath(); ctx.moveTo(-16,-2); ctx.lineTo(16,-2); ctx.lineTo(20,16); ctx.lineTo(-20,16); ctx.closePath(); fillStroke('#f7f1de',3.2);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-16,-2); ctx.lineTo(16,-2); ctx.lineTo(20,16); ctx.lineTo(-20,16); ctx.closePath(); ctx.clip();
  ctx.fillStyle='#3ec8c0'; ctx.fillRect(-22,3,44,3.2);
  ctx.fillStyle='#f7f0dc'; ctx.fillRect(-22,6.4,44,2.6);
  ctx.fillStyle='#3ec8c0'; ctx.fillRect(-22,9.2,44,2.7);
  ctx.fillStyle='rgba(91,58,40,.16)'; ctx.fillRect(6,-2,16,18);
  ctx.restore();
  star(0,4.2,6.2,0); fillStroke('#ffe14a',1.8); star(0,4.2,2.5,0); ctx.fillStyle='#fff6c0'; ctx.fill();
  ell(0,-16,18.4,16.2,'#ffe0c0',3.5);
  hi(-6,-23,6.2,3.3,-0.4);
  ell(-11,-10.5,3.6,2.3,'rgba(255,140,150,.5)',0); ell(11,-10.5,3.6,2.3,'rgba(255,140,150,.5)',0);
  ctx.beginPath(); ctx.moveTo(-16,-18); ctx.quadraticCurveTo(-8,-13,-2,-21); ctx.quadraticCurveTo(6,-15,16,-18); ctx.lineTo(16,-23); ctx.lineTo(-16,-23); ctx.closePath(); fillStroke('#8a5534',2.5);
  for(const s of[-1,1]){ ell(s*6.2,-12,2.8,3.7,INK,0); ell(s*6.2-0.8,-13.5,1.1,1.1,'#fff',0); }
  ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,-7,3.2,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
  ctx.save(); ctx.translate(0,-27); ctx.rotate(-0.06+(moving?Math.sin(ph)*0.03:0));
  ctx.beginPath(); ctx.ellipse(0,2,28,7.6,0,0,6.283); fillStroke('#c48a48',3.2);
  ctx.beginPath(); ctx.moveTo(-12.5,2); ctx.quadraticCurveTo(-13.5,-17,-5,-17); ctx.quadraticCurveTo(0,-10,5,-17); ctx.quadraticCurveTo(13.5,-17,12.5,2); ctx.closePath(); fillStroke('#d4a05a',3.2);
  hi(-4,-11,5.2,2.3,-0.3);
  ctx.fillStyle='#5fe0c4'; rr(-12.5,-3.4,25,5,1.6); ctx.fill(); ctx.lineWidth=1.7; ctx.strokeStyle=INK; ctx.stroke();
  ctx.restore();
  if(!rolling){
    ctx.save(); ctx.translate(0,4); const a=h.aim, flp=Math.cos(a)<0; ctx.rotate(a); ctx.translate(-(h.recoil||0)*4,0); if(flp) ctx.scale(1,-1);
    rr(4,-3,22,6,2); fillStroke('#8aa0b4',1.9); rr(-6,-4,12,7,2); fillStroke('#8a542c',1.7);
    ell(2,1,4.4,4.2,'#ffe0c4',2.3); ctx.restore();
  }
  ctx.restore();
}
function drawOutlaw(e,boss){
  const s=boss?1.92:1.48;
  ctx.save(); ctx.translate(e.x,e.y); if(e.face<0) ctx.scale(-1,1); ctx.scale(s,s);
  shadow(1,18,boss?28:22,8,0.44);
  ring(0,16,boss?30:22,boss?11:8, boss?'#ffb03a':'#c9a0ff');
  ell(-6.4,16,5.2,3.6,'#2a2430',2.3); ell(6.4,16,5.2,3.6,'#2a2430',2.3);
  ctx.beginPath(); ctx.moveTo(-15,-4); ctx.lineTo(15,-4); ctx.lineTo(21,17); ctx.lineTo(-21,17); ctx.closePath();
  fillStroke(boss?'#3a2a58':'#4a3a68',3.2);
  ctx.save(); ctx.translate(12,3); ctx.rotate(-0.58); rr(-2,-2.4,28,4.6,1.6); fillStroke('#8aa0b4',1.9); rr(-10,-3,10,5.4,1.5); fillStroke('#8a542c',1.7); ctx.restore();
  ell(0,-15,16.8,15,'#7aa0c8',3.2); hi(-5,-21,5.2,2.5,-0.4);
  ctx.beginPath(); ctx.moveTo(-16,-8); ctx.quadraticCurveTo(0,6,16,-8); ctx.lineTo(13,2); ctx.quadraticCurveTo(0,12,-13,2); ctx.closePath();
  fillStroke('#3ec8c0',2.7);
  for(const sx of[-1,1]){ ell(sx*6.2,-14,2.6,3.3,'#fff4c8',1.2); ell(sx*6.2,-14,1.25,1.65,INK,0);
    ctx.strokeStyle=INK; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(sx*6-4,-19.2+sx*1.2); ctx.lineTo(sx*6+4,-19.2-sx*1.2); ctx.stroke(); }
  ctx.save(); ctx.translate(0,-27);
  ctx.beginPath(); ctx.ellipse(0,2,boss?33:28,boss?8.4:7.4,0,0,6.283); fillStroke('#1e1a24',3.2);
  ctx.beginPath(); ctx.moveTo(-13,2); ctx.quadraticCurveTo(-14,-17,-5,-17); ctx.quadraticCurveTo(0,-10,5,-17); ctx.quadraticCurveTo(14,-17,13,2); ctx.closePath(); fillStroke('#2a2430',3.2);
  hi(-4,-11,4.8,2.1,-0.3);
  ctx.fillStyle=boss?'#e0b040':'#3aa8a0'; rr(-13,-3.2,26,4.6,1.5); ctx.fill();
  ctx.restore(); ctx.restore();
  if(boss){
    const w=64; rr(e.x-w/2,e.y-108,w,10,4); ctx.fillStyle=INK; ctx.fill();
    rr(e.x-w/2+1.5,e.y-106.5,(w-3)*Math.max(0,e.hp/e.max),7,3); ctx.fillStyle='#ffd24c'; ctx.fill();
    badge(e.x,e.y-124,'무법자단 두목');
  } else if(e.hp<e.max){
    const w=36; rr(e.x-w/2,e.y-72,w,7,3); ctx.fillStyle=INK; ctx.fill();
    rr(e.x-w/2+1,e.y-71,(w-2)*Math.max(0,e.hp/e.max),5,2); ctx.fillStyle='#ffd24c'; ctx.fill();
  }
}
function drawBat(e){
  const fl=Math.sin(t*18+e.ph);
  ctx.save(); ctx.translate(e.x,e.y+Math.sin(t*4+e.ph)*4);
  shadow(6,22,18,6,0.3);
  ctx.scale(1.55,1.55);
  for(const s of[-1,1]){ ctx.save(); ctx.scale(s,1);
    ctx.beginPath(); ctx.moveTo(4,-2); ctx.quadraticCurveTo(16,-14-fl*6,30,-3-fl*8); ctx.quadraticCurveTo(18,1,23,8-fl*2); ctx.quadraticCurveTo(13,3,10,10); ctx.quadraticCurveTo(8,2,4,4); ctx.closePath();
    fillStroke('#7a62a8',2.8);
    ctx.beginPath(); ctx.moveTo(8,-1); ctx.quadraticCurveTo(16,-8-fl*4,24,-2-fl*5); ctx.quadraticCurveTo(16,0,14,4); ctx.closePath(); ctx.fillStyle='rgba(255,230,255,.32)'; ctx.fill();
    ctx.restore(); }
  ell(0,1,12,10.2,'#b7a4dc',3.1);
  for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*3,-8); ctx.lineTo(s*7.4,-18); ctx.lineTo(s*9,-5); ctx.closePath(); fillStroke('#c4b2e6',2.3); }
  for(const s of[-1,1]){ ell(s*4,-1,2.8,3.2,'#fff4a8',1.6); ell(s*4,-0.4,1.2,1.4,INK,0); }
  ctx.restore();
  if(e.hp<e.max){ const w=32; rr(e.x-w/2,e.y-42,w,6,3); ctx.fillStyle=INK; ctx.fill(); rr(e.x-w/2+1,e.y-41,(w-2)*Math.max(0,e.hp/e.max),4,2); ctx.fillStyle='#ffd24c'; ctx.fill(); }
}

/* ---------- world layout ---------- */
const MINE={x:340,y:156}, WAGON={x:780,y:300}, SIGN={x:860,y:620};
const props=[
  {k:'cactus',x:168,y:280,r:16,s:1.15},{k:'cactus',x:430,y:250,r:15,s:1.0},
  {k:'cactus',x:1480,y:280,r:16,s:1.12},{k:'cactus',x:1540,y:520,r:15,s:0.95},
  {k:'cactus',x:220,y:620,r:15,s:1.05},{k:'cactus',x:1280,y:700,r:16,s:1.08},
  {k:'bush',x:250,y:430,r:14,s:1.1},{k:'bush',x:980,y:250,r:13,s:1.0},
  {k:'bush',x:1180,y:560,r:14,s:1.05},{k:'bush',x:520,y:760,r:13,s:0.95},
  {k:'rock',x:360,y:520,r:20},{k:'rock',x:620,y:700,r:18},{k:'rock',x:1120,y:300,r:22},
  {k:'rock',x:1400,y:640,r:19},{k:'rock',x:760,y:820,r:17},{k:'rock',x:1500,y:800,r:18},
  {k:'crate',x:860,y:600,r:16},{k:'barrel',x:890,y:612,r:12},{k:'barrel',x:912,y:608,r:12},
  {k:'crate',x:710,y:318,r:14},{k:'barrel',x:650,y:314,r:12},
  {k:'fence',x:1320,y:430,r:10,n:6},{k:'fence',x:1320,y:560,r:10,n:5},
  {k:'wagon',x:WAGON.x,y:WAGON.y,r:54},{k:'mine',x:MINE.x,y:MINE.y,r:70},
  {k:'sign',x:SIGN.x,y:SIGN.y,r:8}
];
const solids=props.filter(p=>p.k!=='sign'&&p.k!=='bush');

function mulberry(s){ return ()=>{ s=(s*16807)%2147483647; return (s-1)/2147483646; }; }
let GROUND=null;
function bakeGround(){
  const c=document.createElement('canvas'); c.width=WORLD.w; c.height=WORLD.h;
  const g=c.getContext('2d'); const rnd=mulberry(91);
  g.fillStyle='#e8c878'; g.fillRect(0,0,WORLD.w,WORLD.h);
  for(let i=0;i<140;i++){
    const px=rnd()*WORLD.w, py=CLIFF+rnd()*(WORLD.h-CLIFF), rx=80+rnd()*170, ry=28+rnd()*50;
    const grd=g.createRadialGradient(px,py,8,px,py,rx);
    grd.addColorStop(0, rnd()<0.55?'rgba(255,232,180,.5)':'rgba(176,124,68,.2)');
    grd.addColorStop(1,'rgba(232,200,120,0)');
    g.fillStyle=grd; g.beginPath(); g.ellipse(px,py,rx,ry,rnd()*0.8-0.4,0,6.283); g.fill();
  }
  const trail=(pts,w)=>{
    g.lineCap='round'; g.lineJoin='round';
    g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));
    g.strokeStyle='rgba(214,176,112,.55)'; g.lineWidth=w+18; g.stroke();
    g.strokeStyle='#f0d8a0'; g.lineWidth=w; g.stroke();
    g.strokeStyle='rgba(255,240,200,.45)'; g.lineWidth=w*0.4; g.stroke();
  };
  trail([[180,300],[420,380],[700,340],[980,420],[1280,380],[1500,460]],46);
  trail([[700,340],[760,520],[900,640],[860,820]],38);
  trail([[420,380],[380,560],[300,740]],30);
  for(let i=0;i<2800;i++){ g.fillStyle=rnd()<0.5?'rgba(156,112,64,.16)':'rgba(255,244,214,.22)'; g.fillRect(rnd()*WORLD.w, CLIFF+rnd()*(WORLD.h-CLIFF), 1.4, 1.3); }
  for(let i=0;i<110;i++){
    const px=30+rnd()*(WORLD.w-60), py=CLIFF+20+rnd()*(WORLD.h-CLIFF-40);
    g.save(); g.translate(px,py); g.scale(0.8+rnd()*0.4,0.8+rnd()*0.4); g.lineCap='round';
    g.strokeStyle='#5f9344'; g.lineWidth=1.8;
    g.beginPath(); g.moveTo(-3,0); g.quadraticCurveTo(-4,-8,-2,-11); g.moveTo(0,0); g.quadraticCurveTo(0,-9,1,-13); g.moveTo(3,0); g.quadraticCurveTo(4,-7,3,-10); g.stroke();
    g.restore();
  }
  for(let i=0;i<180;i++){ g.beginPath(); g.ellipse(rnd()*WORLD.w, CLIFF+rnd()*(WORLD.h-CLIFF), 3.2, 2.1, 0, 0, 6.283); g.fillStyle='#cbb58a'; g.fill(); }
  GROUND=c;
}
bakeGround();

/* ---------- game state ---------- */
const hero={x:620,y:430,vx:0,vy:0,face:1,aim:0.15,hp:5,max:6,ammo:6,ammoMax:6,reload:0,fire:0,roll:0,rollCd:0,rdx:1,rdy:0,inv:0,hurt:0,step:0,recoil:0,bombs:3,bombCd:0,xp:0.62,cash:240,lv:3};
let foes=[], shots=[], fx=[], nums=[], bombs=[], wave=1, spawnT=0, bossAlive=true;
function makeFoe(kind,x,y){
  if(kind==='boss') return {kind,x,y,hp:160,max:160,r:22,face:-1,ph:0,hit:0,fire:1.2,dead:false,spd:46};
  if(kind==='bat') return {kind,x,y,hp:22,max:22,r:14,face:1,ph:Math.random()*6,hit:0,fire:1.6,dead:false,spd:78};
  return {kind:'outlaw',x,y,hp:48,max:48,r:16,face:1,ph:Math.random()*6,hit:0,fire:1.4+Math.random(),dead:false,spd:62};
}
function resetWave(){
  foes=[
    makeFoe('boss',980,450),
    makeFoe('outlaw',470,360),
    makeFoe('outlaw',1120,540),
    makeFoe('bat',430,290),
    makeFoe('bat',520,270)
  ];
  bossAlive=true; spawnT=0;
}
resetWave();

function cam(){
  const vw=W/zoom, vh=H/zoom;
  camX=Math.max(0,Math.min(WORLD.w-vw, hero.x-vw*0.46));
  camY=Math.max(0,Math.min(WORLD.h-vh, hero.y-vh*0.58));
}
function collide(ent,r){
  ent.x=Math.max(r+8,Math.min(WORLD.w-r-8,ent.x));
  ent.y=Math.max(CLIFF+18,Math.min(WORLD.h-r-6,ent.y));
  for(const p of solids){
    const dx=ent.x-p.x, dy=ent.y-p.y, d=Math.hypot(dx,dy), need=r+(p.r||12);
    if(d<need && d>0.01){ ent.x=p.x+dx/d*need; ent.y=p.y+dy/d*need; }
  }
}
function losBlocked(x0,y0,x1,y1){
  for(const p of solids){
    if(p.k==='fence') continue;
    const dx=x1-x0, dy=y1-y0, l2=dx*dx+dy*dy||1;
    let u=((p.x-x0)*dx+(p.y-y0)*dy)/l2; u=Math.max(0,Math.min(1,u));
    const px=x0+dx*u, py=y0+dy*u;
    if(Math.hypot(px-p.x,py-p.y)<(p.r||12)*0.85) return true;
  }
  return false;
}
function nearestFoe(){
  let best=null, bd=1e9;
  for(const e of foes){ if(e.dead) continue; const d=Math.hypot(e.x-hero.x,e.y-hero.y); if(d<bd){ bd=d; best=e; } }
  return best;
}
function doRoll(){
  if(paused||hero.roll>0||hero.rollCd>0) return;
  let dx=hero.vx, dy=hero.vy, d=Math.hypot(dx,dy);
  if(d<0.1){ dx=Math.cos(hero.aim); dy=Math.sin(hero.aim); d=1; }
  hero.rdx=dx/d; hero.rdy=dy/d; hero.roll=0.32; hero.rollCd=1.05; hero.inv=0.38;
  beep(420,0.08,'triangle',0.03);
}
function doReload(){
  if(paused||hero.reload>0||hero.ammo>=hero.ammoMax) return;
  hero.reload=1.15; beep(280,0.1,'sine',0.03);
}
function doBomb(){
  if(paused||hero.bombs<=0||hero.bombCd>0) return;
  hero.bombs--; hero.bombCd=0.7;
  const tx=hero.x+Math.cos(hero.aim)*90, ty=hero.y+Math.sin(hero.aim)*90;
  bombs.push({x:hero.x,y:hero.y-10,tx,ty,t:0,fly:0.42});
  beep(180,0.12,'sawtooth',0.035);
}
function shoot(){
  if(paused||hero.roll>0||hero.reload>0||hero.fire>0) return;
  if(hero.ammo<=0){ doReload(); return; }
  hero.ammo--; hero.fire=0.22; hero.recoil=1;
  const a=hero.aim, spd=620;
  shots.push({x:hero.x+Math.cos(a)*22, y:hero.y-18+Math.sin(a)*10, vx:Math.cos(a)*spd, vy:Math.sin(a)*spd, team:'hero', life:0.55});
  fx.push({k:'muzzle',x:hero.x+Math.cos(a)*26,y:hero.y-20+Math.sin(a)*10,a,t:0,col:'hero'});
  beep(740,0.06,'square',0.03);
}
function hurtHero(n){
  if(hero.inv>0||hero.roll>0) return;
  hero.hp=Math.max(0,hero.hp-n); hero.inv=0.9; hero.hurt=0.28;
  nums.push({x:hero.x,y:hero.y-50,s:'-'+n,t:0});
  beep(160,0.1,'triangle',0.04);
  if(hero.hp<=0){ hero.hp=hero.max; hero.x=620; hero.y=430; nums.push({x:hero.x,y:hero.y-70,s:'다시!',t:0}); }
}
function hitFoe(e,dmg){
  e.hp-=dmg; e.hit=0.14;
  nums.push({x:e.x+8,y:e.y-46,s:'-'+dmg+'!',t:0});
  fx.push({k:'hit',x:e.x,y:e.y-18,t:0,col:e.kind==='bat'?'foe':'hero'});
  if(e.hp<=0){
    e.dead=true; fx.push({k:'puff',x:e.x,y:e.y,t:0});
    hero.cash+=e.kind==='boss'?40:8; hero.xp=Math.min(1,hero.xp+ (e.kind==='boss'?0.18:0.05));
    if(e.kind==='boss') bossAlive=false;
    beep(520,0.1,'triangle',0.035);
  }
}

function step(dt){
  if(paused) return;
  t+=dt;
  const h=hero;
  let ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;
  let iy=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+joy.y;
  const il=Math.hypot(ix,iy); if(il>1){ ix/=il; iy/=il; }
  h.rollCd=Math.max(0,h.rollCd-dt); h.inv=Math.max(0,h.inv-dt); h.hurt=Math.max(0,h.hurt-dt);
  h.fire=Math.max(0,h.fire-dt); h.bombCd=Math.max(0,h.bombCd-dt); h.recoil=Math.max(0,h.recoil-dt*6);
  if(h.reload>0){ h.reload-=dt; if(h.reload<=0){ h.ammo=h.ammoMax; h.reload=0; } }
  if(h.roll>0){ h.roll-=dt; h.x+=h.rdx*340*dt; h.y+=h.rdy*340*dt; }
  else { h.vx=ix; h.vy=iy; h.x+=ix*168*dt; h.y+=iy*168*dt; if(il>0.1){ h.step+=dt*10; if(Math.abs(ix)>0.1) h.face=ix>0?1:-1; } }
  collide(h,14);
  for(const e of foes){ if(e.dead||e.kind==='bat') continue; const dx=h.x-e.x, dy=h.y-e.y, d=Math.hypot(dx,dy), need=(e.kind==='boss'?52:40); if(d<need&&d>0.01){ h.x=e.x+dx/d*need; h.y=e.y+dy/d*need; } }
  collide(h,14);
  if(mouse.aim){ const [wx,wy]=toWorld(mouse.x,mouse.y); h.aim=Math.atan2(wy-(h.y-16), wx-h.x); }
  else { const n=nearestFoe(); if(n) h.aim=Math.atan2((n.y-16)-(h.y-16), n.x-h.x); }
  if(mouse.down||keys.Space) shoot();

  for(const e of foes){
    if(e.dead) continue;
    e.hit=Math.max(0,e.hit-dt); e.ph+=dt*8; e.fire-=dt;
    const dx=h.x-e.x, dy=h.y-e.y, d=Math.hypot(dx,dy)||1;
    e.face=dx>=0?1:-1;
    if(e.kind==='bat'){
      e.x+=dx/d*e.spd*dt + Math.sin(t*3+e.ph)*20*dt;
      e.y+=dy/d*e.spd*dt + Math.cos(t*2.4+e.ph)*16*dt;
      if(d<22) hurtHero(1);
    } else {
      const want=e.kind==='boss'?150:190;
      if(d>want){ e.x+=dx/d*e.spd*dt; e.y+=dy/d*e.spd*dt; }
      else if(d<90){ e.x-=dx/d*e.spd*0.6*dt; e.y-=dy/d*e.spd*0.6*dt; }
      if(e.fire<=0 && d<340 && !losBlocked(e.x,e.y-16,h.x,h.y-16)){
        e.fire=e.kind==='boss'?0.85:1.35;
        const a=Math.atan2((h.y-16)-(e.y-16), h.x-e.x);
        shots.push({x:e.x+Math.cos(a)*18,y:e.y-16+Math.sin(a)*8,vx:Math.cos(a)*340,vy:Math.sin(a)*340,team:'foe',life:0.9});
        fx.push({k:'muzzle',x:e.x+Math.cos(a)*20,y:e.y-18,a,t:0,col:'foe'});
      }
    }
    collide(e,e.r);
  }

  for(const s of shots){
    s.x+=s.vx*dt; s.y+=s.vy*dt; s.life-=dt;
    if(s.x<0||s.y<0||s.x>WORLD.w||s.y>WORLD.h) s.life=0;
    for(const p of solids){ if(Math.hypot(s.x-p.x,s.y-p.y)<(p.r||12)*0.8){ s.life=0; fx.push({k:'hit',x:s.x,y:s.y,t:0,col:s.team}); } }
    if(s.team==='hero'){
      for(const e of foes){ if(e.dead) continue; if(Math.hypot(s.x-e.x,s.y-(e.y-12))<e.r+8){ s.life=0; hitFoe(e, e.kind==='boss'?28: (e.kind==='bat'?12:16)); } }
    } else if(Math.hypot(s.x-h.x,s.y-(h.y-12))<16){ s.life=0; hurtHero(1); fx.push({k:'hit',x:s.x,y:s.y,t:0,col:'foe'}); }
  }
  shots=shots.filter(s=>s.life>0);

  for(const b of bombs){
    b.t+=dt;
    if(b.t<b.fly){ const u=b.t/b.fly; b.x=h.x+(b.tx-h.x)*u; b.y=h.y-10+(b.ty-(h.y-10))*u - Math.sin(u*Math.PI)*36; }
    else if(!b.boom){
      b.boom=true; fx.push({k:'boom',x:b.tx,y:b.ty,t:0}); beep(90,0.18,'sawtooth',0.05);
      for(const e of foes){ if(e.dead) continue; if(Math.hypot(e.x-b.tx,e.y-b.ty)<78) hitFoe(e, e.kind==='boss'?36:28); }
    }
  }
  bombs=bombs.filter(b=>b.t<b.fly+0.05);

  foes=foes.filter(e=>!e.dead);
  if(!foes.some(e=>e.kind==='boss')){
    spawnT+=dt;
    if(spawnT>2.4){ wave++; resetWave(); nums.push({x:hero.x,y:hero.y-80,s:'웨이브 '+wave,t:0}); }
  } else if(foes.filter(e=>e.kind!=='boss').length<3){
    spawnT+=dt;
    if(spawnT>2.2){ spawnT=0; const side=Math.random()<0.5?-1:1; foes.push(makeFoe(Math.random()<0.45?'bat':'outlaw', hero.x+side*(220+Math.random()*80), hero.y+(Math.random()-0.5)*160)); }
  }

  for(const f of fx) f.t+=dt; fx=fx.filter(f=>f.t<(f.k==='boom'?0.45:f.k==='puff'?0.4:0.16));
  for(const n of nums) n.t+=dt; nums=nums.filter(n=>n.t<0.75);
  cam();
  syncHud();
}

function syncHud(){
  const hearts=document.getElementById('hearts');
  if(hearts.childElementCount!==hero.max){
    hearts.innerHTML='';
    for(let i=0;i<hero.max;i++){
      const d=document.createElement('div'); d.className='heart';
      d.innerHTML='<svg viewBox="0 0 24 22"><path d="M12 20 C4 14 1 9 4 5.5 C6.2 3 9.4 3.4 12 6.2 C14.6 3.4 17.8 3 20 5.5 C23 9 20 14 12 20 Z" stroke="#261910" stroke-width="2" fill="#ff8b9a"/></svg>';
      hearts.appendChild(d);
    }
  }
  [...hearts.children].forEach((el,i)=>{ el.querySelector('path').setAttribute('fill', i<hero.hp?'#ff8b9a':'#3a3450'); });
  document.getElementById('ammoLab').textContent=hero.reload>0?'…':String(hero.ammo);
  document.getElementById('cashLab').textContent='$'+hero.cash;
  document.getElementById('xpBar').style.width=Math.round(hero.xp*100)+'%';
  document.getElementById('lvLab').textContent='Lv'+hero.lv;
}

function drawProp(p){
  if(p.k==='cactus') cactus(p.x,p.y,p.s);
  else if(p.k==='bush') bush(p.x,p.y,p.s);
  else if(p.k==='rock') rock(p.x,p.y,p.r);
  else if(p.k==='crate') crate(p.x,p.y,1);
  else if(p.k==='barrel') barrel(p.x,p.y);
  else if(p.k==='fence') fence(p.x,p.y,p.n);
  else if(p.k==='wagon') wagon(p.x,p.y);
  else if(p.k==='mine') mine(p.x,p.y);
  else if(p.k==='sign') signpost(p.x,p.y);
}
function drawShot(s){
  const a=Math.atan2(s.vy,s.vx);
  ctx.save(); ctx.translate(s.x,s.y); ctx.rotate(a); ctx.lineCap='round';
  if(s.team==='hero'){
    ctx.globalAlpha=0.4; ctx.strokeStyle='#7af0ea'; ctx.lineWidth=16; ctx.beginPath(); ctx.moveTo(-42,0); ctx.lineTo(8,0); ctx.stroke();
    ctx.globalAlpha=0.95; ctx.strokeStyle='#f4fffd'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(-28,0); ctx.lineTo(10,0); ctx.stroke();
    ctx.globalAlpha=1; ctx.beginPath(); ctx.ellipse(0,0,10,4.6,0,0,6.283); fillStroke('#eafff8',1.8);
  } else {
    ctx.globalAlpha=0.35; ctx.strokeStyle='#c9a6ff'; ctx.lineWidth=9; ctx.beginPath(); ctx.moveTo(-22,0); ctx.lineTo(2,0); ctx.stroke();
    ctx.globalAlpha=0.92; ctx.strokeStyle='#e0c8ff'; ctx.lineWidth=3.2; ctx.beginPath(); ctx.moveTo(-16,0); ctx.lineTo(3,0); ctx.stroke();
    ctx.globalAlpha=1; ctx.beginPath(); ctx.ellipse(0,0,6.4,3.2,0,0,6.283); fillStroke('#d8c0ff',1.6);
  }
  ctx.restore();
}
function drawFx(f){
  const q=f.t/(f.k==='boom'?0.45:f.k==='puff'?0.4:0.16);
  ctx.save(); ctx.translate(f.x,f.y); ctx.globalAlpha=1-q;
  if(f.k==='muzzle'){
    ctx.rotate(f.a); star(10,0,f.col==='hero'?24:16,0); fillStroke(f.col==='hero'?'#ffe34c':'#d8c0ff',2.4);
    ctx.beginPath(); ctx.arc(10,0,6,0,6.283); ctx.fillStyle='#fffef2'; ctx.fill();
  } else if(f.k==='hit'){
    star(0,0,20*(1-q)+6,q*2); fillStroke(f.col==='foe'?'#d8c0ff':'#fff6c8',2);
  } else if(f.k==='puff'){
    ctx.beginPath(); ctx.arc(0,-8,10+q*16,0,6.283); ctx.fillStyle='rgba(255,246,220,.8)'; ctx.fill();
    star(6,-16,8,q); fillStroke('#ffe34c',1.4);
  } else if(f.k==='boom'){
    ctx.beginPath(); ctx.arc(0,0,18+q*46,0,6.283); ctx.fillStyle='rgba(255,210,90,.55)'; ctx.fill();
    ctx.lineWidth=4; ctx.strokeStyle=INK; ctx.stroke();
    star(0,0,16,q); fillStroke('#ffe34c',2);
  }
  ctx.restore();
}
function drawPointer(){
  const boss=foes.find(e=>e.kind==='boss'&&!e.dead); if(!boss) return;
  const dx=boss.x-hero.x, dy=boss.y-hero.y, dist=Math.hypot(dx,dy), m=Math.max(1,Math.round(dist/10));
  const a=Math.atan2(dy,dx);
  const px=hero.x+Math.cos(a)*54, py=hero.y+Math.sin(a)*28-8;
  ctx.save(); ctx.translate(px,py); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(16,0); ctx.lineTo(-8,-9); ctx.lineTo(-4,0); ctx.lineTo(-8,9); ctx.closePath();
  fillStroke('#ffe34c',2.2); ctx.restore();
  txt('무법자단 두목 · '+m+'m', boss.x, boss.y+46, 13, '#ffe34c', 'center', 3.6);
}
function drawMini(){
  const mw=mini.width, mh=mini.height;
  mctx.fillStyle='#e8c878'; mctx.fillRect(0,0,mw,mh);
  mctx.fillStyle='#a86438'; mctx.fillRect(0,0,mw,mh*CLIFF/WORLD.h);
  mctx.fillStyle='#f0d8a0'; mctx.fillRect(mw*0.2,mh*0.4,mw*0.6,8);
  const sx=mw/WORLD.w, sy=mh/WORLD.h;
  mctx.fillStyle='#ffe34c'; mctx.beginPath(); mctx.arc(MINE.x*sx,MINE.y*sy,4,0,6.283); mctx.fill();
  const boss=foes.find(e=>e.kind==='boss'&&!e.dead);
  if(boss){ mctx.fillStyle='#f0c040'; mctx.beginPath(); mctx.arc(boss.x*sx,boss.y*sy,4.2,0,6.283); mctx.fill(); }
  mctx.fillStyle='#3ad6d2'; mctx.beginPath(); mctx.arc(hero.x*sx,hero.y*sy,4,0,6.283); mctx.fill();
  mctx.strokeStyle='#fff'; mctx.lineWidth=2;
  mctx.strokeRect(camX*sx, camY*sy, (W/zoom)*sx, (H/zoom)*sy);
}

function draw(){
  const vw=W/zoom, vh=H/zoom;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.fillStyle='#e8c878'; ctx.fillRect(0,0,W,H);
  ctx.setTransform(dpr*zoom,0,0,dpr*zoom,0,0);
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,vw,vh); ctx.clip();
  ctx.translate(-Math.round(camX),-Math.round(camY));
  ctx.drawImage(GROUND,0,0);
  northCliff();
  rails(MINE.x,MINE.y);
  const L=[];
  for(const p of props) L.push({y:p.y,f:()=>drawProp(p)});
  for(const e of foes) L.push({y:e.y,f:()=>{ if(e.hit>0) ctx.globalAlpha=0.7; if(e.kind==='bat') drawBat(e); else drawOutlaw(e,e.kind==='boss'); ctx.globalAlpha=1; }});
  L.push({y:hero.y,f:()=>drawHero(hero)});
  L.sort((a,b)=>a.y-b.y); for(const it of L) it.f();
  for(const s of shots) drawShot(s);
  for(const b of bombs){ ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(b.t*8); rr(-6,-8,12,16,3); fillStroke('#3a3040',2); star(0,-12,5,0); fillStroke('#ffe34c',1.4); ctx.restore(); }
  if(fxOn) for(const f of fx) drawFx(f);
  for(const n of nums){ ctx.globalAlpha=1-Math.max(0,n.t-0.4)/0.35; txt(n.s,n.x,n.y-n.t*26, n.s.indexOf('!')>=0?20:16, '#ffe34c','center',4.2); ctx.globalAlpha=1; }
  drawPointer();
  ctx.restore();
  drawMini();
}

/* ---------- input ---------- */
addEventListener('keydown',e=>{
  keys[e.code]=1;
  if(e.code==='Space'){ e.preventDefault(); }
  if(e.code==='ShiftLeft'||e.code==='ShiftRight') doRoll();
  if(e.code==='KeyR') doReload();
  if(e.code==='KeyQ'||e.code==='KeyE') doBomb();
  if(e.code==='Escape') togglePause();
});
addEventListener('keyup',e=>{ keys[e.code]=0; });
cv.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){ mouse.x=e.clientX; mouse.y=e.clientY; mouse.aim=true; }
});
cv.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'){
    mouse.x=e.clientX; mouse.y=e.clientY; mouse.aim=true;
    if(e.button===2){ doRoll(); return; }
    mouse.down=true; shoot();
  } else shoot();
});
addEventListener('pointerup',()=>{ mouse.down=false; });
cv.addEventListener('contextmenu',e=>e.preventDefault());

const stick=document.getElementById('stick'), knob=document.getElementById('knob');
function setKnob(dx,dy){ knob.style.transform='translate('+dx+'px,'+dy+'px)'; }
stick.addEventListener('pointerdown',e=>{
  joy.on=true; joy.id=e.pointerId; stick.setPointerCapture(e.pointerId); moveJoy(e);
});
stick.addEventListener('pointermove',e=>{ if(joy.on&&e.pointerId===joy.id) moveJoy(e); });
function endJoy(e){ if(e.pointerId===joy.id){ joy.on=false; joy.x=joy.y=0; setKnob(0,0); } }
stick.addEventListener('pointerup',endJoy); stick.addEventListener('pointercancel',endJoy);
function moveJoy(e){
  const r=stick.querySelector('.base').getBoundingClientRect();
  let dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2);
  const d=Math.hypot(dx,dy), m=r.width*0.32; if(d>m){ dx*=m/d; dy*=m/d; }
  joy.x=dx/m; joy.y=dy/m; setKnob(dx,dy);
}
document.getElementById('btnRoll').onclick=doRoll;
document.getElementById('btnReload').onclick=doReload;
document.getElementById('btnBomb').onclick=doBomb;
function togglePause(){ paused=!paused; document.getElementById('pauseOv').classList.toggle('show',paused); }
document.getElementById('btnPause').onclick=togglePause;
document.getElementById('btnResume').onclick=togglePause;
document.getElementById('btnMusic').onclick=function(){ musicOn=!musicOn; this.classList.toggle('off',!musicOn); };
document.getElementById('btnSfx').onclick=function(){ sfxOn=!sfxOn; this.classList.toggle('off',!sfxOn); };
document.getElementById('btnFx').onclick=function(){ fxOn=!fxOn; this.classList.toggle('off',!fxOn); };
document.getElementById('btnBag').onclick=()=>document.getElementById('bagOv').classList.add('show');
document.getElementById('btnBagClose').onclick=()=>document.getElementById('bagOv').classList.remove('show');

syncHud();
let last=performance.now();
function loop(now){
  const dt=Math.min(0.05,(now-last)/1000); last=now;
  if(!window.__freeze) step(dt);
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

window.__brawl={
  hero, get foes(){return foes;}, get shots(){return shots;},
  step, draw, shoot, doRoll, doReload, doBomb,
  pose(){
    hero.x=620; hero.y=430; hero.aim=0.12; hero.ammo=6; hero.hp=5;
    foes=[makeFoe('boss',900,400), makeFoe('bat',430,290), makeFoe('bat',520,270), makeFoe('outlaw',470,360)];
    shots.length=0; fx.length=0; nums.length=0;
    hero.aim=Math.atan2((400-16)-(430-16),900-620);
    shots.push({x:680,y:408,vx:520,vy:-20,team:'hero',life:0.4});
    shots.push({x:860,y:392,vx:-300,vy:16,team:'foe',life:0.4});
    fx.push({k:'muzzle',x:668,y:404,a:0.12,t:0.02,col:'hero'});
    fx.push({k:'hit',x:880,y:378,t:0.03,col:'hero'});
    fx.push({k:'muzzle',x:868,y:388,a:Math.PI,t:0.02,col:'foe'});
    nums.push({x:918,y:330,s:'-28!',t:0.05});
    cam(); syncHud(); draw();
  }
};
if(location.hash==='#shot'){ window.__freeze=true; window.__brawl.pose(); }
})();
