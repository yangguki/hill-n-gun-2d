/* ---- v18-18: 적 탄 색 구분 · 맞았을 때 효과 · 저체력 붉은 표시 ----
   적 탄: 뜨거운 자홍·주황 알맹이 + 짙은 테두리 + 부드러운 빛 (모든 적·두목 공통). 내 빛줄기(차가운 하늘색)와 구분돼요.
   맞으면: 몸이 하얗게 번쩍 · 살짝 눌림 · 작은 화면 흔들림 · 화면 가장자리 붉은 번쩍 · 불꽃
   체력 30% 이하(15% 이하면 더 세게): 몸 둘레 붉은 맥동 + 화면 가장자리 옅은 붉은 빛 */
const EP_CORE='#ff2d9a', EP_HOT='#ff8a1f', EP_EDGE='#2a0a22', EP_LIGHT='#ffe3b0';
const HIT_FLASH=0.14, HIT_VIG=0.38, HIT_SPARK=0.24;
const LOW_HP=0.30, LOW_HP2=0.15;
let HF_FLASH=false; // 그리기 중에만 켜지는 흰 번쩍

// ---- 적 탄 ----
function epBolt(x,y,vx,vy,o){ o=o||{}; const a=Math.atan2(vy||0,vx||0), big=o.big?1.22:1, r=8.2*big;
  ctx.save(); ctx.translate(x,y); ctx.rotate(a);
  if(!lowfx()){ const g=ctx.createRadialGradient(0,0,r*0.4,0,0,r*2.5);
    g.addColorStop(0,'rgba(255,60,170,.55)'); g.addColorStop(0.5,'rgba(255,110,50,.26)'); g.addColorStop(1,'rgba(255,60,150,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(-r*0.3,0,r*2.6,r*2.1,0,0,6.28); ctx.fill();
    // 뒤로 끌리는 짧은 꼬리
    ctx.globalAlpha=0.55; ctx.fillStyle=EP_HOT; ctx.beginPath(); ctx.moveTo(-r*0.6,-r*0.55); ctx.lineTo(-r*2.3,0); ctx.lineTo(-r*0.6,r*0.55); ctx.closePath(); ctx.fill(); ctx.globalAlpha=1; }
  // 짙은 테두리
  ctx.beginPath(); ctx.ellipse(0,0,r*1.22,r*0.98,0,0,6.28); ctx.fillStyle=EP_EDGE; ctx.fill();
  // 뜨거운 주황 바깥 · 자홍 알맹이
  ctx.beginPath(); ctx.ellipse(0,0,r*0.98,r*0.76,0,0,6.28); ctx.fillStyle=EP_HOT; ctx.fill();
  ctx.beginPath(); ctx.ellipse(r*0.06,0,r*0.74,r*0.56,0,0,6.28); ctx.fillStyle=EP_CORE; ctx.fill();
  ctx.beginPath(); ctx.ellipse(-r*0.18,-r*0.16,r*0.3,r*0.2,0,0,6.28); ctx.fillStyle=EP_LIGHT; ctx.fill();
  ctx.restore(); }
function epRing(x,y,r,o){ o=o||{}; // 테두리가 있는 적 투사체(포탄·폭탄 등) 둘레에 자홍 빛과 짙은 테두리를 둘러요
  ctx.save(); if(!lowfx()){ ctx.globalAlpha=0.5; ctx.strokeStyle='#ff3aa8'; ctx.lineWidth=5; ctx.beginPath(); ctx.ellipse(x,y,r+4,r*0.9+4,0,0,6.28); ctx.stroke(); }
  ctx.globalAlpha=1; ctx.strokeStyle=EP_EDGE; ctx.lineWidth=o.lw||2.2; ctx.beginPath(); ctx.ellipse(x,y,r+1.5,r*0.9+1.5,0,0,6.28); ctx.stroke(); ctx.restore(); }

// ---- 맞았을 때 ----
function hfHit(h,dx,dy){ if(!h) return; h.hfFlash=HIT_FLASH; h.hfVig=HIT_VIG; h.hfSq=0.18; h.hfSpark=HIT_SPARK;
  if(dx!=null&&dy!=null){ const l=Math.hypot(dx,dy)||1; h.hfKx=dx/l; h.hfKy=dy/l; h.hfKb=0.14; } }
function hfStep(h,dt){ if(!h) return; for(const k of ['hfFlash','hfVig','hfSq','hfSpark','hfKb']) if(h[k]>0) h[k]=Math.max(0,h[k]-dt); }
function hfLowLvl(hp,max){ if(!(max>0)||!(hp>0)) return 0; const f=hp/max; return f<=LOW_HP2?2:(f<=LOW_HP?1:0); }

// 몸 그리기 앞: 눌림 + 저체력 붉은 기운 (world 좌표계)
function hfHeroPre(h,t,hp,max){ ctx.save();
  const lv=hfLowLvl(hp,max);
  if(lv){ const pu=0.5+0.5*Math.sin(t*(lv===2?9.5:6.2)), k=lv===2?1:0.62;
    const g=ctx.createRadialGradient(h.x,h.y-14,6,h.x,h.y-14,40);
    g.addColorStop(0,'rgba(255,40,50,'+(0.10+0.16*pu)*k+')'); g.addColorStop(0.65,'rgba(230,20,40,'+(0.22+0.26*pu)*k+')'); g.addColorStop(1,'rgba(200,10,30,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(h.x,h.y-14,30,40,0,0,6.28); ctx.fill();
    ctx.strokeStyle='rgba(255,60,70,'+(0.45+0.45*pu)*k+')'; ctx.lineWidth=(lv===2?3.4:2.4); ctx.beginPath(); ctx.ellipse(h.x,h.y-15,22+(lv===2?2:0)*pu,33+(lv===2?3:0)*pu,0,0,6.28); ctx.stroke(); }
  if(h.hfKb>0&&(h.hfKx||h.hfKy)){ const q=h.hfKb/0.14; ctx.translate(h.hfKx*5*q,h.hfKy*4*q); }
  if(h.hfSq>0){ const q=h.hfSq/0.18; ctx.translate(h.x,h.y); ctx.scale(1+0.16*q,1-0.14*q); ctx.translate(-h.x,-h.y); }
  HF_FLASH=h.hfFlash>0; }
function hfHeroPost(h,t){ HF_FLASH=false;
  if(h.hfSpark>0){ const q=1-h.hfSpark/HIT_SPARK, r=6+q*22; ctx.save(); ctx.translate(h.x,h.y-16); ctx.globalAlpha=1-q; ctx.lineCap='round';
    ctx.strokeStyle='#ffffff'; ctx.lineWidth=3; for(let k=0;k<8;k++){ const a=k*0.785+0.3, r0=r*0.35, r1=r; ctx.beginPath(); ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0*0.8); ctx.lineTo(Math.cos(a)*r1,Math.sin(a)*r1*0.8); ctx.stroke(); }
    ctx.strokeStyle='#ffd24c'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(0,0,r*0.8,0,6.28); ctx.stroke(); ctx.restore(); }
  ctx.restore(); }

// 화면 가장자리 (화면 좌표계, 캔버스 변환 밖에서 불러요)
function hfScreenFx(h,t,hp,max){ if(!h) return; const lv=hfLowLvl(hp,max), hit=h.hfVig>0?h.hfVig/HIT_VIG:0;
  if(!lv&&!hit) return;
  ctx.save(); ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);
  const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.32,W/2,H/2,Math.hypot(W,H)*0.56);
  if(lv){ const pu=0.5+0.5*Math.sin(t*(lv===2?6.5:4.2)), a=(lv===2?0.34+0.20*pu:0.18+0.12*pu);
    g.addColorStop(0,'rgba(220,20,40,0)'); g.addColorStop(1,'rgba(220,20,40,'+a+')'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
  if(hit){ const g2=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.28,W/2,H/2,Math.hypot(W,H)*0.56);
    g2.addColorStop(0,'rgba(255,40,60,0)'); g2.addColorStop(1,'rgba(255,50,70,'+(0.55*hit*hit)+')'); ctx.fillStyle=g2; ctx.fillRect(0,0,W,H); }
  ctx.restore(); }
