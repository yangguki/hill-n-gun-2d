const {launch}=require('./lib'); const inject=require('./inject');
const OUT='/workspace/healngun-western-demo/v17/shots/fx2/';
(async()=>{
  const {br,pg,errs,W}=await launch({wait:900});
  const S=async(n)=>{ await W(80); await pg.screenshot({path:OUT+n+'.png'}); console.log('shot',n); };
  await pg.evaluate(()=>{ __cg.save.bank=1500; __cg.save.vs.unlock=4; window.__freeze=true; }); await pg.evaluate(inject);
  const start=(setup)=>pg.evaluate((setup)=>{ const c=__cg; window.__freeze=true; window.__noUfo=true; c.save.lowfx=false; c.vsStart(1,3,'revolver','none','arena'); for(let i=0;i<110;i++) c.stepVS(0.025); (new Function('c',setup))(c); },setup);
  const run=(code)=>pg.evaluate((code)=>{ (new Function('c',code))(__cg); },code);
  const cam=";{ const q=c.VS.p,Z=c.AR; c.CAM.x=Math.max(0,Math.min(Z.ww-c.W,q.x-c.W/2)); c.CAM.y=Math.max(0,Math.min(Z.wh-400,q.y-400*0.55)); }";
  const fire=async(name,id,n,gap,dist)=>{
    dist=dist||340;
    await start(`const V=c.VS,p=V.p,a=V.a,A=c.AR; V.bullets.length=0; a.spd=0; a.ai.cool=99; a.ai.lootR=0; a.hp=a.hpMax=9999; p.hp=p.hpMax=9999; p.x=A.cx-190; p.y=A.cy+125; a.x=A.cx-190+${dist}; a.y=A.cy+125; p.aim=0; a.aim=Math.PI; a.rollCd=99; a.dynCd=99; c.equipSp(p,'${id}',99); p.mag=p.gun.mag;`);
    await run(`const V=c.VS,p=V.p,a=V.a; for(let k=0;k<${n};k++){ p.fireT=0; if(p.mag<=0) p.mag=p.gun.mag; p.aim=0; a.x=Math.max(a.x,p.x+120); a.hp=a.hpMax; c.vsFire(p,0); if(k<${n}-1) for(let i=0;i<${gap};i++){ a.hp=a.hpMax; a.spd=0; c.stepVS(0.018); } } a.hp=a.hpMax; c.stepVS(0.016);`+cam);
    await S(name);
  };
  await fire('01-steel','steel',3,2);
  await fire('02-silver','silver',2,2,280);
  await fire('03-gold','gold',3,2);
  await fire('04-storm','storm',2,2,280);
  await fire('05-snipe','snipe',1,1,400);
  await fire('06-twin','twin',6,1);
  await fire('07-gat','gat',10,1);
  await fire('10-orb','orb',1,1,300);
  await fire('11-hole','hole',1,1,260);
  await fire('12-crystal','crystal',1,1);
  await fire('13-goo','goo',1,1,260);
  await fire('14-beam','beam',1,1,360);
  await fire('15-ufo','ufo',1,1,300);
  // 착탄이 보이게, 한 박자 뒤
  await start(`const V=c.VS,p=V.p,a=V.a,A=c.AR; V.bullets.length=0; a.spd=0; a.ai.cool=99; a.ai.lootR=0; a.hp=a.hpMax=9999; p.hp=p.hpMax=9999; p.x=A.cx-190; p.y=A.cy+125; a.x=A.cx+80; a.y=A.cy+125; p.aim=0; a.rollCd=99; a.dynCd=99; c.equipSp(p,'hole',99); p.mag=p.gun.mag;`);
  await run(`const V=c.VS,p=V.p,a=V.a; p.fireT=0; c.vsFire(p,0); for(let i=0;i<70;i++){ a.hp=a.hpMax; a.spd=0; c.stepVS(0.02);} `+cam);
  await S('11b-hole-well-swirl');
  console.log('ERRS',errs.length,errs.slice(0,6).join('\n'));
  await br.close();
})();
