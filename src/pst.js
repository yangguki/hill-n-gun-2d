
/* =====================================================================
   v14: 스토리 모드 — 해금 저장 · 수배 4단계 · 무기 보관함 · 도감 · 마을 성장 · 동굴
   save.story = {v, prosper, bld{id:lv}, wep{id:{src,t}}, slots[], carry, bnt{done,tier,open}, ev{pity,caves,lantern,tut,lastM}, claim{}, gate{}, pend[]}
   차원의 문(3단계 이후)은 ST_GATES · save.story.gate · stGateOpen() 훅만 있어요.
   ===================================================================== */
const ST_V=1;
BUILDS.push({id:'museum',name:'무기 전시관',cost:400,col:'#d8c0f0',desc:'모은 무기 도감 · 수집 보상',need:2});
const WFAM=[
  {id:'base',n:'기본 총',ids:GUN_ORDER,src:'리볼버 · 수배 첫 포획 · 대장간 제작'},
  {id:'sp',n:'특수 총',ids:SPLIST,src:'수배 전리품 (★★ · ★★★ · ★★★★)'},
  {id:'west',n:'서부 시대',ids:['lasso','coach','whip','shoe','derri','buffalo'],src:'동굴 보물 · 숨은 상자'},
  {id:'joseon',n:'조선 시대',ids:ERA_IDS.joseon,src:'차원의 문 · 조선 (준비 중)',gate:'joseon'},
  {id:'ww2',n:'전시',ids:ERA_IDS.ww2,src:'차원의 문 · 전시 (준비 중)',gate:'ww2'},
  {id:'modern',n:'현대',ids:ERA_IDS.modern,src:'차원의 문 · 현대 (준비 중)',gate:'modern'},
  {id:'alien',n:'외계',ids:ALIEN_IDS,src:'차원의 문 · 별나라 (준비 중)',gate:'star'}
];
const W_ALL=[].concat(...WFAM.map(f=>f.ids));
// 3단계 훅: 시계탑을 지으면 열리는 차원의 문 (지금은 모두 잠김)
const ST_GATES=[{id:'joseon',n:'조선',fam:'joseon'},{id:'ww2',n:'전시',fam:'ww2'},{id:'modern',n:'현대',fam:'modern'},{id:'star',n:'별나라',fam:'alien'}];
function stGateOpen(id){ return !!(save.story&&save.story.gate&&save.story.gate[id]&&save.story.gate[id].open); }
const wName=id=>GUNS[id]?GUNS[id].name:(SPG[id]?SPG[id].name:id);
const wFam=id=>WFAM.find(f=>f.ids.includes(id));
const TOWN_LV=[0,100,300,600,1000], TOWN_NAME=['먼지마을','작은 장터 마을','선인장 마을','언덕 위 읍내','힐앤건 시티'];
const LV_NEWS={2:'건물 증축 Lv2 · 무기 전시관 부지 · 거리에 깃발',3:'★★★★ 전설 수배 · 가로등과 나무 보도',4:'건물 증축 Lv3 · 보관함 +1칸 · 풍차와 물탱크',5:'불꽃놀이 · 힐앤건 시티 간판 (다음: 시계탑과 차원의 문)'};
const _stHad=(()=>{ try{ return !!(localStorage.getItem(KEY)||localStorage.getItem(OLDKEY)); }catch(e){ return false; } })();

function stInit(){
  let s=save.story;
  if(!s||typeof s!=='object'||!s.wep){
    s={v:ST_V,prosper:0,bld:{},wep:{},slots:[],carry:'revolver',bnt:{done:{},tier:{},open:{}},ev:{pity:0,caves:0,lantern:false,tut:false},claim:{},gate:{},pend:[]};
    const legacy=_stHad&&((save.runs||0)>0||(save.clears||0)>0||Object.keys(save.build||{}).length>0||(save.vs&&save.vs.played>0));
    if(legacy){
      for(const g of GUN_ORDER) if(save.guns&&save.guns[g]) s.wep[g]={src:'legacy',t:0};
      s.legacy=true; let p=0; for(const b of BUILDS) if(b.cost&&save.build&&save.build[b.id]) p+=30; p+=Math.min(200,(save.clears||0)*25); s.prosper=p;
      if((save.clears||0)>0){ s.bnt.open[2]=1; s.bnt.open[3]=1; }
    }
    save.story=s;
  }
  s.v=ST_V; s.wep.revolver=s.wep.revolver||{src:'start',t:0};
  s.bnt=Object.assign({done:{},tier:{},open:{}},s.bnt||{}); s.ev=Object.assign({pity:0,caves:0,lantern:false,tut:false},s.ev||{});
  s.bld=s.bld||{}; s.claim=s.claim||{}; s.gate=s.gate||{}; s.pend=Array.isArray(s.pend)?s.pend:[]; if(typeof s.prosper!=='number') s.prosper=0;
  s.slots=Array.isArray(s.slots)?s.slots.filter((id,i,a)=>s.wep[id]&&id!=='revolver'&&a.indexOf(id)===i):[];
  for(const id of Object.keys(s.wep)) if(id!=='revolver'&&!s.slots.includes(id)&&s.slots.length<stSlots()) s.slots.push(id);
  if(!stCarryOk(s.carry)) s.carry='revolver';
  save.guns={}; for(const g of GUN_ORDER) if(s.wep[g]) save.guns[g]=1;
  persist();
}
const stHas=id=>!!(save.story&&save.story.wep[id]);
const stCount=()=>W_ALL.filter(stHas).length;
function stUnlockList(){ return Object.keys(save.story.wep).filter(i=>SPG[i]); }
function stUnlock(id,src){
  const s=save.story; if(!id||s.wep[id]||!(GUNS[id]||SPG[id])) return false;
  s.wep[id]={src:src||'?',t:Date.now()}; if(GUNS[id]) save.guns[id]=1;
  if(id!=='revolver'&&!s.slots.includes(id)&&s.slots.length<stSlots()) s.slots.push(id);
  stProsper(5); persist(); jOnUnlock(); if(window.__stLog) window.__stLog.push(['unlock',id,src]); return true;
}
function townLv(){ const p=save.story?save.story.prosper:0; let l=1; for(let i=1;i<5;i++) if(p>=TOWN_LV[i]) l=i+1; return l; }
function stProsper(n){ const s=save.story, l0=townLv(); s.prosper=Math.round(s.prosper+n); const l1=townLv(); for(let l=l0+1;l<=l1;l++) s.pend.push({k:'lv',lv:l}); persist(); }
function bLv(id){ const b=BUILDS.find(q=>q.id===id); if(!b) return 0; if(b.cost&&!built(id)) return 0; return clamp((save.story&&save.story.bld[id])||1,1,3); }
const bCap=()=>{ const l=townLv(); return l>=4?3:(l>=2?2:1); };
function bUpCost(id){ const b=BUILDS.find(q=>q.id===id), lv=bLv(id); if(!b||lv<1||lv>=3) return 0; return Math.round((b.cost||150)*(lv===1?1.25:2.2)/10)*10; }
const BEFF={board:['수배 전단 3장','4장','5장'],gunshop:['보관함 3칸','4칸','5칸'],store:['할인 없음','영구 강화 10% 할인','20% 할인'],smith:['총 강화 Lv3까지','Lv4까지','Lv5까지'],
  saloon:['동굴 발견 기본','동굴 발견 +10%p','+20%p'],sheriff:['현상금 기본','현상금 +10%','+20%'],museum:['진열장 1줄','2줄','3줄']};
