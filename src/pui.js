/* =================== v18-1 재디자인 1단계: 공용 UI 키트 ===================
   시안(target_topdown): 왼쪽 위 나무 HUD(하트 · Lv · 경험치 · $) · 퀵 슬롯(1 2 3) · 오른쪽 위 크림 버튼 줄 + 미니맵
   · 오른쪽 아래 크림 동그라미 행동 버튼(아이콘) · 왼쪽 아래 이동 스틱. 그림은 전부 코드 · 게임 규칙은 그대로 */
const UI_CREAM=['#fffaf0','#f3e3bd'], UI_LIP='#cdb88e';
function uiWood(x,y,w,h){ ctx.save(); ctx.fillStyle='rgba(40,24,12,.28)'; rr(x+1,y+4,w,h,11); ctx.fill();
  rr(x,y,w,h,11); const g=ctx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'#c9925a'); g.addColorStop(1,'#a56d3b'); ctx.fillStyle=g; ctx.fill();
  ctx.save(); rr(x,y,w,h,11); ctx.clip(); ctx.strokeStyle='rgba(90,50,22,.28)'; ctx.lineWidth=1.3; for(let yy=y+9;yy<y+h-4;yy+=9){ ctx.beginPath(); ctx.moveTo(x+6,yy); ctx.bezierCurveTo(x+w*0.3,yy-2,x+w*0.6,yy+2,x+w-6,yy); ctx.stroke(); }
  ctx.strokeStyle='rgba(255,226,170,.45)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x+9,y+3.5); ctx.lineTo(x+w-9,y+3.5); ctx.stroke(); ctx.restore();
  rr(x,y,w,h,11); ctx.lineWidth=3.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore(); }
