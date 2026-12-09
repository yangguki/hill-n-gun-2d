/* =================== v18-4: 조선 차원문 → 도깨비 고을 ===================
   붉은 협곡 남쪽 샛길 s4 '낡은 문틀' (1720,1520) · 수배범 5명을 잡으면 보이고 Lv7 이 되면 들어가요.
   걸어 들어가면 짧은 장면 전환 → 조선 황야 지역(2600×1800). 문으로 언제든 돌아와요.
   땅·소품은 v18-2 조선 테마(pterr.js: 소나무 · 돌담 · 한옥 담)를 그대로 써요. 전부 코드로 그림 · 대전과 무관.
   설계서 기본값(열린 질문)은 여기 상수로 모아 두었어요. */
const JO_NEED_CATCH=5, JO_NEED_LV=7;                       // 보이는 조건 · 들어가는 조건 (설계서)
const JO_ARR={x:340,y:900}, JO_BACK={x:190,y:900}, JO_YARD={x:1850,y:900}, JO_CHEST={x:1250,y:1650};
const JO_CAMPS=[[1000,520],[1500,1000]], JO_TOWN={x:1100,y:1000,r:230};
const JO_ROADS=[[[340,900],[800,950],[1100,1000],[1500,920],[1850,900],[2250,800]],[[1100,1000],[1050,560],[1300,300],[1700,330]],[[1100,1000],[1200,1620]],[[1500,920],[1620,1250],[1700,1650]]];
// 무리: x · y · 구성 (p 순찰 포졸 · d 도깨비 꼬마 · f 불여우 꼬마 · c 까치호랑이 새끼). 설계서 무리 1~9 (10번 = 관아 마당은 아직 없음)
// v18-5: g 화승 포수 · h 해태 석상 · u 부채 도사 를 지역마다 섞었어요
const JO_GROUPS=[[560,520,'ppc'],[520,1350,'dgc'],[700,900,'pdcc'],[1000,350,'ffu'],[1300,250,'fgc'],[1650,400,'fud'],[1640,760,'pgh'],[1640,1300,'hgp'],[1560,1620,'pguh']];
const JO_HP={p:48,d:70,f:40,c:36}, JO_SPD={p:64,d:66,f:60,c:118}, JO_XP=8, JO_RESP=40;
const JO_RN=['고갯길','도깨비 고을','여우 숲','성곽 길','관아 마당'];
let JO_FORCE=false;   // 시험 버튼: 조건 무시 (저장 안 함)
function joRegAt(x,y){ if(x>=1850) return 4; if(x<800) return 0; if(y<600) return 2; return x<1500?1:3; }
function joDist2Road(x,y){ let best=1e9; for(const pts of JO_ROADS) for(let i=1;i<pts.length;i++){ const ax=pts[i-1][0], ay=pts[i-1][1], bx=pts[i][0], by=pts[i][1], dx=bx-ax, dy=by-ay, L2=dx*dx+dy*dy||1, q=clamp(((x-ax)*dx+(y-ay)*dy)/L2,0,1), d=Math.hypot(x-(ax+dx*q),y-(ay+dy*q)); if(d<best) best=d; } return best; }
/* ---- 문 조건 ---- */
// v18-5: 사건 단서 3개 모으기(새 길) 또는 수배범 5명 생포(예전 길) 중 하나 + Lv7
function joClueN(){ const c=save.w&&save.w.jo&&save.w.jo.clue; return c?(c[0]?1:0)+(c[1]?1:0)+(c[2]?1:0):0; }
function joGateInfo(){ const n=wCaughtN(), lv=jLv(), cn=joClueN(), seen=JO_FORCE||cn>0||!!(save.j&&save.j.caught&&save.j.caught[4]), catchOk=JO_FORCE||n>=JO_NEED_CATCH, clueOk=JO_FORCE||cn>=3, lvOk=JO_FORCE||lv>=JO_NEED_LV;
  return {seen,catchN:n,need:JO_NEED_CATCH,catchOk,clueN:cn,clueOk,lv,needLv:JO_NEED_LV,lvOk,open:(seen&&(catchOk||clueOk)&&lvOk)||a3Ok(),entered:!!(save.w&&save.w.jo&&save.w.jo.entered),force:JO_FORCE}; }
function joGateOpen(){ return joGateInfo().open; }
function joGateXY(){ const p=W_SIDE.s4; return {x:p[0],y:p[1]}; }
/* ---- 들어가기 · 나오기 (장면 전환 0.9초 → 지도 바꾸기 → 열리는 전환 0.8초) ---- */
function wJoStartTrans(dir){ const D=WD; if(!D||D.tr||D.dead) return; ctReset(); sfx.zone();
  const g=dir==='in'?joGateXY():JO_BACK; D.tr={dir,t:0,sx:g.x,sy:g.y-30,done:false}; if(window.__wLog) window.__wLog.push(['jotrans',dir]); }
function wJoTransStep(dt){ const D=WD, T0=D.tr; T0.t+=dt; const h=D.h, g=T0.dir==='in'?joGateXY():JO_BACK;
  h.x+=(g.x-h.x)*Math.min(1,dt*5); h.y+=(g.y-6-h.y)*Math.min(1,dt*5); h.step+=dt*12; wCamFollow(dt);
  if(T0.t>=0.9&&!T0.done){ T0.done=true; if(T0.dir==='in') wEnterJoseon(); else wLeaveJoseon(); } }
function wEnterJoseon(){ if(a3Ok()) return a3EnterHub('frame'); const w=save.w; if(!JO_FORCE){ w.jo.entered=1; } if(save.j&&save.j.side) save.j.side.s4=1;
  w.jo.prevCamp=(w.camp&&w.camp.map==='wild')?{map:'wild',x:w.camp.x,y:w.camp.y}:{map:'wild',x:W_TOWN.x+140,y:W_TOWN.y+30};
  w.map='jo'; w.x=JO_ARR.x; w.y=JO_ARR.y; w.hp=WD?WD.h.hp:wMaxHp(); w.camp={map:'jo',x:JO_ARR.x+40,y:JO_ARR.y+30}; w.jo.visits=(w.jo.visits|0)+1; wNear0=null; persist(); sfx.win();
  toWild({banner:'조선 차원 · 도깨비 고을',sub:'고갯길에서 시작해요 · 왼쪽 문으로 언제든 돌아가요',fade:{sx:JO_BACK.x,sy:JO_BACK.y-30,txt:'도깨비 고을'}}); }
function wLeaveJoseon(){ if(a3Ok()) return a3HubLeave(); const w=save.w, p=joGateXY(); const pc=w.jo.prevCamp; if(w.camp&&w.camp.map==='jo') w.camp=pc&&WMAPS[pc.map]?pc:{map:'wild',x:W_TOWN.x+140,y:W_TOWN.y+30};
  w.map='wild'; w.x=p.x; w.y=p.y+100; w.hp=WD?WD.h.hp:wMaxHp(); wNear0='s4'; persist(); sfx.win();
  toWild({banner:'넓은 황야로 돌아왔어요',sub:'붉은 협곡 · 낡은 문틀 앞',fade:{sx:p.x,sy:p.y-30,txt:'붉은 협곡'}}); }
