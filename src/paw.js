/* ===== v18-13 · 1막 첫 사건 전용: 새 넓은 황야 (사막 갈림길 그림체) =====
   먼지마을 문을 나서면 예전 황야 대신 이 지도로 와요 (1막 진행 중에만 · window.__noA1W 면 예전 그대로).
   · 길이 자유롭게 갈라져요: 굽은 길 · 갈림길 · 막다른 길 · 돌아오는 고리 · 넓고 좁은 길
   · 무리가 끝없이 몰려와요 (종류 섞임 · 마물 대장) · 화면 위 적 수 상한
   · 작은 사건 3곳(멈춘 역마차 · 무법자 캠프 · 흩어진 단서) → 단서 3개 → 빈털터리 밥 은신처 → 넓은 보스 아레나
   · 적을 많이 물리치면 보급 상자가 떨어져요 → 화려한 무기(개틀링 · 산탄 폭풍 · 연쇄 번개 · 로켓 다발)
   그림은 전부 코드로 그려요. */
WMAPS.a1w={w:4200,h:2800,name:'뜨거운 황야'};
const AW_GATE={x:96,y:1500}, AW_ARR={x:300,y:1500}, AW_AMB={x:760,y:1420}, AW_BOSS={x:3960,y:330}, AW_BAR={x:3560,y:800};
const AW_ROADS=[
  {n:'main',hw:66,p:[[0,1500],[300,1500],[560,1450],[820,1380],[1150,1420],[1480,1310],[1880,1210],[2300,1250],[2700,1160],[3080,1100],[3480,920],[3880,830],[4200,800]]},
  {n:'north',hw:46,p:[[1150,1420],[1230,1150],[1190,880],[1330,600],[1640,430],[2060,360]]},
  {n:'south',hw:54,p:[[820,1380],[860,1720],[1040,2030],[1380,2240],[1800,2310],[2210,2210]]},
  {n:'loop',hw:40,p:[[2300,1250],[2370,1580],[2260,1920],[2210,2210]]},
  {n:'canyon',hw:36,p:[[2700,1160],[2900,1480],[3130,1790],[3230,2150]]},
  {n:'trail',hw:28,p:[[2060,360],[2560,450],[2880,720],[3080,1100]]},
  {n:'spur',hw:30,p:[[1880,1210],[1950,960],[2120,800]]},
  {n:'boss',hw:46,p:[[3480,920],[3620,640],[3800,450],[3960,330]]},
  {n:'west',hw:34,p:[[560,1450],[480,1150],[700,980],[1000,1030],[1150,1420]]},
  {n:'se',hw:38,p:[[2210,2210],[2650,2350],[3050,2420],[3480,2300],[3800,2050],[3950,1700]]}
];
const AW_INC={wagon:{x:1480,y:2262,n:'멈춘 역마차',r:300},camp:{x:2080,y:470,n:'무법자 캠프',r:330},clue:{x:3230,y:2200,n:'흩어진 단서',r:260}};
const AW_CLUES=[[3120,2250],[3330,2110],[3270,2330]];
const AW_ORDER=['wagon','camp','clue'];
const AW_PW={gat:{n:'개틀링',col:'#ffc93c',d:'총알 비가 쏟아져요'},sg:{n:'산탄 폭풍',col:'#ff9f40',d:'부채꼴로 아홉 줄기'},chain:{n:'연쇄 번개',col:'#9fe8ff',d:'번개가 적을 줄줄이'},rkt:{n:'로켓 다발',col:'#ffb347',d:'따라가서 펑!'}};
const AW_PW_ORD=['gat','sg','chain','rkt'], AW_PW_T=18;
function awWant(){ return !window.__noA1W&&a1On(); }
function awOn(){ return !!(WD&&WD.map==='a1w'); }
function awSv(){ const a=a1S(); if(!a.aw||typeof a.aw!=='object') a.aw={inc:{wagon:0,camp:0,clue:0},cl:[0,0,0],kills:0,sup:0,amb:0}; const A=a.aw; A.inc=Object.assign({wagon:0,camp:0,clue:0},A.inc||{}); A.cl=A.cl||[0,0,0]; return A; }
function awDoneN(){ const A=awSv(); return AW_ORDER.filter(k=>A.inc[k]>=2).length; }
function awCap(){ return lowfx()?20:28; }
/* ---- 길: 부드러운 곡선 표본 (200px 칸) ---- */
let AW_R=null;
function awSpl(P,step){ const out=[], n=P.length; for(let i=0;i<n-1;i++){ const p0=P[Math.max(0,i-1)], p1=P[i], p2=P[i+1], p3=P[Math.min(n-1,i+2)], L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]), m=Math.max(2,Math.ceil(L/step));
    for(let s=0;s<m;s++){ const t=s/m, t2=t*t, t3=t2*t; out.push([0.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),0.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)]); } }
  out.push(P[n-1].slice()); return out; }
function awRoads(){ if(AW_R) return AW_R; const L=[], G={}; AW_ROADS.forEach((r,ri)=>{ const S=awSpl(r.p,18); r.S=S; S.forEach((p,i)=>{ const w=r.hw*(0.92+0.14*Math.sin(i*0.21+ri)); const q={x:p[0],y:p[1],hw:w,ri}; L.push(q); const k=Math.floor(q.x/200)+','+Math.floor(q.y/200); (G[k]=G[k]||[]).push(q); }); });
  return (AW_R={L,G}); }
function awRoadD(x,y){ const R=awRoads(), bx=Math.floor(x/200), by=Math.floor(y/200); let best=1e9; for(let j=by-1;j<=by+1;j++) for(let i=bx-1;i<=bx+1;i++){ const a=R.G[i+','+j]; if(a) for(const q of a){ const d=Math.hypot(x-q.x,y-q.y)-q.hw; if(d<best) best=d; } } return best; }
function awOnRoad(x,y,m){ return awRoadD(x,y)<(m||0); }
function awKeep(){ const L=[[AW_GATE.x,AW_GATE.y,250],[AW_ARR.x,AW_ARR.y,200],[AW_BOSS.x,AW_BOSS.y,270],[AW_BAR.x,AW_BAR.y,110],[2120,800,120]]; for(const k in AW_INC) L.push([AW_INC[k].x,AW_INC[k].y,k==='camp'?250:200]); for(const c of AW_CLUES) L.push([c[0],c[1],70]); return L; }
const AW_SIGN={aws0:[['무법자 언덕',0,-1],['밥의 협곡',1,0],['먼지마을',-1,0]],aws1:[['역마차 길',0,1],['먼지마을',-1,0],['깊은 황야',1,0]],aws2:[['바람 협곡',0,1],['밥의 협곡',1,0],['먼지마을',-1,0]],aws3:[['버려진 풍차',0,-1],['밥의 협곡',1,0],['역마차 길',-1,0]]};
function awObs(){ const M=WMAPS.a1w, rnd=seeded(1813), L=[], keep=awKeep(); for(const k in AW_SIGN) RD_SIGN[k]=AW_SIGN[k];
  const add=(x,y,r,k,o)=>L.push(Object.assign({x,y,r,k,rd:1,reg:0},o||{}));
  add(1260,1300,9,'sign',{b:'aws0'}); add(905,1290,9,'sign',{b:'aws1'}); add(2780,1060,9,'sign',{b:'aws2'}); add(1960,1110,9,'sign',{b:'aws3'});
  for(let gy=60;gy<M.h-40;gy+=96) for(let gx=50;gx<M.w-40;gx+=96){ const x=gx+rnd()*60, y=gy+rnd()*56, k=rnd(), pr=rnd(); const rdd=awRoadD(x,y); if(rdd<34) continue; if(keep.some(p=>Math.hypot(p[0]-x,p[1]-y)<p[2])) continue;
    if(pr>(rdd<120?0.2:0.34)) continue; const t=k<0.34?'sag':(k<0.52?'bcac':(k<0.76?'rock':(k<0.88?'dtree':'brush')));
    add(x,y,{sag:12,bcac:10,rock:14,dtree:10,brush:9}[t],t,{s:0.85+rnd()*0.4,v:Math.floor(rnd()*3)}); }
  const G={}; for(const o of L){ const key=Math.floor(o.x/200)+','+Math.floor(o.y/200); (G[key]=G[key]||[]).push(o); } return {L,G}; }
