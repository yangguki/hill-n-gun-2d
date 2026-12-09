
/* =================== v17: 장비 5칸 · 등급 5단계 · 가방 · 보증 장치 ===================
   설계서(힐앤건 탐험·던전·장비 구조 설계서)의 v17 첫 단계 숫자를 그대로 써요.
   · 슬롯: 총 · 모자 · 옷 · 신발 · 장신구   · 등급: 일반 · 고급 · 희귀 · 영웅 · 전설 (빨강 없음, 별 개수로도 구분)
   · 드롭: 필드 무리 · 동굴 무리 · 상자 · 미니보스 · 보스  · 보증: 희귀 15 · 영웅 60 · 전설 250
   · 능력은 스토리(황야 · 동굴 · 수배 싸움)에서만. 대전에서는 꺼지고 모자 · 옷 · 신발 모습만 남아요 */
const G_V=1;
const G_SLOTS=['gun','hat','cloth','shoe','acc'];
const G_SN={gun:'총',hat:'모자',cloth:'옷',shoe:'신발',acc:'장신구'};
const G_GR=[{n:'일반',c:'#b9bec5'},{n:'고급',c:'#7fd08e'},{n:'희귀',c:'#6fb3ff'},{n:'영웅',c:'#c39bff'},{n:'전설',c:'#ffc247'}];
const G_TLV=[1,4,7,11];
// v18-11: 좋은 총이 더 자주 (예전 f0[80,18,2,0,0] f1[66,26,7,1,0] f2[55,30,12,3,0] f3[42,32,19,6.5,0.5] · gun 25/25/35 · 드롭 4%/15% · 희귀 보장 15)
const G_TAB={f0:[68,26,5,1,0],f1:[54,32,11,2.5,0.5],f2:[44,34,16,5,1],f3:[32,34,23,9,2],fchest:[40,35,20,4.5,0.5],c1:[60,30,9,1,0],c2:[40,35,20,4.5,0.5],c3:[30,35,25,9,1],mini:[0,40,45,14,1],boss1:[0,0,55,38,7],boss2:[0,20,55,22,3]};
const G_KIND={field:{gun:40,hat:12,cloth:18,shoe:18,acc:7,mat:20},cave:{gun:38,hat:13,cloth:17,shoe:17,acc:10,mat:18},boss:{gun:45,hat:15,cloth:15,shoe:15,acc:15,mat:5}};
const G_PITY={r:12,h:60,l:250};
const G_DROP={mob:0.07,lead:0.25};
const G_MAT=['녹슨 못','쇠조각','은 부스러기','금 가루','별 조각'];
const G_BASE={
  hat:[{n:'낡은 밀짚모자',t:1,st:{blk:2,luck:1}},{n:'가죽 카우보이 모자',t:1,st:{blk:3,luck:2}},{n:'은별 보안관 모자',t:2,st:{blk:5,crit:4,luck:3}},{n:'불독 잭의 중절모',t:3,st:{blk:7,crit:6,luck:5,bcd:5}},{n:'황금 보안관 모자',t:4,st:{blk:10,crit:8,luck:8},u:'rollcrit',ud:'구르기 직후 1초 치명타 +20%'}],
  cloth:[{n:'면 셔츠',t:1,st:{blk:3}},{n:'가죽 조끼',t:1,st:{hp:1}},{n:'철판 덧댄 조끼',t:2,st:{hp:1,blk:6}},{n:'광부 작업복',t:3,st:{hp:2,blk:8,bdm:10}},{n:'전설의 보안관 코트',t:4,st:{hp:3,blk:10},u:'guts',ud:'방(층)마다 한 번, 쓰러질 때 체력 2로 버텨요'}],
  shoe:[{n:'헌 장화',t:1,st:{mv:2}},{n:'박차 달린 부츠',t:1,st:{mv:4,rcd:3}},{n:'협곡 등산화',t:2,st:{mv:6,rcd:6}},{n:'모래 질주 부츠',t:3,st:{mv:9,rcd:10,rds:10}},{n:'바람 박차',t:4,st:{mv:12,rcd:15},u:'dust',ud:'구르기 끝에 먼지가 터져 가까운 적을 밀쳐요'}],
  acc:[{n:'구리 보안관 배지',t:1,st:{luck:2}},{n:'행운의 편자',t:1,st:{luck:4,coin:5}},{n:'은 회중시계',t:2,st:{bcd:10,luck:3}},{n:'불꽃 화약통',t:3,st:{bdm:25,bcd:15}},{n:'별 보안관 배지',t:4,st:{bdm:40,bcd:20},u:'shards',ud:'폭발 뒤 별 파편 6개가 튀어요'}]};
const G_GUNPRE=['녹슨','잘 닦은','은장','황금 방울','새벽 보안관'];
const G_GDM=[1,1.1,1.22,1.36,1.5], G_GRT=[1,1.05,1.05,1.12,1.18], G_GMAG=[0,0,0,1,2], G_GOPN=[0,0,1,2,2];
const G_GOPT=[{k:'rng',n:'사거리 +%'},{k:'crit',n:'치명타 +%'},{k:'rel',n:'장전 -%'},{k:'prc',n:'관통 +'},{k:'spr',n:'퍼짐 -%'}];
const G_GOV={rng:[10,10,10,12,15],crit:[5,5,5,8,8],rel:[10,10,10,10,12],prc:[1,1,1,1,1],spr:[10,10,10,10,12]};
const G_CAP={blk:25,crit:20,hp:5,mv:20,rcd:35,rds:30,bcd:40,bdm:50,luck:30,coin:30};
const G_STN={blk:['막기','%'],crit:['치명타','%'],luck:['행운',''],hp:['체력','칸'],mv:['이동','%'],rcd:['구르기 쿨 -','%'],rds:['구르기 거리','%'],bcd:['폭탄 쿨 -','%'],bdm:['폭탄 피해','%'],coin:['코인','%'],rng:['사거리','%'],rel:['장전 -','%'],prc:['관통',''],spr:['퍼짐 -','%']};
const G_BUY=[[60,120,240,480,90],[180,360,720,1440,270]];
const G_SELL=[[10,20,40,80,20],[40,80,160,320,70],[150,300,600,1200,250],[500,1000,2000,4000,800],[1500,3000,6000,12000,2500]];
const G_LOOK={hat:[['#f3d98a','#e2c070','#c9a050'],['#a8703e','#8a5a30','#e8c890'],['#cfd6e0','#aeb6c2','#6fb3ff'],['#5a5266','#463f52','#c9a6ff'],['#ffd24a','#e8b830','#fff4c8']],
  cloth:[['#f4efe2','#d8d0c0'],['#9a6a3a','#7a5030'],['#9aa4ae','#7c8690'],['#6f8fb8','#4f6f98'],['#3f3a4a','#2f2a3a']],
  shoe:['#9a6a3a','#6a4428','#7a8a5a','#e0c080','#8fd0ff']};
const G_WH=40; // 귀환 호루라기 값

function gNew(){ return {v:G_V,eq:{gun:null,hat:null,cloth:null,shoe:null,acc:null},bag:[],mat:[0,0,0,0,0],pity:{r:0,h:0,l:0},last:[],uid:1,auto:false,wh:0,codex:{},shop:{},drops:0,from:'',qs:[null,null,null],qsOn:0,qsAmmo:{}}; }
function gInit(){
  if(!save) return null; let g=save.gear;
  if(!g||typeof g!=='object'||g.v!==G_V){ g=gNew(); g.from=(save.j||save.story)?'v16':'new'; save.gear=g; if(window.__gLog) window.__gLog.push(['migr',g.from]); }
  g.eq=Object.assign({gun:null,hat:null,cloth:null,shoe:null,acc:null},g.eq||{}); for(const s of G_SLOTS){ const it=g.eq[s]; if(it&&!gItemOk(it,s)) g.eq[s]=null; }
  g.bag=Array.isArray(g.bag)?g.bag.filter(it=>gItemOk(it)):[]; g.mat=Array.isArray(g.mat)&&g.mat.length===5?g.mat.map(v=>Math.max(0,v|0)):[0,0,0,0,0];
  g.pity=Object.assign({r:0,h:0,l:0},g.pity||{}); g.last=Array.isArray(g.last)?g.last.slice(0,2):[]; g.codex=g.codex||{}; g.shop=g.shop||{}; g.wh=Math.max(0,g.wh|0); g.uid=Math.max(g.uid|0,1);
  for(const it of g.bag.concat(G_SLOTS.map(s=>g.eq[s]).filter(Boolean))) if(it.id>=g.uid) g.uid=it.id+1;
  gQsFix(g); return g; }
