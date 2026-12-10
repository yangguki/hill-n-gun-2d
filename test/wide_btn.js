const L=require('./lib.js'); const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const out={};
 for(const w of [false,true]){ const A=await L.launch({journey:true,story:true,act1:true,road:true,a1w:true,vp:{width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true}}); const pg=A.pg;
 await pg.goto('file:///workspace/healngun-western-demo/v17/index.html'+(w?'?wide=1':'')); await W(900);
 await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); for(let i=0;i<6;i++){ const b=document.getElementById('bClose'); if(b) b.click(); else break; } const S=__j.save; S.j.tut.move=1; S.a1={done:1,board:1,st:7,clue:[1,1,1],log:{board:1},v:1,bob:1,paid:1}; S.a2={st:3,v:1,fox:1,done:1}; const jo=S.w.jo; jo.boss=1; jo.seal=1; jo.comp=1; S.a3={st:2,v:1,met:1}; window.__freeze=true; __w.awEnter({map:'a3w'}); for(const k of ['lamp','jar','cart']) __w.awSv().inc[k]=2; __w.tp(__w.A3_BOSS.x,__w.A3_BOSS.y+170); for(let n=12;n-->0;) __w.stepWild(0.025); });
 const btns=await pg.evaluate(()=>{ const k=__wide.hs; return {sc:__st.SC,b:__ctS.btns().map(b=>({id:b.id,vx:__wide.W-k*(__wide.W-b.x),vy:__wide.H-k*(__wide.H-b.y)}))}; });
 const g=await pg.evaluate(()=>{ const r=document.getElementById('c').getBoundingClientRect(); return {l:r.left,t:r.top,k:r.width/__wide.W}; });
 const res={sc:btns.sc,btns:btns.b.map(b=>b.id)};
 for(const b of btns.b.filter(b=>b.id==='roll')){ const r0=await pg.evaluate(()=>__boss.TB.h.rollCd); await pg.evaluate((x,y)=>{ document.getElementById('c').dispatchEvent(new PointerEvent('pointerdown',{pointerId:3,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true})); },g.l+b.vx*g.k,g.t+b.vy*g.k); await W(60);
   res.roll=await pg.evaluate((c)=>{ const h=__boss.TB.h; return h.roll>0||h.rollCd>c; },r0); }
 out[w?'wide':'base']=res; await A.br.close(); }
 console.log(JSON.stringify(out)); })();
