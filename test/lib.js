const puppeteer=require('puppeteer-core');
exports.launch=async(opts={})=>{
  const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
  const pg=await br.newPage(); const vp=Object.assign({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},opts.vp||{}); await pg.setViewport(vp);
  const errs=[]; pg.on('console',m=>{ if(m.type()==='error'||m.type()==='warning') errs.push(m.text()); }); pg.on('pageerror',e=>errs.push('pageerror '+e.message));
  // v14: 예전 단위 테스트는 무기 메커니즘을 보는 거라 '전체 무기'로 (스토리 해금 필터 끔). story 테스트는 opts.story=true
  if(!opts.story) await pg.evaluateOnNewDocument(()=>{ window.__wAll=true; });
  await pg.goto('file:///workspace/healngun-western-demo/v14/index.html'); await new Promise(r=>setTimeout(r,opts.wait||900));
  return {br,pg,errs,W:ms=>new Promise(r=>setTimeout(r,ms))};
};
