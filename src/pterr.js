/* =================== v18-2 재디자인 3·4단계: 지역 땅 · 소품 · 하늘 · 효과 ===================
   시안(target_topdown)의 두꺼운 윤곽 · 부드러운 그림자 · 차분한 올리브/카키. 전부 그림만 (충돌 · 게임 규칙 그대로)
   테마: 서부(황야 · 이야기 전투 · 대결 '광장') · 조선(대결 '세로 길' · '협곡 다리') · 전시(대결 '큰 들판' · 3대3 광장 · 보스 시험)
   전시 그림: 철모는 둥근 일반 철모 · 태엽 열쇠 · 국적 표시 · 깃발 · 문장 없음 */
const TH_G={west:['#e3cc8e','#d5b97a'],joseon:['#b9b585','#a9a476'],war:['#a8ac6b','#979b5d']};
function terrTheme(){ if(AR&&AR.kind==='vs'){ const m=AR.tmid||AR.mid; if(m==='big'||m==='plaza3') return 'war'; if(m==='tall'||m==='divide') return 'joseon'; } return 'west'; }
// 풀 덤불 (시안의 부드러운 풀 뭉치)
function tuft(x,y,s,c1,c2){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.lineJoin='round';
  for(const [a,l,w] of [[-0.55,9,3.4],[0,12,3.8],[0.55,9,3.4],[-0.25,7,3],[0.3,7.5,3]]){ ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-w,1); ctx.quadraticCurveTo(-w*0.6,-l*0.6,0,-l); ctx.quadraticCurveTo(w*0.6,-l*0.6,w,1); ctx.closePath(); ctx.fillStyle=a===0?c2:c1; ctx.fill(); ctx.lineWidth=1.5; ctx.strokeStyle='rgba(59,42,42,.75)'; ctx.stroke(); ctx.restore(); }
  ctx.restore(); }
function pebble(x,y,r,c){ ctx.beginPath(); ctx.ellipse(x,y,r,r*0.7,0,0,6.28); ctx.fillStyle=c||'#c9b898'; ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle='rgba(59,42,42,.6)'; ctx.stroke(); }
function sandbag(x,y,w,h){ rr(x-w/2,y-h/2,w,h,h/2); const g=ctx.createLinearGradient(0,y-h/2,0,y+h/2); g.addColorStop(0,'#e6d09e'); g.addColorStop(1,'#c4a26a'); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x-w*0.22,y-h*0.28); ctx.lineTo(x-w*0.22,y+h*0.28); ctx.moveTo(x+w*0.22,y-h*0.28); ctx.lineTo(x+w*0.22,y+h*0.28); ctx.strokeStyle='rgba(120,85,45,.55)'; ctx.lineWidth=1.4; ctx.stroke(); }
function sandbagRow(x,y,len,vert){ const n=Math.max(1,Math.round(len/26)); for(let i=0;i<n;i++){ const q=(i+0.5)/n*len; if(vert){ softShadow(ctx,x,y+q+6,14,5,0.22); sandbag(x,y+q,24,12); } else { softShadow(ctx,x+q,y+7,16,5,0.22); sandbag(x+q,y,26,12); } } }
function wireFence(x0,y0,x1,y1){ const L=Math.hypot(x1-x0,y1-y0), n=Math.max(1,Math.round(L/46)); ctx.save(); ctx.lineCap='round';
  for(let i=0;i<=n;i++){ const px=x0+(x1-x0)*i/n, py=y0+(y1-y0)*i/n; softShadow(ctx,px,py+4,7,3,0.25); rr(px-3,py-17,6,20,2); outlineFill('#9a6a3e',2); }
  for(const dy of[-12,-5]){ ctx.beginPath(); for(let i=0;i<=n*6;i++){ const q=i/(n*6), px=x0+(x1-x0)*q, py=y0+(y1-y0)*q+dy+Math.sin(i*1.7)*1.5; i?ctx.lineTo(px,py):ctx.moveTo(px,py); } ctx.lineWidth=3; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=1.3; ctx.strokeStyle='#b8b8b0'; ctx.stroke(); }
  for(let i=0;i<n*3;i++){ const q=(i+0.5)/(n*3), px=x0+(x1-x0)*q, py=y0+(y1-y0)*q-8; ctx.beginPath(); ctx.arc(px,py,4,0,6.28); ctx.lineWidth=1.6; ctx.strokeStyle='rgba(59,42,42,.8)'; ctx.stroke(); }
  ctx.restore(); }