let AW_DECO=null;
function awDeco(){ if(AW_DECO) return AW_DECO; const M=WMAPS.a1w, rnd=seeded(18131), L=[], OG={}, keep=awKeep(); const O=wObs('a1w');
  const occAdd=(x,y,r)=>{ const k=Math.floor(x/150)+','+Math.floor(y/150); (OG[k]=OG[k]||[]).push({x,y,r}); };
  const occHit=(x,y,r)=>{ const bx=Math.floor(x/150), by=Math.floor(y/150); for(let j=by-1;j<=by+1;j++) for(let i=bx-1;i<=bx+1;i++){ const a=OG[i+','+j]; if(a) for(const q of a) if(Math.hypot(q.x-x,(q.y-y)*1.25)<(q.r+r)*0.56) return true; } return false; };
  for(const o of O.L) occAdd(o.x,o.y,o.r+(o.k==='sign'?46:8));
  const add=(x,y,k,o)=>{ const r=RDD_R[k]; if(awRoadD(x,y)<r*0.75+12) return false; if(x<r||y<20||x>M.w-r||y>M.h-10) return false; if(keep.some(p=>Math.hypot(p[0]-x,p[1]-y)<p[2]-30)) return false; if(occHit(x,y,r)) return false;
    occAdd(x,y,r); const it=Object.assign({x,y,k,r,deco:1,s:0.85+rnd()*0.3,v:Math.floor(rnd()*4),f:rnd()<0.5?-1:1},o||{}); L.push(it); return it; };
  const groups=['cclus','rpile','pcac','mesa','dbush','sags','barrelc','rpile','dbush','pcac','cclus','dmound','wheel','barrels','fence','post'];
  for(let gy=40;gy<M.h;gy+=104) for(let gx=40;gx<M.w;gx+=136){ if(rnd()<0.22) continue; const x=gx+(rnd()-0.5)*80, y=gy+(rnd()-0.5)*60; let k=groups[Math.floor(rnd()*groups.length)]; if(k==='mesa'&&rnd()<0.4) k='cclus';
    const it=add(x,y,k,{s:k==='mesa'?1.0+rnd()*0.3:0.85+rnd()*0.3}); if(!it&&k==='mesa') add(x,y,'rpile'); if(rnd()<0.5){ const a=rnd()*6.28, d=46+rnd()*22; add(x+Math.cos(a)*d,y+Math.sin(a)*d*0.7,rnd()<0.5?'dbush':'barrelc',{s:0.7+rnd()*0.25}); } }
  // 길가 띠: 작은 덤불 · 통선인장 · 자갈
  const R=awRoads(); for(let i=0;i<R.L.length;i+=4){ if(rnd()<0.35) continue; const q=R.L[i], nx=R.L[Math.min(R.L.length-1,i+1)], dx=nx.x-q.x, dy=nx.y-q.y, l=Math.hypot(dx,dy)||1, sd=rnd()<0.5?-1:1, k=['dbush','barrelc','rpile','pcac','dbush'][Math.floor(rnd()*5)], off=q.hw+16+RDD_R[k]*0.5+rnd()*20;
    add(q.x-dy/l*off*sd,q.y+dx/l*off*sd,k,{s:0.62+rnd()*0.22}); }
  // 메사는 부딪혀요 (보이지 않는 바위)
  for(const o of L) if(o.k==='mesa'){ const e={x:o.x,y:o.y-4,r:RDD_R.mesa*0.9*o.s,k:'none',rd:1,reg:0}; O.L.push(e); const key=Math.floor(e.x/200)+','+Math.floor(e.y/200); (O.G[key]=O.G[key]||[]).push(e); }
  const G={}; for(const o of L){ const key=Math.floor(o.x/200)+','+Math.floor(o.y/200); (G[key]=G[key]||[]).push(o); } return (AW_DECO={L,G}); }
/* ---- 땅: 512px 조각을 그때그때 그려 두어요 (휴대폰 메모리 절약) ---- */
const AW_CS=512, AW_GS=1.25; let AW_EL=null; const AW_CH=new Map();
function awEls(){ if(AW_EL) return AW_EL; const M=WMAPS.a1w, rnd=seeded(5513), B={}; const put=(o,ext)=>{ const x0=Math.floor((o.x-ext)/AW_CS), x1=Math.floor((o.x+ext)/AW_CS), y0=Math.floor((o.y-ext)/AW_CS), y1=Math.floor((o.y+ext)/AW_CS); for(let j=y0;j<=y1;j++) for(let i=x0;i<=x1;i++){ const k=i+','+j; (B[k]=B[k]||[]).push(o); } };
  const A=M.w*M.h/2.16e6;
  for(let i=0;i<Math.round(90*A);i++){ const o={t:'blob',x:rnd()*M.w,y:rnd()*M.h,rx:70+rnd()*150,ry:40+rnd()*80,rot:rnd()*3,col:['#c9985a','#ecc98a','#d4a866','#f2d8a2','#c28f52'][i%5],a:0.4}; put(o,o.rx*1.3); }
  for(let i=0;i<Math.round(40*A);i++){ const o={t:'blob',x:rnd()*M.w,y:rnd()*M.h,rx:40+rnd()*70,ry:22+rnd()*40,rot:rnd()*3,col:['#e6c388','#c99a58'][i%2],a:0.25}; put(o,o.rx*1.3); }
  for(let i=0;i<Math.round(1900*A);i++){ const o={t:'gr',x:rnd()*M.w,y:rnd()*M.h,rot:-0.45+rnd()*0.3,rx:6+rnd()*16,ry:1.6+rnd()*2.4,col:['#d4ae6c','#e6c88c','#cfa564','#e9cf98','#d8b678'][Math.floor(rnd()*5)]}; put(o,24); }
  for(let i=0;i<Math.round(230*A);i++){ const o={t:'rip',x:rnd()*M.w,y:rnd()*M.h,n:3+Math.floor(rnd()*4),len:50+rnd()*90,ang:(rnd()-0.5)*0.25}; if(awRoadD(o.x+o.len/2,o.y)<20) continue; put(o,o.len+30); }
  for(let i=0;i<Math.round(40*A);i++){ const o={t:'crk',x:rnd()*M.w,y:rnd()*M.h,p:[[rnd()*20-10,rnd()*14],[rnd()*30-15,rnd()*20],[rnd()*26-13,rnd()*30]]}; put(o,40); }
  for(let i=0;i<Math.round(700*A);i++){ const o={t:'peb',x:rnd()*M.w,y:rnd()*M.h,rx:1.2+rnd()*2,ry:0.9+rnd()*1.2,col:['#b98c52','#e9cf9a','#a87c46'][i%3]}; put(o,6); }
  for(let i=0;i<Math.round(260*A);i++){ const o={t:'fl',x:rnd()*M.w,y:rnd()*M.h,col:['#fff4dc','#ffd76a','#f7c08a'][Math.floor(rnd()*3)]}; if(awRoadD(o.x,o.y)<6) continue; put(o,4); }
  return (AW_EL=B); }
function awChunk(i,j){ const k=i+','+j; let c=AW_CH.get(k); if(c){ AW_CH.delete(k); AW_CH.set(k,c); return c; }
  const [cv,x]=mkCanvas(AW_CS,AW_CS,AW_GS), E=awEls()[k]||[], X0=i*AW_CS, Y0=j*AW_CS;
  withCtx(x,()=>{ ctx.fillStyle='#ddb877'; ctx.fillRect(0,0,AW_CS,AW_CS); ctx.save(); ctx.translate(-X0,-Y0);
    for(const o of E){ if(o.t==='blob'){ ctx.save(); ctx.translate(o.x,o.y); ctx.rotate(o.rot); ctx.globalAlpha=o.a; ctx.fillStyle=o.col; ctx.beginPath(); for(let q=0;q<=14;q++){ const an=q/14*6.28, w=1+0.16*Math.sin(an*3+o.x*0.01)+0.1*Math.cos(an*5+o.y*0.02); const X=Math.cos(an)*o.rx*w, Y=Math.sin(an)*o.ry*w; q?ctx.lineTo(X,Y):ctx.moveTo(X,Y); } ctx.closePath(); ctx.fill(); ctx.restore(); } }
    ctx.globalAlpha=0.5; for(const o of E) if(o.t==='gr'){ ctx.save(); ctx.translate(o.x,o.y); ctx.rotate(o.rot); ctx.fillStyle=o.col; ctx.beginPath(); ctx.ellipse(0,0,o.rx,o.ry,0,0,6.28); ctx.fill(); ctx.restore(); } ctx.globalAlpha=1;
    for(const o of E) if(o.t==='rip'){ ctx.save(); ctx.translate(o.x,o.y); ctx.rotate(o.ang); for(let q=0;q<o.n;q++){ const yy=q*7; for(const [dy,col,lw] of[[0,'rgba(150,105,52,.5)',2.4],[2.6,'rgba(255,242,205,.6)',1.8]]){ ctx.beginPath(); for(let u=0;u<=o.len;u+=8) ctx.lineTo(u,yy+dy+Math.sin(u*0.09+q)*2.2); ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.stroke(); } } ctx.restore(); }
    ctx.strokeStyle='rgba(150,110,70,.35)'; ctx.lineWidth=1.4; for(const o of E) if(o.t==='crk'){ ctx.beginPath(); ctx.moveTo(o.x,o.y); for(const p of o.p) ctx.lineTo(o.x+p[0],o.y+p[1]); ctx.stroke(); }
    ctx.globalAlpha=0.45; for(const o of E) if(o.t==='peb'){ ctx.fillStyle=o.col; ctx.beginPath(); ctx.ellipse(o.x,o.y,o.rx,o.ry,0,0,6.28); ctx.fill(); } ctx.globalAlpha=1;
    // 길 (지금 조각에 닿는 길만)
    const near=AW_ROADS.filter(r=>r.S.some(p=>p[0]>X0-120&&p[0]<X0+AW_CS+120&&p[1]>Y0-120&&p[1]<Y0+AW_CS+120));
    const path=(r,off)=>{ const S=r.S; ctx.beginPath(); for(let q=0;q<S.length;q++){ let px=S[q][0], py=S[q][1]; if(off){ const a=S[Math.max(0,q-1)], b=S[Math.min(S.length-1,q+1)], dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1; px+=-dy/l*off; py+=dx/l*off; } q?ctx.lineTo(px,py):ctx.moveTo(px,py); } };
    ctx.lineCap='round'; ctx.lineJoin='round';
    for(const [m,col] of[[2+16,'rgba(170,130,70,.35)'],[2,'#f3e2b4'],[1.2,'#f7ebc6']]) for(const r of near){ path(r,0); ctx.lineWidth=m===2+16?r.hw*2+16:r.hw*m; ctx.strokeStyle=col; ctx.stroke(); }
    ctx.strokeStyle='rgba(170,130,80,.35)'; ctx.lineWidth=3; ctx.setLineDash([22,10]); for(const r of near) for(const o of[-0.38,0.38]){ path(r,r.hw*o); ctx.stroke(); } ctx.setLineDash([]);
    const rnd=seeded(i*131+j*7919+3); const R=awRoads(); for(let q=0;q<70;q++){ const px=X0+rnd()*AW_CS, py=Y0+rnd()*AW_CS; if(awRoadD(px,py)>-6) continue; ctx.beginPath(); ctx.ellipse(px,py,2+rnd()*3,1.5+rnd()*2,0,0,6.28); ctx.fillStyle='rgba(200,170,120,.55)'; ctx.fill(); }
    for(const o of E) if(o.t==='fl'){ ctx.fillStyle=o.col; ctx.beginPath(); ctx.arc(o.x,o.y,2,0,6.28); ctx.fill(); }
    ctx.restore(); });
  AW_CH.set(k,cv); const MAXC=lowfx()?10:16; while(AW_CH.size>MAXC){ const f=AW_CH.keys().next().value; AW_CH.delete(f); } return cv; }
