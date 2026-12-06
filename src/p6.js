
/* =================== 그리기: 전투 배경 (지역별 캐시) =================== */
let bgA=null, farC=null, lightC=null, lctx=null;
function mkCanvas(w,h,s){ const c=document.createElement('canvas'); c.width=Math.ceil(w*s); c.height=Math.ceil(h*s); const x=c.getContext('2d'); x.scale(s,s); return [c,x]; }
function buildBgArena(){
  const s=scale*dpr; let b; [bgA,b]=mkCanvas(W,H,s); withCtx(b,()=>drawArenaStatic());
  let f; [farC,f]=mkCanvas(W+60,60,s); withCtx(f,()=>drawFar());
  if(REGIONS[AR.ri].dark){ [lightC,lctx]=mkCanvas(W,H,0.5); } else { lightC=null; lctx=null; }
}
function drawFar(){
  const reg=REGIONS[AR.ri], w=W+60;
  const sky=ctx.createLinearGradient(0,0,0,58); sky.addColorStop(0,reg.sky[0]); sky.addColorStop(1,reg.sky[1]); ctx.fillStyle=sky; ctx.fillRect(0,0,w,60);
  const rnd=seeded(7+AR.ri);
  if(reg.id==='mine'){
    ctx.fillStyle='#2a1e30'; for(let x=0;x<w;x+=22){ const hh=8+rnd()*16; ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x+11,hh); ctx.lineTo(x+22,0); ctx.fill(); }
    for(let x=20;x<w;x+=90){ ctx.fillStyle='#6a4a32'; ctx.fillRect(x,8,9,50); ctx.fillRect(x+60,8,9,50); ctx.fillRect(x-4,6,77,9); ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=2; ctx.strokeRect(x,8,9,50); ctx.strokeRect(x+60,8,9,50); ctx.strokeRect(x-4,6,77,9); ctx.fillStyle='rgba(20,10,20,.55)'; ctx.fillRect(x+9,15,51,43); }
    for(let i=0;i<8;i++){ const x=rnd()*w,y=20+rnd()*30; ctx.fillStyle='rgba(180,140,255,.5)'; ctx.beginPath(); ctx.moveTo(x,y-6); ctx.lineTo(x+3,y); ctx.lineTo(x,y+6); ctx.lineTo(x-3,y); ctx.fill(); }
  } else {
    ctx.fillStyle='rgba(255,255,255,.85)'; for(let i=0;i<4;i++){ const x=rnd()*w,y=10+rnd()*18,s=0.7+rnd()*0.6; ctx.beginPath(); ctx.arc(x,y,9*s,0,6.28); ctx.arc(x+11*s,y+2,7*s,0,6.28); ctx.arc(x-11*s,y+3,6*s,0,6.28); ctx.fill(); }
    ctx.beginPath(); ctx.arc(w*0.8,20,12,0,6.28); ctx.fillStyle='rgba(255,250,210,.9)'; ctx.fill();
    for(let layer=0;layer<2;layer++){ ctx.fillStyle=reg.far[layer]; ctx.strokeStyle='rgba(59,42,42,'+(layer?0.9:0.35)+')'; ctx.lineWidth=layer?2.6:1.6;
      let x=-10; while(x<w+10){ const mw=50+rnd()*80, mh=(layer?14:24)+rnd()*(layer?16:18); ctx.beginPath(); ctx.moveTo(x,58); if(reg.id==='canyon'){ ctx.lineTo(x+4,58-mh); ctx.lineTo(x+mw*0.3,58-mh-4); ctx.lineTo(x+mw*0.45,58-mh*0.6); ctx.lineTo(x+mw*0.7,58-mh*0.65); ctx.lineTo(x+mw-4,58-mh); ctx.lineTo(x+mw,58); } else { ctx.lineTo(x+8,58-mh); ctx.lineTo(x+mw-8,58-mh); ctx.lineTo(x+mw,58); } ctx.closePath(); ctx.fill(); ctx.stroke(); x+=mw+(layer?10:-10)+rnd()*30; } }
  }
}
function cactusProp(x,y,s){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); softShadow(ctx,0,2,12,4,0.25); for(const sd of[-1,1]){ ctx.beginPath(); ctx.moveTo(0,-8); ctx.lineTo(sd*9,-8); ctx.lineTo(sd*9,-16-(sd>0?4:0)); ctx.lineWidth=7; ctx.strokeStyle=INK; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.stroke(); ctx.lineWidth=3.6; ctx.strokeStyle='#8fcf7a'; ctx.stroke(); } rr(-5,-24,10,26,5); outlineFill('#8fcf7a',2.6); ctx.strokeStyle='rgba(60,120,60,.45)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(0,-20); ctx.lineTo(0,0); ctx.stroke(); ctx.restore(); }
function rockProp(x,y,r,col){ softShadow(ctx,x,y+r*0.5,r*1.2,r*0.4,0.25); ctx.beginPath(); ctx.moveTo(x-r,y+r*0.5); ctx.lineTo(x-r*0.8,y-r*0.3); ctx.lineTo(x-r*0.2,y-r*0.8); ctx.lineTo(x+r*0.6,y-r*0.6); ctx.lineTo(x+r,y+r*0.5); ctx.closePath(); outlineFill(col||'#c9b090',2.4); ctx.fillStyle='rgba(255,255,255,.25)'; ctx.beginPath(); ctx.moveTo(x-r*0.6,y-r*0.3); ctx.lineTo(x-r*0.2,y-r*0.7); ctx.lineTo(x+r*0.3,y-r*0.5); ctx.lineTo(x-r*0.1,y-r*0.1); ctx.fill(); }
function fenceProp(x,y,n){ for(let i=0;i<n;i++){ rr(x+i*18,y-16,6,20,2); outlineFill('#b97a48',2.2); } rr(x-2,y-12,n*18,5,2); outlineFill('#c98f5a',2); rr(x-2,y-4,n*18,5,2); outlineFill('#c98f5a',2); }
function drawRamp(r){ rr(r.x,r.y,r.w,r.h,6); outlineFill('#c98f5a',3.2); ctx.strokeStyle='rgba(90,55,30,.6)'; ctx.lineWidth=2.2; const horiz=r.w>r.h; if(horiz){ for(let x=r.x+10;x<r.x+r.w-4;x+=11){ ctx.beginPath(); ctx.moveTo(x,r.y+3); ctx.lineTo(x,r.y+r.h-3); ctx.stroke(); } } else { for(let y=r.y+10;y<r.y+r.h-4;y+=11){ ctx.beginPath(); ctx.moveTo(r.x+3,y); ctx.lineTo(r.x+r.w-3,y); ctx.stroke(); } }
  ctx.fillStyle='rgba(255,255,255,.18)'; ctx.fillRect(r.x+3,r.y+3,r.w-6,4); }
