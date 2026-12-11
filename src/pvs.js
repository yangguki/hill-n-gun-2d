/* v18-20: 대전은 레벨과 상관없이 처음부터 열려요 */
const TV_ALWAYS=true;
/* =================== v18-19: 대전 큰 업그레이드 ===================
   모드 4가지(섬멸 · 등불 수레 밀기 · 금고 털이 · 현상금 사냥) · 동료 고유 기술 5가지(+주총 보너스) ·
   장소 장치(황야 모래바람 · 붉은 협곡 굴러오는 바위 · 달빛 솔숲 어둠) + 부서지는 엄폐물 ·
   서든데스(마지막 30초 좁아지는 고리) · MVP 포즈 결과 화면 · 오늘의 모드(날짜별 · 작은 보상).
   방장이 판정하고(권위) 도전자에게는 스냅샷 x19 로 수레·금고·현상금·장치·고리·기술 쿨을 보내요. */
const TV_MODES=[
  {id:'elim',n:'섬멸',d:'마지막까지 남은 팀이 승리 · 3판 2선승'},
  {id:'cart',n:'등불 수레 밀기',d:'수레 곁에 우리 편이 더 많으면 상대 진영 쪽으로 굴러가요 · 끝까지 밀거나 시간 끝에 더 멀리 민 팀 승리'},
  {id:'vault',n:'금고 털이',d:'공격 팀은 금고를 들고 우리 진영으로 · 수비 팀은 지켜요 · 2라운드 공수 교대'},
  {id:'bounty',n:'현상금 사냥',d:'연속 처치마다 머리 위 현상금 별 +1 · 쓰러뜨리면 그 별만큼 점수'}];
const TV_THEMES=[{id:'none',n:'장치 없음'},{id:'desert',n:'황야 · 모래바람'},{id:'canyon',n:'붉은 협곡 · 굴러오는 바위'},{id:'pine',n:'달빛 솔숲 · 어둠'}];
const TV_COMP={
  jwi:{n:'쥐돌이',sk:'숨기 대시',cd:8,d:'짧게 빠르게 달려 1.5초 숨어요 (상대에게 안 보임)',ch:['jwi'],col:'#b8b1c2'},
  bob:{n:'밥',sk:'바퀴 굴리기',cd:9,d:'통메카 바퀴를 굴려 맞은 상대를 밀치고 피해',ch:['hero','gugu','mul'],col:'#c99a5a'},
  fox:{n:'구미호',sk:'여우불 분신',cd:11,d:'여우불 분신 2개 · 상대 봇이 헷갈려요 · 3초 뒤 작은 불꽃',ch:['ruby'],col:'#8fdcff'},
  yeoni:{n:'연이',sk:'포승줄',cd:9,d:'포승줄을 던져 맞은 상대를 1.2초 묶어요',ch:['chorong','hat','narae'],col:'#ead9b0'},
  udu:{n:'우두둑',sk:'방망이 내려치기',cd:10,d:'예고 고리 뒤 땅을 내려쳐 주변 피해 · 밀치기 · 엄폐물 부숴요',ch:['hosun','dutum','sam'],col:'#ff9f5a'}};
const TV_COMP_IDS=Object.keys(TV_COMP);
const tvMode=id=>TV_MODES.find(m=>m.id===id)||TV_MODES[0];
const tvModeOk=id=>TV_MODES.some(m=>m.id===id)?id:'elim';
const tvThemeOk=id=>TV_THEMES.some(m=>m.id===id)?id:'none';
const tvCompOk=id=>TV_COMP[id]?id:'';
function tvCompFor(ch,pick){ if(TV_COMP[pick]) return pick; for(const k of TV_COMP_IDS) if(TV_COMP[k].ch.includes(ch)) return k; return 'bob'; }
// 오늘의 모드: 날짜(현지)로 정해져요 · 그 모드로 한 판 끝내면 하루 한 번 $60
function tvToday(d){ d=d||new Date(); const k=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate(); const L=['cart','vault','bounty']; return {key:String(k),mode:L[(k*7+3)%L.length]}; }
function tvOpts(){ const s=save; return {mode:tvModeOk(s.tvMode),th:tvThemeOk(s.tvTh),sk:s.tvSk===0?0:1,sd:s.tvSd===0?0:1}; }
const tvOn=()=>!!(TM&&TM.x);
const tvObj=()=>tvOn()&&TM.x.mode!=='elim';
/* ---- 시작 · 라운드 ---- */
function tvInit(){ if(!tvOn()) return; const X=TM.x; X.cl=[]; X.rk=[]; X.wv=[]; X.sd=null; X.sb=0;
  for(const f of TM.F){ f.comp=tvCompFor(f.ch,f.compPick); f.skCd=2; f.skT=0; f.bty=1; f.stk=0; f.pts=0; f.respT=0; f.hideT=0; f.slamT=0;
    const C=chById(f.ch); f.sig=!!(C&&C.gun===f.baseId); if(f.sig&&X.sk){ f.sigM=1.1; } }
  X.pts=[0,0];
  if(X.mode==='elim') TM.need=2; else if(X.mode==='vault') TM.need=99; else TM.need=1; }
