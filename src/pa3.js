/* ===== v18-15 · 3막 「조선 문 · 꺼진 등불 사건」 =====
   2막(붉은 협곡 금고 털이)이 끝나면 톱니 인장이 협곡의 낡은 문틀을 가리켜요. 문틀(또는 먼지마을 문)을 지나면 조선 차원 도깨비 고을이에요.
   · 도깨비 고을(jo 지도)은 3막 동안 싸움 없는 마을(허브): 등불지기 초롱 할배가 의뢰 · 연이는 대화만 · 국밥집 할매 · 꼬마 도깨비 똘이 · 방물장수
   · 고을 동쪽 관아 문 → 넓은 황야 「달빛 솔숲」(a3w · paw.js 같은 엔진 · 자유로운 길 · 끝없는 무리 · 보급 상자 20/+30)
   · 사건 3곳: 꺼진 등롱 거리(불씨 나르기) · 장독대 숨바꼭질(방울 · 숨은 도깨비 5번) · 홍교 수레(수레 밀기)
     → 단서 3개(쇠 까마귀 깃털 · 깨진 방울 조각 · 사당 지도) → 방울 결계가 풀려 북동쪽 달빛 사당 → 넓은 보스 아레나 도깨비 왕 「우두둑」
   · 우두둑: 방망이 내려찍기 · 방울 소리 고리 · 도깨비불 삼각 · 방망이 회전 / 50% 아래 2단계(등롱이 꺼지고 달빛 자리 · 더 빨라요)
   · 새 보급 무기: 도깨비 방망이 (판초 둘레를 빙글빙글 · 4초마다 방울 소리로 잠깐 멈춤)
   · 끝: 금화 $400 · 경험치 +400 · 봉인 조각(톱니 인장 뒷면) → 다음 목표 6 살림골 문
   · 그림은 전부 코드 · 12세 이상(피 · 빨간 십자 · 빨간 등급 없음) · 가상의 시대(실제 나라 · 깃발 · 표식 없음)
   window.__noA1W · __noA2W · __noA3W 면 예전 흐름 그대로 (예전 테스트). */
WMAPS.a3w={w:4800,h:3200,name:'달빛 솔숲'};
const A3_GATE={x:96,y:2050}, A3_ARR={x:320,y:2040}, A3_BOSS={x:4400,y:430}, A3_BAR={x:4120,y:720}, DOK_HP=2000;
const A3_HAL={x:960,y:1060}, A3_FOX={x:1440,y:1100}, A3_EXIT={x:JO_YARD.x-30,y:JO_YARD.y};
const A3_ROADS=[
  {n:'main',hw:60,p:[[0,2050],[320,2040],[700,1910],[1100,1790],[1500,1850],[1900,1980],[2300,1930],[2700,1800],[3100,1880],[3500,1980],[3900,1860],[4300,1760],[4800,1700]]},
  {n:'bamb',hw:40,p:[[1100,1790],[900,1430],[820,1050],[1000,720],[1400,640],[1700,900],[1650,1320],[1500,1850]]},
  {n:'ridge',hw:26,p:[[1400,640],[1900,500],[2400,560],[2750,760]]},
  {n:'creek',hw:38,p:[[2300,1930],[2420,1650],[2600,1430],[2850,1300],[3200,1240],[3560,1100],[3900,900]]},
  {n:'shrine',hw:32,p:[[3900,900],[4120,720],[4400,430]]},
  {n:'terr',hw:24,p:[[3200,1240],[3300,920],[3150,620],[3320,330]]},
  {n:'paddy',hw:70,bed:1,p:[[1900,1980],[1820,2380],[2020,2780],[2600,2950],[3200,2850],[3700,2600],[3920,2250],[3900,1860]]},
  {n:'dike',hw:24,p:[[3200,2850],[3360,3040],[3120,3130]]},
  {n:'east',hw:40,p:[[3900,1860],[4300,2200],[4620,2560]]},
  {n:'west',hw:34,p:[[700,1910],[520,2300],[760,2650],[1150,2560],[1820,2380]]}
];
// 개울 (그림 · 물 위도 걸을 수 있어요) · 홍교(무지개 돌다리)
const A3_CREEK=[[2700,0],[2640,420],[2520,880],[2660,1260],[2600,1430],[2520,1700],[2440,1900],[2520,2300],[2420,2700],[2470,2900],[2520,3200]];
const A3_HONG={x:2600,y:1430};
const A3_LAMPS=[[850,1470],[1060,690],[1745,1070]], A3_BRZ={x:1250,y:1230};
const A3_JARS=[[-150,-70],[-50,-90],[60,-80],[160,-60],[-170,40],[-60,60],[50,70],[170,50]];
const A3_CART=[[2420,1650],[2520,1530],[2600,1430],[2720,1360],[2850,1300],[3030,1265],[3200,1240]];
const A3_INC={lamp:{x:A3_BRZ.x,y:A3_BRZ.y,n:'꺼진 등롱 거리',r:380,type:'ember',keep:200,noRing:1},
  jar:{x:3420,y:2560,n:'장독대 숨바꼭질',r:300,type:'jars',keep:300,noRing:1,need:5},
  cart:{x:2420,y:1650,n:'홍교 수레',r:260,type:'cart',keep:160,noRing:1}};
const A3_ORDER=['lamp','jar','cart'], A3_CLUEI={lamp:0,jar:1,cart:2};
const A3_SIGN={a3s0:[['대나무 골',0,-1],['개울과 홍교',1,0],['도깨비 고을',-1,0]],a3s1:[['달빛 논둑',0,1],['개울과 홍교',1,0],['대나무 골',-1,0]],a3s2:[['홍교',0,-1],['달빛 논둑',0,1],['동쪽 솔숲',1,0]],a3s3:[['달빛 사당',0,-1],['높은 다랑이',-1,0],['동쪽 솔숲',0,1]]};
function a3Zone(x,y){ if(x<800&&y>1700) return 0; if(x<1850&&y<1650) return 1; if(y>2300) return 2; if(x>=2200&&x<3300&&y<1900&&y>1000) return 3; if(x>=2900&&y<1000&&x<3800) return 4; if(x>=3800&&y<1100) return 5; return 6; }
const A3_ZN=[['고을 문 앞','도깨비 고을로 가는 문 · 길이 여러 갈래'],['대나무 골','대숲 사이로 길이 한 바퀴 돌아요 · 꺼진 등롱'],['달빛 논둑','넓은 논둑길 · 장독대'],['개울과 홍교','무지개 돌다리 · 수레가 멈췄어요'],['높은 다랑이','좁은 길 · 막다른 테라스'],['달빛 사당 길','방울 결계 너머 사당'],['솔숲 한가운데','소나무 사이로 달빛이 내려요']];
const A3_TXT={lamp:['꺼진 등롱 거리','등롱 세 개가 다시 환해졌어요! 마지막 등롱 아래에서 <b>쇠 까마귀 깃털</b>이 나왔어요. 깃털 끝에 작은 톱니가 달려 있어요. 째깍째깍…','단서 1 · 쇠 까마귀 깃털'],
  jar:['장독대 숨바꼭질','숨바꼭질 도깨비가 항복했어요. 「방울은 왕님 거야! 째깍이란 녀석이 돌려준다고 했대.」 장독 안에서 <b>깨진 방울 조각</b>과 <b>째깍의 쪽지</b>가 나왔어요.','단서 2 · 깨진 방울 조각 + 째깍의 쪽지'],
  cart:['홍교 수레','등불 수레가 홍교를 건넜어요! 수레 바닥에 <b>사당 지도</b>가 붙어 있어요. 북동쪽 <b>달빛 사당 마당</b>에 동그라미가 그려져 있어요.','단서 3 · 달빛 사당 지도']};
// 3막 무리: 도깨비 고을 쪽 마물 (1·2막과 같은 7가지 움직임 · 그림만 달라요)
RD_MIX.a3w={gob:22,imp:10,brute:12,gun:18,boom:14,slime:12,sham:12};
RD_LOOK.a3w={gob:'도깨비 꼬마',imp:'꼬마 도깨비불',brute:'돌장승 거인',gun:'불씨 도깨비',boom:'장독 도깨비',slime:'청포묵 젤리',sham:'등불 도깨비'};
Object.assign(RDD_R,{pine3:30,bamb:24,blos:28,ctop:14,jang:16,sotd:8,lpost:10,jars:22,hut:62,pav:60,mill:40,swall:34,reed:10});
const A3C={pine:'#4f7d68',pineD:'#3a604f',pineL:'#6c9c80',bark:'#8a5a40',barkD:'#6a4230',bam:'#7fb86a',bamD:'#5a9050',blos:'#f6b8d0',blosD:'#e597b8',stone:'#a8aca0',stoneD:'#7c8278',wood:'#8a6040',woodD:'#634228',thatch:'#d9b870',thatchD:'#b8954e',wall:'#efe3c8',lamp:'#ffc35a',lampL:'#fff0b8',water:'#5f9fb8',waterL:'#9fd2e0',jar:'#7a5236',jarL:'#a8744c',tile:'#5d6f78',tileL:'#7d929c'};
function a3E(x,y,rx,ry,col,lw){ ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,6.28); twFill(col,lw||1.8); }
/* ---- 달빛 솔숲 소품 (코드 그림) ---- */
function a3DrawPine(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s*(o.f||1),s); softShadow(ctx,6,2,40,11,0.32);
  ctx.beginPath(); ctx.moveTo(-6,2); ctx.quadraticCurveTo(-10,-30,4,-56); ctx.quadraticCurveTo(10,-70,2,-86); ctx.lineTo(10,-86); ctx.quadraticCurveTo(18,-66,12,-54); ctx.quadraticCurveTo(2,-30,7,2); ctx.closePath(); twFill(A3C.bark,2);
  ctx.strokeStyle=A3C.barkD; ctx.lineWidth=1.2; for(const y of[-14,-30,-46]){ ctx.beginPath(); ctx.moveTo(-4,y); ctx.lineTo(4,y-3); ctx.stroke(); }
  for(const [dx,dy,rx,ry,c] of[[-26,-60,26,11,A3C.pineD],[22,-72,28,12,A3C.pine],[-8,-90,30,13,A3C.pine],[18,-104,22,10,A3C.pineL],[-20,-110,16,8,A3C.pineL]]){ ctx.beginPath(); ctx.ellipse(dx,dy,rx,ry,0,0,6.28); twFill(c,2); ctx.fillStyle='rgba(220,245,230,.25)'; ctx.beginPath(); ctx.ellipse(dx-rx*0.25,dy-ry*0.35,rx*0.55,ry*0.35,0,0,6.28); ctx.fill(); }
  ctx.restore(); }
function a3DrawBamboo(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s*(o.f||1),s); softShadow(ctx,0,2,30,9,0.3);
  const st=[[-18,92,-0.06],[-8,108,0.03],[2,98,-0.02],[12,116,0.05],[20,88,0.08],[-24,72,-0.1]];
  for(const [x,h,a] of st){ ctx.save(); ctx.translate(x,0); ctx.rotate(a); rr(-3.2,-h,6.4,h,3); twFill(A3C.bam,1.5); ctx.strokeStyle=A3C.bamD; ctx.lineWidth=1.4; for(let y=-18;y>-h+6;y-=20){ ctx.beginPath(); ctx.moveTo(-3.2,y); ctx.lineTo(3.2,y); ctx.stroke(); }
    for(const [ly,sd] of[[-h+8,1],[-h+26,-1],[-h*0.55,1]]){ ctx.beginPath(); ctx.moveTo(0,ly); ctx.quadraticCurveTo(sd*12,ly-8,sd*22,ly-2); ctx.quadraticCurveTo(sd*12,ly-1,0,ly); ctx.closePath(); twFill(A3C.bamD,1.2); } ctx.restore(); }
  ctx.restore(); }
function a3DrawBlossom(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s*(o.f||1),s); softShadow(ctx,0,2,32,9,0.3);
  ctx.beginPath(); ctx.moveTo(-5,2); ctx.quadraticCurveTo(-3,-24,-12,-40); ctx.lineTo(-6,-42); ctx.quadraticCurveTo(2,-28,4,-40); ctx.lineTo(9,-38); ctx.quadraticCurveTo(4,-22,5,2); ctx.closePath(); twFill(A3C.bark,1.8);
  for(const [dx,dy,r] of[[-20,-50,17],[4,-60,20],[22,-46,15],[-6,-40,14],[-14,-68,12],[14,-72,12]]){ ctx.beginPath(); ctx.arc(dx,dy,r,0,6.28); twFill(r>16?A3C.blos:A3C.blosD,1.8); }
  ctx.fillStyle='#fff4f8'; for(const [dx,dy] of[[-16,-56],[8,-66],[20,-50],[-4,-44],[12,-78]]){ ctx.beginPath(); ctx.arc(dx,dy,2.4,0,6.28); ctx.fill(); } ctx.restore(); }
function a3DrawCairn(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s,s); softShadow(ctx,0,2,18,6,0.3);
  for(const [y,rx,ry,c] of[[-6,16,8,A3C.stoneD],[-18,13,7,A3C.stone],[-28,10,6,A3C.stoneD],[-37,7,5,A3C.stone],[-44,4.5,3.5,A3C.stoneD]]) a3E(0,y,rx,ry,c,1.8); ctx.restore(); }
function a3DrawJang(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s,s); softShadow(ctx,0,2,22,6,0.3);
  for(const [dx,h,c] of[[-11,62,'#9a7454'],[11,56,'#a8805c']]){ rr(dx-7,-h,14,h,6); twFill(c,1.8); ctx.beginPath(); ctx.ellipse(dx,-h-2,10,4,0,0,6.28); twFill('#5a4a40',1.4); rr(dx-4,-h-12,8,10,3); twFill('#5a4a40',1.4);
    ctx.fillStyle='#261910'; ctx.beginPath(); ctx.arc(dx-3,-h+12,1.8,0,6.28); ctx.arc(dx+3,-h+12,1.8,0,6.28); ctx.fill(); ctx.strokeStyle='#261910'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(dx,-h+18,3,0.2,2.9); ctx.stroke(); }
  ctx.restore(); }
function a3DrawSotdae(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s,s); softShadow(ctx,0,2,10,4,0.3); rr(-2,-96,4,96,2); twFill(A3C.wood,1.4);
  ctx.beginPath(); ctx.ellipse(0,-100,11,4.5,0,0,6.28); twFill('#c9a878',1.4); ctx.beginPath(); ctx.moveTo(10,-102); ctx.lineTo(16,-100); ctx.lineTo(10,-98); ctx.closePath(); twFill('#e8c060',1); ctx.beginPath(); ctx.arc(7,-102,1.2,0,6.28); ctx.fillStyle='#261910'; ctx.fill(); ctx.restore(); }
function a3Lantern(x,y,sc,lit,t){ ctx.save(); ctx.translate(x,y); ctx.scale(sc,sc);
  if(lit){ const g=ctx.createRadialGradient(0,0,2,0,0,34); g.addColorStop(0,'rgba(255,225,140,.75)'); g.addColorStop(1,'rgba(255,200,90,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,34,0,6.28); ctx.fill(); }
  rr(-6,-13,12,3,1.5); twFill('#5a4030',1.1); ctx.beginPath(); ctx.ellipse(0,0,9,12,0,0,6.28); twFill(lit?A3C.lamp:'#b8ab90',1.6); if(lit){ ctx.fillStyle=A3C.lampL; ctx.beginPath(); ctx.ellipse(-2,-2,4,6,0,0,6.28); ctx.fill(); }
  ctx.strokeStyle='rgba(90,60,40,.5)'; ctx.lineWidth=1; for(const yy of[-6,0,6]){ ctx.beginPath(); ctx.moveTo(-8,yy); ctx.lineTo(8,yy); ctx.stroke(); } rr(-6,10,12,3,1.5); twFill('#5a4030',1.1);
  ctx.beginPath(); ctx.moveTo(0,13); ctx.lineTo(0,19); ctx.strokeStyle='#e8c060'; ctx.lineWidth=1.6; ctx.stroke(); ctx.restore(); }
function a3DrawLPost(o,t,lit){ const s=o.s||1; if(lit==null) lit=o.lit!==0; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s,s); softShadow(ctx,0,2,12,4,0.3);
  rr(-3,-70,6,72,2); twFill(A3C.woodD,1.5); rr(-3,-70,22,5,2); twFill(A3C.woodD,1.4); ctx.restore(); a3Lantern(o.x+15*s,o.y-50*s,s,lit,t||0); }
function a3DrawJars(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s*(o.f||1),s); softShadow(ctx,0,4,30,8,0.3); rr(-30,-6,60,12,4); twFill(A3C.stoneD,1.6);
  for(const [dx,dy,k] of[[-18,-4,1],[2,-8,1.2],[20,-2,0.9],[-6,2,0.8]]) a3Jar(dx,dy,k,0); ctx.restore(); }
function a3Jar(x,y,k,sh){ ctx.save(); ctx.translate(x+sh,y); ctx.scale(k,k); ctx.beginPath(); ctx.moveTo(-9,0); ctx.quadraticCurveTo(-14,-14,-8,-24); ctx.lineTo(8,-24); ctx.quadraticCurveTo(14,-14,9,0); ctx.closePath(); twFill(A3C.jar,1.6);
  ctx.fillStyle='rgba(255,230,200,.25)'; ctx.beginPath(); ctx.ellipse(-4,-14,3,7,0,0,6.28); ctx.fill(); ctx.beginPath(); ctx.ellipse(0,-25,9,3.4,0,0,6.28); twFill(A3C.jarL,1.4); ctx.restore(); }
