
/* =================== v16: 넓은 황야 (자유 이동) + 차원 1곳 · 별나라 ===================
   길 지도(v15) 대신, 화면보다 훨씬 큰 황야를 판초가 자유롭게 돌아다녀요.
   · 떠돌이 무법자 무리와 실시간 싸움 (총은 가까운 적 자동 · 구르기 · 폭탄)
   · 수배범 은신처: 지금 목표 하나만 보여요 → 생포하면 CAUGHT 도장 + 다음 은신처가 드러나요
   · 상점 마차 · 모닥불 · 보물 · 동굴 입구(예전 동굴 재사용)
   · 지역 경계는 장 레벨이 될 때까지 보안관 로프로 막혀요 (협곡 Lv4 · 광산 Lv7 · 전설 Lv11)
   · 숨은 차원의 문 (수배범 3명을 잡으면 생기고, 광산 북쪽 오솔길로 갈 수 있어요) → 별나라
   · 별나라: 보라빛 땅 · 외계 꼬마들 · 두목 「은하 무법자 코메트」 · 새 무기 · 돌아가는 문
   window.__jMap = 예전(v15) 길 지도 장면 그대로 — 예전 테스트용 */
const WL_V=1;
const WMAPS={wild:{w:4200,h:2400,name:'넓은 황야'},star:{w:2600,h:1800,name:'별나라'},jo:{w:2600,h:1800,name:'도깨비 고을'},cv1:{w:1800,h:1200,name:'선인장 동굴 1층'},cv2:{w:2000,h:1300,name:'선인장 동굴 2층'},cv3:{w:1600,h:1200,name:'선인장 동굴 3층'}};
const W_TOWN={x:250,y:1200};
const W_HIDE=[[900,700],[1150,1650],[620,1950],[1800,520],[2300,1300],[2000,2020],[3150,380],[3600,820],[3300,1060],[3000,1560],[3480,1760],[3900,1460],[3220,2120],[3720,2160],[4020,1960]];
const W_SIDE={s0:[520,600],s1:[1000,280],s2:[1380,2160],s3:[2460,340],s4:[1720,1520],s5:[2560,2220],s6:[2960,820],s8:[3880,2280]};
const W_SHOP=[[1320,1180],[2640,920],[3620,1320]];
const W_CAMP=[[700,1320],[2200,1720],[3380,1320]];
const W_GATE={x:3880,y:180}, W_GATE_NEED=3, W_GATE_SEE=230;
const W_BX1=1500, W_BX2=2800, W_BY=1250, W_COR_Y=280; // 지역 경계 · 광산 북쪽 오솔길(문만 통함)
const S_ARR={x:340,y:900}, S_BACK={x:180,y:900}, S_BOSS={x:2180,y:760}, S_CAMP={x:1150,y:1350};
const S_WEPS=['crystal','orb','beam','goo','hole','ufo'];
const WILD_GROUPS=[[650,900,2],[1000,1400,3],[1250,450,3],[450,1750,2],[1750,900,3],[2100,420,3],[2450,1650,4],[1850,1850,3],[2950,560,4],[3500,520,4],[3400,880,3],[3100,1820,4],[3700,1900,4],[4000,1650,4],[3300,1450,3]];
const STAR_GROUPS=[[800,500,3],[900,1400,3],[1500,900,4],[1700,380,3],[1800,1500,4],[2400,1400,3]];
const W_RN=['모래 황야','붉은 협곡','광산 언덕','전설의 땅','별나라'];
const W_GC=[['#e6cf92','#e2ca8b'],['#eebf8c','#eab784'],['#d2c2a8','#cdbca2'],['#f5e19c','#f2dc94'],['#5b4a8c','#59488a'],['#2a2026','#2a2026'],['#b9b585','#a9a476']];
const W_EC=['#9fd0ff','#ffb36b','#8f7fd0','#e0b040','#7ff0c8','#ffffff','#9fd0ff'];
function wOn(){ return jOn()&&!window.__jMap; }
function wRegAt(map,x,y){ if(map==='town'||map==='rdd'||map==='rdf'||awMap(map)) return 0; if(map==='star') return 4; if(map==='jo') return 6; if(map&&map[0]==='c'&&map[1]==='v') return 5; if(x<W_BX1) return 0; if(x<W_BX2) return 1; return y<W_BY?2:3; }
function wCaughtN(){ return save.j?Object.keys(save.j.caught||{}).length:0; }
function wGateOn(){ return wCaughtN()>=W_GATE_NEED; }
function wCellSz(map){ return map&&map[0]==='c'&&map[1]==='v'?150:300; }
function wRegOpen(r){ return r<=0||r>=4||jChOpen(r); } // 장 레벨: 협곡 Lv4 · 광산 Lv7 · 전설 Lv11
function wGatePath(x,y){ return wGateOn()&&x>=W_BX2&&y<=W_COR_Y; } // 문이 생긴 뒤, 광산 북쪽 끝 오솔길만 열려요
function wAllowAt(x,y){ return wRegOpen(wRegAt('wild',x,y))||wGatePath(x,y)||(JO_FORCE&&Math.hypot(x-W_SIDE.s4[0],y-W_SIDE.s4[1])<300); }
function wAllowed(x,y,map){ map=map||((WD&&WD.map)||(save.w&&save.w.map)||'wild'); if(cvF(map)) return cvAllowed(cvF(map),x,y); if(map!=='wild') return true; if(!wAllowAt(x,y)) return false; const p=16; return wAllowAt(x+p,y)&&wAllowAt(x-p,y)&&wAllowAt(x,y+p)&&wAllowAt(x,y-p); }
function wSafeSpot(x,y){
  if(wAllowed(x,y,'wild')) return {x,y};
  const r=wRegAt('wild',x,y);
  if(r===2&&wGateOn()) return {x:clamp(x,W_BX2+30,WMAPS.wild.w-40),y:Math.min(W_COR_Y-40,200)};
  if(r===3&&wRegOpen(2)) return {x:clamp(x,W_BX2+30,WMAPS.wild.w-40),y:W_BY-40};
  if(r>=1&&wRegOpen(1)) return {x:W_BX1-40,y:clamp(y,80,WMAPS.wild.h-40)};
  return {x:W_TOWN.x+140,y:W_TOWN.y+30};
}
function wLockSegs(){
  const L=[], H=WMAPS.wild.h, Wd=WMAPS.wild.w;
  if(!wRegOpen(1)) L.push({x0:W_BX1,y0:24,x1:W_BX1,y1:H-20,r:1,lv:J_CH[1].lv,n:W_RN[1]});
  if(!wRegOpen(2)){
    if(wGateOn()){ L.push({x0:W_BX2,y0:W_COR_Y,x1:W_BX2,y1:W_BY,r:2,lv:J_CH[2].lv,n:W_RN[2]}); L.push({x0:W_BX2,y0:W_COR_Y,x1:Wd-16,y1:W_COR_Y,r:2,lv:J_CH[2].lv,n:W_RN[2],path:1}); }
    else L.push({x0:W_BX2,y0:24,x1:W_BX2,y1:W_BY,r:2,lv:J_CH[2].lv,n:W_RN[2]});
  }
  if(!wRegOpen(3)){ L.push({x0:W_BX2,y0:W_BY,x1:Wd-16,y1:W_BY,r:3,lv:J_CH[3].lv,n:W_RN[3]}); L.push({x0:W_BX2,y0:W_BY,x1:W_BX2,y1:H-20,r:3,lv:J_CH[3].lv,n:W_RN[3]}); }
  return L;
}
function wOpenList(){ return [0,1,2,3].filter(wRegOpen); }
function wNoteLocks(play){
  const now=wOpenList(), seen=save.w&&save.w.lockSeen;
  if(!seen){ save.w.lockSeen=now.slice(); persist(); return []; }
  const neu=now.filter(r=>seen.indexOf(r)<0);
  if(neu.length){ save.w.lockSeen=now.slice(); persist(); }
  if(play&&neu.length) wPlayUnlock(neu);
  return neu;
}
function wPlayUnlock(neu){
  if(!WD||WD.map!=='wild'||!neu.length) return;
  const r=neu[0], h=WD.h, vert=(r===1||r===2), x=vert?(r===1?W_BX1:W_BX2):clamp(h.x,W_BX2,WMAPS.wild.w-20), y=vert?clamp(h.y,40,WMAPS.wild.h-40):W_BY;
  WD.unlock={r,t:0,x,y,lv:J_CH[r].lv,n:W_RN[r],seg:wUnlockSeg(r,x,y)};
  jToast(W_RN[r]+'이 열렸어요!'); sfx.win();
  for(let i=0;i<10;i++) WD.fx.push({k:'poof',x:x+rand(-50,50),y:y+rand(-24,24),t:0});
  if(window.__wLog) window.__wLog.push(['unlock',r]);
}
function wUnlockSeg(r,x,y){
  if(r===1) return {x0:W_BX1,y0:y-220,x1:W_BX1,y1:y+220,r:1,lv:J_CH[1].lv,n:W_RN[1],fade:0};
  if(r===2) return {x0:W_BX2,y0:y-220,x1:W_BX2,y1:y+220,r:2,lv:J_CH[2].lv,n:W_RN[2],fade:0};
  return {x0:x-240,y0:W_BY,x1:x+240,y1:W_BY,r:3,lv:J_CH[3].lv,n:W_RN[3],fade:0};
}

/* ---- 저장 · v15 이어하기 ---- */
function wInitSave(){
  let w=save.w;
  if(!w||typeof w!=='object'||w.v!==WL_V){
    w={v:WL_V,map:'wild',x:W_TOWN.x+140,y:W_TOWN.y+30,hp:0,camp:{map:'wild',x:W_TOWN.x+140,y:W_TOWN.y+30},seen:{wild:{},star:{}},gate:{found:0,entered:0,hint:0},star:{boss:0,chest:0},jo:{entered:0,chest:0,clears:0,visits:0,boss:0,bchest:0,mid:0,bossN:0,talk:{},wit:0,clue:{},met:0,comp:0,gold:0,seal:0},kills:0,migr:0};
    // v15 에서 넘어오면: 잡은 은신처 · 열어 본 샛길 주변은 이미 가 본 곳으로
    const j=save.j; if(j&&(wCaughtN()>0||Object.keys(j.side||{}).length)){ w.migr=1;
      for(const i in j.caught){ const p=W_HIDE[i]; if(p) wSeeAt(w,'wild',p[0],p[1],350); }
      for(const id in j.side){ const p=W_SIDE[id]; if(p) wSeeAt(w,'wild',p[0],p[1],250); } }
    save.w=w;
  }
  w.seen=w.seen||{}; for(const m in WMAPS) w.seen[m]=w.seen[m]||{}; gInit(); cvInit(); gEqGun();
  w.gate=Object.assign({found:0,entered:0,hint:0},w.gate||{}); w.star=Object.assign({boss:0,chest:0},w.star||{}); w.jo=Object.assign({entered:0,chest:0,clears:0,visits:0,boss:0,bchest:0,mid:0,bossN:0},w.jo||{}); w.jo.talk=Object.assign({},w.jo.talk||{}); w.jo.clue=Object.assign({},w.jo.clue||{}); for(const q of ['wit','met','comp','gold','seal']) w.jo[q]=w.jo[q]|0;
  if(!WMAPS[w.map]) w.map='wild'; if((w.map==='rdd'||w.map==='rdf')&&!window._rdBoot){ const r=w.road||{}; w.map='wild'; w.x=r.rx||W_TOWN.x+140; w.y=r.ry||W_TOWN.y+30; w.road=null; } if(awMap(w.map)&&!awKeepMap(w.map)){ const wm=awWantMap(); if(wm){ w.map=wm; w.x=AW_CFG[wm].ARR.x; w.y=AW_CFG[wm].ARR.y; } else { w.map='wild'; w.x=W_TOWN.x+140; w.y=W_TOWN.y+30; } }
  if(w.map==='town'&&(!jOn()||window.__noTown)){ w.map='wild'; w.x=W_TOWN.x+140; w.y=W_TOWN.y+30; } if(w.map==='star'&&!w.gate.entered) w.map='wild'; if(w.map==='jo'&&!w.jo.entered&&!JO_FORCE){ w.map='wild'; w.x=W_SIDE.s4[0]; w.y=W_SIDE.s4[1]+100; } if(cvF(w.map)&&!save.cave.ent){ w.map='wild'; w.x=CV_ENT.x; w.y=CV_ENT.y+96; }
  if(w.map==='wild'&&!window._rdBoot){ const wm=awWantMap(); if(wm){ w.map=wm; w.x=AW_CFG[wm].ARR.x; w.y=AW_CFG[wm].ARR.y; w.camp=null; } } // 새 황야가 있는 막에서는 예전 황야로 이어지지 않아요
  w.camp=w.camp&&WMAPS[w.camp.map]?w.camp:wSpotFor(w.map);
  const M=WMAPS[w.map]; if(!(w.x>0&&w.x<M.w)) w.x=W_TOWN.x+140; if(!(w.y>0&&w.y<M.h)) w.y=W_TOWN.y+30;
  if(cvF(w.map)&&!cvAllowed(cvF(w.map),w.x,w.y)){ const p=cvSafe(cvF(w.map),w.x,w.y); w.x=Math.round(p.x); w.y=Math.round(p.y); }
  if(w.map==='wild'){
    if(!wAllowed(w.x,w.y,'wild')){ const p=wSafeSpot(w.x,w.y); w.x=p.x; w.y=p.y; w.reloc=1; }
    if(w.camp.map==='wild'&&!wAllowed(w.camp.x,w.camp.y,'wild')) w.camp={map:'wild',x:W_TOWN.x+140,y:W_TOWN.y+30};
  }
  if(!w.lockSeen) w.lockSeen=wOpenList();
  persist(); return w;
}
function wSeeAt(w,map,x,y,r){ const C=wCellSz(map), S=w.seen[map]; for(let gy=Math.floor((y-r)/C);gy<=Math.floor((y+r)/C);gy++) for(let gx=Math.floor((x-r)/C);gx<=Math.floor((x+r)/C);gx++){ if(gx<0||gy<0) continue; const cx=(gx+0.5)*C, cy=(gy+0.5)*C; if(Math.hypot(cx-x,cy-y)<r+C*0.5) S[gx+','+gy]=1; } }
function wSeen(map,x,y){ const C=wCellSz(map); return !!(save.w&&save.w.seen[map][Math.floor(x/C)+','+Math.floor(y/C)]); }

/* ---- 지형 (바위 · 선인장 · 별수정) : 200px 칸으로 나눠 가까운 것만 계산 ---- */
const W_OBS={};
function wKeep(map){
  if(map==='star') return [[S_ARR.x,S_ARR.y,200],[S_BACK.x,S_BACK.y,120],[S_BOSS.x,S_BOSS.y,320],[S_CAMP.x,S_CAMP.y,140]];
  const L=[[W_TOWN.x,W_TOWN.y,260],[W_GATE.x,W_GATE.y,160]];
  for(const p of W_HIDE) L.push([p[0],p[1],140]); for(const id in W_SIDE) L.push([W_SIDE[id][0],W_SIDE[id][1],120]);
  for(const p of W_SHOP) L.push([p[0],p[1],130]); for(const p of W_CAMP) L.push([p[0],p[1],120]); return L; }