function tvLimit(){ const X=TM.x; if(window.__tvLim) return window.__tvLim; if(X.mode==='cart'||X.mode==='bounty') return 150; if(X.mode==='vault') return 80; return null; }
function tvRound(){ if(!tvOn()) return; const X=TM.x; const L=tvLimit(); if(L) TM.limit=L;
  X.cl=[]; X.rk=[]; X.wv=[]; X.sd=null; X.dark=X.th==='pine'; X.storm=0; X.stormT=6; X.rkT=4;
  const A=AR.sp.p, Bq=AR.sp.a; X.A={x:A.x,y:A.y}; X.B={x:Bq.x,y:Bq.y};
  if(X.mode==='cart') X.cart={u:0.5,n:[0,0],dir:0};
  if(X.mode==='vault'){ const atk=(TM.round-1)%2; X.atk=atk; const D=atk?X.A:X.B, O=atk?X.B:X.A; const hx=D.x+(O.x-D.x)*0.22, hy=D.y+(O.y-D.y)*0.22; const sp=tmFreeSpot(hx,hy); X.vault={hx:sp.x,hy:sp.y,x:sp.x,y:sp.y,c:-1,gt:0}; }
  for(const f of TM.F){ f.respT=0; f.hideT=0; f.slamT=0; f.skCd=Math.min(f.skCd||2,2); } }
function tvClearPath(){ // 수레 길 위 엄폐물은 치워요 (양쪽 같은 시드라 같게)
  if(!TM||!TM.x||TM.x.mode!=='cart') return; const A=AR.sp.p, Bq=AR.sp.a;
  AR.rocks=AR.rocks.filter(k=>{ const t=clamp(((k.x-A.x)*(Bq.x-A.x)+(k.y-A.y)*(Bq.y-A.y))/((Bq.x-A.x)**2+(Bq.y-A.y)**2),0,1); return Math.hypot(k.x-(A.x+(Bq.x-A.x)*t),k.y-(A.y+(Bq.y-A.y)*t))>k.r+46; }); }
function tvCartPos(u){ const X=TM.x; return {x:X.A.x+(X.B.x-X.A.x)*u,y:X.A.y+(X.B.y-X.A.y)*u,ang:Math.atan2(X.B.y-X.A.y,X.B.x-X.A.x)}; }
/* ---- 쓰러짐 · 다시 나오기 ---- */
function tvKo(o,src){ if(!tvOn()) return; const X=TM.x, k=TM.F[src];
  if(X.mode==='bounty'&&k&&k.team!==o.team){ const p=o.bty||1; k.pts=(k.pts||0)+p; X.pts[k.team]+=p; k.stk=(k.stk||0)+1; k.bty=Math.min(5,1+k.stk); tmEv(['tv','bt',k.slot,p]); text(o.x,o.y-80,'+'+p+'★','#ffe34c',18,1.2); }
  o.stk=0; o.bty=1;
  if(X.mode==='vault'&&X.vault&&X.vault.c===o.slot){ X.vault.c=-1; X.vault.x=o.x; X.vault.y=o.y; X.vault.gt=0; }
  if(X.mode!=='elim') o.respT=3; }
function tvRespawn(f){ const X=TM.x, s=AR.tsp[f.team][(f.k||0)%3]; f.x=s.x; f.y=s.y; f.hp=f.hpMax; f.alive=true; f.inv=1.5; f.mag=fullMag(f); f.reload=0; f.stun=0; f.kx=f.ky=0; f.respT=0; tmEv(['tv','rs',f.slot]); puff(f.x,f.y,8,'#fff4c8'); }
/* ---- 기술 ---- */
function tvSkill(f){ if(!tvOn()||!TM.x.sk||!f.alive||f.skCd>0||f.stun>0||TM.phase!=='fight') return false; const C=TV_COMP[f.comp]; if(!C) return false; const X=TM.x, pm=(TV_COMP[f.comp].ch.includes(f.ch)?1.2:1);
  f.skCd=C.cd; f.skUse=(f.skUse||0)+1; const a=f.aim, ca=Math.cos(a), sa=Math.sin(a);
  if(f.comp==='jwi'){ f.rdx=ca; f.rdy=sa; f.roll=0.22; f.inv=Math.max(f.inv,0.3); f.hideT=1.5*pm; }
  else if(f.comp==='bob'){ X.wv.push({k:'wheel',own:f.slot,team:f.team,x:f.x+ca*20,y:f.y,vx:ca*330,vy:sa*330,life:1.4,d:20*pm,hit:[]}); }
  else if(f.comp==='fox'){ for(const s of[-1,1]){ const b=a+s*1.1; X.cl.push({own:f.slot,team:f.team,ch:f.ch,x:f.x,y:f.y,vx:Math.cos(b)*150,vy:Math.sin(b)*150,life:3,d:12*pm}); } }
  else if(f.comp==='yeoni'){ X.wv.push({k:'rope',own:f.slot,team:f.team,x:f.x+ca*20,y:f.y-6,vx:ca*480,vy:sa*480,life:0.75,st:1.2*pm,hit:[]}); }
  else if(f.comp==='udu'){ f.slamT=0.45; f.slamX=f.x; f.slamY=f.y; f.slamD=26*pm; }
  tmEv(['tv','sk',f.slot,f.comp]); tvSkFx(f); return true; }