function a3DrawHut(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s*(o.f||1),s); softShadow(ctx,4,4,70,15,0.32);
  rr(-52,-40,104,42,5); twFill(A3C.wall,2.2); rr(-12,-30,24,32,3); twFill(A3C.wood,1.6); rr(-40,-30,18,14,2); twFill('#f6efd8',1.4); rr(24,-30,18,14,2); twFill('#f6efd8',1.4);
  ctx.beginPath(); ctx.moveTo(-64,-36); ctx.quadraticCurveTo(-60,-80,0,-86); ctx.quadraticCurveTo(60,-80,64,-36); ctx.quadraticCurveTo(0,-30,-64,-36); ctx.closePath(); twFill(A3C.thatch,2.2);
  ctx.strokeStyle=A3C.thatchD; ctx.lineWidth=1.6; for(const dx of[-40,-20,0,20,40]){ ctx.beginPath(); ctx.moveTo(dx*1.3,-34); ctx.quadraticCurveTo(dx*0.9,-60,dx*0.5,-82); ctx.stroke(); } ctx.restore(); }
function a3DrawPav(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s*(o.f||1),s); softShadow(ctx,0,4,66,14,0.32);
  rr(-54,-10,108,12,3); twFill(A3C.stone,2); for(const dx of[-44,-15,15,44]){ rr(dx-4,-58,8,50,2); twFill(A3C.woodD,1.6); }
  ctx.beginPath(); ctx.moveTo(-74,-50); ctx.quadraticCurveTo(-60,-60,-40,-84); ctx.lineTo(40,-84); ctx.quadraticCurveTo(60,-60,74,-50); ctx.quadraticCurveTo(76,-58,70,-60); ctx.lineTo(-70,-60); ctx.quadraticCurveTo(-76,-58,-74,-50); ctx.closePath(); twFill(A3C.tile,2.2);
  ctx.strokeStyle=A3C.tileL; ctx.lineWidth=1.6; for(let x=-36;x<=36;x+=12){ ctx.beginPath(); ctx.moveTo(x,-82); ctx.lineTo(x*1.5,-62); ctx.stroke(); } rr(-44,-90,88,8,4); twFill(A3C.tileL,1.6); ctx.restore(); }
function a3DrawMill(o,t){ const s=o.s||1; t=t==null?gT:t; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s*(o.f||1),s); softShadow(ctx,0,4,46,10,0.3);
  rr(6,-46,40,46,4); twFill(A3C.wall,1.8); ctx.beginPath(); ctx.moveTo(0,-44); ctx.lineTo(26,-66); ctx.lineTo(52,-44); ctx.closePath(); twFill(A3C.thatch,1.8);
  ctx.save(); ctx.translate(-14,-28); ctx.rotate(t*0.8); ctx.beginPath(); ctx.arc(0,0,26,0,6.28); twFill('#9a7050',2); ctx.beginPath(); ctx.arc(0,0,18,0,6.28); twFill('#7fb0c0',1.4); for(let k=0;k<8;k++){ ctx.save(); ctx.rotate(k*0.785); rr(-3,-30,6,12,2); twFill(A3C.woodD,1.2); ctx.restore(); } ctx.beginPath(); ctx.arc(0,0,5,0,6.28); twFill(A3C.woodD,1.2); ctx.restore(); ctx.restore(); }
function a3DrawWall(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s*(o.f||1),s); softShadow(ctx,0,2,44,7,0.28);
  for(let r=0;r<3;r++) for(let i=0;i<5-r;i++){ const x=-36+i*18+r*9, y=-6-r*11; a3E(x,y,10,6.5,(i+r)%2?A3C.stone:A3C.stoneD,1.5); } ctx.restore(); }
function a3DrawReed(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s,s); ctx.strokeStyle='#6a9a6a'; ctx.lineWidth=2; ctx.lineCap='round'; for(const [a,h] of[[-0.3,22],[-0.1,28],[0.1,26],[0.3,20]]){ ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(Math.sin(a)*h*0.4,-h*0.6,Math.sin(a)*h,-h); ctx.stroke(); } ctx.fillStyle='#c9b080'; for(const a of[-0.1,0.1]){ ctx.beginPath(); ctx.ellipse(Math.sin(a)*27,-27,2,5,a,0,6.28); ctx.fill(); } ctx.restore(); }
function a3DrawMRock(o){ const s=(o.s||1)*(o.r||14)/14; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s,s); softShadow(ctx,0,4,18,6,0.3); ctx.beginPath(); ctx.moveTo(-16,2); ctx.quadraticCurveTo(-18,-12,-6,-16); ctx.quadraticCurveTo(6,-20,14,-10); ctx.quadraticCurveTo(19,-2,15,3); ctx.closePath(); twFill(A3C.stone,2);
  ctx.beginPath(); ctx.ellipse(-4,-14,8,3.5,-0.2,0,6.28); ctx.fillStyle='#7fae84'; ctx.fill(); ctx.restore(); }
function a3DrawBush(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s,s); softShadow(ctx,0,3,16,5,0.3); for(const [dx,dy,r] of[[-8,-6,8],[6,-8,9],[0,-14,8]]){ ctx.beginPath(); ctx.arc(dx,dy,r,0,6.28); twFill(o.v===1?'#7aa070':'#5f8c66',1.6); } if(o.v===2){ ctx.fillStyle='#f6c8dc'; for(const [dx,dy] of[[-6,-10],[5,-14],[2,-6]]){ ctx.beginPath(); ctx.arc(dx,dy,2,0,6.28); ctx.fill(); } } ctx.restore(); }
function a3DrawBam1(o){ a3DrawBamboo({x:o.x,y:o.y,s:(o.s||1)*0.55,f:o.f}); }
function a3DrawPineS(o){ a3DrawPine({x:o.x,y:o.y,s:(o.s||1)*0.55,f:o.v%2?-1:1}); }
const A3_DDR={pine3:a3DrawPine,bamb:a3DrawBamboo,blos:a3DrawBlossom,ctop:a3DrawCairn,jang:a3DrawJang,sotd:a3DrawSotdae,lpost:(o)=>a3DrawLPost(o,gT,true),jars:a3DrawJars,hut:a3DrawHut,pav:a3DrawPav,mill:(o)=>a3DrawMill(o,gT),swall:a3DrawWall,reed:a3DrawReed};
const A3_ODR={mrock:a3DrawMRock,pineS:a3DrawPineS,bush3:a3DrawBush,bam1:a3DrawBam1,reed1:a3DrawReed};
/* ---- 3막 이야기 상태 (save.a3) ---- */
function a3Ok(){ const a2=save&&save.a2; return !!(jOn()&&a2&&a2.done&&!window.__noA1W&&!window.__noA2W&&!window.__noA3W&&save.w&&save.w.jo); }
function a3On(){ return a3Ok()&&!(save.a3&&save.a3.done); }
function a3Want(){ return a3On(); }
function a3S(){ if(!save) return {st:0}; if(!save.a3||typeof save.a3!=='object') save.a3={st:0,v:1}; return save.a3; }
function a3Set(st){ const a=a3S(); a.st=st; persist(); if(window.__a3Log) window.__a3Log.push(['st',st]); }
function a3Hub(){ return !!(WD&&WD.map==='jo'&&!WD.cv&&a3Ok()); }
const A3_STEP=['등불지기 초롱 할배의 이야기를 들어요','달빛 솔숲 사건 3곳을 풀어요','방울 결계가 풀렸어요 · 달빛 사당으로!','3막 해결!'];
function a3DoneN(){ const A=a3S().aw; return A&&A.inc?A3_ORDER.filter(k=>A.inc[k]>=2).length:0; }
function a3StepTxt(){ const a=a3S(); return a.st===1?'사건을 풀어 단서를 모아요 · '+a3DoneN()+'/3':(A3_STEP[a.st]||''); }
function a3Lit(){ const a=a3S(); return a.done?8:2+a3DoneN()*2; }
/* ---- 고을로 들어가기 (붉은 협곡 낡은 문틀 · 먼지마을 문 · 예전 황야 문틀) ---- */
function a3EnterHub(from){ const w=save.w, a=a3S(); if(WD) w.hp=WD.h.hp; if(!JO_FORCE) w.jo.entered=1; a.met=1;
  const back=from==='wild3', P=back?{x:A3_EXIT.x-90,y:A3_EXIT.y+10}:{x:JO_ARR.x,y:JO_ARR.y};
  w.map='jo'; w.x=P.x; w.y=P.y; w.camp={map:'jo',x:JO_ARR.x+40,y:JO_ARR.y+30}; w.jo.visits=(w.jo.visits|0)+1; wNear0=back?'a3go':null; persist(); sfx.win&&sfx.win();
  for(const k in AW_CFG) if(AW_CFG[k]._CH) AW_CFG[k]._CH.clear();
  const first=a.st===0;
  toWild({banner:back?'도깨비 고을':'3막 · 조선 문',sub:back?(a.done?'등불이 모두 돌아왔어요!':'초롱 할배가 기다려요 · 사건 '+a3DoneN()+'/3'):(first?'톱니 인장이 문틀을 열었어요 · 도깨비 고을의 등불이 모두 꺼졌어요':'도깨비 고을 · 싸움 없는 마을'),fade:{sx:P.x,sy:P.y-30,txt:'도깨비 고을'}});
  if(window.__a3Log) window.__a3Log.push(['hub',from||'']); }
function a3HubLeave(){ const w=save.w; if(w.camp&&w.camp.map==='jo') w.camp=null; townEnter(); if(window.__a3Log) window.__a3Log.push(['leave']); }
function a3ToWild(){ const a=a3S(); if(a.st<1){ if(thrW('a3go',1.5)) jToast('먼저 등불지기 초롱 할배의 이야기를 들어요 (노란 화살표)'); return; } wStash(); awEnter({map:'a3w'}); }
/* ---- 고을(허브): 장소 · 목표 · 대화 ---- */
const A3_NPC=[{k:'hal',n:'등불지기 초롱 할배',x:A3_HAL.x,y:A3_HAL.y},{k:'gm',n:'국밥집 할매',x:JO_NPC[0].x,y:JO_NPC[0].y,i:0},{k:'tol',n:'꼬마 도깨비 똘이',x:JO_NPC[1].x,y:JO_NPC[1].y,i:1},{k:'yeon',n:'포도청 군관 연이',x:JO_NPC[2].x,y:JO_NPC[2].y,i:2},{k:'fox',n:'붙잡힌 구미호',x:A3_FOX.x,y:A3_FOX.y}];
function a3HubPois(L){ const a=a3S();
  L.push({key:'jback',k:'jback',x:JO_BACK.x,y:JO_BACK.y,r:46});
  JO_CAMPS.forEach((c,i)=>L.push({key:'jcamp'+i,k:'camp',jo:1,x:c[0],y:c[1],r:56}));
  L.push({key:'jchest',k:'jchest',x:JO_CHEST.x,y:JO_CHEST.y,r:50});
  L.push({key:'shop3',k:'jshop',x:JO_STALL.x,y:JO_STALL.y+30,r:46});
  JO_NPC.forEach((n,i)=>L.push({key:'jnpc'+i,k:'jnpc',i,x:n.x,y:n.y+20,r:40,trig:()=>a3Talk(i+1),dr:(p,t)=>a3DrawHubNpc(i+1,t)}));
  L.push({key:'a3hal',k:'a3hal',x:A3_HAL.x,y:A3_HAL.y+20,r:44,trig:()=>a3HalOv(),dr:(p,t)=>a3DrawHubNpc(0,t)});
  L.push({key:'a3fox',k:'a3fox',x:A3_FOX.x,y:A3_FOX.y+20,r:40,trig:()=>a3Talk(4),dr:(p,t)=>a3DrawHubNpc(4,t)});
  L.push({key:'a3go',k:'a3go',x:A3_EXIT.x,y:A3_EXIT.y,r:46,trig:()=>a3ToWild(),dr:(p,t)=>a3DrawExit(t)});
  L.push({key:'a3lamps',k:'a3lamps',x:JO_TOWN.x,y:JO_TOWN.y,r:0,dr:(p,t)=>a3DrawHubLamps(t)});
  L.push({key:'jtown',k:'jtown',x:JO_TOWN.x,y:JO_TOWN.y-206,r:0}); return L; }
function a3HubTarget(){ const a=a3S(); if(a.st===0) return {x:A3_HAL.x,y:A3_HAL.y,n:'등불지기 초롱 할배'}; if(a.done&&!a.told) return {x:A3_HAL.x,y:A3_HAL.y,n:'초롱 할배에게 알리기'}; if(a.done) return {x:JO_BACK.x,y:JO_BACK.y,n:'먼지마을 가는 문'}; return {x:A3_EXIT.x,y:A3_EXIT.y,n:'달빛 솔숲 가는 문'}; }
function a3Near(){ if(!a3Hub()) return -1; const h=WD.h; let b=-1,bd=90; A3_NPC.forEach((n,i)=>{ const d=Math.hypot(n.x-h.x,n.y+20-h.y); if(d<bd){ bd=d; b=i; } }); return b; }
function a3TalkNear(){ const i=a3Near(); if(i===0) return a3HalOv(); if(i>0) return a3Talk(i); }
function a3HubStep(dt,D,h){ if(D.card){ D.card.t-=dt; if(D.card.t<=0&&!wOvShown()) D.card=null; } }
const A3_LINES={gm:['국밥 한 그릇 먹고 가! 등불이 꺼지니 손님도 뚝 끊겼어.','솔숲에 가거든 장독대 조심해. 장독이 혼자 덜컹거린대.','다 고쳤다며? 오늘 국밥은 공짜야!'],
  tol:['형아, 등롱 불은 화로에서 불씨를 들고 가야 붙어! 맞으면 떨어뜨려.','장독대에서 방울이 울리면 덜컹대는 장독을 봐! 거기 숨었어.','수레는 옆에 있어야 굴러가. 멀어지면 도깨비들이 뒤로 끌어가!','우두둑 왕님은 진짜 착해. 방울만 찾으면 금방 웃을걸?'],
  fox:['…째깍이 그랬어. 반짝이는 걸 모으면 문을 열어 준다고. 나도 속았지.','째깍은 늘 시계 소리를 내며 다녀. 째깍째깍. 다음엔 어디로 갔을까…','우두둑까지 속였다고? 그 녀석, 정말 못 말려.']};
function a3Talk(i){ const n=A3_NPC[i], a=a3S(); if(!n) return; if(i===3) return a3YeonOv(); if(i===1&&n.i===0){ return joTalkOv(0); }
  const L=A3_LINES[n.k]||['…']; a.tk=a.tk||{}; const c=a.tk[n.k]=(a.tk[n.k]|0)+1; let s;
  if(n.k==='tol') s=a.st===0?'초롱 할배가 찾아! 고을 등불이 몽땅 꺼졌어.':(a.done?L[3]:L[(c-1)%3]); else s=a.done?L[2]:L[(c-1)%2];
  persist(); if(window.__a3Log) window.__a3Log.push(['talk',n.k]);
  const img=n.k==='fox'?a3FoxImg():joNpcImg(n.k==='tol'?1:0);
  showOv('<div class="card paper" style="max-width:500px"><div style="display:flex;gap:10px;align-items:center"><img src="'+img+'" style="width:76px;height:76px;border-radius:8px;border:2px solid #261910;background:#fff8e6;flex:none"><div style="flex:1;text-align:left"><b>'+n.n+'</b><p style="margin:4px 0;font-size:14px">「'+s+'」</p></div></div><button class="big" id="bClose">고마워요</button></div>','center'); $('bClose').onclick=wClose; }
function a3YeonOv(){ const a=a3S(), jo=save.w.jo; jo.met=1; persist(); if(window.__a3Log) window.__a3Log.push(['talk','yeon']);
  const s=a.done?'이 봉인 조각… 뒷면 무늬, 이건 <b>살림골</b>이야. 째깍은 다음에 살림골 문으로 간 거야. 같이 쫓자, 판초!':(a.st>=2?'방울 결계가 풀렸다고? 달빛 사당에 있는 건 도깨비 왕 <b>우두둑</b>이야. 화난 게 아니라 속은 거야. 방망이만 조심해!':(a.st===1?'사건은 판초가 맡아 줘. 나는 고을을 지킬게. 단서가 모이면 째깍의 꼬리가 보일 거야.':'톱니 인장이 이 문을 열었구나. 고을 등불이 다 꺼졌어. 초롱 할배를 먼저 만나 봐.'));
  showOv('<div class="card paper" style="max-width:520px"><div style="display:flex;gap:10px;align-items:center"><img src="'+joNpcImg(4)+'" style="width:76px;height:76px;border-radius:8px;border:2px solid #261910;background:#fff8e6;flex:none"><div style="flex:1;text-align:left"><b>포도청 군관 연이</b><p style="margin:4px 0;font-size:14px">「'+s+'」</p><p class="mini" style="margin:2px 0">연이는 고을에 남아 이야기만 나눠요</p></div></div><button class="big" id="bClose">알겠어</button></div>','center'); $('bClose').onclick=wClose; }