function wObs(map){ if(W_OBS[map]) return W_OBS[map]; if(awMap(map)){ W_OBS[map]=awObs(map); awDeco(map); return W_OBS[map]; } if(map==='jo') return (W_OBS[map]=joObs()); if(map==='town') return (W_OBS[map]=townObs()); if(map==='rdd'||map==='rdf') return (W_OBS[map]=rdObs(map)); if(cvF(map)) return (W_OBS[map]={L:[],G:{}}); const M=WMAPS[map], rnd=seeded(map==='star'?77:31), L=[], C=160, keep=wKeep(map);
  for(let gy=0;gy<M.h;gy+=C) for(let gx=0;gx<M.w;gx+=C){ const a=rnd(), x=gx+20+rnd()*(C-40), y=gy+20+rnd()*(C-40), k=rnd(), r=15+rnd()*15; if(a>0.52) continue;
    if(x<70||y<70||x>M.w-70||y>M.h-70) continue; if(keep.some(p=>Math.hypot(p[0]-x,p[1]-y)<p[2])) continue;
    if(map!=='star'&&(Math.abs(x-W_BX1)<55||Math.abs(x-W_BX2)<55||(x>W_BX2&&(Math.abs(y-W_BY)<50||y<W_COR_Y+40)))) continue;
    L.push({x,y,r,k,reg:wRegAt(map,x,y)}); }
  const G={}; for(const o of L){ const key=Math.floor(o.x/200)+','+Math.floor(o.y/200); (G[key]=G[key]||[]).push(o); }
  return (W_OBS[map]={L,G}); }
function wObsNear(x,y,fn){ const O=WD.obs, bx=Math.floor(x/200), by=Math.floor(y/200); for(let j=by-1;j<=by+1;j++) for(let i=bx-1;i<=bx+1;i++){ const a=O.G[i+','+j]; if(a) for(const o of a) fn(o); } }
function wPush(e,rad,toast){ wObsNear(e.x,e.y,o=>{ const dx=e.x-o.x, dy=e.y-o.y, d=Math.hypot(dx,dy)||1, m=o.r*0.8+rad; if(d<m){ e.x=o.x+dx/d*m; e.y=o.y+dy/d*m; } });
  const M=WMAPS[WD.map]; e.x=clamp(e.x,24,M.w-24); e.y=clamp(e.y,30,M.h-24);
  if(WD.cv&&!wAllowed(e.x,e.y)){ const ox=e._ox, oy=e._oy; if(ox!=null&&wAllowed(ox,oy)){ if(wAllowed(e.x,oy)) e.y=oy; else if(wAllowed(ox,e.y)) e.x=ox; else { e.x=ox; e.y=oy; } } else { const p=cvSafe(WD.cv,e.x,e.y); e.x=p.x; e.y=p.y; } return; }
  if(WD.map==='wild'&&!wAllowed(e.x,e.y)){ const ox=e._ox, oy=e._oy, hit=wLockHitReg(e.x,e.y);
    if(ox!=null&&wAllowed(ox,oy)){ if(wAllowed(e.x,oy)) e.y=oy; else if(wAllowed(ox,e.y)) e.x=ox; else { e.x=ox; e.y=oy; } }
    else { const p=wSafeSpot(e.x,e.y); e.x=p.x; e.y=p.y; }
    if(toast&&hit){ if(window.__wLog) window.__wLog.push(['bump',hit]); if(thrW('lock',1.6)){ const c=J_CH[hit]; jToast('보안관 로프 · '+W_RN[hit]+'은 Lv'+c.lv+'에 열려요'); sfx.warn(); } } }
}
function wLockHitReg(x,y){ for(const [a,b] of[[x,y],[x+22,y],[x-22,y],[x,y+22],[x,y-22]]){ const r=wRegAt('wild',a,b); if(r>=1&&r<=3&&!wRegOpen(r)&&!wGatePath(a,b)) return r; } return 0; }

/* ---- 장면 상태 ---- */
let WD=null, wNear0=null;
const W_STAT={draw:0,n:0,step:0};
function wGun(){ const it=save.gear?gEqGun():null, c=it?it.k:((save.story&&stCarryOk(save.story.carry))?save.story.carry:'revolver'); const S=SPG[c], g0=GUNS[c]||(S&&S.g)||GUNS.revolver; return {id:c,g:gGunApply(g0,it),base:stCarryBase(c),it}; }
function wMaxHp(){ return 6+perm('hp')+(save.gear?gStats().hp:0); }
function wNew(map,x,y){ const w=save.w, mh=wMaxHp();
  const h={x,y,dx:0,dy:0,face:1,aim:0,roll:0,rollMax:0.3,rdx:1,rvx:0,rvy:0,inv:0,hurt:0,step:0,recoil:0,blink:1,rollCd:0,dynCd:0,fireCd:0,mag:0,reload:0,hp:clamp(w.hp>0?w.hp:mh,1,mh),maxHp:mh,dynR:1};
  h.mag=wGun().g.mag||6; h.look=gLook(); const cv=cvF(map);
  const groups=cv?cvGroups(cv):(map==='town'||map==='rdd'||map==='rdf'||awMap(map)||(map==='jo'&&a3Ok()))?[]:map==='jo'?JO_GROUPS.map((p,gi)=>({id:gi,x:p[0],y:p[1],n:p[2].length,t:p[2],reg:2,on:false,resp:0})):(map==='star'?STAR_GROUPS:WILD_GROUPS).map((p,gi)=>({id:gi,x:p[0],y:p[1],n:p[2],reg:wRegAt(map,p[0],p[1]),on:false,resp:0}));
  const D={map,cv,loot:[],pile:null,whis:null,shots:0,rcT:0,guts:false,h,cam:{x:0,y:0},en:[],groups,sh:[],esh:[],fx:[],coins:[],dyn:[],t:0,near:null,obs:wObs(map),boss:null,dead:false,saveT:0,seeT:0,reg:-1,banner:null,stamp:null,jRev:{},mvT:0,kills:0,gain:0};
  if(map==='star'&&!w.star.boss) D.boss={x:S_BOSS.x,y:S_BOSS.y,hx:S_BOSS.x,hy:S_BOSS.y,hp:1300,max:1300,r:44,act:false,t:0,ring:1.6,aim:1,sum:5,hit:0};
  return D; }
function toWild(o){
  o=o||{}; jInit(); a1Init(); onbInit(); const w=wInitSave(); SC='wild'; B=null; R=null; VS=null; paused=false; ctReset(); hideOv(); setTip('');
  $('mini').style.display='flex'; if($('pauseB')) $('pauseB').textContent='II';
  if(o.heal) w.hp=wMaxHp();
  const neu=wNoteLocks(false);
  if(w.reloc){ jToast('보안관이 아직 열리지 않은 길을 막아 두었어요'); w.reloc=0; persist(); }
  WD=wNew(w.map,w.x,w.y); WD.near=wNear0; WD._lv=jLv(); wCamSnap();
  if(WD.cv) cvOnEnter(WD.cv);
  setMusic(WD.cv?'mine':(w.map==='town'?'town':w.map==='jo'?'joseon':awMap(w.map)&&AW_CFG[w.map].music?AW_CFG[w.map].music:w.map==='star'?'desert':(REGIONS[Math.min(2,wRegAt('wild',w.x,w.y))].music||'desert')));
  if(neu.length) wPlayUnlock(neu);
  if(J.stampPend>=0){ const s=J.stampPend; J.stampPend=-1; WD.stamp={i:s,t:0}; const n=jIdx();
    setTimeout(()=>{ if(SC==='wild'&&WD) jToast(n<J_N?'다음 은신처가 드러났어요: '+J_LIST[n].name:'모든 수배범 생포 완료!'); },900); }
  WD.flushAt=gT+(WD.stamp?2.4:0.5);
  if(o.banner) WD.banner={s:o.banner,sub:o.sub||'',t:0}; if(o.fade) WD.fadeIn={t:0,sx:o.fade.sx,sy:o.fade.sy,txt:o.fade.txt};
  if(window.__wLog) window.__wLog.push(['enter',w.map]);
}
function wStash(){ if(!WD||!save.w) return; const w=save.w; w.map=WD.map; w.x=Math.round(WD.h.x); w.y=Math.round(WD.h.y); w.hp=WD.h.hp; persist(); }
function wCamSnap(){ const M=WMAPS[WD.map], h=WD.h, z=VIEW_SCALE; WD.cam.x=clamp(h.x-W/2/z,0,Math.max(0,M.w-W/z)); WD.cam.y=clamp(h.y-H*0.55/z,0,Math.max(0,M.h-H/z)); }

/* ---- 장소 (POI) ---- */
function wPois(){ const L=[], w=save.w; if(WD.cv) return cvPois(WD.cv); if(WD.map==='town') return townPois(); if(awMap(WD.map)) return awPois(); if(WD.map==='rdd'||WD.map==='rdf') return [];
  if(WD.map==='jo'&&a3Ok()) return a3HubPois(L); // v18-15: 3막 도깨비 고을(싸움 없는 마을)
  if(WD.map==='jo'){
    L.push({key:'jback',k:'jback',x:JO_BACK.x,y:JO_BACK.y,r:46});
    JO_CAMPS.forEach((c,i)=>L.push({key:'jcamp'+i,k:'camp',jo:1,x:c[0],y:c[1],r:56}));
    L.push({key:'jchest',k:'jchest',x:JO_CHEST.x,y:JO_CHEST.y,r:50}); L.push({key:'jyard',k:'jyard',x:JO_YARD.x-30,y:JO_YARD.y,r:0}); joPois2(L); L.push({key:'jtown',k:'jtown',x:JO_TOWN.x,y:JO_TOWN.y-206,r:0});
    return L; }
  if(WD.map==='star'){
    L.push({key:'back',k:'back',x:S_BACK.x,y:S_BACK.y,r:56});
    L.push({key:'scamp',k:'camp',x:S_CAMP.x,y:S_CAMP.y,r:56,star:1});
    if(w.star.boss&&!w.star.chest) L.push({key:'schest',k:'schest',x:S_BOSS.x,y:S_BOSS.y+40,r:50});
    return L; }
  L.push({key:'town',k:'town',x:W_TOWN.x,y:W_TOWN.y,r:80});
  W_SHOP.forEach((p,i)=>L.push({key:'shop'+i,k:'shop',x:p[0],y:p[1],r:62}));
  W_CAMP.forEach((p,i)=>L.push({key:'camp'+i,k:'camp',x:p[0],y:p[1],r:56}));
  if(save.cave&&save.cave.found) L.push({key:'cave1',k:'centr',x:CV_ENT.x,y:CV_ENT.y,r:58});
  for(const sd of J_SIDE){ const p=W_SIDE[sd.id]; if(!p||sd.id==='s1'||!(jSideOpen(sd)||(sd.id==='s4'&&joGateInfo().seen))) continue; L.push({key:sd.id,k:'side',sd,x:p[0],y:p[1],r:sd.id==='s4'?46:56}); }
  if(wGateOn()&&w.gate.found) L.push({key:'gate',k:'gate',x:W_GATE.x,y:W_GATE.y,r:64});
  if(a1Done()) joPoisWild(L); a1Pois(L);
  const idx=jIdx(); for(let i=0;i<J_N;i++){ if(i>idx||a1On()) break; L.push({key:'h'+i,k:'hide',i,x:W_HIDE[i][0],y:W_HIDE[i][1],r:62}); }
  return L; }
function wTarget(){ const w=save.w; if(WD.cv) return cvTarget(WD.cv); if(awMap(WD.map)) return awTarget(); if(WD.map==='rdd'||WD.map==='rdf') return null;
  if(WD.map==='jo'&&a3Ok()) return a3HubTarget();
  if(WD.map==='jo') return joTarget();
  if(WD.map==='town') return townTarget();
  if(WD.map==='wild'&&a1On()) return a1Target();
  if(WD.map==='star'){ if(!w.star.boss) return {x:S_BOSS.x,y:S_BOSS.y,n:'은하 무법자 코메트'}; if(!w.star.chest) return {x:S_BOSS.x,y:S_BOSS.y+40,n:'새 무기 상자'}; return {x:S_BACK.x,y:S_BACK.y,n:'황야로 가는 문'}; }
  if(w.jo.wit&&!w.jo.boss){ const jt=joCaseTarget(); if(jt) return jt; }
  const i=jIdx(); if(i<J_N) return {x:W_HIDE[i][0],y:W_HIDE[i][1],n:J_LIST[i].name,i};
  if(w.gate.found) return {x:W_GATE.x,y:W_GATE.y,n:'차원의 문'}; return null; }
function wTrigger(p){ const h=WD.h; wNear0=p.key; ctReset(); if(window.__wLog) window.__wLog.push(['poi',p.key]);
  if(p.cv) return cvTrigger(p);
  if(p.trig) return p.trig(p); // v18-15
  if(p.k==='a1') return a1Trig(p);
  if(p.k==='awgate') return awToTown();
  if(p.k==='centr') return cvEntOv();
  if(p.k==='town') return (jOn()&&!window.__noTown)?townEnter():wTownOv();
  if(p.k==='tnpc') return townTalkOv(p.i);
  if(p.k==='tgate') return townGateOv();
  if(p.k==='tboard') return townQuestOv();
  if(p.k==='shop') return gShopOv('buy');
  if(p.k==='camp') return wCampOv(p);
  if(p.k==='side'&&p.sd.id==='s4'){ wStash(); const st=joGateInfo(); if(st.open) return wJoStartTrans('in'); return wJoLockedOv(st); }
  if(p.k==='jback') return wJoStartTrans('out');
  if(p.k==='jchest') return wJoChestOv();
  if(p.k==='jwit') return joWitOv();
  if(p.k==='jclue') return joClueGet(p.i);
  if(p.k==='jshop') return gShopOv('buy');
  if(p.k==='jnpc') return joTalkOv(p.i);
  if(p.k==='jbchest') return joBossChestOv();
  if(p.k==='side'){ wStash(); return jSideOv(p.sd); }
  if(p.k==='hide'){ wStash(); return jBountyOv(p.i); }
  if(p.k==='gate') return wGateOv();
  if(p.k==='back') return wBackOv();
  if(p.k==='schest') return wChestOv();
}
function wOvShown(){ return ov.classList.contains('show'); }
function wClose(){ sfx.click(); hideOv(); }
function wTownOv(){ const h=WD.h; h.hp=h.maxHp; wStash();
  showOv('<div class="card paper" style="max-width:460px"><h2 style="margin:2px 0">'+TOWN_NAME[townLv()-1]+'</h2><p>마을 입구예요 · 체력이 가득 찼어요<br><span class="mini">마을에서 무기 · 보관함 · 건물 · 대전을 쓸 수 있어요</span></p><div class="row"><button class="big" id="wTown" style="flex:1.3;margin:0">마을로 들어가기</button><button class="big sm" id="bClose" style="flex:1;margin:0">황야에 있기</button></div></div>','center');
  $('wTown').onclick=()=>{ sfx.click(); wStash(); hideOv(); toVillage(); }; $('bClose').onclick=wClose; }
