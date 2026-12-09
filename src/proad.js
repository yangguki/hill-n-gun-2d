/* ===== v18-11 · 디자이너 v2 화면 시안 2단계: 길 싸움 (사거리 교차로) + 빛줄기 자동 총 + 다양한 무리 =====
   수배범 은신처로 「출발!」 → 사거리 교차로(뜨거운 황야 길 / 깊은 숲길) · 위아래왼오른쪽 길 끝에서 무리가 몰려와요
   → 3웨이브를 버티면 길이 뚫리고 기존 수배범 판(startRun)으로 이어져요. 넓은 황야 조작 · 구조 그대로.
   그림은 전부 코드로 그려요 (지도풍 샘플 느낌 · 얇은 진갈색 선). */
WMAPS.rdd={w:1800,h:1200,name:'뜨거운 황야 길'}; WMAPS.rdf={w:1800,h:1200,name:'깊은 숲길'};
const RD_C={x:900,y:600}, RD_HW=72, RD_CAP=24, RD_WAVES=[10,13,16], RD_SPI=0.42;
const RD_NAME={rdd:['뜨거운 황야 길','사거리 교차로'],rdf:['깊은 숲길','사거리 교차로'],a1w:['뜨거운 황야','1막 첫 사건'],a2w:['붉은 협곡','2막 금고 털이']};
const RD_SIGN={rdd:[['먼지마을',-1,0],['붉은 협곡',1,0],['깊은 숲',0,-1]],rdf:[['먼지마을',-1,0],['붉은 협곡',1,0],['선인장 동굴',0,1]]};
// 무리 종류: 돌진 · 원거리 · 폭발 · 분열 · 소환 (+ 기본 · 꼬마)
const RD_KIND={gob:{hp:16,spd:92,r:12},imp:{hp:7,spd:112,r:9},brute:{hp:64,spd:52,r:20},gun:{hp:22,spd:66,r:12},boom:{hp:12,spd:104,r:12},slime:{hp:30,spd:58,r:16},sham:{hp:34,spd:48,r:13}};
const RD_MIX={rdd:{gob:30,brute:12,gun:20,boom:15,slime:13,sham:10},rdf:{gob:28,brute:12,gun:20,boom:15,slime:13,sham:12}};
const RD_LOOK={rdd:{gob:'고블린',brute:'뿔 마물',gun:'무법자',boom:'선인장 폭탄벌레',slime:'모래 젤리',sham:'고블린 주술사',imp:'꼬마 고블린'},rdf:{gob:'숲 고블린',brute:'그루터기 거인',gun:'포자 버섯',boom:'펑 버섯',slime:'이끼 젤리',sham:'도깨비불 부름이',imp:'꼬마 도깨비불'}};
function rdOn(){ return !!(WD&&(WD.map==='rdd'||WD.map==='rdf'||awMap(WD.map))); }
function rdBiome(i){ return (i|0)%2?'rdf':'rdd'; }
function rdWant(){ return jOn()&&!window.__noRoad&&SC==='wild'&&WD&&WD.map==='wild'; }
/* ---- 빛줄기 자동 총: 한 번에 한 발 · 레벨이 오를수록 빨라져요 ---- */
function wAutoRate(G,lv){ lv=lv==null?jLv():lv; const k=clamp(((G&&G.rate)||3)/3,0.8,1.35); return Math.min(6.5,(1.7+0.16*(lv-1))*k); }
function wBeamDmg(G){ const p=(G&&G.pellets)||1; return ((G&&G.dmg)||10)*(p>1?p*0.72:1); }
sfx.zap=()=>{ try{ tone('triangle',1500,700,0.05,0.035); }catch(e){} };
/* ---- 시작 · 끝 ---- */
function rdStart(i){ const w=save.w, b=rdBiome(i), rx=W_HIDE[i]?W_HIDE[i][0]:W_TOWN.x+140, ry=W_HIDE[i]?Math.min(WMAPS.wild.h-40,W_HIDE[i][1]+95):W_TOWN.y+30;
  w.road={i,b,rx,ry}; w.map=b; w.x=RD_C.x-40; w.y=RD_C.y+40; persist(); hideOv();
  window._rdBoot=1; try{ toWild({heal:true}); } finally{ window._rdBoot=0; } const N=RD_NAME[b]; WD.banner={s:N[0],sub:N[1]+' · '+(J_LIST[i]?J_LIST[i].name:'')+'에게 가는 길',t:0};
  WD.rd={i,b,wave:0,nW:RD_WAVES.length,left:RD_WAVES[0],spT:1.4,dirN:[0,0,0,0],dirI:0,kills:0,st:'go',gap:0,clearT:0,tw:[],fly:[],elite:false,spawned:0};
  for(let k=0;k<10;k++){ const sd=k%4<2?-1:1, sx=k%2?-1:1, off=RD_HW+26+Math.random()*140; WD.rd.tw.push({x:RD_C.x+sx*(RD_HW+30+Math.random()*640),y:RD_C.y+sd*off,vx:(k%3?-1:1)*rand(45,85),ph:Math.random()*6,r:rand(12,17),sx}); }
  for(let k=0;k<22;k++) WD.rd.fly.push({x:rand(100,1700),y:rand(100,1100),ph:Math.random()*6});
  setMusic('boss'); if(window.__rdLog) window.__rdLog.push(['start',b,i]); }
function rdFinish(){ const w=save.w, r=w.road||{}; const i=WD.rd?WD.rd.i:r.i; w.map='wild'; w.x=r.rx||W_TOWN.x; w.y=r.ry||W_TOWN.y; w.road=null; wNear0='h'+i; persist(); if(window.__rdLog) window.__rdLog.push(['finish',i]); startRun(jPost(i)); }
function rdAbort(){ const w=save.w, r=w.road||{}; w.map='wild'; w.x=r.rx||W_TOWN.x+140; w.y=r.ry||W_TOWN.y+30; w.road=null; wNear0='h'+(r.i|0); persist(); toWild({heal:true,banner:'넓은 황야',sub:'길 싸움에서 돌아왔어요'}); }
/* ---- 장애물 · 땅 ---- */
function rdRoad(x,y,m){ m=m||0; return Math.abs(y-RD_C.y)<RD_HW+m||Math.abs(x-RD_C.x)<RD_HW+m; }
function rdObs(map){ const M=WMAPS[map], fo=map==='rdf', rnd=seeded(fo?1811:1810), L=[];
  const add=(x,y,r,k,o)=>L.push(Object.assign({x,y,r,k,rd:1,reg:0},o||{}));
  add(RD_C.x+118,RD_C.y-98,9,'sign',{b:map});
  for(let gy=40;gy<M.h;gy+=58) for(let gx=30;gx<M.w;gx+=58){ const x=gx+rnd()*34, y=gy+rnd()*34, k=rnd(); if(rdRoad(x,y,36)) continue; if(Math.hypot(x-RD_C.x,y-RD_C.y)<230) continue;
    const near=Math.min(Math.abs(y-RD_C.y),Math.abs(x-RD_C.x))-RD_HW, pr=near<90?0.22:(near<200?0.42:0.62); if(rnd()>pr) continue;
    let t; if(fo) t=k<0.42?'tree':(k<0.6?'pine':(k<0.72?'fern':(k<0.82?'mush':(k<0.92?'mrock':'log')))); else t=k<0.34?'sag':(k<0.52?'bcac':(k<0.74?'rock':(k<0.86?'dtree':'brush')));
    const r={tree:22,pine:16,fern:8,mush:8,mrock:14,log:16,sag:12,bcac:10,rock:14,dtree:10,brush:9}[t]; add(x,y,r,t,{s:0.85+rnd()*0.4,v:Math.floor(rnd()*3)}); }
  const G={}; for(const o of L){ const key=Math.floor(o.x/200)+','+Math.floor(o.y/200); (G[key]=G[key]||[]).push(o); } return {L,G}; }