function a3HalOv(){ const a=a3S(); if(window.__a3Log) window.__a3Log.push(['hal',a.st]);
  const face='<img src="'+a3HalImg()+'" style="width:84px;height:84px;border-radius:8px;border:2px solid #261910;flex:none;background:#fff8e6">';
  if(a.st===0){ a1Card('3막 · 조선 문 · 꺼진 등불 사건','<div style="display:flex;gap:10px;align-items:center">'+face+'<div style="flex:1;text-align:left;font-size:13.5px"><b>「어서 오게, 먼 데서 온 수사관!」</b><p style="margin:4px 0">나는 이 고을 등불지기 초롱이야. 사흘 전 밤, 고을 등불이 한꺼번에 꺼졌어. 그 뒤로 <b>달빛 솔숲</b>에서 도깨비들이 들썩이고, 북동쪽 사당엔 <b>방울 결계</b>가 쳐졌지.</p></div></div>'+
      '<div style="text-align:left;font-size:13px;margin:6px 0;padding:6px 8px;border:2px dashed #8a6a48;border-radius:8px">📒 <b>사건 수첩 · 꺼진 등불 사건</b><br>· 대나무 골 등롱 거리: 등롱 셋이 꺼졌어요 (화로의 불씨를 날라요)<br>· 달빛 논둑 장독대: 숨바꼭질 도깨비가 장독 속에 숨었어요 (방울 소리를 들어요)<br>· 개울 홍교: 등불 수레가 다리 앞에 멈췄어요 (곁에서 밀어요)<br><span class="mini">세 곳의 단서를 모으면 방울 결계가 풀려요 · 고을 동쪽 관아 문으로 나가요</span></div>','수사 시작',()=>{ a3Set(1); if(WD) WD.banner={s:'3막 · 사건 시작',sub:'노란 화살표: 고을 동쪽 관아 문 → 달빛 솔숲',t:0}; jToast('노란 화살표: 달빛 솔숲 가는 문'); }); return; }
  if(a.done){ const f=!a.told; a.told=1; persist(); a1Card('등불지기 초롱 할배','<div style="display:flex;gap:10px;align-items:center">'+face+'<div style="flex:1;text-align:left;font-size:13.5px"><b>「'+(f?'고을 등불이 다 돌아왔어! 고맙네, 판초!':'오늘 밤도 등불이 환하구먼.')+'」</b><p style="margin:4px 0">우두둑은 방울을 되찾고 순해졌어. 그런데 그 봉인 조각… 살림골 문 이야기는 연이에게 물어보게.</p></div></div>','고마워요'); return; }
  a1Card('등불지기 초롱 할배','<div style="display:flex;gap:10px;align-items:center">'+face+'<div style="flex:1;text-align:left;font-size:13.5px"><b>「'+(a.st>=2?'결계가 풀렸어! 사당으로 가 보게.':'솔숲 사건은 어찌 되어 가나?')+'」</b><p style="margin:4px 0">'+a3StepTxt()+'</p><p class="mini" style="margin:2px 0">고을 동쪽 관아 문으로 나가면 달빛 솔숲이에요</p></div></div>','알겠어요'); }
function a3QuestOv(){ const a=a3S(), A=a.aw||{inc:{}}; const row=(ok,t)=>'<div style="font-size:14px;font-weight:800;margin:3px 0;text-align:left">'+(ok?'●':'○')+' '+t+'</div>';
  showOv('<div class="board paper" style="max-width:560px"><div class="plank wood">사건 수첩 · 꺼진 등불 사건</div><div class="boardIn">'+row(a.st>=1,'초롱 할배의 의뢰 받기')+A3_ORDER.map(k=>row((A.inc&&A.inc[k])>=2,A3_INC[k].n+' · '+A3_TXT[k][2]))+row(a.st>=3,'달빛 사당 · 도깨비 왕 우두둑')+'<p class="mini" style="margin:6px 0 0">지금: '+a3StepTxt()+'</p></div><button class="big" id="bClose">닫기</button></div>','center'); $('bClose').onclick=wClose; }
function a3Chip(t){ if(!a3Hub()||WD.tr) return; const ot='3막 · '+a3StepTxt(), tg=a3HubTarget(); ctx.save(); ctx.font='800 13px '+FONT; const lab='도깨비 고을 · 등불 '+a3Lit()+'/8', lw=Math.max(160,ctx.measureText(lab).width+36); hudTC(()=>{ woodPlate(W/2-lw/2,4,lw,26); T(lab,W/2,17,13,'#fff4c8','center',3); }); const HC=hudPush(0,0);
  const dist=tg?Math.max(1,Math.round(Math.hypot(tg.x-WD.h.x,tg.y-WD.h.y)/10)):0, hb=typeof uiHudBottom==='function'?uiHudBottom():68; ctx.font='800 11.5px '+FONT; const ow=Math.min(Math.max(170,ctx.measureText(ot).width+36),W*0.36), show=typeof gQsShow==='function'&&gQsShow(), ox=10, qy=show?180:hb+22; woodPlate(ox,qy,ow,tg?42:28); T('📒 '+ot,ox+10,qy+14,11.5,'#fff4c8','left',3); if(tg) T('▶ '+tg.n+' · '+dist+'M',ox+12,qy+31,10.5,'#ffe9b0','left',3); ctx.restore(); hudPop(HC); }
/* ---- 고을 그림: 초롱 할배 · 붙잡힌 구미호 · 관아 문 · 고을 등불 ---- */
function a3DrawHal(x,y,t,s){ s=s||1; ctx.save(); ctx.translate(x,y); ctx.scale(s,s); const b=Math.sin(t*2.6)*1;
  softShadow(ctx,0,14,16,5,0.26); rr(17,-62,4,76,2); twFill(A3C.woodD,1.4); rr(17,-62,18,4,2); twFill(A3C.woodD,1.2);
  ctx.beginPath(); ctx.moveTo(-14,12); ctx.quadraticCurveTo(-16,-14,-10,-22+b); ctx.lineTo(10,-22+b); ctx.quadraticCurveTo(16,-14,14,12); ctx.closePath(); twFill('#f1ead8',1.8);
  ctx.strokeStyle='rgba(120,100,80,.5)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(0,-20+b); ctx.lineTo(-3,10); ctx.stroke(); rr(-12,-6+b,24,4,2); twFill('#8fb0c8',1.2);
  ctx.beginPath(); ctx.arc(0,-31+b,10,0,6.28); twFill('#f4d2b0',1.6);
  ctx.beginPath(); ctx.moveTo(-8,-29+b); ctx.quadraticCurveTo(-10,-10+b,0,-4+b); ctx.quadraticCurveTo(10,-10+b,8,-29+b); ctx.quadraticCurveTo(0,-24+b,-8,-29+b); ctx.closePath(); twFill('#ffffff',1.4);
  ctx.strokeStyle='#261910'; ctx.lineWidth=1.6; for(const dx of[-4,4]){ ctx.beginPath(); ctx.moveTo(dx-2,-33+b); ctx.lineTo(dx+2,-33+b); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(-6,-38+b,4,1.6,0.2,0,6.28); ctx.ellipse(6,-38+b,4,1.6,-0.2,0,6.28); ctx.fillStyle='#ffffff'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0,-41+b,13,3,0,0,6.28); twFill('#5a4a40',1.3); rr(-6,-50+b,12,9,3); twFill('#5a4a40',1.3);
  ctx.restore(); a3Lantern(x+(32)*s,y-50*s,s*0.9,true,t); }
let _a3Img={};
function a3HalImg(){ if(_a3Img.hal) return _a3Img.hal; const [c,x]=mkCanvas(80,80,2); withCtx(x,()=>a3DrawHal(34,64,0,1.05)); return (_a3Img.hal=c.toDataURL()); }
function a3FoxImg(){ if(_a3Img.fox) return _a3Img.fox; const [c,x]=mkCanvas(80,80,2); withCtx(x,()=>joDrawFox({jk:'K',x:40,y:66,face:-1,phase:1,swT:0,sc:0.95},0)); return (_a3Img.fox=c.toDataURL()); }
function a3DrawHubNpc(i,t){ const n=A3_NPC[i], a=a3S(), near=a3Near()===i;
  if(n.k==='hal'){ a3DrawHal(n.x,n.y,t,1.15); townTag(n.x,n.y-72,n.n,near?'#ffe9a8':'#fff4dc'); if(a.st===0||(a.done&&!a.told)) townBubble(n.x,n.y-92,'!',t); return; }
  if(n.k==='fox'){ ctx.save(); joDrawFox({jk:'K',x:n.x,y:n.y,face:-1,phase:1,swT:0,sc:0.85},t); ctx.restore(); ctx.save(); ctx.strokeStyle='#c9a878'; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(n.x,n.y-14,22,8,0,0,6.28); ctx.stroke(); rr(n.x+26,n.y-40,4,44,2); twFill(A3C.woodD,1.2); ctx.restore(); townTag(n.x,n.y-62,n.n,near?'#ffe9a8':'#dff2ff'); return; }
  joDrawNpc(n.i===2?4:n.i,n.x,n.y,t,1.15); townTag(n.x,n.y-66,n.n,near?'#ffe9a8':'#fff4dc'); }