function wShopOv(){ const s=save.story, h=WD.h, lan=s.ev&&s.ev.lantern, gOn=wGateOn(), w=save.w;
  const items=[
    {id:'herb',ic:'herb',n:'치유 약초',d:'체력을 가득 채워요',c:25,ok:h.hp<h.maxHp,no:h.hp>=h.maxHp?'이미 튼튼해요':''},
    {id:'rumor',ic:'star',n:'소문 지도',d:gOn?'차원의 문이 있는 쪽을 작은 지도에 표시해요':'수배범 '+W_GATE_NEED+'명을 잡으면 이상한 소문이 돌아요',c:60,ok:gOn&&!w.gate.hint&&!w.gate.found,no:!gOn?'아직 소문 없음':(w.gate.hint||w.gate.found?'이미 알아요':'')},
    {id:'lantern',img:1,n:'광산 랜턴',d:'동굴 입구에 들어갈 수 있어요',c:80,ok:!lan,no:lan?'이미 있어요':''}];
  let html='<div class="board paper" style="max-width:600px"><div class="plank wood">떠돌이 상점 마차 · 금고 $'+Math.floor(save.bank)+'</div><div class="boardIn">';
  for(const it of items){ const can=it.ok&&save.bank>=it.c; html+='<button class="cd'+(can?'':' no')+'" data-ws="'+it.id+'"><img src="'+(it.img?caveImg():iconFor(it.ic))+'" style="width:44px;height:44px"><div><b>'+it.n+' · $'+it.c+'</b><small>'+it.d+(it.no?' · '+it.no:'')+'</small></div></button>'; }
  html+='</div><button class="big" id="bClose">떠나기</button></div>';
  showOv(html,'center');
  ov.querySelectorAll('[data-ws]').forEach(el=>el.onclick=()=>{ const it=items.find(q=>q.id===el.dataset.ws); if(!it||!it.ok||save.bank<it.c){ sfx.dry&&sfx.dry(); return; }
    save.bank-=it.c; sfx.coin();
    if(it.id==='herb') h.hp=h.maxHp; else if(it.id==='rumor') w.gate.hint=1; else if(it.id==='lantern'){ s.ev.lantern=true; }
    wStash(); persist(); wShopOv(); });
  $('bClose').onclick=wClose; }
function wCampOv(p){ const h=WD.h, w=save.w; h.hp=h.maxHp; w.camp={map:WD.map,x:Math.round(p.x+40),y:Math.round(p.y+30)}; wStash(); sfx.coin(); const C=cvInit(); let rum='';
  if(!p.star&&!p.jo&&!C.rum){ C.rum=1; persist(); rum='<br><span class="mini" style="opacity:1"><b>모닥불 이야기:</b> 「모래 황야 북쪽 선인장 언덕에 박쥐가 사는 굴이 있대. 끊긴 광차 레일을 따라가 봐」</span>'; if(window.__wLog) window.__wLog.push(['rumor','camp']); }
  showOv('<div class="card paper" style="max-width:460px"><img src="'+iconFor('camp')+'" style="width:52px"><h2 style="margin:2px 0">'+(p.star?'별빛 샘':'모닥불')+'</h2><p>따뜻하게 쉬었어요 · 체력이 가득!<br><span class="mini">쓰러지면 여기서 다시 일어나요</span>'+rum+'</p><button class="big" id="bClose">좋아요</button></div>','center');
  $('bClose').onclick=wClose; }
function wGateOv(){ const w=save.w;
  showOv('<div class="board paper" style="max-width:560px"><div class="plank wood">차원의 문 · 별나라</div><div class="boardIn"><div style="display:flex;gap:12px;align-items:center"><img src="'+jGateImg()+'" style="width:80px;height:80px"><div style="flex:1;text-align:left">'+
    '<b style="font-size:16px">밤하늘 조각이 소용돌이쳐요</b><p style="margin:4px 0;font-size:13px">문 너머는 보랏빛 땅 <b>별나라</b>. 외계 꼬마들 사이에 우주 무법자가 숨어 있대요.</p><p class="mini" style="margin:2px 0">두목을 잡으면 처음 보는 별나라 무기 · 언제든 문으로 돌아올 수 있어요</p></div></div></div>'+
    '<div class="row"><button class="big" id="wEnter" style="flex:1.4;margin:0">들어가기!</button><button class="big sm" id="bClose" style="flex:1;margin:0">나중에</button></div></div>','center');
  $('wEnter').onclick=()=>{ audioInit(); sfx.click(); wEnterStar(); }; $('bClose').onclick=wClose; }
function wBackOv(){ showOv('<div class="card paper" style="max-width:460px"><img src="'+jGateImg()+'" style="width:64px"><h2 style="margin:2px 0">황야로 가는 문</h2><p>문 너머로 모래바람 냄새가 나요.</p><div class="row"><button class="big" id="wBack" style="flex:1.3;margin:0">황야로 돌아가기</button><button class="big sm" id="bClose" style="flex:1;margin:0">더 둘러볼래요</button></div></div>','center');
  $('wBack').onclick=()=>{ sfx.click(); wLeaveStar(); }; $('bClose').onclick=wClose; }
function wEnterStar(){ const w=save.w; w.gate.entered=1; w.map='star'; w.x=S_ARR.x; w.y=S_ARR.y; w.hp=WD?WD.h.hp:wMaxHp(); wNear0=null; persist(); sfx.win(); toWild({banner:'별나라에 도착!',sub:'두목 「은하 무법자 코메트」를 찾아요'}); }
function wLeaveStar(){ const w=save.w; w.map='wild'; w.x=W_GATE.x-60; w.y=W_GATE.y+40; w.hp=WD?WD.h.hp:wMaxHp(); wNear0='gate'; persist(); toWild({banner:'넓은 황야로 돌아왔어요'}); }
function wStarWep(){ return S_WEPS.find(id=>SPG[id]&&!stHas(id))||null; }
function wChestOv(){ const w=save.w; let id=null, coin=0;
  if(!w.star.chest){ id=wStarWep(); if(id) stUnlock(id,'star'); else { coin=200; save.bank+=coin; } w.star.chest=id||'coin'; persist(); jXp(60,'star'); sfx.win(); }
  else id=S_WEPS.includes(w.star.chest)?w.star.chest:null;
  const nm=id?wName(id):'';
  showOv('<div class="card paper" style="max-width:480px">'+(id?'<img src="'+wIcon(id)+'" style="width:72px">':'<img src="'+jChestImg()+'" style="width:72px">')+'<h2 style="margin:2px 0">'+(id?'새 무기: '+nm+'!':'별나라 금화 +$'+coin)+'</h2><p>'+(id?'코메트가 지키던 별나라 무기예요 · 무기 보관함에도 들어갔어요':'이미 모든 별나라 무기를 가졌어요')+'</p>'+
    (id?'<button class="big" id="wCarry">바로 들고 다니기</button>':'')+'<button class="big sm" id="bClose">닫기</button></div>','center');
  const c=$('wCarry'); if(c) c.onclick=()=>{ sfx.click(); const sl=save.story.slots; let sw=''; if(!sl.includes(id)){ if(sl.length<stSlots()) sl.push(id); else { const k=sl.length-1; sw=wName(sl[k]); sl[k]=id; } } save.story.carry=id; persist(); WD.h.mag=wGun().g.mag||6; hideOv(); jToast(nm+' 장착!'+(sw?' (가방의 '+sw+' 자리와 바꿨어요)':'')); };
  $('bClose').onclick=wClose; }
function wGateFound(){ const w=save.w; if(w.gate.found) return; w.gate.found=1; persist(); sfx.win(); WD.banner={s:'차원의 문 발견!',sub:'별나라로 이어지는 문이에요',t:0}; if(window.__wLog) window.__wLog.push(['gate']); }
function wPause(){ if(!WD||WD.dead||wOvShown()) return; paused=true; ctReset(); if($('pauseB')) $('pauseB').textContent='▶';
  const res=()=>{ paused=false; if($('pauseB')) $('pauseB').textContent='II'; hideOv(); };
  const t=wTarget();
  const cvN=WD.cv?'선인장 동굴 '+WD.cv+'층':'';
  showOv('<div class="board paper" style="max-width:560px"><div class="plank wood">잠깐 쉬는 중 · '+(cvN||(rdOn()?RD_NAME[WD.map][0]+' · '+RD_NAME[WD.map][1]:WD.map==='star'?'별나라':(WD.map==='town'?'먼지마을 · '+TOWN_AREA[townAreaAt(WD.h.x,WD.h.y)]:WD.map==='jo'?'조선 차원 · '+joMapName('jo',WD.h.x,WD.h.y):W_RN[wRegAt('wild',WD.h.x,WD.h.y)])))+'</div><div class="boardIn">'+joCasePauseLine()+a1PauseLine()+
    '<p style="text-align:center;margin:2px 0"><b>Lv'+jLv()+'</b> · 금고 $'+Math.floor(save.bank)+' · 생포 '+wCaughtN()+'/'+J_N+(t?' · 목표: '+t.n:'')+'</p>'+
    '<p class="mini" style="text-align:center;margin:2px 0">왼쪽 아래를 끌어 이동 · 총은 자동 · PC: WASD · Space 구르기 · Q 폭탄 · 화살표가 다음 목표를 가리켜요</p>'+
    '<div class="row"><button class="big sm" id="wBagB" style="flex:1;margin:0">장비 · 가방</button><button class="big sm" id="wHero" style="flex:1;margin:0">주인공 바꾸기</button><button class="big sm" id="wTownB" style="flex:1;margin:0">'+(WD.cv?'동굴 밖으로':awMap(WD.map)?'먼지마을로':rdOn()?'황야로 돌아가기':(WD.map==='star'||WD.map==='jo'?'처음 화면':'마을로 가기'))+'</button></div>'+
    '<div class="row" style="margin-top:6px"><button class="big sm" id="wMapB" style="flex:1;margin:0">세계 지도</button></div>'+
    (onbPending()?'<div class="row" style="margin-top:6px"><button class="big sm" id="wOnbOff" style="flex:1;margin:0">초반 안내 끄기 (힌트만)</button></div>':'')+'</div><button class="big" id="bClose">계속하기</button></div>','center');
  if($('a1LogB')) $('a1LogB').onclick=()=>{ sfx.click(); a1CaseOv(()=>{ paused=false; hideOv(); wPause(); }); };
  if($('wOnbOff')) $('wOnbOff').onclick=()=>{ sfx.click(); onbHintsOff(); const b=$('wOnbOff'); b.textContent='안내를 껐어요'; b.disabled=true; };
  $('bClose').onclick=()=>{ sfx.click(); res(); };
  $('wHero').onclick=()=>{ sfx.click(); jHeroPick(res); };
  $('wMapB').onclick=()=>{ sfx.click(); hideOv(); wmOpen({force:true,back:()=>{ paused=false; wPause(); }}); };
  $('wBagB').onclick=()=>{ sfx.click(); paused=false; if($('pauseB')) $('pauseB').textContent='II'; hideOv(); gBagOv(null); };
  $('wTownB').onclick=()=>{ sfx.click(); paused=false; wStash(); hideOv(); if(WD.cv) cvExit(false); else if(awMap(WD.map)) awToTown(); else if(rdOn()) rdAbort(); else if(WD.map==='star'||WD.map==='jo') showModes(); else if(WD.map==='town') townToVillage(); else toVillage(); };
}
function wDie(){ const h=WD.h; WD.dead=true; ctReset(); sfx.lose(); if(window.__wLog) window.__wLog.push(['dead']);
  if(WD.cv){ const f=WD.cv, D=WD, C=save.cave, v=Math.floor(save.bank*0.1); save.bank-=v; C.drop=v>0?{map:D.map,x:Math.round(h.x),y:Math.round(h.y),v,t:Date.now()}:null; persist();
    setTimeout(()=>{ if(SC!=='wild'||WD!==D) return; showOv('<div class="card paper" style="max-width:460px"><div class="logo" style="font-size:26px"><b>앗, 쓰러졌어요!</b></div><p>장비 · 가방은 그대로예요'+(v?'<br>코인 $'+v+'을 그 자리에 흘렸어요 · <b>40초 안에</b> 가서 주우면 되찾아요':'')+'<br>'+f+'층 모닥불에서 다시 일어나요</p><button class="big" id="bClose">다시 일어나기</button></div>','center');
      $('bClose').onclick=()=>{ sfx.click(); const S=cvSpots(f), w=save.w; w.x=Math.round(S.camp.x+50); w.y=Math.round(S.camp.y+40); w.hp=wMaxHp(); wNear0='c'+f+'camp'; persist(); toWild(); }; },700); return; }
  if(WD.rd){ const D=WD, i=D.rd.i; setTimeout(()=>{ if(SC!=='wild'||WD!==D) return; showOv('<div class="card paper" style="max-width:460px"><div class="logo" style="font-size:26px"><b>앗, 길에서 쓰러졌어요!</b></div><p>걱정 마요 · 금고 · 장비는 그대로예요<br>다시 도전하거나 황야로 돌아가요</p><div class="row"><button class="big" id="rdAgain" style="flex:1">다시 도전</button><button class="big sm" id="bClose" style="flex:1">황야로</button></div></div>','center');
      $('rdAgain').onclick=()=>{ sfx.click(); save.w.map='wild'; rdStart(i); }; $('bClose').onclick=()=>{ sfx.click(); rdAbort(); }; },700); return; }
  if(awMap(WD.map)){ const D=WD; setTimeout(()=>{ if(SC!=='wild'||WD!==D) return; showOv('<div class="card paper" style="max-width:460px"><div class="logo" style="font-size:26px"><b>앗, 쓰러졌어요!</b></div><p>걱정 마요 · 사건 진행 · 단서는 그대로예요<br>먼지마을 문 앞에서 다시 일어나요</p><button class="big" id="bClose">다시 일어나기</button></div>','center'); $('bClose').onclick=()=>{ sfx.click(); wNear0=null; awRespawn(); }; },700); return; }
  setTimeout(()=>{ if(SC!=='wild'||!WD) return;
    showOv('<div class="card paper" style="max-width:460px"><div class="logo" style="font-size:26px"><b>앗, 쓰러졌어요!</b></div><p>걱정 마요 · 금고는 그대로예요<br>마지막으로 쉰 '+(save.w.camp.map==='star'?'별빛 샘':'모닥불')+'에서 다시 일어나요</p><button class="big" id="bClose">다시 일어나기</button></div>','center');
    $('bClose').onclick=()=>{ sfx.click(); const c=wCampFor(WD?WD.map:save.w.map); save.w.map=c.map; save.w.x=c.x; save.w.y=c.y; save.w.hp=wMaxHp(); wNear0=null; persist(); toWild(); }; },700); }

