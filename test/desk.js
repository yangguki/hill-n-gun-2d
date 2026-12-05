const {launch}=require('./lib');
(async()=>{
  const {br,pg,errs,W}=await launch({vp:{width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false}});
  await pg.click('#goStart'); await W(200);
  await pg.evaluate(()=>{ __cg.toVillage(); __cg.startRun(); }); await W(2200);
  const st=()=>pg.evaluate(()=>{const h=__cg.B.hero; return {x:Math.round(h.x),y:Math.round(h.y),mag:h.mag,rl:+h.reload.toFixed(2),rollCd:+h.rollCd.toFixed(2),dyn:+h.dynCd.toFixed(2),n:__cg.B.dyn.length,bul:__cg.B.bullets.length}});
  console.log('start',await st());
  await pg.keyboard.down('KeyD'); await W(500); await pg.keyboard.up('KeyD'); console.log('after D',await st());
  await pg.mouse.move(900,300); await pg.mouse.down(); await W(500); await pg.mouse.up(); console.log('after fire',await st());
  await pg.keyboard.press('KeyR'); await W(150); console.log('R',await st());
  await W(1500); console.log('after reload',await st());
  await pg.keyboard.down('KeyA'); await pg.keyboard.press('Space'); await W(100); console.log('roll',await st()); await pg.keyboard.up('KeyA');
  await pg.keyboard.press('KeyQ'); await W(200); console.log('Q dyn',await st());
  await pg.mouse.click(500,200,{button:'right'}); await W(200); console.log('rclick',await st());
  await pg.keyboard.press('KeyP'); await W(200); await pg.screenshot({path:'/tmp/desk_pause.png'}); console.log('paused',await pg.evaluate(()=>document.getElementById('ov')&&document.getElementById('ov').className));
  console.log('ERRS',errs.length,errs.slice(0,3).join('|')); await br.close();
})();
