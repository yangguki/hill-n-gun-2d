const L=require('./lib.js');
(async()=>{ const {br,pg,errs,W}=await L.launch();
 await pg.evaluate(()=>window.__cg&&0); await pg.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/시작|플레이/.test(x.textContent)); if(b) b.click(); }); await W(700);
 const has=await pg.evaluate(()=>!!document.getElementById('mNet'));
 await pg.screenshot({path:'/workspace/healngun-western-demo/v17/shots/net/00_modes.png'});
 if(has){ await pg.evaluate(()=>document.getElementById('mNet').click()); await W(600); await pg.screenshot({path:'/workspace/healngun-western-demo/v17/shots/net/01_menu.png'}); }
 console.log('mNet',has,'errs',errs); await br.close(); })();
