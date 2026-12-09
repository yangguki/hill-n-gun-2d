/* ===== v18-11 · 디자이너 v2 화면 시안 3단계: 빈털터리 밥의 바퀴 통메카 (태엽 장군 판 구도) =====
   층진 붉은 협곡 벽 · 원근 사막 바닥(돌 고리) · 큰 입체 느낌 보스 · 공격 전 노란 예고 원.
   1막 밥 은신처에 다가가면 이 판으로 들어가요 (window.__noArena 로 예전 황야 싸움 유지 가능). 그림은 전부 코드. */
const BOB_AHP=1400;
const BOB_C={wood:'#b77a44',woodD:'#8a5530',woodL:'#d9a066',hoop:'#5f656d',hoopL:'#8d949c',hat:'#7a5534',hatD:'#5a3d26',band:'#4f78a8',skin:'#f1c9a0',steel:'#646a72',steelD:'#3f444b'};
function tbBgBob(sp){
  // 하늘 (뜨거운 오후)
  let g=ctx.createLinearGradient(0,0,0,150); g.addColorStop(0,'#f4c48a'); g.addColorStop(0.7,'#f8d9a2'); g.addColorStop(1,'#f6e2b6'); ctx.fillStyle=g; ctx.fillRect(0,0,W,TB_FY);
  const sun=ctx.createRadialGradient(W*0.7,36,8,W*0.7,36,240); sun.addColorStop(0,'rgba(255,250,220,.8)'); sun.addColorStop(1,'rgba(255,250,220,0)'); ctx.fillStyle=sun; ctx.fillRect(0,0,W,TB_FY);
  // 층진 협곡 벽 (먼 → 가까운)
  const layer=(base,amp,col,top,seed,strata)=>{ const pts=[]; let xx=-20; while(xx<W+40){ const w=60+sp()*110, hh=base-amp*(0.4+sp()*0.6); pts.push([xx,hh],[xx+w*0.15,hh-4*sp()],[xx+w*0.85,hh-4*sp()],[xx+w,hh+amp*0.25*sp()]); xx+=w; }
    ctx.beginPath(); ctx.moveTo(-20,TB_FY+10); for(const p of pts) ctx.lineTo(p[0],p[1]); ctx.lineTo(W+40,TB_FY+10); ctx.closePath(); ctx.fillStyle=col; ctx.fill(); ctx.lineWidth=2.6; ctx.strokeStyle=INK; ctx.stroke();
    ctx.save(); ctx.clip(); for(let i=0;i<strata;i++){ const yy=base-amp*0.3+i*12; ctx.beginPath(); ctx.moveTo(0,yy); for(let x2=0;x2<=W;x2+=22) ctx.lineTo(x2,yy+Math.sin(x2*0.03+i+seed)*2.5); ctx.lineWidth=2; ctx.strokeStyle=i%2?'rgba(120,50,30,.35)':'rgba(255,210,160,.3)'; ctx.stroke(); }
      for(let x2=10;x2<W;x2+=30+sp()*40){ ctx.beginPath(); ctx.moveTo(x2,base-amp); ctx.lineTo(x2+(sp()-0.5)*10,TB_FY); ctx.lineWidth=1.6; ctx.strokeStyle='rgba(90,40,25,.3)'; ctx.stroke(); } ctx.restore();
    if(top) for(const p of pts) if(sp()<0.25){ ctx.beginPath(); ctx.arc(p[0]+10,p[1]-3,5+sp()*4,0,6.28); ctx.fillStyle='#9aa45a'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); } };
  layer(120,40,'#eab38a',0,1,3); layer(150,46,'#dc8f62',1,2,4); layer(186,40,'#c4704a',1,3,4);
  ctx.fillStyle='rgba(60,25,15,.25)'; ctx.fillRect(0,TB_FY-6,W,12);
  // 원근 사막 바닥
  g=ctx.createLinearGradient(0,TB_FY,0,H); g.addColorStop(0,'#e7c28a'); g.addColorStop(0.4,'#efd29a'); g.addColorStop(1,'#e2b878'); ctx.fillStyle=g; ctx.fillRect(0,TB_FY+4,W,H-TB_FY);
  ctx.save(); ctx.beginPath(); ctx.rect(0,TB_FY+4,W,H); ctx.clip();
  ctx.strokeStyle='rgba(170,120,70,.22)'; ctx.lineWidth=1.4; for(let i=-8;i<=8;i++){ ctx.beginPath(); ctx.moveTo(W/2+i*40,TB_FY+4); ctx.lineTo(W/2+i*150,H+10); ctx.stroke(); }
  for(let k=1;k<7;k++){ const yy=TB_FY+4+Math.pow(k/7,1.6)*(H-TB_FY); ctx.beginPath(); ctx.moveTo(0,yy); ctx.lineTo(W,yy); ctx.strokeStyle='rgba(170,120,70,.14)'; ctx.stroke(); }
  for(let i=0;i<46;i++){ const xx=sp()*W, yy=TB_FY+14+sp()*(H-TB_FY-14), s=tbPS(yy); ctx.beginPath(); ctx.ellipse(xx,yy,(18+sp()*40)*s,(4+sp()*8)*s,0,0,6.28); ctx.fillStyle=sp()<0.5?'rgba(255,235,190,.35)':'rgba(190,140,80,.18)'; ctx.fill(); }
  for(let i=0;i<120;i++){ const xx=sp()*W, yy=TB_FY+12+sp()*(H-TB_FY-12), s=tbPS(yy); ctx.beginPath(); ctx.ellipse(xx,yy,(1.6+sp()*2.4)*s,(1+sp()*1.4)*s,0,0,6.28); ctx.fillStyle=sp()<0.5?'#c99a62':'#f6e3b8'; ctx.fill(); }
  // 돌 고리 (시안의 둥근 돌 원)
  const ring=(cx,cy,r)=>{ const s=tbPS(cy); r*=s; ctx.beginPath(); ctx.ellipse(cx,cy,r*1.2,r*0.46,0,0,6.28); ctx.fillStyle='rgba(200,150,95,.35)'; ctx.fill();
    for(let k=0;k<10;k++){ const a=k/10*6.28; ctx.beginPath(); ctx.ellipse(cx+Math.cos(a)*r*1.2,cy+Math.sin(a)*r*0.46,r*0.17,r*0.11,0,0,6.28); ctx.fillStyle=k%2?'#cdb08a':'#b8956c'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); } };
  ring(W*0.14,270,30); ring(W*0.42,372,30); ring(W*0.88,342,26); ring(W*0.62,240,18);
  // 바퀴 자국 · 작은 선인장 · 해골 대신 소뿔 없이 그냥 돌
  ctx.setLineDash([16,10]); ctx.lineWidth=3; ctx.strokeStyle='rgba(150,100,60,.3)'; for(const o of[-22,22]){ ctx.beginPath(); ctx.moveTo(0,300+o*0.6); ctx.quadraticCurveTo(W/2,262+o*0.5,W,300+o*0.6); ctx.stroke(); } ctx.setLineDash([]);
  ctx.restore();
  // 앞쪽 바위
  for(let xx=-10;xx<W+20;xx+=50+sp()*30){ const r=10+sp()*12; ctx.beginPath(); ctx.ellipse(xx,H+2,r*1.6,r,0,0,6.28); ctx.fillStyle=sp()<0.5?'#b07a52':'#c48c5e'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); }
}
function tbBobWheel(x,y,r,spin,dark){ ctx.save(); ctx.translate(x,y); ctx.beginPath(); ctx.ellipse(0,0,r*0.42,r,0,0,6.28); ctx.fillStyle=dark?'#5a3d26':'#7a5534'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle=INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0,0,r*0.32,r*0.82,0,0,6.28); ctx.fillStyle=dark?'#8a6a48':'#c9a070'; ctx.fill(); ctx.lineWidth=2; ctx.stroke();
  ctx.strokeStyle=dark?'#5a3d26':'#7a5534'; ctx.lineWidth=2.4; for(let k=0;k<6;k++){ const a=spin+k*1.047; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(a)*r*0.3,Math.sin(a)*r*0.8); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0,0,r*0.1,r*0.2,0,0,6.28); ctx.fillStyle=BOB_C.hoop; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore(); }