function drawArenaStatic(){
  const reg=REGIONS[AR.ri], rnd=seeded(11+AR.ri*7+(AR.boss?3:0));
  const g=ctx.createLinearGradient(0,54,0,H); g.addColorStop(0,reg.ground[0]); g.addColorStop(1,reg.ground[1]); ctx.fillStyle=g; ctx.fillRect(0,54,W,H-54);
  ctx.beginPath(); ctx.moveTo(0,55); ctx.lineTo(W,55); ctx.lineWidth=3; ctx.strokeStyle=INK; ctx.stroke();
  // 질감: 모래 물결 / 자갈
  for(let i=0;i<70;i++){ const x=rnd()*W,y=62+rnd()*(H-66); ctx.fillStyle=reg.dark?'rgba(40,25,20,.25)':'rgba(150,100,50,.16)'; ctx.beginPath(); ctx.ellipse(x,y,1.5+rnd()*2.5,1+rnd()*1.5,0,0,6.28); ctx.fill(); }
  if(!reg.dark){ ctx.strokeStyle='rgba(255,255,255,.28)'; ctx.lineWidth=2; for(let i=0;i<16;i++){ const x=rnd()*W,y=70+rnd()*(H-80); ctx.beginPath(); ctx.moveTo(x-14,y); ctx.quadraticCurveTo(x,y-4,x+14,y); ctx.stroke(); } }
  const freeSpot=(x,y,pad)=>{ if(areaAt(x,y)!==0) return false; for(const c of AR.conns) if(x>c.x-pad&&x<c.x+c.w+pad&&y>c.y-pad&&y<c.y+c.h+pad) return false; if(Math.hypot(x-AR.zone.x,y-AR.zone.y)<70) return false; if(reg.id==='desert'&&Math.hypot((x-AR.cx)/(AR.rx+30),(y-AR.cy)/(AR.ry+40))<1) return false; for(const r of AR.rails) if(Math.abs(y-r)<26) return false; return true; };
  if(reg.id==='desert'){
    for(let i=0;i<26;i++){ const x=rnd()*W,y=70+rnd()*(H-90); if(!freeSpot(x,y,10)) continue; ctx.strokeStyle=reg.deco; ctx.lineWidth=2.4; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(x-4,y+3);ctx.lineTo(x-5,y-4);ctx.moveTo(x,y+3);ctx.lineTo(x,y-7);ctx.moveTo(x+4,y+3);ctx.lineTo(x+5,y-4); ctx.stroke(); }
    for(const [x,y,s] of[[24,H*0.3,0.9],[W-26,H*0.55,1],[30,H-60,0.8],[W-40,H-110,0.75]]) if(y>80) cactusProp(x,y,s);
    for(let i=0;i<6;i++){ const x=rnd()<0.5?14+rnd()*40:W-54+rnd()*40, y=90+rnd()*(H-150); if(freeSpot(x,y,4)) rockProp(x,y,6+rnd()*5,'#d9b878'); }
    fenceProp(W-120,H-14,5);
    for(let i=0;i<22;i++){ const x=rnd()*W,y=70+rnd()*(H-90); if(freeSpot(x,y,8)) tuft(x,y,0.8+rnd()*0.4,'#a9aa5a','#bdbc68'); } // v18-2 시안 풀 뭉치
    // 언덕(고지대)
    const {cx,cy,rx,ry}=AR, cliff=20;
    softShadow(ctx,cx,cy+cliff+ry*0.7,rx+20,26,0.3);
    ctx.beginPath(); ctx.moveTo(cx-rx,cy); ctx.lineTo(cx-rx,cy+cliff); ctx.ellipse(cx,cy+cliff,rx,ry,0,Math.PI,0,true); ctx.lineTo(cx+rx,cy); ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI,true); ctx.closePath();
    const cg=ctx.createLinearGradient(0,cy,0,cy+ry+cliff); cg.addColorStop(0,reg.cliff); cg.addColorStop(1,'#c4824c'); ctx.fillStyle=cg; ctx.fill(); ctx.lineWidth=3.4; ctx.strokeStyle=INK; ctx.stroke();
    ctx.strokeStyle='rgba(120,70,40,.45)'; ctx.lineWidth=2.6; for(let a=0.2;a<3.0;a+=0.3){ const x=cx+Math.cos(a)*rx, y=cy+Math.sin(a)*ry; ctx.beginPath(); ctx.moveTo(x,y+3); ctx.lineTo(x,y+cliff-2); ctx.stroke(); }
    const tg=ctx.createRadialGradient(cx-30,cy-30,10,cx,cy,rx); tg.addColorStop(0,'#fff8d0'); tg.addColorStop(1,reg.high); ctx.beginPath(); ctx.ellipse(cx,cy,rx,ry,0,0,6.2832); ctx.fillStyle=tg; ctx.fill(); ctx.strokeStyle=INK; ctx.lineWidth=3.4; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx,cy,rx-12,ry-10,0,0,6.2832); ctx.strokeStyle='rgba(210,170,90,.55)'; ctx.lineWidth=2.4; ctx.setLineDash([3,9]); ctx.stroke(); ctx.setLineDash([]);
    for(const r of AR.conns) drawRamp(r);
  } else if(reg.id==='canyon'){
    const {gy,half}=AR;
    // 윗쪽 고원 (조금 밝게)
    const hg=ctx.createLinearGradient(0,55,0,gy-half); hg.addColorStop(0,'#f8d8aa'); hg.addColorStop(1,reg.high); ctx.fillStyle=hg; ctx.fillRect(0,56,W,gy-half-56);
    // 협곡 틈
    const jag=(y0,dir)=>{ const pts=[]; for(let x=0;x<=W;x+=16) pts.push([x,y0+dir*(seededJ(x+y0)*7)]); return pts; };
    const top=jag(gy-half,1), bot=jag(gy+half,-1);
    ctx.beginPath(); ctx.moveTo(0,top[0][1]); for(const p of top) ctx.lineTo(p[0],p[1]); for(let i=bot.length-1;i>=0;i--) ctx.lineTo(bot[i][0],bot[i][1]); ctx.closePath();
    const vg=ctx.createLinearGradient(0,gy-half,0,gy+half); vg.addColorStop(0,'#7a3a22'); vg.addColorStop(0.35,'#4a1e14'); vg.addColorStop(1,'#2a100a'); ctx.fillStyle=vg; ctx.fill();
    // 절벽 면 (위 고원의 아래쪽)
    ctx.beginPath(); ctx.moveTo(0,top[0][1]); for(const p of top) ctx.lineTo(p[0],p[1]); for(let i=top.length-1;i>=0;i--) ctx.lineTo(top[i][0],top[i][1]+18); ctx.closePath(); ctx.fillStyle=reg.cliff; ctx.fill();
    ctx.strokeStyle='rgba(60,20,10,.4)'; ctx.lineWidth=2; for(let x=8;x<W;x+=19){ ctx.beginPath(); ctx.moveTo(x,gy-half+4); ctx.lineTo(x+2,gy-half+16); ctx.stroke(); }
    ctx.strokeStyle=INK; ctx.lineWidth=3.2; ctx.beginPath(); for(const p of top) ctx.lineTo(p[0],p[1]); ctx.stroke(); ctx.beginPath(); for(const p of bot) ctx.lineTo(p[0],p[1]); ctx.stroke();
    ctx.fillStyle='rgba(255,180,120,.18)'; for(let i=0;i<5;i++){ ctx.beginPath(); ctx.ellipse(rnd()*W,gy+rnd()*8,20,3,0,0,6.28); ctx.fill(); }
    // 다리
    for(const r of AR.conns){ softShadow(ctx,r.x+r.w/2,gy+half+6,r.w,8,0.3);
      for(let y=r.y+4;y<r.y+r.h-4;y+=9){ rr(r.x+3,y,r.w-6,7,2); outlineFill(((y/9|0)%2)?'#c98f5a':'#b97a48',1.8); }
      for(const sx of[r.x+1,r.x+r.w-1]){ ctx.beginPath(); ctx.moveTo(sx,r.y+2); ctx.quadraticCurveTo(sx+(sx<r.x+5?-3:3),gy,sx,r.y+r.h-2); ctx.lineWidth=3; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=1.6; ctx.strokeStyle='#e8c890'; ctx.stroke(); }
      for(const [px,py] of[[r.x-3,r.y-4],[r.x+r.w-5,r.y-4],[r.x-3,r.y+r.h-6],[r.x+r.w-5,r.y+r.h-6]]){ rr(px,py,8,10,2); outlineFill('#8a5a38',2.2); } }
    // 장식: 붉은 바위 기둥, 마른 덤불
    for(const [x,y,w,h] of[[16,TOP+36,26,54],[W-20,TOP+20,22,44],[W-26,H-90,26,60]]){ if(y+h<56) continue; softShadow(ctx,x,y+4,w,6,0.25); ctx.beginPath(); ctx.moveTo(x-w/2,y); ctx.lineTo(x-w/2+3,y-h); ctx.lineTo(x+w/2-3,y-h); ctx.lineTo(x+w/2,y); ctx.closePath(); outlineFill('#d07a4e',2.6); ctx.strokeStyle='rgba(120,50,30,.4)'; ctx.lineWidth=2; for(let k=1;k<4;k++){ ctx.beginPath(); ctx.moveTo(x-w/2+2,y-h*k/4); ctx.lineTo(x+w/2-2,y-h*k/4); ctx.stroke(); } }
    for(let i=0;i<18;i++){ const x=rnd()*W,y=70+rnd()*(H-90); const a=areaAt(x,y); if(a===-1||connAt(x,y)||Math.hypot(x-AR.zone.x,y-AR.zone.y)<60) continue; ctx.strokeStyle='#b0884a'; ctx.lineWidth=1.8; for(let k=0;k<5;k++){ ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+Math.cos(k*0.7+3.6)*8,y+Math.sin(k*0.7+3.6)*8); ctx.stroke(); } }
    for(let i=0;i<5;i++){ const x=rnd()*W,y=gy+half+30+rnd()*(H-gy-half-60); if(areaAt(x,y)===0&&!connAt(x,y)) rockProp(x,y,5+rnd()*5,'#d9a074'); }
    if(AR.boss){ const ry=TOP+88; for(const yy of[ry-6,ry+6]){ ctx.fillStyle='#8a8a9a'; ctx.fillRect(0,yy-1.5,W,3); } for(let x=6;x<W;x+=18){ rr(x,ry-10,6,20,2); outlineFill('#8a5a38',1.6); } for(const yy of[ry-6,ry+6]){ ctx.fillStyle='#b8b8c8'; ctx.fillRect(0,yy-1.5,W,2.5); } }
  } else {
    const {px1,px2,py1,py2}=AR;
    // 판자길
    ctx.fillStyle='rgba(160,110,70,.35)'; ctx.fillRect(W/2-30,py2+20,60,H-py2-20);
    // 레일
    for(const ry of AR.rails){ for(let x=-4;x<W;x+=16){ rr(x,ry-10,8,20,2); outlineFill('#6a4a32',1.6); } for(const yy of[ry-6,ry+6]){ ctx.fillStyle=INK; ctx.fillRect(0,yy-2.5,W,5); ctx.fillStyle='#b8b8c8'; ctx.fillRect(0,yy-1.5,W,2.5); } }
    // 갱도 기둥
    for(const x of[6,W-18]){ for(let y=90;y<H;y+=170){ rr(x,y,12,90,2); outlineFill('#7a5232',2.4); } }
    // 크리스탈
    for(let i=0;i<9;i++){ const x=rnd()*W,y=70+rnd()*(H-90); if(!freeSpot(x,y,8)) continue; const c=pick(['#b9a0ff','#8fd8ff','#ff9ad0']); for(let k=-1;k<=1;k++){ ctx.save(); ctx.translate(x+k*5,y); ctx.rotate(k*0.35); ctx.beginPath(); ctx.moveTo(0,-12+Math.abs(k)*4); ctx.lineTo(4,-2); ctx.lineTo(0,4); ctx.lineTo(-4,-2); ctx.closePath(); outlineFill(c,1.8); ctx.restore(); } }
    for(let i=0;i<6;i++){ const x=rnd()*W,y=80+rnd()*(H-100); if(freeSpot(x,y,6)) rockProp(x,y,5+rnd()*4,'#9a8a7a'); }
    // 비계 플랫폼 (고지대)
    softShadow(ctx,W/2,py2+20,(px2-px1)/2+16,16,0.35);
    ctx.fillStyle='#5a3e2a'; ctx.fillRect(px1,py2,px2-px1,22); ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.strokeRect(px1,py2,px2-px1,22);
    for(let x=px1;x<px2-10;x+=44){ ctx.strokeStyle='#8a6040'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x+4,py2+2); ctx.lineTo(x+40,py2+20); ctx.moveTo(x+40,py2+2); ctx.lineTo(x+4,py2+20); ctx.stroke(); rr(x,py2,7,22,1); outlineFill('#7a5232',2); }
    rr(px1,py1,px2-px1,py2-py1,6); outlineFill('#b39a7e',3.4);
    for(let y=py1+10;y<py2-2;y+=12){ ctx.strokeStyle='rgba(80,50,30,.45)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(px1+3,y); ctx.lineTo(px2-3,y); ctx.stroke(); }
    for(let i=0;i<14;i++){ const x=px1+8+rnd()*(px2-px1-16), y=py1+6+((rnd()*((py2-py1-8)/12))|0)*12; ctx.fillStyle='rgba(80,50,30,.5)'; ctx.fillRect(x,y,2,2); }
    ctx.fillStyle='rgba(255,255,255,.15)'; ctx.fillRect(px1+4,py1+3,px2-px1-8,5);
    // 사다리
    for(const r of AR.conns){ rr(r.x+4,r.y,6,r.h,2); outlineFill('#9a6a3a',2); rr(r.x+r.w-10,r.y,6,r.h,2); outlineFill('#9a6a3a',2); for(let y=r.y+6;y<r.y+r.h;y+=9){ rr(r.x+6,y,r.w-12,4,1.5); outlineFill('#c98f5a',1.6); } }
    // 랜턴 기둥
    for(const l of AR.lanterns){ rr(l.x-2,l.y-2,4,22,1.5); outlineFill('#5a3e2a',1.8); rr(l.x-6,l.y-14,12,13,3); outlineFill('#ffd98a',2.2); }
  }
}
function seededJ(x){ const s=Math.sin(x*12.9898)*43758.5453; return s-Math.floor(s); }