function tvSkFx(f){ const C=TV_COMP[f.comp]; if(!C) return; text(f.x,f.y-70,C.sk+'!',C.col,14,0.9); burst(f.x,f.y-8,8,[C.col,'#fff'],160,5); if(tmNear(f.x,f.y)) (sfx.throw||sfx.roll)(); }
function tvHurt(o,d,src,stun,kb,fx,fy){ if(!o.alive||o.inv>0) return; if(kb){ const l=Math.hypot(o.x-fx,o.y-fy)||1; o.kx+=(o.x-fx)/l*kb; o.ky+=(o.y-fy)/l*kb; } if(stun){ o.stun=Math.max(o.stun,stun); o.lassoT=Math.max(o.lassoT||0,stun); } if(d>0) tmDamage(o,d,src,false,fx,fy); }
function tvStepSkills(dt){ const X=TM.x; for(const f of TM.F){ f.skCd=Math.max(0,(f.skCd||0)-dt); f.hideT=Math.max(0,(f.hideT||0)-dt); if(f.lassoT>0) f.lassoT=Math.max(0,f.lassoT-dt);
    if(f.slamT>0){ f.slamT-=dt; if(f.slamT<=0&&f.alive){ for(const o of TM.F) if(o.alive&&o.team!==f.team&&Math.hypot(o.x-f.slamX,o.y-f.slamY)<110) tvHurt(o,f.slamD,f.slot,0.4,260,f.slamX,f.slamY); vsDestroyAt(f.slamX,f.slamY,70,f.slot); tmEv(['tv','sl',Math.round(f.slamX),Math.round(f.slamY)]); tvSlamFx(f.slamX,f.slamY); } } }
  for(let i=X.wv.length-1;i>=0;i--){ const w=X.wv[i]; w.life-=dt; const nx=w.x+w.vx*dt, ny=w.y+w.vy*dt; let wall=nx<AR.bx0||nx>AR.bx1||ny<AR.by0||ny>AR.by1; if(!wall) for(const k of AR.rocks) if(Math.hypot(nx-k.x,ny-k.y)<k.r+8){ wall=true; if(w.k==='wheel'&&TM.host) vsHitObj(k,30,w.own); break; } w.x=nx; w.y=ny;
    if(TM.host) for(const o of TM.F){ if(!o.alive||o.team===w.team||w.hit.includes(o.slot)) continue; if(Math.hypot(o.x-w.x,o.y-6-w.y)<o.r+14){ w.hit.push(o.slot); if(w.k==='wheel') tvHurt(o,w.d,w.own,0.25,300,w.x-w.vx*0.1,w.y-w.vy*0.1); else { tvHurt(o,4,w.own,w.st,0,w.x,w.y); w.life=0; text(o.x,o.y-70,'묶였다!','#ead9b0',14,1); } } }
    if(w.life<=0||wall) X.wv.splice(i,1); }
  for(let i=X.cl.length-1;i>=0;i--){ const q=X.cl[i]; q.life-=dt; q.x=clamp(q.x+q.vx*dt,AR.bx0+10,AR.bx1-10); q.y=clamp(q.y+q.vy*dt,AR.by0+10,AR.by1-10); q.vx*=Math.pow(0.6,dt); q.vy*=Math.pow(0.6,dt);
    if(q.life<=0||q.pop){ if(TM.host) for(const o of TM.F) if(o.alive&&o.team!==q.team&&Math.hypot(o.x-q.x,o.y-q.y)<60) tvHurt(o,q.d,q.own,0,120,q.x,q.y); burst(q.x,q.y-10,10,['#8fdcff','#e8f8ff'],180,6); X.cl.splice(i,1); } } }
function tvSlamFx(x,y){ if(tmNear(x,y)){ sfx.boom&&sfx.boom(); shake(5); } burst(x,y,16,['#e8d3a8','#fff4c8'],240,7); puff(x,y,10,'#d9c6a0'); }
/* ---- 장치 · 서든데스 ---- */
function tvStepHaz(dt){ const X=TM.x; if(X.th==='desert'){ X.stormT-=dt; if(X.stormT<=0){ if(X.storm>0){ X.storm=0; X.stormT=9; } else { X.storm=1; X.stormT=4.5; tmEv(['tv','st']); } } }
  if(X.th==='canyon'){ X.rkT-=dt; if(X.rkT<=0&&TM.host){ X.rkT=5.5; const y=AR.by0+40+Math.random()*(AR.by1-AR.by0-80), lr=Math.random()<0.5; X.rk.push({x:lr?AR.bx0+10:AR.bx1-10,y,vx:lr?260:-260,warn:1.2,life:6,hit:[]}); } }
  for(let i=X.rk.length-1;i>=0;i--){ const r=X.rk[i]; if(r.warn>0){ r.warn-=dt; continue; } r.x+=r.vx*dt; r.life-=dt; r.rot=(r.rot||0)+r.vx*dt/26;
    if(TM.host){ for(const o of TM.F){ if(!o.alive||r.hit.includes(o.slot)) continue; if(Math.hypot(o.x-r.x,o.y-r.y)<o.r+24){ r.hit.push(o.slot); tvHurt(o,22,o.slot,0.3,320,r.x,r.y-30); } } for(const k of AR.rocks) if(k.k!=='rock'&&Math.hypot(k.x-r.x,k.y-r.y)<k.r+22) vsHitObj(k,40,0); }
    if(r.life<=0||r.x<AR.bx0-40||r.x>AR.bx1+40) X.rk.splice(i,1); }
  if(X.sdOn&&TM.limit>=60&&TM.limit-TM.t<=30&&TM.phase==='fight'){ const cx=(AR.bx0+AR.bx1)/2, cy=(AR.by0+AR.by1)/2, R0=Math.hypot(AR.bx1-AR.bx0,AR.by1-AR.by0)/2; const k=clamp((30-(TM.limit-TM.t))/30,0,1);
    if(!X.sd){ X.sd={x:cx,y:cy,r:R0}; tmEv(['tv','sd']); } X.sd.r=R0*(1-0.78*k);
    if(TM.host) for(const o of TM.F){ if(!o.alive) continue; if(Math.hypot(o.x-cx,o.y-cy)>X.sd.r){ o.sdT=(o.sdT||0)+dt; if(o.sdT>0.5){ o.sdT=0; tmDamage(o,6,o.slot,false,null,null); } } } } }
