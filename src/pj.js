
/* =================== v15: 수배의 길 (가로 모험) ===================
   한 명의 주인공이 수배 전단을 보고 마을에서 길을 떠나요.
   수배범을 잡으면 전단에 CAUGHT(생포) 도장 → 다음 수배범과 다음 길이 열려요.
   샛길(보물 상자 · 동굴 · 차원의 문 자리) · 내 레벨(스토리 전용) · 3버튼 조작(이동 스틱 · 구르기 · 폭탄).
   window.__jAll = v14 방식(모든 문 열림 · 마을에서 바로 출발) — 예전 테스트용 */
const J_V=1;
const J_CH=[
  {n:'1장 · 황야 길',t:1,lv:1,reg:0,list:[['꼬마 도둑 쥐돌이','#7fc98f',-1,'jwi','마을 금고에서 사탕 상자를 몽땅 가져갔어요!'],['빈털터리 밥','#9fd0ff',-1,'','역마차 바퀴를 몰래 빼 갔어요.'],['말썽쟁이 팬지','#ffb3c7',-1,'','우물에 물감을 풀어 마을을 알록달록하게!']]},
  {n:'2장 · 협곡 길',t:2,lv:4,reg:1,list:[['선인장 샘','#7fd38a',-1,'sam','협곡 다리 통행료를 멋대로 받아요.'],['철가면 찰리','#c9c4d6',-1,'','기차 시간표를 거꾸로 붙여 놨어요.'],['사막여우 루비','#ffb36b',-1,'ruby','은행 금고 열쇠를 노리고 있대요.']]},
  {n:'3장 · 광산 길',t:3,lv:7,reg:2,list:[['검은모자 블랙햇','#555060',-1,'hat','광산 다이너마이트 창고를 차지했어요.'],['대악당 불독 잭','#b49a7a',-1,'','광차 선로를 막고 금을 가로채요.'],['황야의 폭풍 매기','#8f7fd0',-1,'','모래바람을 타고 나타나는 대악당!']]},
  {n:'4장 · 전설의 길',t:4,lv:11,reg:0,list:[['돌아온 쥐돌이','#b9c4b0',0,'','더 날쌔져서 돌아왔어요!'],['돌아온 선인장 샘','#8fd38a',1,'','가시 갑옷을 입고 돌아왔어요.'],['돌아온 사막여우 루비','#ffb36b',2,'','쌍권총이 더 빨라졌대요.'],['돌아온 블랙햇','#555060',3,'','이번엔 진짜 전설의 무법자!'],['황금 이빨 골디','#e0b040',-1,'','황금 기차를 통째로 노려요.'],['모래바람 듀크','#a07850',-1,'','황야 끝 전설의 마지막 수배범.']]}
];
const J_LIST=[]; J_CH.forEach((c,ci)=>c.list.forEach((e,k)=>J_LIST.push({i:J_LIST.length,ci,k,t:c.t,name:e[0],col:e[1],rid:e[2],met:e[3],story:e[4]})));
const J_N=J_LIST.length;
// 샛길: after = 이 수배범을 잡으면 열려요
const J_SIDE=[
  {id:'s0',after:0,k:'treasure',n:'버려진 역마차',d:'길가에 쓰러진 역마차 · 짐칸에 상자가 보여요'},
  {id:'s1',after:1,k:'cave',m:'dark',n:'선인장 동굴',d:'깜깜한 동굴 속 보물 상자 3개'},
  {id:'s2',after:2,k:'treasure',n:'바위 틈 보물',d:'커다란 바위 틈에 반짝이는 무언가'},
  {id:'s3',after:3,k:'cave',m:'cart',n:'버려진 광차 굴',d:'광차를 지켜 굴 끝까지!'},
  {id:'s4',after:4,k:'gate',g:'조선',lv:7,n:'낡은 문틀',d:'바람 소리가 나는 이상한 문틀'},
  {id:'s5',after:5,k:'treasure',n:'협곡 끝 상자',d:'절벽 아래 떨어진 화물 상자'},
  {id:'s6',after:6,k:'cave',m:'bats',n:'박쥐 동굴',d:'45초 버티면 보물 상자가 열려요'},
  {id:'s7',after:8,k:'gate',g:'별나라',lv:17,n:'별빛 문',d:'밤하늘 조각이 박힌 문'},
  {id:'s8',after:10,k:'treasure',n:'전설의 금고',d:'오래된 은행 금고가 길가에!'}
];
const J_NEED=[0,50,130,240,380,560,780,1040,1340,1680,2060,2480,2940,3440,3980,4560,5180,5840,6540,7280];
const J_MAX=J_NEED.length;
const J_XP={first:{1:120,2:200,3:300,4:450},rep:{1:25,2:40,3:60,4:90},cave:60,treasure:30,weapon:15,met:20,vs:10,vsWin:20,vsCap:100};
const J_GATE={build:3,saloon:4,vs:5,museum:6,room:8,sheriff:9,adv:10};
const J_UNL={
  2:['샛길이 보여요 · 길가의 보물 상자와 동굴'],
  3:['마을 짓기 시작 · 잡화점 · 대장간'],
  4:['2장 협곡 길','살롱 건설 · 출발 전 음료'],
  5:['대전 열림 · AI 봇과 1대1~3대3'],
  6:['무기 전시관 건설 · 수집 보상'],
  7:['3장 광산 길','차원의 문 자리 발견 (조선 · 준비 중)'],
  8:['친구방 · 온라인 대전 방 만들기'],
  9:['보안관 사무소 · 부보안관 동료'],
  10:['고급 조작 (수동 조준 · 발사 모드)','무기 개조 슬롯 (다음 업데이트)'],
  11:['4장 전설의 길']
};
function jOn(){ return !(window.__jAll||window.__tmBot||window.__bridge3||window.__bridge||window.__netBot); } // 테스트 훅이 켜지면 v14 방식
function jInit(){
  let j=save.j;
  if(!j||typeof j!=='object'||j.v!==J_V){
    const s=save.story||{bnt:{done:{},tier:{}}}, b=s.bnt||{done:{},tier:{}};
    const legacy=!!(s.legacy||(save.runs||0)>0||Object.keys(b.done||{}).length);
    j={v:J_V,started:legacy,caught:{},side:{},xp:0,met:{hero:1},ctl:{roll:legacy,dyn:legacy},adv:false,tut:{move:legacy?1:0},day:{d:'',n:0},pend:[],seen:{}};
    if(legacy){
      // 예전 생포 기록 → 사슬 앞에서부터 도장 · 경험치 다시 계산
      let stop=false;
      J_CH.forEach((c,ci)=>{ const tierN=(b.tier&&b.tier[c.t])||0; let n=c.list.filter(e=>b.done[e[0]]).length; n=Math.max(n,Math.min(c.list.length,tierN)); if(stop) n=0; if(n<c.list.length) stop=true;
        c.list.forEach((e,k)=>{ if(k<n) j.caught[J_LIST.find(q=>q.ci===ci&&q.k===k).i]=1; });
        const fst=Math.min(c.list.length,tierN), rep=Math.max(0,tierN-fst); j.xp+=fst*J_XP.first[c.t]+rep*J_XP.rep[c.t]; });
      j.xp+=((s.ev&&s.ev.caves)||0)*J_XP.cave+Math.max(0,Object.keys(s.wep||{}).length-1)*J_XP.weapon;
      for(const q of CH_LIST) j.met[q.id]=1; // 이미 쓰던 캐릭터는 뺏지 않아요
      if(s.ev&&s.ev.lantern) j.side.s0=1;
      j.migr=1;
    }
    save.j=j;
  }
  j.caught=j.caught||{}; j.side=j.side||{}; j.met=Object.assign({hero:1},j.met||{}); j.ctl=Object.assign({roll:false,dyn:false},j.ctl||{}); j.tut=j.tut||{}; j.day=j.day||{d:'',n:0}; j.pend=Array.isArray(j.pend)?j.pend:[]; j.seen=j.seen||{};
  if(typeof j.xp!=='number'||!(j.xp>=0)) j.xp=0;
  persist();
}
function jIdx(){ for(let i=0;i<J_N;i++) if(!save.j.caught[i]) return i; return J_N; }
function jLvOf(xp){ let l=1; for(let i=1;i<J_MAX;i++) if(xp>=J_NEED[i]) l=i+1; return l; }
function jLv(){ return save.j?jLvOf(save.j.xp):1; }
function jXpBar(){ const l=jLv(), a=J_NEED[l-1], z=l<J_MAX?J_NEED[l]:a; return {l,a,z,f:l<J_MAX?(save.j.xp-a)/(z-a):1,cur:save.j.xp}; }
function jXp(n,src){ const j=save.j; if(!j||!(n>0)) return {lv0:jLv(),lv1:jLv(),n:0}; const l0=jLv(); j.xp=Math.round(j.xp+n); const l1=jLv(); for(let l=l0+1;l<=l1;l++) j.pend.push(l); persist(); if(window.__jLog) window.__jLog.push(['xp',n,src,l1]); return {lv0:l0,lv1:l1,n}; }
function jGate(k){ return !jOn()||jLv()>=(J_GATE[k]||1); }
function jChOpen(ci){ return !jOn()||jLv()>=J_CH[ci].lv; }
function jDmgMul(){ return (SC==='battle'&&jOn()&&save.j)?1+0.02*(jLv()-1):1; }
function jCtl(){ return (!jOn()||!save.j)?{roll:true,dyn:true}:save.j.ctl; }
function jHeroCh(){ if(jYeoni()) return 'yeoni'; const c=myCh(); return (!jOn()||(save.j&&save.j.met[c]))?c:'hero'; }
function jBldNeed(id){ return {store:J_GATE.build,smith:J_GATE.build,saloon:J_GATE.saloon,museum:J_GATE.museum,sheriff:J_GATE.sheriff}[id]||0; }
function jPost(i){ const c=J_LIST[i]; const p=stMkPost(c.t,c.name,c.col,c.rid,''); p.jIdx=i; p.jStory=c.story; return p; }
// 무기 해금 · 대전 → 작은 경험치
function jOnUnlock(){ if(save.j&&jOn()) jXp(J_XP.weapon,'weapon'); }
function jVsXp(won){ const j=save.j; if(!j) return 0; const d=new Date().toISOString().slice(0,10); if(j.day.d!==d) j.day={d,n:0};
  const n=Math.min(won?J_XP.vsWin:J_XP.vs,J_XP.vsCap-j.day.n); if(n<=0) return 0; j.day.n+=n; jXp(n,'vs'); return n; }