function tbDrawBob(b,t){ const s=tbBK(b.y), by=tbBodyY(b), ph2=b.ph>1, hl=b.hit>0, sink=b.st==='down'?clamp(b.boomT/1.8,0,1):0;
  softShadow(ctx,b.x,b.y+4,110*s,26*s,0.38);
  ctx.save(); ctx.translate(b.x,b.y+sink*16*s); ctx.scale(s,s); if(sink) ctx.rotate(sink*0.12);
  const spin=b.wp*0.9;
  // 뒤 바퀴
  tbBobWheel(-46,-30,30,spin,true); tbBobWheel(46,-30,30,spin,true);
  // 굴뚝
  rr(2,by-112,14,60,4); outlineFill(BOB_C.steelD,2.4); rr(-3,by-118,24,10,4); outlineFill(BOB_C.steel,2.4);
  // 통 몸통
  const bw=74, bh=54, cy=by-2;
  ctx.beginPath(); ctx.ellipse(0,cy,bw,bh,0,0,6.28); const g=ctx.createLinearGradient(0,cy-bh,0,cy+bh); g.addColorStop(0,ph2?'#e29a58':BOB_C.woodL); g.addColorStop(0.55,BOB_C.wood); g.addColorStop(1,BOB_C.woodD); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=3.6; ctx.strokeStyle=INK; ctx.stroke();
  ctx.save(); ctx.clip(); ctx.strokeStyle='rgba(90,50,25,.5)'; ctx.lineWidth=2; for(let k=-3;k<=3;k++){ ctx.beginPath(); ctx.ellipse(0,cy,Math.abs(k)*20+4,bh,0,k<0?Math.PI*0.5:-Math.PI*0.5,k<0?Math.PI*1.5:Math.PI*0.5); ctx.stroke(); }
    for(const hx of[-44,44]){ rr(hx-6,cy-bh,12,bh*2,3); ctx.fillStyle=BOB_C.hoop; ctx.fill(); ctx.fillStyle='rgba(255,255,255,.25)'; ctx.fillRect(hx-4,cy-bh,3,bh*2); }
    if(ph2){ ctx.strokeStyle='rgba(255,200,90,.9)'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(-20,cy-10); ctx.lineTo(-8,cy+4); ctx.lineTo(-14,cy+18); ctx.moveTo(18,cy-16); ctx.lineTo(26,cy); ctx.stroke(); }
    ctx.restore();
  // 앞 철판 · 별 뱃지 · 엿보는 구멍
  rr(-26,cy+6,52,26,8); outlineFill(BOB_C.steel,2.6); starPath(0,cy+19,8,0); outlineFill('#ffd24c',1.6);
  for(const sx of[-18,18]){ ctx.beginPath(); ctx.arc(sx,cy+19,2.4,0,6.28); ctx.fillStyle=BOB_C.hoopL; ctx.fill(); }
  // 대포 두 개 (tbMuzzle 위치와 맞춰요)
  for(const side of[-1,1]){ const a=side<0?b.aimL:b.aimR, rec=side<0?b.recL:b.recR, sx=side*46, sy=by+4, ex=sx+side*12, ey=sy+16;
    ctx.save(); ctx.translate(ex,ey); ctx.rotate(a); const L=46-rec*9; rr(-6,-9,L+6,18,8); outlineFill(BOB_C.steelD,2.8); rr(L-6,-11,12,22,5); outlineFill(BOB_C.steel,2.4); ctx.beginPath(); ctx.ellipse(L+6,0,3,7,0,0,6.28); ctx.fillStyle='#2a2422'; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.arc(ex,ey,11,0,6.28); outlineFill(BOB_C.hoop,2.6); ctx.beginPath(); ctx.arc(ex,ey,4,0,6.28); ctx.fillStyle=BOB_C.hoopL; ctx.fill(); }
  // 위 뚜껑 + 밥 (모자 · 파란 두건)
  ctx.beginPath(); ctx.ellipse(0,cy-bh+6,34,10,0,0,6.28); outlineFill(BOB_C.woodD,2.6);
  const bobY=cy-bh-6+Math.sin(t*4)*1.5;
  rr(-15,bobY-6,30,20,8); outlineFill('#c9a878',2.4);
  ctx.beginPath(); ctx.arc(0,bobY-16,14,0,6.28); outlineFill(BOB_C.skin,2.6);
  ctx.beginPath(); ctx.moveTo(-14,bobY-14); ctx.quadraticCurveTo(0,bobY-2,14,bobY-14); ctx.lineTo(13,bobY-6); ctx.quadraticCurveTo(0,bobY+4,-13,bobY-6); ctx.closePath(); outlineFill(BOB_C.band,2.2);
  ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(-5,bobY-19,2,0,6.28); ctx.arc(5,bobY-19,2,0,6.28); ctx.fill();
  ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-9,bobY-25+(ph2?2:0)); ctx.lineTo(-2,bobY-23); ctx.moveTo(9,bobY-25+(ph2?2:0)); ctx.lineTo(2,bobY-23); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0,bobY-28,26,6,0,0,6.28); outlineFill(BOB_C.hat,2.6); rr(-13,bobY-44,26,17,7); outlineFill(BOB_C.hat,2.6); rr(-13,bobY-32,26,4,2); ctx.fillStyle=BOB_C.hatD; ctx.fill();
  // 앞 바퀴
  tbBobWheel(-70,-14,34,spin,false); tbBobWheel(70,-14,34,spin,false);
  // 맞으면 흰 번쩍
  if(hl){ ctx.globalAlpha=0.45; ctx.beginPath(); ctx.ellipse(0,cy,bw,bh,0,0,6.28); ctx.fillStyle='#ffffff'; ctx.fill(); ctx.globalAlpha=1; }
  ctx.restore();
  if(TB.say&&TB.say.t<TB.say.d){ ctx.font='800 12px '+FONT; const c=tbCore(b), sw=ctx.measureText(TB.say.s).width+26, rt=c.x+100*s+sw<W-10, x=rt?c.x+100*s+sw/2:Math.max(sw/2+10,c.x-100*s-sw/2), y=Math.max(76,c.y-70*s); ctx.save(); ctx.font='800 12px '+FONT; const w=Math.min(W-40,ctx.measureText(TB.say.s).width+26); rr(x-w/2,y-16,w,30,12); outlineFill('#fff8e6',2.4); const ex=rt?x-w/2:x+w/2, dx=rt?-1:1; ctx.beginPath(); ctx.moveTo(ex,y-6); ctx.lineTo(ex+dx*14,y+2); ctx.lineTo(ex,y+6); ctx.closePath(); outlineFill('#fff8e6',2); ctx.fillStyle='#fff8e6'; ctx.fillRect(ex-(rt?0:3),y-5,3,10); T(TB.say.s,x,y-1,12,INK,'center',0); ctx.restore(); } }