function crater(x,y,r){ ctx.beginPath(); ctx.ellipse(x,y,r*1.12,r*0.8,0,0,6.28); ctx.fillStyle='#b8a77a'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle='rgba(59,42,42,.75)'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x,y+r*0.05,r*0.78,r*0.52,0,0,6.28); const g=ctx.createRadialGradient(x,y+r*0.15,1,x,y,r*0.8); g.addColorStop(0,'#4a3a2a'); g.addColorStop(1,'#6e5a3e'); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke();
  for(let k=0;k<5;k++){ const a=k*1.3+0.4; pebble(x+Math.cos(a)*r*1.05,y+Math.sin(a)*r*0.75,2.2+(k%2),'#cdbb8c'); } }
function bunker(x,y,s){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); softShadow(ctx,0,18,56,12,0.3);
  rr(-48,-26,96,44,14); const g=ctx.createLinearGradient(0,-26,0,18); g.addColorStop(0,'#c4c2b6'); g.addColorStop(1,'#9c9a8e'); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=3.2; ctx.strokeStyle=INK; ctx.stroke();
  rr(-40,-22,80,10,5); ctx.fillStyle='rgba(255,255,255,.28)'; ctx.fill(); rr(-30,-4,60,9,4); ctx.fillStyle='#2e2622'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke();
  for(const dx of[-38,-14,14,38]) sandbag(dx,20,24,11); ctx.restore(); }
function crateDeco(x,y,s){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); softShadow(ctx,0,13,18,5,0.28); rr(-13,-14,26,26,3); outlineFill('#c98f5a',2.8); ctx.strokeStyle='rgba(90,50,25,.65)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-10,-11); ctx.lineTo(10,9); ctx.moveTo(10,-11); ctx.lineTo(-10,9); ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.2)'; ctx.fillRect(-11,-12,22,3); ctx.restore(); }
// 참호 길 (시안의 흙길 + 돌 가장자리 + 나무 받침) — 바닥 그림만, 걸어 다닐 수 있어요
function trench(pts,w){ ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round'; const path=()=>{ ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); };
  path(); ctx.lineWidth=w+12; ctx.strokeStyle=INK; ctx.stroke(); path(); ctx.lineWidth=w+8; ctx.strokeStyle='#cbb68a'; ctx.stroke(); path(); ctx.lineWidth=w; ctx.strokeStyle='#7d5e3e'; ctx.stroke();
  path(); ctx.lineWidth=w*0.45; ctx.strokeStyle='rgba(60,40,25,.35)'; ctx.stroke();
  for(let i=1;i<pts.length;i++){ const [ax,ay]=pts[i-1], [bx,by]=pts[i], L=Math.hypot(bx-ax,by-ay), nx=-(by-ay)/L, ny=(bx-ax)/L; for(let d=30;d<L-10;d+=64){ const px=ax+(bx-ax)*d/L, py=ay+(by-ay)*d/L; ctx.beginPath(); ctx.moveTo(px-nx*w*0.55,py-ny*w*0.55); ctx.lineTo(px+nx*w*0.55,py+ny*w*0.55); ctx.lineWidth=7; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=4; ctx.strokeStyle='#b98a52'; ctx.stroke(); } }
  ctx.restore(); }