function a3DrawExit(t){ const x=JO_YARD.x, y=JO_YARD.y, a=a3S(); joDrawYard(x,y,t);
  if(a.st>=1&&!lowfx()){ ctx.save(); ctx.globalAlpha=0.35+0.15*Math.sin(t*3); const g=ctx.createRadialGradient(x,y-40,4,x,y-40,80); g.addColorStop(0,'rgba(220,240,255,.9)'); g.addColorStop(1,'rgba(160,210,255,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(x,y-40,60,70,0,0,6.28); ctx.fill(); ctx.restore(); }
  wPlate(x-10,y-118,a.st>=1?'관아 문 · 달빛 솔숲 →':'관아 문 · 달빛 솔숲 (의뢰 먼저)','#d8f0ff'); }
const A3_HUBL=[[900,860],[1010,840],[1130,830],[1250,850],[1330,930],[1350,1090],[1210,1160],[1010,1150]];
function a3DrawHubLamps(t){ const n=a3Lit(); A3_HUBL.forEach((p,i)=>{ if(wSeen&&!wSeen('jo',p[0],p[1])) return; a3DrawLPost({x:p[0],y:p[1],s:0.95},t,i<n); }); }
/* ---- 사건 1: 꺼진 등롱 거리 (불씨 나르기) ---- */
function a3Lamps(A){ if(!A.lit||A.lit.length!==3) A.lit=[0,0,0]; return A.lit; }
function a3IncAround(k,q,P,dt,gap,max,tier,rad){ q.spT-=dt; const al=q.foes.filter(e=>!e.dead).length; if(q.spT<=0&&al<max){ q.spT=gap; const a=Math.random()*6.28, h=WD.h; awIncFoe(k,q,rdPick(awC().mix,tier),clamp(h.x+Math.cos(a)*(rad||430),40,WMAPS.a3w.w-40),clamp(h.y+Math.sin(a)*(rad||430)*0.7,40,WMAPS.a3w.h-40),{}); } }
function a3Clear(q){ for(const e of q.foes) if(!e.dead&&!e.elite){ e.dead=true; WD.fx.push({k:'poof',x:e.x,y:e.y,t:0}); } }
AW_IT.ember={
  start(k,P,q,R,A,d){ if(d>=P.r) return false; q.carry=0; q.drop=null; q.el=null; q.hp0=WD.h.hp; a3Lamps(A); WD.banner={s:P.n,sub:'화로에서 불씨를 들고 꺼진 등롱 3개로! · 맞으면 불씨를 떨어뜨려요',t:0}; sfx.warn&&sfx.warn(); return true; },
  step(k,P,q,dt,R,A,d){ const h=WD.h, L=a3Lamps(A); if(d>1300){ awIncDrop(k,q,R,A,'등롱 거리에서 너무 멀어졌어요 · 켠 등롱은 그대로예요'); return; }
    if(h.hp<q.hp0&&q.carry){ q.carry=0; q.drop={x:h.x,y:h.y,t:0}; jToast('앗, 불씨를 떨어뜨렸어요! 다시 주워요'); if(window.__a3Log) window.__a3Log.push(['emberDrop']); } q.hp0=h.hp;
    if(q.drop){ q.drop.t+=dt; if(q.drop.t>14){ q.drop=null; jToast('떨어진 불씨가 꺼졌어요 · 화로에서 다시 들어요'); } }
    if(!q.carry){ const src=[[A3_BRZ.x,A3_BRZ.y,74]].concat(A3_LAMPS.filter((p,i)=>L[i]).map(p=>[p[0],p[1],60])); if(q.drop&&q.drop.t>0.7) src.push([q.drop.x,q.drop.y,48]);
      for(const s of src) if(Math.hypot(h.x-s[0],h.y-s[1])<s[2]){ q.carry=1; if(q.drop&&s[0]===q.drop.x) q.drop=null; sfx.coin&&sfx.coin(); if(thrW('a3em',1)) jToast('불씨를 들었어요 · 꺼진 등롱으로!'); break; } }
    if(q.carry) A3_LAMPS.forEach((p,i)=>{ if(L[i]||!q.carry) return; if(Math.hypot(h.x-p[0],h.y-p[1])<64){ L[i]=1; q.carry=0; persist(); for(let m=0;m<6;m++) WD.fx.push({k:'poof',x:p[0]+rand(-20,20),y:p[1]-50+rand(-20,20),t:0}); sfx.win&&sfx.win(); const n=L.filter(Boolean).length; jToast('등롱이 켜졌어요 · '+n+'/3'); if(window.__a3Log) window.__a3Log.push(['lamp',i]);
      if(n===3&&!q.el){ const el=awIncFoe(k,q,'sham',p[0]+220,p[1]-90,{elite:1,hpM:3.2,rM:1.4,spM:0.9}); el.boss2='등불 도둑 대장'; q.el=el; jToast('등불 도둑 대장이 나타났어요!'); sfx.warn&&sfx.warn(); } } });
    const n=L.filter(Boolean).length; if(n<3) a3IncAround(k,q,P,dt,1.1,7,n?2:1);
    if(n===3&&!q.el){ const el=awIncFoe(k,q,'sham',h.x+260,h.y-80,{elite:1,hpM:3.2,rM:1.4,spM:0.9}); el.boss2='등불 도둑 대장'; q.el=el; }
    if(n===3&&q.el&&q.el.dead){ a3Clear(q); awIncDone(k); } },
  obj(k,q,A){ const n=a3Lamps(A).filter(Boolean).length; if(n>=3) return '등불 도둑 대장을 물리쳐요'; return '꺼진 등롱 밝히기 · '+n+'/3 · '+(q.carry?'불씨를 들고 등롱으로!':(q.drop?'떨어진 불씨를 주워요':'화로에서 불씨를 들어요')); },
  tgt(k,P,q,A){ const h=WD.h, L=a3Lamps(A); if(L.every(Boolean)) return q.el&&!q.el.dead?{x:q.el.x,y:q.el.y,n:'등불 도둑 대장'}:null;
    if(q.carry){ let b=null,bd=1e9; A3_LAMPS.forEach((p,i)=>{ if(L[i]) return; const dd=Math.hypot(p[0]-h.x,p[1]-h.y); if(dd<bd){ bd=dd; b=i; } }); return {x:A3_LAMPS[b][0],y:A3_LAMPS[b][1],n:'꺼진 등롱 '+(L.filter(Boolean).length+1)+'/3'}; }
    if(q.drop) return {x:q.drop.x,y:q.drop.y,n:'떨어진 불씨'};
    const S=[[A3_BRZ.x,A3_BRZ.y,'불씨 화로']].concat(A3_LAMPS.filter((p,i)=>L[i]).map(p=>[p[0],p[1],'켜진 등롱 (불씨)'])); S.sort((a,b)=>Math.hypot(a[0]-h.x,a[1]-h.y)-Math.hypot(b[0]-h.x,b[1]-h.y)); return {x:S[0][0],y:S[0][1],n:S[0][2]}; },
  draw(k,P,t,A,R,list,vis){ const L=a3Lamps(A), q=R.inc[k], done=A.inc[k]>=2;
    if(vis(A3_BRZ.x,A3_BRZ.y,120)) list.push({y:A3_BRZ.y,f:()=>a3DrawBrazier(A3_BRZ.x,A3_BRZ.y,t,done)});
    A3_LAMPS.forEach((p,i)=>{ if(vis(p[0],p[1],100)) list.push({y:p[1],f:()=>{ a3DrawLPost({x:p[0],y:p[1],s:1.25},t,!!L[i]); if(!L[i]&&awC().ph()==='inc') wPlate(p[0]+10,p[1]-104,'꺼진 등롱 '+(i+1)); }}); });
    if(q&&q.on&&q.carry){ const h=WD.h; list.push({y:h.y+1,f:()=>a3DrawEmber(h.x+14,h.y-58,t,1)}); }
    if(q&&q.on&&q.drop&&vis(q.drop.x,q.drop.y,40)) list.push({y:q.drop.y,f:()=>a3DrawEmber(q.drop.x,q.drop.y-10,t,0.8+0.2*Math.sin(t*8))}); } };
function a3DrawEmber(x,y,t,al){ ctx.save(); ctx.globalAlpha=al; const g=ctx.createRadialGradient(x,y,1,x,y,22); g.addColorStop(0,'rgba(255,240,180,.95)'); g.addColorStop(1,'rgba(255,190,80,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,22,0,6.28); ctx.fill();
  if(!lowfx()) joFlame(x,y+4,0.45,t*2,1); else { ctx.beginPath(); ctx.arc(x,y,6,0,6.28); ctx.fillStyle='#ffd27a'; ctx.fill(); } ctx.restore(); }
function a3DrawBrazier(x,y,t,done){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,4,34,9,0.32); for(const a of[-0.5,0,0.5]){ ctx.save(); ctx.rotate(a); rr(-3,-30,6,32,2); twFill(A3C.woodD,1.4); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-26,-30); ctx.quadraticCurveTo(0,-8,26,-30); ctx.lineTo(22,-36); ctx.lineTo(-22,-36); ctx.closePath(); twFill('#8a8478',2); ctx.restore();
  if(!lowfx()) for(let k=0;k<3;k++) joFlame(x+(k-1)*10,y-40,0.55+0.1*(k%2),t*2+k,1); else { ctx.beginPath(); ctx.arc(x,y-44,9,0,6.28); ctx.fillStyle='#ffc35a'; ctx.fill(); }
  wPlate(x,y-92,done?'불씨 화로 · 등롱이 다 켜졌어요':'불씨 화로'); }
/* ---- 사건 2: 장독대 숨바꼭질 (방울 · 덜컹대는 장독) ---- */
function a3JarXY(P,i){ return [P.x+A3_JARS[i][0],P.y+A3_JARS[i][1]]; }
function a3NewHide(q){ let n=q.cur; while(n===q.cur) n=Math.floor(Math.random()*A3_JARS.length); q.cur=n; q.rat=0; q.bell=1.1; }
AW_IT.jars={
  start(k,P,q,R,A,d){ if(d>=P.r) return false; q.cur=-1; a3NewHide(q); q.pop=null; q.el=null; q.shk=0; q.wrong=0; WD.banner={s:P.n,sub:'방울이 울리면 덜컹대는 장독으로! · 숨은 도깨비를 5번 찾아요',t:0}; sfx.warn&&sfx.warn(); return true; },
  step(k,P,q,dt,R,A,d){ const h=WD.h, N=P.need||5; let f=A.jf|0; if(d>1100){ awIncDrop(k,q,R,A,'장독대에서 너무 멀어졌어요 · 찾은 횟수는 그대로예요'); return; }
    q.shk=Math.max(0,q.shk-dt); q.wrong=Math.max(0,q.wrong-dt);
    if(f<N&&!q.pop){ q.bell-=dt; if(Math.hypot(h.x-P.x,h.y-(P.y+10))<50&&q.bell>0.4&&!q.rat) q.bell=0.05; if(q.bell<=0){ q.bell=2.6; q.shk=1.1; q.rat=1; q.ring=0; sfx.click&&sfx.click(); if(window.__a3Log) window.__a3Log.push(['bell',q.cur]); } }
    if(q.ring!=null){ q.ring+=dt; if(q.ring>1.2) q.ring=null; }
    if(f<N&&!q.pop) for(let i=0;i<A3_JARS.length;i++){ const [jx,jy]=a3JarXY(P,i); if(Math.hypot(h.x-jx,h.y-jy)>46) continue;
      if(i===q.cur){ if(q.rat){ const e=awIncFoe(k,q,'gob',jx,jy+6,{hpM:2.4,rM:1.15}); e.jarG=1; e.boss2='숨바꼭질 도깨비'; q.pop=e; WD.fx.push({k:'poof',x:jx,y:jy-14,t:0}); sfx.coin&&sfx.coin(); jToast('찾았다! 숨바꼭질 도깨비 · 물리쳐요'); if(window.__a3Log) window.__a3Log.push(['found',f+1]); } else if(thrW('a3jr',2)) jToast('방울 소리를 먼저 들어요 · 기둥 방울이 울리면 장독이 덜컹대요'); }
      else if(q.wrong<=0){ q.wrong=1.4; WD.fx.push({k:'poof',x:jx,y:jy-14,t:0}); jToast('빈 장독이에요!'); if(Math.random()<0.6) awIncFoe(k,q,'imp',jx,jy+4,{}); }
      break; }
    if(q.pop&&q.pop.dead){ q.pop=null; f=A.jf=f+1; persist(); jToast('숨바꼭질 '+f+'/'+N+(f<N?' · 다른 장독으로 숨었어요!':'')); if(f<N) a3NewHide(q);
      if(f>=N&&!q.el){ const el=awIncFoe(k,q,'brute',P.x+240,P.y-60,{elite:1,hpM:3.6,rM:1.4,spM:0.85}); el.boss2='장독 지킴이'; q.el=el; jToast('장독 지킴이가 나타났어요!'); sfx.warn&&sfx.warn(); } }
    if(f>=N&&!q.el){ const el=awIncFoe(k,q,'brute',h.x+260,h.y-60,{elite:1,hpM:3.6,rM:1.4,spM:0.85}); el.boss2='장독 지킴이'; q.el=el; }
    if(f<N) a3IncAround(k,q,P,dt,1.5,6,f>2?2:1,460);
    if(f>=N&&q.el&&q.el.dead){ a3Clear(q); awIncDone(k); } },
  obj(k,q,A){ const N=A3_INC.jar.need, f=A.jf|0; if(f>=N) return '장독 지킴이를 물리쳐요'; if(q.pop&&!q.pop.dead) return '숨바꼭질 도깨비를 물리쳐요 · '+f+'/'+N; return '장독대 숨바꼭질 · '+f+'/'+N+' · '+(q.rat?'덜컹대는 장독으로!':'방울 소리를 기다려요'); },
  tgt(k,P,q,A){ if(q.pop&&!q.pop.dead) return {x:q.pop.x,y:q.pop.y,n:'숨바꼭질 도깨비'}; if(q.el&&!q.el.dead) return {x:q.el.x,y:q.el.y,n:'장독 지킴이'}; if((A.jf|0)>=(P.need||5)) return null; if(q.rat){ const [x,y]=a3JarXY(P,q.cur); return {x,y,n:'덜컹대는 장독'}; } return {x:P.x,y:P.y+10,n:'방울 기둥'}; },
  draw(k,P,t,A,R,list,vis){ if(!vis(P.x,P.y,260)) return; const q=R.inc[k], done=A.inc[k]>=2;
    list.push({y:P.y-120,f:()=>{ ctx.save(); ctx.translate(P.x,P.y); ctx.beginPath(); ctx.ellipse(0,-4,240,120,0,0,6.28); ctx.fillStyle='rgba(168,172,160,.35)'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle='rgba(90,100,90,.4)'; ctx.stroke(); ctx.restore(); }});
    for(let i=0;i<A3_JARS.length;i++){ const [jx,jy]=a3JarXY(P,i); list.push({y:jy,f:()=>{ const sh=q&&q.on&&i===q.cur&&q.shk>0&&!q.pop?Math.sin(t*50)*3:0; softShadow(ctx,jx,jy+2,20,6,0.3); a3Jar(jx,jy,1.55,sh); if(q&&q.on&&i===q.cur&&q.shk>0&&!q.pop){ ctx.save(); ctx.strokeStyle='#ffe9a8'; ctx.lineWidth=2.4; for(const sd of[-1,1]){ ctx.beginPath(); ctx.arc(jx+sd*26,jy-24,6,sd>0?-0.8:2.3,sd>0?0.8:3.9); ctx.stroke(); } ctx.restore(); } }}); }
    list.push({y:P.y+10,f:()=>{ const x=P.x, y=P.y+10; softShadow(ctx,x,y+2,12,4,0.3); rr(x-3,y-84,6,86,2); twFill(A3C.woodD,1.4); rr(x-16,y-84,32,5,2); twFill(A3C.woodD,1.3); const sw=q&&q.on&&q.shk>0?Math.sin(t*30)*0.5:0; ctx.save(); ctx.translate(x,y-79); ctx.rotate(sw); ctx.beginPath(); ctx.moveTo(-9,14); ctx.quadraticCurveTo(-9,0,0,0); ctx.quadraticCurveTo(9,0,9,14); ctx.closePath(); twFill('#e0b850',1.6); ctx.beginPath(); ctx.arc(0,16,2.6,0,6.28); twFill('#8a6a30',1); ctx.restore();
      if(q&&q.ring!=null){ ctx.save(); ctx.globalAlpha=1-q.ring/1.2; ctx.strokeStyle='#ffe9a8'; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(x,y-70,20+q.ring*120,(20+q.ring*120)*0.5,0,0,6.28); ctx.stroke(); ctx.restore(); }
      wPlate(x,y-112,done?'장독대 · 숨바꼭질 끝':'방울 기둥 · '+(A.jf|0)+'/5'); }}); } };
/* ---- 사건 3: 홍교 수레 (곁에서 밀기 · 멀어지면 뒤로 끌려가요) ---- */
let _a3CP=null; function a3CartPts(){ if(_a3CP) return _a3CP; const S=awSpl(A3_CART,14), L=[0]; for(let i=1;i<S.length;i++) L.push(L[i-1]+Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1])); return (_a3CP={S,L,T:L[L.length-1]}); }
function a3CartPos(f){ const C=a3CartPts(); f=clamp(f||0,0,C.T); let i=1; while(i<C.L.length-1&&C.L[i]<f) i++; const a=C.S[i-1], b=C.S[i], u=(f-C.L[i-1])/Math.max(1e-6,C.L[i]-C.L[i-1]); return {x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,ang:Math.atan2(b[1]-a[1],b[0]-a[0])}; }
AW_IT.cart={
  start(k,P,q,R,A,d){ const c=a3CartPos(A.cf||0); if(Math.hypot(WD.h.x-c.x,WD.h.y-c.y)>=P.r) return false; q.el=null; WD.banner={s:P.n,sub:'수레 곁에 있으면 앞으로 굴러가요 · 멀어지면 도깨비들이 뒤로 끌어가요',t:0}; sfx.warn&&sfx.warn(); return true; },
  step(k,P,q,dt,R,A,d){ const h=WD.h, C=a3CartPts(); let f=A.cf||0; const c=a3CartPos(f), dh=Math.hypot(h.x-c.x,h.y-c.y); if(dh>1300){ awIncDrop(k,q,R,A,'수레에서 너무 멀어졌어요 · 수레는 그 자리에 있어요'); return; }
    const elA=q.el&&!q.el.dead; q.push=dh<150; q.back=false;
    if(q.push) f+=(elA?16:48)*dt; else if(dh>230&&q.foes.some(e=>!e.dead&&Math.hypot(e.x-c.x,e.y-c.y)<320)){ f-=16*dt; q.back=true; if(thrW('a3cb',3)) jToast('도깨비들이 수레를 뒤로 끌어가요! 곁으로 가요'); }
    A.cf=f=clamp(f,0,C.T); q.pct=f/C.T;
    if(!q.el&&q.pct>=0.5){ const el=awIncFoe(k,q,'brute',c.x+200,c.y-120,{elite:1,hpM:3.4,rM:1.4,spM:0.85}); el.boss2='홍교 수레 노리꾼'; q.el=el; jToast('홍교 수레 노리꾼이 나타났어요! (수레가 느려져요)'); sfx.warn&&sfx.warn(); if(window.__a3Log) window.__a3Log.push(['cartEl']); }
    a3IncAround(k,q,P,dt,1.0,7,q.pct>0.5?2:1,420);
    if(f>=C.T&&!elA){ persist(); a3Clear(q); awIncDone(k); } else if(f>=C.T&&thrW('a3ce',3)) jToast('수레가 다리를 건넜어요 · 노리꾼을 물리쳐요'); },
  obj(k,q,A){ const C=a3CartPts(), p=Math.round(clamp((A.cf||0)/C.T,0,1)*100); return '홍교 수레 밀기 · '+p+'%'+(q.el&&!q.el.dead?' · 노리꾼!':(q.push?'':' · 수레 곁으로!')); },
  tgt(k,P,q,A){ if(q.el&&!q.el.dead&&(A.cf||0)>=a3CartPts().T) return {x:q.el.x,y:q.el.y,n:'홍교 수레 노리꾼'}; const c=a3CartPos(A.cf||0); return {x:c.x,y:c.y,n:'등불 수레'}; },
  ground(k,P,q,t,A){ if(!awOn()||WD.map!=='a3w') return; a3DrawBridges(t); const C=a3CartPts(), on=q&&q.on, done=A.inc[k]>=2; if(done) return;
    ctx.save(); ctx.setLineDash([10,12]); ctx.lineDashOffset=-t*20; ctx.lineWidth=4; ctx.strokeStyle=on?'rgba(255,226,110,.7)':'rgba(255,226,110,.35)'; ctx.beginPath(); C.S.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    const e=C.S[C.S.length-1]; ctx.save(); ctx.translate(e[0],e[1]); rr(-2,-50,4,52,2); twFill(A3C.woodD,1.2); ctx.beginPath(); ctx.moveTo(2,-50); ctx.lineTo(26,-42); ctx.lineTo(2,-34); ctx.closePath(); twFill('#ffe9a8',1.4); ctx.restore(); },
  draw(k,P,t,A,R,list,vis){ const c=a3CartPos(A.cf||0); if(vis(c.x,c.y,120)) list.push({y:c.y,f:()=>{ a3DrawCart(c,t,A.inc[k]>=2); const q=R.inc[k]; if(q&&q.on) wPlate(c.x,c.y-96,q.back?'수레가 끌려가요!':'등불 수레 · '+Math.round((q.pct||0)*100)+'%'); else if(A.inc[k]<2&&awC().ph()==='inc') wPlate(c.x,c.y-96,'멈춘 등불 수레'); }}); } };
function a3DrawCart(c,t,done){ ctx.save(); ctx.translate(c.x,c.y); const fl=Math.cos(c.ang)<0?-1:1; ctx.scale(fl,1); softShadow(ctx,0,6,48,10,0.32);
  rr(-40,-34,80,24,5); twFill(A3C.wood,2); ctx.strokeStyle=A3C.woodD; ctx.lineWidth=1.4; for(const x of[-20,0,20]){ ctx.beginPath(); ctx.moveTo(x,-34); ctx.lineTo(x,-10); ctx.stroke(); }
  rr(40,-26,30,4,2); twFill(A3C.woodD,1.3); for(const x of[-24,24]){ ctx.save(); ctx.translate(x,-8); ctx.rotate(c.x*0.05); ctx.beginPath(); ctx.arc(0,0,12,0,6.28); twFill('#9a7050',1.8); for(let k=0;k<4;k++){ ctx.rotate(0.785); ctx.beginPath(); ctx.moveTo(-11,0); ctx.lineTo(11,0); ctx.strokeStyle=A3C.woodD; ctx.lineWidth=1.6; ctx.stroke(); } ctx.restore(); }
  ctx.restore(); for(const [dx,dy] of[[-26,-48],[-6,-54],[14,-48]]) a3Lantern(c.x+dx*fl,c.y+dy,0.85,done||Math.sin(t*2+dx)>-2,t); }
// 개울 건너는 다리 (홍교 = 무지개 돌다리 · 나머지 길은 넓은 돌판)
let _a3X=null; function a3Cross(){ if(_a3X) return _a3X; const K=awSpl(A3_CREEK,20), out=[]; awRoads('a3w'); for(const r of A3_ROADS){ for(let i=0;i<r.S.length;i+=2){ const p=r.S[i]; for(const c of K){ if(Math.hypot(p[0]-c[0],p[1]-c[1])<22){ if(!out.some(o=>Math.hypot(o.x-p[0],o.y-p[1])<160)){ const q=r.S[Math.min(r.S.length-1,i+2)], b=r.S[Math.max(0,i-2)]; out.push({x:p[0],y:p[1],a:Math.atan2(q[1]-b[1],q[0]-b[0]),hw:r.hw,hong:Math.hypot(p[0]-A3_HONG.x,p[1]-A3_HONG.y)<160}); } break; } } } } return (_a3X=out); }
function a3DrawBridges(t){ for(const b of a3Cross()){ if(Math.abs(b.x-WD.h.x)>W||Math.abs(b.y-WD.h.y)>H) continue; ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(b.a); const L=b.hong?150:110, w=b.hw*2+10;
  if(b.hong){ rr(-L/2,-w/2,L,w,10); twFill('#c8c6b8',2.4); ctx.strokeStyle='rgba(90,90,80,.45)'; ctx.lineWidth=1.4; for(let x=-L/2+14;x<L/2;x+=16){ ctx.beginPath(); ctx.moveTo(x,-w/2+3); ctx.lineTo(x,w/2-3); ctx.stroke(); } for(const sd of[-1,1]){ rr(-L/2,sd*w/2-5,L,10,5); twFill('#a8aca0',1.8); for(let x=-L/2+10;x<L/2;x+=24){ ctx.beginPath(); ctx.arc(x,sd*w/2,4,0,6.28); twFill('#e8e4d4',1.2); } } }
  else { rr(-L/2,-w/2,L,w,6); twFill('#b8b4a2',2); ctx.strokeStyle='rgba(90,90,80,.4)'; ctx.lineWidth=1.2; for(let x=-L/2+22;x<L/2;x+=22){ ctx.beginPath(); ctx.moveTo(x,-w/2+2); ctx.lineTo(x,w/2-2); ctx.stroke(); } }
  ctx.restore(); if(b.hong) wPlate(b.x,b.y-b.hw-30,'홍교 · 무지개 돌다리'); } }
/* ---- 땅 추가 요소: 개울 · 연못 · 논 · 달빛 자리 · 꽃잎 ---- */
const A3_PONDS=[[600,1300,120,60],[2000,1250,150,70],[4300,1300,130,60],[1300,2900,170,70]];
function a3ElsX(put,rnd,A){ const C=AW_CFG.a3w, M=C.M, rd=(x,y)=>awRoadD(x,y,'a3w');
  const K=awSpl(A3_CREEK,30); for(let i=0;i<K.length-1;i++){ const a=K[i], b=K[i+1]; const o={t:'cr',x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,a,b,i}; put(o,80); }
  for(const [x,y,rx,ry] of A3_PONDS) put({t:'pond',x,y,rx,ry,ph:rnd()*6},rx+30);
  for(let i=0;i<Math.round(30*A);i++){ const x=500+rnd()*(M.w-1000), y=2350+rnd()*(M.h-2450); if(rd(x,y)<90) continue; put({t:'pad',x,y,w:110+rnd()*80,h:60+rnd()*40,rot:(rnd()-0.5)*0.2},140); }
  for(let i=0;i<Math.round(40*A);i++){ const o={t:'moon',x:rnd()*M.w,y:rnd()*M.h,rx:60+rnd()*90,ry:26+rnd()*40}; put(o,o.rx+10); }
  for(let i=0;i<Math.round(260*A);i++){ const x=rnd()*M.w, y=rnd()*M.h; put({t:'pet',x,y,r:1.6+rnd()*1.6,a:rnd()*3},5); } }
