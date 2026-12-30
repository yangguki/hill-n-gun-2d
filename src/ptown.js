/* ===== v18-10 · 먼지마을 = 전투 없는 RPG 마을 (디자이너 v2 화면 시안 01a 광장 · 01b 목장 · 01c 마을 문) =====
   걸어 다니며 NPC와 이야기 · 이름표 + 말풍선 아이콘 · 미니맵 목표 · 버튼은 구르기 + 의뢰. 적 · 총격 없음.
   1막: 0단계 싸움은 마을 문 밖(넓은 황야) · 사건 소개 · 단서 · 쥐돌이는 마을(목장) 안 · 4~5단계는 다시 문 밖.
   그림: 지도풍 샘플(sample-map) 느낌 — 붓결 땅 · 빽빽한 소품 · 얇은 진갈색 선 · 크림 이름판. 전부 코드로 그림. */
WMAPS.town={w:1800,h:1300,name:'먼지마을'};
const TW_INK='#3E2A1C', TW_CREAM='#FFF4DC', TW_ORANGE='#F0883A';
const TOWN_START={x:900,y:700}, TOWN_ARR={x:1480,y:905}, TOWN_GATE={x:1480,y:1125}, TOWN_PLAZA={x:900,y:560,rx:300,ry:185}, TOWN_BOARD={x:1010,y:430}, TOWN_WAGON={x:1280,y:880};
const TOWN_RANCH={x0:90,x1:680,y0:760,y1:1050};
const TOWN_BLD=[
  {id:'sheriff',x:720,y:350,w:200,h:120,wall:'#e8d2a0',roof:'#6f8aa8',sign:'보안관 사무소'},
  {id:'store',x:1140,y:350,w:210,h:120,wall:'#f0e2b8',roof:'#6aa080',sign:'잡화점',awn:1},
  {id:'diner',x:470,y:560,w:190,h:110,wall:'#f3dcae',roof:'#d8a050',sign:'식당'},
  {id:'clock',x:1450,y:395,w:90,h:170,wall:'#efe4c8',roof:'#5f7fa8',sign:'키로의 시계탑',clock:1},
  {id:'tower',x:1650,y:760,w:70,h:120,wall:'#b98a5a',roof:'#6f8aa8',sign:'망루',tower:1}];
const TOWN_NPC=[
  {id:'masa',n:'마사 폴',k:'masa',x:300,y:915},
  {id:'hank',n:'행크 폴',k:'hank',x:430,y:920},
  {id:'lucy',n:'루시',k:'lucy',x:365,y:955},
  {id:'sheriff',n:'보안관',k:'sheriff',x:700,y:430},
  {id:'store',n:'상점 주인',k:'shop',x:1120,y:430},
  {id:'cook',n:'식당 주인',k:'cook',x:560,y:625},
  {id:'vill',n:'마을 사람',k:'vill',x:1030,y:720},
  {id:'kiro',n:'시계공 키로',k:'kiro',x:1395,y:470},
  {id:'guard',n:'문지기',k:'guard',x:1600,y:995}];
const TOWN_AREA=['중앙 광장','폴 가족 목장','마을 문'];
function townAreaAt(x,y){ if(x<700&&y>740) return 1; if(x>1330&&y>640) return 2; return 0; }
function townOn(){ return jOn(); }
/* ---- 장애물 (충돌 원 + 그리기) ---- */
function townObs(){ const M=WMAPS.town, rnd=seeded(188), L=[];
  const add=(x,y,r,k,o)=>L.push(Object.assign({x,y,r,k,tw:1,reg:7},o||{}));
  const chain=(x0,y0,x1,y1,k,step,o)=>{ const n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/step)); for(let i=0;i<=n;i++) add(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,10,k,Object.assign({v:i,dx:(x1-x0)/n,dy:(y1-y0)/n},o||{})); };
  // 건물: 바닥 줄을 따라 숨은 원 + 그리기 1개
  for(const b of TOWN_BLD){ add(b.x,b.y,18,'bld',{b}); for(let dx=-b.w/2+18;dx<=b.w/2-18;dx+=30) add(b.x+dx,b.y-14,20,'hid',{hid:1}); }
  // 폴 가족 목장 건물 (집 · 헛간 · 마구간)
  add(A1_HOME.x,A1_HOME.y,18,'ranch'); for(const [cx,w] of[[A1_HOME.x,140],[A1_HOME.x-165,110],[A1_HOME.x+160,100]]) for(let dx=-w/2+16;dx<=w/2-16;dx+=28) add(cx+dx,A1_HOME.y-34,18,'hid',{hid:1});
  for(const n of TOWN_NPC) add(n.x,n.y-2,13,'hid',{hid:1});
  // 우물 · 의뢰판 · 장터 판
  add(930,585,30,'well'); add(TOWN_BOARD.x,TOWN_BOARD.y,16,'board'); add(1255,480,22,'stall');
  // 울타리: 마을 둘레 + 마을 문 (오른쪽 가운데)
  chain(40,90,1760,90,'fence',34); chain(40,1070,1414,1070,'fence',34); chain(1546,1070,1760,1070,'fence',34); chain(40,90,40,1070,'fence',34); chain(1760,90,1760,1070,'fence',34);
  add(1416,1072,14,'gpost'); add(1544,1072,14,'gpost'); add(1480,1074,2,'garch');
  // 목장 울타리 (광장 쪽 입구는 열림)
  chain(TOWN_RANCH.x1,760,TOWN_RANCH.x1,880,'fence',34); chain(TOWN_RANCH.x1,980,TOWN_RANCH.x1,1050,'fence',34);
  chain(TOWN_RANCH.x0+60,TOWN_RANCH.y0-20,420,TOWN_RANCH.y0-20,'fence',34); chain(560,TOWN_RANCH.y0-20,TOWN_RANCH.x1,TOWN_RANCH.y0-20,'fence',34);
  // 가로등
  for(const [x,y] of[[620,700],[1190,700],[620,420],[1260,640],[1400,1010],[1560,1010],[800,880],[1000,880]]) add(x,y,6,'lamp');
  // 통 · 상자
  for(const [x,y] of[[600,440],[860,420],[1290,430],[1580,640],[260,600],[1060,250]]) add(x,y,11,'barrel');
  // 소나무 · 선인장 · 바위 (가장자리에 빽빽하게)
  const keep=[[TOWN_PLAZA.x,TOWN_PLAZA.y,330],[A1_HOME.x,A1_HOME.y+40,280],[1460,760,170],[1480,1060,150],[1140,380,170],[720,380,150],[470,580,140],[1280,880,120],[1650,760,80],[TOWN_START.x,TOWN_START.y,80]];
  const road=(x,y)=>(Math.abs(y-570)<70&&x>1180&&x<1460)||(Math.abs(x-1480)<80&&y>600)||(Math.abs(x-700)<60&&y>620&&y<800);
  for(let gy=110;gy<1060;gy+=70) for(let gx=60;gx<1740;gx+=70){ const x=gx+rnd()*40, y=gy+rnd()*40, k=rnd(); if(keep.some(p=>Math.hypot(p[0]-x,p[1]-y)<p[2])) continue; if(road(x,y)) continue;
    const edge=Math.min(x-40,1760-x,y-90,1070-y), pr=edge<90?0.85:(edge<220?0.42:0.14); if(rnd()>pr) continue;
    const t=k<0.55?'pine':(k<0.72?'cactus':(k<0.86?'rock':'bush')); add(x,y,t==='pine'?17:(t==='rock'?13:(t==='bush'?11:10)),t,{s:0.85+rnd()*0.4,v:Math.floor(rnd()*3)}); }
  for(const [x,y,k] of[[200,1150,'cactus'],[420,1220,'rock'],[700,1160,'cactus'],[980,1240,'rock'],[1200,1150,'cactus'],[1660,1180,'rock'],[1740,1240,'cactus'],[60,1250,'rock']]) add(x,y,k==='rock'?13:10,k,{s:1,v:0});
  const G={}; for(const o of L){ const key=Math.floor(o.x/200)+','+Math.floor(o.y/200); (G[key]=G[key]||[]).push(o); }
  return {L,G}; }
