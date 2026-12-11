/* =================== v17-3: 보스전 시험 · 태엽 장군 (스타일 1: 보스 투기장 시안) ===================
   고정 카메라 · 위쪽은 그려 둔 배경(하늘·구름·나무·참호 벽·모래주머니) · 아래는 원근감 있는 흙 바닥
   패턴: 대포 연발 / 쿵쿵 충격파 / 복엽기 폭탄 · 50% 아래 2단계(빨라짐 + 증기 구멍)
   이야기 진행과 상관없는 시험 모드예요. 그림은 전부 코드로 그려요. */
let TB=null, TB_BG=null, TB_BGK='';
const TB_K={}; // v18-14: 보스 종류별 패턴 · 그림 (pa2.js 구미호가 같은 넓은 판을 써요)
function tbK(){ return TB&&TB_K[TB.kind]||null; }
const TB_FY=206, TB_HP=1500;
const TB_C={brass:'#d9a845',brassD:'#a8782c',brassL:'#f3d27a',grn:'#6b9a43',grnD:'#4f7832',grnL:'#94c464',steel:'#646a72',steelD:'#3f444b',ring:'#ffd84a'};
function tbPS(y){ return 0.8+0.3*clamp((y-210)/(H-215),0,1); }
/* v18-13: 넓은 보스 아레나 — 세상 계산 · 그리기 동안만 W/H 를 아레나 크기로 바꿔요 · 카메라가 주인공을 따라가요 */
function tbSwapIn(){ if(!TB||!TB.wide||TB._sw) return null; const s={W,H}; W=TB.wide.aw; H=TB.wide.ah; TB._sw=s; return s; }
function tbSwapOut(s){ if(!s) return; W=s.W; H=s.H; if(TB&&TB._sw===s) TB._sw=null; }
function tbWideDo(fn){ const s=tbSwapIn(); try{ return fn(); } finally{ tbSwapOut(s); } }
function tbCam(dt){ const D=TB; if(!D||!D.wide) return; const W=VW_B(), H=VH_B(); const h=D.h, b=D.b, A=D.wide, bw=b&&(b.hp>0||b.st==='down')?0.4:0, fx=h.x*(1-bw)+(b?b.x:h.x)*bw, fy=h.y*(1-bw)+(b?b.y-170:h.y)*bw, tx=clamp(clamp(fx-W/2,h.x-W*0.72,h.x-W*0.28),0,Math.max(0,A.aw-W)), ty=clamp(clamp(fy-H*0.52,h.y-H*0.64,h.y-H*0.34),0,Math.max(0,A.ah-H)); if(!D.cam){ D.cam={x:tx,y:ty}; return; } const k=Math.min(1,dt*6); D.cam.x+=(tx-D.cam.x)*k; D.cam.y+=(ty-D.cam.y)*k; D.cam.x=clamp(D.cam.x,0,Math.max(0,A.aw-W)); D.cam.y=clamp(D.cam.y,0,Math.max(0,A.ah-H)); }
function tbBK(y){ return tbPS(y)*1.18; } // 보스는 시안처럼 크게
function tbLay(){ const w=W, ky=(H-218)/182, Y=y=>Math.round(TB_FY+(y-TB_FY)*ky); // v18-13: 넓은 아레나면 바닥 높이에 맞춰 퍼져요 (H=400 이면 예전 그대로)
  const props=[{k:'crate',x:w*0.72,y:256,r:15},{k:'crate2',x:w*0.935,y:300,r:22},{k:'cactus',x:w*0.33,y:248,r:8},{k:'cactus',x:w*0.795,y:278,r:8},{k:'cactus',x:w*0.6,y:374,r:7,sm:1},{k:'rock',x:w*0.045,y:318,r:22},{k:'rock',x:w*0.9,y:236,r:15,sm:1},{k:'rock',x:w*0.43,y:388,r:13,sm:1}];
  const vents=[{x:w*0.27,y:296},{x:w*0.5,y:346},{x:w*0.73,y:322}];
  if(w>1300){ props.push({k:'cactus',x:w*0.17,y:362,r:8},{k:'rock',x:w*0.62,y:300,r:18},{k:'crate',x:w*0.22,y:244,r:15},{k:'cactus',x:w*0.88,y:372,r:8,sm:1},{k:'rock',x:w*0.08,y:236,r:15,sm:1},{k:'crate2',x:w*0.5,y:392,r:20});
    const sp=seeded(1813); for(let i=0;i<14;i++){ const k=['rock','cactus','crate','rock','cactus','crate2'][i%6]; props.push({k,x:w*(0.04+0.92*sp()),y:226+sp()*168,r:k==='rock'?12+sp()*8:(k==='cactus'?8:(k==='crate'?15:20)),sm:sp()<0.4?1:0}); }
    vents.push({x:w*0.13,y:336},{x:w*0.87,y:300},{x:w*0.38,y:380},{x:w*0.62,y:250}); }
  for(const p of props) p.y=Y(p.y); for(const v of vents) v.y=Y(v.y); return {props,vents}; }
function tbHeroNew(){ const mh=wMaxHp(); const h={x:W*0.2,y:330,dx:0,dy:0,face:1,aim:0,roll:0,rollMax:0.3,rdx:1,rvx:0,rvy:0,inv:0,hurt:0,step:0,recoil:0,blink:1,rollCd:0,dynCd:0,fireCd:0.3,mag:0,reload:0,hp:mh,maxHp:mh,dynR:1};
  h.mag=wGun().g.mag||6; h.look=gLook(); return h; }
function tbStart(o){ o=o||{};
  if(o.wide&&!o._in){ const aw=Math.round(Math.max(W*2.1,1500)), ah=660, s={W,H}; TB=null; W=aw; H=ah; try{ tbStart(Object.assign({},o,{_in:1})); } finally{ W=s.W; H=s.H; } TB.o=o; TB.wide={aw,ah}; TB.h.x=aw*0.3; TB.h.y=ah*0.66; TB.b.x=aw*0.52; TB.b.y=ah*0.56; TB.cam=null; TB_BG=null; tbCam(1); if(window.__tbLog) window.__tbLog.push(['wide',aw,ah]); return; }
  const kind=o.kind||'tb', hp0=o.hp||TB_HP, mx0=o.max||TB_HP;
  jInit(); if(typeof gInit==='function') gInit(); SC='boss'; B=null; R=null; VS=null; paused=false; ctReset(); hideOv(); setTip(''); CAM.x=CAM.y=0;
  $('mini').style.display='flex'; if(typeof hudDom==='function') hudDom(); if($('pauseB')) $('pauseB').textContent='II'; setMusic('boss');
  const L=tbLay();
  TB={kind,o,say:null,hs:0,hsCd:0,t:0,h:tbHeroNew(),b:{x:W*0.6,y:274,hp:hp0,max:mx0,ph:1,st:'intro',stT:2.2,pat:null,last:null,key:0,keyV:2.2,wp:0,mv:0,recL:0,recR:0,hit:0,lift:0,crouch:0,dt:0,boomT:0,aimL:Math.PI*0.92,aimR:0.15,seq:0},
    props:L.props,vents:L.vents.map(v=>({x:v.x,y:v.y,st:'hide',t:0})),ventCd:1.5,sh:[],dyn:[],marks:[],shells:[],bombs:[],waves:[],plane:null,fx:[],decal:[],smokeT:0,shake:0,banner:o.banner?Object.assign({},o.banner):kind==='bob'?{s:'보스전 · 빈털터리 밥의 바퀴 통메카',sub:'노란 원이 뜨면 굴러서 피해요',t:0}:{s:'보스전 시험 · 태엽 장군',sub:'시험 모드 · 이야기 진행과 상관없어요',t:0},over:null,overT:0,log:[],hits:0,force:null,time:0};
  if(kind==='bob') setMusic('boss');
  if(TB_K[kind]&&TB_K[kind].init) TB_K[kind].init(TB);
  if(window.__tbLog) window.__tbLog.push(['start',kind]);
}
function tbResize(oldW){ if(!TB) return; if(TB.wide){ TB_BG=null; tbCam(1); return; } const L=tbLay(), k=W/(oldW||W); TB.props=L.props; TB.vents.forEach((v,i)=>{ v.x=L.vents[i].x; v.y=L.vents[i].y; });
  TB.h.x=clamp(TB.h.x*k,22,W-22); TB.b.x=clamp(TB.b.x*k,W*0.28,W*0.72); TB_BG=null; }
function tbQuit(){ if(TB&&TB.o&&TB.o.onQuit){ const f=TB.o.onQuit; paused=false; ctReset(); hideOv(); return f(); } TB=null; paused=false; ctReset(); hideOv(); $('mini').style.display='none'; if($('pauseB')) $('pauseB').textContent='II'; setMusic('town'); showModes(); }
function tbLog(e){ TB.log.push(e); if(window.__tbLog) window.__tbLog.push(e); }
function tbMax(){ return lowfx()?70:220; }
function tbFx(f){ const L=TB.fx; if(L.length>=tbMax()) L.splice(0,L.length-tbMax()+1); L.push(f); }
function tbSmoke(x,y,n,o){ o=o||{}; if(lowfx()) n=Math.max(1,n>>1); for(let i=0;i<n;i++) tbFx({k:'smoke',x:x+rand(-8,8),y:y+rand(-5,5),vx:(o.vx||0)+rand(-22,22),vy:(o.vy==null?-30:o.vy)+rand(-14,8),t:-(o.delay||0),life:(o.life||1.1)+rand(0,0.5),r:(o.r||9)+rand(-2,4),grow:o.grow||16,col:o.col||'#f3ede2'}); }
function tbBoom(x,y,r,o){ o=o||{}; tbFx({k:'boom',x,y,t:0,r,seed:Math.random()*6.28}); const ns=r<20?0:(lowfx()?2:5);
  for(let i=0;i<ns;i++){ const a=rand(0,6.28), sp=rand(90,190); tbFx({k:'star',x,y:y-r*0.4,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*0.7-70,t:0,life:0.6+rand(0,0.25),rot:rand(0,6.28),s:rand(6,10)*Math.min(1.2,r/36),w:Math.random()<0.35}); }
  tbSmoke(x,y-r*0.3,r<20?1:4,{vy:-36,r:r*0.3,life:1.2,delay:r<20?0:0.22}); if(!o.air) TB.decal.push({x,y,r:r*0.9,t:0}); if(TB.decal.length>14) TB.decal.shift();
  TB.shake=Math.max(TB.shake,o.sh||5); if(thrW('tbb',0.06)) sfx.boom(); }