/* ---- 진행 ---- */
function wReveal(id){ const c=save.j&&save.j.ctl; if(!c||c[id]) return; c[id]=true; persist(); WD.jRev[id]=WD.t; WD.banner={s:id==='roll'?'새 버튼: 구르기!':(jYeoni()?'새 버튼: 포승줄!':'새 버튼: 폭탄!'),sub:id==='roll'?'누르면 굴러서 피해요 · 구르는 동안 무적':(jYeoni()?'탭하면 포승줄로 적을 묶어요':'탭하면 적이 모인 곳에 던져요'),t:0}; sfx.zone(); }
function wRoll(){ const h=WD.h; if(h.roll>0||h.rollCd>0||WD.dead) return; const yn=jYeoni(); h.rollMax=yn?0.22:0.3; h.rsp=yn?540:430; let m=ctMove(); if(Math.hypot(m.x,m.y)<0.1) m={x:h.face,y:0}; const l=Math.hypot(m.x,m.y)||1;
  h.rvx=m.x/l; h.rvy=m.y/l; h.rdx=h.rvx; h.roll=h.rollMax; h.inv=Math.max(h.inv,0.36); h.rollCd=(yn?0.62:0.9)*(1-gStats().rcd/100); sfx.roll(); }
function wDyn(x,y){ const h=WD.h; if(h.dynCd>0||WD.dead||WD.map==='town'||a3Hub()) return; if(jYeoni()) return yeoniWThrow(x,y); h.dynCd=4.5*(1-gStats().bcd/100); WD.dyn.push({x0:h.x,y0:h.y-10,x,y,t:0,d:0.5}); sfx.throw(); onbOnDyn(); }
function wDynAuto(h){ const L=WD.en.filter(e=>!e.dead&&Math.hypot(e.x-h.x,e.y-h.y)<DYN_RANGE); let best=null,bs=0;
  for(const e of L){ const n=L.filter(q=>Math.hypot(q.x-e.x,q.y-e.y)<80).length; if(n>bs){ bs=n; best=e; } }
  if(best) return {x:best.x,y:best.y}; const b=WD.boss; if(b&&b.act&&Math.hypot(b.x-h.x,b.y-h.y)<DYN_RANGE+40) return {x:b.x,y:b.y};
  return {x:h.x+h.face*170,y:h.y}; }
function wSpawn(g){ if(WD.map==='jo') return joSpawn(g); g.on=true; const n=g.n, star=WD.map==='star';
  for(let k=0;k<n;k++){ const a=k/n*6.28+g.id, lead=k===0&&!star, hp=Math.round((star?48:26+g.reg*14)*(lead?1.7:1));
    WD.en.push({g:g.id,x:g.x+Math.cos(a)*50,y:g.y+Math.sin(a)*40,hx:g.x,hy:g.y,hp,max:hp,r:lead?17:14,col:W_EC[g.reg],reg:g.reg,lead,star,spd:(star?78:60+g.reg*8),fire:1+Math.random()*1.5,agg:false,hit:0,face:1,wt:Math.random()*3,wx:g.x,wy:g.y,ph:Math.random()*6}); } }
function wKill(e){ if(e.rk) return rdKill(e); if(e.a1k) return a1Kill(e); if(e.cv) return cvKill(e); if(e.jk==='k'){ e.dead=true; WD.fx.push({k:'poof',x:e.x,y:e.y,t:0}); sfx.hit(); return; } e.dead=true; WD.kills++; save.w.kills=(save.w.kills||0)+1; const gs=gStats(), v=Math.round((3+Math.random()*4)*(1+e.reg*0.4)*(e.lead?2:1)*(1+(gs.luck+gs.coin)/100));
  if(e.g>=0&&Math.random()<(e.lead?G_DROP.lead:G_DROP.mob)){ const star=e.star||WD.map==='star', r=Math.min(3,e.reg|0); cvLoot(e.x,e.y,gDrop(star?'f1':'f'+r,'field',star?2:r+1),0,1); }
  for(let k=0;k<(e.lead?3:1);k++) WD.coins.push({x:e.x+rand(-10,10),y:e.y+rand(-8,8),v:Math.ceil(v/(e.lead?3:1)),t:0});
  WD.fx.push({k:'poof',x:e.x,y:e.y,t:0}); sfx.hit(); if(e.jbo) joBossDown(e);
  const g=WD.groups[e.g]; if(g&&!WD.en.some(q=>q.g===e.g&&!q.dead&&q!==e)){ g.on=false; g.resp=e.jo?JO_RESP:40; const xp=e.jo?JO_XP:(e.star?10:6); if(e.jo) save.w.jo.clears=(save.w.jo.clears|0)+1; jXp(xp,e.jo?'jo':'wild'); jToast((e.jo?'조선 무리를 물리쳤어요! 경험치 +':'무법자 무리를 물리쳤어요! 경험치 +')+xp); } }
function wHurtHero(n){ const h=WD.h; if(h.inv>0||h.roll>0||WD.dead) return false; const gs=gStats();
  if(gs.blk>0&&Math.random()*100<gs.blk){ h.inv=0.35; WD.fx.push({k:'blk',x:h.x,y:h.y-30,t:0}); if(window.__wLog) window.__wLog.push(['block']); return true; }
  h.hp-=n; h.inv=1.0; h.hurt=0.3; sfx.hurt(); if(h.hp<=0&&gs.u.guts&&!WD.guts){ WD.guts=true; h.hp=2; jToast('보안관 코트가 버텨 줬어요! (체력 2)'); return true; } if(h.hp<=0){ h.hp=0; wDie(); } return true; }
function wFireAt(h,tx,ty,g){ const a=Math.atan2(ty-(h.y-6),tx-h.x), spd=Math.min(g.spd||540,820), gs=gStats(), it=save.gear&&save.gear.eq.gun; WD.shots++; const star6=!!(it&&it.u==='star6'&&WD.shots%6===0), crit=Math.random()*100<gs.crit+(gs.u.rollcrit&&WD.rcT>0?20:0), dmg=(g.dmg||10)*(1+0.03*(jLv()-1))*(crit?2:1);
  // v18-11: 한 번에 한 발 (산탄은 한 줄기로 합쳐 피해 ×발수×0.72) · 빛줄기 탄
  { const aa=a+rand(-1,1)*Math.min(0.03,(g.spread||0.03)*0.4), bs=Math.max(spd,700), bd=wBeamDmg(Object.assign({},g,{dmg}));
    const dd0=Math.hypot(tx-h.x,ty-(h.y-6)), md=rdOn()?(dd0<30?dd0-12:Math.min(18,dd0*0.5)):18; // v18-13: 딱 붙은 무리도 첫 칸에서 맞아요 // 길 싸움: 바로 옆에 붙은 무리도 맞아요
    WD.sh.push({ar:g.ar,bm:g.ar?0:1,x:h.x+Math.cos(aa)*md,y:h.y-6+Math.sin(aa)*md,vx:Math.cos(aa)*bs,vy:Math.sin(aa)*bs,life:Math.min(g.range||320,440)/bs,dmg:bd,pierce:(g.pierce||0)+(star6?3:0),crit,star:star6}); if(!lowfx()&&!WD.fx.some(f=>f.k==='mz'&&f.t<0.03)) WD.fx.push({k:'mz',x:h.x+Math.cos(aa)*24,y:h.y-6+Math.sin(aa)*24,a:aa,t:0}); }
  WD.lastShot={ar:!!g.ar,bm:!g.ar,t:gT}; h.aim=a; h.face=Math.cos(a)>=0?1:-1; h.recoil=1; sfx.shot(); sfx.zap(); }
// v18-11: 맞힌 손맛 — 흰 번쩍 · 살짝 밀림 · 불꽃 · 아주 짧은 멈춤 · 화면 흔들림 · 소리
function wHitFeel(e,s,dm){ const D=WD; if(!D) return; const sl=Math.hypot(s.vx,s.vy)||1;
  if(!e.boss&&!e.jbo&&!e.elite&&e.rk){ e.kb=0.07; e.kbx=s.vx/sl*100; e.kby=s.vy/sl*100; } else if(!e.boss&&!e.jbo&&!e.a1k&&!e.cv&&!e.jk&&!e.star&&!(e.snare>0)&&e.g>=0){ e.x+=s.vx/sl*3; e.y+=s.vy/sl*3; }
  D.fx.push({k:'spark',x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx),t:0,n:Math.round(dm)});
  if(e.rk&&!(e.hsCd>0)){ e.hs=0.05; e.hsCd=0.14; } D.shake=Math.max(D.shake||0,2.2); sfx.hit(); if(window.__hitLog) window.__hitLog.push(Math.round(dm)); }
function wDrawBeam(s,t){ const L=0.06, x0=s.x-s.vx*L, y0=s.y-s.vy*L; ctx.save(); ctx.lineCap='round'; const st=s.star;
  if(s.col){ const C=s.col==='gat'?['#ffc93c','#ffe9a8']:['#ff9f40','#ffd27a']; ctx.globalAlpha=0.4; ctx.strokeStyle=C[0]; ctx.lineWidth=s.col==='gat'?6:8; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(s.x,s.y); ctx.stroke(); ctx.globalAlpha=0.9; ctx.strokeStyle=C[1]; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(s.x-s.vx*L*0.6,s.y-s.vy*L*0.6); ctx.lineTo(s.x,s.y); ctx.stroke(); ctx.globalAlpha=1; ctx.beginPath(); ctx.arc(s.x,s.y,s.col==='gat'?2.6:3.6,0,6.28); ctx.fillStyle='#fffbe8'; ctx.fill(); ctx.restore(); return; }
  ctx.globalAlpha=0.35; ctx.strokeStyle=st?'#ffd24c':'#7fe0ff'; ctx.lineWidth=9; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(s.x,s.y); ctx.stroke();
  ctx.globalAlpha=0.75; ctx.strokeStyle=st?'#ffe9a8':'#bff4ff'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(s.x-s.vx*L*0.7,s.y-s.vy*L*0.7); ctx.lineTo(s.x,s.y); ctx.stroke();
  ctx.globalAlpha=1; ctx.strokeStyle='#ffffff'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(s.x-s.vx*L*0.5,s.y-s.vy*L*0.5); ctx.lineTo(s.x,s.y); ctx.stroke();
  ctx.globalAlpha=0.5; ctx.beginPath(); ctx.arc(s.x,s.y,6,0,6.28); ctx.fillStyle=st?'#fff2a0':'#dff8ff'; ctx.fill(); ctx.globalAlpha=1; ctx.beginPath(); ctx.arc(s.x,s.y,2.6,0,6.28); ctx.fillStyle='#ffffff'; ctx.fill(); ctx.restore(); }
function wDrawSpark(f){ const q=clamp(f.t/0.22,0,1); if(q>=1) return; ctx.save(); ctx.translate(f.x,f.y); ctx.globalAlpha=1-q; ctx.strokeStyle='#ffffff'; ctx.lineWidth=2.4; ctx.lineCap='round';
  for(let k=0;k<6;k++){ const a=f.a+Math.PI+(k-2.5)*0.5, r0=3+q*6, r1=8+q*16; ctx.beginPath(); ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0); ctx.lineTo(Math.cos(a)*r1,Math.sin(a)*r1); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0,0,7*(1-q)+2,0,6.28); ctx.fillStyle='#fff6c8'; ctx.fill();
  if(f.n>0) T(''+f.n,6,-16-q*16,11,'#fff4c8','center',3); ctx.restore(); }
function wNearFoe(h,range){ let best=null,bd=range*range; for(const e of WD.en){ if(e.dead||e.under) continue; if(WD.cv&&!cvLos(WD.cv,h.x,h.y-6,e.x,e.y-6)) continue; const d=((e.x-h.x)**2+(e.y-h.y)**2)*(e.awz&&e.awz!=='amb'?0.45:1); if(d<bd){ bd=d; best=e; } } // v18-14: 사건 무리를 먼저 노려요
  const b=WD.boss; if(b&&b.act&&b.hp>0&&!best){ const d=Math.hypot(b.x-h.x,b.y-h.y); if(d<range+b.r+70) best=b; } return best; }