function gItemOk(it,s){ return !!(it&&typeof it==='object'&&G_SLOTS.includes(it.s)&&(!s||it.s===s)&&it.g>=0&&it.g<=4&&it.t>=1&&it.t<=4&&it.st&&typeof it.n==='string'); }
function gBagMax(){ return Math.min(40,20+4*(townLv()-1)); }
function gReq(it){ return G_TLV[(it.t||1)-1]; }

/* ---- 아이템 만들기 ---- */
function gMk(sl,gr,t,k,rnd){ rnd=rnd||Math.random; const G=save.gear; const it={id:G.uid++,s:sl,g:gr,t:t||1,st:{}};
  if(sl==='gun'){ it.k=k||GUN_ORDER[Math.floor(rnd()*GUN_ORDER.length)]; it.n=G_GUNPRE[gr]+' '+wName(it.k);
    const pool=G_GOPT.slice(); for(let i=0;i<G_GOPN[gr]&&pool.length;i++){ const o=pool.splice(Math.floor(rnd()*pool.length),1)[0]; it.st[o.k]=G_GOV[o.k][gr]; }
    if(gr===4){ it.u='star6'; it.ud='6발째마다 별 탄이 관통해요'; } }
  else { const B=G_BASE[sl][gr], f=Math.max(0.5,1+0.2*((t||1)-B.t)); it.n=B.n; it.b=sl+gr;
    for(const q in B.st){ const v=B.st[q]*f; it.st[q]=q==='hp'?Math.max(1,Math.round(v)):Math.max(1,Math.round(v)); }
    if(B.u){ it.u=B.u; it.ud=B.ud; } }
  return it; }
function gMkGun(k,gr,t){ return gMk('gun',gr||0,t||1,k); }

/* ---- 굴림 ---- */
function gGradeW(tab,min,luck){ const w=tab.map((v,i)=>i<(min||0)?0:v*(i>=1?1+0.005*(luck||0):1)); return w; }
function gPick(w,rnd){ const s=w.reduce((a,b)=>a+b,0); if(s<=0) return -1; let r=(rnd||Math.random)()*s; for(let i=0;i<w.length;i++){ r-=w[i]; if(r<0) return i; } return w.length-1; }
function gRollGrade(tab,min,luck,rnd){ const i=gPick(gGradeW(tab,min,luck),rnd); return i<0?Math.min(4,min||0):i; }
function gPickKind(kt,o,rnd){ const K=G_KIND[kt]||G_KIND.field, G=save.gear, keys=Object.keys(K).filter(k=>!(o&&o.noMat&&k==='mat'));
  const w=keys.map(k=>K[k]*(k!=='mat'&&!G.eq[k]?1.5:1)); return keys[gPick(w,rnd)]; }
// src: G_TAB 키 · kt: 종류 비율(field/cave/boss) · tier · o.min(최소 등급) · o.noMat
function gDrop(src,kt,tier,o){ o=o||{}; const G=gInit(), rnd=o.rnd||Math.random, tab=G_TAB[src]||G_TAB.f0, luck=gStats().luck;
  const kind=gPickKind(kt,o,rnd);
  if(kind==='mat'&&!o.min){ return {mat:gRollGrade(tab,0,luck,rnd)}; }
  const sl=kind==='mat'?['gun','hat','cloth','shoe','acc'][Math.floor(rnd()*5)]:kind;
  let min=o.min||0; const P=G.pity, pity=P.l>=G_PITY.l?4:(P.h>=G_PITY.h?3:(P.r>=G_PITY.r?2:0)); if(pity>min){ min=pity; }
  const gr=gRollGrade(tab,min,luck,rnd);
  let it=gMk(sl,gr,tier,null,rnd);
  for(let k=0;k<8&&G.last.length>=2&&G.last[0]===it.n&&G.last[1]===it.n;k++){ G.uid--; it=gMk(G_SLOTS[Math.floor(rnd()*5)],gr,tier,null,rnd); }
  G.last=[it.n].concat(G.last).slice(0,2);
  P.r=gr>=2?0:P.r+1; P.h=gr>=3?0:P.h+1; P.l=gr>=4?0:P.l+1; G.drops=(G.drops|0)+1;
  if(window.__gLog) window.__gLog.push(['drop',src,it.s,gr,pity]);
  return it; }

/* ---- 가방 ---- */
function gSellP(it){ if(it.bs) return 0; return G_SELL[it.g][it.s==='gun'?4:it.t-1]; }
function gBuyP(it){ return G_BUY[it.g][it.s==='gun'?4:it.t-1]; }
function gBagFull(){ return save.gear.bag.length>=gBagMax(); }
// 줍기 · 받기 (true = 가방에 들어감 / 자동 판매 / 재료)
function gTake(it,quiet){ const G=gInit();
  if(it.mat!=null){ G.mat[it.mat]=(G.mat[it.mat]|0)+(it.n||1); persist(); if(!quiet) jToast('재료 · '+G_MAT[it.mat]+' +'+(it.n||1)); return true; }
  if(G.auto&&it.g===0&&!it.keep){ const p=gSellP(it); save.bank+=p; persist(); if(!quiet) jToast('일반 자동 판매 · '+it.n+' +$'+p); sfx.coin(); return true; }
  if(gBagFull()){ if(!quiet&&thrW('bagfull',2)) jToast('가방이 가득 찼어요 · 가방에서 정리해요'); return false; }
  G.bag.push(it); let xp=0;
  if(!G.codex[it.n]){ G.codex[it.n]=1; xp+=5; if(it.g>=2) xp+=10; } else G.codex[it.n]++;
  if(it.s==='gun'&&!stHas(it.k)){ stUnlock(it.k,'gear'); if(!quiet) setTimeout(()=>jToast('새 총 종류 해금: '+wName(it.k)+'!'),900); }
  persist(); if(xp) jXp(xp,'codex');
  if(!quiet) jToast(G_GR[it.g].n+' · '+it.n+(it.g>=2?' ✦':''));
  if(window.__gLog) window.__gLog.push(['take',it.s,it.g,it.n]);
  return true; }
function gEquip(id,swap){ const G=gInit(); G.qsHold=G.qsHold||[];
  let i=G.bag.findIndex(q=>q.id===id), hold=-1, it=null;
  if(i>=0) it=G.bag[i]; else { hold=G.qsHold.findIndex(q=>q.id===id); if(hold>=0) it=G.qsHold[hold]; }
  if(!it) return 'none';
  if(jLv()<gReq(it)) return 'lv';
  const old=G.eq[it.s]; if(i>=0) G.bag.splice(i,1); else if(hold>=0) G.qsHold.splice(hold,1);
  if(old){ const keep=!old.bs||((G.qs||[]).includes(old.id)); if(keep){ if(G.bag.length<gBagMax()){ if(i>=0) G.bag.splice(i,0,old); else G.bag.push(old); } else { if(!G.qsHold.some(q=>q.id===old.id)) G.qsHold.push(old); } } }
  G.eq[it.s]=it;
  if(it.s==='gun'){ if(stCarryOk(it.k)) save.story.carry=it.k; G.syncC=(save.story&&stCarryOk(save.story.carry))?save.story.carry:'revolver'; gQsOnEquip(it); if(!arguments[1]&&WD) WD.h.mag=wGun().g.mag||6; gQsSyncPlay(); }
  gDirty(); persist(); if(WD) gHeroSync(); if(window.__gLog) window.__gLog.push(['equip',it.s,it.g]); return 'ok'; }