function tbHurt(n){ const h=TB.h; if(h.inv>0||h.roll>0||h.hp<=0||TB.over) return false; const gs=gStats();
  if(gs.blk>0&&Math.random()*100<gs.blk){ h.inv=0.35; tbFx({k:'txt',s:'막았다!',x:h.x,y:h.y-40,t:0,life:0.8}); return true; }
  h.hp-=n; h.inv=1.0; h.hurt=0.3; sfx.hurt(); hfHit(h); TB.shake=Math.max(TB.shake,6); tbLog(['hurt',h.hp]);
  if(h.hp<=0&&gs.u.guts&&!TB.guts){ TB.guts=true; h.hp=2; jToast('보안관 코트가 버텨 줬어요! (체력 2)'); return true; }
  if(h.hp<=0){ h.hp=0; TB.over='lose'; TB.overT=0; tbLog(['lose']); sfx.lose&&sfx.lose(); } return true; }
/* ---- 보스 몸 기하 (발 기준, s=원근 배율) ---- */
function tbBodyY(b){ return -84-b.lift*18+b.crouch*8+Math.sin(TB.t*3.2*(b.ph>1?1.5:1))*2.2; }
function tbCore(b){ const K=tbK(); if(K&&K.core) return K.core(b); const s=tbBK(b.y); return {x:b.x,y:b.y+tbBodyY(b)*s,r:50*s}; }
function tbShoulder(b,side){ const s=tbBK(b.y), by=tbBodyY(b); return {x:b.x+side*46*s,y:b.y+(by+4)*s}; }
function tbMuzzle(b,side){ const s=tbBK(b.y), sh=tbShoulder(b,side), a=side<0?b.aimL:b.aimR, rec=side<0?b.recL:b.recR, ex=sh.x+side*12*s, ey=sh.y+16*s, d=(46-rec*9)*s; return {x:ex+Math.cos(a)*d,y:ey+Math.sin(a)*d}; }
/* ---- 패턴 ---- */
function tbSpd(){ return TB.b.ph>1?1.38:1; }
function tbMark(o){ const m=Object.assign({t:0,done:false},o); TB.marks.push(m); return m; }
function tbPat(name){ const b=TB.b, h=TB.h, sp=tbSpd(); b.pat=name; b.last=name; b.seq++; tbLog(['pat',name,b.ph]);
  { const K=tbK(); if(K&&K.pat&&K.pat(name)) return; }
  if(name==='volley'){ const n=b.ph>1?5:3, tele=(b.ph>1?0.78:1.08); b.st='volley'; b.stT=tele+n*0.16+0.6;
    for(let k=0;k<n;k++){ let x=h.x, y=h.y; if(k>0){ const a=rand(0,6.28), r=rand(60,135); x+=Math.cos(a)*r; y+=Math.sin(a)*r*0.55; }
      x=clamp(x,30,W-30); y=clamp(y,TB_FY+26,H-16); tbMark({kind:'shell',x,y,r:34,d:tele+k*0.16,side:k%2?1:-1,fly:0.62}); } sfx.warn&&sfx.warn(); }
  else if(name==='stomp'){ const tele=b.ph>1?0.82:1.12; b.st='stomp'; b.stT=tele; b.tele=tele; b.stompN=b.ph>1?2:1; tbMark({kind:'stomp',x:b.x,y:b.y,r:128,d:tele}); sfx.warn&&sfx.warn(); }
  else if(name==='dust'){ const n=b.ph>1?6:4, c=tbCore(b); b.st='call'; b.stT=0.9; for(let k=0;k<n;k++){ const mx=clamp(h.x+(k===0?0:rand(-170,170)),28,W-28), my=clamp(h.y+(k===0?0:rand(-50,50)),TB_FY+26,H-16), td=0.55+k*0.16; tbMark({kind:'bomb',x:mx,y:my,r:30,d:td+0.55,drop:td}); }
    for(let k=0;k<4;k++) tbFx({k:'smoke',x:c.x+8,y:c.y-100,vx:rand(-30,30),vy:rand(-160,-110),t:0,life:0.9,r:9,grow:20,col:'#f4ead8'}); tbBobSay(b.ph>1?'먼지 통 한 번 더!':'먼지 통 하늘로 발사!',1.8); sfx.warn&&sfx.warn(); }
  else if(name==='plane'&&TB.plane){ return tbPat('volley'); }
  else if(name==='plane'){ const dir=h.x<W/2?1:-1, n=b.ph>1?6:4, vx=dir*(b.ph>1?320:260), x0=dir>0?-280:W+280, y=74, gap=b.ph>1?88:104;
    const P=TB.plane={x:x0,y,vx,dir,t:0,prop:0}; const span=(n-1)*gap, cx=clamp(h.x,Math.min(W/2,span/2+34),Math.max(W/2,W-span/2-34)), xs=[]; for(let k=0;k<n;k++) xs.push(clamp(cx+(k-(n-1)/2)*gap+rand(-14,14),28,W-28));
    for(const mx of xs){ const my=clamp(h.y+rand(-22,22),TB_FY+26,H-16); const td=(mx-x0)/vx; tbMark({kind:'bomb',x:mx,y:my,r:30,d:td+0.55,drop:td}); }
    b.st='call'; b.stT=0.7; sfx.warn&&sfx.warn(); }
}
function tbNext(){ const b=TB.b; if(TB.force){ const f=TB.force; TB.force=null; return f; } const K=tbK(), opts=(K&&K.opts?K.opts:TB.kind==='bob'?['volley','stomp','dust']:['volley','stomp','plane']).filter(p=>p!==b.last&&!(p==='plane'&&TB.plane)); return opts[Math.floor(Math.random()*opts.length)]||'volley'; }
function tbResolve(m){ const h=TB.h, b=TB.b; m.done=true;
  { const K=tbK(); if(K&&K.resolve&&K.resolve(m)) return; }
  if(m.kind==='shell'||m.kind==='bomb'){ tbBoom(m.x,m.y,m.kind==='bomb'?46:42); const dx=(h.x-m.x)/tbPS(m.y), dy=(h.y-m.y)/0.55; if(Math.hypot(dx,dy)<m.r+10) tbHurt(1); tbLog(['hit',m.kind]); }
  else if(m.kind==='stomp'){ tbWave(); }
  else if(m.kind==='vent'){ }
}
function tbWave(){ const b=TB.b; TB.waves.push({x:b.x,y:b.y+2,r:46,t:0,hit:false,spd:b.ph>1?360:300,max:340}); TB.shake=Math.max(TB.shake,10); sfx.boom(); tbSmoke(b.x-40,b.y,3,{vy:-20,r:10}); tbSmoke(b.x+40,b.y,3,{vy:-20,r:10}); tbLog(['stomp']); }
function tbHitBoss(dm,x,y,crit){ const b=TB.b; if(b.hp<=0||b.st==='intro') return; b.hp=Math.max(0,b.hp-dm); b.hit=0.06; TB.hits++; TB.shake=Math.max(TB.shake,2.5); sfx.hit();
  tbFx({k:'spark',x,y,t:0,life:0.22}); if(crit) tbFx({k:'txt',s:'치명타!',x,y:y-14,t:0,life:0.6});
  if(b.ph===1&&b.hp<=b.max*0.5&&b.hp>0) tbPhase2();
  if(b.hp<=0) tbDown(); }
function tbPhase2(){ const b=TB.b; b.ph=2; b.st='rage'; b.stT=1.5; b.keyV=5; TB.marks=TB.marks.filter(m=>m.kind!=='stomp'); const K=tbK(); TB.banner=K&&K.ph2?Object.assign({},K.ph2):TB.kind==='bob'?{s:'2단계! 통메카가 달아올랐어요',sub:'바닥 증기 구멍을 조심해요',t:0}:{s:'2단계! 태엽이 빨라졌어요',sub:'바닥 증기 구멍을 조심해요',t:0}; if(TB.kind==='bob') tbBobSay('훔친 게 아니라 빌린 거야! 진짜로!',2.6); if(K&&K.ph2Say) TB.say={s:K.ph2Say,t:0,d:2.6}; TB.shake=12; sfx.zone&&sfx.zone();
  for(const v of TB.vents){ v.st='off'; v.t=0; tbSmoke(v.x,v.y,3,{vy:-50,r:8}); } TB.ventCd=1.6; tbLog(['phase2']); }