function awDrawFloor(t,x0,x1,y0,y1){ const M=WMAPS.a1w; const i0=Math.max(0,Math.floor(x0/AW_CS)), i1=Math.min(Math.ceil(M.w/AW_CS)-1,Math.floor(x1/AW_CS)), j0=Math.max(0,Math.floor(y0/AW_CS)), j1=Math.min(Math.ceil(M.h/AW_CS)-1,Math.floor(y1/AW_CS));
  for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++) ctx.drawImage(awChunk(i,j),i*AW_CS,j*AW_CS,AW_CS+0.5,AW_CS+0.5);
  // 다음 조각 하나 미리 (움직이는 방향)
  if(!WD.aw||!WD.aw.pre){ const h=WD.h, ni=Math.floor((h.x+h.dx*600)/AW_CS), nj=Math.floor((h.y+h.dy*600)/AW_CS); if(ni>=0&&nj>=0&&ni<Math.ceil(M.w/AW_CS)&&nj<Math.ceil(M.h/AW_CS)&&!AW_CH.has(ni+','+nj)) awChunk(ni,nj); } }
/* ---- 들어가기 · 나가기 ---- */
function awEnter(o){ o=o||{}; const w=save.w; if(WD) w.hp=WD.h.hp; w.map='a1w'; w.x=AW_ARR.x; w.y=AW_ARR.y; wNear0=null; persist(); sfx.click&&sfx.click();
  const a=a1S(); toWild({heal:!!o.heal}); WD.banner=a.st===0?{s:'뜨거운 황야',sub:'마을 문 밖에 무법자 무리! 총은 알아서 쏴요',t:0}:(a.st>=4?{s:'뜨거운 황야 · 사건 지대',sub:'사건을 풀며 단서를 모아요 · 단서가 밥의 은신처를 알려 줘요',t:0}:{s:'뜨거운 황야',sub:'먼지마을 문 앞',t:0});
  if(window.__awLog) window.__awLog.push(['enter',a.st]); }
function awToTown(){ townEnter(); if(window.__awLog) window.__awLog.push(['town']); }
function awR(){ const D=WD; if(!D.aw) D.aw={t:0,spT:1,amb:[],inc:{},crate:null,pw:null,zap:[],rk:[],tw:[],kills0:D.kills,zone:-1,barT:0,lineT:0}; return D.aw; }
function awZone(x,y){ if(x<900) return 0; if(x>3350&&y<1050) return 4; if(y<820&&x<3100) return 2; if(x>2550&&y>1550) return 3; if(y>1850) return 1; return 5; }
const AW_ZN=[['먼지마을 문 앞','갈림길이 여러 갈래로 뻗어요'],['역마차 길','굽은 길 끝에 멈춘 마차'],['무법자 언덕','캠프 연기가 피어올라요'],['바람 협곡','막다른 길 · 반짝이는 무언가'],['밥의 협곡','바퀴 자국이 이어져요'],['황야 한가운데','길이 고리처럼 돌아와요']];
/* ---- 매 프레임 ---- */
function awStep(dt){ const D=WD, h=D.h, A=awSv(), R=awR(), a=a1S(); R.t+=dt;
  // 처치 수
  if(D.kills>R.kills0){ const n=D.kills-R.kills0; R.kills0=D.kills; A.kills+=n; if(A.kills>=awSupNext()&&!R.crate) awDropCrate(); }
  // 지역 이름
  const z=awZone(h.x,h.y); if(z!==R.zone){ if(R.zone>=0&&!D.banner) D.banner={s:AW_ZN[z][0],sub:AW_ZN[z][1],t:0}; R.zone=z; }
  // 회전초
  if(R.tw.length<(lowfx()?3:7)&&Math.random()<dt*2){ const sd=Math.random()<0.5?-1:1; R.tw.push({x:h.x-sd*(W*0.7),y:h.y+rand(-H*0.5,H*0.5),vx:sd*rand(50,95),ph:Math.random()*6,r:rand(12,17)}); }
  for(const q of R.tw){ q.x+=q.vx*dt; q.ph+=dt*Math.abs(q.vx)/14; } R.tw=R.tw.filter(q=>Math.abs(q.x-h.x)<W*0.9);
  // 막힌 길 (밥의 협곡)
  if(!awBossOpen()){ const dx=h.x-AW_BAR.x, dy=h.y-AW_BAR.y, d=Math.hypot(dx,dy); if(d<86){ h.x=AW_BAR.x+dx/(d||1)*86; h.y=AW_BAR.y+dy/(d||1)*86; if(thrW('awbar',2.5)){ jToast('통 바리케이드 · 사건 단서 3개를 모으면 길이 열려요'); sfx.warn&&sfx.warn(); } } }
  // 사건
  if(a.st===0) awAmbStep(dt,R,A,a);
  if(a.st===4) for(const k of AW_ORDER) awIncStep(k,dt,R,A);
  if(a.st===5&&!a.bob&&Math.hypot(h.x-AW_BOSS.x,h.y-AW_BOSS.y)<190&&!window.__noArena&&SC==='wild'&&!R.bossGo){ R.bossGo=1; if(window.__awLog) window.__awLog.push(['arena']); a1BobArena(); return; }
  // 무리
  awHordeStep(dt,R,A,a);
  // 보급 상자 · 화려한 무기
  if(R.crate){ const c=R.crate; c.t+=dt; if(c.t>=c.fall&&!c.land){ c.land=1; D.fx.push({k:'poof',x:c.x,y:c.y,t:0}); D.shake=Math.max(D.shake||0,4); sfx.boom&&sfx.boom(); } if(c.land&&Math.hypot(h.x-c.x,h.y-c.y)<48) awOpenCrate(); }
  { const R1=a1R(); if(a.st===6&&R1.endT>0){ R1.endT-=dt; if(R1.endT<=0) a1EndOv(1); } if(R1.say){ R1.say.t+=dt; if(R1.say.t>R1.say.d) R1.say=null; } }
  for(const z2 of R.zap) z2.t+=dt; R.zap=R.zap.filter(z2=>z2.t<0.22);
  awRocketStep(dt,R);
}
function awBossOpen(){ const a=save.a1; return !!a&&(a.st>=5||a.done); }
/* ---- 무리: 화면 밖에서 길을 따라 몰려와요 ---- */
function awWantN(R,A,a){ if(a.st===0) return 0; const busy=Object.values(R.inc).some(q=>q&&q.on); let n=Math.min(awCap(),16+Math.floor(R.t/6)+awDoneN()*4+Math.floor(A.kills/25)); if(a.st>=1&&a.st<=3) n=Math.min(n,6); if(busy) n=Math.round(n*0.4); if(Math.hypot(WD.h.x-AW_GATE.x,WD.h.y-AW_GATE.y)<380) n=Math.min(n,3); return n; }
function awSpawnPt(){ const h=WD.h, M=WMAPS.a1w, dmin=Math.max(W,H)*0.58+50, R=awRoads();
  for(let tr=0;tr<14;tr++){ const a=Math.random()*6.28, d=dmin+Math.random()*180, x=h.x+Math.cos(a)*d, y=h.y+Math.sin(a)*d; if(x<30||y<30||x>M.w-30||y>M.h-30) continue; if(tr<9){ // 길 위 우선
      const bx=Math.floor(x/200), by=Math.floor(y/200), L=R.G[bx+','+by]; if(!L||!L.length) continue; const q=L[Math.floor(Math.random()*L.length)]; if(Math.hypot(q.x-h.x,q.y-h.y)<dmin) continue; return {x:q.x+rand(-q.hw*0.6,q.hw*0.6),y:q.y+rand(-q.hw*0.6,q.hw*0.6)}; }
    if(!awBossOpen()&&Math.hypot(x-AW_BOSS.x,y-AW_BOSS.y)<500) continue; return {x,y}; }
  return null; }