function drawRock(k){
  softShadow(ctx,k.x,k.y+k.r*0.75,k.r*1.25,k.r*0.45,0.32);
  ctx.beginPath(); ctx.moveTo(k.x-k.r,k.y+k.r*0.7); ctx.lineTo(k.x-k.r*0.85,k.y-k.r*0.3); ctx.lineTo(k.x-k.r*0.3,k.y-k.r*1.15); ctx.lineTo(k.x+k.r*0.5,k.y-k.r*1.05); ctx.lineTo(k.x+k.r*0.95,k.y-k.r*0.1); ctx.lineTo(k.x+k.r,k.y+k.r*0.7); ctx.closePath(); outlineFill(AR.kind==='mine'?'#8a7a6a':AR.kind==='canyon'?'#c98a64':(terrTheme()==='joseon'?'#b3ad9c':'#b9a38a'),3.4);
  ctx.beginPath(); ctx.moveTo(k.x-k.r*0.3,k.y-k.r*1.15); ctx.lineTo(k.x+k.r*0.5,k.y-k.r*1.05); ctx.lineTo(k.x+k.r*0.2,k.y-k.r*0.4); ctx.lineTo(k.x-k.r*0.5,k.y-k.r*0.3); ctx.closePath(); ctx.fillStyle='rgba(255,255,255,.3)'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke();
}
function drawZone(){
  if(B.captured||B.boss) return; const {x,y,r}=AR.zone;
  const p=0.5+0.5*Math.sin(B.t*4);
  ctx.save(); ctx.beginPath(); ctx.ellipse(x,y,r,r*0.78,0,0,6.28); ctx.fillStyle=B.inZone?'rgba(255,227,76,.6)':'rgba(255,227,76,'+(0.3+p*0.12)+')'; ctx.fill();
  ctx.setLineDash([7,6]); ctx.lineDashOffset=-B.t*14; ctx.lineWidth=3.4; ctx.strokeStyle='#e0a400'; ctx.stroke(); ctx.setLineDash([]);
  if(B.zoneProg>0){ ctx.lineWidth=7; ctx.strokeStyle=INK; ctx.beginPath(); ctx.ellipse(x,y,r+8,(r+8)*0.78,0,-1.57,-1.57+6.28*B.zoneProg); ctx.stroke(); ctx.lineWidth=4; ctx.strokeStyle='#8fe36a'; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x,y+6); ctx.lineTo(x,y-26); ctx.lineWidth=3; ctx.strokeStyle=INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x,y-26); ctx.quadraticCurveTo(x+9,y-30+Math.sin(B.t*5)*2,x+18,y-23); ctx.quadraticCurveTo(x+9,y-19,x,y-16); ctx.closePath(); outlineFill('#ffd42a',2.4);
  ctx.restore();
}
function warnStyle(live,pulse){ ctx.fillStyle='rgba(255,110,50,'+(live?0.2+0.16*pulse:0.42)+')'; ctx.strokeStyle='rgba(255,80,30,'+(live?0.95:0.5)+')'; ctx.lineWidth=3; ctx.setLineDash([8,6]); ctx.lineDashOffset=-B.t*40; }
function drawWarns(){
  const pulse=0.5+0.5*Math.sin(B.t*18);
  for(const w of B.warns){ const live=w.t<w.warn; ctx.save(); warnStyle(live,pulse);
    let ex=0,ey=0;
    if(w.k==='cone'){ ctx.beginPath(); ctx.moveTo(w.x,w.y); ctx.arc(w.x,w.y,w.len,w.a-w.half,w.a+w.half); ctx.closePath(); ctx.fill(); ctx.stroke(); ex=w.x+Math.cos(w.a)*140; ey=w.y+Math.sin(w.a)*140; }
    else if(w.k==='lanes'){ for(const x of w.xs){ ctx.beginPath(); ctx.rect(x-w.w/2,TOP,w.w,H-TOP); ctx.fill(); ctx.stroke(); } ex=w.xs[0]; ey=TOP+60; }
    else if(w.k==='rings'){ for(const p of w.pts){ ctx.beginPath(); ctx.arc(p.x,p.y,w.r,0,6.28); ctx.fill(); ctx.stroke(); } ex=w.pts[0].x; ey=w.pts[0].y; }
    else if(w.k==='train'){ if(live){ ctx.beginPath(); ctx.rect(0,w.y-w.hw,W,w.hw*2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]); for(const yy of[w.y-8,w.y+8]){ ctx.fillStyle='rgba(60,40,40,.5)'; ctx.fillRect(0,yy-2,W,4); } ex=w.dir>0?40:W-40; ey=w.y; T(w.dir>0?'▶▶':'◀◀',W/2,w.y,20,'#fff3b0','center',5); } else { ctx.setLineDash([]); drawTrain(w.fx,w.y,w.dir); } }
    else if(w.k==='fan'){ if(live||w.vol<3){ ctx.setLineDash([4,6]); const a0=w.a; for(let k=-2;k<=2;k++){ ctx.beginPath(); ctx.moveTo(w.x,w.y); ctx.lineTo(w.x+Math.cos(a0+k*0.2)*500,w.y+Math.sin(a0+k*0.2)*500); ctx.stroke(); } } ex=w.x+Math.cos(w.a)*90; ey=w.y+Math.sin(w.a)*90; }
    else if(w.k==='fuse'){ ctx.lineWidth=12; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(w.x,w.y); ctx.lineTo(w.x+Math.cos(w.a)*w.len,w.y+Math.sin(w.a)*w.len); ctx.strokeStyle='rgba(255,80,30,.35)'; ctx.stroke(); ctx.lineWidth=3; ctx.strokeStyle='rgba(255,80,30,.9)'; ctx.stroke(); if(live){ const f=w.t/w.warn; const sx=w.x+Math.cos(w.a)*w.len*f*0.25, sy=w.y+Math.sin(w.a)*w.len*f*0.25; ctx.setLineDash([]); starPath(sx,sy,7+pulse*3,B.t*8); ctx.fillStyle='#ffe34c'; ctx.fill(); } ex=w.x+Math.cos(w.a)*130; ey=w.y+Math.sin(w.a)*130; }
    ctx.setLineDash([]); if(live&&w.k!=='train'){ T('!',ex,ey,26+6*pulse,'#fff3b0','center',6); } else if(live) T('!',ex,ey,26+6*pulse,'#fff3b0','center',6);
    ctx.restore(); }
  // 던지는 것 착탄 표시
  for(const l of B.lobs){ const f=clamp(l.t/l.dur,0,1); ctx.save(); warnStyle(true,pulse); ctx.beginPath(); ctx.arc(l.tx,l.ty,l.r,0,6.28); ctx.fill(); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(l.tx,l.ty,l.r*f,0,6.28); ctx.fillStyle='rgba(255,80,30,.25)'; ctx.fill(); ctx.restore(); }
  for(const z of B.haz){ if(z.k==='rock'){ const f=clamp(z.t/z.warn,0,1); ctx.save(); ctx.globalAlpha=0.35+0.4*f; ctx.beginPath(); ctx.ellipse(z.x,z.y,30*f+6,(30*f+6)*0.6,0,0,6.28); ctx.fillStyle='rgba(60,30,20,.5)'; ctx.fill(); ctx.strokeStyle='rgba(255,90,40,.9)'; ctx.lineWidth=2.5; ctx.setLineDash([6,5]); ctx.beginPath(); ctx.ellipse(z.x,z.y,30,18,0,0,6.28); ctx.stroke(); ctx.restore(); }
    else if(z.k==='cart'&&z.t<z.warn){ const on=Math.floor(B.t*8)%2===0; ctx.save(); ctx.fillStyle=on?'rgba(255,90,40,.32)':'rgba(255,200,60,.18)'; ctx.fillRect(0,z.y-16,W,32); ctx.restore(); T('!',z.dir>0?18:W-18,z.y,24,'#fff3b0','center',5); }
    else if(z.k==='tumble'&&z.t<z.warn){ T('!',z.dir>0?16:W-16,z.y,22,'#fff3b0','center',5); if(Math.random()<0.2) puff(z.dir>0?6:W-6,z.y+8,1,B.reg.ground[0]); } }
}
function drawTrain(x,y,dir){
  ctx.save(); ctx.translate(x,y); ctx.scale(dir,1);
  softShadow(ctx,-60,24,190,12,0.35);
  for(let k=1;k<3;k++){ const cx=-k*112; rr(cx-50,-22,100,40,6); outlineFill(k===1?'#c96a4a':'#6a8ac4',3); rr(cx-42,-16,84,12,3); outlineFill('#ffe9b0',2); for(const s of[-1,1]) ell(cx+s*30,20,9,9,'#4a4458',2.6); }
  rr(-50,-26,100,46,8); outlineFill('#4a4458',3.4); rr(10,-44,26,22,4); outlineFill('#5a5466',3); rr(-40,-40,24,16,4); outlineFill('#ffcf4a',2.6);
  ctx.beginPath(); ctx.moveTo(50,-10); ctx.lineTo(70,20); ctx.lineTo(50,20); ctx.closePath(); outlineFill('#c9a063',2.6);
  ell(44,-14,7,7,'#fff6a0',2.4); for(const s of[-32,0,30]) ell(s,20,10,10,'#c94a3a',2.8);
  ctx.restore();
  if(Math.random()<0.4) puff(x+dir*20,y-50,1,'#ffffff');
}
function drawHazObj(z){
  if(z.k==='tumble'&&z.t>=z.warn){ softShadow(ctx,z.x,z.y+12,14,4,0.3); ctx.save(); ctx.translate(z.x,z.y-(z.bh||0)); ctx.rotate(z.rot); ctx.beginPath(); ctx.arc(0,0,14,0,6.28); ctx.fillStyle='rgba(200,150,80,.5)'; ctx.fill(); ctx.strokeStyle=INK; ctx.lineWidth=2.6; ctx.stroke(); ctx.strokeStyle='#a8743c'; ctx.lineWidth=2; for(let k=0;k<6;k++){ ctx.beginPath(); ctx.arc(Math.cos(k)*4,Math.sin(k)*4,8,k,k+3); ctx.stroke(); } ctx.restore(); }
  else if(z.k==='cart'&&z.t>=z.warn){ ctx.save(); ctx.translate(z.x,z.y); softShadow(ctx,0,12,28,6,0.35); ctx.beginPath(); ctx.moveTo(-26,-14); ctx.lineTo(26,-14); ctx.lineTo(20,8); ctx.lineTo(-20,8); ctx.closePath(); outlineFill('#8a8a9a',3); for(const [x,c] of[[-10,'#ffd42a'],[2,'#b9a0ff'],[12,'#ffd42a']]) ell(x,-16,7,5,c,2); for(const s of[-1,1]) ell(s*13,10,6,6,'#4a4458',2.4); rr(z.dir*20-4,-26,8,10,2); outlineFill('#ffd98a',2); ctx.restore(); }
}
function drawLobObj(l){
  const f=clamp(l.t/l.dur,0,1); const x=lerp(l.x0,l.tx,f), y=lerp(l.y0,l.ty,f), z=Math.sin(f*Math.PI)*90;
  softShadow(ctx,x,y,9,3.5,0.3);
  ctx.save(); ctx.translate(x,y-z); ctx.rotate(f*12);
  if(l.k==='rock'){ ell(0,0,9,8,'#b9a38a',2.6); } else if(l.k==='bag'){ ell(0,0,10,9,'#d9b878',2.6); T('$',0,1,10,'#7a5a20','center',0); } else { rr(-4,-10,8,20,3); outlineFill('#e8573f',2.2); starPath(0,-13,4,f*20); ctx.fillStyle='#ffe34c'; ctx.fill(); }
  ctx.restore();
}
function drawDyn(d){
  if(d.rope){ yeoniDrawRopeFly(d.x,d.y-d.z-6,d.x0,d.y0,Math.min(1,d.t/d.dur)); return; }
  softShadow(ctx,d.x,d.y,7,3,0.3);
  ctx.save(); ctx.translate(d.x,d.y-d.z-6); ctx.rotate(d.t<d.dur?d.t*12:0.4); const s=d.big?1:0.7; ctx.scale(s,s); rr(-4,-9,8,18,3); outlineFill('#e8573f',2.2); ctx.fillStyle='#fff3d0'; ctx.fillRect(-4,-2,8,3);
  ctx.beginPath(); ctx.moveTo(0,-9); ctx.quadraticCurveTo(3,-14,6,-13); ctx.lineWidth=1.8; ctx.strokeStyle=INK; ctx.stroke(); starPath(6,-13,3.4+Math.sin(B.t*40),B.t*10); ctx.fillStyle='#ffe34c'; ctx.fill(); ctx.restore();
  if(d.t>0.35){ const r=d.big?66:40; ctx.save(); ctx.globalAlpha=0.35+0.25*Math.sin(d.t*30); ctx.beginPath(); ctx.arc(d.tx,d.ty,r,0,6.28); ctx.strokeStyle='#ff7a3c'; ctx.lineWidth=3; ctx.setLineDash([6,6]); ctx.stroke(); ctx.restore(); }
}
function drawCoin(c){
  softShadow(ctx,c.x,c.y+5,6,2.4,0.3);
  const sx=Math.max(0.25,Math.abs(Math.cos(c.spin))); ctx.save(); ctx.translate(c.x,c.y-c.z); ctx.scale(sx,1); ctx.beginPath(); ctx.arc(0,0,6,0,6.28); outlineFill('#ffd42a',2.2); ctx.beginPath(); ctx.arc(0,0,2.8,0,6.28); ctx.strokeStyle='#d9a000'; ctx.lineWidth=1.6; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fillRect(-3,-4,2,3); ctx.restore();
}
function drawLight(){
  if(!lctx) return; const l=lctx; l.save(); l.setTransform(0.5,0,0,0.5,0,0); l.globalCompositeOperation='source-over'; l.clearRect(0,0,W,H); l.fillStyle='rgba(14,8,26,0.8)'; l.fillRect(0,0,W,H);
  l.globalCompositeOperation='destination-out';
  const hole=(x,y,r,a)=>{ const g=l.createRadialGradient(x,y,r*0.15,x,y,r); g.addColorStop(0,'rgba(0,0,0,'+(a||1)+')'); g.addColorStop(0.6,'rgba(0,0,0,'+((a||1)*0.65)+')'); g.addColorStop(1,'rgba(0,0,0,0)'); l.fillStyle=g; l.beginPath(); l.arc(x,y,r,0,6.28); l.fill(); };
  const h=B.hero; hole(h.x,h.y-6,(R.gun==='flare'?175:145)+Math.sin(B.t*7)*3,1);
  if(B.deputy) hole(B.deputy.x,B.deputy.y,70,0.8);
  for(const L of AR.lanterns) hole(L.x,L.y-8,82+Math.sin(B.t*9+L.x)*4,0.9);
  for(const z of B.haz) if(z.k==='cart'&&z.t>=z.warn) hole(z.x+z.dir*20,z.y-20,90,0.9);
  for(const L of B.lights) hole(L.x,L.y,L.r,clamp(L.life/L.max,0,1));
  for(const f of B.fires) hole(f.x,f.y,100,0.9);
  for(const b of B.bullets) if(b.flare) hole(b.x,b.y,70,0.9);
  if(B.boss_o&&!B.boss_o.dead) hole(B.boss_o.x,B.boss_o.y,120,0.85);
  for(const c of B.coins) hole(c.x,c.y,18,0.5);
  if(B.cave) caveLight(hole); for(const d of (AR.drops||[])) hole(d.x,d.y,40,0.6);
  l.restore();
  ctx.drawImage(lightC,0,0,W,H);
  // 어둠 속 눈빛
  for(const e of B.enemies){ if(e.dead||e.under||e.boss) continue; const d=Math.hypot(e.x-h.x,e.y-h.y); if(d>130){ ctx.fillStyle='rgba(255,240,140,.9)'; ctx.fillRect(e.x-5,e.y-6,3,3); ctx.fillRect(e.x+2,e.y-6,3,3); } }
  for(const L of AR.lanterns){ ctx.beginPath(); ctx.arc(L.x,L.y-8,4+Math.sin(B.t*9+L.x),0,6.28); ctx.fillStyle='#fff3b0'; ctx.fill(); }
}

