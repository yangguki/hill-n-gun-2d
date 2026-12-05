// v7 친구 대전 2인 테스트: 헤드리스 크롬 2개(방장/도전자) · 봇이 끝까지 대결
// 사용: node net.js [mode=bridge|server|cloud] [옵션 JSON]
//   bridge: 노드가 메시지를 중계 (지연/지터 흉내), server: 로컬 신호 서버(ws://localhost:9000) + 진짜 WebRTC, cloud: 공용 PeerJS + 진짜 WebRTC
const puppeteer=require('puppeteer-core'); const fs=require('fs');
const mode=process.argv[2]||'bridge'; const O=Object.assign({delay:0,jitter:0,map:'arena',fmt:3,limit:0,shots:'',gunH:'revolver',gunG:'lever',perkH:'none',perkG:'fast',maxSec:420,dropAt:0,dropFor:0,label:''},JSON.parse(process.argv[3]||'{}'));
const W=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=mode==='bridge'?'file:///workspace/healngun-western-demo/v16/index.html':'http://localhost:9000/index.html';
const SIG=mode==='server'?'?sig=ws://localhost:9000':'';
async function open(name){ const vp=(name==='guest'&&O.vpG)?O.vpG:{width:844,height:390};
  const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--disable-features=WebRtcHideLocalIpsWithMdns','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
  const pg=await br.newPage(); await pg.setViewport(Object.assign({deviceScaleFactor:2,isMobile:true,hasTouch:true},vp));
  const errs=[]; pg.on('console',m=>{ const t=m.text(); if(m.type()==='error') errs.push(t); }); pg.on('pageerror',e=>errs.push('pageerror '+e.message));
  return {name,br,pg,errs};
}
(async()=>{
  const H=await open('host'), G=await open('guest'); const t0=Date.now(); let drop=false;
  if(mode==='bridge'){
    const q={host:{last:0},guest:{last:0}}; let relayed=0;
    const relay=(from,to)=>async s=>{ if(drop) return; relayed++; const now=Date.now(); const d=O.delay+Math.random()*O.jitter; const at=Math.max(q[to.name].last,now+d); q[to.name].last=at; setTimeout(()=>{ if(drop) return; to.pg.evaluate(x=>{ try{ window.__netBridgeRecv&&window.__netBridgeRecv(x); }catch(e){ console.error('recv '+e.message); } },s).catch(()=>{}); },at-now); };
    await H.pg.exposeFunction('__netBridgeSend',relay(H,G)); await G.pg.exposeFunction('__netBridgeSend',relay(G,H));
    for(const P of[H,G]) await P.pg.evaluateOnNewDocument(()=>{ window.__bridge=true; window.__bridgeCode='TEST7'; });
  }
  for(const P of[H,G]) await P.pg.evaluateOnNewDocument(lim=>{ window.__netBot=true; if(lim) window.__netLimit=lim; },O.limit);
  if(O.shots) fs.mkdirSync(O.shots,{recursive:true});
  const shot=async(P,n)=>{ if(O.shots) await P.pg.screenshot({path:O.shots+'/'+n+'.png'}); };
  await H.pg.goto(BASE+SIG); await G.pg.goto(BASE+SIG); await W(900);
  // 방 만들기
  await H.pg.evaluate(()=>{ document.getElementById('mNet')||window.__net.showNetMenu(); window.__net.showNetMenu(); });
  await shot(H,'01_menu');
  await H.pg.evaluate(()=>document.getElementById('netNew').click());
  let code=null; for(let i=0;i<80&&!code;i++){ await W(250); code=await H.pg.evaluate(()=>window.__net.NET.st==='waiting'?window.__net.NET.code:null); }
  if(!code){ console.log('FAIL room create', await H.pg.evaluate(()=>[window.__net.NET.st,window.__net.NET.err,window.__net.NET.log.join(' | ')]), H.errs); process.exit(1); }
  console.log('room',code,'in',Date.now()-t0,'ms'); await W(300); await shot(H,'02_room_created');
  // 참가 (코드 입력)
  await G.pg.evaluate(()=>window.__net.showNetMenu()); await G.pg.type('#netCode',code); await shot(G,'03_join_code');
  const tj=Date.now(); await G.pg.evaluate(()=>document.getElementById('netGo').click()); await W(150); await shot(G,'04_joining');
  let lob=false; for(let i=0;i<120&&!lob;i++){ await W(250); lob=await G.pg.evaluate(()=>window.__net.NET.st==='lobby')&&await H.pg.evaluate(()=>window.__net.NET.st==='lobby'); }
  if(!lob){ console.log('FAIL join', await G.pg.evaluate(()=>[window.__net.NET.st,window.__net.NET.err,window.__net.NET.ice,window.__net.NET.log.join(' | ')]), G.errs, H.errs); process.exit(1); }
  console.log('connected in',Date.now()-tj,'ms');
  // 로비: 장비 · 맵
  await H.pg.evaluate(o=>{ document.querySelector('[data-ng="'+o.gunH+'"]').click(); document.querySelector('[data-np="'+o.perkH+'"]').click(); document.querySelector('[data-nm="'+o.map+'"]').click(); document.querySelector('[data-nf="'+o.fmt+'"]').click(); },O);
  await W(300);
  await G.pg.evaluate(o=>{ document.querySelector('[data-ng="'+o.gunG+'"]').click(); document.querySelector('[data-np="'+o.perkG+'"]').click(); },O);
  await W(1300); await shot(H,'05_lobby_host'); await shot(G,'06_lobby_guest');
  if(O.era) await H.pg.evaluate(e=>{ window.__ufoR=1; window.__ufoAt=4; window.__supEra=e; window.__supStat={}; window.__eraStat={}; },O.era);
  await H.pg.evaluate(()=>document.getElementById('netReady').click()); await W(300); await G.pg.evaluate(()=>document.getElementById('netReady').click());
  let st=false; for(let i=0;i<40&&!st;i++){ await W(200); st=await G.pg.evaluate(()=>window.__net.SC==='vs'); }
  if(!st){ console.log('FAIL start'); console.log(JSON.stringify([H.errs,G.errs]), await H.pg.evaluate(()=>[window.__net.SC,document.getElementById('ov').innerText.slice(0,200)]), await G.pg.evaluate(()=>[window.__net.SC,document.getElementById('ov').innerText.slice(0,200)])); process.exit(1); }
  const tm=Date.now(); console.log('match start');
  // 표본 비교
  const S={own:[],opp:[],hpd:0,n:0}; let midShot=false, res=null, lastRound=0, rounds=[];
  const sample=async()=>{
    const h=await H.pg.evaluate(()=>{ const N=window.__net, V=N.VS; if(!V) return null; return {sc:N.SC,ph:V.phase,rd:V.round,score:V.score.slice(),p:{x:V.p.x,y:V.p.y,hp:V.p.hp},a:{x:V.a.x,y:V.a.y,hp:V.a.hp,roll:V.a.roll,kx:V.a.kx,ky:V.a.ky,stun:V.a.stun},bl:V.bullets.length,rocks:N.AR.rocks.length,hash:V.net.hash,rn:V.net.rn}; });
    const g=await G.pg.evaluate(()=>{ const N=window.__net, V=N.VS; if(!V||!N.AR||!N.NET.g||!N.NET.g.ready) return null; const own=N.mP(V.p.x,V.p.y), op=N.mP(V.a.x,V.a.y); return {sc:N.SC,ph:V.phase,rd:V.round,score:V.score.slice(),own:{x:own[0],y:own[1],hp:V.p.hp},opp:{x:op[0],y:op[1],hp:V.a.hp},bl:V.bullets.length,rocks:N.AR.rocks.length,ok:V.net.hashOk,hb:V.net.hashBad||0,rn:V.net.grn}; });
    return {h,g};
  };
  if(O.dropAt){ setTimeout(()=>{ drop=true; console.log('-- 연결 끊김 흉내 시작'); setTimeout(()=>{ drop=false; console.log('-- 연결 복구'); },O.dropFor); },O.dropAt); }
  let lostSeen=false, resumed=false;
  if(O.alien){ await H.pg.evaluate(()=>{ window.__ufoR=1; window.__ufoAt=5; }); const ids=['orb','hole','crystal','goo','beam','ufo']; let k=0; const eq=setInterval(()=>{ H.pg.evaluate((a,b)=>{ const V=window.__net.VS; if(V&&V.phase==='fight'){ window.__cg.equipSp(V.p,a); window.__cg.equipSp(V.a,b); } },ids[k%6],ids[(k+3)%6]).catch(()=>{}); k++; },3500); setTimeout(()=>clearInterval(eq),O.maxSec*1000); }
  const SUP={hostEra:null,guestEra:null,hostCr:0,guestCr:0,match:0,mism:0,guestGama:0,hostGama:0,fired:{}};
  if(O.era){ const ids=O.weps||['whip','lasso','bow','spear','saber','bomb','rocket','nade','shock','flash','mark','match','carbine','coach','singi','shoe','lmg','fold'];
    let k=0; const eq=setInterval(()=>{ H.pg.evaluate((a,b)=>{ const V=window.__net.VS; if(V&&V.phase==='fight'){ window.__cg.equipSp(V.p,a); window.__cg.equipSp(V.a,b); } },ids[k%ids.length],ids[(k+5)%ids.length]).catch(()=>{}); k++; },3000); setTimeout(()=>clearInterval(eq),O.maxSec*1000);
    setInterval(async()=>{ try{ const h=await H.pg.evaluate(()=>{ const N=window.__net, B=N.B, A=N.AR; return {era:B&&B.sup&&B.sup.era,cr:A.rocks.filter(k=>k.sup).map(k=>[Math.round(k.x),Math.round(k.y)]),ga:A.rocks.filter(k=>k.gama).length,st:B&&B.sup&&B.sup.st}; });
      const g=await G.pg.evaluate(()=>{ const N=window.__net, B=N.B, A=N.AR; if(!A) return null; return {era:B&&B.sup&&B.sup.era,cr:A.rocks.filter(k=>k.sup).map(k=>{ const q=N.mP(k.x,k.y); return [Math.round(q[0]),Math.round(q[1])]; }),ga:A.rocks.filter(k=>k.gama).length}; });
      if(!g) return; if(h.era) SUP.hostEra=h.era; if(g.era) SUP.guestEra=g.era; SUP.hostCr=Math.max(SUP.hostCr,h.cr.length); SUP.guestCr=Math.max(SUP.guestCr,g.cr.length); SUP.hostGama=Math.max(SUP.hostGama,h.ga); SUP.guestGama=Math.max(SUP.guestGama,g.ga);
      if(h.cr.length&&h.cr.length===g.cr.length){ const ok=h.cr.every((c,i)=>g.cr.some(d=>Math.hypot(c[0]-d[0],c[1]-d[1])<3)); if(ok) SUP.match++; else SUP.mism++; } }catch(e){} },400); }
  while(Date.now()-tm<O.maxSec*1000){
    await W(150); const {h,g}=await sample();
    if(O.dropAt){ const ls=await H.pg.evaluate(()=>window.__net.NET.st); if(ls==='lost'){ if(!lostSeen){ lostSeen=true; await shot(G,'12_lost_guest'); } } else if(lostSeen) resumed=true; }
    if(h&&g&&h.ph==='fight'&&g.ph==='fight'&&h.rn===g.rn){
      const eo=Math.hypot(h.a.x-g.own.x,h.a.y-g.own.y), ep=Math.hypot(h.p.x-g.opp.x,h.p.y-g.opp.y); S.own.push(eo); S.opp.push(ep); S.n++;
      if(!midShot&&S.n>40&&h.bl>0){ midShot=true; await shot(H,'07_match_host'); await shot(G,'08_match_guest'); }
      if(O.burst&&S.n%30===0&&S.n/30<=O.burst){ const k=S.n/30; await shot(H,'x'+k+'_host'); await shot(G,'x'+k+'_guest'); }
    }
    if(h&&h.rd!==lastRound){ lastRound=h.rd; rounds.push({rd:h.rd,hash:h.hash}); }
    const hr=await H.pg.evaluate(()=>window.__net.NET.res), gr=await G.pg.evaluate(()=>window.__net.NET.res);
    if(hr&&gr){ res={hr,gr}; break; }
  }
  const dur=(Date.now()-tm)/1000;
  await W(700); await shot(H,'09_result_host'); await shot(G,'10_result_guest');
  const stH=await H.pg.evaluate(()=>window.__net.NET.stats), stG=await G.pg.evaluate(()=>window.__net.NET.stats);
  const gi=await G.pg.evaluate(()=>{ const N=window.__net; const G=N.NET.g||{}; const e=(G.errs||[]).slice().sort((a,b)=>a-b); return {ping:N.NET.ping,jit:N.NET.jit,errs:e.length?{p50:e[e.length>>1],p95:e[Math.floor(e.length*0.95)],max:e[e.length-1]}:null,snaps:G.snaps||0,hashes:N.VS&&N.VS.net.hashes,hashBad:N.VS&&N.VS.net.hashBad||0,log:N.NET.log.slice(-8)}; });
  const pct=(L,q)=>{ const s=L.slice().sort((a,b)=>a-b); return s.length?Math.round(s[Math.min(s.length-1,Math.floor(s.length*q))]*10)/10:null; };
  const mt=(stH.mt0?(performance.now?0:0):0);
  const out={mode,opts:O,durSec:Math.round(dur),result:res,agree:!!(res&&res.hr.win!==res.gr.win&&res.hr.sc[0]===res.gr.sc[1]&&res.hr.sc[1]===res.gr.sc[0]),
    samples:S.n,ownErr:{p50:pct(S.own,0.5),p95:pct(S.own,0.95),max:pct(S.own,1)},oppErr:{p50:pct(S.opp,0.5),p95:pct(S.opp,0.95),max:pct(S.opp,1)},
    guestRecon:gi, rounds, lost:{seen:lostSeen,resumed},
    bw:{host_tx_Bps:Math.round(stH.tx/dur),host_rx_Bps:Math.round(stH.rx/dur),guest_tx_Bps:Math.round(stG.tx/dur),snapAvgB:Math.round((stH.byT.s||0)/Math.max(1,(stH.txN))),byType:stH.byT,guestByType:stG.byT,msgs:{host_tx:stH.txN,guest_tx:stG.txN}},
    errs:{host:H.errs.slice(0,10),guest:G.errs.slice(0,10)}};
  if(O.era){ SUP.fired=await H.pg.evaluate(()=>window.__eraStat||{}); SUP.stat=await H.pg.evaluate(()=>window.__supStat||{}); out.sup=SUP; }
  console.log(JSON.stringify(out,null,1));
  if(O.label) fs.writeFileSync('/workspace/healngun-western-demo/v16/test/out_'+O.label+'.json',JSON.stringify(out,null,1));
  await H.br.close(); await G.br.close(); process.exit(0);
})().catch(e=>{ console.error('ERR',e); process.exit(2); });