/* ---- 모드 ---- */
function tvStepMode(dt){ const X=TM.x;
  for(const f of TM.F){ if(!f.alive&&f.respT>0){ f.respT-=dt; if(f.respT<=0) tvRespawn(f); } }
  if(X.mode==='cart'&&X.cart){ const c=tvCartPos(X.cart.u), n=[0,0]; for(const f of TM.F) if(f.alive&&Math.hypot(f.x-c.x,f.y-c.y)<115) n[f.team]++; X.cart.n=n;
    const L=Math.hypot(X.B.x-X.A.x,X.B.y-X.A.y)||1, df=n[0]-n[1]; X.cart.dir=Math.sign(df); if(df) X.cart.u=clamp(X.cart.u+Math.sign(df)*(34+10*Math.min(2,Math.abs(df)-1))*dt/L,0,1); }
  if(X.mode==='vault'&&X.vault){ const v=X.vault, atk=X.atk;
    if(v.c>=0){ const f=TM.F[v.c]; if(!f||!f.alive){ v.c=-1; } else { v.x=f.x; v.y=f.y-4; f.slowV=1; } }
    if(v.c<0){ v.gt+=dt; if(v.gt>10&&(v.x!==v.hx||v.y!==v.hy)){ v.x=v.hx; v.y=v.hy; v.gt=0; tmEv(['tv','vr']); }
      for(const f of TM.F){ if(!f.alive||Math.hypot(f.x-v.x,f.y-v.y)>34) continue; if(f.team===atk){ v.c=f.slot; tmEv(['tv','vg',f.slot]); text(f.x,f.y-70,'금고를 들었다!','#ffe34c',14,1); break; } else if(v.x!==v.hx||v.y!==v.hy){ v.x=v.hx; v.y=v.hy; v.gt=0; tmEv(['tv','vr']); break; } } }
    for(const f of TM.F) if(f.slot!==v.c) f.slowV=0; } }
// 라운드 판정 (모드). true 면 원래 판정은 건너뛰어요
function tvCheck(){ if(!tvObj()) return false; const X=TM.x; let w=null, msg='';
  if(X.mode==='cart'){ const u=X.cart.u; if(u>=1){ w=0; msg='수레가 상대 진영에!'; } else if(u<=0){ w=1; msg='수레가 상대 진영에!'; } else if(TM.t>=TM.limit){ msg='시간 종료 · 더 멀리 민 팀'; w=Math.abs(u-0.5)<0.005?-1:(u>0.5?0:1); } }
  if(X.mode==='vault'){ const v=X.vault, atk=X.atk, home=atk?X.B:X.A; if(v.c>=0&&Math.hypot(v.x-home.x,v.y-home.y)<95){ w=atk; msg='금고를 털었어요!'; X.stT=X.stT||[]; X.stT[TM.round-1]=TM.t; } else if(TM.t>=TM.limit){ w=1-atk; msg='수비 성공!'; } }
  if(X.mode==='bounty'&&TM.t>=TM.limit){ msg='현상금 '+X.pts[0]+' : '+X.pts[1]; w=X.pts[0]===X.pts[1]?-1:(X.pts[0]>X.pts[1]?0:1); }
  if(w==null) return true;
  if(w>=0) TM.score[w]++; TM.res=w; TM.msg=msg; TM.phase='rend'; TM.pt=0; for(const q of TM.dyn) q.fuse=99; ctReset(); B.hitStop=0.15; tmRoundSfx(w); TM.log.push({round:TM.round,win:w,t:Math.round(TM.t*10)/10,msg,mode:X.mode}); return true; }
function tvAfter(){ if(!tvObj()) return false; const X=TM.x; if(X.mode==='vault'&&TM.round<2){ tmNewRound(); return true; } tmMatchEnd(); return true; }
/* ---- AI ---- */
function tvAi(f,out,tg,d,los){ if(!tvOn()) return; const X=TM.x, rv=tmRv(f);
  if(X.sk&&f.skCd<=0&&tg&&Math.random()<0.5){ let use=false; const c=f.comp;
    if(c==='udu') use=d<95; else if(c==='yeoni') use=los&&d<300; else if(c==='bob') use=los&&d<380; else if(c==='fox') use=d<320; else if(c==='jwi') use=f.hp<f.hpMax*0.5&&d<260;
    if(use){ if(c==='yeoni'||c==='bob'){ out.has=true; out.aim=Math.atan2(tg.y-f.y,tg.x-f.x); } else if(c==='jwi'){ out.aim=Math.atan2(f.y-tg.y,f.x-tg.x)+rand(-0.6,0.6); out.has=true; } out.press.push({k:'sk'}); } }
  if(X.mode==='cart'&&X.cart&&f.slot%2===0){ const c=tvCartPos(X.cart.u); if(Math.hypot(c.x-f.x,c.y-f.y)>90&&!(los&&d<150)){ const nd=navDir(f,c.x,c.y); out.mx=nd.x; out.my=nd.y; } }
  if(X.mode==='vault'&&X.vault){ const v=X.vault, atk=X.atk; let gx=null,gy=null;
    if(v.c===f.slot){ const h=atk?X.B:X.A; gx=h.x; gy=h.y; } else if(f.team===atk&&v.c<0){ gx=v.x; gy=v.y; } else if(f.team!==atk&&(f.k||0)===0){ gx=v.x; gy=v.y; }
    if(gx!=null&&(v.c===f.slot||!(los&&d<140))){ const nd=navDir(f,gx,gy); out.mx=nd.x; out.my=nd.y; } }
  if(X.sd){ const dc=Math.hypot(f.x-X.sd.x,f.y-X.sd.y); if(dc>X.sd.r-40){ const nd=navDir(f,X.sd.x,X.sd.y); out.mx=nd.x; out.my=nd.y; } }
  for(const r of X.rk){ if(Math.abs(r.y-f.y)<50&&(r.warn>0||Math.sign(f.x-r.x)===Math.sign(r.vx))){ out.my=(f.y<r.y?-1:1); } } }