function tbDown(){ const b=TB.b; if(b.st==='down') return; b.st='down'; b.stT=2.1; b.boomT=0; TB.marks=[]; TB.shells=[]; TB.bombs=[]; TB.waves=[]; for(const v of TB.vents) if(v.st!=='hide'){ v.st='off'; v.t=0; } tbLog(['down']); sfx.boom(); }
function tbWin(){ if(TB.o&&TB.o.onWin){ tbLog(['win',0,0]); sfx.win(); const f=TB.o.onWin; showOv('<div class="board paper" id="tbWin" style="max-width:480px"><div class="plank wood">'+(TB.o.winT||'빈털터리 밥을 잡았어요!')+'</div><div class="boardIn"><p style="text-align:center;margin:4px 0">'+(TB.o.winSub||'통메카 바퀴가 멈췄어요')+' · 걸린 시간 '+Math.round(TB.time)+'초</p><button class="big" id="bClose">'+(TB.o.winBtn||'황야로 · 이야기 계속')+'</button></div></div>','center'); $('bClose').onclick=()=>{ sfx.click(); hideOv(); f(); }; return; }
  const n=(save.tbBoss&&save.tbBoss.n)|0, first=!n, coin=first?80:20, xp=first?20:5, tm=Math.round(TB.time);
  save.tbBoss={n:n+1,best:Math.min((save.tbBoss&&save.tbBoss.best)||9999,tm)}; save.bank+=coin; let lv=null; if(typeof jXp==='function'&&jOn()) lv=jXp(xp,'tbBoss'); persist(); sfx.win(); tbLog(['win',coin,xp]);
  TB.reward={coin,xp,first,tm};
  showOv('<div class="board paper" id="tbWin" style="max-width:520px"><div class="plank wood">태엽 장군을 멈췄어요!</div><div class="boardIn">'+
    '<p style="text-align:center;margin:4px 0;font-size:15px"><b>보상</b> · 금고 +$'+coin+' · 경험치 +'+xp+(first?' <span class="mini">(첫 승리 보너스)</span>':'')+'</p>'+
    '<p class="mini" style="text-align:center;margin:2px 0">걸린 시간 '+tm+'초 · 최고 '+save.tbBoss.best+'초 · 남은 체력 '+TB.h.hp+'/'+TB.h.maxHp+'</p>'+
    '<p class="mini" style="text-align:center;margin:2px 0;opacity:.8">보스전 시험 모드예요 · 이야기 진행에는 영향이 없어요</p>'+
    '<div class="row"><button class="big" id="tbAgain" style="flex:1;margin:0">다시 도전</button><button class="big sm" id="bClose" style="flex:1;margin:0">나가기 ✕</button></div></div></div>','center');
  $('tbAgain').onclick=()=>{ sfx.click(); tbStart(); }; $('bClose').onclick=()=>{ sfx.click(); tbQuit(); };
}
function tbLoseOv(){ tbLog(['loseOv']); if(TB.o&&TB.o.onLose){ const o=TB.o, hp=Math.max(1,Math.round(TB.b.hp));
    showOv('<div class="board paper" id="tbLose" style="max-width:500px"><div class="plank wood">판초가 쓰러졌어요</div><div class="boardIn"><p style="text-align:center;margin:4px 0">'+(o.loseTxt||'밥 통메카 체력 {p}% 남음 · 깎은 체력은 그대로예요 · 노란 원이 뜨면 굴러요!').replace('{p}',Math.ceil(TB.b.hp/TB.b.max*100))+'</p><div class="row"><button class="big" id="tbAgain" style="flex:1;margin:0">다시 도전</button><button class="big sm" id="bClose" style="flex:1;margin:0">'+(o.loseBtn||'황야로')+'</button></div></div></div>','center');
    $('tbAgain').onclick=()=>{ sfx.click(); tbStart(Object.assign({},o,{hp})); }; $('bClose').onclick=()=>{ sfx.click(); hideOv(); o.onLose(); }; return; }
  showOv('<div class="board paper" id="tbLose" style="max-width:500px"><div class="plank wood">판초가 쓰러졌어요</div><div class="boardIn">'+
    '<p style="text-align:center;margin:4px 0">태엽 장군 체력 '+Math.ceil(TB.b.hp/TB.b.max*100)+'% 남음 · 노란 표시가 뜨면 굴러서 피해요!</p>'+
    '<div class="row"><button class="big" id="tbAgain" style="flex:1;margin:0">다시 도전</button><button class="big sm" id="bClose" style="flex:1;margin:0">나가기 ✕</button></div></div></div>','center');
  $('tbAgain').onclick=()=>{ sfx.click(); tbStart(); }; $('bClose').onclick=()=>{ sfx.click(); tbQuit(); };
}
function tbPause(){ if(!TB||TB.over||ov.classList.contains('show')) return; paused=true; ctReset(); if($('pauseB')) $('pauseB').textContent='▶';
  const res=()=>{ paused=false; if($('pauseB')) $('pauseB').textContent='II'; hideOv(); };
  showOv('<div class="board paper" id="tbPauseB" style="max-width:520px"><div class="plank wood">잠깐 · '+(TB.o&&TB.o.pauseN||(TB.kind==='bob'?'빈털터리 밥':'보스전 시험'))+'</div><div class="boardIn">'+
    '<p class="mini" style="text-align:center;margin:2px 0">왼쪽 아래를 끌어 이동 · 총은 자동 · 구르기는 무적 · 노란 표시 = 곧 공격 · PC: WASD · Space · Q · C 총 바꾸기</p>'+
    '<div class="row"><button class="big sm" id="tbRetry" style="flex:1;margin:0">처음부터</button><button class="big sm" id="tbOut" style="flex:1;margin:0">나가기</button></div></div><button class="big" id="bClose">계속하기 ✕</button></div>','center');
  $('bClose').onclick=()=>{ sfx.click(); res(); }; $('tbRetry').onclick=()=>{ sfx.click(); tbStart(TB.o&&TB.o.kind?Object.assign({},TB.o,{hp:TB.b.hp}):undefined); }; $('tbOut').onclick=()=>{ sfx.click(); tbQuit(); };
}
/* ---- 진행 ---- */
function tbStep(dt){
  if(TB&&TB.wide&&!TB._sw){ const s=tbSwapIn(); try{ tbStep(dt); } finally{ tbSwapOut(s); } tbCam(dt); return; }
  if(SC!=='boss'||!TB) return; const D=TB, h=D.h, b=D.b; D.t+=dt;
  if(typeof gQsTick==='function') gQsTick(dt);
  if(D.banner){ D.banner.t+=dt; if(D.banner.t>2.6) D.banner=null; }
  D.shake=Math.max(0,D.shake-dt*30); hfStep(D.h,dt); if(D.say) D.say.t+=dt;
  for(const d of D.decal) d.t+=dt; D.decal=D.decal.filter(d=>d.t<5);
  for(const f of D.fx){ f.t+=dt; if(f.t<0) continue; if(f.vx!=null){ f.x+=f.vx*dt; f.y+=f.vy*dt; if(f.k==='star') f.vy+=260*dt; if(f.k==='smoke'){ f.vx*=0.97; f.vy*=0.97; } } }
  D.fx=D.fx.filter(f=>f.t<(f.life||0.5));
  // 굴뚝 연기 · 증기
  b.key+=dt*b.keyV*(b.st==='down'?Math.max(0,1-b.boomT/1.6):1); D.smokeT-=dt;
  const K0=tbK(); if(D.smokeT<=0&&b.st!=='down'&&!(K0&&K0.noSmoke)){ D.smokeT=(lowfx()?0.34:0.17)/(b.ph>1?1.4:1); const s=tbBK(b.y), by=tbBodyY(b); tbFx({k:'smoke',x:b.x+8*s+rand(-3,3),y:b.y+(by-112)*s,vx:rand(10,30),vy:rand(-62,-44),t:0,life:2.2,r:10*s,grow:30,col:'#fbf8f0',soft:1}); }
  if(b.ph>1&&b.st!=='down'&&!(K0&&K0.noSmoke)&&Math.random()<dt*(lowfx()?1.2:3)){ const sd=Math.random()<0.5?-1:1, p=tbShoulder(b,sd); tbFx({k:'smoke',x:p.x,y:p.y,vx:sd*rand(30,60),vy:rand(-40,-20),t:0,life:0.6,r:5,grow:14,col:'#ffffff'}); }
  b.hit=Math.max(0,b.hit-dt); b.recL=Math.max(0,b.recL-dt*4); b.recR=Math.max(0,b.recR-dt*4);
  if(D.over){ D.overT+=dt; tbStepAir(dt,true);
    if(D.over==='lose'&&D.overT>1.1&&!D.ovShown){ D.ovShown=true; tbLoseOv(); }
    if(D.over==='win'&&!D.ovShown&&D.overT>0.4){ D.ovShown=true; tbWin(); }
    return; }
  if(ov.classList.contains('show')) return;
  D.time+=dt;
  // 주인공
  const m=ctMove(), gs=gStats(); h.dx=m.x; h.dy=m.y; h.rollCd=Math.max(0,h.rollCd-dt); h.dynCd=Math.max(0,h.dynCd-dt); h.inv=Math.max(0,h.inv-dt); h.hurt=Math.max(0,h.hurt-dt); h.recoil=Math.max(0,h.recoil-dt*6);
  const ps=tbPS(h.y);
  if(h.roll>0){ h.roll-=dt; h.x+=h.rvx*430*(1+gs.rds/100)*dt*ps; h.y+=h.rvy*430*(1+gs.rds/100)*dt*ps*0.8; }
  else if(m.x||m.y){ h.x+=m.x*180*(1+gs.mv/100)*dt*ps; h.y+=m.y*150*(1+gs.mv/100)*dt*ps; h.step+=dt*14; if(Math.abs(m.x)>0.2) h.face=m.x>0?1:-1; }
  tbPushHero();
  // 사격 (자동 · 보스를 조준)
  const G=wGun().g; h.fireCd-=dt; if(h.reload>0) h.reload-=dt; h.mag=G.mag||6; // v18-11: 한 발씩 · 장전 없음
  const c=tbCore(b), canHit=b.hp>0&&b.st!=='intro'&&b.st!=='down';
  if(canHit){ h.face=c.x>=h.x?1:-1; h.aim=Math.atan2(c.y-(h.y-6),c.x-h.x); }
  if(canHit&&h.roll<=0&&h.reload<=0&&h.fireCd<=0){ h.fireCd=1/wAutoRate(G); tbFire(h,c.x+rand(-8,8),c.y+rand(-10,10),G); }
  for(const s of D.sh){ s.x+=s.vx*dt; s.y+=s.vy*dt; s.life-=dt; if(s.life<=0) continue; const cc=tbCore(b); if(b.hp>0&&Math.hypot(s.x-cc.x,(s.y-cc.y)*1.05)<cc.r+4){ tbHitBoss(s.dmg,s.x,s.y,s.crit); s.life=0; } }
  D.sh=D.sh.filter(s=>s.life>0&&s.x>-20&&s.x<W+20&&s.y>-20&&s.y<H+20);
  for(const q of D.dyn){ q.t+=dt; if(q.t>=q.d&&!q.done){ q.done=true; tbBoom(q.x,q.y,40,{sh:7}); const cc=tbCore(b); if(Math.hypot(q.x-b.x,(q.y-b.y)*1.4)<95*tbBK(b.y)) tbHitBoss((60+jLv()*3)*(1+gs.bdm/100),cc.x,cc.y+20,false); tbLog(['dyn']); } }
  D.dyn=D.dyn.filter(q=>!q.done);
  // 보스
  tbStepBoss(dt);
  tbStepAir(dt,false);
  // 증기 구멍 (2단계)
  if(b.ph>1&&b.st!=='down'){ D.ventCd-=dt*tbSpd();
    if(D.ventCd<=0){ D.ventCd=2.5; const L=D.vents.filter(v=>v.st==='off'); if(L.length){ L.sort((p,q)=>Math.hypot(p.x-h.x,p.y-h.y)-Math.hypot(q.x-h.x,q.y-h.y)); const pick=[L[0]]; if(L.length>1&&Math.random()<0.6) pick.push(L[1+Math.floor(Math.random()*(L.length-1))]); for(const v of pick){ v.st='tele'; v.t=0; } tbLog(['vent']); } } }
  for(const v of D.vents){ if(v.st==='hide') continue; v.t+=dt;
    if(v.st==='tele'&&v.t>=0.85){ v.st='blow'; v.t=0; sfx.dry&&sfx.dry(); }
    else if(v.st==='blow'){ if(Math.random()<dt*(lowfx()?10:24)) tbFx({k:'smoke',x:v.x+rand(-8,8),y:v.y-4,vx:rand(-12,12),vy:rand(-190,-130),t:0,life:0.7,r:9,grow:22,col:'#ffffff'});
      if(Math.hypot((h.x-v.x)/tbPS(v.y),(h.y-v.y)/0.55)<34) tbHurt(1); if(v.t>=0.95){ v.st='off'; v.t=0; } } }
}
function tbFire(h,tx,ty,g){ const a=Math.atan2(ty-(h.y-6),tx-h.x), spd=Math.min(g.spd||540,820), gs=gStats(), crit=Math.random()*100<gs.crit, dmg=(g.dmg||10)*(1+0.03*(jLv()-1))*(crit?2:1);
  { const aa=a+rand(-1,1)*0.02, bs=Math.max(spd,700); TB.sh.push({x:h.x+Math.cos(aa)*18,y:h.y-6+Math.sin(aa)*18,vx:Math.cos(aa)*bs,vy:Math.sin(aa)*bs,life:1.4,dmg:wBeamDmg(Object.assign({},g,{dmg})),crit,bm:1}); TB.shots=(TB.shots|0)+1; }
  h.recoil=1; if(thrW('tbs',0.05)){ sfx.shot(); sfx.zap(); } }