/* =================== 그리기: 전투 =================== */
function drawBattle(){
  ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);
  if(!B) return; const h=B.hero;
  if(farC){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); const off=(-30+(W/2-h.x)*0.08)*scale*dpr; ctx.drawImage(farC,off,0); ctx.restore(); }
  if(bgA){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(bgA,0,0); ctx.restore(); }
  ctx.save(); if(B.shake>0) ctx.translate(rand(-1,1)*B.shake*0.5,rand(-1,1)*B.shake*0.5);
  drawZone(); if(B.cave) drawCave();
  for(const f of B.fires){ const g=ctx.createRadialGradient(f.x,f.y,2,f.x,f.y,f.r); g.addColorStop(0,'rgba(255,220,120,.55)'); g.addColorStop(1,'rgba(255,140,80,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(f.x,f.y,f.r,f.r*0.6,0,0,6.28); ctx.fill(); }
  const dark=!!lctx;
  if(!dark) drawWarns();
  drawDrops(); drawUfoGround();
  for(const p of B.pickups){ const b=Math.sin(p.t*5)*3; softShadow(ctx,p.x,p.y+8,8,3,0.3); ctx.save(); ctx.globalAlpha=0.5; ctx.beginPath(); ctx.arc(p.x,p.y-4+b,13,0,6.28); ctx.fillStyle='#c8ffd8'; ctx.fill(); ctx.restore(); plusPath(p.x,p.y-4+b,8); outlineFill('#4fcf86',2.2); }
  const list=[]; for(const e of B.enemies) list.push({y:e.y+(e.boss?30:0)+(e.fly?20:0),f:()=>{ drawEnemy(e); drawCarry(e,B.t); drawStunStars(e,B.t); if(e.snU>B.t) yeoniDrawRope(e,e.snU-B.t,B.t); }}); const hb=bushAt(h); list.push({y:h.y,f:()=>{ drawSpAura(h,B.t); const ho={gun:h.sp?h.sp.id:R.gun,glow:heroGlow(h),ch:jHeroCh(),look:gStoryRun()?gLook():null}; if(hb){ ctx.save(); ctx.globalAlpha=0.52; drawHero(h,B.t,ho); ctx.restore(); T('은신 중',h.x,h.y-40,10.5,'#d8ffd0','center',3.2); } else drawHero(h,B.t,ho); drawPunchFx(h); }});
  if(B.deputy) list.push({y:B.deputy.y,f:()=>drawDeputy(B.deputy,B.t)});
  for(const k of AR.rocks) list.push({y:k.y,f:()=>drawCoverObj(k)}); for(const b of AR.bushes) list.push({y:b.y+b.r,f:()=>drawBush(b,b===hb?0.5:1)});
  for(const z of B.haz) if(z.k!=='rock') list.push({y:z.y,f:()=>drawHazObj(z)});
  for(const c of B.coins) list.push({y:c.y,f:()=>drawCoin(c)});
  list.sort((a,b)=>a.y-b.y); for(const o of list) o.f();
  for(const z of B.haz){ if(z.k==='rock'){ const f=z.t/z.warn; if(f>0.55){ const yy=z.y-(1-f)/0.45*260; ctx.save(); ctx.translate(z.x,yy); ell(0,-8,13,12,'#b9a38a',3); ctx.restore(); } } }
  if(!lctx) for(const l of B.lobs) drawLobObj(l);
  drawAimLine(h,gunStats().range);
  for(const d of B.dyn) drawDyn(d);
  // 총알 + 꼬리
  ctx.lineCap='round';
  drawBulletsFx(B.bullets,false); drawMuzzles(); drawAlien(); drawUfoSky();
  drawParts();
  drawDynPreview(h,h.dynCd);
  drawHeroOverlay(h,h.mag,h.reload,h.reloadMax,h.rlBase,h.rlTried);
  ctx.restore();
  if(dark){ drawLight(); ctx.save(); if(B.shake>0) ctx.translate(rand(-1,1)*B.shake*0.5,rand(-1,1)*B.shake*0.5); drawWarns(); for(const l of B.lobs) drawLobObj(l); ctx.restore(); }
  // 적 총알 (항상 잘 보이게 위에)
  for(const b of B.eb){ ctx.beginPath(); ctx.arc(b.x,b.y,b.r+3,0,6.28); ctx.fillStyle='rgba(255,180,90,.35)'; ctx.fill(); ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,6.28); outlineFill(b.c||'#ffb347',2.4); ctx.beginPath(); ctx.arc(b.x-1.6,b.y-1.6,1.8,0,6.28); ctx.fillStyle='#fff'; ctx.fill(); }
  for(const t of B.texts){ const age=t.max-t.life; const pop=1+0.6*clamp(1-age/0.12,0,1); ctx.save(); ctx.globalAlpha=clamp(t.life/t.max*1.8,0,1); ctx.translate(t.x,t.y); ctx.scale(pop,pop); T(t.s,0,0,t.size,t.col,'center',4); ctx.restore(); }
  drawMF(); drawUfoHud();
  if(B.flash>0){ const g=ctx.createRadialGradient(W/2,H/2,H*0.25,W/2,H/2,H*0.75); g.addColorStop(0,'rgba(255,170,120,0)'); g.addColorStop(1,'rgba(255,150,110,'+(B.flash*0.9)+')'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
  if(B.whiteT>0){ ctx.fillStyle='rgba(255,255,255,'+(B.whiteT*2.4)+')'; ctx.fillRect(0,0,W,H); }
  drawBattleHud();
  drawControls(); jDrawTut();
}
function drawParts(){
  for(const p of B.parts){ const a=clamp(p.life/p.max,0,1);
    if(p.k==='ring'){ ctx.globalAlpha=a; ctx.strokeStyle=p.c||'#fff'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(p.x,p.y,p.s*(1.2-a),0,6.28); ctx.stroke(); }
    else if(p.k==='blast'){ ctx.globalAlpha=1; fxBoom(p.x,p.y,p.s,1-a); }
    else if(p.k==='puff'&&!save.lowfx){ ctx.globalAlpha=a*0.85; const r=p.s*(1.3-a*0.5); ctx.beginPath(); ctx.arc(p.x,p.y,r,0,6.28); ctx.fillStyle=p.c; ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle='rgba(110,95,80,.45)'; ctx.stroke(); ctx.beginPath(); ctx.arc(p.x-r*0.3,p.y-r*0.35,r*0.28,0,6.28); ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fill(); }
    else if(p.k==='puff'||p.k==='dot'){ ctx.globalAlpha=a*0.9; ctx.fillStyle=p.c; ctx.beginPath(); ctx.arc(p.x,p.y,p.s*(p.k==='puff'?(1.3-a*0.5):(0.6+a*0.4)),0,6.28); ctx.fill(); }
    else if(p.k==='spark'){ ctx.globalAlpha=a; ctx.strokeStyle=p.c; ctx.lineWidth=p.s; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx*0.04,p.y-p.vy*0.04); ctx.stroke(); }
    else if(p.k==='ghost'){ ctx.globalAlpha=a*0.35; ctx.fillStyle=p.c; ctx.beginPath(); ctx.arc(p.x,p.y-4,p.s,0,6.28); ctx.fill(); }
    else if(p.k==='chip'){ ctx.globalAlpha=Math.min(1,a*1.6); ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.fillStyle=p.c; ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s*0.7); ctx.lineWidth=1.2; ctx.strokeStyle=INK; ctx.strokeRect(-p.s/2,-p.s/2,p.s,p.s*0.7); ctx.restore(); }
    else if(p.k==='flame'){ ctx.globalAlpha=a; ctx.fillStyle=p.c; starPath(p.x,p.y,p.s*(0.5+a*0.5),p.y*0.1); ctx.fill(); }
    else { ctx.globalAlpha=a; starPath(p.x,p.y,p.s*(0.5+a*0.5),p.rot); ctx.fillStyle=p.c; ctx.fill(); ctx.lineWidth=1.8; ctx.strokeStyle=INK; ctx.lineJoin='round'; ctx.stroke(); }
  } ctx.globalAlpha=1;
}
function paperPlate(x,y,w,h){ ctx.save(); ctx.fillStyle='rgba(40,20,10,.25)'; rr(x+2,y+3,w,h,10); ctx.fill(); rr(x,y,w,h,10); const g=ctx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'#fffaf0'); g.addColorStop(1,'#f3e3bd'); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=3.2; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore(); }
function woodPlate(x,y,w,h){ ctx.save(); ctx.fillStyle='rgba(40,20,10,.25)'; rr(x+2,y+3,w,h,9); ctx.fill(); rr(x,y,w,h,9); const g=ctx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'#c9925a'); g.addColorStop(1,'#a56d3b'); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=3.2; ctx.strokeStyle=INK; ctx.stroke(); ctx.strokeStyle='rgba(90,50,20,.3)'; ctx.lineWidth=1.4; for(let yy=y+6;yy<y+h-3;yy+=6){ ctx.beginPath(); ctx.moveTo(x+6,yy); ctx.lineTo(x+w-6,yy); ctx.stroke(); } ctx.restore(); }
function reloadBar(h,base,max,rem,tried){
  const x=h.x-26, y=h.y-50, w=52, hh=8, f=clamp((max-rem)/max,0,1), noPerf=rlMode(h)==='auto'||h.rlAuto;
  ctx.save(); rr(x-2.5,y-2.5,w+5,hh+5,6); ctx.fillStyle=INK; ctx.fill(); rr(x,y,w,hh,4); ctx.fillStyle='#fff6dc'; ctx.fill();
  if(!noPerf){ const a=rlA(h)*base/max, b=rlB(h)*base/max; ctx.fillStyle=tried?'rgba(150,150,150,.6)':'#9be37a'; ctx.fillRect(x+w*a,y,w*(b-a),hh); }
  if(f>0){ rr(x,y,Math.max(hh,w*f),hh,4); ctx.fillStyle='rgba(255,206,60,.92)'; ctx.fill(); }
  const inW=!noPerf&&(max-rem)>=rlA(h)*base&&(max-rem)<=rlB(h)*base&&!tried; ctx.strokeStyle=inW?'#fff':INK; ctx.lineWidth=inW?3:2; ctx.beginPath(); ctx.moveTo(x+w*f,y-4); ctx.lineTo(x+w*f,y+hh+4); ctx.stroke();
  if(inW) T('지금!',h.x,y-12,12,'#fff7b0','center',3.4);
  else if(noPerf) T('장전',h.x,y-12,11,'#fff7b0','center',3.2);
  ctx.restore();
}
function drawHeroOverlay(h,mag,reload,reloadMax,rlBase,rlTried){
  if(reload>0) reloadBar(h,rlBase,reloadMax,reload,rlTried);
  else if(mag<=0){ const pu=0.5+0.5*Math.sin(gT*14); T(rlMode(h)==='auto'?'자동 장전…':'장전! (R)',h.x,h.y-44,13+pu*1.5,'#ffd0c0','center',4); }
}
function drawBattleHud(){
  const h=B.hero, st=gunStats(), mh=maxHpNow();
  const mg=Math.min(st.mag,14), pipW=mg*(st.mag>10?7:9), hw=Math.max(150,Math.min(mh,10)*19+16,pipW+80);
  const s3=story3()&&jOn()&&!!save.j, hud=uiHud(s3?{hp:R.hp,max:mh,lv:jLv(),xf:jXpBar().f,coins:R.coins}:{hp:R.hp,max:mh,coins:R.coins,ammo:{n:h.mag,max:st.mag,rl:h.reload>0,col:h.sp?heroGlow(h):null}});
  if(h.sp){ const S=SPG[h.sp.id]; T('★ '+S.name+' · 남은 '+h.sp.ammo+'발',gQsShow()?64:14,hud.y+hud.h+12,10.5,'#fff7d0','left',3.4); }
  else if(s3&&h.reload>0) T('장전 중…',gQsShow()?64:14,hud.y+hud.h+12,10.5,'#fff7d0','left',3);
  if(!B.cave) uiMiniArena({x0:AR.bx0!=null?AR.bx0:0,x1:AR.bx1!=null?AR.bx1:W,y0:AR.by0!=null?AR.by0:TOP,y1:AR.by1!=null?AR.by1:H,hero:h,foes:B.enemies.filter(e=>!e.dead).map(e=>({x:e.x,y:e.y,big:!!e.boss})),rocks:AR.rocks,bushes:AR.bushes,zone:B.boss?null:AR.zone});
  // 지역 / 진행
  const lab=B.cave?'동굴 · '+B.cave.name:(B.boss?B.reg.bossName:B.reg.name+' '+B.zone+'구역');
  woodPlate(W/2-66,5,132,22); T(lab,W/2,16,13,'#fff4c8','center',3.4);
  const f0=R.first||0, l0=R.last==null?8:R.last, nd=l0-f0+1;
  if(!B.cave) for(let i=f0;i<=l0;i++){ const x=W/2-(nd-1)*6+(i-f0)*12, y=37; ctx.beginPath(); ctx.arc(x,y,i===B.stage?4.5:3.4,0,6.28); ctx.fillStyle=i<B.stage?'#8fe3a8':(i===B.stage?'#ffe34c':'rgba(255,255,255,.6)'); ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); }
  if(B.cave) caveHud();
  else if(!B.boss){ bar(W/2-50,46,100,6,clamp(B.killed/Math.max(1,B.total),0,1),'#8fe3a8');
    if(B.inZone) T('언덕 보너스! 피해 +'+Math.round((0.35+0.15*cardCount('capture'))*100)+'%',W/2,TOP+14,12,'#ffe34c','center',3.5);
    else if(!B.captured&&B.t<14&&!(story3()&&save.j&&!save.j.tut.move&&jOn())) T('노란 깃발에 서서 점령!',W/2,TOP+14,12,'#fff7b0','center',3.5);
    if(heroHigh()&&!B.inZone) T('고지대 ▲',W/2,TOP+30,11,'#ffd0a0','center',3); }
  else if(B.boss_o&&!B.boss_o.dead){ const e=B.boss_o; bar(W/2-130,42,260,10,e.hp/e.maxHp,e.phase===2?'#ff8a5c':'#ffb347'); T(e.name,W/2,TOP+8,11,'#fff','center',3.5); }
  // 활성 시너지
  let sx=Math.max(W/2+90,W-Math.min(132,Math.round(W*0.16))-40-21*Object.keys(TAGS).filter(t=>syn(t)).length); for(const t of Object.keys(TAGS)){ if(!syn(t)) continue; ctx.beginPath(); ctx.arc(sx,46,9,0,6.28); outlineFill(TAGS[t].col,2.2); T(t[0],sx,47,10,INK,'center',0); sx+=21; }
  if(B.bannerT>0){ const a=Math.min(1,B.bannerT*2.5), s=1+Math.max(0,B.bannerT-2.1)*0.6; ctx.save(); ctx.globalAlpha=a; ctx.translate(W/2,H*0.4); ctx.scale(s,s); woodPlate(-130,-26,260,B.sub?62:48); T(B.banner,0,-2,22,'#fff4c8','center',5); if(B.sub) T(B.sub,0,24,12,'#3b2a2a','center',0); ctx.restore(); }
  if(!B.boss&&B.over>0&&B.note==='win') T(B.cave?'동굴 탈출!':'승리!',W/2,H*0.4,30,'#fff7b0','center',7);
  if(B.note==='dead') T('쓰러졌다…',W/2,H*0.4,28,'#fff','center',7);
  if(B.over>0&&B.note==='win'&&B.boss) T('두목 생포!',W/2,H*0.4,32,'#fff7b0','center',8);
  if(paused) T('일시정지',W/2,H*0.4,28,'#fff','center',7);
}