/* ---- 생포 결과 (toResult 에서) ---- */
function jOnWin(bn,cap){
  if(!jOn()||!save.j) return null; const j=save.j, i=bn.jIdx, out={xp:0,met:'',lv0:jLv(),first:false,stamp:-1};
  if(i!=null&&!j.caught[i]){ j.caught[i]=1; out.first=true; out.stamp=i; out.xp+=J_XP.first[bn.t]||100; const c=J_LIST[i];
    if(c.met&&!j.met[c.met]){ j.met[c.met]=1; out.met=c.met; out.xp+=J_XP.met; } }
  else out.xp+=J_XP.rep[bn.t]||20;
  const r=jXp(out.xp,'capture'); out.lv1=r.lv1; J.stampPend=out.stamp; persist(); return out; }
function jResHtml(o){ if(!o) return ''; const b=jXpBar();
  let h='<div style="display:flex;gap:8px;align-items:center;justify-content:center;margin:2px 0"><b style="background:#ffe34c;border:2.5px solid #3b2a2a;border-radius:12px;padding:1px 8px">Lv'+o.lv1+'</b><span><b>경험치 +'+o.xp+'</b>'+(o.lv1>o.lv0?' · <b style="color:#2f7a3f">레벨 업! Lv'+o.lv0+' → Lv'+o.lv1+'</b>':' · 다음 레벨까지 '+Math.max(0,b.z-b.cur))+'</span></div>';
  if(o.first) h+='<p class="mini" style="margin:0">수배 전단에 <b>CAUGHT</b> 도장 · '+(o.stamp+1<J_N?(wOn()?'다음 은신처가 황야 지도에 나타나요!':'다음 길이 열려요!'):'수배의 길 1막 끝!')+'</p>';
  if(o.met){ const c=chById(o.met); h+='<div style="display:flex;gap:6px;align-items:center;justify-content:center"><img src="'+chImg(o.met)+'" style="width:34px;height:40px"><span class="mini"><b>새 만남: '+c.short+'</b> — 이제 주인공으로 고를 수 있어요</span></div>'; }
  return h; }