function tbPushHero(){ const h=TB.h, b=TB.b;
  for(const p of TB.props){ const dx=h.x-p.x, dy=(h.y-p.y)/0.6, d=Math.hypot(dx,dy), r=p.r*tbPS(p.y)+10; if(d<r&&d>0.01){ h.x=p.x+dx/d*r; h.y=p.y+dy/d*r*0.6; } }
  if(b.hp>0||b.st==='down'){ const s=tbBK(b.y), dx=h.x-b.x, dy=(h.y-b.y)/0.4, d=Math.hypot(dx,dy), r=62*s; if(d<r){ const k=d>0.01?1:0; h.x=b.x+(k?dx/d:-1)*r; h.y=b.y+(k?dy/d:0)*r*0.4; } }
  h.x=clamp(h.x,22,W-22); h.y=clamp(h.y,TB_FY+20,H-12); }
function tbStepBoss(dt){ const D=TB, b=D.b, h=D.h, sp=tbSpd();
  b.stT-=dt*(b.st==='down'||b.st==='intro'?1:sp);
  // 대포 조준 (장식 · 표시 쪽으로)
  const want=(side)=>{ const tgt=D.marks.find(m=>!m.done&&m.kind==='shell'&&m.side===side)||h; const sh=tbShoulder(b,side); let a=Math.atan2(tgt.y-sh.y,tgt.x-sh.x); if(side<0){ if(a<0) a+=6.283; a=clamp(a,Math.PI*0.55,Math.PI*1.12); } else a=clamp(a,-0.12,0.95); return a; };
  b.aimL+=angDiff(want(-1),b.aimL)*Math.min(1,dt*6); b.aimR+=angDiff(want(1),b.aimR)*Math.min(1,dt*6);
  b.lift=Math.max(0,b.lift-dt*5); b.crouch=Math.max(0,b.crouch-dt*4); b.mv=0;
  if(b.st==='intro'){ if(b.stT<=0){ b.st='idle'; b.stT=0.8; } return; }
  if(b.st==='down'){ b.boomT+=dt; D.bt=(D.bt||0)-dt; if(D.bt<=0&&b.boomT<1.7){ D.bt=lowfx()?0.34:0.2; const c=tbCore(b); tbBoom(c.x+rand(-55,55),c.y+rand(-50,40),rand(22,34),{air:1,sh:6}); }
    if(b.stT<=0){ D.over='win'; D.overT=0; tbBoom(b.x,b.y-60,58,{air:1,sh:14}); } return; }
  if(b.st==='rage'){ b.crouch=Math.max(b.crouch,0.6); if(Math.random()<dt*8) tbSmoke(b.x+rand(-50,50),b.y-rand(20,110),1,{vy:-60,r:7,col:'#ffffff',life:0.7}); if(b.stT<=0){ b.st='idle'; b.stT=0.6; } return; }
  { const K=tbK(); if(K&&K.step&&K.step(dt,b,h,sp)) return; }
  if(b.st==='idle'||b.st==='call'){ const wd=!!D.wide, tx=wd?clamp(h.x,W*0.15,W*0.85):clamp(h.x,W*0.3,W*0.7), dx=tx-b.x; if(wd){ const ty=clamp(h.y-120,TB_FY+130,H-190), dy=ty-b.y; if(Math.abs(dy)>10) b.y+=Math.sign(dy)*40*sp*dt; } if(Math.abs(dx)>14){ const v=Math.sign(dx)*(wd&&Math.abs(dx)>260?90:30)*sp*dt; b.x+=v; b.wp+=dt*7*sp; b.mv=1; }
    if(b.st==='call'&&b.stT<=0){ b.st='idle'; b.stT=(b.ph>1?0.7:1.1); }
    else if(b.st==='idle'&&b.stT<=0) tbPat(tbNext()); return; }
  if(b.st==='volley'){ if(b.stT<=0){ b.st='idle'; b.stT=b.ph>1?0.9:1.4; } return; }
  if(b.st==='stomp'){ const p=1-b.stT/b.tele; if(p<0.45) b.crouch=Math.max(b.crouch,p/0.45); else b.lift=Math.max(b.lift,Math.sin(clamp((p-0.45)/0.55,0,1)*Math.PI*0.5));
    for(const mk of D.marks) if(mk.kind==='stomp'&&!mk.done){ mk.x=b.x; mk.y=b.y; }
    if(b.stT<=0){ b.lift=0; b.stompN--; if(b.stompN>0){ b.stT=0.45; b.tele=0.45; tbMark({kind:'stomp',x:b.x,y:b.y,r:128,d:0.45}); } else { b.st='idle'; b.stT=b.ph>1?0.8:1.3; } } return; }
}
function tbStepAir(dt,frozen){ const D=TB, b=D.b, h=D.h, sp=frozen?1:tbSpd();
  if(D.plane){ const P=D.plane; P.t+=dt; P.x+=P.vx*dt; P.prop+=dt*40; if(!frozen&&Math.random()<dt*6) tbFx({k:'smoke',x:P.x-P.dir*40,y:P.y+4,vx:-P.dir*20,vy:-8,t:0,life:0.7,r:4,grow:8,col:'#f2ece0'}); if((P.dir>0&&P.x>W+320)||(P.dir<0&&P.x<-320)) D.plane=null; }
  if(frozen) return;
  for(const m of D.marks){ if(m.done) continue; m.t+=dt*(m.kind==='bomb'?1:sp);
    if(m.kind==='shell'&&!m.fired&&m.t>=m.d-m.fly){ m.fired=true; const mz=tbMuzzle(b,m.side); if(m.side<0) b.recL=1; else b.recR=1; D.shells.push({x0:mz.x,y0:mz.y,x1:m.x,y1:m.y,t:0,d:m.fly,m}); tbBoom(mz.x,mz.y,12,{air:1,sh:2}); sfx.eshot&&sfx.eshot(); }
    if(m.kind==='bomb'&&!m.fired&&m.t>=m.drop){ m.fired=true; const P=D.plane; D.bombs.push({x:m.x,y0:P?P.y+16:70,y1:m.y,t:0,d:0.55,m}); }
    if(m.t>=m.d) tbResolve(m); }
  D.marks=D.marks.filter(m=>!m.done);
  for(const s of D.shells) s.t+=dt*sp; D.shells=D.shells.filter(s=>s.t<s.d);
  for(const q of D.bombs) q.t+=dt; D.bombs=D.bombs.filter(q=>q.t<q.d);
  for(const w of D.waves){ w.t+=dt; w.r+=w.spd*dt; const s=tbPS(h.y), d=Math.hypot(h.x-w.x,(h.y-w.y)/0.42); if(!w.hit&&Math.abs(d-w.r)<18*s){ if(tbHurt(1)) w.hit=true; } if(!lowfx()&&Math.random()<dt*10){ const a=rand(0,6.28); tbFx({k:'smoke',x:w.x+Math.cos(a)*w.r,y:w.y+Math.sin(a)*w.r*0.42,vx:0,vy:-16,t:0,life:0.5,r:6,grow:10,col:'#ead2a6'}); } }
  D.waves=D.waves.filter(w=>w.r<w.max);
}
/* ---- 배경 (한 번만 그려 두기) ---- */
function tbBuildBg(){ const k=W+'x'+scale+'x'+dpr+'x'+(TB&&TB.kind||'tb'); if(TB_BG&&TB_BGK===k) return TB_BG; TB_BGK=k; const rs=Math.min(TB&&TB.wide?1.5:2.5,scale*dpr), [c,x]=mkCanvas(W,H,rs);
  withCtx(x,()=>{ const sp=seeded(77); { const K=tbK(); if(K&&K.bg){ K.bg(sp); return; } } if(TB&&TB.kind==='bob'){ tbBgBob(sp); return; }
    // 하늘
    let g=ctx.createLinearGradient(0,0,0,150); g.addColorStop(0,'#f6cf8c'); g.addColorStop(0.6,'#f8dfa6'); g.addColorStop(1,'#f6e7bf'); ctx.fillStyle=g; ctx.fillRect(0,0,W,170);
    const sun=ctx.createRadialGradient(W*0.62,40,10,W*0.62,40,260); sun.addColorStop(0,'rgba(255,250,220,.75)'); sun.addColorStop(1,'rgba(255,250,220,0)'); ctx.fillStyle=sun; ctx.fillRect(0,0,W,170);
    const cloud=(cx,cy,s)=>{ ctx.save(); ctx.globalAlpha=0.85; ctx.beginPath(); for(const [dx,dy,r] of [[-30,4,16],[-12,-6,20],[10,-9,22],[30,0,17],[44,6,12],[-44,8,11]]) { ctx.moveTo(cx+(dx+r)*s,cy+dy*s); ctx.arc(cx+dx*s,cy+dy*s,r*s,0,6.28); } ctx.globalAlpha=0.4; ctx.strokeStyle='#d9b98a'; ctx.lineWidth=4; ctx.stroke(); ctx.globalAlpha=0.9; ctx.fillStyle='#fffaf0'; ctx.fill(); ctx.restore(); ctx.fillStyle='rgba(255,250,240,.9)'; rr(cx-52*s,cy+6*s,104*s,10*s,5*s); ctx.fill(); };
    cloud(W*0.18,62,0.9); cloud(W*0.5,44,0.7); cloud(W*0.84,70,1.0); cloud(W*0.36,92,0.55);
    // 먼 언덕
    ctx.beginPath(); ctx.moveTo(0,150); for(let xx=0;xx<=W+20;xx+=40) ctx.quadraticCurveTo(xx+20,128+sp()*14,xx+40,140+sp()*8); ctx.lineTo(W,170); ctx.lineTo(0,170); ctx.closePath(); ctx.fillStyle='#c9c48e'; ctx.fill();
    // 나무 줄 (둥근 나무 + 키 큰 나무)
    const tree=(tx,ty,s,tall)=>{ ctx.fillStyle='#7a5636'; rr(tx-3*s,ty-4*s,6*s,16*s,2*s); ctx.fill(); ctx.lineWidth=2.2; ctx.strokeStyle='#5b5a3a';
      if(tall){ ctx.beginPath(); ctx.ellipse(tx,ty-26*s,11*s,30*s,0,0,6.28); ctx.fillStyle='#6e9447'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(tx+3*s,ty-22*s,6*s,22*s,0,0,6.28); ctx.fillStyle='#5c8139'; ctx.fill(); ctx.beginPath(); ctx.ellipse(tx-4*s,ty-38*s,4*s,9*s,0,0,6.28); ctx.fillStyle='#8db35c'; ctx.fill(); }
      else { ctx.beginPath(); for(const [dx,dy,r] of [[-12,-12,12],[0,-20,15],[13,-12,12],[0,-8,13]]){ ctx.moveTo(tx+(dx+r)*s,ty+dy*s); ctx.arc(tx+dx*s,ty+dy*s,r*s,0,6.28); } ctx.lineWidth=4.4; ctx.stroke(); ctx.fillStyle='#7aa24f'; ctx.fill(); ctx.lineWidth=2.2;
        ctx.beginPath(); ctx.arc(tx+6*s,ty-8*s,9*s,0,6.28); ctx.fillStyle='#668d41'; ctx.fill(); ctx.beginPath(); ctx.arc(tx-5*s,ty-24*s,6*s,0,6.28); ctx.fillStyle='#98c067'; ctx.fill(); } };
    for(let xx=-10;xx<W+30;xx+=34+sp()*22){ const tall=sp()<0.3; tree(xx,146+sp()*6,0.75+sp()*0.35,tall); }
    // 참호 벽 (층이 진 흙 벽)
    const top=(xx)=>150+Math.sin(xx*0.021)*3+Math.sin(xx*0.067)*2, bot=(xx)=>TB_FY+4+Math.sin(xx*0.05)*3;
    ctx.beginPath(); ctx.moveTo(0,top(0)); for(let xx=0;xx<=W;xx+=8) ctx.lineTo(xx,top(xx)); for(let xx=W;xx>=0;xx-=8) ctx.lineTo(xx,bot(xx)); ctx.closePath();
    g=ctx.createLinearGradient(0,148,0,TB_FY+6); g.addColorStop(0,'#c48a55'); g.addColorStop(0.5,'#a86f42'); g.addColorStop(1,'#8a5734'); ctx.fillStyle=g; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle=INK; ctx.stroke();
    ctx.save(); ctx.clip();
    for(let i=0;i<4;i++){ const yy=162+i*11; ctx.beginPath(); ctx.moveTo(0,yy); for(let xx=0;xx<=W;xx+=24) ctx.lineTo(xx,yy+Math.sin(xx*0.04+i)*2.4+(sp()-0.5)*2); ctx.lineWidth=2; ctx.strokeStyle=i%2?'rgba(110,62,32,.45)':'rgba(230,180,120,.35)'; ctx.stroke(); }
    for(let xx=10;xx<W;xx+=26+sp()*30){ ctx.beginPath(); ctx.moveTo(xx,top(xx)+6); ctx.lineTo(xx+(sp()-0.5)*8,top(xx)+18+sp()*16); ctx.lineTo(xx+(sp()-0.5)*10,bot(xx)-4); ctx.lineWidth=1.8; ctx.strokeStyle='rgba(80,45,25,.5)'; ctx.stroke(); }
    for(let xx=0;xx<W;xx+=18+sp()*20){ ctx.beginPath(); ctx.ellipse(xx,bot(xx)-6-sp()*12,6+sp()*6,4,0,0,6.28); ctx.fillStyle='rgba(205,150,96,.55)'; ctx.fill(); }
    ctx.fillStyle='rgba(60,30,15,.22)'; ctx.fillRect(0,TB_FY-10,W,16); ctx.restore();
    // 모래주머니 (벽 위)
    const bag=(bx,by,w,h)=>{ rr(bx-w/2,by-h/2,w,h,h/2); const gg=ctx.createLinearGradient(0,by-h/2,0,by+h/2); gg.addColorStop(0,'#ead2a0'); gg.addColorStop(1,'#c9a56c'); ctx.fillStyle=gg; ctx.fill(); ctx.lineWidth=2.2; ctx.strokeStyle=INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx-w*0.2,by-h*0.3); ctx.lineTo(bx-w*0.2,by+h*0.3); ctx.strokeStyle='rgba(120,85,45,.5)'; ctx.lineWidth=1.4; ctx.stroke(); };
    for(let xx=4;xx<W+20;xx+=27){ const t0=top(xx); if(sp()<0.12) continue; bag(xx,t0-4,30,11); if(sp()<0.55) bag(xx+13,t0-13,28,10); }
    // 흙 바닥
    g=ctx.createLinearGradient(0,TB_FY,0,H); g.addColorStop(0,'#c39058'); g.addColorStop(0.35,'#bd8a55'); g.addColorStop(1,'#a87446'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(0,TB_FY+6); for(let xx=0;xx<=W;xx+=8) ctx.lineTo(xx,bot(xx)); ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle='rgba(60,30,15,.16)'; ctx.fillRect(0,TB_FY,W,10);
    for(let i=0;i<46;i++){ const xx=sp()*W, yy=TB_FY+14+sp()*(H-TB_FY-14), s=tbPS(yy); ctx.beginPath(); ctx.ellipse(xx,yy,(18+sp()*40)*s,(5+sp()*9)*s,0,0,6.28); ctx.fillStyle=sp()<0.5?'rgba(230,190,130,.28)':'rgba(140,90,50,.18)'; ctx.fill(); }
    for(let i=0;i<110;i++){ const xx=sp()*W, yy=TB_FY+12+sp()*(H-TB_FY-12), s=tbPS(yy); ctx.beginPath(); ctx.ellipse(xx,yy,(1.6+sp()*2.4)*s,(1+sp()*1.4)*s,0,0,6.28); ctx.fillStyle=sp()<0.5?'#9c6c42':'#e2bd86'; ctx.fill(); }
    // 포탄 구덩이
    const crater=(cx,cy,r)=>{ const s=tbPS(cy); r*=s; ctx.beginPath(); ctx.ellipse(cx,cy,r*1.25,r*0.5,0,0,6.28); ctx.fillStyle='#d4a874'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx,cy+r*0.04,r*0.9,r*0.32,0,0,6.28); ctx.fillStyle='#6e4429'; ctx.fill(); ctx.lineWidth=2; ctx.stroke(); ctx.beginPath(); ctx.ellipse(cx+r*0.08,cy+r*0.1,r*0.62,r*0.18,0,0,6.28); ctx.fillStyle='#4e2f1e'; ctx.fill();
      for(let k=0;k<7;k++){ const a=k/7*6.28+0.3; ctx.beginPath(); ctx.ellipse(cx+Math.cos(a)*r*1.18,cy+Math.sin(a)*r*0.48,r*0.18,r*0.09,0,0,6.28); ctx.fillStyle='#bf8f5a'; ctx.fill(); ctx.lineWidth=1.4; ctx.stroke(); } };
    crater(W*0.12,262,30); crater(W*0.36,372,34); crater(W*0.85,348,28); crater(W*0.57,236,20); crater(W*0.97,384,22);
    // 탄피 (장식)
    const casing=(cx,cy,a)=>{ ctx.save(); ctx.translate(cx,cy); ctx.rotate(a); rr(-9,-3.5,14,7,3); ctx.fillStyle='#8d949c'; ctx.fill(); ctx.lineWidth=1.8; ctx.strokeStyle=INK; ctx.stroke(); rr(3,-3.5,6,7,2); ctx.fillStyle='#c98b4a'; ctx.fill(); ctx.stroke(); ctx.restore(); };
    casing(W*0.29,318,0.4); casing(W*0.21,382,-0.5); casing(W*0.8,388,2.6); casing(W*0.52,302,1.9); casing(W*0.66,392,0.2);
    // 바닥 끝 (앞쪽 바위 · 흙더미)
    for(let xx=-10;xx<W+20;xx+=46+sp()*30){ const r=10+sp()*12; ctx.beginPath(); ctx.ellipse(xx,H+2,r*1.6,r,0,0,6.28); ctx.fillStyle=sp()<0.5?'#8f6a4c':'#a77c55'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); }
    ctx.restore();
  });
  return (TB_BG=c); }