/* ---- 땅 (한 번 그려 두는 큰 그림) ---- */
let TOWN_GROUND=null;
function townGround(){ if(TOWN_GROUND) return TOWN_GROUND; const M=WMAPS.town, S=1.5, [c,x]=mkCanvas(M.w,M.h,S), rnd=seeded(1810);
  withCtx(x,()=>{ ctx.fillStyle='#a9c46e'; ctx.fillRect(0,0,M.w,M.h);
    // 붓결 풀
    const GR=['#9cbb62','#b5cf7c','#8fb058','#c2d58a','#a6c26c'];
    for(let i=0;i<5200;i++){ const px=rnd()*M.w, py=rnd()*M.h; ctx.save(); ctx.translate(px,py); ctx.rotate(-0.5+rnd()*0.4); ctx.fillStyle=GR[Math.floor(rnd()*GR.length)]; ctx.globalAlpha=0.55; ctx.beginPath(); ctx.ellipse(0,0,6+rnd()*14,1.6+rnd()*2.2,0,0,6.28); ctx.fill(); ctx.restore(); }
    // 마른 모래 땅 얼룩
    for(let i=0;i<26;i++){ const px=rnd()*M.w, py=rnd()*M.h; ctx.globalAlpha=0.5; ctx.fillStyle='#d8c58c'; ctx.beginPath(); ctx.ellipse(px,py,60+rnd()*90,30+rnd()*40,rnd()*3,0,6.28); ctx.fill(); } ctx.globalAlpha=1;
    // 흙길
    const path=(pts,w)=>{ ctx.lineCap='round'; ctx.lineJoin='round'; for(const [lw,col] of[[w+10,'rgba(150,120,70,.35)'],[w,'#e4cf98'],[w*0.55,'#ecdcae']]){ ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.lineWidth=lw; ctx.strokeStyle=col; ctx.stroke(); } };
    path([[1200,560],[1400,590],[1480,700],[1480,1300]],96); path([[700,690],[640,780],[560,840],[440,900]],80); path([[900,380],[900,120]],70); path([[620,560],[380,600],[200,640]],60); path([[1120,700],[1300,780],[1440,800]],56);
    for(let i=0;i<900;i++){ const px=rnd()*M.w, py=rnd()*M.h; ctx.fillStyle=rnd()<0.5?'rgba(160,130,80,.35)':'rgba(255,250,230,.35)'; ctx.beginPath(); ctx.arc(px,py,1+rnd()*1.6,0,6.28); ctx.fill(); }
    // 목장 마당 (올리브)
    ctx.fillStyle='#aba666'; ctx.beginPath(); ctx.roundRect?ctx.roundRect(TOWN_RANCH.x0,TOWN_RANCH.y0,TOWN_RANCH.x1-TOWN_RANCH.x0,TOWN_RANCH.y1-TOWN_RANCH.y0,40):ctx.rect(TOWN_RANCH.x0,TOWN_RANCH.y0,TOWN_RANCH.x1-TOWN_RANCH.x0,TOWN_RANCH.y1-TOWN_RANCH.y0); ctx.fill();
    for(let i=0;i<900;i++){ const px=TOWN_RANCH.x0+rnd()*(TOWN_RANCH.x1-TOWN_RANCH.x0), py=TOWN_RANCH.y0+rnd()*(TOWN_RANCH.y1-TOWN_RANCH.y0); ctx.fillStyle=rnd()<0.5?'rgba(130,126,70,.5)':'rgba(196,190,120,.5)'; ctx.beginPath(); ctx.ellipse(px,py,5+rnd()*8,1.6,-0.4,0,6.28); ctx.fill(); }
    // 광장 자갈돌
    const P=TOWN_PLAZA; ctx.fillStyle='#d8d0bc'; ctx.beginPath(); ctx.ellipse(P.x,P.y,P.rx,P.ry,0,0,6.28); ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='rgba(62,42,28,.45)'; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(P.x,P.y,P.rx-4,P.ry-4,0,0,6.28); ctx.clip();
    for(let yy=P.y-P.ry;yy<P.y+P.ry;yy+=15) for(let xx=P.x-P.rx+((yy/15)%2?8:0);xx<P.x+P.rx;xx+=17){ const sx=xx+rnd()*3, sy=yy+rnd()*3; ctx.beginPath(); ctx.ellipse(sx,sy,7+rnd()*1.5,5.2,0,0,6.28); ctx.fillStyle=['#e6dfcc','#cfc6b0','#dcd4c0','#c6bca6'][Math.floor(rnd()*4)]; ctx.fill(); ctx.lineWidth=1.1; ctx.strokeStyle='rgba(62,42,28,.32)'; ctx.stroke(); }
    ctx.restore();
    ctx.setLineDash([10,12]); ctx.lineWidth=3; ctx.strokeStyle='rgba(255,250,236,.8)'; ctx.beginPath(); ctx.ellipse(P.x,P.y,P.rx*0.72,P.ry*0.72,0,0,6.28); ctx.stroke(); ctx.setLineDash([]);
    // 꽃 · 자갈
    for(let i=0;i<420;i++){ const px=rnd()*M.w, py=rnd()*M.h; if(Math.hypot((px-P.x)/P.rx,(py-P.y)/P.ry)<1.05) continue; const k=rnd(); if(k<0.5){ ctx.fillStyle=['#fff4dc','#ffd76a','#f7b6c8','#bcd8ff'][Math.floor(rnd()*4)]; ctx.beginPath(); ctx.arc(px,py,2.2,0,6.28); ctx.fill(); }
      else { ctx.beginPath(); ctx.ellipse(px,py,3+rnd()*3,2+rnd()*2,0,0,6.28); ctx.fillStyle='#bfb39a'; ctx.fill(); ctx.lineWidth=1; ctx.strokeStyle='rgba(62,42,28,.4)'; ctx.stroke(); } }
    // 마을 문 밖 (오른쪽 끝): 모래
    const g=ctx.createLinearGradient(0,1070,0,1180); g.addColorStop(0,'rgba(223,199,138,0)'); g.addColorStop(1,'rgba(223,199,138,1)'); ctx.fillStyle=g; ctx.fillRect(0,1070,M.w,110); ctx.fillStyle='#dfc78a'; ctx.fillRect(0,1180,M.w,M.h-1180);
    path([[1480,1080],[1480,1300]],96);
    for(let i=0;i<500;i++){ const px=rnd()*M.w, py=1090+rnd()*(M.h-1090); ctx.fillStyle=rnd()<0.5?'rgba(170,140,90,.35)':'rgba(255,250,230,.4)'; ctx.beginPath(); ctx.ellipse(px,py,3+rnd()*6,1.4,-0.3,0,6.28); ctx.fill(); }
  });
  return (TOWN_GROUND=c); }
