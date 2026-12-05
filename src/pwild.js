
/* =================== v16: 넓은 황야 (자유 이동) + 차원 1곳 · 별나라 ===================
   길 지도(v15) 대신, 화면보다 훨씬 큰 황야를 판초가 자유롭게 돌아다녀요.
   · 떠돌이 무법자 무리와 실시간 싸움 (총은 가까운 적 자동 · 구르기 · 폭탄)
   · 수배범 은신처: 지금 목표 하나만 보여요 → 생포하면 CAUGHT 도장 + 다음 은신처가 드러나요
   · 상점 마차 · 모닥불 · 보물 · 동굴 입구(예전 동굴 재사용)
   · 숨은 차원의 문 (수배범 3명을 잡으면 생기고, 가까이 가야 발견) → 별나라
   · 별나라: 보라빛 땅 · 외계 꼬마들 · 두목 「은하 무법자 코메트」 · 새 무기 · 돌아가는 문
   window.__jMap = 예전(v15) 길 지도 장면 그대로 — 예전 테스트용 */
const WL_V=1;
const WMAPS={wild:{w:4200,h:2400,name:'넓은 황야'},star:{w:2600,h:1800,name:'별나라'}};
const W_TOWN={x:250,y:1200};
const W_HIDE=[[900,700],[1150,1650],[620,1950],[1800,520],[2300,1300],[2000,2020],[3150,380],[3600,820],[3300,1060],[3000,1560],[3480,1760],[3900,1460],[3220,2120],[3720,2160],[4020,1960]];
const W_SIDE={s0:[520,600],s1:[1000,280],s2:[1380,2160],s3:[2460,340],s4:[1720,1520],s5:[2560,2220],s6:[2960,820],s8:[3880,2280]};
const W_SHOP=[[1320,1180],[2640,920],[3620,1320]];
const W_CAMP=[[700,1320],[2200,1720],[3380,1320]];
const W_GATE={x:3820,y:360}, W_GATE_NEED=3, W_GATE_SEE=230;
const S_ARR={x:340,y:900}, S_BACK={x:180,y:900}, S_BOSS={x:2180,y:760}, S_CAMP={x:1150,y:1350};
const S_WEPS=['crystal','orb','beam','goo','hole','ufo'];
const WILD_GROUPS=[[650,900,2],[1000,1400,3],[1250,450,3],[450,1750,2],[1750,900,3],[2100,420,3],[2450,1650,4],[1850,1850,3],[2950,560,4],[3500,520,4],[3400,880,3],[3100,1820,4],[3700,1900,4],[4000,1650,4],[3300,1450,3]];
const STAR_GROUPS=[[800,500,3],[900,1400,3],[1500,900,4],[1700,380,3],[1800,1500,4],[2400,1400,3]];
const W_RN=['모래 황야','붉은 협곡','광산 언덕','전설의 땅','별나라'];
const W_GC=[['#f2da98','#efd592'],['#eebf8c','#eab784'],['#d2c2a8','#cdbca2'],['#f5e19c','#f2dc94'],['#5b4a8c','#59488a']];
const W_EC=['#9fd0ff','#ffb36b','#8f7fd0','#e0b040','#7ff0c8'];
function wOn(){ return jOn()&&!window.__jMap; }
function wRegAt(map,x,y){ if(map==='star') return 4; if(x<1500) return 0; if(x<2800) return 1; return y<1250?2:3; }
function wCaughtN(){ return save.j?Object.keys(save.j.caught||{}).length:0; }
function wGateOn(){ return wCaughtN()>=W_GATE_NEED; }
function wCellSz(){ return 300; }

/* ---- 저장 · v15 이어하기 ---- */
function wInitSave(){
  let w=save.w;
  if(!w||typeof w!=='object'||w.v!==WL_V){
    w={v:WL_V,map:'wild',x:W_TOWN.x+140,y:W_TOWN.y+30,hp:0,camp:{map:'wild',x:W_TOWN.x+140,y:W_TOWN.y+30},seen:{wild:{},star:{}},gate:{found:0,entered:0,hint:0},star:{boss:0,chest:0},kills:0,migr:0};
    // v15 에서 넘어오면: 잡은 은신처 · 열어 본 샛길 주변은 이미 가 본 곳으로
    const j=save.j; if(j&&(wCaughtN()>0||Object.keys(j.side||{}).length)){ w.migr=1;
      for(const i in j.caught){ const p=W_HIDE[i]; if(p) wSeeAt(w,'wild',p[0],p[1],350); }
      for(const id in j.side){ const p=W_SIDE[id]; if(p) wSeeAt(w,'wild',p[0],p[1],250); } }
    save.w=w;
  }
  w.seen=w.seen||{}; w.seen.wild=w.seen.wild||{}; w.seen.star=w.seen.star||{};
  w.gate=Object.assign({found:0,entered:0,hint:0},w.gate||{}); w.star=Object.assign({boss:0,chest:0},w.star||{});
  if(!WMAPS[w.map]) w.map='wild'; if(w.map==='star'&&!w.gate.entered) w.map='wild';
  w.camp=w.camp&&WMAPS[w.camp.map]?w.camp:{map:'wild',x:W_TOWN.x+140,y:W_TOWN.y+30};
  const M=WMAPS[w.map]; if(!(w.x>0&&w.x<M.w)) w.x=W_TOWN.x+140; if(!(w.y>0&&w.y<M.h)) w.y=W_TOWN.y+30;
  persist(); return w;
}
function wSeeAt(w,map,x,y,r){ const C=wCellSz(), S=w.seen[map]; for(let gy=Math.floor((y-r)/C);gy<=Math.floor((y+r)/C);gy++) for(let gx=Math.floor((x-r)/C);gx<=Math.floor((x+r)/C);gx++){ if(gx<0||gy<0) continue; const cx=(gx+0.5)*C, cy=(gy+0.5)*C; if(Math.hypot(cx-x,cy-y)<r+C*0.5) S[gx+','+gy]=1; } }
function wSeen(map,x,y){ const C=wCellSz(); return !!(save.w&&save.w.seen[map][Math.floor(x/C)+','+Math.floor(y/C)]); }

/* ---- 지형 (바위 · 선인장 · 별수정) : 200px 칸으로 나눠 가까운 것만 계산 ---- */
const W_OBS={};
function wKeep(map){
  if(map==='star') return [[S_ARR.x,S_ARR.y,200],[S_BACK.x,S_BACK.y,120],[S_BOSS.x,S_BOSS.y,320],[S_CAMP.x,S_CAMP.y,140]];
  const L=[[W_TOWN.x,W_TOWN.y,260],[W_GATE.x,W_GATE.y,160]];
  for(const p of W_HIDE) L.push([p[0],p[1],140]); for(const id in W_SIDE) L.push([W_SIDE[id][0],W_SIDE[id][1],120]);
  for(const p of W_SHOP) L.push([p[0],p[1],130]); for(const p of W_CAMP) L.push([p[0],p[1],120]); return L; }
function wObs(map){ if(W_OBS[map]) return W_OBS[map]; const M=WMAPS[map], rnd=seeded(map==='star'?77:31), L=[], C=160, keep=wKeep(map);
  for(let gy=0;gy<M.h;gy+=C) for(let gx=0;gx<M.w;gx+=C){ const a=rnd(), x=gx+20+rnd()*(C-40), y=gy+20+rnd()*(C-40), k=rnd(), r=15+rnd()*15; if(a>0.52) continue;
    if(x<70||y<70||x>M.w-70||y>M.h-70) continue; if(keep.some(p=>Math.hypot(p[0]-x,p[1]-y)<p[2])) continue;
    L.push({x,y,r,k,reg:wRegAt(map,x,y)}); }
  const G={}; for(const o of L){ const key=Math.floor(o.x/200)+','+Math.floor(o.y/200); (G[key]=G[key]||[]).push(o); }
  return (W_OBS[map]={L,G}); }
