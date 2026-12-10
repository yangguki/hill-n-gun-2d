/* ===== v18-14 · 2막 「붉은 협곡 금고 털이」: 새 넓은 황야 a2w (붉은 협곡 그림체) =====
   1막(폴 가족 사건)이 끝나면 의뢰 게시판의 다음 사건이에요. 먼지마을 문을 나서면 예전 황야 대신 붉은 협곡으로 와요.
   · 흐름: 호킨스 은행 앞 무법자 떼 → 금고 주인 호킨스 증언(사건 수첩) → 작은 사건 3곳
       (협곡 다리 통행소 · 푸른 불 쉼터 · 여우불 발자국) → 단서 3개(여우 털 · 그을린 부적 조각 · 여우불 발자국)
       → 여우불 결계가 풀려 북서쪽 낡은 문틀 앞 → 넓은 보스 아레나 구미호(여우불 비 · 꼬리 돌진 · 분신 고리 · 2단계 푸른 불 화로)
       → 금화 · 톱니 인장 · 동료 연이 (예전 조선 차원 흐름과 같은 보상 기록)
   · 1막과 같은 엔진(paw.js AW_CFG): 자유로운 길(굽은 길 · 갈림길 · 막다른 길 · 고리 · 넓은 마른 강바닥) · 끝없는 무리 · 보급 상자 · 화려한 무기
   · 1막보다 조금 어려워요(무리 체력 · 마물 대장이 더 자주 · 주술사 섞임) · 화면 위 적 수 상한은 그대로
   · 그림은 전부 코드 (붉은 첨탑 바위 · 층진 메사 · 돌 아치 · 향나무 · 용설란 · 마른 강바닥 · 갈라진 틈)
   window.__noA1W(예전 테스트) 나 window.__noA2W 면 예전 황야 그대로. */
WMAPS.a2w={w:4600,h:3000,name:'붉은 협곡'};
const A2_GATE={x:96,y:2560}, A2_ARR={x:300,y:2540}, A2_BANK={x:600,y:2330}, A2_HAWK={x:720,y:2410}, A2_AMB={x:760,y:2420}, A2_BOSS={x:900,y:380}, A2_BAR={x:1250,y:860}, FOX_AHP=1700;
const A2_ROADS=[
  {n:'main',hw:62,p:[[0,2560],[300,2540],[640,2470],[990,2330],[1330,2390],[1700,2220],[2060,2010],[2460,1960],[2860,1770],[3260,1700],[3660,1500],[4060,1420],[4600,1300]]},
  {n:'bed',hw:88,bed:1,p:[[1330,2390],[1460,2660],[1880,2840],[2480,2800],[2980,2870],[3460,2760],[3820,2540]]},
  {n:'switch',hw:40,p:[[990,2330],[860,2060],[1090,1860],[860,1630],[1110,1420],[1270,1160],[1250,840]]},
  {n:'lair',hw:44,p:[[1250,840],[1110,620],[900,440]]},
  {n:'mesa',hw:36,p:[[2060,2010],[1990,1660],[2250,1390],[2660,1430],[2860,1770]]},
  {n:'ledge',hw:24,p:[[2250,1390],[2160,1060],[2330,840],[2560,700],[2850,610],[3150,560]]},
  {n:'bridge',hw:34,p:[[3260,1700],[3350,1360],[3600,1120],[3920,990]]},
  {n:'spur',hw:30,p:[[1700,2220],[1780,1910],[1640,1700]]},
  {n:'south',hw:50,p:[[2460,1960],[2570,2300],[2480,2800]]},
  {n:'east',hw:42,p:[[3660,1500],[3900,1820],[4100,2220],[3820,2540]]},
  {n:'north',hw:30,p:[[3920,990],[4200,700],[4420,420]]},
  {n:'west',hw:34,p:[[640,2470],[430,2200],[570,1900],[860,2060]]}
];
const A2_INC={toll:{x:3600,y:1120,n:'협곡 다리 통행소',r:300,type:'waves',keep:330,waves:[5,6,7]},shrine:{x:3440,y:2630,n:'푸른 불 쉼터',r:300,hr:150,type:'hold',keep:320,noRing:1},trail:{x:2320,y:850,n:'여우불 발자국',r:280,type:'steps',keep:150,noRing:1}};
const A2_ORDER=['toll','shrine','trail'], A2_CLUEI={toll:0,shrine:1,trail:2};
const A2_STEPS=[[2170,1070],[2320,850],[2560,705],[2850,615],[3120,566]];
const A2_SIGN={a2s0:[['여우 바위 길',0,-1],['협곡 다리',1,0],['먼지마을',-1,0]],a2s1:[['마른 강바닥',0,1],['협곡 다리',1,0],['호킨스 은행',-1,0]],a2s2:[['붉은 메사',0,-1],['마른 강바닥',0,1],['협곡 다리',1,0]],a2s3:[['협곡 다리',0,-1],['동쪽 협곡',1,0],['붉은 메사',-1,0]]};
function a2Zone(x,y){ if(x<1100&&y>1950) return 0; if(y>2560) return 1; if(x<1500&&y<1950) return 2; if(y<1250&&x<3300) return 3; if(x>=3300&&y<1550) return 4; if(x>=3500) return 6; return 5; }
const A2_ZN=[['붉은 협곡 마을 서쪽','호킨스 은행 · 먼지마을 문 앞'],['마른 강바닥','넓은 자갈길 · 푸른 불 쉼터'],['여우 바위 길','굽이굽이 올라가는 길 끝에 낡은 문틀'],['높은 절벽길','좁은 길 · 막다른 절벽'],['협곡 다리','흔들다리 통행소'],['붉은 메사 고리','길이 메사를 한 바퀴 돌아요'],['동쪽 협곡','강바닥과 다리를 잇는 길']];
const A2_TXT={toll:['협곡 다리 통행소','<b>통행소 지기 멜</b> 「살았다! 무법자들이 통행료 상자를 털다가 도망쳤어요. 그런데 상자 자물쇠에 <b>하얀 여우 털</b>이 끼어 있지 뭐예요? 푸른빛이 돌아요.」','단서 1 · 여우 털'],
  shrine:['푸른 불 쉼터','푸른 불을 모두 껐어요! 재 속에서 <b>그을린 부적 조각</b>이 나왔어요. 알 수 없는 글자가 반쯤 남아 있고, 톱니바퀴 모양 도장 자국이 보여요.','단서 2 · 그을린 부적 조각'],
  trail:['여우불 발자국','<b>푸른 불 발자국</b>이 절벽 끝에서 뚝 끊겼어요. 바람에 날린 불씨는 <b>협곡 북서쪽 낡은 문틀</b> 쪽으로 흘러가요. 발자국은 사람 발이 아니라… 여우 발이에요!','단서 3 · 여우불 발자국']};
// 2막 무리: 주술사 · 덩치가 더 섞여요 (1막보다 조금 어려움)
RD_MIX.a2w={gob:24,imp:8,brute:14,gun:20,boom:13,slime:11,sham:12};
Object.assign(RDD_R,{hoodoo:34,rmesa:56,arch:58,juni2:18,agave2:12,scrub:12,lant:12});
const A2C={rk:'#c8714a',rkL:'#e6a072',rkD:'#9a4f34',rkS:'#b25f3e',st:'rgba(255,222,186,.5)',stD:'rgba(110,46,28,.35)',sage:'#8a9a6a',sageD:'#6a7a52',jun:'#6f8a5a',junD:'#566e46',agv:'#7fa89a',agvD:'#5f8a7c',fire:'#8fdcff',fireL:'#e6fbff'};
/* ---- 붉은 협곡 소품 그림 (코드) ---- */
function a2Strata(x0,x1,y0,y1,n,seed){ ctx.save(); ctx.lineWidth=2; for(let i=0;i<n;i++){ const yy=y0+(y1-y0)*(i+1)/(n+1); ctx.beginPath(); for(let x=x0;x<=x1;x+=8) ctx.lineTo(x,yy+Math.sin(x*0.09+i*1.7+seed)*1.6); ctx.strokeStyle=i%2?A2C.st:A2C.stD; ctx.stroke(); } ctx.restore(); }
function a2Spire(x,h,w,v){ ctx.beginPath(); ctx.moveTo(x-w,0); ctx.quadraticCurveTo(x-w*0.7,-h*0.5,x-w*0.45,-h*0.82); ctx.quadraticCurveTo(x-w*0.9,-h*0.9,x-w*0.55,-h); ctx.lineTo(x+w*0.55,-h); ctx.quadraticCurveTo(x+w*0.9,-h*0.9,x+w*0.45,-h*0.82); ctx.quadraticCurveTo(x+w*0.7,-h*0.5,x+w,0); ctx.closePath();
  const g=ctx.createLinearGradient(x-w,0,x+w,0); g.addColorStop(0,A2C.rkL); g.addColorStop(0.55,A2C.rk); g.addColorStop(1,A2C.rkD); ctx.fillStyle=g; ctx.fill(); ctx.save(); ctx.clip(); a2Strata(x-w-2,x+w+2,-h,0,4+v,x); ctx.restore(); ctx.lineWidth=2.4; ctx.strokeStyle=TW_INK; ctx.lineJoin='round'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x,-h,w*0.62,w*0.22,0,0,6.28); ctx.fillStyle=A2C.rkL; ctx.fill(); ctx.lineWidth=1.8; ctx.stroke(); }
function a2DrawHoodoo(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s*(o.f||1),s); softShadow(ctx,4,2,44,12,0.32);
  const v=o.v|0; a2Spire(-16,62+v*8,11,v); a2Spire(12,88+v*6,14,v); if(v%2) a2Spire(32,48,9,v);
  ctx.beginPath(); ctx.ellipse(0,2,36,9,0,0,6.28); ctx.fillStyle='rgba(150,80,50,.35)'; ctx.fill(); ctx.restore(); }