function townDrawFloor(t,x0,x1,y0,y1){ const c=townGround(), S=1.5, M=WMAPS.town; const sx=Math.max(0,x0), sy=Math.max(0,y0), ex=Math.min(M.w,x1), ey=Math.min(M.h,y1); if(ex<=sx||ey<=sy) return;
  ctx.drawImage(c,sx*S,sy*S,(ex-sx)*S,(ey-sy)*S,sx,sy,ex-sx,ey-sy);
  a1TownGround(t); }
/* ---- 소품 그림 (얇은 진갈색 선) ---- */
function twFill(col,lw){ ctx.lineJoin='round'; ctx.lineCap='round'; ctx.fillStyle=col; ctx.fill(); ctx.lineWidth=lw||1.8; ctx.strokeStyle=TW_INK; ctx.stroke(); }
function townDrawObs(o,t){ if(o.hid||o.k==='hid') return; const x=o.x, y=o.y, s=o.s||1; ctx.save(); ctx.translate(x,y);
  if(o.k==='pine'){ ctx.scale(s,s); softShadow(ctx,4,2,22,7,0.28); rr(-3,-12,6,14,2); twFill('#8a5a38'); const L=[[-28,'#4f8a4a'],[-44,'#5f9a52'],[-58,'#74ad5c']]; for(let i=0;i<3;i++){ const yy=L[i][0], w=22-i*5; ctx.beginPath(); ctx.moveTo(-w,yy+16); ctx.lineTo(0,yy-14); ctx.lineTo(w,yy+16); ctx.closePath(); twFill(o.v===1?['#4a8452','#5b955a','#6ea864'][i]:L[i][1]); }
    ctx.fillStyle='rgba(255,255,255,.25)'; ctx.beginPath(); ctx.moveTo(-4,-66); ctx.lineTo(0,-72); ctx.lineTo(2,-60); ctx.fill(); }
  else if(o.k==='cactus'){ ctx.restore(); cactusProp(x,y,0.95*s); return; }
  else if(o.k==='rock'){ ctx.scale(s,s); softShadow(ctx,2,2,16,5,0.28); for(const [dx,dy,r,c] of[[-7,-6,9,'#b8ae9c'],[6,-7,8,'#cfc6b2'],[0,-14,7,'#c4bba7']]){ ctx.beginPath(); ctx.ellipse(dx,dy,r,r*0.75,0,0,6.28); twFill(c); } }
  else if(o.k==='bush'){ ctx.scale(s,s); softShadow(ctx,2,2,14,4,0.25); for(const [dx,dy,r] of[[-7,-8,8],[6,-9,8],[0,-15,8]]){ ctx.beginPath(); ctx.arc(dx,dy,r,0,6.28); twFill(o.v===2?'#86b062':'#7aa65a'); } if(o.v===0){ ctx.fillStyle='#ffd76a'; ctx.beginPath(); ctx.arc(-4,-13,2,0,6.28); ctx.arc(5,-10,2,0,6.28); ctx.fill(); } }
  else if(o.k==='fence'){ rr(-3,-20,6,22,2); twFill('#b98a5a',1.6); if(o.dx||o.dy){ if(Math.abs(o.dx)>Math.abs(o.dy)){ rr(0,-16,o.dx,4,1.5); twFill('#c99a66',1.4); rr(0,-8,o.dx,4,1.5); twFill('#c99a66',1.4); } } }
  else if(o.k==='gpost'){ softShadow(ctx,0,2,16,5,0.3); rr(-9,-110,18,112,4); twFill('#9a6a40',2); ell(0,-116,11,7,'#b98a5a',2); ctx.beginPath(); ctx.arc(0,-70,7,0,6.28); twFill('#ffe9a8',1.6); }
  else if(o.k==='garch'){ ctx.restore(); townArch(x,y,t); return; }
  else if(o.k==='lamp'){ softShadow(ctx,2,2,8,3,0.25); rr(-2,-52,4,52,2); twFill('#4a3a30',1.4); rr(-6,-62,12,12,3); twFill('#ffe9a8',1.6); if(!lowfx()){ ctx.globalAlpha=0.25+0.1*Math.sin(t*3+x); ctx.beginPath(); ctx.arc(0,-56,14,0,6.28); ctx.fillStyle='#fff0a8'; ctx.fill(); ctx.globalAlpha=1; } }
  else if(o.k==='barrel'){ softShadow(ctx,2,2,12,4,0.28); rr(-10,-24,20,24,6); twFill('#a87a4a'); ctx.fillStyle='#6a5040'; ctx.fillRect(-10,-18,20,2.4); ctx.fillRect(-10,-8,20,2.4); }
  else if(o.k==='well'){ softShadow(ctx,0,4,40,10,0.3); ctx.beginPath(); ctx.ellipse(0,-8,34,16,0,0,6.28); twFill('#c9c0ae',2.2); ctx.beginPath(); ctx.ellipse(0,-12,24,10,0,0,6.28); twFill('#5a7a9a',1.8); rr(-28,-62,5,50,2); twFill('#8a5a38'); rr(23,-62,5,50,2); twFill('#8a5a38');
    ctx.beginPath(); ctx.moveTo(-40,-58); ctx.lineTo(0,-84); ctx.lineTo(40,-58); ctx.closePath(); twFill('#6f8aa8',2.2); rr(-6,-48,12,10,2); twFill('#a87a4a',1.4); }
  else if(o.k==='board'){ softShadow(ctx,0,2,30,6,0.3); rr(-28,-8,6,10,2); twFill('#8a5a38'); rr(22,-8,6,10,2); twFill('#8a5a38'); rr(-34,-56,68,48,4); twFill('#b98a5a',2.2); for(const [dx,dy,c] of[[-26,-50,'#fff4dc'],[-6,-48,'#fff3c4'],[12,-50,'#fff4dc'],[-18,-30,'#fff3c4'],[4,-30,'#fff4dc']]){ rr(dx,dy,16,16,2); twFill(c,1.2); } }
  else if(o.k==='stall'){ softShadow(ctx,0,2,44,8,0.3); rr(-40,-30,80,30,4); twFill('#b98a5a',2); for(const [dx,c] of[[-26,'#ffd76a'],[-8,'#8fd08a'],[10,'#bcd8ff'],[28,'#f7c08a']]){ ctx.beginPath(); ctx.arc(dx,-32,7,0,6.28); twFill(c,1.4); } rr(-46,-78,4,48,1.5); twFill('#8a5a38',1.4); rr(42,-78,4,48,1.5); twFill('#8a5a38',1.4);
    for(let i=0;i<6;i++){ ctx.beginPath(); ctx.moveTo(-48+i*16,-80); ctx.lineTo(-32+i*16,-80); ctx.lineTo(-32+i*16,-66); ctx.quadraticCurveTo(-40+i*16,-60,-48+i*16,-66); ctx.closePath(); twFill(i%2?'#fff4dc':'#5f8ac0',1.4); } ctx.restore(); townTag(x,y-96,'잡화 장터','#bcd8ff'); return; }
  else if(o.k==='bld'){ ctx.restore(); townBld(o.b,t); return; }
  else if(o.k==='ranch'){ ctx.restore(); a1DrawHome(x,y,t); return; }
  ctx.restore(); }
