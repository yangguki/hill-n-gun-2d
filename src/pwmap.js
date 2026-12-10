/* ===== v18-12 · 세계 지도 (양피지 A안) — 힐앤건 서부 지도 =====
   디자이너 확정 A안(양피지 · 13곳 · 점선 이야기 순서)을 게임 안 지도 화면으로 옮겼어요.
   그림은 전부 코드로 그려요 (외부 이미지 없음 · 지도풍 v3 샘플 느낌: 얇은 진갈색 선 · 크림 이름판 · 붓결 땅).
   13곳: 먼지마을 → 선인장 마을 → 역마차 마을 → 붉은 협곡 마을 → 조선 문 → 살림골 문 → 미래 문 → 소금호수 마을 → 별나라 문
         → 광산 언덕 캠프 → 철문골 → 전쟁 시대 문 → 바람골 목장 → (다시) 먼지마을.
   열기: 황야에서 오른쪽 위 작은 지도를 누르기 · M 키 · 잠깐 쉬기 창의 「세계 지도」.
   안개: 아직 못 간 곳은 바랜 양피지로 덮여 있어요. 가 본 곳(생포 수에 따라 1곳씩 · 조선 문/별나라 문에 들어가면 그곳까지)과 다음 목표만 선명해요. */
const WM_W=1024, WM_H=576, WM_INK='#3E2A1C';
const WM_P=[
  {n:1,name:'먼지마을',k:'town',x:212,y:160,lx:222,ly:238,info:'모든 길이 시작되고 끝나는 마을이에요. 상점과 모닥불, 수배판이 있어요.'},
  {n:2,name:'선인장 마을',k:'town',x:215,y:296,lx:222,ly:340,info:'키 큰 선인장이 울타리가 된 모래 마을이에요. 선인장 동굴 입구가 가까워요.'},
  {n:3,name:'역마차 마을',k:'town',x:255,y:466,lx:380,ly:516,info:'역마차 정거장이 있는 마을이에요. 길손과 짐수레가 쉬어 가요.'},
  {n:4,name:'붉은 협곡 마을',k:'town',x:628,y:240,lx:640,ly:188,info:'붉은 절벽 위에 세운 마을이에요. 협곡 다리 통행료로 늘 시끌시끌해요.'},
  {n:5,name:'조선 문',k:'gate',x:337,y:105,lx:456,ly:46,info:'도깨비 고을로 이어지는 차원문이에요. 옛 고을의 등불이 문틈으로 보여요.'},
  {n:6,name:'살림골 문',k:'gate',x:311,y:226,lx:404,ly:268,info:'잃어버린 물건들이 모이는 살림골로 가는 차원문이에요.'},
  {n:7,name:'미래 문',k:'gate',x:667,y:113,lx:760,ly:56,info:'반짝이는 먼 훗날로 이어지는 차원문이에요. 문 너머에서 기계 소리가 나요.'},
  {n:8,name:'소금호수 마을',k:'town',x:815,y:206,lx:815,ly:246,info:'하얀 소금호수 옆 마을이에요. 소금 장수와 별 구경꾼이 모여요.'},
  {n:9,name:'별나라 문',k:'gate',x:930,y:226,lx:850,ly:172,info:'밤하늘이 코앞인 별나라로 가는 차원문이에요.'},
  {n:10,name:'광산 언덕 캠프',k:'town',x:905,y:325,lx:866,ly:366,info:'광산 일꾼들의 캠프예요. 광차 선로가 언덕 속으로 이어져요.'},
  {n:11,name:'철문골',k:'town',x:790,y:300,lx:722,ly:306,info:'커다란 철문이 골짜기를 지키는 곳이에요. 기차 선로의 중간 역이에요.'},
  {n:12,name:'전쟁 시대 문',k:'gate',x:962,y:452,lx:906,ly:538,info:'가상의 옛 전쟁 시대로 이어지는 차원문이에요. 이야기 속 상상의 시대예요.'},
  {n:13,name:'바람골 목장',k:'town',x:832,y:462,lx:876,ly:486,info:'풍차가 돌아가는 바람 센 골짜기 목장이에요. 이곳을 지나면 먼지마을로 돌아가요.'}
];
const WM_ORDER=WM_P.map(p=>p.name).concat([WM_P[0].name]);
/* 길(점선) 사이 굽이 — 마을에서 마을로, 13번에서 1번(돌아오는 길)까지 13구간 */
const WM_MID=[
  [[205,200],[210,250]],
  [[222,345],[236,395],[248,432]],
  [[330,440],[400,402],[470,352],[540,302],[592,266]],
  [[592,206],[522,172],[452,142],[392,122]],
  [[322,140],[316,186]],
  [[362,206],[440,190],[520,160],[590,132],[630,120]],
  [[712,136],[760,164],[792,186]],
  [[872,214]],
  [[946,266],[944,300],[928,322]],
  [[862,320],[824,310]],
  [[772,352],[792,402],[850,428],[906,446],[940,452]],
  [[902,468],[866,470]],
  [[790,506],[724,542],[600,556],[450,557],[300,552],[190,546],[122,516],[80,462],[60,392],[56,322],[62,250],[92,202],[132,168],[172,154]]
];
function wmSpline(pts,step){ const out=[]; const n=pts.length; if(n<2) return pts.map(p=>({x:p[0],y:p[1]}));
  const raw=[]; for(let i=0;i<n-1;i++){ const p0=pts[Math.max(0,i-1)], p1=pts[i], p2=pts[i+1], p3=pts[Math.min(n-1,i+2)];
    for(let s=0;s<16;s++){ const t=s/16, t2=t*t, t3=t2*t; raw.push({x:0.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),y:0.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)}); } }
  raw.push({x:pts[n-1][0],y:pts[n-1][1]});
  let acc=0, nx=0; out.push(raw[0]); for(let i=1;i<raw.length;i++){ const a=raw[i-1], b=raw[i], d=Math.hypot(b.x-a.x,b.y-a.y); acc+=d; while(acc>=nx+step){ nx+=step; const f=1-(acc-nx)/(d||1); out.push({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}); } }
  return out; }
let WM_SEGS=null;
function wmSegs(){ if(WM_SEGS) return WM_SEGS; WM_SEGS=WM_MID.map((mid,i)=>{ const a=WM_P[i], b=WM_P[(i+1)%13]; const pts=[[a.x,a.y]].concat(mid,[[b.x,b.y]]); return {i:i+1,from:i+1,to:((i+1)%13)+1,pts,dots:wmSpline(pts,11.5)}; }); return WM_SEGS; }
/* ---- 진행: 가 본 곳 수 u (1~13) · 다음 목표 · 지금 있는 곳 ---- */
function wmCaught(){ const j=save&&save.j; return j&&j.caught?Object.keys(j.caught).length:0; }
function wmU(){ const w=save&&save.w; let u=1+wmCaught(); if(save&&save.a2&&save.a2.done) u=Math.max(u,4); if(w&&w.jo&&w.jo.entered) u=Math.max(u,5); if(w&&w.gate&&w.gate.entered) u=Math.max(u,9); return clamp(u,1,13); }
function wmLoopDone(){ return wmCaught()>=J_N; }
function wmObj(){ const u=wmU(); if(u<13) return u+1; return wmLoopDone()?0:1; }
function wmHere(){ let m=wmU(); if(SC==='wild'&&WD){ const mp=WD.map; if(mp==='town') m=1; else if(mp==='a2w') m=4; else if(mp==='jo'||mp==='a3w') m=5; else if(mp==='star') m=9; else if(WD.cv) m=2; } return clamp(m,1,13); }
function wmStat(k){ const u=wmU(), o=wmObj(); if(k===o) return 'next'; if(k<=u) return 'seen'; return 'fog'; }
function wmObjText(){ const u=wmU(), o=wmObj(); if(typeof a3On==='function'&&a3On()&&save.a3&&save.a3.met) return {t:'3막 · 5 '+WM_P[4].name,s:'사건 「꺼진 등불 사건」 · '+a3StepTxt()}; if(save&&save.a3&&save.a3.done&&o===6) return {t:'다음 목표 · 6 '+WM_P[5].name,s:'3막 해결! · 봉인 조각이 살림골을 가리켜요'}; if(typeof a2Want==='function'&&a2Want()) return {t:'2막 · 4 붉은 협곡 마을',s:'사건 「붉은 협곡 금고 털이」 · '+a2StepTxt()}; if(save&&save.a2&&save.a2.done&&u===4&&o===5) return {t:'다음 목표 · 5 '+WM_P[4].name,s:'2막 해결! · 톱니 인장의 주인을 찾아요'}; if(!o) return {t:'모든 길을 한 바퀴 돌았어요!',s:'먼지마을에서 새 수배를 기다려요'}; const i=wmCaught(), bn=i<J_N?J_LIST[i]:null;
  if(u>=13) return {t:'돌아가는 길 · 1 먼지마을',s:bn?'남은 수배: '+bn.name:'마지막 길을 걸어요'};
  return {t:'다음 목표 · '+o+' '+WM_P[o-1].name,s:bn?'수배: '+bn.name:'새 길이 열려요'}; }