const RD_GROUND={};
function rdGround(map){ if(RD_GROUND[map]) return RD_GROUND[map]; for(const k in RD_GROUND) delete RD_GROUND[k]; const M=WMAPS[map], S=1.25, fo=map==='rdf', [c,x]=mkCanvas(M.w,M.h,S), rnd=seeded(fo?77:55);
  withCtx(x,()=>{ ctx.fillStyle=fo?'#5d874a':'#ddb877'; ctx.fillRect(0,0,M.w,M.h);
    const P=fo?['#527c42','#679453','#4a7340','#72a05a','#5b8a4c']:['#d4ae6c','#e6c88c','#cfa564','#e9cf98','#d8b678'];
    for(let i=0;i<4200;i++){ const px=rnd()*M.w, py=rnd()*M.h; ctx.save(); ctx.translate(px,py); ctx.rotate(-0.45+rnd()*0.3); ctx.globalAlpha=0.5; ctx.fillStyle=P[Math.floor(rnd()*P.length)]; ctx.beginPath(); ctx.ellipse(0,0,6+rnd()*16,1.6+rnd()*2.4,0,0,6.28); ctx.fill(); ctx.restore(); }
    ctx.globalAlpha=1;
    if(!fo){ for(let i=0;i<40;i++){ const px=rnd()*M.w, py=rnd()*M.h; ctx.strokeStyle='rgba(190,150,90,.35)'; ctx.lineWidth=2; ctx.beginPath(); for(let k=0;k<5;k++) ctx.lineTo(px+k*22,py+Math.sin(k*1.3)*5); ctx.stroke(); }
      for(let i=0;i<30;i++){ const px=rnd()*M.w, py=rnd()*M.h; ctx.strokeStyle='rgba(150,110,70,.35)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(px+rnd()*20-10,py+rnd()*14); ctx.lineTo(px+rnd()*30-15,py+rnd()*20); ctx.stroke(); } }
    else { for(let i=0;i<34;i++){ const px=rnd()*M.w, py=rnd()*M.h; ctx.fillStyle='rgba(40,70,40,.35)'; ctx.beginPath(); ctx.ellipse(px,py,60+rnd()*90,30+rnd()*40,rnd()*3,0,6.28); ctx.fill(); }
      for(let i=0;i<520;i++){ const px=rnd()*M.w, py=rnd()*M.h; ctx.fillStyle=['#8a6a3a','#a07a40','#6b8f3a','#b08a50'][Math.floor(rnd()*4)]; ctx.globalAlpha=0.6; ctx.beginPath(); ctx.ellipse(px,py,3.5,1.8,rnd()*3,0,6.28); ctx.fill(); } ctx.globalAlpha=1; }
    if(!fo){ // v18-11b 사막: 모래 색 변화 · 모래 물결 · 자갈
      const blob=(px,py,rx,ry,rot,col,a)=>{ ctx.save(); ctx.translate(px,py); ctx.rotate(rot); ctx.globalAlpha=a; ctx.fillStyle=col; ctx.beginPath(); for(let k=0;k<=14;k++){ const an=k/14*6.28, w=1+0.16*Math.sin(an*3+px*0.01)+0.1*Math.cos(an*5+py*0.02); const X=Math.cos(an)*rx*w, Y=Math.sin(an)*ry*w; k?ctx.lineTo(X,Y):ctx.moveTo(X,Y); } ctx.closePath(); ctx.fill(); ctx.restore(); };
      for(let i=0;i<90;i++) blob(rnd()*M.w,rnd()*M.h,70+rnd()*150,40+rnd()*80,rnd()*3,['#c9985a','#ecc98a','#d4a866','#f2d8a2','#c28f52'][i%5],0.4);
      for(let i=0;i<40;i++) blob(rnd()*M.w,rnd()*M.h,40+rnd()*70,22+rnd()*40,rnd()*3,['#e6c388','#c99a58'][i%2],0.25);
      ctx.globalAlpha=1;
      // 모래 물결 (길 밖 사분면에 가로 물결 띠)
      for(let i=0;i<230;i++){ const px=rnd()*M.w, py=rnd()*M.h, n=3+Math.floor(rnd()*4), len=50+rnd()*90, ang=(rnd()-0.5)*0.25;
        ctx.save(); ctx.translate(px,py); ctx.rotate(ang);
        for(let k=0;k<n;k++){ const yy=k*7; for(const [dy,col,lw] of[[0,'rgba(150,105,52,.5)',2.4],[2.6,'rgba(255,242,205,.6)',1.8]]){ ctx.beginPath(); for(let u=0;u<=len;u+=8) ctx.lineTo(u,yy+dy+Math.sin(u*0.09+k)*2.2); ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.stroke(); } }
        ctx.restore(); }
      for(let i=0;i<900;i++){ const px=rnd()*M.w, py=rnd()*M.h; ctx.fillStyle=['#b98c52','#e9cf9a','#a87c46'][i%3]; ctx.globalAlpha=0.45; ctx.beginPath(); ctx.ellipse(px,py,1.2+rnd()*2,0.9+rnd()*1.2,0,0,6.28); ctx.fill(); } ctx.globalAlpha=1;
    }
    // 길 (사거리)
    const road=(x0,y0,x1,y1)=>{ ctx.lineCap='butt'; for(const [lw,col] of[[RD_HW*2+16,fo?'rgba(60,45,25,.35)':'rgba(170,130,70,.35)'],[RD_HW*2,fo?'#b39663':'#f3e2b4'],[RD_HW*1.2,fo?'#bfa270':'#f7ebc6']]){ ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.lineWidth=lw; ctx.strokeStyle=col; ctx.stroke(); } };
    road(0,RD_C.y,M.w,RD_C.y); road(RD_C.x,0,RD_C.x,M.h);
    ctx.beginPath(); ctx.arc(RD_C.x,RD_C.y,RD_HW*1.5,0,6.28); ctx.fillStyle=fo?'#bfa270':'#f7ebc6'; ctx.fill();
    // 바퀴 자국 · 돌
    ctx.strokeStyle=fo?'rgba(90,65,35,.35)':'rgba(170,130,80,.35)'; ctx.lineWidth=3; ctx.setLineDash([22,10]);
    for(const o of[-26,26]){ ctx.beginPath(); ctx.moveTo(0,RD_C.y+o); ctx.lineTo(M.w,RD_C.y+o); ctx.stroke(); ctx.beginPath(); ctx.moveTo(RD_C.x+o,0); ctx.lineTo(RD_C.x+o,M.h); ctx.stroke(); } ctx.setLineDash([]);
    for(let i=0;i<500;i++){ let px=rnd()*M.w, py=rnd()*M.h; if(!rdRoad(px,py)) continue; ctx.beginPath(); ctx.ellipse(px,py,2+rnd()*3,1.5+rnd()*2,0,0,6.28); ctx.fillStyle=fo?'rgba(90,70,40,.5)':'rgba(200,170,120,.55)'; ctx.fill(); }
    if(fo){ for(let i=0;i<14;i++){ const ax=rnd()<0.5, px=ax?rnd()*M.w:RD_C.x+rand(-60,60), py=ax?RD_C.y+rand(-60,60):rnd()*M.h; ctx.strokeStyle='rgba(90,60,30,.7)'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(px-30,py-8); ctx.quadraticCurveTo(px,py+8,px+34,py-4); ctx.stroke(); }
      for(let i=0;i<10;i++){ const px=RD_C.x+rand(-500,500), py=RD_C.y+rand(-40,40); ctx.fillStyle='rgba(120,160,190,.45)'; ctx.beginPath(); ctx.ellipse(px,py,18+rnd()*18,6+rnd()*5,0,0,6.28); ctx.fill(); } }
    // 꽃 · 풀
    for(let i=0;i<360;i++){ const px=rnd()*M.w, py=rnd()*M.h; if(rdRoad(px,py,6)) continue; ctx.fillStyle=fo?['#c9a6ff','#fff4dc','#ffd76a','#9fe8ff'][Math.floor(rnd()*4)]:['#fff4dc','#ffd76a','#f7c08a'][Math.floor(rnd()*3)]; ctx.beginPath(); ctx.arc(px,py,2,0,6.28); ctx.fill(); }
  });
  return (RD_GROUND[map]=c); }
function rdDrawFloor(t,x0,x1,y0,y1){ const map=WD.map, c=rdGround(map), S=1.25, M=WMAPS[map]; const sx=Math.max(0,x0), sy=Math.max(0,y0), ex=Math.min(M.w,x1), ey=Math.min(M.h,y1); if(ex<=sx||ey<=sy) return;
  ctx.drawImage(c,sx*S,sy*S,(ex-sx)*S,(ey-sy)*S,sx,sy,ex-sx,ey-sy); }
/* ---- 소품 ---- */
function rdDrawObs(o,t){ if(o.dr) return o.dr(o,t); const x=o.x, y=o.y, s=o.s||1; ctx.save(); ctx.translate(x,y);
  if(o.k==='sign'){ softShadow(ctx,0,2,16,5,0.3); rr(-4,-104,8,106,3); twFill('#8a5a38'); const S=RD_SIGN[o.b];
    S.forEach((q,i)=>{ const yy=-96+i*28, dir=q[1]||1, w=96; ctx.save(); ctx.translate(0,yy); if(q[2]){ ctx.rotate(q[2]<0?-0.25:0.25); } ctx.beginPath(); if(dir>0){ ctx.moveTo(-6,-10); ctx.lineTo(w-14,-10); ctx.lineTo(w,0); ctx.lineTo(w-14,10); ctx.lineTo(-6,10); } else { ctx.moveTo(6,-10); ctx.lineTo(-w+14,-10); ctx.lineTo(-w,0); ctx.lineTo(-w+14,10); ctx.lineTo(6,10); } ctx.closePath(); twFill(i%2?'#d8a868':'#e8bd7c',1.8); T(q[0],dir>0?w/2-6:-w/2+6,0.5,10.5,TW_INK,'center',0); ctx.restore(); });
    ctx.restore(); return; }
  ctx.scale(s,s);
  if(o.k==='sag'){ softShadow(ctx,2,2,16,5,0.3); rr(-7,-58,14,58,7); twFill('#5aa060',2); rr(-21,-42,9,22,4.5); twFill('#5aa060',1.8); rr(-21,-26,16,8,4); twFill('#5aa060',1.6); rr(12,-48,9,20,4.5); twFill('#5aa060',1.8); rr(6,-32,15,8,4); twFill('#5aa060',1.6); ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(-2,-52); ctx.lineTo(-2,-6); ctx.stroke(); if(o.v===0){ ctx.fillStyle='#ffd76a'; ctx.beginPath(); ctx.arc(0,-60,3.4,0,6.28); ctx.fill(); } }
  else if(o.k==='bcac'){ softShadow(ctx,1,2,12,4,0.3); ctx.beginPath(); ctx.ellipse(0,-11,11,12,0,0,6.28); twFill('#6aa868',1.8); ctx.strokeStyle='rgba(62,42,28,.5)'; ctx.lineWidth=1; for(const dx of[-5,0,5]){ ctx.beginPath(); ctx.moveTo(dx,-22); ctx.lineTo(dx,0); ctx.stroke(); } ctx.fillStyle='#f7b6c8'; ctx.beginPath(); ctx.arc(0,-23,3,0,6.28); ctx.fill(); }
  else if(o.k==='rock'){ softShadow(ctx,2,2,18,5,0.28); for(const [dx,dy,r,c] of[[-8,-7,10,'#c9a880'],[7,-8,9,'#ddc098'],[0,-15,8,'#d2b48c']]){ ctx.beginPath(); ctx.ellipse(dx,dy,r,r*0.72,0,0,6.28); twFill(c); } }
  else if(o.k==='dtree'){ softShadow(ctx,2,2,12,4,0.25); ctx.strokeStyle=TW_INK; ctx.lineCap='round'; for(const [lw,col] of[[7,TW_INK],[4,'#9a7450']]){ ctx.lineWidth=lw; ctx.strokeStyle=col; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-36); ctx.moveTo(0,-22); ctx.lineTo(-12,-34); ctx.moveTo(0,-28); ctx.lineTo(11,-42); ctx.moveTo(-12,-34); ctx.lineTo(-16,-40); ctx.stroke(); } }
  else if(o.k==='brush'){ softShadow(ctx,1,2,12,4,0.22); for(const [dx,dy,r] of[[-6,-6,7],[5,-7,7],[0,-12,6]]){ ctx.beginPath(); ctx.arc(dx,dy,r,0,6.28); twFill('#b5b06a',1.5); } }
  else if(o.k==='tree'){ softShadow(ctx,4,4,32,10,0.35); rr(-6,-30,12,32,4); twFill('#6b4a30',2); for(const [dx,dy,r,c] of[[-18,-46,20,'#3f6e3c'],[16,-48,20,'#3a663a'],[0,-66,24,'#4a7c44'],[0,-44,18,'#457640']]){ ctx.beginPath(); ctx.arc(dx,dy,r,0,6.28); twFill(o.v===1?'#3c6a48':c,2); } ctx.fillStyle='rgba(255,255,255,.12)'; ctx.beginPath(); ctx.arc(-8,-74,9,0,6.28); ctx.fill(); }
  else if(o.k==='pine'){ softShadow(ctx,3,2,20,6,0.3); rr(-3,-12,6,14,2); twFill('#6b4a30'); const L=[[-26,'#2f5c3c'],[-42,'#386a44'],[-56,'#44784c']]; for(let i=0;i<3;i++){ const yy=L[i][0], w=22-i*5; ctx.beginPath(); ctx.moveTo(-w,yy+16); ctx.lineTo(0,yy-14); ctx.lineTo(w,yy+16); ctx.closePath(); twFill(L[i][1]); } }
  else if(o.k==='fern'){ ctx.strokeStyle='#5a9a50'; ctx.lineWidth=3; ctx.lineCap='round'; for(let i=0;i<5;i++){ const a=-2.6+i*0.55; ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(Math.cos(a)*10,-8+Math.sin(a)*6,Math.cos(a)*18,Math.sin(a)*14); ctx.stroke(); } }
  else if(o.k==='mush'){ softShadow(ctx,1,2,10,3,0.25); rr(-3,-10,6,10,2); twFill('#f4ecd8',1.4); ctx.beginPath(); ctx.ellipse(0,-11,9,6,0,3.14,6.28); ctx.closePath(); twFill(o.v===2?'#c9a6ff':'#e8a060',1.6); ctx.fillStyle='#fff4dc'; ctx.beginPath(); ctx.arc(-3,-13,1.6,0,6.28); ctx.arc(3,-14,1.4,0,6.28); ctx.fill(); }
  else if(o.k==='mrock'){ softShadow(ctx,2,2,18,5,0.3); ctx.beginPath(); ctx.ellipse(0,-9,15,11,0,0,6.28); twFill('#8f9488',2); ctx.beginPath(); ctx.ellipse(-2,-16,11,5,0,3.14,6.28); ctx.fillStyle='#6fa058'; ctx.fill(); }
  else if(o.k==='log'){ softShadow(ctx,0,2,26,6,0.3); rr(-26,-14,52,16,8); twFill('#8a6a44',2); ctx.beginPath(); ctx.ellipse(24,-6,6,8,0,0,6.28); twFill('#c9a070',1.6); ctx.fillStyle='#6fa058'; ctx.beginPath(); ctx.ellipse(-8,-14,10,3,0,0,6.28); ctx.fill(); }
  ctx.restore(); }
/* ---- v18-11b · 사막 사거리 배경 채우기 (그림 전용 · 부딪힘 없음 · 길 위에는 놓지 않음) ---- */
function rrr(x,y,w,h,r){ r=Math.min(r||0,Math.abs(w)/2,Math.abs(h)/2); ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
const RD_DECO={};
const RDD_R={cclus:30,sags:12,pcac:16,barrelc:10,rpile:20,mesa:48,dmound:26,dbush:13,wheel:20,fence:34,barrels:20,post:12};
function rdDeco(map){ if(awMap(map)) return awDeco(map); if(RD_DECO[map]) return RD_DECO[map]; for(const k in RD_DECO) delete RD_DECO[k]; if(map!=='rdd') return (RD_DECO[map]={L:[],G:{}});
  const M=WMAPS[map], rnd=seeded(18111), L=[], occ=[];
  const add=(x,y,k,o)=>{ const r=RDD_R[k]; if(rdRoad(x,y,r*0.75+12)) return false; if(x<r*0.6||y<10||x>M.w-r*0.6) return false;
    for(const q of occ){ if(Math.hypot(q.x-x,(q.y-y)*1.25)<(q.r+r)*0.56) return false; }
    occ.push({x,y,r}); L.push(Object.assign({x,y,k,r,deco:1,s:0.85+rnd()*0.3,v:Math.floor(rnd()*4),f:rnd()<0.5?-1:1},o||{})); return true; };
  const O=rdObs(map); for(const o of O.L) occ.push({x:o.x,y:o.y,r:o.r+(o.k==='sign'?46:8)});
  const groups=['cclus','rpile','pcac','mesa','dbush','sags','barrelc','rpile','dbush','pcac','cclus','dmound'];
  // 네 사분면 바둑판: 칸마다 무리 하나 (선인장 무리 · 바위 · 메사 · 마른 덤불 · 소품)
  const SX=124, SY=92;
  for(const sy of [-1,1]) for(const sx of [-1,1]){ let ci=Math.floor(rnd()*groups.length);
    for(let j=0;;j++){ const by=RD_C.y+sy*(RD_HW+44+j*SY); if(by<20||by>M.h-10) break;
      for(let i=0;;i++){ const bx=RD_C.x+sx*(RD_HW+64+i*SX); if(bx<20||bx>M.w-20) break;
        const x=bx+(rnd()-0.5)*60, y=by+(rnd()-0.5)*44; let k=groups[(ci++)%groups.length]; if(rnd()<0.25) k=groups[Math.floor(rnd()*groups.length)];
        if(!add(x,y,k)&&(k==='mesa')) add(x,y,'rpile');
        // 무리 곁 작은 덤불 · 통선인장
        if(rnd()<0.55){ const a=rnd()*6.28, d=46+rnd()*20; add(x+Math.cos(a)*d,y+Math.sin(a)*d*0.7,rnd()<0.5?'dbush':'barrelc',{s:0.7+rnd()*0.25}); }
      } } }
  // 길가 가장자리 띠 (길에서 14~40px) — 작은 덤불 · 통선인장 · 자갈 무더기 · 선인장 부채
  for(const sy of [-1,1]) for(let x=20;x<M.w;x+=58){ if(rnd()<0.3) continue; const k=['dbush','barrelc','rpile','pcac','dbush'][Math.floor(rnd()*5)]; add(x+rnd()*30,RD_C.y+sy*(RD_HW+16+RDD_R[k]*0.4+rnd()*22),k,{s:0.62+rnd()*0.2}); }
  for(const sx of [-1,1]) for(let y=20;y<M.h;y+=58){ if(rnd()<0.3) continue; const k=['dbush','barrelc','rpile','pcac','dbush'][Math.floor(rnd()*5)]; add(RD_C.x+sx*(RD_HW+16+RDD_R[k]*0.6+rnd()*22),y+rnd()*30,k,{s:0.62+rnd()*0.2}); }
  // 교차로에서 보이는 네 귀퉁이: 큰 메사 · 선인장 무리 · 소품을 정해진 자리에
  const LM=[[-1,-1,[['mesa',250,150],['cclus',130,120],['rpile',330,70],['sags',380,175]]],
            [ 1,-1,[['cclus',200,140],['mesa',360,120],['wheel',120,70],['rpile',280,60]]],
            [-1, 1,[['cclus',230,110],['mesa',380,90],['wheel',110,60],['barrels',330,150]]],
            [ 1, 1,[['mesa',230,100],['cclus',370,130],['fence',120,60],['rpile',300,60]]]];
  for(const [sx,sy,items] of LM) for(const [k,dx,dy] of items){ let done=false; for(let t=0;t<14&&!done;t++){ const x=RD_C.x+sx*(dx+(rnd()-0.5)*40), y=RD_C.y+sy*(dy+(rnd()-0.5)*30); done=add(x,y,k,{s:k==='mesa'?1.05+rnd()*0.15:0.95+rnd()*0.2}); } }
  // 사분면마다 사막 소품 (마차 바퀴 · 부서진 울타리 · 통 · 작은 표지판) — 교차로에서 보이는 자리
  const P=[['wheel',-1,-1],['fence',1,-1],['barrels',-1,1],['post',1,1],['barrels',1,-1],['wheel',-1,1],['fence',-1,-1],['post',-1,1]];
  for(const [k,sx,sy] of P){ for(let t=0;t<16;t++){ const x=RD_C.x+sx*(RD_HW+90+rnd()*230), y=RD_C.y+sy*(RD_HW+50+rnd()*110); if(add(x,y,k,{s:1+rnd()*0.15})) break; } }
  const G={}; for(const o of L){ const key=Math.floor(o.x/200)+','+Math.floor(o.y/200); (G[key]=G[key]||[]).push(o); } return (RD_DECO[map]={L,G}); }
/* 소품 그리기 (원점은 바닥 가운데) */
function rddSag(x,y,h,w,arms,col){ ctx.save(); ctx.translate(x,y); rrr(-w/2,-h,w,h,w/2); twFill(col,1.8);
  if(arms&1){ rrr(-w/2-w*0.95,-h*0.62,w*0.62,h*0.36,w*0.3); twFill(col,1.6); rrr(-w/2-w*0.95,-h*0.62-h*0.22,w*0.62,h*0.3,w*0.3); twFill(col,1.6); }
  if(arms&2){ rrr(w/2+w*0.33,-h*0.74,w*0.62,h*0.34,w*0.3); twFill(col,1.6); rrr(w/2+w*0.33,-h*0.74-h*0.24,w*0.62,h*0.32,w*0.3); twFill(col,1.6); }
  ctx.strokeStyle='rgba(30,60,30,.28)'; ctx.lineWidth=1.1; for(const dx of[-w*0.22,0,w*0.22]){ ctx.beginPath(); ctx.moveTo(dx,-h+w*0.4); ctx.lineTo(dx,-3); ctx.stroke(); }
  ctx.strokeStyle='rgba(255,255,220,.4)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(-w*0.2,-h+w*0.5); ctx.lineTo(-w*0.2,-h*0.3); ctx.stroke(); ctx.restore(); }
function rdDrawDeco(o){ if(o.dr) return o.dr(o); const s=o.s||1; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(s*(o.k==='fence'||o.k==='wheel'?o.f:1),s); const v=o.v;
  if(o.k==='cclus'){ softShadow(ctx,4,3,40,11,0.26);
    rddSag(-22,0,44+v*4,11,1,'#5f9a5a'); rddSag(0,-2,66+v*6,14,3,'#5aa060'); rddSag(22,1,36,10,2,'#6aa868');
    ctx.beginPath(); ctx.ellipse(9,0,8,8,0,0,6.28); twFill('#79b06a',1.5); if(v%2===0){ ctx.fillStyle='#ffd76a'; ctx.beginPath(); ctx.arc(0,-68-v*6,3.2,0,6.28); ctx.fill(); } }
  else if(o.k==='sags'){ softShadow(ctx,2,2,17,5,0.26); rddSag(0,0,52+v*8,13,v%3,'#5aa060'); }
  else if(o.k==='pcac'){ softShadow(ctx,2,3,22,6,0.24); const P=[[-10,-8,11,8],[2,-10,12,9],[-4,-22,10,8],[12,-20,9,7],[-14,-18,7,6]];
    for(let i=0;i<P.length;i++){ const [dx,dy,rx,ry]=P[i]; ctx.save(); ctx.translate(dx,dy); ctx.rotate((i%2?0.5:-0.4)); ctx.beginPath(); ctx.ellipse(0,0,rx,ry,0,0,6.28); twFill(i%2?'#7fb06a':'#6aa566',1.6);
      ctx.fillStyle='rgba(40,60,30,.35)'; for(let k=0;k<3;k++){ ctx.beginPath(); ctx.arc(-4+k*4,(k%2)*3-1,0.9,0,6.28); ctx.fill(); } ctx.restore(); }
    if(v%2){ ctx.fillStyle='#f2c46a'; for(const [dx,dy] of[[-4,-30],[12,-27]]){ ctx.beginPath(); ctx.arc(dx,dy,2.6,0,6.28); ctx.fill(); } } }
  else if(o.k==='barrelc'){ softShadow(ctx,1,2,13,4,0.26); ctx.beginPath(); ctx.ellipse(0,-12,12,13,0,0,6.28); twFill('#6aa868',1.8);
    ctx.strokeStyle='rgba(40,60,30,.45)'; ctx.lineWidth=1; for(const dx of[-6,0,6]){ ctx.beginPath(); ctx.moveTo(dx,-24); ctx.quadraticCurveTo(dx*1.3,-12,dx,0); ctx.stroke(); }
    ctx.fillStyle=v%2?'#f0b85a':'#f2a0b8'; ctx.beginPath(); ctx.arc(0,-25,3.2,0,6.28); ctx.fill(); }
  else if(o.k==='rpile'){ softShadow(ctx,4,3,26,7,0.26); const P=[[-13,-6,12,8,'#c29a6a'],[12,-7,11,8,'#d8b27e'],[-2,-14,12,9,'#cfaa76'],[4,-22,8,6,'#dcba88']];
    for(const [dx,dy,rx,ry,c] of P){ ctx.beginPath(); ctx.moveTo(dx-rx,dy+ry*0.5); ctx.quadraticCurveTo(dx-rx*0.8,dy-ry,dx-rx*0.1,dy-ry*1.05); ctx.quadraticCurveTo(dx+rx*0.9,dy-ry*0.9,dx+rx,dy+ry*0.4); ctx.quadraticCurveTo(dx,dy+ry*0.9,dx-rx,dy+ry*0.5); ctx.closePath(); twFill(c,1.7); }
    ctx.fillStyle='rgba(90,60,30,.18)'; ctx.beginPath(); ctx.ellipse(2,-5,10,3,0,0,6.28); ctx.fill(); }
  else if(o.k==='mesa'||o.k==='dmound'){ const big=o.k==='mesa', w=big?64:34, h=big?50:26; softShadow(ctx,12,6,w*1.12,w*0.3,0.26);
    // 사다리꼴 대지 + 절벽 면 (가로 지층)
    const tw=w*(big?0.7:0.66);
    const outline=()=>{ ctx.beginPath(); ctx.moveTo(-w,0); ctx.quadraticCurveTo(-w*0.98,-h*0.3,-w*0.86,-h*0.42); ctx.lineTo(-tw-w*0.06,-h*0.9);
      ctx.quadraticCurveTo(-tw,-h*1.02,-tw+w*0.12,-h); ctx.lineTo(tw*0.7,-h*0.98); ctx.quadraticCurveTo(tw+w*0.05,-h*0.96,tw+w*0.08,-h*0.8);
      ctx.lineTo(w*0.84,-h*0.36); ctx.quadraticCurveTo(w*0.97,-h*0.2,w,0); ctx.quadraticCurveTo(0,h*0.16,-w,0); ctx.closePath(); };
    outline(); twFill('#c98a52',2.2);
    ctx.save(); outline(); ctx.clip();
    // 지층
    const B=[['#e3b076',0.0,0.2],['#cf9058',0.2,0.18],['#e8bb82',0.38,0.16],['#c4844c',0.54,0.2],['#d9a066',0.74,0.3]];
    for(const [c,u,hh] of B){ ctx.fillStyle=c; ctx.beginPath(); const y0=-h+h*u*1.05; ctx.moveTo(-w-3,y0); for(let x=-w-3;x<=w+3;x+=10) ctx.lineTo(x,y0+Math.sin(x*0.07+u*9)*1.6); for(let x=w+3;x>=-w-3;x-=10) ctx.lineTo(x,y0+h*hh+Math.sin(x*0.07+u*9+1)*1.6); ctx.closePath(); ctx.fill(); }
    // 오른쪽 그늘 · 세로 침식 골
    ctx.fillStyle='rgba(96,52,26,.2)'; ctx.beginPath(); ctx.moveTo(w*0.42,-h*1.1); ctx.lineTo(w+4,-h*1.1); ctx.lineTo(w+4,h*0.3); ctx.lineTo(w*0.62,h*0.3); ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(110,62,30,.22)'; for(const u of [-0.62,-0.25,0.12,0.36]){ ctx.beginPath(); ctx.moveTo(u*w,-h*0.95); ctx.lineTo(u*w+w*0.07,-h*0.95); ctx.lineTo(u*w+w*0.1,h*0.1); ctx.lineTo(u*w-w*0.01,h*0.1); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    // 윗면 (평평한 대지)
    ctx.beginPath(); ctx.moveTo(-tw+w*0.1,-h*0.99); ctx.lineTo(tw*0.72,-h*0.97); ctx.quadraticCurveTo(tw+w*0.02,-h*0.86,tw-w*0.06,-h*0.8); ctx.lineTo(-tw+w*0.02,-h*0.8); ctx.quadraticCurveTo(-tw-w*0.08,-h*0.9,-tw+w*0.1,-h*0.99); ctx.closePath(); ctx.fillStyle='#f2d2a2'; ctx.fill(); ctx.lineWidth=1.3; ctx.strokeStyle='rgba(62,42,28,.8)'; ctx.stroke();
    for(const [dx,rx] of[[-w*0.98,8],[w*1.0,7]]){ ctx.beginPath(); ctx.ellipse(dx,-2,rx,rx*0.62,0,0,6.28); twFill('#c9a27a',1.5); }
    if(big&&v%2===0){ rddSag(-w*1.08,4,36,9,1,'#5f9a5a'); } }
  else if(o.k==='dbush'){ softShadow(ctx,2,2,17,4,0.22); const c=v%2?'#a8985a':'#b3a262', c2=v%2?'#bfae6c':'#c8b878';
    ctx.strokeStyle='#7a5a34'; ctx.lineWidth=1.6; ctx.lineCap='round'; for(let k=0;k<6;k++){ const a=-2.8+k*0.5; ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(Math.cos(a)*10,-6,Math.cos(a)*17,-3+Math.sin(a)*15); ctx.stroke(); }
    for(const [dx,dy,r] of[[-7,-7,7.5],[7,-8,7.5],[0,-14,8]]){ ctx.beginPath(); ctx.arc(dx,dy,r,0,6.28); twFill(c,1.5); }
    ctx.fillStyle=c2; for(const [dx,dy,r] of[[-8,-10,3.5],[6,-11,3.5],[0,-17,3.5]]){ ctx.beginPath(); ctx.arc(dx,dy,r,0,6.28); ctx.fill(); }
    ctx.strokeStyle='#6e7a3e'; ctx.lineWidth=1.2; for(let k=0;k<4;k++){ const a=-2.4+k*0.6; ctx.beginPath(); ctx.moveTo(Math.cos(a)*6,-8+Math.sin(a)*3); ctx.lineTo(Math.cos(a)*15,-8+Math.sin(a)*13); ctx.stroke(); } }
  else if(o.k==='wheel'){ softShadow(ctx,2,2,22,5,0.26); ctx.save(); ctx.translate(0,-19); ctx.rotate(-0.18);
    ctx.beginPath(); ctx.arc(0,0,19,0,6.28); twFill('#b98a52',3.2); ctx.beginPath(); ctx.arc(0,0,14.5,0,6.28); ctx.fillStyle='#d2a468'; ctx.fill();
    ctx.strokeStyle=TW_INK; ctx.lineWidth=1.6; for(let k=0;k<4;k++){ const a=k*0.785+0.2; ctx.beginPath(); ctx.moveTo(Math.cos(a)*14,Math.sin(a)*14); ctx.lineTo(-Math.cos(a)*14,-Math.sin(a)*14); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0,0,4.5,0,6.28); twFill('#8a5a34',1.6); ctx.restore();
    ctx.save(); ctx.translate(20,-3); ctx.rotate(0.12); rrr(-12,-3,26,5,2); twFill('#a87a48',1.5); ctx.restore(); }
  else if(o.k==='fence'){ softShadow(ctx,0,3,40,6,0.22);
    const post=(x,hh,lean)=>{ ctx.save(); ctx.translate(x,0); ctx.rotate(lean); rrr(-3.5,-hh,7,hh,1.5); twFill('#a87a4c',1.7); ctx.restore(); };
    post(-32,34,0); post(0,36,-0.05); post(32,26,0.22);
    ctx.save(); ctx.rotate(-0.04); rrr(-34,-30,36,5,1.5); twFill('#c0955f',1.5); ctx.restore();
    ctx.save(); ctx.translate(16,-16); ctx.rotate(0.42); rrr(-18,-2.5,38,5,1.5); twFill('#b88a55',1.5); ctx.restore();
    ctx.save(); ctx.translate(4,-3); ctx.rotate(-0.08); rrr(-20,-2,34,4.5,1.5); twFill('#a87a4c',1.4); ctx.restore(); }
  else if(o.k==='barrels'){ softShadow(ctx,2,3,26,6,0.26);
    const bar=(x,y,hh,ww,lie)=>{ ctx.save(); ctx.translate(x,y); if(lie) ctx.rotate(1.5708);
      rrr(-ww/2,-hh,ww,hh,ww*0.22); twFill('#b5854f',1.8); ctx.save(); ctx.clip(); ctx.fillStyle='rgba(70,40,20,.18)'; ctx.fillRect(ww*0.15,-hh,ww*0.4,hh); ctx.fillStyle='#5e5148'; ctx.fillRect(-ww/2,-hh*0.8,ww,3); ctx.fillRect(-ww/2,-hh*0.28,ww,3); ctx.restore();
      if(!lie){ ctx.beginPath(); ctx.ellipse(0,-hh,ww/2,ww*0.18,0,0,6.28); twFill('#d2a468',1.5); } ctx.restore(); };
    bar(-10,0,28,20,false); bar(13,0,26,19,v%2===0); }
  else if(o.k==='post'){ softShadow(ctx,0,2,10,3,0.22); rrr(-2.5,-44,5,44,1.5); twFill('#8a5a38',1.6);
    for(let i=0;i<(v%2?1:2);i++){ const yy=-40+i*12, dir=i%2?1:-1; ctx.save(); ctx.translate(0,yy); ctx.beginPath(); if(dir>0){ ctx.moveTo(-3,-5); ctx.lineTo(22,-5); ctx.lineTo(28,0); ctx.lineTo(22,5); ctx.lineTo(-3,5);} else { ctx.moveTo(3,-5); ctx.lineTo(-22,-5); ctx.lineTo(-28,0); ctx.lineTo(-22,5); ctx.lineTo(3,5);} ctx.closePath(); twFill('#d8a868',1.5); ctx.restore(); } }
  ctx.restore(); }
/* 굴러가는 회전초 (사막) */
function rddTw(q){ const by=-Math.abs(Math.sin(q.ph*0.5))*9, R=q.r||14; softShadow(ctx,q.x,q.y+2,R*1.1,R*0.3,0.2); ctx.save(); ctx.translate(q.x,q.y-R+by); ctx.rotate(q.ph*(q.vx>0?1:-1)*0.3);
  ctx.beginPath(); ctx.arc(0,0,R*0.92,0,6.28); ctx.fillStyle='rgba(176,136,74,.55)'; ctx.fill();
  for(let k=0;k<7;k++){ ctx.beginPath(); ctx.ellipse(0,0,R,R*0.66,k*0.45,0,6.28); ctx.strokeStyle=k%2?'#8a6634':'#6e4e26'; ctx.lineWidth=1.8; ctx.stroke(); }
  ctx.strokeStyle=TW_INK; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(0,0,R,0,6.28); ctx.stroke(); ctx.restore(); }
/* ---- 미니맵 (사거리) ---- */
function rdMiniDeco(mw,mh,map){ const M=WMAPS[map], sx=mw/M.w, sy=mh/M.h, fo=map==='rdf'; ctx.fillStyle=fo?'#e8dcb8':'#f3e3bb'; ctx.fillRect(0,0,mw,mh);
  ctx.strokeStyle='#b98a5a'; ctx.lineWidth=Math.max(3,RD_HW*2*sx); ctx.beginPath(); ctx.moveTo(0,RD_C.y*sy); ctx.lineTo(mw,RD_C.y*sy); ctx.moveTo(RD_C.x*sx,0); ctx.lineTo(RD_C.x*sx,mh); ctx.stroke();
  ctx.strokeStyle='#5a3e28'; ctx.lineWidth=1.4; ctx.strokeRect(1,1,mw-2,mh-2);
  ctx.save(); ctx.translate(RD_C.x*sx,RD_C.y*sy); ctx.beginPath(); for(let i=0;i<10;i++){ const a=i/10*6.28-1.57, r=i%2?2.5:6; ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r); } ctx.closePath(); ctx.fillStyle='#ffd24c'; ctx.fill(); ctx.lineWidth=1; ctx.strokeStyle=TW_INK; ctx.stroke(); ctx.restore(); }
/* ---- 무리 생기기 ---- */
function rdPick(b,wave){ const W0=RD_MIX[b], keys=Object.keys(W0).filter(k=>!(wave===0&&(k==='brute'||k==='sham'))&&!(wave===1&&k==='sham')); let s=0; for(const k of keys) s+=W0[k]; let r=Math.random()*s; for(const k of keys){ r-=W0[k]; if(r<0) return k; } return 'gob'; }
function rdFoe(rk,x,y,o){ o=o||{}; const K=RD_KIND[rk]||RD_KIND.gob, lk=1+0.07*(jLv()-1), hp=Math.round(K.hp*lk*(o.hpM||1));
  const e={g:-4,rk,x,y,hx:x,hy:y,hp,max:hp,r:(K.r)*(o.rM||1),spd:K.spd*(o.spM||1),reg:0,col:'#ffd24c',lead:!!o.elite,elite:!!o.elite,small:!!o.small,hit:0,face:1,ph:Math.random()*6,st:'walk',stT:0,cd:1+Math.random()*1.5,t:0,agg:true,wt:0,wx:x,wy:y,fire:99,dir:o.dir};
  WD.en.push(e); return e; }
function rdSpawnOne(R){ const d=R.dirI++%4, M=WMAPS[WD.map], j=rand(-RD_HW*0.7,RD_HW*0.7);
  const P=[[24,RD_C.y+j],[M.w-24,RD_C.y+j],[RD_C.x+j,24],[RD_C.x+j,M.h-24]][d]; let rk=rdPick(R.b,R.wave); R.ws=R.ws&&R.ws.w===R.wave?R.ws:{w:R.wave,k:{}}; const miss=Object.keys(RD_MIX[R.b]).filter(k=>!R.ws.k[k]&&!(R.wave===0&&(k==='brute'||k==='sham'))&&!(R.wave===1&&k==='sham')); if(miss.length&&Math.random()<0.5) rk=miss[0]; R.ws.k[rk]=1; // 웨이브마다 종류가 고루 섞여요
  rdFoe(rk,P[0],P[1],{dir:d}); R.dirN[d]++; R.spawned++; R.left--; if(window.__rdLog) window.__rdLog.push(['spawn',d,rk]); }
function rdStep(dt){ const D=WD, R=D.rd, h=D.h; if(!R) return;
  for(const q of R.tw){ q.x+=q.vx*dt; q.ph+=dt*Math.abs(q.vx)/14; if(q.sx){ const a=RD_C.x+q.sx*(RD_HW+26), b=RD_C.x+q.sx*860; if(q.sx>0){ if(q.x<a) q.x=b; if(q.x>b) q.x=a; } else { if(q.x>a) q.x=b; if(q.x<b) q.x=a; } } else { if(q.x<-60) q.x=1860; if(q.x>1860) q.x=-60; } }
  for(const f of R.fly){ f.ph+=dt; }
  if(R.st==='clear'){ R.clearT+=dt; if(R.clearT>1.8&&!R.fin){ R.fin=1; rdFinish(); } return; }
  const alive=D.en.filter(e=>e.rk&&!e.dead).length;
  if(R.gap>0){ R.gap-=dt; if(R.gap<=0){ D.banner={s:'WAVE '+(R.wave+1)+'/'+R.nW,sub:R.wave+1===R.nW?'마지막 웨이브 · 마물 대장이 와요!':'네 갈래 길에서 몰려와요',t:0}; } return; }
  if(R.left>0){ R.spT-=dt; if(R.spT<=0&&alive<RD_CAP){ R.spT=RD_SPI; rdSpawnOne(R); } }
  else if(R.wave===R.nW-1&&!R.elite){ R.elite=true; const M=WMAPS[D.map], d=Math.floor(Math.random()*4), P=[[24,RD_C.y],[M.w-24,RD_C.y],[RD_C.x,24],[RD_C.x,M.h-24]][d]; const e=rdFoe('brute',P[0],P[1],{elite:1,hpM:4,rM:1.4,spM:0.9,dir:d}); R.dirN[d]++; sfx.warn&&sfx.warn(); jToast('마물 대장이 '+['왼쪽','오른쪽','위','아래'][d]+' 길에서 와요!'); }
  else if(alive===0){ R.wave++; jXp(8,'road'); if(R.wave>=R.nW){ R.st='clear'; R.clearT=0; D.banner={s:'길이 뚫렸어요!',sub:'수배범 은신처로 가요',t:0}; sfx.win&&sfx.win(); save.bank+=40; jXp(20,'road'); persist(); if(window.__rdLog) window.__rdLog.push(['clear',R.kills]); }
    else { R.left=RD_WAVES[R.wave]; R.gap=1.6; jToast('웨이브 '+R.wave+' 끝! 경험치 +8'); } } }
/* ---- 무리 움직임 (모양 · 예고로 읽혀요) ---- */
function rdAI(e,dt,D,h){ e.t+=dt; e.cd-=dt; const dx=h.x-e.x, dy=h.y-e.y, d=Math.hypot(dx,dy)||1, ux=dx/d, uy=dy/d; const mv=(sp,k)=>{ const w=Math.sin(e.ph*1.7+e.t*2)*0.35; e.x+=(ux*k-uy*w)*sp*dt; e.y+=(uy*k+ux*w)*sp*dt; };
  if(e.st!=='dash') e.face=dx>=0?1:-1;
  const touch=()=>{ if(d<e.r+13) wHurtHero(1); };
  switch(e.rk){
    case 'gob': case 'imp': mv(e.spd,1); touch(); break;
    case 'slime': { const hop=Math.max(0,Math.sin(e.t*5+e.ph)); mv(e.spd*(0.3+hop*1.4),1); e.sq=hop; touch(); break; }
    case 'brute': if(e.st==='walk'){ mv(e.spd,1); touch(); if(d<300&&e.cd<=0){ e.st='wind'; e.stT=e.elite?0.9:0.75; e.tx=ux; e.ty=uy; e.tl=Math.min(320,d+80); } }
      else if(e.st==='wind'){ e.stT-=dt; if(e.stT<=0){ e.st='dash'; e.stT=e.tl/460; } }
      else if(e.st==='dash'){ e.stT-=dt; e.x+=e.tx*460*dt; e.y+=e.ty*460*dt; e.face=e.tx>=0?1:-1; touch(); if(e.stT<=0){ e.st='rest'; e.stT=0.8; } }
      else { e.stT-=dt; if(e.stT<=0){ e.st='walk'; e.cd=e.elite?1.6:2.4; } } break;
    case 'gun': if(e.st==='aim'){ e.stT-=dt; if(e.stT<=0){ e.st='walk'; e.cd=1.9+Math.random()*0.9; const a=Math.atan2(h.y-6-(e.y-10),h.x-e.x); D.esh.push({x:e.x,y:e.y-10,vx:Math.cos(a)*205,vy:Math.sin(a)*205,life:2.6,k:D.map==='rdf'?'spore':'rock'}); if(thrW('es',0.12)) sfx.eshot(); } break; }
      mv(e.spd,d>270?1:(d<190?-0.8:0.05)); if(e.cd<=0&&d<430){ e.st='aim'; e.stT=0.55; } break;
    case 'boom': if(e.st==='fuse'){ e.stT-=dt; if(e.stT<=0){ D.fx.push({k:'boom',x:e.x,y:e.y,t:0}); sfx.boom(); if(Math.hypot(h.x-e.x,(h.y-e.y)*1.2)<80) wHurtHero(1); D.shake=Math.max(D.shake||0,5); rdKill(e,true); } break; }
      mv(e.spd,1); if(d<78){ e.st='fuse'; e.stT=0.85; } break;
    case 'sham': if(e.st==='cast'){ e.stT-=dt; if(e.stT<=0){ e.st='walk'; e.cd=5.5; const n=D.en.filter(q=>q.rk&&!q.dead).length; for(let k=0,cp=awOn()?awCap()+2:RD_CAP+4;k<2&&n+k<cp;k++) rdFoe('imp',e.cx+(k?16:-16),e.cy,{}); D.fx.push({k:'poof',x:e.cx,y:e.cy,t:0}); } break; }
      mv(e.spd,d>290?1:(d<220?-0.7:0.1)); if(e.cd<=0&&d<480){ e.st='cast'; e.stT=0.9; e.cx=e.x+ux*60; e.cy=e.y+uy*60; } break;
  }
  if(d>520){ e.far=(e.far||0)+dt; if(e.far>3){ e.x+=ux*90*dt; e.y+=uy*90*dt; } } else e.far=0;
  const M=WMAPS[D.map]; e.x=clamp(e.x,10,M.w-10); e.y=clamp(e.y,14,M.h-10); }
function rdKill(e,boomed){ const D=WD, R=D.rd; e.dead=true; D.kills++; if(R) R.kills++; save.w.kills=(save.w.kills||0)+1;
  D.coins.push({x:e.x+rand(-6,6),y:e.y+rand(-5,5),v:e.elite?30:(2+Math.floor(Math.random()*3)),t:0});
  D.fx.push({k:'poof',x:e.x,y:e.y,t:0}); if(!boomed) sfx.hit();
  const tier=Math.min(3,(J_LIST[(R&&R.i)|0]||{ci:0}).ci|0);
  if(e.elite||Math.random()<G_DROP.mob){ const it=gDrop(e.elite?'f'+Math.min(3,tier+1):'f'+tier,'field',tier+1,e.elite?{min:2}:{}); cvLoot(e.x,e.y,it,0,1); if(window.__rdLog) window.__rdLog.push(['loot',it.s||'mat',it.g]); }
  if(e.rk==='slime'&&!e.small) for(let k=0;k<2;k++) rdFoe('slime',e.x+(k?14:-14),e.y+rand(-6,6),{small:1,hpM:0.32,rM:0.62,spM:1.35});
  if(e.elite){ jToast('마물 대장을 물리쳤어요!'); D.shake=8; } }
/* ---- 그리기: 땅 위 예고 ---- */
function rdDrawGround(t){ if(!rdOn()) return; for(const e of WD.en){ if(e.dead||!e.rk) continue;
  if(e.rk==='brute'&&e.st==='wind'){ const p=1-e.stT/(e.elite?0.9:0.75), L=e.tl; ctx.save(); ctx.translate(e.x,e.y); ctx.rotate(Math.atan2(e.ty,e.tx)); rr(0,-e.r*0.8,L,e.r*1.6,e.r*0.8); ctx.fillStyle='rgba(255,216,74,'+(0.12+0.25*p)+')'; ctx.fill(); ctx.setLineDash([8,6]); ctx.lineWidth=2.4; ctx.strokeStyle='rgba(255,200,60,.95)'; ctx.stroke(); ctx.setLineDash([]); rr(0,-e.r*0.8,L*p,e.r*1.6,e.r*0.8); ctx.fillStyle='rgba(255,200,60,.25)'; ctx.fill(); ctx.restore(); }
  if(e.rk==='boom'&&e.st==='fuse'){ const p=1-e.stT/0.85; ctx.save(); ctx.translate(e.x,e.y); ctx.scale(1,0.62); ctx.beginPath(); ctx.arc(0,0,80,0,6.28); ctx.fillStyle='rgba(255,216,74,'+(0.1+0.22*p)+')'; ctx.fill(); ctx.setLineDash([7,6]); ctx.lineWidth=3; ctx.strokeStyle='rgba(255,200,60,.95)'; ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(0,0,80*p,0,6.28); ctx.fillStyle='rgba(255,190,60,.22)'; ctx.fill(); ctx.restore(); }
  if(e.rk==='sham'&&e.st==='cast'){ const p=1-e.stT/0.9; ctx.save(); ctx.translate(e.cx,e.cy); ctx.scale(1,0.6); ctx.rotate(t*2); ctx.beginPath(); ctx.arc(0,0,34,0,6.28); ctx.setLineDash([6,5]); ctx.lineWidth=3; ctx.strokeStyle=WD.map==='rdf'?'rgba(170,220,255,.95)':'rgba(200,160,255,.95)'; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha=0.25+0.3*p; ctx.fillStyle=WD.map==='rdf'?'#bfe0ff':'#c9a6ff'; ctx.fill(); ctx.restore(); }
  if(e.rk==='gun'&&e.st==='aim'){ const h=WD.h, p=1-e.stT/0.55; ctx.save(); ctx.globalAlpha=0.35+0.5*p; ctx.setLineDash([6,8]); ctx.lineWidth=2; ctx.strokeStyle='#ffe9a8'; ctx.beginPath(); ctx.moveTo(e.x,e.y-10); ctx.lineTo(h.x,h.y-6); ctx.stroke(); ctx.restore(); } } }
/* ---- 그리기: 무리 ---- */
function rdDrawFoe(e,t){ const fo=WD.map==='rdf', s=e.r/14; ctx.save(); ctx.translate(e.x,e.y); softShadow(ctx,0,2,e.r*1.05,e.r*0.35,0.32);
  const fl=(e.st==='wind'||e.st==='fuse'||e.st==='cast'||e.st==='aim')&&Math.sin(t*30)>0; ctx.scale(e.face<0?-s:s,s);
  const bob=Math.sin(t*8+e.ph)*1.2;
  if(WD.map==='a3w'&&typeof a3FoeBody==='function'&&a3FoeBody(e,t,fl,bob)){ } // v18-15: 달빛 솔숲 도깨비 모습
  else if(e.rk==='gob'||e.rk==='imp'){ const sk=e.rk==='imp'?(fo?'#9fd8ff':'#e0bf72'):(fo?'#5f9a4a':'#8cc35a');
    rr(-8,-20+bob,16,18,7); twFill(fo?'#4a6a3a':'#8a6040',1.6); ctx.beginPath(); ctx.arc(0,-26+bob,10,0,6.28); twFill(sk,1.8);
    for(const sd of[-1,1]){ ctx.beginPath(); ctx.moveTo(sd*8,-30+bob); ctx.lineTo(sd*19,-34+bob); ctx.lineTo(sd*9,-23+bob); ctx.closePath(); twFill(sk,1.5); }
    if(fo&&e.rk==='gob'){ ctx.beginPath(); ctx.moveTo(-11,-27+bob); ctx.quadraticCurveTo(0,-46+bob,11,-27+bob); ctx.closePath(); twFill('#3f7a3a',1.5); }
    ctx.fillStyle='#ffe34c'; ctx.beginPath(); ctx.arc(-3.5,-27+bob,2,0,6.28); ctx.arc(4,-27+bob,2,0,6.28); ctx.fill(); ctx.fillStyle=TW_INK; ctx.beginPath(); ctx.arc(-3,-27+bob,0.9,0,6.28); ctx.arc(4.5,-27+bob,0.9,0,6.28); ctx.fill();
    ctx.save(); ctx.translate(10,-12+bob); ctx.rotate(0.6+Math.sin(t*10+e.ph)*0.3); rr(-2,-14,4,14,2); twFill('#a8784a',1.3); ctx.restore(); }
  else if(e.rk==='slime'){ const q=e.sq||0, sw=1+q*0.18, sh=1-q*0.16; ctx.scale(sw,sh); ctx.beginPath(); ctx.moveTo(-15,0); ctx.quadraticCurveTo(-16,-24,0,-26); ctx.quadraticCurveTo(16,-24,15,0); ctx.closePath(); twFill(fo?'#7fbf6a':'#f0b850',2); ctx.fillStyle='rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-6,-18,4,2.4,-0.5,0,6.28); ctx.fill();
    ctx.fillStyle=TW_INK; ctx.beginPath(); ctx.arc(-4,-12,1.8,0,6.28); ctx.arc(5,-12,1.8,0,6.28); ctx.fill(); if(fo){ ctx.fillStyle='#4f8a3a'; ctx.beginPath(); ctx.ellipse(2,-25,6,2.4,0.3,0,6.28); ctx.fill(); } }
  else if(e.rk==='brute'){ const sk=fo?'#8a6a44':'#b08a5a', sh=e.st==='wind'?Math.sin(t*40)*1.5:0; ctx.translate(sh,0);
    for(const dx of[-7,7]){ rr(dx-4,-10,8,10,3); twFill(fo?'#6b4a30':'#8a6a44',1.6); }
    ctx.beginPath(); ctx.ellipse(0,-22,15,15,0,0,6.28); twFill(sk,2.2); rr(-13,-34,26,8,4); twFill(fo?'#7a5a3a':'#9a7448',1.4);
    if(fo){ for(const [dx,dy,r] of[[-8,-40,7],[6,-42,8],[0,-46,6]]){ ctx.beginPath(); ctx.arc(dx,dy,r,0,6.28); twFill('#5a9a50',1.6); } ctx.strokeStyle='#5a4a30'; ctx.lineWidth=1.4; for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(0,-22,4+i*4,0.5,2.5); ctx.stroke(); } }
    else for(const sd of[-1,1]){ ctx.beginPath(); ctx.moveTo(sd*8,-34); ctx.quadraticCurveTo(sd*20,-40,sd*18,-52); ctx.quadraticCurveTo(sd*13,-42,sd*4,-36); ctx.closePath(); twFill('#f4ead0',1.6); }
    ctx.fillStyle=e.st==='wind'?'#fff6a8':'#ffd24c'; ctx.beginPath(); ctx.arc(-5,-26,2.6,0,6.28); ctx.arc(6,-26,2.6,0,6.28); ctx.fill(); rr(-6,-17,12,3,1.5); ctx.fillStyle=TW_INK; ctx.fill();
    for(const sd of[-1,1]){ ctx.beginPath(); ctx.ellipse(sd*16,-14,5,8,sd*0.3,0,6.28); twFill(sk,1.6); }
    if(e.elite){ ctx.beginPath(); ctx.moveTo(-9,-50); ctx.lineTo(-6,-58); ctx.lineTo(-2,-52); ctx.lineTo(1,-60); ctx.lineTo(4,-52); ctx.lineTo(8,-58); ctx.lineTo(10,-50); ctx.closePath(); twFill('#ffd24c',1.4); } }
  else if(e.rk==='gun'){ if(fo){ rr(-4,-18,8,18,3); twFill('#f4ecd8',1.6); ctx.beginPath(); ctx.ellipse(0,-22,14,10,0,3.14,6.28); ctx.closePath(); twFill('#8a6ab0',2); ctx.fillStyle='#fff4dc'; for(const [dx,dy] of[[-6,-26],[3,-29],[8,-24]]){ ctx.beginPath(); ctx.arc(dx,dy,2,0,6.28); ctx.fill(); } ctx.fillStyle=TW_INK; ctx.beginPath(); ctx.arc(-2,-12,1.4,0,6.28); ctx.arc(2.5,-12,1.4,0,6.28); ctx.fill(); }
    else { rr(-7,-24+bob,14,22,5); twFill('#c9a878',1.6); rr(-6,-20+bob,12,5,2); twFill('#4f78a8',1.2); ctx.beginPath(); ctx.arc(0,-28+bob,7,0,6.28); twFill('#f1c9a0',1.6); ctx.beginPath(); ctx.ellipse(0,-34+bob,13,3.4,0,0,6.28); twFill('#6a4a30',1.5); rr(-6,-42+bob,12,9,3); twFill('#6a4a30',1.5); rr(-6,-28+bob,12,5,2); twFill('#4f78a8',1.2);
      ctx.save(); ctx.translate(6,-16+bob); rr(0,-2,14,4,1.5); twFill('#5a5f66',1.2); ctx.restore(); }
    if(e.st==='aim'){ ctx.fillStyle='#fff6a8'; ctx.beginPath(); ctx.arc(fo?12:20,fo?-16:-16,3+Math.sin(t*30)*1.2,0,6.28); ctx.fill(); } }
  else if(e.rk==='boom'){ ctx.beginPath(); ctx.ellipse(0,-12,13,12,0,0,6.28); twFill(fl?'#fff6a8':(fo?'#e8d8a0':'#6aa868'),2); if(!fo){ ctx.strokeStyle='rgba(62,42,28,.5)'; ctx.lineWidth=1; for(const dx of[-6,0,6]){ ctx.beginPath(); ctx.moveTo(dx,-23); ctx.lineTo(dx,-1); ctx.stroke(); } } else { ctx.fillStyle='#c9b070'; for(const [dx,dy] of[[-5,-15],[4,-8],[5,-17]]){ ctx.beginPath(); ctx.arc(dx,dy,2,0,6.28); ctx.fill(); } }
    ctx.strokeStyle=TW_INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,-24); ctx.quadraticCurveTo(5,-30,3,-34); ctx.stroke(); ctx.fillStyle=Math.sin(t*20+e.ph)>0?'#ffe34c':'#ffb347'; ctx.beginPath(); ctx.arc(3,-35,2.8+(e.st==='fuse'?1.5:0),0,6.28); ctx.fill();
    ctx.fillStyle=TW_INK; ctx.beginPath(); ctx.arc(-4,-12,1.6,0,6.28); ctx.arc(4,-12,1.6,0,6.28); ctx.fill(); }
  else if(e.rk==='sham'){ const fl2=Math.sin(t*3+e.ph)*3; ctx.translate(0,fl2-4);
    if(fo){ ctx.globalAlpha=0.9; ctx.beginPath(); ctx.moveTo(-10,0); ctx.quadraticCurveTo(-13,-26,0,-32); ctx.quadraticCurveTo(13,-26,10,0); ctx.quadraticCurveTo(5,-5,0,0); ctx.quadraticCurveTo(-5,-5,-10,0); ctx.closePath(); twFill('#bfe0ff',1.8); ctx.globalAlpha=1; ctx.fillStyle=TW_INK; ctx.beginPath(); ctx.arc(-3,-20,1.8,0,6.28); ctx.arc(3,-20,1.8,0,6.28); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(-10,0); ctx.lineTo(-6,-26); ctx.lineTo(6,-26); ctx.lineTo(10,0); ctx.closePath(); twFill('#7a5ab0',1.8); ctx.beginPath(); ctx.arc(0,-29,8,0,6.28); twFill('#8cc35a',1.6); ctx.beginPath(); ctx.moveTo(-9,-31); ctx.lineTo(0,-46); ctx.lineTo(9,-31); ctx.closePath(); twFill('#5a3e90',1.5); ctx.fillStyle='#ffe34c'; ctx.beginPath(); ctx.arc(-3,-29,1.6,0,6.28); ctx.arc(3,-29,1.6,0,6.28); ctx.fill(); }
    rr(11,-40,3,40,1.5); twFill('#8a5a38',1.2); const g=0.6+0.4*Math.sin(t*6); ctx.globalAlpha=g; ctx.beginPath(); ctx.arc(12.5,-43,6,0,6.28); ctx.fillStyle=fo?'#9fe8ff':'#e0c8ff'; ctx.fill(); ctx.globalAlpha=1; ctx.lineWidth=1.4; ctx.strokeStyle=TW_INK; ctx.stroke(); }
  ctx.restore();
  if(e.hit>0){ ctx.save(); ctx.globalAlpha=Math.min(0.7,e.hit*6); ctx.beginPath(); ctx.ellipse(e.x,e.y-e.r*1.1,e.r*1.05,e.r*1.25,0,0,6.28); ctx.fillStyle='#ffffff'; ctx.fill(); ctx.restore(); }
  if((e.elite||e.rk==='brute')&&e.hp<e.max){ const w=e.elite?54:34; rr(e.x-w/2,e.y-e.r*2.9-6,w,6,3); ctx.fillStyle=TW_INK; ctx.fill(); rr(e.x-w/2+1,e.y-e.r*2.9-5,(w-2)*clamp(e.hp/e.max,0,1),4,2); ctx.fillStyle='#ffd24c'; ctx.fill(); }
  if(e.elite) wPlate(e.x,e.y-e.r*2.9-20,WD.map==='a3w'?(e.boss2||'도깨비 대장'):'마물 대장'); }
