const {launch}=require('./lib'); const inject=require('./inject');
(async()=>{
  const {br,pg,errs,W}=await launch({vp:{width:1180,height:820,deviceScaleFactor:1}});
  await pg.evaluate(inject);
  await pg.evaluate(()=>{ __cg.vsStart(3,5,'rifle','fast'); for(let i=0;i<80;i++) __cg.stepVS(0.025); const c=__cg; for(let i=0;i<60;i++){ __in.move(0.5,Math.sin(i/9)); __in.aim(0,true); c.stepVS(0.025);} }); await W(300);
  await pg.screenshot({path:'/tmp/ipad_vs.png'}); console.log(await pg.evaluate(()=>({W:__cg.W})),errs.length,errs[0]); await br.close();
})();