/* ---- 소품 그리기 ---- */
function tbDrawProp(p){ { const K=tbK(); if(K&&K.prop&&K.prop(p)) return; } const s=tbPS(p.y)*(p.sm?0.8:1); ctx.save(); ctx.translate(p.x,p.y); ctx.scale(s,s);
  if(p.k==='crate'||p.k==='crate2'){ const z=p.k==='crate2'?1.3:1; softShadow(ctx,2,2,24*z,7*z,0.3);
    const box=(ox,oy,w)=>{ ctx.beginPath(); ctx.moveTo(ox-w/2,oy); ctx.lineTo(ox-w/2,oy-w*0.8); ctx.lineTo(ox-w/2+w*0.25,oy-w*1.0); ctx.lineTo(ox+w/2+w*0.25,oy-w*1.0); ctx.lineTo(ox+w/2+w*0.25,oy-w*0.2); ctx.lineTo(ox+w/2,oy); ctx.closePath(); ctx.fillStyle='#9a6a3c'; ctx.fill(); ctx.lineWidth=2.6; ctx.strokeStyle=INK; ctx.stroke();
      rr(ox-w/2,oy-w*0.8,w,w*0.8,2); ctx.fillStyle='#c48d52'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ox-w/2+3,oy-w*0.8+3); ctx.lineTo(ox+w/2-3,oy-3); ctx.moveTo(ox-w/2+3,oy-w*0.4); ctx.lineTo(ox+w/2-3,oy-w*0.4); ctx.lineWidth=2; ctx.strokeStyle='rgba(90,55,30,.75)'; ctx.stroke(); };
    if(z>1){ box(-8,0,34); box(14,-4,22); } else box(0,0,28); }
  else if(p.k==='cactus'){ softShadow(ctx,0,1,12,4,0.3); ctx.lineCap='round'; const seg=(x0,y0,x1,y1,w)=>{ ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.lineWidth=w+5; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=w; ctx.strokeStyle='#6f9e48'; ctx.stroke(); };
    seg(0,0,0,-34,12); seg(0,-16,-11,-16,7); seg(-11,-16,-11,-26,7); seg(0,-22,10,-22,7); seg(10,-22,10,-31,7); ctx.beginPath(); ctx.moveTo(-2,-4); ctx.lineTo(-2,-30); ctx.lineWidth=2; ctx.strokeStyle='#8fc061'; ctx.stroke(); }
  else { softShadow(ctx,0,2,p.r*1.2,p.r*0.35,0.3); ctx.beginPath(); ctx.moveTo(-p.r,0); ctx.quadraticCurveTo(-p.r*1.05,-p.r*0.9,-p.r*0.2,-p.r*1.05); ctx.quadraticCurveTo(p.r*0.7,-p.r*1.1,p.r,-p.r*0.2); ctx.quadraticCurveTo(p.r*1.05,0,p.r*0.9,0); ctx.closePath(); ctx.fillStyle='#8c8f94'; ctx.fill(); ctx.lineWidth=2.6; ctx.strokeStyle=INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-p.r*0.6,-p.r*0.55); ctx.quadraticCurveTo(-p.r*0.2,-p.r*0.9,p.r*0.3,-p.r*0.8); ctx.lineWidth=3; ctx.strokeStyle='#b9bcc0'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(p.r*0.2,-p.r*0.3); ctx.lineTo(p.r*0.7,-p.r*0.15); ctx.lineWidth=1.8; ctx.strokeStyle='#5f6368'; ctx.stroke(); }
  ctx.restore(); }
