
/* =================== 친구 대전: 온라인 1:1 (WebRTC P2P · 방 코드) ===================
   - 방장(host)이 시뮬레이션 전체를 돌리고(권위), 도전자(guest)는 입력만 보내요(초당 30회).
   - 방장은 초당 20회 상태(스냅샷)를 보내고, 도전자는 내 움직임은 예측 + 상대는 보간해서 그려요.
   - 도전자 화면은 맵을 뒤집어서 언제나 "내가 아래쪽"이에요 (점대칭 맵: 180° / 협곡: 위아래).
   - 신호(연결 중개): 기본은 공용 PeerJS 서버, ?sig=ws://내서버:9000 으로 직접 띄운 서버 사용. */
const NET_V=13, NET_PREFIX='hillngun-v17-', CODE_CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const NET_PAL={pon:'#8fb8ff',cape:'#3f6fb8',scarf:'#fff4c8',hair:'#4a3a2a',brim:'#34507e',hat:'#5f86c8',band:'#ffd45a',skin:'#ffdcc0'};
const NET={role:null,st:'off',peer:null,conn:null,tr:null,code:'',sid:'',me:{gun:'revolver',perk:'none',ready:false,ch:'hero'},op:null,cfg:{map:'arena',fmt:3},
  ping:0,lastRx:0,lastPing:0,hold:false,lostAt:0,evq:[],tag:0,depth:0,cap:false,sq:0,ack:0,kt:0,inp:null,done:{roll:0,reload:0,dyn:0,punch:0,shot:0},
  stats:null,g:null,wrapped:false,timer:null,err:'',lastSnapAt:0,rid:1,want:{re:false,op:false},res:null,log:[]};
const netG=()=>!!(VS&&VS.net&&NET.role==='guest');
function ctlPack(){ const r=rlMode(),f=fireMode(); return {rmode:r,fmode:f,rm:r,fm:f,ch:myCh()}; } // 대전(TM)은 rm/fm, 1:1(NET)은 rmode/fmode 키를 읽어요 — 둘 다 채움
function applyCtl(f,src){ if(!f||!src) return; f.ctl={rl:src.rmode||src.rl||'manual',fm:src.fmode||src.fm||'hold'}; }
const netH=()=>!!(VS&&VS.net&&NET.role==='host');
const nowMs=()=>performance.now();
const r1=v=>Math.round(v*10)/10, r2=v=>Math.round(v*100)/100;
function netParam(k){ try{ return new URLSearchParams(location.search).get(k); }catch(e){ return null; } }
function netSig(){ const q=netParam('sig'); if(q!=null) return q==='peerjs'?'':q; return save.netSig||''; }
function netLog(s){ NET.log.push(Math.round(nowMs())+' '+s); if(NET.log.length>60) NET.log.shift(); }
function genCode(n){ let s=''; for(let i=0;i<n;i++) s+=CODE_CH[Math.floor(Math.random()*CODE_CH.length)]; return s; }
function newStats(){ return {t0:nowMs(),tx:0,rx:0,txN:0,rxN:0,byT:{},rxT:{}}; }

/* ---- 이펙트/소리 복제: 방장 쪽 시뮬레이션에서 나온 연출을 그대로 기록해서 도전자에게 보내요 ---- */
// 인자 규칙: p=좌표(x,y 두 칸), a=각도, i=전투원 번호, b=총알(모양만)
const FXSPEC={text:{0:'p'},burst:{0:'p'},puff:{0:'p'},sparks:{0:'p',4:'a'},debris:{0:'p'},addLight:{0:'p'},alFx:{0:'p'},wImpact:{0:'b',1:'p'},muzzleFx:{1:'p',3:'a',4:'i'},vsDmgFx:{0:'i',1:'p'},vsBoomFx:{0:'p',3:'i'},exFx:{1:'p'}};
const FXO={};
function fxFn(name){ if(name.startsWith('sfx.')){ const f=FXO[name]||sfx[name.slice(4)]; return typeof f==='function'?f:null; } return FXO[name]||null; }
function fxLocal(name,args){ const f=fxFn(name); if(!f) return; NET.depth++; try{ f.apply(null,args); }catch(e){} finally{ NET.depth--; } }
function netWrapOne(name,orig){ FXO[name]=orig; return function(...a){ if(NET.cap&&NET.depth===0) netRec(name,a,null); NET.depth++; try{ return orig.apply(this,a); } finally{ NET.depth--; } }; }
function netSuppress(orig){ return function(...a){ NET.depth++; try{ return orig.apply(this,a); } finally{ NET.depth--; } }; }
function netWrap(){
  if(NET.wrapped) return; NET.wrapped=true;
  text=netWrapOne('text',text); burst=netWrapOne('burst',burst); puff=netWrapOne('puff',puff); sparks=netWrapOne('sparks',sparks); debris=netWrapOne('debris',debris);
  addLight=netWrapOne('addLight',addLight); shake=netWrapOne('shake',shake); alFx=netWrapOne('alFx',alFx); wImpact=netWrapOne('wImpact',wImpact); muzzleFx=netWrapOne('muzzleFx',muzzleFx);
  wsnd=netWrapOne('wsnd',wsnd); tone=netWrapOne('tone',tone); vsDmgFx=netWrapOne('vsDmgFx',vsDmgFx); vsBoomFx=netWrapOne('vsBoomFx',vsBoomFx); exFx=netWrapOne('exFx',exFx);
  for(const k of Object.keys(sfx)) if(typeof sfx[k]==='function') sfx[k]=netWrapOne('sfx.'+k,sfx[k]);
  stepWfx=netSuppress(stepWfx); stepParts=netSuppress(stepParts);
  const oF=vsFire; vsFire=function(f,ang){ const t=NET.tag; NET.tag='F'+f.id; try{ return oF(f,ang); } finally{ NET.tag=t; } };
  const oR=vsRoll; vsRoll=function(f,dx,dy){ const t=NET.tag; NET.tag='R'+f.id; try{ return oR(f,dx,dy); } finally{ NET.tag=t; } };
}
// 전투원 기준 "높이"를 같이 기록해 두면, 뒤집힌 화면에서도 글자가 머리 위에 떠요
function anchorH(x,y,name){
  if(VS&&VS.p){ let best=null,bd=99; for(const f of[VS.p,VS.a]){ const dx=Math.abs(x-f.x), up=f.y-y; if(dx<=38&&up>=-24&&up<=125&&dx<bd){ bd=dx; best=up; } } if(best!=null) return r1(best); }
  if(AR&&AR.rocks){ for(const k of AR.rocks){ const dx=Math.abs(x-k.x), up=k.y-y; if(dx<=k.r+12&&up>0&&up<=60) return r1(up); } }
  return (name==='wImpact'||name==='muzzleFx')?6:0;
}
function netRec(name,a,tag){
  const sp=FXSPEC[name]||{}; const out=[name,tag||NET.tag||0];
  for(let i=0;i<a.length;i++){ const s=sp[i]; let v=a[i];
    if(s==='p'){ const h=anchorH(a[i],a[i+1],name); out.push(r1(a[i]),r1(a[i+1]+h),h); i++; continue; }
    if(s==='b'){ out.push(v?{vk:v.vk||null,rm:v.rm||1}:null); continue; }
    if(typeof v==='number') v=r2(v); else if(v&&typeof v==='object'&&!Array.isArray(v)) v=null; out.push(v===undefined?null:v); }
  NET.evq.push(out); if(NET.evq.length>120) NET.evq.shift();
}
// 방장 전용 "내 것만" 연출 (예: 내 장전 소리). id===1 이면 도전자에게만 보내요
function meDo(id,name,...args){
  if(!(VS&&VS.net)){ if(id===0){ const f=name.startsWith('sfx.')?sfx[name.slice(4)]:({text,shake})[name]; if(f) f.apply(null,args); } return; }
  if(NET.role!=='host') return;
  if(id===0) fxLocal(name,args); else if(id===1&&NET.cap) netRec(name,args,'G');
}
const SKIP_F=new Set(['muzzleFx','sparks','addLight','shake','sfx.shot','wsnd','puff']), SKIP_R=new Set(['puff','sfx.roll']);
function netPlayEv(ev){
  const name=ev[0], tag=ev[1];
  if(tag==='F1'&&SKIP_F.has(name)) return; if(tag==='R1'&&SKIP_R.has(name)) return;
  const sp=FXSPEC[name]||{}; const args=[]; let j=2;
  for(let i=0;j<ev.length;i++){ const s=sp[i];
    if(s==='p'){ const q=mP(ev[j],ev[j+1]); args.push(q[0],q[1]-ev[j+2]); j+=3; i++; continue; }
    if(s==='a'){ args.push(mA(ev[j])); j++; continue; }
    if(s==='i'){ args.push(ev[j]===0?1:(ev[j]===1?0:ev[j])); j++; continue; }
    const v=ev[j++]; args.push(v===null?undefined:v); }
  fxLocal(name,args);
}

/* ---- 거울(도전자 화면 뒤집기) ---- */
let NM={k:'pt',cx:0,cy:0};
function netSetMirror(){ NM={k:AR.div?'y':'pt',cx:AR.cx,cy:AR.cy}; }
const mP=(x,y)=>NM.k==='y'?[x,2*NM.cy-y]:[2*NM.cx-x,2*NM.cy-y];
const mV=(vx,vy)=>NM.k==='y'?[vx,-vy]:[-vx,-vy];
const mA=a=>NM.k==='y'?-a:a+Math.PI;
const swapO=o=>o===0?1:(o===1?0:o);
function mPh(x,y,h){ const q=mP(x,y+h); return [q[0],q[1]-h]; }
function netMirrorAR(){
  netSetMirror();
  for(const k of AR.rocks){ const q=mP(k.x,k.y); k.x=q[0]; k.y=q[1]; }
  for(const b of AR.bushes){ const q=mP(b.x,b.y); b.x=q[0]; b.y=q[1]; }
  const p=mP(AR.sp.a.x,AR.sp.a.y), a=mP(AR.sp.p.x,AR.sp.p.y); AR.sp={p:{x:p[0],y:p[1]},a:{x:a[0],y:a[1]}};
}

