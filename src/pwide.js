/* ---- v18-16 넓은 화면 (기본 켜짐 · 폰·데스크톱) : 월드는 VIEW_SCALE 만큼 뒤로, HUD·조작은 HUD_SCALE 만큼 작게 · ?wide=0 이면 예전 화면 ---- */
const WIDE_Q=(()=>{ try{ return new URLSearchParams(location.search).get('wide'); }catch(e){ return null; } })();
const WIDE_ON=WIDE_Q!=='0';
const VIEW_SCALE=WIDE_ON?0.79:1, HUD_SCALE=WIDE_ON?0.85:1;
const VW=()=>W/VIEW_SCALE, VH=()=>H/VIEW_SCALE; // 화면에 보이는 월드 크기
// HUD: 가까운 화면 모서리를 기준으로 줄여요 (가운데 것은 위 가운데 기준)
function hudPush(ax,ay){ if(HUD_SCALE===1) return false; ctx.save(); ctx.translate(ax,ay); ctx.scale(HUD_SCALE,HUD_SCALE); ctx.translate(-ax,-ay); return true; }
function hudPop(s){ if(s) ctx.restore(); }
function hudA(ax,ay,fn){ if(HUD_SCALE===1) return fn(); ctx.save(); ctx.translate(ax,ay); ctx.scale(HUD_SCALE,HUD_SCALE); ctx.translate(-ax,-ay); try{ return fn(); } finally{ ctx.restore(); } }
function hudTL(fn){ return hudA(0,0,fn); }
function hudTR(fn){ return hudA(W,0,fn); }
function hudTC(fn){ return hudA(W/2,0,fn); }
function hudBL(fn){ return hudA(0,H,fn); }
function hudBR(fn){ return hudA(W,H,fn); }
function hudAuto(x,y,fn){ return hudA(x<W*0.38?0:(x>W*0.62?W:W/2), y<H*0.5?0:H, fn); }
// 조작 입력: 화면 좌표 → 그 조작을 그린 모서리 기준의 좌표 (그린 곳 = 눌리는 곳)
// v18-20: 대전(tm)·예전 대결(vs)·전투(battle)도 버튼이 HUD_SCALE 로 작게 그려지는데 누른 자리는 되돌리지 않아서 주먹·동료 기술처럼 구석에서 먼 버튼이 안 눌렸어요 → 조작 화면 모두에서 되돌려요
const HUD_ON=()=>HUD_SCALE!==1&&(SC==='wild'||SC==='boss'||SC==='tm'||SC==='vs'||SC==='battle');
function hudFrom(ax,ay,x,y){ if(!HUD_ON()) return {x,y}; const k=HUD_SCALE; return {x:ax+(x-ax)/k, y:ay+(y-ay)/k}; }
const hudTLP=(x,y)=>hudFrom(0,0,x,y), hudTRP=(x,y)=>hudFrom(W,0,x,y), hudBLP=(x,y)=>hudFrom(0,H,x,y), hudBRP=(x,y)=>hudFrom(W,H,x,y);
function hudMvP(x,y){ return story3()||x<W*0.4?hudBLP(x,y):hudBRP(x,y); } // 이동 스틱(스토리: 아무 데나 · 항상 좌하 기준) / 조준 스틱(우하 기준)

function hudDom(){ const m=document.getElementById('mini'); if(!m) return; if(HUD_SCALE===1){ m.style.transform=''; return; } m.style.transformOrigin='100% 0'; m.style.transform='scale('+HUD_SCALE+')'; m.style.top='5px'; m.style.right='6px'; miniHitPads(); }
// v18-16: 오른쪽 위 버튼은 보이는 크기는 0.85배 그대로, 누르는 영역만 화면에서 44px 이상으로 (안 보이는 ::after 판)
function miniHitPads(){ const m=document.getElementById('mini'); if(!m) return; const bs=[...m.querySelectorAll('button')].filter(b=>getComputedStyle(b).display!=='none');
  // v18-20: #mini 가 숨어 있을 때(display:none) 재면 크기가 0 → 배율 0.01 로 나눠 누르는 판이 2200px 로 커져 화면 오른쪽 전체를 덮었어요
  //   (대전 구르기·장전·폭탄·주먹·동료 기술 버튼이 캔버스 대신 음악/효과 버튼에 눌림). 숨어 있으면 판을 0 으로 두고, 보일 때 다시 재요.
  if(HUD_SCALE===1||!bs.length||getComputedStyle(m).display==='none'||m.getBoundingClientRect().width<1){ for(const b of m.querySelectorAll('button')){ b.style.setProperty('--hitX','0px'); b.style.setProperty('--hitY','0px'); } return; }
  const mr=m.getBoundingClientRect(), k=mr.width/Math.max(1,m.offsetWidth); // 화면 px / #app 논리 px (CSS 변환 포함)
  const rs=bs.map(b=>b.getBoundingClientRect());
  const hs=[]; for(let i=1;i<rs.length;i++) hs.push((rs[i].left-rs[i-1].right)/2);
  bs.forEach((b,i)=>{ const r=rs[i]; const need=Math.max(0,(44-r.width)/2,(44-r.height)/2); let px=Math.max(0,(44-r.width)/2), py=Math.max(0,(44-r.height)/2);
    const limL=i>0?hs[i-1]:1e9, limR=i<rs.length-1?hs[i]:1e9; const gx=Math.max(0,Math.min(px,limL+1.5,limR+1.5)); // 옆 버튼과는 1.5px 까지 겹쳐도 돼요 (각자 자기 가운데가 가까워요)
    // 가로는 옆 버튼과 겹치지 않게 틈 절반까지 · 모자란 만큼은 세로로 넓혀요
    if(gx<px){ px=gx; }
    const pyNeed=Math.max(py,(44-r.width-2*px)/2); py=Math.max(py,pyNeed);
    b.style.setProperty('--hitX',(px/Math.max(0.01,k)).toFixed(1)+'px'); b.style.setProperty('--hitY',(py/Math.max(0.01,k)).toFixed(1)+'px'); });
}
// 보스: 넓은 아레나만 뒤로 당겨요 (보통 아레나는 화면 크기라서 그대로)
function VW_B(){ return TB&&TB.wide?W/VIEW_SCALE:W; }
function VH_B(){ return TB&&TB.wide?H/VIEW_SCALE:H; }
window.__wide={mouseWorld:()=>mouseWorld(),rawAim:(h)=>rawAim(h),cam:()=>wideCamXY(),get vs(){return VIEW_SCALE;},get hs(){return HUD_SCALE;},on:WIDE_ON,get W(){return W;},get H(){return H;}};
window.__ctS={get mouse(){return CT.mouse;},get mv(){return CT.mv;},get aim(){return CT.aim;},btns:()=>ctBtns().map(b=>({id:b.id,x:b.x,y:b.y,r:b.r}))};
// 마우스(데스크톱) 조준: 화면 좌표 → 월드 좌표 (카메라 + 화면/줌). 넓은 보스 아레나는 TB.cam.
function wideCamXY(){ if(SC==='boss') return TB&&TB.wide&&TB.cam?{x:TB.cam.x,y:TB.cam.y}:{x:0,y:0}; return {x:CAM.x,y:CAM.y}; }
function mouseWorld(){ const c=wideCamXY(), z=(SC==='wild'||SC==='boss')?VIEW_SCALE:1; return {x:c.x+CT.mouse.x/z,y:c.y+CT.mouse.y/z}; }
