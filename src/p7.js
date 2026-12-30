
/* =================== UI 도구 =================== */
const ov=$('ov'), panel=$('panel');
function isOvFoot(el){ return !!(el&&el.nodeType===1&&(el.classList.contains('boardFoot')||el.classList.contains('big')||(el.classList.contains('row')&&el.querySelector('.big')))); }
function pinBoards(root){
  root.querySelectorAll('.board,.card').forEach(b=>{
    if(b.querySelector(':scope > .boardIn')) return;
    const nodes=[...b.childNodes]; let i=nodes.length-1; const foot=[];
    while(i>=0){ const n=nodes[i]; if(n.nodeType===3&&!String(n.textContent).trim()){ i--; continue; } if(isOvFoot(n)){ foot.unshift(n); i--; continue; } break; }
    let j=0;
    while(j<=i){ const n=nodes[j]; if(n.nodeType===3&&!String(n.textContent).trim()){ j++; continue; } if(n.nodeType===1&&n.classList.contains('plank')){ j++; continue; } break; }
    const mid=nodes.slice(j,i+1); if(!mid.some(n=>n.nodeType===1)) return;
    const inn=document.createElement('div'); inn.className='boardIn'; mid.forEach(n=>inn.appendChild(n));
    b.insertBefore(inn, foot[0]||null);
  });
}
function showOv(html,mode){ ov.innerHTML=html; ov.className='ov show'+(mode?' '+mode:''); ov.scrollTop=0; pinBoards(ov);
  ov.onclick=e=>{ if(e.target!==ov) return; const b=$('bClose'); if(b) b.click(); }; }
function hideOv(){ ov.className='ov'; ov.innerHTML=''; ov.onclick=null; }
function setTip(t){ panel.innerHTML=''; panel.className='off'; panelRefs={}; }
function setButtons(list){
  panel.innerHTML=''; panel.className=''; panelRefs={};
  for(const b of list){ const el=document.createElement('button'); el.className='pb '+(b.cls||''); el.type='button'; el.innerHTML=(b.fill?'<div class="f"></div>':'')+'<span>'+b.label+'</span>'+(b.sub?'<small>'+b.sub+'</small>':'');
    el.addEventListener('pointerdown',ev=>{ ev.preventDefault(); audioInit(); if(b.down) b.down(el); });
    el.addEventListener('contextmenu',e=>e.preventDefault()); panel.appendChild(el); panelRefs[b.id||b.label]={el,f:el.querySelector('.f'),sub:el.querySelector('small')}; }
}
function setPanelBattle(){ panel.innerHTML=''; panel.className='off'; panelRefs={}; ctReset(); }
function updatePanelBattle(){}
const tagChip=t=>'<span class="tag" style="background:'+TAGS[t].col+'">'+t+'</span>';
function synBoard(hl){
  let s='<div class="syn paper">'; for(const t of Object.keys(TAGS)){ const n=tagN(t), need=TAGS[t].n, on=n>=need; let pips=''; for(let i=0;i<need;i++) pips+='<span class="pip'+(i<n?' f':'')+'"></span>';
    s+='<div class="'+(on?'on':'')+'" style="'+(hl===t?'background:#fff1b8;border-radius:6px':'')+'">'+tagChip(t)+pips+' '+(on?'★'+TAGS[t].syn:'<span style="opacity:.55">'+TAGS[t].syn+'</span>')+'</div>'; }
  return s+'</div>';
}

/* =================== 장면: 타이틀 / 모드 선택 / 설정 =================== */
function showTitle(){
  SC='title'; B=null; VS=null; ctReset(); paused=false; $('mini').style.display='none'; setMusic('town'); setTip('');
  const pw=pwaView();
  showOv('<div class="titleUI"><div class="paper tstat" id="tStat"></div><div class="row" style="max-width:620px;gap:10px"><button class="big" id="goStart" style="flex:1.6">시작하기</button><button class="big sm" id="goSet" style="flex:1">설정</button>'+(pw.btn?'<button class="big sm" id="goPwa" style="flex:1;background:#c9f0c0">앱 설치</button>':'')+'</div>'+(pw.hint?'<p class="pwaHint" id="pwaHint">'+pw.hint+'</p>':'')+
    '<div class="row" style="max-width:620px;gap:10px;margin-top:6px"><a class="big sm" id="goSample" href="./sample-map/" style="flex:1;margin:0;text-decoration:none;text-align:center;box-sizing:border-box;background:linear-gradient(180deg,#fff4d8,#cfe6b0);border-style:dashed">🗺 새 화풍 샘플 <span style="font-size:11px;opacity:.75">(디자이너 지도풍 · 플레이 가능)</span></a></div></div>','clear');
  $('tStat').textContent='Lv'+jLv()+' · 금고 $'+Math.floor(save.bank)+' · '+TOWN_NAME[townLv()-1]+' Lv'+townLv()+' · 무기 '+stCount()+'/'+W_ALL.length+' · 생포 '+Object.values(save.story.bnt.done).reduce((a,b)=>a+b,0)+'회';
  $('goStart').onclick=()=>{ audioInit(); sfx.click(); showModes(); };
  $('goSet').onclick=()=>{ audioInit(); sfx.click(); showSettings(); };
  pwaBind('title');
}
let _vsIcon=null;
function vsIcon(){ if(_vsIcon) return _vsIcon; const [c,x]=mkCanvas(92,92,2); withCtx(x,()=>{ ctx.beginPath(); ctx.arc(46,46,42,0,6.28); const g=ctx.createRadialGradient(36,32,4,46,46,44); g.addColorStop(0,'#ffffff'); g.addColorStop(1,'#bfe0ff'); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=3.4; ctx.strokeStyle=INK; ctx.stroke();
    for(const s of[-1,1]){ ctx.save(); ctx.translate(46,50); ctx.rotate(s*0.5); ctx.scale(s*1.7,1.7); ctx.translate(-14,-2); gunSprite('revolver'); ctx.restore(); }
    starPath(46,22,9,0); outlineFill('#ffd42a',2.4); }); _vsIcon=c.toDataURL(); return _vsIcon; }
function showModes(){
  SC='title'; setTip(''); JO_FORCE=false;
  showOv('<div class="hdr" style="font-size:22px">게임 모드를 골라요</div><div class="modes">'+
    '<button class="mode" id="mCamp" style="background:linear-gradient(180deg,#fff4d8,#ffd9a0)"><img src="'+iconFor('hat')+'"><b>수배의 길</b><span>'+(save.j&&save.j.started?'수배범을 하나씩 생포하며 길을 따라가요<br>샛길 보물 · 동굴 · 마을 키우기':'수배 전단을 보고 길을 떠나요!<br>조작은 3개뿐 · 총은 알아서 쏴요')+'</span><span style="font-weight:900;color:#2f7a3f">Lv'+jLv()+' · 생포 '+Object.keys(save.j.caught).length+'/'+J_N+' · 금고 $'+Math.floor(save.bank)+'</span></button>'+
    '<button class="mode'+((jGate('vs')||TV_ALWAYS)?'':' lockd')+'" id="mVs" style="background:linear-gradient(180deg,#fff4d8,#bfe0ff)'+((jGate('vs')||TV_ALWAYS)?'':';filter:grayscale(.7);opacity:.75')+'"><img src="'+iconFor('duel')+'"><b>대전</b><span>1대1부터 3대3까지 · 빈 자리는 AI 봇<br>친구와 온라인 · 방 코드로 연결(P2P)</span><span style="font-weight:900;color:#2f5f9a">'+((!jGate('vs')&&!TV_ALWAYS)?'🔒 Lv'+J_GATE.vs+'에 열려요':((save.tmW||save.tmL)?(save.tmW||0)+'승 '+(save.tmL||0)+'패':'새 모드!'))+'</span></button></div>'+
    '<div class="row" style="max-width:520px;width:100%;gap:8px;margin-bottom:6px"><button class="big sm" id="mBoss" style="flex:1;margin:0;background:linear-gradient(180deg,#fff4d8,#e8d6a6);border-style:dashed">보스전 시험 · 태엽 장군 <span style="font-size:11px;opacity:.75">(시험용 · 이야기와 무관)</span></button></div>'+
    '<div class="row" style="max-width:520px;width:100%;gap:8px;margin-bottom:6px"><button class="big sm" id="mJo" style="flex:1;margin:0;background:linear-gradient(180deg,#fff4d8,#d6e6c0);border-style:dashed">조선 차원문 시험 · 붉은 협곡 문틀 앞 <span style="font-size:11px;opacity:.75">(시험용 · 조건 무시)</span></button><button class="big sm" id="mYn" style="flex:0.8;margin:0;background:linear-gradient(180deg,#fff4d8,#c8dcf0);border-style:dashed">연이 시험 <span style="font-size:11px;opacity:.75">(해금 · 주인공)</span></button></div>'+
    '<div class="row" style="max-width:520px;width:100%;gap:8px"><button class="big sm" id="mChar" style="flex:1.3;margin:0;display:flex;align-items:center;justify-content:center;gap:6px"><img src="'+chImg(myCh())+'" style="width:30px;height:36px;border-radius:8px;border:2px solid #261910">캐릭터: '+chById(myCh()).short+'</button><button class="big sm" id="mBack" style="flex:1;margin:0">← 처음으로</button></div>','center');
  $('mChar').onclick=()=>{ sfx.click(); showChSelect(showModes); };
  $('mBoss').onclick=()=>{ sfx.click(); audioInit(); tbStart(); };
  $('mJo').onclick=()=>{ sfx.click(); audioInit(); joDevStart(); };
  $('mYn').onclick=()=>{ sfx.click(); audioInit(); yeoniDevStart(); };
  $('mCamp').onclick=()=>{ sfx.click(); if(jOn()) jEnter(); else toVillage(); };
  $('mVs').onclick=()=>{ sfx.click(); if(!jGate('vs')&&!TV_ALWAYS){ jLockOv('대전은 Lv'+J_GATE.vs+'에 열려요'); return; } showTmMenu(); };
  $('mBack').onclick=()=>{ sfx.click(); showTitle(); };
}
function assistChips(){ const L=['끔','약 (자석)','강 (자석)']; return '<div class="chips">'+L.map((n,i)=>'<button class="chip'+((save.assist||0)===i?' on':'')+'" data-assist="'+i+'">'+n+'</button>').join('')+'</div>'; }
function bindAssist(re){ ov.querySelectorAll('[data-assist]').forEach(el=>el.onclick=()=>{ save.assist=+el.dataset.assist; persist(); sfx.click(); re(); }); }
function showSettings(){
  SC='title'; setTip('');
  showOv('<div class="board paper" style="max-width:560px"><div class="plank wood">설정</div>'+
    jSetHtml()+ctlSets()+
    '<div class="set"><span>조준 보정<br><span class="mini">기본은 끔 · 총알 판정은 항상 조금 넉넉해요</span></span>'+assistChips()+'</div>'+
    '<div class="set"><span>배경 음악</span><button class="chip'+(save.music?' on':'')+'" id="stMus">'+(save.music?'켜짐':'꺼짐')+'</button></div>'+
    '<div class="set"><span>효과음</span><button class="chip'+(save.sound?' on':'')+'" id="stSnd">'+(save.sound?'켜짐':'꺼짐')+'</button></div>'+
    '<div class="set"><span>전체화면 + 가로 고정 시도</span><button class="chip" id="stFs">전체화면</button></div>'+
    '<div class="set"><span>저장 데이터</span><button class="chip" id="stWipe">모두 지우기</button></div>'+
    (pwaView().stand?'<div class="set"><span>홈 화면 앱</span><button class="chip on" disabled>설치됨</button></div>':'<div class="set"><span>이 게임을 앱처럼</span><button class="chip" id="stPwa">앱 설치</button></div>')+
    '<p class="mini" style="text-align:center;margin:4px 0">'+(jOn()&&!save.j.adv?'수배의 길 PC: WASD 이동 · Space 구르기 · Q 폭탄 (총은 자동) · 아래 장전·발사 설정은 대전과 고급 조작에 써요<br>':'')+'PC: WASD 이동 · 마우스는 발사 모드를 따라요 (조준 발사는 누르고 조준, 떼면 발사 · 짧게 클릭하면 가까운 적) · R 장전 · Space 구르기 · Q/우클릭 다이너마이트 · F 주먹</p>'+
    '<button class="big" id="bClose">닫기</button></div>','center');
  bindCtl(showSettings); bindAssist(showSettings); jBindSet(showSettings);
  $('stMus').onclick=()=>{ save.music=!save.music; persist(); syncAudioBtns(); sfx.click(); showSettings(); };
  $('stSnd').onclick=()=>{ save.sound=!save.sound; persist(); syncAudioBtns(); sfx.click(); showSettings(); };
  $('stFs').onclick=()=>{ sfx.click(); toggleFS(); };
  $('stWipe').onclick=()=>{ if(confirm('저장 데이터를 모두 지울까요?')){ try{localStorage.removeItem(KEY);localStorage.removeItem(OLDKEY);}catch(e){} location.reload(); } };
  pwaBind('settings');
  $('bClose').onclick=()=>{ sfx.click(); showTitle(); };
}
function drawTitle(t){
  ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);
  const hz=H*0.56;
  const sky=ctx.createLinearGradient(0,0,0,hz); sky.addColorStop(0,'#ff9f7a'); sky.addColorStop(0.5,'#ffc98a'); sky.addColorStop(1,'#ffeab8'); ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);
  // 해 + 빛줄기
  ctx.save(); ctx.translate(W/2,hz-26); ctx.rotate(t*0.05); for(let i=0;i<14;i++){ ctx.rotate(Math.PI/7); ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-26,-W); ctx.lineTo(26,-W); ctx.closePath(); ctx.fillStyle='rgba(255,250,220,.10)'; ctx.fill(); } ctx.restore();
  ctx.beginPath(); ctx.arc(W/2,hz-26,92,0,6.28); ctx.fillStyle='#fff3c0'; ctx.fill(); ctx.beginPath(); ctx.arc(W/2,hz-26,114,0,6.28); ctx.fillStyle='rgba(255,243,192,.35)'; ctx.fill();
  // 구름
  ctx.fillStyle='rgba(255,255,255,.8)'; for(let i=0;i<6;i++){ const x=((i*190+t*8)%(W+160))-80, y=40+(i%3)*34; ctx.beginPath(); ctx.arc(x,y,14,0,6.28); ctx.arc(x+18,y+3,11,0,6.28); ctx.arc(x-18,y+4,9,0,6.28); ctx.fill(); }
  // 패럴랙스 메사 3겹
  const layers=[['#e9a07a',0.25,70,1],['#d98a62',0.5,52,2],['#c9744e',1,36,3]];
  for(const [c,sp,hh,seed] of layers){ const rnd=seeded(seed*31); ctx.fillStyle=c; ctx.strokeStyle=INK; ctx.lineWidth=seed===3?3:1.5; const off=(t*6*sp)%300; let x=-off-40; while(x<W+40){ const w=100+rnd()*100, h=hh+rnd()*hh*0.8; ctx.beginPath(); ctx.moveTo(x,hz); ctx.lineTo(x+14,hz-h); ctx.lineTo(x+w-14,hz-h); ctx.lineTo(x+w,hz); ctx.closePath(); ctx.fill(); ctx.stroke(); x+=w+rnd()*60-10; } }
  const g=ctx.createLinearGradient(0,hz,0,H); g.addColorStop(0,'#f6d698'); g.addColorStop(1,'#e8b878'); ctx.fillStyle=g; ctx.fillRect(0,hz,W,H-hz); ctx.beginPath(); ctx.moveTo(0,hz); ctx.lineTo(W,hz); ctx.lineWidth=3; ctx.strokeStyle=INK; ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.22)'; ctx.beginPath(); ctx.moveTo(W/2-40,hz); ctx.lineTo(W/2+40,hz); ctx.lineTo(W/2+300,H); ctx.lineTo(W/2-300,H); ctx.fill();
  cactusProp(60,hz+46,1.5); cactusProp(W-70,hz+70,1.3); cactusProp(W*0.3,hz+90,0.9);
  // 회전초
  const tx=((t*60)%(W+80))-40; ctx.save(); ctx.translate(tx,hz+84-Math.abs(Math.sin(t*4))*14); ctx.rotate(t*5); ctx.beginPath(); ctx.arc(0,0,14,0,6.28); ctx.fillStyle='rgba(200,150,80,.5)'; ctx.fill(); ctx.strokeStyle=INK; ctx.lineWidth=2.6; ctx.stroke(); ctx.strokeStyle='#a8743c'; ctx.lineWidth=2; for(let k=0;k<6;k++){ ctx.beginPath(); ctx.arc(Math.cos(k)*4,Math.sin(k)*4,8,k,k+3); ctx.stroke(); } ctx.restore();
  // 결투 구도: 주인공 vs 라이벌
  const gy=hz+24, off=Math.min(250,W*0.29), br=(t%3.2)<0.14?0.1:1;
  ctx.save(); ctx.translate(W/2-off,gy); ctx.scale(1.9,1.9); drawHero({x:0,y:0,aim:Math.sin(t*0.8)*0.06,dx:0,dy:0,roll:0,inv:0,hurt:0,blink:br,recoil:0,step:0},t,{gun:'revolver',ch:jHeroCh()}); ctx.restore();
  ctx.save(); ctx.translate(W/2+off,gy); ctx.scale(1.9,1.9); drawHero({x:0,y:0,aim:Math.PI-Math.sin(t*0.7)*0.06,dx:0,dy:0,roll:0,inv:0,hurt:0,blink:((t+1)%3.6)<0.14?0.1:1,recoil:0,step:0},t,{gun:'rifle',pal:RIVALS[3].pal,ch:'hat'}); ctx.restore();
  // 로고 간판
  const ly=Math.max(62,H*0.17);
  ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(W/2-150,0); ctx.lineTo(W/2-140,ly-30); ctx.moveTo(W/2+150,0); ctx.lineTo(W/2+140,ly-30); ctx.stroke();
  ctx.save(); ctx.translate(W/2,ly); ctx.rotate(Math.sin(t*1.2)*0.012);
  woodPlate(-190,-42,380,92);
  ctx.font='900 52px '+SERIF; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round'; ctx.lineWidth=10; ctx.strokeStyle=INK; ctx.strokeText('HILL N GUN',0,-8);
  const lg=ctx.createLinearGradient(0,-32,0,16); lg.addColorStop(0,'#fff6a0'); lg.addColorStop(1,'#ffb830'); ctx.fillStyle=lg; ctx.fillText('HILL N GUN',0,-8);
  T('수배의 길 · 서부 모험 · 대전 1대1~3대3',0,30,13.5,'#fff4c8','center',4);
  ctx.restore();
  for(let i=0;i<6;i++){ const a=t*1.5+i; starPath(W/2+Math.cos(a)*190,ly+Math.sin(a*1.3)*44,3+Math.sin(t*5+i)*1.5,t); ctx.fillStyle='rgba(255,255,220,.9)'; ctx.fill(); }
}