function stepWild(dt){
  if(typeof gQsTick==='function') gQsTick(dt);
  if(SC!=='wild'||!WD) return; const t0=performance.now(); WD.t+=dt; const D=WD, h=D.h, M=WMAPS[D.map];
  if(D.banner) D.banner.t+=dt; if(D.stamp) D.stamp.t+=dt; if(D.fadeIn){ D.fadeIn.t+=dt; if(D.fadeIn.t>=0.9) D.fadeIn=null; }
  if(D.tr){ for(const f of D.fx) f.t+=dt; D.fx=D.fx.filter(f=>f.t<0.6); wJoTransStep(dt); return; }
  for(const f of D.fx) f.t+=dt; D.fx=D.fx.filter(f=>f.t<0.6);
  if(D.shake>0) D.shake=Math.max(0,D.shake-dt*22);
  if(wOvShown()||D.dead){ wCamFollow(dt); return; }
  onbStep(dt); a1Step(dt); if(D.map==='town') townStep(dt); if(D.rd) rdStep(dt); if(awMap(D.map)){ awStep(dt); if(SC!=='wild'||WD!==D) return; }
  if(save.j.pend.length&&gT>D.flushAt){ D.flushAt=gT+0.4; if(jFlush()) return; }
  // 이동
  const m=ctMove(); h.dx=m.x; h.dy=m.y; h.rollCd=Math.max(0,h.rollCd-dt); h.dynCd=Math.max(0,h.dynCd-dt); h.inv=Math.max(0,h.inv-dt); h.hurt=Math.max(0,h.hurt-dt); h.recoil=Math.max(0,h.recoil-dt*6);
  if(D.unlock) D.unlock.t+=dt;
  if(D._lv==null) D._lv=jLv(); else if(jLv()!==D._lv){ D._lv=jLv(); wNoteLocks(true); }
  h._ox=h.x; h._oy=h.y;
  const gs=gStats(); D.rcT=Math.max(0,D.rcT-dt);
  if(h.roll>0){ h.roll-=dt; h.x+=h.rvx*(h.rsp||430)*(1+gs.rds/100)*dt; h.y+=h.rvy*(h.rsp||430)*(1+gs.rds/100)*dt; if(h.roll<=0){ D.rcT=1; if(gs.u.dust){ D.fx.push({k:'poof',x:h.x,y:h.y,t:0}); for(const e of D.en){ const q=Math.hypot(e.x-h.x,e.y-h.y); if(!e.dead&&!e.boss&&q<90){ e.x+=(e.x-h.x)/(q||1)*60; e.y+=(e.y-h.y)/(q||1)*60; e._ox=null; } } } } }
  else if(m.x||m.y){ h.x+=m.x*180*(1+gs.mv/100)*dt; h.y+=m.y*180*(1+gs.mv/100)*dt; h.step+=dt*14; if(Math.abs(m.x)>0.2) h.face=m.x>0?1:-1;
    if(!save.j.tut.move){ D.mvT+=dt; if(D.mvT>1.1){ save.j.tut.move=1; persist(); } } }
  wPush(h,12,true);
  // 발견 · 저장
  gWhistleStep(dt,!!(m.x||m.y));
  cvStepLoot(dt); if(D.map==='wild') cvWildStep(dt);
  D.seeT-=dt; if(D.seeT<=0){ D.seeT=0.25; wSeeAt(save.w,D.map,h.x,h.y,D.cv?260:430);
    if(D.map==='jo'){ const jr=joRegAt(h.x,h.y); if(jr!==D.jreg){ if(D.jreg!=null&&jr<5) D.banner={s:JO_RN[jr],sub:['흙길과 돌담 · 처음 적응하는 곳','한옥 마을 · 광장은 안전해요 · 장터가 있어요','푸른 불꽃이 떠다니는 대나무 숲','돌 성벽과 해태 석상 · 장승 대장군','구미호가 사는 관아 · 조심해요'][jr],t:0}; D.jreg=jr; } }
    const r=wRegAt(D.map,h.x,h.y); if(r!==D.reg){ if(D.reg>=0&&D.map==='wild'){ const path=wGatePath(h.x,h.y)&&!wRegOpen(r); D.banner={s:path?'차원의 문 쪽 오솔길':W_RN[r],sub:path?'광산 북쪽 끝의 이상한 빛으로 이어져요':'',t:0}; if(!path) setMusic(REGIONS[Math.min(2,r)].music||'desert'); } D.reg=r; } }
  D.saveT-=dt; if(D.saveT<=0){ D.saveT=4; wStash(); }
  // 숨은 문 · 소문
  if(D.map==='wild'&&wGateOn()){ const w=save.w; if(!w.gate.rum){ w.gate.rum=1; persist(); jToast('소문: 광산 언덕 북쪽 끝에서 밤마다 이상한 빛이…'); }
    if(!w.gate.found&&Math.hypot(h.x-W_GATE.x,h.y-W_GATE.y)<W_GATE_SEE) wGateFound(); }
  // 무리 생기기 · 사라지기
  if(!D.cv) for(const g of D.groups){ const d=Math.hypot(g.x-h.x,g.y-h.y); if(g.resp>0) g.resp-=dt;
    if(!g.on&&g.resp<=0&&d<820&&d>360&&(D.map!=='wild'||wAllowed(g.x,g.y))&&!onbHold()&&!a1Hold()&&!(D.map==='jo'&&joBusy())) wSpawn(g);
    else if(g.on&&d>1400){ g.on=false; D.en=D.en.filter(e=>e.g!==g.id||e.dead); } }
  // 무법자
  const dtB=dt;
  for(const e of D.en){ if(e.dead) continue; const sn=e.snare>0; if(sn) e.snare-=dtB; const dt=sn?((e.boss||e.jbo)?dtB*0.45:0):dtB; if(dt<=0){ e.hit=Math.max(0,e.hit-dtB); continue; } e.hit=Math.max(0,e.hit-dt); e.ph+=dt; if(e.cv){ const ox=e.x, oy=e.y; cvAI(e,dt,D,h); e._ox=ox; e._oy=oy; wPush(e,Math.min(e.r*0.8,16)); continue; }
    if(e.a1k){ a1AI(e,dt,D,h); e._ox=e.x; e._oy=e.y; continue; }
    if(e.rk){ if(e.hsCd>0) e.hsCd-=dt; if(e.hs>0){ e.hs-=dt; if(e.kb>0){ e.kb-=dt; e.x+=e.kbx*dt; e.y+=e.kby*dt; } continue; } if(e.kb>0){ e.kb-=dt; e.x+=e.kbx*dt; e.y+=e.kby*dt; } rdAI(e,dt,D,h); e._ox=e.x; e._oy=e.y; wPush(e,Math.min(e.r*0.8,16)); continue; }
    if(e.jk){ const ox=e.x, oy=e.y; joAI(e,dt,D,h); e._ox=ox; e._oy=oy; wPush(e,Math.min(e.r*0.8,16)); continue; } const dx=h.x-e.x, dy=h.y-e.y, d=Math.hypot(dx,dy)||1;
    if(d<330) e.agg=true; if(Math.hypot(e.x-e.hx,e.y-e.hy)>560||d>700) e.agg=false;
    if(e.agg){ const want=d>150?1:(d<95?-0.6:0.15), sx=Math.sin(e.ph*1.3+e.g)*0.5; e.x+=(dx/d*want-dy/d*sx)*e.spd*dt; e.y+=(dy/d*want+dx/d*sx)*e.spd*dt; e.face=dx>=0?1:-1;
      e.fire-=dt; if(e.fire<=0&&d<320){ e.fire=(e.star?1.6:1.9-e.reg*0.15)+Math.random()*0.8; const a=Math.atan2(dy,dx), sp=e.star?170:180+e.reg*22, n=e.star?3:(e.lead?2:1);
        for(let k=0;k<n;k++){ const aa=a+(n>1?(k-(n-1)/2)*0.22:0); D.esh.push({x:e.x,y:e.y-8,vx:Math.cos(aa)*sp,vy:Math.sin(aa)*sp,life:2.2,star:e.star}); } if(thrW('es',0.12)) sfx.eshot(); } }
    else { e.wt-=dt; if(e.wt<=0){ e.wt=1.5+Math.random()*2.5; e.wx=e.hx+rand(-110,110); e.wy=e.hy+rand(-90,90); } const wx=e.wx-e.x, wy=e.wy-e.y, wl=Math.hypot(wx,wy); if(wl>6){ e.x+=wx/wl*e.spd*0.45*dt; e.y+=wy/wl*e.spd*0.45*dt; e.face=wx>=0?1:-1; } }
    e._ox=e.x; e._oy=e.y; wPush(e,e.r*0.8); }
  D.en=D.en.filter(e=>!e.dead);
  // 처음 싸움 → 버튼 알려주기
  const c=save.j.ctl; if(!c.roll&&D.esh.some(b=>Math.hypot(b.x-h.x,b.y-h.y)<200)) wReveal('roll'); else if(c.roll&&!c.dyn&&!a1HoldDyn()&&D.en.filter(e=>Math.hypot(e.x-h.x,e.y-h.y)<300).length>=3&&D.t-(D.jRev.roll!=null?D.jRev.roll:-99)>5) wReveal('dyn');
  // 두목
  const b=D.boss; if(b&&b.hp>0){ const d=Math.hypot(h.x-b.x,h.y-b.y); b.hit=Math.max(0,b.hit-dt);
    if(!b.act&&d<400){ b.act=true; D.banner={s:'은하 무법자 코메트!',sub:'별나라 두목 · 별 총알을 굴러서 피해요',t:0}; sfx.warn(); setMusic('boss'); }
    if(b.act&&d>900){ b.act=false; b.hp=b.max; setMusic('desert'); }
    if(b.act){ b.t+=dt; b.x=b.hx+Math.cos(b.t*0.6)*130; b.y=b.hy+Math.sin(b.t*0.9)*70;
      const rage=b.hp<b.max*0.5; b.ring-=dt; if(b.ring<=0){ b.ring=rage?1.7:2.4; const n=rage?16:12, o=b.t; for(let k=0;k<n;k++){ const a=o+k/n*6.28; D.esh.push({x:b.x,y:b.y,vx:Math.cos(a)*140,vy:Math.sin(a)*140,life:3.2,star:true,big:1}); } sfx.eshot(); }
      b.aim-=dt; if(b.aim<=0){ b.aim=1.3; const a=Math.atan2(h.y-b.y,h.x-b.x); for(let k=-1;k<=1;k++) D.esh.push({x:b.x,y:b.y,vx:Math.cos(a+k*0.2)*210,vy:Math.sin(a+k*0.2)*210,life:2.4,star:true}); }
      b.sum-=dt; if(b.sum<=0){ b.sum=8; if(D.en.filter(e=>e.star).length<6){ const g=D.groups[2]; for(let k=0;k<2;k++){ const hp=40; D.en.push({g:-1,x:b.x+rand(-60,60),y:b.y+50,hx:b.x,hy:b.y,hp,max:hp,r:14,col:'#ffb3f0',reg:4,lead:false,star:true,spd:84,fire:1.5,agg:true,hit:0,face:1,wt:2,wx:b.x,wy:b.y,ph:k}); } } } } }
  if(D.map==='jo') joStep(dt,D,h);
  // 내 총: 가까운 적 자동
  // v18-11: 빛줄기 자동 총 — 한 번에 한 발 · 탄창/장전 없음 · 레벨이 오를수록 빨라져요 (wAutoRate)
  const G=jYeoni()?yeoniG(wGun().g):wGun().g; h.fireCd-=dt; if(h.reload>0) h.reload-=dt; h.mag=G.mag||6;
  const tg=wNearFoe(h,Math.min(G.range||320,440)); WD.lock=tg;
  if(D.aw&&D.aw.pw&&awPowFire(dt,h,G)){ if(h.fireCd<0) h.fireCd=0; } else if(tg&&h.roll<=0&&h.reload<=0&&h.fireCd<=0){ h.fireCd=1/wAutoRate(G); wFireAt(h,tg.x,tg.y-(tg.r>30?0:6),G); }
  // 총알
  for(const s of D.sh){ s.x+=s.vx*dt; s.y+=s.vy*dt; s.life-=dt; if(s.life<=0) continue; if(D.cv&&!cvOkAt(D.cv,s.x,s.y)){ s.life=0; continue; }
    for(const e of D.en){ if(e.dead||e.under) continue; const er=e.boss?e.r:e.r; if(Math.abs(e.x-s.x)<er+4&&Math.abs(e.y-(e.boss?14:8)-s.y)<er+10){ let dm=s.dmg; if(e.snare>0) dm*=YN_AMP; if(e.kind==='arma'&&e.st==='roll'){ const sl=Math.hypot(s.vx,s.vy)||1, cr=Math.abs(e.dvx*s.vy/sl-e.dvy*s.vx/sl); dm*=cr>0.6?1.5:0.5; } e.hp-=dm; if(s.crit) D.fx.push({k:'crit',x:s.x,y:s.y-14,t:0}); e.hit=0.12; e.agg=true; D.fx.push({k:'hit',x:s.x,y:s.y,t:0}); wHitFeel(e,s,dm); if(e.hp<=0) wKill(e); if(s.pierce>0) s.pierce--; else s.life=0; break; } }
    if(s.life>0&&b&&b.act&&b.hp>0&&Math.hypot(b.x-s.x,b.y-s.y)<b.r){ b.hp-=s.dmg; b.hit=0.1; s.life=0; D.fx.push({k:'hit',x:s.x,y:s.y,t:0}); wHitFeel(b,s,s.dmg); if(b.hp<=0) wBossDown(); } }
  D.sh=D.sh.filter(s=>s.life>0);
  for(const s of D.esh){ s.x+=s.vx*dt; s.y+=s.vy*dt; s.life-=dt; if(D.cv&&s.life>0&&!cvOkAt(D.cv,s.x,s.y)) s.life=0; if(s.life>0&&Math.abs(s.x-h.x)<12&&Math.abs(s.y-(h.y-6))<16){ if(wHurtHero(1)) s.life=0; } }
  D.esh=D.esh.filter(s=>s.life>0&&s.x>-20&&s.y>-20&&s.x<M.w+20&&s.y<M.h+20);
  // 폭탄
  for(const q of D.dyn){ q.t+=dt; if(q.t>=q.d&&!q.done){ q.done=true; if(q.rope){ yeoniWSnare(q); continue; } sfx.boom(); D.fx.push({k:'boom',x:q.x,y:q.y,t:0}); const dmg=(60+jLv()*3)*(1+gs.bdm/100); onbBoom(q,dmg);
      if(gs.u.shards) for(let k=0;k<6;k++){ const a=k/6*6.28; D.sh.push({x:q.x,y:q.y,vx:Math.cos(a)*420,vy:Math.sin(a)*420,life:0.5,dmg:8,pierce:0,star:true}); }
      for(const e of D.en){ if(!e.dead&&!e.under&&Math.hypot(e.x-q.x,e.y-q.y)<84+(e.boss?e.r*0.5:0)){ e.hp-=dmg*(e.bombM||1); e.hit=0.2; e.agg=true; if(e.hp<=0) wKill(e); } }
      if(b&&b.act&&b.hp>0&&Math.hypot(b.x-q.x,b.y-q.y)<84+b.r*0.5){ b.hp-=dmg*0.8; b.hit=0.2; if(b.hp<=0) wBossDown(); } } }
  D.dyn=D.dyn.filter(q=>!q.done);
  // 코인
  for(const cn of D.coins){ cn.t+=dt; const dx=h.x-cn.x, dy=h.y-cn.y, d=Math.hypot(dx,dy)||1; if(d<(cn.t>0.6?280:120)&&cn.t>0.3){ cn.x+=dx/d*Math.min(d,460*dt); cn.y+=dy/d*Math.min(d,460*dt); } if(d<18){ cn.got=true; save.bank+=cn.v; if(save.cave&&WD.cv) save.cave.coin=(save.cave.coin|0)+cn.v; D.gain+=cn.v; if(thrW('coin',0.08)) sfx.coin(); } }
  D.coins=D.coins.filter(cn=>!cn.got&&cn.t<40);
  // 장소
  wCheckPois();
  wCamFollow(dt);
  W_STAT.step+=performance.now()-t0;
}
const W_THR={}; function thrW(k,s){ if(W_THR[k]&&gT-W_THR[k]<s) return false; W_THR[k]=gT; return true; }
function wCheckPois(){ const h=WD.h; let best=null,bd=1e9;
  for(const p of wPois()){ const d=Math.hypot(p.x-h.x,p.y-h.y); if(d<p.r&&d<bd){ bd=d; best=p; } }
  if(WD.near){ const cur=wPois().find(p=>p.key===WD.near); if(!cur||Math.hypot(cur.x-h.x,cur.y-h.y)>cur.r+40){ WD.near=null; wNear0=null; } }
  if(best&&WD.near!==best.key){ WD.near=best.key; wTrigger(best); } }
function wBossDown(){ const b=WD.boss, w=save.w; if(!b||w.star.boss) return; b.hp=0; w.star.boss=1; save.bank+=300; persist(); jXp(400,'star');
  WD.stamp={star:1,x:b.hx,y:b.hy,t:0}; WD.banner={s:'코메트 생포!',sub:'현상금 $300 · 경험치 +400 · 무기 상자가 떨어졌어요',t:0};
  for(const e of WD.en) if(e.g===-1) e.dead=true; WD.esh=[]; sfx.win(); setMusic('desert'); WD.fx.push({k:'boom',x:b.x,y:b.y,t:0}); WD.boss=null; if(window.__wLog) window.__wLog.push(['boss']); }
function wCamFollow(dt){ const M=WMAPS[WD.map], h=WD.h, z=VIEW_SCALE, tx=clamp(h.x-W/2/z,0,Math.max(0,M.w-W/z)), ty=clamp(h.y-H*0.55/z,0,Math.max(0,M.h-H/z)), k=Math.min(1,dt*7);
  WD.cam.x+=(tx-WD.cam.x)*k; WD.cam.y+=(ty-WD.cam.y)*k; CAM.x=WD.cam.x; CAM.y=WD.cam.y; }

