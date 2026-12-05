const {launch}=require('./lib');
(async()=>{
  const {br,pg,errs,W}=await launch();
  const r=await pg.evaluate(()=>{ const c=__cg; window.__freeze=true; c.save.vs.unlock=4; c.vsStart(1,3,'revolver','none','arena'); for(let i=0;i<110;i++) c.stepVS(0.025);
    const out=[]; for(const id of ['steel','silver','gold','storm','snipe','twin','gat','orb','hole','crystal','goo','beam','ufo']){ const p=c.VS.p,a=c.VS.a; c.equipSp(p,id,30); p.mag=p.gun.mag; p.fireT=0; a.x=p.x+150; a.y=p.y; a.hp=a.hpMax=999; try{ c.vsFire(p,0); for(let i=0;i<20;i++) c.stepVS(0.025); out.push(id+':ok'); }catch(e){ out.push(id+':ERR '+e.message); } }
    return out.join(' '); });
  console.log(r); console.log('ERRS',errs.length,errs.slice(0,6).join('\n'));
  await br.close();
})();