/* =================== 장면: 마을 =================== */
function toVillage(){
  SC='village'; B=null; R=null; hideOv(); $('mini').style.display='none'; setMusic('town');
  V.bounties=makeBounties(); V.sel=bestPost(V.bounties); if(!stCarryOk(save.story.carry)) save.story.carry='revolver'; V.gun=stCarryBase(save.story.carry);
  refreshVillagePanel(); if(!stFlushPend()&&jOn()) jFlush();
}
function refreshVillagePanel(){
  if(SC!=='village') return;
  setButtons([{id:'title',label:'←',sub:'처음',down:()=>{ sfx.click(); showModes(); }},
    {id:'board',label:'현상수배',sub:V.bounties[V.sel]?'★'.repeat(V.bounties[V.sel].stars)+' '+V.bounties[V.sel].label:'재수배',down:()=>{ sfx.click(); openBuilding('board'); }},
    {id:'gun',label:'총포상',sub:wName(save.story.carry),down:()=>{ sfx.click(); openBuilding('gunshop'); }},
    {id:'vs',label:'대결 모드',sub:jGate('vs')?'NPC 1:1':'Lv'+J_GATE.vs+'에 열려요',cls:'roll',down:()=>{ sfx.click(); if(!jGate('vs')){ jLockOv('대결 모드는 Lv'+J_GATE.vs+'에 열려요'); return; } showVsSelect(); }},
    jOn()?{id:'go',label:wOn()?'황야로':'길 지도',sub:wOn()?'넓은 황야 모험':'수배의 길로',cls:'go',down:()=>{ sfx.click(); toJourney(); }}:{id:'go',label:'출발!',sub:'금고 $'+Math.floor(save.bank),cls:'go',down:()=>{ sfx.click(); startRun(); }}]);
  panelRefs.title.el.style.flex='0 0 64px';
}
function villageLayout(){ return {sc:1,ox:0,oy:0}; }
const posterCache={};
function posterImg(bn,w,h){ const key=bn.name+bn.tier+bn.reward; if(posterCache[key]) return posterCache[key]; const [c,x]=mkCanvas(w,h,2); withCtx(x,()=>drawWantedPoster(0,0,w,h,bn,false,0,true)); const u=c.toDataURL(); posterCache[key]=u; return u; }
function drawWantedPoster(x,y,w,h,bn,sel,t,flat){
  ctx.save(); ctx.translate(x+w/2,y+h/2); if(!flat) ctx.rotate(sel?0:((x*7)%5-2)*0.012); ctx.translate(-w/2,-h/2);
  if(!flat){ ctx.fillStyle='rgba(60,30,10,.28)'; rr(3,5,w,h,5); ctx.fill(); }
  rr(0,0,w,h,5); outlineFill('#fbeac0',3); ctx.fillStyle='rgba(200,150,80,.12)'; ctx.beginPath(); ctx.arc(w*0.2,h*0.8,w*0.3,0,6.28); ctx.fill();
  ctx.strokeStyle='rgba(150,100,50,.5)'; ctx.lineWidth=1.6; rr(4,4,w-8,h-8,3); ctx.stroke();
  T('WANTED',w/2,h*0.11,w*0.15,'#7a3b1c','center',0,SERIF);
  const ph=h*0.38; ctx.fillStyle='rgba(255,255,255,.4)'; ctx.fillRect(8,h*0.19,w-16,ph); ctx.strokeStyle=INK; ctx.lineWidth=2.2; ctx.strokeRect(8,h*0.19,w-16,ph);
  ctx.save(); ctx.beginPath(); ctx.rect(9,h*0.19+1,w-18,ph-2); ctx.clip(); drawOutlaw(w/2,h*0.19+ph*0.66,w/92,bn.col,{shadow:false}); ctx.restore();
  ctx.font='700 '+(w*0.105)+'px '+FONT; ctx.textAlign='center'; ctx.fillStyle=INK; ctx.fillText(bn.name,w/2,h*0.65);
  const ns=Math.max(3,bn.stars), sg=ns>3?0.14:0.17; for(let i=0;i<ns;i++){ starPath(w/2-w*sg*(ns-1)/2+i*w*sg,h*0.77,w*0.06,0); ctx.fillStyle=i<bn.stars?'#ffcf1f':'rgba(120,90,50,.25)'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); }
  T('$'+bn.reward,w/2,h*0.89,w*0.14,'#2f7a3f','center',0,SERIF);
  ctx.beginPath(); ctx.arc(w/2,4,4,0,6.28); outlineFill('#e0a800',1.8);
  if(bn.repeat&&!flat){ ctx.save(); ctx.translate(w*0.78,h*0.3); ctx.rotate(0.35); rr(-22,-8,44,16,3); outlineFill('#e86a4a',1.8); T('생포됨',0,0,9,'#fff','center',0); ctx.restore(); }
  ctx.restore();
}
function drawBuilding(b,x,y,w,h,t){
  const ok=b.cost===0||built(b.id);
  ctx.save(); ctx.translate(x,y);
  if(!ok){
    softShadow(ctx,w/2,h-8,w*0.5,10,0.25);
    ctx.fillStyle='rgba(170,120,70,.35)'; ctx.beginPath(); ctx.ellipse(w/2,h-14,w*0.45,14,0,0,6.28); ctx.fill();
    ctx.strokeStyle='rgba(120,80,40,.8)'; ctx.lineWidth=3; ctx.setLineDash([6,5]); ctx.strokeRect(14,40,w-28,h-56); ctx.setLineDash([]);
    for(const px of[14,w-14]){ rr(px-3,36,6,h-50,2); outlineFill('#b97a48',2); }
    rr(10,38,w-20,6,2); outlineFill('#c98f5a',2);
    // 표지판
    rr(w/2-2,h-70,5,50,2); outlineFill('#8a5a38',2); ctx.save(); ctx.translate(w/2,h-74); ctx.rotate(-0.04); woodPlate(-46,-22,92,40); T(b.name,0,-10,12,'#fff4c8','center',3); T('$'+b.cost,0,8,13,save.bank>=b.cost?'#c8ffd0':'#ffd0c0','center',3); ctx.restore();
    if(b.need&&townLv()<b.need){ T('마을 Lv'+b.need+' 필요',w/2,24,11,'#fff4c8','center',3.5); }
    else if(save.bank>=b.cost){ const p=0.5+0.5*Math.sin(t*5); ctx.globalAlpha=0.5+p*0.5; T('지을 수 있어요!',w/2,24,11,'#fff7b0','center',3.5); ctx.globalAlpha=1; }
    else { const im=nodeImg('lock'); if(im.complete) ctx.drawImage(im,w/2-12,6,24,24); }
    ctx.restore(); return;
  }
  softShadow(ctx,w/2,h-6,w*0.55,10,0.35);
  const body=b.col, fx=6, fw=w-12;
  // 본체
  rr(fx,46,fw,h-52,4); outlineFill(body,3);
  ctx.strokeStyle='rgba(60,30,20,.18)'; ctx.lineWidth=1.6; for(let yy=54;yy<h-8;yy+=8){ ctx.beginPath(); ctx.moveTo(fx+3,yy); ctx.lineTo(fx+fw-3,yy); ctx.stroke(); }
  // 가짜 정면(서부식 계단 지붕)
  ctx.beginPath(); ctx.moveTo(fx-2,50); ctx.lineTo(fx-2,20); ctx.lineTo(fx+14,20); ctx.lineTo(fx+14,10); ctx.lineTo(fx+fw-14,10); ctx.lineTo(fx+fw-14,20); ctx.lineTo(fx+fw+2,20); ctx.lineTo(fx+fw+2,50); ctx.closePath(); outlineFill(body,3);
  ctx.fillStyle='rgba(255,255,255,.18)'; ctx.fillRect(fx+1,22,fw-2,4);
  // 간판
  woodPlate(fx+10,22,fw-20,22); T(b.name,w/2,33,b.name.length>4?10.5:13,'#fff4c8','center',3);
  // 문 / 창문
  const dw=26, dh=34; rr(w/2-dw/2,h-6-dh,dw,dh,3); outlineFill(b.id==='saloon'?'#c98f5a':'#7a5232',2.6);
  if(b.id==='saloon'){ const sw=Math.sin(t*2)*0.1; for(const s of[-1,1]){ ctx.save(); ctx.translate(w/2+s*dw/2,h-30); ctx.rotate(s*sw); rr(s>0?-12:0,-8,12,18,2); outlineFill('#e1b36a',2); ctx.restore(); } }
  for(const wx of[fx+8,fx+fw-30]){ rr(wx,58,22,20,3); outlineFill('#bfe4ff',2.4); ctx.beginPath(); ctx.moveTo(wx+11,58); ctx.lineTo(wx+11,78); ctx.moveTo(wx,68); ctx.lineTo(wx+22,68); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.6)'; ctx.fillRect(wx+3,61,5,3); }
  // 종류별 장식
  if(b.id==='board'){ for(let i=0;i<3;i++){ ctx.save(); ctx.translate(fx+16+i*28,84+(i%2)*4); ctx.rotate((i-1)*0.08); rr(-9,-2,18,22,2); outlineFill('#fbeac0',1.8); T('$',0,10,9,'#7a3b1c','center',0); ctx.restore(); } }
  if(b.id==='gunshop'){ ctx.save(); ctx.translate(w/2-14,4); ctx.scale(1.2,1.2); gunSprite('revolver'); ctx.restore(); }
  if(b.id==='store'){ for(let i=0;i<6;i++){ ctx.beginPath(); ctx.moveTo(fx+i*fw/6,82); ctx.lineTo(fx+(i+1)*fw/6,82); ctx.lineTo(fx+(i+0.5)*fw/6,94); ctx.closePath(); outlineFill(i%2?'#fff':'#ff8f7a',1.8); } rr(fx+4,h-24,20,16,2); outlineFill('#c98f5a',2); ell(fx+fw-14,h-14,9,9,'#e1b36a',2); }
  if(b.id==='smith'){ rr(fx+fw-22,-4,14,26,2); outlineFill('#8a7a8a',2.4); for(let i=0;i<3;i++){ const k=(t*0.6+i/3)%1; ctx.globalAlpha=1-k; ctx.beginPath(); ctx.arc(fx+fw-15+Math.sin(k*6)*4,-8-k*40,5+k*8,0,6.28); ctx.fillStyle='#e8e0f0'; ctx.fill(); ctx.globalAlpha=1; } ctx.save(); ctx.translate(fx+14,h-16); rr(-10,-6,22,8,2); outlineFill('#5a5a6a',2); rr(-4,2,10,8,1); outlineFill('#5a5a6a',2); ctx.restore(); const gl=0.5+0.5*Math.sin(t*8); ctx.fillStyle='rgba(255,170,60,'+(0.45+gl*0.35)+')'; rr(w/2-10,h-34,20,26,3); ctx.fill(); }
  if(b.id==='saloon'){ for(let i=0;i<5;i++){ const lx=fx+6+i*(fw-12)/4; ctx.beginPath(); ctx.arc(lx,48,3.5,0,6.28); ctx.fillStyle=(Math.floor(t*3)+i)%2?'#ffe34c':'#ff9ad0'; ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle=INK; ctx.stroke(); } }
  if(b.id==='museum'){ for(let i=0;i<Math.max(1,bLv('museum'));i++){ rr(fx+8,82+i*14-14*(bLv('museum')>2?1:0),fw-16,12,2); outlineFill('#fff4ff',1.6); } const ids=W_ALL.filter(stHas).slice(-3); ids.forEach((id,i)=>{ ctx.save(); ctx.translate(fx+12+i*30,86); ctx.scale(0.6,0.6); gunSprite(id); ctx.restore(); }); starPath(w/2,4,10,t); outlineFill('#c78bff',2.2); }
  drawBldLv(b,w,h,t);
  if(b.id==='sheriff'){ starPath(w/2,4,12,0); outlineFill('#ffd42a',2.6); ctx.beginPath(); ctx.arc(w/2,4,4,0,6.28); ctx.fillStyle='#e0a800'; ctx.fill(); }
  if(V.justBuilt===b.id&&V.jbT>0){ for(let i=0;i<6;i++){ const a=t*3+i; starPath(w/2+Math.cos(a)*w*0.45,h/2+Math.sin(a)*h*0.35,5,t*4); outlineFill('#ffe34c',1.6); } }
  ctx.restore();
}
function drawVillager(x,y,t,col,hat){ ctx.save(); ctx.translate(x,y+Math.sin(t*3+x)*1); ctx.scale(0.62,0.62); softShadow(ctx,0,14,13,5,0.3); ctx.beginPath(); ctx.moveTo(-12,-2); ctx.lineTo(12,-2); ctx.lineTo(15,12); ctx.lineTo(-15,12); ctx.closePath(); outlineFill(col,2.6); ell(0,-13,13,12,'#ffe0c4',2.6); for(const s of[-1,1]) ell(s*5,-11,2,2.6,INK,0); ctx.beginPath(); ctx.ellipse(0,-24,18,5,0,0,6.28); outlineFill(hat,2.4); ctx.beginPath(); ctx.moveTo(-9,-24); ctx.quadraticCurveTo(-9,-36,0,-35); ctx.quadraticCurveTo(9,-36,9,-24); ctx.closePath(); outlineFill(hat,2.4); ctx.restore(); }
const VBW=130, VBH=166, VBS=0.86;
function drawVillage(t){
  ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);
  if(V.jbT>0) V.jbT-=1/60;
  const sky=ctx.createLinearGradient(0,0,0,H*0.3); sky.addColorStop(0,'#9fd8ff'); sky.addColorStop(1,'#ffe8c0'); ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(255,255,255,.85)'; for(let i=0;i<5;i++){ const x=((i*210+t*6)%(W+100))-50, y=20+(i%3)*14; ctx.beginPath(); ctx.arc(x,y,10,0,6.28); ctx.arc(x+13,y+3,8,0,6.28); ctx.arc(x-12,y+3,7,0,6.28); ctx.fill(); }
  const hzv=70;
  for(let i=0,x=30;x<W+60;i++){ const w=130+((i*37)%50), h=34+((i*53)%26); ctx.beginPath(); ctx.moveTo(x-w/2,hzv); ctx.lineTo(x-w/2+12,hzv-h); ctx.lineTo(x+w/2-12,hzv-h); ctx.lineTo(x+w/2,hzv); ctx.closePath(); ctx.fillStyle=i%2?'#efb178':'#e9a56c'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle='rgba(59,42,42,.45)'; ctx.stroke(); x+=w*0.8; }
  const g=ctx.createLinearGradient(0,hzv,0,H); g.addColorStop(0,'#f6dfa0'); g.addColorStop(1,'#ecc680'); ctx.fillStyle=g; ctx.fillRect(0,hzv,W,H-hzv);
  ctx.beginPath(); ctx.moveTo(0,hzv); ctx.lineTo(W,hzv); ctx.lineWidth=3; ctx.strokeStyle=INK; ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.22)'; ctx.fillRect(0,192,W,14);
  const tl=townLv(), n=BUILDS.length, vbs=Math.min(VBS,(W-8*(n+1))/(n*VBW));
  drawTownBack(t,tl,50);
  // 건물 7채 (한 줄)
  const bw=VBW*vbs, bh=VBH*vbs, gap=(W-n*bw)/(n+1), by=50; V.rects=[];
  if(false){ ctx.strokeStyle=INK; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(0,by+2); ctx.quadraticCurveTo(W/2,by+22,W,by+2); ctx.stroke(); for(let i=1;i<18;i++){ const x=i*W/18, y=by+2+Math.sin(i/18*Math.PI)*10; ctx.beginPath(); ctx.moveTo(x-5,y); ctx.lineTo(x+5,y); ctx.lineTo(x,y+9); ctx.closePath(); ctx.fillStyle=['#ff8f7a','#ffe34c','#8fe3a8','#9fd0ff'][i%4]; ctx.fill(); ctx.stroke(); } }
  BUILDS.forEach((b,i)=>{ const x=gap+i*(bw+gap); ctx.save(); ctx.translate(x,by); ctx.scale(vbs,vbs); drawBuilding(b,0,0,VBW,VBH,t); ctx.restore(); V.rects.push({x,y:by,w:bw,h:bh,id:b.id}); });
  drawTownFront(t,tl,gap,bw,bh,by,n);
  // 간판 + 금고
  ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(W/2-110,0); ctx.lineTo(W/2-100,8); ctx.moveTo(W/2+110,0); ctx.lineTo(W/2+100,8); ctx.stroke();
  woodPlate(W/2-130,6,260,40); ctx.font='900 28px '+SERIF; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineWidth=7; ctx.strokeStyle=INK; ctx.strokeText('HILL N GUN',W/2,24); ctx.fillStyle='#ffd45a'; ctx.fillText('HILL N GUN',W/2,24);
  T(TOWN_NAME[tl-1]+' Lv'+tl+' · 건물 '+BUILDS.filter(b=>b.cost===0||built(b.id)).length+'/'+n,W/2,40,10.5,tl>=5?'#ffe34c':'#fff4c8','center',3);
  paperPlate(12,8,138,28); ctx.beginPath(); ctx.arc(28,22,8,0,6.28); outlineFill('#ffd42a',2); T('금고 $'+Math.floor(save.bank),42,22,14,'#7a5a10','left',0);
  { const p=save.story.prosper, a=TOWN_LV[tl-1], z=tl<5?TOWN_LV[tl]:p; paperPlate(W-150,8,138,28); T('번영 Lv'+tl+' · '+p+(tl<5?'/'+z:''),W-81,17,10.5,'#2f5f9a','center',0); bar(W-138,25,114,5,tl<5?(p-a)/(z-a):1,'#8fe3a8'); }
  const vill=[['board','#9fd0ff','#8a7560'],['gunshop','#ffb3a0','#6b5a45'],['store','#c8f3d4','#b97a48'],['smith','#a8a0b8','#5a5466'],['saloon','#ffcf7a','#a0503c'],['sheriff','#7fb6e0','#7a6050'],['museum','#e8d0ff','#8a6aa0']];
  vill.forEach(([id,c,hcol],i)=>{ const b=BUILDS.find(q=>q.id===id); if(!b||(b.cost&&!built(id))) return; drawVillager(gap+i*(bw+gap)+bw*0.16+Math.sin(t*0.5+i)*6,by+bh-2,t,c,hcol); });
  if(tl>=3) for(let i=0;i<Math.min(4,tl-1);i++){ const x=((t*(14+i*5)+i*260)%(W+60))-30; drawVillager(x,by+bh+4,t,['#ffb3c7','#c8f3d4','#ffe38a','#9fd0ff'][i],['#8a7560','#6b5a45','#a0503c','#5a5466'][i]); }
  if(built('sheriff')&&save.deputy>0) drawDeputy({x:W-26,y:by+bh+2,dx:0,dy:0,aim:3.14,recoil:0,blink:(t%2.8)<0.14?0.1:1,t},t);
  // 출발 준비 카드
  const cy0=206, ch=134; paperPlate(10,cy0,W-20,ch);
  T('출발 준비',70,cy0+14,14,'#7a3b1c','center',0);
  const bn=V.bounties[V.sel]; if(!bn){ T('첫 수배는 길 지도에서 시작해요!',W/2,cy0+60,16,INK,'center',0); T('아래 [길 지도] 버튼 · 잡은 현상범은 현상수배 게시판에서 다시 잡을 수 있어요',W/2,cy0+86,12,'#6a4a32','center',0); return; }
  const im=posterImg(bn,92,130); const pi=nodeImg2(im); if(pi.complete) ctx.drawImage(pi,24,cy0+22,72,102);
  const tx0=112; T('★'.repeat(bn.stars)+' '+bn.label+' · '+bn.name,tx0,cy0+24,14,INK,'left',0);
  T(BT[bn.t].area+' · 적 체력 ×'+bn.hp+' · 수 ×'+bn.cnt+(bn.trait?' · '+TRAITS[bn.trait].n:''),tx0,cy0+44,11.5,'#6a4a32','left',0);
  T('현상금 $'+bn.reward+(bn.repeat?' (재수배 70%)':'')+(bn.loot.length?' · 전리품: 새 무기 '+bn.loot.length+'개':''),tx0,cy0+62,11.5,'#2f7a3f','left',0);
  T(built('saloon')?('음료: '+(save.drink?DRINKS.find(d=>d.id===save.drink).name:'없음')):'살롱을 지으면 시작 버프!',tx0,cy0+80,11.5,'#6a4a32','left',0);
  T(built('sheriff')?(save.deputy?'부보안관 Lv.'+save.deputy+' 동행':'보안관 사무소에서 부보안관 고용'):'보안관 사무소 = 동료 부보안관',tx0,cy0+98,11.5,'#6a4a32','left',0);
  T('장전 '+rlLabel()+' · 발사 '+fireLabel()+' · 조준 보정 '+['끔','약','강'][save.assist||0],tx0,cy0+116,11.5,'#6a4a32','left',0);
  const cw=save.story.carry, gx=Math.round(W*0.5)-20; ctx.save(); ctx.translate(gx,cy0+62); ctx.scale(1.9,1.9); gunSprite(cw); ctx.restore(); T(wName(cw)+(GUNS[cw]&&gunLv(cw)?' +'+gunLv(cw):''),gx+10,cy0+100,14,SPG[cw]?RAR[SPG[cw].rar].c:INK,'center',SPG[cw]?3:0); T(GUNS[cw]?'탄창 '+(GUNS[cw].mag+gunLv(cw)*(cw==='dual'?2:1))+'발':'전투마다 '+SPG[cw].ammo+(SPG[cw].kind==='mel'?'회':'발'),gx+10,cy0+118,11,'#6a4a32','center',0); T('보관함 '+save.story.slots.length+'/'+stSlots(),gx+10,cy0+24,10.5,'#6a4a32','center',0);
  const ix=W-300; ctx.strokeStyle='rgba(120,80,40,.35)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(ix-14,cy0+16); ctx.lineTo(ix-14,cy0+ch-14); ctx.stroke();
  T(jTips()?'조작 (3버튼)':'수동 조작',ix+130,cy0+16,12.5,'#7a3b1c','center',0);
  const tips=jTips()||['왼쪽 스틱 = 이동 · 오른쪽 스틱 = 발사 모드에 따라 조준/사격','장전: '+rlLabel()+(rlMode()==='manual'?' (노란 구간에서 한 번 더 = PERFECT)':' (빈 탄창·잠시 안 쏘면 자동)'),'발사: '+fireLabel(),'폭탄 버튼을 누른 채 드래그 = 포물선 조준 · 주먹(F) = 특수 총 떨어뜨리기','설정에서 장전·발사 모드를 바꿀 수 있어요','PC: WASD · 마우스 · R · Space · Q / 우클릭 · F'];
  tips.forEach((s,i)=>T(s,ix,cy0+40+i*20,10.5,'#5a3e2a','left',0));
}
const imgCache2={}; function nodeImg2(url){ if(!imgCache2[url]){ const i=new Image(); i.src=url; imgCache2[url]=i; } return imgCache2[url]; }
const nodeImgs={}; function nodeImg(id){ if(!nodeImgs[id]){ const i=new Image(); i.src=iconFor(id); nodeImgs[id]=i; } return nodeImgs[id]; }
function villageTap(p){
  if(!V.rects) return;
  for(const r of V.rects) if(p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h){ sfx.click(); openBuilding(r.id); return; }
  if(p.y>206&&p.y<340){ sfx.click(); openBuilding('board'); }
}
function boardWrap(title,inner){ return '<div class="board paper"><div class="plank wood">'+title+'</div><div class="boardIn">'+inner+'</div><button class="big" id="bClose">닫기</button></div>'; }
function openBuilding(id){
  const b=BUILDS.find(q=>q.id===id);
  if(b.cost&&!built(id)){
    const jl=jOn()&&jLv()<jBldNeed(id), lock=jl||(b.need&&townLv()<b.need), can=!lock&&save.bank>=b.cost;
    showOv(boardWrap(b.name+' 부지','<p style="text-align:center;font-size:14px">'+b.desc+'</p><p style="text-align:center"><b>건설 비용 $'+b.cost+'</b> (금고 $'+Math.floor(save.bank)+') · 지으면 마을 번영 +30</p><button class="big'+(can?'':' dis')+'" id="doBuild">'+(lock?(jl?'내 레벨 Lv'+jBldNeed(id)+'에 지을 수 있어요':'마을 Lv'+b.need+'이 되면 지을 수 있어요'):(can?'짓기!':'돈이 부족해요'))+'</button>'),'center');
    $('doBuild').onclick=()=>{ if(!can) return; save.bank-=b.cost; save.build[id]=true; persist(); stProsper(30); sfx.build(); V.justBuilt=id; V.jbT=3; hideOv(); V.bounties=V.bounties; refreshVillagePanel(); stFlushPend(); };
    $('bClose').onclick=()=>{ sfx.click(); hideOv(); }; return;
  }
  let html='';
  if(id==='board'){
    html='<p class="mini" style="text-align:center">★ 황야 · ★★ 협곡 · ★★★ 광산 (각 3스테이지) · ★★★★ 전설 (9스테이지) · 처음 생포하면 전리품 · 생포한 현상범은 70%</p><div class="cards">';
    V.bounties.forEach((bn,i)=>{ html+='<button class="cd'+(V.sel===i?' on':'')+'" data-bn="'+i+'"><img src="'+posterImg(bn,92,130)+'" style="width:62px;height:88px"><div><b>'+'★'.repeat(bn.stars)+' '+bn.label+' · '+bn.name+'</b><span>'+BT[bn.t].area+' · 적 체력 ×'+bn.hp+' · 수 ×'+bn.cnt+'<br>두목 체력 ×'+bn.boss+(bn.elite?' · 정예 '+Math.round(bn.elite*100)+'%':'')+(BT[bn.t].cards?' · 시작 카드 '+BT[bn.t].cards+'장':'')+(bn.trait?'<br><b style="color:#a0503c">'+TRAITS[bn.trait].n+'</b>: '+TRAITS[bn.trait].d:'')+'</span><i>현상금 $'+bn.reward+(bn.repeat?' · 재수배':'')+'</i>'+(bn.loot.length?'<div style="display:flex;gap:3px;align-items:center;margin-top:2px"><span class="mini">전리품</span>'+bn.loot.map(id=>'<img src="'+wIconLock(id)+'" style="width:24px;height:24px" title="처음 생포하면 해금">').join('')+'</div>':'')+'</div></button>'; });
    if(jOn()&&!V.bounties.length) html+='<div class="cd" style="cursor:default"><img src="'+iconFor('lock')+'" style="width:48px"><div><b>다시 수배할 현상범이 없어요</b><span>첫 수배는 길 지도에서 시작해요 · 잡은 현상범은 여기서 다시 잡을 수 있어요</span></div></div>';
    for(const t of [2,3,4]) if(!jOn()&&!tierOpen(t)) html+='<div class="cd" style="opacity:.55;cursor:default"><img src="'+iconFor('lock')+'" style="width:48px"><div><b>'+'★'.repeat(t)+' '+BT[t].label+'</b><span>'+BT[t].area+'<br>열리는 조건: '+tierLockMsg(t)+'</span></div></div>';
    html+='</div>'+(jOn()&&V.bounties.length?'<button class="big" id="bnGo" style="margin-top:6px">고른 수배로 출발 (재수배)</button>':'');
  } else if(id==='gunshop'){
    html=armoryHtml();
  } else if(id==='store'){
    const dc=stDisc(), lt=save.story.ev.lantern;
    html='<div class="mini" style="text-align:center">영구 강화 · 잠긴 칸은 돈을 내고 열어요'+(dc<1?' · 증축 할인 '+Math.round((1-dc)*100)+'%':'')+'</div><div class="grid2">';
    html+='<button class="cd'+(lt||save.bank<80?' no':'')+'" id="buyLan"><img src="'+caveImg()+'"><b>광산 랜턴</b><span>동굴에 들어갈 수 있어요 (한 번 사면 계속)</span><div class="price">'+(lt?'보유':'$80')+'</div></button>';
    for(const p of PERMS){ const lv=perm(p.id), open=!!save.unlocked[p.id], maxed=lv>=p.max, cost=Math.round(p.costs[lv]*dc);
      if(!open) html+='<button class="cd lock" data-un="'+p.id+'"><img src="'+iconFor('lock')+'"><b>'+p.name+'</b><span>'+p.desc+'</span><div class="price">열기 $'+p.unlock+'</div></button>';
      else html+='<button class="cd'+(maxed||save.bank<cost?' no':'')+'" data-up="'+p.id+'"><img src="'+iconFor(p.icon)+'"><b>'+p.name+' Lv.'+lv+'/'+p.max+'</b><span>'+p.desc+'</span><div class="price">'+(maxed?'최대':'$'+cost)+'</div></button>'; }
    html+='</div>';
  } else if(id==='smith'){
    const cap=smithCap();
    html='<div class="mini" style="text-align:center">총 강화: 레벨마다 피해 +15%, 탄창 +1 (스토리 전용) · 새 총 제작 · 샷건·라이플은 수배 첫 포획 전리품</div><div class="cards">';
    for(const gid of GUN_ORDER){ const g=GUNS[gid], own=!!save.guns[gid], lv=gunLv(gid);
      if(!own&&!g.craft) html+='<div class="cd no" style="cursor:default"><img src="'+iconFor(gid,'#e8e0f0')+'" style="filter:grayscale(1)"><div><b>'+g.name+'</b><span>'+(gid==='shotgun'?'★ 좀도둑 첫 생포 전리품':'★★ 갱단 두목 첫 생포 전리품')+'</span></div></div>';
      else if(!own) html+='<button class="cd'+(save.bank>=g.craft?'':' no')+'" data-craft="'+gid+'"><img src="'+iconFor(gid,'#e8e0f0')+'"><div><b>'+g.name+' 제작</b><span>'+g.desc+'</span></div><div class="price">$'+g.craft+'</div></button>';
      else html+='<button class="cd'+(lv>=cap||save.bank<SMITH_COST[lv]?' no':'')+'" data-smith="'+gid+'"><img src="'+iconFor(gid,'#f6e8c8')+'"><div><b>'+g.name+' Lv.'+lv+'/'+cap+'</b><span>피해 +'+(lv*15)+'% · 탄창 +'+lv+'</span></div><div class="price">'+(lv>=cap?'최대':'$'+SMITH_COST[lv])+'</div></button>'; }
    html+='</div>';
  } else if(id==='saloon'){
    html='<div class="mini" style="text-align:center">출발 전 한 잔! (무료 · 한 판 동안 효과)</div><div class="cards">';
    for(const d of DRINKS) html+='<button class="cd'+(save.drink===d.id?' on':'')+'" data-drink="'+d.id+'"><img src="'+iconFor(d.icon)+'"><div><b>'+d.name+'</b><span>'+d.desc+'</span></div>'+(save.drink===d.id?'<div class="price">선택됨</div>':'')+'</button>';
    html+='<button class="cd'+(!save.drink?' on':'')+'" data-drink=""><img src="'+iconFor('lock')+'"><div><b>안 마실래요</b><span>버프 없이 출발</span></div></button></div>';
  } else if(id==='museum'){
    html=museumHtml();
  } else if(id==='sheriff'){
    const lv=save.deputy, cost=DEPUTY_COST[lv+1];
    html='<p style="text-align:center;font-size:13.5px">부보안관이 따라다니며 함께 쏴요.<br>(공격받지 않아요)</p><div class="cards"><button class="cd'+(lv>=3||save.bank<cost?' no':'')+'" id="depUp"><img src="'+iconFor('star')+'"><div><b>부보안관 '+(lv?'Lv.'+lv+' → '+(lv+1):'고용')+'</b><span>레벨마다 피해 +50%, 연사 +20%</span></div><div class="price">'+(lv>=3?'최대':'$'+cost)+'</div></button></div>';
  }
  showOv(boardWrap(b.name,bldUpHtml(id)+html),'center');
  $('bClose').onclick=()=>{ sfx.click(); hideOv(); refreshVillagePanel(); stFlushPend(); };
  const re=()=>openBuilding(id); bindBldUp(id,()=>{ if(id==='board'){ V.bounties=makeBounties(); V.sel=bestPost(V.bounties); } re(); });
  if(id==='gunshop') bindArmory(re); if(id==='museum') bindMuseum(re);
  const bl=$('buyLan'); if(bl) bl.onclick=()=>{ if(save.story.ev.lantern||save.bank<80) return; save.bank-=80; save.story.ev.lantern=true; persist(); sfx.coin(); re(); };
  ov.querySelectorAll('[data-bn]').forEach(el=>el.onclick=()=>{ V.sel=+el.dataset.bn; sfx.click(); openBuilding('board'); refreshVillagePanel(); });
  ov.querySelectorAll('[data-up]').forEach(el=>el.onclick=()=>{ const p=PERMS.find(q=>q.id===el.dataset.up), lv=perm(p.id), c=Math.round(p.costs[lv]*stDisc()); if(lv>=p.max||save.bank<c) return; save.bank-=c; save.perm[p.id]++; persist(); sfx.coin(); openBuilding('store'); });
  ov.querySelectorAll('[data-un]').forEach(el=>el.onclick=()=>{ const p=PERMS.find(q=>q.id===el.dataset.un); if(save.bank<p.unlock) return; save.bank-=p.unlock; save.unlocked[p.id]=true; persist(); sfx.win(); openBuilding('store'); });
  ov.querySelectorAll('[data-craft]').forEach(el=>el.onclick=()=>{ const g=GUNS[el.dataset.craft]; if(save.bank<g.craft) return; save.bank-=g.craft; stUnlock(g.id,'smith'); persist(); sfx.build(); openBuilding('smith'); });
  ov.querySelectorAll('[data-smith]').forEach(el=>el.onclick=()=>{ const g=el.dataset.smith, lv=gunLv(g); if(lv>=smithCap()||save.bank<SMITH_COST[lv]) return; save.bank-=SMITH_COST[lv]; save.gunLv[g]=lv+1; persist(); sfx.coin(); openBuilding('smith'); });
  ov.querySelectorAll('[data-drink]').forEach(el=>el.onclick=()=>{ save.drink=el.dataset.drink; persist(); sfx.click(); openBuilding('saloon'); });
  const bg=$('bnGo'); if(bg){ const inn=bg.closest('.boardIn'), cl=$('bClose'); if(inn&&cl) inn.parentNode.insertBefore(bg,cl); bg.onclick=()=>{ audioInit(); sfx.click(); startRun(); }; }
  const du=$('depUp'); if(du) du.onclick=()=>{ const lv=save.deputy, c=DEPUTY_COST[lv+1]; if(lv>=3||save.bank<c) return; save.bank-=c; save.deputy=lv+1; persist(); sfx.win(); openBuilding('sheriff'); };
}