/* ---- 그리기 ---- */
function wHash(x,y){ let n=x*374761393+y*668265263; n=(n^(n>>>13))*1274126177; return ((n^(n>>>16))>>>0)/4294967295; }
function drawWild(t){
  const t0=performance.now(); ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0); if(!WD) return; const D=WD, h=D.h, cx=Math.round(D.cam.x), cy=Math.round(D.cam.y), star=D.map==='star', jo=D.map==='jo', M=WMAPS[D.map];
  ctx.fillStyle=D.cv?'#2a2026':(star?'#2a2048':(jo?'#b9b585':(D.map==='town'?'#dfc78a':(awMap(D.map)?awBg():'#dfc78a')))); ctx.fillRect(0,0,W,H);
  const WZ=VIEW_SCALE; ctx.save(); if(WZ!==1) ctx.scale(WZ,WZ); ctx.translate(-cx,-cy); if(D.shake>0&&!lowfx()) ctx.translate((Math.random()-0.5)*D.shake*2,(Math.random()-0.5)*D.shake*2);
  const x0=cx-40/WZ, x1=cx+W/WZ+40/WZ, y0=cy-60/WZ, y1=cy+H/WZ+60/WZ, vis=(x,y,m)=>x>x0-(m||0)&&x<x1+(m||0)&&y>y0-(m||0)&&y<y1+(m||0);
  if(D.cv) cvDrawFloor(D.cv,t,x0,x1,y0,y1); else if(jo) joDrawFloor(t,x0,x1,y0,y1); else if(D.map==='town') townDrawFloor(t,x0,x1,y0,y1); else if(awMap(D.map)) awDrawFloor(t,x0,x1,y0,y1); else if(D.map==='rdd'||D.map==='rdf') rdDrawFloor(t,x0,x1,y0,y1); else {
  // 바닥 타일 (200px)
  const TS=200; for(let gy=Math.floor(y0/TS);gy<=Math.floor(y1/TS);gy++) for(let gx=Math.floor(x0/TS);gx<=Math.floor(x1/TS);gx++){ const tx=gx*TS, ty=gy*TS; if(tx>=M.w||ty>=M.h||tx<0||ty<0) continue;
    const r=wRegAt(D.map,tx+TS/2,ty+TS/2), hs=wHash(gx,gy); ctx.fillStyle=W_GC[r][hs<0.5?0:1]; ctx.fillRect(tx,ty,TS+1,TS+1);
    if(lowfx()) continue; const h2=wHash(gx+7,gy+3);
    if(star){ ctx.fillStyle='rgba(255,255,255,'+(0.35+0.3*Math.sin(t*2+hs*9))+')'; ctx.fillRect(tx+hs*180,ty+h2*180,2.5,2.5); ctx.fillRect(tx+h2*170+10,ty+hs*160+20,2,2);
      if(hs>0.7){ ctx.beginPath(); ctx.ellipse(tx+100,ty+110,34,14,0,0,6.28); ctx.fillStyle='rgba(30,20,60,.35)'; ctx.fill(); ctx.strokeStyle='rgba(200,170,255,.35)'; ctx.lineWidth=2; ctx.stroke(); } }
    else { ctx.fillStyle=r===2?'rgba(90,70,60,.18)':(r===1?'rgba(170,80,50,.16)':'rgba(140,120,60,.18)'); ctx.beginPath(); ctx.ellipse(tx+hs*160+20,ty+h2*160+20,10,4,0,0,6.28); ctx.fill();
      { const h3=wHash(gx+13,gy+29); if(r!==2) tuft(tx+h3*170+15,ty+h2*60+120,0.8+h3*0.4,r===3?'#c9a640':'#a9aa5a',r===3?'#dcb850':'#bdbc68'); if(h3>0.4) tuft(tx+h2*120+50,ty+h3*150+20,0.7,r===3?'#c9a640':'#a9aa5a','#bdbc68'); if(h3<0.5) pebble(tx+h3*150+30,ty+h2*170+10,3+h3*3,r===2?'#9a8a7c':(r===1?'#d29a74':'#cbb58a')); }
      if(h2>0.55){ ctx.strokeStyle=r===3?'#d8b040':'#9fb85a'; ctx.lineWidth=2; const gx2=tx+h2*150+25, gy2=ty+hs*140+40; ctx.beginPath(); ctx.moveTo(gx2-5,gy2); ctx.lineTo(gx2-2,gy2-8); ctx.moveTo(gx2,gy2); ctx.lineTo(gx2+1,gy2-10); ctx.moveTo(gx2+5,gy2); ctx.lineTo(gx2+4,gy2-7); ctx.stroke(); } } }
  // 지도 끝
  ctx.strokeStyle=star?'rgba(200,170,255,.6)':'rgba(120,80,40,.45)'; ctx.lineWidth=6; ctx.setLineDash([14,10]); ctx.strokeRect(18,22,M.w-36,M.h-40); ctx.setLineDash([]);
  if(!star&&vis(1200,500,500)) cvDrawRails(t); }
  // 그림 목록 (y 정렬)
  onbDrawGround(t); a1DrawGround(t); rdDrawGround(t); awDrawGround(t);
  const list=[];
  const O=D.obs; for(let gy=Math.floor(y0/200);gy<=Math.floor(y1/200);gy++) for(let gx=Math.floor(x0/200);gx<=Math.floor(x1/200);gx++){ const a=O.G[gx+','+gy]; if(a) for(const o of a) list.push({y:o.y,f:()=>wDrawObs(o,t)}); }
  for(const p of wPois()){ if(!vis(p.x,p.y,120)) continue; list.push({y:p.y,f:()=>wDrawPoi(p,t)}); }
  a1DrawList(list,t); rdList(list,t,vis); awList(list,t,vis);
  if(D.map==='wild'&&wGateOn()&&!save.w.gate.found&&vis(W_GATE.x,W_GATE.y,200)) list.push({y:W_GATE.y,f:()=>wDrawGateHidden(t)});
  if(D.map==='wild'&&!(save.cave&&save.cave.found)&&vis(CV_ENT.x,CV_ENT.y,120)) list.push({y:CV_ENT.y,f:()=>cvDrawEntrance(t,false)});
  for(const L of D.loot) if(vis(L.x,L.y,60)) list.push({y:L.y,f:()=>cvDrawLoot(L,t)});
  if(D.pile&&vis(D.pile.x,D.pile.y)) list.push({y:D.pile.y,f:()=>cvDrawPile(D.pile,t)});
  for(const cn of D.coins) if(vis(cn.x,cn.y)) list.push({y:cn.y-1,f:()=>{ const b=Math.sin(t*6+cn.x)*2; ctx.beginPath(); ctx.arc(cn.x,cn.y-6+b,6,0,6.28); outlineFill('#ffd42a',2); T('$',cn.x,cn.y-5.5+b,8,INK,'center',0); }});
  onbList(list,vis,t);
  for(const e of D.en) if(vis(e.x,e.y,40)) list.push({y:e.y,f:()=>{ wDrawFoe(e,t); if(e.snare>0) yeoniDrawRope(e,e.snare,t); }});
  if(D.boss&&vis(D.boss.x,D.boss.y,120)) list.push({y:D.boss.y+30,f:()=>wDrawBoss(D.boss,t)});
  list.push({y:h.y,f:()=>{ drawHero(h,t,{gun:wGun().base,ch:jHeroCh(),look:h.look}); if(D.whis){ const q=clamp(D.whis.t/3,0,1); ctx.beginPath(); ctx.arc(h.x,h.y-52,11,-1.57,-1.57+q*6.28); ctx.strokeStyle='#fff4c8'; ctx.lineWidth=4; ctx.stroke(); T('♪',h.x,h.y-52,11,'#fff4c8','center',3); } }});
  list.sort((a,b)=>a.y-b.y); for(const it of list) it.f();
  // 총알 · 효과
  for(const s of D.sh){ if(!vis(s.x,s.y)) continue; if(s.bm){ wDrawBeam(s,t); continue; } if(s.star){ starPath(s.x,s.y,6,t*8); outlineFill('#ffe34c',1.6); continue; } if(s.ar){ yeoniDrawArrow(s.x,s.y,s.vx,s.vy); continue; } ctx.beginPath(); ctx.moveTo(s.x-s.vx*0.025,s.y-s.vy*0.025); ctx.lineTo(s.x,s.y); ctx.strokeStyle='rgba(255,240,170,.85)'; ctx.lineWidth=3; ctx.stroke(); ctx.beginPath(); ctx.arc(s.x,s.y,3.6,0,6.28); outlineFill('#fff2a0',1.6); }
  for(const s of D.esh){ if(!vis(s.x,s.y)) continue; if(s.k==='coin'){ a1DrawCoin(s,t); continue; } if(s.k){ if(s.k==='ball'||s.k==='leaf') joDrawShot(s,t); else if(s.k==='fire'){ joFlame(s.x,s.y-2,0.7+Math.sin(t*14+s.x)*0.06,t*3+s.y,1); } else if(s.k==='rock'){ ctx.beginPath(); ctx.arc(s.x,s.y,7,0,6.28); outlineFill('#a8907a',2); } else if(s.k==='spore'){ ctx.beginPath(); ctx.arc(s.x,s.y,6.5,0,6.28); outlineFill('#c9a6ff',1.8); ctx.fillStyle='#fff4dc'; ctx.beginPath(); ctx.arc(s.x-2,s.y-2,1.8,0,6.28); ctx.fill(); } else if(s.k==='tail'){ ctx.beginPath(); ctx.arc(s.x,s.y,5,0,6.28); outlineFill('#c9a6ff',1.8); } else { ctx.save(); ctx.translate(s.x,s.y); ctx.rotate(t*12); ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-7,0); ctx.lineTo(7,0); ctx.stroke(); ctx.beginPath(); ctx.arc(0,0,7,3.6,5.8); ctx.strokeStyle='#cfd6e0'; ctx.stroke(); ctx.restore(); } continue; } if(s.star){ starPath(s.x,s.y,s.big?8:6.5,t*6); outlineFill(s.big?'#ffb3f0':'#b8f6ff',1.8); } else { ctx.save(); ctx.translate(s.x,s.y); ctx.rotate(Math.atan2(s.vy||0,s.vx||1)); ctx.beginPath(); ctx.ellipse(0,0,10,7,0,0,6.28); ctx.fillStyle='rgba(255,170,70,.3)'; ctx.fill(); ctx.beginPath(); ctx.ellipse(0,0,7,4.4,0,0,6.28); outlineFill('#ffad4a',2.2); ctx.beginPath(); ctx.ellipse(-2,-1.4,2.6,1.1,0,0,6.28); ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fill(); ctx.restore(); } }
  for(const q of D.dyn){ const f=clamp(q.t/q.d,0,1), x=q.x0+(q.x-q.x0)*f, y=q.y0+(q.y-q.y0)*f-Math.sin(f*Math.PI)*60; if(q.rope){ yeoniDrawRopeFly(x,y,q.x0,q.y0,f); continue; } ctx.save(); ctx.translate(x,y); ctx.rotate(f*9); rr(-4,-9,8,18,3); outlineFill('#e8573f',2); ctx.restore(); }
  for(const f of D.fx){ const q=f.t/0.6; if(f.k==='boom'){ fxBoom(f.x,f.y,64,q); }
    else if(f.k==='rope'){ yeoniDrawSnareFx(f.x,f.y,f.t/0.7,f.n); }
    else if(f.k==='mz'){ if(f.t<0.07) fxMuzzleStar(f.x,f.y,f.a,0.85,1-f.t/0.07); }
    else if(f.k==='poof'){ for(let k=0;k<5;k++){ const a=k*1.26; ctx.beginPath(); ctx.arc(f.x+Math.cos(a)*q*26,f.y-8+Math.sin(a)*q*20,7*(1-q)+2,0,6.28); ctx.fillStyle='rgba(255,250,235,'+(0.85*(1-q))+')'; ctx.fill(); } starPath(f.x,f.y-24-q*20,6,t*4); ctx.globalAlpha=1-q; outlineFill('#ffe34c',1.6); ctx.globalAlpha=1; }
    else if(f.k==='blk'){ ctx.globalAlpha=1-q; T('막기!',f.x,f.y-q*20,13,'#9fe8ff','center',3); ctx.globalAlpha=1; }
    else if(f.k==='spark'){ wDrawSpark(f); }
    else if(f.k==='crit'){ ctx.globalAlpha=1-q; T('치명!',f.x,f.y-q*18,11,'#ffe34c','center',3); ctx.globalAlpha=1; }
    else { if(!lowfx()&&q<0.7) fxSmoke(f.x,f.y-q*10,5+q*9,(1-q/0.7)*0.8); ctx.beginPath(); ctx.arc(f.x,f.y,4+q*10,0,6.28); ctx.strokeStyle='rgba(255,255,255,'+(1-q)+')'; ctx.lineWidth=2.5; ctx.stroke(); } }
  onbDrawFx(t); rdDrawAir(t); if(awMap(D.map)) awDrawFx(t);
  // 목표 위 표시
  const tg=wTarget(); if(tg&&vis(tg.x,tg.y,40)){ const bo=Math.sin(t*5)*5; ctx.save(); ctx.translate(tg.x,tg.y-74+bo); ctx.beginPath(); ctx.moveTo(-12,-10); ctx.lineTo(12,-10); ctx.lineTo(0,8); ctx.closePath(); outlineFill('#ffe34c',2.6); ctx.restore(); }
  if(WD.lock&&!WD.lock.dead){ const e=WD.lock; ctx.save(); ctx.translate(e.x,e.y-6); ctx.rotate(t*2); ctx.strokeStyle='rgba(255,90,60,.8)'; ctx.lineWidth=2.2; ctx.setLineDash([5,5]); ctx.beginPath(); ctx.arc(0,0,(e.r||14)+8,0,6.28); ctx.stroke(); ctx.restore(); }
  drawDynPreview(h,h.dynCd);
  if(D.map==='wild') wDrawLocks(t,x0,x1,y0,y1);
  if(D.map==='wild'&&vis(CV_ENT.x,CV_ENT.y-90,200)&&!(save.cave&&save.cave.boss)) cvDrawBats(t);
  ctx.restore();
  // 화면 위
  if(rdOn()) rdDrawTop(t);
  if(D.cv) cvDrawDark();
  wDrawArrow(tg,t); hudTL(()=>wDrawHud(t)); hudTR(()=>wDrawMini(t)); if(D.cv) cvDrawBossBar();
  if(D.banner&&D.banner.t<2.8){ const a=clamp((2.8-D.banner.t)*2.5,0,1)*clamp(D.banner.t*5,0,1); ctx.save(); ctx.globalAlpha=a; woodPlate(W/2-170,92,340,D.banner.sub?52:34); T(D.banner.s,W/2,110,18,'#fff4c8','center',3.6); if(D.banner.sub) T(D.banner.sub,W/2,132,11.5,'#ffe9b0','center',3); ctx.restore(); }
  if(J.toast&&t-J.toast.t<2.8){ const a=clamp((2.8-(t-J.toast.t))*2,0,1); ctx.save(); ctx.globalAlpha=a; ctx.font='800 13px '+FONT; const tw=Math.min(W-40,Math.max(220,ctx.measureText(J.toast.s).width+40)); woodPlate(W/2-tw/2,H-150,tw,30); T(J.toast.s,W/2,H-135,13,'#fff4c8','center',3.4); ctx.restore(); }
  if(!D.dead&&!wOvShown()){ drawControls(); hudTC(()=>{ jDrawTut(); onbDrawHud(t); if(rdOn()) rdHud(t); }); awHud(t); }
  if((D.map==='jo'||D.map==='wild'||D.map==='town')&&!D.dead&&!wOvShown()){ if(D.map==='jo') joHud(t); hudTL(()=>{ joCaseChip(t); a1Hud(t); a1Chip(t); if(typeof a2Chip==='function') a2Chip(t); }); if(typeof a3Chip==='function') a3Chip(t); }
  if(D.tr||D.fadeIn) joTransDraw(t);
  if(D.dead){ ctx.fillStyle='rgba(40,20,30,.35)'; ctx.fillRect(0,0,W,H); }
  W_STAT.draw+=performance.now()-t0; W_STAT.n++;
}
function wDrawObs(o,t){ if(o.jo) return joDrawObs(o,t); if(o.tw) return townDrawObs(o,t); if(o.rd) return rdDrawObs(o,t); const x=o.x, y=o.y, s=o.r/22;
  if(o.reg===4){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,6,o.r,o.r*0.35,0.3); for(let k=0;k<3;k++){ const a=-0.5+k*0.5; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-6*s,4); ctx.lineTo(0,-30*s-(k===1?8:0)); ctx.lineTo(6*s,4); ctx.closePath(); outlineFill(k===1?'#c9a6ff':'#9fe8ff',2.2); ctx.restore(); } ctx.restore(); return; }
  if(o.k<0.32&&o.reg!==2){ cactusProp(x,y,0.65+s*0.3); return; }
  ctx.save(); ctx.translate(x,y); softShadow(ctx,0,8,o.r*1.1,o.r*0.35,0.3);
  ctx.beginPath(); ctx.moveTo(-o.r,6); ctx.quadraticCurveTo(-o.r*0.9,-o.r*0.8,-o.r*0.2,-o.r*0.9); ctx.quadraticCurveTo(o.r*0.8,-o.r,o.r,6); ctx.closePath();
  outlineFill(o.reg===1?'#d98a5e':(o.reg===2?'#9a8a7c':(o.reg===3?'#e6c26a':'#c9a878')),2.6);
  ctx.fillStyle='rgba(255,255,255,.25)'; ctx.beginPath(); ctx.ellipse(-o.r*0.3,-o.r*0.45,o.r*0.3,o.r*0.15,-0.4,0,6.28); ctx.fill();
  if(o.reg===2&&o.k>0.7){ starPath(o.r*0.3,-o.r*0.2,4,0.3); outlineFill('#ffe34c',1.4); }
  ctx.restore(); }