const stSlots=()=>Math.min(6,2+Math.max(1,bLv('gunshop'))+(townLv()>=4?1:0));
const stCarryOk=id=>id==='revolver'||(stHas(id)&&save.story.slots.includes(id));
const stDisc=()=>[1,1,0.9,0.8][bLv('store')]||1;
const smithCap=()=>2+Math.max(1,bLv('smith'));
while(SMITH_COST.length<5) SMITH_COST.push([320,450][SMITH_COST.length-3]);

/* ---- 무기 규칙 (드롭 · 보급 필터) ---- */
// null = 기본(v13 그대로) · {all:true} = 전체 · {ids:Set, ext:true} = 해금한 것만 (시대/외계 포함)
function stRule(){ return {ids:new Set(stUnlockList()),ext:true,story:true}; }
function curRule(){
  if(window.__wAll) return null;
  if(SC==='tm') return (typeof TM!=='undefined'&&TM&&TM.wr)||null;
  if(SC==='battle'&&R) return stRule();
  if(SC==='vs'&&VS&&!VS.net&&!VS.tm) return stRule();
  return null;
}
function ruleIds(rule,list){ if(!rule||rule.all) return list.slice(); return list.filter(i=>rule.ids.has(i)); }
const forcedSup=()=>!!(window.__supEra||window.__supId||window.__ufoId||window.__ufoAt!=null);

/* ---- 무기 아이콘 ---- */
const _wic={};
function wIcon(id){ if(_wic[id]) return _wic[id]; const [c,x]=mkCanvas(56,56,2);
  withCtx(x,()=>{ const S=SPG[id], Rr=S?RAR[S.rar]:null; ctx.beginPath(); ctx.arc(28,28,25,0,6.28); ctx.fillStyle=Rr?'rgba('+Rr.g+',.30)':'#f6e8c8'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle=Rr?Rr.c:'#b98a50'; ctx.stroke();
    ctx.save(); ctx.translate(13,29); const sc=(S&&S.look==='rifle')||id==='rifle'||id==='lever'||id==='shotgun'?0.82:1.05; ctx.scale(sc,sc); gunSprite(id); ctx.restore(); });
  return (_wic[id]=c.toDataURL()); }
const _wil={};
function wIconLock(id){ if(_wil[id]) return _wil[id]; const [c,x]=mkCanvas(56,56,2);
  withCtx(x,()=>{ const S=SPG[id]; ctx.save(); ctx.translate(13,29); const sc=(S&&S.look==='rifle')||id==='rifle'||id==='lever'||id==='shotgun'?0.82:1.05; ctx.scale(sc,sc); gunSprite(id); ctx.restore();
    ctx.globalCompositeOperation='source-atop'; ctx.fillStyle='rgba(70,50,40,.82)'; ctx.fillRect(0,0,56,56); ctx.globalCompositeOperation='destination-over'; ctx.beginPath(); ctx.arc(28,28,25,0,6.28); ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fill();
    ctx.globalCompositeOperation='source-over'; ctx.beginPath(); ctx.arc(28,28,25,0,6.28); ctx.lineWidth=2.4; ctx.strokeStyle='rgba(90,70,50,.45)'; ctx.stroke(); });
  return (_wil[id]=c.toDataURL()); }
function wTag(id){ const S=SPG[id]; if(!S) return '<span class="tag" style="background:#f0dcb0">기본</span>'; const Rr=RAR[S.rar]; return '<span class="tag" style="background:'+Rr.c+';color:#fff">'+Rr.n+'</span>'; }

/* ---- 수배 4단계 ---- */
TIER.legend={stars:4,label:'전설',hp:1.3,cnt:1.2,spd:1.1,boss:1.3,tele:0.88,dmg:1,elite:0.2,reward:1500,coin:1.4};
const BT={
  1:{t:1,k:'easy',label:'좀도둑',first:0,last:2,pros:10,loot:[],zmK:1,bossK:1,cards:0,area:'황야 3스테이지'},
  2:{t:2,k:'normal',label:'갱단 두목',first:3,last:5,pros:25,loot:['steel','silver'],zmK:0.72,bossK:0.85,cards:2,area:'협곡 3스테이지'},
  3:{t:3,k:'hard',label:'대악당',first:6,last:8,pros:60,loot:['gold','storm','snipe'],zmK:0.62,bossK:0.8,cards:3,area:'광산 3스테이지'},
  4:{t:4,k:'legend',label:'전설',first:0,last:8,pros:120,loot:['twin','gat'],zmK:1,bossK:1,cards:0,area:'세 지역 9스테이지'}
};
const LEGENDS=RIVALS.map(r=>[r.name,r.pal.pon,r.id]).concat([['황금 이빨 골디','#e0b040',-1],['모래바람 듀크','#a07850',-1]]);
const TRAITS={guard:{n:'호위대',d:'적 수 ×1.2 · 코인 ×1.15',cnt:1.2,coin:1.15},trap:{n:'함정꾼',d:'위험요소가 자주 와요 · 현상금 ×1.1',hazM:0.6,reward:1.1},rich:{n:'재력가',d:'적 체력 ×1.12 · 현상금 ×1.25',hp:1.12,reward:1.25}};
function tierOpen(t){ const b=save.story.bnt; if(t===1) return true; if(t===4) return !!b.tier[3]&&townLv()>=3; return !!(b.tier[t-1]||b.open[t]); }
function tierLockMsg(t){ return t===4?'★★★ 대악당 포획 + 마을 Lv3':(t===3?'★★ 갱단 두목 한 번 포획':'★ 좀도둑 한 번 포획'); }
function stLootFor(t,name){ const s=save.story; const out=[]; if(s.bnt.done[name]) return out;
  if(t===1&&!stHas('shotgun')) out.push('shotgun'); if(t===2&&!stHas('rifle')) out.push('rifle');
  const nx=BT[t].loot.find(i=>!stHas(i)); if(nx) out.push(nx); return out; }