/* =================== 한 판 시작 / 진행 =================== */
function startRun(post){
  if(!post){ if(!V.bounties||!V.bounties.length) V.bounties=makeBounties(); if(!V.bounties.length) return; V.sel=clamp(V.sel|0,0,V.bounties.length-1); }
  const bn=post||V.bounties[V.sel], cw=stCarryOk(save.story.carry)?save.story.carry:'revolver', base=stCarryBase(cw), bt=BT[bn.t]||BT[1];
  R={bounty:bn,gun:base,carrySp:GUNS[cw]?null:cw,first:bt.first,last:bt.last,stage:bt.first,coins:0,hp:0,cards:{},cardsTotal:0,drink:built('saloon')?save.drink:'',kills:0,bossKills:0,coinTotal:0,hits:0,gunname:wName(cw),lastStand:false,caveReg:{},cave:null,caveOffer:null,jIdx:bn.jIdx==null?null:bn.jIdx};
  R.hp=maxHpNow(); save.runs++; persist(); hideOv();
  for(let i=0;i<bt.cards;i++){ const pool=CARDS.filter(c=>cardCount(c.id)<c.max); if(pool.length) pickCard(pick(pool).id); }
  if(R.drink==='milk'){ const c=pick(CARDS); pickCard(c.id); }
  SC='battle'; initBattle();
}
function nextBattle(){ R.stage++; SC='battle'; initBattle(); }
function endBattleScene(){
  if(B.cave){ caveEnd(B.note!=='dead'); return; }
  if(B.note==='dead'){ toResult(false); return; }
  const S=STAGES[R.stage];
  R.coins+=Math.round((10+8*S.r)*(B.boss?3:1)*R.bounty.coin)+(B.captureBonus?Math.round(15*coinMul()):0);
  if(cardCount('bandage')) R.hp=Math.min(maxHpNow(),R.hp+1);
  save.best=Math.max(save.best||0,R.stage+1); persist();
  if(R.stage>=(R.last==null?STAGES.length-1:R.last)){ toResult(true); return; }
  stCaveRoll(S);
  toCards();
}

