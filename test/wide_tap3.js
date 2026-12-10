const L=require('./lib.js'); const W=ms=>new Promise(r=>setTimeout(r,ms));
const SIM=`window.__ws=(sec)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(__st.SC!=='wild') break; __w.stepWild(0.025); } };window.__cl=()=>{ for(let i=0;i<6;i++){ const b=document.getElementById('bClose'); if(b) b.click(); else break; } };`;
(async()=>{ const out={};
 for(const w of [false,true]){ const A=await L.launch({journey:true,story:true,act1:true,road:true,a1w:true,vp:{width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true}}); const pg=A.pg;
  await pg.goto('file:///workspace/healngun-western-demo/v17/index.html'+(w?'?wide=1':'')); await W(900); await pg.evaluate(SIM);
  await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); __cl(); const S=__j.save; S.j.tut.move=1; S.a1={done:1,board:1,st:7,clue:[1,1,1],log:{board:1},v:1,bob:1,paid:1}; S.a2={st:3,v:1,fox:1,done:1}; const jo=S.w.jo; jo.boss=1; jo.seal=1; jo.comp=1; S.a3={st:1,v:1,met:1}; window.__freeze=true; __w.awEnter({map:'a3w'}); __ws(0.2); __w.WD.en=[]; });
  const fire=(type,id,x,y)=>pg.evaluate((type,id,x,y)=>{ document.getElementById('c').dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true})); },type,id,x,y);
  // hero moves right when stick dragged right from visual idle position
  const g=await pg.evaluate(()=>{ const r=document.getElementById('c').getBoundingClientRect(); return {l:r.left,t:r.top,k:r.width/__wide.W,hs:__wide.hs,H:__wide.H}; });
  const jx=g.l+(g.hs*112)*g.k, jy=g.t+(g.H-g.hs*88)*g.k;
  const h0=await pg.evaluate(()=>[__w.WD.h.x,__w.WD.h.y]);
  await fire('pointerdown',1,jx,jy); await fire('pointermove',1,jx+40*g.k,jy); await pg.evaluate(()=>{ window.__freeze=false; }); await W(500); await pg.evaluate(()=>{ window.__freeze=true; });
  const h1=await pg.evaluate(()=>[__w.WD.h.x,__w.WD.h.y]); await fire('pointerup',1,jx+40*g.k,jy);
  // roll button: story3 roll at W-88,H-84 -> visual
  const rb=await pg.evaluate(()=>{ const b=__ctS.btns().find(b=>b.id==='roll'); const k=__wide.hs; return b?{vx:__wide.W-k*(__wide.W-b.x), vy:__wide.H-k*(__wide.H-b.y), id:b.id}:null; });
  let roll=null; if(rb){ const cd0=await pg.evaluate(()=>__w.WD.h.rollCd); await fire('pointerdown',2,g.l+rb.vx*g.k,g.t+rb.vy*g.k); await W(80); roll=await pg.evaluate((c)=>__w.WD.h.roll>0||__w.WD.h.rollCd>c,{c:cd0}); await fire('pointerup',2,g.l+rb.vx*g.k,g.t+rb.vy*g.k); }
  out[w?'wide':'base']={heroDx:Math.round(h1[0]-h0[0]),heroDy:Math.round(h1[1]-h0[1]),rollBtn:rb&&{vx:Math.round(rb.vx),vy:Math.round(rb.vy)},rollTriggered:roll};
  await A.br.close(); }
 console.log(JSON.stringify(out)); })();