// 조선: 소나무 · 돌담 · 한옥 담(기와)
function pine(x,y,s){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); softShadow(ctx,0,4,22,7,0.3); rr(-4,-14,8,18,3); outlineFill('#8a5a38',2.4);
  for(const [yy,w,c] of [[-14,26,'#4f7a4a'],[-28,21,'#5a8a52'],[-40,15,'#68985c']]){ ctx.beginPath(); ctx.moveTo(-w,yy+4); ctx.quadraticCurveTo(0,yy-22,w,yy+4); ctx.quadraticCurveTo(0,yy+10,-w,yy+4); ctx.closePath(); outlineFill(c,2.6); }
  ctx.restore(); }
function stoneWall(x,y,len,vert){ const n=Math.max(1,Math.round(len/20)); for(let i=0;i<n;i++){ const q=(i+0.5)/n*len, px=vert?x:x+q, py=vert?y+q:y; for(const dy of[0,-9]){ ctx.beginPath(); ctx.ellipse(px+(dy?5:0)*(vert?0:1),py+dy+(vert&&dy?5:0),11,6.5,0,0,6.28); ctx.fillStyle=(i+(dy?1:0))%3?'#bdb6a4':'#a9a290'; ctx.fill(); ctx.lineWidth=2.2; ctx.strokeStyle=INK; ctx.stroke(); } } }
function hanokWall(x,y,len){ rr(x,y-16,len,22,3); outlineFill('#efe6d2',2.6); ctx.strokeStyle='rgba(120,90,60,.55)'; ctx.lineWidth=2; for(let px=x+40;px<x+len-10;px+=60){ ctx.beginPath(); ctx.moveTo(px,y-14); ctx.lineTo(px,y+4); ctx.stroke(); }
  rr(x-6,y-26,len+12,12,5); outlineFill('#5d6672',2.8); ctx.fillStyle='rgba(255,255,255,.22)'; ctx.fillRect(x-2,y-24,len+4,3);
  ctx.strokeStyle='rgba(30,30,40,.5)'; ctx.lineWidth=1.6; for(let px=x;px<x+len;px+=12){ ctx.beginPath(); ctx.arc(px+6,y-14,5,0,Math.PI); ctx.stroke(); } }
// 전시: 태엽 양철 병정 (둥근 일반 철모 · 등 뒤 태엽 열쇠 · 표시 없음) — 장식/구경꾼
function toySoldier(x,y,s,t,face){ ctx.save(); ctx.translate(x,y); ctx.scale(s*(face||1),s); softShadow(ctx,0,16,15,5,0.3); const bob=Math.sin(t*4+x*0.1)*1;
  ctx.save(); ctx.translate(-12,-2+bob); ctx.rotate(t*3+x); rr(-2,-2,6,4,1.5); outlineFill('#d9b24a',1.6); ctx.beginPath(); ctx.ellipse(6,-4,4,2.6,0.6,0,6.28); ctx.ellipse(6,4,4,2.6,-0.6,0,6.28); outlineFill('#e6c25a',1.6); ctx.restore();
  ell(-5,15,4.6,3.2,'#5a5448',2.2); ell(5,15,4.6,3.2,'#5a5448',2.2);
  rr(-11,-2+bob,22,16,6); outlineFill('#8d9878',2.8); ctx.fillStyle='rgba(59,42,42,.35)'; ctx.fillRect(-11,6+bob,22,2.4); ell(0,2+bob,2,2,'#d9c27a',1.2);
  ell(0,-12+bob,12.5,11.5,'#f3d6b6',2.8); for(const sx of[-4.5,4.5]) ell(sx,-10+bob,1.8,2.4,INK,0);
  ctx.beginPath(); ctx.ellipse(0,-17+bob,17,6,0,0,6.28); outlineFill('#7f8c9a',2.8); ctx.beginPath(); ctx.ellipse(0,-20+bob,13,10.5,0,Math.PI,0); ctx.closePath(); outlineFill('#94a2b0',2.8); ctx.fillStyle='rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(-4,-25+bob,5,2.4,-0.3,0,6.28); ctx.fill();
  ctx.restore(); }