/* =================== 장면: 카드 =================== */
function toCards(){
  SC='cards'; $('mini').style.display='none'; setTip('카드를 한 장 골라요 · 같은 태그를 모으면 시너지!');
  const pool=CARDS.filter(c=>cardCount(c.id)<c.max); const picks=[];
  while(picks.length<3&&pool.length){ let tot=0; const ws=pool.map(c=>{ const w=1+(tagN(c.tag)>0?0.8:0)+(syn(c.tag)?-0.4:0); tot+=w; return w; }); let r=Math.random()*tot, i=0; for(;i<pool.length-1;i++){ r-=ws[i]; if(r<=0) break; } picks.push(pool.splice(i,1)[0]); }
  let html='<div class="board paper" style="max-width:720px"><div class="plank wood">강화 카드 · 하나를 골라요</div><div class="boardIn">'+synBoard()+'<div class="cards">';
  for(const c of picks){ const n=cardCount(c.id), tn=tagN(c.tag), need=TAGS[c.tag].n; const willSyn=tn+1>=need&&tn<need;
    html+='<button class="cd" data-card="'+c.id+'"><img src="'+iconFor(c.icon)+'"><div><b>'+c.name+'</b>'+tagChip(c.tag)+'<span>'+c.desc+'</span><i>'+(n?'보유 '+n+' → '+(n+1)+' · ':'NEW · ')+c.tag+' '+Math.min(tn+1,need)+'/'+need+(willSyn?' → ★'+TAGS[c.tag].syn+' 발동!':'')+'</i></div></button>'; }
  html+='</div></div></div>'; showOv(html,'center');
  ov.querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>{ const had=syn(CARDS.find(c=>c.id===b.dataset.card).tag); pickCard(b.dataset.card); const t=CARDS.find(c=>c.id===b.dataset.card).tag; if(!had&&syn(t)){ sfx.synergy(); M.toast='★ 시너지 발동: '+TAGS[t].syn+'!'; M.toastT=3; } else sfx.card(); hideOv(); toMap(); });
}
function pickCard(id){ R.cards[id]=(R.cards[id]||0)+1; R.cardsTotal++; if(id==='vest') R.hp=Math.min(maxHpNow(),R.hp+1); }