function tbGear(x,y,r,col){ ctx.beginPath(); const n=8; for(let i=0;i<n*2;i++){ const a=i/(n*2)*6.283, q=i%2?r*0.78:r; ctx.lineTo(x+Math.cos(a-0.12)*q,y+Math.sin(a-0.12)*q); ctx.lineTo(x+Math.cos(a+0.12)*q,y+Math.sin(a+0.12)*q); } ctx.closePath(); outlineFill(col,2.2); ell(x,y,r*0.34,r*0.34,'#4a4440',1.8); }
/* ---- 태엽 장군 그리기 ---- */
function tbArm(b,side,front){ const s=1, a=side<0?b.aimL:b.aimR, rec=side<0?b.recL:b.recR, by=tbBodyY(b), sx=side*46, sy=by+4, ex=sx+side*12, ey=sy+16;
  ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(ex,ey); ctx.lineWidth=20; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=14; ctx.strokeStyle=front?TB_C.grn:TB_C.grnD; ctx.stroke();
  ell(sx,sy,17,16,front?TB_C.brass:TB_C.brassD,3); ctx.beginPath(); ctx.arc(sx-4,sy-5,6,3.6,5.4); ctx.lineWidth=3; ctx.strokeStyle='rgba(255,240,190,.7)'; ctx.stroke();
  ctx.save(); ctx.translate(ex,ey); ctx.rotate(a); ctx.translate(-rec*9,0);
  rr(-12,-14,28,28,9); outlineFill(front?TB_C.brass:TB_C.brassD,3); ctx.fillStyle='rgba(120,80,30,.35)'; rr(-10,4,24,8,4); ctx.fill();
  for(const yy of[-8,8]){ ell(-5,yy,2.2,2.2,TB_C.brassL,0); }
  rr(12,-10,30,20,6); const g=ctx.createLinearGradient(0,-10,0,10); g.addColorStop(0,'#8a9098'); g.addColorStop(0.5,TB_C.steel); g.addColorStop(1,TB_C.steelD); ctx.fillStyle=FLASH?'#fff':g; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle=INK; ctx.stroke();
  rr(38,-12,10,24,4); outlineFill(TB_C.steelD,3); ell(48,0,3.5,8,'#221c1a',0);
  ctx.beginPath(); ctx.moveTo(16,-6); ctx.lineTo(36,-6); ctx.lineWidth=2.4; ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.stroke();
  ctx.restore(); }
function tbLeg(lx,lift,back){ const c1=back?TB_C.grnD:TB_C.grn, c2=back?TB_C.brassD:TB_C.brass;
  ell(lx,-42,12,11,c2,3);
  ctx.beginPath(); ctx.moveTo(lx-13,-38); ctx.lineTo(lx+13,-38); ctx.lineTo(lx+17,-12-lift); ctx.lineTo(lx-17,-12-lift); ctx.closePath(); outlineFill(c1,3);
  rr(lx-10,-32,20,10,4); outlineFill(c2,2.4);
  ctx.beginPath(); ctx.moveTo(lx-24,-1-lift); ctx.quadraticCurveTo(lx-26,-15-lift,lx-12,-16-lift); ctx.lineTo(lx+14,-16-lift); ctx.quadraticCurveTo(lx+24,-14-lift,lx+22,-1-lift); ctx.closePath(); outlineFill(c2,3);
  ctx.beginPath(); ctx.moveTo(lx-20,-6-lift); ctx.lineTo(lx+18,-6-lift); ctx.lineWidth=2; ctx.strokeStyle='rgba(110,70,25,.55)'; ctx.stroke(); }
function tbKey(b,y0){ const a=b.key, sx=Math.cos(a), fr=sx>=0; ctx.save(); ctx.translate(-4,y0);
  rr(-5,-14,10,18,3); outlineFill(TB_C.brassD,2.6);
  ctx.translate(0,-20); ctx.scale(Math.max(0.14,Math.abs(sx)),1);
  const col=fr?TB_C.brass:TB_C.brassD;
  for(const d of[-1,1]){ ctx.beginPath(); ctx.arc(d*30,-6,22,0,6.28); ctx.arc(d*30,-6,10,0,6.28,true); outlineFill(col,3.2); ctx.beginPath(); ctx.arc(d*30,-6,16,3.5,4.8); ctx.lineWidth=3; ctx.strokeStyle=fr?'rgba(255,242,190,.7)':'rgba(255,230,160,.3)'; ctx.stroke(); }
  rr(-12,-14,24,16,6); outlineFill(col,3); ctx.restore(); }
function tbDrawMech(b,t){ { const K=tbK(); if(K&&K.draw) return K.draw(b,t); } if(TB.kind==='bob') return tbDrawBob(b,t); const s=tbBK(b.y), by=tbBodyY(b), ph2=b.ph>1, flash=false, hl=b.hit>0, sink=b.st==='down'?clamp(b.boomT/1.8,0,1):0;
  ctx.save(); ctx.translate(b.x,b.y); ctx.scale(s,s);
  softShadow(ctx,0,2,80,18,0.4);
  if(sink){ ctx.rotate(Math.sin(b.boomT*14)*0.04*(1-sink)+sink*0.12); ctx.translate(0,sink*10); }
  if(ph2&&b.st!=='down') ctx.translate(Math.sin(t*40)*0.8,0);
  const wl=b.mv?Math.max(0,Math.sin(b.wp))*6:0, wr=b.mv?Math.max(0,-Math.sin(b.wp))*6:0;
  // 뒤쪽: 굴뚝 · 태엽 · 뒷다리 · 뒷팔
  ctx.save(); ctx.translate(0,by);
  rr(0,-104,16,40,4); outlineFill(TB_C.brassD,3); rr(-3,-112,22,10,4); outlineFill('#5a4636',3); ell(8,-112,7,2.6,'#2b211c',0);
  rr(2,-96,12,5,2); ctx.fillStyle='rgba(255,230,160,.5)'; ctx.fill();
  tbKey(b,-44);
  ctx.restore();
  ctx.save(); ctx.translate(0,-b.lift*18); tbLeg(28,wr,true); ctx.restore();
  tbArm(b,1,false);
  ctx.save(); ctx.translate(0,-b.lift*18); tbLeg(-24,wl,false); ctx.restore();
  // 몸통 (초록 공 + 놋쇠 투구)
  ctx.save(); ctx.translate(0,by); FLASH=flash;
  ctx.beginPath(); ctx.ellipse(0,0,52,49,0,0,6.283); ctx.fillStyle=FLASH?'#fff':TB_C.grnD; ctx.fill();
  ctx.save(); ctx.clip();
  if(!FLASH){ ctx.beginPath(); ctx.ellipse(-8,-6,46,44,0,0,6.283); ctx.fillStyle=TB_C.grn; ctx.fill(); ctx.beginPath(); ctx.ellipse(-26,-4,10,16,-0.3,0,6.283); ctx.fillStyle='rgba(160,210,110,.55)'; ctx.fill(); }
  // 허리 띠 + 톱니 문양
  ctx.fillStyle=FLASH?'#fff':'#7d838b'; ctx.fillRect(-60,26,120,13); ctx.beginPath(); ctx.moveTo(-60,26); ctx.lineTo(60,26); ctx.moveTo(-60,39); ctx.lineTo(60,39); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke();
  for(let xx=-44;xx<=44;xx+=11){ ctx.beginPath(); ctx.moveTo(xx,28); ctx.lineTo(xx,37); ctx.lineWidth=1.6; ctx.strokeStyle='rgba(40,40,45,.5)'; ctx.stroke(); }
  // 눈 (빛나는 노란 눈)
  const pu=0.75+0.25*Math.sin(t*(ph2?9:4)), ec=ph2?'#ffc23a':'#ffe14a';
  for(const [ex,ew] of [[-22,17],[18,15]]){ ell(ex,4,ew,14,'#2d2622',2.6);
    if(!lowfx()&&!FLASH){ const gg=ctx.createRadialGradient(ex,3,1,ex,3,ew*1.6); gg.addColorStop(0,'rgba(255,250,200,'+(0.9*pu)+')'); gg.addColorStop(0.5,'rgba(255,214,70,'+(0.55*pu)+')'); gg.addColorStop(1,'rgba(255,214,70,0)'); ctx.fillStyle=gg; ctx.beginPath(); ctx.arc(ex,3,ew*1.6,0,6.28); ctx.fill(); }
    ell(ex,6,ew*0.74,9.5,FLASH?'#fff':ec,0); ell(ex-2,5,ew*0.36,4.5,'#fffbe0',0); }
  // 입 (그릴)
  rr(-20,14,34,9,4); ctx.fillStyle=FLASH?'#fff':'#3a3430'; ctx.fill(); ctx.lineWidth=2.2; ctx.strokeStyle=INK; ctx.stroke(); for(let xx=-14;xx<=8;xx+=6){ ctx.beginPath(); ctx.moveTo(xx,16); ctx.lineTo(xx,21); ctx.lineWidth=2; ctx.strokeStyle='#8d8579'; ctx.stroke(); }
  // 놋쇠 투구 (찡그린 이마)
  ctx.beginPath(); ctx.moveTo(-60,-12); ctx.quadraticCurveTo(-40,-20,-10,-6); ctx.lineTo(-2,2); ctx.lineTo(6,-6); ctx.quadraticCurveTo(34,-20,60,-10); ctx.lineTo(60,-70); ctx.lineTo(-60,-70); ctx.closePath();
  const bg=ctx.createLinearGradient(-50,0,50,0); bg.addColorStop(0,TB_C.brassL); bg.addColorStop(0.45,TB_C.brass); bg.addColorStop(1,TB_C.brassD); ctx.fillStyle=FLASH?'#fff':bg; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle=INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-2,-46); ctx.lineTo(-2,-2); ctx.lineWidth=2.4; ctx.strokeStyle='rgba(110,70,25,.6)'; ctx.stroke();
  for(const [rx,ry] of [[-40,-16],[-26,-20],[22,-20],[36,-16],[-14,-36],[12,-36]]) ell(rx,ry,2.6,2.6,FLASH?'#fff':TB_C.brassL,1.4);
  ctx.beginPath(); ctx.arc(-24,-30,14,3.7,4.9); ctx.lineWidth=4; ctx.strokeStyle='rgba(255,248,210,.6)'; ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0,0,52,49,0,0,6.283); ctx.lineWidth=4; ctx.strokeStyle=INK; ctx.stroke();
  // 위쪽 작은 초록 돔
  ctx.beginPath(); ctx.moveTo(-17,-46); ctx.quadraticCurveTo(-17,-64,0,-64); ctx.quadraticCurveTo(17,-64,17,-46); ctx.closePath(); outlineFill(TB_C.grn,3); ctx.beginPath(); ctx.arc(-5,-55,4,0,6.28); ctx.fillStyle=FLASH?'#fff':'rgba(190,230,140,.7)'; ctx.fill(); ell(0,-66,4,4,TB_C.brass,2);
  // 톱니 문양 (유일한 표식)
  tbGear(-30,32,11,FLASH?'#fff':'#d5d8dc');
  if(hl){ ctx.save(); ctx.globalAlpha=0.35; ctx.beginPath(); ctx.ellipse(0,0,50,47,0,0,6.283); ctx.fillStyle='#fffbe8'; ctx.fill(); ctx.restore(); }
  FLASH=false; ctx.restore();
  // 앞팔
  FLASH=flash; tbArm(b,-1,true); FLASH=false;
  ctx.restore();
}
/* ---- 복엽기 ---- */
function tbDrawPlane(P,t){ ctx.save(); ctx.translate(P.x,P.y+Math.sin(t*3)*3); ctx.scale(P.dir*1.3,1.3);
  rr(-30,10,56,7,3); outlineFill('#e9b746',2.6); // 아래 날개
  ctx.beginPath(); ctx.moveTo(-46,-2); ctx.quadraticCurveTo(-40,-12,-34,-4); ctx.lineTo(-30,2); ctx.closePath(); outlineFill('#e9b746',2.4); // 꼬리 날개
  ctx.beginPath(); ctx.moveTo(-50,4); ctx.lineTo(-28,-2); ctx.lineTo(-28,8); ctx.closePath(); outlineFill('#5f7088',2.4);
  ctx.beginPath(); ctx.moveTo(-48,2); ctx.quadraticCurveTo(-20,-10,20,-8); ctx.quadraticCurveTo(34,-6,34,4); ctx.quadraticCurveTo(30,14,18,14); ctx.quadraticCurveTo(-20,14,-48,6); ctx.closePath(); outlineFill('#73849c',2.8);
  ctx.beginPath(); ctx.moveTo(-40,2); ctx.quadraticCurveTo(-10,-4,22,-4); ctx.lineWidth=2; ctx.strokeStyle='rgba(255,255,255,.4)'; ctx.stroke();
  tbGear(-36,-8,6,'#f3e2b8');
  ell(0,-8,8,7,'#9b6a43',2.2); rr(-6,-12,12,4,2); outlineFill('#5a4636',1.6); ell(3,-10,2.6,2.2,'#bfe6ff',1.2); // 조종사
  for(const xx of[-14,12]){ ctx.beginPath(); ctx.moveTo(xx,-14); ctx.lineTo(xx,12); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); }
  rr(-34,-20,64,8,4); outlineFill('#f2c14e',2.8); ctx.beginPath(); ctx.moveTo(-28,-17); ctx.lineTo(26,-17); ctx.lineWidth=1.6; ctx.strokeStyle='rgba(255,255,255,.55)'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0,14); ctx.lineTo(-4,22); ctx.moveTo(10,14); ctx.lineTo(14,22); ctx.lineWidth=2.2; ctx.strokeStyle=INK; ctx.stroke(); ell(-4,23,4,4,'#3a3430',1.6); ell(14,23,4,4,'#3a3430',1.6);
  ell(35,3,4,6,'#c9a06a',2.2); ctx.save(); ctx.translate(38,3); ctx.scale(1,Math.abs(Math.sin(P.prop))*0.9+0.1); ctx.beginPath(); ctx.ellipse(0,0,2.6,18,0,0,6.28); ctx.fillStyle='rgba(80,60,50,.45)'; ctx.fill(); ctx.restore();
  ctx.restore(); }