function townBld(b,t){ const x=b.x, y=b.y, w=b.w, h=b.h; ctx.save(); softShadow(ctx,x+6,y+4,w*0.56,16,0.32);
  if(b.tower){ for(const dx of[-26,26]){ rr(x+dx-3,y-h+40,6,h-40,2); twFill('#8a5a38'); } ctx.beginPath(); ctx.moveTo(x-26,y-h+50); ctx.lineTo(x+26,y-h+50); ctx.moveTo(x,y); ctx.lineTo(x,y-h+50); ctx.lineWidth=2; ctx.strokeStyle='#6a4a30'; ctx.stroke(); rr(x-34,y-h-10,68,54,6); twFill(b.wall,2.2); ctx.beginPath(); ctx.moveTo(x-40,y-h-10); ctx.lineTo(x,y-h-38); ctx.lineTo(x+40,y-h-10); ctx.closePath(); twFill(b.roof,2.2); for(let i=0;i<3;i++){ ctx.fillStyle='rgba(62,42,28,.3)'; ctx.fillRect(x-32,y-h+i*16,64,2); } ctx.restore(); return; }
  if(b.clock){ rr(x-w/2,y-h,w,h,4); twFill(b.wall,2.2); ctx.beginPath(); ctx.moveTo(x-w/2-10,y-h); ctx.lineTo(x,y-h-60); ctx.lineTo(x+w/2+10,y-h); ctx.closePath(); twFill(b.roof,2.2);
    ctx.beginPath(); ctx.arc(x,y-h+38,26,0,6.28); twFill('#fff4dc',2.2); for(let i=0;i<12;i++){ const a=i/12*6.28; ctx.beginPath(); ctx.arc(x+Math.cos(a)*21,y-h+38+Math.sin(a)*21,1.4,0,6.28); ctx.fillStyle=TW_INK; ctx.fill(); }
    const hh=(t*0.05)%6.28, mm=(t*0.6)%6.28; ctx.lineWidth=2.4; ctx.strokeStyle=TW_INK; ctx.beginPath(); ctx.moveTo(x,y-h+38); ctx.lineTo(x+Math.cos(hh-1.57)*11,y-h+38+Math.sin(hh-1.57)*11); ctx.moveTo(x,y-h+38); ctx.lineTo(x+Math.cos(mm-1.57)*17,y-h+38+Math.sin(mm-1.57)*17); ctx.stroke();
    a1Gear(x+30,y-h+64,9,7,'#d9b060'); rr(x-13,y-40,26,40,3); twFill('#8a5a38'); rr(x-30,y-96,18,22,2); twFill('#bfe0f0',1.6); rr(x+12,y-96,18,22,2); twFill('#bfe0f0',1.6); ctx.restore(); townTag(x,y-h-74,b.sign); return; }
  // 일반 건물: 벽 · 지붕 · 문 · 창 · 간판
  rr(x-w/2,y-h,w,h,3); twFill(b.wall,2.4); for(let i=1;i<h/16;i++){ ctx.fillStyle='rgba(62,42,28,.12)'; ctx.fillRect(x-w/2+2,y-h+i*16,w-4,1.4); }
  ctx.beginPath(); ctx.moveTo(x-w/2-14,y-h+4); ctx.lineTo(x-w/2+20,y-h-46); ctx.lineTo(x+w/2-20,y-h-46); ctx.lineTo(x+w/2+14,y-h+4); ctx.closePath(); twFill(b.roof,2.4);
  ctx.strokeStyle='rgba(62,42,28,.3)'; ctx.lineWidth=1.4; for(let i=1;i<4;i++){ ctx.beginPath(); ctx.moveTo(x-w/2-14+i*3,y-h+4-i*12); ctx.lineTo(x+w/2+14-i*3,y-h+4-i*12); ctx.stroke(); }
  rr(x-16,y-48,32,48,3); twFill('#8a5a38',2); ctx.beginPath(); ctx.arc(x+9,y-24,2,0,6.28); ctx.fillStyle='#ffd76a'; ctx.fill();
  for(const dx of[-w/2+20,w/2-50]){ rr(x+dx,y-h+30,30,26,2); twFill('#bfe0f0',1.8); ctx.fillStyle='rgba(255,255,255,.5)'; ctx.fillRect(x+dx+4,y-h+33,6,18); }
  if(b.awn){ for(let i=0;i<Math.floor(w/22);i++){ const ax=x-w/2+6+i*22; ctx.beginPath(); ctx.moveTo(ax,y-62); ctx.lineTo(ax+22,y-62); ctx.lineTo(ax+22,y-50); ctx.quadraticCurveTo(ax+11,y-44,ax,y-50); ctx.closePath(); twFill(i%2?'#fff4dc':'#4f9a8a',1.4); } }
  if(b.id==='sheriff'){ ctx.save(); ctx.translate(x,y-h-20); a1Spark(0,0,6); ctx.restore(); }
  if(b.id==='diner'){ ell(x+w/2-24,y-h-40,8,10,'#b0a090',1.6); }
  ctx.restore(); townTag(x,y-h-58,b.sign); }