function a2DrawMesa(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s*(o.f||1),s); softShadow(ctx,6,4,74,16,0.34);
  ctx.beginPath(); ctx.moveTo(-70,0); ctx.lineTo(-56,-46); ctx.lineTo(-48,-62); ctx.lineTo(44,-66); ctx.lineTo(58,-44); ctx.lineTo(72,0); ctx.closePath(); const g=ctx.createLinearGradient(0,-66,0,0); g.addColorStop(0,A2C.rkL); g.addColorStop(0.45,A2C.rk); g.addColorStop(1,A2C.rkD); ctx.fillStyle=g; ctx.fill();
  ctx.save(); ctx.clip(); a2Strata(-74,74,-62,0,6,o.v|0); ctx.fillStyle='rgba(90,40,25,.22)'; ctx.fillRect(30,-70,50,72); ctx.restore(); ctx.lineWidth=2.8; ctx.strokeStyle=TW_INK; ctx.lineJoin='round'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-48,-62); ctx.lineTo(44,-66); ctx.lineTo(40,-58); ctx.lineTo(-44,-55); ctx.closePath(); ctx.fillStyle='#f0b88a'; ctx.fill(); ctx.lineWidth=1.6; ctx.stroke();
  for(const [dx,r] of[[-20,6],[8,5],[28,4]]){ ctx.beginPath(); ctx.arc(dx,-66,r,Math.PI,0); ctx.fillStyle=A2C.sage; ctx.fill(); ctx.lineWidth=1.4; ctx.stroke(); }
  ctx.restore(); }
function a2DrawArch(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s*(o.f||1),s); softShadow(ctx,0,4,70,14,0.32);
  ctx.beginPath(); ctx.moveTo(-62,0); ctx.quadraticCurveTo(-66,-60,-40,-86); ctx.quadraticCurveTo(0,-112,40,-86); ctx.quadraticCurveTo(66,-60,62,0); ctx.lineTo(36,0); ctx.quadraticCurveTo(40,-50,20,-62); ctx.quadraticCurveTo(0,-72,-20,-62); ctx.quadraticCurveTo(-40,-50,-36,0); ctx.closePath();
  const g=ctx.createLinearGradient(-62,0,62,0); g.addColorStop(0,A2C.rkL); g.addColorStop(0.5,A2C.rk); g.addColorStop(1,A2C.rkD); ctx.fillStyle=g; ctx.fill(); ctx.save(); ctx.clip(); a2Strata(-70,70,-108,0,7,2); ctx.restore(); ctx.lineWidth=2.8; ctx.strokeStyle=TW_INK; ctx.lineJoin='round'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0,0,30,6,0,0,6.28); ctx.fillStyle='rgba(120,60,40,.25)'; ctx.fill(); ctx.restore(); }
function a2DrawJuni(o,t){ const s=(o.s||1)*(o.k==='juni'?0.85:1); ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s*(o.f||1),s); softShadow(ctx,2,2,20,5,0.3);
  ctx.beginPath(); ctx.moveTo(-3,0); ctx.quadraticCurveTo(-8,-14,0,-22); ctx.quadraticCurveTo(8,-30,4,-40); ctx.lineTo(9,-40); ctx.quadraticCurveTo(12,-28,5,-20); ctx.quadraticCurveTo(0,-12,5,0); ctx.closePath(); twFill('#8a6040',2);
  for(const [dx,dy,r,c] of[[-12,-34,11,A2C.junD],[8,-46,13,A2C.jun],[16,-30,9,A2C.junD],[-2,-52,9,A2C.jun]]){ ctx.beginPath(); ctx.arc(dx,dy,r,0,6.28); twFill(c,1.8); }
  ctx.fillStyle='rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(4,-50,4,0,6.28); ctx.fill(); ctx.fillStyle='#b9c9e6'; for(const [dx,dy] of[[-10,-36],[10,-44],[14,-28]]){ ctx.beginPath(); ctx.arc(dx,dy,1.6,0,6.28); ctx.fill(); } ctx.restore(); }
function a2DrawAgave(o){ const s=(o.s||1)*(o.k==='agave'?0.85:1); ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s,s); softShadow(ctx,0,2,16,5,0.28);
  for(let i=0;i<9;i++){ const a=-Math.PI*0.95+i/8*Math.PI*0.9, L=i%2?17:22; ctx.beginPath(); ctx.moveTo(Math.cos(a+0.5)*4,-2); ctx.quadraticCurveTo(Math.cos(a)*L*0.6,-2+Math.sin(a)*L*0.7,Math.cos(a)*L,-2+Math.sin(a)*L); ctx.quadraticCurveTo(Math.cos(a)*L*0.5,-2+Math.sin(a)*L*0.4,Math.cos(a-0.5)*4,-2); ctx.closePath(); twFill(i%2?A2C.agvD:A2C.agv,1.5); }
  ctx.restore(); }
function a2DrawScrub(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s,s); softShadow(ctx,0,2,14,4,0.25);
  for(const [dx,dy,r,c] of[[-8,-6,7,'#a8744e'],[6,-8,8,'#b98256'],[0,-13,6,'#c99466'],[10,-3,5,'#a8744e']]){ ctx.beginPath(); ctx.arc(dx,dy,r,0,6.28); twFill(c,1.5); }
  ctx.fillStyle='#ffd76a'; for(const [dx,dy] of[[-6,-12],[8,-12],[2,-17]]){ ctx.beginPath(); ctx.arc(dx,dy,1.5,0,6.28); ctx.fill(); } ctx.restore(); }
function a2DrawRboul(o){ const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s,s); softShadow(ctx,2,2,22,6,0.3);
  for(const [dx,dy,rx,ry,c] of[[-8,-8,13,10,A2C.rkS],[9,-10,11,11,A2C.rk],[2,-18,9,8,A2C.rkL]]){ ctx.beginPath(); ctx.ellipse(dx,dy,rx,ry,0,0,6.28); twFill(c,2); }
  ctx.strokeStyle=A2C.st; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(-14,-10); ctx.lineTo(-2,-11); ctx.moveTo(4,-12); ctx.lineTo(16,-13); ctx.stroke(); ctx.restore(); }
function a2DrawLant(o,t){ const s=o.s||1; t=t==null?performance.now()/1000:t; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s,s); softShadow(ctx,0,2,12,4,0.3);
  rr(-8,-8,16,8,2); twFill('#b8ad9e',1.8); rr(-4,-26,8,18,2); twFill('#c9bfb0',1.6); rr(-10,-34,20,9,3); twFill('#a89c8c',1.8); ctx.beginPath(); ctx.moveTo(-12,-34); ctx.lineTo(0,-44); ctx.lineTo(12,-34); ctx.closePath(); twFill('#9a8e7e',1.8);
  if(!o.off&&!lowfx()) joFlame(0,-29,0.32,t*2+o.x*0.01,0.95); ctx.restore(); }
const A2_DDR={hoodoo:a2DrawHoodoo,rmesa:a2DrawMesa,arch:a2DrawArch,juni2:a2DrawJuni,agave2:a2DrawAgave,scrub:a2DrawScrub,lant:a2DrawLant};
const A2_ODR={rboul:a2DrawRboul,juni:a2DrawJuni,agave:a2DrawAgave};
/* ---- 장소: 호킨스 은행 · 붉은 협곡 마을 · 다리 통행소 · 푸른 불 쉼터 · 발자국 · 결계 · 낡은 문틀 ---- */
function a2Adobe(x,y,w,h,col,o){ o=o||{}; ctx.save(); ctx.translate(x,y); softShadow(ctx,0,4,w*0.62,12,0.3); rr(-w/2,-h,w,h,6); twFill(col,2.4); ctx.fillStyle='rgba(120,60,35,.18)'; ctx.fillRect(w*0.18,-h+4,w*0.3,h-6);
  rr(-w/2-4,-h-8,w+8,12,4); twFill('#b97a52',2); for(let i=0;i<Math.floor(w/18);i++){ ctx.beginPath(); ctx.arc(-w/2+10+i*18,-h+6,2.6,0,6.28); ctx.fillStyle='#7a4a30'; ctx.fill(); }
  if(o.door!==false){ rr(-9,-28,18,28,4); twFill('#6a4a32',1.8); } if(o.win){ for(const dx of[-w*0.3,w*0.3]){ rr(dx-7,-h+20,14,12,3); twFill('#ffe7b0',1.4); } } ctx.restore(); }
function a2DrawBank(t){ const x=A2_BANK.x, y=A2_BANK.y; a2Adobe(x-150,y+20,70,48,'#e0a878',{win:1}); a2Adobe(x+170,y-10,60,42,'#d89a6c',{win:1});
  ctx.save(); ctx.translate(x,y); softShadow(ctx,0,6,110,18,0.32); rr(-90,-84,180,84,6); twFill('#e8b48a',2.6); rr(-96,-96,192,16,5); twFill('#b97a52',2.2);
  rr(-60,-126,120,32,6); twFill('#fff0d4',2.2); T('호킨스 은행',0,-110,15,TW_INK,'center',0); for(const dx of[-56,56]){ rr(dx-12,-62,24,22,3); twFill('#ffe7b0',1.6); }
  // 털린 금고 문 (반쯤 열림 · 푸른 그을음)
  ctx.beginPath(); ctx.arc(0,-34,24,0,6.28); twFill('#6f747c',2.4); ctx.beginPath(); ctx.arc(0,-34,16,0,6.28); twFill('#2f2b28',1.6); ctx.save(); ctx.translate(18,-34); ctx.scale(0.45,1); ctx.beginPath(); ctx.arc(0,0,24,0,6.28); twFill('#8d939a',2.2); ctx.restore();
  ctx.globalAlpha=0.5; ctx.beginPath(); ctx.ellipse(-6,-54,18,8,0,0,6.28); ctx.fillStyle='#7fb8e6'; ctx.fill(); ctx.globalAlpha=1; ctx.restore();
  wPlate(x,y-150,'붉은 협곡 마을 · 서쪽'); }
