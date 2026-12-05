
/* =================== v4: 대결 맵 · 지형(은폐/엄폐/파괴) · 길찾기 · 카메라 · 미니맵 =================== */
const CAM={x:0,y:0};
const VMAPS=[
  {id:'arena',name:'광장',desc:'한 화면 아레나',limit:60},
  {id:'big',name:'대평원',desc:'가로·세로가 넓은 맵 (카메라 이동)',limit:90},
  {id:'tall',name:'협곡길',desc:'가로는 그대로, 세로로 긴 길',limit:75},
  {id:'divide',name:'협곡 틈',desc:'가운데 마른 협곡이 가로질러 넘어갈 수 없어요',limit:50}
];
const mapById=id=>VMAPS.find(m=>m.id===id)||VMAPS[0];
const OBJ={crate:{r:21,hp:70},barrel:{r:15,hp:45},tnt:{r:15,hp:28},rock:{r:19,hp:2}};
function mkObj(k,x,y,r){ const o=OBJ[k]; return {k,x,y,r:r||o.r,hp:o.hp,maxHp:o.hp,hit:0,blast:0}; }
const mouseW=()=>({x:CT.mouse.x+CAM.x,y:CT.mouse.y+CAM.y});

/* ---- 맵 만들기: 점대칭(공정!)으로 배치 ---- */
function vsGenMap(mid){
  let ww=W, wh=H, x0, x1;
  if(mid==='big'){ ww=1500; wh=960; x0=70; x1=ww-70; }
  else { x0=Math.max(14,Math.round(W/2-330)); x1=Math.min(W-14,Math.round(W/2+330)); if(mid==='tall') wh=1000; else if(mid==='divide') wh=620; }
  const y0=TOP, y1=wh-18, cx=(x0+x1)/2, cy=(y0+y1)/2;
  const rocks=[], bushes=[];
  const add=(k,dx,dy,r)=>{ rocks.push(mkObj(k,cx+dx,cy+dy,r)); if(dx||dy) rocks.push(mkObj(k,cx-dx,cy-dy,r)); };
  const bush=(dx,dy,r)=>{ const s=Math.random()*9; bushes.push({x:cx+dx,y:cy+dy,r:r||32,seed:s}); if(dx||dy) bushes.push({x:cx-dx,y:cy-dy,r:r||32,seed:s+3}); };
  const wallH=(dx,dy,n)=>{ for(let i=0;i<n;i++) add('rock',dx+i*26,dy); };
  const wallV=(dx,dy,n)=>{ for(let i=0;i<n;i++) add('rock',dx,dy+i*26); };
  let sp, div=null;
  if(mid==='arena'){
    add('crate',0,0,25); add('crate',-60,70,21); add('rock',-132,-82,20); add('barrel',-132,82,20); add('tnt',-250,0,15); 
    bush(-215,48,32); bush(0,-116,30); bush(-110,-8,26);
    sp={p:{x:x0+54,y:y1-70},a:{x:x1-54,y:y0+70}};
  } else if(mid==='big'){
    add('crate',-90,-140); add('crate',-300,-260); add('crate',-420,40); add('crate',-640,-120); add('crate',-210,200); add('crate',-520,230);
    add('barrel',-130,70); add('barrel',-350,-150); add('barrel',-560,100); add('barrel',-30,-260);
    add('tnt',-250,-40); add('tnt',-470,-300); add('tnt',-380,300);
    wallH(-216,-190,3); wallV(-480,-60,3); wallH(-110,150,3); wallV(-690,0,3);
    bush(-260,-120); bush(-560,-200); bush(-330,190); bush(-640,200); bush(-40,-190); bush(-720,-50); bush(-420,-60,36);
    sp={p:{x:x0+90,y:y1-90},a:{x:x1-90,y:y0+90}};
  } else if(mid==='tall'){
    add('crate',0,0,24); add('crate',200,-110); add('crate',-200,-250); add('crate',130,-400);
    add('barrel',-280,-150); add('barrel',250,-300); add('barrel',-30,-70); add('barrel',-190,-430);
    add('tnt',-120,-230); add('tnt',280,-110);
    wallH(-250,-60,3); wallH(60,-190,3); wallH(-160,-330,3);
    bush(-250,-120); bush(220,-220); bush(-40,-300); bush(250,-420); bush(-230,-20,28);
    sp={p:{x:cx,y:y1-60},a:{x:cx,y:y0+70}};
  } else {
    // 가로 협곡 틈: 위=적, 아래=나. 위아래 대칭 배치
    const half=26;
    div={axis:'h',y0:cy-(half+14),y1:cy+(half+14),cy,half};
    const addM=(k,dx,dy,r)=>{ rocks.push(mkObj(k,cx+dx,cy+dy,r)); if(dy) rocks.push(mkObj(k,cx+dx,cy-dy,r)); };
    const bushM=(dx,dy,r)=>{ const s=Math.random()*9; bushes.push({x:cx+dx,y:cy+dy,r:r||32,seed:s}); if(dy) bushes.push({x:cx+dx,y:cy-dy,r:r||32,seed:s+3}); };
    const wallHM=(dx,dy,n)=>{ for(let i=0;i<n;i++) addM('rock',dx+i*26,dy); };
    addM('crate',-180,90); addM('crate',200,130); addM('crate',-40,160);
    addM('barrel',-260,80); addM('barrel',120,190); addM('tnt',250,95); addM('tnt',-120,200);
    addM('rock',-90,58,20); addM('rock',140,64,18); addM('rock',-250,60,16);
    wallHM(-300,140,3);
    bushM(-200,90,32); bushM(80,140,28); bushM(-70,175,30); bushM(250,165,32);
    sp={p:{x:cx-80,y:cy+100},a:{x:cx+80,y:cy-100}};
  }
  markLoot(rocks,cx,cy,mid);
  AR={drops:[],pity:0,kind:'vs',ri:VS?VS.rv.ri:0,boss:false,conns:[],high:[],rails:[],lanterns:[],area:()=>0,zone:{x:-999,y:-999,r:0},bx0:x0,bx1:x1,by0:y0,by1:y1,ww,wh,cx,cy,mid,rocks,bushes,div,sp,nav:null,navDirty:true};
}