/* =================== 장면: 지도 =================== */
const NODES=[{id:'shop',name:'상점 마차',desc:'코인으로 회복·카드',icon:'wagon'},{id:'camp',name:'모닥불',desc:'쉬어서 체력 회복',icon:'camp'},{id:'duel',name:'속사 결투',desc:'신호에 빠르게 쏘면 보상!',icon:'duel'}];
function mapNodes(){ const L=NODES.slice(); if(R&&R.caveOffer){ const o=R.caveOffer; L.push({id:'cave',name:'동굴 입구',desc:caveCanEnter(o)?CAVE_M[o.m].n:'랜턴 필요 (잡화점)',icon:'cave'}); } return L; }
function toMap(){
  SC='map'; hideOv(); $('mini').style.display='none'; M.sel=-1;
  setButtons([{id:'move',label:'이동',sub:'갈 곳을 먼저 골라요',cls:'gray',down:()=>{ if(M.sel<0) return; sfx.click(); runEvent(mapNodes()[M.sel].id); }}]);
  if(R&&R.caveOffer){ M.toast=R.caveOffer.tut?'동굴 입구를 발견했어요! (첫 동굴)':'동굴 입구 발견!'; M.toastT=2.6; }
}
function mapNodePos(i,n){ if(i===3) return {x:W*0.70,y:H*0.79}; return [{x:W*0.21,y:H*0.66},{x:W*0.37,y:H*0.58},{x:W*0.53,y:H*0.66}][i]; }
function regionIcon(ri,x,y,s){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); const reg=REGIONS[ri];
  const g=ctx.createLinearGradient(0,-26,0,26); g.addColorStop(0,reg.sky[0]); g.addColorStop(1,reg.ground[0]); rr(-46,-26,92,52,10); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=2.6; ctx.strokeStyle=INK; ctx.stroke();
  ctx.save(); rr(-46,-26,92,52,10); ctx.clip();
  if(ri===0){ ctx.fillStyle=reg.far[0]; ctx.beginPath(); ctx.moveTo(-50,6); ctx.lineTo(-30,-12); ctx.lineTo(0,-12); ctx.lineTo(14,6); ctx.fill(); ctx.fillStyle=reg.ground[1]; ctx.fillRect(-50,6,100,30); cactusProp(24,14,0.8); }
  else if(ri===1){ ctx.fillStyle=reg.high; ctx.fillRect(-50,-10,100,14); ctx.fillStyle='#4a1e14'; ctx.fillRect(-50,4,100,8); ctx.fillStyle=reg.ground[0]; ctx.fillRect(-50,12,100,20); ctx.fillStyle='#c98f5a'; ctx.fillRect(-6,-4,12,22); ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.strokeRect(-6,-4,12,22); }
  else { ctx.fillStyle='#2a1e30'; ctx.fillRect(-50,-30,100,60); ctx.fillStyle='#6a4a32'; ctx.fillRect(-30,-20,8,40); ctx.fillRect(22,-20,8,40); ctx.fillRect(-34,-22,68,8); ctx.fillStyle='rgba(255,220,120,.6)'; ctx.beginPath(); ctx.arc(0,4,16,0,6.28); ctx.fill(); ell(0,10,10,6,'#8a8a9a',2); }
  ctx.restore(); ctx.restore(); }