function gUnequip(s){ const G=gInit(), it=G.eq[s]; if(!it) return 'none'; if(s==='gun') return 'gun'; if(gBagFull()) return 'full'; G.bag.push(it); G.eq[s]=null; gDirty(); persist(); if(WD) gHeroSync(); return 'ok'; }
function gSell(id){ const G=gInit(), i=G.bag.findIndex(q=>q.id===id); if(i<0) return 0; const it=G.bag[i], p=gSellP(it); G.bag.splice(i,1); if(it.s==='gun') gQsDrop(it.id); save.bank+=p; persist(); sfx.coin(); if(window.__gLog) window.__gLog.push(['sell',it.s,it.g,p]); return p; }
// 지금 들고 다니는 총(무기 보관함에서 바꾸면 기본 개체로 맞춰요)
function gEqGun(){ const G=gInit(); if(!G) return null; const c=(save.story&&stCarryOk(save.story.carry))?save.story.carry:'revolver';
  if(G.syncC!==c||!G.eq.gun){ G.syncC=c; if(!G.eq.gun||G.eq.gun.k!==c){ const best=G.bag.filter(q=>q.s==='gun'&&q.k===c&&jLv()>=gReq(q)).sort((a,b)=>b.g-a.g)[0];
      if(G.eq.gun&&!G.eq.gun.bs) G.bag.push(G.eq.gun);
      if(best){ G.bag.splice(G.bag.indexOf(best),1); G.eq.gun=best; } else { const it=gMkGun(c,0,1); it.bs=1; it.n='기본 '+wName(c); G.eq.gun=it; } gDirty(); gQsOnEquip(G.eq.gun); } }
  return G.eq.gun; }

/* ---- 능력치 합산 ---- */
let _gSt=null, _gStK='';
function gDirty(){ _gSt=null; _gGun.k=''; }
function gStats(){ const G=save&&save.gear; const k=G?G_SLOTS.map(s=>G.eq[s]?G.eq[s].id:0).join(','):'';
  if(_gSt&&_gStK===k) return _gSt; const s={blk:0,crit:0,luck:0,hp:0,mv:0,rcd:0,rds:0,bcd:0,bdm:0,coin:0,u:{}};
  if(G) for(const sl of G_SLOTS){ const it=G.eq[sl]; if(!it) continue; for(const q in it.st){ if(s[q]!=null&&sl!=='gun') s[q]+=it.st[q]; } if(sl==='gun'&&it.st.crit) s.crit+=it.st.crit; if(it.u) s.u[it.u]=1; }
  for(const q in G_CAP) if(s[q]!=null) s[q]=Math.min(G_CAP[q],s[q]);
  _gStK=k; _gSt=s; return s; }
const _gGun={k:'',g:null};
function gGunApply(g0,it){ if(!it) return g0; const k=it.id+':'+(g0.id||g0.name||''); if(_gGun.k===k) return _gGun.g;
  const g=Object.assign({},g0), gr=it.g, st=it.st||{}; g.dmg=(g0.dmg||10)*G_GDM[gr]; g.rate=(g0.rate||3)*G_GRT[gr]; g.mag=(g0.mag||6)+G_GMAG[gr];
  if(st.rng) g.range=(g0.range||320)*(1+st.rng/100); if(st.rel) g.reload=(g0.reload||1.3)*(1-st.rel/100); if(st.prc) g.pierce=(g0.pierce||0)+st.prc; if(st.spr) g.spread=(g0.spread||0.04)*(1-st.spr/100);
  _gGun.k=k; _gGun.g=g; return g; }
// 스토리 수배 싸움(B 엔진)에서만: 체력 칸 · 총 등급 피해. 대전(VS · 3v3)은 언제나 0
function gStoryRun(){ return !!(save&&save.gear&&jOn()&&R&&(R.bounty||R.jSide)&&!VS&&!(B&&B.vs)&&SC!=='vs'&&SC!=='tm'); }
function gHpB(){ return gStoryRun()?gStats().hp:0; }
function gDmgB(gun){ if(!gStoryRun()) return 1; const it=save.gear.eq.gun; return it&&it.k===gun?G_GDM[it.g]:1; }

/* ---- 모습 (대전에도 보여요 · 등급 광채 없음) ---- */
function gLook(){ const G=save&&save.gear; if(!G) return null; const e=G.eq, o={h:e.hat?'hat'+e.hat.g:'',c:e.cloth?'cloth'+e.cloth.g:'',s:e.shoe?'shoe'+e.shoe.g:''}; return (o.h||o.c||o.s)?o:null; }
function lookOk(lk){ if(!lk||typeof lk!=='object') return null; const o={h:/^hat[0-4]$/.test(lk.h)?lk.h:'',c:/^cloth[0-4]$/.test(lk.c)?lk.c:'',s:/^shoe[0-4]$/.test(lk.s)?lk.s:''}; return (o.h||o.c||o.s)?o:null; }
function lookPal(lk){ const p={}; if(!lk) return p; if(lk.h){ const c=G_LOOK.hat[+lk.h.slice(3)]; p.hat=c[0]; p.brim=c[1]; p.band=c[2]; } if(lk.c){ const c=G_LOOK.cloth[+lk.c.slice(5)]; p.pon=c[0]; p.cape=c[1]; } if(lk.s) p.boot=G_LOOK.shoe[+lk.s.slice(4)]; return p; }
// 다른 캐릭터 위에 얹는 작은 모습 (장화 · 띠 · 작은 모자)
function drawLookOv(lk){ if(!lk) return; const P=lookPal(lk);
  if(P.pon){ ctx.save(); ctx.beginPath(); ctx.moveTo(-13,-1); ctx.lineTo(-8,-4); ctx.lineTo(13,9); ctx.lineTo(9,12); ctx.closePath(); outlineFill(P.pon,2); ctx.restore(); }
  if(P.boot){ ell(-6,16,5,3.4,P.boot,2.2); ell(6,16,5,3.4,P.boot,2.2); }
  if(P.hat){ ctx.save(); ctx.translate(0,-33); ctx.rotate(-0.08); ctx.beginPath(); ctx.ellipse(0,2,14,4,0,0,6.28); outlineFill(P.brim,2.2); ctx.beginPath(); ctx.moveTo(-7,2); ctx.quadraticCurveTo(-7,-9,-3,-9); ctx.quadraticCurveTo(0,-6,3,-9); ctx.quadraticCurveTo(7,-9,7,2); ctx.closePath(); outlineFill(P.hat,2.2); ctx.fillStyle=P.band; ctx.fillRect(-7,-2,14,2.6); ctx.restore(); } }
function gHeroSync(){ if(!WD) return; const h=WD.h, mh=wMaxHp(); h.maxHp=mh; h.hp=Math.min(h.hp,mh); h.look=gLook(); }