/* ---- 그리기: 날씨 · 분위기 (세상 위) ---- */
function rdList(list,t,vis){ if(!rdOn()) return; const R=WD.rd, fo=WD.map==='rdf', h=WD.h;
  if(!fo){ const Dc=rdDeco(WD.map); for(let gy=Math.floor((WD.cam.y-80)/200);gy<=Math.floor((WD.cam.y+H+60)/200);gy++) for(let gx=Math.floor((WD.cam.x-80)/200);gx<=Math.floor((WD.cam.x+W+80)/200);gx++){ const a=Dc.G[gx+','+gy]; if(a) for(const o of a) if(vis(o.x,o.y,90)) list.push({y:o.y,f:()=>rdDrawDeco(o)}); } }
  list.push({y:h.y-0.5,f:()=>{ ctx.save(); ctx.beginPath(); ctx.ellipse(h.x,h.y+2,26,9,0,0,6.28); ctx.fillStyle='rgba(255,250,220,.55)'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle='rgba(255,210,80,.9)'; ctx.stroke(); ctx.restore(); }});
  if(!R) return;
  if(!fo) for(const q of R.tw) if(vis(q.x,q.y,40)) list.push({y:q.y,f:()=>rddTw(q)}); }
function rdDrawAir(t){ if(!rdOn()||!WD.rd) return; const fo=WD.map==='rdf'; if(!fo||lowfx()) return;
  for(const f of WD.rd.fly){ const x=f.x+Math.sin(f.ph*0.7)*30, y=f.y+Math.cos(f.ph*0.9)*20, a=0.4+0.6*Math.max(0,Math.sin(f.ph*3)); ctx.globalAlpha=a; ctx.beginPath(); ctx.arc(x,y,5,0,6.28); ctx.fillStyle='rgba(230,255,150,.35)'; ctx.fill(); ctx.beginPath(); ctx.arc(x,y,1.8,0,6.28); ctx.fillStyle='#f4ffb0'; ctx.fill(); } ctx.globalAlpha=1;
  for(let k=0;k<4;k++){ const x=((t*14+k*520)%2200)-200, y=300+k*230; ctx.save(); ctx.globalAlpha=0.16; ctx.beginPath(); ctx.ellipse(x,y,200,40,0,0,6.28); ctx.fillStyle='#f4fbf4'; ctx.fill(); ctx.restore(); } }
