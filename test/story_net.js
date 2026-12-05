// v14 대전 온라인 무기 규칙: 방장 + 도전자 (브리지) — 해금이 다른 두 사람 → 교집합 · 도전자 화면 잠금 · go 에 wr/wp · 두 화면 같은 규칙 · 끝까지
const puppeteer=require('puppeteer-core'); const fs=require('fs');
const BASE=process.env.HNG||'file:///workspace/healngun-western-demo/v17/index.html';
const SH='/workspace/healngun-western-demo/v17/shots/story/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
async function pair(){
  const P={}, Q={H:{last:0,items:[]},G:{last:0,items:[]}};
  const relay=(from,to,s)=>{ const q=Q[to]; if(!q) return; const at=Math.max(q.last+0.01,Date.now()+40+Math.random()*30); q.last=at; q.items.push({at,from,s}); };
  for(const id of ['H','G']){
    const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
    const pg=await br.newPage(); await pg.setViewport({width:844,height:390,deviceScaleFactor:1,isMobile:true,hasTouch:true});
    const errs=[]; pg.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); }); pg.on('pageerror',e=>errs.push('pageerror '+e.message));
    await pg.exposeFunction('__tmBridgeSend',(to,s)=>relay(id,to,s));
    await pg.evaluateOnNewDocument((id)=>{ window.__bridge3=true; window.__tmBridgeId=id; window.__tmSid='sid-'+id; window.__tmBot=true; window.__tmLimit=12; try{ localStorage.clear(); }catch(e){} },id);
    P[id]={br,pg,errs}; }
  const iv=setInterval(()=>{ const now=Date.now(); for(const id in Q){ const q=Q[id]; let n=0; while(n<q.items.length&&q.items[n].at<=now) n++; if(!n) continue; const batch=q.items.splice(0,n).map(it=>[it.from,it.s]); P[id].pg.evaluate(b=>{ for(const [f,s] of b) window.__tmBridgeRecv(f,s); },batch).catch(()=>{}); } },6);
  for(const id of ['H','G']) await P[id].pg.goto(BASE); await W(900);
  P.stop=async()=>{ clearInterval(iv); for(const id of ['H','G']) await P[id].br.close(); };
  return P;
}
const ev=(P,id,fn,...a)=>P[id].pg.evaluate(fn,...a);
const click=(P,id,el)=>ev(P,id,i=>{ const e=document.getElementById(i); if(!e) return false; e.click(); return true; },el);
(async()=>{
  const P=await pair();
  // 방장: 특수 7 + 서부 3 · 도전자: 특수 5 + 서부 2 (공통 6 = steel silver gold storm lasso coach)
  await ev(P,'H',()=>{ const S=__st; for(const id of ['steel','silver','gold','storm','snipe','twin','gat','lasso','coach','whip']) S.stUnlock(id,'t'); });
  await ev(P,'G',()=>{ const S=__st; for(const id of ['steel','silver','gold','storm','lasso','coach','derri']) S.stUnlock(id,'t'); });
  await ev(P,'H',()=>{ window.__cg.showModes(); }); await W(150); await click(P,'H','mVs'); await W(150); await click(P,'H','tmNew'); await W(400);
  await ev(P,'G',()=>{ window.__tm.showTmMenu(); document.getElementById('tmCode').value='TEAM3'; document.getElementById('tmGo').click(); }); await W(600);
  let joined=false; for(let i=0;i<30&&!joined;i++){ await W(200); joined=(await ev(P,'H',()=>window.__tm.TNET.slots.filter(s=>s.k==='g').length))===1; }
  ok(joined,'도전자 입장');
  let h=await ev(P,'H',()=>{ const S=__st; return {wu:(window.__tm.TNET.slots.find(s=>s.k==='g')||{}).wu,common:S.tmWrCommon().sort(),res:S.tmWrResolve(),note:document.getElementById('tmWrN').innerText}; });
  ok(h.wu&&h.wu.length===7,'방장이 도전자 해금 목록을 받음 (hi.wu)',h.wu);
  ok(h.common.join()==='coach,gold,lasso,silver,steel,storm'&&h.res.wr==='mine'&&/공통 해금 6개/.test(h.note),'교집합 6개 → 내 해금 규칙',h);
  let g=await ev(P,'G',()=>({wr:window.__tm.TNET.wr,wn:window.__tm.TNET.wn,on:(document.querySelector('.tmWr.on')||{}).dataset.wr,lock:[...document.querySelectorAll('.tmWr')].every(x=>x.classList.contains('lock')),note:(document.getElementById('tmWrN')||{}).innerText}));
  ok(g.wr==='mine'&&g.wn===6&&g.on==='mine'&&g.lock&&/6개/.test(g.note),'도전자 로비: 규칙·공통 개수 동기화 · 칩 잠김',g);
  await W(400); await P.H.pg.screenshot({path:SH+'13_versus_rule_online_host.png'}); await P.G.pg.screenshot({path:SH+'13b_versus_rule_online_guest.png'});
  // 도전자는 바꿀 수 없음
  await ev(P,'G',()=>{ document.querySelector('.tmWr[data-wr="all"]').click(); }); await W(400);
  h=await ev(P,'H',()=>window.__tm.TNET.wr); ok(h==='mine','도전자가 눌러도 규칙 안 바뀜',h);
  // 방장 전체 → 도전자 반영 → 다시 내 해금
  await ev(P,'H',()=>{ document.querySelector('.tmWr[data-wr="all"]').click(); }); await W(500);
  g=await ev(P,'G',()=>window.__tm.TNET.wr); ok(g==='all','방장 → 전체: 도전자 화면 반영',g);
  await ev(P,'H',()=>{ document.querySelector('.tmWr[data-wr="mine"]').click(); }); await W(500);
  // 시작
  await ev(P,'G',()=>{ document.getElementById('tmReady').click(); }); await W(500);
  await ev(P,'H',()=>{ document.getElementById('tmStart').click(); }); await W(1500);
  const rs=async id=>ev(P,id,()=>{ const T=window.__tm.TM; if(!T) return null; return {sc:window.__tm.SC,wr:T.g.wr,wp:(T.g.wp||[]).slice().sort(),ids:T.wr?[...T.wr.ids].sort():null}; });
  const H1=await rs('H'), G1=await rs('G');
  ok(H1&&G1&&H1.sc==='tm'&&G1.sc==='tm'&&H1.wr==='mine'&&JSON.stringify(H1.wp)===JSON.stringify(G1.wp)&&JSON.stringify(H1.ids)===JSON.stringify(G1.ids)&&H1.wp.length===6,'경기 시작: 두 화면 같은 규칙(go.wr/wp) · 공통 6개',{H1,G1});
  const hr=await ev(P,'H',()=>{ const S=new Set(); for(let i=0;i<300;i++) S.add(__cg.rollSp(true)); return [...S].sort(); });
  ok(hr.join()==='coach,gold,lasso,silver,steel,storm','방장 상자 무기: 공통 6개 안에서만',hr);
  // 끝까지
  let done=false; for(let i=0;i<400&&!done;i++){ await W(250); done=await ev(P,'H',()=>!!(window.__tm.TM&&window.__tm.TM.phase==='mend'))&&await ev(P,'G',()=>!!(window.__tm.TM&&window.__tm.TM.phase==='mend')); }
  const r1=[await ev(P,'H',()=>window.__tm.TM.score.join(':')),await ev(P,'G',()=>window.__tm.TM.score.join(':'))];
  ok(done&&r1[0]===r1[1],'경기 끝까지 · 두 화면 결과 일치',r1);
  const hb=await ev(P,'H',()=>window.__tm.TM.hashBad||0); ok(hb===0,'해시 불일치 0',hb);
  ok(!P.H.errs.length&&!P.G.errs.length,'콘솔 오류 0',[P.H.errs.slice(0,3),P.G.errs.slice(0,3)]);
  await P.stop();
  console.log('\n결과: '+pass+' 통과 / '+fail+' 실패'); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(2); });