function wJoLockedOv(st){ st=st||joGateInfo();
  const row=(ok,t)=>'<div style="font-size:14px;font-weight:800;margin:3px 0;text-align:left"><span style="display:inline-block;width:20px;height:20px;border-radius:10px;border:2px solid #3b2a2a;background:'+(ok?'#8fe3a8':'#f2d9a0')+';text-align:center;line-height:17px;font-size:12px;margin-right:6px">'+(ok?'●':'○')+'</span>'+t+'</div>';
  showOv('<div class="board paper" style="max-width:560px"><div class="plank wood">낡은 문틀 · 조선 차원</div><div class="boardIn"><div style="display:flex;gap:12px;align-items:center"><img src="'+joGateImg('locked')+'" style="width:84px;height:84px"><div style="flex:1;text-align:left">'+
    '<b style="font-size:16px">문틀이 아직 잠들어 있어요</b><p style="margin:4px 0;font-size:13px">바람 소리만 나는 낡은 문틀 · 줄에 걸린 종이가 흔들려요</p>'+
    row(st.clueOk,'사건 단서 모으기 · 지금 '+st.clueN+'/3')+row(st.catchOk,'또는 수배범 생포 '+st.need+'명 · 지금 '+Math.min(st.catchN,st.need)+'/'+st.need)+row(st.lvOk,'레벨 Lv'+st.needLv+' · 지금 Lv'+st.lv)+
    '<p class="mini" style="margin:4px 0 0">(단서 또는 생포) + 레벨이 되면 문틀이 빛나요 · 그때 걸어 들어가요</p></div></div></div><button class="big" id="bClose">알겠어요</button></div>','center');
  $('bClose').onclick=wClose; }
function wJoYardOv(){ showOv('<div class="card paper" style="max-width:460px"><h2 style="margin:2px 0">관아 마당</h2><p>커다란 문이 굳게 닫혀 있어요.<br><span class="mini">문틈으로 푸른 불빛이 새어 나와요 · 구미호는 아직 잠자고 있어요 (준비 중)</span></p><button class="big" id="bClose">돌아서기</button></div>','center'); $('bClose').onclick=wClose; }
function wJoChestOv(){ const w=save.w, J0=w.jo; let coin=0, xp=0, got=false;
  if(!J0.chest){ J0.chest=1; coin=80; xp=40; got=true; save.bank+=coin; persist(); if(save.gear) cvLoot(WD.h.x+20,WD.h.y-6,gDrop('fchest','field',3),0,1); jXp(xp,'jo'); sfx.win(); }
  showOv('<div class="card paper" style="max-width:480px"><img src="'+jChestImg()+'" style="width:72px"><h2 style="margin:2px 0">'+(got?'고을 상자를 열었어요!':'이미 열어 본 상자예요')+'</h2><p>'+(got?'금고 +$'+coin+' · 경험치 +'+xp+(save.gear?'<br>장비가 하나 떨어졌어요 · 주워 보세요':''):'도깨비 고을의 작은 상자는 한 번만 열려요')+'</p><button class="big" id="bClose">닫기</button></div>','center');
  $('bClose').onclick=wClose; }
function joDevStart(){ jInit(); JO_FORCE=true; const j=save.j; if(!j.started){ j.started=true; j.onb={skip:1}; } wInitSave(); const w=save.w, p=joGateXY(); w.map='wild'; w.x=p.x; w.y=p.y+110; wNear0=null; persist();
  toWild({banner:'조선 차원문 시험',sub:'문으로 걸어 들어가 보세요 (시험용 · 조건 무시)'}); }
/* ---- 지형 (충돌 물체 · 한 번 만들어 두기) ---- */
function joObs(){ const M=WMAPS.jo, rnd=seeded(55), L=[], C=160;
  const add=(x,y,r,k,o)=>L.push(Object.assign({x,y,r,k,jo:1,reg:6},o||{}));
  const chain=(x0,y0,x1,y1,k,step,o)=>{ const n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/step)); for(let i=0;i<=n;i++) add(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,12,k,Object.assign({v:i},o||{})); };
  chain(1850,300,1850,836,'wall',22); chain(1850,964,1850,1500,'wall',22); add(1850,846,16,'pillar'); add(1850,954,16,'pillar');
  chain(1500,600,1850,600,'wall',22);
  chain(820,650,1000,650,'hwall',22); chain(1160,650,1490,650,'hwall',22);
  for(const [x,y,v] of [[870,790,0],[1310,785,1],[850,1170,1],[1350,1190,0],[1440,1440,1]]){ add(x-34,y+4,34,'house',{v,s:1}); add(x+34,y+4,34,'house',{v,hid:1}); }
  for(let k=0;k<6;k++){ const a=k/6*6.28+0.5, x=JO_TOWN.x+Math.cos(a)*(JO_TOWN.r+12), y=JO_TOWN.y+Math.sin(a)*(JO_TOWN.r*0.86+10); if(joDist2Road(x,y)>46) add(x,y,7,'lantern'); }
  for(const [x,y] of [[1530,1150],[1650,1150],[1600,1450],[1730,1450],[1800,850],[1800,950]]) add(x,y,16,'statue');
  add(2216,474,34,'house',{v:1,s:1}); add(2284,474,34,'house',{v:1,hid:1}); for(const [x,y] of [[2010,640],[2490,640],[2010,1180],[2490,1180]]) add(x,y,7,'lantern');
  add(930,1330,42,'pond',{hid:1}); add(990,1330,42,'pond',{hid:1}); add(960,1350,40,'pond',{hid:1});
  const keep=[[JO_ARR.x,JO_ARR.y,160],[JO_BACK.x,JO_BACK.y,110],[JO_CHEST.x,JO_CHEST.y,110],[JO_YARD.x,JO_YARD.y,70],[JO_TOWN.x,JO_TOWN.y,JO_TOWN.r-20],[960,1330,130]];
  for(const c of JO_CAMPS) keep.push([c[0],c[1],110]); for(const g of JO_GROUPS) keep.push([g[0],g[1],110]);
  const fixed=L.slice();
  for(let gy=0;gy<M.h;gy+=C) for(let gx=0;gx<M.w;gx+=C){ const a=rnd(), x=gx+20+rnd()*(C-40), y=gy+20+rnd()*(C-40), k=rnd(); if(a>0.62) continue;
    if(x<60||y<60||x>M.w-60||y>M.h-60||x>1850) continue; if(keep.some(p=>Math.hypot(p[0]-x,p[1]-y)<p[2])) continue; if(joDist2Road(x,y)<52) continue; if(fixed.some(o=>Math.hypot(o.x-x,o.y-y)<(o.k==='house'?80:44))) continue;
    const rg=joRegAt(x,y); let kind;
    if(rg===0) kind=k<0.42?'pine':(k<0.66?'blossom':'rock'); else if(rg===1) kind=k<0.5?'pine':(k<0.78?'rock':'blossom'); else if(rg===2) kind=k<0.62?'bamboo':(k<0.86?'pine':'rock'); else kind=k<0.55?'rock':'pine';
    add(x,y,kind==='pine'?18:(kind==='blossom'?22:(kind==='bamboo'?12:15+rnd()*11)),kind,{s:0.85+rnd()*0.4}); }
  const G={}; for(const o of L){ const key=Math.floor(o.x/200)+','+Math.floor(o.y/200); (G[key]=G[key]||[]).push(o); }
  return {L,G}; }