/* ---- 장면: 길 지도 ---- */
const J={cx:0,hits:[],drag:null,walk:null,anim:null,flushAt:0,last:0,stampPend:-1,hx:null};
const jRoadY=x=>192+28*Math.sin(x/150);
const jHomeX=i=>i<=0?150:jX(i-1)+74;
function jX(i){ if(i<0) return 70; const c=J_LIST[Math.min(i,J_N-1)]; return 210+i*160+c.ci*90+(i>=J_N?160:0); }
const J_WW=()=>jX(J_N-1)+300;
function jSideXY(sd){ const x=(jX(sd.after)+jX(sd.after+1))/2; return {x,y:jRoadY(x)-104}; }
function jSideOpen(sd){ return !!save.j.caught[sd.after]; }
function jCam(x){ J.cx=clamp(x-W*0.45,0,Math.max(0,J_WW()-W)); }
function jEnter(){ jInit(); if(!save.j.started) jOpening(); else toJourney(); }
function toJourney(o){
  if(wOn()){ toWild(o&&o.wild||{heal:true}); return; } // v16: 넓은 황야
  o=o||{}; jInit(); SC='journey'; B=null; R=null; VS=null; paused=false; ctReset(); hideOv(); $('mini').style.display='none'; setMusic('town');
  const i=jIdx(); J.walk=null;
  if(J.stampPend>=0){ const s=J.stampPend; J.stampPend=-1; J.anim={k:'stamp',i:s,t:0}; jCam(jX(s)+80); J.hx=jX(s)+74; }
  else { J.anim=null; jCam(jX(Math.min(i,J_N-1))); J.hx=jHomeX(i); }
  J.flushAt=gT+(J.anim?2.3:0.25); jPanel();
}
function jPanel(){
  if(SC!=='journey') return; const i=jIdx(), nx=i<J_N?J_LIST[i]:null;
  setButtons([{id:'title',label:'←',sub:'처음',down:()=>{ sfx.click(); showModes(); }},
    {id:'town',label:'마을',sub:TOWN_NAME[townLv()-1],down:()=>{ sfx.click(); toVillage(); }},
    {id:'hero',label:'주인공',sub:chById(jHeroCh()).short,cls:'roll',down:()=>{ sfx.click(); jHeroPick(); }},
    {id:'go',label:'출발!',sub:nx?nx.name:'수배 완료',cls:'go',down:()=>{ sfx.click(); if(nx) jBountyOv(i); else jEndOv(); }}]);
  panelRefs.title.el.style.flex='0 0 64px';
}
let _jChest=null;
function jChestImg(){ if(_jChest) return _jChest; const [c,x]=mkCanvas(80,80,2); withCtx(x,()=>jDrawChest(40,48,1.5,0,false)); return (_jChest=c.toDataURL()); }
let _jGateImg=null;
function jGateImg(){ if(_jGateImg) return _jGateImg; const [c,x]=mkCanvas(80,80,2); withCtx(x,()=>jDrawGate(40,46,1.4,0,true)); return (_jGateImg=c.toDataURL()); }
function jDrawChest(x,y,s,t,open){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  ctx.fillStyle='rgba(60,30,10,.25)'; ctx.beginPath(); ctx.ellipse(0,14,22,5,0,0,6.28); ctx.fill();
  rr(-18,-4,36,18,3); outlineFill('#b9763e',2.6); ctx.strokeStyle='#e0b040'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(-18,3); ctx.lineTo(18,3); ctx.stroke();
  if(open){ ctx.beginPath(); ctx.moveTo(-18,-4); ctx.lineTo(-14,-20); ctx.lineTo(18,-16); ctx.lineTo(18,-4); ctx.closePath(); outlineFill('#c9864e',2.4); for(let k=0;k<4;k++){ starPath(-8+k*6,-8-Math.sin(t*4+k)*3,3,t); outlineFill('#ffe34c',1.2); } }
  else { ctx.beginPath(); ctx.moveTo(-18,-4); ctx.quadraticCurveTo(0,-20,18,-4); ctx.closePath(); outlineFill('#c9864e',2.4); }
  rr(-4,-2,8,9,2); outlineFill('#ffd42a',2); ctx.restore(); }
function jDrawGate(x,y,s,t,lit){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  ctx.beginPath(); ctx.moveTo(-20,18); ctx.lineTo(-20,-10); ctx.quadraticCurveTo(0,-34,20,-10); ctx.lineTo(20,18); ctx.closePath(); outlineFill('#8a7a6a',3);
  ctx.beginPath(); ctx.moveTo(-13,18); ctx.lineTo(-13,-8); ctx.quadraticCurveTo(0,-25,13,-8); ctx.lineTo(13,18); ctx.closePath();
  const g=ctx.createRadialGradient(0,0,2,0,0,20); g.addColorStop(0,lit?'#f4e8ff':'#6a6070'); g.addColorStop(1,lit?'#9a6ad8':'#3a3440'); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke();
  if(lit){ ctx.strokeStyle='rgba(255,255,255,.75)'; ctx.lineWidth=1.6; ctx.beginPath(); for(let a=0;a<9;a+=0.3){ const r=a*1.3; ctx.lineTo(Math.cos(a+t*2)*r,2+Math.sin(a+t*2)*r); } ctx.stroke(); }
  ctx.restore(); }
function jDrawDeco(ci,x0,x1){ const c=J_CH[ci], rnd=seeded(ci*17+3);
  for(let x=x0+30;x<x1-20;x+=70+rnd()*50){ const up=rnd()<0.5, y=up?60+rnd()*40:268+rnd()*40;
    if(Math.abs(y-jRoadY(x))<44) continue;
    if(c.reg===0&&ci!==3){ cactusProp(x,y,0.7+rnd()*0.4); }
    else if(c.reg===1){ ctx.beginPath(); ctx.moveTo(x-26,y+10); ctx.lineTo(x-16,y-18); ctx.lineTo(x+16,y-18); ctx.lineTo(x+26,y+10); ctx.closePath(); ctx.fillStyle='#d98a5e'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle='rgba(59,42,42,.55)'; ctx.stroke(); }
    else if(c.reg===2){ ctx.beginPath(); ctx.arc(x,y+6,16,Math.PI,0); ctx.closePath(); ctx.fillStyle='#8f7a6a'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); ctx.beginPath(); ctx.arc(x,y+6,9,Math.PI,0); ctx.fillStyle='#2a1e30'; ctx.fill(); }
    else { starPath(x,y,6+rnd()*3,rnd()*3); outlineFill('#ffe9a0',1.6); } } }