/* ---- 땅 그리기 (한 번 그려서 저장해 두어요) ---- */
const WM_SAND=[[10,214],[80,234],[150,262],[196,318],[262,350],[300,408],[372,446],[452,470],[520,498],[600,520],[640,572],[10,572]];
const WM_CAN=[[462,264],[500,248],[560,264],[612,258],[662,278],[702,312],[690,354],[640,374],[580,368],[540,380],[500,354],[470,320]];
const WM_RIVER=[[352,92],[340,128],[312,160],[286,196],[272,240],[276,280],[296,316],[316,352],[350,384],[400,410],[456,432],[512,446],[560,468]];
const WM_ROADS=[
  [[212,160],[258,196],[311,226]],[[215,296],[238,380],[255,466]],[[311,226],[400,244],[520,238],[628,240]],[[628,240],[720,218],[815,206]],
  [[815,206],[872,214],[930,226]],[[815,206],[800,260],[790,300]],[[790,300],[850,316],[905,325]],[[790,300],[772,382],[832,462]],
  [[255,466],[380,504],[520,528],[690,520],[832,462]],[[212,160],[170,184],[130,206]],[[337,105],[392,134],[452,152]],[[215,296],[280,330],[330,360]]
];
function wmInPoly(px,py,P){ let c=false; for(let i=0,j=P.length-1;i<P.length;j=i++){ const a=P[i], b=P[j]; if((a[1]>py)!==(b[1]>py)&&px<(b[0]-a[0])*(py-a[1])/(b[1]-a[1])+a[0]) c=!c; } return c; }
function wmSmooth(P,close){ ctx.beginPath(); const n=P.length; if(close){ ctx.moveTo((P[n-1][0]+P[0][0])/2,(P[n-1][1]+P[0][1])/2); for(let i=0;i<n;i++){ const a=P[i], b=P[(i+1)%n]; ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2); } ctx.closePath(); } else { ctx.moveTo(P[0][0],P[0][1]); for(let i=1;i<n-1;i++){ const a=P[i], b=P[i+1]; ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2); } ctx.lineTo(P[n-1][0],P[n-1][1]); } }
function wmPine(x,y,s,v){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.fillStyle='rgba(40,60,20,.28)'; ctx.beginPath(); ctx.ellipse(3,1,8,2.6,0,0,6.28); ctx.fill();
  ctx.fillStyle='#6b4a30'; ctx.fillRect(-1.4,-4,2.8,5); const C=v?['#2f6a3a','#3a7a43','#4a8c4c']:['#2b5e38','#36703f','#448248']; ctx.lineJoin='round'; ctx.lineWidth=0.9; ctx.strokeStyle='rgba(40,28,16,.75)';
  for(let i=0;i<3;i++){ const by=-4-i*6.4, w=8.6-i*1.7; ctx.beginPath(); ctx.moveTo(-w,by); ctx.lineTo(0,by-11); ctx.lineTo(w,by); ctx.closePath(); ctx.fillStyle=C[i]; ctx.fill(); ctx.stroke(); }
  ctx.fillStyle='rgba(255,255,255,.14)'; ctx.beginPath(); ctx.moveTo(-1,-26); ctx.lineTo(-5,-16); ctx.lineTo(-2,-16); ctx.closePath(); ctx.fill(); ctx.restore(); }
function wmRound(x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.fillStyle='rgba(40,60,20,.25)'; ctx.beginPath(); ctx.ellipse(3,1,9,3,0,0,6.28); ctx.fill(); ctx.fillStyle='#6b4a30'; ctx.fillRect(-1.5,-7,3,8);
  ctx.lineWidth=0.9; ctx.strokeStyle='rgba(40,28,16,.75)'; for(const [dx,dy,r,cc] of [[-4,-12,6,c[0]],[4,-12,6,c[0]],[0,-17,6.4,c[1]]]){ ctx.beginPath(); ctx.arc(dx,dy,r,0,6.28); ctx.fillStyle=cc; ctx.fill(); ctx.stroke(); } ctx.restore(); }
function wmCactus(x,y,s,flip){ ctx.save(); ctx.translate(x,y); ctx.scale(s*(flip?-1:1),s); ctx.fillStyle='rgba(90,60,20,.22)'; ctx.beginPath(); ctx.ellipse(3,1,7,2.4,0,0,6.28); ctx.fill(); ctx.lineWidth=0.9; ctx.strokeStyle='rgba(40,28,16,.8)'; ctx.lineJoin='round';
  const part=(px,py,w,h)=>{ rrr(px,py,w,h,w/2); ctx.fillStyle='#5ea560'; ctx.fill(); ctx.stroke(); };
  part(-2.4,-24,4.8,25); part(-8,-17,3.6,9); part(-8,-10,7,3.2); part(4.4,-20,3.6,10); part(1.6,-12,7,3.2); ctx.fillStyle='rgba(255,255,220,.35)'; ctx.fillRect(-1,-22,1.1,18); ctx.restore(); }
function wmRock(x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.fillStyle='rgba(60,40,20,.22)'; ctx.beginPath(); ctx.ellipse(3,1.5,8,2.4,0,0,6.28); ctx.fill(); ctx.beginPath(); ctx.moveTo(-8,0); ctx.quadraticCurveTo(-8,-8,-2,-9); ctx.quadraticCurveTo(7,-9,8,0); ctx.closePath(); ctx.fillStyle=c||'#b7a994'; ctx.fill(); ctx.lineWidth=0.9; ctx.strokeStyle='rgba(40,28,16,.75)'; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.25)'; ctx.beginPath(); ctx.ellipse(-2,-5,3,1.6,-0.3,0,6.28); ctx.fill(); ctx.restore(); }
function wmBush(x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.lineWidth=0.8; ctx.strokeStyle='rgba(40,28,16,.7)'; for(const [dx,r] of [[-4,4.4],[3,4.8],[0,5.4]]){ ctx.beginPath(); ctx.arc(dx,-r*0.7,r,0,6.28); ctx.fillStyle=c; ctx.fill(); ctx.stroke(); } ctx.restore(); }
function wmMount(x,by,w,h,snow,seed){ const r=seeded(seed); ctx.save(); ctx.translate(x,by);
  const pts=[[-w/2,0],[-w*0.34,-h*0.42],[-w*0.2,-h*0.5],[-w*0.08,-h*0.82],[0,-h],[w*0.1,-h*0.78],[w*0.2,-h*0.56],[w*0.34,-h*0.4],[w/2,0]];
  ctx.lineJoin='round'; ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.fillStyle='#a69580'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0,-h); ctx.lineTo(w*0.1,-h*0.78); ctx.lineTo(w*0.2,-h*0.56); ctx.lineTo(w*0.34,-h*0.4); ctx.lineTo(w/2,0); ctx.lineTo(w*0.08,0); ctx.lineTo(-w*0.02,-h*0.4); ctx.closePath(); ctx.fillStyle='#7d6c5c'; ctx.fill();
  ctx.save(); ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.clip();
  if(snow){ ctx.fillStyle='#f4f1ea'; ctx.beginPath(); ctx.moveTo(-w*0.3,-h*0.52); ctx.lineTo(-w*0.2,-h*0.5); ctx.lineTo(-w*0.14,-h*0.6); ctx.lineTo(-w*0.08,-h*0.54); ctx.lineTo(0,-h*0.62); ctx.lineTo(w*0.08,-h*0.54); ctx.lineTo(w*0.14,-h*0.6); ctx.lineTo(w*0.2,-h*0.56); ctx.lineTo(w*0.3,-h*0.5); ctx.lineTo(w*0.5,-h*0.2); ctx.lineTo(-w*0.5,-h*0.2); ctx.closePath(); ctx.fillRect(-w,-h*1.2,w*2,h*0.0); 
    ctx.beginPath(); ctx.moveTo(0,-h-2); ctx.lineTo(w*0.34,-h*0.5); ctx.lineTo(w*0.2,-h*0.56); ctx.lineTo(w*0.14,-h*0.62); ctx.lineTo(w*0.08,-h*0.54); ctx.lineTo(0,-h*0.64); ctx.lineTo(-w*0.08,-h*0.56); ctx.lineTo(-w*0.14,-h*0.64); ctx.lineTo(-w*0.2,-h*0.5); ctx.lineTo(-w*0.34,-h*0.5); ctx.closePath(); ctx.fillStyle='#f6f3ec'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0,-h-2); ctx.lineTo(w*0.34,-h*0.5); ctx.lineTo(w*0.2,-h*0.56); ctx.lineTo(w*0.14,-h*0.62); ctx.lineTo(w*0.08,-h*0.54); ctx.lineTo(0,-h*0.64); ctx.closePath(); ctx.fillStyle='rgba(140,170,200,.45)'; ctx.fill(); }
  ctx.strokeStyle='rgba(60,44,30,.35)'; ctx.lineWidth=1; for(let k=0;k<5;k++){ const sx=-w*0.3+r()*w*0.6; ctx.beginPath(); ctx.moveTo(sx*0.5,-h*(0.5+r()*0.3)); ctx.lineTo(sx,-h*0.05); ctx.stroke(); }
  ctx.restore(); ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.lineWidth=1.3; ctx.strokeStyle=WM_INK; ctx.stroke(); ctx.restore(); }