/* ---- 그리기: 바닥 ---- */
function joDrawFloor(t,x0,x1,y0,y1){ const M=WMAPS.jo, TS=200, G=TH_G.joseon, lo=lowfx(), TINT=['rgba(140,176,86,.28)','rgba(236,222,176,.20)','rgba(70,140,124,.20)','rgba(118,118,126,.20)','rgba(150,162,176,.30)'];
  for(let gy=Math.floor(y0/TS);gy<=Math.floor(y1/TS);gy++) for(let gx=Math.floor(x0/TS);gx<=Math.floor(x1/TS);gx++){ const tx=gx*TS, ty=gy*TS; if(tx>=M.w||ty>=M.h||tx<0||ty<0) continue;
    const hs=wHash(gx,gy), h2=wHash(gx+7,gy+3), h3=wHash(gx+13,gy+29), rg=joRegAt(tx+TS/2,ty+TS/2);
    ctx.fillStyle=G[hs<0.5?0:1]; ctx.fillRect(tx,ty,TS+1,TS+1); ctx.fillStyle=TINT[rg]; ctx.fillRect(tx,ty,TS+1,TS+1);
    if(lo) continue;
    tuft(tx+h3*170+15,ty+h2*60+120,0.8+h3*0.4,'#8fae5e','#a8c474'); if(h3>0.35) tuft(tx+h2*120+50,ty+h3*150+20,0.7,'#8fae5e','#a8c474'); if(h3<0.5) pebble(tx+h3*150+30,ty+h2*170+10,3+h3*3,'#c4bca4'); }
  ctx.strokeStyle='rgba(110,90,60,.45)'; ctx.lineWidth=6; ctx.setLineDash([14,10]); ctx.strokeRect(18,22,M.w-36,M.h-40); ctx.setLineDash([]);
  joDrawYardFloor(t,x0,x1,y0,y1); joDrawRoads(x0,x1,y0,y1,lo); joDrawPlaza(t,x0,x1,y0,y1); joDrawPond(t,x0,x1,y0,y1);
  if(!lo&&x1>800&&y0<600) joWisps(t,x0,x1,y0,y1); joDrawTele(t); }
function joDrawRoads(x0,x1,y0,y1,lo){ ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  for(const pts of JO_ROADS){ let ax=1e9,bx=-1e9,ay=1e9,by=-1e9; for(const p of pts){ ax=Math.min(ax,p[0]); bx=Math.max(bx,p[0]); ay=Math.min(ay,p[1]); by=Math.max(by,p[1]); } if(bx<x0-60||ax>x1+60||by<y0-60||ay>y1+60) continue;
    const path=()=>{ ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); };
    path(); ctx.lineWidth=64; ctx.strokeStyle=INK; ctx.stroke(); path(); ctx.lineWidth=58; ctx.strokeStyle='#b9ab84'; ctx.stroke(); path(); ctx.lineWidth=50; ctx.strokeStyle='#e4d7ae'; ctx.stroke();
    if(lo) continue;
    for(let i=1;i<pts.length;i++){ const [px,py]=pts[i-1], [qx,qy]=pts[i], L=Math.hypot(qx-px,qy-py), nx=-(qy-py)/L, ny=(qx-px)/L;
      for(let d=14;d<L;d+=24){ const x=px+(qx-px)*d/L, y=py+(qy-py)*d/L; if(x<x0-20||x>x1+20||y<y0-20||y>y1+20) continue; const h=wHash(Math.round(x/5),Math.round(y/5)), o=(h-0.5)*34;
        ctx.beginPath(); ctx.ellipse(x+nx*o,y+ny*o,5+h*5,3.4+h*2.4,h*3,0,6.28); ctx.fillStyle=h>0.5?'#d3c59b':'#cfc094'; ctx.fill(); ctx.lineWidth=1.3; ctx.strokeStyle='rgba(59,42,42,.38)'; ctx.stroke(); } } }
  ctx.restore(); }
function joDrawPlaza(t,x0,x1,y0,y1){ const c=JO_TOWN; if(c.x+c.r<x0||c.x-c.r>x1||c.y+c.r<y0||c.y-c.r>y1) return; ctx.save();
  ctx.beginPath(); ctx.ellipse(c.x,c.y,c.r,c.r*0.86,0,0,6.28); ctx.fillStyle='#d9cfb4'; ctx.fill(); ctx.lineWidth=5; ctx.strokeStyle=INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(c.x,c.y,c.r*0.78,c.r*0.66,0,0,6.28); ctx.lineWidth=2.4; ctx.strokeStyle='rgba(120,100,70,.55)'; ctx.setLineDash([10,8]); ctx.stroke(); ctx.setLineDash([]);
  if(!lowfx()) for(let k=0;k<26;k++){ const a=k*2.4, r=(0.15+((k*37)%100)/100*0.8)*c.r; const x=c.x+Math.cos(a)*r, y=c.y+Math.sin(a)*r*0.86; ctx.beginPath(); ctx.ellipse(x,y,12,7,a,0,6.28); ctx.fillStyle=k%2?'#cbc09f':'#d4c9a8'; ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle='rgba(59,42,42,.4)'; ctx.stroke(); }
  ctx.restore(); }
function joDrawPond(t,x0,x1,y0,y1){ const x=960, y=1330; if(x+110<x0||x-110>x1||y+70<y0||y-70>y1) return; ctx.save();
  ctx.beginPath(); ctx.ellipse(x,y,112,72,0,0,6.28); ctx.fillStyle='#b9b09a'; ctx.fill(); ctx.lineWidth=4; ctx.strokeStyle=INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x,y,98,60,0,0,6.28); const g=ctx.createLinearGradient(0,y-60,0,y+60); g.addColorStop(0,'#9fdcd8'); g.addColorStop(1,'#5fa6b4'); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=2.4; ctx.stroke();
  if(!lowfx()){ const q=(t*0.6)%1; ctx.beginPath(); ctx.ellipse(x-20,y+6,16+q*34,7+q*15,0,0,6.28); ctx.strokeStyle='rgba(255,255,255,'+(0.55*(1-q))+')'; ctx.lineWidth=2; ctx.stroke(); }
  for(const [dx,dy,r] of [[-40,-14,13],[34,12,11],[8,-28,9]]){ ctx.beginPath(); ctx.ellipse(x+dx,y+dy,r,r*0.62,0,0,6.28); outlineFill('#79b86a',2); ctx.beginPath(); ctx.arc(x+dx+2,y+dy-2,3.4,0,6.28); outlineFill('#f9c6d8',1.4); }
  for(let k=0;k<14;k++){ const a=k/14*6.28; pebble(x+Math.cos(a)*108,y+Math.sin(a)*68,5+(k%3),k%2?'#cfc7b2':'#bdb59f'); }
  ctx.restore(); }