function drawJourney(t){
  ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);
  const dt=Math.min(0.1,Math.max(0,t-(J.last||t))); J.last=t; const j=save.j; if(!j) return;
  if(keys.ArrowLeft||keys.a||keys.A) J.cx-=420*dt; if(keys.ArrowRight||keys.d||keys.D) J.cx+=420*dt;
  J.cx=clamp(J.cx,0,Math.max(0,J_WW()-W));
  const idx=jIdx();
  // 바탕 양피지
  const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#f8e8c0'); g.addColorStop(1,'#ecd09a'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.save(); ctx.translate(-Math.round(J.cx),0); J.hits=[];
  const vis=(x,m)=>x>J.cx-(m||120)&&x<J.cx+W+(m||120);
  // 장마다 땅 색 · 장식
  J_CH.forEach((c,ci)=>{ const f=J_LIST.find(q=>q.ci===ci), l=J_LIST.filter(q=>q.ci===ci).pop(); const x0=jX(f.i)-100, x1=jX(l.i)+100; if(!vis((x0+x1)/2,(x1-x0)/2+120)) return;
    const reg=REGIONS[c.reg]; ctx.fillStyle=ci===3?'rgba(255,215,120,.28)':reg.ground[0]+'88'; rr(x0,52,x1-x0,H-116,22); ctx.fill(); ctx.strokeStyle='rgba(120,80,40,.25)'; ctx.lineWidth=2; ctx.setLineDash([6,8]); ctx.stroke(); ctx.setLineDash([]);
    jDrawDeco(ci,x0,x1);
    const open=jChOpen(ci); woodPlate(x0+12,H-104,150,24); T(c.n+(open?'':' · Lv'+c.lv),x0+87,H-92,12,open?'#fff4c8':'#ffd0a0','center',3); });
  // 길
  const openTo=idx>=J_N?J_WW():jX(idx), roadPath=(a,b)=>{ ctx.beginPath(); for(let x=a;x<=b;x+=10){ const y=jRoadY(x)+20; if(x===a) ctx.moveTo(x,y); else ctx.lineTo(x,y); } };
  let openX=openTo; if(J.anim&&J.anim.k==='stamp'){ const f=clamp((J.anim.t-1.0)/1.1,0,1); const pv=jX(J.anim.i); openX=pv+(openTo-pv)*f; }
  const a0=Math.max(40,J.cx-40), a1=Math.min(J_WW()-140,J.cx+W+40);
  if(a1>a0){ ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
    roadPath(a0,a1); ctx.strokeStyle='rgba(120,90,60,.35)'; ctx.lineWidth=22; ctx.setLineDash([10,12]); ctx.stroke(); ctx.setLineDash([]);
    const b1=Math.min(a1,openX); if(b1>a0){ roadPath(a0,b1); ctx.strokeStyle=INK; ctx.lineWidth=30; ctx.stroke(); roadPath(a0,b1); ctx.strokeStyle='#d9ac72'; ctx.lineWidth=24; ctx.stroke(); roadPath(a0,b1); ctx.strokeStyle='rgba(255,250,220,.55)'; ctx.lineWidth=3; ctx.setLineDash([8,12]); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore(); }
  // 마을
  if(vis(70)){ const tx=70, ty=jRoadY(70)-6; for(const [dx,w,h,c] of[[-34,26,30,'#ffb3a0'],[-6,30,40,'#c98f5a'],[24,24,28,'#9fb4c8']]){ rr(tx+dx,ty-h,w,h,3); outlineFill(c,2.4); ctx.beginPath(); ctx.moveTo(tx+dx-3,ty-h); ctx.lineTo(tx+dx+w/2,ty-h-12); ctx.lineTo(tx+dx+w+3,ty-h); ctx.closePath(); outlineFill('#8a5a38',2.2); }
    woodPlate(tx-30,ty-78,60,20); T('마을',tx,ty-68,12,'#fff4c8','center',3); J.hits.push({x:tx-50,y:ty-60,w:100,h:112,act:()=>{ sfx.click(); toVillage(); }}); }
  // 샛길
  for(const sd of J_SIDE){ const p=jSideXY(sd); if(!vis(p.x)) continue; const op=jSideOpen(sd), done=!!j.side[sd.id], rx=jRoadY(p.x)+8;
    ctx.save(); ctx.setLineDash([3,7]); ctx.lineWidth=3; ctx.strokeStyle=op?'rgba(120,80,40,.7)':'rgba(120,80,40,.25)'; ctx.beginPath(); ctx.moveTo(p.x,rx); ctx.quadraticCurveTo(p.x+30,(rx+p.y)/2,p.x,p.y+22); ctx.stroke(); ctx.restore();
    if(!op){ ctx.beginPath(); ctx.arc(p.x,p.y,15,0,6.28); ctx.fillStyle='rgba(150,120,90,.35)'; ctx.fill(); T('?',p.x,p.y+1,15,'rgba(90,60,40,.6)','center',0); continue; }
    ctx.save(); ctx.globalAlpha=done?0.6:1; const bob=done?0:Math.sin(t*3+p.x)*2;
    if(sd.k==='treasure') jDrawChest(p.x,p.y+bob,1,t,done); else if(sd.k==='cave') drawCaveIcon(p.x,p.y+bob,0.62,t); else jDrawGate(p.x,p.y+bob,0.82,t,jLv()>=sd.lv);
    ctx.restore();
    if(done){ ctx.beginPath(); ctx.arc(p.x+18,p.y-14,8,0,6.28); outlineFill('#8fe3a8',2); T('✓',p.x+18,p.y-13,11,INK,'center',0); }
    else if(sd.k!=='gate'){ const pu=0.5+0.5*Math.sin(t*5); ctx.beginPath(); ctx.arc(p.x,p.y,27+pu*3,0,6.28); ctx.strokeStyle='rgba(255,220,60,'+(0.4+0.4*pu)+')'; ctx.lineWidth=3; ctx.stroke(); }
    T(sd.k==='gate'?'차원의 문 · '+sd.g:sd.n,p.x,p.y-30,10.5,'#5a3e2a','center',0);
    J.hits.push({x:p.x-30,y:p.y-30,w:60,h:58,act:()=>{ sfx.click(); jSideOv(sd); }}); }
  // 수배 전단
  for(let i=0;i<J_N;i++){ const x=jX(i); if(!vis(x)) continue; const c=J_LIST[i], y=jRoadY(x)-46, pw=56, ph=76, cau=!!j.caught[i], nxt=i===idx, gated=nxt&&!jChOpen(c.ci);
    if(cau||nxt){ const bn=jPost(i);
      if(nxt&&!gated){ const pu=0.5+0.5*Math.sin(t*4); ctx.beginPath(); ctx.arc(x,y+ph/2,52+pu*5,0,6.28); ctx.fillStyle='rgba(255,236,120,'+(0.22+0.18*pu)+')'; ctx.fill(); }
      drawWantedPoster(x-pw/2,y,pw,ph,bn,nxt,t,false);
      if(cau){ let sc=1, al=1; if(J.anim&&J.anim.k==='stamp'&&J.anim.i===i){ const f=clamp(J.anim.t/0.45,0,1); sc=1+(1-f)*1.6; al=f; if(f<1&&f>0.9) J.shake=0.2; }
        ctx.save(); ctx.globalAlpha=al; ctx.translate(x,y+ph*0.55); ctx.rotate(-0.24); ctx.scale(sc,sc); rr(-30,-13,60,26,4); ctx.fillStyle='rgba(255,240,230,.55)'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='#b8402a'; ctx.stroke();
        T('CAUGHT',0,-3,12.5,'#b8402a','center',0,SERIF); T('생포',0,8.5,8.5,'#b8402a','center',0); ctx.restore(); }
      if(nxt){ const by=y-20+Math.sin(t*5)*4; ctx.beginPath(); ctx.moveTo(x-9,by-10); ctx.lineTo(x+9,by-10); ctx.lineTo(x,by+2); ctx.closePath(); outlineFill(gated?'#d9c8a0':'#ffe34c',2.4); T(gated?'Lv'+J_CH[c.ci].lv+' 필요':'다음 수배!',x,by-20,11,gated?'#a0503c':'#7a3b1c','center',3); }
      if(gated){ ctx.save(); ctx.globalAlpha=0.55; rr(x-pw/2,y,pw,ph,5); ctx.fillStyle='#6a5a4a'; ctx.fill(); ctx.restore(); ctx.save(); ctx.translate(x,y+ph/2); rr(-9,-4,18,14,3); outlineFill('#ffd42a',2.2); ctx.beginPath(); ctx.arc(0,-4,6,Math.PI,0); ctx.lineWidth=2.6; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore(); }
    } else { ctx.save(); ctx.translate(x,y); ctx.rotate(((x*7)%5-2)*0.012); rr(-pw/2,0,pw,ph,5); outlineFill('#cdb894',2.4); ctx.fillStyle='rgba(90,70,50,.35)'; ctx.beginPath(); ctx.arc(0,ph*0.38,13,0,6.28); ctx.fill(); ctx.fillRect(-15,ph*0.52,30,10); T('?',0,ph*0.38,15,'#f3e6c8','center',0); T('★'.repeat(c.t),0,ph*0.85,8,'rgba(90,60,40,.6)','center',0); ctx.restore(); }
    T(cau||nxt?c.name:'???',x,y+ph+12,10.5,cau?'#6a4a32':INK,'center',0);
    J.hits.push({x:x-pw/2-6,y:y-30,w:pw+12,h:ph+50,act:()=>{ sfx.click(); jPosterTap(i); }}); }
  // 끝 표지판
  { const x=J_WW()-170; if(vis(x)){ const y=jRoadY(x)-30; rr(x-3,y,6,56,2); outlineFill('#8a5a38',2); woodPlate(x-62,y-8,124,30); T('2막 · 다음 이야기',x,y+7,12,'#fff4c8','center',3); } }
  // 주인공
  if(J.walk){ const w=J.walk; w.t+=dt; const f=clamp(w.t/w.d,0,1); J.hx=w.x0+(w.x1-w.x0)*(f<0.5?2*f*f:1-2*(1-f)*(1-f)); if(J.hx>J.cx+W*0.62||J.hx<J.cx+W*0.2) J.cx+=(J.hx-(J.cx+W*0.45))*Math.min(1,dt*4); if(f>=1){ J.walk=null; if(w.cb) w.cb(); } }
  if(J.anim){ J.anim.t+=dt; if(J.anim.t>2.4) J.anim=null; }
  { const hx=J.hx==null?jHomeX(idx):J.hx, hy=jRoadY(hx)+22, mv=!!J.walk; ctx.save(); ctx.translate(hx,hy); ctx.scale(1.05,1.05);
    drawHero({x:0,y:0,aim:0,dx:mv?1:0,dy:0,roll:0,inv:0,hurt:0,blink:(t%3)<0.12?0.1:1,recoil:0,step:mv?t*14:0,face:1},t,{gun:stCarryBase(save.story.carry),ch:jHeroCh()}); ctx.restore(); }
  ctx.restore();
  // HUD
  const xb=jXpBar(); paperPlate(8,6,206,38); ctx.beginPath(); ctx.arc(30,25,15,0,6.28); outlineFill('#ffe34c',2.6); T('Lv',30,18,8.5,INK,'center',0); T(String(xb.l),30,29,14,INK,'center',0);
  T(xb.l<J_MAX?'경험치 '+xb.cur+' / '+xb.z:'최고 레벨!',52,17,10.5,'#6a4a32','left',0); bar(52,26,152,8,clamp(xb.f,0,1),'#8fe3a8');
  const cn=idx<J_N?J_CH[J_LIST[idx].ci].n:'수배 완료'; woodPlate(W/2-92,6,184,26); T('수배의 길 · '+cn,W/2,19,12.5,'#fff4c8','center',3.4);
  paperPlate(W-130,6,122,26); ctx.beginPath(); ctx.arc(W-114,19,7,0,6.28); outlineFill('#ffd42a',2); T('금고 $'+Math.floor(save.bank),W-102,19,13,'#7a5a10','left',0);
  T('← 끌어서 길을 둘러봐요 →',W/2,44,10,'rgba(90,60,40,.75)','center',0);
  if(J.toast&&t-J.toast.t<2.6){ const a=clamp((2.6-(t-J.toast.t))*2,0,1); ctx.save(); ctx.globalAlpha=a; woodPlate(W/2-120,H-112,240,30); T(J.toast.s,W/2,H-97,13,'#fff4c8','center',3.4); ctx.restore(); }
  if(J.flushAt&&t>=J.flushAt&&!ov.classList.contains('show')&&!J.walk){ J.flushAt=0; jFlush(); }
}
function jHitAt(p){ const wx=p.x+J.cx; for(let k=J.hits.length-1;k>=0;k--){ const r=J.hits[k]; if(wx>=r.x&&wx<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h) return r; } return null; }
function jDown(p){ J.drag={x:p.x,cx:J.cx,mv:false}; }
function jMove(p){ if(!J.drag) return; const dx=p.x-J.drag.x; if(Math.abs(dx)>8) J.drag.mv=true; if(J.drag.mv) J.cx=clamp(J.drag.cx-dx,0,Math.max(0,J_WW()-W)); }
function jUp(p){ const d=J.drag; J.drag=null; if(d&&!d.mv&&!J.walk&&!ov.classList.contains('show')){ const r=jHitAt(p); if(r) r.act(); } }
function jTap(x,y){ const r=jHitAt({x,y}); if(r){ r.act(); return true; } return false; }
// 출발: 주인공이 길을 따라 걸어간 뒤 전투
function jWalkTo(x,cb,fast){ if(fast||window.__jFast){ J.hx=x; if(cb) cb(); return; } J.walk={x0:J.hx==null?70:J.hx,x1:x,t:0,d:clamp(Math.abs(x-(J.hx||70))/200,0.9,1.6),cb}; }
function jGo(i,fast){ const c=J_LIST[i]; if(!c) return false; if(!jChOpen(c.ci)){ jGateMsg(c.ci); return false; } hideOv();
  if(SC==='wild'&&rdWant()){ wStash(); rdStart(i); return true; }
  if(SC==='wild'){ wStash(); if(W_HIDE[i]){ save.w.x=W_HIDE[i][0]; save.w.y=Math.min(WMAPS.wild.h-40,W_HIDE[i][1]+95); } startRun(jPost(i)); return true; } jWalkTo(jX(i)-36,()=>startRun(jPost(i)),fast); return true; }
