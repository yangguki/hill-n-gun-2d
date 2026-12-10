const L=require('./lib.js'); const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const out={};
 for(const w of [false,true]){ const A=await L.launch({journey:true,story:true,act1:true,road:true,a1w:true,vp:{width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true}}); const pg=A.pg;
 await pg.goto('file:///workspace/healngun-western-demo/v17/index.html'+(w?'?wide=1':'')); await W(900);
 await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); for(let i=0;i<6;i++){ const b=document.getElementById('bClose'); if(b) b.click(); else break; } const S=__j.save; S.j.tut.move=1; S.a1={done:1,board:1,st:7,clue:[1,1,1],log:{board:1},v:1,bob:1,paid:1}; S.a2={st:3,v:1,fox:1,done:1}; const jo=S.w.jo; jo.boss=1; jo.seal=1; jo.comp=1; S.a3={st:1,v:1,met:1}; window.__freeze=true; __w.awEnter({map:'a3w'}); for(let n=8;n-->0;) __w.stepWild(0.025); __w.WD.en=[]; });
 const g=await pg.evaluate(()=>{ const r=document.getElementById('c').getBoundingClientRect(); const k=__wide.hs; const p={x:34,y:100}; return {l:r.left,t:r.top,k:r.width/__wide.W,vx:k*p.x,vy:k*p.y,show:gQsShow()}; });
 const eq0=await pg.evaluate(()=>JSON.stringify(save.gear&&save.gear.eq&&save.gear.eq.gun&&save.gear.eq.gun.id||save.gear&&save.gear.eq));
 await pg.evaluate((x,y)=>{ const c=document.getElementById('c'); c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:6,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true})); c.dispatchEvent(new PointerEvent('pointerup',{pointerId:6,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true})); },g.l+g.vx*g.k,g.t+g.vy*g.k);
 await W(100);
 const eq1=await pg.evaluate(()=>JSON.stringify(save.gear&&save.gear.eq&&save.gear.eq.gun&&save.gear.eq.gun.id||save.gear&&save.gear.eq));
 const mv=await pg.evaluate(()=>!!__ctS.mv);
 out[w?'wide':'base']={show:g.show,changed:eq0!==eq1,moveStickStarted:mv};
 await A.br.close(); }
 console.log(JSON.stringify(out)); })();