/* ---- 대결 맵 테마 장식 (vsDrawStatic 에서 · 걷는 곳은 바닥 그림만) ---- */
function terrArenaDeco(th,rnd,x0,x1,y0,y1,ww,wh,cx,cy,area){ if(lowfx()) area*=0.6;
  const tc=th==='war'?['#7f8f4a','#93a45a']:(th==='joseon'?['#7a8f58','#8ea266']:['#a9a85a','#bdb86a']);
  if(th==='war'){ const hy=Math.min(cy,y1-40); trench([[x0+30,hy+70],[cx-160,hy+70],[cx-110,hy-60],[cx+120,hy-60],[cx+170,hy+70],[x1-30,hy+70]],26);
    if(wh>H+40) trench([[cx-40,y0+40],[cx-40,y0+150],[cx+60,y0+190]],22);
    for(let i=0,n=Math.round(7*area);i<n;i++){ const x=x0+40+rnd()*(x1-x0-80), y=y0+40+rnd()*(y1-y0-60); crater(x,y,12+rnd()*12); } }
  else if(th==='joseon'){ for(let i=0,n=Math.round(10*area);i<n;i++){ const x=x0+30+rnd()*(x1-x0-60), y=y0+30+rnd()*(y1-y0-40); for(let k=0;k<3;k++) pebble(x+k*18-18,y+(k%2)*6,6+rnd()*2,'#c9c2ae'); } }
  else { for(let i=0,n=Math.round(10*area);i<n;i++){ const x=x0+20+rnd()*(x1-x0-40), y=y0+20+rnd()*(y1-y0-30); pebble(x,y,2.5+rnd()*3,'#cbb58a'); } }
  for(let i=0,n=Math.round(26*area);i<n;i++){ const x=x0+14+rnd()*(x1-x0-28), y=y0+16+rnd()*(y1-y0-24); tuft(x,y,0.8+rnd()*0.5,tc[0],tc[1]); } }
function terrArenaSides(th,rnd,x0,x1,y0,wh,ww){
  for(const side of[-1,1]){ const ox=side<0?0:x1, w=side<0?x0:ww-x1; if(w<30) continue;
    ctx.fillStyle=th==='war'?'rgba(70,80,40,.25)':'rgba(70,70,50,.2)'; ctx.fillRect(ox,56,w,wh-56);
    if(th==='war'){ let k=0; for(let y=y0+30;y<wh-20;y+=46){ const bx=ox+w/2+(k%2?-8:8); if((k%5)===2&&w>80) bunker(bx,y+10,Math.min(0.62,w/170)); else toySoldier(bx,y,0.78,0,side<0?1:-1); k++; } }
    else { for(let y=y0+20;y<wh-20;y+=58){ pine(ox+w/2+(rnd()-0.5)*w*0.4,y+20,0.7+rnd()*0.25); } } } }
function terrArenaRails(th,x0,x1,y0,y1,wh){
  if(th==='war'){ for(const fx of[x0,x1]) sandbagRow(fx,y0-4,wh-y0-6,true); if(AR.wh>H+1) sandbagRow(x0,y1+12,x1-x0,false); }
  else { for(const fx of[x0,x1]) stoneWall(fx,y0-2,wh-y0,true); if(AR.wh>H+1) stoneWall(x0,y1+12,x1-x0,false); } }
function terrArenaTop(th,x0,x1,y0){ if(th==='war') wireFence(x0,y0+6,x1,y0+6); else hanokWall(x0,y0+8,x1-x0); }
/* ---- 하늘: 복엽기 · 비행선이 지나가며 땅에 그림자 (전시 · 보스 시험) · 저사양이면 그리지 않음 ---- */
function biplaneShape(fill,lw){ const F=(p)=>{ ctx.fillStyle=fill; ctx.fill(); if(lw){ ctx.lineWidth=lw; ctx.strokeStyle=INK; ctx.stroke(); } };
  rr(-40,-8,80,16,7); F(); rr(-6,-26,12,56,6); F(); rr(-28,-4,8,8,3); F(); rr(20,-4,8,8,3); F(); rr(-12,26,24,8,4); F(); }