function a2DrawHawk(t){ const a=a2S(); joDrawNpc(3,A2_HAWK.x,A2_HAWK.y,t,1.15); townTag(A2_HAWK.x,A2_HAWK.y-64,'금고 주인 호킨스',a.st===0?'#ffe9a8':'#fff4dc'); if(a.st===0) townBubble(A2_HAWK.x,A2_HAWK.y-86,'!',t); }
function a2DrawToll(t,done){ const P=A2_INC.toll, x=P.x, y=P.y; ctx.save(); ctx.translate(x+70,y-30); softShadow(ctx,0,4,40,10,0.3); rr(-30,-54,60,54,5); twFill(done?'#e0b080':'#c99060',2.2); ctx.beginPath(); ctx.moveTo(-38,-54); ctx.lineTo(0,-78); ctx.lineTo(38,-54); ctx.closePath(); twFill('#9a6040',2.2); rr(-14,-40,28,18,3); twFill('#ffe7b0',1.6); ctx.restore();
  ctx.save(); ctx.translate(x-60,y+16); rr(-6,-40,12,40,3); twFill('#8a5f38',2); ctx.save(); ctx.translate(0,-34); ctx.rotate(done?-1.1:0); rr(0,-4,96,8,4); twFill('#f4ead0',1.8); for(let k=1;k<5;k++){ ctx.fillStyle='#e0b040'; ctx.fillRect(k*19,-4,9,8); } ctx.restore(); ctx.restore();
  wPlate(x+70,y-120,done?'통행소 · 되찾음':'협곡 다리 통행소'); }
function a2DrawBridge(t){ const S=A2_ROADS[6].p; const a=[3410,1300], b=[3530,1185]; const dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy), ang=Math.atan2(dy,dx); ctx.save(); ctx.translate(a[0],a[1]); ctx.rotate(ang);
  for(let s=0;s<=L;s+=13){ rr(s-5,-36,10,72,2); twFill(s%26?'#b98656':'#a87448',1.4); }
  for(const yy of[-40,40]){ ctx.beginPath(); ctx.moveTo(-6,yy); ctx.quadraticCurveTo(L/2,yy*1.08+6,L+6,yy); ctx.lineWidth=3; ctx.strokeStyle=TW_INK; ctx.stroke(); ctx.lineWidth=1.6; ctx.strokeStyle='#e8d0a0'; ctx.stroke(); for(const px of[-6,L+6]){ rr(px-4,yy-14,8,16,2); twFill('#8a5f38',1.6); } }
  ctx.restore(); }
function a2DrawShrine(t,prog,done){ const P=A2_INC.shrine, x=P.x, y=P.y; ctx.save(); ctx.translate(x,y-30); softShadow(ctx,0,30,70,14,0.3);
  for(const dx of[-46,46]){ rr(dx-6,-60,12,64,3); twFill('#5a4636',2); } ctx.save(); ctx.rotate(-0.12); rr(-58,-70,116,14,4); twFill('#4a3a2e',2); ctx.restore(); rr(-40,-20,80,24,4); twFill('#6a5240',1.8);
  ctx.fillStyle='rgba(40,30,26,.35)'; ctx.beginPath(); ctx.ellipse(0,6,62,12,0,0,6.28); ctx.fill();
  const n=done?0:Math.max(1,Math.ceil((1-(prog||0))*6)); if(!lowfx()) for(let i=0;i<n;i++){ const fx=-44+i*17.6, fy=-8-(i%2)*14; joFlame(fx,fy,0.42+0.08*(i%3),t*2+i,0.95); } else for(let i=0;i<n;i++){ ctx.beginPath(); ctx.arc(-44+i*17.6,-12,6,0,6.28); ctx.fillStyle=A2C.fire; ctx.fill(); }
  ctx.restore(); for(const [dx,dy] of[[-120,40],[120,40],[-90,-60],[90,-60]]) a2DrawLant({x:x+dx,y:y+dy,s:0.9,off:done},t);
  wPlate(x,y-130,done?'푸른 불 쉼터 · 불이 꺼졌어요':'푸른 불 쉼터'); }
function a2DrawPaw(x,y,a,al,glow){ ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.globalAlpha=al; if(glow){ ctx.beginPath(); ctx.ellipse(0,0,16,10,0,0,6.28); ctx.fillStyle='rgba(143,220,255,.35)'; ctx.fill(); }
  ctx.fillStyle=glow?'#bfeaff':'rgba(120,170,210,.75)'; ctx.beginPath(); ctx.ellipse(0,2,5,4,0,0,6.28); ctx.fill(); for(const [dx,dy] of[[-5,-4],[-1.6,-6.4],[1.6,-6.4],[5,-4]]){ ctx.beginPath(); ctx.ellipse(dx,dy,1.6,2,0,0,6.28); ctx.fill(); } ctx.restore(); }
function a2DrawBar(t){ const x=A2_BAR.x, y=A2_BAR.y, op=awBossOpen(); for(let i=-2;i<=2;i++){ const px=x+i*34, py=y+Math.abs(i)*6; ctx.save(); ctx.translate(px,py); softShadow(ctx,0,2,8,3,0.3); rr(-4,-40,8,40,2); twFill('#7a5a40',1.6); ctx.restore(); if(!op&&!lowfx()) joFlame(px,py-48,0.5,t*2+i,1); else if(!op){ ctx.beginPath(); ctx.arc(px,py-48,7,0,6.28); ctx.fillStyle=A2C.fire; ctx.fill(); } }
  ctx.beginPath(); for(let i=-2;i<=2;i++){ const px=x+i*34, py=y+Math.abs(i)*6-34; i===-2?ctx.moveTo(px,py):ctx.lineTo(px,py); } ctx.lineWidth=2; ctx.strokeStyle=TW_INK; ctx.stroke();
  if(!op){ for(let i=-2;i<2;i++){ const px=x+i*34+17, py=y+Math.abs(i+0.5)*6-30; rr(px-5,py,10,16,1); twFill('#f4ead0',1.2); ctx.strokeStyle='#5f8fd0'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(px-2,py+4); ctx.lineTo(px+2,py+4); ctx.moveTo(px,py+3); ctx.lineTo(px,py+12); ctx.stroke(); }
    ctx.save(); ctx.translate(x,y-78); rr(-62,-12,124,22,5); twFill('#c49a64',2); T('여우불 결계 · 단서 3개',0,0,10.5,TW_INK,'center',0); ctx.restore(); } }