function wmCabin(x,y,s,wall,roof,o){ o=o||{}; ctx.save(); ctx.translate(x,y); ctx.scale(s,s); const w=o.w||26, h=o.h||16; ctx.fillStyle='rgba(50,30,10,.25)'; ctx.beginPath(); ctx.ellipse(w*0.2,1,w*0.65,3.4,0,0,6.28); ctx.fill();
  ctx.lineJoin='round'; ctx.lineWidth=1.1; ctx.strokeStyle=WM_INK; ctx.fillStyle=wall; ctx.beginPath(); ctx.rect(-w/2,-h,w,h); ctx.fill(); ctx.stroke();
  ctx.fillStyle='rgba(0,0,0,.1)'; ctx.fillRect(w*0.1,-h,w*0.4,h);
  if(o.flat){ ctx.fillStyle=roof; ctx.beginPath(); ctx.rect(-w/2-2,-h-4,w+4,5); ctx.fill(); ctx.stroke(); ctx.strokeStyle='#6b4a30'; ctx.lineWidth=1.4; for(let k=0;k<3;k++){ ctx.beginPath(); ctx.moveTo(-w/2+4+k*(w-8)/2,-h-4); ctx.lineTo(-w/2+4+k*(w-8)/2,-h+2); ctx.stroke(); } }
  else { ctx.beginPath(); ctx.moveTo(-w/2-3,-h); ctx.lineTo(0,-h-w*0.36); ctx.lineTo(w/2+3,-h); ctx.closePath(); ctx.fillStyle=roof; ctx.fill(); ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,.25)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(-w*0.3,-h-2); ctx.lineTo(-1,-h-w*0.3); ctx.stroke(); }
  ctx.lineWidth=1; ctx.strokeStyle=WM_INK; rrr(-w*0.38,-h*0.78,w*0.24,h*0.36,1.5); ctx.fillStyle='#ffe9a8'; ctx.fill(); ctx.stroke(); rrr(w*0.12,-h*0.62,w*0.2,h*0.62,1.5); ctx.fillStyle='#7a4e2e'; ctx.fill(); ctx.stroke();
  if(o.chim){ ctx.fillStyle='#8a7a6a'; ctx.fillRect(w*0.26,-h-w*0.3,4,9); ctx.strokeRect(w*0.26,-h-w*0.3,4,9); } ctx.restore(); }
function wmTent(x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.fillStyle='rgba(50,30,10,.25)'; ctx.beginPath(); ctx.ellipse(3,1,13,3,0,0,6.28); ctx.fill(); ctx.lineJoin='round'; ctx.lineWidth=1.1; ctx.strokeStyle=WM_INK; ctx.beginPath(); ctx.moveTo(-11,0); ctx.lineTo(0,-17); ctx.lineTo(11,0); ctx.closePath(); ctx.fillStyle=c; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-3,0); ctx.lineTo(0,-9); ctx.lineTo(3,0); ctx.closePath(); ctx.fillStyle='#4a3424'; ctx.fill(); ctx.restore(); }
function wmWindmill(x,y,s){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.fillStyle='rgba(50,30,10,.25)'; ctx.beginPath(); ctx.ellipse(4,1,12,3,0,0,6.28); ctx.fill(); ctx.lineJoin='round'; ctx.lineWidth=1.1; ctx.strokeStyle=WM_INK;
  ctx.beginPath(); ctx.moveTo(-6,0); ctx.lineTo(-3,-32); ctx.lineTo(3,-32); ctx.lineTo(6,0); ctx.closePath(); ctx.fillStyle='#d9c9a8'; ctx.fill(); ctx.stroke(); ctx.save(); ctx.translate(0,-33); for(let k=0;k<4;k++){ ctx.save(); ctx.rotate(k*1.5708+0.4); ctx.fillStyle='#f4ead0'; ctx.beginPath(); ctx.rect(1,-3.4,17,6.8); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(1,0); ctx.lineTo(18,0); ctx.stroke(); ctx.restore(); } ctx.beginPath(); ctx.arc(0,0,2.6,0,6.28); ctx.fillStyle='#8a5a38'; ctx.fill(); ctx.stroke(); ctx.restore(); ctx.restore(); }
