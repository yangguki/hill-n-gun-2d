// 실제 WebRTC(DataChannel)를 v7/server 신호 서버로 맺어 보는 노드 테스트 (werift: 순수 JS WebRTC)
// 박스 크롬은 정책상 WebRTC UDP가 막혀 있어서, 서버의 OFFER/ANSWER/CANDIDATE 중계 + 실제 P2P 성립 + 게임 트래픽 모양을 여기서 확인해요.
const {RTCPeerConnection}=require('werift'); const WS=require('ws');
const SIG='ws://localhost:9000/peerjs?key=peerjs';
const W=ms=>new Promise(r=>setTimeout(r,ms));
function client(id){ return new Promise(res=>{ const ws=new WS(SIG+'&id='+id+'&token=t'+id); const h={ws,on:null,send:o=>ws.send(JSON.stringify(o))}; ws.on('message',d=>{ const m=JSON.parse(d); if(m.type==='OPEN') res(h); else if(h.on) h.on(m); }); }); }
(async()=>{
  const t0=Date.now(); const A=await client('hillngun-v7-RTCT1'), Bc=await client('hillngun-v7-g-rtct');
  const pa=new RTCPeerConnection({iceServers:[]}), pb=new RTCPeerConnection({iceServers:[]});
  let candA=0,candB=0;
  pa.onIceCandidate.subscribe(c=>{ if(c){ candA++; A.send({type:'CANDIDATE',dst:'hillngun-v7-g-rtct',payload:{candidate:c.toJSON(),type:'data',connectionId:'dc1'}}); } });
  pb.onIceCandidate.subscribe(c=>{ if(c){ candB++; Bc.send({type:'CANDIDATE',dst:'hillngun-v7-RTCT1',payload:{candidate:c.toJSON(),type:'data',connectionId:'dc1'}}); } });
  A.on=async m=>{ if(m.type==='OFFER'){ await pa.setRemoteDescription(m.payload.sdp); const ans=await pa.createAnswer(); await pa.setLocalDescription(ans); A.send({type:'ANSWER',dst:m.src,payload:{sdp:pa.localDescription,type:'data',connectionId:'dc1'}}); } else if(m.type==='CANDIDATE') await pa.addIceCandidate(m.payload.candidate); };
  Bc.on=async m=>{ if(m.type==='ANSWER') await pb.setRemoteDescription(m.payload.sdp); else if(m.type==='CANDIDATE') await pb.addIceCandidate(m.payload.candidate); };
  const dcB=pb.createDataChannel('dc1',{ordered:true});
  let dcA=null; pa.onDataChannel.subscribe(c=>{ dcA=c; });
  const off=await pb.createOffer(); await pb.setLocalDescription(off); Bc.send({type:'OFFER',dst:'hillngun-v7-RTCT1',payload:{sdp:pb.localDescription,type:'data',connectionId:'dc1',serialization:'raw',reliable:true}});
  await new Promise((res,rej)=>{ const to=setTimeout(()=>rej(new Error('dc open timeout')),15000); dcB.stateChanged.subscribe(s=>{ if(s==='open'){ clearTimeout(to); res(); } }); });
  for(let i=0;i<40&&!dcA;i++) await W(50);
  const openMs=Date.now()-t0;
  // 게임 트래픽 흉내 10초: 방장→도전자 스냅샷 750B×20/s, 도전자→방장 입력 110B×30/s, 1초마다 핑
  let rxA=0,rxB=0,nA=0,nB=0; const rtts=[];
  dcA.onMessage.subscribe(m=>{ const s=m.toString(); rxA+=s.length; nA++; if(s.startsWith('{"t":"pi"')) dcA.send(s.replace('"pi"','"po"')); });
  dcB.onMessage.subscribe(m=>{ const s=m.toString(); rxB+=s.length; nB++; if(s.startsWith('{"t":"po"')){ const ts=JSON.parse(s).ts; rtts.push(Date.now()-ts); } });
  const snap='{"t":"s","pad":"'+'x'.repeat(730)+'"}', inp='{"t":"i","pad":"'+'y'.repeat(92)+'"}';
  const iv1=setInterval(()=>dcA.send(snap),50), iv2=setInterval(()=>dcB.send(inp),33), iv3=setInterval(()=>dcB.send(JSON.stringify({t:'pi',ts:Date.now()})),1000);
  await W(10000); clearInterval(iv1); clearInterval(iv2); clearInterval(iv3); await W(300);
  console.log(JSON.stringify({ok:true,dcOpenMs:openMs,candidates:{host:candA,guest:candB},guestRx:{msgs:nB,Bps:Math.round(rxB/10)},hostRx:{msgs:nA,Bps:Math.round(rxA/10)},rttMs:rtts},null,1));
  await pa.close(); await pb.close(); A.ws.close(); Bc.ws.close(); process.exit(0);
})().catch(e=>{ console.log(JSON.stringify({ok:false,err:String(e)})); process.exit(1); });