function awFoe(rk,x,y,o){ const e=rdFoe(rk,x,y,o); e.aw=1; return e; }
function awHordeStep(dt,R,A,a){ const D=WD, h=D.h; R.spT-=dt; const alive=D.en.filter(e=>!e.dead).length, want=awWantN(R,A,a);
  if(R.spT<=0&&alive<want&&alive<awCap()){ R.spT=0.4; const p=awSpawnPt(); if(p) for(let pk=0,pn=Math.min(want-alive,1+Math.floor(Math.random()*3));pk<pn;pk++){ const w0=Math.min(2,Math.floor(A.kills/22)); p.x+=rand(-26,26); p.y+=rand(-20,20); R.eN=(R.eN||0)+1; if(R.eN%40===0&&A.kills>=6){ const ek=['brute','slime','gun'][Math.floor(R.eN/40)%3]; awFoe(ek,p.x,p.y,{elite:1,hpM:ek==='brute'?4:3,rM:1.4,spM:0.9}); jToast('마물 대장이 나타났어요!'); sfx.warn&&sfx.warn(); }
      else awFoe(rdPick('rdd',w0),p.x,p.y,{}); } }
  for(const e of D.en) if(e.aw&&!e.awz&&Math.hypot(e.x-h.x,e.y-h.y)>1500) e.dead=true; }
/* ---- 0단계: 문 밖 매복 ---- */
function awAmbStep(dt,R,A,a){ const D=WD, h=D.h;
  if(!R.ambGo&&R.t>0.6){ R.ambGo=1; R.amb=[]; for(let i=0;i<10;i++){ const rk=i<6?'gob':(i<8?'gun':'boom'); const e=awFoe(rk,AW_AMB.x+260+i*26,AW_AMB.y-100+(i%4)*60,{}); e.awz='amb'; R.amb.push(e); } jToast('무법자 무리가 몰려와요! 총은 알아서 쏴요'); }
  if(R.ambGo&&R.amb.every(e=>e.dead||!D.en.includes(e))){ a1Set(1); D.banner={s:'좋아요!',sub:'먼지마을 폴 가족 목장에서 누가 손을 흔들어요',t:0}; jToast('노란 화살표를 따라 먼지마을 문으로 돌아가요'); if(window.__awLog) window.__awLog.push(['amb']); } }
/* ---- 사건 ---- */
function awIncStep(k,dt,R,A){ const D=WD, h=D.h, P=AW_INC[k]; if(A.inc[k]>=2) return; const q=R.inc[k]||(R.inc[k]={on:false,foes:[],kills:0,t:0,need:k==='wagon'?14:0,got:[0,0,0],gd:[0,0,0]}); const d=Math.hypot(h.x-P.x,h.y-P.y);
  if(!q.on){ if(k==='clue'){ if(d<P.r+120){ q.on=true; A.inc[k]=1; D.banner={s:'흩어진 단서',sub:'반짝이는 곳 세 군데를 찾아요 · 지키는 무리를 조심',t:0}; } }
    else if(d<P.r){ q.on=true; A.inc[k]=1; q.t=0; q.spT=0;
      if(k==='wagon'){ D.banner={s:'멈춘 역마차를 지켜요!',sub:'바퀴가 빠졌어요 · 몰려오는 무리 14마리를 물리쳐요',t:0}; }
      else { D.banner={s:'무법자 캠프!',sub:'캠프의 무법자와 대장을 모두 물리쳐요',t:0}; const K=['gun','gun','gob','gob','boom','gob','slime']; K.forEach((rk,i)=>{ const a=i/K.length*6.28; const e=awFoe(rk,P.x+Math.cos(a)*170,P.y+Math.sin(a)*110,{}); e.awz=k; q.foes.push(e); }); const el=awFoe('brute',P.x+30,P.y-70,{elite:1,hpM:2.5,rM:1.35,spM:0.85}); el.awz=k; el.boss2='무법자 대장'; q.foes.push(el); sfx.warn&&sfx.warn(); }
      if(window.__awLog) window.__awLog.push(['inc',k]); }
    return; }
  q.t+=dt;
  // 막혀서 멀리 멈춘 사건 무리는 가까이 다시 나타나요 (사건이 안 끝나는 일 없게)
  for(const e of q.foes){ if(e.dead) continue; const de=Math.hypot(e.x-h.x,e.y-h.y); e.farT=de>400?(e.farT||0)+dt:0; if(e.farT>3){ e.farT=0; const a=Math.atan2(e.y-h.y,e.x-h.x); e.x=clamp(h.x+Math.cos(a)*300,40,WMAPS.a1w.w-40); e.y=clamp(h.y+Math.sin(a)*210,40,WMAPS.a1w.h-40); e._ox=e.x; e._oy=e.y; D.fx.push({k:'poof',x:e.x,y:e.y,t:0}); } }
  if(k==='wagon'){ q.spT-=dt; const al=q.foes.filter(e=>!e.dead).length; if(q.spawned==null) q.spawned=0; if(q.spT<=0&&q.spawned<q.need&&al<8){ q.spT=0.55; const a=Math.random()*6.28; const e=awFoe(rdPick('rdd',q.spawned>8?1:0),P.x+Math.cos(a)*460,P.y+Math.sin(a)*300,{}); e.awz=k; q.foes.push(e); q.spawned++; }
    q.kills=q.foes.filter(e=>e.dead).length; if(d>1000){ for(const e of q.foes) e.awz=null; R.inc[k]=null; A.inc[k]=0; jToast('역마차에서 너무 멀어졌어요 · 다시 가서 지켜 줘요'); return; }
    if(q.kills>=q.need) awIncDone(k); return; }
  if(k==='camp'){ q.kills=q.foes.filter(e=>e.dead).length; if(d>1100){ for(const e of q.foes) if(!e.dead) e.dead=true; R.inc[k]=null; A.inc[k]=0; jToast('무법자들이 캠프로 숨었어요 · 다시 가 봐요'); return; } if(q.foes.every(e=>e.dead)) awIncDone(k); return; }
  if(k==='clue'){ AW_CLUES.forEach((c,i)=>{ if(A.cl[i]) return; const dc=Math.hypot(h.x-c[0],h.y-c[1]); if(!q.gd[i]&&dc<230){ q.gd[i]=1; for(let n=0;n<4;n++){ const a=n*1.57+0.4; const e=awFoe(n%2?'gun':'gob',c[0]+Math.cos(a)*150,c[1]+Math.sin(a)*100,{}); e.awz=k; q.foes.push(e); } } if(dc<44){ A.cl[i]=1; persist(); D.fx.push({k:'poof',x:c[0],y:c[1],t:0}); sfx.coin&&sfx.coin(); jToast('단서 조각 '+A.cl.filter(Boolean).length+'/3 · '+['찢어진 바퀴 영수증','밥의 소시지 포장지','통메카 설계도 한 장'][i]); } });
    if(A.cl.every(Boolean)) awIncDone(k); } }
const AW_TXT={wagon:['멈춘 역마차','<b>역마차 마부 토비</b> 「고마워요! 밤사이 누가 내 마차 바퀴를 몽땅 빼 갔어요. 바퀴 자국이 <b>동쪽 협곡</b>으로 이어져요.」','단서 · 동쪽으로 가는 바퀴 자국'],
  camp:['무법자 캠프','<b>무법자 대장</b> 「으윽… 우린 바퀴를 <b>밥</b>한테 팔았을 뿐이야! 밥은 바퀴로 이상한 통을 만든대.」 · 캠프 상자에서 <b>지도 조각</b>이 나왔어요.','단서 · 밥의 협곡 지도 조각'],
  clue:['흩어진 단서','영수증 · 소시지 포장지 · 설계도를 맞춰 보니 「<b>바퀴 통메카</b>」 설계도예요. 은신처는 <b>밥의 협곡 끝 바위틈</b>!','단서 · 통메카 설계도']};