function jPosterTap(i){ const j=save.j, idx=jIdx();
  if(j.caught[i]||i===idx){ jBountyOv(i); return; }
  showOv('<div class="card paper" style="max-width:420px"><h2 style="margin:4px 0">아직 모르는 수배범</h2><p>앞의 수배범을 먼저 잡으면 이 전단이 보여요.</p><button class="big" id="bClose">닫기</button></div>','center'); $('bClose').onclick=()=>{ sfx.click(); hideOv(); }; }
function jGateMsg(ci){ const c=J_CH[ci], xb=jXpBar();
  showOv('<div class="card paper" style="max-width:480px"><div class="logo" style="font-size:24px"><b>'+c.n+'</b></div><p><b>Lv'+c.lv+'</b>이 되면 이 길이 열려요 (지금 Lv'+xb.l+')</p><p class="mini">경험치 모으기: 잡은 수배범 다시 잡기 · 샛길 보물과 동굴 · 새 무기 · 대전</p><button class="big" id="bClose">닫기</button></div>','center'); $('bClose').onclick=()=>{ sfx.click(); hideOv(); }; }
function jBountyOv(i){
  const c=J_LIST[i], bn=jPost(i), cau=!!save.j.caught[i], gated=!jChOpen(c.ci), B0=BT[bn.t];
  if(gated&&!cau){ jGateMsg(c.ci); return; }
  const xp=cau?J_XP.rep[bn.t]:J_XP.first[bn.t]+(c.met&&!save.j.met[c.met]?J_XP.met:0);
  showOv('<div class="board paper" style="max-width:600px"><div class="plank wood">'+(cau?'다시 수배':'현상수배')+' · '+J_CH[c.ci].n+'</div><div class="boardIn"><div style="display:flex;gap:12px;align-items:center"><img src="'+posterImg(bn,92,130)+'" style="width:76px;height:107px"><div style="flex:1;text-align:left">'+
    '<b style="font-size:17px">'+'★'.repeat(bn.stars)+' '+bn.name+'</b><p style="margin:3px 0;font-size:13px">'+c.story+'</p>'+
    '<p class="mini" style="margin:2px 0">'+B0.area+' · 마지막에 두목을 생포해요</p>'+
    '<p class="mini" style="margin:2px 0;color:#2f7a3f"><b>현상금 $'+bn.reward+(cau?' (재수배 70%)':'')+' · 경험치 +'+xp+'</b>'+(bn.loot.length?' · 전리품 새 무기 '+bn.loot.length+'개':'')+(c.met&&!save.j.met[c.met]?' · 생포하면 '+chById(c.met).short+'와 친구가 돼요':'')+'</p>'+
    '</div></div></div><div class="row"><button class="big" id="jStart" style="flex:1.4;margin:0">'+(cau?'다시 잡으러!':'출발!')+'</button><button class="big sm" id="bClose" style="flex:1;margin:0">닫기</button></div></div>','center');
  $('jStart').onclick=()=>{ audioInit(); sfx.click(); jGo(i); };
  $('bClose').onclick=()=>{ sfx.click(); hideOv(); };
}
function jEndOv(){ showOv('<div class="card paper" style="max-width:460px"><div class="logo" style="font-size:26px"><b>수배의 길 1막 끝!</b></div><p>잡은 수배범은 언제든 다시 잡을 수 있어요. 차원의 문 너머 모험은 다음 업데이트에서 이어져요.</p><button class="big" id="bClose">닫기</button></div>','center'); $('bClose').onclick=()=>{ sfx.click(); hideOv(); }; }
// 오프닝: 게시판의 수배 전단 → 길을 떠난다
function jOpening(){
  if(wOn()){ wOpening(); return; }
  jInit(); SC='journey'; B=null; R=null; hideOv(); $('mini').style.display='none'; setMusic('town'); J.hx=70; jCam(70); jPanel();
  const bn=jPost(0);
  showOv('<div class="board paper" style="max-width:600px"><div class="plank wood">마을 게시판에 새 전단!</div><div class="boardIn"><div style="display:flex;gap:12px;align-items:center"><img src="'+posterImg(bn,92,130)+'" style="width:80px;height:113px"><div style="flex:1;text-align:left">'+
    '<b style="font-size:17px">현상수배: '+bn.name+'</b><p style="margin:4px 0;font-size:13.5px">'+J_LIST[0].story+' 마을 사람들이 판초를 찾아왔어요.</p>'+
    '<p style="margin:4px 0;font-size:13.5px"><b>「좋아, 내가 잡아 올게!」</b></p><p class="mini" style="margin:2px 0">길을 따라 수배범을 하나씩 잡아요 · 잡을 때마다 다음 길이 열려요</p></div></div></div>'+
    '<div class="row"><button class="big" id="jGo" style="flex:1.4;margin:0">길을 떠난다!</button><button class="big sm" id="bClose" style="flex:1;margin:0">지도 먼저 볼래요</button></div></div>','center');
  $('jGo').onclick=()=>{ audioInit(); sfx.click(); save.j.started=true; persist(); hideOv(); jGo(0); };
  $('bClose').onclick=()=>{ sfx.click(); save.j.started=true; persist(); hideOv(); };
}
// 샛길
function jSideOv(sd){
  const done=!!save.j.side[sd.id], ci=J_LIST[sd.after].ci;
  if(sd.k==='treasure'){
    showOv('<div class="card paper" style="max-width:460px"><img src="'+jChestImg()+'" style="width:70px"><h2 style="margin:2px 0">'+sd.n+'</h2><p>'+(done?'이미 열어 본 상자예요.':sd.d)+'</p>'+
      (done?'':'<button class="big" id="jOpen">열어 보기</button>')+'<button class="big sm" id="bClose">닫기</button></div>','center');
    const o=$('jOpen'); if(o) o.onclick=()=>{ sfx.coin(); const r=jTreasure(sd); showOv('<div class="card paper" style="max-width:460px"><img src="'+(r.lantern?caveImg():jChestImg())+'" style="width:70px"><h2 style="margin:2px 0">'+(r.lantern?'광산 랜턴을 찾았어요!':'보물 발견!')+'</h2><p>금고 +$'+r.coin+' · 경험치 +'+r.xp+(r.lantern?'<br>이제 동굴에 들어갈 수 있어요':'')+'</p><button class="big" id="bClose">닫기</button></div>','center'); $('bClose').onclick=()=>{ sfx.click(); hideOv(); J.flushAt=gT+0.2; }; };
    $('bClose').onclick=()=>{ sfx.click(); hideOv(); }; return; }
  if(sd.k==='cave'){ const M=CAVE_M[sd.m], lan=save.story.ev.lantern;
    showOv('<div class="board paper" style="max-width:560px"><div class="plank wood">샛길 · '+sd.n+'</div><div class="boardIn"><div style="display:flex;gap:12px;align-items:center"><img src="'+caveImg()+'" style="width:84px;height:84px"><div style="flex:1;text-align:left"><b style="font-size:16px">'+M.n+'</b><p style="margin:4px 0;font-size:13px">'+M.d+'</p>'+
      '<p class="mini" style="margin:2px 0">'+(done?'한 번 탐험한 동굴 · 또 들어가면 코인 상자만 있어요':'보물: '+(CAVE_MAIN.find(i=>!stHas(i))?'처음 보는 서부 무기':'코인 상자')+' · 경험치 +'+J_XP.cave)+'</p><p class="mini" style="margin:2px 0">쓰러져도 괜찮아요 · 손해 없이 길로 돌아와요</p></div></div></div>'+
      '<div class="row"><button class="big'+(lan?'':' dis')+'" id="jCave" style="flex:1.4;margin:0">'+(lan?'들어가기!':'랜턴이 필요해요 (보물 상자 · 잡화점)')+'</button><button class="big sm" id="bClose" style="flex:1;margin:0">닫기</button></div></div>','center');
    $('jCave').onclick=()=>{ if(!save.story.ev.lantern) return; audioInit(); sfx.click(); jStartCave(sd); };
    $('bClose').onclick=()=>{ sfx.click(); hideOv(); }; return; }
  const lit=jLv()>=sd.lv; if(lit&&!done){ save.j.side[sd.id]=1; persist(); }
  showOv('<div class="card paper" style="max-width:480px"><img src="'+jGateImg()+'" style="width:70px"><h2 style="margin:2px 0">차원의 문 · '+sd.g+'</h2><p>'+(lit?'문틀이 희미하게 빛나요… 문 너머 '+sd.g+' 모험은 <b>준비 중</b>이에요. 다음 업데이트에서 열려요!':sd.d+' · <b>Lv'+sd.lv+'</b>이 되면 빛나기 시작해요')+'</p><button class="big" id="bClose">닫기</button></div>','center');
  $('bClose').onclick=()=>{ sfx.click(); hideOv(); };
}
function jTreasure(sd){ const s=save.story, j=save.j, ci=J_LIST[sd.after].ci; if(j.side[sd.id]) return {coin:0,xp:0};
  let lantern=false; if(!s.ev.lantern&&sd.id==='s0'){ s.ev.lantern=true; lantern=true; }
  const coin=40+50*ci; save.bank+=coin; j.side[sd.id]=1; persist(); if(wOn()&&WD&&SC==='wild'&&save.gear){ const p=W_SIDE[sd.id], r=p?Math.min(3,wRegAt('wild',p[0],p[1])):0; cvLoot(WD.h.x+20,WD.h.y-6,gDrop('fchest','field',r+1),0,1); } const r=jXp(J_XP.treasure,'treasure'); return {coin,xp:J_XP.treasure,lantern,lv:r.lv1}; }