function wObsNear(x,y,fn){ const O=WD.obs, bx=Math.floor(x/200), by=Math.floor(y/200); for(let j=by-1;j<=by+1;j++) for(let i=bx-1;i<=bx+1;i++){ const a=O.G[i+','+j]; if(a) for(const o of a) fn(o); } }
function wPush(e,rad){ wObsNear(e.x,e.y,o=>{ const dx=e.x-o.x, dy=e.y-o.y, d=Math.hypot(dx,dy)||1, m=o.r*0.8+rad; if(d<m){ e.x=o.x+dx/d*m; e.y=o.y+dy/d*m; } });
  const M=WMAPS[WD.map]; e.x=clamp(e.x,24,M.w-24); e.y=clamp(e.y,30,M.h-24); }

/* ---- 장면 상태 ---- */
let WD=null, wNear0=null;
const W_STAT={draw:0,n:0,step:0};
function wGun(){ const c=(save.story&&stCarryOk(save.story.carry))?save.story.carry:'revolver'; const S=SPG[c]; return {id:c,g:GUNS[c]||(S&&S.g)||GUNS.revolver,base:stCarryBase(c)}; }
function wMaxHp(){ return 6+perm('hp'); }
function wNew(map,x,y){ const w=save.w, mh=wMaxHp();
  const h={x,y,dx:0,dy:0,face:1,aim:0,roll:0,rollMax:0.3,rdx:1,rvx:0,rvy:0,inv:0,hurt:0,step:0,recoil:0,blink:1,rollCd:0,dynCd:0,fireCd:0,mag:0,reload:0,hp:clamp(w.hp>0?w.hp:mh,1,mh),maxHp:mh,dynR:1};
  h.mag=wGun().g.mag||6;
  const groups=(map==='star'?STAR_GROUPS:WILD_GROUPS).map((p,gi)=>({id:gi,x:p[0],y:p[1],n:p[2],reg:wRegAt(map,p[0],p[1]),on:false,resp:0}));
  const D={map,h,cam:{x:0,y:0},en:[],groups,sh:[],esh:[],fx:[],coins:[],dyn:[],t:0,near:null,obs:wObs(map),boss:null,dead:false,saveT:0,seeT:0,reg:-1,banner:null,stamp:null,jRev:{},mvT:0,kills:0,gain:0};
  if(map==='star'&&!w.star.boss) D.boss={x:S_BOSS.x,y:S_BOSS.y,hx:S_BOSS.x,hy:S_BOSS.y,hp:1300,max:1300,r:44,act:false,t:0,ring:1.6,aim:1,sum:5,hit:0};
  return D; }
function toWild(o){
  o=o||{}; jInit(); const w=wInitSave(); SC='wild'; B=null; R=null; VS=null; paused=false; ctReset(); hideOv(); setTip('');
  $('mini').style.display='flex'; if($('pauseB')) $('pauseB').textContent='II';
  if(o.heal) w.hp=wMaxHp();
  WD=wNew(w.map,w.x,w.y); WD.near=wNear0; wCamSnap();
  setMusic(w.map==='star'?'desert':(REGIONS[Math.min(2,wRegAt('wild',w.x,w.y))].music||'desert'));
  if(J.stampPend>=0){ const s=J.stampPend; J.stampPend=-1; WD.stamp={i:s,t:0}; const n=jIdx();
    setTimeout(()=>{ if(SC==='wild'&&WD) jToast(n<J_N?'다음 은신처가 드러났어요: '+J_LIST[n].name:'모든 수배범 생포 완료!'); },900); }
  WD.flushAt=gT+(WD.stamp?2.4:0.5);
  if(o.banner) WD.banner={s:o.banner,sub:o.sub||'',t:0};
  if(window.__wLog) window.__wLog.push(['enter',w.map]);
}
function wStash(){ if(!WD||!save.w) return; const w=save.w; w.map=WD.map; w.x=Math.round(WD.h.x); w.y=Math.round(WD.h.y); w.hp=WD.h.hp; persist(); }
function wCamSnap(){ const M=WMAPS[WD.map], h=WD.h; WD.cam.x=clamp(h.x-W/2,0,Math.max(0,M.w-W)); WD.cam.y=clamp(h.y-H*0.55,0,Math.max(0,M.h-H)); }

/* ---- 장소 (POI) ---- */
function wPois(){ const L=[], w=save.w;
  if(WD.map==='star'){
    L.push({key:'back',k:'back',x:S_BACK.x,y:S_BACK.y,r:56});
    L.push({key:'scamp',k:'camp',x:S_CAMP.x,y:S_CAMP.y,r:56,star:1});
    if(w.star.boss&&!w.star.chest) L.push({key:'schest',k:'schest',x:S_BOSS.x,y:S_BOSS.y+40,r:50});
    return L; }
  L.push({key:'town',k:'town',x:W_TOWN.x,y:W_TOWN.y,r:80});
  W_SHOP.forEach((p,i)=>L.push({key:'shop'+i,k:'shop',x:p[0],y:p[1],r:62}));
  W_CAMP.forEach((p,i)=>L.push({key:'camp'+i,k:'camp',x:p[0],y:p[1],r:56}));
  for(const sd of J_SIDE){ const p=W_SIDE[sd.id]; if(!p||!jSideOpen(sd)) continue; L.push({key:sd.id,k:'side',sd,x:p[0],y:p[1],r:56}); }
  if(wGateOn()&&w.gate.found) L.push({key:'gate',k:'gate',x:W_GATE.x,y:W_GATE.y,r:64});
  const idx=jIdx(); for(let i=0;i<J_N;i++){ if(i>idx) break; L.push({key:'h'+i,k:'hide',i,x:W_HIDE[i][0],y:W_HIDE[i][1],r:62}); }
  return L; }
function wTarget(){ const w=save.w;
  if(WD.map==='star'){ if(!w.star.boss) return {x:S_BOSS.x,y:S_BOSS.y,n:'은하 무법자 코메트'}; if(!w.star.chest) return {x:S_BOSS.x,y:S_BOSS.y+40,n:'새 무기 상자'}; return {x:S_BACK.x,y:S_BACK.y,n:'황야로 가는 문'}; }
  const i=jIdx(); if(i<J_N) return {x:W_HIDE[i][0],y:W_HIDE[i][1],n:J_LIST[i].name,i};
  if(w.gate.found) return {x:W_GATE.x,y:W_GATE.y,n:'차원의 문'}; return null; }