/* ---- 은폐 ---- */
function bushAt(f){ if(!AR.bushes) return null; for(const b of AR.bushes) if(Math.hypot(f.x-b.x,f.y-b.y)<b.r*0.82) return b; return null; }
function vsSeen(f,viewer){ if(!AR.bushes||!AR.bushes.length) return true; if(!bushAt(f)) return true; if(f.rev>0) return true; return Math.hypot(f.x-viewer.x,f.y-viewer.y)<92; }

/* ---- 파괴 ---- */
const DEBCOL={crate:['#c98f5a','#a8703c','#e0b27a'],barrel:['#b97a48','#8a5a34','#d9a068'],tnt:['#d9503a','#a83a2a','#ffd0a0'],rock:['#b9a38a','#8a7560','#d9c6a8'],bush:['#5fb85a','#3e8e48','#9be08a']};
function debris(x,y,kind,n,pw){ const cs=DEBCOL[kind]; for(let i=0;i<n;i++){ const a=rand(0,6.28), sp=rand(60,(pw||200)); addP({k:'chip',x:x+rand(-6,6),y:y+rand(-6,4),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-90,life:rand(0.5,0.9),max:0.9,c:cs[i%3],s:rand(3.5,6.5),rot:rand(0,6),vr:rand(-9,9),g:520}); } }
function vsBreak(k,own,quiet){
  const i=AR.rocks.indexOf(k); if(i<0) return; AR.rocks.splice(i,1); AR.navDirty=true;
  debris(k.x,k.y-4,k.k,k.k==='rock'?14:10,k.k==='rock'?260:230); puff(k.x,k.y,k.k==='rock'?6:4,k.k==='tnt'?'#8a6a50':'#d9c6a0'); shake(k.k==='rock'?5:3); if(!quiet) sfx.hit();
  if(k.k==='tnt'&&VS){ VS.chain.push({t:0.12+Math.random()*0.08,x:k.x,y:k.y,own}); }
  maybeLoot(k);
}
function vsHitObj(k,dmg,own){ if(!k.k||k.k==='rock'||!(k.hp>0)) return; k.hp-=dmg; k.hit=0.14; if(k.hp<=0) vsBreak(k,own); else if(Math.random()<0.6) debris(k.x,k.y-4,k.k,2,110); }
function vsDestroyAt(x,y,r,own){
  for(const k of AR.rocks.slice()){ if(k.gama) continue; if(Math.hypot(k.x-x,k.y-y)<r+k.r*0.6){ if(k.k==='rock'){ k.blast++; k.hit=0.25; if(k.blast>=2) vsBreak(k,own); else debris(k.x,k.y-6,'rock',8,220); } else vsBreak(k,own); } }
  for(let i=AR.bushes.length-1;i>=0;i--){ const b=AR.bushes[i]; if(Math.hypot(b.x-x,b.y-y)<r+b.r*0.55){ AR.bushes.splice(i,1); debris(b.x,b.y,'bush',12,220); for(let q=0;q<4;q++) addP({k:'flame',x:b.x+rand(-14,14),y:b.y+rand(-10,8),vx:rand(-20,20),vy:rand(-70,-30),life:0.45,max:0.45,c:'#ffb347',s:8,rot:0,vr:0,g:-40}); } }
}