function awIncDone(k){ const A=awSv(), D=WD, P=AW_INC[k], R=awR(); A.inc[k]=2; if(R.inc[k]) R.inc[k].on=false; save.bank=(save.bank||0)+40; jXp(30,'a1'); for(let i=0;i<8;i++) D.coins.push({x:P.x+rand(-40,40),y:P.y+rand(-30,30),v:3,t:0}); D.fx.push({k:'poof',x:P.x,y:P.y,t:0}); sfx.win&&sfx.win(); persist(); a1Log('aw_'+k); if(k==='camp') awGunGift(); if(k==='clue') a1Log('fork');
  if(window.__awLog) window.__awLog.push(['done',k]); const n=awDoneN(), T=AW_TXT[k];
  const fin=()=>{ if(n>=3){ a1Set(5); const D2=WD; if(D2){ D2.banner={s:'밥의 은신처가 드러났어요!',sub:'단서 3개 · 밥의 협곡 끝 바위틈 · 막힌 길이 열렸어요',t:0}; for(let i=0;i<8;i++) D2.fx.push({k:'poof',x:AW_BAR.x+rand(-60,60),y:AW_BAR.y+rand(-30,30),t:0}); } jToast('노란 화살표: 빈털터리 밥 은신처'); } };
  if(window.__awNoCard){ fin(); return; }
  a1Card('사건 해결 · '+T[0],'<p style="font-size:13.5px;margin:4px 0">'+T[1]+'</p><p style="margin:6px 0;font-size:13px"><b>📒 '+T[2]+'</b> · 단서 '+n+'/3 · 현상금 $40 · 경험치 +30</p>'+(n>=3?'<p style="margin:4px 0;font-size:13px"><b>단서 3개가 모였어요! 빈털터리 밥의 은신처가 드러났어요.</b></p>':'<p class="mini" style="margin:2px 0">남은 사건: '+AW_ORDER.filter(q=>A.inc[q]<2).map(q=>AW_INC[q].n).join(' · ')+'</p>'),'계속',fin); }
function awGunGift(){ const a=a1S(); if(a.gun) return; const G=gInit(), cur=G.eq.gun, gr=Math.min(3,Math.max(2,((cur&&cur.g)|0)+1)), cw=wGun().id, k=GUNS[cw]?cw:'revolver'; const it=gMk('gun',gr,1,k); gTake(it,true); gEquip(it.id); a.gun=1; a1Log('gun'); jToast('캠프 상자: '+it.n+' 장착!'); }
/* ---- 보급 상자 ---- */
function awSupNext(){ const A=awSv(); return 20+A.sup*30; }
function awDropCrate(){ const D=WD, h=D.h, R=awR(); let x=h.x, y=h.y; for(let tr=0;tr<12;tr++){ const a=Math.random()*6.28; x=clamp(h.x+Math.cos(a)*150,60,WMAPS.a1w.w-60); y=clamp(h.y+Math.sin(a)*100,60,WMAPS.a1w.h-60); let bad=false; wObsNear(x,y,o=>{ if(Math.hypot(o.x-x,o.y-y)<o.r+30) bad=true; }); if(!bad) break; }
  R.crate={x,y,t:0,fall:0.9,land:0}; D.banner={s:'보급 상자!',sub:'처치 '+awSv().kills+' · 상자를 열면 화려한 무기',t:0}; sfx.warn&&sfx.warn(); if(window.__awLog) window.__awLog.push(['crate',awSv().kills]); }
function awOpenCrate(){ const D=WD, R=awR(), A=awSv(), c=R.crate; R.crate=null; const k=AW_PW_ORD[A.sup%AW_PW_ORD.length]; A.sup++; persist();
  R.pw={k,t:AW_PW_T,cd:0,spin:0}; const P=AW_PW[k]; D.banner={s:'보급! '+P.n,sub:P.d+' · '+AW_PW_T+'초',t:0}; for(let i=0;i<10;i++) D.fx.push({k:i%2?'boom':'poof',x:c.x+rand(-30,30),y:c.y-10+rand(-20,10),t:0}); for(let i=0;i<5;i++) D.coins.push({x:c.x+rand(-20,20),y:c.y+rand(-14,14),v:3,t:0}); sfx.win&&sfx.win();
  if(window.__awLog) window.__awLog.push(['open',k]); }
/* ---- 화려한 무기 ---- */
function awHit(e,dm,x,y,vx,vy){ const D=WD; if(e.dead) return; e.hp-=dm; e.hit=0.12; e.agg=true; wHitFeel(e,{x,y,vx:vx||1,vy:vy||0},dm); if(e.hp<=0) wKill(e); }
function awFoes(h,range,n,skip){ const L=[]; for(const e of WD.en){ if(e.dead||e.under||(skip&&skip.has(e))) continue; const d=Math.hypot(e.x-h.x,e.y-h.y); if(d<range) L.push([d,e]); } L.sort((a,b)=>a[0]-b[0]); return L.slice(0,n).map(q=>q[1]); }
function awPowFire(dt,h,G){ const D=WD, R=awR(), P=R.pw; if(!P) return false; P.t-=dt; P.spin+=dt*(P.k==='gat'?30:4); if(P.t<=0){ R.pw=null; jToast(AW_PW[P.k].n+' 끝 · 다시 처치하면 또 보급이 와요'); return false; }
  P.cd-=dt; if(P.cd>0||h.roll>0) return true; const base=Math.max(8,(G.dmg||10)*(1+0.03*(jLv()-1)));
  if(P.k==='gat'){ const tg=awFoes(h,470,1)[0]; if(!tg) return true; P.cd=1/16; const a=Math.atan2(tg.y-6-(h.y-6),tg.x-h.x)+rand(-0.07,0.07), bs=980; for(const o of[-5,5]){ const px=-Math.sin(a)*o, py=Math.cos(a)*o; D.sh.push({bm:1,col:'gat',x:h.x+Math.cos(a)*22+px,y:h.y-6+Math.sin(a)*22+py,vx:Math.cos(a)*bs,vy:Math.sin(a)*bs,life:470/bs,dmg:base*0.5,pierce:0}); } h.aim=a; h.face=Math.cos(a)>=0?1:-1; h.recoil=1; if(thrW('awg',0.05)){ sfx.shot(); } if(!lowfx()) D.fx.push({k:'mz',x:h.x+Math.cos(a)*28,y:h.y-6+Math.sin(a)*28,a,t:0}); return true; }
  if(P.k==='sg'){ const tg=awFoes(h,380,1)[0]; if(!tg) return true; P.cd=0.4; const a0=Math.atan2(tg.y-6-(h.y-6),tg.x-h.x), bs=820; for(let i=0;i<9;i++){ const a=a0+(i-4)*0.13+rand(-0.03,0.03); D.sh.push({bm:1,col:'sg',x:h.x+Math.cos(a)*20,y:h.y-6+Math.sin(a)*20,vx:Math.cos(a)*bs,vy:Math.sin(a)*bs,life:380/bs,dmg:base*1.1,pierce:1}); } h.aim=a0; h.face=Math.cos(a0)>=0?1:-1; h.recoil=1; sfx.shot(); D.shake=Math.max(D.shake||0,2.5); return true; }
  if(P.k==='chain'){ const first=awFoes(h,430,1)[0]; if(!first) return true; P.cd=0.3; const hit=new Set([first]), pts=[[h.x,h.y-20]]; let cur=first; for(let n=0;n<7&&cur;n++){ pts.push([cur.x,cur.y-10]); awHit(cur,base*1.5+8,cur.x,cur.y-10,cur.x-pts[pts.length-2][0],cur.y-pts[pts.length-2][1]); const nx=awFoes(cur,200,1,hit)[0]; if(nx) hit.add(nx); cur=nx; } R.zap.push({pts,t:0}); sfx.zap&&sfx.zap(); h.aim=Math.atan2(first.y-h.y,first.x-h.x); h.face=first.x>=h.x?1:-1; return true; }
  if(P.k==='rkt'){ const L=awFoes(h,520,3); if(!L.length) return true; P.cd=0.55; L.forEach((tg,i)=>{ const a=Math.atan2(tg.y-h.y,tg.x-h.x)+(i-1)*0.6; R.rk.push({x:h.x,y:h.y-24,vx:Math.cos(a)*300,vy:Math.sin(a)*300-120,tg,life:2.2,dmg:base*2.4+20,tr:[]}); }); sfx.throw&&sfx.throw(); return true; }
  return false; }
function awRocketStep(dt,R){ const D=WD; for(const q of R.rk){ q.life-=dt; if(q.tg&&q.tg.dead){ q.tg=awFoes(q,400,1)[0]||null; } if(q.tg){ const dx=q.tg.x-q.x, dy=q.tg.y-8-q.y, d=Math.hypot(dx,dy)||1, sp=560; q.vx+=(dx/d*sp-q.vx)*Math.min(1,dt*5); q.vy+=(dy/d*sp-q.vy)*Math.min(1,dt*5); if(d<(q.tg.r||14)+10) q.life=0; }
    q.x+=q.vx*dt; q.y+=q.vy*dt; q.tr.push([q.x,q.y]); if(q.tr.length>8) q.tr.shift();
    if(q.life<=0&&!q.done){ q.done=1; D.fx.push({k:'boom',x:q.x,y:q.y,t:0}); D.shake=Math.max(D.shake||0,4); if(thrW('awb',0.08)) sfx.boom(); for(const e of D.en) if(!e.dead&&Math.hypot(e.x-q.x,(e.y-q.y)*1.2)<92) awHit(e,q.dmg,q.x,q.y,e.x-q.x,e.y-q.y); } }
  R.rk=R.rk.filter(q=>!q.done); }
