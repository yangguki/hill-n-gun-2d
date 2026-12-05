// v7 단위 테스트: 외계 무기 6종의 기믹 + 우주선 보급 이벤트 (듀얼/캠페인)
const {launch}=require('./lib'); const inject=require('./inject');
let pass=0, fail=0; const chk=(name,ok,info)=>{ if(ok){ pass++; console.log('PASS',name,info!=null?'· '+info:''); } else { fail++; console.log('FAIL',name,info!=null?'· '+info:''); } };
(async()=>{
  const {br,pg,errs}=await launch({wait:700});
  await pg.evaluate(()=>{ __cg.save.vs.unlock=4; window.__freeze=true; }); await pg.evaluate(inject);
  const fresh=(map,rival,ufo)=>pg.evaluate((map,rival,ufo)=>{ const c=__cg; window.__freeze=true; window.__noUfo=!ufo; window.__ufoAt=ufo?0:null; window.__ufoId=null; window.__ufoR=1; window.__aiUfo=(ufo==='ai'); c.vsStart(rival||1,3,'revolver','none',map||'arena'); if(!ufo) for(let i=0;i<110;i++) c.stepVS(0.025); const V=c.VS,p=V.p,a=V.a,A=c.AR; if(!ufo){ V.bullets.length=0; a.spd=0; a.ai.cool=99; a.ai.lootR=0; a.hp=a.hpMax=9999; p.hp=p.hpMax=9999; a.rollCd=99; a.dynCd=99; p.x=A.cx-190; p.y=A.cy+125; a.x=A.cx+250; a.y=A.cy+125; } },map,rival,ufo);
  const run=(code)=>pg.evaluate((code)=>{ return (new Function('c',code))(__cg); },code);

  // ---- 1) 별방울 튕김총: 3번 튕기고 피해 80%씩
  await fresh('arena');
  let r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; a.x=A.cx-190; a.y=A.cy-140; a.spd=0; c.equipSp(p,'orb',12); p.mag=5; p.fireT=0; c.vsFire(p,0); const s=c.alB().sh[0]; s.life=20; const d0=s.d, ds=[], bcs=[]; let last=s.bc||0; for(let i=0;i<2000&&c.alB().sh.length;i++){ c.stepVS(0.01); a.hp=a.hpMax; if((s.bc||0)!==last){ last=s.bc||0; ds.push(+s.d.toFixed(2)); } } return {d0,ds,bc:s.bc,gone:c.alB().sh.length===0};`);
  chk('orb: 벽/엄폐에 3번 튕김',r.bc===3,JSON.stringify(r)); chk('orb: 튕길 때마다 피해 80%',r.ds.length===3&&Math.abs(r.ds[0]/r.d0-0.8)<0.02&&Math.abs(r.ds[2]/r.d0-0.512)<0.02,r.ds.join(',')); chk('orb: 4번째엔 사라짐',r.gone);
  r=await run(`const V=c.VS,p=V.p,a=V.a; p.fireT=0; p.mag=5; a.hp=a.hpMax=9999; a.x=p.x+160; a.y=p.y; c.vsFire(p,0); const hp0=a.hp; for(let i=0;i<60;i++){ c.stepVS(0.01); } return {dmg:hp0-a.hp, expect:p.gun.dmg*p.dmgMul};`);
  chk('orb: 맞으면 피해',r.dmg>0&&r.dmg<=r.expect*1.01+0.1,JSON.stringify(r));

  // ---- 2) 꼬마 별구멍포: 도착하면 중력우물, 끌어당김, 오므라들며 12 피해
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; c.equipSp(p,'hole',5); p.mag=2; p.fireT=0; a.x=A.cx+10; a.y=A.cy+125; p.x=A.cx-190; p.y=A.cy+125; c.vsFire(p,0); let well=null,i=0; for(;i<400;i++){ c.stepVS(0.01); a.hp=a.hpMax; if(c.alB().well){ well=c.alB().well; break; } } return {wellAt:!!well,t:i*0.01,hit:well&&Math.hypot(well.x-a.x,well.y-a.y)<30};`);
  chk('hole: 탄이 닿으면 우물 생성',r.wellAt,JSON.stringify(r));
  r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; const w=c.alB().well; a.x=w.x-55; a.y=w.y; const d0=Math.hypot(a.x-w.x,a.y-w.y); a.hp=a.hpMax=9999; const eb={own:0,x:w.x+50,y:w.y-20,vx:0,vy:80,d:0,life:2,r:4,sx:0,sy:0,range:999}; V.bullets.push(eb); const ang0=Math.atan2(eb.vy,eb.vx); for(let i=0;i<30;i++){ c.stepVS(0.01); a.hp=a.hpMax; } const d1=Math.hypot(a.x-w.x,a.y-w.y); const ang1=Math.atan2(eb.vy,eb.vx); const hp0=a.hp; a.hp=a.hpMax=9999; const left=w.t; for(let i=0;i<Math.ceil(left/0.01)+5;i++){ c.stepVS(0.01); } return {d0,d1,bend:Math.abs(ang1-ang0),gone:!c.alB().well,dmg:9999-a.hp,pull:d1<d0};`);
  chk('hole: 상대를 끌어당김',r.pull,`${r.d0.toFixed(1)}→${r.d1.toFixed(1)}`); chk('hole: 탄이 휘어짐',r.bend>0.05,r.bend.toFixed(2)); chk('hole: 1.2초 뒤 오므라들며 추가 피해 12',r.gone&&Math.abs(r.dmg-12)<2.1,'dmg '+r.dmg);

  // ---- 3) 수정 메아리총: 엄폐에 튕기고 +25%
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; a.x=A.cx-190; a.y=A.cy-140; c.equipSp(p,'crystal',16); p.mag=8; p.fireT=0; p.x=A.cx-190; p.y=A.cy+125; const rk=A.rocks.find(k=>k.k==='rock'); const ang=Math.atan2(rk.y-(p.y-6),rk.x-p.x); c.vsFire(p,ang); const L=c.alB().sh.slice(); const d0=L[0].d; for(let i=0;i<200;i++){ c.stepVS(0.005); a.hp=a.hpMax; } return {n:L.length,d0,echo:L.some(s=>s.ech),ratio:L.filter(s=>s.ech).map(s=>+(s.d/d0).toFixed(2)),bnc:L.map(s=>s.bc||0)};`);
  chk('crystal: 2발 발사',r.n===2,JSON.stringify(r)); chk('crystal: 엄폐에 튕김',Math.max(...r.bnc)>=1,r.bnc.join(',')); chk('crystal: 튕긴 뒤 피해 +25%',r.echo&&r.ratio.every(x=>Math.abs(x-1.25)<0.03),r.ratio.join(','));

  // ---- 4) 우주 젤리총: 웅덩이 · 이동/구르기 40% 느림 · 2.4초 · 초당 3 피해
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; c.equipSp(p,'goo',14); p.mag=6; p.fireT=0; a.x=A.cx+20; a.y=A.cy+125; c.vsFire(p,0); let pud=null; for(let i=0;i<300;i++){ c.stepVS(0.01); a.hp=a.hpMax; if(c.alB().pud.length){ pud=c.alB().pud[0]; break; } } if(!pud) return {pud:false}; a.x=pud.x; a.y=pud.y-8; a.hp=a.hpMax=9999; c.stepVS(0.01); const slow=c.slowMul(a); const hp0=a.hp; for(let i=0;i<110;i++){ a.x=pud.x; a.y=pud.y-8; c.stepVS(0.02); } const dmg=hp0-a.hp; a.x=pud.x+200; a.y=pud.y; for(let i=0;i<40;i++) c.stepVS(0.01); const slowAfter=c.slowMul(a); return {pud:true,slow,dmg,slowAfter,gone:c.alB().pud.length===0,r:pud.r};`);
  chk('goo: 웅덩이 생성',r.pud,JSON.stringify(r)); chk('goo: 웅덩이 위 이동 40% 느림 (x0.6)',r.slow===0.6,r.slow); chk('goo: 벗어나면 정상 속도',r.slowAfter===1,r.slowAfter); chk('goo: 약 2.4초 뒤 사라지고 초당 3 피해',r.gone&&r.dmg>=3&&r.dmg<=9.5,'dmg '+r.dmg);
  r=await run(`const V=c.VS,a=V.a,A=c.AR; a.x=A.cx+150; a.y=A.cy+125; a.rollCd=0; a.roll=0; a.slowT=0; const x0=a.x; c.vsRoll(a,1,0); for(let i=0;i<10;i++) c.stepVS(0.02); const free=a.x-x0; a.roll=0; a.rollCd=0; a.x=A.cx+150; a.slowT=9; const y0=a.x; c.vsRoll(a,1,0); for(let i=0;i<10;i++){ a.slowT=9; c.stepVS(0.02); } return {free,slowed:a.x-y0};`);
  chk('goo: 구르기도 느려짐',r.slowed<r.free*0.75&&r.slowed>0,JSON.stringify(r));

  // ---- 5) 별빛 광선총: 0.28초 펄스, 엄폐에 막힘
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; c.equipSp(p,'beam',8); p.mag=4; p.fireT=0; a.x=p.x+300; a.y=p.y; a.hp=a.hpMax=9999; c.vsFire(p,0); const b=c.alB().beam[0]; const dmg=9999-a.hp; const t0=b&&b.max; c.stepVS(0.2); const alive=c.alB().beam.length; c.stepVS(0.12); return {dmg,expect:p.gun.dmg*p.dmgMul,t0,alive,gone:c.alB().beam.length===0};`);
  chk('beam: 선 위 상대를 한 번에 맞춤',Math.abs(r.dmg-r.expect)<1,JSON.stringify(r)); chk('beam: 0.28초 펄스 후 사라짐',r.t0===0.28&&r.alive===1&&r.gone);
  r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; p.mag=4; p.fireT=0; a.hp=a.hpMax=9999; const rk={k:'rock',x:p.x+150,y:p.y,r:20,hp:2,maxHp:2,hit:0,blast:0}; A.rocks.push(rk); c.vsFire(p,0); const dmg=9999-a.hp; A.rocks.splice(A.rocks.indexOf(rk),1); return {dmg};`);
  chk('beam: 엄폐물에 막힘(뒤의 상대는 안 맞음)',r.dmg===0,JSON.stringify(r));

  // ---- 6) 꼬마 접시 소환기: 4번 찌릿 · 총으로 격추 · 주먹으로 날림
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; c.equipSp(p,'ufo',3); p.mag=1; p.fireT=0; a.x=A.cx+120; a.y=A.cy+125; a.spd=0; a.hp=a.hpMax=9999; c.vsFire(p,0); const d=c.alB().dr[0]; let zaps=0,seen=0; const hp0=a.hp; for(let i=0;i<500;i++){ c.stepVS(0.01); if(d.zaps<4-zaps) zaps=4-d.zaps; a.hp=Math.min(a.hp,a.hp); } return {has:!!d,zaps,dmg:hp0-a.hp,per:p.gun.dmg*p.dmgMul,gone:c.alB().dr.length===0};`);
  chk('ufo: 접시 소환',r.has); chk('ufo: 4번 찌릿',r.zaps===4&&Math.abs(r.dmg-4*r.per)<1,JSON.stringify(r)); chk('ufo: 4초 안팎 뒤 떠남',r.gone);
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; c.equipSp(p,'ufo',3); p.mag=1; p.fireT=0; a.x=A.cx+120; a.y=A.cy+125; a.spd=0; a.hp=a.hpMax=9999; c.vsFire(p,0); for(let i=0;i<40;i++) c.stepVS(0.01); const d=c.alB().dr[0]; V.bullets.push({own:1,x:d.x-30,y:d.y,sx:0,sy:0,vx:400,vy:0,d:1,life:1,r:4,range:999}); for(let i=0;i<20;i++) c.stepVS(0.01); return {down:d.gone>0||c.alB().dr.length===0};`);
  chk('ufo: 상대의 총에 맞으면 격추',r.down);
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; c.equipSp(p,'ufo',3); p.mag=1; p.fireT=0; a.x=A.cx+120; a.y=A.cy+125; a.spd=0; a.hp=a.hpMax=9999; c.vsFire(p,0); for(let i=0;i<40;i++) c.stepVS(0.01); const d=c.alB().dr[0]; a.punchCd=0; c.vsPunch(a); for(let i=0;i<40;i++) c.stepVS(0.01); return {down:d.gone>0||c.alB().dr.length===0};`);
  chk('ufo: 주먹으로 날려보냄',r.down);

  // ---- 7) 탄약 소진 → 기본 총 / 주먹으로 외계 총 떨어뜨리기
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; c.equipSp(p,'orb',2); const base=p.baseGun; p.mag=5; for(let k=0;k<2;k++){ p.fireT=0; c.vsFire(p,0); } return {sp:p.sp,backToBase:p.gun===base&&p.gunId===p.baseId};`);
  chk('alien: 탄약이 다하면 기본 총으로',r.sp===null&&r.backToBase,JSON.stringify(r));
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; c.equipSp(a,'crystal',16); a.x=A.cx+100; a.y=A.cy+125; p.x=a.x-40; p.y=a.y; a.spd=0; a.hp=a.hpMax=9999; p.punchCd=0; p.aim=0; c.vsPunch(p); for(let i=0;i<30;i++){ c.stepVS(0.02); a.x=p.x+40; a.y=p.y; } const d=A.drops.find(d=>d.id==='crystal'); return {sp:a.sp,drop:!!d};`);
  chk('alien: 주먹에 맞으면 외계 총을 떨어뜨림',r.sp===null&&r.drop,JSON.stringify(r));

  // ---- 8) 우주선 보급 이벤트 (듀얼): 모든 맵
  for(const map of ['arena','big','tall','divide']){
    await fresh(map,1,true);
    r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; const seq=[]; let landed=null,t=0; window.__lastSt=null; p.hp=p.hpMax=9999; a.hp=a.hpMax=9999; V.limit=9999; a.ai.cool=99; a.ai.ufoGo=false; a.ai.lootR=0;
      for(let i=0;i<2000;i++){ c.stepVS(0.025); t+=0.025; V.limit=9999; p.hp=p.hpMax=9999; a.hp=a.hpMax=9999; const u=c.B.ufo; if(u&&u.st!==window.__lastSt){ window.__lastSt=u.st; seq.push(u.st+'@'+t.toFixed(1)); } if(u&&u.landed&&!landed){ landed=A.rocks.filter(k=>k.alien).map(k=>({x:k.x,y:k.y,id:k.lootId,loot:k.loot})); } if(u&&u.st==='done') break; }
      return {seq,landed,left:A.rocks.filter(k=>k.alien).length,divy:A.div?A.cy:null,once:V.ufoCount};`);
    const okSeq=['warn','arrive','beam','hover','leave','live','rarrive','rbeam','rleave','done'].every(s=>r.seq.some(x=>x.startsWith(s+'@')));
    chk(`event[${map}]: 경고→도착→빔→착지→회수 순서`,okSeq,r.seq.join(' ')); chk(`event[${map}]: 외계 상자 생성(외계 총 들어있음)`,r.landed&&r.landed.length===(map==='divide'?2:1)&&r.landed.every(k=>k.loot&&['orb','hole','crystal','goo','beam','ufo'].includes(k.id)),JSON.stringify(r.landed));
    if(map==='divide') chk('event[divide]: 양쪽 편에 하나씩',r.landed&&r.landed.length===2&&Math.sign(r.landed[0].y-r.divy)!==Math.sign(r.landed[1].y-r.divy));
    chk(`event[${map}]: 안 부수면 25초 뒤 회수`,r.left===0); chk(`event[${map}]: 한 판에 한 번`,r.once===1,r.once);
    // 부수면 외계 총 드롭
    await fresh(map,1,true);
    r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; p.hp=p.hpMax=9999; a.hp=a.hpMax=9999; a.ai.ufoGo=false; a.ai.lootR=0; for(let i=0;i<400&&!(c.B.ufo&&c.B.ufo.landed);i++){ c.stepVS(0.025); V.limit=9999; p.hp=p.hpMax=9999; a.hp=a.hpMax=9999; } const ks=A.rocks.filter(k=>k.alien); if(!ks.length) return {none:true}; const k=ks[0]; const nrocks=A.rocks.length; c.vsBreak(k,0); for(let i=0;i<4;i++) c.stepVS(0.025); const d=A.drops.find(d=>['orb','hole','crystal','goo','beam','ufo'].includes(d.id)); return {drop:d&&d.id,navDirty:true,rocks:A.rocks.length,was:nrocks, stDone:c.B.ufo.st};`);
    chk(`event[${map}]: 부수면 외계 총이 떨어지고 이벤트 종료`,!!r.drop&&r.rocks===r.was-1,JSON.stringify(r));
  }
  // ---- 9) 상자 스폰이 AI도 노림 (듀얼) : AI가 외계 상자 쪽으로 가거나 줍는다
  let ai=0, aiN=3;
  for(let n=0;n<aiN;n++){
    await fresh('arena',2,'ai');
    r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; p.hp=p.hpMax=99999; a.hp=a.hpMax=99999; a.ai.ufoGo=true; V.limit=9999; p.x=A.sp.p.x; p.y=A.sp.p.y; let got=false,near=1e9; for(let i=0;i<2400;i++){ p.x=A.sp.p.x; p.y=A.sp.p.y; V.limit=9999; p.hp=p.hpMax=99999; a.hp=a.hpMax=99999; c.stepVS(0.025); const ks=A.rocks.find(k=>k.alien); if(ks) near=Math.min(near,Math.hypot(ks.x-a.x,ks.y-a.y)); if(a.sp&&c.isAlien(a.sp.id)){ got=true; break; } if(c.B.ufo.st==='done'&&!ks&&!A.drops.length) break; } return {got,near:Math.round(near),sp:a.sp&&a.sp.id};`);
    if(r.got) ai++; console.log('   AI trial',n,JSON.stringify(r));
  }
  chk('event: AI가 외계 상자를 노려 총을 얻음(3판 중 2판 이상)',ai>=2,ai+'/'+aiN);

  // ---- 10) 캠페인 이벤트
  await pg.evaluate(()=>{ window.__freeze=false; const c=__cg; c.save.guns.revolver=1; c.toVillage(); window.__noUfo=false; window.__ufoAt=0.5; c.startRun(); window.__freeze=true; });
  r=await run(`const seq=[]; let last=null,landed=0; for(let i=0;i<2200;i++){ c.step(0.025); const B=c.B, u=B&&B.ufo; if(B&&B.hero){ B.hero.hp=999; B.hero.inv=1; } if(u&&u.st!==last){ last=u.st; seq.push(u.st); } if(u&&u.landed&&!landed){ landed=c.AR.rocks.filter(k=>k.alien).length; } if(u&&u.st==='done') break; } return {seq,landed,left:c.AR.rocks.filter(k=>k.alien).length};`);
  chk('campaign: 이벤트 순서(경고→…→회수)',['warn','arrive','beam','hover','leave','live','rarrive','rbeam','rleave','done'].every(s=>r.seq.includes(s)),r.seq.join('>')); chk('campaign: 상자 착지·회수',r.landed===1&&r.left===0,JSON.stringify(r));
  await pg.evaluate(()=>{ window.__freeze=false; const c=__cg; c.toVillage(); window.__noUfo=false; window.__ufoAt=0.5; c.startRun(); window.__freeze=true; });
  r=await run(`for(let i=0;i<500&&!(c.B.ufo&&c.B.ufo.landed);i++){ c.step(0.025); c.B.hero.hp=999; c.B.hero.inv=1; } const k=c.AR.rocks.find(k=>k.alien); if(!k) return {none:true}; c.vsBreak(k,0); for(let i=0;i<5;i++) c.step(0.025); const d=c.AR.drops.find(d=>c.isAlien(d.id)); const h=c.B.hero; if(d){ for(let i=0;i<40&&!h.sp;i++){ h.x=d.x; h.y=d.y; c.step(0.025); c.B.hero.hp=999; } } return {drop:d&&d.id,eq:h.sp&&h.sp.id};`);
  chk('campaign: 상자를 부수면 외계 총 드롭 → 장착',!!r.drop&&r.eq===r.drop,JSON.stringify(r));
  // 캠페인 각 외계 무기 발사 (오류 없음 + 적에게 피해)
  for(const id of ['orb','hole','crystal','goo','beam','ufo']){
    await pg.evaluate(()=>{ window.__freeze=false; const c=__cg; c.toVillage(); window.__noUfo=true; c.startRun(); window.__freeze=true; });
    r=await run(`for(let i=0;i<120;i++){ c.step(0.025); c.B.hero.hp=999; } const h=c.B.hero; const es=c.B.enemies.filter(e=>!e.dead); if(!es.length) return {noEnemy:true}; const e=es[0]; c.equipSp(h,'${id}',20); h.mag=c.gunStats().mag; h.x=e.x; h.y=e.y+120; if(h.y>c.W) h.y=e.y-120; const hp0=e.hp; let sawFx=false; for(let k=0;k<6;k++){ h.fireT=0; if(h.mag<=0) h.mag=c.gunStats().mag; const e2=c.B.enemies.find(q=>!q.dead)||e; h.aim=Math.atan2(e2.y-h.y,e2.x-h.x); c.fireGun(); for(let i=0;i<60;i++){ c.step(0.025); c.B.hero.hp=999; h.x=e.x; h.y=e.y+120; } } const hit=c.B.enemies.some(q=>q.hp<q.maxHp)||c.B.enemies.length===0||c.B.killed>0; return {hit,id:'${id}'};`);
    chk(`campaign[${id}]: 발사하고 적이 피해를 입음`,r.hit,JSON.stringify(r));
  }
  console.log('ERRS',errs.length,errs.slice(0,8).join('\n'));
  chk('콘솔 오류 없음',errs.length===0);
  console.log(`\n결과: ${pass} 통과 / ${fail} 실패`);
  await br.close(); process.exit(fail?1:0);
})();
