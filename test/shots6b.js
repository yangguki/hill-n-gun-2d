const {launch}=require('./lib'); const inject=require('./inject');
const OUT='/workspace/healngun-western-demo/v14/shots/';
(async()=>{
  const {br,pg,errs,W}=await launch({wait:900});
  const S=async(n)=>{ await W(150); await pg.screenshot({path:OUT+n+'.png'}); console.log('shot',n); };
  await pg.evaluate(()=>{ __cg.save.bank=1500; __cg.save.vs.unlock=4; window.__freeze=true; }); await pg.evaluate(inject);
  const run=(code)=>pg.evaluate((code)=>{ return (new Function('c',code))(__cg); },code);
  const cam=";{ const q=c.VS.p,Z=c.AR; c.CAM.x=Math.max(0,Math.min(Z.ww-c.W,q.x-c.W/2)); c.CAM.y=Math.max(0,Math.min(Z.wh-400,q.y-400*0.55)); }";
  const ev=async(map,tag)=>{
    await run(`window.__noUfo=false; window.__ufoAt=0; window.__ufoR=1; window.__aiUfo=false; window.__ufoId='orb'; c.vsStart(1,3,'revolver','none','${map}'); const V=c.VS,p=V.p,a=V.a,A=c.AR; V.limit=9999; p.hp=p.hpMax=9999; a.hp=a.hpMax=9999; a.ai.cool=99; a.ai.lootR=0; let n=0; while(!(c.B.ufo&&c.B.ufo.st==='warn')&&n++<400){ c.stepVS(0.025); } for(let i=0;i<50;i++){ c.stepVS(0.025); V.limit=9999; }`+";{ const u=c.B.ufo; const s=u.ships[0]; const q=c.VS.p; c.CAM.x=Math.max(0,Math.min(c.AR.ww-c.W,s.sx-c.W/2)); c.CAM.y=Math.max(0,Math.min(c.AR.wh-400,s.sy-400*0.62)); }");
    await S(tag+'-1-warning-ring-banner');
    await run(`const V=c.VS; while(c.B.ufo.st==='warn') c.stepVS(0.025); for(let i=0;i<34;i++){ c.stepVS(0.025); V.limit=9999; }`+";{ const u=c.B.ufo; const s=u.ships[0]; c.CAM.x=Math.max(0,Math.min(c.AR.ww-c.W,s.sx-c.W/2)); c.CAM.y=Math.max(0,Math.min(c.AR.wh-400,s.sy-400*0.62)); }");
    await S(tag+'-2-saucer-arriving');
    await run(`const V=c.VS; while(c.B.ufo.st==='arrive') c.stepVS(0.025); for(let i=0;i<24;i++){ c.stepVS(0.025); V.limit=9999; }`+";{ const u=c.B.ufo; const s=u.ships[0]; c.CAM.x=Math.max(0,Math.min(c.AR.ww-c.W,s.sx-c.W/2)); c.CAM.y=Math.max(0,Math.min(c.AR.wh-400,s.sy-400*0.62)); }");
    await S(tag+'-3-beam-lowering-crate');
    await run(`const V=c.VS; while(c.B.ufo.st==='beam') c.stepVS(0.025); for(let i=0;i<12;i++){ c.stepVS(0.025); V.limit=9999; }`+";{ const u=c.B.ufo; const s=u.ships[0]; c.CAM.x=Math.max(0,Math.min(c.AR.ww-c.W,s.sx-c.W/2)); c.CAM.y=Math.max(0,Math.min(c.AR.wh-400,s.sy-400*0.62)); }");
    await S(tag+'-4-crate-landed-saucer-leaves');
  };
  await ev('arena','20-ufo-arena');
  await ev('divide','21-ufo-divide');
  // 외계 상자를 부수고 외계 총 획득
  await run(`const V=c.VS,p=V.p,A=c.AR; while(c.B.ufo.st!=='live') c.stepVS(0.025); const k=A.rocks.find(k=>k.alien); window.__k=k; c.vsBreak(k,0); for(let i=0;i<10;i++){ c.stepVS(0.025); V.limit=9999; }`+";{ const d=c.AR.drops[c.AR.drops.length-1]; c.CAM.x=Math.max(0,Math.min(c.AR.ww-c.W,d.x-c.W/2)); c.CAM.y=Math.max(0,Math.min(c.AR.wh-400,d.y-400*0.55)); }");
  await S('22-alien-crate-broken-drop');
  // 외계 무기 전투: 나(별방울) vs 샘(수정 메아리)
  await run(`window.__noUfo=true; window.__aiUfo=false; c.vsStart(2,3,'revolver','none','arena'); for(let i=0;i<110;i++) c.stepVS(0.025); const V=c.VS,p=V.p,a=V.a,A=c.AR; V.limit=9999; p.hp=p.hpMax=300; a.hp=a.hpMax=300; p.x=A.cx-170; p.y=A.cy+95; a.x=A.cx+170; a.y=A.cy-95; a.ai.lootR=0; c.equipSp(p,'orb',40); c.equipSp(a,'crystal',40); window.__ids=['orb','goo','hole','beam']; let t=0; for(let i=0;i<46;i++){ if(p.mag<=0) p.mag=p.gun.mag; if(p.fireT<=0&&i%5===0){ p.aim=Math.atan2(a.y-p.y,a.x-p.x); c.vsFire(p,p.aim); } p.hp=Math.max(p.hp,200); a.hp=Math.max(a.hp,200); c.stepVS(0.025); }`+cam);
  await S('30-alien-fight-orb-vs-crystal');
  await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; c.equipSp(p,'goo',40); c.equipSp(a,'hole',40); p.mag=p.gun.mag; a.mag=a.gun.mag; for(let i=0;i<60;i++){ if(p.mag<=0) p.mag=p.gun.mag; if(p.fireT<=0&&i%6===0){ p.aim=Math.atan2(a.y-p.y,a.x-p.x); c.vsFire(p,p.aim); } p.hp=Math.max(p.hp,200); a.hp=Math.max(a.hp,200); c.stepVS(0.025); }`+cam);
  await S('31-alien-fight-goo-vs-hole');
  await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; c.equipSp(p,'beam',40); c.equipSp(a,'ufo',40); p.mag=p.gun.mag; a.mag=a.gun.mag; a.x=A.cx+120; a.y=A.cy-95; p.x=A.cx-170; p.y=A.cy-95; for(let i=0;i<70;i++){ if(p.mag<=0) p.mag=p.gun.mag; if(a.mag<=0) a.mag=a.gun.mag; if(i%12===3){ p.fireT=0; p.aim=Math.atan2(a.y-p.y,a.x-p.x); c.vsFire(p,p.aim); } if(i===1||i===30){ a.fireT=0; a.aim=Math.atan2(p.y-a.y,p.x-a.x); c.vsFire(a,a.aim); } p.hp=Math.max(p.hp,200); a.hp=Math.max(a.hp,200); c.stepVS(0.025); }`+cam);
  await S('32-alien-fight-beam-vs-ufo');
  // 캠페인
  await pg.evaluate(()=>{ window.__freeze=false; const c=__cg; c.save.guns.revolver=1; c.toVillage(); window.__noUfo=false; window.__ufoAt=0.3; c.startRun(); window.__freeze=true; });
  await run(`let n=0; while(!(c.B.ufo&&c.B.ufo.st==='warn')&&n++<200){ c.step(0.025); c.B.hero.hp=999; } for(let i=0;i<50;i++){ c.step(0.025); c.B.hero.hp=999; }`);
  await S('40-campaign-ufo-warning');
  await run(`while(c.B.ufo.st==='warn'){ c.step(0.025); c.B.hero.hp=999; } for(let i=0;i<60;i++){ c.step(0.025); c.B.hero.hp=999; }`);
  await S('41-campaign-ufo-beam');
  await run(`while(c.B.ufo.st!=='live'){ c.step(0.025); c.B.hero.hp=999; } const k=c.AR.rocks.find(k=>k.alien); c.vsBreak(k,0); for(let i=0;i<8;i++){ c.step(0.025); c.B.hero.hp=999; } const d=c.AR.drops.find(d=>c.isAlien(d.id)); const h=c.B.hero; for(let i=0;i<40&&!h.sp;i++){ h.x=d.x; h.y=d.y; c.step(0.025); c.B.hero.hp=999; } for(let i=0;i<60;i++){ c.step(0.025); c.B.hero.hp=999; }`);
  await run(`const h=c.B.hero; c.equipSp(h,'${'crystal'}',20,true); h.mag=c.gunStats().mag; const e=c.B.enemies.find(q=>!q.dead); if(e){ for(let k=0;k<5;k++){ h.fireT=0; if(h.mag<=0) h.mag=c.gunStats().mag; h.aim=Math.atan2(e.y-h.y,e.x-h.x); c.fireGun(); for(let i=0;i<4;i++){ c.step(0.025); c.B.hero.hp=999; } } }`);
  await S('42-campaign-alien-weapon-firing');
  console.log('ERRS',errs.length,errs.slice(0,6).join('\n'));
  await br.close();
})();
