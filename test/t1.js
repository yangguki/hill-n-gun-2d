const {launch}=require('./lib');
(async()=>{
  const {br,pg,errs,W}=await launch();
  await pg.evaluate(()=>{ __cg.save.bank=3000; __cg.toVillage(); }); await W(500);
  await pg.screenshot({path:'/tmp/s_village.png'});
  await pg.evaluate(()=>{ __cg.startRun(); }); await W(2500);
  await pg.screenshot({path:'/tmp/s_battle.png'});
  console.log('ERRS',errs.length,errs.slice(0,6).join('\n'));
  await br.close();
})();