/* ---- 효과 그리기 ---- */
function tbDrawBoom(f){ const p=f.t/0.5, R=f.r*(0.75+0.75*(1-Math.pow(1-Math.min(1,p),3))), al=1-Math.max(0,(p-0.62)/0.38); if(al<=0) return; const n=lowfx()?5:8, L=[];
  for(let i=0;i<n;i++){ const a=f.seed+i/n*6.283, d=R*0.42*(0.8+0.4*Math.sin(i*2.3+f.seed)); L.push([f.x+Math.cos(a)*d,f.y-R*0.35+Math.sin(a)*d*0.8,R*0.5*(1-p*0.25)]); }
  ctx.save(); ctx.globalAlpha=al; ctx.lineWidth=5; ctx.strokeStyle=INK; ctx.beginPath(); for(const [x,y,r] of L){ ctx.moveTo(x+r,y); ctx.arc(x,y,r,0,6.28); } ctx.moveTo(f.x+R*0.6,f.y-R*0.35); ctx.arc(f.x,f.y-R*0.35,R*0.6,0,6.28); ctx.stroke();
  ctx.fillStyle='#ff9d3c'; ctx.fill(); ctx.beginPath(); for(const [x,y,r] of L){ ctx.moveTo(x+r*0.78,y-r*0.18); ctx.arc(x,y-r*0.18,r*0.78,0,6.28); } ctx.fillStyle='#ffc94a'; ctx.fill(); ctx.beginPath(); ctx.arc(f.x,f.y-R*0.4,R*0.62,0,6.28); ctx.fillStyle='#ffe36a'; ctx.fill();
  ctx.beginPath(); ctx.arc(f.x,f.y-R*0.45,R*0.42*(1-p*0.5),0,6.28); ctx.fillStyle='#fff2b8'; ctx.fill(); ctx.restore(); }
function tbDrawFx(f){ if(f.t<0) return; const q=f.t/(f.life||0.5);
  if(f.k==='boom') tbDrawBoom(f);
  else if(f.k==='smoke'){ const r=f.r+f.grow*q; ctx.save(); ctx.globalAlpha=(1-q)*0.9; ctx.beginPath(); ctx.arc(f.x,f.y,r,0,6.28); ctx.fillStyle=f.col; ctx.fill(); ctx.lineWidth=f.soft?1.6:2; ctx.strokeStyle=f.soft?'rgba(170,150,130,.28)':'rgba(140,110,90,.45)'; ctx.stroke(); ctx.beginPath(); ctx.arc(f.x+r*0.28,f.y+r*0.3,r*0.55,0,6.28); ctx.fillStyle='rgba(215,200,185,'+(f.soft?0.22:0.35)+')'; ctx.fill(); ctx.restore(); }
  else if(f.k==='star'){ ctx.save(); ctx.globalAlpha=q<0.6?1:(1-q)/0.4; starPath(f.x,f.y,f.s,f.rot+f.t*6); outlineFill(f.w?'#fffdf0':'#ffd93a',2.2); ctx.restore(); }
  else if(f.k==='spark'){ ctx.save(); ctx.globalAlpha=1-q; starPath(f.x,f.y,5+q*6,f.t*9); outlineFill('#fff6b0',1.8); ctx.restore(); }
  else if(f.k==='txt'){ ctx.save(); ctx.globalAlpha=1-q; T(f.s,f.x,f.y-q*16,12,'#fff4b0','center',3.4); ctx.restore(); } }
function tbRing(x,y,r,p,col,dash){ const ry=r*0.45; ctx.save(); ctx.beginPath(); ctx.ellipse(x,y,r,ry,0,0,6.28); ctx.fillStyle='rgba(255,216,74,'+(0.1+0.22*p)+')'; ctx.fill();
  ctx.lineWidth=7; ctx.strokeStyle='rgba(59,42,42,.55)'; ctx.stroke(); ctx.setLineDash(dash||[16,9]); ctx.lineDashOffset=-gT*30; ctx.lineWidth=4.2; ctx.strokeStyle=col||TB_C.ring; ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.ellipse(x,y,r*p,ry*p,0,0,6.28); ctx.lineWidth=2.4; ctx.strokeStyle='rgba(255,240,150,.95)'; ctx.stroke(); ctx.restore(); }
function tbDrawVent(v,t){ { const K=tbK(); if(K&&K.vent&&K.vent(v,t)) return; } const s=tbPS(v.y), pop=v.st==='hide'?0:1; if(!pop) return; ctx.save(); ctx.translate(v.x,v.y); ctx.scale(s,s);
  ctx.beginPath(); ctx.ellipse(0,0,20,8,0,0,6.28); outlineFill('#6a6f76',2.6); ctx.beginPath(); ctx.ellipse(0,0,14,5,0,0,6.28); ctx.fillStyle='#2f2b28'; ctx.fill();
  for(const xx of[-8,-3,2,7]){ ctx.beginPath(); ctx.moveTo(xx,-4); ctx.lineTo(xx+1,4); ctx.lineWidth=1.8; ctx.strokeStyle='#8d939a'; ctx.stroke(); }
  ctx.restore(); if(v.st==='tele'){ tbRing(v.x,v.y,34*s,clamp(v.t/0.85,0,1)); if(Math.floor(t*10)%3===0&&!lowfx()) tbFx({k:'smoke',x:v.x+rand(-6,6),y:v.y-4,vx:0,vy:-30,t:0,life:0.4,r:3,grow:5,col:'#ffffff'}); } }
function tbDrawHud(t){ const H1=hudPush(0,0); const D=TB, h=D.h, b=D.b, x=10, jb=jXpBar(), hud=uiHud({hp:h.hp,max:h.maxHp,lv:jb.l,xf:jb.f,coins:save.bank}), y=hud.y, pw=hud.w;
  if(h.reload>0) T('장전 중…',gQsShow()?64:x+8,y+hud.h+12,10.5,'#fff7d0','left',3);
  hudPop(H1); const H2=hudPush(W,0);
  uiMiniArena({x0:0,x1:D.wide?D.wide.aw:W,y0:TB_FY,y1:D.wide?D.wide.ah:H,hero:h,foes:[{x:b.x,y:b.y,big:true}].concat((D.adds||D.mins||[]).filter(e=>!e.dead).map(e=>({x:e.x,y:e.y}))),ground:'#c9b07e'});
  // 보스 체력 막대 (시안처럼 위 가운데)
  hudPop(H2); const H3=hudPush(W/2,0);
  const mw=Math.min(300,W-2*(pw+30)), mx=W/2-mw/2; if(mw>120){ bar(mx,16,mw,12,b.hp/b.max,TB.o&&TB.o.col||(TB.kind==='bob'?'#f59a3c':'#ee5a48'),'#4a3d36'); ctx.beginPath(); ctx.moveTo(mx+mw/2,13); ctx.lineTo(mx+mw/2,31); ctx.lineWidth=2; ctx.strokeStyle='rgba(255,244,200,.85)'; ctx.stroke();
    T((TB.o&&TB.o.hud||(TB.kind==='bob'?'빈털터리 밥 · 바퀴 통메카':'태엽 장군'))+(b.ph>1?' · 2단계':''),W/2,40,11.5,'#fff4c8','center',3.4); hudPop(H3); }
  T(TB.o&&TB.o.hudSub||(TB.kind==='bob'?'1막 보스전':'보스전 시험'),W/2,54,9.5,'#ffe9a8','center',3); hudPop(H3); }
