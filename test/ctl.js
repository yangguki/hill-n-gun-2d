// v9 조작 모드: 장전(자동/수동) × 발사(자동/조준) · 숨은 적 · 탭 사격 · 설정 UI 스크린샷
const {launch}=require('./lib');
const fs=require('fs');
const path=require('path');
const OUT=path.resolve(__dirname,'../shots/ctl');
fs.mkdirSync(OUT,{recursive:true});
const R=[]; const ok=(n,c,x)=>{ R.push([n,!!c]); console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?' · '+JSON.stringify(x):'')); };

(async()=>{
  const {br,pg,errs,W}=await launch({wait:800});
  await pg.evaluate(()=>{ window.__freeze=true; });
  const shot=async(name)=>{ await pg.screenshot({path:path.join(OUT,name+'.png')}); };

  // ---- 설정 UI ----
  const ui=await pg.evaluate(()=>{
    const c=__cg; c.showSettings();
    const rl=[...document.querySelectorAll('[data-rl]')].map(e=>e.dataset.rl+':'+e.textContent);
    const fm=[...document.querySelectorAll('[data-fm]')].map(e=>e.dataset.fm+':'+e.textContent);
    const onRl=document.querySelector('[data-rl].on')&&document.querySelector('[data-rl].on').dataset.rl;
    const onFm=document.querySelector('[data-fm].on')&&document.querySelector('[data-fm].on').dataset.fm;
    return {rl,fm,onRl,onFm,title:document.querySelector('.plank')&&document.querySelector('.plank').textContent,rlMode:c.rlMode(),fireMode:c.fireMode()};
  });
  ok('설정에 장전 2종', ui.rl.includes('manual:수동 장전')&&ui.rl.includes('auto:자동 장전'), ui.rl);
  ok('설정에 발사 3종', ui.fm.includes('auto:자동 발사')&&ui.fm.includes('aim:조준 발사')&&ui.fm.includes('hold:누르고 발사'), ui.fm);
  ok('기본값 수동 장전 · 누르고 발사', ui.onRl==='manual'&&ui.onFm==='hold'&&ui.rlMode==='manual'&&ui.fireMode==='hold', ui);
  await W(200); await shot('01_settings');

  const saved=await pg.evaluate(()=>{
    const c=__cg; document.querySelector('[data-rl="auto"]').click();
    document.querySelector('[data-fm="aim"]').click();
    return {rl:c.save.rlMode,fm:c.save.fireMode,ls:JSON.parse(localStorage.getItem('hillNGunWestern.v3')||'{}')};
  });
  ok('설정 변경이 localStorage에 저장', saved.rl==='auto'&&saved.fm==='aim'&&saved.ls.rlMode==='auto'&&saved.ls.fireMode==='aim', saved);

  // 대결 준비 화면에도 같은 옵션
  const vsui=await pg.evaluate(()=>{
    const c=__cg; c.save.vs.unlock=4; c.showVsSelect();
    return {rl:!!document.querySelector('[data-rl="auto"].on'), fm:!!document.querySelector('[data-fm="aim"].on')};
  });
  ok('대결 준비 화면에 같은 조작 설정', vsui.rl&&vsui.fm, vsui);
  await W(200); await shot('02_vs_select');

  // ---- 대결 헬퍼 ----
  const boot=async (rl,fm)=>{
    return pg.evaluate((rl,fm)=>{
      const c=__cg;
      c.setRlMode(rl); c.setFireMode(fm);
      c.vsStart(0,3,'revolver','none','arena');
      const V=c.VS, p=V.p, a=V.a;
      V.phase='fight'; V.pt=2; V.t=0;
      // 서로를 볼 수 있는 거리, AI는 멈춰 둠
      const A=c.AR; p.x=A.cx-80; p.y=A.cy+40; a.x=A.cx+80; a.y=A.cy+40;
      p.aim=0; a.aim=Math.PI; p.fireT=0; a.fireT=9; a.stun=9; a.mag=0; a.dynCd=99; a.spd=0;
      p.mag=p.gun.mag; p.reload=0; p.roll=0; p.inv=2; p.shotIdle=0;
      return {px:p.x,py:p.y,ax:a.x,ay:a.y,range:p.gun.range};
    },rl,fm);
  };
  const stepN=(n,dt)=>pg.evaluate((n,dt)=>{ const c=__cg; let shots=0, last=c.VS.bullets.length;
    for(let i=0;i<n;i++){ c.VS.a.stun=9; c.VS.a.spd=0; c.stepVS(dt); if(c.VS.bullets.length>last){ shots+=c.VS.bullets.length-last; last=c.VS.bullets.length; } }
    const p=c.VS.p, a=c.VS.a;
    return {shots, mag:p.mag, reload:p.reload, rlAuto:!!p.rlAuto, perf:!!p.perf, aim:p.aim, lock:!!(c.CT.lock), lockId:c.CT.lock&&c.CT.lock.id, seen:c.vsSeen(a,p), bullets:c.VS.bullets.length, idle:p.shotIdle, phase:c.VS.phase, hp:p.hp};
  },n,dt||0.025);

  // ---- 4 조합 ----
  const combos=[['manual','hold'],['manual','aim'],['auto','auto'],['auto','aim']];
  for(const [rl,fm] of combos){
    await boot(rl,fm);
    const r=await pg.evaluate((rl,fm)=>{
      const c=__cg;
      // 누르고: 스틱을 당긴 채 유지
      if(fm==='hold'){
        const W=c.W, bx=W-100, by=400-92;
        c.touchSim('pointerdown',12,bx,by); c.touchSim('pointermove',12,bx+40,by);
      }
      // 조준 발사: 당겨서 떼면 한 발
      if(fm==='aim'){
        const W=c.W, bx=W-100, by=400-92;
        c.touchSim('pointerdown',12,bx,by); c.touchSim('pointermove',12,bx+50,by);
        for(let i=0;i<8;i++) c.stepVS(0.025);
        c.touchSim('pointerup',12,bx+50,by);
      }
      let shots=0, last=c.VS.bullets.length;
      for(let i=0;i<48;i++){ c.VS.a.stun=9; c.stepVS(0.025); if(c.VS.bullets.length>last){ shots+=c.VS.bullets.length-last; last=c.VS.bullets.length; } }
      if(fm==='hold') c.touchSim('pointerup',12,0,0);
      return {shots, mag:c.VS.p.mag, mode:[c.rlMode(),c.fireMode()], err:c.SC!=='vs'};
    },rl,fm);
    ok('조합 '+rl+'/'+fm+' 대결에서 발사됨', r.shots>0&&!r.err, r);
  }

  // ---- 자동 장전: 빈 탄창 ----
  await boot('auto','hold');
  const ar1=await pg.evaluate(()=>{
    const c=__cg, p=c.VS.p; p.mag=0; p.reload=0; p.shotIdle=0;
    for(let i=0;i<8;i++){ c.VS.a.stun=9; c.stepVS(0.025); }
    return {reload:p.reload, rlAuto:!!p.rlAuto, max:p.reloadMax};
  });
  ok('자동 장전: 빈 탄창이면 바로 시작', ar1.reload>0&&ar1.rlAuto, ar1);

  // PERFECT 없음
  const arP=await pg.evaluate(()=>{
    const c=__cg, p=c.VS.p;
    // 노란 구간까지 진행 후 장전 버튼
    const need=0.5*p.rlBase;
    while(p.reload>0 && (p.reloadMax-p.reload)<need) c.stepVS(0.025);
    const before=p.reload; c.vsReload(p); // 수동 시도
    return {before, after:p.reload, perf:!!p.perf, mag:p.mag, rlAuto:!!p.rlAuto};
  });
  ok('자동 장전: PERFECT 없음 (버튼으로 즉시 완료 안 됨)', arP.after>0&&!arP.perf&&arP.after>=arP.before-0.05, arP);

  // 수동은 빈 탄창에 자동 시작 안 함
  await boot('manual','hold');
  const man=await pg.evaluate(()=>{
    const c=__cg, p=c.VS.p; p.mag=0; p.reload=0;
    for(let i=0;i<12;i++){ c.VS.a.stun=9; c.stepVS(0.025); }
    return {reload:p.reload};
  });
  ok('수동 장전: 빈 탄창이어도 버튼 전까지 대기', man.reload<=0, man);

  // 자동 장전: 잠시 안 쏘면
  await boot('auto','hold');
  const idle=await pg.evaluate(()=>{
    const c=__cg, p=c.VS.p; p.mag=3; p.reload=0; p.shotIdle=0; c.markShot(p);
    for(let i=0;i<20;i++){ c.VS.a.stun=9; c.stepVS(0.025); } // 0.5s, 아직 아님
    const mid=p.reload;
    for(let i=0;i<50;i++){ c.VS.a.stun=9; c.stepVS(0.025); } // +1.25s → 총 1.75s
    return {mid, later:p.reload, idle:p.shotIdle, mag:p.mag};
  });
  ok('자동 장전: 잠시 안 쏘면 남은 탄도 장전', idle.mid<=0&&idle.later>0, idle);

  // ---- 자동 발사: 숨은 적은 조준 안 함 ----
  await boot('manual','auto');
  const hid=await pg.evaluate(()=>{
    const c=__cg, V=c.VS, p=V.p, a=V.a, A=c.AR;
    const b=A.bushes[0];
    a.x=b.x; a.y=b.y; a.rev=0; a.hp=a.hpMax;
    // 92보다 멀리
    p.x=b.x-140; p.y=b.y; p.mag=p.gun.mag; p.fireT=0; p.reload=0;
    const inBush=!!c.bushAt(a);
    const seen0=c.vsSeen(a,p);
    const tg0=c.visibleFoe(p);
    const mag0=p.mag; const hp0=a.hp;
    for(let i=0;i<40;i++){ a.stun=9; a.rev=0; c.stepVS(0.025); }
    const shotsHidden=mag0-p.mag, hpHidden=hp0-a.hp;
    // 드러내면 쏴야 함
    a.rev=2; p.fireT=0;
    const seen1=c.vsSeen(a,p); const tg1=c.visibleFoe(p);
    const mag1=p.mag; const hp1=a.hp;
    for(let i=0;i<40;i++){ a.stun=9; a.rev=2; c.stepVS(0.025); }
    return {seen0,tg0:!!tg0,shotsHidden,hpHidden,seen1,tg1:!!tg1,shotsShown:mag1-p.mag,hpShown:hp1-a.hp,bush:inBush};
  });
  ok('자동 발사: 덤불에 숨은 적은 조준하지 않음', hid.bush&&!hid.seen0&&!hid.tg0&&hid.shotsHidden===0&&hid.hpHidden===0, hid);
  ok('자동 발사: 드러난 적은 조준·발사', hid.seen1&&hid.tg1&&hid.shotsShown>0, hid);

  // 자동 조준 표시 스크린샷
  await boot('manual','auto');
  await pg.evaluate(()=>{
    const c=__cg, V=c.VS, p=V.p, a=V.a, A=c.AR;
    p.x=A.cx-70; p.y=A.cy+30; a.x=A.cx+90; a.y=A.cy+20; a.rev=2; a.stun=9; p.fireT=0.5; p.mag=6;
    c.ctlIntent(p,false);
    for(let i=0;i<4;i++){ a.stun=9; p.fireT=0.4; c.stepVS(0.025); }
    c.tdraw();
  });
  await shot('03_auto_target');

  // ---- 조준 발사: 조준선 스크린샷 ----
  await boot('manual','aim');
  await pg.evaluate(()=>{
    const c=__cg, V=c.VS, p=V.p, a=V.a, A=c.AR;
    p.x=A.cx-60; p.y=A.cy+40; a.x=A.cx+100; a.y=A.cy+40; a.stun=9; p.fireT=1;
    const W=c.W, bx=W-100, by=400-92;
    c.touchSim('pointerdown',12,bx,by);
    c.touchSim('pointermove',12,bx+55,by-10);
    a.stun=9; c.stepVS(0.025); c.stepVS(0.025);
    c.tdraw();
  });
  await shot('04_aim_line');

  // ---- 조준 발사: 짧게 탭하면 가까운 적 ----
  await boot('manual','aim');
  const tap=await pg.evaluate(()=>{
    const c=__cg, V=c.VS, p=V.p, a=V.a, A=c.AR;
    p.x=A.cx-70; p.y=A.cy+30; a.x=A.cx+80; a.y=A.cy+25; a.rev=2; a.stun=9;
    p.aim=Math.PI/2; // 위쪽을 보고 있어도 탭은 적 쪽으로
    p.fireT=0; p.mag=p.gun.mag; V.bullets.length=0;
    const W=c.W, bx=W-100, by=400-92;
    const mag0=p.mag, hp0=a.hp; let first=null;
    c.touchSim('pointerdown',12,bx,by);
    c.touchSim('pointerup',12,bx,by); // 이동 없이 즉시 뗌 = 탭
    for(let i=0;i<16;i++){ a.stun=9; c.stepVS(0.025); if(!first&&V.bullets[0]) first={sx:V.bullets[0].sx,sy:V.bullets[0].sy,vx:V.bullets[0].vx,vy:V.bullets[0].vy}; }
    const b=first; let toward=false;
    if(b){ const want=Math.atan2((a.y-6)-b.sy,a.x-b.sx); const got=Math.atan2(b.vy,b.vx); let d=got-want; while(d>Math.PI)d-=Math.PI*2; while(d<-Math.PI)d+=Math.PI*2; toward=Math.abs(d)<0.35; }
    return {shots:mag0-p.mag, dmg:hp0-a.hp, toward, aim:p.aim, ang:b&&Math.atan2(b.vy,b.vx)};
  });
  ok('조준 발사: 짧게 탭하면 가까운 적을 향해 발사', (tap.shots>0||tap.dmg>0)&&tap.toward, tap);

  // 스틱을 떼서 조준 방향으로 발사 (탭이 아님)
  await boot('manual','aim');
  const rel=await pg.evaluate(()=>{
    const c=__cg, V=c.VS, p=V.p, a=V.a, A=c.AR;
    p.x=A.cx; p.y=A.cy+80; a.x=A.cx; a.y=A.cy-80; a.stun=9; p.fireT=0; p.mag=6; V.bullets.length=0;
    const W=c.W, bx=W-100, by=400-92;
    c.touchSim('pointerdown',12,bx,by);
    c.touchSim('pointermove',12,bx+60,by); // 오른쪽
    for(let i=0;i<12;i++) c.stepVS(0.025); // 길게 눌러 탭이 아니게
    const mag0=p.mag; let first=null;
    c.touchSim('pointerup',12,bx+60,by);
    for(let i=0;i<12;i++){ a.stun=9; c.stepVS(0.025); if(!first&&V.bullets[0]) first=V.bullets[0]; }
    const ang=first?Math.atan2(first.vy,first.vx):null;
    return {shots:mag0-p.mag, ang, right:ang!=null&&Math.abs(ang)<0.4};
  });
  ok('조준 발사: 스틱을 당겨 떼면 그 방향으로 발사', rel.shots>0&&rel.right, rel);

  // AI는 플레이어 자동 장전 설정을 따라가지 않음
  await boot('auto','auto');
  const ai=await pg.evaluate(()=>{
    const c=__cg, a=c.VS.a, p=c.VS.p;
    return {p:c.rlMode(p), a:c.rlMode(a), af:c.fireMode(a)};
  });
  ok('AI 장전/발사는 플레이어 설정의 영향을 받지 않음', ai.p==='auto'&&ai.a==='manual'&&ai.af==='hold', ai);

  const cons=errs.filter(e=>!/AudioContext|the operation is insecure|not allowed/i.test(String(e)));
  ok('콘솔 오류 없음', cons.length===0, cons.slice(0,5));

  const pass=R.filter(x=>x[1]).length, fail=R.filter(x=>!x[1]).length;
  console.log('RESULT', pass+'/'+(pass+fail), 'fail', fail);
  await br.close();
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