function jStartCave(sd){
  const ci=J_LIST[sd.after].ci, bn=jPost(sd.after), cw=stCarryOk(save.story.carry)?save.story.carry:'revolver', bt=BT[bn.t]||BT[1];
  R={bounty:bn,gun:stCarryBase(cw),carrySp:GUNS[cw]?null:cw,first:bt.first,last:bt.last,stage:bt.first,coins:0,hp:0,cards:{},cardsTotal:0,drink:'',kills:0,bossKills:0,coinTotal:0,hits:0,gunname:wName(cw),lastStand:false,caveReg:{},cave:null,caveOffer:null,jSide:sd.id};
  R.hp=maxHpNow(); hideOv();
  R.cave={m:sd.m,tut:false,reward:save.j.side[sd.id]?null:(CAVE_MAIN.find(i=>!stHas(i))||null),hidden:save.j.side[sd.id]?null:(CAVE_HID.find(i=>!stHas(i))||null),r:Math.min(2,J_CH[ci].reg)};
  R.caveHp=R.hp; SC='battle'; initBattle();
}
function jCaveDone(ok){ const sd=J_SIDE.find(q=>q.id===R.jSide); const coins=Math.floor(R.coins||0); save.bank+=coins;
  let xp=0; if(ok&&sd&&!save.j.side[sd.id]){ save.j.side[sd.id]=1; xp=J_XP.cave; jXp(xp,'cave'); } persist(); toJourney(); if(coins||xp) jToast((coins?'금고 +$'+coins:'')+(xp?' · 경험치 +'+xp:'')); }