function wTrigger(p){ const h=WD.h; wNear0=p.key; ctReset(); if(window.__wLog) window.__wLog.push(['poi',p.key]);
  if(p.k==='town') return wTownOv();
  if(p.k==='shop') return wShopOv();
  if(p.k==='camp') return wCampOv(p);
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
function wCampOv(p){ const h=WD.h, w=save.w; h.hp=h.maxHp; w.camp={map:WD.map,x:Math.round(p.x+40),y:Math.round(p.y+30)}; wStash(); sfx.coin();
  showOv('<div class="card paper" style="max-width:460px"><img src="'+iconFor('camp')+'" style="width:52px"><h2 style="margin:2px 0">'+(p.star?'별빛 샘':'모닥불')+'</h2><p>따뜻하게 쉬었어요 · 체력이 가득!<br><span class="mini">쓰러지면 여기서 다시 일어나요</span></p><button class="big" id="bClose">좋아요</button></div>','center');
  $('bClose').onclick=wClose; }
function wGateOv(){ const w=save.w;
  showOv('<div class="board paper" style="max-width:560px"><div class="plank wood">차원의 문 · 별나라</div><div class="boardIn"><div style="display:flex;gap:12px;align-items:center"><img src="'+jGateImg()+'" style="width:80px;height:80px"><div style="flex:1;text-align:left">'+
    '<b style="font-size:16px">밤하늘 조각이 소용돌이쳐요</b><p style="margin:4px 0;font-size:13px">문 너머는 보랏빛 땅 <b>별나라</b>. 외계 꼬마들 사이에 우주 무법자가 숨어 있대요.</p><p class="mini" style="margin:2px 0">두목을 잡으면 처음 보는 별나라 무기 · 언제든 문으로 돌아올 수 있어요</p></div></div></div>'+
    '<div class="row"><button class="big" id="wEnter" style="flex:1.4;margin:0">들어가기!</button><button class="big sm" id="bClose" style="flex:1;margin:0">나중에</button></div></div>','center');
  $('wEnter').onclick=()=>{ audioInit(); sfx.click(); wEnterStar(); }; $('bClose').onclick=wClose; }
function wBackOv(){ showOv('<div class="card paper" style="max-width:460px"><img src="'+jGateImg()+'" style="width:64px"><h2 style="margin:2px 0">황야로 가는 문</h2><p>문 너머로 모래바람 냄새가 나요.</p><div class="row"><button class="big" id="wBack" style="flex:1.3;margin:0">황야로 돌아가기</button><button class="big sm" id="bClose" style="flex:1;margin:0">더 둘러볼래요</button></div></div>','center');
  $('wBack').onclick=()=>{ sfx.click(); wLeaveStar(); }; $('bClose').onclick=wClose; }
function wEnterStar(){ const w=save.w; w.gate.entered=1; w.map='star'; w.x=S_ARR.x; w.y=S_ARR.y; w.hp=WD?WD.h.hp:wMaxHp(); wNear0=null; persist(); sfx.win(); toWild({banner:'별나라에 도착!',sub:'두목 「은하 무법자 코메트」를 찾아요'}); }
function wLeaveStar(){ const w=save.w; w.map='wild'; w.x=W_GATE.x-60; w.y=W_GATE.y+90; w.hp=WD?WD.h.hp:wMaxHp(); wNear0='gate'; persist(); toWild({banner:'넓은 황야로 돌아왔어요'}); }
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
  showOv('<div class="board paper" style="max-width:560px"><div class="plank wood">잠깐 쉬는 중 · '+(WD.map==='star'?'별나라':W_RN[wRegAt('wild',WD.h.x,WD.h.y)])+'</div><div class="boardIn">'+
    '<p style="text-align:center;margin:2px 0"><b>Lv'+jLv()+'</b> · 금고 $'+Math.floor(save.bank)+' · 생포 '+wCaughtN()+'/'+J_N+(t?' · 목표: '+t.n:'')+'</p>'+
    '<p class="mini" style="text-align:center;margin:2px 0">왼쪽 아래를 끌어 이동 · 총은 자동 · PC: WASD · Space 구르기 · Q 폭탄 · 화살표가 다음 목표를 가리켜요</p>'+
    '<div class="row"><button class="big sm" id="wHero" style="flex:1;margin:0">주인공 바꾸기</button><button class="big sm" id="wTownB" style="flex:1;margin:0">'+(WD.map==='star'?'처음 화면':'마을로 가기')+'</button></div>'+
    '</div><button class="big" id="bClose">계속하기</button></div>','center');
  $('bClose').onclick=()=>{ sfx.click(); res(); };
  $('wHero').onclick=()=>{ sfx.click(); jHeroPick(); const b=$('bClose'); if(b) b.onclick=()=>{ sfx.click(); res(); }; };
  $('wTownB').onclick=()=>{ sfx.click(); paused=false; wStash(); hideOv(); if(WD.map==='star') showModes(); else toVillage(); };
}
function wDie(){ const h=WD.h; WD.dead=true; ctReset(); sfx.lose(); if(window.__wLog) window.__wLog.push(['dead']);
  setTimeout(()=>{ if(SC!=='wild'||!WD) return;
    showOv('<div class="card paper" style="max-width:460px"><div class="logo" style="font-size:26px"><b>앗, 쓰러졌어요!</b></div><p>걱정 마요 · 금고는 그대로예요<br>마지막으로 쉰 '+(save.w.camp.map==='star'?'별빛 샘':'모닥불')+'에서 다시 일어나요</p><button class="big" id="bClose">다시 일어나기</button></div>','center');
    $('bClose').onclick=()=>{ sfx.click(); const c=save.w.camp; save.w.map=c.map; save.w.x=c.x; save.w.y=c.y; save.w.hp=wMaxHp(); wNear0=null; persist(); toWild(); }; },700); }

/* ---- 진행 ---- */
function wReveal(id){ const c=save.j&&save.j.ctl; if(!c||c[id]) return; c[id]=true; persist(); WD.jRev[id]=WD.t; WD.banner={s:id==='roll'?'새 버튼: 구르기!':'새 버튼: 폭탄!',sub:id==='roll'?'누르면 굴러서 피해요 · 구르는 동안 무적':'탭하면 적이 모인 곳에 던져요',t:0}; sfx.zone(); }
function wRoll(){ const h=WD.h; if(h.roll>0||h.rollCd>0||WD.dead) return; let m=ctMove(); if(Math.hypot(m.x,m.y)<0.1) m={x:h.face,y:0}; const l=Math.hypot(m.x,m.y)||1;
  h.rvx=m.x/l; h.rvy=m.y/l; h.rdx=h.rvx; h.roll=h.rollMax; h.inv=Math.max(h.inv,0.36); h.rollCd=0.9; sfx.roll(); }
function wDyn(x,y){ const h=WD.h; if(h.dynCd>0||WD.dead) return; h.dynCd=4.5; WD.dyn.push({x0:h.x,y0:h.y-10,x,y,t:0,d:0.5}); sfx.throw(); }
function wDynAuto(h){ const L=WD.en.filter(e=>!e.dead&&Math.hypot(e.x-h.x,e.y-h.y)<DYN_RANGE); let best=null,bs=0;
  for(const e of L){ const n=L.filter(q=>Math.hypot(q.x-e.x,q.y-e.y)<80).length; if(n>bs){ bs=n; best=e; } }
  if(best) return {x:best.x,y:best.y}; const b=WD.boss; if(b&&b.act&&Math.hypot(b.x-h.x,b.y-h.y)<DYN_RANGE+40) return {x:b.x,y:b.y};
  return {x:h.x+h.face*170,y:h.y}; }
function wSpawn(g){ g.on=true; const n=g.n, star=WD.map==='star';
  for(let k=0;k<n;k++){ const a=k/n*6.28+g.id, lead=k===0&&!star, hp=Math.round((star?48:26+g.reg*14)*(lead?1.7:1));
    WD.en.push({g:g.id,x:g.x+Math.cos(a)*50,y:g.y+Math.sin(a)*40,hx:g.x,hy:g.y,hp,max:hp,r:lead?17:14,col:W_EC[g.reg],reg:g.reg,lead,star,spd:(star?78:60+g.reg*8),fire:1+Math.random()*1.5,agg:false,hit:0,face:1,wt:Math.random()*3,wx:g.x,wy:g.y,ph:Math.random()*6}); } }