/* ---- 아이콘 (코드로 그림) ---- */
const _gic={};
function gIcon(it,sz){ sz=sz||56; const key=(it.mat!=null?'m'+it.mat:(it.s+it.g+(it.k||'')))+'_'+sz; if(_gic[key]) return _gic[key];
  const [c,x]=mkCanvas(sz,sz,2); const gr=it.mat!=null?it.mat:it.g, col=G_GR[gr].c, s=sz/56;
  withCtx(x,()=>{ ctx.save(); ctx.scale(s,s); rr(3,3,50,50,10); ctx.fillStyle='#fffaea'; ctx.fill(); ctx.lineWidth=4; ctx.strokeStyle=col; ctx.stroke(); rr(3,3,50,50,10); ctx.lineWidth=1.4; ctx.strokeStyle=INK; ctx.stroke();
    ctx.save(); ctx.translate(28,25);
    if(it.mat!=null) gDrawMat(gr); else if(it.s==='gun') gDrawGunIc(it.k,gr); else if(it.s==='hat'){ const P=lookPal({h:'hat'+gr}); ctx.beginPath(); ctx.ellipse(0,6,19,6,0,0,6.28); outlineFill(P.brim,2.4); ctx.beginPath(); ctx.moveTo(-10,6); ctx.quadraticCurveTo(-10,-11,-4,-11); ctx.quadraticCurveTo(0,-7,4,-11); ctx.quadraticCurveTo(10,-11,10,6); ctx.closePath(); outlineFill(P.hat,2.4); ctx.fillStyle=P.band; ctx.fillRect(-10,0,20,3.6); if(gr>=2){ starPath(0,-3,3.4,0); outlineFill('#fff4c8',1); } }
    else if(it.s==='cloth'){ const P=lookPal({c:'cloth'+gr}); ctx.beginPath(); ctx.moveTo(-8,-13); ctx.lineTo(-18,-6); ctx.lineTo(-14,4); ctx.lineTo(-11,2); ctx.lineTo(-11,14); ctx.lineTo(11,14); ctx.lineTo(11,2); ctx.lineTo(14,4); ctx.lineTo(18,-6); ctx.lineTo(8,-13); ctx.quadraticCurveTo(0,-7,-8,-13); ctx.closePath(); outlineFill(P.pon,2.4); ctx.strokeStyle=P.cape; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,-8); ctx.lineTo(0,14); ctx.stroke(); for(const yy of[-2,4,10]){ ctx.beginPath(); ctx.arc(3,yy,1.4,0,6.28); ctx.fillStyle=INK; ctx.fill(); } }
    else if(it.s==='shoe'){ const cb=G_LOOK.shoe[gr]; ctx.beginPath(); ctx.moveTo(-6,-14); ctx.lineTo(5,-14); ctx.lineTo(5,4); ctx.lineTo(16,6); ctx.quadraticCurveTo(19,12,14,13); ctx.lineTo(-7,13); ctx.closePath(); outlineFill(cb,2.4); ctx.fillStyle='rgba(0,0,0,.18)'; ctx.fillRect(-7,9,22,4); if(gr>=1){ ctx.beginPath(); ctx.arc(-8,8,3.2,0,6.28); outlineFill('#e8e0d0',1.4); } }
    else { gDrawAcc(gr); }
    ctx.restore();
    for(let k=0;k<=gr;k++){ starPath(28+(k-gr/2)*8.4,47,3.6,0); outlineFill(col,1.2); }
    ctx.restore(); });
  return (_gic[key]=c.toDataURL()); }
function gDrawGunIc(k,gr){ const L={revolver:30,shotgun:36,rifle:42,dual:28,lever:38,flare:30}[k]||32; const mt=gr>=3?'#ffd24a':(gr===2?'#cfd6e0':'#8a8f98');
  ctx.save(); ctx.rotate(-0.2); rr(-L/2,-5,L,8,3); outlineFill(mt,2.2); rr(-L/2-2,0,12,14,3); outlineFill('#9a6a3a',2.2); if(k==='revolver'||k==='dual'){ ctx.beginPath(); ctx.arc(-L/2+14,-1,5,0,6.28); outlineFill(mt,2); } if(k==='flare'){ ctx.beginPath(); ctx.arc(L/2-2,-1,6,0,6.28); outlineFill('#ffb347',2); } if(k==='dual'){ ctx.translate(4,8); rr(-L/2,-5,L,7,3); outlineFill(mt,2); } ctx.restore(); }
function gDrawMat(gr){ const c=['#a8907a','#9aa4ae','#dfe6ee','#ffd24a','#c9a6ff'][gr]; if(gr===4){ starPath(0,0,13,0); outlineFill(c,2.4); return; }
  for(const [dx,dy,r] of[[-7,4,6],[5,6,5],[0,-5,6.5]]){ ctx.beginPath(); ctx.arc(dx,dy,r,0,6.28); outlineFill(c,2); } }
function gDrawAcc(gr){ if(gr===1){ ctx.lineWidth=7; ctx.strokeStyle=INK; ctx.beginPath(); ctx.arc(0,2,11,Math.PI*0.85,Math.PI*2.15); ctx.stroke(); ctx.lineWidth=4.5; ctx.strokeStyle='#cfd6e0'; ctx.stroke(); return; }
  if(gr===2){ ctx.beginPath(); ctx.arc(0,3,12,0,6.28); outlineFill('#dfe6ee',2.4); ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,3); ctx.lineTo(0,-5); ctx.moveTo(0,3); ctx.lineTo(6,5); ctx.stroke(); ctx.beginPath(); ctx.arc(0,-11,3,0,6.28); outlineFill('#cfd6e0',1.6); return; }
  if(gr===3){ rr(-10,-10,20,22,5); outlineFill('#9a6a3a',2.4); ctx.fillStyle='#ffd24a'; ctx.fillRect(-10,-2,20,4); ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,-10); ctx.quadraticCurveTo(4,-16,8,-15); ctx.stroke(); return; }
  starPath(0,1,13,0); outlineFill(gr===4?'#ffd24a':'#d8a060',2.4); ctx.beginPath(); ctx.arc(0,1,4.5,0,6.28); outlineFill(gr===4?'#fff4c8':'#f0c890',1.4); }

/* ---- 설명 줄 ---- */
function gStLines(it){ const L=[]; if(it.s==='gun'){ const g0=GUNS[it.k]||(SPG[it.k]&&SPG[it.k].g)||GUNS.revolver, g=gGunApplyRaw(g0,it); L.push('피해 '+(+g.dmg.toFixed(1))+' · 탄창 '+g.mag+' · 연사 '+(+g.rate.toFixed(2))); }
  for(const q in it.st){ const N=G_STN[q]; if(!N) continue; L.push(N[0]+(N[0].endsWith('-')?'':' +')+it.st[q]+N[1]); }
  if(it.ud) L.push('고유: '+it.ud); return L; }
function gGunApplyRaw(g0,it){ _gGun.k=''; const g=gGunApply(g0,it); _gGun.k=''; return g; }
function gTagHtml(it){ const G=G_GR[it.g]; return '<span class="tag" style="background:'+G.c+'">'+'★'.repeat(it.g+1)+' '+G.n+'</span>'+(it.s==='gun'?'':'<span class="tag">T'+it.t+'</span>')+'<span class="tag">'+G_SN[it.s]+'</span>'; }

/* ---- 장비 · 가방 화면 (844×390 가로에서도 한 화면 · 닫기 버튼 고정) ---- */
let G_SEL=null;
function gCmp(it){ const G=save.gear, cur=G.eq[it.s]; if(!cur||cur.id===it.id) return ''; const L=[];
  if(it.s==='gun'){ const a=G_GDM[it.g]-G_GDM[cur.g]; if(a) L.push('피해 '+(a>0?'▲':'▼')+Math.round(Math.abs(a)*100)+'%'); }
  const keys=new Set(Object.keys(it.st).concat(Object.keys(cur.st))); for(const q of keys){ const N=G_STN[q]; if(!N) continue; const d=(it.st[q]||0)-(cur.st[q]||0); if(d) L.push(N[0].replace(' -','')+' '+(d>0?'▲':'▼')+Math.abs(d)); }
  return L.length?'<div class="mini" style="margin-top:2px">지금 낀 것과 비교: '+L.join(' · ')+'</div>':''; }