function townArch(x,y,t){ ctx.save(); ctx.translate(x,y); ctx.beginPath(); ctx.moveTo(-78,-104); ctx.quadraticCurveTo(0,-150,78,-104); ctx.lineWidth=12; ctx.strokeStyle=TW_INK; ctx.stroke(); ctx.lineWidth=8; ctx.strokeStyle='#b98a5a'; ctx.stroke();
  rr(-58,-142,116,26,6); twFill('#a87a4a',2.4); for(const dx of[-40,40]){ ctx.beginPath(); ctx.moveTo(dx,-116); ctx.lineTo(dx,-104); ctx.lineWidth=2; ctx.strokeStyle=TW_INK; ctx.stroke(); }
  ctx.restore(); townTag(x,y-129,'황야로 가는 문','#fff4dc');
  if(!lowfx()) for(let i=0;i<3;i++){ const pu=(t*1.6+i*0.33)%1; ctx.save(); ctx.globalAlpha=0.8*(1-pu); ctx.translate(x,y-150+i*30+pu*12); ctx.beginPath(); ctx.moveTo(-14,-6); ctx.lineTo(0,6); ctx.lineTo(14,-6); ctx.lineWidth=5; ctx.strokeStyle=TW_INK; ctx.stroke(); ctx.lineWidth=3; ctx.strokeStyle='#ffd24c'; ctx.stroke(); ctx.restore(); } }
/* ---- 이름판 · 말풍선 ---- */
let townLabelQ=null, townLabelHero=null, townLabelDirect=false;
function townClampSafe(x,y,isBub){ if(!WD) return [x,y]; const vw=W/VIEW_SCALE, vh=H/VIEW_SCALE, x0=WD.cam.x, y0=WD.cam.y; if(x<x0+6||x>x0+vw-6||y<y0+6||y>y0+vh-6) return [x,y]; const cx=Math.max(x0+vw*0.04, Math.min(x0+vw*0.96, x)); const dlgOn=(typeof uiV5BDlgOn==='function'&&uiV5BDlgOn()); let maxY=y0+vh*(dlgOn?0.71:0.85); if(cx<x0+vw*0.18) maxY=Math.min(maxY, y0+vh*0.68); if(cx>x0+vw*0.78) maxY=Math.min(maxY, y0+vh*0.73); if(isBub) maxY-=20; const cy=Math.max(y0+vh*0.145, Math.min(maxY, y)); return [cx, cy]; }

// 원근 변환 후의 실제 화면 좌표로 이름표를 모았다가 HUD 바로 아래에 그린다.
function townLabelBegin(){ townLabelQ=[]; townLabelHero=null; }
function townLabelScreen(x,y){
  const m=ctx.getTransform(), u=dpr*scale*H/720;
  return {x:(m.a*x+m.c*y+m.e)/u,y:(m.b*x+m.d*y+m.f)/u,kx:Math.hypot(m.a,m.b)/u,ky:Math.hypot(m.c,m.d)/u};
}
function townLabelSetHero(h){
  if(!townLabelQ||!h) return;
  const l=townLabelScreen(h.x-48,h.y-64), r=townLabelScreen(h.x+48,h.y+31);
  const l2=townLabelScreen(h.x-60,h.y-18), r2=townLabelScreen(h.x+60,h.y+22);
  townLabelHero=[[l.x,l.y,r.x,r.y],[l2.x,l2.y,r2.x,r2.y]];
}
function townLabelQueue(x,y,s,col,bub,t){
  if(!townLabelQ||townLabelDirect||ctx!==mainCtx) return false;
  const p=townLabelScreen(x,y);
  ctx.save(); ctx.font='800 11px '+FONT; const w=bub?24:Math.max(44,ctx.measureText(s).width+18); ctx.restore();
  townLabelQ.push({x,y,s,col,bub:!!bub,t,px:p.x,py:p.y,kx:p.kx,ky:p.ky,
    hw:(w/2+2)*p.kx,hh:(bub?17:12)*p.ky,alpha:ctx.globalAlpha});
  return true;
}
function townLabelFlush(D,extras){
  if(!townLabelQ) return;
  const Q=townLabelQ; townLabelQ=null;
  const VW=Math.round(720*W/Math.max(1,H)), VH=720;
  const hud=[[0,0,VW,90],
    [24,VH-208,208,VH],
    [VW-(D&&D.map==='town'?272:376),VH-168,VW,VH]].concat(extras||[]);
  const hero=townLabelHero||[];
  const hard=hud.concat(hero);
  const placed=[];
  const hit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
  const debug=[];
  // 이름표를 먼저 배치하고 말풍선은 짝이 되는 이름표를 따라간다.
  Q.forEach((q,i)=>{ if(q.bub){ for(let j=i-1;j>=0;j--){ const o=Q[j]; if(!o.bub&&Math.abs(o.x-q.x)<1&&o.y>q.y&&o.y-q.y<45){ q.parent=o; break; } } } });
  const order=Q.filter(q=>!q.bub).concat(Q.filter(q=>q.bub));
  for(const q of order){
    const hw=q.hw, hh=q.hh;
    // 화면 밖의 이름표는 화면 안으로 끌어오지 않는다.
    if(q.px<0||q.px>VW||q.py>VH||q.py<-60) continue;
    let bx=q.px, by=q.py;
    if(q.parent&&q.parent.result){ bx+=q.parent.result[0]-q.parent.px; by+=q.parent.result[1]-q.parent.py; }
    const rect=(x,y)=>[x-hw,y-hh,x+hw,y+hh];
    const norm=(x,y)=>[clamp(x,hw+6,VW-hw-6),clamp(y,90+hh,VH-hh-6)];
    let obstacles=hard.concat(placed);
    const solve=(obs)=>{
      const start=norm(bx,by);
      const xs=[start[0]], ys=[start[1]];
      for(const o of obs){
        xs.push(o[0]-hw-1,o[2]+hw+1);
        ys.push(o[1]-hh-1,o[3]+hh+1);
      }
      const cand=[];
      const add=(x,y)=>{ const n=norm(x,y); cand.push(n); };
      add(start[0],start[1]);
      for(const x of xs) add(x,start[1]);
      for(const y of ys) add(start[0],y);
      for(const o of obs){ for(const x of [o[0]-hw-1,o[2]+hw+1]) for(const y of [o[1]-hh-1,o[3]+hh+1,VH-hh-6]) add(x,y); }
      let best=null, bd=Infinity;
      for(const c of cand){
        const dx=c[0]-bx, dy=c[1]-by;
        const d=dx*dx+dy*dy;
        if(d>=bd) continue;
        const r=rect(c[0],c[1]);
        if(obs.some(o=>hit(r,o))) continue;
        best=c; bd=d;
      }
      return best;
    };
    let best=solve(obstacles);
    if(!best) best=solve(hard);
    // HUD와 주인공을 피할 수 없는 이름표는 가려진 채 그리지 않는다.
    if(!best) continue;
    q.result=best;
    const r=rect(best[0],best[1]); placed.push([r[0]-2,r[1]-2,r[2]+2,r[3]+2]);
    // Labels are flushed after the cliff repaint. Keep them off the screen-fixed cliff/sky by sliding them just below it.
    const cliffBottom = Math.round(H * ((D && D.map==='town') ? 0.195 : 0.225)) + 6;
    const cliffV = cliffBottom * 720 / H;
    if(r[1] < cliffV){
      const dy = cliffV - r[1] + 2;
      best = [best[0], best[1] + dy];
      r[1] += dy; r[3] += dy;
    }
    ctx.save();
    const u=dpr*scale*H/720;
    ctx.setTransform(u,0,0,u,0,0);
    ctx.translate(best[0],best[1]); ctx.scale(q.kx,q.ky);
    ctx.globalAlpha=q.alpha;
    townLabelDirect=true;
    try{ if(q.bub) townBubble(0,0,q.s,q.t); else townTag(0,0,q.s,q.col); }
    finally{ townLabelDirect=false; ctx.restore(); }
    debug.push({text:q.bub?'bubble':q.s,rect:r.map(v=>Math.round(v*10)/10),origin:[Math.round(q.px),Math.round(q.py)]});
  }
  window.__townLabelDebug={labels:debug,hud,hero};
}