function drawMap(t){
  ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);
  const g=ctx.createRadialGradient(W/2,H/2,50,W/2,H/2,W*0.6); g.addColorStop(0,'#f6e2b4'); g.addColorStop(1,'#d9b47a'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='rgba(150,110,60,.15)'; ctx.lineWidth=1.2; for(let x=0;x<W;x+=26){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); } for(let y=0;y<H;y+=26){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
  rr(8,8,W-16,H-16,14); ctx.strokeStyle=INK; ctx.lineWidth=4; ctx.stroke(); rr(14,14,W-28,H-28,10); ctx.strokeStyle='rgba(120,80,40,.4)'; ctx.lineWidth=2; ctx.stroke();
  woodPlate(W/2-110,16,220,30); T('현상범 추적 지도',W/2,31,17,'#fff4c8','center',4);
  const nextS=STAGES[R.stage+1];
  // 지역 3칸
  const rcx=r=>W/2+(r-1)*210, rcy=98;
  for(let r=0;r<3;r++){ const cx=rcx(r), cy=rcy, inB=r*3>=(R.first||0)&&r*3<=(R.last==null?8:R.last); ctx.save(); if(!inB) ctx.globalAlpha=0.35; regionIcon(r,cx,cy,1.0); T(REGIONS[r].name,cx,cy+38,13,'#fff','center',4);
    for(let k=0;k<3;k++){ const i=r*3+k; const x=cx-28+k*28, y=cy+56; const done=i<=R.stage; const nxt=i===R.stage+1; ctx.beginPath(); ctx.arc(x,y,nxt?11:9,0,6.28); outlineFill(done?'#8fe3a8':(nxt?'#ffe34c':(k===2?'#ffd0a0':'#fff6dc')),2.4); if(done){ plusPath(x,y,5); ctx.fillStyle='#2f9e5e'; ctx.fill(); } else T(k===2?'★':String(k+1),x,y+1,11,INK,'center',0); if(k<2){ ctx.beginPath(); ctx.moveTo(x+10,y); ctx.lineTo(x+18,y); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); } }
    if(r<2){ ctx.save(); ctx.setLineDash([3,5]); ctx.beginPath(); ctx.moveTo(cx+52,cy); ctx.lineTo(cx+158,cy); ctx.lineWidth=3; ctx.strokeStyle='rgba(120,80,40,.7)'; ctx.stroke(); ctx.restore(); } ctx.restore(); }
  // 현재 위치 모자
  const cur=Math.min(R.stage,8), cr=(cur/3)|0, ck=cur%3; const hx=rcx(cr)-28+ck*28, hy=rcy+80+Math.sin(t*4)*2; const hi=nodeImg('hat'); if(hi.complete) ctx.drawImage(hi,hx-13,hy-13,26,26);
  // 노드 + 길
  const NL=mapNodes(), P=NL.map((n,i)=>mapNodePos(i,NL.length)); const bx=W*0.09, by=H*0.62, tx=W*0.8, ty=H*0.6;
  ctx.lineWidth=5; ctx.setLineDash([2,12]); ctx.lineCap='round'; ctx.strokeStyle='rgba(120,80,40,.7)';
  for(const p of P){ ctx.beginPath(); ctx.moveTo(bx,by); ctx.quadraticCurveTo((bx+p.x)/2,(by+p.y)/2+26,p.x,p.y); ctx.stroke(); ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.quadraticCurveTo((p.x+tx)/2,(p.y+ty)/2-24,tx-20,ty); ctx.stroke(); }
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(bx,by,20,0,6.28); outlineFill('#fff6dc',3); T('지금',bx,by,11,INK,'center',0);
  // 다음 전투
  const nr=nextS.r, isBoss=nextS.k==='boss', newReg=nextS.n===1&&nr>0;
  ctx.save(); ctx.translate(tx,ty); const bs=1+Math.sin(t*3)*0.04; ctx.scale(bs,bs); ctx.beginPath(); ctx.arc(0,0,32,0,6.28); outlineFill(isBoss?'#ffb38a':'#fff1b0',3.4); ctx.restore();
  if(isBoss){ const im=nodeImg('hat'); if(im.complete) ctx.drawImage(im,tx-24,ty-24,48,48); } else regionIcon(nr,tx,ty,0.46);
  T(isBoss?'두목: '+REGIONS[nr].bossName:REGIONS[nr].name+' '+nextS.n+'구역',tx,ty-48,14,'#fff','center',4.5);
  T(isBoss?R.bounty.name+' 추격!':'위험: '+REGIONS[nr].hazName,tx,ty+50,11,'#7a3b1c','center',0);
  if(newReg){ ctx.save(); ctx.translate(tx+66,ty-40); ctx.rotate(0.2); woodPlate(-34,-12,68,24); T('새 지역!',0,0,12,'#fff4c8','center',3); ctx.restore(); }
  NL.forEach((n,i)=>{ const p=P[i]; const sel=M.sel===i; ctx.save(); ctx.translate(p.x,p.y); const s=sel?1.12+Math.sin(t*6)*0.03:1; ctx.scale(s,s); ctx.beginPath(); ctx.arc(0,0,32,0,6.28); outlineFill(sel?'#fff1b0':(n.icon==='cave'?'#e8dcff':'#fffaea'),3.6); ctx.restore(); if(n.icon==='cave') drawCaveIcon(p.x,p.y+2,0.72,t); else { const im=nodeImg(n.icon); if(im.complete) ctx.drawImage(im,p.x-25,p.y-25,50,50); }
    T(n.name,p.x,p.y+46,13,'#fff','center',4.5); T(n.desc,p.x,p.y+62,10.5,INK,'center',0); });
  // 체력/코인
  paperPlate(24,56,128,38); for(let i=0;i<Math.min(maxHpNow(),8);i++){ heartPath(37+i*13,69,5); ctx.fillStyle=i<R.hp?'#ff8fa8':'rgba(200,180,160,.5)'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=INK; ctx.stroke(); } T('체력 '+R.hp+'/'+maxHpNow()+' · $'+Math.floor(R.coins),32,86,10.5,INK,'left',0);
  if(M.toastT>0){ M.toastT-=1/60; ctx.save(); ctx.globalAlpha=clamp(M.toastT,0,1); woodPlate(W/2-130,H*0.5-18,260,36); T(M.toast,W/2,H*0.5,14,'#ffe34c','center',4); ctx.restore(); }
}
function mapTap(p){ const NL=mapNodes(); for(let i=0;i<NL.length;i++){ const q=mapNodePos(i,NL.length); if(Math.hypot(p.x-q.x,p.y-q.y)<44){ M.sel=i; sfx.click(); if(panelRefs.move){ panelRefs.move.el.className='pb go'; panelRefs.move.sub.textContent=NL[i].name+'(으)로'; } } } }
function runEvent(id){ $('mini').style.display='none'; if(id==='shop') showShop(); else if(id==='camp') showCamp(); else if(id==='cave') caveIntro(); else startDuel(); }

/* =================== 이벤트: 상점 / 모닥불 =================== */
function leaveEvent(){ sfx.click(); hideOv(); EV=null; setTip(''); nextBattle(); }
function showShop(){
  SC='shop'; if(!EV||EV.type!=='shop') EV={type:'shop',bought:{}};
  setTip(''); // 떠나기는 오버레이 버튼으로 (패널 버튼은 오버레이에 가려져요)
  const rm=1+0.2*STAGES[R.stage].r, pm=shopMul(), P=c=>Math.round(c*rm*pm);
  const topTag=Object.keys(TAGS).sort((a,b)=>tagN(b)-tagN(a))[0];
  const items=[
    {id:'heal',name:'치유 약초',desc:'체력 +2 회복',cost:P(35),icon:'herb',ok:()=>R.hp<maxHpNow(),fn:()=>{ R.hp=Math.min(maxHpNow(),R.hp+2); }},
    {id:'card',name:'수상한 카드 팩',desc:'랜덤 강화 카드 1장',cost:P(70),icon:'card',ok:()=>true,fn:()=>{ const pool=CARDS.filter(c=>cardCount(c.id)<c.max); if(pool.length) pickCard(pick(pool).id); }},
    {id:'tag',name:topTag+' 부적',desc:topTag+' 태그 카드 1장 (시너지 모으기)',cost:P(90),icon:CARDS.find(c=>c.tag===topTag).icon,ok:()=>CARDS.some(c=>c.tag===topTag&&cardCount(c.id)<c.max),fn:()=>{ const pool=CARDS.filter(c=>c.tag===topTag&&cardCount(c.id)<c.max); pickCard(pick(pool).id); }},
    {id:'dmg',name:'특제 탄약',desc:'총 피해 +20% (단단한 탄)',cost:P(60),icon:'dmg',ok:()=>cardCount('dmg')<5,fn:()=>pickCard('dmg')}
  ];
  let html='<div class="board paper" style="max-width:640px"><div class="plank wood">상점 마차</div><div class="boardIn"><div class="mini" style="text-align:center">보유 $'+Math.floor(R.coins)+' · 체력 '+R.hp+'/'+maxHpNow()+(pm<1?' · 할인 중!':'')+'</div><div class="cards">';
  for(const it of items){ const bought=EV.bought[it.id]; const can=!bought&&R.coins>=it.cost&&it.ok(); html+='<button class="cd'+(can?'':' no')+'" data-shop="'+it.id+'"><img src="'+iconFor(it.icon)+'"><div><b>'+it.name+'</b><span>'+it.desc+'</span></div><div class="price">'+(bought?'품절':'$'+it.cost)+'</div></button>'; }
  html+='</div>'+synBoard()+'</div><button class="big" id="bClose">떠나기</button></div>'; showOv(html,'center');
  $('bClose').onclick=leaveEvent;
  ov.querySelectorAll('[data-shop]').forEach(b=>b.onclick=()=>{ const it=items.find(q=>q.id===b.dataset.shop); if(EV.bought[it.id]||R.coins<it.cost||!it.ok()) return; R.coins-=it.cost; EV.bought[it.id]=1; it.fn(); sfx.coin(); showShop(); });
}
function showCamp(){
  SC='camp'; setTip('');
  showOv('<div class="board paper" style="max-width:560px"><div class="plank wood">모닥불</div><div class="boardIn"><div style="text-align:center"><img src="'+iconFor('camp')+'" style="width:76px"><p>따뜻한 불 앞에서 잠깐 쉬어가요. 체력 '+R.hp+'/'+maxHpNow()+'</p></div><div class="cards"><button class="cd" id="campRest"><img src="'+iconFor('herb')+'"><div><b>푹 쉬기</b><span>체력 3칸 회복</span></div></button><button class="cd" id="campGun"><img src="'+iconFor('dmg')+'"><div><b>총 손질</b><span>총 피해 +20% (단단한 탄)</span></div></button></div></div><button class="big" id="bClose">떠나기</button></div>','center');
  $('campRest').onclick=()=>{ R.hp=Math.min(maxHpNow(),R.hp+3); sfx.win(); hideOv(); nextBattle(); };
  $('campGun').onclick=()=>{ pickCard('dmg'); sfx.win(); hideOv(); nextBattle(); };
  $('bClose').onclick=leaveEvent;
}

/* =================== 이벤트: 결투 =================== */
function startDuel(){
  SC='duel'; hideOv(); D={st:'ready',t:0,delay:rand(1.4,2.8),goT:0,res:null,react:0,win:Math.max(0.42,0.7-0.04*R.stage),done:false,msg:''};
  setButtons([{id:'shoot',label:'쏘기!',sub:'신호가 뜨면 바로!',cls:'dyn',down:()=>duelShoot()}]);
}
function duelShoot(){ if(SC!=='duel'||!D||D.res) return; if(D.st==='ready'){ D.res='early'; D.msg='너무 빨랐어! (반칙)'; } else if(D.st==='go'){ D.react=D.goT; D.res='win'; D.msg='명중! 반응 '+Math.round(D.react*1000)+'ms'; } duelEnd(); }
function duelEnd(){
  D.done=true; D.t=0;
  if(D.res==='win'){ const r=Math.round((50+20*R.stage)*coinMul()); R.coins+=r; D.reward='보상 +$'+r+', 체력 +1'; R.hp=Math.min(maxHpNow(),R.hp+1); sfx.shot('rifle'); setTimeout(()=>sfx.win(),250); }
  else { if(R.hp>1) R.hp-=1; D.reward='체력 -1 (겨우 살았어!)'; sfx.hurt(); }
  setButtons([{id:'cont',label:'계속',cls:'go',down:()=>{ sfx.click(); D=null; nextBattle(); }}]);
}
function stepDuel(dt){ if(SC!=='duel'||!D) return; D.t+=dt; if(D.res) return;
  if(D.st==='ready'&&D.t>=D.delay){ D.st='go'; D.goT=0; sfx.go(); }
  else if(D.st==='go'){ D.goT+=dt; if(D.goT>D.win){ D.res='late'; D.msg='너무 느렸어!'; duelEnd(); } } }
function drawDuel(t){
  ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);
  const hz=H*0.5;
  const sky=ctx.createLinearGradient(0,0,0,hz); sky.addColorStop(0,'#c86a8a'); sky.addColorStop(0.45,'#ff9a6a'); sky.addColorStop(1,'#ffd890'); ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);
  ctx.beginPath(); ctx.arc(W/2,hz-10,64,0,6.28); ctx.fillStyle='#fff0b0'; ctx.fill(); ctx.beginPath(); ctx.arc(W/2,hz-10,84,0,6.28); ctx.fillStyle='rgba(255,240,176,.3)'; ctx.fill();
  for(const [x,w,h,c] of[[0,70,80,'#8a4a52'],[64,56,56,'#7a3e4a'],[130,60,70,'#8a4a52'],[W-390,64,90,'#7a3e4a'],[W-330,56,60,'#8a4a52'],[W-262,64,96,'#8a4a52'],[W-200,74,70,'#7a3e4a'],[W-120,56,84,'#8a4a52'],[W-60,60,66,'#7a3e4a']]){ ctx.fillStyle=c; ctx.fillRect(x,hz-h,w,h); ctx.fillRect(x+6,hz-h-12,w-12,14); ctx.fillStyle='rgba(255,220,140,.7)'; ctx.fillRect(x+12,hz-h+18,10,12); ctx.fillRect(x+w-24,hz-h+18,10,12); }
  const g=ctx.createLinearGradient(0,hz,0,H); g.addColorStop(0,'#f0c080'); g.addColorStop(1,'#d89a60'); ctx.fillStyle=g; ctx.fillRect(0,hz,W,H-hz); ctx.beginPath(); ctx.moveTo(0,hz); ctx.lineTo(W,hz); ctx.lineWidth=3; ctx.strokeStyle=INK; ctx.stroke();
  const y=H*0.68, hxp=W/2-160, ox=W/2+160;
  // 긴 그림자
  ctx.fillStyle='rgba(90,40,40,.25)'; for(const x of[hxp,ox]){ ctx.beginPath(); ctx.ellipse(x+(x<W/2?-40:40),y+18,52,7,0,0,6.28); ctx.fill(); }
  const tw=((t*50)%(W+60))-30; ctx.save(); ctx.translate(tw,y+60-Math.abs(Math.sin(t*4))*10); ctx.rotate(t*5); ctx.beginPath(); ctx.arc(0,0,11,0,6.28); ctx.fillStyle='rgba(200,150,80,.5)'; ctx.fill(); ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.stroke(); ctx.restore();
  const zoom=D.st==='ready'&&!D.res?1+Math.min(0.06,D.t*0.03):1;
  ctx.save(); ctx.translate(W/2,y); ctx.scale(zoom,zoom); ctx.translate(-W/2,-y);
  const hero={x:hxp,y,aim:0,dx:0,dy:0,roll:0,inv:0,hurt:0,blink:1,recoil:D.res==='win'?Math.max(0,1-D.t*5):0};
  ctx.save(); ctx.translate(hxp,y); ctx.scale(1.5,1.5); ctx.translate(-hxp,-y); drawHero(hero,t,{gun:R.gun,ch:jHeroCh()}); ctx.restore();
  if(D.res==='win'){ ctx.save(); ctx.translate(ox,y-Math.sin(Math.min(1,D.t*3)*3)*14); ctx.rotate(Math.min(1,D.t*3)*0.9); drawOutlaw(0,0,1.5,R.bounty.col,{eyesClosed:true}); ctx.restore(); if(D.t<0.2){ ctx.strokeStyle='rgba(255,250,200,'+(1-D.t*5)+')'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(hxp+30,y-4); ctx.lineTo(ox-20,y-10); ctx.stroke(); } }
  else drawOutlaw(ox,y,1.5,R.bounty.col);
  if(D.st==='go'||(D.res&&D.res!=='win')){ ctx.save(); ctx.translate(ox-12,y+8); ctx.scale(-1.4,1.4); gunSprite('revolver'); ctx.restore(); }
  ctx.restore();
  // 레터박스 + 심장박동 비네트
  ctx.fillStyle=INK; ctx.fillRect(0,0,W,26); ctx.fillRect(0,H-26,W,26);
  if(D.st==='ready'&&!D.res){ const hb=Math.pow(Math.max(0,Math.sin(t*7)),8); const vg=ctx.createRadialGradient(W/2,H/2,H*0.25,W/2,H/2,H*0.7); vg.addColorStop(0,'rgba(60,10,20,0)'); vg.addColorStop(1,'rgba(60,10,20,'+(0.35+hb*0.3)+')'); ctx.fillStyle=vg; ctx.fillRect(0,0,W,H); }
  woodPlate(W/2-70,32,140,36); T('결투!',W/2,50,24,'#fff4c8','center',6);
  if(D.st==='ready'&&!D.res){ T('준비…',W/2,H*0.3,28,'#fff','center',7); T('신호가 뜨면 [쏘기]!',W/2,H*0.3+30,14,'#fff7b0','center',4); }
  if(D.st==='go'&&!D.res){ if(D.goT<0.06){ ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fillRect(0,0,W,H); } const s=1+Math.sin(t*40)*0.08; ctx.save(); ctx.translate(W/2,H*0.3); ctx.scale(s,s); starPath(0,0,62,t*2); outlineFill('#ff7a3c',4); T('지금!',0,0,34,'#fff','center',7); ctx.restore(); bar(W/2-60,H*0.3+80,120,8,1-D.goT/D.win,'#ff7a3c'); }
  if(D.res){ T(D.msg,W/2,H*0.3,22,D.res==='win'?'#fff7b0':'#fff','center',6); T(D.reward||'',W/2,H*0.3+32,15,'#fff','center',4.5); if(D.res==='win') for(let i=0;i<3;i++){ starPath(ox+Math.cos(t*4+i*2.1)*34,y-60+Math.sin(t*4+i*2.1)*14,8,t*3); outlineFill('#ffe34c',2); } }
  for(let i=0;i<maxHpNow();i++){ heartPath(18+i*18,H-13,7); ctx.fillStyle=i<R.hp?'#ff8fa8':'rgba(255,255,255,.4)'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle='#fff'; ctx.stroke(); }
  T('$'+Math.floor(R.coins),W-12,H-13,15,'#ffe34c','right',0);
}

