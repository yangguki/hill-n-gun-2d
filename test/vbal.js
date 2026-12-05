// v13 대전 인원별 균형: 방장 혼자 + AI 봇 (모두 봇이 조작) 으로 빠르게 여러 판 → 팀별 라운드 승수
// 사용: node vbal.js N [bal=0.4]   (bal: 인원 적은 쪽 체력 보너스 계수를 임시로 바꿔 시험)
const puppeteer=require('puppeteer-core');
const N=+(process.argv[2]||10), BAL=process.argv[3];
(async()=>{
  const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu']});
  const pg=await br.newPage(); await pg.setViewport({width:844,height:390}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await pg.evaluateOnNewDocument((b)=>{ window.__bridge3=true; window.__tmBot=true; window.__tmLimit=60; window.__noAILoot=true; if(b!=null) window.__balK=+b; },BAL==null?null:BAL);
  await pg.goto('file:///workspace/healngun-western-demo/v16/index.html'); await new Promise(r=>setTimeout(r,800));
  const out=await pg.evaluate((N)=>{ const X=window.__tm; window.__freeze=true; const res={};
    for(const sz of [[1,1],[1,2],[2,1],[1,3],[3,1],[2,2],[2,3],[3,2],[3,3]]){
      const wins=[0,0,0], m0={w:[0,0],ko:0}; let rounds=0, ms=0, mw=[0,0];
      for(let m=0;m<N;m++){ X.tmCreate(true); X.tmResize(sz[0],sz[1]); X.tmStartGame(); let g=0; const t0=performance.now();
        while(X.TM&&X.TM.phase!=='mend'&&g<40*60*8){ X.stepTM(1/40); g++; }
        ms+=performance.now()-t0; for(const l of X.TM.log) if(l.win!=null){ wins[l.win<0?2:l.win]++; rounds++; }
        const sc=X.TM.score; if(sc[0]!==sc[1]) mw[sc[0]>sc[1]?0:1]++; X.tmQuit(); }
      res[sz.join('v')]={roundWins:wins,matchWins:mw,msPerMatch:Math.round(ms/N)}; }
    return res; },N);
  for(const k in out) console.log(k,JSON.stringify(out[k])); console.log('errs',errs.length,errs.slice(0,3)); await br.close();
})();