function tbDrawAll(t){ const D=TB; if(!D) return; const b=D.b, h=D.h; if(D._sw) tbSwapOut(D._sw); const SW=tbSwapIn();
  ctx.save(); if(SW&&VIEW_SCALE!==1) ctx.scale(VIEW_SCALE,VIEW_SCALE); if(SW&&D.cam) ctx.translate(-Math.round(D.cam.x),-Math.round(D.cam.y)); if(D.shake>0&&!lowfx()) ctx.translate(rand(-1,1)*D.shake*0.4,rand(-1,1)*D.shake*0.4);
  const bg=tbBuildBg(); ctx.drawImage(bg,0,0,W,H);
  if(!lowfx()){ ctx.save(); ctx.globalAlpha=0.7; for(const [k,yy,sz] of [[0,30,0.6],[1,104,0.45]]){ const xx=((t*(6+k*4)+k*400)%(W+200))-100; ctx.beginPath(); for(const [dx,dy,r] of [[-20,0,12],[0,-6,15],[18,0,11]]){ ctx.moveTo(xx+(dx+r)*sz*1.6,yy+dy*sz); ctx.arc(xx+dx*sz*1.6,yy+dy*sz,r*sz*1.6,0,6.28); } ctx.fillStyle='#fffaf0'; ctx.fill(); } ctx.restore(); }
  // 바닥 자국 · 증기 구멍 · 충격파 · 경고
  for(const d of D.decal){ const s=tbPS(d.y); ctx.save(); ctx.globalAlpha=0.35*(1-d.t/5); ctx.beginPath(); ctx.ellipse(d.x,d.y,d.r*s,d.r*0.4*s,0,0,6.28); ctx.fillStyle='#6b4428'; ctx.fill(); ctx.restore(); }
  for(const v of D.vents) tbDrawVent(v,t);
  for(const w of D.waves){ const a=1-w.r/w.max; ctx.save(); ctx.globalAlpha=Math.min(1,a*1.6); ctx.beginPath(); ctx.ellipse(w.x,w.y,w.r,w.r*0.42,0,0,6.28); ctx.lineWidth=13; ctx.strokeStyle='rgba(59,42,42,.5)'; ctx.stroke(); ctx.lineWidth=9; ctx.strokeStyle='#ecd0a0'; ctx.stroke(); ctx.lineWidth=3; ctx.strokeStyle=TB_C.ring; ctx.stroke(); ctx.restore(); }
  const KD=tbK(); for(const m of D.marks){ const p=clamp(m.t/m.d,0,1), s=tbPS(m.y);
    if(KD&&KD.mark&&KD.mark(m,p,s)) continue;
    if(m.kind==='bomb'){ ctx.save(); ctx.globalAlpha=0.2+0.35*p; ctx.beginPath(); ctx.ellipse(m.x,m.y,m.r*s*(0.4+0.6*p),m.r*0.42*s*(0.4+0.6*p),0,0,6.28); ctx.fillStyle='#3b2416'; ctx.fill(); ctx.restore(); tbRing(m.x,m.y,m.r*s,p,null,[8,6]); }
    else tbRing(m.x,m.y,m.r*s,p); }
  // y 정렬: 소품 · 보스 · 주인공
  const list=[]; for(const p of D.props) list.push({y:p.y,f:()=>tbDrawProp(p)});
  list.push({y:b.y,f:()=>tbDrawMech(b,t)});
  if(h.hp>0||D.over!=='lose'||D.overT<1.1) list.push({y:h.y,f:()=>{ const s=tbPS(h.y); ctx.save(); ctx.translate(h.x,h.y); ctx.scale(s,s); ctx.translate(-h.x,-h.y); if(h.hp<=0){ ctx.globalAlpha=0.6; } hfHeroPre(h,t,h.hp,h.maxHp); drawHero(h,t,{gun:wGun().base,ch:jHeroCh(),look:h.look}); hfHeroPost(h,t); ctx.restore(); }});
  list.sort((p,q)=>p.y-q.y); for(const e of list) e.f();
  // 공중: 총알 · 포탄 · 폭탄 · 다이너마이트
  for(const s of D.sh){ if(s.bm){ wDrawBeam(s,t); continue; } ctx.save(); ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(s.x,s.y); ctx.lineTo(s.x-s.vx*0.025,s.y-s.vy*0.025); ctx.lineWidth=5; ctx.strokeStyle='rgba(59,42,42,.6)'; ctx.stroke(); ctx.lineWidth=2.6; ctx.strokeStyle=s.crit?'#fff':'#fff2a0'; ctx.stroke(); ctx.restore(); }
  for(const q of D.shells){ const p=q.t/q.d, x=lerp(q.x0,q.x1,p), gy=lerp(q.y0,q.y1,p), y=gy-Math.sin(p*Math.PI)*70, dx=q.x1-q.x0, dy=(q.y1-q.y0)-Math.cos(p*Math.PI)*220; const s=tbPS(q.y1);
    softShadow(ctx,x,lerp(q.y0+40,q.y1,p),8*s,3*s,0.3); ctx.save(); ctx.translate(x,y); ctx.rotate(Math.atan2(dy,dx)); ctx.scale(s,s); epRing(0,0,12); rr(-11,-5.5,20,11,5.5); outlineFill('#ff3a9a',2.6); rr(-6,-5.5,4,11,1); ctx.fillStyle='#d9a845'; ctx.fill(); ctx.restore(); }
  for(const q of D.bombs){ const p=q.t/q.d, y=lerp(q.y0,q.y1,p*p), s=0.8+0.3*p; ctx.save(); ctx.translate(q.x,y); ctx.scale(s,s); epRing(0,0,11); ell(0,0,7,10,'#ff3a9a',2.6); ctx.beginPath(); ctx.moveTo(-6,-9); ctx.lineTo(0,-16); ctx.lineTo(6,-9); ctx.closePath(); outlineFill('#7b818a',2); ell(-2,-3,2,3,'rgba(255,255,255,.4)',0); ctx.restore(); }
  for(const q of D.dyn){ const p=q.t/q.d, x=lerp(q.x0,q.x,p), y=lerp(q.y0,q.y,p)-Math.sin(p*Math.PI)*60; ctx.save(); ctx.translate(x,y); ctx.rotate(p*9); rr(-3.5,-9,7,18,3); outlineFill('#e8573f',2); ctx.restore(); }
  for(const f of D.fx) tbDrawFx(f);
  if(D.plane) tbDrawPlane(D.plane,t);
  if(D.plane&&((D.plane.dir>0&&D.plane.x<0)||(D.plane.dir<0&&D.plane.x>W))){ const ax=D.plane.dir>0?26:W-26, pu=0.5+0.5*Math.sin(t*12); ctx.save(); ctx.translate(ax,D.plane.y); ctx.scale(D.plane.dir,1); ctx.beginPath(); ctx.moveTo(14,0); ctx.lineTo(-6,-12); ctx.lineTo(-6,12); ctx.closePath(); outlineFill('rgba(255,216,74,'+(0.6+0.4*pu)+')',3); ctx.restore(); T('!',ax-D.plane.dir*18,D.plane.y,18,TB_C.ring,'center',4); }
  if(b.st==='stomp'||(b.st==='volley'&&D.marks.length)||(KD&&KD.warn&&KD.warn())){ const c=tbCore(b), pu=0.5+0.5*Math.sin(t*14); T('!',c.x,c.y-82*tbBK(b.y)-pu*4,22,TB_C.ring,'center',4.4); }
  ctx.restore(); tbSwapOut(SW);
  hfScreenFx(D.h,t,D.h.hp,D.h.maxHp); // v18-18
  tbDrawHud(t);
  if(D.banner){ const q=D.banner.t, a=clamp(Math.min(q*4,(2.6-q)*2.5),0,1); ctx.save(); ctx.globalAlpha=a; const bw=Math.min(W-60,360); woodPlate(W/2-bw/2,H*0.32,bw,52); T(D.banner.s,W/2,H*0.32+19,16,'#ffe34c','center',3.6); T(D.banner.sub,W/2,H*0.32+38,10.5,'#fff4c8','center',3); ctx.restore(); }
  if(!D.over&&!ov.classList.contains('show')) drawControls();
  if(J.toast&&t-J.toast.t<2.8){ const a=clamp((2.8-(t-J.toast.t))*2,0,1); ctx.save(); ctx.globalAlpha=a; ctx.font='800 13px '+FONT; const tw=Math.min(W-40,Math.max(220,ctx.measureText(J.toast.s).width+40)); woodPlate(W/2-tw/2,H-150,tw,30); T(J.toast.s,W/2,H-135,13,'#fff4c8','center',3.4); ctx.restore(); }
}
function tbDyn(x,y){ if(TB&&TB.wide&&!TB._sw) return tbWideDo(()=>tbDyn(x,y)); const h=TB.h; if(h.dynCd>0||h.hp<=0||TB.over) return; h.dynCd=4.5*(1-gStats().bcd/100); TB.dyn.push({x0:h.x,y0:h.y-10,x:clamp(x,20,W-20),y:clamp(y,TB_FY+20,H-12),t:0,d:0.5}); sfx.throw(); }
function tbRoll(){ const h=TB.h; if(h.roll>0||h.rollCd>0||h.hp<=0||TB.over) return; let m=ctMove(); if(Math.hypot(m.x,m.y)<0.1) m={x:-h.face,y:0}; const l=Math.hypot(m.x,m.y)||1; h.rvx=m.x/l; h.rvy=m.y/l; h.rdx=h.rvx; h.roll=h.rollMax; h.inv=Math.max(h.inv,0.36); h.rollCd=0.9*(1-gStats().rcd/100); sfx.roll(); tbLog(['roll']); }
function tbDynAuto(h){ const b=TB.b; if(b.hp>0) return {x:b.x,y:b.y+6}; return {x:h.x+h.face*170,y:h.y}; }
window.__boss={get TB(){return TB;},get wide(){return TB&&TB.wide;},get cam(){return TB&&TB.cam;},start:tbStart,quit:tbQuit,step:(dt)=>tbStep(dt),draw:()=>{ ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0); tbDrawAll(gT); },pat:(n)=>tbWideDo(()=>tbPat(n)),force:(n)=>{ if(TB) TB.force=n; },pause:()=>tbPause(),
  setHp:(v)=>{ if(TB){ TB.b.hp=v; if(TB.b.ph===1&&v<=TB.b.max*0.5&&v>0) tbPhase2(); if(v<=0) tbDown(); } },heroHp:(v)=>{ if(TB) TB.h.hp=v; },hurt:(n)=>tbHurt(n),core:()=>TB&&tbCore(TB.b),muzzle:(s)=>TB&&tbMuzzle(TB.b,s),PS:tbPS,FY:TB_FY,get W(){return W;},get save(){return save;},roll:()=>actRoll(),btns:()=>ctBtns().map(b=>({id:b.id,x:b.x,y:b.y,r:b.r})),inPlay:()=>inPlay()};