function wmRoad(P,w){ wmSmooth(P,false); ctx.lineCap='round'; ctx.lineJoin='round'; ctx.strokeStyle='rgba(150,115,62,.75)'; ctx.lineWidth=w+2.4; ctx.stroke(); wmSmooth(P,false); ctx.strokeStyle='#ecd9a4'; ctx.lineWidth=w; ctx.stroke(); wmSmooth(P,false); ctx.strokeStyle='rgba(255,246,214,.55)'; ctx.lineWidth=w*0.4; ctx.stroke(); }
let WM_TER=null;
function wmTerrain(){ if(WM_TER) return WM_TER; const S=2, [c,x]=mkCanvas(WM_W,WM_H,S); withCtx(x,wmPaint); return (WM_TER=c); }
function wmPaint(){ const rnd=seeded(18120), R=(a,b)=>a+rnd()*(b-a);
  // 양피지 바탕
  ctx.fillStyle='#e8d5a3'; ctx.fillRect(0,0,WM_W,WM_H);
  ctx.save(); rrr(16,16,WM_W-32,WM_H-32,16); ctx.clip();
  // 풀밭
  const gg=ctx.createLinearGradient(0,0,WM_W,WM_H); gg.addColorStop(0,'#a3bb5c'); gg.addColorStop(0.5,'#9ab556'); gg.addColorStop(1,'#a6bd5e'); ctx.fillStyle=gg; ctx.fillRect(0,0,WM_W,WM_H);
  for(let i=0;i<220;i++){ ctx.globalAlpha=0.24; ctx.fillStyle=['#b9ce74','#86a64c','#adc463','#c4d684'][i%4]; ctx.beginPath(); ctx.ellipse(R(0,WM_W),R(0,WM_H),R(20,70),R(10,32),R(0,3),0,6.28); ctx.fill(); } ctx.globalAlpha=1;
  // 모래 (왼쪽 · 아래)
  wmSmooth(WM_SAND,true); ctx.fillStyle='#e4c88c'; ctx.fill(); ctx.strokeStyle='rgba(228,200,140,.35)'; for(const w of[34,24,14]){ wmSmooth(WM_SAND,true); ctx.lineWidth=w; ctx.strokeStyle='rgba(228,200,140,.22)'; ctx.stroke(); }
  for(let i=0;i<120;i++){ const px=R(10,640), py=R(214,572); if(!wmInPoly(px,py,WM_SAND)) continue; ctx.globalAlpha=0.3; ctx.fillStyle=['#d4b270','#f0dba6','#caa564'][i%3]; ctx.beginPath(); ctx.ellipse(px,py,R(14,44),R(6,16),R(-0.2,0.2),0,6.28); ctx.fill(); } ctx.globalAlpha=1;
  for(let i=0;i<150;i++){ const px=R(10,640), py=R(214,572); if(!wmInPoly(px,py,WM_SAND)) continue; ctx.strokeStyle='rgba(150,110,56,.38)'; ctx.lineWidth=1.1; ctx.beginPath(); const L=R(14,32); for(let u=0;u<=L;u+=4) ctx.lineTo(px+u,py+Math.sin(u*0.3+i)*1.6); ctx.stroke(); ctx.strokeStyle='rgba(255,244,210,.55)'; ctx.beginPath(); for(let u=0;u<=L;u+=4) ctx.lineTo(px+u,py+2.6+Math.sin(u*0.3+i)*1.6); ctx.stroke(); }
  // 산 (위)
  ctx.fillStyle='#9d8c76'; ctx.beginPath(); ctx.moveTo(250,0); for(let x=250;x<=1024;x+=34) ctx.lineTo(x,86+Math.sin(x*0.05)*10+((x*7)%11)); ctx.lineTo(1024,0); ctx.closePath(); ctx.fill();
  for(const [x,by,w,h,seed] of [[322,76,120,96,1],[462,66,130,104,2],[596,60,140,112,3],[730,64,116,90,4],[872,70,128,96,5],[990,66,80,74,6],[262,100,100,66,7],[394,98,108,78,8],[522,104,110,68,9],[652,102,116,72,10],[792,100,106,62,11],[932,104,108,68,12]]) wmMount(x,by,w,h,true,seed+3);
  // 붉은 협곡
  wmSmooth(WM_CAN,true); ctx.fillStyle='#d9a477'; ctx.fill(); ctx.save(); wmSmooth(WM_CAN,true); ctx.clip();
  const bands=['#d98b57','#c4723f','#e3a068','#b5623a','#cf8350','#bd6a3f']; for(let i=0;i<14;i++){ const y0=252+i*10; ctx.fillStyle=bands[i%bands.length]; ctx.beginPath(); ctx.moveTo(440,y0); for(let x=440;x<=720;x+=14) ctx.lineTo(x,y0+Math.sin(x*0.06+i)*2.2); ctx.lineTo(720,y0+10); ctx.lineTo(440,y0+10); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle='#6d3d2c'; ctx.lineWidth=11; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(498,282); ctx.quadraticCurveTo(530,310,560,300); ctx.quadraticCurveTo(596,296,590,334); ctx.quadraticCurveTo(584,362,616,372); ctx.stroke(); ctx.strokeStyle='#8a5036'; ctx.lineWidth=5; ctx.stroke();
  ctx.fillStyle='rgba(120,60,30,.22)'; ctx.beginPath(); ctx.ellipse(620,330,70,22,0.2,0,6.28); ctx.fill(); ctx.restore();
  wmSmooth(WM_CAN,true); ctx.lineWidth=1.8; ctx.strokeStyle=WM_INK; ctx.stroke(); wmSmooth(WM_CAN,true); ctx.lineWidth=5; ctx.strokeStyle='rgba(250,222,176,.5)'; ctx.stroke();
  for(const [x,y,w,h] of [[470,262,22,14],[690,300,26,16],[520,376,24,12],[650,370,22,12]]) wmMount(x,y,w*1.6,h*1.6,false,x+y);
  // 호수 · 소금호수
  const lake=(cx,cy,rx,ry,rot,fill,rim)=>{ ctx.save(); ctx.translate(cx,cy); ctx.rotate(rot); ctx.beginPath(); for(let k=0;k<=24;k++){ const a=k/24*6.28, w=1+0.1*Math.sin(a*3+cx)+0.07*Math.cos(a*5); const px=Math.cos(a)*rx*w, py=Math.sin(a)*ry*w; k?ctx.lineTo(px,py):ctx.moveTo(px,py); } ctx.closePath(); ctx.fillStyle=rim; ctx.fill(); ctx.save(); ctx.scale(0.93,0.88); ctx.fillStyle=fill; ctx.fill(); ctx.restore(); ctx.lineWidth=1.3; ctx.strokeStyle='#2f5f78'; ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,.5)'; ctx.lineWidth=1.2; for(let k=0;k<4;k++){ ctx.beginPath(); ctx.moveTo(-rx*0.5+k*8,-ry*0.2+k*7); ctx.quadraticCurveTo(-rx*0.2+k*8,-ry*0.34+k*7,rx*0.1+k*8,-ry*0.2+k*7); ctx.stroke(); } ctx.restore(); };
  lake(626,494,86,46,-0.05,'#58b0d8','#e6dcb0'); lake(762,206,74,28,0.1,'#c4e6ef','#fffaf0');
  for(let i=0;i<10;i++){ ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(R(702,820),R(190,226),R(1.2,2.4),0,6.28); ctx.fill(); }
  // 강
  const rv=wmSpline(WM_RIVER,6); ctx.lineCap='round'; ctx.lineJoin='round'; for(const [w,c] of [[19,'#2f5f78'],[15,'#4da6d3'],[7,'#8fd3ee']]){ ctx.beginPath(); rv.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)); ctx.lineWidth=w; ctx.strokeStyle=c; ctx.stroke(); }
  ctx.strokeStyle='rgba(255,255,255,.55)'; ctx.lineWidth=1.2; for(let i=4;i<rv.length-4;i+=9){ ctx.beginPath(); ctx.moveTo(rv[i].x-3,rv[i].y); ctx.lineTo(rv[i].x+3,rv[i].y+1); ctx.stroke(); }
  // 광산 언덕
  ctx.save(); ctx.translate(912,336); ctx.beginPath(); ctx.moveTo(-84,36); ctx.quadraticCurveTo(-78,-18,-30,-34); ctx.quadraticCurveTo(10,-52,50,-30); ctx.quadraticCurveTo(88,-8,86,36); ctx.closePath(); ctx.fillStyle='#b08c62'; ctx.fill(); ctx.save(); ctx.clip(); for(let i=0;i<7;i++){ ctx.fillStyle=['#c19c72','#9d7b52','#b89367'][i%3]; ctx.beginPath(); ctx.ellipse(-60+i*24,-20+((i*13)%30),30,10,0.15,0,6.28); ctx.globalAlpha=0.55; ctx.fill(); } ctx.globalAlpha=1; ctx.restore(); ctx.lineWidth=1.4; ctx.strokeStyle=WM_INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18,6); ctx.quadraticCurveTo(18,-14,32,-14); ctx.quadraticCurveTo(46,-14,46,6); ctx.closePath(); ctx.fillStyle='#3a2a20'; ctx.fill(); ctx.strokeStyle='#8a6a40'; ctx.lineWidth=2.2; ctx.stroke(); ctx.restore();
  // 길 · 선로
  for(const P of WM_ROADS) wmRoad(P,5.4);
  const rail=(P)=>{ const pts=wmSpline(P,7); for(let i=0;i<pts.length-1;i++){ const a=pts[i], b=pts[i+1], ang=Math.atan2(b.y-a.y,b.x-a.x); ctx.save(); ctx.translate(a.x,a.y); ctx.rotate(ang+1.5708); ctx.fillStyle='#7a5a3a'; ctx.fillRect(-4,-1,8,2); ctx.restore(); } ctx.strokeStyle='#5b5b60'; ctx.lineWidth=1.3; for(const o of [-2.4,2.4]){ ctx.beginPath(); pts.forEach((p,i)=>{ const q=pts[Math.min(i+1,pts.length-1)], ang=Math.atan2(q.y-p.y,q.x-p.x)+1.5708; const px=p.x+Math.cos(ang)*o, py=p.y+Math.sin(ang)*o; i?ctx.lineTo(px,py):ctx.moveTo(px,py); }); ctx.stroke(); } };
  rail([[700,336],[742,320],[790,300],[836,316],[880,346],[905,350]]);
  // 다리
  const rt=(t)=>rv[Math.min(rv.length-2,Math.floor(t*(rv.length-1)))];
  for(const t of [0.2,0.46,0.74]){ const p=rt(t), q=rv[Math.min(rv.length-1,Math.floor(t*(rv.length-1))+2)], ang=Math.atan2(q.y-p.y,q.x-p.x)+1.5708; ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(ang); ctx.fillStyle='#b98a52'; ctx.fillRect(-14,-3.5,28,7); ctx.lineWidth=1; ctx.strokeStyle=WM_INK; ctx.strokeRect(-14,-3.5,28,7); ctx.strokeStyle='rgba(60,36,16,.6)'; for(let k=-10;k<=10;k+=5){ ctx.beginPath(); ctx.moveTo(k,-3.5); ctx.lineTo(k,3.5); ctx.stroke(); } ctx.restore(); }
  // 키 보호 영역 (나무 안 심기)
  const keep=[]; for(const p of WM_P){ keep.push([p.x,p.y,46]); const w=p.name.length*17+46; keep.push([p.lx,p.ly,w*0.55]); }
  for(const s of wmSegs()) s.dots.forEach((d,i)=>{ if(i%2===0) keep.push([d.x,d.y,15]); });
  for(const P of WM_ROADS) wmSpline(P,12).forEach(d=>keep.push([d.x,d.y,12]));
  keep.push([626,494,100,52],[762,206,86,36],[912,336,96,50],[40,200,52]);
  const blocked=(x,y)=>{ if(x<22||x>1002||y<20||y>556) return true; for(const k of keep){ const dx=x-k[0], dy=y-k[1]; if(k.length===4){ if((dx*dx)/(k[2]*k[2])+(dy*dy)/(k[3]*k[3])<1) return true; } else if(dx*dx+dy*dy<k[2]*k[2]) return true; } if(wmInPoly(x,y,WM_CAN)) return true; for(const q of rv) if(Math.abs(q.x-x)<14&&Math.abs(q.y-y)<14) return true; return false; };
  // 나무 · 선인장 · 바위 (뒤→앞 순서)
  const items=[]; for(let i=0;i<520;i++){ const x=R(24,1000), y=R(70,552); if(blocked(x,y)) continue; const sand=wmInPoly(x,y,WM_SAND);
    if(sand){ const r=rnd(); items.push({y,k:r<0.42?'cac':r<0.62?'rock':r<0.84?'dbush':'tuft',x,s:R(0.8,1.3),f:rnd()<0.5}); }
    else { const r=rnd(); items.push({y,k:y<130&&r<0.6?'pine':(r<0.64?'pine':(r<0.86?'round':(r<0.94?'bush':'rock'))),x,s:R(0.8,1.25),v:rnd()<0.5}); } }
  items.sort((a,b)=>a.y-b.y);
  for(const o of items){ if(o.k==='pine') wmPine(o.x,o.y,o.s,o.v); else if(o.k==='round') wmRound(o.x,o.y,o.s,o.v?['#6a9a48','#7cae52']:['#5f9047','#72a550']); else if(o.k==='bush') wmBush(o.x,o.y,o.s,'#6f9f4a'); else if(o.k==='cac') wmCactus(o.x,o.y,o.s,o.f); else if(o.k==='rock') wmRock(o.x,o.y,o.s*0.9,'#b7a994'); else if(o.k==='dbush') wmBush(o.x,o.y,o.s*0.85,'#b3a268'); else { ctx.strokeStyle='#8a7a3a'; ctx.lineWidth=1; for(let k=-1;k<=1;k++){ ctx.beginPath(); ctx.moveTo(o.x,o.y); ctx.lineTo(o.x+k*3,o.y-5); ctx.stroke(); } } }
  for(let i=0;i<260;i++){ const x=R(24,1000), y=R(70,552); if(blocked(x,y)||wmInPoly(x,y,WM_SAND)) continue; ctx.fillStyle=['#fff4dc','#ffd76a','#f7b6c8','#d9c6ff'][i%4]; ctx.beginPath(); ctx.arc(x,y,1.4,0,6.28); ctx.fill(); ctx.strokeStyle='rgba(60,90,30,.5)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x-2,y+3); ctx.lineTo(x,y+1); ctx.lineTo(x+2,y+3); ctx.stroke(); }
  wmTowns(); ctx.restore();
  // 양피지 결 · 가장자리 · 테두리
  ctx.save(); ctx.globalCompositeOperation='multiply'; ctx.globalAlpha=0.28; for(let i=0;i<2600;i++){ ctx.fillStyle=['#b08a52','#d8c08a','#8c6a3a'][i%3]; ctx.fillRect(R(0,WM_W),R(0,WM_H),R(0.6,2.2),R(0.6,1.6)); } ctx.restore();
  ctx.save(); ctx.globalAlpha=0.16; ctx.strokeStyle='#7a5a2a'; ctx.lineWidth=1.4; for(const [a,b,c,d] of [[WM_W/2,0,WM_W/2+6,WM_H],[0,WM_H/2,WM_W,WM_H/2+4]]){ ctx.beginPath(); ctx.moveTo(a,b); ctx.lineTo(c,d); ctx.stroke(); } ctx.restore();
  const vg=ctx.createRadialGradient(WM_W/2,WM_H/2,WM_H*0.34,WM_W/2,WM_H/2,WM_W*0.64); vg.addColorStop(0,'rgba(120,80,30,0)'); vg.addColorStop(1,'rgba(120,80,30,.34)'); ctx.fillStyle=vg; ctx.fillRect(0,0,WM_W,WM_H);
  ctx.lineJoin='round'; rrr(16,16,WM_W-32,WM_H-32,16); ctx.lineWidth=3.4; ctx.strokeStyle=WM_INK; ctx.stroke(); rrr(9,9,WM_W-18,WM_H-18,20); ctx.lineWidth=1.4; ctx.strokeStyle='rgba(62,42,28,.7)'; ctx.stroke();
  for(const [x,y] of [[26,26],[WM_W-26,26],[26,WM_H-26],[WM_W-26,WM_H-26]]){ starPath(x,y,5,0); ctx.fillStyle='#e0a33a'; ctx.fill(); ctx.lineWidth=1; ctx.strokeStyle=WM_INK; ctx.stroke(); } }