// 분신: 상대 봇이 가끔 분신을 노려요
function tvDecoy(f,tg){ if(!tvOn()||!TM.x.cl.length) return tg; for(const c of TM.x.cl) if(c.team!==f.team&&Math.hypot(c.x-f.x,c.y-f.y)<(tg?Math.hypot(tg.x-f.x,tg.y-f.y):999)&&(f.slot+Math.floor(TM.t))%2===0) return {x:c.x,y:c.y,alive:true,vis:true,hp:1,team:c.team,decoy:c,r:12,reload:0,mag:1}; return tg; }
/* ---- 보이기 (숨기 · 모래바람 · 어둠) ---- */
function tvHidden(o,viewer){ if(!tvOn()) return false; if(o.hideT>0) return true; const X=TM.x; const d=Math.hypot(o.x-viewer.x,o.y-viewer.y);
  if(X.storm>0&&d>220) return true; if(X.dark){ let lit=d<230; if(!lit&&X.mode==='cart'&&X.cart){ const c=tvCartPos(X.cart.u); lit=Math.hypot(o.x-c.x,o.y-c.y)<170; } if(!lit) for(const l of tvLamps()) if(Math.hypot(o.x-l.x,o.y-l.y)<150){ lit=true; break; } if(!lit) return true; } return false; }
function tvLamps(){ if(TM.x._lp) return TM.x._lp; const cx=(AR.bx0+AR.bx1)/2, cy=(AR.by0+AR.by1)/2, dx=(AR.bx1-AR.bx0)*0.3, dy=(AR.by1-AR.by0)*0.3; return (TM.x._lp=[{x:cx,y:cy},{x:cx-dx,y:cy-dy},{x:cx+dx,y:cy+dy},{x:cx-dx,y:cy+dy},{x:cx+dx,y:cy-dy}]); }
/* ---- 스냅샷 (방장 → 도전자) ---- */
function tvSnap(){ if(!tvOn()) return null; const X=TM.x, r=v=>Math.round(v);
  return {c:X.cart?[Math.round(X.cart.u*1000),X.cart.n[0],X.cart.n[1]]:0,v:X.vault?[r(X.vault.x),r(X.vault.y),X.vault.c,X.atk]:0,p:X.pts,st:X.storm,sd:X.sd?r(X.sd.r):0,
    rk:X.rk.map(q=>[r(q.x),r(q.y),Math.sign(q.vx),Math.round(q.warn*10)]),wv:X.wv.map(w=>[w.k==='wheel'?1:2,r(w.x),r(w.y),r(w.vx),r(w.vy)]),cl:X.cl.map(c=>[r(c.x),r(c.y),c.team,c.own]),
    f:TM.F.map(f=>[Math.round((f.skCd||0)*10),f.bty||1,f.pts||0,f.hideT>0?1:0,f.slamT>0?1:0,Math.round((f.respT||0)*10)])}; }
function tvApply(m){ if(!m||!tvOn()) return; const X=TM.x;
  if(m.c){ X.cart=X.cart||{u:0.5,n:[0,0]}; X.cart.u=m.c[0]/1000; X.cart.n=[m.c[1],m.c[2]]; }
  if(m.v){ X.vault=X.vault||{}; Object.assign(X.vault,{x:m.v[0],y:m.v[1],c:m.v[2]}); X.atk=m.v[3]; }
  X.pts=m.p||X.pts; X.storm=m.st; if(m.sd){ X.sd=X.sd||{x:(AR.bx0+AR.bx1)/2,y:(AR.by0+AR.by1)/2}; X.sd.r=m.sd; } else X.sd=null;
  X.rk=(m.rk||[]).map(a=>({x:a[0],y:a[1],vx:a[2]*260,warn:a[3]/10,rot:a[0]/26,hit:[],life:1}));
  X.wv=(m.wv||[]).map(a=>({k:a[0]===1?'wheel':'rope',x:a[1],y:a[2],vx:a[3],vy:a[4],life:0.1,hit:[],team:-1}));
  X.cl=(m.cl||[]).map(a=>({x:a[0],y:a[1],team:a[2],own:a[3],vx:0,vy:0,life:1,ch:(TM.F[a[3]]||{}).ch}));
  (m.f||[]).forEach((a,i)=>{ const f=TM.F[i]; if(!f) return; f.skCd=a[0]/10; f.bty=a[1]; f.pts=a[2]; f.hideT=a[3]?0.2:0; f.slamT=a[4]?0.2:0; f.respT=a[5]/10; }); }
function tvGuestEv(e){ if(e[0]!=='tv') return false; const k=e[1];
  if(k==='sk'){ const f=TM.F[e[2]]; if(f){ f.comp=e[3]; tvSkFx(f); } }
  else if(k==='sl') tvSlamFx(e[2],e[3]);
  else if(k==='bt'){ const f=TM.F[e[2]]; if(f) text(f.x,f.y-80,'+'+e[3]+'★','#ffe34c',18,1.2); }
  else if(k==='sd'){ sfx.warn&&sfx.warn(); }
  return true; }