// 나무 HUD: o={hp,max,lv,xf,coins,ammo:{n,max,rl,col}} → 판 크기
function uiHud(o){ const x=10, y=8, n=Math.max(1,Math.min(o.max,12)), hw=n*18, pw=Math.max(178,hw+40), ph=o.lv!=null||o.ammo?60:40;
  uiWood(x,y,pw,ph);
  for(let k=0;k<n;k++){ const hx=x+19+k*18, hy=y+19; heartPath(hx,hy,7); ctx.fillStyle=k<o.hp?'#ff94aa':'#e6d6c0'; ctx.fill(); ctx.lineWidth=2.2; ctx.lineJoin='round'; ctx.strokeStyle=INK; ctx.stroke(); if(k<o.hp){ ctx.fillStyle='rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(hx-3,hy-2.5,1.7,0,6.28); ctx.fill(); } }
  const ry=y+43;
  if(o.lv!=null){ T('Lv'+o.lv,x+11,ry,14,'#ffe34c','left',3.4); const bx=x+50, bw=pw-50-(o.coins!=null?62:12); bar(bx,ry-4,Math.max(40,bw),8,clamp(o.xf||0,0,1),'#bfe08a','#fff6dc'); }
  else if(o.ammo){ const A=o.ammo, mg=Math.min(A.max,14), sp=A.max>10?7:9; for(let i=0;i<mg;i++){ const px=x+14+i*sp; rr(px-2.5,ry-7,5,13,2.5); ctx.fillStyle=i<A.n?(A.col||'#ffcf4a'):'rgba(255,240,210,.45)'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); }
    T(A.rl?'장전…':A.n+'/'+A.max,x+14+mg*sp+6,ry,A.rl?12:15,A.n<=0&&!A.rl?'#ffd27a':'#fff4c8','left',3.2); }
  if(o.coins!=null) T('$'+Math.floor(o.coins),x+pw-10,ry,14,'#fff4c8','right',3.4);
  return {x,y,w:pw,h:ph}; }
// 크림 동그라미 버튼 (시안: 두꺼운 테두리 · 아래 턱 · 아이콘)
function uiBtnBase(r,down,col){ softShadow(ctx,0,r*0.95,r*1.08,r*0.34,0.3);
  if(!down){ ctx.beginPath(); ctx.arc(0,3.5,r,0,6.28); ctx.fillStyle=UI_LIP; ctx.fill(); ctx.lineWidth=3.6; ctx.strokeStyle=INK; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0,down?2:0,r,0,6.28); const g=ctx.createRadialGradient(-r*0.3,-r*0.45,2,0,0,r*1.1); g.addColorStop(0,UI_CREAM[0]); g.addColorStop(1,col||UI_CREAM[1]); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=3.6; ctx.strokeStyle=INK; ctx.stroke(); }
function uiRevolver(s){ ctx.save(); ctx.scale(s,s);
  rr(-3,-9,25,7,2.5); outlineFill('#a9b3bd',2.2); ctx.fillStyle='rgba(255,255,255,.5)'; ctx.fillRect(1,-8,18,1.6); rr(19,-11,3,3,1); outlineFill('#8d96a0',1.4);
  ell(-2,-4,7.5,6.5,'#8d96a0',2.2); ctx.fillStyle=INK; for(const a of[0,2.1,4.2]){ ctx.beginPath(); ctx.arc(-2+Math.cos(a)*3.4,-4+Math.sin(a)*3.4,1.2,0,6.28); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-9,-1); ctx.lineTo(-3,1); ctx.lineTo(-6,14); ctx.quadraticCurveTo(-11,16,-15,13); ctx.lineTo(-13,1); ctx.closePath(); outlineFill('#a8693a',2.2);
  ctx.beginPath(); ctx.arc(1,3,4,0.2,2.6); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore(); }
function uiIcon(id,r,t){ const s=r/32; ctx.save(); ctx.scale(s,s);
  if(id==='roll'){ ctx.translate(0,-3); ctx.beginPath(); ctx.arc(0,0,11,0.35,5.3); ctx.lineCap='round'; ctx.lineWidth=7; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=3.6; ctx.strokeStyle='#5fb3cc'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6,-15); ctx.lineTo(15,-6); ctx.lineTo(4,-4); ctx.closePath(); outlineFill('#5fb3cc',2.2); }
  else if(id==='rope'){ ctx.translate(0,-3); ctx.lineCap='round'; for(const [rx,ry,c] of [[13,11,'#9a7a4a'],[10,8,'#d9c6a0']]){ ctx.beginPath(); ctx.ellipse(0,2,rx,ry,0,0,6.28); ctx.lineWidth=c==='#9a7a4a'?7:4; ctx.strokeStyle=c==='#9a7a4a'?INK:c; ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0,2,13,11,0,0,6.28); ctx.lineWidth=3.4; ctx.strokeStyle='#9a7a4a'; ctx.setLineDash([4,4]); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(10,-6); ctx.quadraticCurveTo(20,-16,12,-22); ctx.lineWidth=5.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=3; ctx.strokeStyle='#d9c6a0'; ctx.stroke(); ell(0,2,4.4,4.4,'#8fdcff',2.2); }
  else if(id==='dyn'){ ctx.translate(-1,-2); ctx.rotate(0.62); rr(-7,-15,14,28,4); outlineFill('#f2803e',2.6); ctx.fillStyle='rgba(255,236,200,.85)'; ctx.fillRect(-7,-7,14,3); ctx.fillRect(-7,5,14,3); ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fillRect(-4,-13,3,24);
    ctx.beginPath(); ctx.moveTo(0,-15); ctx.quadraticCurveTo(2,-21,7,-22); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); starPath(8,-23,5.5,(t||0)*3); outlineFill('#ffe34c',1.5); }
  else if(id==='gun'||id==='rl'){ ctx.translate(-2,id==='rl'?-7:-1); uiRevolver(1); }
  else if(id==='quest'){ ctx.translate(0,-4); rr(-12,-13,24,26,3); outlineFill('#fff4dc',2.4); for(let i=0;i<3;i++){ ctx.fillStyle=INK; ctx.fillRect(-7,-7+i*6,14,2); } ctx.beginPath(); ctx.arc(9,9,6,0,6.28); outlineFill('#F0883A',2); T('!',9,9.5,9,INK,'center',0); }
  else if(id==='talk'){ ctx.translate(0,-4); rr(-14,-11,28,19,8); outlineFill('#fffbe8',2.4); ctx.beginPath(); ctx.moveTo(-5,8); ctx.lineTo(-9,15); ctx.lineTo(2,8); ctx.closePath(); outlineFill('#fffbe8',2); ctx.fillStyle=INK; for(const dx of[-7,0,7]){ ctx.beginPath(); ctx.arc(dx,-1,2.2,0,6.28); ctx.fill(); } }
  else if(id==='punch'){ ctx.translate(0,-4); rr(-11,-9,22,16,6); outlineFill('#fff0dc',2.6); ctx.strokeStyle='rgba(120,70,40,.6)'; ctx.lineWidth=1.8; for(const xx of[-4,0,4]){ ctx.beginPath(); ctx.moveTo(xx,-8); ctx.lineTo(xx,-2); ctx.stroke(); } rr(-7,7,14,6,2); outlineFill('#c98a5a',2.2); }
  ctx.restore(); }
