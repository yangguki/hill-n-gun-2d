const {launch}=require('./lib');
(async()=>{
  const {br,pg,errs,W}=await launch();
  await pg.evaluate(()=>{ __cg.showSettings(); }); await W(300); await pg.screenshot({path:'/tmp/ui_settings.png'});
  await pg.evaluate(()=>{ __cg.toVillage(); __cg.startRun(); }); await W(1500);
  await pg.evaluate(()=>{ __cg.togglePause(); }); await W(300); await pg.screenshot({path:'/tmp/ui_pause.png'});
  console.log(errs.length,errs[0]); await br.close();
})();