function joWisps(t,x0,x1,y0,y1){ for(let k=0;k<16;k++){ const bx=840+((k*131)%1000), by=70+((k*89)%470), x=bx+Math.sin(t*0.7+k)*30, y=by+Math.cos(t*0.9+k*1.3)*20-Math.sin(t*1.4+k)*6; if(x<x0-30||x>x1+30||y<y0-30||y>y1+30) continue; joFlame(x,y,0.7+((k*7)%3)*0.15,t+k,0.75); } }
function joFlame(x,y,s,t,al){ ctx.save(); ctx.globalAlpha=al==null?1:al; ctx.translate(x,y); ctx.scale(s,s*(1+Math.sin(t*9)*0.08));
  ctx.beginPath(); ctx.arc(0,0,13,0,6.28); ctx.fillStyle='rgba(120,200,255,.22)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0,-14); ctx.quadraticCurveTo(10,-3,6,6); ctx.quadraticCurveTo(0,12,-6,6); ctx.quadraticCurveTo(-10,-3,0,-14); ctx.closePath(); outlineFill('#6fc4ff',2);
  ctx.beginPath(); ctx.moveTo(0,-5); ctx.quadraticCurveTo(4,0,2,5); ctx.quadraticCurveTo(0,8,-2,5); ctx.quadraticCurveTo(-4,0,0,-5); ctx.closePath(); ctx.fillStyle='#e8fbff'; ctx.fill(); ctx.restore(); }
/* ---- 그리기: 충돌 물체 ---- */
function joDrawObs(o,t){ if(o.hid) return; const x=o.x, y=o.y, s=o.s||1;
  if(o.k==='pine'){ pine(x,y+8,0.95*s); return; }
  if(o.k==='blossom'){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,8,26*s,8,0.3); rr(-5*s,-26*s,10*s,34*s,4); outlineFill('#8a5a38',2.6);
    for(const [dx,dy,r,c] of [[-16,-34,17,'#f4a9c4'],[15,-36,16,'#f6b8cf'],[0,-48,19,'#f9c9dc'],[-4,-30,15,'#f4a9c4']]){ ctx.beginPath(); ctx.arc(dx*s,dy*s,r*s,0,6.28); outlineFill(c,2.6); }
    ctx.fillStyle='rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-6*s,-54*s,8*s,4*s,-0.4,0,6.28); ctx.fill(); ctx.restore(); return; }
  if(o.k==='bamboo'){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,6,18,6,0.28);
    for(const [dx,h,c] of [[-8,52,'#7fb86a'],[0,64,'#8cc674'],[8,48,'#74ae60']]){ rr(dx-3,-h,6,h+4,3); outlineFill(c,2.2); ctx.strokeStyle='rgba(40,70,40,.55)'; ctx.lineWidth=1.4; for(let yy=-h+14;yy<0;yy+=16){ ctx.beginPath(); ctx.moveTo(dx-3,yy); ctx.lineTo(dx+3,yy); ctx.stroke(); } ctx.beginPath(); ctx.ellipse(dx+9,-h+6,9,3.4,-0.5,0,6.28); outlineFill('#9bd484',1.8); }
    ctx.restore(); return; }
  if(o.k==='rock'){ const r=o.r; ctx.save(); ctx.translate(x,y); softShadow(ctx,0,8,r*1.1,r*0.35,0.3); ctx.beginPath(); ctx.moveTo(-r,6); ctx.quadraticCurveTo(-r*0.9,-r*0.8,-r*0.2,-r*0.9); ctx.quadraticCurveTo(r*0.8,-r,r,6); ctx.closePath(); outlineFill('#aaa79b',2.6);
    ctx.fillStyle='rgba(255,255,255,.25)'; ctx.beginPath(); ctx.ellipse(-r*0.3,-r*0.45,r*0.3,r*0.15,-0.4,0,6.28); ctx.fill(); tuft(r*0.5,5,0.6,'#8fae5e','#a8c474'); ctx.restore(); return; }
  if(o.k==='wall'){ const h=wHash(Math.round(x),Math.round(y)); ctx.save(); ctx.translate(x,y); softShadow(ctx,0,10,15,5,0.25);
    for(const dy of[0,-10]){ ctx.beginPath(); ctx.ellipse(dy?5:0,dy,12,7,0,0,6.28); ctx.fillStyle=(h>0.5)===!dy?'#bdb6a4':'#a9a290'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); } ctx.restore(); return; }
  if(o.k==='hwall'){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,8,15,5,0.25); rr(-12,-20,24,26,2); outlineFill('#efe6d2',2.4); ctx.strokeStyle='rgba(120,90,60,.5)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(0,-18); ctx.lineTo(0,4); ctx.stroke();
    rr(-14,-28,28,10,4); outlineFill('#5d6672',2.6); ctx.fillStyle='rgba(255,255,255,.25)'; ctx.fillRect(-11,-26,22,2.4); ctx.restore(); return; }
  if(o.k==='pillar'){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,8,14,5,0.3); rr(-8,-48,16,56,3); outlineFill('#9a6a3e',2.8); rr(-12,-56,24,12,4); outlineFill('#5d6672',2.8); ctx.restore(); return; }
  if(o.k==='lantern'){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,6,10,4,0.28); rr(-2,-40,4,46,2); outlineFill('#8a5a38',2); ctx.beginPath(); ctx.arc(0,-34,17,0,6.28); ctx.fillStyle='rgba(255,220,130,.22)'; ctx.fill(); rr(-8,-44,16,20,7); outlineFill('#ffd98a',2.4); ctx.strokeStyle='rgba(150,100,40,.6)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(-8,-38); ctx.lineTo(8,-38); ctx.moveTo(-8,-30); ctx.lineTo(8,-30); ctx.stroke(); rr(-5,-47,10,4,2); outlineFill('#5a3e2a',1.6); ctx.restore(); return; }
  if(o.k==='statue'){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,10,17,6,0.3); rr(-12,-4,24,12,3); outlineFill('#b4ae9e',2.6); ctx.beginPath(); ctx.ellipse(0,-14,12,13,0,0,6.28); outlineFill('#c9c4b4',2.6);
    ctx.beginPath(); ctx.moveTo(-3,-26); ctx.lineTo(0,-34); ctx.lineTo(3,-26); ctx.closePath(); outlineFill('#d8d3c4',2); ell(-5,-16,2.4,2.8,INK,0); ell(5,-16,2.4,2.8,INK,0); ctx.beginPath(); ctx.arc(0,-8,4,0.2,2.9); ctx.strokeStyle=INK; ctx.lineWidth=1.8; ctx.stroke(); ctx.restore(); return; }
  if(o.k==='house'&&o.s){ joHouse(x+34,y-4,o.v); return; } }