function wmTowns(){ const P=n=>WM_P[n-1];
  // 1 먼지마을 (+ 시작 마을 집)
  let p=P(1); wmCabin(p.x-34,p.y+14,1.05,'#c9a06a','#a06a42',{w:24,h:15}); wmCabin(p.x+36,p.y+10,1.05,'#d6b27c','#8f5e3a',{w:26,h:16,chim:1}); wmCabin(p.x+10,p.y+30,0.95,'#e0bf8a','#a8704a',{w:24,h:14}); wmCabin(p.x,p.y+4,1.5,'#d0a46c','#9a6038',{w:36,h:24,chim:1});
  ctx.fillStyle='#ffe9a8'; ctx.beginPath(); ctx.arc(p.x,p.y-30,6,0,6.28); ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle=WM_INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(p.x,p.y-30); ctx.lineTo(p.x,p.y-34); ctx.moveTo(p.x,p.y-30); ctx.lineTo(p.x+3,p.y-30); ctx.stroke();
  wmCabin(128,206,1.1,'#d9b27c','#a8663c',{w:24,h:16}); ctx.save(); rrr(104,214,48,13,4); ctx.fillStyle='#e8c070'; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle=WM_INK; ctx.stroke(); ctx.restore(); T('시작 마을',128,221,9.5,WM_INK,'center',0);
  // 2 선인장 마을
  p=P(2); wmCabin(p.x-4,p.y+2,1.5,'#d9b684','#9a6a42',{w:34,h:24}); wmCabin(p.x-40,p.y+12,1,'#e0c08c','#b07a4a',{w:22,h:14}); wmCabin(p.x+38,p.y+14,1,'#cfa874','#a0663e',{w:22,h:14,chim:1}); wmCactus(p.x-62,p.y+18,1.5,false); wmCactus(p.x+62,p.y+22,1.8,true); wmCactus(p.x+22,p.y+28,1.1,false);
  // 3 역마차 마을
  p=P(3); wmCabin(p.x,p.y,1.55,'#b88c5c','#8a5a38',{w:40,h:22,chim:1}); wmCabin(p.x-46,p.y+8,1,'#c79a66','#92613c',{w:22,h:14}); wmCabin(p.x+50,p.y+12,1,'#cfa874','#a0663e',{w:22,h:14});
  ctx.save(); ctx.translate(p.x+74,p.y+26); ctx.fillStyle='rgba(50,30,10,.25)'; ctx.beginPath(); ctx.ellipse(2,2,16,3.2,0,0,6.28); ctx.fill(); ctx.lineWidth=1.1; ctx.strokeStyle=WM_INK; rrr(-12,-14,24,12,3); ctx.fillStyle='#d9a066'; ctx.fill(); ctx.stroke(); for(const dx of[-9,9]){ ctx.beginPath(); ctx.arc(dx,0,5,0,6.28); ctx.fillStyle='#a8754a'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(dx-4,0); ctx.lineTo(dx+4,0); ctx.moveTo(dx,-4); ctx.lineTo(dx,4); ctx.stroke(); } ctx.restore();
  // 4 붉은 협곡 마을 (절벽 위 흙집)
  p=P(4); wmCabin(p.x-30,p.y+6,1.1,'#e0b78a','#b27a4c',{w:24,h:16,flat:1}); wmCabin(p.x+4,p.y+2,1.3,'#d9aa7a','#a56c42',{w:30,h:20,flat:1}); wmCabin(p.x+36,p.y+10,1.05,'#e2bd90','#b27a4c',{w:24,h:15,flat:1}); wmCactus(p.x+58,p.y+14,1.2,true);
  // 8 소금호수 마을
  p=P(8); wmCabin(p.x-26,p.y+6,1.2,'#f1ead8','#8f98a6',{w:28,h:18}); wmCabin(p.x+10,p.y-2,1.4,'#f6efe0','#7f8896',{w:34,h:22,chim:1}); wmCabin(p.x+44,p.y+8,1,'#ece4cf','#8f98a6',{w:22,h:14});
  for(const [dx,dy,s] of [[-52,16,1],[-40,20,0.7],[60,20,0.9]]){ ctx.save(); ctx.translate(p.x+dx,p.y+dy); ctx.scale(s,s); ctx.beginPath(); ctx.moveTo(-9,0); ctx.quadraticCurveTo(-6,-10,0,-11); ctx.quadraticCurveTo(7,-9,9,0); ctx.closePath(); ctx.fillStyle='#fffaf2'; ctx.fill(); ctx.lineWidth=1; ctx.strokeStyle=WM_INK; ctx.stroke(); ctx.restore(); }
  // 10 광산 언덕 캠프
  p=P(10); wmTent(p.x-46,p.y+18,1.1,'#d9c08a'); wmTent(p.x-24,p.y+26,1,'#c9a870'); wmTent(p.x-68,p.y+24,0.95,'#e0cc9c');
  ctx.save(); ctx.translate(p.x+4,p.y+30); ctx.lineWidth=1.1; ctx.strokeStyle=WM_INK; rrr(-9,-10,18,9,2); ctx.fillStyle='#6a6a70'; ctx.fill(); ctx.stroke(); for(const dx of[-5,5]){ ctx.beginPath(); ctx.arc(dx,0,2.6,0,6.28); ctx.fillStyle='#3e3e44'; ctx.fill(); ctx.stroke(); } ctx.fillStyle='#e0a33a'; ctx.beginPath(); ctx.arc(-3,-11,2.4,0,6.28); ctx.arc(2,-12,2,0,6.28); ctx.fill(); ctx.restore();
  // 11 철문골 (바위 사이 철문)
  p=P(11); wmRock(p.x-34,p.y+10,2.1,'#a99d8a'); wmRock(p.x+36,p.y+12,2.1,'#b0a490'); ctx.save(); ctx.translate(p.x,p.y+10); ctx.lineWidth=1.2; ctx.strokeStyle=WM_INK; for(const dx of[-18,18]){ rrr(dx-5,-34,10,34,2); ctx.fillStyle='#8f8a80'; ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-18,-30); ctx.quadraticCurveTo(0,-48,18,-30); ctx.lineWidth=5; ctx.strokeStyle=WM_INK; ctx.stroke(); ctx.lineWidth=3; ctx.strokeStyle='#5d636c'; ctx.stroke(); ctx.lineWidth=1.6; ctx.strokeStyle='#5d636c'; for(let k=-12;k<=12;k+=6){ ctx.beginPath(); ctx.moveTo(k,-34+Math.abs(k)*0.0); ctx.lineTo(k,0); ctx.stroke(); } ctx.restore(); wmCabin(p.x+4,p.y+36,0.9,'#c79a66','#8a5a38',{w:22,h:13});
  // 13 바람골 목장
  p=P(13); wmWindmill(p.x-10,p.y+10,1.15); wmCabin(p.x+28,p.y+12,1.35,'#c98a5a','#8a5a38',{w:32,h:22}); ctx.save(); ctx.strokeStyle='#8a5a38'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(p.x-46,p.y+30); ctx.lineTo(p.x+62,p.y+34); ctx.moveTo(p.x-46,p.y+24); ctx.lineTo(p.x+62,p.y+28); ctx.stroke(); for(let x=p.x-46;x<=p.x+62;x+=18){ ctx.beginPath(); ctx.moveTo(x,p.y+36); ctx.lineTo(x,p.y+20); ctx.stroke(); } for(const [dx,dy] of [[-30,40],[-8,42]]){ ctx.beginPath(); ctx.ellipse(p.x+dx,p.y+dy,7,5,0,0,6.28); ctx.fillStyle='#e8c870'; ctx.fill(); ctx.lineWidth=1; ctx.strokeStyle=WM_INK; ctx.stroke(); } ctx.restore();
  // 차원문 바닥돌 (문은 움직이는 그림이라 따로)
  for(const q of WM_P) if(q.k==='gate'){ ctx.save(); ctx.translate(q.x,q.y+16); ctx.beginPath(); ctx.ellipse(0,0,24,8,0,0,6.28); ctx.fillStyle='#a79c8a'; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle=WM_INK; ctx.stroke(); ctx.beginPath(); ctx.ellipse(0,-1.5,18,5.5,0,0,6.28); ctx.fillStyle='#c4baa6'; ctx.fill(); ctx.restore(); }
  // 마을 표시 노란 고리
  for(const q of WM_P) if(q.k==='town'){ ctx.beginPath(); ctx.arc(q.x+(q.n===1?6:0),q.y-(q.n===1?40:36),6.4,0,6.28); ctx.lineWidth=3.2; ctx.strokeStyle=WM_INK; ctx.stroke(); ctx.lineWidth=2; ctx.strokeStyle='#ffd84a'; ctx.stroke(); } }
