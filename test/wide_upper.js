const L=require('./lib.js'); const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const out={};
 for(const w of [false,true]){ const A=await L.launch({journey:true,story:true,act1:true,road:true,a1w:true,vp:{width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true}}); const pg=A.pg;
 await pg.goto('file:///workspace/healngun-western-demo/v17/index.html'+(w?'?wide=1':'')); await W(900);
 await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); for(let i=0;i<6;i++){ const b=document.getElementById('bClose'); if(b) b.click(); else break; } const S=__j.save; S.j.tut.move=1; S.a1={done:1,board:1,st:7,clue:[1,1,1],log:{board:1},v:1,bob:1,paid:1}; S.a2={st:3,v:1,fox:1,done:1}; const jo=S.w.jo; jo.boss=1; jo.seal=1; jo.comp=1; S.a3={st:1,v:1,met:1}; window.__freeze=true; __w.awEnter({map:'a3w'}); for(let n=8;n-->0;) __w.stepWild(0.025); __w.WD.en=[]; });
 const g=await pg.evaluate(()=>{ const r=document.getElementById('c').getBoundingClientRect(); return {l:r.left,t:r.top,k:r.width/__wide.W,hs:__wide.hs,H:__wide.H}; });
 const fire=(type,x,y)=>pg.evaluate((type,x,y)=>{ document.getElementById('c').dispatchEvent(new PointerEvent(type,{pointerId:5,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true})); },type,x,y);
 // upper-left touch (logical 120,150)
 await fire('pointerdown',g.l+120*g.k,g.t+150*g.k);
 out[w?'wide':'base']=await pg.evaluate(()=>__ctS.mv?{bx:Math.round(__ctS.mv.bx),by:Math.round(__ctS.mv.by)}:null);
 await fire('pointerup',g.l+120*g.k,g.t+150*g.k);
 await A.br.close(); }
 console.log(JSON.stringify(out)); })();