/* ---- 목표 · 장소 ---- */
function awTarget(){ const a=a1S(), A=awSv(), R=WD&&WD.aw?WD.aw:{};
  if(a.st===0) return {x:AW_AMB.x+300,y:AW_AMB.y,n:'문 밖 무법자 무리'};
  if(a.st>=1&&a.st<=3) return {x:AW_GATE.x,y:AW_GATE.y,n:'먼지마을 문'};
  if(a.st===4){ if(R.crate&&R.crate.land&&Math.hypot(R.crate.x-WD.h.x,R.crate.y-WD.h.y)<500) return {x:R.crate.x,y:R.crate.y,n:'보급 상자'};
    for(const k of AW_ORDER) if(R.inc&&R.inc[k]&&R.inc[k].on){ if(k==='clue'){ const i=AW_CLUES.findIndex((c,q)=>!A.cl[q]); if(i>=0) return {x:AW_CLUES[i][0],y:AW_CLUES[i][1],n:'단서 조각 '+(A.cl.filter(Boolean).length+1)+'/3'}; } return {x:AW_INC[k].x,y:AW_INC[k].y,n:AW_INC[k].n}; }
    let best=null, bd=1e9; for(const k of AW_ORDER){ if(A.inc[k]>=2) continue; const d=Math.hypot(AW_INC[k].x-WD.h.x,AW_INC[k].y-WD.h.y); if(d<bd){ bd=d; best=k; } } return best?{x:AW_INC[best].x,y:AW_INC[best].y,n:'사건 · '+AW_INC[best].n}:null; }
  if(a.st===5) return {x:AW_BOSS.x,y:AW_BOSS.y,n:'빈털터리 밥 은신처'};
  return {x:AW_GATE.x,y:AW_GATE.y,n:'먼지마을 문'}; }
function awPois(){ return [{key:'awgate',k:'awgate',x:AW_GATE.x,y:AW_GATE.y,r:70}]; }
function awObjTxt(){ const a=a1S(), A=awSv(), R=(WD&&WD.aw)||{}; if(a.st===0) return '문 밖 무법자 무리를 물리쳐요'; if(a.st>=1&&a.st<=3) return '먼지마을로 돌아가 마사를 만나요';
  if(a.st===4){ const on=AW_ORDER.find(k=>R.inc&&R.inc[k]&&R.inc[k].on); if(on==='wagon') return '역마차를 지켜요 · '+(R.inc.wagon.kills|0)+'/14'; if(on==='camp') return '무법자 캠프 정리 · '+R.inc.camp.foes.filter(e=>!e.dead).length+'명 남음'; if(on==='clue') return '단서 조각 줍기 · '+A.cl.filter(Boolean).length+'/3';
    return '사건을 풀어 단서를 모아요 · '+awDoneN()+'/3'; }
  if(a.st===5) return '단서가 가리킨 밥의 은신처로!'; return '1막 해결!'; }
/* ---- 그리기: 장소 ---- */
function awDrawGate(t){ const x=AW_GATE.x, y=AW_GATE.y; ctx.save(); ctx.translate(x,y);
  for(const dy of[-78,78]){ softShadow(ctx,0,dy+4,16,5,0.3); rr(-9,dy-96,18,96,4); twFill('#a87a4a',2.2); rr(-12,dy-102,24,10,3); twFill('#8a5f38',2); }
  ctx.beginPath(); ctx.moveTo(0,-176); ctx.quadraticCurveTo(-26,-130,0,-74); ctx.lineWidth=10; ctx.strokeStyle=TW_INK; ctx.stroke(); ctx.lineWidth=6; ctx.strokeStyle='#b98a5a'; ctx.stroke();
  for(const dy of[-52,52]){ rr(-30,dy-8,60,10,3); twFill('#c49a64',1.6); } ctx.restore(); townTag(x+18,y-190,'← 먼지마을','#fff4dc'); }
function awDrawWagon(t,done){ const P=AW_INC.wagon, x=P.x, y=P.y; ctx.save(); ctx.translate(x,y); softShadow(ctx,0,4,70,12,0.3);
  const tilt=done?0:-0.08; ctx.rotate(tilt);
  for(const [wx,miss] of[[-38,!done],[40,false]]){ if(miss) continue; ctx.beginPath(); ctx.arc(wx,-14,17,0,6.28); twFill('#8a5a34',2.2); ctx.beginPath(); ctx.arc(wx,-14,11,0,6.28); twFill('#d8b07a',1.6); ctx.strokeStyle=TW_INK; ctx.lineWidth=1.6; for(let k=0;k<6;k++){ const a=k*1.05+(done?t*2:0); ctx.beginPath(); ctx.moveTo(wx,-14); ctx.lineTo(wx+Math.cos(a)*11,-14+Math.sin(a)*11); ctx.stroke(); } }
  rr(-56,-66,112,46,8); twFill('#b5793f',2.4); rr(-50,-60,30,22,4); twFill('#fff2cc',1.6); rr(20,-60,30,22,4); twFill('#fff2cc',1.6); rr(-60,-76,120,12,5); twFill('#7a4f2e',2); rr(-14,-60,28,40,4); twFill('#8a5a34',1.8);
  for(let k=0;k<3;k++){ rr(-40+k*26,-92,22,16,4); twFill(['#e6c07a','#c99a5a','#f0d49a'][k],1.6); }
  ctx.restore(); if(!done){ ctx.save(); ctx.translate(x-110,y+30); ctx.rotate(1.2); ctx.beginPath(); ctx.arc(0,0,16,0,6.28); twFill('#8a5a34',2); ctx.restore(); }
  a1Horse(x+120,y+8,t,done); a1Person(x-90,y+6,'vill',t,{}); }
function awDrawCamp(t,done){ const P=AW_INC.camp, x=P.x, y=P.y;
  for(const [dx,dy,s] of[[-120,-40,1],[110,-50,0.9],[-20,-110,1.1]]){ ctx.save(); ctx.translate(x+dx,y+dy); ctx.scale(s,s); softShadow(ctx,0,2,46,10,0.28); ctx.beginPath(); ctx.moveTo(-44,0); ctx.lineTo(0,-62); ctx.lineTo(44,0); ctx.closePath(); twFill(done?'#e8dcc0':'#d9c49a',2.2); ctx.beginPath(); ctx.moveTo(-12,0); ctx.lineTo(0,-30); ctx.lineTo(12,0); ctx.closePath(); twFill('#6a4a30',1.6); ctx.restore(); }
  ctx.save(); ctx.translate(x,y+20); for(let k=0;k<5;k++){ const a=k*1.26; ctx.beginPath(); ctx.ellipse(Math.cos(a)*18,Math.sin(a)*8,7,4,0,0,6.28); twFill('#9a8a7c',1.4); }
  if(!done){ const f=Math.sin(t*12)*2; ctx.beginPath(); ctx.moveTo(-12,0); ctx.quadraticCurveTo(-8,-30+f,0,-40); ctx.quadraticCurveTo(8,-30-f,12,0); ctx.closePath(); ctx.fillStyle='#ffb347'; ctx.fill(); ctx.beginPath(); ctx.moveTo(-6,0); ctx.quadraticCurveTo(0,-22+f,6,0); ctx.closePath(); ctx.fillStyle='#ffe98a'; ctx.fill();
    if(!lowfx()) for(let k=0;k<3;k++){ const q=(t*0.5+k/3)%1; ctx.globalAlpha=0.35*(1-q); ctx.beginPath(); ctx.arc(Math.sin(q*6+k)*8,-50-q*90,10+q*16,0,6.28); ctx.fillStyle='#efe6d6'; ctx.fill(); } ctx.globalAlpha=1; }
  ctx.restore();
  ctx.save(); ctx.translate(x+70,y+60); rr(-20,-26,40,26,4); twFill(done?'#e6b85a':'#a87a4a',2); rr(-20,-32,40,9,3); twFill(done?'#ffd24c':'#8a5f38',1.8); ctx.restore();
  wPlate(x,y-170,done?'무법자 캠프 · 정리 끝':'무법자 캠프'); }
function awDrawClue(i,t){ const c=AW_CLUES[i], x=c[0], y=c[1], pu=Math.sin(t*5+i)*3; ctx.save(); ctx.globalAlpha=0.35+0.25*Math.sin(t*4+i); ctx.beginPath(); ctx.ellipse(x,y,30,11,0,0,6.28); ctx.fillStyle='#fff4b0'; ctx.fill(); ctx.globalAlpha=1;
  starPath(ctx,x,y-26+pu,11,t*2); outlineFill(ctx,'#ffe34c',2); rr(x-9,y-10,18,12,3); twFill(['#f4ead0','#e8c890','#cfe4ff'][i],1.6); ctx.restore(); }