function joHouse(x,y,v){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,30,96,16,0.3);
  rr(-80,-4,160,30,5); outlineFill('#bdb6a4',2.8); rr(-70,-56,140,56,4); outlineFill('#efe3c6',3);
  for(const dx of[-68,-24,24,64]){ rr(dx-3,-56,6,60,2); outlineFill('#8a5a38',2.2); }
  rr(-16,-48,32,44,3); outlineFill('#a8703c',2.6); ctx.strokeStyle='rgba(60,35,15,.6)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(0,-48); ctx.lineTo(0,-4); ctx.stroke(); ctx.beginPath(); ctx.arc(-6,-26,2,0,6.28); ctx.arc(6,-26,2,0,6.28); ctx.fillStyle='#d8b24a'; ctx.fill();
  rr(30,-46,28,24,2); outlineFill('#f6efd8',2.2); ctx.strokeStyle='rgba(120,80,40,.6)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(44,-46); ctx.lineTo(44,-22); ctx.moveTo(30,-34); ctx.lineTo(58,-34); ctx.stroke();
  rr(-60,-46,22,24,2); outlineFill('#f6efd8',2.2); ctx.beginPath(); ctx.moveTo(-49,-46); ctx.lineTo(-49,-22); ctx.moveTo(-60,-34); ctx.lineTo(-38,-34); ctx.stroke();
  // 기와 지붕 (처마 끝이 살짝 올라가요)
  ctx.beginPath(); ctx.moveTo(-104,-46); ctx.quadraticCurveTo(-92,-52,-82,-62); ctx.quadraticCurveTo(0,-112,82,-62); ctx.quadraticCurveTo(92,-52,104,-46); ctx.quadraticCurveTo(0,-62,-104,-46); ctx.closePath(); outlineFill(v?'#4f6a78':'#4f5e78',3.2);
  ctx.strokeStyle='rgba(255,255,255,.18)'; ctx.lineWidth=2; for(let k=-70;k<=70;k+=14){ ctx.beginPath(); ctx.moveTo(k,-68+Math.abs(k)*0.18); ctx.lineTo(k*1.12,-52+Math.abs(k)*0.1); ctx.stroke(); }
  ctx.fillStyle='#f1ecdc'; for(let k=-98;k<=98;k+=14){ ctx.beginPath(); ctx.arc(k,-48+Math.abs(k)*0.02,2.4,0,6.28); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(0,-84,30,4,0,0,6.28); ctx.fillStyle='rgba(255,255,255,.22)'; ctx.fill();
  ctx.beginPath(); ctx.arc(-92,-34,14,0,6.28); ctx.fillStyle='rgba(255,220,130,.22)'; ctx.fill(); rr(-98,-44,12,18,6); outlineFill('#ffd98a',2.2);
  ctx.restore(); }
/* ---- 그리기: 문틀 · 큰 문 ---- */
function joDrawFrame(x,y,s,t,mode){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); softShadow(ctx,0,16,66,12,0.32);
  ctx.save(); rr(-34,-62,68,68,3); ctx.clip();
  if(mode==='locked'){ const g=ctx.createLinearGradient(0,-62,0,6); g.addColorStop(0,'#9a9084'); g.addColorStop(1,'#6e665a'); ctx.fillStyle=g; ctx.fillRect(-34,-62,68,68); ctx.fillStyle='rgba(255,255,255,.10)'; for(let k=0;k<4;k++) ctx.fillRect(-30+k*16,-58+((t*10+k*13)%60),3,8); }
  else { const g=ctx.createLinearGradient(0,-62,0,6); if(mode==='back'){ g.addColorStop(0,'#fdecbd'); g.addColorStop(1,'#e8b672'); } else { g.addColorStop(0,'#eafcf3'); g.addColorStop(1,'#8fd6c4'); } ctx.fillStyle=g; ctx.fillRect(-34,-62,68,68);
    const pu=0.5+0.5*Math.sin(t*3); ctx.beginPath(); ctx.arc(0,-26,16+pu*5,0,6.28); ctx.fillStyle='rgba(255,255,255,.5)'; ctx.fill();
    if(!lowfx()) for(let k=0;k<9;k++){ const a=t*1.5+k*0.75, px=Math.sin(a*1.3+k)*26, py=-28+Math.cos(a+k*2)*30, q=0.5+0.5*Math.sin(t*5+k*2); ctx.save(); ctx.translate(px,py); ctx.rotate(a); ctx.globalAlpha=0.5+0.5*q; ctx.beginPath(); for(let i=0;i<8;i++){ const r=i%2?1.6:5.2, an=i*Math.PI/4; ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r); } ctx.closePath(); ctx.fillStyle=k%2?'#fff':'#bff5ff'; ctx.fill(); ctx.restore(); } }
  ctx.restore();
  rr(-58,6,38,13,4); outlineFill('#bdb7a8',2.6); rr(20,6,38,13,4); outlineFill('#bdb7a8',2.6);
  rr(-48,-66,15,76,3); outlineFill('#a06f3e',3); rr(33,-66,15,76,3); outlineFill('#a06f3e',3); ctx.fillStyle='rgba(255,255,255,.2)'; ctx.fillRect(-45,-62,3,66); ctx.fillRect(36,-62,3,66);
  rr(-62,-82,124,18,4); outlineFill('#8d5e34',3); rr(-54,-92,14,12,3); outlineFill('#7a4e2a',2.6); rr(40,-92,14,12,3); outlineFill('#7a4e2a',2.6); ctx.fillStyle='rgba(255,255,255,.18)'; ctx.fillRect(-58,-80,116,3);
  rr(37,-44,9,15,1); outlineFill('#f6efd8',1.6); ctx.strokeStyle='rgba(120,90,60,.55)'; ctx.lineWidth=1; for(let k=0;k<3;k++){ ctx.beginPath(); ctx.moveTo(39,-41+k*4); ctx.lineTo(44,-41+k*4); ctx.stroke(); }
  if(mode==='locked'){ const sw=Math.sin(t*2)*1.2; ctx.beginPath(); ctx.moveTo(-46,-34); ctx.quadraticCurveTo(0,-20+sw,46,-34); ctx.lineWidth=7; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=4; ctx.strokeStyle='#cfa95a'; ctx.stroke();
    for(const px of[-26,24]){ ctx.save(); ctx.translate(px,-27+(px<0?0:1)); ctx.rotate(sw*0.05); ctx.beginPath(); ctx.moveTo(-3,0); ctx.lineTo(3,0); ctx.lineTo(4,6); ctx.lineTo(0,9); ctx.lineTo(-4,6); ctx.closePath(); outlineFill('#fbf5e2',1.6); ctx.restore(); }
    ctx.save(); ctx.translate(0,-18+sw*0.5); ctx.beginPath(); ctx.arc(0,-3,6,Math.PI,0); ctx.lineWidth=3.6; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=1.8; ctx.strokeStyle='#e8e0c8'; ctx.stroke(); rr(-8,-3,16,13,3); outlineFill('#d8b24a',2.2); ctx.beginPath(); ctx.arc(0,3,2,0,6.28); ctx.fillStyle=INK; ctx.fill(); ctx.restore(); }
  ctx.restore(); }