/* ---- 길찾기 (격자 A*) ---- */
const NAVC=20;
function navBuild(){
  const gw=Math.ceil(AR.ww/NAVC), gh=Math.ceil(AR.wh/NAVC), g=new Uint8Array(gw*gh);
  for(let j=0;j<gh;j++) for(let i=0;i<gw;i++){ const x=i*NAVC+NAVC/2, y=j*NAVC+NAVC/2; let blk=x<AR.bx0+6||x>AR.bx1-6||y<AR.by0+4||y>AR.by1-2;
    if(!blk) for(const k of AR.rocks) if(Math.hypot(x-k.x,y-k.y)<k.r+12){ blk=true; break; }
    if(!blk&&AR.div&&y>AR.div.y0-10&&y<AR.div.y1+10) blk=true; g[j*gw+i]=blk?1:0; }
  AR.nav={g,gw,gh}; AR.navDirty=false;
}
function segFree(x1,y1,x2,y2,pad){
  for(const k of AR.rocks) if(segDist(k.x,k.y,x1,y1,x2,y2)<k.r+pad) return false;
  if(AR.div){ const a=AR.div.y0-6, b=AR.div.y1+6; if((y1>a&&y1<b)||(y2>a&&y2<b)) return false; if((y1<a&&y2>b)||(y1>b&&y2<a)) return false; }
  return true;
}
function navPath(sx,sy,tx,ty){
  if(AR.navDirty||!AR.nav) navBuild(); const {g,gw,gh}=AR.nav, N=gw*gh;
  const ci=(x,y)=>({i:clamp(Math.floor(x/NAVC),0,gw-1),j:clamp(Math.floor(y/NAVC),0,gh-1)});
  const open=(c)=>{ if(!g[c.j*gw+c.i]) return c; for(let r=1;r<7;r++) for(let dj=-r;dj<=r;dj++) for(let di=-r;di<=r;di++){ if(Math.max(Math.abs(di),Math.abs(dj))!==r) continue; const i=c.i+di,j=c.j+dj; if(i<0||j<0||i>=gw||j>=gh) continue; if(!g[j*gw+i]) return {i,j}; } return c; };
  const s=open(ci(sx,sy)), t=open(ci(tx,ty)), si=s.j*gw+s.i, ti=t.j*gw+t.i;
  const gs=new Float32Array(N).fill(1e9), came=new Int32Array(N).fill(-1), closed=new Uint8Array(N);
  const heap=[]; const hp=(n,f)=>{ heap.push([f,n]); let c=heap.length-1; while(c>0){ const p=(c-1)>>1; if(heap[p][0]<=heap[c][0]) break; const tmp=heap[p]; heap[p]=heap[c]; heap[c]=tmp; c=p; } };
  const hpop=()=>{ const top=heap[0], last=heap.pop(); if(heap.length){ heap[0]=last; let c=0; for(;;){ let l=c*2+1,r=l+1,m=c; if(l<heap.length&&heap[l][0]<heap[m][0]) m=l; if(r<heap.length&&heap[r][0]<heap[m][0]) m=r; if(m===c) break; const tmp=heap[m]; heap[m]=heap[c]; heap[c]=tmp; c=m; } } return top[1]; };
  const hh=(n)=>Math.hypot((n%gw)-t.i,((n/gw)|0)-t.j);
  gs[si]=0; hp(si,hh(si)); let best=si, bh=hh(si), it=0;
  while(heap.length&&it++<7000){ const n=hpop(); if(closed[n]) continue; closed[n]=1; const h0=hh(n); if(h0<bh){ bh=h0; best=n; } if(n===ti){ best=n; break; }
    const ni=n%gw, nj=(n/gw)|0;
    for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ if(!di&&!dj) continue; const i=ni+di,j=nj+dj; if(i<0||j<0||i>=gw||j>=gh) continue; const m=j*gw+i; if(g[m]||closed[m]) continue;
      if(di&&dj&&(g[nj*gw+i]||g[j*gw+ni])) continue; const c=gs[n]+(di&&dj?1.414:1); if(c<gs[m]){ gs[m]=c; came[m]=n; hp(m,c+hh(m)); } } }
  const pts=[]; for(let n=best;n!==-1&&n!==si;n=came[n]) pts.push({x:(n%gw)*NAVC+NAVC/2,y:((n/gw)|0)*NAVC+NAVC/2}); pts.reverse();
  if(best===ti&&!g[ci(tx,ty).j*gw+ci(tx,ty).i]) pts.push({x:tx,y:ty});
  // 경로 단순화 (직선으로 갈 수 있으면 건너뛰기)
  const all=[{x:sx,y:sy},...pts], out=[]; let cur=0; while(cur<all.length-1){ let j=all.length-1; while(j>cur+1&&!segFree(all[cur].x,all[cur].y,all[j].x,all[j].y,12)) j--; out.push(all[j]); cur=j; }
  return out;
}
function navDir(f,tx,ty){
  if(segFree(f.x,f.y,tx,ty,12)){ const dx=tx-f.x, dy=ty-f.y, l=Math.hypot(dx,dy)||1; return {x:dx/l,y:dy/l,d:l,direct:true}; }
  const n=f.nav||(f.nav={t:-9,tx:0,ty:0,path:null,ptr:0});
  if(VS.t-n.t>0.35||Math.hypot(tx-n.tx,ty-n.ty)>50||n.dirty!==AR.rocks.length){ n.path=navPath(f.x,f.y,tx,ty); n.t=VS.t; n.tx=tx; n.ty=ty; n.ptr=0; n.dirty=AR.rocks.length; }
  const P=n.path; if(!P||!P.length){ const dx=tx-f.x, dy=ty-f.y, l=Math.hypot(dx,dy); return l>6?{x:dx/l,y:dy/l,d:l}:{x:0,y:0,d:0}; }
  while(n.ptr<P.length-1&&Math.hypot(P[n.ptr].x-f.x,P[n.ptr].y-f.y)<16) n.ptr++;
  const w=P[n.ptr], dx=w.x-f.x, dy=w.y-f.y, l=Math.hypot(dx,dy)||1; return {x:dx/l,y:dy/l,d:l};
}

/* ---- 카메라 ---- */
function vsCamUpdate(dt,snap){
  if(!AR||(AR.ww<=W+1&&AR.wh<=H+1)){ CAM.x=AR&&AR.ww<W-1?-(W-AR.ww)/2:0; CAM.y=0; return; }
  const p=VS.p; let tx=p.x-W/2+Math.cos(p.aim)*26, ty=p.y-H*0.55+Math.sin(p.aim)*18;
  if(AR.mid==='divide') ty=p.y-H*0.70+Math.sin(p.aim)*22;
  tx=clamp(tx,0,Math.max(0,AR.ww-W)); ty=clamp(ty,0,Math.max(0,AR.wh-H));
  const k=snap?1:1-Math.pow(0.0006,dt); CAM.x+=(tx-CAM.x)*k; CAM.y+=(ty-CAM.y)*k;
}
const onScreen=(x,y,m)=>x>CAM.x-(m||0)&&x<CAM.x+W+(m||0)&&y>CAM.y-(m||0)&&y<CAM.y+H+(m||0);

