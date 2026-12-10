const L=require('./lib.js'); const W=ms=>new Promise(r=>setTimeout(r,ms));
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(__st.SC!=='wild') break; __w.stepWild(0.025); } };window.__cl=()=>{ for(let i=0;i<6;i++){ const b=document.getElementById('bClose'); if(b) b.click(); else break; } };`;
(async()=>{ const out={};
 for(const w of [false,true]){ const A=await L.launch({journey:true,story:true,act1:true,road:true,a1w:true,vp:{width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true}}); const pg=A.pg;
  await pg.goto('file:///workspace/healngun-western-demo/v17/index.html'+(w?'?wide=1':'')); await W(900); await pg.evaluate(SIM);
  const r=await pg.evaluate(async()=>{ __cg.showModes(); document.getElementById('mCamp').click(); __cl(); const S=__j.save; S.j.tut.move=1; S.a1={done:1,board:1,st:7,clue:[1,1,1],log:{board:1},v:1,bob:1,paid:1}; S.a2={st:3,v:1,fox:1,done:1}; const jo=S.w.jo; jo.boss=1; jo.seal=1; jo.comp=1; S.a3={st:1,v:1,met:1}; window.__freeze=true; __w.awEnter({map:'a3w'}); __ws(0.2);
    const m=document.getElementById('mini'), mr=m.getBoundingClientRect(), cv=document.getElementById('c').getBoundingClientRect();
    const hs=__wide.hs; const vis=(x,y)=>({x:x,y:y});
    const btns=__w.ctBtns?__w.ctBtns().map(b=>b.id):[];
    const g=typeof gQsPos==='function'?gQsPos():null;
    return {hs,miniDom:[Math.round(mr.width),Math.round(mr.height)],btnCss:Math.round(document.getElementById('pauseB').getBoundingClientRect().width),W:cv.width,btns,g}; });
  // touch on joystick: dispatch pointer at the visual idle stick position
  const t=await pg.evaluate(()=>{ const hs=__wide.hs; const vx=hs*112, vy=__wide.H-hs*88; __tm2=null; return {vx,vy}; });
  out[w?'wide':'base']=Object.assign(r,t); await A.br.close(); }
 console.log(JSON.stringify(out)); })();