// 버튼 하나 그리기 b={id,x,y,r,txt,key} · st={down,cd,pop,alpha,touch,extra}
function uiBtn(b,st){ ctx.save(); ctx.translate(b.x,b.y); if(st.pop&&st.pop!==1) ctx.scale(st.pop,st.pop); ctx.globalAlpha=st.alpha==null?1:st.alpha;
  uiBtnBase(b.r,st.down,b.col2); ctx.translate(0,st.down?2:0);
  if(st.cd>0){ ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,b.r-2,-1.57,-1.57+6.28*clamp(st.cd,0,1)); ctx.closePath(); ctx.fillStyle='rgba(59,42,42,.42)'; ctx.fill(); }
  const lab=b.r>=26; uiIcon((b.id==='dyn'&&jYeoni())?'rope':b.id,b.r*(lab?0.86:1),gT); if(st.extra) st.extra();
  if(lab&&b.txt) T(b.txt,0,b.r*0.6,b.r>36?11.5:10,INK,'center',0);
  ctx.restore(); if(!st.touch&&b.key) T(b.key,b.x,b.y+b.r+11,10,'#fff7d0','center',3); }
// 스토리 3버튼 옆 '총 바꾸기' 버튼: 퀵 슬롯 총이 2개 이상일 때만 (퀵 슬롯 아이콘과 같은 동작)
function uiGunBtn(){ if(!story3()||typeof gQsShow!=='function'||!gQsShow()) return null; const G=save.gear; if(!G||!G.qs) return null; let n=0; for(let i=0;i<3;i++){ const it=gQsGun(G.qs[i]); if(it&&jLv()>=gReq(it)) n++; } if(n<2) return null;
  return {id:'gun',x:W-284,y:H-46,r:27,txt:'총',key:''}; }