/* ---- 정적 배경 (맵 크기에 맞춰) ---- */
function vsBuildBg(){
  const s=Math.min(scale*dpr,AR.ww>W+1||AR.wh>H+1?2:99); let b; [bgA,b]=mkCanvas(AR.ww,AR.wh,s); withCtx(b,()=>vsDrawStatic());
  const W0=W; W=AR.ww; let f; try{ [farC,f]=mkCanvas(AR.ww+60,60,Math.min(s,2)); withCtx(f,()=>drawFar()); } finally { W=W0; } lightC=null; lctx=null;
}
function vsDrawStatic(){
  const reg=REGIONS[AR.ri], rnd=seeded(97+AR.ri*5+AR.mid.length*3), x0=AR.bx0, x1=AR.bx1, y0=AR.by0, y1=AR.by1, ww=AR.ww, wh=AR.wh, cx=AR.cx, cy=AR.cy;
  const th=terrTheme(), GC=th==='west'?reg.ground:TH_G[th]; const g=ctx.createLinearGradient(0,54,0,wh); g.addColorStop(0,GC[0]); g.addColorStop(1,GC[1]); ctx.fillStyle=g; ctx.fillRect(0,54,ww,wh-54);
  ctx.beginPath(); ctx.moveTo(0,55); ctx.lineTo(ww,55); ctx.lineWidth=3; ctx.strokeStyle=INK; ctx.stroke();
  const area=ww*wh/(W*H), nd=Math.round(90*area);
  for(let i=0;i<nd;i++){ const x=rnd()*ww,y=62+rnd()*(wh-66); ctx.fillStyle='rgba(150,100,50,.16)'; ctx.beginPath(); ctx.ellipse(x,y,1.5+rnd()*2.5,1+rnd()*1.5,0,0,6.28); ctx.fill(); }
  // 아레나 바닥
  const ag=ctx.createLinearGradient(0,y0,0,wh); if(th==='west'){ ag.addColorStop(0,'rgba(255,244,206,.42)'); ag.addColorStop(1,'rgba(255,232,176,.24)'); } else { ag.addColorStop(0,th==='war'?'rgba(222,226,160,.2)':'rgba(236,230,196,.24)'); ag.addColorStop(1,th==='war'?'rgba(200,206,140,.12)':'rgba(226,218,180,.16)'); } ctx.fillStyle=ag; ctx.fillRect(x0,y0-2,x1-x0,wh-y0+2);
  ctx.strokeStyle='rgba(180,130,70,.45)'; ctx.lineWidth=2.4; ctx.setLineDash([4,9]);
  if(AR.mid==='arena'){ ctx.beginPath(); ctx.arc(cx,cy,96,0,6.28); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx,y0+6); ctx.lineTo(cx,y1); ctx.stroke(); }
  else if(AR.mid==='big'){ ctx.beginPath(); ctx.arc(cx,cy,150,0,6.28); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx,y0+6); ctx.lineTo(cx,y1); ctx.moveTo(x0+8,cy); ctx.lineTo(x1-8,cy); ctx.stroke(); ctx.beginPath(); ctx.arc(cx,cy,300,0,6.28); ctx.stroke(); }
  else if(AR.mid==='tall'){ ctx.beginPath(); ctx.arc(cx,cy,110,0,6.28); ctx.stroke(); for(let y=y0+120;y<y1-60;y+=170){ ctx.beginPath(); ctx.moveTo(x0+8,y); ctx.lineTo(x1-8,y); ctx.stroke(); } }
  ctx.setLineDash([]);
  for(const s of[AR.sp.p,AR.sp.a]){ ctx.strokeStyle='rgba(120,70,40,.5)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(s.x-8,s.y-8); ctx.lineTo(s.x+8,s.y+8); ctx.moveTo(s.x+8,s.y-8); ctx.lineTo(s.x-8,s.y+8); ctx.stroke(); }
  for(let i=0,n=Math.round(10*area);i<n;i++){ const x=x0+20+rnd()*(x1-x0-40), y=y0+10+rnd()*(wh-y0-30); ctx.strokeStyle='rgba(255,255,255,.3)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x-12,y); ctx.quadraticCurveTo(x,y-4,x+12,y); ctx.stroke(); }
  // 키 큰 풀 장식 (은폐와 무관한 장식)
  for(let i=0,n=Math.round(16*area);i<n;i++){ const x=x0+14+rnd()*(x1-x0-28), y=y0+14+rnd()*(wh-y0-40); ctx.strokeStyle='rgba(110,160,70,.55)'; ctx.lineWidth=1.8; for(let q=-1;q<=1;q++){ ctx.beginPath(); ctx.moveTo(x+q*3,y); ctx.quadraticCurveTo(x+q*5,y-5,x+q*7,y-9); ctx.stroke(); } }
  if(AR.div) drawRavine();
  terrArenaDeco(th,rnd,x0,x1,y0,y1,ww,wh,cx,cy,area);
  if(th==='west'){
  // 관중석 (양 옆) + 울타리
  for(const side of[-1,1]){ const fx=side<0?x0:x1; const ox=side<0?0:x1; const w=side<0?x0:ww-x1; if(w<30) continue;
    ctx.fillStyle='rgba(90,50,30,.28)'; ctx.fillRect(ox,56,w,wh-56);
    for(let y=y0+8;y<wh-6;y+=32){ for(let k=0;k<Math.floor((w-26)/30);k++){ const px=side<0?x0-26-k*30-(y%64?0:12):x1+26+k*30+(y%64?0:12), py=y+((k*13)%7); if(px<8||px>ww-8) continue; drawOutlaw(px,py,0.5,['#7fc98f','#ffb3c7','#9fd0ff','#ffd45a','#c9c4d6'][(k+Math.floor(y/32))%5],{shadow:false,hat:['#8a7560','#b97a48','#5d5266','#7a6050'][(k+y)%4|0],hat2:['#a89078','#c98f5a','#7a6d86','#94765f'][(k*3+y)%4|0]}); } }
    for(let y=y0-4;y<wh;y+=24){ rr(fx-5+side*(-2),y,10,26,3); outlineFill('#b97a48',2.2); } }
  ctx.fillStyle='#c98f5a'; ctx.strokeStyle=INK; ctx.lineWidth=2; for(const fx of[x0,x1]){ for(const yy of[y0+4,y0+18,wh-10]){ ctx.beginPath(); ctx.rect(fx-3,yy,6,6); } }
  for(const fx of[x0,x1]){ rr(fx-4,y0-4,8,wh-y0+4,3); ctx.fillStyle='rgba(185,122,72,.95)'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); }
  if(AR.wh>H+1){ rr(x0-4,y1+6,x1-x0+8,9,3); ctx.fillStyle='rgba(185,122,72,.95)'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); }
  } else { terrArenaSides(th,rnd,x0,x1,y0,wh,ww); terrArenaRails(th,x0,x1,y0,y1,wh); }
  if(th==='west'){
  // 깃발 줄
  ctx.strokeStyle=INK; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(x0,y0+2); ctx.quadraticCurveTo(cx,y0+24,x1,y0+2); ctx.stroke();
  const nf=Math.max(12,Math.round(24*(x1-x0)/660)); for(let i=1;i<nf;i++){ const q=i/nf, x=x0+(x1-x0)*q, y=y0+2+Math.sin(q*Math.PI)*11; ctx.beginPath(); ctx.moveTo(x-6,y); ctx.lineTo(x+6,y); ctx.lineTo(x,y+11); ctx.closePath(); ctx.fillStyle=['#ff8f7a','#ffe34c','#8fe3a8','#9fd0ff'][i%4]; ctx.fill(); ctx.lineWidth=1.4; ctx.stroke(); }
  } else terrArenaTop(th,x0,x1,y0);
  if(AR.mid==='arena') for(const [x,y,s] of[[x0-60,y0+120,1],[x1+64,y0+90,1.1],[x0-34,wh-44,0.9]]) if(x>20&&x<ww-20) cactusProp(x,y,s);
}