function townTag(x,y,s,col){ if(s==null||s==='') return; if(townLabelQueue(x,y,s,col,false,0)) return; if(!townLabelDirect) [x,y]=townClampSafe(x,y,0); ctx.save(); ctx.font='800 11px '+FONT; const w=Math.max(44,ctx.measureText(s).width+18), h=19; ctx.fillStyle='rgba(62,42,28,.28)'; rr(x-w/2+1.5,y-h/2+2,w,h,7); ctx.fill(); rr(x-w/2,y-h/2,w,h,7); ctx.fillStyle=TW_INK; ctx.fill(); rr(x-w/2+1.6,y-h/2+1.6,w-3.2,h-3.2,5.6); ctx.fillStyle=col||TW_CREAM; ctx.fill();
  T(s,x,y+0.5,11,TW_INK,'center',0); ctx.restore(); }
function townBubble(x,y,kind,t){ if(townLabelQueue(x,y,kind,null,true,t)) return; if(!townLabelDirect) [x,y]=townClampSafe(x,y,1); ctx.save(); const pu=Math.sin(t*4+x*0.01)*2; ctx.translate(x,y+pu);
  if(kind==='!'){ ctx.beginPath(); ctx.arc(0,0,11,0,6.28); ctx.fillStyle='#ffd24c'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=TW_INK; ctx.stroke(); T('!',0,1,15,TW_INK,'center',0); }
  else { rr(-12,-9,24,17,7); ctx.fillStyle='#fffbe8'; ctx.fill(); ctx.lineWidth=1.8; ctx.strokeStyle=TW_INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-4,8); ctx.lineTo(-8,14); ctx.lineTo(2,8); ctx.fillStyle='#fffbe8'; ctx.fill(); ctx.stroke(); ctx.fillStyle=TW_INK; for(const dx of[-6,0,6]){ ctx.beginPath(); ctx.arc(dx,-1,1.8,0,6.28); ctx.fill(); } }
  ctx.restore(); }
/* ---- POI ---- */
function townPois(){ const L=[];
  TOWN_NPC.forEach((n,i)=>L.push({key:'tn'+i,k:'tnpc',tw:1,i,x:n.x,y:n.y,r:0})); // 다가가면 「대화」 버튼 (E · Enter)
  L.push({key:'tgate',k:'tgate',tw:1,x:TOWN_GATE.x,y:TOWN_GATE.y,r:44});
  L.push({key:'tboard',k:'tboard',tw:1,x:TOWN_BOARD.x,y:TOWN_BOARD.y+26,r:34});
  L.push({key:'shop0',k:'shop',x:TOWN_WAGON.x,y:TOWN_WAGON.y,r:52});
  if(save.a1) a1PoisTown(L);
  return L; }
function townNpcQuest(n){ const a=save.a1; if(!a||a.done||!jOn()) return false; const fam=n.id==='masa'||n.id==='hank'||n.id==='lucy';
  if(a.st===0) return n.id==='guard'; if(a.st===1) return n.id==='masa'; return false; }
function townDrawPoi(p,t){ if(p.k==='tnpc'){ const n=TOWN_NPC[p.i]; a1Person(p.x,p.y,n.k,t,{}); townTag(p.x,p.y-(n.k==='lucy'?60:74),n.n,townNear()===p.i?'#ffe9a8':TW_CREAM); townBubble(p.x,p.y-(n.k==='lucy'?80:94),townNpcQuest(n)?'!':'…',t); return true; }
  if(p.k==='tgate') return true;
  if(p.k==='tboard') return true;
  return false; }