function a3DrawEls(E,lay){ if(lay==='under'){ for(const o of E) if(o.t==='moon'){ ctx.beginPath(); ctx.ellipse(o.x,o.y,o.rx,o.ry,0,0,6.28); ctx.fillStyle='rgba(225,240,255,.12)'; ctx.fill(); }
    for(const o of E) if(o.t==='pad'){ ctx.save(); ctx.translate(o.x,o.y); ctx.rotate(o.rot); rr(-o.w/2-6,-o.h/2-6,o.w+12,o.h+12,8); ctx.fillStyle='rgba(110,130,90,.55)'; ctx.fill(); rr(-o.w/2,-o.h/2,o.w,o.h,6); ctx.fillStyle='rgba(120,170,170,.55)'; ctx.fill(); ctx.strokeStyle='rgba(120,170,110,.8)'; ctx.lineWidth=2; for(let x=-o.w/2+10;x<o.w/2;x+=14){ ctx.beginPath(); ctx.moveTo(x,-o.h/2+6); ctx.lineTo(x,o.h/2-6); ctx.stroke(); } ctx.restore(); }
    ctx.lineCap='round'; for(const [lw,col] of[[92,'rgba(70,100,90,.55)'],[74,A3C.water],[30,'rgba(159,210,224,.6)']]){ ctx.lineWidth=lw; ctx.strokeStyle=col; for(const o of E) if(o.t==='cr'){ ctx.beginPath(); ctx.moveTo(o.a[0],o.a[1]); ctx.lineTo(o.b[0],o.b[1]); ctx.stroke(); } }
    ctx.strokeStyle='rgba(255,255,255,.45)'; ctx.lineWidth=2; for(const o of E) if(o.t==='cr'&&o.i%2===0){ const mx=o.x+((o.i*37)%30-15), my=o.y; ctx.beginPath(); ctx.moveTo(mx-12,my); ctx.quadraticCurveTo(mx,my-4,mx+12,my); ctx.stroke(); }
    for(const o of E) if(o.t==='pond'){ ctx.beginPath(); ctx.ellipse(o.x,o.y,o.rx+10,o.ry+8,0,0,6.28); ctx.fillStyle='rgba(70,100,90,.55)'; ctx.fill(); ctx.beginPath(); ctx.ellipse(o.x,o.y,o.rx,o.ry,0,0,6.28); ctx.fillStyle=A3C.water; ctx.fill(); ctx.beginPath(); ctx.ellipse(o.x-o.rx*0.3,o.y-o.ry*0.3,o.rx*0.35,o.ry*0.25,0,0,6.28); ctx.fillStyle='rgba(225,245,255,.4)'; ctx.fill();
      for(let k=0;k<5;k++){ const a=o.ph+k*1.3, px=o.x+Math.cos(a)*o.rx*0.6, py=o.y+Math.sin(a)*o.ry*0.55; ctx.beginPath(); ctx.ellipse(px,py,10,5,0,0.4,6.0); ctx.lineTo(px,py); ctx.closePath(); ctx.fillStyle='#6fae7a'; ctx.fill(); if(k%2===0){ ctx.beginPath(); ctx.arc(px+2,py-3,3.2,0,6.28); ctx.fillStyle='#f8d0e0'; ctx.fill(); } } }
    return; }
  for(const o of E) if(o.t==='pet'){ ctx.save(); ctx.translate(o.x,o.y); ctx.rotate(o.a); ctx.beginPath(); ctx.ellipse(0,0,o.r*1.4,o.r*0.8,0,0,6.28); ctx.fillStyle='rgba(248,200,220,.75)'; ctx.fill(); ctx.restore(); } }
function a3MiniBg(sx,sy,mw,mh){ ctx.save(); ctx.lineCap='round'; ctx.lineWidth=Math.max(2,74*sx); ctx.strokeStyle='rgba(95,159,184,.85)'; ctx.beginPath(); A3_CREEK.forEach((p,i)=>i?ctx.lineTo(p[0]*sx,p[1]*sy):ctx.moveTo(p[0]*sx,p[1]*sy)); ctx.stroke();
  ctx.fillStyle='rgba(95,159,184,.85)'; for(const [x,y,rx,ry] of A3_PONDS){ ctx.beginPath(); ctx.ellipse(x*sx,y*sy,rx*sx,ry*sy,0,0,6.28); ctx.fill(); } ctx.fillStyle='rgba(60,100,80,.35)'; for(const [x,y,r] of[[900,600,300],[3400,500,280],[4500,2800,260],[600,2800,260]]){ ctx.beginPath(); ctx.ellipse(x*sx,y*sy,r*sx,r*sy*0.7,0,0,6.28); ctx.fill(); } ctx.restore(); }
/* ---- 3막 무리 그림 (같은 7가지 움직임 · 도깨비 고을 쪽 모습) ---- */
function a3FoeBody(e,t,fl,bob){ const rk=e.rk;
  if(rk==='gob'){ const sk=e.jarG?'#9fc4e8':(e.elite?'#8f86d8':'#7fb8d8'); rr(-8,-18+bob,16,16,6); twFill('#e8c050',1.6); ctx.strokeStyle='#8a6a30'; ctx.lineWidth=1.6; for(const x of[-4,2]){ ctx.beginPath(); ctx.moveTo(x,-17+bob); ctx.lineTo(x+2,-5+bob); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0,-26+bob,10,0,6.28); twFill(sk,1.8); ctx.beginPath(); ctx.moveTo(-3,-35+bob); ctx.lineTo(0,-45+bob); ctx.lineTo(3,-35+bob); ctx.closePath(); twFill('#f4ead0',1.4);
    ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.arc(-3.5,-27+bob,2.6,0,6.28); ctx.arc(4,-27+bob,2.6,0,6.28); ctx.fill(); ctx.fillStyle=TW_INK; ctx.beginPath(); ctx.arc(-3,-27+bob,1.2,0,6.28); ctx.arc(4.5,-27+bob,1.2,0,6.28); ctx.fill(); ctx.fillStyle='#ffb8c8'; ctx.beginPath(); ctx.arc(-7,-23+bob,2,0,6.28); ctx.arc(7,-23+bob,2,0,6.28); ctx.fill();
    ctx.save(); ctx.translate(10,-12+bob); ctx.rotate(0.6+Math.sin(t*10+e.ph)*0.3); ctx.beginPath(); ctx.moveTo(-2,0); ctx.lineTo(-3.5,-14); ctx.quadraticCurveTo(0,-18,3.5,-14); ctx.lineTo(2,0); ctx.closePath(); twFill('#a8784a',1.3); ctx.restore(); return true; }
  if(rk==='imp'){ const g=0.75+0.25*Math.sin(t*8+e.ph); ctx.globalAlpha=0.9; ctx.beginPath(); ctx.moveTo(-9,-6+bob); ctx.quadraticCurveTo(-12,-20+bob,-3,-30+bob); ctx.quadraticCurveTo(0,-22+bob,2,-34+bob); ctx.quadraticCurveTo(12,-22+bob,9,-6+bob); ctx.quadraticCurveTo(0,0+bob,-9,-6+bob); ctx.closePath(); twFill('#bfe6ff',1.6); ctx.globalAlpha=g; ctx.beginPath(); ctx.ellipse(0,-13+bob,5,6,0,0,6.28); ctx.fillStyle='#ffffff'; ctx.fill(); ctx.globalAlpha=1; ctx.fillStyle=TW_INK; ctx.beginPath(); ctx.arc(-3,-15+bob,1.4,0,6.28); ctx.arc(3,-15+bob,1.4,0,6.28); ctx.fill(); return true; }
  if(rk==='brute'){ const sh=e.st==='wind'?Math.sin(t*40)*1.5:0; ctx.translate(sh,0); rr(-15,-46,30,46,12); twFill(e.elite?'#b8a88a':'#a8a294',2.2); ctx.strokeStyle='rgba(80,80,70,.4)'; ctx.lineWidth=1.4; for(const y of[-30,-18]){ ctx.beginPath(); ctx.moveTo(-12,y); ctx.lineTo(12,y+2); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0,-48,18,5,0,0,6.28); twFill('#5a4a40',1.6); rr(-7,-60,14,12,4); twFill('#5a4a40',1.5);
    ctx.fillStyle=e.st==='wind'?'#fff6a8':'#261910'; ctx.beginPath(); ctx.arc(-6,-36,3,0,6.28); ctx.arc(6,-36,3,0,6.28); ctx.fill(); ctx.strokeStyle='#261910'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,-26,5,0.2,2.9); ctx.stroke();
    for(const sd of[-1,1]){ ctx.beginPath(); ctx.ellipse(sd*17,-20,5,9,sd*0.3,0,6.28); twFill('#9a9486',1.6); }
    if(e.elite){ ctx.beginPath(); ctx.moveTo(-9,-62); ctx.lineTo(-6,-70); ctx.lineTo(-2,-64); ctx.lineTo(1,-72); ctx.lineTo(4,-64); ctx.lineTo(8,-70); ctx.lineTo(10,-62); ctx.closePath(); twFill('#ffd24c',1.4); } return true; }
  if(rk==='gun'){ rr(-7,-22+bob,14,20,5); twFill('#b6a0e0',1.6); ctx.beginPath(); ctx.arc(0,-28+bob,8,0,6.28); twFill('#a890e0',1.6); ctx.beginPath(); ctx.moveTo(-6,-34+bob); ctx.lineTo(-8,-42+bob); ctx.lineTo(-2,-35+bob); ctx.closePath(); twFill('#f4ead0',1.2); ctx.beginPath(); ctx.moveTo(6,-34+bob); ctx.lineTo(8,-42+bob); ctx.lineTo(2,-35+bob); ctx.closePath(); twFill('#f4ead0',1.2);
    ctx.fillStyle=TW_INK; ctx.beginPath(); ctx.arc(-3,-29+bob,1.4,0,6.28); ctx.arc(3,-29+bob,1.4,0,6.28); ctx.fill();
    ctx.save(); ctx.translate(10,-18+bob); ctx.rotate(Math.sin(t*6+e.ph)*0.3); ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,12,-1.9,-0.4); ctx.closePath(); twFill('#f4ead0',1.3); ctx.restore();
    if(e.st==='aim'){ ctx.fillStyle='#ffd27a'; ctx.beginPath(); ctx.arc(18,-20,3.6+Math.sin(t*30)*1.2,0,6.28); ctx.fill(); } return true; }
  if(rk==='boom'){ const hop=e.st==='fuse'?Math.abs(Math.sin(t*20))*3:0; ctx.beginPath(); ctx.moveTo(-11,0); ctx.quadraticCurveTo(-16,-14,-10,-24); ctx.lineTo(10,-24); ctx.quadraticCurveTo(16,-14,11,0); ctx.closePath(); twFill(fl?'#fff6a8':A3C.jar,2);
    ctx.fillStyle='rgba(255,230,200,.25)'; ctx.beginPath(); ctx.ellipse(-5,-13,3,7,0,0,6.28); ctx.fill(); ctx.beginPath(); ctx.ellipse(0,-26-hop,11,4,0,0,6.28); twFill(A3C.jarL,1.6);
    ctx.fillStyle='#ffe34c'; ctx.beginPath(); ctx.arc(-4,-17,2,0,6.28); ctx.arc(4,-17,2,0,6.28); ctx.fill(); ctx.fillStyle=TW_INK; ctx.beginPath(); ctx.arc(-4,-17,1,0,6.28); ctx.arc(4,-17,1,0,6.28); ctx.fill(); return true; }
  if(rk==='slime'){ const q=e.sq||0, sw=1+q*0.18, sh=1-q*0.16; ctx.scale(sw,sh); rr(-14,-24,28,24,7); ctx.globalAlpha=0.92; twFill('#e8f0d8',2); ctx.globalAlpha=1; ctx.fillStyle='rgba(255,255,255,.6)'; rr(-10,-21,10,6,3); ctx.fill(); ctx.fillStyle='#261910'; for(const [dx,dy] of[[-6,-6],[7,-8],[2,-4]]){ ctx.beginPath(); ctx.ellipse(dx,dy,1.2,0.7,0.5,0,6.28); ctx.fill(); }
    ctx.fillStyle=TW_INK; ctx.beginPath(); ctx.arc(-4,-13,1.8,0,6.28); ctx.arc(5,-13,1.8,0,6.28); ctx.fill(); return true; }
  if(rk==='sham'){ const f2=Math.sin(t*3+e.ph)*2; ctx.translate(0,f2-2); ctx.beginPath(); ctx.moveTo(-10,0); ctx.lineTo(-7,-24); ctx.lineTo(7,-24); ctx.lineTo(10,0); ctx.closePath(); twFill(e.elite?'#6a7ab8':'#7a8ac8',1.8); ctx.beginPath(); ctx.arc(0,-29,8,0,6.28); twFill('#f29a5a',1.6); ctx.beginPath(); ctx.moveTo(-2,-36); ctx.lineTo(0,-44); ctx.lineTo(2,-36); ctx.closePath(); twFill('#f4ead0',1.2);
    ctx.fillStyle=TW_INK; ctx.beginPath(); ctx.arc(-3,-30,1.3,0,6.28); ctx.arc(3,-30,1.3,0,6.28); ctx.fill(); rr(11,-44,3,44,1.5); twFill(A3C.woodD,1.2); rr(11,-44,12,3,1.5); twFill(A3C.woodD,1); a3Lantern(21,-34,e.elite?0.85:0.65,true,t); return true; }
  return false; }
// 등불 도깨비 대장: 등불이 켜져 있으면 가까운 무리가 빨라져요 (대장을 먼저!)
function a3LampBoost(dt,R){ R.lbT=(R.lbT||0)-dt; if(R.lbT>0) return; R.lbT=0.25; const L=WD.en.filter(e=>!e.dead&&e.elite&&e.rk==='sham'); for(const e of WD.en){ if(e.dead||!e.rk) continue; if(e._sp0==null) e._sp0=e.spd; const on=!e.elite&&L.some(l=>Math.hypot(l.x-e.x,l.y-e.y)<240); e.spd=e._sp0*(on?1.3:1); e.lampB=on; } }
/* ---- 보급 상자: 조선 나무 등롱 상자 ---- */
function a3DrawCrate(c,t){ const fall=c.land?0:Math.max(0,1-c.t/c.fall), y=c.y-fall*420; ctx.save(); if(!c.land){ ctx.globalAlpha=0.5; ctx.beginPath(); ctx.ellipse(c.x,c.y,26*(1-fall*0.6),9*(1-fall*0.6),0,0,6.28); ctx.fillStyle='rgba(20,30,30,.4)'; ctx.fill(); ctx.globalAlpha=1; }
  ctx.translate(c.x,y); softShadow(ctx,0,4,28,8,0.32); const g=c.land?0.55+0.25*Math.sin(t*5):0.3; ctx.save(); ctx.globalAlpha=g; const rg=ctx.createRadialGradient(0,-26,4,0,-26,60); rg.addColorStop(0,'rgba(255,230,150,.9)'); rg.addColorStop(1,'rgba(255,200,90,0)'); ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(0,-26,60,0,6.28); ctx.fill(); ctx.restore();
  rr(-22,-40,44,40,4); twFill(A3C.wood,2.2); rr(-17,-35,34,30,3); twFill('#ffd88a',1.6); ctx.strokeStyle=A3C.woodD; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(0,-35); ctx.lineTo(0,-5); ctx.moveTo(-17,-20); ctx.lineTo(17,-20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-28,-40); ctx.quadraticCurveTo(0,-54,28,-40); ctx.lineTo(24,-46); ctx.quadraticCurveTo(0,-58,-24,-46); ctx.closePath(); twFill(A3C.tile,1.8); rr(-3,-62,6,10,2); twFill('#e0b850',1.2); ctx.restore(); if(c.land) wPlate(c.x,c.y-80,'보급 등롱 상자'); }