function gDetail(it,eq){ if(!it) return '<div class="mini" style="padding:6px">칸이나 가방의 장비를 누르면 자세히 보여요</div>';
  const lvOk=jLv()>=gReq(it);
  let b=eq?(it.s==='gun'?'<span class="mini">총 칸은 비울 수 없어요</span>':'<button class="big sm" id="gUn" style="margin:0;padding:6px 10px;width:auto">빼기</button>')
    :('<button class="big'+(lvOk?'':' dis')+'" id="gEq" style="margin:0;padding:6px 12px;width:auto;font-size:15px">'+(lvOk?'장착':'Lv'+gReq(it)+' 필요')+'</button>');
  return '<div style="display:flex;gap:8px;align-items:center;padding:4px 2px"><img src="'+gIcon(it)+'" style="width:46px;height:46px"><div style="flex:1;text-align:left;min-width:0"><b style="font-size:14.5px">'+it.n+'</b><div>'+gTagHtml(it)+'<span class="tag">착용 Lv'+gReq(it)+'</span></div>'+
    '<div class="mini" style="opacity:.95">'+gStLines(it).join(' · ')+'</div>'+(eq?'':gCmp(it))+'</div><div>'+b+'</div></div>'; }
function gStatLine(){ const s=gStats(), L=[]; for(const q of['hp','blk','crit','mv','rcd','bcd','bdm','luck']){ if(s[q]) L.push(G_STN[q][0]+(G_STN[q][0].endsWith('-')?'':' +')+s[q]+G_STN[q][1]); } return L.length?L.join(' · '):'아직 장비 능력이 없어요'; }

/* ---- 총 퀵 슬롯 3칸 (대전에서는 안 써요) ---- */
const QS_CD=0.4;
let _qsCd=0, _qsFlash=null, G_QSTAP=null, _qsIm={};
function gQsTick(dt){ if(dt>0) _qsCd=Math.max(0,_qsCd-dt); }
function gQsGun(id){ const G=save&&save.gear; if(!G||id==null) return null; if(G.eq.gun&&G.eq.gun.id===id) return G.eq.gun; const b=(G.bag||[]).find(q=>q.id===id&&q.s==='gun'); if(b) return b; return (G.qsHold||[]).find(q=>q.id===id)||null; }
function gQsFix(g){ const G=g||(save&&save.gear); if(!G) return [null,null,null];
  const migr=!Array.isArray(G.qs)||G.qs.length!==3;
  if(migr){ G.qs=[null,null,null]; if(G.eq&&G.eq.gun) G.qs[0]=G.eq.gun.id; if(window.__gLog) window.__gLog.push(['qsMigr',G.qs[0]]); }
  if(!G.qsAmmo||typeof G.qsAmmo!=='object') G.qsAmmo={}; if(!Array.isArray(G.qsHold)) G.qsHold=[];
  const seen=new Set(); for(let i=0;i<3;i++){ const it=gQsGun(G.qs[i]); if(it&&!seen.has(it.id)){ G.qs[i]=it.id; seen.add(it.id); } else G.qs[i]=null; }
  const eq=G.eq&&G.eq.gun; if(eq&&!G.qs.includes(eq.id)){ const e=G.qs.indexOf(null); G.qs[e>=0?e:0]=eq.id; }
  G.qsOn=(eq&&G.qs.indexOf(eq.id)>=0)?G.qs.indexOf(eq.id):(G.qsOn|0)%3;
  return G.qs; }
function gQsOnEquip(it){ const G=save.gear; if(!it||it.s!=='gun') return; gQsFix(G);
  const i=G.qs.indexOf(it.id); if(i>=0){ G.qsOn=i; return; }
  const e=G.qs.indexOf(null); const a=(e>=0)?e:((G.qsOn|0)%3); G.qs[a]=it.id; G.qsOn=a; }
function gQsDrop(id){ const G=save.gear; if(!G||!G.qs) return; for(let i=0;i<3;i++) if(G.qs[i]===id) G.qs[i]=null; gQsFix(G); }
function gQsSet(i,id){ const G=gInit(); i=i|0; if(i<0||i>2) return 'bad'; const it=gQsGun(id); if(!it) return 'none';
  const from=G.qs.indexOf(it.id); if(from===i) return 'ok';
  if(from>=0){ const tmp=G.qs[i]; G.qs[i]=it.id; G.qs[from]=tmp; } else G.qs[i]=it.id;
  if(G.eq.gun&&G.eq.gun.id===it.id) G.qsOn=i; gQsFix(G); persist(); if(window.__gLog) window.__gLog.push(['qsSet',i,it.id]); return 'ok'; }
function gQsClear(i){ const G=gInit(); i=i|0; if(i<0||i>2||G.qs[i]==null) return 'none';
  const eq=G.eq.gun, cur=G.qs[i];
  if(eq&&eq.id===cur){ const other=[0,1,2].find(k=>k!==i&&gQsGun(G.qs[k])&&jLv()>=gReq(gQsGun(G.qs[k]))); if(other==null) return 'eq'; G.qs[i]=null; gQsWear(gQsGun(G.qs[other])); persist(); return 'ok'; }
  G.qs[i]=null; persist(); if(window.__gLog) window.__gLog.push(['qsClr',i]); return 'ok'; }
function gQsSwap(a,b){ const G=gInit(); a=a|0; b=b|0; if(a===b||a<0||b<0||a>2||b>2) return 'bad'; const t=G.qs[a]; G.qs[a]=G.qs[b]; G.qs[b]=t; if(G.eq.gun){ const i=G.qs.indexOf(G.eq.gun.id); if(i>=0) G.qsOn=i; } persist(); if(window.__gLog) window.__gLog.push(['qsSwap',a,b]); return 'ok'; }
function gQsList(){ gQsFix(); const G=save.gear; return G.qs.map((id,i)=>({i,it:gQsGun(id),on:G.eq.gun&&id===G.eq.gun.id})); }
function gQsShow(){ return !!(save&&save.gear&&((SC==='boss'&&TB&&!TB.over&&TB.h.hp>0)||(SC==='wild'&&WD&&!WD.dead)||(SC==='battle'&&B&&!VS&&!(B.vs)&&jOn()))); }
function gQsPos(){ return {x:34,y:100,r:21}; } // 왼쪽 위 나무 HUD 아래 (시안)
function gQsHit(x,y){ if(!gQsShow()) return false; const p=gQsPos(); return Math.hypot(x-p.x,y-p.y)<=p.r+8; }
function gQsAmmoOf(h){ return h&&((TB&&h===TB.h)||h===((WD&&WD.h)||null)||h===((B&&B.hero)||null)); }
function gQsWear(it){ const G=gInit(); if(!it||it.s!=='gun') return 'none'; if(G.eq.gun&&G.eq.gun.id===it.id){ gQsOnEquip(it); return 'same'; } if(jLv()<gReq(it)) return 'lv';
  const h=(SC==='boss'&&TB)?TB.h:(SC==='wild'&&WD)?WD.h:(SC==='battle'&&B?B.hero:null);
  if(h&&G.eq.gun) G.qsAmmo[G.eq.gun.id]={mag:h.mag|0,reload:h.reload||0};
  const r=gEquip(it.id,true); if(r!=='ok') return r;
  const max=((SC==='wild'&&WD)||(SC==='boss'&&TB))?(wGun().g.mag||6):((typeof gunStats==='function'&&R)?gunStats().mag:6);
  const a=G.qsAmmo[it.id]; if(h){ h.mag=a?Math.max(0,Math.min(max,a.mag)):(max|0); h.reload=a?a.reload:0; } return 'ok'; }
function gQsSyncPlay(){ const it=save.gear&&save.gear.eq.gun; if(!it) return;
  if(SC==='battle'&&R&&!VS&&!(B&&B.vs)){ const cw=it.k; R.gun=stCarryBase(cw); R.carrySp=GUNS[cw]?null:cw;
    if(B&&B.hero){ if(R.carrySp&&SPG[R.carrySp]&&typeof equipSp==='function') equipSp(B.hero,R.carrySp,null,true); else if(B.hero.sp&&!R.carrySp) B.hero.sp=null; } } }