function stMkPost(t,name,col,rid,trait){
  const B0=BT[t], T0=TIER[B0.k], tr=trait?TRAITS[trait]:null, done=save.story.bnt.done[name]||0;
  const p=Object.assign({},T0,{name,col,tier:B0.k,t,label:B0.label,first:B0.first,last:B0.last,trait:trait||'',rid:rid==null?-1:rid,repeat:done>0});
  if(tr){ if(tr.cnt) p.cnt=+(p.cnt*tr.cnt).toFixed(2); if(tr.coin) p.coin=+(p.coin*tr.coin).toFixed(2); if(tr.hp) p.hp=+(p.hp*tr.hp).toFixed(2); if(tr.hazM) p.hazM=tr.hazM; }
  let rw=T0.reward*((tr&&tr.reward)||1)*(1+0.1*Math.max(0,bLv('sheriff')-1)); if(done) rw*=0.7; p.reward=Math.round(rw/10)*10;
  p.loot=stLootFor(t,name); return p; }
function makeBounties(){
  if(jOn()&&save.j){ // v15: 첫 생포는 길 지도에서 · 수배판은 잡은 현상범 다시 잡기
    const n=2+Math.max(1,bLv('board')), L=J_LIST.filter(c=>save.j.caught[c.i]).sort(()=>Math.random()-0.5).slice(0,n);
    return L.map(c=>{ const tr=Math.random()<0.4?pick(Object.keys(TRAITS)):''; const p=stMkPost(c.t,c.name,c.col,c.rid,tr); p.jIdx=c.i; return p; }).sort((a,b)=>a.t-b.t); }
  const s=save.story, n=2+Math.max(1,bLv('board')), open=[1,2,3,4].filter(tierOpen), out=[], used=new Set();
  const poolOf=t=>t===4?LEGENDS:BOUNTY_POOL[BT[t].k];
  const add=t=>{ const L=poolOf(t).filter(e=>!used.has(e[0])); if(!L.length) return false; const fresh=L.filter(e=>!s.bnt.done[e[0]]);
    const e=pick(fresh.length&&Math.random()<0.85?fresh:L); used.add(e[0]);
    const tr=(s.bnt.tier[1]&&Math.random()<(t>1?0.45:0.25))?pick(Object.keys(TRAITS)):''; out.push(stMkPost(t,e[0],e[1],e[2],tr)); return true; };
  for(const t of open.slice().reverse()) if(out.length<n) add(t);
  let g=0; while(out.length<n&&g++<30) add(pick(open));
  out.sort((a,b)=>a.t-b.t||(a.repeat?1:0)-(b.repeat?1:0));
  return out;
}
function bestPost(L){ let bi=0,bs=-1; L.forEach((p,i)=>{ const sc=p.t*10+(p.repeat?0:5)+(p.loot.length?3:0); if(sc>bs){ bs=sc; bi=i; } }); return bi; }
// 생포 → 현상금 · 전리품 · 번영 · 라이벌
function stCapture(bn){
  const s=save.story, first=!s.bnt.done[bn.name], loot=stLootFor(bn.t,bn.name), got=[];
  for(const id of loot) if(stUnlock(id,'bounty')) got.push(id);
  s.bnt.done[bn.name]=(s.bnt.done[bn.name]||0)+1; const firstTier=!s.bnt.tier[bn.t]; s.bnt.tier[bn.t]=(s.bnt.tier[bn.t]||0)+1;
  const pros=Math.round(BT[bn.t].pros*(first?1:0.5)); stProsper(pros);
  let rival=''; if(bn.rid>=0){ const sv=save.vs; sv.wins[bn.rid]=(sv.wins[bn.rid]||0)+1; if(sv.unlock<Math.min(4,bn.rid+2)){ sv.unlock=Math.min(4,bn.rid+2); rival=RIVALS[sv.unlock-1]?RIVALS[sv.unlock-1].name:''; } }
  if(bn.t===4&&first){ s.shards=(s.shards||0)+1; } // 3단계: 차원 조각 훅
  persist(); return {got,pros,first,firstTier,rival}; }

/* ---- 동굴 ---- */
const CAVE_M={dark:{n:'어둠 보물 수색',d:'깜깜한 동굴에 상자 3개 · 진짜 보물을 찾아요. 박쥐 조심!'},cart:{n:'광차 호위',d:'광차 옆에 있으면 앞으로 가요. 두더지가 광차를 노려요!'},bats:{n:'박쥐 떼 버티기',d:'45초 버티면 보물 상자가 열려요.'}};
const CAVE_MAIN=['coach','whip','shoe'], CAVE_HID=['derri','buffalo'];
function stCaveRoll(S){
  if(!R) return; R.caveOffer=null; if(S.k!=='zone'||R.caveReg[S.r]) return; const ev=save.story.ev;
  if(!ev.tut){ if(R.bounty.t===1&&S.n===1){ R.caveOffer={m:'dark',tut:true,reward:stHas('lasso')?null:'lasso',hidden:null,r:S.r}; R.caveReg[S.r]=1; } return; }
  const ch=(S.r===2?0.35:0.2)+0.1*Math.max(0,bLv('saloon')-1)+0.08*ev.pity;
  if(window.__caveForce||Math.random()<ch){ ev.pity=0; R.caveReg[S.r]=1; const ms=Object.keys(CAVE_M).filter(k=>k!==ev.lastM);
    R.caveOffer={m:window.__caveM||pick(ms),tut:false,reward:CAVE_MAIN.find(i=>!stHas(i))||null,hidden:CAVE_HID.find(i=>!stHas(i))||null,r:S.r}; }
  else ev.pity++;
  persist();
}
const caveCanEnter=o=>o&&(o.tut||save.story.ev.lantern);
function caveIntro(){
  const o=R.caveOffer; if(!o){ toMap(); return; } const M=CAVE_M[o.m]; SC='shop'; setTip('');
  const can=caveCanEnter(o);
  showOv('<div class="board paper" style="max-width:560px"><div class="plank wood">동굴 입구</div><div style="display:flex;gap:12px;align-items:center"><img src="'+caveImg()+'" style="width:96px;height:96px"><div style="flex:1"><b style="font-size:17px">'+M.n+'</b><p style="margin:4px 0;font-size:13px">'+M.d+'</p>'+
    '<p class="mini" style="margin:2px 0">보물: '+(o.reward?'서부 시대 무기 1개 (처음 보는 무기!)':'코인 상자 (서부 무기는 다 모았어요)')+(o.hidden?' · 어딘가 숨은 상자가 있대요…':'')+'</p>'+
    (o.tut?'<p class="mini" style="margin:2px 0;color:#2f7a3f"><b>광부 할아버지가 랜턴을 빌려줬어요! (첫 동굴)</b></p>':'')+'<p class="mini" style="margin:2px 0">쓰러져도 괜찮아요: 동굴에 들어가기 전 체력으로 돌아와요</p></div></div>'+
    '<div class="row"><button class="big'+(can?'':' dis')+'" id="cvGo" style="flex:1.4;margin:0">'+(can?'들어가기!':'랜턴이 필요해요 (잡화점)')+'</button><button class="big sm" id="cvSkip" style="flex:1;margin:0">지나치기</button></div></div>','center');
  $('cvGo').onclick=()=>{ if(!can) return; sfx.click(); hideOv(); R.cave=o; R.caveHp=R.hp; R.caveOffer=null; SC='battle'; initBattle(); };
  $('cvSkip').onclick=()=>{ sfx.click(); R.caveOffer=null; hideOv(); nextBattle(); };
}
let _caveImg=null;
function caveImg(){ if(_caveImg) return _caveImg; const [c,x]=mkCanvas(96,96,2); withCtx(x,()=>drawCaveIcon(48,52,1.25,0)); return (_caveImg=c.toDataURL()); }
function drawCaveIcon(x,y,s,t){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  ctx.beginPath(); ctx.moveTo(-34,22); ctx.quadraticCurveTo(-36,-26,0,-30); ctx.quadraticCurveTo(36,-26,34,22); ctx.closePath(); outlineFill('#a08068',3);
  ctx.beginPath(); ctx.moveTo(-20,22); ctx.quadraticCurveTo(-20,-12,0,-14); ctx.quadraticCurveTo(20,-12,20,22); ctx.closePath(); outlineFill('#2a1e30',2.6);
  for(const [px,py] of[[-26,-6],[24,-10],[-12,-22],[14,-22]]){ ctx.beginPath(); ctx.arc(px,py,4,0,6.28); ctx.fillStyle='rgba(60,40,30,.35)'; ctx.fill(); }
  const gl=0.6+0.4*Math.sin((t||0)*4); ctx.beginPath(); ctx.arc(0,6,9,0,6.28); ctx.fillStyle='rgba(255,220,120,'+(0.35*gl)+')'; ctx.fill();
  rr(-5,0,10,12,3); outlineFill('#ffd45a',2); rr(-2,-4,4,4,1); outlineFill('#8a7a8a',1.6);
  rr(-30,18,60,7,2); outlineFill('#8a5a38',2.2); ctx.restore(); }
