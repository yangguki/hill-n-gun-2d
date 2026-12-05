const {launch}=require('./lib'); const inject=require('./inject');
(async()=>{
  const {br,pg,errs,W}=await launch({wait:700});
  await pg.evaluate(()=>{ __cg.save.vs.unlock=4; __cg.save.vs.sel={rival:2,fmt:3,gun:'revolver',perk:'none',map:'big'}; __cg.showVsSelect(); }); await W(300);
  await pg.screenshot({path:'/tmp/m_sel.png'});
  for(const m of ['arena','big','tall','divide']){
    await pg.evaluate((m)=>{ __cg.vsStart(2,3,'revolver','none',m); const c=__cg; for(let i=0;i<100;i++) c.stepVS(0.025); },m); await W(300);
    await pg.screenshot({path:'/tmp/m_'+m+'.png'});
  }
  console.log('ERRS',errs.length,errs.slice(0,5).join('\n')); await br.close();
})();