/* ---- 지형지물 그리기 ---- */
function drawCoverObj(k){
  if(k.hit>0){ ctx.save(); ctx.translate(rand(-1.6,1.6),rand(-1,1)); }
  const dmg=k.k==='rock'?k.blast/2:1-k.hp/k.maxHp;
  if(k.k==='rock'||!k.k){ if(terrTheme()==='war') drawSandPile(k); else drawRock(k); if(k.blast>=1){ ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(k.x-k.r*0.1,k.y-k.r*0.9); ctx.lineTo(k.x+k.r*0.15,k.y-k.r*0.3); ctx.lineTo(k.x-k.r*0.2,k.y+k.r*0.1); ctx.lineTo(k.x+k.r*0.1,k.y+k.r*0.6); ctx.moveTo(k.x+k.r*0.15,k.y-k.r*0.3); ctx.lineTo(k.x+k.r*0.6,k.y-k.r*0.1); ctx.stroke(); } if(k.hit>0) ctx.restore(); return; }
  if(k.alien){ drawAlienCrateObj(k); if(k.hit>0) ctx.restore(); return; }
  if(k.sup){ supDrawCrateObj(k); if(k.hit>0) ctx.restore(); return; }
  if(k.gama){ HE.drawGamaRest(ctx,k.x,k.y-2,1,k.hit); if(k.hit>0) ctx.restore(); return; }
  softShadow(ctx,k.x,k.y+k.r*0.85,k.r*1.35,k.r*0.45,0.32);
  if(k.k==='crate'){ const r=k.r; rr(k.x-r,k.y-r*1.05,r*2,r*2.1,4); outlineFill('#c98f5a',3.2); ctx.strokeStyle='rgba(90,50,25,.6)'; ctx.lineWidth=2.2; for(const yy of[-0.35,0.35]){ ctx.beginPath(); ctx.moveTo(k.x-r+3,k.y+r*yy); ctx.lineTo(k.x+r-3,k.y+r*yy); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(k.x-r+4,k.y-r*0.95); ctx.lineTo(k.x+r-4,k.y+r*0.95); ctx.moveTo(k.x+r-4,k.y-r*0.95); ctx.lineTo(k.x-r+4,k.y+r*0.95); ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.2)'; ctx.fillRect(k.x-r+3,k.y-r*1.0,r*2-6,4);
    if(k.loot){ const pu=0.5+0.5*Math.sin(B.t*4+k.x); ctx.strokeStyle='#ffc93a'; ctx.lineWidth=3.2; ctx.strokeRect(k.x-r+1.5,k.y-r*1.05+1.5,r*2-3,r*2.1-3); ctx.fillStyle='rgba(255,226,120,'+(0.25+0.2*pu)+')'; ctx.fillRect(k.x-r+3,k.y-r+2,r*2-6,r*2-4); starPath(k.x,k.y-1,r*0.5+pu*1.5,B.t); ctx.fillStyle='#ffe34c'; ctx.fill(); ctx.lineWidth=1.8; ctx.strokeStyle=INK; ctx.stroke(); }
    if(dmg>0.3){ ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(k.x-r*0.5,k.y-r*1.0); ctx.lineTo(k.x-r*0.2,k.y-r*0.3); ctx.lineTo(k.x-r*0.6,k.y+r*0.2); ctx.stroke(); } if(dmg>0.65){ ctx.beginPath(); ctx.moveTo(k.x+r*0.4,k.y-r*0.2); ctx.lineTo(k.x+r*0.1,k.y+r*0.5); ctx.lineTo(k.x+r*0.5,k.y+r*1.0); ctx.stroke(); } }
  else { const r=k.r, tnt=k.k==='tnt'; ctx.beginPath(); ctx.moveTo(k.x-r*0.9,k.y-r*0.95); ctx.quadraticCurveTo(k.x-r*1.25,k.y,k.x-r*0.9,k.y+r*0.95); ctx.lineTo(k.x+r*0.9,k.y+r*0.95); ctx.quadraticCurveTo(k.x+r*1.25,k.y,k.x+r*0.9,k.y-r*0.95); ctx.closePath(); outlineFill(tnt?'#e0583e':'#b97a48',3.2); ell(k.x,k.y-r*0.95,r*0.9,r*0.3,tnt?'#f08a6a':'#d9a068',2.4); for(const yy of[-0.4,0.45]){ ctx.strokeStyle=tnt?'#8a2a1c':'#5a3e2a'; ctx.lineWidth=2.6; ctx.beginPath(); ctx.moveTo(k.x-r*1.05,k.y+r*yy); ctx.lineTo(k.x+r*1.05,k.y+r*yy); ctx.stroke(); } ctx.fillStyle='rgba(255,255,255,.2)'; ctx.fillRect(k.x-r*0.6,k.y-r*0.7,r*0.3,r*1.4);
    if(tnt){ T('TNT',k.x,k.y+1,9,'#fff4c8','center',2.6); const bl=0.5+0.5*Math.sin(B.t*6); ctx.beginPath(); ctx.arc(k.x+r*0.2,k.y-r*1.2,2.6,0,6.28); ctx.fillStyle=bl>0.5?'#ffe34c':'#ff9a3c'; ctx.fill(); }
    if(dmg>0.35){ ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(k.x-r*0.2,k.y-r*0.9); ctx.lineTo(k.x+r*0.1,k.y-r*0.1); ctx.lineTo(k.x-r*0.3,k.y+r*0.5); ctx.stroke(); } }
  if(k.hit>0) ctx.restore();
}
function drawBush(b,al){
  const t=B.t; ctx.save(); ctx.globalAlpha=al; softShadow(ctx,b.x,b.y+b.r*0.6,b.r*1.15,b.r*0.38,0.28);
  const bl=[[-0.58,0.12,0.6,'#58ae55'],[0.56,0.16,0.58,'#5fb85a'],[0,-0.28,0.68,'#6fc866'],[-0.22,0.4,0.58,'#4fa44f'],[0.28,0.42,0.54,'#5fb85a'],[0.05,0.08,0.62,'#68c262']];
  for(const [dx,dy,q,c] of bl){ const sw=Math.sin(t*1.7+b.seed+dx*3)*1.1; ctx.beginPath(); ctx.arc(b.x+dx*b.r+sw,b.y+dy*b.r-b.r*0.15,q*b.r,0,6.28); outlineFill(c,2.6); }
  ctx.fillStyle='rgba(255,255,255,.22)'; for(let i=0;i<4;i++){ ctx.beginPath(); ctx.arc(b.x-b.r*0.4+i*b.r*0.28,b.y-b.r*0.62+(i%2)*b.r*0.12,b.r*0.1,0,6.28); ctx.fill(); }
  ctx.fillStyle='#ff7a6a'; for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(b.x-b.r*0.5+i*b.r*0.5,b.y+b.r*0.1+(i%2)*b.r*0.25,2.2,0,6.28); ctx.fill(); }
  ctx.restore();
}
function ravineEdges(cy,half,x0,x1){
  const top=[], bot=[], r1=seeded(404), r2=seeded(707);
  for(let x=x0-28;x<=x1+28;x+=12){
    const n1=(r1()-0.5)*14+Math.sin(x*0.033)*8+Math.sin(x*0.09)*5;
    const n2=(r2()-0.5)*14+Math.sin(x*0.029+1.2)*8+Math.sin(x*0.11)*5;
    top.push({x,y:cy-(half+n1)}); bot.push({x,y:cy+(half+n2)});
  }
  return {top,bot};
}
function drawRavine(){
  const d=AR.div, x0=AR.bx0, x1=AR.bx1, cy=d.cy||AR.cy, half=d.half||26;
  const {top,bot}=ravineEdges(cy,half,x0,x1);
  // 마른 협곡 바닥
  ctx.beginPath(); ctx.moveTo(top[0].x,top[0].y); for(const p of top) ctx.lineTo(p.x,p.y);
  for(let i=bot.length-1;i>=0;i--) ctx.lineTo(bot[i].x,bot[i].y); ctx.closePath();
  const g=ctx.createLinearGradient(0,cy-half-18,0,cy+half+18);
  g.addColorStop(0,'#6e5646'); g.addColorStop(0.16,'#4a3228'); g.addColorStop(0.5,'#2e1c14'); g.addColorStop(0.84,'#5a4032'); g.addColorStop(1,'#7a5c48');
  ctx.fillStyle=g; ctx.fill();
  ctx.save(); ctx.clip();
  const bed=ctx.createLinearGradient(0,cy-12,0,cy+12); bed.addColorStop(0,'rgba(20,12,8,.05)'); bed.addColorStop(0.5,'#26180f'); bed.addColorStop(1,'rgba(20,12,8,.05)');
  ctx.fillStyle=bed; ctx.fillRect(x0-40,cy-half-24,x1-x0+80,half*2+48);
  const rn=seeded(909);
  ctx.strokeStyle='rgba(18,10,6,.55)'; ctx.lineWidth=1.5;
  for(let i=0;i<16;i++){ const x=x0+16+rn()*(x1-x0-32), y=cy-7+rn()*14; ctx.beginPath(); ctx.moveTo(x-18-rn()*16,y); ctx.quadraticCurveTo(x,y+(rn()-0.5)*8,x+18+rn()*16,y+(rn()-0.5)*5); ctx.stroke(); }
  for(let i=0;i<30;i++){ const x=x0+8+rn()*(x1-x0-16), y=cy-9+rn()*18, r=1.1+rn()*2.2; ctx.beginPath(); ctx.ellipse(x,y,r,r*0.65,rn(),0,6.28); ctx.fillStyle=rn()>0.5?'#8a6a50':'#6a4e3a'; ctx.fill(); ctx.lineWidth=0.9; ctx.strokeStyle=INK; ctx.stroke(); }
  // 그늘
  ctx.fillStyle='rgba(20,10,8,.28)';
  ctx.beginPath(); ctx.moveTo(top[0].x,top[0].y); for(const p of top) ctx.lineTo(p.x,p.y); for(const p of top) ctx.lineTo(p.x,p.y+10); ctx.closePath(); ctx.fill();
  ctx.restore();
  // 가장자리 바위 (장식)
  const lump=(x,y,r,col)=>{ ctx.beginPath(); ctx.moveTo(x-r,y); ctx.quadraticCurveTo(x-r*0.75,y-r*1.15,x,y-r*0.95); ctx.quadraticCurveTo(x+r*0.8,y-r*1.2,x+r,y); ctx.closePath(); outlineFill(col,2.2); };
  const r3=seeded(505), cols=['#b9a38a','#9a846c','#c4b09a','#a89078'];
  for(let i=0;i<top.length;i+=2) lump(top[i].x+(r3()-0.5)*5, top[i].y+3, 7+r3()*8, cols[i%4]);
  for(let i=0;i<bot.length;i+=2) lump(bot[i].x+(r3()-0.5)*5, bot[i].y+2, 6+r3()*8, cols[(i+1)%4]);
  ctx.lineWidth=3.2; ctx.strokeStyle=INK;
  ctx.beginPath(); ctx.moveTo(top[0].x,top[0].y); for(const p of top) ctx.lineTo(p.x,p.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bot[0].x,bot[0].y); for(const p of bot) ctx.lineTo(p.x,p.y); ctx.stroke();
  // 선인장
  const r4=seeded(222);
  for(let i=0;i<6;i++){ const k=2+i*Math.floor((top.length-4)/6); if(k<top.length) cactusProp(top[k].x+r4()*8-4, top[k].y-2, 0.68+r4()*0.22); }
  for(let i=0;i<5;i++){ const k=3+i*Math.floor((bot.length-5)/5); if(k<bot.length) cactusProp(bot[k].x+r4()*8-4, bot[k].y+18, 0.64+r4()*0.22); }
}
function drawRiverShimmer(){ const d=AR.div; if(!d) return; ctx.save(); ctx.globalAlpha=0.4; for(let i=0;i<9;i++){ const x=AR.bx0+((i*83+B.t*22)%Math.max(20,AR.bx1-AR.bx0)), y=d.cy+Math.sin(B.t*1.3+i*1.1)*7; ctx.beginPath(); ctx.ellipse(x,y,6,2.2,0,0,6.28); ctx.fillStyle='rgba(200,170,120,.55)'; ctx.fill(); } ctx.restore(); }