/* =================== 결과 =================== */
function toResult(win){
  SC='result'; $('mini').style.display='none'; setTip(win?'세 지역을 모두 정복했다!':'다음엔 더 멀리 갈 수 있어요'); setMusic('town');
  const keepR=Math.min(0.9,0.5+0.1*perm('coin'));
  const keep=win?Math.floor(R.coins+R.bounty.reward):Math.floor(R.coins*keepR);
  save.bank+=keep; if(win) save.clears++; persist();
  const cap=win?stCapture(R.bounty):null, jr=win?jOnWin(R.bounty,cap):null, jm=jOn(), nSt=(R.last-R.first+1)||9, nBoss=Math.round(nSt/3);
  const S=STAGES[Math.min(R.stage,8)];
  const cardsHtml=Object.keys(R.cards).map(id=>{ const c=CARDS.find(q=>q.id===id); return '<span class="tag" style="background:'+TAGS[c.tag].col+'">'+c.name+(R.cards[id]>1?'×'+R.cards[id]:'')+'</span>'; }).join('')||'없음';
  const syns=Object.keys(TAGS).filter(t=>syn(t)).map(t=>'★'+TAGS[t].syn).join(', ')||'없음';
  showOv('<div class="card paper"><div class="logo" style="font-size:32px">'+(win?'<b>CLEAR!</b>':'GAME OVER')+'</div><h2 style="margin-top:6px">'+(win?R.bounty.name+' 생포 성공!':'쓰러졌어…')+'</h2>'+
    '<p>'+(win?'현상금 +$'+R.bounty.reward+'! · 마을 번영 +'+cap.pros+(cap.rival?' · 대결 라이벌 해금: '+cap.rival:''):REGIONS[S.r].name+' '+(S.k==='boss'?'두목전':S.n+'구역')+'에서 쓰러졌어요 (손해 없음 · 다시 도전!)')+'</p>'+
    (cap&&cap.got.length?'<div style="display:flex;gap:8px;justify-content:center;align-items:center;margin:2px 0"><b style="color:#7a3b1c">새 무기 해금!</b>'+cap.got.map(id=>'<span style="display:flex;align-items:center;gap:3px"><img src="'+wIcon(id)+'" style="width:40px;height:40px"><b>'+wName(id)+'</b></span>').join('')+'</div>':'')+
    jResHtml(jr)+'<p>처치 '+(R.kills||0)+' · 두목 '+(R.bossKills||0)+'/'+nBoss+' · 진행 '+(win?nSt:R.stage-R.first)+'/'+nSt+'</p>'+
    '<p class="stat"><b>금고에 +$'+keep+'</b> (현재 $'+Math.floor(save.bank)+')'+(win?'':'<br><span class="mini">코인의 '+Math.round(keepR*100)+'%를 챙겼어요</span>')+'</p>'+
    '<p class="mini">총: '+R.gunname+' · 시너지: '+syns+'</p><div style="margin:4px 0">'+cardsHtml+'</div>'+
    (jm?'<div class="row"><button class="big" id="toJ" style="flex:1.5;margin:0">'+(wOn()?(win?'황야로 →':'황야로 (다시 도전)'):(win?'길 지도로 →':'길 지도로 (다시 도전)'))+'</button><button class="big sm" id="toVil" style="flex:1;margin:0">마을로</button></div>':'<button class="big" id="toVil">마을로 돌아가기</button>')+'</div>','center');
  $('toVil').onclick=()=>{ sfx.click(); toVillage(); };
  const tj=$('toJ'); if(tj) tj.onclick=()=>{ sfx.click(); toJourney(); };
}

/* =================== 입력 (멀티터치 · 마우스 · 키보드) =================== */
function pt(ev){ const r=cv.getBoundingClientRect(); return {x:(ev.clientX-r.left)*(W/r.width),y:(ev.clientY-r.top)*(H/r.height)}; }
const ptype=ev=>ev.pointerType==='mouse'?'mouse':'touch';
cv.addEventListener('pointerdown',ev=>{ ev.preventDefault(); audioInit(); try{cv.setPointerCapture(ev.pointerId);}catch(e){} const p=pt(ev);
  if(SC==='wild'&&typeof uiV5BDown==='function'&&uiV5BDown(p,ev.pointerId,ptype(ev),ev.button)) return;
  if(SC==='wild'&&wmMiniHit(p)) return;
  if(SC==='battle'||SC==='vs'||SC==='tm'||SC==='wild'||SC==='boss'){ ctDown(ev.pointerId,p.x,p.y,ptype(ev),ev.button); return; }
  if(SC==='journey'){ jDown(p); return; }
  if(SC==='village') villageTap(p); else if(SC==='map') mapTap(p); else if(SC==='duel') duelShoot();
});
cv.addEventListener('pointermove',ev=>{ const p=pt(ev); if(SC==='wild'&&typeof uiV5BMove==='function'&&uiV5BMove(p,ev.pointerId,ptype(ev))) return; if(SC==='journey'){ jMove(p); return; } ctMoveEv(ev.pointerId,p.x,p.y,ptype(ev)); });
cv.addEventListener('wheel',ev=>{ if(SC!=='journey') return; ev.preventDefault(); J.cx=clamp(J.cx+(Math.abs(ev.deltaX)>Math.abs(ev.deltaY)?ev.deltaX:ev.deltaY),0,Math.max(0,J_WW()-W)); },{passive:false});
function pup(ev){
  if(SC==='wild'&&typeof uiV5BUp==='function'&&uiV5BUp(pt(ev),ev.pointerId,ptype(ev))) return;
  if(SC==='journey'){ jUp(pt(ev)); return; }
  if(CT.mv&&CT.mv.id===ev.pointerId&&ptype(ev)==='mouse'){ CT.mv=null; for(const k of Object.keys(CT.pressed)) if(CT.pressed[k]===ev.pointerId) delete CT.pressed[k]; if(CT.dyn&&CT.dyn.id===ev.pointerId) throwDyn(); return; }
  if(ptype(ev)==='mouse'){ if(ev.button===2){ if(CT.dyn&&CT.dyn.src==='mouse') throwDyn(); } else { if(CT.mouse.down) releaseAim('mouse',ev.pointerId); CT.mouse.down=false; CT.mouse.id=null; for(const k of Object.keys(CT.pressed)) if(CT.pressed[k]===ev.pointerId) delete CT.pressed[k]; if(CT.dyn&&CT.dyn.src==='btn'&&CT.dyn.id===ev.pointerId) throwDyn(); } return; }
  ctUp(ev.pointerId);
}
cv.addEventListener('pointerup',pup); cv.addEventListener('pointercancel',pup);
cv.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault()); document.addEventListener('gesturechange',e=>e.preventDefault()); document.addEventListener('dblclick',e=>e.preventDefault());
document.addEventListener('touchmove',e=>{ if(!(e.target.closest&&(e.target.closest('.ov')||e.target.closest('#mini')))) e.preventDefault(); },{passive:false});
document.addEventListener('touchstart',e=>{ if(e.touches.length>1&&!(e.target.closest&&(e.target.closest('.ov')||e.target.closest('#mini')))) e.preventDefault(); },{passive:false});
let lastTE=0; document.addEventListener('touchend',e=>{ const n=Date.now(); if(n-lastTE<350&&!(e.target.closest&&(e.target.closest('.ov')||e.target.closest('#mini')))) e.preventDefault(); lastTE=n; },{passive:false});
window.addEventListener('keydown',e=>{ keys[e.key]=true;
  if(SC==='wild'&&typeof uiV5BKey==='function'&&uiV5BKey(e)) return;
  if(e.key===' '){ e.preventDefault(); if(inPlay()) actRoll(); else if(SC==='duel') duelShoot(); }
  if((e.key==='r'||e.key==='R')&&inPlay()&&!e.repeat) actReload();
  if((e.key==='f'||e.key==='F')&&inPlay()&&!e.repeat) actPunch();
  if((e.key==='i'||e.key==='I'||e.key==='b'||e.key==='B')&&SC==='wild'&&!e.repeat){ if(ov.classList.contains('show')&&$('gBag')) hideOv(); else gOpenBag(); }
  if((e.key==='m'||e.key==='M')&&SC==='wild'&&!e.repeat){ if(WMS.open) wmClose(); else if(inPlay()) wmOpen(); }
  if((e.key==='h'||e.key==='H')&&SC==='wild'&&WD&&!ov.classList.contains('show')&&!e.repeat) gWhistle();
  if((e.key==='c'||e.key==='C')&&!e.repeat&&!ov.classList.contains('show')) gQsCycle();
  if(['1','2','3'].includes(e.key)&&!e.repeat&&!ov.classList.contains('show')&&typeof gQsPick==='function') gQsPick(+e.key-1);
  if(SC==='wild'&&WD&&(WD.map==='town'||a3Hub())&&inPlay()&&!e.repeat&&['q','Q','e','E','Enter'].includes(e.key)){ if(a3Hub()){ if(e.key==='q'||e.key==='Q') a3QuestOv(); else a3TalkNear(); } else if(e.key==='q'||e.key==='Q') townQuestOv(); else { const i=townNear(); if(i>=0) townTalkOv(i); } }
  else if((e.key==='q'||e.key==='Q'||e.key==='e'||e.key==='E')&&inPlay()&&!CT.dyn&&!e.repeat) CT.dyn={id:'key',src:'key'};
  if(e.key==='Escape'||e.key==='p'||e.key==='P'){ const close=$('bClose')||$('toJ')||$('unOk')||$('cvOut')||$('lvOk')||$('cvSkip')||$('pwaClose'); if(e.key==='Escape'&&ov.classList.contains('show')&&close){ e.preventDefault(); close.click(); } else togglePause(); } if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) e.preventDefault(); });
