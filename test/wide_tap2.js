const L=require('./lib.js'); const W=ms=>new Promise(r=>setTimeout(r,ms));
const SIM=`window.__ws=(sec)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(__st.SC!=='wild') break; __w.stepWild(0.025); } };window.__cl=()=>{ for(let i=0;i<6;i++){ const b=document.getElementById('bClose'); if(b) b.click(); else break; } };`;
(async()=>{ const out={};
 for(const w of [false,true]){ const A=await L.launch({journey:true,story:true,act1:true,road:true,a1w:true,vp:{width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true}}); const pg=A.pg;
  await pg.goto('file:///workspace/healngun-western-demo/v17/index.html'+(w?'?wide=1':'')); await W(900); await pg.evaluate(SIM);
  await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); __cl(); const S=__j.save; S.j.tut.move=1; S.a1={done:1,board:1,st:7,clue:[1,1,1],log:{board:1},v:1,bob:1,paid:1}; S.a2={st:3,v:1,fox:1,done:1}; const jo=S.w.jo; jo.boss=1; jo.seal=1; jo.comp=1; S.a3={st:1,v:1,met:1}; window.__freeze=true; __w.awEnter({map:'a3w'}); __ws(0.2); __w.WD.en=[]; });
  const r=await pg.evaluate(()=>{ const r=document.getElementById('c').getBoundingClientRect(); return {l:r.left,t:r.top,k:r.width/__wide.W,hs:__wide.hs,H:__wide.H,W:__wide.W}; });
  const fire=(type,x,y)=>pg.evaluate((type,x,y)=>{ const c=document.getElementById('c'); c.dispatchEvent(new PointerEvent(type,{pointerId:7,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true})); },type,x,y);
  const st=()=>pg.evaluate(()=>__ctS.mv?{bx:Math.round(__ctS.mv.bx),by:Math.round(__ctS.mv.by),mv:__w.ctMove?__w.ctMove():null}:null);
  // joystick: touch at visual idle center, drag right 30 logical
  const jx=r.l+(r.hs*112)*r.k, jy=r.t+(r.H-r.hs*88)*r.k;
  await fire('pointerdown',jx,jy); await fire('pointermove',jx+30*r.k,jy); const s1=await st(); await fire('pointerup',jx+30*r.k,jy);
  // gun quick slot left top (34,100)
  const gx=r.l+r.hs*34*r.k, gy=r.t+r.hs*100*r.k;
  const ghit=null;
  // minimap tap (top right) -> world map opens?
  const mm=await pg.evaluate(()=>{ const q=__w.WD.miniRect; const k=__wide.hs; const vx=q.x+q.w/2-(__wide.W-(q.x+q.w/2))*(0), c={x:__wide.W-k*(__wide.W-(q.x+q.w/2)), y:k*(q.y+q.h/2)}; const r=document.getElementById('c').getBoundingClientRect(); return {c,ox:r.left,oy:r.top,kk:r.width/__wide.W}; });
  await fire('pointerdown',mm.ox+mm.c.x*mm.kk,mm.oy+mm.c.y*mm.kk); await W(300);
  const wm=await pg.evaluate(()=>!!(__w.WMS&&__w.WMS.open));
  out[w?'wide':'base']={stick:s1,gun:ghit,minimapOpens:wm};
  await A.br.close(); }
 console.log(JSON.stringify(out)); })();
