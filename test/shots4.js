const {launch}=require('./lib'); const inject=require('./inject');
const OUT='/workspace/healngun-western-demo/v15/shots/';
(async()=>{
  const {br,pg,errs,W}=await launch({wait:900});
  const S=async(n)=>{ await W(120); await pg.screenshot({path:OUT+n+'.png'}); console.log('shot',n); };
  await pg.evaluate(()=>{ __cg.save.bank=1500; __cg.save.vs.unlock=4; for(const g of['rifle','shotgun','dual']) __cg.save.guns[g]=1; __cg.save.vs.sel={rival:1,fmt:3,gun:'revolver',perk:'none',map:'big'}; window.__freeze=true; });
  await pg.evaluate(inject);
  await pg.evaluate(()=>__cg.showVsSelect()); await S('01-map-select');
  // 맵 4종 플레이 화면
  const play=async(map,rival,steps,setup,name)=>{
    await pg.evaluate((map,rival,steps,setup)=>{ const c=__cg, IN=__in; window.__freeze=true; c.vsStart(rival,3,'revolver','none',map); for(let i=0;i<80;i++) c.stepVS(0.025);
      if(setup) (new Function('c','IN',setup))(c,IN);
      for(let i=0;i<steps;i++){ const V=c.VS,p=V.p,a=V.a; IN.move(Math.sin(i*0.06)*0.7,Math.cos(i*0.04)*0.5); IN.aim(Math.atan2(a.y-p.y,a.x-p.x),i%30<12&&c.vsSeen(a,p)&&Math.hypot(a.x-p.x,a.y-p.y)<p.gun.range); c.stepVS(0.025); } },map,rival,steps,setup);
    await S(name);
  };
  await play('arena',2,70,null,'02-map-arena');
  await play('big',1,0,"const p=c.VS.p, A=c.AR; p.x=A.cx-330; p.y=A.cy+120; c.VS.a.x=A.cx+120; c.VS.a.y=A.cy-170; for(let i=0;i<40;i++) c.stepVS(0.025);",'03-map-big');
  await play('tall',2,60,"const p=c.VS.p, A=c.AR; p.y=A.cy+190; c.VS.a.y=A.cy-30; c.VS.a.x=A.cx+40; for(let i=0;i<60;i++) c.stepVS(0.025);",'04-map-tall');
  await play('divide',3,0,"const p=c.VS.p,a=c.VS.a,A=c.AR,H=400; p.x=A.sp.p.x; p.y=A.sp.p.y; a.x=A.sp.a.x; a.y=A.sp.a.y; p.aim=Math.atan2(a.y-p.y,a.x-p.x); a.aim=Math.atan2(p.y-a.y,p.x-a.x); p.dx=p.dy=a.dx=a.dy=0; c.CAM.x=Math.max(0,Math.min(A.ww-c.W,p.x-c.W/2)); c.CAM.y=Math.max(0,Math.min(A.wh-H,p.y-H*0.70));",'05-map-divide');
  await play('divide',1,0,"const p=c.VS.p,a=c.VS.a,A=c.AR,H=400; p.x=A.cx-40; p.y=A.cy+90; a.x=A.cx+50; a.y=A.cy-95; p.aim=Math.atan2(a.y-p.y,a.x-p.x); a.aim=Math.atan2(p.y-a.y,p.x-a.x); p.dx=p.dy=a.dx=a.dy=0; c.CAM.x=Math.max(0,Math.min(A.ww-c.W,p.x-c.W/2)); c.CAM.y=Math.max(0,Math.min(A.wh-H,p.y-H*0.70));",'05b-divide-enemy-top');
  // 미니맵 + 화면 밖 적 표시
  await play('big',0,0,"const p=c.VS.p, A=c.AR; p.x=A.cx+260; p.y=A.cy+60; c.VS.a.x=A.cx-260; c.VS.a.y=A.cy-300; for(let i=0;i<60;i++) c.stepVS(0.025);",'06-minimap-offscreen-indicator');
  // 덤불 은신: 내가 덤불 안(반투명), 상대는 안 보임
  await play('arena',1,0,"const p=c.VS.p, a=c.VS.a, A=c.AR; const b=A.bushes[0]; p.x=b.x; p.y=b.y; const b2=A.bushes[1]; a.x=b2.x; a.y=b2.y; p.rev=0; a.rev=0; for(let i=0;i<4;i++) c.stepVS(0.025); a.ai.last={x:p.x,y:p.y};",'07-bush-hidden-self-translucent');
  // 폭탄: 조준(전)
  await pg.evaluate(()=>{ const c=__cg, IN=__in; window.__freeze=true; c.vsStart(0,3,'revolver','none','arena'); for(let i=0;i<80;i++) c.stepVS(0.025); const V=c.VS,p=V.p,A=c.AR; p.x=A.cx-170; p.y=A.cy+60; V.a.x=A.cx+260; V.a.y=A.cy-110; p.dynCd=0; V.a.dynCd=99;
    const tg=A.rocks.find(k=>k.k==='crate'); window.__tg=tg; for(let i=0;i<4;i++) c.stepVS(0.025);
    const ang=Math.atan2(tg.y-p.y,tg.x-p.x), dist=Math.hypot(tg.x-p.x,tg.y-p.y); const l=(dist-60)/2.6+16; const b={x:c.W-86,y:210}; c.touchSim('pointerdown',23,b.x,b.y); c.touchSim('pointermove',23,b.x+Math.cos(ang)*l,b.y+Math.sin(ang)*l); c.stepVS(0.025); });
  await S('08a-dynamite-before-aim');
  await pg.evaluate(()=>{ const c=__cg; c.touchSim('pointerup',23,0,0); for(let i=0;i<28;i++) c.stepVS(0.025); });   // 던지는 중 (착탄 예고)
  await S('08b-dynamite-incoming');
  await pg.evaluate(()=>{ const c=__cg; for(let i=0;i<4;i++) c.stepVS(0.025); });
  await S('08c-dynamite-exploding');
  await pg.evaluate(()=>{ const c=__cg; for(let i=0;i<22;i++) c.stepVS(0.025); });
  await S('08d-dynamite-after-cover-destroyed');
  // 연쇄 TNT
  await pg.evaluate(()=>{ const c=__cg; window.__freeze=true; c.vsStart(0,3,'revolver','none','big'); for(let i=0;i<80;i++) c.stepVS(0.025); const V=c.VS,p=V.p,A=c.AR; const t=A.rocks.find(k=>k.k==='tnt'&&k.x<A.cx); p.x=t.x-150; p.y=t.y+40; V.a.x=A.cx+500; V.a.y=A.cy-400; for(let i=0;i<30;i++) c.stepVS(0.025); c.vsBreak(t,0); for(let i=0;i<8;i++) c.stepVS(0.025); });
  await S('09-tnt-chain-explosion');
  // 캠페인: 덤불/상자
  await pg.evaluate(()=>{ window.__freeze=false; const c=__cg; c.toVillage(); c.startRun(); window.__freeze=true; const IN=__in; for(let i=0;i<30;i++){ c.step(0.025); } const h=c.B.hero, bs=c.AR.bushes[0]; if(bs){ h.x=bs.x; h.y=bs.y; } for(let i=0;i<8;i++) c.step(0.025); });
  await S('10-campaign-bush-crates');
  console.log('ERRS',errs.length,errs.slice(0,5).join('|')); await br.close();
})();
