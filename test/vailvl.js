// v13 봇 난이도 균형: 방장(사람 자리)은 보통 봇이 대신 조작(__tmBot), 빈 자리 봇은 선택한 난이도
// 사용: node vailvl.js [판수=16]
const puppeteer=require('puppeteer-core');
const N=+(process.argv[2]||16);
(async()=>{
  const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu']});
  const pg=await br.newPage(); await pg.setViewport({width:844,height:390});
  const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.evaluateOnNewDocument(()=>{ window.__bridge3=true; window.__tmBot=true; window.__tmLimit=60; window.__noAILoot=true; });
  await pg.goto('file:///workspace/healngun-western-demo/v14/index.html'); await new Promise(r=>setTimeout(r,800));
  const out=await pg.evaluate((N)=>{
    const X=window.__tm; window.__freeze=true; const res={};
    for(const lv of X.TM_AI.map(a=>a.id)){
      res[lv]={};
      for(const sz of [[1,1],[1,2],[1,3]]){
        const wins=[0,0,0]; let rounds=0, ms=0, mw=[0,0], draws=0;
        for(let m=0;m<N;m++){
          window.__aiLv=lv; X.tmCreate(true); X.tmResize(sz[0],sz[1]); X.TNET.ai=lv; X.tmStartGame();
          let g=0; const t0=performance.now();
          while(X.TM&&X.TM.phase!=='mend'&&g<40*60*8){ X.stepTM(1/40); g++; }
          ms+=performance.now()-t0;
          for(const l of X.TM.log) if(l.win!=null){ wins[l.win<0?2:l.win]++; rounds++; }
          const sc=X.TM.score; if(sc[0]===sc[1]) draws++; else mw[sc[0]>sc[1]?0:1]++;
          X.tmQuit();
        }
        const rw=wins[0]+wins[1]||1, mwN=mw[0]+mw[1]||1;
        res[lv][sz.join('v')]={roundWins:wins,roundPct:[+(100*wins[0]/rw).toFixed(1),+(100*wins[1]/rw).toFixed(1)],
          matchWins:mw,matchPct:+(100*mw[0]/mwN).toFixed(1),draws,msPerMatch:Math.round(ms/N)};
      }
    }
    return res;
  },N);
  for(const lv of Object.keys(out)){ console.log('==',lv); for(const k of Object.keys(out[lv])) console.log(k,JSON.stringify(out[lv][k])); }
  console.log('errs',errs.length,errs.slice(0,3));
  await br.close();
})();