function wPlate(x,y,s,col){ ctx.font='800 11px '+FONT; const w=Math.max(54,ctx.measureText(s).width+16); woodPlate(x-w/2,y-10,w,20); T(s,x,y,11,col||'#fff4c8','center',3); }
function wDrawPoi(p,t){ const x=p.x, y=p.y, j=save.j; if(p.cv) return cvDrawPoi(p,t); if(p.dr) return p.dr(p,t); if(p.tw&&townDrawPoi(p,t)) return; if(p.k==='a1') return a1DrawPoi(p,t); if(p.k==='awgate') return; if(p.k==='centr') return cvDrawEntrance(t,true);
  if(p.k==='town'){ for(const [dx,w,hh,c] of[[-60,40,46,'#ffb3a0'],[-14,46,60,'#c98f5a'],[38,38,42,'#9fb4c8']]){ rr(x+dx,y-hh,w,hh,4); outlineFill(c,2.6); ctx.beginPath(); ctx.moveTo(x+dx-4,y-hh); ctx.lineTo(x+dx+w/2,y-hh-16); ctx.lineTo(x+dx+w+4,y-hh); ctx.closePath(); outlineFill('#8a5a38',2.4); rr(x+dx+w/2-6,y-18,12,18,2); outlineFill('#5a3e2a',2); }
    wPlate(x,y-96,'마을 · '+TOWN_NAME[townLv()-1]); return; }
  if(p.k==='shop'){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,14,46,10,0.3); rr(-40,-22,80,26,4); outlineFill('#b9763e',2.6); ctx.beginPath(); ctx.moveTo(-38,-22); ctx.quadraticCurveTo(-38,-60,0,-62); ctx.quadraticCurveTo(38,-60,38,-22); ctx.closePath(); outlineFill('#fff4dc',2.6);
    ctx.strokeStyle='rgba(200,120,80,.6)'; ctx.lineWidth=3; for(const xx of[-20,0,20]){ ctx.beginPath(); ctx.moveTo(xx,-22); ctx.lineTo(xx*0.9,-58); ctx.stroke(); }
    for(const xx of[-26,26]){ ctx.beginPath(); ctx.arc(xx,6,11,0,6.28); outlineFill('#8a5a38',2.4); ctx.beginPath(); ctx.arc(xx,6,3,0,6.28); ctx.fillStyle=INK; ctx.fill(); } ctx.restore(); wPlate(x,y-76,'상점 마차'); return; }
  if(p.k==='camp'){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,8,26,7,0.3); if(p.star){ ctx.beginPath(); ctx.ellipse(0,0,26,10,0,0,6.28); outlineFill('#9fe8ff',2.4); for(let k=0;k<3;k++){ starPath(-10+k*10,-10-Math.abs(Math.sin(t*3+k))*14,4,t); outlineFill('#fff',1.2); } }
    else { for(const a of[-0.4,0.4]){ ctx.save(); ctx.rotate(a); rr(-16,-3,32,7,3); outlineFill('#8a5a38',2); ctx.restore(); } const fl=1+Math.sin(t*12)*0.1; ctx.beginPath(); ctx.moveTo(-10,0); ctx.quadraticCurveTo(-12,-18*fl,0,-30*fl); ctx.quadraticCurveTo(12,-18*fl,10,0); ctx.closePath(); outlineFill('#ffb347',2.2); ctx.beginPath(); ctx.moveTo(-5,0); ctx.quadraticCurveTo(0,-14*fl,5,0); ctx.closePath(); ctx.fillStyle='#fff2a0'; ctx.fill(); }
    ctx.restore(); wPlate(x,y-48,p.star?'별빛 샘':'모닥불'); return; }
  if(p.k==='side'&&p.sd.id==='s4') return joDrawGatePoi(p,t);
  if(p.k==='jback') return joDrawBackPoi(p,t);
  if(p.k==='jchest'){ jDrawChest(x,y,1.5,t,!!save.w.jo.chest); wPlate(x,y-50,'고을 상자',save.w.jo.chest?'#d8f5c0':'#fff4c8'); return; }
  if(p.k==='jyard'){ joDrawYard(p.x+30,p.y,t); wPlate(p.x+30,p.y-112,save.w.jo.boss?'관아 마당':'관아 마당 · 구미호','#d8f0ff'); return; }
  if(p.k==='jwit'){ joDrawNpc(3,x,y-20,t,1.15); wPlate(x,y-68,'금고 주인 호킨스','#fff4c8'); if(!lowfx()){ const pu=Math.sin(t*4)*2; ctx.save(); ctx.translate(x+18,y-58+pu); rr(-9,-8,18,13,5); outlineFill('#fff',1.8); T(save.w.jo.wit?'…':'!',0,-2,10,INK,'center',0); ctx.restore(); } return; }
  if(p.k==='jclue'){ joDrawClue(p.i,x,y,t); wPlate(x,y-40,'단서 · '+JO_CLUE[p.i].n,'#d8f0ff'); return; }
  if(p.k==='jshop'){ joDrawStall(x,y-30,t); wPlate(x,y-112,'방물장수 장터','#fff4c8'); return; }
  if(p.k==='jnpc'){ joDrawNpc(p.i===2?4:p.i,x,y-20,t,1.15); wPlate(x,y-66,JO_NPC[p.i].n,'#fff4c8'); if(!lowfx()){ const pu=Math.sin(t*4+p.i)*2; ctx.save(); ctx.translate(x+18,y-56+pu); rr(-9,-8,18,13,5); outlineFill('#fff',1.8); T('…',0,-2,10,INK,'center',0); ctx.restore(); } return; }
  if(p.k==='jbchest'){ jDrawChest(x,y,1.8,t,!!save.w.jo.bchest); wPlate(x,y-56,'구미호 보물 상자',save.w.jo.bchest?'#d8f5c0':'#d8f0ff'); return; }
  if(p.k==='jtown'){ wPlate(x,y,'도깨비 고을 · 장터 (안전)','#d8f5c0'); return; }
  if(p.k==='side'){ const sd=p.sd, done=!!j.side[sd.id], bob=done?0:Math.sin(t*3+x)*2; ctx.save(); ctx.globalAlpha=done?0.65:1;
    if(sd.k==='treasure') jDrawChest(x,y+bob,1.3,t,done); else if(sd.k==='cave') drawCaveIcon(x,y+bob-6,0.95,t); else jDrawGate(x,y+bob,1.1,t,jLv()>=sd.lv); ctx.restore();
    wPlate(x,y-52,sd.k==='gate'?'낡은 문틀 · '+sd.g:sd.n,done?'#d8f5c0':'#fff4c8'); return; }
  if(p.k==='gate'||p.k==='back'){ ctx.save(); const pu=0.5+0.5*Math.sin(t*3); ctx.beginPath(); ctx.ellipse(x,y+10,60+pu*6,22+pu*3,0,0,6.28); ctx.fillStyle='rgba(180,140,255,'+(0.22+0.12*pu)+')'; ctx.fill(); ctx.restore();
    jDrawGate(x,y,1.9,t,true); wPlate(x,y-72,p.k==='gate'?'차원의 문 · 별나라':'황야로 가는 문'); return; }
  if(p.k==='schest'){ HW.drawAlienCrate(ctx,x,y,1.4,t); wPlate(x,y-50,'별나라 무기 상자'); return; }
  if(p.k==='hide'){ const i=p.i, c=J_LIST[i], cau=!!j.caught[i], open=jChOpen(c.ci);
    ctx.save(); ctx.translate(x,y); softShadow(ctx,0,12,44,10,0.3);
    rr(-34,-40,68,44,4); outlineFill(cau?'#a88a6a':'#8a5a38',2.6); ctx.beginPath(); ctx.moveTo(-40,-40); ctx.lineTo(0,-62); ctx.lineTo(40,-40); ctx.closePath(); outlineFill('#6a4428',2.6);
    rr(-8,-22,16,26,2); outlineFill('#3b2a2a',2);
    ctx.save(); ctx.translate(22,-24); ctx.rotate(0.06); rr(-11,-14,22,28,2); outlineFill('#fff4dc',1.8); ctx.beginPath(); ctx.arc(0,-2,6,0,6.28); ctx.fillStyle=c.col; ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore();
    let sa=1; if(WD.stamp&&!WD.stamp.star&&WD.stamp.i===i){ sa=clamp((WD.stamp.t-0.3)/0.5,0,1); }
    if(cau&&sa>0){ const sc=WD.stamp&&WD.stamp.i===i?1+1.5*(1-sa):1; ctx.save(); ctx.translate(0,-22); ctx.rotate(-0.22); ctx.scale(sc,sc); ctx.globalAlpha=sa; rr(-38,-12,76,24,5); ctx.fillStyle='rgba(255,255,255,.75)'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='#2f7a3f'; ctx.stroke(); T('CAUGHT',0,1,15,'#2f7a3f','center',0); ctx.restore(); }
    ctx.restore();
    wPlate(x,y-80,(cau?'생포 · ':'은신처 · ')+c.name+(open||cau?'':' · Lv'+J_CH[c.ci].lv),cau?'#d8f5c0':(open?'#fff4c8':'#ffd0a0')); return; }
}
function wDrawGateHidden(t){ const d=Math.hypot(WD.h.x-W_GATE.x,WD.h.y-W_GATE.y); if(d>560) return; const a=clamp(1-(d-W_GATE_SEE)/330,0,1)*0.8;
  ctx.save(); ctx.globalAlpha=a; for(let k=0;k<6;k++){ const ang=t*1.4+k*1.05, r=26+10*Math.sin(t*2+k); starPath(W_GATE.x+Math.cos(ang)*r,W_GATE.y-20+Math.sin(ang)*r*0.6,4,t); outlineFill('#e9d8ff',1.2); } ctx.restore(); }
function wDrawFoe(e,t){ MUTE++; try{ return wDrawFoe_0(e,t); } finally { MUTE--; } }
function wDrawFoe_0(e,t){ if(e.rk) return rdDrawFoe(e,t); if(e.a1k) return a1DrawFoe(e,t); if(e.cv) return cvDrawFoe(e,t); if(e.jk) return joDrawFoe(e,t); ctx.save(); if(e.hit>0) ctx.globalAlpha=0.7;
  if(e.star){ const b=Math.sin(t*5+e.ph)*3; ctx.translate(e.x,e.y); softShadow(ctx,0,14,14,5,0.3); ctx.translate(0,b);
    ctx.beginPath(); ctx.ellipse(0,0,14,15,0,0,6.28); outlineFill(e.col,2.6); for(const sx of[-5,5]){ ctx.beginPath(); ctx.moveTo(sx,-13); ctx.lineTo(sx*1.8,-24); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); ctx.beginPath(); ctx.arc(sx*1.8,-25,3,0,6.28); outlineFill('#ffe34c',1.4); }
    ctx.beginPath(); ctx.arc(-4*e.face,-2,4,0,6.28); ctx.arc(5*e.face,-2,4,0,6.28); ctx.fillStyle='#fff'; ctx.fill(); ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(-3*e.face,-1.5,1.8,0,6.28); ctx.arc(6*e.face,-1.5,1.8,0,6.28); ctx.fill(); }
  else { ctx.translate(e.x,e.y); if(e.face<0) ctx.scale(-1,1); drawOutlaw(0,-2,e.lead?1.15:0.95,e.col,e.reg===2?{miner:true}:(e.lead?{hat:'#3f3a4a',hat2:'#5a5266'}:{})); }
  ctx.restore();
  if(e.hp<e.max){ const w=30; ctx.fillStyle=INK; ctx.fillRect(e.x-w/2-1,e.y-(e.lead?46:40),w+2,6); ctx.fillStyle='#8fe3a8'; ctx.fillRect(e.x-w/2,e.y-(e.lead?45:39),w*clamp(e.hp/e.max,0,1),4); } }
function wDrawBoss(b,t){ ctx.save(); if(b.hit>0) ctx.globalAlpha=0.75; softShadow(ctx,b.x,b.y+46,50,12,0.35); HW.drawUFO(ctx,b.x,b.y,1.05,t);
  ctx.translate(b.x,b.y-18); drawOutlaw(0,-6,0.9,'#ffb3f0',{shadow:false,hat:'#4b4458',hat2:'#65597a'}); ctx.restore();
  wPlate(b.x,b.y-74,b.act?'은하 무법자 코메트':'수배 · 은하 무법자 코메트','#ffd8f8');
  if(b.act){ const w=Math.min(300,W-120); bar(W/2-w/2+WD.cam.x,TOP+30+WD.cam.y,w,10,b.hp/b.max,'#c9a6ff'); } }