function wKill(e){ e.dead=true; WD.kills++; save.w.kills=(save.w.kills||0)+1; const v=Math.round((3+Math.random()*4)*(1+e.reg*0.4)*(e.lead?2:1));
  for(let k=0;k<(e.lead?3:1);k++) WD.coins.push({x:e.x+rand(-10,10),y:e.y+rand(-8,8),v:Math.ceil(v/(e.lead?3:1)),t:0});
  WD.fx.push({k:'poof',x:e.x,y:e.y,t:0}); sfx.hit();
  const g=WD.groups[e.g]; if(g&&!WD.en.some(q=>q.g===e.g&&!q.dead&&q!==e)){ g.on=false; g.resp=40; jXp(e.star?10:6,'wild'); jToast('무법자 무리를 물리쳤어요! 경험치 +'+(e.star?10:6)); } }
function wHurtHero(n){ const h=WD.h; if(h.inv>0||h.roll>0||WD.dead) return false; h.hp-=n; h.inv=1.0; h.hurt=0.3; sfx.hurt(); if(h.hp<=0){ h.hp=0; wDie(); } return true; }
function wFireAt(h,tx,ty,g){ const a=Math.atan2(ty-(h.y-6),tx-h.x), spd=Math.min(g.spd||540,820), dmg=(g.dmg||10)*(1+0.03*(jLv()-1));
  for(let p=0;p<(g.pellets||1);p++){ const aa=a+(g.pellets>1?(p-(g.pellets-1)/2)*Math.max(0.08,g.spread||0.1):rand(-1,1)*(g.spread||0.03));
    WD.sh.push({x:h.x+Math.cos(aa)*18,y:h.y-6+Math.sin(aa)*18,vx:Math.cos(aa)*spd,vy:Math.sin(aa)*spd,life:Math.min(g.range||320,440)/spd,dmg,pierce:g.pierce||0}); }
  h.aim=a; h.face=Math.cos(a)>=0?1:-1; h.recoil=1; sfx.shot(); }
function wNearFoe(h,range){ let best=null,bd=range*range; for(const e of WD.en){ if(e.dead) continue; const d=(e.x-h.x)**2+(e.y-h.y)**2; if(d<bd){ bd=d; best=e; } }
  const b=WD.boss; if(b&&b.act&&b.hp>0&&!best){ const d=Math.hypot(b.x-h.x,b.y-h.y); if(d<range+b.r+70) best=b; } return best; }