function caveSpot(avoid,minD){
  for(let i=0;i<80;i++){ const x=rand(60,W-60), y=rand(TOP+50,H-60); if(AR.area&&AR.area(x,y)===-1) continue; if(Math.hypot(x-W*0.5,y-(H-64))<130) continue;
    if(AR.rocks.some(k=>Math.hypot(x-k.x,y-k.y)<k.r+34)) continue; if(avoid.some(p=>Math.hypot(x-p.x,y-p.y)<minD)) continue; return {x,y}; }
  return {x:rand(80,W-80),y:rand(TOP+60,H-80)}; }
function caveSetup(){
  const c=R.cave, M=CAVE_M[c.m];
  B.cave={m:c.m,name:M.n,st:'go',t:0,reward:c.reward,hidden:c.hidden,tut:c.tut,spT:2.5,timer:c.m==='bats'?45:0,got:[],exit:{x:W*0.5,y:H-34},cart:null,main:null,hid:null,ok:false};
  B.captured=true; B.total=0; B.boss=false; B.ufo=null; B.sup=null; B.zm=[1,1.25,1.6][c.r]*(c.tut?0.8:1);
  B.banner='동굴 · '+M.n; B.sub=c.m==='dark'?'상자를 부수면 보물이 나와요':(c.m==='cart'?'광차 옆에 붙어서 지켜요':'45초 버티기!'); B.bannerT=2.8;
  for(const k of AR.rocks) if(k.loot){ k.loot=false; k.lootId=null; }
  const used=[];
  if(c.m==='dark'){ const mi=Math.floor(Math.random()*3);
    for(let i=0;i<3;i++){ const p=caveSpot(used,150); used.push(p); const k=mkObj('crate',p.x,p.y); k.hp=k.maxHp=Math.round(k.hp*1.4); k.caveBox=true;
      if(i===mi){ k.caveMain=true; if(c.reward){ k.caveLoot=c.reward; k.unlock=true; } else k.coinBox=6; B.cave.main=k; } else k.coinBox=2.5;
      AR.rocks.push(k); } }
  if(c.m==='cart'){ const rails=(AR.rails&&AR.rails.length)?AR.rails.slice():[H*0.6]; const ry=rails.sort((a,b)=>Math.abs(a-H*0.55)-Math.abs(b-H*0.55))[0];
    AR.rocks=AR.rocks.filter(k=>Math.abs(k.y-ry)>34); B.cave.cart={x:46,y:ry,hp:12,max:12,t:0,hitT:0}; }
  if(c.hidden){ const cs=[[46,TOP+44],[W-46,TOP+44],[46,H-46],[W-46,H-46]].filter(p=>!(c.m==='cart'&&Math.abs(p[1]-B.cave.cart.y)<40)); const q=pick(cs);
    AR.rocks=AR.rocks.filter(k=>Math.hypot(k.x-q[0],k.y-q[1])>60);
    const k=mkObj('crate',q[0],q[1]); k.caveLoot=c.hidden; k.unlock=true; k.caveHid=true; k.hp=k.maxHp=Math.round(k.hp*1.6); AR.rocks.push(k); B.cave.hid=k;
    const sx=q[0]<W/2?1:-1, sy=q[1]<H/2?1:-1; AR.rocks.push(mkObj('barrel',q[0]+sx*40,q[1])); AR.rocks.push(mkObj('barrel',q[0],q[1]+sy*38)); }
  AR.navDirty=true; B.hero.dynCd=0;
}
function caveGot(id,x,y){ const C=B&&B.cave; if(!C) return; if(stUnlock(id,'cave')||!C.got.includes(id)){ if(!C.got.includes(id)) C.got.push(id); }
  text(x,y-40,'새 무기 해금!','#ffe34c',18,1.6); burst(x,y-10,18,['#ffe34c','#fff','#c78bff'],240,8); addLight(x,y,160,1.2); sfx.win(); }
function caveDone(ok,msg){ const C=B.cave; if(C.st!=='go') return; C.st='done'; C.ok=ok; B.banner=msg; B.sub='아래 출구로 나가요'+(C.hid&&AR.rocks.includes(C.hid)?' · 숨은 상자도 찾아봐요!':''); B.bannerT=2.6;
  for(const e of B.enemies){ if(e.dead) continue; e.dead=true; puff(e.x,e.y,4,'#c9b8d8'); dropCoin(e.x,e.y,2); }
  if(ok) sfx.zone(); else sfx.hurt(); }