function zepShape(fill,lw){ ctx.beginPath(); ctx.ellipse(0,0,64,22,0,0,6.28); ctx.fillStyle=fill; ctx.fill(); if(lw){ ctx.lineWidth=lw; ctx.strokeStyle=INK; ctx.stroke(); }
  for(const sy of[-1,1]){ ctx.beginPath(); ctx.moveTo(-50,sy*8); ctx.lineTo(-72,sy*24); ctx.lineTo(-62,sy*4); ctx.closePath(); ctx.fillStyle=fill; ctx.fill(); if(lw){ ctx.lineWidth=lw; ctx.strokeStyle=INK; ctx.stroke(); } } }
function terrSkyLayout(t,vw,vh,opt){ opt=opt||{};
  const av=typeof vsMiniRect==='function'?vsMiniRect():null, pad=18, pHW=32, pHH=42, zHW=74, zHH=30, hudBottom=62;
  let psy=Math.max(vh*(opt.planeY||0.22), hudBottom+pad+pHH), zsy=Math.max(vh*(opt.zepY||0.14), hudBottom+pad+zHH);
  let pLeft=-380, zLeft=-260, zRight=vw+260;
  if(av){ const mR=av.x+av.w+pad, mT=av.y-pad, mB=av.y+av.h+pad;
    if(psy-pHH<mB&&psy+pHH>mT) pLeft=mR+pHW;
    if(zsy-zHH<mB&&zsy+zHH>mT) zLeft=mR+zHW; }
  const pSpan=Math.max(1,(vw+380)-pLeft), zSpan=Math.max(1,zRight-zLeft);
  return {px:pLeft+((t*120)%pSpan), py:psy, zx:zRight-((t*26+(opt.zo||0))%zSpan), zy:zsy, pHW,pHH,zHW,zHH, av, pad, pLeft, zLeft};
}
function terrSky(t,vx,vy,vw,vh,opt){ if(lowfx()) return;
  const L=terrSkyLayout(t,vw,vh,opt), px=vx+L.px, py=vy+L.py, zx=vx+L.zx, zy=vy+L.zy, sh=opt&&opt.noShadow?null:[78,128];
  ctx.save();
  if(L.av){ const A=L.av, p=L.pad; ctx.beginPath(); ctx.rect(vx-2,vy-2,vw+4,vh+4); ctx.rect(vx+A.x-p,vy+A.y-p,A.w+p*2,A.h+p*2); ctx.clip('evenodd'); }
  if(sh){ ctx.save(); ctx.globalAlpha=0.2; ctx.translate(zx+sh[0],zy+sh[1]); zepShape('#2e3a1e',0); ctx.restore(); ctx.save(); ctx.globalAlpha=0.24; ctx.translate(px+sh[0],py+sh[1]); ctx.rotate(Math.PI/2); biplaneShape('#2e3a1e',0); ctx.restore(); }
  ctx.save(); ctx.translate(zx,zy); zepShape('#d9c08a',3); ctx.beginPath(); ctx.ellipse(-6,-8,40,6,0,0,6.28); ctx.fillStyle='rgba(255,255,255,.3)'; ctx.fill(); for(const xx of[-24,0,24]){ ctx.beginPath(); ctx.moveTo(xx,-20); ctx.quadraticCurveTo(xx+4,0,xx,20); ctx.lineWidth=1.6; ctx.strokeStyle='rgba(120,90,50,.5)'; ctx.stroke(); } rr(-12,18,24,8,3); outlineFill('#9a6a3e',2.2); ctx.restore();
  ctx.save(); ctx.translate(px,py); ctx.rotate(Math.PI/2); ctx.scale(0.9,0.9); biplaneShape('#f2c84a',3); ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fillRect(-36,-6,72,3); ctx.beginPath(); ctx.ellipse(0,-30,16,3.4,0,0,6.28); ctx.fillStyle='rgba(80,70,60,.45)'; ctx.fill(); ell(0,-4,5,5,'#8a5a38',2); ctx.restore();
  ctx.restore(); }
