const {launch}=require('./lib'); const inject=require('./inject'); const fs=require('fs');
const OUT='/workspace/healngun-western-demo/v15/shots/';
(async()=>{
  const {br,pg,errs,W}=await launch({wait:900});
  const S=async(n)=>{ await W(350); await pg.screenshot({path:OUT+n+'.png'}); console.log('shot',n); };
  await pg.evaluate(()=>{ __cg.save.bank=1500; __cg.save.vs.unlock=3; __cg.save.guns.rifle=1; __cg.save.guns.shotgun=1; __cg.save.guns.dual=1; });
  await pg.evaluate(inject);
  await S('01-title');
  await pg.click('#goStart'); await S('02-mode-select');
  // 캠페인
  await pg.evaluate(()=>{ __cg.toVillage(); }); await S('02b-village');
  await pg.evaluate(()=>{ __cg.startRun(); });
  // 전투: 이동+사격 스틱을 쥔 채로
  await pg.evaluate(()=>{ const c=__cg, IN=__in; for(let i=0;i<260;i++){ const B=c.B,h=B.hero; let t=null,bd=1e9; for(const e of B.enemies){ if(e.dead||e.under) continue; const d=Math.hypot(e.x-h.x,e.y-h.y); if(d<bd){bd=d;t=e;} }
      IN.move(Math.sin(i*0.05)*0.8,-0.5); if(t) IN.aim(Math.atan2(t.y-h.y,t.x-h.x),true); else IN.aim(0,false); c.step(0.025); } });
  await S('03-campaign-combat');
  // 폭탄 조준 (드래그 중)
  await pg.evaluate(()=>{ const c=__cg, IN=__in; IN.aim(0,false); const h=c.B.hero; c.B.hero.dynCd=0; const b={x:c.W-86,y:210}; c.touchSim('pointerdown',23,b.x,b.y); c.touchSim('pointermove',23,b.x-40,b.y-26); for(let i=0;i<4;i++) c.step(0.025); });
  await S('04-dynamite-aim');
  await pg.evaluate(()=>{ const c=__cg; c.touchSim('pointerup',23,0,0); for(let i=0;i<20;i++) c.step(0.025); });
  await S('04b-dynamite-thrown');
  // 장전 (수동) — 탄을 비우고 장전바 확인
  await pg.evaluate(()=>{ const c=__cg, IN=__in; IN.release(); const h=c.B.hero; h.mag=2; IN.reload(); for(let i=0;i<14;i++) c.step(0.025); });
  await S('05-reload');
  await pg.evaluate(()=>{ const c=__cg, IN=__in; for(let i=0;i<50;i++) c.step(0.025); const h=c.B.hero; const el=h.reloadMax-h.reload; });
  await S('05b-reload-perfect-window');
  // 대결
  await pg.evaluate(()=>{ __cg.showModes(); }); await W(200);
  await pg.evaluate(()=>{ __cg.showVsSelect(); }); await S('06-duel-select');
  await pg.evaluate(()=>{ const sv=__cg.save.vs; sv.sel=Object.assign(sv.sel||{},{rival:2}); __cg.showVsSelect(); }); await S('06b-duel-select-ruby');
  await pg.evaluate(()=>{ __cg.vsStart(2,3,'revolver','none'); for(let i=0;i<64;i++) __cg.stepVS(0.025); });
  await S('07a-duel-intro');
  await pg.evaluate(()=>{ const c=__cg, IN=__in, p=c.VS.p; for(let i=0;i<140;i++){ const a=c.VS.a; IN.move(Math.sin(i*0.07)*0.7,Math.cos(i*0.05)*0.6); IN.aim(Math.atan2(a.y-p.y,a.x-p.x),i>40); c.stepVS(0.025); if(i===90&&p.dynCd<=0){ IN.dyn(0,150); } } });
  await S('07-duel-fight');
  await pg.evaluate(()=>{ const c=__cg, IN=__in; IN.release(); c.VS.a.hp=0; c.VS.p.hp=c.VS.p.hpMax*0.6; c.VS.a.hp=1; const a=c.VS.a,p=c.VS.p; c.VS.bullets.push({own:0,x:a.x-30,y:a.y,sx:a.x-60,sy:a.y,vx:520,vy:0,d:50,crit:false,life:1,r:4.5,range:380}); for(let i=0;i<14;i++) c.stepVS(0.025); });
  await S('08a-duel-round-end');
  await pg.evaluate(()=>{ const c=__cg; c.VS.score=[1,0]; for(let i=0;i<400&&c.SC==='vs';i++){ const V=c.VS; if(V.phase==='fight'){ V.a.hp=0; V.p.hp=Math.max(V.p.hp,50); c.vsKO&&0; c.stepVS(0.025); const b={own:0,x:V.a.x-20,y:V.a.y,sx:V.a.x-60,sy:V.a.y,vx:520,vy:0,d:90,life:1,r:4.5,range:380}; V.a.hp=1; V.a.inv=0; V.bullets.push(b); } c.stepVS(0.025); } });
  await W(300);
  console.log('SC',await pg.evaluate(()=>__cg.SC));
  await S('08-duel-result');
  // 세로 모드 회전 안내
  await pg.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true}); await W(500); await S('09-rotate-overlay-portrait');
  console.log('ERRS',errs.length,errs.slice(0,5).join('|'));
  await br.close();
})();