function stepWild(dt){
  if(SC!=='wild'||!WD) return; const t0=performance.now(); WD.t+=dt; const D=WD, h=D.h, M=WMAPS[D.map];
  if(D.banner) D.banner.t+=dt; if(D.stamp) D.stamp.t+=dt;
  for(const f of D.fx) f.t+=dt; D.fx=D.fx.filter(f=>f.t<0.6);
  if(wOvShown()||D.dead){ wCamFollow(dt); return; }
  if(save.j.pend.length&&gT>D.flushAt){ D.flushAt=gT+0.4; if(jFlush()) return; }
  // 이동
  const m=ctMove(); h.dx=m.x; h.dy=m.y; h.rollCd=Math.max(0,h.rollCd-dt); h.dynCd=Math.max(0,h.dynCd-dt); h.inv=Math.max(0,h.inv-dt); h.hurt=Math.max(0,h.hurt-dt); h.recoil=Math.max(0,h.recoil-dt*6);
  if(h.roll>0){ h.roll-=dt; h.x+=h.rvx*430*dt; h.y+=h.rvy*430*dt; }
  else if(m.x||m.y){ h.x+=m.x*180*dt; h.y+=m.y*180*dt; h.step+=dt*14; if(Math.abs(m.x)>0.2) h.face=m.x>0?1:-1;
    if(!save.j.tut.move){ D.mvT+=dt; if(D.mvT>1.1){ save.j.tut.move=1; persist(); } } }
  wPush(h,12);
  // 발견 · 저장
  D.seeT-=dt; if(D.seeT<=0){ D.seeT=0.25; wSeeAt(save.w,D.map,h.x,h.y,430);
    const r=wRegAt(D.map,h.x,h.y); if(r!==D.reg){ if(D.reg>=0&&D.map==='wild'){ D.banner={s:W_RN[r],sub:r<4&&!jChOpen(r)?'조심! Lv'+J_CH[r].lv+' 이 되면 이곳 수배범을 쫓을 수 있어요':'',t:0}; setMusic(REGIONS[Math.min(2,r)].music||'desert'); } D.reg=r; } }
  D.saveT-=dt; if(D.saveT<=0){ D.saveT=4; wStash(); }
  // 숨은 문 · 소문
  if(D.map==='wild'&&wGateOn()){ const w=save.w; if(!w.gate.rum){ w.gate.rum=1; persist(); jToast('소문: 광산 언덕 북쪽 끝에서 밤마다 이상한 빛이…'); }
    if(!w.gate.found&&Math.hypot(h.x-W_GATE.x,h.y-W_GATE.y)<W_GATE_SEE) wGateFound(); }
  // 무리 생기기 · 사라지기
  for(const g of D.groups){ const d=Math.hypot(g.x-h.x,g.y-h.y); if(g.resp>0) g.resp-=dt;
    if(!g.on&&g.resp<=0&&d<820&&d>360) wSpawn(g);
    else if(g.on&&d>1400){ g.on=false; D.en=D.en.filter(e=>e.g!==g.id||e.dead); } }
  // 무법자
  for(const e of D.en){ if(e.dead) continue; e.hit=Math.max(0,e.hit-dt); e.ph+=dt; const dx=h.x-e.x, dy=h.y-e.y, d=Math.hypot(dx,dy)||1;
    if(d<330) e.agg=true; if(Math.hypot(e.x-e.hx,e.y-e.hy)>560||d>700) e.agg=false;
    if(e.agg){ const want=d>150?1:(d<95?-0.6:0.15), sx=Math.sin(e.ph*1.3+e.g)*0.5; e.x+=(dx/d*want-dy/d*sx)*e.spd*dt; e.y+=(dy/d*want+dx/d*sx)*e.spd*dt; e.face=dx>=0?1:-1;
      e.fire-=dt; if(e.fire<=0&&d<320){ e.fire=(e.star?1.6:1.9-e.reg*0.15)+Math.random()*0.8; const a=Math.atan2(dy,dx), sp=e.star?170:180+e.reg*22, n=e.star?3:(e.lead?2:1);
        for(let k=0;k<n;k++){ const aa=a+(n>1?(k-(n-1)/2)*0.22:0); D.esh.push({x:e.x,y:e.y-8,vx:Math.cos(aa)*sp,vy:Math.sin(aa)*sp,life:2.2,star:e.star}); } if(thrW('es',0.12)) sfx.eshot(); } }
    else { e.wt-=dt; if(e.wt<=0){ e.wt=1.5+Math.random()*2.5; e.wx=e.hx+rand(-110,110); e.wy=e.hy+rand(-90,90); } const wx=e.wx-e.x, wy=e.wy-e.y, wl=Math.hypot(wx,wy); if(wl>6){ e.x+=wx/wl*e.spd*0.45*dt; e.y+=wy/wl*e.spd*0.45*dt; e.face=wx>=0?1:-1; } }
    wPush(e,e.r*0.8); }
  D.en=D.en.filter(e=>!e.dead);
  // 처음 싸움 → 버튼 알려주기
  const c=save.j.ctl; if(!c.roll&&D.esh.some(b=>Math.hypot(b.x-h.x,b.y-h.y)<200)) wReveal('roll'); else if(c.roll&&!c.dyn&&D.en.filter(e=>Math.hypot(e.x-h.x,e.y-h.y)<300).length>=3&&D.t-(D.jRev.roll!=null?D.jRev.roll:-99)>5) wReveal('dyn');
  // 두목
  const b=D.boss; if(b&&b.hp>0){ const d=Math.hypot(h.x-b.x,h.y-b.y); b.hit=Math.max(0,b.hit-dt);
    if(!b.act&&d<400){ b.act=true; D.banner={s:'은하 무법자 코메트!',sub:'별나라 두목 · 별 총알을 굴러서 피해요',t:0}; sfx.warn(); setMusic('boss'); }
    if(b.act&&d>900){ b.act=false; b.hp=b.max; setMusic('desert'); }
    if(b.act){ b.t+=dt; b.x=b.hx+Math.cos(b.t*0.6)*130; b.y=b.hy+Math.sin(b.t*0.9)*70;
      const rage=b.hp<b.max*0.5; b.ring-=dt; if(b.ring<=0){ b.ring=rage?1.7:2.4; const n=rage?16:12, o=b.t; for(let k=0;k<n;k++){ const a=o+k/n*6.28; D.esh.push({x:b.x,y:b.y,vx:Math.cos(a)*140,vy:Math.sin(a)*140,life:3.2,star:true,big:1}); } sfx.eshot(); }
      b.aim-=dt; if(b.aim<=0){ b.aim=1.3; const a=Math.atan2(h.y-b.y,h.x-b.x); for(let k=-1;k<=1;k++) D.esh.push({x:b.x,y:b.y,vx:Math.cos(a+k*0.2)*210,vy:Math.sin(a+k*0.2)*210,life:2.4,star:true}); }
      b.sum-=dt; if(b.sum<=0){ b.sum=8; if(D.en.filter(e=>e.star).length<6){ const g=D.groups[2]; for(let k=0;k<2;k++){ const hp=40; D.en.push({g:-1,x:b.x+rand(-60,60),y:b.y+50,hx:b.x,hy:b.y,hp,max:hp,r:14,col:'#ffb3f0',reg:4,lead:false,star:true,spd:84,fire:1.5,agg:true,hit:0,face:1,wt:2,wx:b.x,wy:b.y,ph:k}); } } } } }
  // 내 총: 가까운 적 자동
  const G=wGun().g; h.fireCd-=dt; if(h.reload>0){ h.reload-=dt; if(h.reload<=0) h.mag=G.mag||6; }
  const tg=wNearFoe(h,Math.min(G.range||320,440)); WD.lock=tg;
  if(tg&&h.roll<=0&&h.reload<=0&&h.fireCd<=0){ h.fireCd=1/(G.rate||3); wFireAt(h,tg.x,tg.y-(tg.r>30?0:6),G); h.mag--; if(h.mag<=0) h.reload=G.reload||1.3; }
  else if(!tg&&h.mag<(G.mag||6)&&h.reload<=0&&h.fireCd<-1.2) h.reload=G.reload||1.3;
  // 총알
  for(const s of D.sh){ s.x+=s.vx*dt; s.y+=s.vy*dt; s.life-=dt; if(s.life<=0) continue;
    for(const e of D.en){ if(e.dead) continue; if(Math.abs(e.x-s.x)<e.r+4&&Math.abs(e.y-8-s.y)<e.r+10){ e.hp-=s.dmg; e.hit=0.12; e.agg=true; D.fx.push({k:'hit',x:s.x,y:s.y,t:0}); if(e.hp<=0) wKill(e); if(s.pierce>0) s.pierce--; else s.life=0; break; } }
    if(s.life>0&&b&&b.act&&b.hp>0&&Math.hypot(b.x-s.x,b.y-s.y)<b.r){ b.hp-=s.dmg; b.hit=0.1; s.life=0; D.fx.push({k:'hit',x:s.x,y:s.y,t:0}); if(b.hp<=0) wBossDown(); } }
  D.sh=D.sh.filter(s=>s.life>0);
  for(const s of D.esh){ s.x+=s.vx*dt; s.y+=s.vy*dt; s.life-=dt; if(s.life>0&&Math.abs(s.x-h.x)<12&&Math.abs(s.y-(h.y-6))<16){ if(wHurtHero(1)) s.life=0; } }
  D.esh=D.esh.filter(s=>s.life>0&&s.x>-20&&s.y>-20&&s.x<M.w+20&&s.y<M.h+20);
  // 폭탄
  for(const q of D.dyn){ q.t+=dt; if(q.t>=q.d&&!q.done){ q.done=true; sfx.boom(); D.fx.push({k:'boom',x:q.x,y:q.y,t:0}); const dmg=60+jLv()*3;
      for(const e of D.en){ if(!e.dead&&Math.hypot(e.x-q.x,e.y-q.y)<84){ e.hp-=dmg; e.hit=0.2; e.agg=true; if(e.hp<=0) wKill(e); } }
      if(b&&b.act&&b.hp>0&&Math.hypot(b.x-q.x,b.y-q.y)<84+b.r*0.5){ b.hp-=dmg*0.8; b.hit=0.2; if(b.hp<=0) wBossDown(); } } }
  D.dyn=D.dyn.filter(q=>!q.done);
  // 코인
  for(const cn of D.coins){ cn.t+=dt; const dx=h.x-cn.x, dy=h.y-cn.y, d=Math.hypot(dx,dy)||1; if(d<(cn.t>0.6?280:120)&&cn.t>0.3){ cn.x+=dx/d*Math.min(d,460*dt); cn.y+=dy/d*Math.min(d,460*dt); } if(d<18){ cn.got=true; save.bank+=cn.v; D.gain+=cn.v; if(thrW('coin',0.08)) sfx.coin(); } }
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
function wCamFollow(dt){ const M=WMAPS[WD.map], h=WD.h, tx=clamp(h.x-W/2,0,Math.max(0,M.w-W)), ty=clamp(h.y-H*0.55,0,Math.max(0,M.h-H)), k=Math.min(1,dt*7);
  WD.cam.x+=(tx-WD.cam.x)*k; WD.cam.y+=(ty-WD.cam.y)*k; CAM.x=WD.cam.x; CAM.y=WD.cam.y; }

/* ---- 그리기 ---- */
function wHash(x,y){ let n=x*374761393+y*668265263; n=(n^(n>>>13))*1274126177; return ((n^(n>>>16))>>>0)/4294967295; }
function drawWild(t){
  const t0=performance.now(); ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0); if(!WD) return; const D=WD, h=D.h, cx=Math.round(D.cam.x), cy=Math.round(D.cam.y), star=D.map==='star', M=WMAPS[D.map];
  ctx.fillStyle=star?'#2a2048':'#e9cf90'; ctx.fillRect(0,0,W,H);
  ctx.save(); ctx.translate(-cx,-cy);
  const x0=cx-40, x1=cx+W+40, y0=cy-60, y1=cy+H+60, vis=(x,y,m)=>x>x0-(m||0)&&x<x1+(m||0)&&y>y0-(m||0)&&y<y1+(m||0);
  // 바닥 타일 (200px)
  const TS=200; for(let gy=Math.floor(y0/TS);gy<=Math.floor(y1/TS);gy++) for(let gx=Math.floor(x0/TS);gx<=Math.floor(x1/TS);gx++){ const tx=gx*TS, ty=gy*TS; if(tx>=M.w||ty>=M.h||tx<0||ty<0) continue;
    const r=wRegAt(D.map,tx+TS/2,ty+TS/2), hs=wHash(gx,gy); ctx.fillStyle=W_GC[r][hs<0.5?0:1]; ctx.fillRect(tx,ty,TS+1,TS+1);
    if(lowfx()) continue; const h2=wHash(gx+7,gy+3);
    if(star){ ctx.fillStyle='rgba(255,255,255,'+(0.35+0.3*Math.sin(t*2+hs*9))+')'; ctx.fillRect(tx+hs*180,ty+h2*180,2.5,2.5); ctx.fillRect(tx+h2*170+10,ty+hs*160+20,2,2);
      if(hs>0.7){ ctx.beginPath(); ctx.ellipse(tx+100,ty+110,34,14,0,0,6.28); ctx.fillStyle='rgba(30,20,60,.35)'; ctx.fill(); ctx.strokeStyle='rgba(200,170,255,.35)'; ctx.lineWidth=2; ctx.stroke(); } }
    else { ctx.fillStyle=r===2?'rgba(90,70,60,.18)':(r===1?'rgba(170,80,50,.16)':'rgba(140,120,60,.18)'); ctx.beginPath(); ctx.ellipse(tx+hs*160+20,ty+h2*160+20,10,4,0,0,6.28); ctx.fill();
      if(h2>0.55){ ctx.strokeStyle=r===3?'#d8b040':'#9fb85a'; ctx.lineWidth=2; const gx2=tx+h2*150+25, gy2=ty+hs*140+40; ctx.beginPath(); ctx.moveTo(gx2-5,gy2); ctx.lineTo(gx2-2,gy2-8); ctx.moveTo(gx2,gy2); ctx.lineTo(gx2+1,gy2-10); ctx.moveTo(gx2+5,gy2); ctx.lineTo(gx2+4,gy2-7); ctx.stroke(); } } }
  // 지도 끝
  ctx.strokeStyle=star?'rgba(200,170,255,.6)':'rgba(120,80,40,.45)'; ctx.lineWidth=6; ctx.setLineDash([14,10]); ctx.strokeRect(18,22,M.w-36,M.h-40); ctx.setLineDash([]);
  // 그림 목록 (y 정렬)
  const list=[];
  const O=D.obs; for(let gy=Math.floor(y0/200);gy<=Math.floor(y1/200);gy++) for(let gx=Math.floor(x0/200);gx<=Math.floor(x1/200);gx++){ const a=O.G[gx+','+gy]; if(a) for(const o of a) list.push({y:o.y,f:()=>wDrawObs(o,t)}); }
  for(const p of wPois()){ if(!vis(p.x,p.y,120)) continue; list.push({y:p.y,f:()=>wDrawPoi(p,t)}); }
  if(!star&&wGateOn()&&!save.w.gate.found&&vis(W_GATE.x,W_GATE.y,200)) list.push({y:W_GATE.y,f:()=>wDrawGateHidden(t)});
  for(const cn of D.coins) if(vis(cn.x,cn.y)) list.push({y:cn.y-1,f:()=>{ const b=Math.sin(t*6+cn.x)*2; ctx.beginPath(); ctx.arc(cn.x,cn.y-6+b,6,0,6.28); outlineFill('#ffd42a',2); T('$',cn.x,cn.y-5.5+b,8,INK,'center',0); }});
  for(const e of D.en) if(vis(e.x,e.y,40)) list.push({y:e.y,f:()=>wDrawFoe(e,t)});
  if(D.boss&&vis(D.boss.x,D.boss.y,120)) list.push({y:D.boss.y+30,f:()=>wDrawBoss(D.boss,t)});
  list.push({y:h.y,f:()=>{ drawHero(h,t,{gun:wGun().base,ch:jHeroCh()}); }});
  list.sort((a,b)=>a.y-b.y); for(const it of list) it.f();
  // 총알 · 효과
  for(const s of D.sh){ if(!vis(s.x,s.y)) continue; ctx.beginPath(); ctx.moveTo(s.x-s.vx*0.025,s.y-s.vy*0.025); ctx.lineTo(s.x,s.y); ctx.strokeStyle='rgba(255,240,170,.85)'; ctx.lineWidth=3; ctx.stroke(); ctx.beginPath(); ctx.arc(s.x,s.y,3.6,0,6.28); outlineFill('#fff2a0',1.6); }
  for(const s of D.esh){ if(!vis(s.x,s.y)) continue; if(s.star){ starPath(s.x,s.y,s.big?8:6.5,t*6); outlineFill(s.big?'#ffb3f0':'#b8f6ff',1.8); } else { ctx.beginPath(); ctx.arc(s.x,s.y,5,0,6.28); outlineFill('#ff9a5c',2); } }
  for(const q of D.dyn){ const f=clamp(q.t/q.d,0,1), x=q.x0+(q.x-q.x0)*f, y=q.y0+(q.y-q.y0)*f-Math.sin(f*Math.PI)*60; ctx.save(); ctx.translate(x,y); ctx.rotate(f*9); rr(-4,-9,8,18,3); outlineFill('#e8573f',2); ctx.restore(); }
  for(const f of D.fx){ const q=f.t/0.6; if(f.k==='boom'){ ctx.beginPath(); ctx.arc(f.x,f.y,20+q*70,0,6.28); ctx.fillStyle='rgba(255,200,80,'+(0.55*(1-q))+')'; ctx.fill(); ctx.lineWidth=4; ctx.strokeStyle='rgba(255,250,220,'+(1-q)+')'; ctx.stroke(); }
    else if(f.k==='poof'){ for(let k=0;k<5;k++){ const a=k*1.26; ctx.beginPath(); ctx.arc(f.x+Math.cos(a)*q*26,f.y-8+Math.sin(a)*q*20,7*(1-q)+2,0,6.28); ctx.fillStyle='rgba(255,250,235,'+(0.85*(1-q))+')'; ctx.fill(); } starPath(f.x,f.y-24-q*20,6,t*4); ctx.globalAlpha=1-q; outlineFill('#ffe34c',1.6); ctx.globalAlpha=1; }
    else { ctx.beginPath(); ctx.arc(f.x,f.y,4+q*10,0,6.28); ctx.strokeStyle='rgba(255,255,255,'+(1-q)+')'; ctx.lineWidth=2.5; ctx.stroke(); } }
  // 목표 위 표시
  const tg=wTarget(); if(tg&&vis(tg.x,tg.y,40)){ const bo=Math.sin(t*5)*5; ctx.save(); ctx.translate(tg.x,tg.y-74+bo); ctx.beginPath(); ctx.moveTo(-12,-10); ctx.lineTo(12,-10); ctx.lineTo(0,8); ctx.closePath(); outlineFill('#ffe34c',2.6); ctx.restore(); }
  if(WD.lock&&!WD.lock.dead){ const e=WD.lock; ctx.save(); ctx.translate(e.x,e.y-6); ctx.rotate(t*2); ctx.strokeStyle='rgba(255,90,60,.8)'; ctx.lineWidth=2.2; ctx.setLineDash([5,5]); ctx.beginPath(); ctx.arc(0,0,(e.r||14)+8,0,6.28); ctx.stroke(); ctx.restore(); }
  drawDynPreview(h,h.dynCd);
  ctx.restore();
  // 화면 위
  wDrawArrow(tg,t); wDrawHud(t); wDrawMini(t);
  if(D.banner&&D.banner.t<2.8){ const a=clamp((2.8-D.banner.t)*2.5,0,1)*clamp(D.banner.t*5,0,1); ctx.save(); ctx.globalAlpha=a; woodPlate(W/2-170,92,340,D.banner.sub?52:34); T(D.banner.s,W/2,110,18,'#fff4c8','center',3.6); if(D.banner.sub) T(D.banner.sub,W/2,132,11.5,'#ffe9b0','center',3); ctx.restore(); }
  if(J.toast&&t-J.toast.t<2.8){ const a=clamp((2.8-(t-J.toast.t))*2,0,1); ctx.save(); ctx.globalAlpha=a; ctx.font='800 13px '+FONT; const tw=Math.min(W-40,Math.max(220,ctx.measureText(J.toast.s).width+40)); woodPlate(W/2-tw/2,H-150,tw,30); T(J.toast.s,W/2,H-135,13,'#fff4c8','center',3.4); ctx.restore(); }
  if(!D.dead&&!wOvShown()){ drawControls(); jDrawTut(); }
  if(D.dead){ ctx.fillStyle='rgba(40,20,30,.35)'; ctx.fillRect(0,0,W,H); }
  W_STAT.draw+=performance.now()-t0; W_STAT.n++;
}
function wDrawObs(o,t){ const x=o.x, y=o.y, s=o.r/22;
  if(o.reg===4){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,6,o.r,o.r*0.35,0.3); for(let k=0;k<3;k++){ const a=-0.5+k*0.5; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-6*s,4); ctx.lineTo(0,-30*s-(k===1?8:0)); ctx.lineTo(6*s,4); ctx.closePath(); outlineFill(k===1?'#c9a6ff':'#9fe8ff',2.2); ctx.restore(); } ctx.restore(); return; }
  if(o.k<0.32&&o.reg!==2){ cactusProp(x,y,0.65+s*0.3); return; }
  ctx.save(); ctx.translate(x,y); softShadow(ctx,0,8,o.r*1.1,o.r*0.35,0.3);
  ctx.beginPath(); ctx.moveTo(-o.r,6); ctx.quadraticCurveTo(-o.r*0.9,-o.r*0.8,-o.r*0.2,-o.r*0.9); ctx.quadraticCurveTo(o.r*0.8,-o.r,o.r,6); ctx.closePath();
  outlineFill(o.reg===1?'#d98a5e':(o.reg===2?'#9a8a7c':(o.reg===3?'#e6c26a':'#c9a878')),2.6);
  ctx.fillStyle='rgba(255,255,255,.25)'; ctx.beginPath(); ctx.ellipse(-o.r*0.3,-o.r*0.45,o.r*0.3,o.r*0.15,-0.4,0,6.28); ctx.fill();
  if(o.reg===2&&o.k>0.7){ starPath(o.r*0.3,-o.r*0.2,4,0.3); outlineFill('#ffe34c',1.4); }
  ctx.restore(); }