/* ---- 4단계 효과 그림 (무작위 없이 그림만) ---- */
function fxMuzzleStar(x,y,a,s,al){ ctx.save(); ctx.globalAlpha=al; ctx.translate(x,y); ctx.rotate(a); ctx.beginPath(); for(let i=0;i<8;i++){ const r=i%2?3.2*s:(i%4===0?11*s:7*s), q=i*Math.PI/4; ctx.lineTo(Math.cos(q)*r+4*s,Math.sin(q)*r); } ctx.closePath(); ctx.fillStyle='#ffe34c'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); ctx.beginPath(); ctx.arc(4*s,0,2.6*s,0,6.28); ctx.fillStyle='#fffbe0'; ctx.fill(); ctx.restore(); }
function fxSmoke(x,y,r,al){ ctx.save(); ctx.globalAlpha=al; for(const [dx,dy,q] of [[-0.55,0.15,0.62],[0.5,0.2,0.58],[0,-0.25,0.75],[0.05,0.25,0.6]]){ ctx.beginPath(); ctx.arc(x+dx*r,y+dy*r,q*r,0,6.28); ctx.fillStyle='#f7f2e6'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle='rgba(120,105,90,.55)'; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(x-r*0.2,y-r*0.4,r*0.22,0,6.28); ctx.fillStyle='rgba(255,255,255,.8)'; ctx.fill(); ctx.restore(); }
function fxBoom(x,y,r,q){ const a=1-q; ctx.save(); const R=r*(0.55+0.6*Math.min(1,q*2.2));
  if(q<0.75){ ctx.globalAlpha=Math.min(1,a*1.6); ctx.beginPath(); for(let i=0;i<16;i++){ const rr2=R*(i%2?0.78:1); ctx.lineTo(x+Math.cos(i/16*6.28)*rr2,y+Math.sin(i/16*6.28)*rr2*0.85); } ctx.closePath(); ctx.fillStyle='#ff9a3c'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle=INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x,y,R*0.62,R*0.52,0,0,6.28); ctx.fillStyle='#ffd23c'; ctx.fill(); ctx.beginPath(); ctx.ellipse(x,y,R*0.3,R*0.25,0,0,6.28); ctx.fillStyle='#fffbe0'; ctx.fill(); }
  ctx.globalAlpha=a; if(!lowfx()) fxSmoke(x,y-q*24,r*0.35+q*r*0.25,a*0.85);
  for(let k=0;k<(lowfx()?4:7);k++){ const ang=k/7*6.28+0.3, d=R*(0.8+q*0.9); starPath(x+Math.cos(ang)*d,y+Math.sin(ang)*d*0.8-q*10,4+3*a,q*6+k); ctx.fillStyle=k%2?'#ffe34c':'#ffb347'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); }
  ctx.restore(); }
// 전시 맵의 바위 엄폐물 → 같은 자리 · 같은 크기 모래주머니 더미 (충돌 그대로)
function drawSandPile(k){ const r=k.r; softShadow(ctx,k.x,k.y+r*0.8,r*1.3,r*0.42,0.32);
  const w=r*0.95, h=r*0.55; for(const [dx,dy] of [[-0.5,0.45],[0.5,0.45],[0,-0.1],[-0.55,-0.6],[0.55,-0.6],[0,-1.05]]) sandbag(k.x+dx*r*0.95,k.y+dy*r*0.85,w,h); }