function rdDrawTop(t){ if(!rdOn()) return; const fo=WD.map==='rdf', h=WD.h, hx=h.x-WD.cam.x, hy=h.y-WD.cam.y-20;
  if(fo){ // 숲 그늘 (판초 둘레는 밝게) · 빛줄기 · 덩굴
    const g=ctx.createRadialGradient(hx,hy,70,hx,hy,Math.max(W,H)*0.75); g.addColorStop(0,'rgba(10,30,20,0)'); g.addColorStop(0.45,'rgba(10,30,20,.28)'); g.addColorStop(1,'rgba(10,30,20,.55)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    if(!lowfx()){ ctx.save(); for(let k=0;k<3;k++){ const x=W*(0.18+k*0.32)+Math.sin(t*0.4+k)*20; const gg=ctx.createLinearGradient(x,0,x+120,H); gg.addColorStop(0,'rgba(255,245,190,.13)'); gg.addColorStop(1,'rgba(255,245,190,0)'); ctx.fillStyle=gg; ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x+46,0); ctx.lineTo(x+190,H); ctx.lineTo(x+110,H); ctx.closePath(); ctx.fill(); } ctx.restore(); }
    const vx0=-(WD.cam.x*0.2)%160; ctx.save(); ctx.strokeStyle='#3f7a3a'; ctx.lineWidth=3; for(let k=0;k<Math.ceil(W/160)+1;k++){ const x=vx0+k*160+40, len=30+((k*37)%40); ctx.beginPath(); ctx.moveTo(x,0); ctx.quadraticCurveTo(x+Math.sin(t+k)*8,len*0.5,x+4,len); ctx.stroke(); for(let j=1;j<4;j++){ ctx.beginPath(); ctx.ellipse(x+(j%2?5:-3),len*j/4,5,2.6,j%2?0.6:-0.6,0,6.28); ctx.fillStyle='#5a9a50'; ctx.fill(); } } ctx.restore(); }
  else if(!lowfx()){ // 열기 아지랑이
    ctx.save(); for(let k=0;k<5;k++){ const y=40+k*34+Math.sin(t*1.3+k)*6; ctx.globalAlpha=0.11; ctx.beginPath(); ctx.moveTo(0,y); for(let x=0;x<=W;x+=40) ctx.lineTo(x,y+Math.sin(x*0.03+t*3+k)*5); ctx.lineTo(W,y+12); ctx.lineTo(0,y+12); ctx.closePath(); ctx.fillStyle='#fff8e0'; ctx.fill(); } ctx.restore(); } }
function rdHud(t){ if(!rdOn()||!WD.rd) return; const R=WD.rd, tot=RD_WAVES[Math.min(R.wave,R.nW-1)], done=R.st==='clear'?1:clamp(1-(R.left+WD.en.filter(e=>e.rk&&!e.dead).length)/tot,0,1);
  const bw=Math.min(300,W-460), x=W/2-bw/2, y=6; if(bw<120) return; ctx.save(); rr(x,y,bw,12,6); ctx.fillStyle=TW_INK; ctx.fill(); rr(x+2,y+2,(bw-4)*done,8,4); ctx.fillStyle='#7fe0c8'; ctx.fill();
  const lab='WAVE '+Math.min(R.wave+1,R.nW)+'/'+R.nW, kl='KILLS '+R.kills; ctx.font='800 11px '+FONT; const w1=ctx.measureText(lab).width+22, w2=ctx.measureText(kl).width+22;
  woodPlate(W/2-w1-4,y+16,w1,20); T(lab,W/2-w1/2-4,y+26,11,'#fff4c8','center',3); woodPlate(W/2+4,y+16,w2,20); T(kl,W/2+4+w2/2,y+26,11,'#fff4c8','center',3); ctx.restore(); }
Object.assign(window.__w,{rdDeco,wHurtHero,G_DROP,G_KIND,G_TAB,G_PITY,gDrop,wHitFeel,rdStart,rdFinish,rdAbort,rdOn,rdBiome,rdFoe,rdKill,wAutoRate,wBeamDmg,RD_C,RD_CAP,RD_WAVES,RD_MIX,RD_KIND,RD_LOOK});
Object.defineProperty(window.__w,'rd',{get(){ return WD&&WD.rd; },configurable:true});