/* ---- 새 보급 무기: 도깨비 방망이 (판초 둘레를 빙글빙글 · 방울 소리) ---- */
const A3_BANG_R=104;
function a3BangPos(h,P){ const a=P.ang||0; return {x:h.x+Math.cos(a)*A3_BANG_R,y:h.y-12+Math.sin(a)*A3_BANG_R*0.62,a}; }
AW_PW.bang={n:'도깨비 방망이',col:'#ffd24c',d:'큰 방망이가 빙글빙글 · 방울 소리에 적이 멈칫 · 총도 같이 쏴요',
  fire(dt,h,G,P,R,base){ const D=WD; P.ang=(P.ang||0)+dt*3.6; P.bell=(P.bell==null?1.2:P.bell)-dt; const o=a3BangPos(h,P);
    for(const e of D.en){ if(e.dead||e.under) continue; if(Math.hypot(e.x-o.x,e.y-10-o.y)<(e.r||12)+26&&!((e._bg||0)>R.t)){ e._bg=R.t+0.3; P.hits=(P.hits|0)+1; const dx=e.x-h.x, dy=e.y-h.y, l=Math.hypot(dx,dy)||1; if(!e.boss2&&!e.elite){ e.kb=0.16; e.kbx=dx/l*520; e.kby=dy/l*520; } awHit(e,base*2+10,o.x,o.y,dx,dy); if(!lowfx()&&thrW('a3bg',0.06)) D.fx.push({k:'poof',x:o.x,y:o.y+6,t:0}); if(thrW('a3bs',0.12)) sfx.hit&&sfx.hit(); } }
    if(P.bell<=0){ P.bell=4; P.ring=0; P.stars=[]; for(let i=0;i<10;i++){ const a=i/10*6.28; P.stars.push({a,r:20}); } let n=0; for(const e of D.en){ if(e.dead||e.under) continue; if(Math.hypot(e.x-h.x,(e.y-h.y)*1.2)<270){ e.snare=Math.max(e.snare||0,e.elite||e.boss2?0.4:0.9); n++; awHit(e,base*0.6,e.x,e.y-10,e.x-h.x,e.y-h.y); } } P.bellN=(P.bellN|0)+1; sfx.coin&&sfx.coin(); if(window.__awLog) window.__awLog.push(['bell',n]); }
    if(P.ring!=null){ P.ring+=dt; if(P.ring>0.7) P.ring=null; }
    return false; },
  fx(t,P,h){ const o=a3BangPos(h,P); ctx.save();
    if(P.ring!=null){ const q=P.ring/0.7, r=40+q*240; ctx.globalAlpha=1-q; ctx.lineWidth=6; ctx.strokeStyle='#ffe9a8'; ctx.beginPath(); ctx.ellipse(h.x,h.y-8,r,r*0.62,0,0,6.28); ctx.stroke(); ctx.lineWidth=2.4; ctx.strokeStyle='#ffd24c'; ctx.beginPath(); ctx.ellipse(h.x,h.y-8,r*0.8,r*0.5,0,0,6.28); ctx.stroke();
      if(P.stars) for(const s of P.stars){ const rr2=r*0.9; starPath(ctx,h.x+Math.cos(s.a)*rr2,h.y-8+Math.sin(s.a)*rr2*0.62,6,t*4+s.a); ctx.fillStyle='#fff4a8'; ctx.fill(); } ctx.globalAlpha=1; }
    if(!lowfx()) for(let k=1;k<=3;k++){ const q=a3BangPos(h,{ang:(P.ang||0)-k*0.16}); ctx.globalAlpha=0.18*(4-k)/3; ctx.beginPath(); ctx.arc(q.x,q.y,18-k*3,0,6.28); ctx.fillStyle='#ffe9a8'; ctx.fill(); } ctx.globalAlpha=1;
    ctx.translate(o.x,o.y); ctx.rotate(o.a+Math.PI/2+Math.sin(t*6)*0.2); softShadow(ctx,0,30,18,5,0.25);
    rr(-4,-4,8,30,4); twFill('#8a5a38',1.8); ctx.beginPath(); ctx.moveTo(-6,-2); ctx.quadraticCurveTo(-14,-30,-10,-44); ctx.quadraticCurveTo(0,-54,10,-44); ctx.quadraticCurveTo(14,-30,6,-2); ctx.closePath(); twFill('#c98a50',2.2);
    for(const [dx,dy] of[[-8,-24],[7,-32],[-4,-40],[8,-16],[0,-12]]){ ctx.beginPath(); ctx.arc(dx,dy,3.4,0,6.28); twFill('#f2c070',1.3); }
    ctx.beginPath(); ctx.arc(0,30,5,0,6.28); twFill('#e0b850',1.4); ctx.restore(); } };
/* ---- 방울 결계 · 달빛 사당 · 단서 그림 ---- */
function a3DrawBar(t){ const x=A3_BAR.x, y=A3_BAR.y, op=awBossOpen(); const P=[]; for(let i=-2;i<=2;i++) P.push([x+i*36,y+Math.abs(i)*6]);
  for(const [px,py] of P){ softShadow(ctx,px,py+2,8,3,0.3); rr(px-4,py-46,8,48,2); twFill(A3C.woodD,1.6); }
  ctx.beginPath(); P.forEach(([px,py],i)=>{ const yy=py-40; i?ctx.quadraticCurveTo((px+P[i-1][0])/2,yy+10,px,yy):ctx.moveTo(px,yy); }); ctx.lineWidth=op?2:3; ctx.strokeStyle=op?'rgba(200,180,120,.6)':'#e8d8a0'; ctx.stroke();
  if(!op){ if(!lowfx()){ ctx.save(); ctx.globalAlpha=0.25+0.1*Math.sin(t*4); ctx.beginPath(); ctx.ellipse(x,y-24,100,40,0,0,6.28); ctx.fillStyle='#bfeaff'; ctx.fill(); ctx.restore(); }
    for(let i=0;i<4;i++){ const px=(P[i][0]+P[i+1][0])/2, py=(P[i][1]+P[i+1][1])/2-32, sw=Math.sin(t*4+i)*0.3; ctx.save(); ctx.translate(px,py); ctx.rotate(sw); ctx.beginPath(); ctx.moveTo(-6,10); ctx.quadraticCurveTo(-6,0,0,0); ctx.quadraticCurveTo(6,0,6,10); ctx.closePath(); twFill('#e0b850',1.4); ctx.restore(); }
    ctx.save(); ctx.translate(x,y-78); rr(-62,-12,124,22,5); twFill('#c49a64',2); T('방울 결계 · 단서 3개',0,0,10.5,TW_INK,'center',0); ctx.restore(); } }
function a3DrawShrine(t){ const x=A3_BOSS.x, y=A3_BOSS.y-30, a=a3S(); ctx.save(); ctx.translate(x,y); softShadow(ctx,0,16,130,24,0.34);
  rr(-120,-10,240,24,4); twFill(A3C.stone,2.2); rr(-40,14,80,12,3); twFill(A3C.stoneD,1.8);
  rr(-96,-96,192,88,4); twFill('#e8dcc0',2.2); for(const dx of[-88,-30,30,88]){ rr(dx-6,-98,12,90,2); twFill(A3C.woodD,1.8); } rr(-24,-80,48,72,3); twFill(a.dok?'#ffe6a0':'#6a5a4a',1.8);
  ctx.beginPath(); ctx.moveTo(-142,-86); ctx.quadraticCurveTo(-118,-100,-96,-136); ctx.lineTo(96,-136); ctx.quadraticCurveTo(118,-100,142,-86); ctx.quadraticCurveTo(146,-98,136,-100); ctx.lineTo(-136,-100); ctx.quadraticCurveTo(-146,-98,-142,-86); ctx.closePath(); twFill(A3C.tile,2.4);
  ctx.strokeStyle=A3C.tileL; ctx.lineWidth=2; for(let xx=-84;xx<=84;xx+=14){ ctx.beginPath(); ctx.moveTo(xx,-134); ctx.lineTo(xx*1.4,-102); ctx.stroke(); } rr(-100,-146,200,12,6); twFill(A3C.tileL,2);
  ctx.restore(); for(const dx of[-150,150]) a3DrawLPost({x:x+dx,y:y+20,s:1.2},t,!!a.dok||Math.sin(t*1.3+dx)>-0.2);
  if(a.st>=2&&!a.dok) wPlate(x,y-170,'달빛 사당 · 도깨비 왕 우두둑');
  if(a.dok){ a3DrawDok(x+70,y+90,1.0,{face:-1,sulk:1,bell:1},t); townTag(x+70,y-10,'부루퉁한 우두둑','#ffe9a8'); } }
function a3DrawClueI(i,t){ ctx.save();
  if(i===0){ ctx.rotate(-0.5); ctx.beginPath(); ctx.moveTo(0,18); ctx.quadraticCurveTo(-12,0,-4,-22); ctx.quadraticCurveTo(6,-8,10,8); ctx.closePath(); twFill('#8a96a8',1.8); ctx.strokeStyle='#5a6478'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(1,16); ctx.lineTo(-3,-18); ctx.stroke(); for(let k=0;k<4;k++){ ctx.beginPath(); ctx.moveTo(-1,10-k*7); ctx.lineTo(-8,6-k*7); ctx.stroke(); }
    ctx.beginPath(); for(let k=0;k<8;k++){ const a=k/8*6.28, r=k%2?4:6; ctx.lineTo(Math.cos(a)*r,22+Math.sin(a)*r); } ctx.closePath(); twFill('#c9b070',1.2); }
  else if(i===1){ ctx.beginPath(); ctx.moveTo(-16,8); ctx.quadraticCurveTo(-16,-12,-2,-14); ctx.lineTo(2,-2); ctx.lineTo(-4,4); ctx.lineTo(2,10); ctx.closePath(); twFill('#e0b850',1.8); ctx.save(); ctx.translate(8,4); ctx.rotate(0.2); rr(-6,-12,18,22,2); twFill('#f6efd8',1.4); ctx.strokeStyle='#6a5a4a'; ctx.lineWidth=1.2; for(const y of[-6,-1,4]){ ctx.beginPath(); ctx.moveTo(-3,y); ctx.lineTo(9,y); ctx.stroke(); } ctx.restore(); }
  else { rr(-18,-14,36,28,3); twFill('#f2e6c4',1.8); ctx.strokeStyle='#8a7050'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(-14,8); ctx.quadraticCurveTo(-4,-2,4,2); ctx.quadraticCurveTo(10,4,12,-8); ctx.stroke(); ctx.strokeStyle='#4a7ab0'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(11,-8,5,0,6.28); ctx.stroke(); for(const sd of[-1,1]){ ctx.beginPath(); ctx.ellipse(sd*18,0,3,15,0,0,6.28); twFill('#c9a878',1.2); } }
  ctx.restore(); }
function a3ClueImg(i){ const k='c'+i; if(_a3Img[k]) return _a3Img[k]; const [c,x]=mkCanvas(64,64,2); withCtx(x,()=>{ ctx.save(); ctx.translate(32,32); ctx.beginPath(); ctx.arc(0,0,26,0,6.28); ctx.fillStyle='rgba(255,226,140,.3)'; ctx.fill(); ctx.scale(1.3,1.3); a3DrawClueI(i,0); ctx.restore(); }); return (_a3Img[k]=c.toDataURL()); }
function a3DrawSeal(x,y,s){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.beginPath(); for(let k=0;k<24;k++){ const a=k/24*6.28, r=k%2?26:30; ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r); } ctx.closePath(); twFill('#c9a060',2.2); ctx.beginPath(); ctx.arc(0,0,21,0,6.28); twFill('#e8c880',1.8);
  ctx.strokeStyle='#6a4a2a'; ctx.lineWidth=1.6; for(const [dx,w] of[[-10,10],[2,12]]){ ctx.beginPath(); ctx.moveTo(dx-w/2,4); ctx.lineTo(dx-w/2,-4); ctx.lineTo(dx,-11); ctx.lineTo(dx+w/2,-4); ctx.lineTo(dx+w/2,4); ctx.closePath(); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-15,9); ctx.quadraticCurveTo(0,14,15,9); ctx.stroke(); ctx.beginPath(); ctx.arc(12,-10,3,0,6.28); ctx.stroke(); ctx.restore(); }
function a3SealImg(){ if(_a3Img.seal) return _a3Img.seal; const [c,x]=mkCanvas(80,80,2); withCtx(x,()=>a3DrawSeal(40,40,1.15)); return (_a3Img.seal=c.toDataURL()); }
/* ---- 3막 지역 설정 (paw.js 같은 엔진 · 다른 색 · 소품 · 길 · 사건) ---- */
AW_CFG.a3w={id:'a3w',M:WMAPS.a3w,name:'달빛 솔숲',GATE:A3_GATE,ARR:A3_ARR,BOSS:A3_BOSS,BAR:A3_BAR,ROADS:A3_ROADS,INC:A3_INC,ORDER:A3_ORDER,CLUES:[],TXT:A3_TXT,SIGN:A3_SIGN,ZN:A3_ZN,zone:a3Zone,
  signAt:[[1170,1715,'a3s0'],[1975,2065,'a3s1'],[2370,2010,'a3s2'],[3990,985,'a3s3']],
  keepX:[[A3_BRZ.x,A3_BRZ.y,150],[A3_HONG.x,A3_HONG.y,170],[A3_BOSS.x,A3_BOSS.y+120,230]].concat(A3_LAMPS.map(p=>[p[0],p[1],95]),A3_CART.map(p=>[p[0],p[1],90]),awSpl(A3_CREEK,70).map(p=>[p[0],p[1],62]),A3_PONDS.map(p=>[p[0],p[1],p[2]+30])),
  seed:{obs:1815,deco:18151,el:5515},_CH:new Map(),
  pal:{base:'#6f9a8a',blob:['#5f8a7c','#7fae9a','#668f86','#8cb7a2','#567f74'],blob2:['#86b4a4','#4f7670'],gr:['#5e8c72','#7aa88a','#4f7c66','#8cbc96','#6a9a7a'],grN:0.7,peb:['#4c6660','#c8dcd0','#5a7670'],fl:['#ffe8a8','#fff6d0','#ffd0e6'],flN:0.5,
    rip:['rgba(40,70,70,.3)','rgba(220,240,230,.3)'],ripN:0.2,crk:'rgba(40,60,60,.3)',crkN:0.6,rd:['rgba(40,60,60,.35)','#cfc9b0','#ddd8c2'],rut:'rgba(110,100,80,.3)',grit:'rgba(120,120,100,.45)',bed:['rgba(50,70,60,.35)','#b6b48c','#c6c49e'],
    mini:'#5f8a7c',miniRd:['rgba(40,60,60,.55)','#ece6d0'],miniBed:['rgba(50,70,60,.5)','#d6d4ae']},
  obsK:[[0.3,'mrock'],[0.55,'pineS'],[0.75,'bush3'],[0.9,'bam1'],[1.01,'reed1']],obsR:{mrock:15,pineS:13,bush3:10,bam1:10,reed1:6},obsDr:A3_ODR,obsP:0.3,
  decoG:['pine3','bamb','pine3','blos','ctop','jang','sotd','jars','pine3','bamb','swall','reed','blos','pine3','hut','pav'],bigK:'pine3',bigAlt:'bamb',bigFail:'ctop',edgeK:['reed','ctop','swall','reed','lpost'],nearK:['reed','ctop'],decoDr:A3_DDR,block:['pine3','bamb','hut','pav','mill','blos'],
  decoX(add,rnd){ const M=WMAPS.a3w; for(let x=120;x<M.w;x+=170) add(x+rnd()*60,40+rnd()*50,rnd()<0.7?'pine3':'bamb',{s:1.15+rnd()*0.4}); for(let y=200;y<M.h-200;y+=190) add(M.w-60-rnd()*40,y+rnd()*60,rnd()<0.6?'pine3':'bamb',{s:1.1+rnd()*0.3}); for(let x=120;x<M.w;x+=200) add(x+rnd()*60,M.h-30-rnd()*30,rnd()<0.5?'pine3':'reed',{s:1.1});
    for(const [x,y] of[[2440,1060],[2600,2480],[2380,2620]]) add(x,y,'mill',{s:1.1}); for(const [x,y] of[[520,1640],[880,2420],[1500,2700],[3000,2400],[4500,2000]]) add(x,y,'hut',{s:1.0}); add(2000,1110,'pav',{s:1.05}); add(4300,1180,'pav',{s:1.0});
    for(let x=420;x<1200;x+=190){ add(x,1990-(x-320)*0.33+70,'lpost',{s:1}); } for(const [x,y] of[[3990,830],[4190,650],[4330,560],[4040,770]]) add(x+60,y+20,'lpost',{s:1.1}); },
  elsX:a3ElsX,drawEls:a3DrawEls,miniBg:a3MiniBg,tw:false,music:'joseon',drawCrate:a3DrawCrate,toTown(){ a3EnterHub('wild3'); },
  mix:'a3w',tier0:1,hpM:1.25,eliteN:26,eliteK:['sham','brute','gun','slime'],eliteTxt:'등불 도깨비 대장! 등불 곁 무리가 빨라져요',want0:20,busyK:0.3,lim:{end:6},spGap:0.34,pwOrd:['bang','orb','gat','sg','chain','rkt'],xpSrc:'a3',incCoin:70,incXp:50,
  gateLab:'← 도깨비 고을',townN:'도깨비 고을 문',bossN:'달빛 사당 · 도깨비 왕',barTxt:'방울 결계 · 사건 단서 3개를 모으면 풀려요',respSub:'고을 문 앞 · 사건 진행은 그대로예요',giftTxt:'등롱 거리 상자: ',
  allTxt:'단서 3개가 모였어요! 째깍에게 속은 건 도깨비 왕 우두둑 · 북동쪽 달빛 사당이에요.',
  cardImg(k){ return a3ClueImg(A3_CLUEI[k]); },
  root(){ return a3S(); }, stLog(){ return a3S().st; },
  ph(){ const a=a3S(); return a.st>=3?'end':(a.st===2?'boss':'inc'); },
  bossOpen(){ return a3S().st>=2; }, bossDone(){ return !!a3S().dok; },
  arena(){ a3Arena(); },
  pre(dt,R,A,ph){ a3LampBoost(dt,R); if(R.fly){ for(const f of R.fly) f.t+=dt; R.fly=R.fly.filter(f=>f.t<f.d); } },
  tgt(ph,A,R){ if(ph==='boss') return {x:A3_BOSS.x,y:A3_BOSS.y+60,n:'달빛 사당 · 우두둑'}; if(ph==='end') return {x:A3_GATE.x,y:A3_GATE.y,n:'도깨비 고을 문'}; },
  obj(ph,A,R){ if(ph==='boss') return '방울 결계가 풀렸어요 · 달빛 사당으로!'; if(ph==='end') return '3막 해결! · 도깨비 고을로 돌아가요'; },
  enterBanner(ph){ return ph==='end'?{s:'달빛 솔숲',sub:'사건 해결 · 고을 등불이 돌아왔어요',t:0}:(ph==='boss'?{s:'달빛 솔숲',sub:'방울 결계가 풀렸어요 · 북동쪽 달빛 사당',t:0}:{s:'달빛 솔숲 · 3막',sub:'사건 3곳을 풀어 단서를 모아요 · 길은 여러 갈래',t:0}); },
  onInc(k){ if(k==='lamp') awGunGift(a3S()); if(window.__a3Log) window.__a3Log.push(['inc',k]); },
  onAll(){ a3Set(2); const D=WD; if(D){ D.banner={s:'방울 결계가 풀렸어요!',sub:'단서 3개 · 북동쪽 달빛 사당으로',t:0}; for(let i=0;i<8;i++) D.fx.push({k:'poof',x:A3_BAR.x+rand(-60,60),y:A3_BAR.y+rand(-30,30),t:0}); } jToast('노란 화살표: 달빛 사당 · 도깨비 왕 우두둑'); },
  drawBar(t){ a3DrawBar(t); }, drawHide(t){ a3DrawShrine(t); },
  miniX(ic,ph,A){ if(ph==='inc') ic(A3_BAR.x,A3_BAR.y,'#ffe9a8','×'); },
  list(list,t,vis,A,R,ph){ if(R.fly) for(const f of R.fly){ const q=clamp(f.t/f.d,0,1), x=lerp(f.x,f.x-900,q), y=f.y-Math.sin(q*Math.PI)*260-q*200; if(vis(x,y,60)) list.push({y:y+400,f:()=>a3Lantern(x,y,1.1,true,t)}); } } };