function gQsCycle(){ if(!gQsShow()||(ov&&ov.classList.contains('show'))) return 'no';
  gQsFix(); const G=save.gear, filled=[]; for(let i=0;i<3;i++){ const it=gQsGun(G.qs[i]); if(it&&jLv()>=gReq(it)) filled.push({i,it}); }
  if(filled.length<=1){ jToast(filled.length?'바꿀 총이 더 없어요 · 가방에서 퀵 슬롯에 등록해요':'가방에서 총을 퀵 슬롯에 등록해요'); sfx.dry&&sfx.dry(); return 'one'; }
  if(_qsCd>0) return 'cd';
  const cur=G.eq.gun?filled.findIndex(q=>q.it.id===G.eq.gun.id):-1, nxt=filled[(cur+1)%filled.length];
  const r=gQsWear(nxt.it); if(r!=='ok'&&r!=='same') return r;
  _qsCd=QS_CD; _qsFlash={t:gT,n:nxt.it.n,g:nxt.it.g,k:nxt.it.k}; jToast(nxt.it.n); sfx.click();
  if(window.__gLog) window.__gLog.push(['qsCycle',nxt.i,nxt.it.k,nxt.it.g]); if(window.__wLog) window.__wLog.push(['qsCycle',nxt.i,nxt.it.n]); return 'ok'; }
function gQsPick(i){ gQsFix(); const it=gQsGun((save.gear.qs||[])[i]); if(!it) return 'none'; if(_qsCd>0) return 'cd'; const r=gQsWear(it); if(r==='ok'){ _qsCd=QS_CD; _qsFlash={t:gT,n:it.n,g:it.g,k:it.k}; jToast(it.n); sfx.click(); } return r; }
function gQsDraw(){ if(!gQsShow()) return; const p=gQsPos(), G=save.gear; if(!G) return; const it=G.eq&&G.eq.gun, col=it?G_GR[it.g].c:'#b9bec5', cd=_qsCd/QS_CD;
  ctx.save(); ctx.translate(p.x,p.y);
  softShadow(ctx,0,p.r*0.85,p.r*1.05,p.r*0.35,0.28);
  ctx.beginPath(); ctx.arc(0,0,p.r,0,6.28); const gg=ctx.createRadialGradient(-p.r*0.3,-p.r*0.4,2,0,0,p.r*1.1); gg.addColorStop(0,'#fffbe8'); gg.addColorStop(1,'#f3e2b8'); ctx.fillStyle=gg; ctx.fill(); ctx.lineWidth=3.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.beginPath(); ctx.arc(0,0,p.r-2,0,6.28); ctx.lineWidth=2.2; ctx.strokeStyle=col; ctx.stroke();
  const src=it?gIcon(it,48):null; let im=src&&_qsIm[src]; if(src&&!im){ im=new Image(); im.ok=false; im.onload=()=>{im.ok=true;}; im.src=src; _qsIm[src]=im; }
  if(im&&im.ok){ ctx.drawImage(im,-13,-15,26,26); } else { ctx.fillStyle=INK; ctx.strokeStyle=INK; ctx.lineWidth=2; rr(-10,-6,14,8,2); ctx.fill(); ctx.fill(); ctx.beginPath(); ctx.moveTo(4,-2); ctx.lineTo(12,-2); ctx.lineTo(12,2); ctx.lineTo(4,2); ctx.fill(); }
  if(cd>0){ ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,p.r-2,-1.57,-1.57+6.28*cd); ctx.closePath(); ctx.fillStyle='rgba(60,40,40,.4)'; ctx.fill(); }
  ctx.restore();
  const filled=G.qs||[null,null,null]; const on=G.qsOn|0;
  for(let i=0;i<3;i++){ const x=p.x+(i-1)*10, y=p.y+p.r+8; ctx.beginPath(); ctx.arc(x,y,3.2,0,6.28);
    ctx.fillStyle=filled[i]==null?'rgba(255,247,208,.25)':(i===on?(G_GR[(gQsGun(filled[i])||{g:0}).g].c):'#fff7d0'); ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle=INK; ctx.stroke();
    T(String(i+1),x,y+9,8,'#fff7d0','center',2); }
  if(_qsFlash&&gT-_qsFlash.t<1.1){ const a=1-Math.max(0,(gT-_qsFlash.t-0.55)/0.55); ctx.save(); ctx.globalAlpha=Math.max(0,a); T(_qsFlash.n,p.x+p.r+8,p.y,12,'#fff7d0','left',3.4); ctx.restore(); }
  else _qsFlash=null; }

function gBagQsHtml(){ gQsFix(); const G=save.gear;
  let h='<div id="gQsRow" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">';
  h+='<b style="font-size:12px;white-space:nowrap">퀵 슬롯</b>';
  for(let i=0;i<3;i++){ const it=gQsGun(G.qs[i]), on=!!(G.eq.gun&&it&&it.id===G.eq.gun.id), pick=G_QSTAP===i;
    h+='<button type="button" data-qs="'+i+'" class="cd'+(on||pick?' on':'')+'" style="width:52px;height:52px;padding:2px;flex:0 0 auto;flex-direction:column;gap:0;box-shadow:0 3px 0 #3b2a2a"><img src="'+(it?gIcon(it,40):gEmptyIc('gun'))+'" style="width:32px;height:32px"><small style="font-size:10px">'+(i+1)+(on?' · 착용':'')+'</small></button>'; }
  h+='<span class="mini" style="flex:1;min-width:110px;text-align:left;opacity:.9">고른 총을 칸에 등록 · 같은 칸을 다시 누르면 해제 · 다른 칸을 누르면 순서를 바꿔요</span></div>';
  return h; }
function gBagQsTap(i){ const G=save.gear, cur=gQsGun(G.qs[i]);
  const selIt=G_SEL&&String(G_SEL).startsWith('e:')?G.eq[String(G_SEL).slice(2)]:G.bag.find(q=>q.id===G_SEL);
  if(selIt&&selIt.s==='gun'){ if(cur&&cur.id===selIt.id){ const r=gQsClear(i); if(r==='eq') jToast('지금 든 총은 해제할 수 없어요 · 다른 총을 먼저 들어요'); } else gQsSet(i,selIt.id); G_QSTAP=null; gBagOv(G_SEL); return; }
  if(G_QSTAP!=null&&G_QSTAP!==i){ gQsSwap(G_QSTAP,i); G_QSTAP=null; gBagOv(); return; }
  if(cur){ G_QSTAP=i; gBagOv(G.eq.gun&&cur.id===G.eq.gun.id?'e:gun':cur.id); return; }
  if(G.eq.gun){ gQsSet(i,G.eq.gun.id); gBagOv('e:gun'); } }