window.addEventListener('keyup',e=>{ keys[e.key]=false; if((e.key==='q'||e.key==='Q'||e.key==='e'||e.key==='E')&&CT.dyn&&CT.dyn.id==='key') throwDyn(); });
window.addEventListener('blur',()=>{ for(const k of Object.keys(keys)) keys[k]=false; ctReset(); });
function pauseBoard(){
  const vs=SC==='vs';
  return '<div class="board paper" style="max-width:560px"><div class="plank wood">일시정지</div>'+(vs?'':synBoard())+
    (story3()?'<p class="mini" style="text-align:center;margin:4px 0">3버튼 조작: 왼쪽 끌기 = 이동 · 구르기 · 폭탄 · 총과 장전은 자동 (설정에서 고급 조작)</p>':ctlSets(true))+
    '<div class="set"><span>조준 보정</span>'+assistChips()+'</div>'+
    '<div class="row"><button class="big" id="resumeB" style="flex:1.4">계속하기</button><button class="big sm" id="quitB" style="flex:1">'+(vs?'기권하고 나가기':(jOn()?'포기하고 길 지도로':'포기하고 마을로'))+'</button></div></div>';
}
function togglePause(){
  if(SC==='wild'){ if(paused&&!wOvShown()){ paused=false; if($('pauseB')) $('pauseB').textContent='II'; return; } wPause(); return; }
  if(SC==='boss'){ if(TB&&!paused) tbPause(); else if(paused&&TB){ paused=false; if($('pauseB')) $('pauseB').textContent='II'; hideOv(); } return; }
  if(SC==='tm'&&TM){ tmPauseMenu(); return; }
  if(SC==='vs'&&VS&&VS.net){ netPauseMenu(); return; }
  const inB=SC==='battle'&&B&&!B.ended, inV=SC==='vs'&&VS&&(VS.phase==='fight'||VS.phase==='intro'); if(!inB&&!inV) return;
  paused=!paused; $('pauseB').textContent=paused?'▶':'II'; ctReset();
  if(paused){ const draw=()=>{ showOv(pauseBoard(),'center'); bindCtl(draw); bindAssist(draw); $('resumeB').onclick=togglePause;
      $('quitB').onclick=()=>{ paused=false; $('pauseB').textContent='II'; if(inV){ vsQuit(); } else if(R&&R.jSide){ paused=false; B=null; jCaveDone(false); } else { B.note='dead'; toResult(false); } }; }; draw(); }
  else hideOv();
}
function syncAudioBtns(){ $('fxB').className=save.lowfx?'off':''; $('fxB').title=save.lowfx?'효과 줄임 (눌러서 켜기)':'효과 켜짐 (눌러서 줄이기)'; $('musB').className=save.music?'':'off'; $('sndB').className=save.sound?'':'off'; if(musBus) musBus.gain.value=save.music?0.28:0; if(sfxBus) sfxBus.gain.value=save.sound?1:0; }
$('mini').addEventListener('pointerdown',ev=>{ ev.stopPropagation(); });
$('pauseB').addEventListener('click',()=>{ audioInit(); togglePause(); });
$('bagB').addEventListener('click',()=>{ audioInit(); if(!uiBagAvail()) return; sfx.click(); if(ov.classList.contains('show')&&$('gBag')){ hideOv(); uiBagTick(); return; } uiBagOpen(); });
$('fxB').addEventListener('click',()=>{ save.lowfx=!save.lowfx; persist(); syncAudioBtns(); const T0=save.lowfx?'효과 줄임 (가벼운 모드)':'효과 켜짐'; if(B) text(B.hero?B.hero.x:(VS?VS.p.x:0),(B.hero?B.hero.y:(VS?VS.p.y:0))-52,T0,'#fff',13,1.0); });
$('musB').addEventListener('click',()=>{ audioInit(); save.music=!save.music; persist(); syncAudioBtns(); });
$('sndB').addEventListener('click',()=>{ audioInit(); save.sound=!save.sound; persist(); syncAudioBtns(); });
function toggleFS(){ try{ const d=document.documentElement; if(!document.fullscreenElement&&d.requestFullscreen){ d.requestFullscreen().then(()=>{ try{ screen.orientation.lock('landscape').catch(()=>{}); }catch(e){} }).catch(()=>{}); } else if(document.exitFullscreen) document.exitFullscreen(); }catch(e){} }
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&!paused&&!(VS&&VS.net)&&SC!=='tm') togglePause();
  // v18-17: 다른 창에서 더 나중에 저장했으면 이 창은 낡은 거예요 → 다시 불러와서 이어요 (낡은 창이 저장해서 진행이 되돌아가는 일 막기)
  else if(!document.hidden&&!(VS&&VS.net)&&SC!=='tm'&&typeof revStale==='function'&&revStale()) location.reload(); });
// v18-17: 새 서비스 워커가 넘겨받으면 (새 판이 올라옴) 타이틀 화면일 때만 조용히 새로 열어요 · 게임 중에는 건드리지 않아요
if('serviceWorker' in navigator&&location.protocol!=='file:'){ const _had=!!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(!_had) return; window.__swNew=1; if(SC==='title') location.reload(); }); }

/* =================== 크기 / 루프 =================== */
let rotOn=false;
function layoutMini(){ const m=$('mini'); if(!m) return; const s=Math.max(0.2,scale||1), sz=Math.max(44,Math.ceil(44/s)); m.style.setProperty('--miniBtn',sz+'px'); }
function miniHudBottom(){ const m=$('mini'); if(!m||getComputedStyle(m).display==='none') return 50; const a=$('app').getBoundingClientRect(), r=m.getBoundingClientRect(); return Math.min(H-120,Math.ceil((r.bottom-a.top)/Math.max(0.2,scale||1))+8); }
function insets(){ const p=$('probe'); const cs=getComputedStyle(p); return {l:parseFloat(cs.paddingLeft)||0,r:parseFloat(cs.paddingRight)||0,t:parseFloat(cs.paddingTop)||0,b:parseFloat(cs.paddingBottom)||0}; }
function resize(){
  const vw=window.innerWidth, vh=window.innerHeight; if(!vw||!vh) return; const I=insets();
  const aw=Math.max(200,vw-I.l-I.r), ah=Math.max(120,vh-I.t-I.b);
  const asp=clamp(aw/ah,1.6,2.3), dw=Math.round(400*asp), s=Math.min(aw/dw,ah/400);
  const app=$('app'); app.style.width=dw+'px'; app.style.height='400px'; app.style.left=(I.l+aw/2)+'px'; app.style.top=(I.t+ah/2)+'px'; app.style.transform='translate(-50%,-50%) scale('+s+')';
  const oldW=W; W=dw; scale=s; dpr=Math.min(window.devicePixelRatio||1,2.5);
  cv.width=Math.round(dw*s*dpr); cv.height=Math.round(400*s*dpr);
  layoutMini(); hudDom();
  rotOn=COARSE&&vh>vw; $('rot').className=rotOn?'show':'';
  if(rotOn&&(SC==='battle'||SC==='vs')&&!paused) togglePause();
  if(B&&SC==='battle'&&oldW!==W){ buildArena(B.region,B.boss); buildBgArena(); B.hero.x=clamp(B.hero.x*W/oldW,16,W-16); }
  else if(B&&SC==='battle') buildBgArena();
  if(SC==='vs'&&VS) vsBuildBg();
  if(SC==='tm'&&TM&&AR) vsBuildBg();
  if(SC==='boss'&&TB&&oldW!==W) tbResize(oldW);
  if(rotOn&&SC==='boss'&&TB&&!paused) tbPause();
}
window.addEventListener('resize',resize); window.addEventListener('orientationchange',()=>setTimeout(resize,250));
let last=performance.now(), gT=0;
let _bagV=null;
function frame(now){
  const dt=Math.min(0.1,(now-last)/1000); last=now; gT+=dt;
  try{
    if(!paused&&!rotOn&&!window.__freeze){ let d=dt; while(d>0){ const s=Math.min(d,1/40); step(s); stepWild(s); tbStep(s); stepDuel(s); stepVS(s); stepTM(s); d-=s; } }
    if(NET.role) netFrame(dt);
    uiBagTick(); if(SC==='wild'&&$('mini').style.display!=='none') $('mini').style.display='none'; { const bv=uiBagAvail(); if(bv!==_bagV){ _bagV=bv; $('bagB').style.display=bv?'':'none'; miniHitPads(); } }
    if(TNET.role==='host'&&TM){ tmNetFrame(dt); tmHostPerfFrame(); }
    ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);
    if(SC==='battle'&&B){ drawBattle(); }
    else if(SC==='vs'&&VS) drawVS(gT);
    else if(SC==='tm'&&TM) drawTM(gT);
    else if(SC==='village') drawVillage(gT);
    else if(SC==='journey') drawJourney(gT);
    else if(SC==='wild') drawWild(gT);
    else if(SC==='boss'&&TB) tbDrawAll(gT);
    else if(SC==='map') drawMap(gT);
    else if(SC==='duel'&&D) drawDuel(gT);
    else if(SC==='shop'||SC==='camp'||SC==='cards'||SC==='result') drawMap2(gT);
    else drawTitle(gT);
  }catch(err){ console.error('loop error',err&&err.stack||err); }
  requestAnimationFrame(frame);
}
function drawMap2(t){ if(R&&SC!=='result'&&SC!=='vsres') drawMap(t); else drawTitle(t); }
function touchSim(type,id,x,y,pty){ const r=cv.getBoundingClientRect(); const ev=new PointerEvent(type,{pointerId:id,pointerType:pty||'touch',clientX:r.left+x*r.width/W,clientY:r.top+y*r.height/H,bubbles:true,cancelable:true,button:0,isPrimary:id===1}); cv.dispatchEvent(ev); }
/* 테스트용 훅 (플레이엔 영향 없음) */
window.__net={NET,netCreate,netJoin,netQuit,showNetMenu,netSend,netMirrorAR,mapHash,netLost,get VS(){return VS;},get AR(){return AR;},get B(){return B;},get SC(){return SC;},get CAM(){return CAM;},mP:(x,y)=>mP(x,y),mA:a=>mA(a),get NM(){return NM;}};
window.__cg={HE,ERA,ERA_IDS,ERA_ALL,isEra,eraFire,eraHold,exStep,exBoom,exFx,supStep,supStart,supPlanTM,supPickEra,supWeights,supMapKind,supScatter,supHits,eAddRock,tmFire,tmNewRound,slowMul,fullMag,get eFire(){return eraFire;},vsPunch,campPunch,actPunch,spawnDrop,stepDrops,equipSp,revertSp,wantSp,rollSp,maybeLoot,SPG,RAR,PUNCH,spGun,vsBeginRound,vsFire,vsSeen,navDir,navPath,bushAt,vsGenMap,vsBreak,vsDestroyAt,vsExplode,segFree,vsBuildBg,VMAPS,mapById,get CAM(){return CAM;},get SC(){return SC;},get paused(){return paused;},get R(){return R;},get B(){return B;},get D(){return D;},get V(){return V;},get M(){return M;},get AR(){return AR;},get VS(){return VS;},get W(){return W;},get CT(){return CT;},RIVALS,VG,step,stepDuel,stepVS,keys,save,persist,PERMS,CARDS,TAGS,STAGES,REGIONS,GUNS,doRoll,doDyn,startRun,nextBattle,openBuilding,duelShoot,toVillage,toMap,showVsSelect,showModes,showSettings,vsStart,vsDyn,vsRoll,vsReload,rlMode,fireMode,setRlMode,setFireMode,ctlIntent,visibleFoe,tickAutoReload,markShot,ctlSets,
  stepAlien,alienFire,alB,ufoPlan,stepUfo,ALIEN_IDS,isAlien,fireGun,swatDrone,alWell,alPuddle,alSwat,slowMul,visGun,ufoStart,HW,aiCrateTarget2,runEvent,showShop,showCamp,toCards,leaveEvent,pickCard,gunStats,maxHpNow,areaAt,connAt,navTo,tagN,syn,heroHigh,hurt:(d)=>hurtHero(d),setPaused:(v)=>{paused=v;},showTitle,toResult,touchSim,startReload,inPlay,ctDown,ctUp,ctMoveEv,throwDyn,resize,togglePause,setCT:(o)=>Object.assign(CT,o),tdraw:()=>{ ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0); if(SC==='battle'&&B) drawBattle(); else if(SC==='vs'&&VS) drawVS(gT); else if(SC==='tm'&&TM) drawTM(gT); else if(SC==='village') drawVillage(gT); else drawTitle(gT); }};
window.__tm={TNET,TEAMS,TM_MAPS,get TM(){return TM;},get AR(){return AR;},get SC(){return SC;},get CAM(){return CAM;},get B(){return B;},tmCreate,tmGoOnline,tmResize,tmSavedSz,tmBal,tmMapsFor,tmRange,tmSetAi,tmAi,tmRv,TM_AI,tmJoin,tmQuit,tmStartGame,tmPick,tmSel,tmReady,showTmMenu,showTmLobby,tmShowResult,mapHash,tmVisTeam,tmFArr,stepTM:(dt)=>stepTM(dt),tdraw:()=>{ ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0); if(SC==='tm'&&TM) drawTM(gT); else drawTitle(gT); }};
syncAudioBtns(); resize(); showTitle(); if(!netAutoJoin()) tmAutoJoin(); requestAnimationFrame(frame);
})();
</script>
</body>
</html>