let _joImg={}; function joGateImg(mode){ if(_joImg[mode]) return _joImg[mode]; const [c,x]=mkCanvas(90,90,2); withCtx(x,()=>joDrawFrame(45,76,0.82,0,mode)); return (_joImg[mode]=c.toDataURL()); }
function joDrawYard(x,y,t){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,18,70,12,0.32);
  rr(-52,-52,104,62,4); outlineFill('#8c8574',3); rr(-40,-46,80,54,3); ctx.fillStyle='#3e4a66'; ctx.fill(); ctx.fillStyle='rgba(143,214,255,.25)'; ctx.fillRect(-40,-46,80,54);
  ctx.save(); ctx.translate(-40,-46); ctx.transform(0.35,0.12,0,1,0,0); rr(0,0,36,54,3); outlineFill('#a8703c',2.8); ctx.restore(); ctx.save(); ctx.translate(40,-46); ctx.transform(0.35,-0.12,0,1,0,0); rr(-36,0,36,54,3); outlineFill('#a8703c',2.8); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-78,-50); ctx.quadraticCurveTo(-66,-58,-54,-70); ctx.quadraticCurveTo(0,-104,54,-70); ctx.quadraticCurveTo(66,-58,78,-50); ctx.quadraticCurveTo(0,-62,-78,-50); ctx.closePath(); outlineFill('#4f5e78',3);
  if(!lowfx()){ joFlame(-62,-30,0.6,t,0.9); joFlame(62,-30,0.6,t+1,0.9); } ctx.restore(); }
/* ---- 그리기: 조선 적 (설계서 '적 7종' 중 4종 · 서부 무법자 AI 를 가져와 모습과 몸짓만 바꿈) ---- */
function joDrawFoe(e,t){ if('ghuKkJ'.includes(e.jk)) return joDrawFoe2(e,t); ctx.save(); if(e.hit>0) ctx.globalAlpha=0.72; const b=Math.sin(t*6+e.ph)*1.6, k=e.jk; ctx.translate(e.x,e.y);
  if(k==='p'&&e.sw>0){ const q=1-e.sw/0.7; ctx.beginPath(); ctx.arc(0,0,84*(0.4+0.6*q),0,6.28); ctx.fillStyle='rgba(255,214,90,'+(0.12+0.2*q)+')'; ctx.fill(); ctx.setLineDash([8,6]); ctx.lineWidth=3; ctx.strokeStyle='rgba(255,170,40,.85)'; ctx.beginPath(); ctx.arc(0,0,84,0,6.28); ctx.stroke(); ctx.setLineDash([]); }
  if(k==='d'&&e.st==='wind'){ ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(e.dvx*130,e.dvy*130); ctx.lineWidth=14; ctx.lineCap='round'; ctx.strokeStyle='rgba(255,214,90,.35)'; ctx.stroke(); ctx.lineWidth=3; ctx.strokeStyle='rgba(255,170,40,.8)'; ctx.stroke(); }
  if(e.face<0) ctx.scale(-1,1);
  if(k==='p'){ softShadow(ctx,0,15,15,5,0.3); ell(-5,14,4.6,3.2,'#2c2a32',2); ell(5,14,4.6,3.2,'#2c2a32',2);
    ctx.save(); ctx.translate(14,-4+b); ctx.rotate(e.sw>0?-1.5+(1-e.sw/0.7)*2.6:0.25+Math.sin(t*5+e.ph)*0.06); rr(-2.4,-28,5,34,2.4); outlineFill('#b98450',2.2); rr(-3,-30,6,6,2); outlineFill('#8a5a38',1.8); ctx.restore();
    rr(-11,-4+b,22,18,6); outlineFill('#3f4a63',2.8); ctx.fillStyle='#d8b24a'; ctx.fillRect(-11,5+b,22,3); ell(0,-14+b,11,10.5,'#f3d6b6',2.6); ell(-4,-13+b,1.7,2.2,INK,0); ell(4,-13+b,1.7,2.2,INK,0);
    ctx.beginPath(); ctx.ellipse(0,-20+b,18,6,0,0,6.28); outlineFill('#2f2f38',2.8); ctx.beginPath(); ctx.ellipse(0,-24+b,9,9,0,Math.PI,0); ctx.closePath(); outlineFill('#2f2f38',2.8); ctx.fillStyle='rgba(255,255,255,.22)'; ctx.beginPath(); ctx.ellipse(-3,-30+b,4,2,-0.3,0,6.28); ctx.fill(); }
  else if(k==='d'){ softShadow(ctx,0,15,16,5,0.3); const sq=e.st==='dash'?0.88:1;
    ell(-6,14,5,3.4,'#4a6a50',2); ell(6,14,5,3.4,'#4a6a50',2); ctx.save(); ctx.scale(1,sq);
    ctx.save(); ctx.translate(15,-2+b); ctx.rotate(e.st==='wind'?-1.2:0.4); rr(-3,-24,7,32,3); outlineFill('#b98450',2.2); for(const yy of[-20,-13,-6]){ ctx.beginPath(); ctx.arc(0.5,yy,1.8,0,6.28); ctx.fillStyle='#d9d9d2'; ctx.fill(); } ctx.restore();
    ell(0,4+b,13,13,'#8fc46e',2.8); ell(0,8+b,8,7,'#cfe8a8',0); rr(-12,6+b,24,8,3); outlineFill('#e0b040',2.2); ctx.strokeStyle='rgba(60,40,20,.7)'; ctx.lineWidth=1.6; for(const dx of[-7,0,7]){ ctx.beginPath(); ctx.moveTo(dx,7+b); ctx.lineTo(dx+1,13+b); ctx.stroke(); }
    ell(0,-10+b,12.5,11.5,'#8fc46e',2.8); ctx.beginPath(); ctx.moveTo(-3,-21+b); ctx.lineTo(0,-31+b); ctx.lineTo(3,-21+b); ctx.closePath(); outlineFill('#fff2c8',2.2);
    ctx.fillStyle='#3b4a6a'; for(const dx of[-9,-5,5,9]){ ctx.beginPath(); ctx.arc(dx,-19+b,3.2,0,6.28); ctx.fill(); } for(const sx of[-4.5,4.5]){ ell(sx,-11+b,3.4,3.8,'#fff',1.6); ell(sx+0.8,-10.4+b,1.6,1.8,INK,0); }
    ctx.beginPath(); ctx.arc(0,-5+b,4.6,0.15,3.0); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(-3.4,-3.4+b); ctx.lineTo(-1.6,-3+b); ctx.lineTo(-2.4,-0.6+b); ctx.closePath(); ctx.moveTo(3.4,-3.4+b); ctx.lineTo(1.6,-3+b); ctx.lineTo(2.4,-0.6+b); ctx.closePath(); ctx.fill(); ctx.restore(); }
  else if(k==='f'){ softShadow(ctx,0,15,14,5,0.3);
    ctx.save(); ctx.translate(-12,6+b); ctx.rotate(-0.6+Math.sin(t*4+e.ph)*0.15); ctx.beginPath(); ctx.ellipse(0,0,11,6.4,0,0,6.28); outlineFill('#ee9a4a',2.6); ctx.beginPath(); ctx.ellipse(-7,0,5,4,0,0,6.28); ctx.fillStyle='#fff6e4'; ctx.fill(); ctx.restore();
    ell(-4,14,3.6,2.8,'#c46a28',2); ell(5,14,3.6,2.8,'#c46a28',2); ell(0,5+b,10,10,'#f2a456',2.8); ell(0,8+b,5.4,5.6,'#fff6e4',0);
    for(const sx of[-1,1]){ ctx.beginPath(); ctx.moveTo(sx*5,-12+b); ctx.lineTo(sx*10,-25+b); ctx.lineTo(sx*13,-10+b); ctx.closePath(); outlineFill('#f2a456',2.4); ctx.beginPath(); ctx.moveTo(sx*7,-13+b); ctx.lineTo(sx*10,-21+b); ctx.lineTo(sx*11,-12+b); ctx.closePath(); ctx.fillStyle='#fff6e4'; ctx.fill(); }
    ell(0,-8+b,12,10.5,'#f2a456',2.8); ell(0,-4+b,8,5.4,'#fff6e4',0); ell(0,-5+b,2,1.5,INK,0); for(const sx of[-4.6,4.6]){ ctx.beginPath(); ctx.arc(sx,-10+b,2.1,0.2,2.9); ctx.lineWidth=1.8; ctx.strokeStyle=INK; ctx.stroke(); }
    joFlame(15,-16+b-Math.sin(t*5+e.ph)*3,0.62+(e.fire<0.5?0.25:0),t+e.ph,1); }
  else { softShadow(ctx,0,13,12,4,0.3); const run=Math.sin(t*16+e.ph)*1.6;
    ctx.save(); ctx.translate(-10,4+b); ctx.rotate(-0.5); rr(-9,-3,16,6,3); outlineFill('#2f2f38',2.2); ctx.restore();
    ell(-4,12+run,3.4,2.6,'#2f2f38',1.8); ell(5,12-run,3.4,2.6,'#2f2f38',1.8); ell(0,3+b,10.5,9,'#f0b45a',2.8); ell(0,6+b,6,5.4,'#fff6e4',0); ctx.strokeStyle=INK; ctx.lineWidth=2.2; for(const dx of[-6,-1,5]){ ctx.beginPath(); ctx.moveTo(dx,-2+b); ctx.lineTo(dx+1,3+b); ctx.stroke(); }
    for(const sx of[-1,1]){ ell(sx*8,-14+b,4.4,4.4,'#f0b45a',2.4); ell(sx*8,-14+b,2,2,'#fff6e4',0); } ell(0,-6+b,12,10,'#f0b45a',2.8); ctx.strokeStyle=INK; ctx.lineWidth=2.2; for(const dx of[-4,0,4]){ ctx.beginPath(); ctx.moveTo(dx,-15+b); ctx.lineTo(dx,-11+b); ctx.stroke(); }
    ell(0,-2+b,7,5,'#fff6e4',0); ell(0,-4+b,2.2,1.6,INK,0); for(const sx of[-4.6,4.6]){ ell(sx,-8+b,1.8,2.3,INK,0); } }
  ctx.restore();
  if(e.hp<e.max){ const w=30; ctx.fillStyle=INK; ctx.fillRect(e.x-w/2-1,e.y-40,w+2,6); ctx.fillStyle='#8fe3a8'; ctx.fillRect(e.x-w/2,e.y-39,w*clamp(e.hp/e.max,0,1),4); } }