function jToast(s){ J.toast={s,t:gT}; }
// 레벨 업 알림
function jFlush(){ const j=save.j; if(!j||!j.pend.length||ov.classList.contains('show')) return false; const l=j.pend.shift(); persist();
  const L=J_UNL[l]||['스토리에서 조금 더 세져요 (피해 +2%)'];
  showOv('<div class="card paper" style="max-width:480px"><div class="logo" style="font-size:30px"><b>레벨 업!</b></div><div style="display:flex;justify-content:center;margin:2px 0"><b style="font-size:26px;background:#ffe34c;border:3px solid #3b2a2a;border-radius:16px;padding:0 14px">Lv'+l+'</b></div>'+
    '<div style="text-align:left;margin:6px auto;max-width:360px">'+L.map(s=>'<div style="font-size:14px;font-weight:800;margin:2px 0">★ '+s+'</div>').join('')+'<div class="mini">스토리 총 피해 +'+((l-1)*2)+'% (대전에는 적용 안 돼요)</div></div><button class="big" id="lvOk">좋아요!</button></div>','center'); sfx.win();
  $('lvOk').onclick=()=>{ sfx.click(); hideOv(); if(!jFlush()){ if(SC==='journey') jPanel(); else if(SC==='village') refreshVillagePanel(); else if(SC==='wild'&&WD) WD.flushAt=gT+0.3; } };
  return true; }
// 주인공 고르기 (만난 캐릭터만)
function jHeroPick(back){
  const cur=jHeroCh(); let h='<div class="board paper" style="max-width:720px"><div class="plank wood">주인공 고르기</div><div class="boardIn"><p class="mini" style="text-align:center;margin:0 0 4px">길에서 만난 친구가 주인공이 될 수 있어요 · 대전에서는 모두 고를 수 있어요</p><div class="chgrid">';
  for(const q of CH_LIST){ const met=!!save.j.met[q.id];
    h+=met?'<button class="rv chcard'+(cur===q.id?' on':'')+'" data-jh="'+q.id+'"><img src="'+chImg(q.id)+'"><b>'+q.short+'</b><small style="color:#3b2a2a">'+q.role+'</small></button>'
      :'<div class="rv chcard" style="opacity:.55;cursor:default"><img src="'+chImg(q.id)+'" style="filter:brightness(0) opacity(.45)"><b>???</b><small>길에서 만나요</small></div>'; }
  { const yu=yeoniUnlocked(); h+=yu?'<button class="rv chcard'+(cur==='yeoni'?' on':'')+'" data-jy="1" id="jhYeoni"><img src="'+chImg('yeoni')+'"><b>연이</b><small style="color:#3b2a2a">편전 · 포승줄</small><small class="era" style="background:'+HC.ERA.joseon.c+'">조선</small></button>'
      :'<div class="rv chcard" id="jhYeoniLock" style="opacity:.62;cursor:default"><img src="'+chImg('yeoni')+'" style="filter:brightness(0) opacity(.5)"><b>???</b><small style="font-weight:900;color:#7a4a2a;font-size:11px">구미호를 잡으면 해금</small></div>'; }
  h+='</div>'+(cur==='yeoni'?'<p class="mini" id="jhYeoniInfo" style="text-align:center;margin:4px 0 0"><b>연이</b> · 편전 자동 사격(빠르고 좁게) · 회피 걸음 · 포승줄(묶으면 그 적에게 +20% 피해)</p>':'')+'</div><button class="big" id="bClose">닫기</button></div>';
  showOv(h,'center');
  ov.querySelectorAll('[data-jh]').forEach(el=>el.onclick=()=>{ setMyCh(el.dataset.jh); yeoniSet(false); sfx.click(); jHeroPick(back); });
  ov.querySelectorAll('[data-jy]').forEach(el=>el.onclick=()=>{ yeoniSet(true); sfx.click(); jHeroPick(back); });
  $('bClose').onclick=()=>{ sfx.click(); if(typeof back==='function') back(); else { hideOv(); if(SC==='wild'&&paused){ paused=false; if($('pauseB')) $('pauseB').textContent='II'; } else jPanel(); } };
}
function jLockOv(msg){ showOv('<div class="card paper" style="max-width:460px"><img src="'+iconFor('lock')+'" style="width:56px"><h2 style="margin:4px 0">'+msg+'</h2><p class="mini">지금 Lv'+jLv()+' · 수배범을 잡으면 레벨이 올라요</p><button class="big" id="bClose">닫기</button></div>','center'); $('bClose').onclick=()=>{ sfx.click(); hideOv(); if(SC==='title') showModes(); }; }
function jTips(){ if(!jOn()||window.__classic||save.j.adv) return null; return ['왼쪽 아래를 끌면 이동 · 총은 가까운 적을 알아서 쏴요 · 장전도 자동','구르기 버튼 = 굴러서 총알 피하기 (구르는 동안 무적)','폭탄 버튼 = 탭하면 적이 모인 곳에 · 누른 채 끌면 직접 조준','PC: WASD 이동 · Space 구르기 · Q 폭탄','고급 조작(수동 조준)은 Lv'+J_GATE.adv+'에 설정에서 켤 수 있어요']; }
function jSetHtml(){ if(!jOn()) return ''; const can=jGate('adv')||save.j.migr, a=!!save.j.adv;
  return '<div class="set"><span>스토리 조작<br><span class="mini">3버튼: 이동 · 구르기 · 폭탄 (자동 발사·장전)'+(can?'':' · 고급은 Lv'+J_GATE.adv)+'</span></span><div class="chips"><button class="chip'+(a?'':' on')+'" data-jadv="0">3버튼</button><button class="chip'+(a?' on':'')+'" data-jadv="1"'+(can?'':' style="opacity:.5"')+'>고급</button></div></div>'; }
