// 3대3 팀 균형 확인: 방장 혼자 (봇 6명) 빠르게 여러 판 돌림
const puppeteer=require('puppeteer-core');
const map=process.argv[2]||'big3', N=+(process.argv[3]||12);
(async()=>{
  const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu']});
  const pg=await br.newPage(); await pg.setViewport({width:844,height:390}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await pg.evaluateOnNewDocument(()=>{ window.__bridge3=true; window.__tmBot=true; window.__tmLimit=60; });
  await pg.goto('file:///workspace/healngun-western-demo/v16/index.html'); await new Promise(r=>setTimeout(r,800));
  const r=await pg.evaluate((map,N)=>{ const X=window.__tm; window.__freeze=true; const wins=[0,0,0], dur=[]; let ms=0;
    for(let m=0;m<N;m++){ X.tmCreate(); X.TNET.map=map; X.tmStartGame(); let g=0; const t0=performance.now();
      while(X.TM&&X.TM.phase!=='mend'&&g<40*60*6){ X.stepTM(1/40); g++; }
      ms+=performance.now()-t0; for(const l of X.TM.log) if(l.win!=null){ wins[l.win<0?2:l.win]++; dur.push(l.t); } X.tmQuit(); }
    return {wins,avgRoundSec:dur.reduce((a,b)=>a+b,0)/dur.length,simMsPerMatch:ms/N}; },map,N);
  console.log(map,JSON.stringify(r),'errs',errs.length,errs.slice(0,3)); await br.close();
})();