/* ---- 미니맵 · 화면 밖 적 표시 ---- */
function vsMiniRect(){ if(SC!=='vs'||!AR||(AR.ww<=W+1&&AR.wh<=H+1)) return null; const sc=Math.min(96/AR.ww,92/AR.wh); return {x:6,y:60,w:Math.round(AR.ww*sc),h:Math.round(AR.wh*sc),sc}; }
function drawMinimap(p,a){
  const M=vsMiniRect(); if(!M) return; const {x,y,w,h,sc}=M;
  ctx.save(); ctx.globalAlpha=0.9; rr(x-2,y-2,w+4,h+4,6); ctx.fillStyle='rgba(60,36,20,.55)'; ctx.fill(); rr(x,y,w,h,4); ctx.fillStyle='#f3dfb0'; ctx.fill();
  ctx.save(); rr(x,y,w,h,4); ctx.clip();
  ctx.fillStyle='rgba(255,248,214,.9)'; ctx.fillRect(x+AR.bx0*sc,y+AR.by0*sc,(AR.bx1-AR.bx0)*sc,(AR.by1-AR.by0)*sc);
  if(AR.div){ ctx.fillStyle='#5a3c2a'; ctx.fillRect(x,y+AR.div.y0*sc,w,(AR.div.y1-AR.div.y0)*sc); }
  for(const b of AR.bushes){ ctx.beginPath(); ctx.arc(x+b.x*sc,y+b.y*sc,Math.max(2,b.r*sc),0,6.28); ctx.fillStyle='#6fc866'; ctx.fill(); }
  for(const k of AR.rocks){ ctx.fillStyle=k.loot?'#ffc93a':(k.k==='rock'?'#9a8a78':(k.k==='tnt'?'#e0583e':'#b97a48')); ctx.fillRect(x+k.x*sc-1.4,y+k.y*sc-1.4,2.8,2.8); }
  for(const d of (AR.drops||[])){ ctx.beginPath(); ctx.arc(x+d.x*sc,y+d.y*sc,2.6,0,6.28); ctx.fillStyle=RAR[SPG[d.id].rar].c; ctx.fill(); ctx.lineWidth=1; ctx.strokeStyle='#fff'; ctx.stroke(); }
  const vx=x+CAM.x*sc, vy=y+CAM.y*sc, vw=W*sc, vh=H*sc; ctx.strokeStyle='#3b2a2a'; ctx.lineWidth=1.4; ctx.strokeRect(vx,vy,vw,vh);
  if(vsSeen(a,p)){ ctx.beginPath(); ctx.arc(x+a.x*sc,y+a.y*sc,3.2,0,6.28); ctx.fillStyle='#ff5a3c'; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle='#fff'; ctx.stroke(); }
  else if(VS.eLast){ ctx.beginPath(); ctx.arc(x+VS.eLast.x*sc,y+VS.eLast.y*sc,3,0,6.28); ctx.strokeStyle='rgba(255,90,60,.8)'; ctx.lineWidth=1.2; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(x+p.x*sc,y+p.y*sc,3.2,0,6.28); ctx.fillStyle='#4fcf7a'; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle='#fff'; ctx.stroke();
  ctx.restore(); rr(x,y,w,h,4); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore();
}
function drawEnemyArrow(p,a){
  if(AR.ww<=W+1&&AR.wh<=H+1) return; if(!vsSeen(a,p)) return;
  const sx=a.x-CAM.x, sy=a.y-CAM.y; if(sx>10&&sx<W-10&&sy>66&&sy<H-6) return;
  const cx=W/2, cy=(66+H)/2, dx=sx-cx, dy=sy-cy, ang=Math.atan2(dy,dx); const ex=(W/2-30), ey=(H-66)/2-12; const k=Math.min(ex/Math.max(1e-3,Math.abs(dx)),ey/Math.max(1e-3,Math.abs(dy)));
  const px=cx+dx*k, py=cy+dy*k, dist=Math.round(Math.hypot(a.x-p.x,a.y-p.y)/10);
  ctx.save(); ctx.translate(px,py); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(15,0); ctx.lineTo(-7,-10); ctx.lineTo(-3,0); ctx.lineTo(-7,10); ctx.closePath(); ctx.fillStyle='#ff6a4a'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore();
  T(VS.rv.short+' '+dist+'m',px-Math.cos(ang)*34,py-Math.sin(ang)*20,10.5,'#fff','center',3.2);
}

/* ---- 맵 미리보기 썸네일 ---- */
const _mt={};
function mapThumb(id){
  if(_mt[id]) return _mt[id]; const [c,x]=mkCanvas(56,36,2);
  withCtx(x,()=>{
    ctx.fillStyle='#ecd09a'; ctx.fillRect(0,0,56,36);
    const box=(bx,by,bw,bh)=>{ rr(bx,by,bw,bh,3); ctx.fillStyle='#fdf0c8'; ctx.fill(); ctx.lineWidth=1.8; ctx.strokeStyle=INK; ctx.stroke(); };
    const dot=(px,py,col,r)=>{ ctx.beginPath(); ctx.arc(px,py,r||2,0,6.28); ctx.fillStyle=col; ctx.fill(); };
    const sq=(px,py,col)=>{ ctx.fillStyle=col; ctx.fillRect(px-1.8,py-1.8,3.6,3.6); ctx.strokeStyle=INK; ctx.lineWidth=0.8; ctx.strokeRect(px-1.8,py-1.8,3.6,3.6); };
    const me=(px,py)=>{ dot(px,py,'#4fcf7a',3); ctx.lineWidth=1.2; ctx.strokeStyle=INK; ctx.stroke(); }, en=(px,py)=>{ dot(px,py,'#ff5a3c',3); ctx.lineWidth=1.2; ctx.strokeStyle=INK; ctx.stroke(); };
    if(id==='arena'){ box(5,5,46,26); sq(28,18,'#c98f5a'); sq(20,12,'#b9a38a'); sq(36,24,'#b9a38a'); dot(14,24,'#6fc866',3.4); dot(42,12,'#6fc866',3.4); me(10,27); en(46,9); }
    else if(id==='big'){ box(3,3,50,30); for(const [a,b,k] of[[14,10,'#c98f5a'],[24,22,'#b97a48'],[34,12,'#c98f5a'],[42,24,'#b9a38a'],[28,17,'#e0583e'],[18,18,'#b9a38a'],[10,28,'#b97a48']]) sq(a,b,k); for(const [a,b] of[[20,9],[38,19],[12,22],[44,10],[30,28]]) dot(a,b,'#6fc866',3.2); me(8,28); en(48,8);
      ctx.setLineDash([2.4,2]); ctx.strokeStyle='#d8402a'; ctx.lineWidth=1.4; ctx.strokeRect(4,17,22,15); ctx.setLineDash([]); }
    else if(id==='tall'){ box(17,2,22,32); for(const [a,b,k] of[[28,18,'#c98f5a'],[23,10,'#b97a48'],[33,26,'#b97a48'],[25,24,'#b9a38a'],[32,12,'#e0583e']]) sq(a,b,k); dot(33,19,'#6fc866',3.2); dot(22,16,'#6fc866',3.2); me(28,31); en(28,5);
      ctx.setLineDash([2.4,2]); ctx.strokeStyle='#d8402a'; ctx.lineWidth=1.4; ctx.strokeRect(18,19,20,14); ctx.setLineDash([]); }
    else { box(5,3,46,30);
      ctx.fillStyle='#5a3c2a'; ctx.beginPath(); ctx.moveTo(5,15); ctx.lineTo(16,13); ctx.lineTo(28,18); ctx.lineTo(40,12); ctx.lineTo(51,16); ctx.lineTo(51,22); ctx.lineTo(40,21); ctx.lineTo(28,25); ctx.lineTo(16,20); ctx.lineTo(5,22); ctx.closePath(); ctx.fill(); ctx.strokeStyle=INK; ctx.lineWidth=1.4; ctx.stroke();
      sq(16,12,'#b9a38a'); sq(34,11,'#b9a38a'); sq(22,24,'#a89078'); sq(42,23,'#b9a38a');
      sq(12,28,'#c98f5a'); sq(44,7,'#c98f5a'); sq(20,8,'#b97a48'); sq(36,27,'#e0583e');
      dot(18,29,'#6fc866',3.2); dot(40,7,'#6fc866',3.2); me(28,31); en(28,6);
      ctx.setLineDash([2.4,2]); ctx.strokeStyle='#d8402a'; ctx.lineWidth=1.4; ctx.strokeRect(6,14,44,18); ctx.setLineDash([]); }
  });
  _mt[id]=c.toDataURL(); return _mt[id];
}