function gBagOv(sel){ const G=gInit(); if(sel!==undefined) G_SEL=sel; const D=WD;
  const selIt=G_SEL&&String(G_SEL).startsWith('e:')?G.eq[String(G_SEL).slice(2)]:G.bag.find(q=>q.id===G_SEL);
  const isEq=!!(G_SEL&&String(G_SEL).startsWith('e:'));
  let L='<div style="flex:0 0 228px;display:flex;flex-direction:column;gap:3px;overflow:auto">';
  for(const s of G_SLOTS){ const it=s==='gun'?gEqGun():G.eq[s], on=G_SEL==='e:'+s;
    L+='<button class="cd'+(on?' on':'')+'" data-ge="'+s+'" style="padding:3px 8px;gap:6px;border-width:3px;box-shadow:0 3px 0 #3b2a2a;flex:0 0 auto"><img src="'+(it?gIcon(it,40):gEmptyIc(s))+'" style="width:30px;height:30px"><div style="min-width:0"><small style="font-size:10.5px;opacity:.75">'+G_SN[s]+'</small><b style="font-size:12.5px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(it?it.n:'비어 있음')+'</b>'+(it?'<small style="font-size:10px;color:#3b2a2a">'+'★'.repeat(it.g+1)+' '+G_GR[it.g].n+'</small>':'')+'</div></button>'; }
  L+='</div>';
  const max=gBagMax(); let R='<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px"><div class="mini" style="text-align:left;opacity:1"><b>가방 '+G.bag.length+'/'+max+'</b> · 재료: '+G_MAT.map((n,i)=>n+' '+(G.mat[i]|0)).join(' · ')+'</div>';
  R+=gBagQsHtml(); R+='<div id="gGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(46px,1fr));gap:4px">';
  for(let i=0;i<max;i++){ const it=G.bag[i]; if(it) R+='<button data-gb="'+it.id+'" style="padding:0;border:3px solid '+(G_SEL===it.id?'#3b2a2a':'transparent')+';border-radius:12px;background:none;cursor:pointer;aspect-ratio:1"><img src="'+gIcon(it,48)+'" style="width:100%;display:block"></button>'; else R+='<div style="border:2px dashed rgba(59,42,42,.25);border-radius:10px;aspect-ratio:1"></div>'; }
  R+='</div><div class="paper" style="border:3px solid #3b2a2a;border-radius:12px;background:#fff8e0">'+gDetail(selIt,isEq)+'</div>';
  R+='<div class="mini" style="text-align:left;opacity:.9">내 능력: '+gStatLine()+'</div></div>';
  const cave=D&&cvF(D.map), whOk=G.wh>0&&SC==='wild'&&D&&!D.dead;
  const html='<div class="board paper" id="gBag" style="max-width:820px"><div class="plank wood">장비 · 가방 · Lv'+jLv()+' · $'+Math.floor(save.bank)+'</div><div class="boardIn" style="display:flex;gap:8px;align-items:flex-start">'+L+R+'</div>'+
    '<div class="row boardFoot"><button class="big sm'+(whOk?'':' dis')+'" id="gWh" style="flex:1.2;margin:0;padding:7px;font-size:13.5px">귀환 호루라기 '+G.wh+'개'+(whOk?(cave?' · 불기':' · 불기'):'')+'</button><button class="big sm" id="gAuto" style="flex:1;margin:0;padding:7px;font-size:13.5px">일반 자동 판매: '+(G.auto?'켜짐':'꺼짐')+'</button><button class="big" id="bClose" style="flex:1;margin:0;padding:7px">닫기</button></div></div>';
  showOv(html,'center');
  ov.querySelectorAll('[data-ge]').forEach(el=>el.onclick=()=>{ sfx.click(); G_QSTAP=null; gBagOv('e:'+el.dataset.ge); });
  ov.querySelectorAll('[data-gb]').forEach(el=>el.onclick=()=>{ sfx.click(); G_QSTAP=null; gBagOv(+el.dataset.gb); });
  ov.querySelectorAll('[data-qs]').forEach(el=>el.onclick=()=>{ sfx.click(); gBagQsTap(+el.dataset.qs); });
  const eqB=$('gEq'); if(eqB) eqB.onclick=()=>{ const r=gEquip(selIt.id); if(r==='ok'){ sfx.coin(); jToast(selIt.n+' 장착!'); gBagOv('e:'+selIt.s); } else { sfx.dry&&sfx.dry(); if(r==='lv') jToast('Lv'+gReq(selIt)+'이 되면 낄 수 있어요'); } };
  const unB=$('gUn'); if(unB) unB.onclick=()=>{ const r=gUnequip(selIt.s); if(r==='ok'){ sfx.click(); gBagOv(selIt.id); } else { sfx.dry&&sfx.dry(); if(r==='full') jToast('가방이 가득 찼어요'); } };
  $('gWh').onclick=()=>{ if(!whOk){ sfx.dry&&sfx.dry(); return; } sfx.click(); hideOv(); gWhistle(); };
  $('gAuto').onclick=()=>{ G.auto=!G.auto; persist(); sfx.click(); gBagOv(); };
  $('bClose').onclick=()=>{ sfx.click(); hideOv(); };
  if(window.__gLog) window.__gLog.push(['bag']); }
function gEmptyIc(s){ const k='empty'+s; if(_gic[k]) return _gic[k]; const [c,x]=mkCanvas(40,40,2); withCtx(x,()=>{ rr(3,3,34,34,8); ctx.fillStyle='rgba(255,250,234,.6)'; ctx.fill(); ctx.setLineDash([4,3]); ctx.lineWidth=2; ctx.strokeStyle='rgba(59,42,42,.5)'; ctx.stroke(); ctx.setLineDash([]); T(G_SN[s].slice(0,1),20,21,14,'rgba(59,42,42,.55)','center',0); }); return (_gic[k]=c.toDataURL()); }
function gOpenBag(){ if(SC!=='wild'||!WD||WD.dead||wOvShown()) return; ctReset(); gBagOv(null); }
// 귀환 호루라기: 3초 동안 움직이거나 맞지 않으면 마지막 모닥불로
function gWhistle(){ const G=gInit(); if(!WD||G.wh<=0||WD.dead) return false; WD.whis={t:0,hp:WD.h.hp}; sfx.zone(); jToast('호루라기를 불어요… 3초 동안 가만히!'); if(window.__wLog) window.__wLog.push(['whistle']); return true; }
function gWhistleStep(dt,moving){ const D=WD, q=D.whis; if(!q) return;
  if(moving||D.h.hp<q.hp||D.h.roll>0){ D.whis=null; jToast('움직여서 호루라기가 멈췄어요'); return; }
  q.t+=dt; if(q.t<3) return; D.whis=null; const G=save.gear; G.wh--; const w=save.w, c=w.camp&&w.camp.map==='wild'?w.camp:{map:'wild',x:W_TOWN.x+140,y:W_TOWN.y+30};
  if(cvF(D.map)) cvLeaveFloor(); w.map='wild'; w.x=c.x; w.y=c.y; w.hp=wMaxHp(); wNear0=null; persist(); sfx.win(); if(window.__wLog) window.__wLog.push(['whistled']); toWild({banner:'모닥불로 돌아왔어요',sub:'귀환 호루라기 · 체력이 가득 찼어요'}); }

/* ---- 떠돌이 상점 마차 · 사기와 팔기 (영웅 · 전설은 팔지 않아요) ---- */
const W_SHOP_T=[1,2,4,3];
function gShopKey(i){ const d=new Date(); return i+':'+wCaughtN()+':'+d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate(); }
function gShopStock(i){ const G=gInit(), key=gShopKey(i); let S=G.shop[i];
  if(!S||S.key!==key){ const t=W_SHOP_T[i]||1, rnd=seeded(1000+i*37+wCaughtN()*101+new Date().getDate()); const uid0=G.uid;
    const L=[gMk('gun',0,t,GUN_ORDER[Math.floor(rnd()*GUN_ORDER.length)],rnd),gMk('hat',0,t,null,rnd),gMk('cloth',0,t,null,rnd),gMk('shoe',0,t,null,rnd)];
    const sl=['gun','hat','cloth','shoe'][Math.floor(rnd()*4)]; const hi=gMk(sl,1,t,sl==='gun'?GUN_ORDER[Math.floor(rnd()*GUN_ORDER.length)]:null,rnd); hi.today=1; L.push(hi);
    if(i===3) joShopNames(L);
    for(const it of L) it.keep=1; S=G.shop[i]={key,items:L,sold:{}}; persist(); }
  return S; }
let G_SHOPTAB='buy', G_SELLSEL=null;
function gShopOv(tab){ if(tab) G_SHOPTAB=tab; const s=save.story, h=WD.h, lan=s.ev&&s.ev.lantern, gOn=wGateOn(), w=save.w, G=gInit(), si=+String(WD.near||'shop0').replace(/\D/g,'')||0, S=gShopStock(si), C=cvInit();
  const JOS=WD.map==='jo'; let rum=''; if(!JOS&&!C.rum){ C.rum=1; persist(); rum='<div class="mini" style="opacity:1;margin:0 0 4px"><b>마차 주인:</b> 「모래 황야 북쪽, 선인장 언덕에서 밤마다 박쥐 떼가 날아오른대. 옛 광차 레일도 그쪽으로 끊겨 있고…」 <i>작은 지도에 물음표가 생겼어요</i></div>'; if(window.__wLog) window.__wLog.push(['rumor','shop']); }
  const cons=JOS?joShopCons(G,h):[
    {id:'herb',ic:'herb',n:'치유 약초',d:'체력을 가득 채워요',c:25,ok:h.hp<h.maxHp,no:h.hp>=h.maxHp?'이미 튼튼해요':''},
    {id:'whistle',ic:'star',wh:1,n:'귀환 호루라기',d:'3초 동안 가만히 있으면 마지막 모닥불로 · 지금 '+G.wh+'개',c:G_WH,ok:G.wh<9,no:G.wh>=9?'가득 가졌어요':''},
    {id:'rumor',ic:'star',n:'소문 지도',d:gOn?'차원의 문이 있는 쪽을 작은 지도에 표시해요':'수배범 '+W_GATE_NEED+'명을 잡으면 이상한 소문이 돌아요',c:60,ok:gOn&&!w.gate.hint&&!w.gate.found,no:!gOn?'아직 소문 없음':(w.gate.hint||w.gate.found?'이미 알아요':'')},
    {id:'lantern',img:1,n:'광산 랜턴',d:'다른 동굴 입구에 들어갈 수 있어요',c:80,ok:!lan,no:lan?'이미 있어요':''}];
  const tabs='<div class="row" style="margin:0 0 6px"><button class="big sm" id="gTabB" style="margin:0;padding:6px;font-size:14px;'+(G_SHOPTAB==='buy'?'background:#8fe3a8':'')+'">물건 사기</button><button class="big sm" id="gTabS" style="margin:0;padding:6px;font-size:14px;'+(G_SHOPTAB==='sell'?'background:#8fe3a8':'')+'">가방 팔기 ('+G.bag.length+')</button></div>';
  let body='';
  if(G_SHOPTAB==='buy'){ body+='<div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px">';
    for(const it of cons){ const can=it.ok&&save.bank>=it.c; body+='<button class="cd'+(can?'':' no')+'" data-ws="'+it.id+'" style="padding:6px 8px;flex-direction:row;text-align:left"><img src="'+(it.img?caveImg():(it.wh?gWhIc():iconFor(it.ic)))+'" style="width:40px;height:40px"><div><b style="font-size:14px">'+it.n+' · $'+it.c+'</b><span style="font-size:11.5px">'+it.d+(it.no?' · '+it.no:'')+'</span></div></button>'; }
    S.items.forEach((it,k)=>{ const sold=!!S.sold[k], p=gBuyP(it), can=!sold&&save.bank>=p&&!gBagFull();
      body+='<button class="cd'+(can?'':' no')+'" data-wg="'+k+'" style="padding:6px 8px;flex-direction:row;text-align:left"><img src="'+gIcon(it,48)+'" style="width:40px;height:40px"><div style="min-width:0"><b style="font-size:13.5px">'+(it.today?'오늘의 고급 · ':'')+it.n+' · $'+p+'</b><span style="font-size:11px">'+gTagHtml(it)+'</span><span style="font-size:11px">'+gStLines(it).join(' · ')+' · 착용 Lv'+gReq(it)+(sold?' · 팔렸어요':(gBagFull()?' · 가방 가득':''))+'</span></div></button>'; });
    body+='</div>'; }
  else { if(!G.bag.length) body+='<p class="mini" style="text-align:center">가방이 비어 있어요</p>';
    const sel=G.bag.find(q=>q.id===G_SELLSEL);
    if(sel) body+='<div class="row" style="margin:0 0 6px;align-items:center"><div style="flex:2;text-align:left;font-size:13.5px"><b>'+sel.n+'</b> 팔까요? <b>+$'+gSellP(sel)+'</b></div><button class="big" id="gSellOk" style="flex:1;margin:0;padding:6px">팔기</button><button class="big sm" id="gSellNo" style="flex:1;margin:0;padding:6px">취소</button></div>';
    body+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:6px">';
    for(const it of G.bag) body+='<button class="cd'+(G_SELLSEL===it.id?' on':'')+'" data-gs="'+it.id+'" style="padding:5px 8px"><img src="'+gIcon(it,48)+'" style="width:36px;height:36px"><div style="min-width:0"><b style="font-size:13px">'+it.n+'</b><span style="font-size:11px">'+'★'.repeat(it.g+1)+' '+G_GR[it.g].n+' · $'+gSellP(it)+'</span></div></button>';
    body+='</div>'; }
  showOv('<div class="board paper" id="gShop" style="max-width:820px"><div class="plank wood">'+(JOS?'도깨비 고을 장터 · 방물장수':'떠돌이 상점 마차')+' · T'+(W_SHOP_T[si]||1)+' · 금고 $'+Math.floor(save.bank)+'</div><div class="boardIn">'+rum+tabs+body+'</div><button class="big" id="bClose">떠나기</button></div>','center');
  $('gTabB').onclick=()=>{ sfx.click(); gShopOv('buy'); }; $('gTabS').onclick=()=>{ sfx.click(); G_SELLSEL=null; gShopOv('sell'); };
  ov.querySelectorAll('[data-ws]').forEach(el=>el.onclick=()=>{ const it=cons.find(q=>q.id===el.dataset.ws); if(!it||!it.ok||save.bank<it.c){ sfx.dry&&sfx.dry(); return; }
    save.bank-=it.c; sfx.coin(); if(it.id==='herb') h.hp=h.maxHp; else if(it.id==='rumor') w.gate.hint=1; else if(it.id==='lantern') s.ev.lantern=true; else if(it.id==='whistle') G.wh++;
    if(window.__wLog) window.__wLog.push(['buy',it.id]); wStash(); persist(); gShopOv(); });
  ov.querySelectorAll('[data-wg]').forEach(el=>el.onclick=()=>{ const k=+el.dataset.wg, it=S.items[k]; if(!it||S.sold[k]){ sfx.dry&&sfx.dry(); return; } const p=gBuyP(it); if(save.bank<p||gBagFull()){ sfx.dry&&sfx.dry(); if(gBagFull()) jToast('가방이 가득 찼어요'); return; }
    save.bank-=p; S.sold[k]=1; const c=Object.assign({},it,{id:G.uid++}); c.keep=1; delete c.today; gTake(c,true); sfx.coin(); jToast(c.n+' 샀어요! 가방에서 장착해요'); if(window.__wLog) window.__wLog.push(['buyGear',c.s,c.g,p]); persist(); gShopOv(); });
  ov.querySelectorAll('[data-gs]').forEach(el=>el.onclick=()=>{ sfx.click(); G_SELLSEL=+el.dataset.gs; gShopOv('sell'); });
  const ok=$('gSellOk'); if(ok) ok.onclick=()=>{ const p=gSell(G_SELLSEL); G_SELLSEL=null; jToast('팔았어요 +$'+p); gShopOv('sell'); };
  const no=$('gSellNo'); if(no) no.onclick=()=>{ sfx.click(); G_SELLSEL=null; gShopOv('sell'); };
  $('bClose').onclick=()=>{ sfx.click(); G_SELLSEL=null; hideOv(); }; }
let _gWhIc=null; function gWhIc(){ if(_gWhIc) return _gWhIc; const [c,x]=mkCanvas(48,48,2); withCtx(x,()=>{ ctx.save(); ctx.translate(24,26); ctx.rotate(-0.4); rr(-16,-6,28,12,6); outlineFill('#dfe6ee',2.4); ctx.beginPath(); ctx.arc(10,0,9,0,6.28); outlineFill('#cfd6e0',2.4); ctx.beginPath(); ctx.arc(10,0,3,0,6.28); ctx.fillStyle=INK; ctx.fill(); ctx.strokeStyle='#8a5a38'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(-16,0); ctx.quadraticCurveTo(-24,12,-12,16); ctx.stroke(); ctx.restore();
  for(const [dx,dy] of[[-14,-14],[-6,-18]]){ ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(24+dx,24+dy,4,-0.8,0.8); ctx.stroke(); } }); return (_gWhIc=c.toDataURL()); }
