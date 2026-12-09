const puppeteer=require('puppeteer-core');
exports.launch=async(opts={})=>{
  const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
  const pg=await br.newPage(); const vp=Object.assign({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},opts.vp||{}); await pg.setViewport(vp);
  const errs=[]; pg.on('console',m=>{ if(m.type()==='error'||m.type()==='warning') errs.push(m.text()); }); pg.on('pageerror',e=>errs.push('pageerror '+e.message));
  // v14: 예전 단위 테스트는 무기 메커니즘을 보는 거라 '전체 무기'로 (스토리 해금 필터 끔). story 테스트는 opts.story=true
  if(!opts.story) await pg.evaluateOnNewDocument(()=>{ window.__wAll=true; });
  // v15: 예전 테스트는 v14 흐름(모든 문 열림 · 고전 조작). 수배의 길 테스트는 opts.journey=true
  if(!opts.journey) await pg.evaluateOnNewDocument(()=>{ window.__jAll=true; window.__classic=true; });
  // v16: 예전 길 지도(v15) 테스트는 opts.jMap=true (넓은 황야 대신 길 지도 장면)
  if(opts.jMap) await pg.evaluateOnNewDocument(()=>{ window.__jMap=true; });
  if(!opts.act1) await pg.evaluateOnNewDocument(()=>{ window.__noAct1=true; });
  if(!opts.road) await pg.evaluateOnNewDocument(()=>{ window.__noRoad=true; });
  // v18-13: 1막 새 황야(a1w)는 opts.a1w=true 일 때만 · 예전 테스트는 예전 황야 · 좁은 아레나 그대로
  if(!opts.a1w) await pg.evaluateOnNewDocument(()=>{ window.__noA1W=true; });
  await pg.goto('file:///workspace/healngun-western-demo/v17/index.html'); await new Promise(r=>setTimeout(r,opts.wait||900));
  return {br,pg,errs,W:ms=>new Promise(r=>setTimeout(r,ms))};
};