/* ---- 상태 레이어 (길 점선 · 안개) — 진행이 바뀔 때만 다시 그려요 ---- */
const WMS={open:false,sel:0,raf:0,cv:null,k:1,rects:{},rkey:'',route:null,fkey:'',fog:null,back:null,wasPaused:false,msg:'',drawN:0};
function wmKey(){ return wmU()+'|'+(wmLoopDone()?1:0); }
function wmSegState(s){ const u=wmU(), done=wmLoopDone(); if(s.i<u) return 'done'; if(s.i===13&&u>=13) return done?'done':'next'; if(s.i===u&&u<13) return 'next'; return 'future'; }
function wmRouteLayer(){ const key=wmKey(); if(WMS.route&&WMS.rkey===key) return WMS.route; const [c,x]=mkCanvas(WM_W,WM_H,2);
  withCtx(x,()=>{ for(const st of ['future','done','next']) for(const s of wmSegs()){ if(wmSegState(s)!==st) continue; for(const d of s.dots){ ctx.beginPath(); ctx.arc(d.x,d.y,st==='future'?3.5:(st==='next'?4.6:4.2),0,6.28);
        if(st==='future'){ ctx.fillStyle='#f0cc98'; ctx.fill(); ctx.lineWidth=1.1; ctx.strokeStyle='rgba(62,42,28,.5)'; ctx.stroke(); }
        else { ctx.fillStyle=st==='next'?'#ffd23f':'#f2933a'; ctx.fill(); ctx.lineWidth=1.7; ctx.strokeStyle=WM_INK; ctx.stroke(); } } } });
  WMS.rkey=key; return (WMS.route=c); }
function wmFogLayer(){ const key=wmKey(); if(WMS.fog&&WMS.fkey===key) return WMS.fog; const [c,x]=mkCanvas(WM_W,WM_H,1), rnd=seeded(18121), R=(a,b)=>a+rnd()*(b-a);
  withCtx(x,()=>{ ctx.fillStyle='rgba(236,222,186,.9)'; ctx.fillRect(0,0,WM_W,WM_H);
    for(let i=0;i<110;i++){ ctx.globalAlpha=0.2; ctx.fillStyle=i%3?'#f6ecd0':'#d9c496'; ctx.beginPath(); ctx.ellipse(R(0,WM_W),R(0,WM_H),R(26,84),R(12,34),R(-0.3,0.3),0,6.28); ctx.fill(); } ctx.globalAlpha=1;
    ctx.strokeStyle='rgba(120,90,50,.16)'; ctx.lineWidth=1.3; for(let i=0;i<70;i++){ const px=R(30,WM_W-30), py=R(30,WM_H-30); ctx.beginPath(); ctx.moveTo(px,py); ctx.quadraticCurveTo(px+10,py-9,px+20,py); ctx.quadraticCurveTo(px+30,py+9,px+40,py); ctx.stroke(); }
    ctx.fillStyle='rgba(120,90,50,.22)'; ctx.font='900 30px '+FONT; ctx.textAlign='center'; ctx.textBaseline='middle'; for(let i=0;i<9;i++) ctx.fillText('?',R(60,WM_W-60),R(60,WM_H-60));
    ctx.globalCompositeOperation='destination-out';
    const stamp=(px,py,r,a)=>{ const g=ctx.createRadialGradient(px,py,r*0.35,px,py,r); g.addColorStop(0,'rgba(0,0,0,'+a+')'); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(px,py,r,0,6.28); ctx.fill(); };
    const u=wmU(), o=wmObj(); for(const p of WM_P) if(p.n<=u||p.n===o) stamp(p.x,p.y-4,p.n===o?104:122,1);
    for(const s of wmSegs()){ const st=wmSegState(s); if(st==='future') continue; s.dots.forEach((d,i)=>{ if(i%2===0) stamp(d.x,d.y,st==='done'?58:46,1); }); }
    ctx.beginPath(); ctx.rect(0,0,WM_W,WM_H); { const q=18, w=WM_W-36, h=WM_H-36, r=14; ctx.moveTo(q+r,q); ctx.arcTo(q+w,q,q+w,q+h,r); ctx.arcTo(q+w,q+h,q,q+h,r); ctx.arcTo(q,q+h,q,q,r); ctx.arcTo(q,q,q+w,q,r); ctx.closePath(); } ctx.fillStyle='#000'; ctx.fill('evenodd'); ctx.globalCompositeOperation='source-over'; });
  WMS.fkey=key; return (WMS.fog=c); }