function wPlate(x,y,s,col){ ctx.font='800 11px '+FONT; const w=Math.max(54,ctx.measureText(s).width+16); woodPlate(x-w/2,y-10,w,20); T(s,x,y,11,col||'#fff4c8','center',3); }
function wDrawPoi(p,t){ const x=p.x, y=p.y, j=save.j;
  if(p.k==='town'){ for(const [dx,w,hh,c] of[[-60,40,46,'#ffb3a0'],[-14,46,60,'#c98f5a'],[38,38,42,'#9fb4c8']]){ rr(x+dx,y-hh,w,hh,4); outlineFill(c,2.6); ctx.beginPath(); ctx.moveTo(x+dx-4,y-hh); ctx.lineTo(x+dx+w/2,y-hh-16); ctx.lineTo(x+dx+w+4,y-hh); ctx.closePath(); outlineFill('#8a5a38',2.4); rr(x+dx+w/2-6,y-18,12,18,2); outlineFill('#5a3e2a',2); }
    wPlate(x,y-96,'마을 · '+TOWN_NAME[townLv()-1]); return; }
  if(p.k==='shop'){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,14,46,10,0.3); rr(-40,-22,80,26,4); outlineFill('#b9763e',2.6); ctx.beginPath(); ctx.moveTo(-38,-22); ctx.quadraticCurveTo(-38,-60,0,-62); ctx.quadraticCurveTo(38,-60,38,-22); ctx.closePath(); outlineFill('#fff4dc',2.6);
    ctx.strokeStyle='rgba(200,120,80,.6)'; ctx.lineWidth=3; for(const xx of[-20,0,20]){ ctx.beginPath(); ctx.moveTo(xx,-22); ctx.lineTo(xx*0.9,-58); ctx.stroke(); }
    for(const xx of[-26,26]){ ctx.beginPath(); ctx.arc(xx,6,11,0,6.28); outlineFill('#8a5a38',2.4); ctx.beginPath(); ctx.arc(xx,6,3,0,6.28); ctx.fillStyle=INK; ctx.fill(); } ctx.restore(); wPlate(x,y-76,'상점 마차'); return; }
  if(p.k==='camp'){ ctx.save(); ctx.translate(x,y); softShadow(ctx,0,8,26,7,0.3); if(p.star){ ctx.beginPath(); ctx.ellipse(0,0,26,10,0,0,6.28); outlineFill('#9fe8ff',2.4); for(let k=0;k<3;k++){ starPath(-10+k*10,-10-Math.abs(Math.sin(t*3+k))*14,4,t); outlineFill('#fff',1.2); } }
    else { for(const a of[-0.4,0.4]){ ctx.save(); ctx.rotate(a); rr(-16,-3,32,7,3); outlineFill('#8a5a38',2); ctx.restore(); } const fl=1+Math.sin(t*12)*0.1; ctx.beginPath(); ctx.moveTo(-10,0); ctx.quadraticCurveTo(-12,-18*fl,0,-30*fl); ctx.quadraticCurveTo(12,-18*fl,10,0); ctx.closePath(); outlineFill('#ffb347',2.2); ctx.beginPath(); ctx.moveTo(-5,0); ctx.quadraticCurveTo(0,-14*fl,5,0); ctx.closePath(); ctx.fillStyle='#fff2a0'; ctx.fill(); }
    ctx.restore(); wPlate(x,y-48,p.star?'별빛 샘':'모닥불'); return; }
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
function wDrawFoe(e,t){ ctx.save(); if(e.hit>0) ctx.globalAlpha=0.7;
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
function wDrawArrow(tg,t){ if(!tg) return; const sx=tg.x-WD.cam.x, sy=tg.y-WD.cam.y, m=34; if(sx>m&&sx<W-m&&sy>m+40&&sy<H-m) return;
  const cx=W/2, cy=H/2, dx=sx-cx, dy=sy-cy, k=Math.min((W/2-m)/Math.abs(dx||1e-6),(H/2-m-20)/Math.abs(dy||1e-6)), ax=cx+dx*k; let ay=cy+dy*k+10; { const mw=Math.min(150,Math.round(W*0.2)), mb=50+Math.round(mw*WMAPS[WD.map].h/WMAPS[WD.map].w)+44; if(ax>W-mw-40&&ay<mb) ay=mb; } const a=Math.atan2(dy,dx), pu=Math.sin(t*6)*3;
  ctx.save(); ctx.translate(ax-Math.cos(a)*pu,ay-Math.sin(a)*pu); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(18,0); ctx.lineTo(-6,-13); ctx.lineTo(-1,0); ctx.lineTo(-6,13); ctx.closePath(); outlineFill('#ffe34c',3); ctx.restore();
  const dist=Math.round(Math.hypot(tg.x-WD.h.x,tg.y-WD.h.y)/10); const lx=clamp(ax-Math.cos(a)*40,70,W-70), ly=clamp(ay-Math.sin(a)*30,TOP+60,H-24);
  T(tg.n+' · '+dist+'m',lx,ly,11,'#fff7d0','center',3.4); }
function wDrawHud(t){ const h=WD.h, x=10, y=10;
  woodPlate(x,y,Math.max(150,h.maxHp*17+64),56);
  for(let k=0;k<h.maxHp;k++){ heartPath(x+18+k*17,y+18,6.5); outlineFill(k<h.hp?'#ff8fa8':'#e8d8c8',1.8); }
  const b=jXpBar(); T('Lv'+b.l,x+10,y+41,13,'#ffe34c','left',3); bar(x+46,y+37,Math.max(60,h.maxHp*17-6),7,clamp(b.f,0,1),'#8fe3a8');
  T('$'+Math.floor(save.bank),x+Math.max(150,h.maxHp*17+64)-8,y+41,12,'#fff4c8','right',3);
  const G=wGun(); if(h.reload>0) T('장전 중…',x+8,y+66,10.5,'#fff7d0','left',3);
}
let W_MINI={};
function wMiniBase(map,mw,mh){ const k=map+mw; if(W_MINI[k]) return W_MINI[k]; const M=WMAPS[map], [c,x]=mkCanvas(mw,mh,2);
  withCtx(x,()=>{ for(let gy=0;gy<M.h;gy+=100) for(let gx=0;gx<M.w;gx+=100){ const r=wRegAt(map,gx+50,gy+50); ctx.fillStyle=W_GC[r][0]; ctx.fillRect(gx/M.w*mw,gy/M.h*mh,100/M.w*mw+0.6,100/M.h*mh+0.6); }
    if(map==='wild'){ ctx.strokeStyle='rgba(90,60,40,.35)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(1500/M.w*mw,0); ctx.lineTo(1500/M.w*mw,mh); ctx.moveTo(2800/M.w*mw,0); ctx.lineTo(2800/M.w*mw,mh); ctx.moveTo(2800/M.w*mw,1250/M.h*mh); ctx.lineTo(mw,1250/M.h*mh); ctx.stroke(); } });
  return (W_MINI[k]=c); }
function wDrawMini(t){ const map=WD.map, M=WMAPS[map], mw=Math.min(150,Math.round(W*0.2)), mh=Math.round(mw*M.h/M.w), x=W-mw-10, y=50, sx=mw/M.w, sy=mh/M.h, w=save.w;
  ctx.save(); ctx.fillStyle=INK; rr(x-3,y-3,mw+6,mh+6,6); ctx.fill(); ctx.drawImage(wMiniBase(map,mw,mh),x,y,mw,mh);
  const C=wCellSz(), S=w.seen[map]; ctx.fillStyle='rgba(40,30,50,.62)'; for(let gy=0;gy*C<M.h;gy++) for(let gx=0;gx*C<M.w;gx++) if(!S[gx+','+gy]) ctx.fillRect(x+gx*C*sx,y+gy*C*sy,C*sx+0.5,C*sy+0.5);
  const dot=(px,py,r,col)=>{ ctx.beginPath(); ctx.arc(x+px*sx,y+py*sy,r,0,6.28); ctx.fillStyle=col; ctx.fill(); ctx.lineWidth=1; ctx.strokeStyle=INK; ctx.stroke(); };
  for(const p of wPois()){ if(p.k==='hide') continue; if(!wSeen(map,p.x,p.y)&&p.k!=='town') continue; dot(p.x,p.y,2.6,p.k==='shop'?'#fff4dc':(p.k==='camp'?'#ffb347':(p.k==='gate'||p.k==='back'?'#c9a6ff':'#ffe34c'))); }
  if(map==='wild'){ for(let i=0;i<jIdx()&&i<J_N;i++) dot(W_HIDE[i][0],W_HIDE[i][1],2.2,'#8fe3a8');
    if(wGateOn()&&!w.gate.found&&w.gate.hint){ ctx.beginPath(); ctx.arc(x+(W_GATE.x-120)*sx,y+(W_GATE.y+80)*sy,9,0,6.28); ctx.setLineDash([3,3]); ctx.strokeStyle='#e9d8ff'; ctx.lineWidth=1.6; ctx.stroke(); ctx.setLineDash([]); T('?',x+(W_GATE.x-120)*sx,y+(W_GATE.y+80)*sy,10,'#e9d8ff','center',2); } }
  const tg=wTarget(); if(tg){ const pu=2.5+Math.sin(t*6)*1.2; ctx.beginPath(); ctx.arc(x+tg.x*sx,y+tg.y*sy,pu+1.5,0,6.28); ctx.fillStyle='#ff6a4a'; ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle='#fff'; ctx.stroke(); }
  ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=1; ctx.strokeRect(x+WD.cam.x*sx,y+WD.cam.y*sy,W*sx,H*sy);
  dot(WD.h.x,WD.h.y,3.4,'#79d9a2');
  ctx.restore();
  T((map==='star'?'별나라':W_RN[wRegAt(map,WD.h.x,WD.h.y)]),x+mw/2,y+mh+11,10.5,'#fff7d0','center',3);
  if(tg) T('목표: '+tg.n,x+mw/2,y+mh+25,10,'#ffe9a0','center',3); }
// 오프닝: 게시판 전단 → 황야로 나가요
function wOpening(){ jInit(); toWild({heal:true}); const bn=jPost(0);
  showOv('<div class="board paper" style="max-width:600px"><div class="plank wood">마을 게시판에 새 전단!</div><div class="boardIn"><div style="display:flex;gap:12px;align-items:center"><img src="'+posterImg(bn,92,130)+'" style="width:80px;height:113px"><div style="flex:1;text-align:left">'+
    '<b style="font-size:17px">현상수배: '+bn.name+'</b><p style="margin:4px 0;font-size:13.5px">'+J_LIST[0].story+' 마을 사람들이 판초를 찾아왔어요.</p>'+
    '<p style="margin:4px 0;font-size:13.5px"><b>「좋아, 내가 잡아 올게!」</b></p><p class="mini" style="margin:2px 0">넓은 황야를 돌아다니며 은신처를 찾아요 · 노란 화살표가 다음 은신처를 가리켜요</p></div></div></div>'+
    '<button class="big" id="bClose">황야로 나간다!</button></div>','center');
  $('bClose').onclick=()=>{ audioInit(); sfx.click(); save.j.started=true; persist(); hideOv(); }; }
window.__w={wOpening,wCamSnap,tp:(x,y)=>{ WD.h.x=x; WD.h.y=y; wCamSnap(); CAM.x=WD.cam.x; CAM.y=WD.cam.y; },get WD(){ return WD; },WMAPS,W_HIDE,W_SIDE,W_SHOP,W_CAMP,W_GATE,W_TOWN,S_ARR,S_BACK,S_BOSS,S_CAMP,W_STAT,toWild,wInitSave,wPois,wTarget,wGateOn,wCaughtN,wEnterStar,wLeaveStar,wPause,wDie,wSpawn,wKill,wBossDown,wStash,wOn,wGun,wObs,wRegAt,wSeen,stepWild,drawWild,wDyn,wRoll,get near0(){ return wNear0; },set near0(v){ wNear0=v; }};