function townTarget(){ if(a1On()){ const a=a1Target(); if(a) return a; } if(typeof a2Want==='function'&&a2Want()){ const a=a2S(); return {x:TOWN_GATE.x,y:TOWN_GATE.y,n:a.st===0?'마을 문 → 붉은 협곡':(a.st===3?'마을 문':'마을 문 → 붉은 협곡')}; } const a=save.a1; if(a&&a.done&&!(save.w.jo&&save.w.jo.wit)) return {x:TOWN_GATE.x,y:TOWN_GATE.y,n:'황야로 가는 문'}; return {x:TOWN_GATE.x,y:TOWN_GATE.y,n:'황야로 가는 문'}; }
/* ---- 오가기 ---- */
function townEnter(){ const w=save.w; wStash(); w.map='town'; w.x=TOWN_ARR.x; w.y=TOWN_ARR.y; w.hp=wMaxHp(); wNear0=null; persist(); sfx.click();
  toWild({heal:true,banner:'먼지마을',sub:'마을 안에선 싸우지 않아요 · 이야기하며 돌아봐요'}); WD.tReg=2; if(window.__twLog) window.__twLog.push(['enter']); }
function townExit(){ if(typeof a3On==='function'&&a3On()){ if(window.__twLog) window.__twLog.push(['exit']); return a3EnterHub('town'); } const awm=awWantMap(); if(awm){ if(window.__twLog) window.__twLog.push(['exit']); return awEnter({map:awm}); } const w=save.w; w.map='wild'; w.x=W_TOWN.x+140; w.y=W_TOWN.y+30; w.hp=WD?WD.h.hp:wMaxHp(); wNear0='town'; persist(); sfx.click();
  const a=save.a1, st0=a1On()&&a.st===0; toWild({banner:'모래 황야',sub:st0?'목장 길에 무법자! 총은 알아서 쏴요':'먼지마을 문 밖'}); if(window.__twLog) window.__twLog.push(['exit']); }
function townGateOv(){ const a=save.a1, on=a1On(); if(on&&a.st>=1&&a.st<=3){ jToast(a.st===1?'먼저 폴 가족 이야기를 들어요 (노란 화살표)':(a.st===2?'목장 단서를 먼저 모아요':'헛간 통 뒤 목격자를 먼저 찾아요')); return; } townExit(); }
// 마을 시설(예전 마을 화면) → [황야로] 는 먼지마을 입구 밖 황야에서 이어져요
function townToVillage(){ const w=save.w; wStash(); if(awWantMap()||(typeof a3On==='function'&&a3On())){ w.map='town'; w.x=TOWN_ARR.x; w.y=TOWN_ARR.y; } else { w.map='wild'; w.x=W_TOWN.x+140; w.y=W_TOWN.y+30; } wNear0='town'; persist(); toVillage(); } // v18-17: 막이 진행 중이면 마을 시설에서 돌아와도 마을 (예전 황야 아님)
/* ---- 대화 ---- */
function townLineSet(id){ const a=save.a1||{done:1}, st=a.done?9:a.st, on=a1On();
  const L={
    masa:st===0?['문 밖 목장 길에서 총소리가 나요! 무법자부터 쫓아 주세요. 밥은 그다음에 드세요.']:st>=6?['고마워요. 이제 정말 앉아서 밥부터 드세요.']:['일단 앉아서 밥부터 드세요. 단서는 '+a1ClueN()+'/3개 찾았네요.'],
    hank:st===0?['내 모자… 아니, 무법자가 먼저야! 마을 문 밖이요!']:st>=6?['번개가 돌아왔어요. 제일 느리지만 제일 착한 말이죠.']:['번개는 제일 느린 말이에요. 멀리는 못 갔을 거예요.'],
    lucy:st===0?['밖에서 탕탕 소리가 나요… 비스킷이 무서워할 거예요.']:st>=6?['비스킷! 이제 천둥 칠 때도 내가 안아 줄게.']:st===3?['헛간 통 뒤에서 뭔가 찍찍거렸어요!']:['비스킷은 제일 용감해요. 천둥 칠 때만 빼고요.'],
    sheriff:[on&&st===0?'마을 문 밖 목장 길에 무법자 셋! 마을 안에선 총을 쏘지 않아.':'마을은 조용해. 무기 · 보관함 · 건물 · 대전은 마을 시설에서 봐.'],
    store:['어서 와요! 떠돌이 상인 마차가 마을 문 옆에 와 있어요.'],
    cook:['든든하게 먹고 가요! (체력이 가득 찼어요)'],
    vill:[st===0?'문 밖이 시끄러워… 노란 화살표를 따라가 봐.':(st>=6&&a.done?'폴 가족 사건을 해결했다며? 대단해!':'우물 물이 오늘따라 맑네.')],
    kiro:[a.done?'오늘도 마을이 조용하구나. 새로 열린 문 소식은 없니?':'시계탑 종을 닦는 중이란다. 문 밖은 조심하렴.'],
    guard:[on&&st===0?'목장 길에 무법자 셋이 나타났어! 문을 지나면 총이 알아서 쏴 줄 거야.':(on&&st>=4&&st<6?'발자국 길은 문 밖 남동쪽 협곡 입구로 이어져.':'황야로 가는 문이야. 조심해서 다녀와.')]};
  return L[id]||['…']; }
function townTalkOv(i){ const n=TOWN_NPC[i], a=save.a1, on=a1On(); if(window.__twLog) window.__twLog.push(['talk',n.id]);
  if(on&&(n.id==='masa'||n.id==='hank'||n.id==='lucy')&&a.st===1) return a1IntroOv();
  if(typeof uiV5BOpenDlg==='function'){ uiV5BOpenDlg(i); return; }
  if(n.id==='cook'){ WD.h.hp=WD.h.maxHp; }
  const lines=townLineSet(n.id), K={store:'shop',vill:'vill',cook:'cook',guard:'guard',sheriff:'sheriff'}[n.id]||n.k;
  let extra='', fn=null;
  if(n.id==='sheriff') extra='<div class="row" style="margin-top:4px"><button class="big sm" id="wTown" style="flex:1;margin:0">마을 시설 (무기 · 보관함 · 건물 · 대전)</button></div>';
  if(n.id==='store') extra='<div class="row" style="margin-top:4px"><button class="big sm" id="twShop" style="flex:1;margin:0">물건 보기</button></div>';
  if(n.id==='guard') extra='<div class="row" style="margin-top:4px"><button class="big sm" id="twOut" style="flex:1;margin:0">황야로 나가기</button></div>';
  a1Card(n.n,'<div style="display:flex;gap:8px;align-items:center;margin:4px 0">'+'<img src="'+a1Img(K)+'" style="width:56px;height:56px;border-radius:10px;border:2px solid #261910;background:#fff6dc;flex:none"><div style="flex:1;text-align:left;font-size:14px">「'+lines.join('<br>')+'」</div></div>','닫기',fn,extra);
  if($('wTown')) $('wTown').onclick=()=>{ sfx.click(); paused=false; hideOv(); townToVillage(); };
  if($('twShop')) $('twShop').onclick=()=>{ sfx.click(); paused=false; hideOv(); WD.near='shop0'; gShopOv('buy'); };
  if($('twOut')) $('twOut').onclick=()=>{ sfx.click(); paused=false; hideOv(); townGateOv(); }; }