/* ---- 적 몸짓 (포졸: 곤장 휘두르기 · 도깨비: 두 번 돌진 · 불여우: 여우불 + 한 번 순간이동 · 호랑이 새끼: 빠른 돌진) ---- */
function joSpawn(g){ g.on=true; const n=g.n;
  for(let k=0;k<n;k++){ const a=k/n*6.28+g.id, kind=g.t[k]||'p', hp=JO_HP[kind];
    WD.en.push({g:g.id,x:g.x+Math.cos(a)*50,y:g.y+Math.sin(a)*40,hx:g.x,hy:g.y,hp,max:hp,r:kind==='c'?12:(kind==='h'?18:14),col:'#9fd0ff',reg:2,lead:false,star:false,jo:1,jk:kind,spd:JO_SPD[kind],fire:1+Math.random()*1.2,agg:false,hit:0,face:1,wt:Math.random()*3,wx:g.x,wy:g.y,ph:Math.random()*6,cd:0.6+Math.random()*0.8,sw:0,st:'',n:0}); } }
function joAI(e,dt,D,h){ if(e.jbo||e.jk==='k') return joBossAI(e,dt,D,h); const dx=h.x-e.x, dy=h.y-e.y, d=Math.hypot(dx,dy)||1, ux=dx/d, uy=dy/d, safe=Math.hypot(h.x-JO_TOWN.x,(h.y-JO_TOWN.y)/0.86)<JO_TOWN.r*0.85;
  if(d<330) e.agg=true; if(Math.hypot(e.x-e.hx,e.y-e.hy)>620||d>760||safe) e.agg=false;
  e.cd=Math.max(0,(e.cd||0)-dt);
  if(!e.agg){ e.sw=0; e.st=''; e.wt-=dt; if(e.wt<=0){ e.wt=1.5+Math.random()*2.5; e.wx=e.hx+rand(-110,110); e.wy=e.hy+rand(-90,90); } const wx=e.wx-e.x, wy=e.wy-e.y, wl=Math.hypot(wx,wy); if(wl>6){ e.x+=wx/wl*e.spd*0.45*dt; e.y+=wy/wl*e.spd*0.45*dt; e.face=wx>=0?1:-1; } return; }
  if(e.jk!=='d'||e.st!=='dash') e.face=dx>=0?1:-1;
  const go=(m,sx,sy)=>{ e.x+=sx*m*e.spd*dt; e.y+=sy*m*e.spd*dt; };
  if(e.jk==='g'||e.jk==='h'||e.jk==='u') return joAI2(e,dt,D,h,d,ux,uy,go);
  if(e.jk==='p'){
    if(e.sw>0){ e.sw-=dt; if(e.sw<=0){ if(Math.hypot(h.x-e.x,h.y-e.y)<88) wHurtHero(1); D.fx.push({k:'poof',x:e.x+ux*40,y:e.y+uy*40,t:0}); sfx.hit(); e.cd=1.6; } }
    else if(d>66) go(1,ux,uy); else if(e.cd<=0) e.sw=0.7; }
  else if(e.jk==='d'){
    if(e.st==='wind'){ e.sw-=dt; if(e.sw<=0){ e.st='dash'; e.sw=0.34; e.hitOnce=false; } }
    else if(e.st==='dash'){ e.sw-=dt; e.x+=e.dvx*340*dt; e.y+=e.dvy*340*dt; if(!e.hitOnce&&Math.hypot(h.x-e.x,h.y-e.y)<26){ e.hitOnce=true; wHurtHero(1); } if(e.sw<=0){ e.n++; if(e.n>=2){ e.st='rest'; e.sw=1.3; e.n=0; } else { e.st='wind'; e.sw=0.35; e.dvx=ux; e.dvy=uy; } } }
    else if(e.st==='rest'){ e.sw-=dt; if(e.sw<=0){ e.st=''; e.cd=0.5; } }
    else if(d>230||e.cd>0){ if(d>150) go(1,ux,uy); else go(-0.4,ux,uy); } else { e.st='wind'; e.sw=0.5; e.dvx=ux; e.dvy=uy; e.n=0; } }
  else if(e.jk==='f'){
    if(d>230) go(1,ux,uy); else if(d<150) go(-0.8,ux,uy); else { const s=Math.sin(e.ph*1.3+e.g)*0.7; e.x+=-uy*s*e.spd*dt; e.y+=ux*s*e.spd*dt; }
    e.fire-=dt; if(e.fire<=0&&d<340){ e.fire=1.7+Math.random()*0.7; D.esh.push({x:e.x,y:e.y-14,vx:ux*155,vy:uy*155,life:2.6,k:'fire'}); if(thrW('es',0.12)) sfx.eshot(); }
    if(!e.blinked&&e.hp<e.max*0.6){ e.blinked=true; const a=Math.random()*6.28; D.fx.push({k:'poof',x:e.x,y:e.y,t:0}); e.x=h.x+Math.cos(a)*170; e.y=h.y+Math.sin(a)*140; e._ox=null; D.fx.push({k:'poof',x:e.x,y:e.y,t:0}); } }
  else { // 까치호랑이 새끼
    if(e.bk>0){ e.bk-=dt; go(-0.7,ux,uy); } else { go(d>40?1:0.3,ux,uy); if(d<24&&e.cd<=0){ wHurtHero(1); e.cd=1.1; e.bk=0.45; } } } }
