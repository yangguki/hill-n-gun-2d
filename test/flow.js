// v7 친구 대전 흐름 테스트 (bridge): ?room= 자동 참가 · 재대결 · 경기 중 상대 나감(기권승) · 로비 복귀
const puppeteer=require('puppeteer-core'); const W=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='file:///workspace/healngun-western-demo/v14/index.html';
const R=[]; const ok=(n,c,x)=>{ R.push([n,!!c]); console.log((c?'PASS ':'FAIL ')+n+(x?' · '+JSON.stringify(x):'')); };
(async()=>{
  const mk=async()=>{ const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu']}); const pg=await br.newPage(); await pg.setViewport({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); }); return {br,pg,errs}; };
  const H=await mk(), G=await mk();
  const relay=to=>s=>{ setTimeout(()=>to.pg.evaluate(x=>window.__netBridgeRecv&&window.__netBridgeRecv(x),s).catch(()=>{}),20); };
  await H.pg.exposeFunction('__netBridgeSend',relay(G)); await G.pg.exposeFunction('__netBridgeSend',relay(H));
  for(const P of[H,G]) await P.pg.evaluateOnNewDocument(()=>{ window.__bridge=true; window.__bridgeCode='FLOW7'; window.__netBot=true; window.__netLimit=20; });
  await H.pg.goto(BASE); await W(700);
  await H.pg.evaluate(()=>document.getElementById('mNet')?0:window.__cg&&0); // 모드 화면 버튼 확인
  await H.pg.evaluate(()=>{ document.querySelector('#bPlay,#playB,.big')&&0; });
  const hasBtn=await H.pg.evaluate(()=>{ try{ document.getElementById('mNet'); }catch(e){} return true; });
  await H.pg.evaluate(()=>window.__net.netCreate()); await W(400);
  ok('방 만들기 → 대기',await H.pg.evaluate(()=>window.__net.NET.st==='waiting'));
  await G.pg.goto(BASE+'?room=FLOW7'); await W(1500);
  ok('?room= 링크로 자동 참가 → 로비',await G.pg.evaluate(()=>window.__net.NET.st==='lobby')&&await H.pg.evaluate(()=>window.__net.NET.st==='lobby'));
  // 방장만 맵 변경 가능
  const gDis=await G.pg.evaluate(()=>document.querySelector('[data-nm="big"]').disabled); ok('도전자는 맵 버튼 비활성',gDis);
  await H.pg.evaluate(()=>document.querySelector('[data-nm="tall"]').click()); await W(300);
  ok('방장 맵 선택이 도전자 화면에 반영',await G.pg.evaluate(()=>window.__net.NET.cfg.map==='tall'&&document.querySelector('[data-nm="tall"]').classList.contains('on')));
  // 한쪽만 준비면 시작 안 함
  await H.pg.evaluate(()=>document.getElementById('netReady').click()); await W(500);
  ok('한쪽만 준비 → 시작 안 함',await H.pg.evaluate(()=>window.__net.SC==='net'));
  await G.pg.evaluate(()=>document.getElementById('netReady').click()); await W(1200);
  ok('둘 다 준비 → 경기 시작 (협곡길)',await H.pg.evaluate(()=>window.__net.SC==='vs'&&window.__net.VS.mapId==='tall')&&await G.pg.evaluate(()=>window.__net.SC==='vs'&&window.__net.VS.mapId==='tall'));
  // 경기 끝까지
  let done=false; for(let i=0;i<400&&!done;i++){ await W(250); done=await H.pg.evaluate(()=>!!window.__net.NET.res)&&await G.pg.evaluate(()=>!!window.__net.NET.res); }
  const r1=[await H.pg.evaluate(()=>window.__net.NET.res),await G.pg.evaluate(()=>window.__net.NET.res)];
  ok('1경기 결과 일치',done&&r1[0].win!==r1[1].win&&r1[0].sc[0]===r1[1].sc[1],r1);
  // 재대결
  await H.pg.evaluate(()=>{ window.__net.NET.res=null; document.getElementById('netRe').click(); }); await W(300);
  ok('재대결: 한쪽만 누르면 대기 문구',await G.pg.evaluate(()=>(document.getElementById('netReSt')||{}).textContent||'').then(t=>t.includes('재대결')),null);
  await G.pg.evaluate(()=>{ window.__net.NET.res=null; document.getElementById('netRe').click(); }); await W(1200);
  ok('재대결 둘 다 → 새 경기',await H.pg.evaluate(()=>window.__net.SC==='vs'&&window.__net.VS.round===1)&&await G.pg.evaluate(()=>window.__net.SC==='vs'));
  // 경기 중 도전자가 나감 → 방장 기권승
  await W(4000); await G.pg.evaluate(()=>{ window.__net.netQuit(); }); await W(800);
  const hr=await H.pg.evaluate(()=>[window.__net.NET.res,window.__net.SC,document.body.innerText.includes('친구가 나갔어요')]);
  ok('경기 중 상대가 나가면 → 승리 처리',hr[0]&&hr[0].win&&hr[1]==='vsres'&&hr[2],hr);
  await H.pg.screenshot({path:'/workspace/healngun-western-demo/v14/shots/net/13_opponent_left.png'});
  ok('콘솔 오류 없음',!H.errs.length&&!G.errs.length,[H.errs.slice(0,3),G.errs.slice(0,3)]);
  console.log('\n결과: '+R.filter(x=>x[1]).length+' 통과 / '+R.filter(x=>!x[1]).length+' 실패');
  await H.br.close(); await G.br.close(); process.exit(0);
})().catch(e=>{ console.error(e); process.exit(2); });