function townQuestOv(){ const a=save.a1||{done:1}, on=a1On(), tg=wTarget(); paused=true; ctReset();
  if(on){ const st=a.st; showOv('<div class="board paper" style="max-width:560px"><div class="plank wood">의뢰 · 1막 「폴 가족 사건」</div><div class="boardIn" style="text-align:left;font-size:14px">'+
      '<p style="margin:4px 0"><b>지금 할 일:</b> '+a1StepTxt()+'</p>'+(tg?'<p class="mini" style="margin:2px 0">목표: '+tg.n+' · 노란 화살표 · 미니맵 노란 점</p>':'')+
      '<p class="mini" style="margin:4px 0">마을 안에선 싸우지 않아요. 싸움은 마을 문 밖(황야)에서 해요.</p></div><div class="row"><button class="big sm" id="twLog" style="flex:1;margin:0">수사 수첩</button><button class="big" id="bClose" style="flex:1;margin:0">닫기</button></div></div>','center'); }
  else { const open=wRegOpen(wRegAt('wild',JO_WIT.x,JO_WIT.y)), nb=J_LIST[jIdx()]; showOv('<div class="board paper" style="max-width:560px"><div class="plank wood">먼지마을 의뢰 게시판</div><div class="boardIn" style="text-align:left;font-size:13.5px">'+
      (a.old?'':'<div style="padding:6px 8px;border:2px dashed #8a6a48;border-radius:8px;margin:4px 0;opacity:.8">✔ <b>폴 가족 사건</b> · 해결!</div>')+
      '<div style="padding:6px 8px;border:2px solid #261910;border-radius:8px;margin:4px 0;background:#fff3c4"><b>붉은 협곡 금고 털이</b> · 의뢰인 호킨스 · 붉은 협곡 서쪽<br><span class="mini">'+(typeof a2Want==='function'&&a2Want()?a2StepTxt():(save.w.jo&&save.w.jo.boss?'해결! 범인 구미호 · 금화 되찾음 · 톱니 인장':save.w.jo&&save.w.jo.wit?'사건 수첩을 보며 단서를 모아요':(open?'호킨스를 찾아가 이야기를 들어요':'Lv이 오르면 붉은 협곡 길이 열려요')))+'</span></div>'+
      (nb?'<div style="padding:6px 8px;border:2px solid #8a6a48;border-radius:8px;margin:4px 0">수배 전단 · <b>'+nb.name+'</b> · 마을 문 밖 노란 화살표</div>':'')+'</div><div class="row">'+(a.old?'':'<button class="big sm" id="twLog" style="flex:1;margin:0">수사 수첩</button>')+'<button class="big" id="bClose" style="flex:1;margin:0">닫기</button></div></div>','center'); }
  const close=()=>{ paused=false; hideOv(); };
  $('bClose').onclick=()=>{ sfx.click(); close(); }; if($('twLog')) $('twLog').onclick=()=>{ sfx.click(); a1CaseOv(()=>{ close(); }); }; }
function townNear(){ if(!WD||WD.map!=='town') return -1; const h=WD.h; let b=-1,bd=86; TOWN_NPC.forEach((n,i)=>{ const d=Math.hypot(n.x-h.x,n.y-h.y); if(d<bd){ bd=d; b=i; } }); return b; }
/* ---- 매 프레임 ---- */
function townStep(dt){ const D=WD, h=D.h, r=townAreaAt(h.x,h.y); if(r!==D.tReg){ if(D.tReg!=null) D.banner={s:'먼지마을',sub:TOWN_AREA[r],t:0}; D.tReg=r; } }
/* ---- 미니맵 ---- */
function townMiniDeco(mw,mh){ const M=WMAPS.town, sx=mw/M.w, sy=mh/M.h; ctx.fillStyle='#a9c46e'; ctx.fillRect(0,0,mw,mh);
  ctx.lineCap='round'; ctx.strokeStyle='#ecdcae'; ctx.lineWidth=3; for(const pts of[[[1200,560],[1480,640]],[[1480,640],[1480,1300]],[[700,690],[440,900]],[[900,380],[900,120]],[[620,560],[200,640]]]){ ctx.beginPath(); ctx.moveTo(pts[0][0]*sx,pts[0][1]*sy); ctx.lineTo(pts[1][0]*sx,pts[1][1]*sy); ctx.stroke(); }
  ctx.fillStyle='#d8d0bc'; ctx.beginPath(); ctx.ellipse(TOWN_PLAZA.x*sx,TOWN_PLAZA.y*sy,TOWN_PLAZA.rx*sx,TOWN_PLAZA.ry*sy,0,0,6.28); ctx.fill();
  ctx.fillStyle='#aba666'; ctx.fillRect(TOWN_RANCH.x0*sx,TOWN_RANCH.y0*sy,(TOWN_RANCH.x1-TOWN_RANCH.x0)*sx,(TOWN_RANCH.y1-TOWN_RANCH.y0)*sy);
  ctx.fillStyle='#b98a5a'; for(const b of TOWN_BLD) ctx.fillRect((b.x-b.w/2)*sx,(b.y-b.h*0.6)*sy,b.w*sx,b.h*0.6*sy); ctx.fillRect((A1_HOME.x-90)*sx,(A1_HOME.y-60)*sy,300*sx,60*sy);
  ctx.fillStyle='#dfc78a'; ctx.fillRect(0,1080*sy,mw,mh-1080*sy); ctx.strokeStyle='#ecdcae'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(1480*sx,1080*sy); ctx.lineTo(1480*sx,mh); ctx.stroke(); ctx.strokeStyle='#8a5a38'; ctx.lineWidth=1.2; ctx.strokeRect(40*sx,90*sy,1720*sx,980*sy); ctx.fillStyle='#ffe9a8'; ctx.fillRect(1416*sx,1062*sy,128*sx,16*sy); }
Object.assign(window.__w,{TOWN_NPC,TOWN_BLD,TOWN_GATE,TOWN_START,TOWN_ARR,TOWN_BOARD,TOWN_WAGON,TOWN_PLAZA,townEnter,townExit,townTalkOv,townQuestOv,townPois,townTarget,townAreaAt,townGateOv,townNear,townToVillage});