function a2DrawFrame(t){ const x=A2_BOSS.x, y=A2_BOSS.y, a=a2S(); ctx.save(); ctx.translate(x,y);
  for(const [dx,dy,s,f] of[[-120,-30,1.1,1],[120,-20,1.0,-1],[0,-90,1.3,1]]) a2DrawHoodoo({x:dx,y:dy,s,v:1,f});
  softShadow(ctx,0,8,70,14,0.34); const glow=!a.fox;
  if(glow){ const g=ctx.createRadialGradient(0,-56,6,0,-56,70); g.addColorStop(0,'rgba(200,240,255,.9)'); g.addColorStop(0.6,'rgba(120,200,255,.45)'); g.addColorStop(1,'rgba(120,200,255,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(0,-56,46,62,0,0,6.28); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.rect(-34,-112,68,110); ctx.clip(); ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=2.4; for(let k=0;k<3;k++){ ctx.beginPath(); ctx.arc(0,-56,10+k*12+Math.sin(t*3+k)*3,t*2+k,t*2+k+3.6); ctx.stroke(); } ctx.restore(); }
  else { rr(-34,-112,68,110,2); ctx.fillStyle='rgba(60,40,30,.28)'; ctx.fill(); }
  for(const dx of[-42,42]){ rr(dx-8,-118,16,120,3); twFill('#8a5a38',2.4); ctx.strokeStyle='rgba(60,35,20,.5)'; ctx.lineWidth=1.4; for(const yy of[-96,-60,-24]){ ctx.beginPath(); ctx.moveTo(dx-6,yy); ctx.lineTo(dx+6,yy+4); ctx.stroke(); } }
  rr(-60,-132,120,16,4); twFill('#9a6a42',2.4); rr(-50,-146,100,14,4); twFill('#7a4f2e',2.2); ctx.restore();
  if(a.st===2) wPlate(x,y-176,'낡은 문틀 · 범인의 은신처'); }
/* ---- 2막 이야기 상태 (save.a2) ---- */
function a2Ok(){ const a1=save&&save.a1, w=save&&save.w, jo=w&&w.jo; return !!(jOn()&&a1&&a1.done&&!a1.old&&jo&&((!jo.boss&&!jo.entered)||(save.a2&&save.a2.st>=1))); } // v18-17: 이미 시작한 2막은 예전 조선 문틀을 지나갔어도 이어져요
function a2On(){ return a2Ok()&&!(save.a2&&save.a2.done); }
function a2Want(){ return !window.__noA1W&&!window.__noA2W&&a2On(); }
function a2S(){ if(!save) return {st:0}; if(!save.a2||typeof save.a2!=='object') save.a2={st:0,v:1}; return save.a2; }
function a2Set(st){ const a=a2S(); a.st=st; persist(); if(window.__a2Log) window.__a2Log.push(['st',st]); }
const A2_STEP=['호킨스 은행 앞 무법자를 물리쳐요','사건 3곳을 풀어 단서를 모아요','여우불 결계 너머 낡은 문틀로!','2막 해결!'];
function a2StepTxt(){ const a=a2S(); return a.st===1?'사건을 풀어 단서를 모아요 · '+a2ClueN()+'/3':(A2_STEP[a.st]||''); }
function a2ClueN(){ const jo=save.w.jo; return [0,1,2].filter(i=>jo.clue[i]).length; }
// 예전 방식으로 이미 주운 단서는 그 사건을 푼 것으로 쳐요
function a2Sync(){ const a=a2S(), A=awSv(), jo=save.w.jo; if(a.st===1){ for(const k of A2_ORDER) if(jo.clue[A2_CLUEI[k]]&&A.inc[k]<2) A.inc[k]=2; if(A2_ORDER.every(k=>A.inc[k]>=2)) a2Set(2); } }
/* ---- 0단계: 은행 앞 매복 → 호킨스 증언 ---- */
function a2WitStep(dt,R,A){ const D=WD, h=D.h;
  if(!A.amb&&!R.ambGo&&Math.hypot(h.x-A2_AMB.x,h.y-A2_AMB.y)<560){ R.ambGo=1; R.amb=[]; const K=['gob','gob','gun','gob','boom','gun','imp','gob','slime','gun','imp','boom'];
    K.forEach((rk,i)=>{ const a=-1.2+i/K.length*2.6, e=awFoe(rk,A2_AMB.x+Math.cos(a)*300,A2_AMB.y+Math.sin(a)*210,{}); e.awz='amb'; R.amb.push(e); });
    const el=awFoe('gun',A2_AMB.x+320,A2_AMB.y-40,{elite:1,hpM:2.6,rM:1.3,spM:0.9}); el.awz='amb'; el.boss2='금고 털이 똘마니 대장'; R.amb.push(el); D.banner={s:'호킨스 은행 앞에 무법자!',sub:'털린 은행을 또 노려요 · 무리를 물리쳐요',t:0}; sfx.warn&&sfx.warn(); }
  if(R.ambGo&&!A.amb&&R.amb.every(e=>e.dead||!D.en.includes(e))){ A.amb=1; persist(); D.banner={s:'은행을 지켰어요!',sub:'금고 주인 호킨스가 손을 흔들어요',t:0}; if(window.__awLog) window.__awLog.push(['amb','a2w']); }
  if(A.amb&&!R.witOv&&Math.hypot(h.x-A2_HAWK.x,h.y-A2_HAWK.y)<90&&!wOvShown()){ R.witOv=1; a2WitOv(); } }
function a2WitOv(){ const jo=save.w.jo;
  a1Card('금고 주인 호킨스','<div style="display:flex;gap:10px;align-items:center"><img src="'+joNpcImg(3)+'" style="width:84px;height:84px;border-radius:8px;border:2px solid #3b2a2a;flex:none;background:#fff8e6"><div style="flex:1;text-align:left;font-size:13.5px"><b>「살려 줘서 고맙소, 판초 수사관!」</b><p style="margin:4px 0">간밤에 내 금고가 털렸소. 사람 그림자는 안 보이고, <b>푸른 불꽃</b>만 둥둥 떠다니다 협곡 안쪽으로 사라졌지. 그 뒤로 협곡 곳곳에서 이상한 일이 생겨요.</p></div></div>'+
    '<div style="text-align:left;font-size:13px;margin:6px 0;padding:6px 8px;border:2px dashed #8a6a48;border-radius:8px">📒 <b>사건 수첩 · 붉은 협곡 금고 털이</b><br>· 협곡 다리 통행소가 무법자에게 털리는 중<br>· 마른 강바닥 쉼터에 꺼지지 않는 푸른 불<br>· 높은 절벽길에 이상한 불 발자국<br><span class="mini">세 곳의 단서를 모으면 범인의 은신처가 드러나요 · 은신처 앞은 여우불 결계로 막혀 있어요</span></div>','수사 시작',()=>{ jo.wit=1; a2Set(1); persist(); if(window.__wLog) window.__wLog.push(['jowit','a2']); if(WD){ WD.banner={s:'2막 · 사건 지대',sub:'노란 화살표 · 지도의 ! 가 사건이에요',t:0}; } }); }
/* ---- 사건 종류 3가지 (2막) ---- */
// 무리 3번 막기 (협곡 다리 통행소)
AW_IT.waves={
  start(k,P,q,R,A,d){ if(d>=P.r) return false; q.wv=0; q.sp=0; q.wt=0.4; q.cur=[]; WD.banner={s:P.n+'!',sub:'무법자 무리가 3번 몰려와요 · 통행소를 지켜요',t:0}; sfx.warn&&sfx.warn(); return true; },
  step(k,P,q,dt,R,A,d){ const WV=P.waves||[5,6,7]; if(d>1100){ awIncDrop(k,q,R,A,P.n+'에서 너무 멀어졌어요 · 다시 가서 지켜 줘요'); return; }
    if(q.wt>0){ q.wt-=dt; return; } q.spT-=dt; const al=q.cur.filter(e=>!e.dead).length;
    if(q.sp<WV[q.wv]&&q.spT<=0&&al<7){ q.spT=0.32; const a=Math.random()*6.28; awIncFoe(k,q,rdPick(awC().mix,q.wv?1:0),P.x+Math.cos(a)*440,P.y+Math.sin(a)*300,{}); q.cur.push(q.foes[q.foes.length-1]); q.sp++;
      if(q.wv===WV.length-1&&q.sp===1){ const el=awIncFoe(k,q,'brute',P.x+Math.cos(a+3)*360,P.y+Math.sin(a+3)*240,{elite:1,hpM:2.4,rM:1.4,spM:0.85}); el.boss2='통행소 털이 대장'; q.cur.push(el); jToast('통행소 털이 대장이 나타났어요!'); sfx.warn&&sfx.warn(); } }
    q.kills=q.foes.filter(e=>e.dead).length;
    if(q.sp>=WV[q.wv]&&q.cur.every(e=>e.dead)){ q.wv++; q.sp=0; q.cur=[]; if(q.wv>=WV.length){ awIncDone(k); return; } q.wt=1.3; WD.banner={s:'무리 '+(q.wv+1)+'/'+WV.length,sub:q.wv===WV.length-1?'마지막 무리 · 대장이 와요!':'또 몰려와요!',t:0}; } },
  obj(k,q,A){ const WV=A2_INC[k].waves||[5,6,7]; return '통행소 지키기 · 무리 '+Math.min(WV.length,(q.wv|0)+1)+'/'+WV.length+' · '+(q.cur?q.cur.filter(e=>!e.dead).length:0)+'마리'; },
  draw(k,P,t,A,R,list,vis){ if(vis(P.x+70,P.y,200)) list.push({y:P.y-30,f:()=>a2DrawToll(t,A.inc[k]>=2)}); },
  ground(k,P,q,t,A){ if(awOn()&&WD.map==='a2w') a2DrawBridge(t); } };
// 원 안에서 버티기 (푸른 불 쉼터)
AW_IT.hold={
  start(k,P,q,R,A,d){ if(d>=P.r) return false; q.hold=0; q.el=0; WD.banner={s:P.n,sub:'푸른 원 안에 버티면 불이 꺼져요 · '+(P.ht||14)+'초',t:0}; sfx.warn&&sfx.warn(); return true; },
  step(k,P,q,dt,R,A,d){ const HT=P.ht||14; if(d>1100){ awIncDrop(k,q,R,A,'쉼터에서 너무 멀어졌어요 · 불이 다시 살아났어요'); return; }
    const inR=Math.hypot(WD.h.x-P.x,(WD.h.y-P.y)/0.62)<(P.hr||150); q.inR=inR; q.hold=clamp(q.hold+(inR?dt:-dt*0.25),0,HT);
    q.spT-=dt; const al=q.foes.filter(e=>!e.dead).length; if(q.spT<=0&&al<8){ q.spT=0.8; const a=Math.random()*6.28; awIncFoe(k,q,rdPick(awC().mix,q.hold>HT*0.4?2:1),P.x+Math.cos(a)*420,P.y+Math.sin(a)*290,{}); }
    if(!q.el&&q.hold>=HT*0.5){ q.el=1; const el=awIncFoe(k,q,'sham',P.x+300,P.y-120,{elite:1,hpM:3,rM:1.35,spM:0.9}); el.boss2='푸른 불 부름이'; jToast('푸른 불 부름이가 나타났어요!'); sfx.warn&&sfx.warn(); }
    if(q.hold>=HT){ for(const e of q.foes) if(!e.dead&&!e.elite){ e.dead=true; WD.fx.push({k:'poof',x:e.x,y:e.y,t:0}); } awIncDone(k); } },
  obj(k,q,A){ const P=A2_INC[k]; return '푸른 불 끄기 · 원 안에 버텨요 '+Math.round((q.hold||0)/(P.ht||14)*100)+'%'+(q.inR===false?' · 원 밖!':''); },
  draw(k,P,t,A,R,list,vis){ if(vis(P.x,P.y,220)){ const q=R.inc[k]; list.push({y:P.y-30,f:()=>a2DrawShrine(t,q&&q.on?q.hold/(P.ht||14):0,A.inc[k]>=2)}); } },
  ground(k,P,q,t,A){ if(!q||!q.on) { if(A.inc[k]<2&&awC().ph()==='inc'){ ctx.save(); ctx.translate(P.x,P.y); ctx.scale(1,0.62); ctx.beginPath(); ctx.arc(0,0,P.hr||150,0,6.28); ctx.setLineDash([10,12]); ctx.lineWidth=3; ctx.strokeStyle='rgba(143,220,255,.45)'; ctx.stroke(); ctx.restore(); } return; }
    const f=clamp(q.hold/(P.ht||14),0,1); ctx.save(); ctx.translate(P.x,P.y); ctx.scale(1,0.62); ctx.beginPath(); ctx.arc(0,0,P.hr||150,0,6.28); ctx.fillStyle=q.inR?'rgba(143,220,255,.16)':'rgba(255,226,110,.1)'; ctx.fill(); ctx.setLineDash([14,10]); ctx.lineDashOffset=-t*30; ctx.lineWidth=4; ctx.strokeStyle='rgba(143,220,255,.8)'; ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(0,0,(P.hr||150)+10,-Math.PI/2,-Math.PI/2+f*6.283); ctx.lineWidth=9; ctx.strokeStyle='#ffe34c'; ctx.stroke(); ctx.lineWidth=2; ctx.strokeStyle=TW_INK; ctx.stroke(); ctx.restore(); } };
// 발자국 따라가기 (여우불 발자국)
AW_IT.steps={
  start(k,P,q,R,A,d){ const h=WD.h, S=P.pts||A2_STEPS, i=A.ft|0; if(i>=S.length) return false; if(!S.some(s=>Math.hypot(h.x-s[0],h.y-s[1])<240)) return false; q.gd=[]; WD.banner={s:P.n,sub:'푸른 불 발자국을 차례로 밟아요 · '+S.length+'개',t:0}; sfx.warn&&sfx.warn(); return true; },
  step(k,P,q,dt,R,A,d){ const h=WD.h, S=P.pts||A2_STEPS, C=awC(); let i=A.ft|0; if(i>=S.length){ awIncDone(k); return; } const s=S[i], ds=Math.hypot(h.x-s[0],h.y-s[1]);
    if(!q.gd[i]&&ds<320){ q.gd[i]=1; const n=i===S.length-1?3:3+(i%2); for(let m=0;m<n;m++){ const a=m/n*6.28+0.5; awIncFoe(k,q,m%2?'gun':rdPick(C.mix,2),s[0]+Math.cos(a)*190,s[1]+Math.sin(a)*130,{}); }
      if(i===S.length-1){ const el=awIncFoe(k,q,'gun',s[0]+80,s[1]-60,{elite:1,hpM:3.2,rM:1.35,spM:0.9}); el.boss2='여우불 지킴이'; q.el=el; jToast('여우불 지킴이가 마지막 발자국을 지켜요!'); sfx.warn&&sfx.warn(); } }
    if(ds<54){ if(i===S.length-1&&q.el&&!q.el.dead){ if(thrW('a2el',2)) jToast('여우불 지킴이를 먼저 물리쳐요'); return; } A.ft=i+1; persist(); WD.fx.push({k:'poof',x:s[0],y:s[1],t:0}); sfx.coin&&sfx.coin(); jToast('여우불 발자국 '+A.ft+'/'+S.length); if(A.ft>=S.length) awIncDone(k); }
    if(d>1400&&Math.hypot(h.x-S[Math.min(i,S.length-1)][0],h.y-S[Math.min(i,S.length-1)][1])>1200){ awIncDrop(k,q,R,A,'발자국에서 너무 멀어졌어요 · 밟은 발자국은 그대로예요'); A.inc[k]=0; } },
  obj(k,q,A){ return '여우불 발자국 따라가기 · '+(A.ft|0)+'/'+A2_STEPS.length; },
  tgt(k,P,q,A){ const S=P.pts||A2_STEPS, i=A.ft|0; return i<S.length?{x:S[i][0],y:S[i][1],n:'여우불 발자국 '+(i+1)+'/'+S.length}:null; },
  ground(k,P,q,t,A){ if(awC().ph()!=='inc'&&!(A.inc[k]>=2)) return; const S=P.pts||A2_STEPS, i=A.ft|0, h=WD.h;
    for(let j=0;j<S.length-1;j++){ const a=S[j], b=S[j+1], L=Math.hypot(b[0]-a[0],b[1]-a[1]), an=Math.atan2(b[1]-a[1],b[0]-a[0]); if(Math.hypot((a[0]+b[0])/2-h.x,(a[1]+b[1])/2-h.y)>W) continue; for(let s=30;s<L-20;s+=34){ const f=s/L, sd=(Math.floor(s/34)%2)?7:-7; a2DrawPaw(a[0]+(b[0]-a[0])*f-Math.sin(an)*sd,a[1]+(b[1]-a[1])*f+Math.cos(an)*sd,an+Math.PI/2,j<i?0.25:0.6,false); } }
    S.forEach((s,j)=>{ if(j<i){ a2DrawPaw(s[0],s[1],0.3,0.4,false); return; } const pu=j===i?0.6+0.4*Math.sin(t*6):0.5; ctx.save(); ctx.globalAlpha=pu; ctx.beginPath(); ctx.ellipse(s[0],s[1],30,12,0,0,6.28); ctx.fillStyle='rgba(143,220,255,.3)'; ctx.fill(); ctx.restore(); ctx.save(); ctx.translate(s[0],s[1]); ctx.scale(1.8,1.8); a2DrawPaw(0,0,0.2,1,true); ctx.restore(); if(j===i&&!lowfx()) joFlame(s[0],s[1]-20,0.35,t*2+j,0.9); }); },
  draw(k,P,t,A,R,list,vis){ if(vis(P.x,P.y,200)) list.push({y:P.y-200,f:()=>wPlate(P.x,P.y-110,A.inc[k]>=2?'여우불 발자국 · 다 밟았어요':'여우불 발자국 · '+(A.ft|0)+'/'+A2_STEPS.length)}); } };
/* ---- 땅 추가 요소: 지층 띠 · 갈라진 틈 · 강바닥 자갈 ---- */
function a2ElsX(put,rnd,A){ const C=AW_CFG.a2w, M=C.M, rd=(x,y)=>awRoadD(x,y,'a2w');
  for(let i=0;i<Math.round(60*A);i++){ const o={t:'str',x:rnd()*M.w,y:rnd()*M.h,len:260+rnd()*420,n:2+Math.floor(rnd()*3),ph:rnd()*6,col:rnd()<0.5?'rgba(150,70,40,.22)':'rgba(255,215,175,.28)'}; put(o,o.len+30); }
  for(let i=0;i<Math.round(26*A);i++){ const x=rnd()*M.w, y=rnd()*M.h; if(rd(x,y)<70) continue; const p=[[0,0]]; let a=rnd()*6.28; for(let k=0;k<5;k++){ a+=(rnd()-0.5)*1.1; const l=p[p.length-1]; p.push([l[0]+Math.cos(a)*(22+rnd()*26),l[1]+Math.sin(a)*(14+rnd()*16)]); } put({t:'chm',x,y,p,w:3+rnd()*4},180); }
  awRoads('a2w'); for(const r of C.ROADS){ if(!r.bed) continue; r.S.forEach((p,i)=>{ for(let k=0;k<3;k++){ const ox=(rnd()-0.5)*r.hw*1.7, oy=(rnd()-0.5)*r.hw*1.4; put({t:'cob',x:p[0]+ox,y:p[1]+oy,rx:3+rnd()*5,ry:2+rnd()*3,col:rnd()<0.5?'#c9b89c':'#f2eadb'},10); } }); } }
function a2DrawEls(E,lay){ if(lay==='under'){ ctx.lineCap='round'; for(const o of E) if(o.t==='str'){ for(let q=0;q<o.n;q++){ ctx.beginPath(); for(let u=0;u<=o.len;u+=12) ctx.lineTo(o.x+u,o.y+q*9+Math.sin(u*0.02+o.ph+q)*6); ctx.lineWidth=5; ctx.strokeStyle=o.col; ctx.stroke(); } } return; }
  for(const o of E) if(o.t==='cob'){ ctx.beginPath(); ctx.ellipse(o.x,o.y,o.rx,o.ry,0,0,6.28); ctx.fillStyle=o.col; ctx.fill(); ctx.lineWidth=0.9; ctx.strokeStyle='rgba(90,70,60,.4)'; ctx.stroke(); }
  for(const o of E) if(o.t==='chm'){ ctx.beginPath(); o.p.forEach((p,i)=>i?ctx.lineTo(o.x+p[0],o.y+p[1]):ctx.moveTo(o.x+p[0],o.y+p[1])); ctx.lineWidth=o.w+3; ctx.strokeStyle='rgba(255,220,190,.45)'; ctx.stroke(); ctx.lineWidth=o.w; ctx.strokeStyle='rgba(90,35,20,.6)'; ctx.stroke(); } }
function a2MiniBg(sx,sy,mw,mh){ ctx.fillStyle='rgba(160,80,50,.25)'; for(const [x,y,r] of[[500,700,300],[1900,600,260],[3000,1200,240],[4200,2600,300],[2800,2300,180],[700,1300,200]]){ ctx.beginPath(); ctx.ellipse(x*sx,y*sy,r*sx,r*sy*0.7,0,0,6.28); ctx.fill(); } }
/* ---- 2막 지역 설정 (같은 엔진 · 다른 색 · 소품 · 길 · 사건) ---- */
AW_CFG.a2w={id:'a2w',M:WMAPS.a2w,name:'붉은 협곡',GATE:A2_GATE,ARR:A2_ARR,BOSS:A2_BOSS,BAR:A2_BAR,ROADS:A2_ROADS,INC:A2_INC,ORDER:A2_ORDER,CLUES:[],TXT:A2_TXT,SIGN:A2_SIGN,ZN:A2_ZN,zone:a2Zone,
  signAt:[[1060,2250,'a2s0'],[1250,2480,'a2s1'],[2400,2060,'a2s2'],[3180,1790,'a2s3']],keepX:[[A2_BANK.x,A2_BANK.y,240],[A2_HAWK.x,A2_HAWK.y,120],[3470,1240,170],[A2_BOSS.x,A2_BOSS.y+120,200]].concat(A2_STEPS.map(s=>[s[0],s[1],80])),seed:{obs:1814,deco:18141,el:5514},_CH:new Map(),
  pal:{base:'#d99a6c',blob:['#c98458','#e8b088','#d28e62','#efc29a','#bf7a50'],blob2:['#e3a47a','#c27c52'],gr:['#c98c5e','#e2a97c','#bf8256','#e8b890','#cf9468'],grN:0.55,peb:['#9a5a3a','#f0c8a0','#b06a44'],fl:['#ffe7c8','#ffd76a','#c9e4ff'],flN:0.4,
    rip:['rgba(150,80,50,.45)','rgba(255,228,200,.55)'],ripN:0.6,crk:'rgba(110,50,30,.4)',crkN:2.4,rd:['rgba(150,80,50,.35)','#f0d0a8','#f6dcba'],rut:'rgba(160,90,60,.35)',grit:'rgba(190,120,80,.5)',bed:['rgba(120,100,90,.35)','#d9cbb4','#e6dccb'],
    mini:'#d49668',miniRd:['rgba(110,50,30,.55)','#ffe8cc'],miniBed:['rgba(90,80,75,.5)','#e6dccb']},
  obsK:[[0.38,'rboul'],[0.6,'juni'],[0.8,'agave'],[0.9,'rock'],[1.01,'brush']],obsR:{rboul:16,juni:11,agave:10},obsDr:A2_ODR,obsP:0.3,
  decoG:['hoodoo','rmesa','juni2','agave2','scrub','rpile','hoodoo','scrub','juni2','arch','dbush','rpile','scrub','agave2','rmesa','hoodoo'],bigK:'rmesa',bigAlt:'hoodoo',bigFail:'rpile',edgeK:['scrub','agave2','rpile','scrub','dbush'],nearK:['scrub','agave2'],decoDr:A2_DDR,block:['rmesa','hoodoo','arch'],
  decoX(add,rnd){ const M=WMAPS.a2w; for(let x=120;x<M.w;x+=190) add(x+rnd()*60,40+rnd()*50,rnd()<0.6?'rmesa':'hoodoo',{s:1.15+rnd()*0.4}); for(let y=200;y<M.h-200;y+=210) add(M.w-60-rnd()*40,y+rnd()*60,rnd()<0.5?'rmesa':'hoodoo',{s:1.1+rnd()*0.3});
    for(const [dx,dy] of[[-200,60],[220,40],[-60,110],[90,120]]) add(A2_BANK.x+dx,A2_BANK.y+dy,'lant',{s:0.9}); },
  elsX:a2ElsX,drawEls:a2DrawEls,miniBg:a2MiniBg,
  mix:'a2w',tier0:1,hpM:1.15,eliteN:30,eliteK:['brute','sham','gun','slime'],eliteTxt:'협곡 마물 대장이 나타났어요!',want0:18,busyK:0.3,lim:{wit:4,end:6},spGap:0.36,pwOrd:['orb','gat','sg','chain','rkt'],xpSrc:'a2',incCoin:60,incXp:40,
  gateLab:'← 먼지마을',townN:'먼지마을 문',bossN:'낡은 문틀 · 범인 은신처',barTxt:'여우불 결계 · 사건 단서 3개를 모으면 풀려요',respSub:'붉은 협곡 마을 서쪽 · 사건 진행은 그대로예요',giftTxt:'통행소 상자: ',
  allTxt:'단서 3개가 모였어요! 범인은 여우 · 은신처는 북서쪽 낡은 문틀 앞이에요.',
  cardImg(k){ return joClueImg(A2_CLUEI[k]); },
  root(){ return a2S(); }, stLog(){ return a2S().st; },
  ph(){ const a=a2S(); return a.st===0?'wit':(a.st===1?'inc':(a.st===2?'boss':'end')); },
  bossOpen(){ return a2S().st>=2; }, bossDone(){ return !!a2S().fox; },
  arena(){ a2Arena(); },
  pre(dt,R,A,ph){ if(ph==='wit') a2WitStep(dt,R,A); },
  tick(dt,R,A,ph){ if(R.say){ R.say.t+=dt; if(R.say.t>R.say.d) R.say=null; } },
  tgt(ph,A,R){ if(ph==='wit') return A.amb?{x:A2_HAWK.x,y:A2_HAWK.y,n:'금고 주인 호킨스'}:{x:A2_AMB.x+200,y:A2_AMB.y,n:'은행 앞 무법자 무리'}; if(ph==='end') return {x:A2_GATE.x,y:A2_GATE.y,n:'먼지마을 문'}; },
  obj(ph,A,R){ if(ph==='wit') return A.amb?'금고 주인 호킨스의 이야기를 들어요':'호킨스 은행 앞 무법자를 물리쳐요'; if(ph==='boss') return '여우불 결계가 풀렸어요 · 낡은 문틀로!'; if(ph==='end') return '2막 해결! · 먼지마을로 돌아가요'; },
  enterBanner(ph){ a2Sync(); return ph==='wit'?{s:'붉은 협곡',sub:'2막 「붉은 협곡 금고 털이」 · 호킨스 은행으로',t:0}:(ph==='end'?{s:'붉은 협곡',sub:'사건 해결 · 연이가 기다려요',t:0}:{s:'붉은 협곡 · 사건 지대',sub:'사건을 풀어 단서를 모아요 · 단서가 범인의 은신처를 알려 줘요',t:0}); },
  onInc(k){ const jo=save.w.jo; jo.clue[A2_CLUEI[k]]=1; persist(); if(k==='toll') awGunGift(a2S()); },
  onAll(){ a2Set(2); const D=WD; if(D){ D.banner={s:'여우불 결계가 풀렸어요!',sub:'단서 3개 · 범인은 여우 · 북서쪽 낡은 문틀',t:0}; for(let i=0;i<8;i++) D.fx.push({k:'poof',x:A2_BAR.x+rand(-60,60),y:A2_BAR.y+rand(-30,30),t:0}); } jToast('노란 화살표: 낡은 문틀 · 범인 은신처'); },
  drawBar(t){ a2DrawBar(t); }, drawHide(t){ a2DrawFrame(t); },
  miniX(ic,ph,A){ if(ph==='wit') ic(A2_HAWK.x,A2_HAWK.y,'#fff4dc','!'); if(ph==='inc') ic(A2_BAR.x,A2_BAR.y,'#bfeaff','×'); },
  list(list,t,vis,A,R,ph){ if(vis(A2_BANK.x,A2_BANK.y,260)) list.push({y:A2_BANK.y,f:()=>a2DrawBank(t)}); if(vis(A2_HAWK.x,A2_HAWK.y,80)) list.push({y:A2_HAWK.y,f:()=>a2DrawHawk(t)});
    const a=a2S(); if(a.fox&&vis(A2_BOSS.x,A2_BOSS.y+80,120)){ list.push({y:A2_BOSS.y+70,f:()=>{ ctx.save(); joDrawFox({jk:'K',x:A2_BOSS.x+40,y:A2_BOSS.y+60,face:-1,phase:1,swT:0,sc:1.2},t); ctx.restore(); townTag(A2_BOSS.x+40,A2_BOSS.y-10,'붙잡힌 구미호','#dff2ff'); }}); list.push({y:A2_BOSS.y+90,f:()=>{ joDrawNpc(4,A2_BOSS.x-60,A2_BOSS.y+90,t,1.1); townTag(A2_BOSS.x-60,A2_BOSS.y+30,'동료 연이','#fff4dc'); }}); } } };
/* ---- 2막 보스: 구미호 (넓은 보스 아레나 · pboss.js TB_K 로 같은 판을 써요) ----
   패턴: 여우불 비(파란 원 · 하늘에서 구슬) · 꼬리 돌진(길게 뻗는 예고 띠 → 돌진) · 분신 고리(분신이 선 자리 둥근 예고 → 펑)
   50% 아래 2단계: 더 빨라지고 · 돌진 2번 · 바닥 푸른 불 화로(예고 원 → 불기둥) */
function tbFoxSay(s,d){ if(TB) TB.say={s,t:0,d:d||2.6}; }
function tbFoxS(b){ return 2.35*tbBK(b.y); }
function tbFoxHurtAt(x,y,r){ const h=TB.h, dx=(h.x-x)/tbPS(y), dy=(h.y-y)/0.55; if(Math.hypot(dx,dy)<r+10){ tbHurt(1); return true; } return false; }
function tbFoxBurst(x,y,r){ const n=lowfx()?4:9; for(let i=0;i<n;i++){ const a=i/n*6.28; tbFx({k:'smoke',x:x+Math.cos(a)*r*0.5,y:y+Math.sin(a)*r*0.22,vx:Math.cos(a)*60,vy:-40-Math.random()*60,t:0,life:0.6,r:8,grow:16,col:i%2?'#bfeaff':'#e6fbff'}); } TB.decal.push({x,y,r:r*0.8,t:0,col:'#3c6a8a'}); TB.shake=Math.max(TB.shake,5); sfx.boom&&sfx.boom(); }
function tbFoxLane(b,h,tele){ const ang=Math.atan2(h.y-b.y,h.x-b.x), L=Math.min(Math.hypot(h.x-b.x,h.y-b.y)+170,W*0.55), x2=clamp(b.x+Math.cos(ang)*L,40,W-40), y2=clamp(b.y+Math.sin(ang)*L,TB_FY+30,H-20); b.swT=0.35; return tbMark({kind:'lane',x:b.x,y:b.y,x2,y2,w:70,d:tele}); }
TB_K.fox={opts:['fire','tail','clone'],noSmoke:1,
  ph2:{s:'2단계! 아홉 꼬리가 모두 타올라요',sub:'바닥 푸른 불 화로를 조심해요 · 돌진이 두 번',t:0},ph2Say:'꼬리가 아홉 개인 데는 이유가 있지!',
  init(D){ const M={crate:'lant',crate2:'hoodoo',cactus:'juni',rock:'rboul'}; for(const p of D.props) p.k=M[p.k]||p.k; D.dash=null; },
  core(b){ const S=tbFoxS(b); return {x:b.x,y:b.y-16*S,r:34*tbBK(b.y)}; },
  pat(name){ const D=TB, b=D.b, h=D.h, p2=b.ph>1;
    if(name==='fire'){ const n=p2?7:5, tele=p2?0.85:1.1; b.st='volley'; b.stT=tele+n*0.18+0.6; for(let k=0;k<n;k++){ let x=h.x, y=h.y; if(k>0){ const a=rand(0,6.28), r=rand(70,170); x+=Math.cos(a)*r; y+=Math.sin(a)*r*0.55; } tbMark({kind:'orb',x:clamp(x,30,W-30),y:clamp(y,TB_FY+26,H-16),r:36,d:tele+k*0.18}); } tbFoxSay(p2?'여우불 비, 두 배로!':'여우불아, 내려라!',1.6); sfx.warn&&sfx.warn(); return true; }
    if(name==='tail'){ const tele=p2?0.8:1.05; b.st='tail'; b.stT=9; b.dashN=p2?2:1; tbFoxLane(b,h,tele); tbFoxSay('꼬리로 휙!',1.4); sfx.warn&&sfx.warn(); return true; }
    if(name==='clone'){ const n=p2?4:3, tele=p2?1.0:1.25; b.st='volley'; b.stT=tele+0.7; for(let k=0;k<n;k++){ const a=k/n*6.28+rand(-0.3,0.3), r=k===0?0:rand(150,230); tbMark({kind:'clone',x:clamp(h.x+Math.cos(a)*r,40,W-40),y:clamp(h.y+Math.sin(a)*r*0.5,TB_FY+30,H-18),r:118,d:tele,face:Math.random()<0.5?-1:1}); } tbFoxSay('누가 진짜일까?',1.6); sfx.warn&&sfx.warn(); return true; }
    return false; },
  resolve(m){ const D=TB, b=D.b;
    if(m.kind==='orb'){ tbFoxBurst(m.x,m.y,m.r); tbFoxHurtAt(m.x,m.y,m.r); tbLog(['hit','orb']); return true; }
    if(m.kind==='clone'){ tbFoxBurst(m.x,m.y,m.r*0.9); const h=D.h, dx=(h.x-m.x)/tbPS(m.y), dy=(h.y-m.y)/0.45; if(Math.hypot(dx,dy)<m.r*tbPS(m.y)) tbHurt(1); tbLog(['hit','clone']); return true; }
    if(m.kind==='lane'){ D.dash={x0:b.x,y0:b.y,x1:m.x2,y1:m.y2,t:0,d:0.42,hit:false}; b.swT=0.35; sfx.dry&&sfx.dry(); tbLog(['dash']); return true; }
    return false; },
  step(dt,b,h,sp){ const D=TB; b.swT=Math.max(0,(b.swT||0)-dt); if(b.st!=='tail') return false;
    b.crouch=Math.max(b.crouch,D.dash?0:0.5);
    if(D.dash){ const q=D.dash; q.t+=dt*sp; const f=clamp(q.t/q.d,0,1), e=1-Math.pow(1-f,2); b.x=lerp(q.x0,q.x1,e); b.y=lerp(q.y0,q.y1,e); b.wp+=dt*20;
      if(!lowfx()&&Math.random()<dt*30) tbFx({k:'smoke',x:b.x+rand(-20,20),y:b.y-rand(10,60),vx:0,vy:-20,t:0,life:0.5,r:8,grow:12,col:'#bfeaff'});
      if(!q.hit&&Math.hypot((h.x-b.x)/tbPS(b.y),(h.y-b.y)/0.5)<70){ if(tbHurt(1)) q.hit=true; }
      if(f>=1){ D.dash=null; b.dashN--; if(b.dashN>0){ tbFoxLane(b,h,0.55); } else { b.st='idle'; b.stT=b.ph>1?0.8:1.2; } } }
    return true; },
  warn(){ const b=TB.b; return b.st==='tail'&&!TB.dash; },
  draw(b,t){ tbDrawFoxBoss(b,t); }, bg(sp){ tbBgFox(sp); }, prop(p){ return tbFoxProp(p); }, vent(v,t){ tbFoxVent(v,t); return true; },
  mark(m,p,s){ return tbFoxMark(m,p,s); } };
function tbDrawFoxBoss(b,t){ const D=TB, h=D.h, s=tbBK(b.y), S=tbFoxS(b), dn=b.st==='down'?clamp(b.boomT/1.8,0,1):0;
  softShadow(ctx,b.x,b.y+4,90*s,22*s,0.36);
  if(b.ph>1&&!lowfx()){ ctx.save(); ctx.globalAlpha=0.25+0.1*Math.sin(t*5); ctx.beginPath(); ctx.ellipse(b.x,b.y,120*s,34*s,0,0,6.28); ctx.fillStyle='#8fdcff'; ctx.fill(); ctx.restore(); }
  ctx.save(); if(dn){ ctx.globalAlpha=1-dn*0.4; } joDrawFox({jk:'K',x:b.x,y:b.y-14*S+b.crouch*4*S,face:h.x<b.x?-1:1,phase:b.ph>1?3:1,swT:b.swT||0,sc:S,st:D.dash?'dash':(b.st==='rage'?'shift':'')},t); ctx.restore();
  if(b.hit>0){ const c=tbCore(b); ctx.save(); ctx.globalAlpha=0.4; ctx.beginPath(); ctx.ellipse(c.x,c.y,c.r*1.2,c.r,0,0,6.28); ctx.fillStyle='#ffffff'; ctx.fill(); ctx.restore(); }
  if(TB.say&&TB.say.t<TB.say.d){ const c=tbCore(b); ctx.save(); ctx.font='800 12px '+FONT; const w=Math.min(W-40,ctx.measureText(TB.say.s).width+26), x=clamp(c.x+c.r+w/2+20,w/2+10,W-w/2-10), y=Math.max(76,c.y-c.r-40); rr(x-w/2,y-15,w,30,12); outlineFill('#f0faff',2.4); T(TB.say.s,x,y,12,INK,'center',0); ctx.restore(); } }
function tbFoxMark(m,p,s){ const t=gT;
  if(m.kind==='lane'){ const dx=m.x2-m.x, dy=m.y2-m.y, L=Math.hypot(dx,dy)||1, a=Math.atan2(dy*1,dx); ctx.save(); ctx.translate(m.x,m.y); ctx.rotate(a); const w=m.w*s;
    rr(0,-w/2,L,w,w/2); ctx.fillStyle='rgba(143,220,255,'+(0.12+0.25*p)+')'; ctx.fill(); ctx.lineWidth=6; ctx.strokeStyle='rgba(59,42,42,.5)'; ctx.stroke(); ctx.setLineDash([16,9]); ctx.lineDashOffset=-t*40; ctx.lineWidth=3.6; ctx.strokeStyle='#8fdcff'; ctx.stroke(); ctx.setLineDash([]);
    rr(0,-w/2,L*p,w,w/2); ctx.fillStyle='rgba(230,251,255,.35)'; ctx.fill();
    for(let k=1;k<4;k++){ const x=L*k/4; ctx.beginPath(); ctx.moveTo(x-10,-12); ctx.lineTo(x+6,0); ctx.lineTo(x-10,12); ctx.lineWidth=4; ctx.strokeStyle='rgba(255,255,255,'+(0.4+0.5*p)+')'; ctx.stroke(); } ctx.restore(); return true; }
  if(m.kind==='orb'){ tbRing(m.x,m.y,m.r*s,p,'#8fdcff'); if(p>0.45){ const q=(p-0.45)/0.55, y=m.y-(1-q)*320; ctx.save(); ctx.globalAlpha=0.9; ctx.beginPath(); ctx.arc(m.x,y-12,11,0,6.28); ctx.fillStyle='#e6fbff'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='#8fdcff'; ctx.stroke(); if(!lowfx()) joFlame(m.x,y-16,0.5,t*3+m.x,1); ctx.restore(); } return true; }
  if(m.kind==='clone'){ tbRing(m.x,m.y,m.r*s,p,'#bfeaff',[10,8]); ctx.save(); ctx.globalAlpha=Math.min(1,p*2)*0.7; const S=2.2*s; joDrawFox({jk:'k',x:m.x,y:m.y-14*S,face:m.face,phase:1,swT:0,sc:S},t); ctx.restore(); return true; }
  return false; }
function tbFoxProp(p){ const s=tbPS(p.y)*(p.sm?0.8:1);
  if(p.k==='lant'){ a2DrawLant({x:p.x,y:p.y,s:s*1.3},gT); return true; }
  if(p.k==='hoodoo'){ a2DrawHoodoo({x:p.x,y:p.y,s:s*0.7,v:1,f:p.x>W/2?-1:1}); return true; }
  if(p.k==='juni'){ a2DrawJuni({x:p.x,y:p.y,s:s,k:'juni2',f:1},gT); return true; }
  if(p.k==='rboul'){ a2DrawRboul({x:p.x,y:p.y,s:s*p.r/14}); return true; }
  return false; }
function tbFoxVent(v,t){ const s=tbPS(v.y); if(v.st==='hide') return; ctx.save(); ctx.translate(v.x,v.y); ctx.scale(s,s); softShadow(ctx,0,2,20,6,0.3);
  ctx.beginPath(); ctx.moveTo(-16,0); ctx.lineTo(-11,-14); ctx.lineTo(11,-14); ctx.lineTo(16,0); ctx.closePath(); outlineFill('#7a6a5e',2.4); ctx.beginPath(); ctx.ellipse(0,-14,13,4.5,0,0,6.28); outlineFill('#3a3430',2);
  if(v.st==='blow'){ ctx.globalAlpha=0.9; for(let k=0;k<3;k++) joFlame((k-1)*7,-18-k%2*6,0.8+0.25*Math.sin(t*12+k),t*3+k,1); ctx.globalAlpha=0.35; ctx.beginPath(); ctx.ellipse(0,-50,18,42,0,0,6.28); ctx.fillStyle='#bfeaff'; ctx.fill(); }
  else if(!lowfx()) joFlame(0,-18,0.3,t*2+v.x,0.7);
  ctx.restore(); if(v.st==='tele') tbRing(v.x,v.y,34*s,clamp(v.t/0.85,0,1),'#8fdcff'); }
function tbBgFox(sp){ const FY=TB_FY;
  let g=ctx.createLinearGradient(0,0,0,FY); g.addColorStop(0,'#6b5aa8'); g.addColorStop(0.5,'#c879a0'); g.addColorStop(1,'#f4b07a'); ctx.fillStyle=g; ctx.fillRect(0,0,W,FY+6);
  for(let i=0;i<40;i++){ ctx.beginPath(); ctx.arc(sp()*W,sp()*FY*0.5,0.8+sp()*1.4,0,6.28); ctx.fillStyle='rgba(255,250,230,.8)'; ctx.fill(); }
  const moon=ctx.createRadialGradient(W*0.24,48,4,W*0.24,48,120); moon.addColorStop(0,'rgba(240,250,255,.95)'); moon.addColorStop(0.2,'rgba(220,240,255,.6)'); moon.addColorStop(1,'rgba(220,240,255,0)'); ctx.fillStyle=moon; ctx.fillRect(0,0,W,FY);
  const layer=(base,amp,col,seed,strata)=>{ const pts=[]; let xx=-20; while(xx<W+40){ const w=50+sp()*120, hh=base-amp*(0.4+sp()*0.6); pts.push([xx,hh],[xx+w*0.2,hh-6*sp()],[xx+w*0.8,hh-6*sp()],[xx+w,hh+amp*0.3*sp()]); xx+=w; }
    ctx.beginPath(); ctx.moveTo(-20,FY+10); for(const p of pts) ctx.lineTo(p[0],p[1]); ctx.lineTo(W+40,FY+10); ctx.closePath(); ctx.fillStyle=col; ctx.fill(); ctx.lineWidth=2.6; ctx.strokeStyle=INK; ctx.stroke();
    ctx.save(); ctx.clip(); for(let i=0;i<strata;i++){ const yy=base-amp*0.3+i*12; ctx.beginPath(); ctx.moveTo(0,yy); for(let x2=0;x2<=W;x2+=22) ctx.lineTo(x2,yy+Math.sin(x2*0.03+i+seed)*2.5); ctx.lineWidth=2; ctx.strokeStyle=i%2?'rgba(90,30,30,.35)':'rgba(255,200,170,.28)'; ctx.stroke(); } ctx.restore(); };
  layer(118,44,'#b8708a',1,3); layer(150,50,'#a85a5a',2,4);
  // 가운데 뒤: 빛나는 낡은 문틀
  const fx=W*0.5, fy=FY-4; ctx.save(); const gl=ctx.createRadialGradient(fx,fy-60,6,fx,fy-60,110); gl.addColorStop(0,'rgba(200,240,255,.85)'); gl.addColorStop(1,'rgba(140,210,255,0)'); ctx.fillStyle=gl; ctx.fillRect(fx-120,fy-180,240,190);
  for(const dx of[-40,40]){ rr(fx+dx-7,fy-118,14,118,3); ctx.fillStyle='#7a4f2e'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); } rr(fx-58,fy-132,116,16,4); ctx.fillStyle='#8a5a38'; ctx.fill(); ctx.stroke(); ctx.restore();
  layer(186,38,'#c4704a',3,4);
  ctx.fillStyle='rgba(50,20,30,.25)'; ctx.fillRect(0,FY-6,W,12);
  g=ctx.createLinearGradient(0,FY,0,H); g.addColorStop(0,'#c98a6a'); g.addColorStop(0.4,'#dca07a'); g.addColorStop(1,'#c88660'); ctx.fillStyle=g; ctx.fillRect(0,FY+4,W,H-FY);
  ctx.save(); ctx.beginPath(); ctx.rect(0,FY+4,W,H); ctx.clip();
  ctx.strokeStyle='rgba(120,60,40,.2)'; ctx.lineWidth=1.4; for(let i=-10;i<=10;i++){ ctx.beginPath(); ctx.moveTo(W/2+i*40,FY+4); ctx.lineTo(W/2+i*150,H+10); ctx.stroke(); }
  for(let k=1;k<7;k++){ const yy=FY+4+Math.pow(k/7,1.6)*(H-FY); ctx.beginPath(); ctx.moveTo(0,yy); ctx.lineTo(W,yy); ctx.strokeStyle='rgba(120,60,40,.13)'; ctx.stroke(); }
  for(let i=0;i<50;i++){ const xx=sp()*W, yy=FY+14+sp()*(H-FY-14), s=tbPS(yy); ctx.beginPath(); ctx.ellipse(xx,yy,(18+sp()*40)*s,(4+sp()*8)*s,0,0,6.28); ctx.fillStyle=sp()<0.5?'rgba(255,220,190,.3)':'rgba(140,70,50,.16)'; ctx.fill(); }
  for(let i=0;i<140;i++){ const xx=sp()*W, yy=FY+12+sp()*(H-FY-12), s=tbPS(yy); ctx.beginPath(); ctx.ellipse(xx,yy,(1.6+sp()*2.4)*s,(1+sp()*1.4)*s,0,0,6.28); ctx.fillStyle=sp()<0.5?'#a8644a':'#f2d2b8'; ctx.fill(); }
  // 여우불 무늬 돌 고리
  const ring=(cx,cy,r)=>{ const s=tbPS(cy); r*=s; ctx.beginPath(); ctx.ellipse(cx,cy,r*1.2,r*0.46,0,0,6.28); ctx.fillStyle='rgba(143,220,255,.14)'; ctx.fill(); for(let k=0;k<9;k++){ const a=k/9*6.28; ctx.beginPath(); ctx.ellipse(cx+Math.cos(a)*r*1.2,cy+Math.sin(a)*r*0.46,r*0.15,r*0.1,0,0,6.28); ctx.fillStyle=k%2?'#c9a48a':'#a8826a'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); } };
  const nR=W>1300?7:4; for(let i=0;i<nR;i++) ring(W*(0.08+0.84*(i+0.5)/nR)+(sp()-0.5)*60,FY+50+sp()*(H-FY-90),22+sp()*12);
  ctx.restore();
  for(let xx=-10;xx<W+20;xx+=50+sp()*30){ const r=10+sp()*12; ctx.beginPath(); ctx.ellipse(xx,H+2,r*1.6,r,0,0,6.28); ctx.fillStyle=sp()<0.5?'#9a5a40':'#b46a4a'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); } }