/* ---- 도깨비 왕 우두둑 그림 (통통한 주황빛 몸 · 작은 뿔 둘 · 분홍 볼 · 큰 나무 방망이 · 허리 놋쇠 방울 · 볼을 부풀린 부루퉁한 얼굴) ---- */
function a3DrawDok(x,y,sc,o,t){ o=o||{}; const f=o.face||1, sq=o.crouch||0, ph2=o.ph>1, b=Math.sin(t*3)*1.2*(o.sulk?0.3:1); ctx.save(); ctx.translate(x,y); ctx.scale(sc*f,sc*(1-sq*0.08));
  softShadow(ctx,0,2,36,9,0.34);
  if(o.sulk){ for(const sd of[-1,1]){ ctx.beginPath(); ctx.ellipse(sd*16,-4,12,7,0,0,6.28); twFill('#f29a4a',2); } }
  else for(const sd of[-1,1]){ rr(sd*12-6,-14,12,15,5); twFill('#e88a3e',2); }
  const by=o.sulk?8:0; ctx.translate(0,by);
  rr(-22,-28,44,16,7); twFill('#ffd060',2); ctx.strokeStyle='#8a6030'; ctx.lineWidth=2.2; for(const dx of[-12,0,12]){ ctx.beginPath(); ctx.moveTo(dx-3,-27); ctx.lineTo(dx+3,-13); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0,-42+b,28,24,0,0,6.28); twFill(ph2?'#f5884a':'#f29a4a',2.4); ctx.beginPath(); ctx.ellipse(0,-38+b,17,15,0,0,6.28); ctx.fillStyle='#ffc68a'; ctx.fill();
  // 허리 방울 (잃어버린 방울 · 되찾으면 반짝)
  ctx.save(); ctx.translate(16,-22); if(o.bell){ ctx.beginPath(); ctx.moveTo(-6,8); ctx.quadraticCurveTo(-6,-2,0,-3); ctx.quadraticCurveTo(6,-2,6,8); ctx.closePath(); twFill('#f0c850',1.6); ctx.beginPath(); ctx.arc(0,9,2,0,6.28); twFill('#8a6a30',1); } else { ctx.strokeStyle='#8a6a30'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(0,-3); ctx.lineTo(0,6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-4,6); ctx.lineTo(2,4); ctx.lineTo(4,9); ctx.closePath(); twFill('#c9a04a',1.2); } ctx.restore();
  // 왼팔
  ctx.beginPath(); ctx.ellipse(-27,-40+b,7,12,0.5,0,6.28); twFill('#f29a4a',2);
  // 머리
  const hy=-74+b; ctx.beginPath(); ctx.arc(0,hy,22,0,6.28); twFill(ph2?'#f5884a':'#f29a4a',2.4);
  for(const sd of[-1,1]){ ctx.beginPath(); ctx.moveTo(sd*8,hy-18); ctx.lineTo(sd*12,hy-32); ctx.lineTo(sd*16,hy-15); ctx.closePath(); twFill('#f6ecd0',1.6); }
  ctx.beginPath(); ctx.moveTo(-6,hy-21); ctx.quadraticCurveTo(0,hy-30,6,hy-21); ctx.closePath(); twFill('#5a3a2a',1.4);
  ctx.fillStyle='#ffb0c0'; ctx.beginPath(); ctx.ellipse(-14,hy+6,6,4.5,0,0,6.28); ctx.ellipse(14,hy+6,6,4.5,0,0,6.28); ctx.fill();
  for(const sd of[-1,1]){ ctx.beginPath(); ctx.ellipse(sd*8,hy-2,5,o.sulk?2.4:5.4,0,0,6.28); twFill('#ffffff',1.4); ctx.beginPath(); ctx.arc(sd*8+1.5,hy-1,2.4,0,6.28); ctx.fillStyle=TW_INK; ctx.fill(); ctx.strokeStyle=TW_INK; ctx.lineWidth=2.6; ctx.beginPath(); ctx.moveTo(sd*3,hy-9+(ph2?-1:0)); ctx.lineTo(sd*13,hy-12+(ph2?2:0)); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0,hy+11,4.5,3.4,0,0,6.28); twFill('#d86a5a',1.6); ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.moveTo(-5,hy+8); ctx.lineTo(-3,hy+5); ctx.lineTo(-1,hy+8); ctx.fill();
  if(o.sulk&&!lowfx()){ ctx.fillStyle='rgba(160,200,255,.8)'; ctx.beginPath(); ctx.ellipse(-12,hy+12+Math.sin(t*2)*2,1.8,3,0,0,6.28); ctx.fill(); }
  // 오른팔 + 큰 나무 방망이
  ctx.save(); ctx.translate(24,-48+b); const ca=o.club!=null?o.club:(o.sulk?1.9:-0.5+Math.sin(t*2)*0.1); ctx.rotate(ca);
  ctx.beginPath(); ctx.ellipse(0,0,7,11,0,0,6.28); twFill('#f29a4a',2); rr(-4,-8,8,22,3); twFill('#8a5a38',1.8);
  ctx.beginPath(); ctx.moveTo(-6,-6); ctx.quadraticCurveTo(-15,-34,-10,-54); ctx.quadraticCurveTo(0,-64,10,-54); ctx.quadraticCurveTo(15,-34,6,-6); ctx.closePath(); twFill('#c98a50',2.2);
  for(const [dx,dy] of[[-8,-28],[7,-38],[-3,-48],[8,-20],[0,-16],[-9,-42]]){ ctx.beginPath(); ctx.arc(dx,dy,3.6,0,6.28); twFill('#f2c070',1.3); } ctx.restore();
  ctx.restore(); }
/* ---- 3막 보스: 도깨비 왕 우두둑 (넓은 보스 아레나 · pboss.js TB_K) ----
   패턴: 방망이 내려찍기(파란 원이 1.1초 차오르면 쾅 · 2단계 두 번) · 방울 소리 고리(퍼지는 고리 빈틈으로 · 2단계 세 겹 엇갈림)
        · 도깨비불 삼각(불 셋 · 파란 삼각 예고 → 선을 따라 불 · 2단계 삼각이 돌아요) · 방망이 회전(둥근 예고 → 부채꼴 휩쓸기 · 2단계 한 바퀴 반)
   50% 아래 2단계: 등롱이 꺼지고 달빛 자리 · 바닥 도깨비불 · 더 빨라요 */
function tbDokSay(s,d){ if(TB) TB.say={s,t:0,d:d||2.6}; }
function tbDokS(b){ return 2.0*tbBK(b.y); }
function tbDokHurtAt(x,y,r){ const h=TB.h, dx=(h.x-x)/tbPS(y), dy=(h.y-y)/0.55; if(Math.hypot(dx,dy)<r+10){ tbHurt(1); return true; } return false; }
function tbDokBurst(x,y,r,col){ const n=lowfx()?4:9; for(let i=0;i<n;i++){ const a=i/n*6.28; tbFx({k:'smoke',x:x+Math.cos(a)*r*0.5,y:y+Math.sin(a)*r*0.22,vx:Math.cos(a)*60,vy:-40-Math.random()*60,t:0,life:0.6,r:8,grow:16,col:i%2?(col||'#ffe9a8'):'#f4ead8'}); } TB.decal.push({x,y,r:r*0.8,t:0,col:'#7a7460'}); TB.shake=Math.max(TB.shake,6); sfx.boom&&sfx.boom(); }
function tbSegD(px,py,ax,ay,bx,by){ const vx=bx-ax, vy=by-ay, L=vx*vx+vy*vy||1, u=clamp(((px-ax)*vx+(py-ay)*vy)/L,0,1); return Math.hypot(px-(ax+vx*u),py-(ay+vy*u)); }
function tbTriPts(m){ const a=m.a0+(m.rot||0)*m.t, P=[]; for(let k=0;k<3;k++){ const q=a+k*2.094; P.push([m.cx+Math.cos(q)*m.rad,m.cy+Math.sin(q)*m.rad*0.55]); } return P; }
TB_K.dok={opts:['slam','ring','tri','spin'],noSmoke:1,
  ph2:{s:'2단계! 등롱이 모두 꺼졌어요',sub:'달빛 자리 · 바닥 도깨비불 · 우두둑이 빨라져요',t:0},ph2Say:'내 방울! 내 방울 어디 있냐고오!',
  init(D){ const M={crate:'lpost',crate2:'ctop',cactus:'jang',rock:'jars'}; for(const p of D.props) p.k=M[p.k]||p.k; D.dk={rings:[],sweep:null,fl:null}; },
  core(b){ const S=tbDokS(b); return {x:b.x,y:b.y-46*S,r:40*tbBK(b.y)}; },
  pat(name){ const D=TB, b=D.b, h=D.h, p2=b.ph>1;
    if(name==='slam'){ const tele=p2?0.85:1.1; b.st='volley'; b.stT=tele+(p2?0.9:0)+0.6; tbMark({kind:'slam',x:clamp(h.x,30,W-30),y:clamp(h.y,TB_FY+26,H-16),r:84,d:tele,n:p2?2:1}); tbDokSay(p2?'쿵! 쿵!':'방망이 내려간다!',1.5); sfx.warn&&sfx.warn(); return true; }
    if(name==='ring'){ const tele=p2?0.7:0.9, n=p2?3:1; b.st='volley'; b.stT=tele+n*0.6+1.4; tbMark({kind:'bell',x:b.x,y:b.y,r:70,d:tele,n}); tbDokSay('딸랑딸랑! 방울 소리다!',1.6); sfx.warn&&sfx.warn(); return true; }
    if(name==='tri'){ const tele=p2?1.05:1.25; b.st='volley'; b.stT=tele+0.8; tbMark({kind:'tri',x:h.x,y:h.y,cx:clamp(h.x,170,W-170),cy:clamp(h.y,TB_FY+90,H-60),rad:p2?190:160,a0:rand(0,6.28),rot:p2?1.3:0,d:tele}); tbDokSay('도깨비불아, 세모로 서라!',1.6); sfx.warn&&sfx.warn(); return true; }
    if(name==='spin'){ const tele=p2?0.85:1.05, dir=Math.random()<0.5?-1:1; b.st='spinT'; b.stT=9; tbMark({kind:'fan',x:b.x,y:b.y,r:250,d:tele,dir}); tbDokSay(p2?'빙글빙글 한 바퀴 반!':'방망이 휘휘!',1.5); sfx.warn&&sfx.warn(); return true; }
    return false; },
  resolve(m){ const D=TB, b=D.b, h=D.h;
    if(m.kind==='slam'){ b.swT=0.45; tbDokBurst(m.x,m.y,m.r); tbDokHurtAt(m.x,m.y,m.r); tbLog(['hit','slam']); if(m.n>1) tbMark({kind:'slam',x:clamp(h.x,30,W-30),y:clamp(h.y,TB_FY+26,H-16),r:84,d:0.75,n:m.n-1}); return true; }
    if(m.kind==='bell'){ const g0=rand(0,6.28), p2=b.ph>1; for(let k=0;k<m.n;k++) D.dk.rings.push({x:b.x,y:b.y,r:40,w:k*0.6,spd:p2?250:210,max:Math.max(W,H)*0.9,gap:g0+k*Math.PI,gw:p2?0.9:1.05,hit:false}); tbLog(['ring',m.n]); sfx.coin&&sfx.coin(); return true; }
    if(m.kind==='tri'){ const P=tbTriPts(m); let hit=false; for(let k=0;k<3;k++){ const a=P[k], c=P[(k+1)%3]; if(tbSegD(h.x,h.y,a[0],a[1],c[0],c[1])<24) hit=true; } if(hit) tbHurt(1); D.dk.fl={P,t:0}; TB.shake=Math.max(TB.shake,5); sfx.boom&&sfx.boom(); tbLog(['hit','tri']); return true; }
    if(m.kind==='fan'){ const p2=b.ph>1, a0=Math.atan2((h.y-b.y)/0.5,h.x-b.x)-m.dir*1.3; D.dk.sweep={x:b.x,y:b.y,r:m.r,a:a0,a0,dir:m.dir,turn:p2?1.5:1,t:0,d:p2?1.9:1.35,cd:0}; b.st='spin'; sfx.dry&&sfx.dry(); tbLog(['spin',p2?1.5:1]); return true; }
    return false; },
  step(dt,b,h,sp){ const D=TB, K=D.dk; b.swT=Math.max(0,(b.swT||0)-dt);
    for(const R of K.rings){ if(R.w>0){ R.w-=dt; continue; } R.r+=R.spd*dt*sp; const dx=(h.x-R.x), dy=(h.y-R.y)/0.45, d=Math.hypot(dx,dy), an=Math.atan2(dy,dx); if(!R.hit&&Math.abs(d-R.r)<16&&Math.abs(angDiff(an,R.gap))>R.gw/2){ if(tbHurt(1)) R.hit=true; } }
    K.rings=K.rings.filter(R=>R.r<R.max); if(K.fl){ K.fl.t+=dt; if(K.fl.t>0.6) K.fl=null; }
    if(b.st==='spinT'){ b.crouch=Math.max(b.crouch,0.6); return true; }
    if(b.st==='spin'&&K.sweep){ const S=K.sweep; S.t+=dt*sp; const f=clamp(S.t/S.d,0,1); S.a=S.a0+S.dir*S.turn*6.283*f; b.club=S.a; S.cd-=dt;
      const dx=h.x-S.x, dy=(h.y-S.y)/0.5, d=Math.hypot(dx,dy), an=Math.atan2(dy,dx); if(d<S.r*tbPS(S.y)&&d>30&&Math.abs(angDiff(an,S.a))<0.42&&S.cd<=0){ if(tbHurt(1)) S.cd=0.6; }
      if(!lowfx()&&Math.random()<dt*30){ tbFx({k:'smoke',x:S.x+Math.cos(S.a)*S.r*0.8,y:S.y+Math.sin(S.a)*S.r*0.4,vx:0,vy:-30,t:0,life:0.4,r:6,grow:10,col:'#ffe9a8'}); }
      if(f>=1){ K.sweep=null; b.club=null; b.st='idle'; b.stT=b.ph>1?0.8:1.2; } return true; }
    return false; },
  warn(){ const b=TB.b; return b.st==='spinT'; },
  draw(b,t){ tbDrawDok(b,t); }, bg(sp){ tbBgDok(sp); }, prop(p){ return tbDokProp(p); }, vent(v,t){ tbDokVent(v,t); return true; },
  mark(m,p,s){ return tbDokMark(m,p,s); } };
function tbDrawDok(b,t){ const D=TB, h=D.h, s=tbBK(b.y), S=tbDokS(b), dn=b.st==='down'?clamp(b.boomT/1.8,0,1):0, K=D.dk||{};
  // 방울 고리 (바닥) · 도깨비불 선 · 휩쓸기 부채꼴
  for(const R of K.rings||[]){ if(R.w>0) continue; ctx.save(); const ry=R.r*0.45, g1=R.gap+R.gw/2, g2=R.gap-R.gw/2+6.283; ctx.beginPath(); ctx.ellipse(R.x,R.y,R.r,ry,0,g1,g2); ctx.lineWidth=12; ctx.strokeStyle='rgba(59,42,42,.35)'; ctx.stroke(); ctx.lineWidth=7; ctx.strokeStyle='#ffd24c'; ctx.stroke(); ctx.lineWidth=2.4; ctx.strokeStyle='#fff6c8'; ctx.stroke();
    if(!lowfx()) for(let k=0;k<10;k++){ const a=g1+(g2-g1)*(k+0.5)/10; starPath(ctx,R.x+Math.cos(a)*R.r,R.y+Math.sin(a)*ry,4,t*5+k); ctx.fillStyle='#fff4a8'; ctx.fill(); } ctx.restore(); }
  if(K.fl){ const P=K.fl.P, al=1-K.fl.t/0.6; ctx.save(); ctx.globalAlpha=al; ctx.lineCap='round'; for(const [lw,col] of[[16,'rgba(143,220,255,.5)'],[7,'#e6fbff']]){ ctx.beginPath(); P.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.lineWidth=lw; ctx.strokeStyle=col; ctx.stroke(); } ctx.restore(); }
  if(K.sweep){ const Q=K.sweep, r=Q.r*tbPS(Q.y); ctx.save(); ctx.translate(Q.x,Q.y); ctx.scale(1,0.5); ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,r,Q.a-0.42,Q.a+0.42); ctx.closePath(); ctx.fillStyle='rgba(255,226,110,.42)'; ctx.fill(); ctx.lineWidth=4; ctx.strokeStyle='#ffd24c'; ctx.stroke(); ctx.restore(); }
  softShadow(ctx,b.x,b.y+4,80*s,20*s,0.36);
  if(b.ph>1&&!lowfx()){ ctx.save(); ctx.globalAlpha=0.22+0.1*Math.sin(t*5); ctx.beginPath(); ctx.ellipse(b.x,b.y,110*s,30*s,0,0,6.28); ctx.fillStyle='#bfe0ff'; ctx.fill(); ctx.restore(); }
  const club=b.club!=null?b.club+Math.PI/2:(b.swT>0?1.6-b.swT*2:(b.st==='spinT'?-1.4:null));
  ctx.save(); if(dn) ctx.globalAlpha=1-dn*0.3; a3DrawDok(b.x,b.y+b.crouch*4*S,S,{face:h.x<b.x?-1:1,ph:b.ph,crouch:b.crouch,club,sulk:b.st==='down'&&dn>0.6},t); ctx.restore();
  if(b.hit>0){ const c=tbCore(b); ctx.save(); ctx.globalAlpha=0.4; ctx.beginPath(); ctx.ellipse(c.x,c.y,c.r*1.2,c.r,0,0,6.28); ctx.fillStyle='#ffffff'; ctx.fill(); ctx.restore(); }
  if(TB.say&&TB.say.t<TB.say.d){ const c=tbCore(b); ctx.save(); ctx.font='800 12px '+FONT; const w=Math.min(W-40,ctx.measureText(TB.say.s).width+26), x=clamp(c.x+c.r+w/2+20,w/2+10,W-w/2-10), y=Math.max(76,c.y-c.r-50); rr(x-w/2,y-15,w,30,12); ctx.fillStyle='#fff6e6'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); T(TB.say.s,x,y,12,INK,'center',0); ctx.restore(); } }