/* ---- 움직이는 그림: 차원문 · 내 위치 · 다음 목표 ---- */
function wmPortal(p,t,dim){ ctx.save(); ctx.translate(p.x,p.y-8); const pu=0.5+0.5*Math.sin(t*2.4+p.n);
  const g=ctx.createRadialGradient(0,0,6,0,0,40+pu*5); g.addColorStop(0,'rgba(190,150,255,'+(0.5+pu*0.15)+')'); g.addColorStop(1,'rgba(190,150,255,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,46,0,6.28); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0,0,15,21,0,0,6.28); ctx.fillStyle='#24154a'; ctx.fill(); ctx.lineWidth=3.2; ctx.strokeStyle=WM_INK; ctx.stroke(); ctx.lineWidth=1.8; ctx.strokeStyle='#b99bff'; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.ellipse(0,0,13,19,0,0,6.28); ctx.clip(); ctx.rotate(t*1.1+p.n); for(let k=0;k<3;k++){ ctx.rotate(2.094); ctx.beginPath(); ctx.arc(0,0,9,0.2,2.6); ctx.lineWidth=2.6; ctx.strokeStyle=k%2?'#7a5ad8':'#d2b8ff'; ctx.stroke(); ctx.beginPath(); ctx.arc(0,0,4.4,0.4,2.8); ctx.lineWidth=2; ctx.stroke(); } ctx.restore();
  ctx.fillStyle='#fff'; for(let k=0;k<3;k++){ const a=t*1.7+k*2.1+p.n, r=24+pu*3; ctx.beginPath(); ctx.arc(Math.cos(a)*r*0.8,Math.sin(a)*r,1.4,0,6.28); ctx.globalAlpha=0.8; ctx.fill(); ctx.globalAlpha=1; } ctx.restore(); }
function wmMarker(p,t,ls){ const by=Math.sin(t*3.2)*2.4, lr=WMS.rects[p.n], lc=lr?(lr[0]+lr[2])/2:p.x, sd=Math.abs(p.x-lc)>22?(p.x>lc?1:-1):(p.x>700?-1:1); ctx.save(); ctx.translate(p.x+sd*27,p.y+(lr&&(lr[1]+lr[3])/2<p.y-14?6:-20)+by); ctx.lineJoin='round'; ctx.lineWidth=1.6; ctx.strokeStyle=WM_INK;
  ctx.fillStyle='rgba(40,24,10,.28)'; ctx.beginPath(); ctx.ellipse(0,40-by*0.4,10,3,0,0,6.28); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-5,24); ctx.lineTo(5,24); ctx.lineTo(0,34); ctx.closePath(); ctx.fillStyle='#fff6dc'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8,8); ctx.lineTo(8,8); ctx.lineTo(13,24); ctx.lineTo(-13,24); ctx.closePath(); ctx.fillStyle='#4fb7a6'; ctx.fill(); ctx.stroke(); ctx.fillStyle='#f0883a'; ctx.beginPath(); ctx.moveTo(-9,14); ctx.lineTo(9,14); ctx.lineTo(10.5,18); ctx.lineTo(-10.5,18); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0,3,7.4,0,6.28); ctx.fillStyle='#f7cfa8'; ctx.fill(); ctx.stroke(); ctx.fillStyle=WM_INK; ctx.beginPath(); ctx.arc(-2.6,3.6,1,0,6.28); ctx.arc(2.6,3.6,1,0,6.28); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0,-2.4,15,4.6,0,0,6.28); ctx.fillStyle='#f4d67e'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-6.4,-3); ctx.quadraticCurveTo(-6,-13,0,-13); ctx.quadraticCurveTo(6,-13,6.4,-3); ctx.closePath(); ctx.fillStyle='#f4d67e'; ctx.fill(); ctx.stroke(); ctx.fillStyle='#4fb7a6'; ctx.fillRect(-6.2,-6,12.4,2.6); { const cw=40*ls, ch=15*ls; rrr(-cw/2,-16-ch-2,cw,ch,ch/2); ctx.fillStyle='#4fb7a6'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=WM_INK; ctx.stroke(); T('내 위치',0,-16-ch/2-1.5,9.5*ls,'#fff','center',2); } ctx.restore(); }
function wmObjMark(p,t){ const pu=0.5+0.5*Math.sin(t*4), by=Math.abs(Math.sin(t*3.4))*5;
  ctx.save(); ctx.translate(p.x,p.y+6); ctx.beginPath(); ctx.ellipse(0,0,34+pu*5,22+pu*3.5,0,0,6.28); ctx.lineWidth=5; ctx.strokeStyle='rgba(62,42,28,.55)'; ctx.stroke(); ctx.lineWidth=3; ctx.strokeStyle='rgba(255,214,70,'+(0.65+pu*0.35)+')'; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(p.x,p.y-60-by); ctx.beginPath(); ctx.moveTo(-9,-8); ctx.lineTo(9,-8); ctx.lineTo(0,6); ctx.closePath(); ctx.fillStyle='#ffd23f'; ctx.fill(); ctx.lineWidth=2; ctx.lineJoin='round'; ctx.strokeStyle=WM_INK; ctx.stroke(); ctx.restore(); }
function wmLabel(p,ls,t){ const st=wmStat(p.n), fog=st==='fog', nx=st==='next', fs=14.5*ls, h=27*ls, br=11.5*ls; ctx.font='800 '+fs+'px '+FONT; const tw=ctx.measureText(p.name).width, w=tw+br*2+18*ls+(nx?8*ls:0);
  const cx=clamp(p.lx,w/2+22,WM_W-w/2-22), cy=clamp(p.ly,h/2+22,WM_H-h/2-22), x0=cx-w/2, y0=cy-h/2; WMS.rects[p.n]=[x0-2,y0-2,x0+w+2,y0+h+2];
  ctx.save(); if(fog) ctx.globalAlpha=0.62;
  if(Math.hypot(cx-p.x,cy-p.y)>64){ ctx.strokeStyle='rgba(62,42,28,.7)'; ctx.lineWidth=1.3; ctx.beginPath(); const ex=clamp(p.x,x0,x0+w), ey=cy>p.y?y0:y0+h; ctx.moveTo(ex,ey); ctx.lineTo(p.x,p.y-2); ctx.stroke(); ctx.beginPath(); ctx.arc(p.x,p.y-2,2.4,0,6.28); ctx.fillStyle=WM_INK; ctx.fill(); }
  rrr(x0+1.5,y0+2.5,w,h,h/2); ctx.fillStyle='rgba(50,30,10,.28)'; ctx.fill();
  rrr(x0,y0,w,h,h/2); const g=ctx.createLinearGradient(0,y0,0,y0+h); if(nx){ g.addColorStop(0,'#fff3b8'); g.addColorStop(1,'#ffd96a'); } else if(fog){ g.addColorStop(0,'#eee3c8'); g.addColorStop(1,'#dccfa8'); } else { g.addColorStop(0,'#fffaf0'); g.addColorStop(1,'#f2e2b8'); } ctx.fillStyle=g; ctx.fill();
  ctx.lineWidth=nx?3:2; ctx.strokeStyle=nx?'#8a5a10':WM_INK; ctx.stroke(); if(WMS.sel===p.n){ rrr(x0-3,y0-3,w+6,h+6,h/2+3); ctx.setLineDash([5,4]); ctx.lineWidth=2; ctx.strokeStyle='#fff'; ctx.stroke(); ctx.setLineDash([]); }
  ctx.beginPath(); ctx.arc(x0+br+1.5*ls,cy,br,0,6.28); ctx.fillStyle=nx?'#ffd23f':(fog?'#b0a690':'#f0883a'); ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=WM_INK; ctx.stroke(); T(String(p.n),x0+br+1.5*ls,cy+0.5,13*ls,nx?WM_INK:'#fff',nx?'center':'center',nx?0:2.6);
  T(p.name,x0+br*2+9*ls,cy+0.5,fs,fog?'#6f6552':WM_INK,'left',0);
  if(nx){ const bw=34*ls; rrr(x0+w-bw+2,y0-9*ls-2,bw,14*ls,7*ls); ctx.fillStyle='#8a5a10'; ctx.fill(); T('목표',x0+w-bw/2+2,y0-2*ls-2,9.5*ls,'#fff4c8','center',0); }
  ctx.restore(); }
function wmHud(ls){ const k=Math.min(ls,1.12), x=24, y=24, w=216*k, h=84*k; ctx.save(); rrr(x+2,y+3,w,h,10*k); ctx.fillStyle='rgba(50,30,10,.3)'; ctx.fill(); rrr(x,y,w,h,10*k); const g=ctx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'#fffaf0'); g.addColorStop(1,'#f1dfb2'); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=WM_INK; ctx.stroke();
  T('힐앤건 서부 지도',x+10*k,y+14*k,15*k,WM_INK,'left',0);
  const row=(i,draw,txt)=>{ const yy=y+(34+i*17)*k; ctx.save(); ctx.translate(x+18*k,yy); ctx.scale(k,k); draw(); ctx.restore(); T(txt,x+36*k,yy+0.5,11.5*k,WM_INK,'left',0); };
  row(0,()=>{ ctx.beginPath(); ctx.arc(0,0,5.4,0,6.28); ctx.lineWidth=3.2; ctx.strokeStyle=WM_INK; ctx.stroke(); ctx.lineWidth=2; ctx.strokeStyle='#ffd84a'; ctx.stroke(); },'마을');
  row(1,()=>{ ctx.beginPath(); ctx.ellipse(0,0,5,7,0,0,6.28); ctx.fillStyle='#3a2470'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle='#b99bff'; ctx.stroke(); ctx.lineWidth=1; ctx.strokeStyle=WM_INK; ctx.beginPath(); ctx.ellipse(0,0,6,8,0,0,6.28); ctx.stroke(); },'차원문 (톱니 문)');
  row(2,()=>{ for(let i=-1;i<=1;i++){ ctx.beginPath(); ctx.arc(i*7,0,2.8,0,6.28); ctx.fillStyle='#f2933a'; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle=WM_INK; ctx.stroke(); } },'이야기 순서 (점선)');
  ctx.restore(); }