/* ---- 낡은 문틀 → 아레나 · 이기고 지기 ---- */
function a2Arena(){ const a=a2S(); wStash(); const w=save.w; w.map='a2w'; w.x=A2_BOSS.x; w.y=A2_BOSS.y+150; persist(); if(window.__a2Log) window.__a2Log.push(['arena']);
  const hp=a.foxHp>0?a.foxHp:FOX_AHP; J.toast=null;
  tbStart({kind:'fox',hp,max:FOX_AHP,wide:true,onWin:a2FoxWin,onLose:a2FoxLose,onQuit:a2FoxLose,col:'#8fdcff',hud:'구미호 · 아홉 꼬리',hudSub:'2막 보스전 · 붉은 협곡',pauseN:'구미호',
    winT:'구미호를 붙잡았어요!',winSub:'아홉 꼬리 여우불이 꺼졌어요',winBtn:'협곡으로 · 이야기 계속',loseTxt:'구미호 체력 {p}% 남음 · 깎은 체력은 그대로예요 · 파란 표시가 뜨면 굴러요!',loseBtn:'협곡으로',
    banner:{s:'보스전 · 구미호',sub:'파란 원 · 파란 띠가 뜨면 굴러서 피해요',t:0}});
  tbFoxSay('금고? 반짝이는 건 원래 여우 거야. 누가 그러라고 했냐고? 비밀이지!',3.4); }