/* ---- 그리기 ---- */
function tvDrawGround(t){ if(!tvOn()) return; const X=TM.x, myT=TM.F[TM.my].team;
  if(X.mode==='cart'&&X.A){ ctx.save(); ctx.setLineDash([12,10]); ctx.lineDashOffset=-t*20; ctx.lineWidth=5; ctx.strokeStyle='rgba(255,226,110,.6)'; ctx.beginPath(); ctx.moveTo(X.A.x,X.A.y); ctx.lineTo(X.B.x,X.B.y); ctx.stroke(); ctx.restore(); }
  if(X.mode==='vault'&&X.A){ const home=X.atk?X.B:X.A; ctx.save(); ctx.beginPath(); ctx.ellipse(home.x,home.y,95,95*0.6,0,0,6.28); ctx.fillStyle=TEAMS[X.atk].soft; ctx.fill(); ctx.setLineDash([8,7]); ctx.lineWidth=3; ctx.strokeStyle=TEAMS[X.atk].col; ctx.stroke(); ctx.restore(); T('금고 도착 지점',home.x,home.y-64,11,TEAMS[X.atk].col,'center',3); }
  for(const r of X.rk) if(r.warn>0){ ctx.save(); ctx.globalAlpha=0.5+0.4*Math.sin(t*16); ctx.fillStyle='rgba(255,200,60,.35)'; ctx.fillRect(AR.bx0,r.y-28,AR.bx1-AR.bx0,56); ctx.strokeStyle='#ffd24a'; ctx.lineWidth=3; ctx.setLineDash([10,8]); ctx.strokeRect(AR.bx0,r.y-28,AR.bx1-AR.bx0,56); ctx.restore(); T(r.vx>0?'바위가 굴러와요 →':'← 바위가 굴러와요',(AR.bx0+AR.bx1)/2,r.y-34,12,'#fff4c8','center',3.4); }
  for(const f of TM.F) if(f.slamT>0&&f.alive){ ctx.save(); ctx.beginPath(); ctx.ellipse(f.slamX,f.slamY,110,110*0.62,0,0,6.28); ctx.fillStyle=f.team===myT?'rgba(255,200,80,.15)':'rgba(255,120,40,.22)'; ctx.fill(); ctx.lineWidth=3; ctx.setLineDash([7,6]); ctx.strokeStyle='#ff9f3a'; ctx.stroke(); ctx.restore(); }
  if(X.dark) for(const l of tvLamps()){ softShadow(ctx,l.x,l.y+4,12,4,0.3); rr(l.x-3,l.y-56,6,58,2); ctx.fillStyle='#5a4030'; ctx.fill(); ctx.beginPath(); ctx.arc(l.x,l.y-60,9,0,6.28); ctx.fillStyle='#ffd27a'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); } }