function stepCave(dt){
  const C=B.cave, h=B.hero; if(!C||B.ended) return; C.t+=dt;
  if(C.st==='go'){
    C.spT-=dt; const alive=B.enemies.filter(e=>!e.dead).length, cap=C.m==='bats'?7:5, iv=(C.m==='bats'?1.25:2.5)*(C.tut?1.5:1);
    if(C.spT<=0){ C.spT=iv; if(alive<cap){ const r=Math.random(); const t=C.m==='cart'?(r<0.55?'mole':'rat'):(C.m==='bats'?(r<0.7?'bat':'rat'):(r<0.75?'bat':'rat'));
      let x=null,y=null; if(t==='mole'&&C.cart){ x=clamp(C.cart.x+rand(50,140),30,W-30); y=clamp(C.cart.y+rand(-60,60),TOP+30,H-30); } spawnEnemy(t,x,y,false); } }
    if(C.m==='dark'&&C.main&&!AR.rocks.includes(C.main)) caveDone(true,'보물 발견!');
    if(C.m==='bats'){ C.timer-=dt; if(C.timer<=0){ C.timer=0; if(C.reward){ spawnDrop(W/2,H/2,C.reward,{}); caveGot(C.reward,W/2,H/2); } else for(let i=0;i<14;i++) dropCoin(W/2,H/2,5); caveDone(true,'버텼다! 보물 상자 열림'); } }
    if(C.m==='cart'&&C.cart){ const k=C.cart; k.t+=dt; k.hitT=Math.max(0,k.hitT-dt); const near=Math.hypot(h.x-k.x,h.y-k.y)<130; k.moving=near; if(near) k.x+=30*dt;
      for(const e of B.enemies){ if(e.dead||e.under||e.spawnT>0) continue; if(Math.hypot(e.x-k.x,e.y-k.y)<e.r+24){ k.hp-=dt*1.4; k.hitT=0.2; } }
      if(k.hp<=0){ k.hp=0; caveDone(false,'광차가 멈췄어요…'); }
      else if(k.x>=W-50){ if(C.reward){ spawnDrop(k.x,k.y-6,C.reward,{}); caveGot(C.reward,k.x,k.y); } else for(let i=0;i<14;i++) dropCoin(k.x,k.y,5); caveDone(true,'광차 도착! 보물 획득'); } }
  } else if(Math.hypot(h.x-C.exit.x,h.y-C.exit.y)<36){ finishBattle(true); B.over=0.6; }
}
function drawCave(){
  const C=B.cave; if(!C) return; const t=B.t;
  if(C.cart){ const k=C.cart; ctx.save(); ctx.translate(k.x,k.y); softShadow(ctx,0,12,26,6,0.4); rr(-22,-14,44,22,4); outlineFill('#8a6a50',2.8); rr(-24,-18,48,7,3); outlineFill('#6a5040',2.4);
    for(let i=0;i<4;i++){ ctx.beginPath(); ctx.arc(-12+i*8,-20-Math.abs(Math.sin(t*2+i))*2,4.5,0,6.28); outlineFill(i%2?'#ffe34c':'#c9b8ff',1.8); }
    for(const s of[-1,1]){ ctx.beginPath(); ctx.arc(s*14,9,6,0,6.28); outlineFill('#5a5466',2.4); }
    if(k.hitT>0){ ctx.globalAlpha=0.5; rr(-22,-14,44,22,4); ctx.fillStyle='#fff'; ctx.fill(); ctx.globalAlpha=1; }
    ctx.restore(); bar(k.x-24,k.y-36,48,5,k.hp/k.max,'#8fe3a8');
    if(C.st==='go'){ ctx.save(); ctx.setLineDash([4,6]); ctx.strokeStyle='rgba(255,230,140,.5)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(k.x,k.y,130,0,6.28); ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.translate(W-46,k.y); woodPlate(-22,-30,44,18); T('도착',0,-21,10,'#fff4c8','center',3); ctx.restore(); }
  for(const k of AR.rocks) if(k.caveBox){ const b=Math.sin(t*3+k.x)*2; ctx.save(); ctx.translate(k.x,k.y-k.r-20+b); ctx.beginPath(); ctx.arc(0,0,9,0,6.28); outlineFill('#fff4c8',2); T('?',0,1,12,'#7a3b1c','center',0); ctx.restore(); }
  if(C.hid&&AR.rocks.includes(C.hid)){ const k=C.hid, p=0.5+0.5*Math.sin(t*3); for(let i=0;i<2;i++){ starPath(k.x+Math.cos(t*1.7+i*3)*20,k.y-26+Math.sin(t*2.1+i*3)*8,2.6+p*1.6,t); ctx.fillStyle='rgba(255,240,180,'+(0.4+0.5*p)+')'; ctx.fill(); } }
  const e=C.exit, on=C.st==='done'; ctx.save(); ctx.translate(e.x,e.y); ctx.globalAlpha=on?1:0.45; ctx.beginPath(); ctx.ellipse(0,4,34,12,0,0,6.28); ctx.fillStyle=on?'rgba(143,227,168,.55)':'rgba(255,255,255,.15)'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=on?'#8fe3a8':'rgba(255,255,255,.5)'; ctx.stroke();
  if(on){ const b=Math.sin(t*6)*3; ctx.beginPath(); ctx.moveTo(-8,-20+b); ctx.lineTo(8,-20+b); ctx.lineTo(8,-8+b); ctx.lineTo(14,-8+b); ctx.lineTo(0,4+b); ctx.lineTo(-14,-8+b); ctx.lineTo(-8,-8+b); ctx.closePath(); outlineFill('#8fe3a8',2.4); }
  T('출구',0,18,10,'#fff','center',3); ctx.restore();
}
function caveLight(hole){ const C=B.cave; if(!C) return; if(C.cart) hole(C.cart.x,C.cart.y-6,80,0.85); if(C.st==='done') hole(C.exit.x,C.exit.y,70,0.8); if(C.hid&&AR.rocks.includes(C.hid)) hole(C.hid.x,C.hid.y,26,0.35);
  for(const k of AR.rocks) if(k.caveBox) hole(k.x,k.y,30,0.45); }
function caveHud(){ const C=B.cave; let s='';
  if(C.st==='go'){ if(C.m==='dark') s='상자 '+AR.rocks.filter(k=>k.caveBox).length+'개 남음 · 진짜 보물을 찾아요'; else if(C.m==='bats') s='버티기 '+Math.ceil(C.timer)+'초'; else s='광차 '+Math.round(clamp((C.cart.x-46)/(W-96),0,1)*100)+'% · '+(C.cart.moving?'전진 중!':'광차 옆으로!'); }
  else s=C.ok?'출구로 나가요 ↓':'아쉬워요… 출구로 나가요 ↓';
  if(C.m==='bats'&&C.st==='go') bar(W/2-50,46,100,6,1-C.timer/45,'#c78bff'); else if(C.m==='cart'&&C.cart) bar(W/2-50,46,100,6,clamp((C.cart.x-46)/(W-96),0,1),'#ffd45a');
  T(s,W/2,TOP+14,12,'#fff7b0','center',3.5); }
function caveEnd(ok){
  const C=B.cave, s=save.story, got=C.got.slice(); R.cave=null;
  if(!ok) R.hp=Math.max(1,R.caveHp||1);
  if(C.ok||got.length){ s.ev.caves++; if(C.tut) s.ev.tut=true; s.ev.lastM=C.m; stProsper(20); }
  persist(); SC='cards'; $('mini').style.display='none';
  const after=()=>{ hideOv(); if(R&&R.jSide){ jCaveDone(!!(C.ok||got.length)); return; } nextBattle(); };
  const head=ok?(C.ok?'동굴 탐험 성공!':'동굴에서 나왔어요'):'동굴에서 빠져나왔어요';
  const sub=ok?(C.ok?'마을 번영 +20 · 이번 판 코인 $'+Math.floor(R.coins):'다음 동굴에서 다시 도전해요'):'체력은 동굴에 들어가기 전으로 돌아왔어요 (손해 없음)';
  if(got.length) showUnlock(got,head,sub,after);
  else { showOv('<div class="card paper" style="max-width:480px"><img src="'+caveImg()+'" style="width:80px"><h2 style="margin:4px 0">'+head+'</h2><p>'+sub+'</p><button class="big" id="cvOut">계속</button></div>','center'); $('cvOut').onclick=()=>{ sfx.click(); after(); }; }
}
function showUnlock(ids,head,sub,cb){
  const s=save.story; SC=SC==='village'?'village':SC; let h='<div class="board paper" style="max-width:640px"><div class="plank wood">'+(head||'새 무기 해금!')+'</div>'+(sub?'<p class="mini" style="text-align:center;margin:2px 0 6px">'+sub+'</p>':'')+'<div class="cards">';
  for(const id of ids){ const f=wFam(id), inS=id==='revolver'||s.slots.includes(id), S=SPG[id];
    h+='<div class="cd unl" data-u="'+id+'" style="cursor:default"><img src="'+wIcon(id)+'" style="width:64px;height:64px"><div><b style="font-size:16px">'+wName(id)+'</b> '+wTag(id)+'<span>'+(f?f.n:'')+(S&&S.ammo?' · 주우면 '+S.ammo+(S.kind==='mel'?'회':'발'):'')+'</span><i>'+(inS?'보관함에 넣었어요 · 총포상에서 들고 갈 수 있어요':'보관함이 가득 — 총포상에서 바꿔요')+'</i></div></div>'; }
  h+='</div><button class="big" id="unOk">좋아요!</button></div>'; showOv(h,'center'); sfx.win();
  $('unOk').onclick=()=>{ sfx.click(); if(cb) cb(); else hideOv(); };
}

/* ---- 총포상 (보관함) · 도감 · 전시관 ---- */
function armoryHtml(){
  const s=save.story, n=stSlots(), list=['revolver'].concat(s.slots);
  let h='<p class="mini" style="text-align:center;margin:0 0 4px">들고 가는 무기는 1개 · 보관함 '+s.slots.length+'/'+n+'칸 (총포상 증축 · 마을 Lv4에 칸이 늘어요) · 특수 무기는 전투마다 탄을 다시 채워요</p><div class="cards">';
  for(const id of list){ const on=s.carry===id, S=SPG[id];
    h+='<button class="cd'+(on?' on':'')+'" data-carry="'+id+'"><img src="'+wIcon(id)+'"><div style="flex:1"><b>'+wName(id)+(GUNS[id]&&gunLv(id)?' +'+gunLv(id):'')+'</b> '+wTag(id)+'<span>'+(GUNS[id]?GUNS[id].desc:((wFam(id)||{}).n+' · 전투마다 '+S.ammo+(S.kind==='mel'?'회':'발')+' · 다 쓰면 '+wName(stCarryBase(id))))+'</span>'+(on?'<i>들고 가요</i>':'')+'</div>'+(id!=='revolver'?'<span class="chip" data-out="'+id+'" style="position:absolute;right:6px;top:6px;padding:1px 6px">빼기</span>':'')+'</button>'; }
  for(let i=s.slots.length;i<n;i++) h+='<div class="cd" style="opacity:.55;cursor:default;justify-content:center;min-height:62px"><b>빈 칸</b></div>';
  h+='</div>';
  const rest=Object.keys(s.wep).filter(id=>id!=='revolver'&&!s.slots.includes(id));
  if(rest.length){ h+='<p class="mini" style="text-align:center;margin:6px 0 2px">창고에 있는 무기 (눌러서 보관함에 넣기)</p><div class="chips" style="justify-content:center;flex-wrap:wrap;display:flex;gap:6px">'+rest.map(id=>'<button class="chip" data-in="'+id+'"><img src="'+wIcon(id)+'" style="width:22px;height:22px">'+wName(id)+'</button>').join('')+'</div>'; }
  h+='<div class="row" style="margin-top:6px"><button class="big sm" id="toCodex" style="margin:0">무기 도감 '+stCount()+'/'+W_ALL.length+'</button></div>';
  return h; }
function stCarryBase(id){ if(GUNS[id]) return id; const S=SPG[id]; return (S&&GUNS[S.look]&&stHas(S.look))?S.look:'revolver'; }
function bindArmory(re){
  const s=save.story;
  ov.querySelectorAll('[data-carry]').forEach(el=>el.onclick=ev=>{ if(ev.target.dataset.out) return; s.carry=el.dataset.carry; persist(); sfx.click(); re(); refreshVillagePanel(); });
  ov.querySelectorAll('[data-out]').forEach(el=>el.onclick=ev=>{ ev.stopPropagation(); const id=el.dataset.out; s.slots=s.slots.filter(x=>x!==id); if(s.carry===id) s.carry='revolver'; persist(); sfx.click(); re(); refreshVillagePanel(); });
  ov.querySelectorAll('[data-in]').forEach(el=>el.onclick=()=>{ const id=el.dataset.in; if(s.slots.length>=stSlots()){ sfx.dry&&sfx.dry(); const st=ov.querySelector('.mini'); if(st) st.innerHTML='<b style="color:#b0402a">보관함이 가득 찼어요 · 먼저 하나를 빼요</b>'; return; } s.slots.push(id); persist(); sfx.click(); re(); });
  const cx=$('toCodex'); if(cx){ const row=cx.closest('.row')||cx, inn=row.closest('.boardIn'), b=$('bClose'); if(inn&&b) inn.parentNode.insertBefore(row,b); cx.onclick=()=>{ sfx.click(); showCodex(re); }; }
}
function showCodex(back){
  let h='<div class="board paper" style="max-width:800px"><div class="plank wood">무기 도감 '+stCount()+'/'+W_ALL.length+'</div>';
  for(const f of WFAM){ const n=f.ids.filter(stHas).length;
    h+='<div style="margin:4px 0 2px;font-weight:900;font-size:13px">'+f.n+' <span class="mini">'+n+'/'+f.ids.length+' · '+f.src+'</span></div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:5px">';
    for(const id of f.ids){ const has=stHas(id);
      h+='<div class="cdx" style="display:flex;align-items:center;gap:5px;border:2.5px solid #3b2a2a;border-radius:10px;padding:3px 5px;background:'+(has?'#fffaea':'#e8dcc4')+'"><img src="'+(has?wIcon(id):wIconLock(id))+'" style="width:30px;height:30px"><span style="font-size:11px;font-weight:800;line-height:1.1">'+(has?wName(id):'???')+'</span></div>'; }
    h+='</div>'; }
  h+='<button class="big" id="bClose">닫기</button></div>';
  showOv(h,'center'); $('bClose').onclick=()=>{ sfx.click(); if(back) back(); else hideOv(); };
}
const MUSE_M=[[10,150],[20,300],[30,500],[43,1000]];
function museumHtml(){ const s=save.story, n=stCount();
  let h='<p style="text-align:center;font-size:13.5px;margin:2px 0">모은 무기 '+n+'/'+W_ALL.length+' · 수집 보상을 받아요</p><div class="cards">';
  for(const [k,c] of MUSE_M){ const got=s.claim['m'+k], can=n>=k&&!got;
    h+='<button class="cd'+(can?'':' no')+'" data-mus="'+k+'"><img src="'+iconFor('star')+'"><div><b>무기 '+k+'개 모으기</b><span>$'+c+' · 번영 +40</span></div><div class="price">'+(got?'받음':(can?'받기!':n+'/'+k))+'</div></button>'; }
  h+='</div><div class="row" style="margin-top:6px"><button class="big sm" id="toCodex" style="margin:0">도감 보기</button></div>'; return h; }
function bindMuseum(re){ ov.querySelectorAll('[data-mus]').forEach(el=>el.onclick=()=>{ const k=+el.dataset.mus, m=MUSE_M.find(q=>q[0]===k), s=save.story; if(stCount()<k||s.claim['m'+k]) return; s.claim['m'+k]=1; save.bank+=m[1]; stProsper(40); persist(); sfx.win(); re(); });
  const cx=$('toCodex'); if(cx) cx.onclick=()=>{ sfx.click(); showCodex(re); }; }
function bldUpHtml(id){
  const lv=bLv(id), cap=bCap(), cost=bUpCost(id), E=BEFF[id]; if(!E) return '';
  const nxt=lv<3?E[lv]:'', can=lv<3&&lv<cap&&save.bank>=cost;
  return '<div class="row" style="align-items:center;gap:8px;margin:0 0 6px;background:rgba(255,255,255,.45);border-radius:10px;padding:4px 8px"><b style="font-size:13px">건물 Lv'+lv+'/3</b><span class="mini" style="flex:1">지금: '+E[lv-1]+(nxt?' → 다음: '+nxt:' · 최대')+(lv<3&&lv>=cap?' · 마을 Lv'+(lv===1?2:4)+' 필요':'')+'</span>'+
    (lv<3?'<button class="chip'+(can?' on':'')+'" id="bUp"'+(can?'':' style="opacity:.5"')+'>증축 $'+cost+'</button>':'')+'</div>'; }
function bindBldUp(id,re){ const b=$('bUp'); if(!b) return; b.onclick=()=>{ const lv=bLv(id), cost=bUpCost(id); if(lv>=3||lv>=bCap()||save.bank<cost) return; save.bank-=cost; save.story.bld[id]=lv+1; stProsper(15); persist(); sfx.build(); V.justBuilt=id; V.jbT=3; re(); refreshVillagePanel(); }; }
function stFlushPend(){
  const s=save.story; if(!s.pend.length||SC!=='village') return false; const p=s.pend.shift(); persist();
  if(p.k==='lv'){ showOv('<div class="card paper" style="max-width:480px"><div class="logo" style="font-size:28px"><b>마을 Lv'+p.lv+'!</b></div><h2 style="margin:4px 0">'+TOWN_NAME[p.lv-1]+'</h2><p>'+(LV_NEWS[p.lv]||'')+'</p><button class="big" id="lvOk">좋아요!</button></div>','center'); sfx.win(); $('lvOk').onclick=()=>{ sfx.click(); hideOv(); if(!stFlushPend()) refreshVillagePanel(); }; return true; }
  return stFlushPend(); }

/* ---- 마을 그림: 건물 레벨 · 마을 레벨 장식 ---- */
function drawBldLv(b,w,h,t){
  const lv=bLv(b.id); if(lv<2) return; const fx=6, fw=w-12;
  // Lv2: 현관 차양 · 화분
  ctx.save(); for(let i=0;i<5;i++){ ctx.beginPath(); ctx.moveTo(fx-4+i*(fw+8)/5,h-50); ctx.lineTo(fx-4+(i+1)*(fw+8)/5,h-50); ctx.lineTo(fx-4+(i+1)*(fw+8)/5-3,h-42); ctx.lineTo(fx-4+i*(fw+8)/5+3,h-42); ctx.closePath(); outlineFill(i%2?'#fff4d8':(lv>=3?'#ffd45a':'#9fd0ff'),1.8); }
  for(const px of[fx+2,fx+fw-6]){ rr(px,h-44,4,38,1.5); outlineFill('#8a5a38',1.6); }
  for(const wx of[fx+8,fx+fw-30]){ rr(wx-1,79,24,6,2); outlineFill('#8a5a38',1.6); for(let k=0;k<3;k++){ ctx.beginPath(); ctx.arc(wx+5+k*7,78,2.6,0,6.28); ctx.fillStyle=['#ff9ad0','#ffe34c','#8fe3a8'][k]; ctx.fill(); } }
  ctx.restore();
  // 간판 별
  for(let i=0;i<lv-1;i++){ starPath(w/2-6*(lv-2)+i*12,18,4.2,0); outlineFill('#ffe34c',1.4); }
  if(lv>=3){ // Lv3: 금테 · 발코니 · 깃발
    ctx.strokeStyle='#e0a800'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(fx-2,20); ctx.lineTo(fx+14,20); ctx.lineTo(fx+14,10); ctx.lineTo(fx+fw-14,10); ctx.lineTo(fx+fw-14,20); ctx.lineTo(fx+fw+2,20); ctx.stroke();
    rr(fx+4,44,fw-8,4,1.5); outlineFill('#c98f5a',1.6); for(let x=fx+8;x<fx+fw-6;x+=8){ ctx.beginPath(); ctx.moveTo(x,48); ctx.lineTo(x,56); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); }
    const px=fx+fw-18; rr(px-1.5,-12,3,22,1); outlineFill('#8a7a6a',1.4); const wv=Math.sin(t*4+w)*3; ctx.beginPath(); ctx.moveTo(px+1.5,-12); ctx.quadraticCurveTo(px+10,-10+wv,px+18,-7); ctx.quadraticCurveTo(px+10,-4+wv,px+1.5,-2); ctx.closePath(); outlineFill(b.col,1.6);
  }
}
function drawTownBack(t,lv,by){
  if(lv>=2){ ctx.strokeStyle=INK; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(0,by+2); ctx.quadraticCurveTo(W/2,by+22,W,by+2); ctx.stroke(); for(let i=1;i<18;i++){ const x=i*W/18, y=by+2+Math.sin(i/18*Math.PI)*10; ctx.beginPath(); ctx.moveTo(x-5,y); ctx.lineTo(x+5,y); ctx.lineTo(x,y+9); ctx.closePath(); ctx.fillStyle=['#ff8f7a','#ffe34c','#8fe3a8','#9fd0ff'][i%4]; ctx.fill(); ctx.stroke(); } }
  if(lv>=4){ // 풍차 · 물탱크 (건물 뒤)
    const wx=Math.max(176,W/2-210), wy=40; ctx.save(); ctx.translate(wx,wy); ctx.beginPath(); ctx.moveTo(-6,30); ctx.lineTo(-3,-6); ctx.lineTo(3,-6); ctx.lineTo(6,30); ctx.closePath(); outlineFill('#c9a888',2);
      ctx.rotate(t*0.8); for(let i=0;i<4;i++){ ctx.rotate(1.5708); rr(-2,-28,4,26,1.5); outlineFill('#fff4d8',1.6); } ctx.restore(); ell(wx,wy-6+0,4,4,'#8a5a38',1.6);
    const tx=Math.min(W-176,W/2+210), ty=30; ctx.save(); ctx.translate(tx,ty); for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*12,30); ctx.lineTo(s*8,8); ctx.lineWidth=2.4; ctx.strokeStyle='#6a4a32'; ctx.stroke(); }
      rr(-16,-8,32,18,5); outlineFill('#b97a48',2.2); ctx.beginPath(); ctx.moveTo(-18,-8); ctx.lineTo(0,-20); ctx.lineTo(18,-8); ctx.closePath(); outlineFill('#8a5a38',2.2); ctx.restore(); }
  if(lv>=5){ for(let i=0;i<3;i++){ const ph=(t*0.5+i*0.37)%1, fx=[W*0.2,W*0.74,W*0.5][i]+Math.sin(i*7)*30, fy=26+i*6; if(ph<0.7){ const r=6+ph*34, a=1-ph/0.7; ctx.save(); ctx.globalAlpha=a;
      for(let k=0;k<10;k++){ const an=k*0.628; ctx.beginPath(); ctx.arc(fx+Math.cos(an)*r,fy+Math.sin(an)*r*0.8,2.4,0,6.28); ctx.fillStyle=['#ffe34c','#ff9ad0','#9fd0ff','#8fe3a8'][(k+i)%4]; ctx.fill(); } ctx.restore(); } } }
}
function drawTownFront(t,lv,gap,bw,bh,by,n){
  const gy=by+bh;
  if(lv>=3){ ctx.fillStyle='#c98f5a'; ctx.fillRect(0,gy-3,W,8); ctx.strokeStyle=INK; ctx.lineWidth=1.6; ctx.strokeRect(-2,gy-3,W+4,8); ctx.strokeStyle='rgba(60,30,20,.3)'; for(let x=10;x<W;x+=18){ ctx.beginPath(); ctx.moveTo(x,gy-3); ctx.lineTo(x,gy+5); ctx.stroke(); }
    for(let i=1;i<n;i++){ const lx=i*(bw+gap)+gap/2; rr(lx-1.5,gy-36,3,34,1); outlineFill('#5a5466',1.4); const gl=0.6+0.4*Math.sin(t*5+i); ctx.beginPath(); ctx.arc(lx,gy-38,8,0,6.28); ctx.fillStyle='rgba(255,220,120,'+(0.25*gl)+')'; ctx.fill(); rr(lx-3.5,gy-43,7,8,2); outlineFill('#ffd45a',1.4); } }
}