function uiGunHit(x,y){ const b=uiGunBtn(); return !!(b&&Math.hypot(x-b.x,y-b.y)<=b.r+7); }
// 미니맵 (전투 · 보스 시험: 한 화면 경기장 · 시안처럼 오른쪽 위 버튼 아래)
function uiMiniFrame(x,y,w,h){ ctx.fillStyle='rgba(40,24,12,.3)'; rr(x-3,y,w+6,h+7,7); ctx.fill(); ctx.fillStyle=INK; rr(x-4,y-4,w+8,h+8,8); ctx.fill(); ctx.strokeStyle='#fff3d6'; ctx.lineWidth=1.6; rr(x-1.5,y-1.5,w+3,h+3,6); ctx.stroke(); }
function uiMiniArena(o){ // o={x0,x1,y0,y1,hero:{x,y},foes:[{x,y,big}],rocks,bushes,zone}
  const mw=Math.min(132,Math.round(W*0.16)), fw=o.x1-o.x0, fh=o.y1-o.y0, mh=Math.round(mw*fh/fw), x=W-mw-12, y=(typeof miniHudBottom==='function'?miniHudBottom():52)+2, sx=mw/fw, sy=mh/fh;
  const P=(px,py)=>[x+(px-o.x0)*sx,y+(py-o.y0)*sy];
  ctx.save(); uiMiniFrame(x,y,mw,mh); ctx.save(); rr(x,y,mw,mh,5); ctx.clip(); ctx.fillStyle=o.ground||'#cbbf8e'; ctx.fillRect(x,y,mw,mh);
  ctx.strokeStyle='rgba(59,42,42,.16)'; ctx.lineWidth=1; for(let i=1;i<6;i++){ ctx.beginPath(); ctx.moveTo(x+mw*i/6,y); ctx.lineTo(x+mw*i/6,y+mh); ctx.stroke(); } for(let i=1;i<3;i++){ ctx.beginPath(); ctx.moveTo(x,y+mh*i/3); ctx.lineTo(x+mw,y+mh*i/3); ctx.stroke(); }
  if(o.zone&&o.zone.r>0){ const [zx,zy]=P(o.zone.x,o.zone.y); ctx.beginPath(); ctx.arc(zx,zy,Math.max(3,o.zone.r*sx),0,6.28); ctx.fillStyle='rgba(255,227,76,.45)'; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle='#8a6a10'; ctx.stroke(); }
  for(const k of o.rocks||[]){ const [kx,ky]=P(k.x,k.y), kr=Math.max(2,(k.r||k.w/2||14)*sx); ctx.fillStyle='#8a7458'; ctx.fillRect(kx-kr,ky-kr*0.7,kr*2,kr*1.4); }
  for(const b of o.bushes||[]){ const [bx,by]=P(b.x,b.y); ctx.beginPath(); ctx.arc(bx,by,Math.max(2,(b.r||16)*sx),0,6.28); ctx.fillStyle='#7d9a55'; ctx.fill(); }
  ctx.restore();
  for(const e of o.foes||[]){ const [ex,ey]=P(e.x,e.y); ctx.beginPath(); ctx.arc(ex,ey,e.big?3.6:2.4,0,6.28); ctx.fillStyle=e.big?'#ffb347':'#f08a5a'; ctx.fill(); ctx.lineWidth=1; ctx.strokeStyle=INK; ctx.stroke(); }
  if(o.hero){ const [hx,hy]=P(o.hero.x,o.hero.y), pu=3+Math.sin(gT*6)*0.8; ctx.beginPath(); ctx.arc(hx,hy,pu,0,6.28); ctx.fillStyle='#8fe3a8'; ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle='#fff'; ctx.stroke(); }
  ctx.restore(); return {x,y,w:mw,h:mh}; }
// 가방 버튼: 황야 · 이야기 전투 · 보스 시험 (장비가 있는 스토리 장면)
let _bagPause=false;
function uiBagAvail(){ if(!save||!save.gear) return SC==='wild'&&!!WD; if(SC==='wild') return !!WD; if(SC==='boss') return !!TB&&!TB.over; if(SC==='battle') return !!B&&!VS&&!B.vs&&jOn()&&B.over<=0&&!B.ended; return false; }
function uiBagOpen(){ if(!uiBagAvail()||ov.classList.contains('show')) return false; if(SC==='wild') { gOpenBag(); return true; }
  ctReset(); paused=true; _bagPause=true; gBagOv(null); return true; }
function uiBagTick(){ if(_bagPause&&!ov.classList.contains('show')){ _bagPause=false; paused=false; } }
window.__ui={uiBagAvail,uiBagOpen,uiGunBtn,muteCol,get bagPause(){ return _bagPause; },get paused(){ return paused; }};
window.__ui.theme=()=>terrTheme(); window.__ui.mid=()=>AR&&(AR.tmid||AR.mid); window.__ui.miniRect=()=>typeof vsMiniRect==='function'?vsMiniRect():null; window.__ui.skyLayout=t=>terrSkyLayout(t==null?gT:t,W,H); window.__ui.getGT=()=>gT; window.__ui.setGT=v=>{ gT=+v; };
