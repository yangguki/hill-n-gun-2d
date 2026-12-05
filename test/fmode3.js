// 3대3 발사모드 버그 재현/확인 (방장 + AI 봇 5): 설정에서 정한 장전/발사 모드가 내 캐릭터 ctl 에 들어가는지
// 사용: node fmode3.js <index.html 경로> <모드 버튼 id: v12=mTeam, v13=mVs>
const puppeteer=require('puppeteer-core'); const W=ms=>new Promise(r=>setTimeout(r,ms));
const URL='file://'+(process.argv[2]||'/workspace/healngun-western-demo/v16/index.html'), BTN=process.argv[3]||'mVs';
(async()=>{ let bad=0;
 for(const [rl,fm] of [['manual','hold'],['manual','aim'],['auto','auto'],['auto','aim']]){
  const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu']}); const pg=await br.newPage(); await pg.setViewport({width:844,height:390});
  const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); await pg.exposeFunction('__tmBridgeSend',()=>{});
  await pg.evaluateOnNewDocument(()=>{ window.__bridge3=true; window.__tmSid='sid-H'; window.__tmBot=true; window.__tmLimit=9; window.__freeze=true; try{ localStorage.clear(); }catch(e){} });
  await pg.goto(URL); await W(800);
  await pg.evaluate((rl,fm)=>{ window.__cg.setRlMode(rl); window.__cg.setFireMode(fm); window.__cg.showModes(); },rl,fm); await W(150);
  await pg.evaluate(b=>document.getElementById(b).click(),BTN); await W(150); await pg.evaluate(()=>document.getElementById('tmNew').click()); await W(500);
  const chips=await pg.evaluate(()=>({rm:(document.querySelector('.tmRm.on')||{dataset:{}}).dataset.v,fm:(document.querySelector('.tmFm.on')||{dataset:{}}).dataset.v,slot:[window.__tm.TNET.slots[0].rm,window.__tm.TNET.slots[0].fm]}));
  await pg.evaluate(()=>document.getElementById('tmStart').click()); await W(500);
  const c=await pg.evaluate(()=>{ const T=window.__tm.TM; const f=T.F[T.my]; return [f.ctl.rl,f.ctl.fm]; });
  const good=c[0]===rl&&c[1]===fm; if(!good) bad++;
  console.log((good?'OK  ':'BUG ')+'설정 '+rl+'/'+fm+' → 로비 칩 '+JSON.stringify(chips)+' → 내 캐릭터 ctl '+JSON.stringify(c)+(errs.length?' errs '+errs[0]:''));
  await br.close(); }
 console.log(bad?'FMODE_BUG_PRESENT ('+bad+'/4)':'FMODE_OK'); })();
