const {launch}=require('./lib'); const inject=require('./inject');
const OUT='/workspace/healngun-western-demo/v17/shots/';
(async()=>{
  const {br,pg,errs,W}=await launch({wait:900});
  const S=async(n)=>{ await W(150); await pg.screenshot({path:OUT+n+'.png'}); console.log('shot',n); };
  await pg.evaluate(()=>{ __cg.save.bank=1500; __cg.save.vs.unlock=4; window.__freeze=true; }); await pg.evaluate(inject);
  const start=(map,rival,setup)=>pg.evaluate((map,rival,setup)=>{ const c=__cg; window.__freeze=true; window.__noUfo=true; c.vsStart(rival,3,'revolver','none',map); for(let i=0;i<110;i++) c.stepVS(0.025); (new Function('c',setup))(c); },map,rival,setup);
  const run=(code)=>pg.evaluate((code)=>{ (new Function('c',code))(__cg); },code);
  const cam=";{ const q=c.VS.p,Z=c.AR; c.CAM.x=Math.max(0,Math.min(Z.ww-c.W,q.x-c.W/2)); c.CAM.y=Math.max(0,Math.min(Z.wh-400,q.y-400*0.55)); }";
  // 공통: 플레이어가 총을 쏘고 상대는 먼 거리에서 가만히 서 있음
  const fireScene=async(name,id,n,gap,after,extra)=>{
    await start('arena',1,`const V=c.VS,p=V.p,a=V.a,A=c.AR; V.bullets.length=0; a.spd=0; a.ai.cool=99; a.ai.lootR=0; a.hp=a.hpMax=9999; p.hp=p.hpMax=9999; p.x=A.cx-190; p.y=A.cy+125; a.x=A.cx-190+${extra&&extra.dist||340}; a.y=A.cy+125; p.aim=0; a.aim=Math.PI; a.rollCd=99; a.dynCd=99; c.equipSp(p,'${id}',99); p.mag=p.gun.mag; window.__id='${id}';`);
    await run(`const V=c.VS,p=V.p,a=V.a; for(let k=0;k<${n};k++){ p.fireT=0; if(p.mag<=0) p.mag=p.gun.mag; p.aim=0; a.x=Math.max(a.x,p.x+120); c.vsFire(p,0); if(k<${n}-1) for(let i=0;i<${gap};i++){ a.hp=a.hpMax; a.spd=0; c.stepVS(0.025); } } a.hp=a.hpMax; c.stepVS(0.025);`+cam);
    await S(name+'-a-fire');
    await run(`const V=c.VS,p=V.p,a=V.a; for(let i=0;i<${after};i++){ a.hp=a.hpMax; a.spd=0; c.stepVS(0.025); }`+cam);
    await S(name+'-b-after');
  };
  await fireScene('01-fx-gold-revolver','gold',4,3,14,{dist:340});
  await fireScene('02-fx-storm-shotgun','storm',2,2,10,{dist:300});
  await fireScene('03-fx-gatling','gat',14,1,1);
  await fireScene('04-fx-sniper','snipe',2,4,9,{dist:380});
  await fireScene('05-fx-twin','twin',8,1,1);
  await fireScene('05b-fx-silver','silver',2,2,3);
  await fireScene('05c-fx-steel','steel',3,3,2);
  // 외계 무기
  await fireScene('10-alien-orb-bounce','orb',1,6,34);
  await fireScene('11-alien-hole-well','hole',1,18,66,{dist:300});
  await fireScene('12-alien-crystal','crystal',1,5,14);
  await fireScene('13-alien-goo-puddle','goo',1,10,60);
  await fireScene('14-alien-beam','beam',1,2,1,{dist:340});
  await fireScene('15-alien-ufo-drone','ufo',1,12,34);
  console.log('ERRS',errs.length,errs.slice(0,6).join('\n'));
  await br.close();
})();