function awDrawBar(t){ const x=AW_BAR.x, y=AW_BAR.y, op=awBossOpen(); for(const [dx,dy] of(op?[[-110,-20],[-90,26],[96,-30],[112,18]]:[[-36,-14],[0,-20],[36,-14],[-18,18],[18,18]])){ ctx.save(); ctx.translate(x+dx,y+dy); softShadow(ctx,0,2,16,5,0.3); rr(-14,-34,28,34,7); twFill('#a8784a',2); ctx.strokeStyle=TW_INK; ctx.lineWidth=1.6; for(const yy of[-26,-10]){ ctx.beginPath(); ctx.moveTo(-14,yy); ctx.lineTo(14,yy); ctx.stroke(); } ctx.restore(); }
  if(!op){ ctx.save(); ctx.translate(x,y-60); rr(-60,-12,120,22,5); twFill('#c49a64',2); T('단서 3개 필요',0,0,11,TW_INK,'center',0); ctx.restore(); } }
function awDrawHide(t){ const x=AW_BOSS.x, y=AW_BOSS.y, a=a1S(); ctx.save(); ctx.translate(x,y); softShadow(ctx,0,10,120,22,0.3);
  for(const [dx,dy,r,c] of[[-80,-30,56,'#c98a58'],[70,-36,60,'#b97a4c'],[0,-70,52,'#d6a070'],[-130,10,34,'#c98a58'],[130,6,36,'#b97a4c']]){ ctx.beginPath(); ctx.ellipse(dx,dy,r,r*0.8,0,0,6.28); twFill(c,2.4); }
  ctx.beginPath(); ctx.moveTo(-26,6); ctx.quadraticCurveTo(-30,-60,0,-74); ctx.quadraticCurveTo(30,-60,26,6); ctx.closePath(); twFill('#4a3428',2.2); ctx.restore();
  if(a.st===5) wPlate(x,y-150,'빈털터리 밥 은신처'); }
function awDrawCrate(c,t){ const fall=c.land?0:1-clamp(c.t/c.fall,0,1), yo=-fall*280; ctx.save();
  if(!lowfx()){ const g=ctx.createLinearGradient(c.x,c.y-400,c.x,c.y); g.addColorStop(0,'rgba(255,240,150,0)'); g.addColorStop(1,'rgba(255,240,150,'+(0.35+0.15*Math.sin(t*6))+')'); ctx.fillStyle=g; ctx.fillRect(c.x-16,c.y-400,32,400); }
  ctx.beginPath(); ctx.ellipse(c.x,c.y+4,38*(c.land?1:0.5+0.5*(1-fall)),12,0,0,6.28); ctx.strokeStyle='rgba(255,220,80,'+(0.6+0.4*Math.sin(t*8))+')'; ctx.lineWidth=3; ctx.setLineDash([7,6]); ctx.stroke(); ctx.setLineDash([]);
  ctx.translate(c.x,c.y+yo); if(!c.land){ ctx.beginPath(); ctx.moveTo(-34,-70); ctx.quadraticCurveTo(0,-118,34,-70); ctx.closePath(); twFill('#fff4dc',2); for(const dx of[-30,30]){ ctx.beginPath(); ctx.moveTo(dx,-70); ctx.lineTo(dx*0.5,-30); ctx.strokeStyle=TW_INK; ctx.lineWidth=1.4; ctx.stroke(); } }
  softShadow(ctx,0,2,24,7,0.3); rr(-22,-34,44,34,5); twFill('#c48a4a',2.4); rr(-22,-40,44,10,4); twFill('#e0b060',2); ctx.strokeStyle=TW_INK; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(-22,-34); ctx.lineTo(22,0); ctx.moveTo(22,-34); ctx.lineTo(-22,0); ctx.stroke();
  starPath(ctx,0,-18,9,0); outlineFill(ctx,'#ffe34c',1.6); ctx.restore(); if(c.land) wPlate(c.x,c.y-62,'보급 상자 · 밟아서 열기'); }
function awDrawPow(t){ const R=WD.aw; if(!R||!R.pw) return; const h=WD.h, P=R.pw, col=AW_PW[P.k].col, a=h.aim||0; ctx.save(); ctx.translate(h.x,h.y);
  ctx.globalAlpha=0.45+0.2*Math.sin(t*10); ctx.beginPath(); ctx.ellipse(0,2,30,10,0,0,6.28); ctx.strokeStyle=col; ctx.lineWidth=3; ctx.stroke(); ctx.globalAlpha=1;
  ctx.translate(0,-14); ctx.rotate(a); if(Math.cos(a)<0) ctx.scale(1,-1);
  if(P.k==='gat'){ rr(6,-6,30,12,4); twFill('#7a6a5a',1.6); for(let k=0;k<3;k++){ const yy=Math.sin(P.spin+k*2.09)*3.5; rr(30,yy-1.6,18,3.2,1.5); twFill('#c9c2b0',1); } rr(4,-8,10,16,3); twFill('#ffc93c',1.6); }
  else if(P.k==='sg'){ rr(6,-5,34,10,3); twFill('#8a5a34',1.6); rr(28,-6,18,12,3); twFill('#ff9f40',1.6); ctx.beginPath(); ctx.moveTo(46,-7); ctx.lineTo(54,-11); ctx.lineTo(54,11); ctx.lineTo(46,7); ctx.closePath(); twFill('#ffd27a',1.4); }
  else if(P.k==='chain'){ rr(6,-5,26,10,4); twFill('#5a6a8a',1.6); ctx.beginPath(); ctx.arc(38,0,7,0,6.28); ctx.fillStyle='#e6fbff'; ctx.fill(); ctx.strokeStyle='#9fe8ff'; ctx.lineWidth=2; ctx.stroke(); for(let k=0;k<4;k++){ const an=t*9+k*1.57; ctx.beginPath(); ctx.moveTo(38,0); ctx.lineTo(38+Math.cos(an)*14,Math.sin(an)*14); ctx.stroke(); } }
  else { ctx.rotate(-a); if(Math.cos(a)<0) ctx.scale(1,-1); for(const dx of[-12,0,12]){ rr(dx-4,-34,8,22,3); twFill('#8a7a6a',1.4); ctx.beginPath(); ctx.moveTo(dx-4,-34); ctx.lineTo(dx,-42); ctx.lineTo(dx+4,-34); ctx.closePath(); twFill('#ffb347',1.2); } }
  ctx.restore(); }
function awDrawFx(t){ const R=WD.aw; if(!R) return; ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  for(const z of R.zap){ const al=1-z.t/0.22; for(const [lw,col] of[[9,'rgba(120,210,255,'+(0.35*al)+')'],[4,'rgba(170,235,255,'+al+')'],[1.6,'rgba(255,255,255,'+al+')']]){ ctx.beginPath(); for(let i=0;i<z.pts.length;i++){ const p=z.pts[i]; if(!i){ ctx.moveTo(p[0],p[1]); continue; } const q=z.pts[i-1]; for(let s=1;s<=4;s++){ const f=s/4; ctx.lineTo(q[0]+(p[0]-q[0])*f+(s<4?(Math.random()-0.5)*16:0),q[1]+(p[1]-q[1])*f+(s<4?(Math.random()-0.5)*16:0)); } } ctx.lineWidth=lw; ctx.strokeStyle=col; ctx.stroke(); } }
  for(const q of R.rk){ for(let i=0;i<q.tr.length;i++){ const p=q.tr[i], f=i/q.tr.length; ctx.globalAlpha=f*0.7; ctx.beginPath(); ctx.arc(p[0],p[1],3+f*5,0,6.28); ctx.fillStyle=i%2?'#ffe98a':'#ffb347'; ctx.fill(); } ctx.globalAlpha=1;
    ctx.save(); ctx.translate(q.x,q.y); ctx.rotate(Math.atan2(q.vy,q.vx)); rr(-9,-3.5,18,7,3); twFill('#e8e0d0',1.4); ctx.beginPath(); ctx.moveTo(9,-3.5); ctx.lineTo(15,0); ctx.lineTo(9,3.5); ctx.closePath(); twFill('#ffb347',1.2); ctx.restore(); }
  ctx.restore(); }
