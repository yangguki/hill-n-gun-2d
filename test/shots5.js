const {launch}=require('./lib'); const inject=require('./inject');
const OUT='/workspace/healngun-western-demo/v16/shots/';
(async()=>{
  const {br,pg,errs,W}=await launch({wait:900});
  const S=async(n)=>{ await W(150); await pg.screenshot({path:OUT+n+'.png'}); console.log('shot',n); };
  await pg.evaluate(()=>{ __cg.save.bank=1500; __cg.save.vs.unlock=4; window.__freeze=true; }); await pg.evaluate(inject);
  const start=(map,rival,setup)=>pg.evaluate((map,rival,setup)=>{ const c=__cg; window.__freeze=true; c.vsStart(rival,3,'revolver','none',map); for(let i=0;i<110;i++) c.stepVS(0.025); (new Function('c',setup))(c); },map,rival,setup);
  const run=(code)=>pg.evaluate((code)=>{ (new Function('c',code))(__cg); },code);
  const cam=";{ const q=c.VS.p,Z=c.AR; c.CAM.x=Math.max(0,Math.min(Z.ww-c.W,q.x-c.W/2)); c.CAM.y=Math.max(0,Math.min(Z.wh-400,q.y-400*0.55)); }";
  // 1) 상자 부수기 → 총 발견 (전설급 연출)
  await start('arena',1,"const V=c.VS,p=V.p,a=V.a,A=c.AR; const lk=A.rocks.find(k=>k.loot); p.x=lk.x-70; p.y=lk.y+30; a.x=A.cx+260; a.y=A.cy-120; a.rollCd=99; a.dynCd=99; a.ai.lootR=0; p.aim=Math.atan2(lk.y-p.y,lk.x-p.x); window.__lk=lk; for(let i=0;i<3;i++) c.stepVS(0.025);");
  await run("const V=c.VS,A=c.AR,lk=window.__lk; c.vsBreak(lk,0); for(let i=0;i<5;i++) c.stepVS(0.025);"+cam);
  await S('01-crate-break-reveals-gun');
  await run("for(let i=0;i<14;i++) c.stepVS(0.025);"+cam);
  await S('01b-gun-drop-glow');
  // 2) 줍기 → 장착 + 팝업
  await run("const V=c.VS,p=V.p,A=c.AR; const d=A.drops[A.drops.length-1]; window.__d=d; let n=0; while(!p.sp&&n<80){ p.x=d.x; p.y=d.y; c.stepVS(0.025); n++; } p.x+=0; for(let i=0;i<3;i++) c.stepVS(0.025); "+cam);
  await S('02-pickup-equipped');
  // 3) 주먹으로 총 떨어뜨리기
  await start('arena',2,"const V=c.VS,p=V.p,a=V.a,A=c.AR; let bx=0,by=0,bd=-1; for(let x=A.cx-200;x<=A.cx-40;x+=10) for(let y=A.cy-30;y<=A.cy+60;y+=10){ let m=1e9; for(const k of A.rocks) m=Math.min(m,Math.hypot(k.x-x,k.y-y)-k.r); for(const b of A.bushes) m=Math.min(m,Math.hypot(b.x-x,b.y-y)-(b.r||30)); if(m>bd){bd=m;bx=x;by=y;} } V.bullets.length=0; c.equipSp(a,'gat',60); a.spd=0; a.hp=a.hpMax; p.x=bx-17; p.y=by; a.x=p.x+34; a.y=p.y; p.aim=0; a.aim=Math.PI; p.punchCd=0; a.rollCd=99; a.dynCd=99; a.ai.lootR=0; a.stun=0; a.inv=0; a.roll=0; p.stun=0; V.bullets.length=0; c.vsPunch(p);");
  await run("for(let i=0;i<3;i++) c.stepVS(0.025);"+cam); await S('03a-punch-windup-hit');
  await run("c.VS.a.spd=0; for(let i=0;i<4;i++) c.stepVS(0.025);"+cam); await S('03b-punch-gun-flies-out');
  // 4a) 상대가 떨어진 총을 줍는다
  await run("const V=c.VS,a=V.a,A=c.AR; a.stun=0; a.spd=0; for(let i=0;i<10;i++) c.stepVS(0.025);"+cam); await S('04a-gun-on-ground-stun-stars');
  await start('arena',3,"const V=c.VS,p=V.p,a=V.a,A=c.AR; V.bullets.length=0; p.x=A.cx-170; p.y=A.cy+120; a.x=A.cx+200; a.y=A.cy+50; p.hp=p.hpMax=999; a.ai.lootR=400; const d=c.spawnDrop(a.x-95,a.y+20,'storm',{pop:false}); window.__a0={x:a.x,y:a.y}; window.__d=d; for(let i=0;i<1;i++) c.stepVS(0.025);");
  await run("const V=c.VS,a=V.a,p=V.p; const A0x=window.__a0.x-380, A0y=window.__a0.y+90; p.x=A0x; p.y=A0y; p.y=a.y+160; let n=0; while(!a.sp&&n<200){ p.x=A0x; p.y=A0y; c.stepVS(0.025); n++; } window.__n=n; for(let i=0;i<2;i++){ p.x=A0x; p.y=A0y; c.stepVS(0.025);} c.CAM.x=Math.max(0,Math.min(c.AR.ww-c.W,a.x-c.W/2)); c.CAM.y=Math.max(0,Math.min(c.AR.wh-400,a.y-400*0.55));"); await S('04b-enemy-picks-up-gun'); console.log('steps',await pg.evaluate(()=>[window.__n,!!__cg.VS.a.sp]));
  // 4c) 플레이어가 되찾기
  await start('arena',1,"const V=c.VS,p=V.p,a=V.a,A=c.AR; let bx=0,by=0,bd=-1; for(let x=A.cx-200;x<=A.cx-40;x+=10) for(let y=A.cy-30;y<=A.cy+60;y+=10){ let m=1e9; for(const k of A.rocks) m=Math.min(m,Math.hypot(k.x-x,k.y-y)-k.r); for(const b of A.bushes) m=Math.min(m,Math.hypot(b.x-x,b.y-y)-(b.r||30)); if(m>bd){bd=m;bx=x;by=y;} } V.bullets.length=0; a.x=A.cx+260; a.y=A.cy-130; a.ai.lootR=0; a.rollCd=99; a.dynCd=99; p.x=bx-17; p.y=by; p.hp=p.hpMax=999; c.equipSp(a,'snipe',12); a.spd=0; p.aim=0; a.x=p.x+34; a.y=p.y; p.punchCd=0; a.stun=0; a.inv=0; a.roll=0; c.vsPunch(p); for(let i=0;i<8;i++) c.stepVS(0.025);");
  await run("const V=c.VS,p=V.p,a=V.a,A=c.AR; V.a.spd=0; const d=A.drops[A.drops.length-1]; for(let i=0;i<30;i++){ if(p.sp) break; p.x+= (d.x-p.x)*0.3; p.y+=(d.y-p.y)*0.3; a.x=p.x+120; a.y=p.y-60; c.stepVS(0.025);} for(let i=0;i<2;i++){ a.x=p.x+120; a.y=p.y-60; c.stepVS(0.025);} "+cam); await S('04c-player-regrabs-gun');
  // 5) 조작 레이아웃(주먹 버튼)
  await start('big',1,"const V=c.VS,p=V.p,A=c.AR; c.equipSp(p,'gold',20); V.a.x=A.cx+300; V.a.y=A.cy-200; for(let i=0;i<6;i++) c.stepVS(0.025);");
  await run("const V=c.VS,p=V.p,A=c.AR; p.hp=Math.floor(p.hpMax*0.8); c.stepVS(0.025);"+cam); await S('05-control-layout-punch-button');
  // 분리 맵: 양쪽 전리품 상자
  await start('divide',0,"const V=c.VS,p=V.p,a=V.a,A=c.AR; p.x=A.sp.p.x; p.y=A.sp.p.y; a.x=A.sp.a.x; a.y=A.sp.a.y; p.dx=p.dy=0;");
  await run("const V=c.VS,p=V.p,A=c.AR; const lk=A.rocks.find(k=>k.loot&&Math.sign(k.y-A.cy)===Math.sign(p.y-A.cy)); p.x=lk.x-120; p.y=lk.y+20; "+cam+" c.stepVS(0.025);"); await S('06-divide-loot-crate-own-side');
  // 캠페인: 전리품 상자 + 총 드롭
  await pg.evaluate(()=>{ window.__freeze=false; const c=__cg; c.save.guns.revolver=1; c.toVillage(); c.startRun(); window.__freeze=true; for(let i=0;i<40;i++) c.step(0.025); const h=c.B.hero, A=c.AR; const lk=A.rocks.find(k=>k.loot); h.x=lk.x-50; h.y=lk.y+20; for(let i=0;i<3;i++) c.step(0.025); c.vsBreak(lk,0); for(let i=0;i<7;i++) c.step(0.025); });
  await S('07-campaign-gun-drop');
  await pg.evaluate(()=>{ const c=__cg,h=c.B.hero,A=c.AR; const d=A.drops[A.drops.length-1]; if(d){ h.x=d.x-10; h.y=d.y; } for(let i=0;i<5;i++) c.step(0.025); });
  await S('07b-campaign-equipped');
  console.log('ERRS',errs.length,errs.slice(0,5).join('|')); await br.close();
})();