function tbBobSay(s,d){ if(TB) TB.say={s,t:0,d:d||2.6}; }
/* ---- 1막: 밥 은신처 → 아레나 ---- */
function a1BobArena(){ const a=a1S(), aw=!!(WD&&WD.map==='a1w'); wStash(); const w=save.w; if(aw){ w.map='a1w'; w.x=AW_BOSS.x; w.y=AW_BOSS.y+150; } else { w.map='wild'; w.x=A1_HIDE.x; w.y=A1_HIDE.y+120; } persist(); if(window.__a1Log) window.__a1Log.push(['arena']);
  const hp=a.bobAHp>0?a.bobAHp:BOB_AHP;
  J.toast=null; tbStart({kind:'bob',hp,max:BOB_AHP,onWin:a1BobWin,onLose:a1BobLose,onQuit:a1BobLose,wide:aw}); tbBobSay('내 주머니엔 먼지밖에 없었어. 그래서 네 금고가 반짝여 보였지.',3.4); }
function a1BobWin(){ const a=a1S(); a.bobAHp=0; TB=null; toWild({}); const D=WD, R=a1R(), HP=D.map==='a1w'?{x:AW_BOSS.x,y:AW_BOSS.y+60}:A1_HIDE; for(let k=0;k<12;k++) D.coins.push({x:HP.x+rand(-30,30),y:HP.y+rand(-20,20),v:4,t:0});
  D.fx.push({k:'poof',x:HP.x,y:HP.y,t:0}); sfx.win&&sfx.win(); a.bob=1; R.bobDown={x:HP.x,y:HP.y,t:0}; a1Say('아야… 이건 아야지, 반짝이는 별이다 별.','bob',3); a1Set(6); a1Log('caught'); R.endT=1.6; setMusic&&setMusic('desert'); persist(); if(window.__a1Log) window.__a1Log.push(['bobDown']); }
function a1BobLose(){ const a=a1S(); if(TB&&TB.b) a.bobAHp=Math.max(1,Math.round(TB.b.hp)); TB=null; const w=save.w; if(w.map==='a1w'&&awWant()){ w.x=AW_BOSS.x; w.y=AW_BOSS.y+340; } else { w.map='wild'; w.x=A1_HIDE.x; w.y=Math.min(WMAPS.wild.h-40,A1_HIDE.y+260); } w.hp=wMaxHp(); persist(); toWild({heal:true}); const R=a1R(); R.gunT=-2; jToast('밥이 통메카를 고치는 중 · 다시 다가가면 이어서 싸워요'); }
Object.assign(window.__w,{a1BobArena,a1BobWin,a1BobLose,BOB_AHP,tbBobSay});