/* ---- 대전 무기 규칙 (방장만 · lob/go 의 wr 로 동기화) ---- */
const WR_LIST=[{id:'base',n:'기본',d:'v13 그대로 · 모든 특수 총 · 맵 따라 보급'},{id:'mine',n:'내 해금',d:'사람들이 모두 해금한 무기만 (6개 미만이면 기본)'},{id:'all',n:'전체',d:'43종 모두 · 보급 시대 고르게'}];
const wrOk=id=>WR_LIST.some(x=>x.id===id)?id:'mine';
function tmSlotWu(s){ if(!s) return []; if(s.k==='h') return stUnlockList(); return Array.isArray(s.wu)?s.wu:[]; }
function tmWrCommon(){ const S=(TNET.slots||[]).filter(s=>s.k==='h'||s.k==='g'); if(!S.length) return []; let c=new Set(tmSlotWu(S[0])); for(const s of S.slice(1)){ const w=new Set(tmSlotWu(s)); c=new Set([...c].filter(i=>w.has(i))); } return [...c].filter(i=>SPG[i]); }
function tmWrResolve(){ const wr=wrOk(TNET.wr); if(wr==='base') return {wr:'base'}; if(wr==='all') return {wr:'all'}; const c=tmWrCommon(); if(c.length<6) return {wr:'base',fb:1,n:c.length}; return {wr:'mine',wp:c,n:c.length}; }
function tmWrRule(g){ if(!g||!g.wr||g.wr==='base') return null; if(g.wr==='all') return {all:true}; return {ids:new Set((g.wp||[]).filter(i=>SPG[i])),ext:true}; }
function tmSetWr(id){ if(TNET.role!=='host') return false; TNET.wr=wrOk(id); save.tmWr=TNET.wr; persist(); if(TNET.st==='lobby') tmLobbySync(); return true; }
function tmWrNote(){ const wr=wrOk(TNET.wr); if(wr!=='mine') return (WR_LIST.find(x=>x.id===wr)||{}).d||''; const n=TNET.role==='host'?tmWrCommon().length:(TNET.wn||0); return '공통 해금 '+n+'개'+(n<6?' → 6개 미만이라 기본 규칙으로':''); }

stInit(); // v15: 수배판은 pj.js 에서 jInit 다음에
window.__st={get save(){return save;},dmg:(e,d)=>damageEnemy(e,d,false,'gun'),stInit,stUnlock,stUnlockList,stMkPost,stHas,stCount,stCapture,townLv,stProsper,bLv,bCap,bUpCost,stSlots,stCarryOk,makeBounties,tierOpen,stLootFor,BT,LEGENDS,TRAITS,WFAM,W_ALL,
  curRule,stRule,rollSp:(g)=>rollSp(g),caveIntro,stCaveRoll,caveEnd,CAVE_M,showCodex,showUnlock,tmWrResolve,tmWrCommon,tmWrRule,tmSetWr,ST_GATES,stGateOpen,
  get R(){return R;},get B(){return B;},get V(){return V;},get SC(){return SC;},get TM(){return typeof TM!=='undefined'?TM:null;},get TNET(){return TNET;},get AR(){return AR;}};
