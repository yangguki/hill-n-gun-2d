#!/usr/bin/env node
// HILL N GUN v7 — 작은 신호(시그널링) 서버 + 정적 파일 서버. 의존성 없음 (Node 18+).
// PeerJS 서버 프로토콜과 호환: 클라이언트에서 ?sig=ws://<호스트>:<포트> 로 지정하면 공용 PeerJS 대신 이 서버를 씁니다.
// 사용:  node server.js [포트=9000]      → http://localhost:9000/  (게임)  ·  ws://localhost:9000/peerjs (신호)
// 게임 데이터는 이 서버를 지나가지 않아요. 연결(Offer/Answer/ICE) 메시지만 중계하고, 실제 대전은 두 브라우저가 WebRTC로 직접 주고받아요.
'use strict';
const http=require('http'), crypto=require('crypto'), fs=require('fs'), path=require('path'), url=require('url');
const PORT=+(process.argv[2]||process.env.PORT||9000);
const ROOT=path.resolve(__dirname,'..');
const clients=new Map(); // id -> {sock,token,alive}
const queue=new Map();   // dst id -> [{msg,t}]  (상대가 아직 접속 전일 때 잠깐 보관)
const log=(...a)=>{ if(!process.env.QUIET) console.log(new Date().toISOString().slice(11,19),...a); };

function wsFrame(str){ const p=Buffer.from(str,'utf8'), n=p.length; let h;
  if(n<126){ h=Buffer.alloc(2); h[1]=n; } else if(n<65536){ h=Buffer.alloc(4); h[1]=126; h.writeUInt16BE(n,2); } else { h=Buffer.alloc(10); h[1]=127; h.writeBigUInt64BE(BigInt(n),2); }
  h[0]=0x81; return Buffer.concat([h,p]); }
function wsSend(c,obj){ try{ if(c&&!c.sock.destroyed) c.sock.write(wsFrame(JSON.stringify(obj))); }catch(e){} }
function deliver(msg){
  const dst=clients.get(msg.dst);
  if(dst){ wsSend(dst,msg); return; }
  if(msg.type==='LEAVE'||msg.type==='EXPIRE') return;
  if(!queue.has(msg.dst)) queue.set(msg.dst,[]); queue.get(msg.dst).push({msg,t:Date.now()});
}
setInterval(()=>{ const now=Date.now(); for(const [dst,L] of queue){ for(let i=L.length-1;i>=0;i--){ if(now-L[i].t>5000){ const m=L[i].msg; L.splice(i,1); const src=clients.get(m.src); if(src) wsSend(src,{type:'EXPIRE',src:dst,dst:m.src}); } } if(!L.length) queue.delete(dst); } },1000).unref();

function onMessage(id,txt){
  let m; try{ m=JSON.parse(txt); }catch(e){ return; }
  if(m.type==='HEARTBEAT'){ const c=clients.get(id); if(c) c.alive=Date.now(); return; }
  if(['OFFER','ANSWER','CANDIDATE','LEAVE','EXPIRE'].includes(m.type)&&m.dst){ deliver({type:m.type,src:id,dst:m.dst,payload:m.payload}); }
}
function attach(sock,id,token){
  const old=clients.get(id);
  if(old&&old.token!==token){ sock.write(wsFrame(JSON.stringify({type:'ID-TAKEN',payload:{msg:'ID "'+id+'" is taken'}}))); setTimeout(()=>sock.destroy(),50); return; }
  if(old) old.sock.destroy();
  const c={sock,token,alive:Date.now()}; clients.set(id,c); log('open',id,'('+clients.size+')');
  wsSend(c,{type:'OPEN'});
  const q=queue.get(id); if(q){ queue.delete(id); for(const e of q) wsSend(c,e.msg); }
  let buf=Buffer.alloc(0), frag=[];
  sock.on('data',d=>{ buf=Buffer.concat([buf,d]);
    for(;;){ if(buf.length<2) return; const op=buf[0]&15, fin=buf[0]&128, masked=buf[1]&128; let n=buf[1]&127, o=2;
      if(n===126){ if(buf.length<4) return; n=buf.readUInt16BE(2); o=4; } else if(n===127){ if(buf.length<10) return; n=Number(buf.readBigUInt64BE(2)); o=10; }
      if(n>1<<20){ sock.destroy(); return; }
      const mo=o; if(masked) o+=4; if(buf.length<o+n) return;
      let p=buf.slice(o,o+n); if(masked){ const k=buf.slice(mo,mo+4); p=Buffer.from(p); for(let i=0;i<p.length;i++) p[i]^=k[i&3]; }
      buf=buf.slice(o+n);
      if(op===8){ try{ sock.write(Buffer.from([0x88,0])); }catch(e){} sock.destroy(); return; }
      if(op===9){ try{ sock.write(Buffer.concat([Buffer.from([0x8a,p.length]),p.slice(0,125)])); }catch(e){} continue; }
      if(op===10) continue;
      if(op===1||op===0){ frag.push(p); if(fin){ const s=Buffer.concat(frag).toString('utf8'); frag=[]; onMessage(id,s); } }
    } });
  const bye=()=>{ if(clients.get(id)===c){ clients.delete(id); log('close',id,'('+clients.size+')'); } };
  sock.on('close',bye); sock.on('error',bye); sock.on('end',bye);
}
// 응답 없는 연결 정리 (PeerJS 클라이언트는 5초마다 HEARTBEAT)
setInterval(()=>{ const now=Date.now(); for(const [id,c] of clients) if(now-c.alive>60000){ c.sock.destroy(); clients.delete(id); } },10000).unref();

const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.png':'image/png','.json':'application/json'};
const srv=http.createServer((req,res)=>{
  const u=url.parse(req.url,true); const p=u.pathname;
  res.setHeader('Access-Control-Allow-Origin','*');
  if(/\/peerjs\/id$/.test(p)){ res.end(crypto.randomUUID()); return; }
  if(/\/peerjs\/peers$/.test(p)){ res.setHeader('Content-Type','application/json'); res.end('[]'); return; }
  if(p==='/health'){ res.end('ok '+clients.size); return; }
  let f=p==='/'?'/index.html':decodeURIComponent(p); f=path.normalize(f).replace(/^(\.\.[\/\\])+/,'');
  const fp=path.join(ROOT,f); if(!fp.startsWith(ROOT)||!/\.(html|js|png|json)$/.test(fp)){ res.statusCode=404; res.end('not found'); return; }
  fs.readFile(fp,(e,d)=>{ if(e){ res.statusCode=404; res.end('not found'); return; } res.setHeader('Content-Type',MIME[path.extname(fp)]||'application/octet-stream'); res.setHeader('Cache-Control','no-store'); res.end(d); });
});
srv.on('upgrade',(req,sock)=>{
  const u=url.parse(req.url,true); const q=u.query||{};
  if(!/\/peerjs$/.test(u.pathname)||!q.id||!req.headers['sec-websocket-key']){ sock.destroy(); return; }
  const id=String(q.id).slice(0,64), token=String(q.token||'');
  if(!/^[A-Za-z0-9_-][A-Za-z0-9 _-]*$/.test(id)){ sock.destroy(); return; }
  const acc=crypto.createHash('sha1').update(req.headers['sec-websocket-key']+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+acc+'\r\n\r\n');
  sock.setNoDelay(true); attach(sock,id,token);
});
srv.listen(PORT,()=>log('HILL N GUN 신호 서버: http://localhost:'+PORT+'/  (신호: ws://localhost:'+PORT+'/peerjs)'));