function wmDraw(t){ const cv=WMS.cv; if(!cv||!cv.isConnected) return false; const c=cv.getContext('2d'); const sc=cv.width/WM_W, ls=clamp(0.9/WMS.k,1,1.4); t=t==null?performance.now()/1000:t; const t0=performance.now();
  withCtx(c,()=>{ ctx.setTransform(sc,0,0,sc,0,0); ctx.clearRect(0,0,WM_W,WM_H); ctx.drawImage(wmTerrain(),0,0,WM_W,WM_H);
    for(const p of WM_P) if(p.k==='gate') wmPortal(p,t);
    ctx.drawImage(wmRouteLayer(),0,0,WM_W,WM_H); ctx.drawImage(wmFogLayer(),0,0,WM_W,WM_H);
    const nseg=wmSegs().find(s=>wmSegState(s)==='next'); if(nseg){ const n=nseg.dots.length; for(let j=0;j<3;j++){ const d=nseg.dots[Math.floor(((t*9+j*n/3)%n+n)%n)]; ctx.beginPath(); ctx.arc(d.x,d.y,7,0,6.28); ctx.fillStyle='rgba(255,236,140,.55)'; ctx.fill(); ctx.beginPath(); ctx.arc(d.x,d.y,4.8,0,6.28); ctx.fillStyle='#fff3a8'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=WM_INK; ctx.stroke(); } }
    const o=wmObj(); if(o) wmObjMark(WM_P[o-1],t); for(const p of WM_P) wmLabel(p,ls,t); wmMarker(WM_P[wmHere()-1],t,ls); wmHud(ls); });
  WMS.drawN++; WMS.lastMs=performance.now()-t0; return true; }
/* ---- 열기 · 닫기 · 누르기 ---- */
function wmLayout(){ const cv=WMS.cv; if(!cv) return; const aw=Math.max(200,ov.clientWidth-24), ah=Math.max(120,ov.clientHeight-14), w=Math.floor(Math.min(aw,ah*WM_W/WM_H)), h=Math.floor(w*WM_H/WM_W), d=Math.min(2,window.devicePixelRatio||1);
  const wrap=$('wmWrap'); if(wrap){ wrap.style.width=w+'px'; wrap.style.height=h+'px'; } WMS.k=w/WM_W; const pw=Math.round(w*d); if(cv.width!==pw){ cv.width=pw; cv.height=Math.round(h*d); } cv.style.width=w+'px'; cv.style.height=h+'px'; }
function wmPos(n){ const cv=WMS.cv, r=cv.getBoundingClientRect(), p=WM_P[n-1]; return {x:r.left+p.x/WM_W*r.width,y:r.top+(p.y-4)/WM_H*r.height}; }
function wmPick(mx,my){ for(const n in WMS.rects){ const q=WMS.rects[n]; if(mx>=q[0]&&mx<=q[2]&&my>=q[1]&&my<=q[3]) return +n; } let best=0, bd=1e9; const R=Math.max(34,26/WMS.k); for(const p of WM_P){ const d=Math.hypot(mx-p.x,(my-(p.y-8))*0.85); if(d<R&&d<bd){ bd=d; best=p.n; } } return best; }
function wmTapN(n){ if(!n) return false; WMS.sel=n; wmCard(); if(typeof sfx!=='undefined'&&sfx.click) sfx.click(); return true; }
function wmCard(){ const el=$('wmCard'); if(!el) return; const k=WMS.sel||1, p=WM_P[k-1], st=wmStat(k), here=wmHere()===k, u=wmU(), o=wmObj();
  const tag=here?'지금 여기':(st==='next'?(u>=13&&k===1?'돌아갈 곳':'다음 목표'):(st==='seen'?'다녀온 곳':'안개 속'));
  const body=st==='fog'?'아직 안개에 덮여 있어요. 앞의 목적지를 먼저 다녀오면 길이 열려요.':p.info;
  const ot=wmObjText(); const col=st==='fog'?'#8a7f6a':(st==='next'?'#b07a10':'#2f7a3f');
  el.innerHTML='<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><b style="font-size:14px">'+p.n+'. '+p.name+'</b><span style="font-size:10.5px;padding:1px 7px;border:2px solid #3b2a2a;border-radius:9px;background:'+(p.k==='gate'?'#d9c6ff':'#ffe9a8')+'">'+(p.k==='gate'?'차원문':'마을')+'</span><span style="font-size:11px;font-weight:900;color:'+col+'">'+tag+'</span></div>'
    +'<div style="font-size:12px;line-height:1.35;margin-top:3px">'+body+'</div>'
    +'<div style="font-size:11px;margin-top:4px;padding-top:3px;border-top:2px dotted rgba(59,42,42,.35);font-weight:800">'+ot.t+(ot.s?' <span style="opacity:.75;font-weight:700">· '+ot.s+'</span>':'')+'</div>';
  const cv=WMS.cv, wrap=$('wmWrap'); if(!cv||!wrap) return; const w=wrap.clientWidth, h=wrap.clientHeight, ax=p.x/WM_W*w, ay=p.y/WM_H*h;
  const C=[['l','b',0.2,0.84],['r','b',0.8,0.84],['r','t',0.8,0.3]]; let best=C[0], bd=-1; for(const c of C){ const d=Math.hypot(ax-c[2]*w,ay-c[3]*h); if(d>bd){ bd=d; best=c; } }
  el.style.left=best[0]==='l'?'12px':'auto'; el.style.right=best[0]==='r'?'12px':'auto'; el.style.bottom=best[1]==='b'?'12px':'auto'; el.style.top=best[1]==='t'?'46px':'auto'; el.dataset.corner=best[0]+best[1]; }
function wmFrame(){ if(!WMS.open||!WMS.cv||!WMS.cv.isConnected){ WMS.raf=0; return; } wmLayout(); wmDraw(); WMS.raf=requestAnimationFrame(wmFrame); }
function wmOpen(o){ o=o||{}; if(WMS.open) return false; if(typeof wOvShown==='function'&&wOvShown()&&!o.force) return false;
  WMS.open=true; WMS.back=o.back||null; { const m=$('mini'); WMS.miniD=m?m.style.display:''; if(m) m.style.display='none'; } WMS.wasPaused=paused; WMS.rects={}; WMS.route=null; WMS.fog=null;
  if(SC==='wild'){ paused=true; ctReset(); if($('pauseB')) $('pauseB').textContent='▶'; }
  showOv('<div id="wmWrap" style="position:relative;flex:0 0 auto;border-radius:14px;overflow:hidden;box-shadow:0 5px 0 #3b2a2a,0 0 0 3px #3b2a2a;background:#e8d5a3"><canvas id="wmCv" style="display:block;touch-action:none"></canvas>'
    +'<button class="big sm" id="bClose" type="button" style="position:absolute;top:8px;right:8px;width:auto;margin:0;padding:5px 12px;font-size:13px;border-width:3px;border-radius:12px;box-shadow:0 3px 0 #3b2a2a">닫기 ✕</button>'
    +'<div id="wmCard" class="paper" style="position:absolute;max-width:min(300px,46%);padding:6px 10px 7px;border:3px solid #3b2a2a;border-radius:14px;box-shadow:0 3px 0 #3b2a2a;color:#3b2a2a;pointer-events:none"></div></div>','center');
  WMS.cv=$('wmCv'); $('bClose').onclick=()=>{ wmClose(); }; $('bClose').addEventListener('pointerdown',e=>e.stopPropagation());
  WMS.cv.addEventListener('pointerdown',ev=>{ ev.preventDefault(); ev.stopPropagation(); const r=WMS.cv.getBoundingClientRect(); const n=wmPick((ev.clientX-r.left)/r.width*WM_W,(ev.clientY-r.top)/r.height*WM_H); wmTapN(n); });
  WMS.sel=wmObj()||wmHere(); wmLayout(); wmDraw(); wmCard(); WMS.raf=requestAnimationFrame(wmFrame); return true; }
function wmClose(){ if(!WMS.open) return; WMS.open=false; if(WMS.raf) cancelAnimationFrame(WMS.raf); WMS.raf=0; const back=WMS.back; WMS.back=null; WMS.cv=null; hideOv(); { const m=$('mini'); if(m&&WMS.miniD!=null) m.style.display=WMS.miniD; }
  if(back) back(); else if(SC==='wild'){ paused=!!WMS.wasPaused; if($('pauseB')) $('pauseB').textContent=paused?'▶':'II'; } }
function wmMiniHit(p){ if(SC!=='wild'||!WD||!WD.miniRect||paused||WMS.open||(typeof wOvShown==='function'&&wOvShown())) return false; const q=WD.miniRect; p=hudTRP(p.x,p.y); if(p.x>=q.x-6&&p.x<=q.x+q.w+6&&p.y>=q.y-6&&p.y<=q.y+q.h+6){ if(typeof sfx!=='undefined'&&sfx.click) sfx.click(); return wmOpen(); } return false; }
function wmFogA(n){ const c=wmFogLayer(), p=WM_P[n-1]; return c.getContext('2d').getImageData(Math.round(p.x),Math.round(p.y),1,1).data[3]; }
Object.assign(window.__w,{wmOpen,wmClose,wmDraw,wmTapN,wmPos,wmPick,wmU,wmObj,wmHere,wmStat,wmObjText,wmSegs,wmSegState,wmTerrain,wmFogA,wmMiniHit,WM_P,WM_ORDER,WM_SAND,WM_CAN,get WMS(){ return WMS; }});