function tbDokMark(m,p,s){ const t=gT;
  if(m.kind==='slam'){ tbRing(m.x,m.y,m.r*s,p,'#8fdcff'); ctx.save(); ctx.beginPath(); ctx.ellipse(m.x,m.y,m.r*s*p,m.r*s*p*0.45,0,0,6.28); ctx.fillStyle='rgba(143,220,255,.28)'; ctx.fill(); ctx.restore(); if(p>0.55){ const q=(p-0.55)/0.45; ctx.save(); ctx.globalAlpha=0.35+q*0.4; ctx.beginPath(); ctx.ellipse(m.x,m.y,30*s,12*s,0,0,6.28); ctx.fillStyle='rgba(40,30,30,.5)'; ctx.fill(); ctx.restore(); } return true; }
  if(m.kind==='bell'){ tbRing(m.x,m.y,m.r*s*(0.6+0.4*p),p,'#8fdcff',[8,8]); return true; }
  if(m.kind==='tri'){ const P=tbTriPts(m); ctx.save(); ctx.beginPath(); P.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])); ctx.closePath(); ctx.lineWidth=18; ctx.strokeStyle='rgba(143,220,255,'+(0.12+0.25*p)+')'; ctx.stroke(); ctx.setLineDash([14,9]); ctx.lineDashOffset=-t*40; ctx.lineWidth=3.6; ctx.strokeStyle='#8fdcff'; ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    for(const q of P){ if(!lowfx()) joFlame(q[0],q[1]-8,0.55,t*3+q[0],1); else { ctx.beginPath(); ctx.arc(q[0],q[1]-10,8,0,6.28); ctx.fillStyle='#bfeaff'; ctx.fill(); } } return true; }
  if(m.kind==='fan'){ const r=m.r*s; ctx.save(); ctx.translate(m.x,m.y); ctx.scale(1,0.5); ctx.beginPath(); ctx.arc(0,0,r,0,6.28); ctx.fillStyle='rgba(143,220,255,'+(0.08+0.18*p)+')'; ctx.fill(); ctx.setLineDash([16,10]); ctx.lineDashOffset=-t*40*m.dir; ctx.lineWidth=4; ctx.strokeStyle='#8fdcff'; ctx.stroke(); ctx.setLineDash([]);
    for(let k=0;k<3;k++){ const a=t*2*m.dir+k*2.094; ctx.save(); ctx.rotate(a); ctx.translate(r*0.85,0); ctx.rotate(m.dir>0?Math.PI/2:-Math.PI/2); ctx.beginPath(); ctx.moveTo(10,0); ctx.lineTo(-8,-9); ctx.lineTo(-8,9); ctx.closePath(); ctx.fillStyle='rgba(230,251,255,.85)'; ctx.fill(); ctx.restore(); } ctx.restore(); return true; }
  return false; }
function tbDokProp(p){ const s=tbPS(p.y)*(p.sm?0.8:1), lit=!(TB&&TB.b&&TB.b.ph>1);
  if(p.k==='lpost'){ if(!lit){ ctx.save(); ctx.globalAlpha=0.5; ctx.beginPath(); ctx.ellipse(p.x,p.y+4,46*s,16*s,0,0,6.28); ctx.fillStyle='rgba(220,240,255,.5)'; ctx.fill(); ctx.restore(); } a3DrawLPost({x:p.x,y:p.y,s:s*1.4},gT,lit); return true; }
  if(p.k==='ctop'){ a3DrawCairn({x:p.x,y:p.y,s:s*1.3}); return true; }
  if(p.k==='jang'){ a3DrawJang({x:p.x,y:p.y,s:s*1.2}); return true; }
  if(p.k==='jars'){ a3DrawJars({x:p.x,y:p.y,s:s*1.1,f:p.x>W/2?-1:1}); return true; }
  return false; }
function tbDokVent(v,t){ const s=tbPS(v.y); if(v.st==='hide') return; ctx.save(); ctx.translate(v.x,v.y); ctx.scale(s,s); softShadow(ctx,0,2,20,6,0.3);
  ctx.beginPath(); ctx.ellipse(0,-4,16,7,0,0,6.28); twFill(A3C.stoneD,2.2); ctx.beginPath(); ctx.ellipse(0,-6,10,4,0,0,6.28); twFill('#3a4448',1.6);
  if(v.st==='blow'){ for(let k=0;k<3;k++) joFlame((k-1)*7,-12-k%2*6,0.8+0.25*Math.sin(t*12+k),t*3+k,1); ctx.globalAlpha=0.35; ctx.beginPath(); ctx.ellipse(0,-46,18,40,0,0,6.28); ctx.fillStyle='#bfeaff'; ctx.fill(); }
  else if(!lowfx()) joFlame(0,-12,0.28,t*2+v.x,0.6);
  ctx.restore(); if(v.st==='tele') tbRing(v.x,v.y,34*s,clamp(v.t/0.85,0,1),'#8fdcff'); }
function tbBgDok(sp){ const FY=TB_FY;
  let g=ctx.createLinearGradient(0,0,0,FY); g.addColorStop(0,'#2a3462'); g.addColorStop(0.55,'#3f5c86'); g.addColorStop(1,'#7da0a8'); ctx.fillStyle=g; ctx.fillRect(0,0,W,FY+6);
  for(let i=0;i<50;i++){ ctx.beginPath(); ctx.arc(sp()*W,sp()*FY*0.6,0.8+sp()*1.4,0,6.28); ctx.fillStyle='rgba(255,250,230,.85)'; ctx.fill(); }
  const mx=W*0.8; const moon=ctx.createRadialGradient(mx,46,4,mx,46,120); moon.addColorStop(0,'rgba(255,250,225,.98)'); moon.addColorStop(0.18,'rgba(250,240,200,.8)'); moon.addColorStop(1,'rgba(220,230,255,0)'); ctx.fillStyle=moon; ctx.fillRect(0,0,W,FY); ctx.beginPath(); ctx.arc(mx,46,22,0,6.28); ctx.fillStyle='#fff8dc'; ctx.fill();
  const ridge=(base,amp,col,seed)=>{ ctx.beginPath(); ctx.moveTo(-20,FY+10); for(let x=-20;x<=W+30;x+=30) ctx.lineTo(x,base-amp*(0.5+0.5*Math.sin(x*0.007+seed))-amp*0.3*Math.sin(x*0.023+seed*2)); ctx.lineTo(W+30,FY+10); ctx.closePath(); ctx.fillStyle=col; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); };
  ridge(120,40,'#3a5a6a',1); ridge(150,34,'#2f4f58',2);
  for(let i=0;i<16;i++){ const x=sp()*W, y=FY-10-sp()*30; ctx.save(); ctx.translate(x,y); ctx.scale(0.8,0.8); ctx.beginPath(); ctx.moveTo(-18,0); ctx.lineTo(0,-46); ctx.lineTo(18,0); ctx.closePath(); ctx.fillStyle='#2a4a44'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore(); }
  // 가운데 뒤: 달빛 사당
  const fx=W*0.5, fy=FY-2; ctx.save(); ctx.translate(fx,fy); rr(-90,-60,180,60,3); ctx.fillStyle='#e8dcc0'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); for(const dx of[-80,-26,26,80]){ rr(dx-5,-62,10,62,2); ctx.fillStyle=A3C.woodD; ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-130,-52); ctx.quadraticCurveTo(-108,-64,-88,-96); ctx.lineTo(88,-96); ctx.quadraticCurveTo(108,-64,130,-52); ctx.lineTo(120,-62); ctx.lineTo(-120,-62); ctx.closePath(); ctx.fillStyle=A3C.tile; ctx.fill(); ctx.stroke(); rr(-92,-106,184,10,5); ctx.fillStyle=A3C.tileL; ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle='rgba(20,30,40,.25)'; ctx.fillRect(0,FY-6,W,12);
  g=ctx.createLinearGradient(0,FY,0,H); g.addColorStop(0,'#9a9c8a'); g.addColorStop(0.4,'#b4b29c'); g.addColorStop(1,'#a4a28c'); ctx.fillStyle=g; ctx.fillRect(0,FY+4,W,H-FY);
  ctx.save(); ctx.beginPath(); ctx.rect(0,FY+4,W,H); ctx.clip();
  ctx.strokeStyle='rgba(80,80,70,.22)'; ctx.lineWidth=1.4; for(let i=-12;i<=12;i++){ ctx.beginPath(); ctx.moveTo(W/2+i*40,FY+4); ctx.lineTo(W/2+i*150,H+10); ctx.stroke(); }
  for(let k=1;k<8;k++){ const yy=FY+4+Math.pow(k/8,1.6)*(H-FY); ctx.beginPath(); ctx.moveTo(0,yy); ctx.lineTo(W,yy); ctx.strokeStyle='rgba(80,80,70,.16)'; ctx.stroke(); }
  for(let i=0;i<10;i++){ const xx=sp()*W, yy=FY+30+sp()*(H-FY-40), s=tbPS(yy); ctx.beginPath(); ctx.ellipse(xx,yy,(40+sp()*50)*s,(12+sp()*10)*s,0,0,6.28); ctx.fillStyle='rgba(230,240,255,.16)'; ctx.fill(); }
  for(let i=0;i<120;i++){ const xx=sp()*W, yy=FY+12+sp()*(H-FY-12), s=tbPS(yy); ctx.beginPath(); ctx.ellipse(xx,yy,(1.6+sp()*2.4)*s,(1+sp()*1.4)*s,0,0,6.28); ctx.fillStyle=sp()<0.5?'#8a8a78':'#e0dcc8'; ctx.fill(); }
  ctx.restore();
  for(let xx=-10;xx<W+20;xx+=46+sp()*30){ const r=10+sp()*12; ctx.beginPath(); ctx.ellipse(xx,H+2,r*1.6,r,0,0,6.28); ctx.fillStyle=sp()<0.5?'#4f7d68':'#5f8c66'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); } }
/* ---- 사당 앞 → 아레나 · 이기고 지기 ---- */
function a3Arena(){ const a=a3S(); wStash(); const w=save.w; w.map='a3w'; w.x=A3_BOSS.x; w.y=A3_BOSS.y+150; persist(); if(window.__a3Log) window.__a3Log.push(['arena']);
  const hp=a.dokHp>0?a.dokHp:DOK_HP; J.toast=null;
  tbStart({kind:'dok',hp,max:DOK_HP,wide:true,onWin:a3DokWin,onLose:a3DokLose,onQuit:a3DokLose,col:'#ffd24c',hud:'도깨비 왕 우두둑',hudSub:'3막 보스전 · 달빛 사당',pauseN:'우두둑',
    winT:'우두둑을 달랬어요!',winSub:'방망이를 내려놓고 털썩 주저앉았어요',winBtn:'솔숲으로 · 이야기 계속',loseTxt:'우두둑 체력 {p}% 남음 · 깎은 체력은 그대로예요 · 파란 표시가 뜨면 굴러요!',loseBtn:'솔숲으로',
    banner:{s:'보스전 · 도깨비 왕 우두둑',sub:'파란 표시가 뜨면 피해요 · 방울 고리는 빈틈으로!',t:0}});
  tbDokSay('내 방울! 째깍이 돌려준다고 했단 말이야! 다 비켜!',3.4); }
function a3DokWin(){ const a=a3S(); a.dokHp=0; TB=null; toWild({}); const D=WD, P={x:A3_BOSS.x+70,y:A3_BOSS.y+60};
  save.bank=(save.bank||0)+400; jXp(400,'a3'); a.dok=1; a.st=3; a.done=1; a.seal=1; a.dokN=(a.dokN|0)+1; persist();
  for(let k=0;k<16;k++) D.coins.push({x:P.x+rand(-50,50),y:P.y+rand(-30,30),v:4,t:0}); D.fx.push({k:'poof',x:P.x,y:P.y,t:0});
  const R=awR(); R.fly=[]; for(let k=0;k<12;k++) R.fly.push({x:A3_BOSS.x+rand(-200,200),y:A3_BOSS.y+rand(-40,120),t:-k*0.18,d:3.2});
  D.banner={s:'3막 해결!',sub:'등불이 고을로 날아가요 · 현상금 $400 · 경험치 +400',t:0}; sfx.win&&sfx.win(); setMusic&&setMusic('joseon');
  if(window.__a3Log) window.__a3Log.push(['dokDown']); if(!window.__awNoCard) a3EndOv(); }
function a3EndOv(){ a1Card('3막 해결 · 꺼진 등불 사건','<div style="display:flex;gap:10px;align-items:center"><img src="'+a3SealImg()+'" style="width:84px;height:84px;border-radius:8px;border:2px solid #261910;flex:none;background:#fff8e6"><div style="flex:1;text-align:left;font-size:13.5px"><b>우두둑 「…훌쩍. 째깍이 방울을 돌려준다고 해서, 고을 등불을 몽땅 모아 줬단 말이야.」</b><p style="margin:4px 0">깨진 방울 조각을 돌려주자 우두둑이 고개를 끄덕여요. 등불이 하나둘 고을로 날아가요.</p></div></div>'+
  '<div style="text-align:left;font-size:13px;margin:6px 0;padding:6px 8px;border:2px dashed #8a6a48;border-radius:8px">🧩 <b>봉인 조각</b> · 톱니 인장의 뒷면이에요. 작은 집 지붕들과 물길 무늬가 새겨져 있어요.<br>연이 「이건 <b>살림골</b>이야. 째깍은 다음에 살림골 문으로 갔어.」<br><span class="mini">현상금 $400 · 경험치 +400 · 다음 목표: 6 살림골 문</span></div>','다음 목표 · 6 살림골 문',()=>{ jToast('3막 해결! 도깨비 고을로 돌아가면 등불이 환해요'); }); }
function a3DokLose(){ const a=a3S(); if(TB&&TB.b) a.dokHp=Math.max(1,Math.round(TB.b.hp)); TB=null; const w=save.w; w.map='a3w'; w.x=4210; w.y=630; w.hp=wMaxHp(); persist(); toWild({heal:true}); jToast('우두둑이 사당 안으로 숨었어요 · 다시 다가가면 이어서 싸워요'); }
if(!window.__w) window.__w={};
Object.assign(window.__w,{A3_ROADS,A3_INC,A3_BOSS,A3_GATE,A3_BAR,A3_HAL,A3_EXIT,A3_LAMPS,A3_BRZ,A3_JARS,A3_CART,A3_HONG,A3_NPC,DOK_HP,a3S,a3Ok,a3On,a3Want,a3Set,a3Hub,a3EnterHub,a3ToWild,a3HalOv,a3QuestOv,a3Talk,a3Near,a3TalkNear,a3Arena,a3DokWin,a3DokLose,a3StepTxt,a3DoneN,a3Lit,a3CartPos,a3CartPts,a3JarXY,a3Cross,tbDokSay,a3BangPos,ctBtns:()=>ctBtns(),a3HubPois:()=>a3HubPois([])});
Object.defineProperty(window.__w,'a3',{get(){ return save&&save.a3; },configurable:true});
// 2막 끝 붉은 협곡: 톱니 인장이 가리키는 낡은 문틀 → 조선 문 (3막)
// 2막을 끝낸 뒤에도 붉은 협곡에 남아 낡은 문틀(톱니 인장)로 갈 수 있게 해요
function a3KeepA2w(){ return !!(save.a2&&save.a2.done&&a3On()); }
AW_CFG.a2w.pois=function(L){ if(a2S().done&&a3On()) L.push({key:'a3door',k:'a3door',x:A2_BOSS.x,y:A2_BOSS.y+20,r:56,trig:()=>{ wStash(); a3EnterHub('door'); },dr:(p,t)=>{ if(!lowfx()){ ctx.save(); ctx.globalAlpha=0.35+0.15*Math.sin(t*3); const g=ctx.createRadialGradient(p.x,p.y-76,6,p.x,p.y-76,80); g.addColorStop(0,'rgba(255,236,170,.9)'); g.addColorStop(1,'rgba(255,220,120,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(p.x,p.y-76,50,66,0,0,6.28); ctx.fill(); ctx.restore(); } wPlate(p.x,p.y-196,'낡은 문틀 · 톱니 인장이 빛나요 → 조선 문','#ffe9a8'); }}); };
