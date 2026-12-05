// 신호(시그널링) 경로 점검: 방 만들기 → 코드로 참가 → Offer/Answer 가 실제로 오가는지 (server: 로컬 서버 / cloud: 공용 PeerJS)
// 박스의 크롬은 관리 정책(WebRtcIPHandling=disable_non_proxied_udp)으로 WebRTC UDP가 막혀 있어 ICE 후보가 0개 → P2P 성립은 여기서 확인 불가.
const puppeteer=require('puppeteer-core'); const mode=process.argv[2]||'server'; const W=ms=>new Promise(r=>setTimeout(r,ms));
const URL0=mode==='server'?'http://localhost:9000/index.html?sig=ws://localhost:9000':'http://localhost:9000/index.html';
(async()=>{
  const mk=async()=>{ const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu']}); const pg=await br.newPage(); await pg.setViewport({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); await pg.goto(URL0); await W(800); return {br,pg,errs}; };
  const H=await mk(), G=await mk(); const t0=Date.now();
  await H.pg.evaluate(()=>window.__net.netCreate()); let code=null; for(let i=0;i<60&&!code;i++){ await W(250); code=await H.pg.evaluate(()=>window.__net.NET.st==='waiting'?window.__net.NET.code:null); }
  const out={mode,roomOpenMs:code?Date.now()-t0:null,code};
  if(!code){ out.hostState=await H.pg.evaluate(()=>[window.__net.NET.st,window.__net.NET.err,window.__net.NET.log]); console.log(JSON.stringify(out,null,1)); process.exit(1); }
  const t1=Date.now(); await G.pg.evaluate(c=>window.__net.netJoin(c),code);
  let inc=false; for(let i=0;i<40&&!inc;i++){ await W(250); inc=await H.pg.evaluate(()=>window.__net.NET.log.some(s=>s.includes('incoming'))); }
  out.offerReachedHostMs=inc?Date.now()-t1:null; await W(2500);
  out.guestPc=await G.pg.evaluate(()=>{ const c=window.__net.NET.pend; const pc=c&&c.peerConnection; return pc?{signaling:pc.signalingState,iceGathering:pc.iceGatheringState,ice:pc.iceConnectionState,remoteDesc:!!pc.remoteDescription}:null; });
  out.candidates=await G.pg.evaluate(()=>new Promise(res=>{ const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]}); const L=[]; pc.createDataChannel('x'); pc.onicecandidate=e=>{ if(e.candidate) L.push(e.candidate.type); else res(L.length); }; pc.createOffer().then(o=>pc.setLocalDescription(o)); setTimeout(()=>res(L.length),5000); }));
  // 끝까지 기다려 실패 메시지가 우아하게 나오는지
  let fail=null; for(let i=0;i<100&&!fail;i++){ await W(250); fail=await G.pg.evaluate(()=>window.__net.NET.st==='failed'?window.__net.NET.err:(window.__net.NET.st==='lobby'?'CONNECTED':null)); }
  out.guestOutcome=fail; out.guestOutcomeAfterMs=Date.now()-t1; await G.pg.screenshot({path:'/workspace/healngun-western-demo/v12/shots/net/11_fail_msg_'+mode+'.png'});
  out.errs=[H.errs,G.errs]; console.log(JSON.stringify(out,null,1));
  await H.br.close(); await G.br.close(); process.exit(0);
})().catch(e=>{ console.error(e); process.exit(2); });