/* ---- 시드 맵 생성 ---- */
function seededRng(s){ s=s>>>0; return ()=>{ s=(s+0x6D2B79F5)>>>0; let t=s; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
function hashStr(s){ let h=2166136261>>>0; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return h.toString(36); }
function mapHash(){ let s=AR.mid+'|'+AR.bx0+','+AR.bx1+','+AR.by0+','+AR.by1+','+AR.ww+','+AR.wh+'|'; for(const k of AR.rocks) s+=k.k+Math.round(k.x)+','+Math.round(k.y)+','+k.r+(k.loot?'L'+(k.lootId||''):'')+';'; for(const b of AR.bushes) s+=Math.round(b.x)+','+Math.round(b.y)+','+b.r+','+b.seed.toFixed(4)+';'; return hashStr(s); }
function netGenMap(seed,w){ const R0=Math.random, W0=W; Math.random=seededRng(seed); if(w) W=w; try{ vsGenMap(VS.mapId); } finally{ Math.random=R0; W=W0; } AR.rocks.forEach((k,i)=>k.nid=i+1); AR.bushes.forEach((b,i)=>b.nid=i+1); NET.rid=AR.rocks.length+1; return mapHash(); }
function netGenRound(){ // 방장: 라운드마다 새 시드
  const n=VS.net; n.rn=(n.rn||0)+1; n.rseed=(n.seed+n.rn*7919)>>>0; n.w=W; n.hash=netGenMap(n.rseed,W);
}
function netRoundSent(){ if(NET.role!=='host') return; const n=VS.net; NET.ph=[]; if(window.__netLimit) VS.limit=window.__netLimit; NET.lastRs=null; NET.lastDr=null; NET.lastAl=null; NET.lastU=null; NET.lastSv=null; NET.lastBu=null;
  netSend({t:'r',rn:n.rn,seed:n.rseed,w:n.w,mid:VS.mapId,hash:n.hash,round:VS.round,lim:VS.limit}); }

/* ---- 전송 ---- */
function netSend(o){ const tr=NET.tr; if(!tr) return false; const s=JSON.stringify(o); const st=NET.stats; if(st){ st.tx+=s.length; st.txN++; st.byT[o.t]=(st.byT[o.t]||0)+s.length; } tr.send(s); return true; }
function trFromConn(c){
  const t={kind:'webrtc',c,send:s=>{ try{ if(c.open) c.send(s); }catch(e){} },close:()=>{ try{ c.close(); }catch(e){} }};
  c.on('data',d=>{ if(NET.tr===t) netRx(typeof d==='string'?d:String(d)); });
  c.on('close',()=>{ if(NET.tr===t) netLost('close'); });
  c.on('error',e=>{ netLog('conn error '+(e&&e.type)); });
  return t;
}
function trBridge(){ const t={kind:'bridge',send:s=>{ try{ window.__netBridgeSend(s); }catch(e){} },close:()=>{ try{ window.__netBridgeSend('{"t":"__close"}'); }catch(e){} }};
  window.__netBridgeRecv=s=>{ if(NET.tr===t) netRx(s); else if(NET.role==='host'&&!NET.tr&&NET.st==='waiting'&&!/^\{"t":"(__close|bye)"/.test(s)){ NET.tr=t; netRx(s); } }; return t; }
function peerOpts(){
  const o={debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]}};
  if(netParam('turn')==='1') o.config.iceServers.push({urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'});
  const s=netSig(); if(s){ try{ const u=new URL(s.replace(/^ws/,'http')); o.host=u.hostname; o.secure=u.protocol==='https:'; o.port=+u.port||(o.secure?443:80); let p=u.pathname.replace(/peerjs\/?$/,''); if(!p.endsWith('/')) p+='/'; o.path=p; o.key='peerjs'; }catch(e){ netLog('bad sig url'); } }
  return o;
}
function netSigLabel(){ const s=netSig(); return s?('내 서버 '+s):'공용 PeerJS 서버 (무료 · 가입 없음)'; }

/* ---- 세션 ---- */
function netReset(keepPeer){
  if(NET.tr){ try{ NET.tr.close(); }catch(e){} } NET.tr=null; NET.conn=null;
  if(!keepPeer&&NET.peer){ try{ NET.peer.destroy(); }catch(e){} NET.peer=null; }
  NET.op=null; NET.hold=false; NET.cap=false; NET.evq.length=0; NET.inp=null; NET.g=null; NET.want={re:false,op:false};
}
function netQuit(){ try{ if(NET.tr) netSend({t:'bye'}); }catch(e){} netReset(false); NET.role=null; NET.st='off'; NET.code=''; if(NET.timer){ clearInterval(NET.timer); NET.timer=null; } if(SC==='vs'||SC==='net'){ VS=null; B=null; CAM.x=CAM.y=0; $('mini').style.display='none'; } }
function netStartTimer(){ if(!NET.timer) NET.timer=setInterval(netTick,250); }
function netCreate(){
  netQuit(); NET.role='host'; NET.st='creating'; NET.stats=newStats(); NET.me.ready=false; netStartTimer();
  NET.sid=genCode(8);
  if(window.__bridge){ NET.code=window.__bridgeCode||genCode(5); NET.st='waiting'; trBridge(); showNetRoom(); return; }
  if(typeof Peer==='undefined'){ netFail('이 브라우저는 WebRTC를 지원하지 않아요.'); return; }
  const tryOpen=(left)=>{ NET.code=genCode(5); netUi('신호 서버에 연결하는 중…');
    const pr=new Peer(NET_PREFIX+NET.code,peerOpts()); NET.peer=pr;
    pr.on('open',()=>{ if(NET.peer!==pr) return; NET.st='waiting'; netLog('host open '+NET.code); showNetRoom(); });
    pr.on('connection',c=>{ if(NET.peer!==pr) return; netLog('incoming '+c.peer);
      if(NET.tr&&NET.st!=='lost'){ c.on('open',()=>{ try{ c.send(JSON.stringify({t:'full'})); }catch(e){} setTimeout(()=>{ try{ c.close(); }catch(e){} },300); }); return; }
      c.on('open',()=>{ if(NET.tr&&NET.st!=='lost'){ try{ c.close(); }catch(e){} return; } if(NET.tr){ try{ NET.tr.close(); }catch(e){} } NET.conn=c; NET.tr=trFromConn(c); netWatchIce(c); }); });
    pr.on('disconnected',()=>{ if(NET.peer===pr&&!pr.destroyed){ netLog('sig disconnected'); setTimeout(()=>{ try{ if(NET.peer===pr&&!pr.destroyed) pr.reconnect(); }catch(e){} },1500); } });
    pr.on('error',e=>{ if(NET.peer!==pr) return; const ty=e&&e.type; netLog('host err '+ty);
      if(ty==='unavailable-id'&&left>0){ try{ pr.destroy(); }catch(_){} tryOpen(left-1); return; }
      if(NET.st==='creating') netFail(ty==='browser-incompatible'?'이 브라우저는 WebRTC를 지원하지 않아요.':'신호 서버에 연결할 수 없어요 ('+(ty||'오류')+'). 인터넷 연결이나 서버 주소를 확인해 주세요.'); });
  };
  tryOpen(3);
}
function netJoin(code){
  code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,''); if(code.length<4){ netUi('코드는 4~6글자예요.'); return; }
  netQuit(); NET.role='guest'; NET.st='joining'; NET.code=code; NET.lastCode=code; NET.stats=newStats(); NET.me.ready=false; NET.sid=genCode(8); netStartTimer();
  showNetJoining();
  if(window.__bridge){ NET.tr=trBridge(); netHello(); return; }
  if(typeof Peer==='undefined'){ netFail('이 브라우저는 WebRTC를 지원하지 않아요.'); return; }
  const pr=new Peer(NET_PREFIX+'g-'+genCode(10).toLowerCase(),peerOpts()); NET.peer=pr; NET.joinAt=nowMs();
  pr.on('open',()=>{ if(NET.peer!==pr) return; netUi('방장에게 연결하는 중…'); netConnectHost(); });
  pr.on('disconnected',()=>{ if(NET.peer===pr&&!pr.destroyed) setTimeout(()=>{ try{ if(NET.peer===pr&&!pr.destroyed) pr.reconnect(); }catch(e){} },1500); });
  pr.on('error',e=>{ if(NET.peer!==pr) return; const ty=e&&e.type; netLog('guest err '+ty);
    if(ty==='peer-unavailable'){ if(NET.st==='joining') netFail('방을 찾을 수 없어요. 코드를 확인하거나, 친구가 방을 열어 두었는지 확인해 주세요.'); return; }
    if(NET.st==='joining') netFail('신호 서버에 연결할 수 없어요 ('+(ty||'오류')+').'); });
}
function netConnectHost(){
  const pr=NET.peer; if(!pr||pr.destroyed) return;
  const c=pr.connect(NET_PREFIX+NET.code,{reliable:true,serialization:'raw'}); NET.pend=c;
  c.on('open',()=>{ if(NET.pend!==c) return; if(NET.tr&&NET.tr.c!==c){ try{ NET.tr.close(); }catch(e){} } NET.conn=c; NET.tr=trFromConn(c); netWatchIce(c); netHello(); });
  netWatchIce(c);
}
function netWatchIce(c){ let n=0; const iv=setInterval(()=>{ n++; const pc=c.peerConnection; if(!pc){ if(n>80) clearInterval(iv); return; } const s=pc.iceConnectionState; NET.ice=s;
  if(NET.st==='joining'&&pc.iceGatheringState==='complete'&&pc.localDescription&&n>4&&!/a=candidate/.test(pc.localDescription.sdp||'')){ clearInterval(iv); netLog('no ice candidates'); netFail('이 브라우저에서 WebRTC 직접 연결이 막혀 있어요 (보안 정책·VPN·절전 설정 등). 다른 브라우저(크롬/사파리)로 열어 보세요.'); return; }
  if(s==='failed'){ clearInterval(iv); netLog('ice failed'); if(NET.st==='joining') netFail('P2P 연결에 실패했어요 (NAT/방화벽). 같은 와이파이에서 해 보거나, 한쪽을 모바일 데이터로 바꿔 보세요. 중계(TURN) 서버는 쓰지 않아요.'); else if(NET.tr&&NET.tr.c===c) netLost('ice'); }
  if(s==='connected'||s==='completed'){ if(n>400) clearInterval(iv); } if(n>2400) clearInterval(iv); },250); }
function netHello(){ Object.assign(NET.me,ctlPack()); NET.me.lk=gLook(); netSend({t:'hello',v:NET_V,sid:NET.sid,sel:{gun:NET.me.gun,perk:NET.me.perk,ready:NET.me.ready,rmode:NET.me.rmode,fmode:NET.me.fmode,ch:NET.me.ch,lk:NET.me.lk}}); }
function netFail(msg){ NET.err=msg; NET.st='failed'; netLog('fail '+msg); const keepRole=NET.role; netReset(false); NET.role=null; showNetMenu(msg); }

/* ---- 수신 ---- */
function netRx(s){
  NET.lastRx=nowMs(); const st=NET.stats; let m; try{ m=JSON.parse(s); }catch(e){ return; }
  if(st){ st.rx+=s.length; st.rxN++; st.rxT[m.t]=(st.rxT[m.t]||0)+s.length; }
  if(NET.st==='lost'&&m.t!=='bye'&&m.t!=='__close') netResume();
  switch(m.t){
    case 'pi': netSend({t:'po',ts:m.ts}); break;
    case 'po': { const rtt=nowMs()-m.ts; NET.ping=NET.ping?NET.ping*0.7+rtt*0.3:rtt; NET.pingLast=rtt; netPingUi(); break; }
    case 'hello': if(NET.role!=='host') break;
      if(m.v!==NET_V){ netSend({t:'ver',v:NET_V}); break; }
      if(NET.st==='match'||NET.st==='lost'){ if(m.sid===NET.osid){ netResume(true); break; } }
      NET.osid=m.sid; NET.op=Object.assign({gun:'revolver',perk:'none',ready:false,rmode:'manual',fmode:'hold',ch:'hero'},m.sel||{}); NET.op.ch=chOk(NET.op.ch); NET.op.lk=lookOk(NET.op.lk); NET.op.ready=false; NET.st='lobby'; NET.me.ready=false; Object.assign(NET.me,ctlPack()); NET.me.lk=gLook();
      netSend({t:'welcome',v:NET_V,cfg:NET.cfg,sel:NET.me}); showNetLobby(); break;
    case 'welcome': if(NET.role!=='guest') break; if(NET.st==='match'||NET.st==='lost'){ break; }
      NET.cfg=m.cfg; NET.op=m.sel||{}; NET.op.lk=lookOk(NET.op.lk); NET.st='lobby'; Object.assign(NET.me,ctlPack()); NET.me.lk=gLook(); netSend({t:'sel',gun:NET.me.gun,perk:NET.me.perk,ready:false,rmode:NET.me.rmode,fmode:NET.me.fmode,ch:NET.me.ch,lk:NET.me.lk}); showNetLobby(); break;
    case 'resume': if(NET.role==='guest') netResume(); break;
    case 'ver': netFail('게임 버전이 달라요. 두 사람 모두 같은 페이지(v'+NET_V+')를 열어 주세요.'); break;
    case 'full': netFail('이미 두 명이 들어간 방이에요.'); break;
    case 'sel': if(!NET.op) NET.op={}; NET.op.gun=m.gun; NET.op.perk=m.perk; NET.op.ready=!!m.ready; if(m.rmode) NET.op.rmode=m.rmode; if(m.fmode) NET.op.fmode=m.fmode; if(m.ch) NET.op.ch=chOk(m.ch); if(m.lk!==undefined) NET.op.lk=lookOk(m.lk); if(NET.st==='lobby'){ showNetLobby(); netMaybeGo(); } break;
    case 'cfg': NET.cfg={map:m.map,fmt:m.fmt}; NET.me.ready=false; Object.assign(NET.me,ctlPack()); netSend({t:'sel',gun:NET.me.gun,perk:NET.me.perk,ready:false,rmode:NET.me.rmode,fmode:NET.me.fmode,ch:NET.me.ch}); if(NET.st==='lobby') showNetLobby(); break;
    case 'go': if(NET.role==='guest') netStartMatch(m); break;
    case 'r': if(NET.role==='guest') netGuestRound(m); break;
    case 'map': if(NET.role==='guest') netGuestMapFull(m); break;
    case 'mapreq': if(NET.role==='host'&&VS&&VS.net) netSend({t:'map',ar:netSerAR()}); break;
    case 's': if(NET.role==='guest') netGuestSnap(m); break;
    case 'i': if(NET.role==='host'&&VS&&VS.net){ if(m.s>NET.ack||!NET.inp){ NET.inp=m; NET.ack=m.s; NET.kt=0; } } break;
    case 'end': if(NET.role==='guest') netShowResult(m.sc[1]>=m.need,[m.sc[1],m.sc[0]],m.need,m.why); break;
    case 're': NET.want.op=true; netReUi(); netMaybeRematch(); break;
    case 'lobby': netToLobby(false); break;
    case 'bye': netOpLeft(); break;
    case '__close': netLost('close'); break;
  }
}
function netPingUi(){ const e=$('netPing'); if(e) e.textContent=netPingTxt(); }
function netPingTxt(){ return NET.ping?('핑 '+Math.round(NET.ping)+'ms'):'핑 측정 중…'; }

/* ---- 주기 작업: 핑 · 끊김 감지 · 재연결 ---- */
function netTick(){
  const t=nowMs();
  if(NET.tr&&(NET.st==='lobby'||NET.st==='match'||NET.st==='result')&&t-NET.lastPing>1000){ NET.lastPing=t; netSend({t:'pi',ts:t}); }
  if(NET.tr&&(NET.st==='lobby'||NET.st==='match'||NET.st==='result')&&NET.lastRx&&t-NET.lastRx>4000) netLost('timeout');
  if(NET.st==='joining'&&!window.__bridge&&NET.joinAt&&t-NET.joinAt>20000){ netFail(NET.peer&&NET.peer.open?'방장과 연결하지 못했어요 (시간 초과). 같은 와이파이에서 다시 해 보세요 — NAT/방화벽 때문에 P2P 연결이 막혔을 수 있어요.':'신호 서버 응답이 없어요 (시간 초과).'); }
  if(NET.st==='lost'){ const left=Math.max(0,Math.ceil((NET.lostAt+15000-t)/1000)); const e=$('netLostT'); if(e) e.textContent=left;
    if(NET.role==='guest'&&!window.__bridge&&t-(NET.reTry||0)>2500){ NET.reTry=t; try{ if(NET.peer&&NET.peer.disconnected&&!NET.peer.destroyed) NET.peer.reconnect(); else netConnectHost(); }catch(e){} }
    if(t-NET.lostAt>15000) netGiveUp(); }
}
function netLost(why){
  if(NET.st==='lost'||NET.st==='off'||NET.st==='failed') return; netLog('lost '+why);
  const was=NET.st; NET.prevSt=was;
  if(was==='waiting'||was==='joining'||was==='creating'){ return; }
  NET.st='lost'; NET.lostAt=nowMs(); NET.hold=true;
  if(was==='match') { /* 게임 화면 위에 배너 */ }
  else showOv('<div class="card paper" style="max-width:420px"><h2 style="margin:4px 0">연결이 끊겼어요</h2><p>다시 연결하는 중… <b id="netLostT">15</b>초</p><button class="big sm" id="netLostQ">나가기</button></div>','center'),$('netLostQ').onclick=()=>{ sfx.click(); netQuit(); showNetMenu(); };
}
function netResume(fromHello){
  if(NET.st!=='lost'){ if(fromHello&&NET.role==='host') netSend({t:'resume'}); return; }
  netLog('resume'); NET.st=NET.prevSt||'lobby'; NET.hold=false; NET.lastRx=nowMs();
  if(NET.role==='host'){ netSend({t:'resume'}); if(NET.st==='match'&&VS&&VS.net){ NET.full=true; const n=VS.net; netSend({t:'r',re:1,rn:n.rn,seed:n.rseed,w:n.w,mid:VS.mapId,hash:n.hash,round:VS.round,lim:VS.limit}); } }
  if(NET.st==='lobby') showNetLobby(); else if(NET.st==='match') hideOv();
}
function netGiveUp(){ const was=NET.prevSt; netLog('give up'); netReset(false);
  if(was==='match'&&VS&&VS.net){ NET.st='result'; const sc=VS.score.slice(); netShowResult(true,sc,VS.need,'left',true); }
  else { NET.role=null; NET.st='off'; showNetMenu('친구와의 연결이 끊겼어요.'); } }
function netOpLeft(){ netLog('op left');
  if(NET.st==='match'&&VS&&VS.net){ const sc=VS.score.slice(); netReset(false); NET.st='result'; netShowResult(true,sc,VS.need,'left',true); return; }
  if(NET.role==='host'&&NET.peer&&!NET.peer.destroyed){ if(NET.tr){ try{ NET.tr.close(); }catch(e){} } NET.tr=null; NET.op=null; NET.st='waiting'; VS=null; B=null; showNetRoom('친구가 나갔어요. 다른 친구를 기다리는 중…'); return; }
  netReset(false); NET.role=null; NET.st='off'; VS=null; B=null; showNetMenu('친구가 방을 나갔어요.');
}

/* ---- 로비 ---- */
function netMaybeGo(){
  if(NET.role!=='host'||NET.st!=='lobby'||!NET.me.ready||!NET.op||!NET.op.ready) return;
  const g={t:'go',seed:(Math.random()*4294967296)>>>0,fmt:NET.cfg.fmt,map:NET.cfg.map,h:{gun:NET.me.gun,perk:NET.me.perk,rmode:NET.me.rmode||rlMode(),fmode:NET.me.fmode||fireMode(),ch:chOk(NET.me.ch||myCh()),lk:lookOk(NET.me.lk)},g:{gun:NET.op.gun,perk:NET.op.perk,rmode:NET.op.rmode||'manual',fmode:NET.op.fmode||'hold',ch:chOk(NET.op.ch),lk:lookOk(NET.op.lk)}};
  netSend(g); netStartMatch(g);
}
function netToLobby(tell){ if(tell) netSend({t:'lobby'}); NET.st='lobby'; NET.me.ready=false; if(NET.op) NET.op.ready=false; NET.want={re:false,op:false}; NET.cap=false; VS=null; B=null; CAM.x=CAM.y=0; $('mini').style.display='none'; showNetLobby(); }
function netMaybeRematch(){ if(NET.role==='host'&&NET.want.re&&NET.want.op&&NET.st==='result'){ NET.st='lobby'; NET.me.ready=true; if(NET.op) NET.op.ready=true; NET.want={re:false,op:false}; netMaybeGo(); } }
function netReUi(){ const e=$('netReSt'); if(e) e.textContent=NET.want.op&&NET.want.re?'곧 시작해요!':(NET.want.op?'친구가 재대결을 원해요!':(NET.want.re?'친구의 대답을 기다리는 중…':'')); }

/* ---- 경기 시작 ---- */
function netStartMatch(g){
  const host=NET.role==='host'; const mine=host?g.h:g.g, theirs=host?g.g:g.h;
  netWrap(); hideOv(); paused=false; ctReset(); $('pauseB').textContent='II'; SC='vs'; $('mini').style.display='flex'; if(typeof hudDom==='function') hudDom(); CAM.x=CAM.y=0;
  NET.st='match'; NET.cap=host; NET.ph=[]; NET.hold=false; NET.evq.length=0; NET.sq=0; NET.ack=0; NET.kt=0; NET.inp=null; NET.done={roll:0,reload:0,dyn:0,punch:0,shot:0}; NET.want={re:false,op:false};
  NET.stats=Object.assign(newStats(),{mt0:nowMs()}); NET.lastRx=nowMs();
  const rv={id:-1,name:'친구',short:'친구',ri:0,gun:theirs.gun,hpM:1,dmgM:1,spdM:1,loot:0.5,rollP:0,dynP:0,react:0.2,err:0.05,lead:0.5,tel:0.3,perfect:0,aggr:0.5,ambush:0,stealP:0,punchP:0,pal:NET_PAL};
  B={vs:true,t:0,parts:[],texts:[],lights:[],muzzles:[],shake:0,flash:0,whiteT:0,hitStop:0,hsCool:0,reg:REGIONS[0],dyn:[],bullets:[],eb:[],enemies:[],coins:[],warns:[],haz:[],lobs:[],fires:[],pickups:[],chain:[],hero:null};
  VS={rv,ri:0,fmt:g.fmt,need:g.fmt===5?3:2,round:1,score:[0,0],phase:'intro',pt:0,t:0,limit:mapById(g.map).limit,bullets:B.bullets,dyn:B.dyn,fires:[],lost:0,res:null,gunId:mine.gun,perk:mine.perk,msg:'',kos:0,mapId:g.map,chain:[],eLast:null,tmo:0,
    net:{seed:g.seed,rn:0,go:g}};
  VS.p=chApply(mkFighter(0,mine.gun,mine.perk,undefined,null),mine.ch); VS.a=chApply(mkFighter(1,theirs.gun,theirs.perk,NET_PAL,rv),theirs.ch);
  applyCtl(VS.p,mine); applyCtl(VS.a,theirs); VS.p.look=lookOk(mine.lk); VS.a.look=lookOk(theirs.lk);
  if(host){ vsBeginRound(); vsBuildBg(); }
  else { NET.g={seq:0,acc:0,ta:0,cur:{mx:0,my:0},hist:[],press:[],buf:[],fireT:0,rollLock:0,ready:false,snapAt:0,lastPh:'intro',bl:new Map(),corr:[]}; VS.phase='wait'; SC='net'; $('mini').style.display='none';
    showOv('<div class="card paper" style="max-width:380px"><h2 style="margin:4px 0">대결 준비 중…</h2><p class="mini">방장과 맵을 맞추는 중이에요</p></div>','center'); }
  setMusic('desert'); sfx.round(); netLog('match start '+(host?'host':'guest'));
}

/* ---- 방장: 도전자 입력 적용 + 스냅샷 ---- */
function netLocalIn(f,dt){
  if(window.__netBot) return botIn(f,f===VS.p?VS.a:VS.p,dt);
  const mv=ctMove(), ai=ctlIntent(f,true);
  return {mx:mv.x,my:mv.y,has:ai.has,aim:ai.has?ai.ang:f.aim,fire:!!ai.fire,pulse:!!ai.pulse,press:null};
}
function netHostCtl(p,a,dt){
  const L=netLocalIn(p,dt); vsDrive(p,L.mx,L.my,L.has,L.aim,L.fire,dt);
  if(L.press) for(const q of L.press){ if(q.k==='roll') vsRoll(p,q.x,q.y); else if(q.k==='reload') vsReload(p); else if(q.k==='punch') vsPunch(p); else if(q.k==='dyn') vsDyn(p,q.x,q.y); }
  netRwRec(); const I=NET.inp; if(!I) return; NET.kt+=dt; const D=NET.done;
  if(I.rmode||I.fmode) applyCtl(a,{rmode:I.rmode||(a.ctl&&a.ctl.rl),fmode:I.fmode||(a.ctl&&a.ctl.fm)});
  if(I.rn>D.roll){ D.roll=I.rn; if(a.stun<=0) vsRoll(a,I.rx,I.ry); }
  if(I.ln>D.reload){ D.reload=I.ln; vsReload(a); }
  if(I.pn>D.punch){ D.punch=I.pn; vsPunch(a); }
  if(I.dn>D.dyn){ D.dyn=I.dn; vsDyn(a,I.dx,I.dy); }
  const fm=fireMode(a);
  if(fm==='aim'){ vsDrive(a,I.mx||0,I.my||0,true,I.a,false,dt);
    if((I.sn||0)>D.shot){ D.shot=I.sn; if(a.roll<=0&&a.reload<=0&&a.mag>0&&a.fireT<=0&&a.stun<=0&&a.hp>0) vsFire(a,I.a); } }
  else vsDrive(a,I.mx||0,I.my||0,true,I.a,!!I.f,dt);
}
// 지연 보정: 도전자 총알은 "도전자 화면에 보이던 시점"의 방장 위치로 맞았는지 판정 (최대 0.25초)
function netRwRec(){ if(!VS||!VS.net||VS.phase!=='fight') return; const L=NET.ph||(NET.ph=[]); L.push({t:VS.t,x:VS.p.x,y:VS.p.y}); while(L.length>2&&L[0].t<VS.t-0.6) L.shift(); }
function netRwD(o,b){ const L=NET.ph; const back=Math.min(0.25,((NET.ping||0)/2+((NET.inp&&NET.inp.ld)||100))/1000); let x=o.x,y=o.y;
  if(L&&L.length>1){ const tt=VS.t-back; for(let i=L.length-1;i>0;i--){ if(L[i-1].t<=tt){ const a=L[i-1],c=L[i],k=clamp((tt-a.t)/Math.max(1e-3,c.t-a.t),0,1); x=a.x+(c.x-a.x)*k; y=a.y+(c.y-a.y)*k; break; } } }
  return Math.min(Math.hypot(x-b.x,(y-2)-b.y),Math.hypot(o.x-b.x,(o.y-2)-b.y)); }
function fSer(f){ return {x:r1(f.x),y:r1(f.y),a:r2(f.aim),hp:r1(f.hp),hm:f.hpMax,mg:f.mag,rl:r2(f.reload),rm:r2(f.reloadMax),rb:r2(f.rlBase),rt:f.rlTried?1:0,ro:r2(f.roll),rc:r2(f.rollCd),rx:r2(f.rdx),ry:r2(f.rdy),
  dc:r2(f.dynCd),dm:f.dynMax,iv:r2(f.inv),hu:r2(f.hurt),st:r2(f.stun),pc:r2(f.punchCd),pw:r2(f.punchW),pt:r2(f.punchT),pa:r2(f.punchAng||0),sp:f.sp?[f.sp.id,f.sp.ammo]:0,rv:r2(f.rev),sl:r2(f.slowT||0),ls:r2(f.lassoT||0),dz:r2(f.dazT||0),hv:r2(f.heavyT||0),dw:r2(f.drawT||0),hc:r2(f.hc||0),sn:r2(f.spin||0),dx:r2(f.dx),dy:r2(f.dy),pf:f.perf?1:0,ft:r2(f.fireT)}; }
function bSer(b){ if(!b.nid) b.nid=NET.rid++; return [b.nid,b.own,r1(b.x),r1(b.y),r1(b.vx),r1(b.vy),r1(b.sx),r1(b.sy),r1(b.r),(b.crit?1:0)|(b.flare?2:0)|(b.fall?4:0),b.vk||0,r2(b.rm||1),r2(b.life),r1(b.d)]; }
function gSer(o,depth){ // 일반 객체 직렬화 (전투원/바위 참조는 표시로)
  if(o==null||typeof o!=='object') return typeof o==='number'?r2(o):o;
  if(o===VS.p) return '#F0'; if(o===VS.a) return '#F1'; if(o.maxHp!=null&&o.k) return 1;
  if(Array.isArray(o)) return o.map(v=>gSer(v,depth+1));
  const r={}; for(const k in o){ const v=o[k]; if(typeof v==='function') continue; r[k]=gSer(v,depth+1); } return r;
}
function rockSer(k){ if(!k.nid) k.nid=NET.rid++; return [k.nid,k.k,r1(k.x),r1(k.y),k.r,Math.ceil(k.hp),k.maxHp,k.loot?(k.lootId||1):0,k.alien?1:0,k.sup||(k.gama?'G':0)]; }
function netSerAR(){ return {mid:AR.mid,bx0:AR.bx0,bx1:AR.bx1,by0:AR.by0,by1:AR.by1,ww:AR.ww,wh:AR.wh,cx:AR.cx,cy:AR.cy,div:AR.div,sp:AR.sp,rocks:AR.rocks.map(rockSer),bushes:AR.bushes.map(b=>({x:b.x,y:b.y,r:b.r,seed:b.seed,nid:b.nid}))}; }
function netHostSend(){
  const t=nowMs(); if(t-NET.lastSnapAt<50||!VS||!VS.net) return; NET.lastSnapAt=t;
  const o={t:'s',q:++NET.sq,k:NET.ack,kt:r2(NET.kt*1000)/1000,ph:VS.phase,pt:r2(VS.pt),tt:r2(VS.t),rd:VS.round,sc:VS.score,res:VS.res,msg:VS.msg,f:[fSer(VS.p),fSer(VS.a)],b:VS.bullets.map(bSer)};
  if(VS.dyn.length) o.dy=VS.dyn.map(d=>[r1(d.x0),r1(d.y0),r1(d.tx),r1(d.ty),r2(d.t),d.dur,d.fuse,d.own]);
  const rs=AR.rocks.map(k=>(k.nid||0)+':'+Math.ceil(k.hp)).join(','); if(rs!==NET.lastRs||NET.full){ o.rk=AR.rocks.map(rockSer); NET.lastRs=rs; }
  const dr=JSON.stringify(gSer(AR.drops||[],0)); if(dr!==NET.lastDr||NET.full){ o.dr=JSON.parse(dr); NET.lastDr=dr; }
  const al=B.al?JSON.stringify(gSer(B.al,0)):'null'; if(al!==NET.lastAl||NET.full){ o.al=JSON.parse(al); NET.lastAl=al; }
  const u=B.ufo?JSON.stringify(gSer(B.ufo,0)):'null'; if(u!==NET.lastU||NET.full){ o.u=JSON.parse(u); NET.lastU=u; }
  if(B.ufoBn>0) o.ub=r2(B.ufoBn);
  const sv=B.sup?JSON.stringify(gSer(B.sup,0)):'null'; if(sv!==NET.lastSv||NET.full){ o.sv=JSON.parse(sv); NET.lastSv=sv; }
  if(B.supBn>0) o.sb=r2(B.supBn);
  if(AR.bushes.length!==NET.lastBu||NET.full){ o.bu=AR.bushes.map(b=>b.nid); NET.lastBu=AR.bushes.length; }
  if(NET.evq.length){ o.ev=NET.evq.splice(0); }
  NET.full=false; netSend(o);
}
function netMatchEnd(){ // 방장
  const [sp,sa]=VS.score, win=sp>=VS.need; VS.phase='mend'; netHostSend(); netSend({t:'end',sc:VS.score,need:VS.need}); netShowResult(win,VS.score.slice(),VS.need);
}

/* ---- 도전자: 라운드 · 스냅샷 · 예측 · 보간 ---- */
function netGuestRound(m){
  if(m.re&&VS&&VS.net&&VS.net.grn===m.rn) return;
  VS.mapId=m.mid; VS.round=m.round; if(m.lim) VS.limit=m.lim;
  const h=netGenMap(m.seed,m.w); VS.net.hashOk=h===m.hash; VS.net.hashes=(VS.net.hashes||0)+1;
  if(!VS.net.hashOk){ VS.net.hashBad=(VS.net.hashBad||0)+1; netLog('map hash mismatch → full map'); netSend({t:'mapreq'}); }
  VS.net.grn=m.rn; netGuestReset();
  if(SC!=='vs'){ SC='vs'; hideOv(); $('mini').style.display='flex'; if(typeof hudDom==='function') hudDom(); }
}
function netGuestMapFull(m){ const a=m.ar; const W0=W; W=a.ww; try{ vsGenMap(a.mid); } finally{ W=W0; }
  Object.assign(AR,{bx0:a.bx0,bx1:a.bx1,by0:a.by0,by1:a.by1,ww:a.ww,wh:a.wh,cx:a.cx,cy:a.cy,div:a.div,sp:a.sp});
  AR.rocks=a.rocks.map(rockDe); AR.bushes=a.bushes.map(b=>Object.assign({},b)); netGuestReset(false); }
function rockDe(e){ const k=mkObj(e[1],e[2],e[3],e[4]); k.nid=e[0]; k.hp=e[5]; k.maxHp=e[6]; if(e[7]){ k.loot=true; if(e[7]!==1) k.lootId=e[7]; } if(e[8]){ k.alien=true; } if(e[9]==='G') k.gama=true; else if(e[9]) k.sup=e[9]; return k; }
function netGuestReset(premirrored){
  if(!premirrored){ netMirrorAR(); } else netSetMirror();
  const p=VS.p,a=VS.a; for(const f of[p,a]){ f.sp=null; f.gun=f.baseGun; f.gunId=f.baseId; f.stun=0; f.hp=f.hpMax; f.mag=f.gun.mag; f.reload=0; f.roll=0; f.rollCd=0; f.inv=0; f.hurt=0; f.kx=f.ky=0; f.dx=f.dy=0; f.slowT=0; f.spin=0; f.punchW=0; f.punchT=0; }
  p.x=AR.sp.p.x; p.y=AR.sp.p.y; a.x=AR.sp.a.x; a.y=AR.sp.a.y; p.aim=Math.atan2(a.y-p.y,a.x-p.x); a.aim=Math.atan2(p.y-a.y,p.x-a.x);
  VS.bullets.length=0; VS.dyn.length=0; B.parts.length=0; B.texts.length=0; B.al=null; B.fxs=[]; B.mf=null; B.ufo=null; B.ufoBn=0; B.sup=null; B.supBn=0; B.wfx=[]; AR.drops=[];
  const G=NET.g; G.hist=[]; G.buf=[]; G.bl=new Map(); G.ready=true; VS.phase='intro'; VS.pt=0; VS.t=0; VS.res=null; VS.msg='';
  vsBuildBg(); vsCamUpdate(0,true); ctReset();
}
function fApply(f,s,own){
  f.hp=s.hp; f.hpMax=s.hm; f.mag=s.mg; f.reload=s.rl; f.reloadMax=s.rm; f.rlBase=s.rb; f.rlTried=!!s.rt; f.dynCd=s.dc; f.dynMax=s.dm; f.inv=s.iv; f.hurt=s.hu; f.stun=s.st; f.punchCd=s.pc; f.punchW=s.pw; f.punchT=s.pt; f.punchAng=mA(s.pa);
  f.rev=s.rv; f.slowT=s.sl; f.lassoT=s.ls||0; f.dazT=s.dz||0; f.heavyT=s.hv||0; f.drawT=s.dw||0; f.hc=s.hc||0; f.spin=s.sn; f.perf=!!s.pf;
  const sid=s.sp?s.sp[0]:null; if(sid){ if(!f.sp||f.sp.id!==sid){ f.sp={id:sid,ammo:s.sp[1]}; f.gun=spGun(sid); f.gunId=SPG[sid].look||f.baseId; } else f.sp.ammo=s.sp[1]; } else if(f.sp){ f.sp=null; f.gun=f.baseGun; f.gunId=f.baseId; }
  if(!own){ f.roll=s.ro; f.rollCd=s.rc; const v=mV(s.rx,s.ry); f.rdx=v[0]; f.rdy=v[1]; const d=mV(s.dx,s.dy); f.dx=d[0]; f.dy=d[1]; }
}
function netGuestSnap(m){
  const G=NET.g; if(!G||!VS||!VS.net) return; const t=nowMs(); G.snapAt=t; G.lastQ=m.q;
  if(!G.ready) return;
  const p=VS.p, a=VS.a; const prevPh=VS.phase, prevSc=VS.score.slice();
  VS.phase=m.ph; VS.pt=m.pt; VS.t=m.tt; VS.round=m.rd; VS.score=[m.sc[1],m.sc[0]]; VS.res=m.res==='p'?'a':(m.res==='a'?'p':m.res); VS.msg=m.msg;
  if(prevPh==='intro'&&m.ph==='fight') {}
  if(prevPh==='fight'&&m.ph==='rend'){ ctReset(); if(m.msg!=='시간 종료'){ B.whiteT=0.2; const w=VS.res==='p'; setTimeout(()=>{ if(VS) (w?sfx.win:sfx.lose)(); },250); } }
  // 상대 (보간용 버퍼)
  const so=m.f[0], sm=m.f[1]; fApply(a,so,false); const q=mP(so.x,so.y); G.buf.push({t,x:q[0],y:q[1],a:mA(so.a)}); while(G.buf.length>30) G.buf.shift();
  // 나 (서버 위치와 맞추기)
  fApply(p,sm,true); const S=mP(sm.x,sm.y);
  if(t>G.rollLock){ p.rollCd=sm.rc; if(m.ph!=='fight'){ p.roll=sm.ro; } }
  if(m.ph!=='fight'||!G.hist.length){ const e=Math.hypot(S[0]-p.x,S[1]-p.y); G.lastErr=e; p.x=S[0]; p.y=S[1]; G.hist.length=0; }
  else { let hi=-1,bd=1e9; for(let i=0;i<G.hist.length;i++){ const h=G.hist[i]; if(h.s!==m.k) continue; const d=Math.abs(h.ta-m.kt); if(d<bd){ bd=d; hi=i; } }
    if(hi>=0){ const h=G.hist[hi]; const ex=S[0]-h.x, ey=S[1]-h.y, e=Math.hypot(ex,ey); G.lastErr=e; G.errs=(G.errs||[]); G.errs.push(e); if(G.errs.length>400) G.errs.shift();
      if(e>90){ p.x=S[0]; p.y=S[1]; G.hist.length=0; G.snaps=(G.snaps||0)+1; }
      else if(e>0.5){ p.x+=ex; p.y+=ey; for(let i=hi;i<G.hist.length;i++){ G.hist[i].x+=ex; G.hist[i].y+=ey; } }
      G.hist.splice(0,hi); } }
  // 총알 (id로 이어붙여 반짝이 상태 유지)
  const nb=[], bl=G.bl, seen=new Map();
  for(const e of m.b){ let b=bl.get(e[0]); if(!b){ b={nid:e[0],spk:0}; } const xy=mPh(e[2],e[3],6), v=mV(e[4],e[5]), s0=mPh(e[6],e[7],6);
    b.own=swapO(e[1]); b.x=xy[0]; b.y=xy[1]; b.vx=v[0]; b.vy=v[1]; b.sx=s0[0]; b.sy=s0[1]; b.r=e[8]; b.crit=!!(e[9]&1); b.flare=!!(e[9]&2); b.fall=!!(e[9]&4); b.vk=e[10]||undefined; b.rm=e[11]; b.life=e[12]; b.d=e[13]; b.age=0; b.bx=b.x; b.by=b.y;
    nb.push(b); seen.set(b.nid,b); }
  G.bl=seen; VS.bullets.length=0; for(const b of nb) VS.bullets.push(b);
  // 폭탄
  if(m.dy){ VS.dyn.length=0; for(const e of m.dy){ const s=mPh(e[0],e[1],8), tt=mP(e[2],e[3]); VS.dyn.push({x0:s[0],y0:s[1],tx:tt[0],ty:tt[1],t:e[4],dur:e[5],fuse:e[6],own:swapO(e[7]),x:s[0],y:s[1],z:0,big:true}); } } else VS.dyn.length=0;
  if(m.rk){ const old=new Map(AR.rocks.map(k=>[k.nid,k])); AR.rocks=m.rk.map(e=>{ let k=old.get(e[0]); if(k){ if(e[5]<k.hp) k.hit=0.14; k.hp=e[5]; k.maxHp=e[6]; return k; } k=rockDe(e); const q=mP(k.x,k.y); k.x=q[0]; k.y=q[1]; return k; }); }
  if(m.dr) AR.drops=m.dr.map(d=>{ const o=Object.assign({},d); const q=mP(d.x,d.y); o.x=q[0]; o.y=q[1]; const v=mV(d.vx||0,d.vy||0); o.vx=v[0]; o.vy=v[1]; o.nop=swapO(d.nop); return o; });
  if(m.al!==undefined) B.al=m.al?alDe(m.al):null;
  if(m.u!==undefined) B.ufo=m.u?ufoDe(m.u):null;
  if(m.ub) B.ufoBn=Math.max(B.ufoBn||0,m.ub);
  if(m.sv!==undefined) B.sup=m.sv?supDe(m.sv):null;
  if(m.sb) B.supBn=Math.max(B.supBn||0,m.sb);
  if(m.bu){ const S=new Set(m.bu); AR.bushes=AR.bushes.filter(b=>S.has(b.nid)); }
  if(m.ev) for(const ev of m.ev){ try{ netPlayEv(ev); }catch(e){} }
}
function fRef(v){ return v==='#F0'?VS.a:(v==='#F1'?VS.p:v); }
function alDe(A){
  const sh=(A.sh||[]).map(s=>{ const o=Object.assign({},s); const q=mPh(s.x,s.y,6), q0=mPh(s.sx,s.sy,6), v=mV(s.vx,s.vy); o.x=q[0]; o.y=q[1]; o.sx=q0[0]; o.sy=q0[1]; o.vx=v[0]; o.vy=v[1]; o.own=swapO(s.own); return o; });
  const well=A.well?Object.assign({},A.well,(()=>{ const q=mP(A.well.x,A.well.y); return {x:q[0],y:q[1],own:swapO(A.well.own)}; })()):null;
  const pud=(A.pud||[]).map(p=>{ const q=mP(p.x,p.y); return Object.assign({},p,{x:q[0],y:q[1],own:swapO(p.own)}); });
  const beam=(A.beam||[]).map(b=>{ const a0=mPh(b.x0,b.y0,6), a1=mPh(b.x1,b.y1,6); return Object.assign({},b,{x0:a0[0],y0:a0[1],x1:a1[0],y1:a1[1],own:swapO(b.own)}); });
  const dr=(A.dr||[]).map(d=>{ const q=mPh(d.x,d.y,50), v=mV(d.vx||0,d.vy||0); return Object.assign({},d,{x:q[0],y:q[1],vx:v[0],vy:v[1],own:swapO(d.own),tgt:fRef(d.tgt)}); });
  return {sh,well,pud,beam,dr,ex:(A.ex||[]).map(exDe)};
}
function ufoDe(U){ const u=Object.assign({},U); if(U.ships) u.ships=U.ships.map(s=>{ const q=mP(s.sx,s.sy); const hx=mP(s.hx,s.sy)[0]; return Object.assign({},s,{sx:q[0],sy:q[1],hx,hy:q[1]-(s.sy-s.hy),x:mP(s.x,s.sy)[0],y:q[1]-(s.sy-s.y),c:s.c?true:null,rc:s.rc?true:null}); }); return u; }
function netPress(k,x,y){
  if(!(SC==='vs'&&VS&&VS.net&&NET.role==='guest')) return false; const G=NET.g; if(!G) return true;
  if(k==='roll'){ const m=window.__netBot?{x:0,y:0}:ctMove(); G.press.push({k,x:m.x,y:m.y}); }
  else if(k==='dyn') G.press.push({k,x,y}); else G.press.push({k}); return true;
}
function netFireFx(f,ang){ // 도전자: 내 총 연출은 바로 (실제 총알은 방장이 만들어요)
  const vk=visGun(f), id=f.sp&&f.sp.id; const mx=f.x+Math.cos(ang)*26, my=f.y-6+Math.sin(ang)*26; f.recoil=1; f.rev=Math.max(f.rev,1);
  if(id&&isAlien(id)){ muzzleFx(id,mx,my,ang,0); wsnd(id); return; }
  if(id&&isEra(id)){ const K=SPG[id].kind; if(K==='mel'||EHOLD[id]||id==='mark'||id==='match'||id==='lmg') return; muzzleFx(id,mx,my,ang,0); return; }
  B.muzzles.push({x:mx,y:my,a:ang,t:0.07,big:f.gunId==='shotgun'||f.gunId==='flare'}); addLight(mx,my,90,0.08); sparks(mx,my,f.gunId==='shotgun'?6:3,'#fff3a0',ang,0.5,260);
  sfx.shot(f.gunId); shake(f.gunId==='shotgun'?3.5:f.gunId==='rifle'?3:1.6); muzzleFx(vk,mx,my,ang,0);
}
function netGuestStep(dt){
  const G=NET.g; if(!G) return; const p=VS.p, a=VS.a;
  B.shake=Math.max(0,B.shake-dt*28); B.flash=Math.max(0,B.flash-dt*2); B.whiteT=Math.max(0,B.whiteT-dt);
  B.t+=dt; VS.pt+=dt; if(VS.phase==='fight') VS.t+=dt; if(B.ufoBn>0) B.ufoBn-=dt;
  for(let i=B.muzzles.length-1;i>=0;i--){ B.muzzles[i].t-=dt; if(B.muzzles[i].t<=0) B.muzzles.splice(i,1); }
  for(let i=B.lights.length-1;i>=0;i--){ B.lights[i].life-=dt; if(B.lights[i].life<=0) B.lights.splice(i,1); }
  stepParts(dt); if(!G.ready||!AR) return;
  for(const k of AR.rocks) if(k.hit>0) k.hit-=dt;
  for(const f of[p,a]){ f.blink-=dt; if(f.blink<-3.2) f.blink=0.14; f.recoil=Math.max(0,f.recoil-dt*8); f.hurt=Math.max(0,f.hurt-dt); f.punchT=Math.max(0,f.punchT-dt); f.rev=Math.max(0,f.rev-dt); }
  stepAlien(dt);
  // 입력
  tickAutoReload(p,fullMag(p),()=>{ netPress('reload'); },dt);
  const I=netLocalIn(p,dt); if(I.press) for(const q of I.press) G.press.push(q);
  if(I.has&&VS.phase!=='wait'){ p.aim=I.aim; p.face=Math.cos(I.aim)>=0?1:-1; }
  G.acc+=dt; G.fireT-=dt;
  if(G.acc>=1/30){ G.acc=Math.min(G.acc-1/30,1/30); G.seq++; G.ta=0;
    const fight=VS.phase==='fight'; if(I.pulse) G.sn=(G.sn||0)+1;
    const out={t:'i',s:G.seq,mx:0,my:0,a:r2(mA(p.aim)),f:fight&&I.fire?1:0,sn:G.sn||0,rn:G.rn||0,ln:G.ln||0,pn:G.pn||0,dn:G.dn||0,ld:Math.round(netInterpDelay()),rmode:rlMode(p),fmode:fireMode(p)};
    if(fight&&p.stun<=0){ const v=mV(I.mx,I.my); out.mx=r2(v[0]); out.my=r2(v[1]); G.cur={mx:I.mx,my:I.my}; } else G.cur={mx:0,my:0};
    for(const q of G.press.splice(0)){ if(!fight) continue;
      if(q.k==='roll'){ let dx=q.x,dy=q.y; if(Math.hypot(dx,dy)<0.1){ dx=-Math.cos(p.aim); dy=-Math.sin(p.aim); } const v=mV(dx,dy); G.rn=(G.rn||0)+1; out.rn=G.rn; out.rx=r2(v[0]); out.ry=r2(v[1]); if(p.stun<=0){ vsRoll(p,dx,dy); G.rollLock=nowMs()+(NET.ping||100)+200; } }
      else if(q.k==='reload'){ G.ln=(G.ln||0)+1; out.ln=G.ln; sfx.click&&sfx.click(); }
      else if(q.k==='punch'){ G.pn=(G.pn||0)+1; out.pn=G.pn; }
      else if(q.k==='dyn'){ G.dn=(G.dn||0)+1; out.dn=G.dn; const v=mP(q.x,q.y); out.dx=r1(v[0]); out.dy=r1(v[1]); } }
    if(out.dx!=null){ G.lastD=[out.dx,out.dy]; } else if(G.lastD){ out.dx=G.lastD[0]; out.dy=G.lastD[1]; }
    if(out.rx!=null){ G.lastR=[out.rx,out.ry]; } else if(G.lastR){ out.rx=G.lastR[0]; out.ry=G.lastR[1]; }
    netSend(out); }
  // 내 움직임 예측 (방장과 같은 코드)
  if(VS.phase==='fight'){
    p.rollCd=Math.max(0,p.rollCd-dt); p.inv=Math.max(0,p.inv-dt);
    if(p.roll>0){ p.roll-=dt; vsMove(p,p.x+p.rdx*400*slowMul(p)*dt,p.y+p.rdy*400*slowMul(p)*dt); if(Math.random()<0.5) addP({k:'ghost',x:p.x,y:p.y,vx:0,vy:0,life:0.2,max:0.2,c:'#79d9a2',s:14,rot:0,vr:0,g:0}); }
    const c=G.cur; if(p.stun<=0){ p.dx=c.mx; p.dy=c.my; if(p.roll<=0&&(c.mx||c.my)){ vsMove(p,p.x+c.mx*p.spd*slowMul(p)*dt,p.y+c.my*p.spd*slowMul(p)*dt); p.step+=dt*Math.hypot(c.mx,c.my)*14; } }
    G.ta+=dt; G.hist.push({s:G.seq,ta:G.ta,x:p.x,y:p.y}); if(G.hist.length>240) G.hist.shift();
    if(I.fire&&p.roll<=0&&p.reload<=0&&p.mag>0&&G.fireT<=0&&p.stun<=0&&p.hp>0){ netFireFx(p,p.aim); G.fireT=1/p.gun.rate*(visGun(p)==='gat'?(1/(0.4+0.6*(p.spin||0))):1); }
  }
  // 상대: 약 100ms 뒤를 보간
  const rt=nowMs()-netInterpDelay(); const L=G.buf; if(L.length){ let s0=L[0],s1=L[L.length-1];
    for(let i=0;i<L.length-1;i++){ if(L[i].t<=rt&&L[i+1].t>=rt){ s0=L[i]; s1=L[i+1]; break; } }
    let x,y,an; if(rt>=s1.t){ x=s1.x; y=s1.y; an=s1.a; } else if(rt<=s0.t){ x=s0.x; y=s0.y; an=s0.a; } else { const k=(rt-s0.t)/Math.max(1,s1.t-s0.t); x=s0.x+(s1.x-s0.x)*k; y=s0.y+(s1.y-s0.y)*k; an=s0.a+angDiff(s1.a,s0.a)*k; }
    const md=Math.hypot(x-a.x,y-a.y); a.step+=md/Math.max(1,a.spd)*14; if(Math.abs(x-a.x)>0.3) a.face=x>a.x?1:-1; a.x=x; a.y=y; a.aim=an; if(Math.abs(Math.cos(an))>0.2) a.face=Math.cos(an)>=0?1:-1; }
  // 총알: 상대 총알은 상대와 같은 시간(조금 과거)으로, 내 총알은 현재로
  const lag=netInterpDelay()/1000;
  for(let i=VS.bullets.length-1;i>=0;i--){ const b=VS.bullets[i]; b.age+=dt; const back=b.own===1?lag:0; const tt=b.age-back;
    b.x=b.bx+b.vx*tt; b.y=b.by+b.vy*tt; if(b.own===1&&((b.x-b.sx)*b.vx+(b.y-b.sy)*b.vy)<0){ b.x=b.sx; b.y=b.sy; b.hide=true; } else b.hide=false;
    if(b.age>b.life+0.2) VS.bullets.splice(i,1); }
  for(const d of VS.dyn){ d.t+=dt; const q=Math.min(1,d.t/d.dur); d.x=d.x0+(d.tx-d.x0)*q; d.y=d.y0+(d.ty-d.y0)*q; d.z=Math.sin(q*Math.PI)*50; }
  if(B.al&&B.al.sh) for(const s of B.al.sh){ s.x+=s.vx*dt; s.y+=s.vy*dt; }
  if(B.al&&B.al.dr) for(const d of B.al.dr){ if(d.gone>0){ d.x+=(d.vx||0)*dt; d.y+=(d.vy||0)*dt; } else if(d.tgt&&d.tgt.x!=null){ d.ph=(d.ph||0)+dt*3; const hx=d.tgt.x+Math.sin(d.ph*0.7)*20, hy=d.tgt.y-50+Math.sin(d.ph)*5, k=Math.min(1,dt*5); d.x+=(hx-d.x)*k; d.y+=(hy-d.y)*k; } }
  const u=B.ufo; if(u&&u.ships&&u.st!=='done'&&u.st!=='wait'){ u.pt+=dt; const D=UFO_DUR[u.st], q=D?clamp(u.pt/D,0,1):0;
    for(const s of u.ships){ if(u.st==='arrive'||u.st==='rarrive'){ const e=easeO(q); s.x=s.hx-380*(1-e); s.y=s.hy-140*(1-e)+Math.sin(B.t*5)*2; } else if(u.st==='leave'||u.st==='rleave'){ const e=easeI(q); s.x=s.hx+380*e; s.y=s.hy-150*e; } else { s.x=s.hx; s.y=s.hy+Math.sin(B.t*3)*3; } } }
  if(AR.drops) for(const d of AR.drops){ d.t=(d.t||0)+dt; }
  vsCamUpdate(dt);
}
function netInterpDelay(){ return Math.max(70,Math.min(200,60+(NET.jit||0)*2)); }

/* ---- 매 프레임 (frame 루프에서 호출) ---- */
function netFrame(dt){
  if(!NET.role) return;
  if(NET.role==='host'&&VS&&VS.net&&NET.st==='match'&&!NET.hold) netHostSend();
  if(NET.role==='guest'&&NET.g&&NET.g.snapAt){ const G=NET.g, gap=nowMs()-G.snapAt; if(G.lastSnapAt0){ const d=Math.abs((G.snapAt-G.lastSnapAt0)-50); NET.jit=(NET.jit||0)*0.95+d*0.05; } G.lastSnapAt0=G.snapAt; }
}
function netHud(){
  if(!VS||!VS.net) return; const hcx=W<800?(W-150)/2:W/2;
  T(netPingTxt(),hcx,66,9.5,NET.ping>180?'#ffd0b0':'#e8ffe8','center',3);
  if(VS.phase==='wait') { ctx.save(); ctx.translate(W/2,H*0.42); woodPlate(-150,-26,300,52); T('방장과 맞추는 중…',0,0,18,'#fff4c8','center',5); ctx.restore(); }
  if(NET.st==='lost'){ const left=Math.max(0,Math.ceil((NET.lostAt+15000-nowMs())/1000)); ctx.save(); ctx.translate(W/2,H*0.3); woodPlate(-180,-30,360,60); T('연결이 끊겼어요 · 다시 연결 중… '+left+'초',0,-6,15,'#fff4c8','center',5); T('15초 안에 돌아오지 않으면 남은 사람이 승리해요',0,14,10.5,INK,'center',0); ctx.restore(); }
}

/* ---- 연습용 봇 입력 (테스트) ---- */
function botIn(me,op,dt){
  const b=NET.bot||(NET.bot={t:0,str:1,strT:0,rT:2+Math.random()*3,dT:3+Math.random()*4,lT:0,aimE:0});
  b.t+=dt; const press=[]; const dx=op.x-me.x, dy=op.y-me.y, d=Math.hypot(dx,dy)||1, ux=dx/d, uy=dy/d;
  b.strT-=dt; if(b.strT<=0){ b.strT=0.5+Math.random()*0.9; b.str=Math.random()<0.5?-1:1; b.aimE=(Math.random()-0.5)*0.16; }
  const los=hasLOS(me.x,me.y,op.x,op.y); let mx=0,my=0; const want=Math.min(me.gun.range*0.62,300);
  if(!los){ const nd=navDir?navDir(me,op.x,op.y):null; if(nd&&(nd.x||nd.y)){ mx=nd.x; my=nd.y; } else { mx=ux; my=uy; } mx+=-uy*b.str*0.4; my+=ux*b.str*0.4; }
  else { if(d>want+40){ mx=ux; my=uy; } else if(d<want-70){ mx=-ux; my=-uy; } mx+=-uy*b.str*0.85; my+=ux*b.str*0.85; }
  const l=Math.hypot(mx,my); if(l>1){ mx/=l; my/=l; }
  const aim=Math.atan2(op.y-(me.y-6),op.x-me.x)+b.aimE;
  const fire=los&&d<me.gun.range*0.95&&op.hp>0;
  if(me.mag<=0&&me.reload<=0){ b.lT-=dt; if(b.lT<=0){ b.lT=0.4; press.push({k:'reload'}); } }
  b.rT-=dt; if(b.rT<=0){ b.rT=2.5+Math.random()*3; press.push({k:'roll',x:-uy*b.str,y:ux*b.str}); }
  if(d<52&&me.punchCd<=0&&Math.random()<dt*4) press.push({k:'punch'});
  b.dT-=dt; if(b.dT<=0&&d<DYN_RANGE&&me.dynCd<=0){ b.dT=4+Math.random()*4; press.push({k:'dyn',x:op.x,y:op.y}); }
  return {mx,my,has:true,aim,fire,press};
}

/* =================== 친구 대전 화면 =================== */
function netUi(msg){ const e=$('netSt'); if(e) e.textContent=msg; }
function netLink(){ const u=location.origin+location.pathname; const s=netParam('sig'); return u+'?room='+NET.code+(s?'&sig='+encodeURIComponent(s):''); }
function showNetMenu(msg){
  SC='net'; VS=null; B=null; setTip(''); $('mini').style.display='none'; setMusic('town');
  const pre=(netParam('room')||NET.lastCode||'').toUpperCase().slice(0,6);
  showOv('<div class="board paper" style="max-width:560px"><div class="plank wood">친구 대전 · 온라인 1:1</div>'+
    '<p class="mini" style="margin:2px 0 6px;text-align:center">방을 만들고 코드를 친구에게 보내거나, 친구가 보낸 코드로 들어가요. 가입·결제 없음 · 서로 직접 연결(P2P)</p>'+
    '<div class="row" style="align-items:center"><button class="big" id="netNew" style="flex:1;margin:0;background:#8fe3a8">방 만들기</button></div>'+
    '<div class="row" style="align-items:center;margin-top:6px"><input id="netCode" maxlength="6" placeholder="방 코드" value="'+pre+'" autocomplete="off" autocapitalize="characters" spellcheck="false" style="flex:1;min-width:0;font-family:inherit;font-size:22px;font-weight:900;letter-spacing:4px;text-align:center;text-transform:uppercase;padding:8px;border-radius:12px;border:3px solid #3b2a2a;background:#fffaf0"><button class="big" id="netGo" style="flex:0 0 120px;margin:0">참가</button></div>'+
    '<p id="netSt" class="mini" style="min-height:16px;margin:6px 0 2px;text-align:center;color:'+(msg?'#b0402a':'inherit')+'">'+(msg||'')+'</p>'+
    '<p class="mini" style="margin:0 0 4px;text-align:center">연결 중개: '+netSigLabel()+' <button class="chip" id="netSigB" style="display:inline-flex;vertical-align:middle;padding:2px 8px;font-size:11px">변경</button></p>'+
    '<button class="big sm" id="netBack" style="max-width:220px">← 뒤로</button></div>','center');
  $('netNew').onclick=()=>{ audioInit(); sfx.click(); netCreate(); };
  const go=()=>{ audioInit(); sfx.click(); netJoin($('netCode').value); };
  $('netGo').onclick=go; $('netCode').onkeydown=e=>{ if(e.key==='Enter') go(); e.stopPropagation(); }; $('netCode').onkeyup=e=>e.stopPropagation();
  $('netSigB').onclick=()=>{ sfx.click(); const v=prompt('신호 서버 주소 (비우면 공용 PeerJS 서버)\n예: ws://192.168.0.10:9000  /  wss://내도메인',save.netSig||''); if(v!==null){ save.netSig=v.trim(); persist(); showNetMenu(); } };
  $('netBack').onclick=()=>{ sfx.click(); netQuit(); showModes(); };
}
function showNetJoining(){ SC='net'; showOv('<div class="card paper" style="max-width:420px"><h2 style="margin:4px 0">방 '+NET.code+'에 들어가는 중…</h2><p id="netSt" class="mini">신호 서버에 연결하는 중…</p><button class="big sm" id="netCancel">취소</button></div>','center'); $('netCancel').onclick=()=>{ sfx.click(); netQuit(); showNetMenu(); }; }
function showNetRoom(msg){
  SC='net'; const link=netLink();
  showOv('<div class="board paper" style="max-width:560px"><div class="plank wood">방을 만들었어요</div>'+
    '<p style="margin:2px 0;text-align:center">친구에게 이 코드를 알려 주세요</p>'+
    '<div id="netCodeBig" style="font-size:46px;font-weight:900;letter-spacing:10px;line-height:1.1;text-align:center;color:#3b2a2a;margin:0 0 2px">'+NET.code+'</div>'+
    '<div class="row"><button class="big sm" id="netCopy" style="flex:1;margin:0">코드 복사</button><button class="big sm" id="netShare" style="flex:1;margin:0;background:#bfe0ff">링크 보내기</button></div>'+
    '<p class="mini" style="margin:6px 0 2px;text-align:center;word-break:break-all">'+link+'</p>'+
    '<p id="netSt" class="mini" style="text-align:center;margin:4px 0">'+(msg||'친구를 기다리는 중…')+'</p>'+
    '<button class="big sm" id="netClose" style="max-width:220px">방 닫기</button></div>','center');
  $('netCopy').onclick=()=>{ sfx.click(); netCopy(NET.code,'코드를 복사했어요!'); };
  $('netShare').onclick=()=>{ sfx.click(); if(navigator.share){ navigator.share({title:'HILL N GUN 친구 대전',text:'HILL N GUN 대결하자! 방 코드: '+NET.code,url:link}).catch(()=>{}); } else netCopy(link,'링크를 복사했어요!'); };
  $('netClose').onclick=()=>{ sfx.click(); netQuit(); showNetMenu(); };
}
function netCopy(s,ok){ const done=()=>netUi(ok); try{ if(navigator.clipboard&&window.isSecureContext){ navigator.clipboard.writeText(s).then(done,()=>fb()); return; } }catch(e){} fb();
  function fb(){ const t=document.createElement('textarea'); t.value=s; t.style.position='fixed'; t.style.opacity='0'; document.body.appendChild(t); t.select(); try{ document.execCommand('copy'); done(); }catch(e){ netUi('복사가 안 돼요. 코드를 직접 알려 주세요: '+s); } t.remove(); } }
function showNetLobby(){
  SC='net'; const host=NET.role==='host', me=NET.me, op=NET.op||{}; const C=NET.cfg;
  let h='<div class="board paper" style="max-width:700px;padding-top:6px"><div class="row" style="align-items:center;margin:0 0 2px"><b style="flex:1;font-size:16px">친구 대전 · 방 '+NET.code+'</b><span class="mini" id="netPing">'+netPingTxt()+'</span></div>';
  h+='<div class="row" style="gap:6px;margin:0 0 4px"><div style="flex:1;background:#fff4d8;border:2px solid #3b2a2a;border-radius:10px;padding:3px 8px;font-size:12px;color:#3b2a2a"><b>나</b> ('+(host?'방장':'도전자')+') · '+chById(me.ch||myCh()).short+' · '+VG[me.gun].name+' · '+PERKS.find(q=>q.id===me.perk).name+' · '+(me.ready?'<b style="color:#2f9e5e">준비 완료</b>':'준비 전')+'</div>'+
     '<div style="flex:1;background:#fff4d8;border:2px solid #3b2a2a;border-radius:10px;padding:3px 8px;font-size:12px;color:#3b2a2a"><b>친구</b> · '+(op.gun?'<span id="netOpCh">'+chById(op.ch).short+'</span> · '+VG[op.gun].name+' · '+(PERKS.find(q=>q.id===op.perk)||PERKS[0]).name:'…')+' · '+(op.ready?'<b style="color:#2f9e5e">준비 완료</b>':'준비 전')+'</div></div>';
  h+='<div class="chips"><span style="font-size:12px;font-weight:900;color:#3b2a2a;margin:0 2px 0 0;align-self:center">캐릭터</span>'+chChips(chOk(me.ch||myCh()),'nc').replace('<div class="chips chrow">','').replace(/<\/div>$/,'')+'</div>';
  h+='<div class="chips"><span style="font-size:12px;font-weight:900;color:#3b2a2a;margin:0 2px 0 0;align-self:center">총</span>'; for(const gid of GUN_ORDER) h+='<button class="chip'+(me.gun===gid?' on':'')+'" data-ng="'+gid+'"><img src="'+iconFor(gid,'#f6e8c8')+'">'+VG[gid].name+'</button>'; h+='</div>';
  h+='<div class="chips"><span style="font-size:12px;font-weight:900;color:#3b2a2a;margin:0 2px 0 0;align-self:center">특성</span>'; for(const p of PERKS) h+='<button class="chip'+(me.perk===p.id?' on':'')+'" data-np="'+p.id+'" title="'+p.desc+'">'+p.name+'</button>'; h+='</div>';
  h+='<div class="chips"><span style="font-size:12px;font-weight:900;color:#3b2a2a;margin:0 2px 0 0;align-self:center">맵'+(host?'':' (방장)')+'</span>'; for(const m of VMAPS) h+='<button class="chip mp'+(C.map===m.id?' on':'')+'" data-nm="'+m.id+'"'+(host?'':' disabled style="opacity:'+(C.map===m.id?1:0.45)+'"')+'><img src="'+mapThumb(m.id)+'">'+m.name+'</button>'; h+='</div>';
  h+='<div class="chips"><span style="font-size:12px;font-weight:900;color:#3b2a2a;margin:0 2px 0 0;align-self:center">장전</span>'+rlChips().replace('<div class="chips">','').replace('</div>','')+'</div>';
  h+='<div class="chips"><span style="font-size:12px;font-weight:900;color:#3b2a2a;margin:0 2px 0 0;align-self:center">발사</span>'+fireChips().replace('<div class="chips">','').replace('</div>','')+'</div>';
  h+='<div class="row" style="align-items:center"><div class="chips"><button class="chip'+(C.fmt===3?' on':'')+'" data-nf="3"'+(host?'':' disabled')+'>3판 2선승</button><button class="chip'+(C.fmt===5?' on':'')+'" data-nf="5"'+(host?'':' disabled')+'>5판 3선승</button></div>'+
     '<button class="big" id="netReady" style="flex:1;margin:0;padding:8px;background:'+(me.ready?'#ffe38a':'#8fe3a8')+'">'+(me.ready?'준비 취소':'준비!')+'</button><button class="big sm" id="netLeave" style="flex:0 0 96px;margin:0;padding:8px">나가기</button></div>';
  h+='<p class="mini" id="netSt" style="text-align:center;margin:4px 0 0">'+(me.ready&&!op.ready?'친구가 준비하길 기다리는 중…':(!me.ready?'총·특성·조작을 고르고 준비를 눌러요. 둘 다 준비되면 바로 시작! (조작은 각자 설정대로)':'곧 시작해요!'))+'</p></div>';
  showOv(h,'center');
  const sendSel=()=>{ Object.assign(me,ctlPack()); netSend({t:'sel',gun:me.gun,perk:me.perk,ready:me.ready,rmode:me.rmode,fmode:me.fmode,ch:me.ch}); };
  bindCtl(()=>{ me.ready=false; sendSel(); showNetLobby(); });
  ov.querySelectorAll('[data-nc]').forEach(el=>el.onclick=()=>{ setMyCh(el.dataset.nc); me.ch=myCh(); me.ready=false; sfx.click(); sendSel(); showNetLobby(); });
  ov.querySelectorAll('[data-ng]').forEach(el=>el.onclick=()=>{ me.gun=el.dataset.ng; me.ready=false; sfx.click(); sendSel(); showNetLobby(); });
  ov.querySelectorAll('[data-np]').forEach(el=>el.onclick=()=>{ me.perk=el.dataset.np; me.ready=false; sfx.click(); sendSel(); showNetLobby(); });
  if(host){ ov.querySelectorAll('[data-nm]').forEach(el=>el.onclick=()=>{ C.map=el.dataset.nm; me.ready=false; sfx.click(); netSend({t:'cfg',map:C.map,fmt:C.fmt}); sendSel(); showNetLobby(); });
    ov.querySelectorAll('[data-nf]').forEach(el=>el.onclick=()=>{ C.fmt=+el.dataset.nf; me.ready=false; sfx.click(); netSend({t:'cfg',map:C.map,fmt:C.fmt}); sendSel(); showNetLobby(); }); }
  $('netReady').onclick=()=>{ audioInit(); me.ready=!me.ready; sfx.click(); sendSel(); showNetLobby(); netMaybeGo(); };
  $('netLeave').onclick=()=>{ sfx.click(); netQuit(); showNetMenu(); };
}
function netShowResult(win,sc,need,why,dead){
  NET.cap=false; NET.st=dead?'over':'result'; SC='vsres'; paused=false; ctReset(); $('mini').style.display='none';
  NET.res={win,sc,why:why||''}; save.net=save.net||{w:0,l:0}; if(win) save.net.w++; else save.net.l++; persist();
  setTimeout(()=>{ if(win) sfx.win(); else sfx.lose(); },50);
  const left=why==='left';
  showOv('<div class="card paper" style="max-width:460px"><div class="logo" style="font-size:34px">'+(win?'<b>VICTORY!</b>':'DEFEAT')+'</div><h2 style="margin:6px 0 2px">'+(left?'친구가 나갔어요 — 승리!':(win?'친구를 꺾었다!':'친구에게 졌어요…'))+'</h2>'+
    '<p style="font-size:20px;font-weight:900;margin:2px 0">나 '+sc[0]+' : '+sc[1]+' 친구 <span class="mini">('+(need===3?'5판 3선승':'3판 2선승')+')</span></p>'+
    '<p class="mini" style="margin:2px 0">친구 대전 전적 '+save.net.w+'승 '+save.net.l+'패</p><p class="mini" id="netReSt" style="min-height:14px;margin:2px 0"></p>'+
    '<div class="row" style="margin-top:4px">'+(dead?'':'<button class="big sm" id="netRe" style="flex:1.3;margin:0;background:#8fe3a8">재대결</button><button class="big sm" id="netLob" style="flex:1;margin:0">장비 바꾸기</button>')+'<button class="big sm" id="netOut" style="flex:1;margin:0">나가기</button></div></div>','center');
  if(!dead){ $('netRe').onclick=()=>{ sfx.click(); NET.want.re=true; netSend({t:'re'}); netReUi(); netMaybeRematch(); }; $('netLob').onclick=()=>{ sfx.click(); netToLobby(true); }; netReUi(); }
  $('netOut').onclick=()=>{ sfx.click(); netQuit(); showModes(); };
}
function netPauseMenu(){
  showOv('<div class="board paper" style="max-width:460px"><div class="plank wood">친구 대전</div><p class="mini" style="text-align:center">온라인 대전 중에는 게임이 멈추지 않아요.</p><p style="text-align:center" id="netPing">'+netPingTxt()+'</p>'+
    '<div class="row"><button class="big" id="resumeB" style="flex:1.4">계속하기</button><button class="big sm" id="quitB" style="flex:1">기권하고 나가기</button></div></div>','center');
  $('resumeB').onclick=()=>{ sfx.click(); hideOv(); }; $('quitB').onclick=()=>{ sfx.click(); netQuit(); showModes(); };
}
function netAutoJoin(){ const r=netParam('room'); if(!r) return false; showNetMenu(); setTimeout(()=>netJoin(r),50); return true; }
