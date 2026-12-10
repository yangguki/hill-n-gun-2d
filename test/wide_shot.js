const L=require('./lib.js'), fs=require('fs');
const ROOT='/workspace/healngun-western-demo/v17/', SH=ROOT+'shots/wide/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f&&f()===true) break; if(__st.SC!=='wild') break; __w.stepWild(0.025); } return __w.WD; };
window.__bs=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ if(f&&f()===true) break; __boss.step(0.025); } return __boss.TB; };
window.__cl=()=>{ let n=0; for(let i=0;i<6;i++){ const b=document.getElementById('bClose'); if(b){ b.click(); n++; } else break; } return n; };
window.__safe=()=>{ const h=__w.WD.h; h.hp=h.maxHp; h.inv=1; };`;
(async()=>{
  const A=await L.launch({journey:true,story:true,act1:true,road:true,a1w:true,vp:{width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true}}); const pg=A.pg; const errs=[];
  pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{ if(m.type()==='error'&&!/favicon|ERR_FILE|net::/.test(m.text())) errs.push(m.text()); }); pg.on('dialog',d=>d.accept());
  const url=w=>'file:///workspace/healngun-western-demo/v17/index.html'+(w?'?wide=1':'');
  const setup=async(w)=>{ await pg.goto(url(w)); await W(900); await pg.evaluate(SIM);
    await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); __cl(); const S=__j.save; S.j.tut.move=1; S.a1={done:1,board:1,st:7,clue:[1,1,1],log:{board:1},v:1,bob:1,paid:1}; S.j.caught=Object.assign(S.j.caught||{},{0:1,1:1});
      S.a2={st:3,v:1,fox:1,done:1}; const jo=S.w.jo; jo.boss=1; jo.seal=1; jo.comp=1; jo.gold=1; jo.wit=1; jo.clue=[1,1,1]; S.a3={st:1,v:1,met:1}; window.__freeze=true; __w.awEnter({map:'a3w'}); }); };
  const shotW=async(n)=>{ await pg.evaluate(()=>{ if(__j.J) __j.J.toast=null; if(__w.WD) __w.WD.banner=null; if(__st.SC==='wild') __w.drawWild(performance.now()/1000); else if(__st.SC==='boss'){ __boss.TB.banner=null; __boss.draw(); } }); await W(380); await pg.screenshot({path:SH+n}); };
  const info={};
  for(const w of [false,true]){ const s=w?'_after':'_before';
    await setup(w);
    info['wild'+s]=await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; __w.tp(2300,1960); __ws(0.1); D.en=[]; return {map:D.map,cam:[Math.round(D.cam.x),Math.round(D.cam.y)],vs:__wide.vs,hs:__wide.hs}; });
    await shotW('wide'+s+'_phone.png');
    await pg.evaluate(()=>{ __w.tp(120,120); __ws(0.3); }); await shotW('wide_corner'+s+'_phone.png');
    info['boss'+s]=await pg.evaluate(()=>{ const S=__j.save; S.a3.st=2; for(const k of ['lamp','jar','cart']) __w.awSv().inc[k]=2; __w.tp(__w.A3_BOSS.x,__w.A3_BOSS.y+170); __ws(0.3); return {sc:__st.SC}; });
    await shotW('wide_boss'+s+'_phone.png');
    info['hub'+s]=await pg.evaluate(()=>{ __w.a3EnterHub('wild3'); __w.WD.tr=null; __w.WD.fadeIn=0; __w.tp(1100,1000); __ws(2.0); __w.WD.tr=null; __w.WD.fadeIn=0; return {map:__w.WD.map}; });
    await shotW('wide_hub'+s+'_phone.png');
  }
  console.log(JSON.stringify(info), 'errs', errs);
  await A.br.close();
})().catch(e=>{ console.log('ERR',e); process.exit(1); });
