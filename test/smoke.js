const {launch}=require('./lib');
(async()=>{
  const {br,pg,errs,W}=await launch();
  await pg.screenshot({path:'/tmp/s_title.png'});
  await pg.click('#goStart'); await W(300); await pg.screenshot({path:'/tmp/s_modes.png'});
  console.log('SC',await pg.evaluate(()=>__cg.SC), 'W',await pg.evaluate(()=>__cg.W));
  console.log('ERRS',errs.length,errs.slice(0,6).join('\n'));
  await br.close();
})();