function tvDrawObj(list,t){ if(!tvOn()) return; const X=TM.x;
  if(X.mode==='cart'&&X.cart){ const c=tvCartPos(X.cart.u); list.push({y:c.y,f:()=>{ if(typeof a3DrawCart==='function') a3DrawCart(c,t,false); const n=X.cart.n; T('등불 수레 '+n[0]+' : '+n[1],c.x,c.y-98,11,X.cart.dir>0?TEAMS[0].col:(X.cart.dir<0?TEAMS[1].col:'#fff'),'center',3.4); }}); }
  if(X.mode==='vault'&&X.vault){ const v=X.vault; list.push({y:v.y+2,f:()=>{ ctx.save(); ctx.translate(v.x,v.y-(v.c>=0?26:0)); ctx.scale(1.5,1.5); if(typeof a1Vault==='function') a1Vault(0,0); ctx.restore(); if(v.c<0) T('금고',v.x,v.y-52,11,'#fff4c8','center',3); }}); }
  for(const r of X.rk) if(r.warn<=0) list.push({y:r.y,f:()=>{ softShadow(ctx,r.x,r.y+6,26,8,0.35); ctx.save(); ctx.translate(r.x,r.y-22); ctx.rotate(r.rot||0); ctx.beginPath(); ctx.arc(0,0,24,0,6.28); ctx.fillStyle='#b8644a'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle=INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-12,-6); ctx.lineTo(6,4); ctx.moveTo(4,-14); ctx.lineTo(10,-2); ctx.lineWidth=2; ctx.stroke(); ctx.restore(); }});
  for(const w of X.wv) list.push({y:w.y,f:()=>{ ctx.save(); ctx.translate(w.x,w.y-10); if(w.k==='wheel'){ ctx.rotate(B.t*12); ctx.beginPath(); ctx.arc(0,0,14,0,6.28); ctx.fillStyle='#8a5a34'; ctx.fill(); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); for(let k=0;k<6;k++){ ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(k*1.05)*12,Math.sin(k*1.05)*12); ctx.stroke(); } } else { ctx.rotate(Math.atan2(w.vy,w.vx)); ctx.beginPath(); ctx.moveTo(-30,0); ctx.quadraticCurveTo(-15,-6,0,0); ctx.lineWidth=3; ctx.strokeStyle='#ead9b0'; ctx.stroke(); ctx.beginPath(); ctx.arc(4,0,6,0,6.28); ctx.strokeStyle='#c9a86a'; ctx.stroke(); } ctx.restore(); }});
  for(const c of X.cl) list.push({y:c.y,f:()=>{ ctx.save(); ctx.globalAlpha=0.55+0.15*Math.sin(B.t*10); const g=ctx.createRadialGradient(c.x,c.y-14,2,c.x,c.y-14,30); g.addColorStop(0,'rgba(200,240,255,.9)'); g.addColorStop(1,'rgba(120,200,255,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(c.x,c.y-14,30,0,6.28); ctx.fill(); ctx.globalAlpha=0.5; drawHeroCh({x:c.x,y:c.y,aim:0,dx:1,dy:0,roll:0,inv:0,hurt:0,blink:1,recoil:0,step:B.t*8},B.t,{gun:'revolver'},c.ch||'hero'); ctx.restore(); }}); }
function tvDrawOver(f,mine){ if(!tvOn()) return; const X=TM.x; if(X.mode==='bounty'&&f.alive){ const n=f.bty||1; for(let i=0;i<n;i++) T('★',f.x+(i-(n-1)/2)*11,f.y-80,12,'#ffe34c','center',3); } if(f.hideT>0&&mine) T('숨는 중',f.x,f.y-80,10,'#e0e0ff','center',3); if(f.lassoT>0) T('포승줄!',f.x,f.y-90,10,'#ead9b0','center',3); }
function tvDrawSky(t){ if(!tvOn()) return; const X=TM.x; if(X.sd){ ctx.save(); ctx.beginPath(); ctx.rect(AR.bx0-400,AR.by0-400,AR.bx1-AR.bx0+800,AR.by1-AR.by0+800); ctx.arc(X.sd.x,X.sd.y,X.sd.r,0,6.28,true); ctx.fillStyle='rgba(120,60,160,.28)'; ctx.fill('evenodd'); ctx.beginPath(); ctx.arc(X.sd.x,X.sd.y,X.sd.r,0,6.28); ctx.setLineDash([14,10]); ctx.lineDashOffset=-t*30; ctx.lineWidth=4; ctx.strokeStyle='#d8b0ff'; ctx.stroke(); ctx.restore(); } }
function tvDrawScreen(me){ if(!tvOn()) return; const X=TM.x;
  if(X.dark){ const g=ctx; g.save(); const holes=[me].concat(TM.F.filter(f=>f.alive&&f.team===me.team&&f!==me)).map((f,i)=>({x:f.x,y:f.y-10,r:i?120:160})).concat(tvLamps().map(l=>({x:l.x,y:l.y-40,r:115}))); if(X.mode==='cart'&&X.cart){ const p=tvCartPos(X.cart.u); holes.push({x:p.x,y:p.y-30,r:130}); }
    g.beginPath(); g.rect(0,0,W,H); for(const h of holes){ g.moveTo(h.x-CAM.x+h.r,h.y-CAM.y); g.arc(h.x-CAM.x,h.y-CAM.y,h.r,0,6.28,true); } g.fillStyle='rgba(14,20,44,.66)'; g.fill('nonzero'); g.restore(); }
  if(X.storm>0){ ctx.save(); ctx.fillStyle='rgba(222,190,130,.5)'; ctx.fillRect(0,0,W,H); ctx.strokeStyle='rgba(255,240,200,.6)'; ctx.lineWidth=2; for(let i=0;i<40;i++){ const y=(i*37+B.t*90)%H, x=((i*113)+B.t*600)%(W+80)-40; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+40,y+6); ctx.stroke(); } ctx.restore(); T('모래바람! 멀리 안 보여요',W/2,H*0.24,14,'#fff4c8','center',4); }
  const md=tvMode(X.mode); let s=md.n;
  if(X.mode==='cart'&&X.cart) s+=' · '+(X.cart.u>0.5?TEAMS[0].short+' 쪽 '+Math.round((X.cart.u-0.5)*200)+'%':(X.cart.u<0.5?TEAMS[1].short+' 쪽 '+Math.round((0.5-X.cart.u)*200)+'%':'가운데'));
  if(X.mode==='vault') s+=' · 공격 '+TEAMS[X.atk||0].short+' · 라운드 '+Math.max(1,TM.round)+'/2';
  if(X.mode==='bounty') s+=' · 현상금 '+X.pts[0]+' : '+X.pts[1];
  T(s,W/2,H-(W<800?118:70),12,'#fff4c8','center',3.6);
  if(X.sd) T('서든데스! 고리 밖은 아파요',W/2,H*0.3,16,'#e8c8ff','center',4);
  if(!me.alive&&me.respT>0) T('다시 나와요 · '+Math.ceil(me.respT)+'초',W/2,H*0.55,16,'#fff','center',4);
 }
function tvBtn(){ const me=TM&&TM.F[TM.my], C=me&&TV_COMP[me.comp], cd=me?me.skCd||0:0; return {id:'sk',x:W-262,y:H-196,r:27,key:'E',txt:cd>0?Math.ceil(cd)+'초':(C?C.sk.slice(0,5):'기술'),col:cd>0?'#bdb2a0':(C?C.col:'#ffe9a8')}; }
/* ---- 결과: MVP 포즈 · 오늘의 모드 보상 ---- */
function tvMvpHtml(mvp){ if(!mvp) return ''; let src=''; try{ const [c,x]=mkCanvas(150,150,2); withCtx(x,()=>{ ctx.save(); const g=ctx.createRadialGradient(75,80,6,75,80,80); g.addColorStop(0,'#fffbe0'); g.addColorStop(1,'#ffd76a'); ctx.fillStyle=g; ctx.fillRect(0,0,150,150); for(let i=0;i<10;i++){ ctx.save(); ctx.translate(75,82); ctx.rotate(i*0.628); ctx.fillStyle='rgba(255,255,255,.5)'; ctx.fillRect(0,-4,90,8); ctx.restore(); } ctx.translate(75,104); ctx.scale(2.1,2.1); drawHeroCh({x:0,y:0,aim:-1.2,dx:0,dy:0,roll:0,inv:0,hurt:0,blink:1,recoil:0,step:0,punchT:0.2},0,{gun:mvp.f.gunId||'revolver'},mvp.f.ch||'hero'); ctx.restore(); }); src=c.toDataURL(); }catch(e){}
  return '<div id="tvMvp" style="display:flex;gap:10px;align-items:center;justify-content:center;margin:2px 0 6px"><img src="'+src+'" class="tvPose" style="width:96px;height:96px;border-radius:14px;border:3px solid #3b2a2a"><div style="text-align:left"><b style="font-size:17px">⭐ MVP · '+(mvp.f.slot===TM.my?'나':mvp.f.name)+'</b><br><span class="mini">'+['오늘도 마을은 내가 지킨다!','한 판 더?','별이 쏟아지는 밤이네!'][mvp.f.slot%3]+'</span></div></div>'; }
function tvReward(){ if(!tvOn()) return ''; const d=tvToday(); if(TM.x.mode!==d.mode) return ''; save.tvDay=save.tvDay||{}; if(save.tvDay[d.key]) return '<p class="mini" style="text-align:center;margin:2px 0">오늘의 모드 보상은 이미 받았어요</p>'; save.tvDay[d.key]=1; save.bank=(save.bank||0)+60; persist(); return '<p id="tvDaily" style="text-align:center;margin:2px 0;font-weight:900;color:#2f7a3f">오늘의 모드 보상 +$60!</p>'; }
/* ---- 로비: 모드 · 장소 · 동료 고르기 ---- */
function tvLobbyRow(host){ const o=tvOpts(), dm=tvToday().mode, myc=tvCompOk(save.tvComp);
  return '<div class="set"><span>모드'+(host?'':' (방장)')+'</span><div class="chips"><button class="chip" id="tvModeB">'+tvMode(TNET.role==='guest'?TNET.mode19||'elim':o.mode).n+(o.mode===dm&&TNET.role!=='guest'?' ☀':'')+' ▾</button><button class="chip" id="tvThB">'+TV_THEMES.find(x=>x.id===(TNET.role==='guest'?TNET.th19||'none':o.th)).n+' ▾</button><button class="chip" id="tvCompB">동료 · '+(myc?TV_COMP[myc].n:'캐릭터에 맞게')+' ▾</button></div></div>'; }
function tvPicker(kind){ const host=TNET.role==='host', dm=tvToday().mode; let h='<div class="board paper" style="max-width:620px"><div class="plank wood">'+(kind==='mode'?'모드 고르기':(kind==='th'?'장소 장치':'동료 고유 기술'))+'</div><div style="display:flex;flex-direction:column;gap:5px;max-height:60vh;overflow:auto">';
  if(kind==='mode') for(const m of TV_MODES) h+='<button class="chip tvPk" data-k="mode" data-v="'+m.id+'" style="text-align:left"><b>'+m.n+(m.id===dm?' ☀ 오늘의 모드 (+$60)':'')+'</b><br><span class="mini">'+m.d+'</span></button>';
  if(kind==='th') for(const m of TV_THEMES) h+='<button class="chip tvPk" data-k="th" data-v="'+m.id+'"><b>'+m.n+'</b></button>';
  if(kind==='comp'){ h+='<button class="chip tvPk" data-k="comp" data-v=""><b>캐릭터에 맞게 (자동)</b></button>'; for(const k of TV_COMP_IDS){ const C=TV_COMP[k]; h+='<button class="chip tvPk" data-k="comp" data-v="'+k+'" style="text-align:left"><b>'+C.n+' · '+C.sk+'</b> <span class="mini">쿨 '+C.cd+'초 · '+C.d+'</span></button>'; } h+='<button class="chip tvPk" data-k="sk" data-v="'+(save.tvSk===0?1:0)+'">'+(save.tvSk===0?'동료 기술 켜기':'동료 기술 끄기 (예전 대전)')+'</button>'; }
  h+='</div><button class="big sm" id="tvPkBack">← 로비로</button></div>'; showOv(h,'center');
  ov.querySelectorAll('.tvPk').forEach(b=>b.onclick=()=>{ sfx.click(); const k=b.dataset.k, v=b.dataset.v;
    if(k==='mode'&&host){ save.tvMode=tvModeOk(v); TNET.mode=save.tvMode; } if(k==='th'&&host){ save.tvTh=tvThemeOk(v); TNET.th=save.tvTh; }
    if(k==='comp'){ save.tvComp=tvCompOk(v); if(TNET.role==='guest') tmSendSel({comp:save.tvComp}); else if(TNET.slots&&TNET.slots[TNET.me]) TNET.slots[TNET.me].comp=save.tvComp; }
    if(k==='sk'&&host) save.tvSk=+v; persist(); if(host) tmLobbySync(); showTmLobby(); });
  $('tvPkBack').onclick=()=>{ sfx.click(); showTmLobby(); }; }
function tvLobbyBind(){ const host=TNET.role==='host'; const b1=$('tvModeB'), b2=$('tvThB'), b3=$('tvCompB'); if(b1) b1.onclick=()=>{ sfx.click(); if(host) tvPicker('mode'); }; if(b2) b2.onclick=()=>{ sfx.click(); if(host) tvPicker('th'); }; if(b3) b3.onclick=()=>{ sfx.click(); tvPicker('comp'); }; }
addEventListener('keydown',e=>{ if(SC==='tm'&&TM&&(e.key==='e'||e.key==='E')&&!e.repeat) tmPress('sk'); });
window.__tv={step:dt=>stepTM(dt),showTmLobby:()=>showTmLobby(),tvStepAll:dt=>stepTM(dt),TV_MODES,TV_THEMES,TV_COMP,tvToday,tvOpts,tvSkill,tvCompFor,tvPicker,tvCartPos,get TM(){ return TM; }};
// 테스트 도우미
window.__tvDmg=(o,d,src)=>tmDamage(o,d,src,false,null,null); window.__tvHid=(o,v)=>tvHidden(o,v); window.__tvSnap=()=>tvSnap(); window.__tvApply=m=>tvApply(m); window.__tvRocks=()=>AR.rocks; window.AR_bx=()=>AR.bx0+20; window.__tvAR=()=>AR;