function a2FoxWin(){ const a=a2S(); a.foxHp=0; TB=null; toWild({}); const jo=save.w.jo, D=WD, P={x:A2_BOSS.x,y:A2_BOSS.y+60}; // toWild 가 jo 를 새로 묶어요 → 그 뒤에 읽어요
  jo.wit=1; for(const i of[0,1,2]) jo.clue[i]=1; jo.boss=1; jo.bossN=(jo.bossN|0)+1; save.bank=(save.bank||0)+300; jXp(300,'a2');
  if(!jo.gold){ jo.gold=1; save.bank+=JO_STOLEN; jo.seal=1; } if(!jo.comp){ jo.met=1; jo.comp=1; jo.compNew=1; }
  a.fox=1; a.st=3; a.done=1; persist(); for(let k=0;k<14;k++) D.coins.push({x:P.x+rand(-50,50),y:P.y+rand(-30,30),v:4,t:0}); D.fx.push({k:'poof',x:P.x,y:P.y,t:0});
  D.banner={s:'2막 해결!',sub:'금화 $'+JO_STOLEN+' 되찾음 · 현상금 $300 · 경험치 +300',t:0}; sfx.win&&sfx.win(); setMusic&&setMusic('desert');
  if(window.__a2Log) window.__a2Log.push(['foxDown']); if(window.__wLog) window.__wLog.push(['joboss_down','a2']);
  if(!window.__awNoCard) joBossCardOv(1); }
function a2FoxLose(){ const a=a2S(); if(TB&&TB.b) a.foxHp=Math.max(1,Math.round(TB.b.hp)); TB=null; const w=save.w; w.map='a2w'; w.x=A2_BOSS.x; w.y=A2_BOSS.y+340; w.hp=wMaxHp(); persist(); toWild({heal:true}); jToast('구미호가 문틀 뒤에 숨었어요 · 다시 다가가면 이어서 싸워요'); }
if(!window.__w) window.__w={};
Object.assign(window.__w,{A2_ROADS,A2_INC,A2_STEPS,A2_BOSS,A2_GATE,A2_BAR,A2_BANK,A2_HAWK,A2_AMB,FOX_AHP,a2S,a2On,a2Want,a2Ok,a2Set,a2Sync,a2WitOv,a2Arena,a2FoxWin,a2FoxLose,a2StepTxt,a2ClueN,tbFoxSay});
Object.defineProperty(window.__w,'a2',{get(){ return save&&save.a2; },configurable:true});
