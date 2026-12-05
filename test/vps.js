const {launch}=require('./lib');
(async()=>{
  for(const [w,h,n] of [[932,430,'932'],[1180,820,'ipad'],[667,375,'se']]){
    const {br,pg,errs,W}=await launch({vp:{width:w,height:h,deviceScaleFactor:1}});
    await pg.evaluate(()=>{ __cg.save.vs.unlock=3; __cg.save.bank=900; });
    await pg.evaluate(()=>__cg.showVsSelect()); await W(300); await pg.screenshot({path:`/tmp/vp_${n}_vsel.png`});
    await pg.evaluate(()=>{ __cg.toVillage(); }); await W(300); await pg.screenshot({path:`/tmp/vp_${n}_village.png`});
    await pg.evaluate(()=>{ __cg.startRun(); }); await W(1800); await pg.screenshot({path:`/tmp/vp_${n}_combat.png`});
    console.log(n,await pg.evaluate(()=>({W:__cg.W,iw:innerWidth,ih:innerHeight})),errs.length);
    await br.close();
  }
})();