function wDrawArrow(tg,t){ if(!tg) return; const sx=(tg.x-WD.cam.x)*VIEW_SCALE, sy=(tg.y-WD.cam.y)*VIEW_SCALE, m=34; if(sx>m&&sx<W-m&&sy>m+40&&sy<H-m) return;
  const cx=W/2, cy=H/2, dx=sx-cx, dy=sy-cy, k=Math.min((W/2-m)/Math.abs(dx||1e-6),(H/2-m-20)/Math.abs(dy||1e-6)), ax=cx+dx*k; let ay=cy+dy*k+10; { const mw=Math.min(150,Math.round(W*0.2)), mb=50+Math.round(mw*WMAPS[WD.map].h/WMAPS[WD.map].w)+44; if(ax>W-mw-40&&ay<mb) ay=mb; } const a=Math.atan2(dy,dx), pu=Math.sin(t*6)*3;
  ctx.save(); ctx.translate(ax-Math.cos(a)*pu,ay-Math.sin(a)*pu); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(18,0); ctx.lineTo(-6,-13); ctx.lineTo(-1,0); ctx.lineTo(-6,13); ctx.closePath(); outlineFill('#ffe34c',3); ctx.restore();
  const dist=Math.round(Math.hypot(tg.x-WD.h.x,tg.y-WD.h.y)/10); const lx=clamp(ax-Math.cos(a)*40,70,W-70), ly=clamp(ay-Math.sin(a)*30,TOP+60,H-24);
  T(tg.n+' · '+dist+'m',lx,ly,11,'#fff7d0','center',3.4); }
function wDrawHud(t){ const h=WD.h, x=10, xb=jXpBar(), hud=uiHud({hp:h.hp,max:h.maxHp,lv:xb.l,xf:xb.f,coins:save.bank}), y=hud.y+hud.h-56;
  const G=wGun(), tx=gQsShow()?64:x+8; if(h.reload>0) T('장전 중…',tx,y+66,10.5,'#fff7d0','left',3);
  const gw=save.gear; if(gw&&(WD.cv||gw.wh)) T((WD.cv?'선인장 동굴 '+WD.cv+'층 · ':'')+'호루라기 '+gw.wh+(COARSE?'':' (H)'),tx,y+(h.reload>0?80:66),10.5,'#fff7d0','left',3);
}
let W_MINI={};
function wMiniBase(map,mw,mh){ const k=map+mw+(cvF(map)?(cvShortOpen()?'o':'c'):''); if(W_MINI[k]) return W_MINI[k]; if(cvF(map)) return (W_MINI[k]=cvMiniBase(cvF(map),mw,mh)); const M=WMAPS[map], [c,x]=mkCanvas(mw,mh,2);
  withCtx(x,()=>{ for(let gy=0;gy<M.h;gy+=100) for(let gx=0;gx<M.w;gx+=100){ const r=wRegAt(map,gx+50,gy+50); ctx.fillStyle=W_GC[r][0]; ctx.fillRect(gx/M.w*mw,gy/M.h*mh,100/M.w*mw+0.6,100/M.h*mh+0.6); }
    if(map==='jo'){ joMiniDeco(mw,mh); return; }
    if(map==='town'){ townMiniDeco(mw,mh); return; }
    if(awMap(map)){ awMiniDeco(mw,mh,map); return; }
    if(map==='rdd'||map==='rdf'){ rdMiniDeco(mw,mh,map); return; }
    if(map==='wild'){ ctx.strokeStyle='rgba(90,60,40,.35)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(1500/M.w*mw,0); ctx.lineTo(1500/M.w*mw,mh); ctx.moveTo(2800/M.w*mw,0); ctx.lineTo(2800/M.w*mw,mh); ctx.moveTo(2800/M.w*mw,1250/M.h*mh); ctx.lineTo(mw,1250/M.h*mh); ctx.stroke(); } });
  return (W_MINI[k]=c); }
function wDrawMini(t){ const map=WD.map, M=WMAPS[map], mw=Math.min(150,Math.round(W*0.2)), mh=Math.round(mw*M.h/M.w), x=W-mw-10, y=(typeof miniHudBottom==='function'?miniHudBottom():50), sx=mw/M.w, sy=mh/M.h, w=save.w; WD.miniRect={x,y,w:mw,h:mh+26};
  ctx.save(); uiMiniFrame(x,y,mw,mh); ctx.drawImage(wMiniBase(map,mw,mh),x,y,mw,mh);
  const C=wCellSz(map), S=w.seen[map]||{}; ctx.fillStyle=WD.cv?'rgba(15,10,15,.82)':'rgba(40,30,50,.62)'; if(map==='rdd'||map==='rdf'){ ctx.fillStyle='#e0703a'; for(const e of WD.en) if(!e.dead){ ctx.fillRect(x+e.x*sx-1.5,y+e.y*sy-1.5,e.elite?5:3,e.elite?5:3); } } else if(map!=='town') for(let gy=0;gy*C<M.h;gy++) for(let gx=0;gx*C<M.w;gx++) if(!S[gx+','+gy]) ctx.fillRect(x+gx*C*sx,y+gy*C*sy,C*sx+0.5,C*sy+0.5);
  if(map==='wild'){ ctx.fillStyle='rgba(30,22,18,.5)'; if(!wRegOpen(1)) ctx.fillRect(x+W_BX1*sx,y,(W_BX2-W_BX1)*sx,mh); if(!wRegOpen(2)) ctx.fillRect(x+W_BX2*sx,y,(M.w-W_BX2)*sx,W_BY*sy); if(!wRegOpen(3)) ctx.fillRect(x+W_BX2*sx,y+W_BY*sy,(M.w-W_BX2)*sx,(M.h-W_BY)*sy);
    if(wGateOn()&&!wRegOpen(2)){ ctx.fillStyle='rgba(200,180,120,.35)'; ctx.fillRect(x+W_BX2*sx,y,(M.w-W_BX2)*sx,W_COR_Y*sy); }
    ctx.strokeStyle='rgba(80,40,20,.8)'; ctx.lineWidth=1.4; ctx.setLineDash([3,2]);
    if(!wRegOpen(1)){ ctx.beginPath(); ctx.moveTo(x+W_BX1*sx,y); ctx.lineTo(x+W_BX1*sx,y+mh); ctx.stroke(); }
    if(!wRegOpen(2)||!wRegOpen(3)){ ctx.beginPath(); ctx.moveTo(x+W_BX2*sx,y); ctx.lineTo(x+W_BX2*sx,y+mh); ctx.stroke(); }
    if(!wRegOpen(3)){ ctx.beginPath(); ctx.moveTo(x+W_BX2*sx,y+W_BY*sy); ctx.lineTo(x+mw,y+W_BY*sy); ctx.stroke(); }
    ctx.setLineDash([]); }
  const dot=(px,py,r,col)=>{ ctx.beginPath(); ctx.arc(x+px*sx,y+py*sy,r,0,6.28); ctx.fillStyle=col; ctx.fill(); ctx.lineWidth=1; ctx.strokeStyle=INK; ctx.stroke(); };
  for(const p of wPois()){ if(p.k==='hide'||p.k==='jtown') continue; if(map!=='town'&&!wSeen(map,p.x,p.y)&&p.k!=='town'&&p.k!=='gate'&&p.k!=='jback') continue; if(map==='wild'&&!wAllowed(p.x,p.y)&&p.k!=='gate') continue; dot(p.x,p.y,2.6,p.k==='shop'?'#fff4dc':(p.k==='camp'?'#ffb347':(p.k==='gate'||p.k==='back'||p.k==='jback'||(p.k==='side'&&p.sd.id==='s4')?'#c9a6ff':'#ffe34c'))); }
  if(map==='wild'){ const CV=save.cave; if(CV&&CV.found) dot(CV_ENT.x,CV_ENT.y,3,'#c9a878'); else if(CV&&CV.rum){ ctx.beginPath(); ctx.arc(x+(CV_ENT.x+80)*sx,y+(CV_ENT.y+90)*sy,9,0,6.28); ctx.setLineDash([3,3]); ctx.strokeStyle='#fff4c8'; ctx.lineWidth=1.6; ctx.stroke(); ctx.setLineDash([]); T('?',x+(CV_ENT.x+80)*sx,y+(CV_ENT.y+90)*sy,10,'#fff4c8','center',2); }
    for(let i=0;i<jIdx()&&i<J_N;i++) if(wAllowed(W_HIDE[i][0],W_HIDE[i][1])) dot(W_HIDE[i][0],W_HIDE[i][1],2.2,'#8fe3a8');
    if(wGateOn()&&!w.gate.found&&w.gate.hint){ ctx.beginPath(); ctx.arc(x+(W_GATE.x-120)*sx,y+(W_GATE.y+80)*sy,9,0,6.28); ctx.setLineDash([3,3]); ctx.strokeStyle='#e9d8ff'; ctx.lineWidth=1.6; ctx.stroke(); ctx.setLineDash([]); T('?',x+(W_GATE.x-120)*sx,y+(W_GATE.y+80)*sy,10,'#e9d8ff','center',2); } }
  if(awMap(map)) awMiniMarks(x,y,sx,sy,t);
  const tg=wTarget(); if(tg){ const pu=2.5+Math.sin(t*6)*1.2; ctx.beginPath(); ctx.arc(x+tg.x*sx,y+tg.y*sy,pu+1.5,0,6.28); ctx.fillStyle='#ff6a4a'; ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle='#fff'; ctx.stroke(); }
  ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=1; ctx.strokeRect(x+WD.cam.x*sx,y+WD.cam.y*sy,VW()*sx,VH()*sy);
  dot(WD.h.x,WD.h.y,3.4,'#79d9a2');
  ctx.restore();
  T((WD.cv?'선인장 동굴 '+WD.cv+'층':joMapName(map,WD.h.x,WD.h.y)),x+mw/2,y+mh+11,10.5,'#fff7d0','center',3);
  if(tg) T('목표: '+tg.n,x+mw/2,y+mh+25,10,'#ffe9a0','center',3); }
function wDrawLocks(t,x0,x1,y0,y1){
  const segs=wLockSegs();
  if(WD.unlock&&WD.unlock.t<1.8&&WD.unlock.seg){ const u=WD.unlock; segs.push(Object.assign({},u.seg,{fade:u.t})); }
  for(const s of segs){
    const minx=Math.min(s.x0,s.x1)-40, maxx=Math.max(s.x0,s.x1)+40, miny=Math.min(s.y0,s.y1)-40, maxy=Math.max(s.y0,s.y1)+40;
    if(maxx<x0||minx>x1||maxy<y0||miny>y1) continue;
    wDrawFence(s,t);
  }
}
function wDrawFence(s,t){
  const fade=s.fade!=null, a=fade?clamp(1-s.fade/1.3,0,1):1; if(a<=0) return;
  const vert=Math.abs(s.x1-s.x0)<1, len=vert?s.y1-s.y0:s.x1-s.x0, n=Math.max(2,Math.round(Math.abs(len)/66));
  const pt=i=>({x:vert?s.x0:s.x0+len*i/n,y:vert?s.y0+len*i/n:s.y0});
  ctx.save(); ctx.globalAlpha=a;
  for(const off of[-5,5]){ ctx.beginPath();
    for(let i=0;i<=n;i++){ const p=pt(i), wob=Math.sin(i*1.15+t*2.2)*2.2, x=p.x+(vert?wob*0.2:0)+ (vert?off:0), y=p.y+(vert?0:wob*0.2)+(vert?0:off); i?ctx.lineTo(x,y):ctx.moveTo(x,y); }
    ctx.strokeStyle=fade?'#c9a070':'#6a4428'; ctx.lineWidth=2.6; ctx.stroke(); }
  if(fade){ for(let i=0;i<=n;i+=2){ const p=pt(i), q=s.fade, ang=(vert?-1:1)*q*2.4; ctx.save(); ctx.translate(p.x+(vert?-1:0)*q*36,p.y-q*28); ctx.rotate(ang); ctx.strokeStyle='#8a5a38'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(-10,0); ctx.lineTo(10,0); ctx.stroke(); starPath(0,-6,4,q*6); ctx.globalAlpha=a*0.9; outlineFill('#ffe34c',1.2); ctx.restore(); } }
  for(let i=0;i<=n;i++){ const p=pt(i);
    rr(p.x-4,p.y-22,8,30,2); outlineFill('#6a4428',2.2); ctx.beginPath(); ctx.arc(p.x,p.y-24,5.2,0,6.28); outlineFill('#8a5a38',2);
    if(!fade&&i%5===2){ const sx=vert?p.x-40:p.x, sy=vert?p.y-6:p.y-40;
      woodPlate(sx-38,sy-22,76,38); T('Lv'+s.lv+' 필요',sx,sy-7,12,'#ffe34c','center',3); T(s.n,sx,sy+9,9.5,'#fff4c8','center',2.4);
      starPath(sx-30,sy-7,6,0); outlineFill('#ffe34c',1.5); }
  }
  ctx.restore();
}
// 오프닝: 게시판 전단 → 황야로 나가요
function wOpening(){ if(a1New()) return a1Start(); jInit(); toWild({heal:true}); const bn=jPost(0);
  showOv('<div class="board paper" style="max-width:600px"><div class="plank wood">마을 게시판에 새 전단!</div><div class="boardIn"><div style="display:flex;gap:12px;align-items:center"><img src="'+posterImg(bn,92,130)+'" style="width:80px;height:113px"><div style="flex:1;text-align:left">'+
    '<b style="font-size:17px">현상수배: '+bn.name+'</b><p style="margin:4px 0;font-size:13.5px">'+J_LIST[0].story+' 마을 사람들이 판초를 찾아왔어요.</p>'+
    '<p style="margin:4px 0;font-size:13.5px"><b>「좋아, 내가 잡아 올게!」</b></p><p class="mini" style="margin:2px 0">넓은 황야를 돌아다니며 은신처를 찾아요 · 노란 화살표가 다음 은신처를 가리켜요</p></div></div></div>'+
    '<button class="big" id="bClose">황야로 나간다!</button></div>','center');
  $('bClose').onclick=()=>{ audioInit(); sfx.click(); save.j.started=true; persist(); hideOv(); }; }
window.__w={wOpening,wCamSnap,tp:(x,y)=>{ WD.h.x=x; WD.h.y=y; wCamSnap(); CAM.x=WD.cam.x; CAM.y=WD.cam.y; },get WD(){ return WD; },WMAPS,W_HIDE,W_SIDE,W_SHOP,W_CAMP,W_GATE,W_TOWN,W_BX1,W_BX2,W_BY,W_COR_Y,S_ARR,S_BACK,S_BOSS,S_CAMP,W_STAT,toWild,wInitSave,wPois,wTarget,wGateOn,wCaughtN,wEnterStar,wLeaveStar,wPause,wDie,wSpawn,wKill,wBossDown,wStash,wOn,wGun,wObs,wRegAt,wSeen,wAllowed,wRegOpen,wSafeSpot,wLockSegs,wGatePath,wNoteLocks,wPlayUnlock,stepWild,drawWild,wDyn,wRoll,get near0(){ return wNear0; },set near0(v){ wNear0=v; }};