/* ---- 문 · 장면 전환 · 미니맵 · 이름 ---- */
function joDrawGatePoi(p,t){ const st=joGateInfo(), x=p.x, y=p.y, mode=st.open?'open':'locked';
  joDrawFrame(x,y+8,1.15,t,mode);
  wPlate(x,y-112,'낡은 문틀 · 조선',st.open?'#d8f5c0':'#fff4c8');
  if(st.open) wPlate(x,y-90,'들어가 볼까요?','#d8f5c0');
  else { wPlate(x,y-90,'잠김 · 단서 '+st.clueN+'/3 · Lv'+st.lv+'/'+st.needLv,'#ffd0a0'); } }
function joDrawBackPoi(p,t){ joDrawFrame(p.x,p.y+8,1.15,t,'back'); wPlate(p.x,p.y-112,'황야로 돌아가는 문'); }
function joMapName(map,x,y){ return awMap(map)?AW_CFG[map].name+' · '+awZoneName(map,x,y):(map==='rdd'||map==='rdf')?RD_NAME[map][0]+' · 사거리':map==='town'?'먼지마을 · '+TOWN_AREA[townAreaAt(x,y)]:map==='star'?'별나라':(map==='jo'?JO_RN[joRegAt(x,y)]:W_RN[wRegAt(map,x,y)]); }
function joMiniDeco(mw,mh){ const M=WMAPS.jo, sx=mw/M.w, sy=mh/M.h; ctx.lineCap='round'; ctx.lineJoin='round';
  for(const pts of JO_ROADS){ ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0]*sx,p[1]*sy):ctx.moveTo(p[0]*sx,p[1]*sy)); ctx.lineWidth=2.4; ctx.strokeStyle='#efe2ba'; ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(JO_TOWN.x*sx,JO_TOWN.y*sy,JO_TOWN.r*sx,JO_TOWN.r*0.86*sy,0,0,6.28); ctx.fillStyle='rgba(240,230,200,.8)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(960*sx,1330*sy,100*sx,62*sy,0,0,6.28); ctx.fillStyle='#7fc0c4'; ctx.fill();
  ctx.strokeStyle='rgba(60,50,40,.75)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(1850*sx,300*sy); ctx.lineTo(1850*sx,1500*sy); ctx.moveTo(1500*sx,600*sy); ctx.lineTo(1850*sx,600*sy); ctx.stroke();
  ctx.strokeStyle='rgba(60,50,40,.6)'; ctx.strokeRect(1960*sx,560*sy,580*sx,700*sy); const w=save.w;
  if(!w.jo.mid){ ctx.beginPath(); ctx.arc(JO_MID.x*sx,JO_MID.y*sy,3.4,0,6.28); ctx.fillStyle='#e0b040'; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle=INK; ctx.stroke(); }
  if(!w.jo.boss){ ctx.beginPath(); ctx.arc(JO_BOSS.x*sx,JO_BOSS.y*sy,4.2,0,6.28); ctx.fillStyle='#8fdcff'; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle=INK; ctx.stroke(); } }
function joTransDraw(t){ const D=WD; let q,mode,s; if(D.tr){ q=clamp(D.tr.t/0.9,0,1); mode='out'; s=D.tr; } else if(D.fadeIn&&D.fadeIn.t<0.85){ q=clamp(D.fadeIn.t/0.85,0,1); mode='in'; s=D.fadeIn; } else return;
  const gx=s.sx-D.cam.x, gy=s.sy-D.cam.y, big=Math.hypot(W,H)*1.05, e=q*q*(3-2*q), R=mode==='out'?big*(1-e):big*e;
  ctx.save(); ctx.fillStyle='#f4ead0'; ctx.strokeStyle='#f4ead0'; if(R>0.5){ const rb=big*2; ctx.beginPath(); ctx.arc(gx,gy,R+rb/2,0,6.28); ctx.lineWidth=rb; ctx.stroke(); ctx.beginPath(); ctx.arc(gx,gy,R+rb/2,3.14,9.43); ctx.stroke(); } else ctx.fillRect(0,0,W,H);
  if(R>2&&R<big*0.98){ ctx.beginPath(); ctx.arc(gx,gy,R,0,6.28); ctx.lineWidth=16; ctx.strokeStyle='rgba(143,214,196,.55)'; ctx.stroke(); ctx.lineWidth=5; ctx.strokeStyle='#fff'; ctx.stroke();
    if(!lowfx()) for(let k=0;k<12;k++){ const a=t*1.4+k*0.52, px=gx+Math.cos(a)*(R+(k%3)*7), py=gy+Math.sin(a)*(R+(k%3)*7); ctx.save(); ctx.translate(px,py); ctx.rotate(a); ctx.beginPath(); for(let i=0;i<8;i++){ const r=i%2?2:6.4, an=i*Math.PI/4; ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r); } ctx.closePath(); ctx.fillStyle=k%2?'#fff':'#bff5ff'; ctx.fill(); ctx.lineWidth=1; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore(); } }
  const ta=mode==='out'?clamp((q-0.55)*3.2,0,1):clamp(1-q*2.4,0,1); if(ta>0&&s.txt){ ctx.globalAlpha=ta; woodPlate(W/2-110,H/2-24,220,48); T(mode==='out'?(D.tr.dir==='in'?'조선 차원으로…':'황야로…'):s.txt,W/2,H/2,20,'#fff4c8','center',4); ctx.globalAlpha=1; }
  ctx.restore(); }

Object.assign(window.__w,{joStep,joBusy,joGateInfo,joGateOpen,joObs,joRegAt,joDevStart,wJoStartTrans,wEnterJoseon,wLeaveJoseon,joSpawn,JO_ARR,JO_BACK,JO_CHEST,JO_CAMPS,JO_GROUPS,JO_YARD,JO_TOWN,setJoForce:v=>{ JO_FORCE=!!v; },});
Object.defineProperty(window.__w,'joForce',{get:()=>JO_FORCE,configurable:true});