function awList(list,t,vis){ if(!awOn()) return; const a=a1S(), A=awSv(), R=awR();
  if(vis(AW_GATE.x,AW_GATE.y,200)) list.push({y:AW_GATE.y+80,f:()=>awDrawGate(t)});
  const P=AW_INC; if(vis(P.wagon.x,P.wagon.y,200)) list.push({y:P.wagon.y,f:()=>awDrawWagon(t,A.inc.wagon>=2)});
  if(vis(P.camp.x,P.camp.y,260)) list.push({y:P.camp.y-60,f:()=>awDrawCamp(t,A.inc.camp>=2)});
  if(a.st===4) AW_CLUES.forEach((c,i)=>{ if(!A.cl[i]&&vis(c[0],c[1],60)) list.push({y:c[1],f:()=>awDrawClue(i,t)}); });
  if(vis(AW_BAR.x,AW_BAR.y,160)) list.push({y:AW_BAR.y,f:()=>awDrawBar(t)});
  if(vis(AW_BOSS.x,AW_BOSS.y,220)) list.push({y:AW_BOSS.y,f:()=>awDrawHide(t)});
  if(R.crate&&vis(R.crate.x,R.crate.y,420)) list.push({y:R.crate.y,f:()=>awDrawCrate(R.crate,t)});
  for(const q of R.tw) if(vis(q.x,q.y,40)) list.push({y:q.y,f:()=>rddTw(q)});
  if(R.pw) list.push({y:WD.h.y+0.6,f:()=>awDrawPow(t)});
  { const R1=a1R(); if(R1.fol&&a.mouse&&jHeroCh()!=='jwi') list.push({y:R1.fol.y,f:()=>a1DrawFol(R1.fol,t)}); }
  if(a.bob&&vis(AW_BOSS.x,AW_BOSS.y+60,80)) list.push({y:AW_BOSS.y+60,f:()=>a1BobBody(AW_BOSS.x,AW_BOSS.y+60,t,{down:true,face:1})}); }
function awDrawGround(t){ if(!awOn()) return; const a=a1S(), R=awR(), h=WD.h;
  for(const k of AW_ORDER){ const q=R.inc[k]; if(!q||!q.on) continue; const P=AW_INC[k]; ctx.save(); ctx.translate(P.x,P.y); ctx.scale(1,0.62); ctx.beginPath(); ctx.arc(0,0,P.r,0,6.28); ctx.setLineDash([14,10]); ctx.lineDashOffset=-t*30; ctx.lineWidth=4; ctx.strokeStyle='rgba(255,226,110,.75)'; ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
  const tg=awTarget(); if(tg){ const dx=tg.x-h.x, dy=tg.y-h.y, d=Math.hypot(dx,dy); if(d>90){ const L=Math.min(d-40,320), ux=dx/d, uy=dy/d; ctx.save(); for(let s=46;s<L;s+=26){ const f=1-s/L*0.7, px=h.x+ux*s, py=h.y+uy*s; ctx.globalAlpha=0.85*f; ctx.save(); ctx.translate(px,py); ctx.rotate(Math.atan2(uy,ux)); ctx.beginPath(); ctx.moveTo(7,0); ctx.lineTo(-5,-6); ctx.lineTo(-2,0); ctx.lineTo(-5,6); ctx.closePath(); ctx.fillStyle='#ffe34c'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=TW_INK; ctx.stroke(); ctx.restore(); } ctx.restore(); } } }
/* ---- 화면 위: 길 싸움 HUD (컨셉 v2) ---- */
function awHud(t){ if(!awOn()||WD.dead||wOvShown()) return; const A=awSv(), R=awR(), a=a1S(); ctx.save();
  // 위 가운데: 보급 진행 막대 + KILLS · 사건 판자
  const nx=awSupNext(), pv=A.sup?20+(A.sup-1)*30:0, f=clamp((A.kills-pv)/Math.max(1,nx-pv),0,1);
  const bw=Math.min(300,W-470), bx=W/2-bw/2, by=6; if(bw>=110){ rr(bx,by,bw,12,6); ctx.fillStyle=TW_INK; ctx.fill(); rr(bx+2,by+2,(bw-4)*(R.crate?1:f),8,4); ctx.fillStyle=R.crate?'#ffe34c':'#7fe0c8'; ctx.fill(); }
  const l1='KILLS '+A.kills, l2='사건 '+awDoneN()+'/3'; ctx.font='800 11px '+FONT; const w1=ctx.measureText(l1).width+22, w2=ctx.measureText(l2).width+22;
  woodPlate(W/2-w1-4,by+16,w1,20); T(l1,W/2-w1/2-4,by+26,11,'#fff4c8','center',3); woodPlate(W/2+4,by+16,w2,20); T(l2,W/2+4+w2/2,by+26,11,'#fff4c8','center',3);
  T(R.crate?'보급 상자가 떨어졌어요!':'다음 보급 · '+Math.max(0,nx-A.kills)+'마리',W/2,by+48,10.5,'#fff7d0','center',3);
  // 화려한 무기 시간
  if(R.pw){ const P=AW_PW[R.pw.k], pw=176, px=W/2-pw/2, py=by+60; woodPlate(px,py,pw,26); T('⚡ '+P.n,px+10,py+13,12,'#fff4c8','left',3); rr(px+92,py+9,pw-102,8,4); ctx.fillStyle=TW_INK; ctx.fill(); rr(px+93,py+10,(pw-104)*clamp(R.pw.t/AW_PW_T,0,1),6,3); ctx.fillStyle=P.col; ctx.fill(); }
  // 왼쪽 목표 판자
  const hb=uiHudBottom(), ox=gQsShow()?64:10, oy=hb+22, txt=awObjTxt(), tg=awTarget(), dist=tg?Math.max(1,Math.round(Math.hypot(tg.x-WD.h.x,tg.y-WD.h.y)/10)):0; ctx.font='800 11.5px '+FONT;
  const ow=Math.min(Math.max(178,ctx.measureText(txt).width+40),W*0.36-ox+10); woodPlate(ox,oy,ow,tg?42:28); T('📒 '+txt,ox+10,oy+14,11.5,'#fff4c8','left',3); if(tg) T('▶ '+tg.n+' · '+dist+'M',ox+12,oy+31,10.5,'#ffe9b0','left',3);
  ctx.restore(); }
function uiHudBottom(){ return 8+(save.j?60:40)+4; }
function awMiniDeco(mw,mh){ const M=WMAPS.a1w, sx=mw/M.w, sy=mh/M.h; ctx.fillStyle='#dcb878'; ctx.fillRect(0,0,mw,mh); ctx.lineCap='round'; ctx.lineJoin='round';
  for(const [lw,col] of[[1.6,'rgba(120,80,40,.55)'],[0.9,'#fff0c8']]) for(const r of AW_ROADS){ awRoads(); ctx.beginPath(); r.S.forEach((p,i)=>i?ctx.lineTo(p[0]*sx,p[1]*sy):ctx.moveTo(p[0]*sx,p[1]*sy)); ctx.lineWidth=Math.max(lw,r.hw*2*sx*(lw>1?1.4:0.9)); ctx.strokeStyle=col; ctx.stroke(); } }
function awMiniMarks(x,y,sx,sy,t){ const A=awSv(), R=awR(), a=a1S(); ctx.save();
  ctx.fillStyle='#e0703a'; for(const e of WD.en) if(!e.dead){ const s=e.elite?4:2.4; ctx.fillRect(x+e.x*sx-s/2,y+e.y*sy-s/2,s,s); }
  const ic=(px,py,col,ch)=>{ ctx.beginPath(); ctx.arc(x+px*sx,y+py*sy,4.6,0,6.28); ctx.fillStyle=col; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle=INK; ctx.stroke(); T(ch,x+px*sx,y+py*sy+0.5,7,INK,'center',0); };
  if(a.st>=4) for(const k of AW_ORDER){ const P=AW_INC[k], d=A.inc[k]>=2; ic(P.x,P.y,d?'#bfe8a8':'#ffe34c',d?'✓':'!'); }
  if(a.st>=5) ic(AW_BOSS.x,AW_BOSS.y,'#ffb347','★'); ic(AW_GATE.x,AW_GATE.y,'#fff4dc','⌂');
  if(R.crate){ ctx.beginPath(); ctx.arc(x+R.crate.x*sx,y+R.crate.y*sy,3.4+Math.sin(t*8),0,6.28); ctx.fillStyle='#fff4b0'; ctx.fill(); ctx.strokeStyle=INK; ctx.lineWidth=1; ctx.stroke(); }
  ctx.restore(); }
function awMiniInfo(){ const A=awSv(), R=awR(), a=a1S(); return {inc:a.st>=4?AW_ORDER.map(k=>({k,done:A.inc[k]>=2})):[],boss:a.st>=5,gate:true,crate:!!R.crate,foes:WD.en.filter(e=>!e.dead).length}; }
/* ---- 쉬는 중 · 쓰러짐 ---- */
function awRespawn(){ const w=save.w; w.map='a1w'; w.x=AW_ARR.x; w.y=AW_ARR.y; w.hp=wMaxHp(); persist(); toWild({heal:true}); WD.banner={s:'다시 일어났어요',sub:'먼지마을 문 앞 · 사건 진행은 그대로예요',t:0}; }
if(!window.__w) window.__w={};
Object.assign(window.__w,{AW_ROADS,AW_INC,AW_CLUES,AW_BOSS,AW_GATE,AW_BAR,AW_PW,AW_PW_ORD,awRoads,awRoadD,awWant,awOn,awSv,awR,awEnter,awToTown,awTarget,awDoneN,awSupNext,awDropCrate,awOpenCrate,awIncDone,awCap,awDeco,awChunk,awRespawn,AW_CH,awMiniInfo,awPowFire,awStep,awWantN,awSpawnPt});