function jBindSet(re){ ov.querySelectorAll('[data-jadv]').forEach(el=>el.onclick=()=>{ const v=el.dataset.jadv==='1'; if(v&&!(jGate('adv')||save.j.migr)) return; save.j.adv=v; persist(); sfx.click(); re(); }); }

/* ---- 전투 안: 3버튼 조작 · 하나씩 알려주기 ---- */
function story3(){ if(SC==='boss') return !!TB; if(SC==='wild') return !!WD; return SC==='battle'&&!!B&&!window.__classic&&!(save.j&&save.j.adv); }
function jReveal(id){ const c=save.j&&save.j.ctl; if(!c||c[id]) return; c[id]=true; persist(); B.jRev=B.jRev||{}; B.jRev[id]=B.t;
  B.banner=id==='roll'?'새 버튼: 구르기!':'새 버튼: 폭탄!'; B.sub=id==='roll'?'누르면 굴러서 피해요 · 구르는 동안 무적':'탭하면 적이 모인 곳에 던져요 · 끌면 직접 조준'; B.bannerT=2.6; sfx.zone(); if(window.__jLog) window.__jLog.push(['reveal',id]); }
function jTutStep(dt,mx,my){
  if(!story3()||!jOn()||!save.j) return; const j=save.j, h=B.hero;
  if(!j.tut.move){ if(mx||my){ B.jMv=(B.jMv||0)+dt; if(B.jMv>1.1){ j.tut.move=1; persist(); } } }
  const c=j.ctl;
  if(!c.roll){ const near=B.eb.some(b=>Math.hypot(b.x-h.x,b.y-h.y)<190)||B.haz.some(z=>z.k==='tumble'&&Math.abs((z.y||0)-h.y)<80&&Math.abs((z.x||0)-h.x)<260)||B.t>25||B.boss||B.cave;
    if(near&&B.t>2) jReveal('roll'); }
  else if(!c.dyn){ const nn=B.enemies.filter(e=>!e.dead&&Math.hypot(e.x-h.x,e.y-h.y)<260).length;
    if(B.t>3&&((B.jRev&&B.jRev.roll!=null&&B.t-B.jRev.roll>6&&nn>=4)||(R&&R.stage>(R.first||0))||B.boss||B.cave)) jReveal('dyn'); }
}
function jDrawTut(){
  if(!story3()||!jOn()||!save.j) return; const j=save.j;
  if(!j.tut.move){ const pu=0.5+0.5*Math.sin(gT*4), bx=112, by=H-88, ox=Math.sin(gT*2.2)*34;
    ctx.save(); ctx.globalAlpha=0.9; ctx.beginPath(); ctx.arc(bx+ox,by-Math.abs(ox)*0.3,14,0,6.28); ctx.fillStyle='rgba(255,255,255,.85)'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.restore();
    paperPlate(W/2-170,TOP+20,340,42); T('왼쪽 아래를 끌어서 움직여요',W/2,TOP+34,14,INK,'center',0); T('총은 가까운 적을 알아서 쏴요!',W/2,TOP+51,12,'#2f7a3f','center',0); }
}
// 폭탄 자동 목표: 적이 모인 곳 → 부술 상자 → 앞쪽
function jDynAuto(h){ if(SC==='boss') return tbDynAuto(h); if(SC==='wild') return wDynAuto(h); const L=B.enemies.filter(e=>!e.dead&&!e.under&&Math.hypot(e.x-h.x,e.y-h.y)<DYN_RANGE*(h.dynR||1)); let best=null,bs=0;
  for(const e of L){ const n=L.filter(q=>Math.hypot(q.x-e.x,q.y-e.y)<70).length+(e.boss?2:0); if(n>bs){ bs=n; best=e; } }
  if(best) return {x:best.x,y:best.y};
  const k=jCrate(h,DYN_RANGE); if(k) return {x:k.x,y:k.y};
  return {x:h.x+Math.cos(h.aim)*170,y:h.y+Math.sin(h.aim)*170}; }
function jCrate(h,range){ if(!AR||!AR.rocks) return null; let best=null,bd=range*range; for(const k of AR.rocks){ if(!(k.loot||k.caveBox||k.caveHid)||k.hp<=0) continue; const d=(k.x-h.x)**2+(k.y-h.y)**2; if(d<bd){ bd=d; best=k; } } return best; }
window.__j={J,J_LIST,J_CH,J_SIDE,J_NEED,J_XP,J_GATE,jInit,jIdx,jLv,jXp,jXpBar,jGate,jChOpen,jPost,jGo,jEnter,toJourney,jOpening,jBountyOv,jSideOv,jTreasure,jStartCave,jFlush,jHeroPick,jHeroCh,jTap,jX,jSideXY,jRoadY,jDmgMul,story3,jCtl,jReveal,jVsXp,jSideOpen,jCaveDone,ctBtns,fireMode,rlMode,hitBtn,CT,get W(){ return W; },get save(){ return save; }};

jInit(); V.bounties=makeBounties(); V.sel=bestPost(V.bounties);
