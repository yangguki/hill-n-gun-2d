/* =================== v13: 대전 (1대1 ~ 3대3 한 모드) · v10: 3대3 친구 대전 (중계 서버 없음 · 방장 중심 별 모양 P2P) ===================
   방장 1명이 판정(시뮬레이션)을 맡고 친구 최대 5명이 방장에게 직접 연결해요. 빈 자리는 AI 봇.
   1:1 친구 대전(NET)과는 완전히 따로 동작해요. */
const TM_PREFIX='hillngun-v17t-', TM_V=17, TM_SNAP=0.05, TM_IN=1/30;
const TEAMS=[
  {name:'보안관단',short:'보안관',col:'#ffc93c',ink:'#7a5208',soft:'rgba(255,201,60,.28)',hats:['#d9a84a','#c98f3a','#e6b860'],pon:['#ffe08a','#f6d27a','#ffe9a8']},
  {name:'무법자단',short:'무법자',col:'#b48cff',ink:'#4a2f8f',soft:'rgba(180,140,255,.28)',hats:['#6f52b8','#5a4496','#8468cc'],pon:['#c9b0ff','#b7a0f0','#d8c6ff']}];
const TM_BOTGUN=['revolver','rifle','shotgun','revolver','rifle','shotgun']; // 양 팀 대칭
/* 봇 난이도 4단계. 보통 = 기존 TM_RV 수치 그대로.
   사람이 직접 조작하는 자리(테스트용 __tmBot 포함)는 항상 보통.
   빈 자리 봇과, 연결이 끊겨 AI가 대신하는 자리만 이 설정을 따라요. */
const TM_AI=[
  {id:'easy',  name:'쉬움',   react:0.62,err:0.22, lead:0.08,rollP:0.08,dynP:0.10,perfect:0.00,cool:[1.0,1.9], burst:0.5,rlWait:0.8,rlMag:0.10,tgT:[1.1,1.8], visW:70, hpW:0.12,punch:0.8,loot:0.4,fireP:0.62,spdM:0.90,dmgM:0.88,push:0},
  {id:'normal',name:'보통',   react:0.24,err:0.085,lead:0.60,rollP:0.45,dynP:0.55,perfect:0.30,cool:[0.35,0.85],burst:1.0,rlWait:0.35,rlMag:0.40,tgT:[0.45,0.8],visW:220,hpW:0.60,punch:3.0,loot:1.0,fireP:1,   spdM:1.00,dmgM:1.00,push:0},
  {id:'hard',  name:'어려움', react:0.11,err:0.040,lead:0.88,rollP:0.70,dynP:0.85,perfect:0.55,cool:[0.12,0.32],burst:1.4,rlWait:0.16,rlMag:0.50,tgT:[0.25,0.45],visW:300,hpW:1.10,punch:4.0,loot:1.2,fireP:1,   spdM:1.06,dmgM:1.16,push:1},
  {id:'ace',   name:'고수',   react:0.05,err:0.014,lead:0.95,rollP:0.80,dynP:1.00,perfect:0.75,cool:[0.00,0.10],burst:1.6,rlWait:0.10,rlMag:0.50,tgT:[0.28,0.50],visW:380,hpW:2.00,punch:4.5,loot:1.3,fireP:1,   spdM:1.12,dmgM:1.30,push:1}
];
const tmAiOk=id=>{ const k=id||'normal'; return TM_AI.some(x=>x.id===k)?k:'normal'; };
const tmAi=id=>TM_AI.find(x=>x.id===tmAiOk(id));
const tmSavedAi=()=>tmAiOk(save.tmAi);
const tmRv=f=>{
  if(f&&f.human&&!f.botCtl) return tmAi('normal');
  return tmAi((TM&&TM.ai)||(TNET&&TNET.ai)||window.__aiLv);
};
const TM_RV=tmAi('normal'); // 예전 이름 유지 (보통)
const TM_SMALL=[{id:'arena',name:'광장',desc:'한 화면 아레나 (소형)',limit:60},{id:'tall',name:'협곡길',desc:'세로로 긴 길 (소형)',limit:75}];
const TM_BIG=[{id:'plaza3',name:'큰 광장',desc:'넓힌 광장 · 엄폐물 촘촘',limit:90},{id:'big3',name:'대평원',desc:'넓은 평원 · 덤불 많음',limit:90}];
const TM_MAPS=TM_SMALL.concat(TM_BIG);
// 인원수에 맞는 맵: 3명 이하(1대1·1대2)는 소형, 4명 이상(1대3·2대2·2대3·3대3)은 대형
const tmMapsFor=n=>n<=3?TM_SMALL:TM_BIG;
const tmMapOk=(id,n)=>tmMapsFor(n).some(m=>m.id===id);
const tmDefMap=n=>n<=3?'arena':'big3';
const tmLimit=id=>(TM_MAPS.find(m=>m.id===id)||{limit:90}).limit;
// 인원이 적은 쪽 도움: 모자란 사람 1명당 체력 +TM_BAL (2명 차이면 두 배)
const TM_BAL=0.8;
const tmBal=sz=>{ const k=window.__balK!=null?window.__balK:TM_BAL; return [1+k*Math.max(0,sz[1]-sz[0]),1+k*Math.max(0,sz[0]-sz[1])]; };
const tmSavedSz=()=>[Math.min(3,Math.max(1,(save.tmA|0)||3)),Math.min(3,Math.max(1,(save.tmB|0)||3))];
const TNET={role:null,st:'off',code:'',sid:'',peer:null,conn:null,guests:new Map(),tr:null,slots:null,sz:[3,3],solo:false,up:false,ai:'normal',map:'big3',me:0,gn:0,stats:null,lastRx:0,ping:0,timer:null,msg:''};
let TM=null;
const tmLostMs=()=>window.__tmLostMs||15000;
const tmBridge=()=>!!window.__bridge3;

/* ---------- 전송 ---------- */
function tmStat(n){ if(TNET.stats){ TNET.stats.tx+=n; TNET.stats.txN++; } }
function tmSendRec(rec,o){ if(!rec||rec.gone) return; const s=typeof o==='string'?o:JSON.stringify(o); tmStat(s.length); rec.tx=(rec.tx||0)+s.length; try{ rec.send(s); }catch(e){} }
function tmBroadcast(o){ const s=JSON.stringify(o); for(const r of TNET.guests.values()) tmSendRec(r,s); }
function tmToHost(o){ if(!TNET.tr) return; const s=JSON.stringify(o); tmStat(s.length); try{ TNET.tr.send(s); }catch(e){} }
window.__tmBridgeRecv=(from,s)=>{ try{ tmRx(from,s); }catch(e){ console.error('tm rx',e&&e.stack||e); } };
function tmRecFor(key){ let r=TNET.guests.get(key); if(!r&&tmBridge()){ r={key,send:s=>window.__tmBridgeSend(key,s),tx:0,lastRx:nowMs()}; TNET.guests.set(key,r); } return r; }
function tmRx(from,s){
  let m; try{ m=JSON.parse(s); }catch(e){ return; }
  if(TNET.stats){ TNET.stats.rx+=s.length; TNET.stats.rxN++; }
  if(TNET.role==='host'){ const r=tmRecFor(from); if(r) tmHostRx(r,m); }
  else if(TNET.role==='guest') tmGuestRx(m);
}

/* ---------- 방 만들기 / 참가 ---------- */
function tmReset(){
  if(TNET.timer){ clearInterval(TNET.timer); TNET.timer=null; }
  try{ if(TNET.conn) TNET.conn.close(); }catch(e){} for(const r of TNET.guests.values()){ try{ r.c&&r.c.close(); }catch(e){} }
  try{ if(TNET.peer) TNET.peer.destroy(); }catch(e){}
  Object.assign(TNET,{role:null,st:'off',code:'',peer:null,conn:null,guests:new Map(),tr:null,slots:null,sz:[3,3],solo:false,up:false,ai:'normal',me:0,gn:0,stats:null,lastRx:0,ping:0,msg:''});
}
function tmSlot0(){ const c=ctlPack(); return {k:'h',sid:'host',name:'방장',gun:(save.vs.sel&&save.vs.sel.gun)||'revolver',ch:myCh(),ready:true,rm:c.rm,fm:c.fm,lk:gLook()}; }
function tmEmpty(){ return {k:'e'}; }
function tmCreate(solo){
  tmReset(); TNET.role='host'; TNET.sid='host'; TNET.sz=tmSavedSz(); TNET.ai=tmAiOk(window.__aiLv||tmSavedAi()); TNET.wr=wrOk(window.__wrLv||save.tmWr); TNET.solo=solo===true;
  TNET.code=TNET.solo?'':(tmBridge()?(window.__bridgeCode3||'TEAM3'):genCode(5));
  const n=TNET.sz[0]+TNET.sz[1];
  TNET.slots=[tmSlot0()]; while(TNET.slots.length<n) TNET.slots.push(tmEmpty()); TNET.me=0; TNET.map=tmMapOk(save.tmMap,n)?save.tmMap:tmDefMap(n);
  TNET.stats={tx:0,rx:0,txN:0,rxN:0,t0:nowMs()};
  TNET.timer=setInterval(tmHostTimer,250);
  if(TNET.solo||tmBridge()){ TNET.st='lobby'; showTmLobby(); return; }
  if(typeof Peer==='undefined'){ showTmMenu('연결 라이브러리를 불러오지 못했어요'); return; }
  TNET.st='opening'; showTmLobby('방을 여는 중…');
  tmOpenPeer();
}
// 혼자 하기 로비에서 '친구 초대' — 같은 로비에서 온라인 방을 열어요
function tmGoOnline(){
  if(TNET.role!=='host'||!TNET.solo) return;
  TNET.solo=false; TNET.code=tmBridge()?(window.__bridgeCode3||'TEAM3'):genCode(5);
  if(tmBridge()){ TNET.st='lobby'; showTmLobby(); return; }
  if(typeof Peer==='undefined'){ TNET.solo=true; TNET.code=''; tmUi('연결 라이브러리를 불러오지 못했어요'); return; }
  TNET.up=true; TNET.st='opening'; showTmLobby('방을 여는 중…'); tmOpenPeer();
}
function tmOpenPeer(){
  const pr=new Peer(TM_PREFIX+TNET.code,peerOpts()); TNET.peer=pr;
  pr.on('open',()=>{ TNET.st='lobby'; TNET.up=false; showTmLobby(); });
  pr.on('error',e=>{ const t=e&&e.type; if(t==='unavailable-id'&&TNET.st==='opening'){ TNET.code=genCode(5); try{pr.destroy();}catch(_){} tmOpenPeer(); return; } if(TNET.st==='opening'){ if(TNET.up){ TNET.up=false; TNET.solo=true; TNET.code=''; TNET.st='lobby'; try{ pr.destroy(); }catch(_){} TNET.peer=null; showTmLobby('방을 열지 못했어요 ('+(t||'오류')+') — 혼자 하기는 계속 돼요'); } else showTmMenu('방을 열지 못했어요 ('+(t||'오류')+')'); } });
  pr.on('connection',c=>{
    c.on('open',()=>{ const key=c.peer; const r={key,c,send:s=>{ if(c.open) c.send(s); },tx:0,lastRx:nowMs()}; TNET.guests.set(key,r);
      c.on('data',d=>{ try{ tmRx(key,typeof d==='string'?d:String(d)); }catch(e){ console.error('tm rx',e); } });
      c.on('close',()=>{ const rr=TNET.guests.get(key); if(rr) rr.closed=true; }); });
  });
}
function tmSid(){ try{ let s=sessionStorage.getItem('hng_tm_sid'); if(!s){ s=Math.random().toString(36).slice(2,10); sessionStorage.setItem('hng_tm_sid',s); } return s; }catch(e){ return Math.random().toString(36).slice(2,10); } }
function tmHello(){ const c=ctlPack(); tmToHost({t:'hi',v:TM_V,sid:TNET.sid,gun:(save.vs.sel&&save.vs.sel.gun)||'revolver',ch:myCh(),rm:c.rm,fm:c.fm,wu:stUnlockList(),lk:gLook()}); }
function tmJoin(code){
  code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6); if(code.length<4&&!tmBridge()){ showTmMenu('방 코드를 확인해 주세요'); return; }
  tmReset(); TNET.role='guest'; TNET.code=code; TNET.sid=window.__tmSid||tmSid(); TNET.st='joining';
  TNET.stats={tx:0,rx:0,txN:0,rxN:0,t0:nowMs()}; TNET.lastRx=nowMs();
  TNET.timer=setInterval(tmGuestTimer,250);
  showTmLobby('방 '+code+'에 들어가는 중…');
  if(tmBridge()){ TNET.tr={send:s=>window.__tmBridgeSend('H',s)}; tmHello(); return; }
  tmConnect();
}
function tmConnect(){
  if(typeof Peer==='undefined'){ showTmMenu('연결 라이브러리를 불러오지 못했어요'); return; }
  const go=()=>{ const c=TNET.peer.connect(TM_PREFIX+TNET.code,{reliable:true,serialization:'raw'}); TNET.conn=c;
    c.on('open',()=>{ TNET.tr={send:s=>{ if(c.open) c.send(s); }}; TNET.lastRx=nowMs(); tmHello(); });
    c.on('data',d=>{ try{ tmRx('H',typeof d==='string'?d:String(d)); }catch(e){ console.error('tm rx',e); } });
    c.on('close',()=>{ TNET.tr=null; }); };
  if(TNET.peer&&!TNET.peer.destroyed&&TNET.peer.open){ go(); return; }
  const pr=new Peer(TM_PREFIX+'g-'+Math.random().toString(36).slice(2,9),peerOpts()); TNET.peer=pr;
  pr.on('open',go);
  pr.on('error',e=>{ const t=e&&e.type; if(TNET.st==='joining') showTmMenu(t==='peer-unavailable'?'방을 찾지 못했어요. 코드를 확인해 주세요':'연결하지 못했어요 ('+(t||'오류')+')'); });
}
function tmQuit(){
  if(TNET.role==='host') tmBroadcast({t:'bye'}); else if(TNET.role==='guest') tmToHost({t:'bye'});
  tmReset(); TM=null; if(SC==='tm'){ VS=null; B=null; CAM.x=CAM.y=0; } ctReset(); $('mini').style.display='none';
}
function tmLink(){ const u=location.origin+location.pathname; const s=netParam('sig'); return u+'?room3='+TNET.code+(s?'&sig='+encodeURIComponent(s):''); }
function tmAutoJoin(){ const r=netParam('room3'); if(!r) return false; showTmMenu(); setTimeout(()=>tmJoin(r),50); return true; }

/* ---------- 방장: 로비 ---------- */
const tmTeamOf=(i,sz)=>i<(sz||TNET.sz)[0]?0:1;
const tmRange=(t,sz)=>{ sz=sz||TNET.sz; return t?[sz[0],sz[0]+sz[1]]:[0,sz[0]]; };
function tmFreeSlot(){
  const S=TNET.slots, hum=[0,1].map(t=>{ const r=tmRange(t); return S.slice(r[0],r[1]).filter(s=>s.k!=='e').length; });
  const order=hum[0]<=hum[1]?[0,1]:[1,0];
  for(const t of order){ const r=tmRange(t); for(let i=r[0];i<r[1];i++) if(S[i].k==='e') return i; }
  return -1;
}
// 방장: 팀 인원수 바꾸기 (1~3 대 1~3). 사람들은 같은 팀에 남고, 넘치면 반대 팀 빈 자리로 옮겨요. 자리가 모자라면 거절
function tmResize(a,b){
  if(TNET.role!=='host'||TNET.st!=='lobby'||!TNET.slots) return false;
  a=Math.min(3,Math.max(1,a|0)); b=Math.min(3,Math.max(1,b|0)); const os=TNET.sz, old=TNET.slots, cap=[a,b];
  const teams=[[],[]];
  old.forEach((s,i)=>{ if(s.k!=='e') teams[tmTeamOf(i,os)].push({s,rec:s.k==='g'?tmRecOfSlot(i):null,host:s.k==='h'}); });
  const hn=teams[0].length+teams[1].length;
  if(hn>a+b){ tmUi('사람이 '+hn+'명이라 '+a+'대'+b+'로는 못 줄여요'); return false; }
  const over=[]; for(let t=0;t<2;t++){ teams[t].sort((x,y)=>(y.host?1:0)-(x.host?1:0)); while(teams[t].length>cap[t]) over.push({t,e:teams[t].pop()}); }
  for(const o of over){ const u=1-o.t; if(teams[u].length>=cap[u]){ tmUi('자리가 모자라서 '+a+'대'+b+'로 못 바꿔요'); return false; } teams[u].push(o.e); }
  const ns=[]; let me=0;
  for(let t=0;t<2;t++){ for(let k=0;k<cap[t];k++){ const e=teams[t][k]; if(e){ if(e.host) me=ns.length; if(e.rec) e.rec.slot=ns.length; if(e.s.k==='g') e.s.ready=false; ns.push(e.s); } else ns.push(tmEmpty()); } }
  TNET.sz=[a,b]; TNET.slots=ns; TNET.me=me; save.tmA=a; save.tmB=b; const n=a+b; if(!tmMapOk(TNET.map,n)) TNET.map=tmDefMap(n); save.tmMap=TNET.map; persist(); tmLobbySync(); return true;
}
function tmHostRx(rec,m){
  rec.lastRx=nowMs();
  if(rec.lost){ rec.lost=false; rec.full=true; const f=TM&&TM.F[rec.slot]; if(f) f.netLost=false; }
  switch(m.t){
    case 'hi':{
      rec.sid=m.sid; let si=TNET.slots.findIndex(s=>s.k==='g'&&s.sid===m.sid);
      if(si<0){
        if(TNET.st!=='lobby'){ tmSendRec(rec,{t:'full',why:'started'}); return; }
        si=tmFreeSlot(); if(si<0){ tmSendRec(rec,{t:'full'}); return; }
        TNET.slots[si]={k:'g',sid:m.sid,name:'친구'+(++TNET.gn),gun:VG[m.gun]?m.gun:'revolver',ch:chOk(m.ch),ready:false,rm:m.rm==='auto'?'auto':'manual',fm:['auto','aim','hold'].includes(m.fm)?m.fm:'hold',lk:lookOk(m.lk)};
      }
      if(Array.isArray(m.wu)) TNET.slots[si].wu=m.wu.filter(i=>typeof i==='string'&&SPG[i]).slice(0,64);
      for(const [k,r] of TNET.guests) if(r!==rec&&r.sid===m.sid){ r.gone=true; TNET.guests.delete(k); }
      rec.slot=si; rec.inS=0; rec.inp=null; rec.done={rn:0,ln:0,pn:0,dn:0,sn:0}; rec.last=[]; rec.full=true;
      tmSendRec(rec,{t:'wel',v:TM_V,slot:si,code:TNET.code});
      if(TNET.st==='lobby') tmLobbySync(); else if(TM) tmRejoin(rec);
      break; }
    case 'pick': if(TNET.st==='lobby'&&rec.slot!=null) tmMoveSlot(rec.slot,m.slot|0,rec); break;
    case 'sel':{ const s=TNET.slots[rec.slot]; if(!s||s.k!=='g') break; if(VG[m.gun]) s.gun=m.gun; if(m.ch) s.ch=chOk(m.ch); if(m.rm) s.rm=m.rm==='auto'?'auto':'manual'; if(m.fm&&['auto','aim','hold'].includes(m.fm)) s.fm=m.fm; if(m.comp!=null) s.comp=tvCompOk(m.comp); if(m.ready!=null) s.ready=!!m.ready; if(TNET.st==='lobby') tmLobbySync(); break; }
    case 'i': if(m.s>(rec.inS||0)){ rec.inS=m.s; rec.inp=m; } break;
    case 'pi': tmSendRec(rec,{t:'po',t0:m.t0}); break;
    case 'bye': tmGuestGone(rec); break;
  }
}
function tmMoveSlot(from,to,rec){
  const S=TNET.slots; if(to<0||to>=S.length||from===to||!S[to]||S[to].k!=='e') return;
  S[to]=S[from]; S[from]=tmEmpty(); if(rec) rec.slot=to; if(S[to].k==='h') TNET.me=to; tmLobbySync();
}
function tmGuestGone(rec){
  rec.gone=true; TNET.guests.delete(rec.key);
  if(TNET.st==='lobby'){ const i=TNET.slots.findIndex(s=>s.k==='g'&&s.sid===rec.sid); if(i>=0) TNET.slots[i]=tmEmpty(); tmLobbySync(); }
  else if(TM){ const f=TM.F[rec.slot]; if(f&&f.human&&!f.botCtl) tmReplace(f,rec); }
}
function tmLobbyPub(){ return TNET.slots.map(s=>s.k==='e'?{k:'e'}:{k:s.k,n:s.name,g:s.gun,c:chOk(s.ch),r:s.ready?1:0,rm:s.rm,fm:s.fm}); }
function tmLobbySync(){
  const pub=tmLobbyPub();
  const wn=tmWrCommon().length;
  const x19=tvOpts(); for(const r of TNET.guests.values()) if(r.slot!=null) tmSendRec(r,{t:'lob',slots:pub,map:TNET.map,you:r.slot,sz:TNET.sz,ai:TNET.ai,wr:wrOk(TNET.wr),wn,x19});
  if(SC==='tmnet'&&!TM) showTmLobby();
}
function tmAllReady(){ return TNET.slots.every(s=>s.k!=='g'||s.ready); }
function tmHostTimer(){
  const now=nowMs();
  for(const r of [...TNET.guests.values()]){
    if(r.gone) continue;
    if(!r.lost&&now-r.lastRx>2500){ r.lost=true; r.lostAt=r.lastRx; const f=TM&&TM.F[r.slot]; if(f&&f.human) f.netLost=true; }
    if(r.lost&&!r.replaced&&now-r.lostAt>=tmLostMs()){
      if(TNET.st==='lobby'&&!TM){ tmGuestGone(r); continue; }
      const f=TM&&TM.F[r.slot]; if(f&&f.human&&!f.botCtl) tmReplace(f,r);
    }
  }
}
function tmReplace(f,rec){
  f.botCtl=true; f.netLost=false; if(rec) rec.replaced=true; f.ai.tg=null;
  const rv=tmAi(TM.ai); if(!f.aiDmg){ f.spd=Math.round(f.spd*(rv.spdM||1)); f.aiDmg=rv.dmgM||1; }
  if(B) text(f.x,f.y-64,f.name+' → AI 대신','#fff',12,1.4);
  tmEv(['ai',f.slot,1]); TM.log.push({t:Math.round(TM.t*10)/10,round:TM.round,slot:f.slot,ev:'replaced',at:nowMs()});
}
function tmRejoin(rec){
  const f=TM.F[rec.slot]; if(!f) return; f.netLost=false;
  tmSendRec(rec,{t:'go',seed:TM.g.seed,map:TM.g.map,roster:TM.roster,lim:TM.limit,sz:TM.sz,ai:TM.ai,wr:TM.g.wr,wp:TM.g.wp,you:rec.slot});
  tmSendRec(rec,{t:'r',rn:TM.rn,seed:TM.seed,round:TM.round,sc:TM.score,hash:TM.hash,rk:AR.rocks.map(k=>k.nid),bu:AR.bushes.map(b=>b.nid)});
  rec.last=[];
}
function tmStartGame(){
  if(TNET.role!=='host'||TNET.st!=='lobby') return;
  if(!tmAllReady()){ tmUi('아직 준비 안 된 친구가 있어요'); return; }
  const sz=TNET.sz.slice();
  const roster=TNET.slots.map((s,i)=>{ const team=tmTeamOf(i,sz), k=i-tmRange(team,sz)[0];
    if(s.k==='e'){ const ch=chRand(); return {slot:i,team,k,name:chById(ch).short+'(봇)',human:false,gun:TM_BOTGUN[team*3+k],ch,rm:'manual',fm:'hold'}; }
    return {slot:i,team,k,name:s.name,human:true,sid:s.sid,gun:s.gun,ch:chOk(s.ch),rm:s.rm,fm:s.fm,lk:lookOk(s.lk),cp:s.k==='h'?tvCompOk(save.tvComp):tvCompOk(s.comp)}; });
  const seed=(Math.random()*0x7fffffff)|0, lim=window.__tmLimit||tmLimit(TNET.map);
  const wv=tmWrResolve(); const go={t:'go',seed,map:TNET.map,roster,lim,sz,ai:TNET.ai,wr:wv.wr,wp:wv.wp,wfb:wv.fb?1:0,x:tvOpts()};
  TNET.st='game';
  for(const r of TNET.guests.values()) if(r.slot!=null&&!r.gone){ r.replaced=false; r.lost=false; tmSendRec(r,Object.assign({},go,{you:r.slot})); }
  tmStart(go,TNET.me);
}

/* ---------- 도전자 ---------- */
function tmGuestRx(m){
  TNET.lastRx=nowMs();
  switch(m.t){
    case 'wel': TNET.me=m.slot; if(TNET.st==='joining') TNET.st='lobby'; break;
    case 'lob': TNET.slots=m.slots; TNET.sz=m.sz||[3,3]; TNET.map=m.map; TNET.ai=tmAiOk(m.ai); TNET.wr=wrOk(m.wr); TNET.wn=m.wn|0; TNET.me=m.you; if(m.x19){ TNET.mode19=tvModeOk(m.x19.mode); TNET.th19=tvThemeOk(m.x19.th); } TNET.st='lobby'; if(!TM) showTmLobby(); break;
    case 'full': tmReset(); showTmMenu(m.why==='started'?'이미 경기가 시작된 방이에요':'방이 꽉 찼어요 (최대 6명)'); break;
    case 'go': if(TM&&TM.phase!=='mend'&&TM.g.seed===m.seed){ TNET.me=m.you; break; } TNET.st='game'; TNET.me=m.you; tmStart(m,m.you); break;
    case 'r': tmGuestRound(m); break;
    case 's': tmGuestSnap(m); break;
    case 'end': tmGuestEnd(m); break;
    case 'po': { const rtt=nowMs()-m.t0; TNET.ping=TNET.ping?TNET.ping*0.7+rtt*0.3:rtt; break; }
    case 'bye': { const inG=SC==='tm'; tmReset(); TM=null; if(inG){ VS=null; B=null; } showTmMenu('방장이 방을 닫았어요'); break; }
  }
}
function tmGuestTimer(){
  if(TNET.role!=='guest') return; const now=nowMs();
  if(TNET.tr&&(!TNET.lastPi||now-TNET.lastPi>1000)){ TNET.lastPi=now; tmToHost({t:'pi',t0:now}); }
  TNET.lost=now-TNET.lastRx>3000;
  if(TNET.lost&&!tmBridge()&&TNET.st!=='joining'&&(!TNET.reT||now-TNET.reT>3000)){ TNET.reT=now; try{ if(TNET.conn) TNET.conn.close(); }catch(e){} tmConnect(); }
}
function tmSendSel(o){ if(TNET.role==='guest') tmToHost(Object.assign({t:'sel'},o)); }

/* ---------- 경기 시작 / 맵 ---------- */
function tmStart(g,my){
  hideOv(); paused=false; ctReset(); $('pauseB').textContent='II'; $('mini').style.display='flex'; if(typeof hudDom==='function') hudDom(); CAM.x=CAM.y=0;
  SC='tm';
  B={vs:true,tm:true,t:0,parts:[],texts:[],lights:[],muzzles:[],shake:0,flash:0,whiteT:0,hitStop:0,hsCool:0,reg:REGIONS[0],dyn:[],bullets:[],eb:[],enemies:[],coins:[],warns:[],haz:[],lobs:[],fires:[],pickups:[],chain:[],hero:null};
  const host=TNET.role==='host';
  TM={g,wr:tmWrRule(g),roster:g.roster,host,my,F:[],phase:'wait',pt:0,t:0,round:0,rn:0,score:[0,0],need:2,sz:(g.sz||[3,3]).slice(),ai:tmAiOk(g.ai||window.__aiLv),limit:g.lim||90,bullets:B.bullets,dyn:B.dyn,ev:[],bid:0,
    st:g.roster.map(()=>({dmg:0,ko:0})),log:[],press:[],res:null,seed:0,hash:'',snapAcc:0,q:0,perf:{frame:[],acc:0,netAcc:0},hashBad:0,feed:[],
    G:{acc:0,s:0,hist:[],cnt:{rn:0,ln:0,pn:0,dn:0,sn:0},rx:0,lastQ:0,pulseT:0,roll:0,err:[]},
    snapSz:[],naiveSz:[],rkIds:new Set(),buIds:new Set(),raw:[],x:g.x&&typeof g.x==='object'?{mode:tvModeOk(g.x.mode),th:tvThemeOk(g.x.th),sk:g.x.sk?1:0,sdOn:g.x.sd?1:0}:null};
  VS={t:0,chain:[],bullets:TM.bullets,dyn:TM.dyn,fires:[],phase:'fight',net:{tm:1},rv:{ri:0,name:'',short:''},p:null,a:null,mapId:'big',tm:true};
  const c=ctlPack(); const TM_BALF=tmBal(TM.sz); TM.bal=TM_BALF;
  for(const r of g.roster){
    const f=chApply(mkFighter(r.slot,VG[r.gun]?r.gun:'revolver','none',tmPal(r),null),r.ch); f.look=lookOk(r.lk);
    f.k=r.k!=null?r.k:r.slot%3; if(TM_BALF[r.team]>1){ f.hpMax=Math.round(f.hpMax*TM_BALF[r.team]); f.hp=f.hpMax; }
    if(!r.human){ const rv=tmAi(TM.ai); f.spd=Math.round(f.spd*(rv.spdM||1)); f.aiDmg=rv.dmgM||1; }
    Object.assign(f,{slot:r.slot,team:r.team,name:r.name,human:r.human,sid:r.sid||null,botCtl:false,alive:true,vis:true,netLost:false,buf:[],
      ctl:r.slot===my?{rl:c.rm,fm:c.fm}:{rl:r.human?r.rm:'manual',fm:r.human?r.fm:'hold'},shotIdle:0,
      ai:{t:0,tg:null,tgT:0,str:1,strT:0,cool:0.4,react:0.3,dynT:2,rlT:0,vx:0,vy:0,pv:null,shots:0,lastMag:null}});
    f.compPick=r.cp||(r.human?'':TV_COMP_IDS[(g.seed+r.slot*3)%TV_COMP_IDS.length]); TM.F.push(f);
  }
  tvInit();
  VS.p=TM.F[my];
  setMusic('desert');
  if(host) tmNewRound(); else { TM.phase='wait'; tmGenMap(g.map,g.seed); tmPlaceAll(); vsBuildBg(); vsCamUpdate(0,true); }
}
function tmPal(r){ const T0=TEAMS[r.team], k=(r.k!=null?r.k:r.slot)%3; return {pon:T0.pon[k],cape:T0.hats[k],scarf:r.team?'#d0f0ff':'#fff4c8',hat:T0.hats[k],brim:r.team?'#3f3266':'#7a5a2a',band:r.team?'#9fe0ff':'#fff4c8',hair:r.team?'#3a2a40':'#6a4a2a'}; }
function tmGenMap(mid,seed){
  const R0=Math.random; Math.random=seededRng(seed>>>0);
  try{ if(mid==='plaza3') tmPlaza3(); else if(mid==='arena'||mid==='tall'){ const W0=W; W=866; try{ vsGenMap(mid); } finally{ W=W0; } AR.tmid=mid; } else { vsGenMap('big'); AR.tmid='big3'; } }
  finally { Math.random=R0; }
  if(mid==='plaza3'){ const R1=Math.random; Math.random=seededRng((seed^0x5bd1e995)>>>0); try{ tmPlazaLoot(); } finally{ Math.random=R1; } }
  if(window.__noDrops) for(const k of AR.rocks){ k.loot=false; k.lootId=null; }
  AR.drops=[]; AR.rocks.forEach((k,i)=>k.nid=i+1); AR.bushes.forEach((b,i)=>b.nid=i+1); AR.navDirty=true;
  const A=AR.sp.p, Bp=AR.sp.a, offs=[[0,0],[62,-14],[-18,-62]];
  AR.tsp=[offs.map(o=>tmFreeSpot(A.x+o[0],A.y+o[1])),offs.map(o=>tmFreeSpot(Bp.x-o[0],Bp.y-o[1]))];
  TM.rkIds=new Set(AR.rocks.map(k=>k.nid)); TM.buIds=new Set(AR.bushes.map(b=>b.nid));
  tvClearPath(); AR.navDirty=true; TM.hash=mapHash();
}
function tmFreeSpot(x,y){
  const e={x,y,r:12}; if(okMove(e,x,y)) return {x,y};
  for(let r=10;r<160;r+=10) for(let a=0;a<6.28;a+=0.5){ const nx=x+Math.cos(a)*r, ny=y+Math.sin(a)*r; if(okMove(e,nx,ny)) return {x:nx,y:ny}; }
  return {x,y};
}
function tmPlaza3(){
  // 광장(arena)을 3대3용으로 넓힌 맵: 1160×700, 점대칭 배치
  const ww=1160, wh=700, x0=70, x1=ww-70, y0=TOP+2, y1=wh-20, cx=ww/2, cy=(y0+y1)/2;
  const rocks=[], bushes=[];
  const add=(k,dx,dy,r)=>{ rocks.push(mkObj(k,cx+dx,cy+dy,r)); if(dx||dy) rocks.push(mkObj(k,cx-dx,cy-dy,r)); };
  const bush=(dx,dy,r)=>{ bushes.push({x:cx+dx,y:cy+dy,r,seed:Math.random()*99}); if(dx||dy) bushes.push({x:cx-dx,y:cy-dy,r,seed:Math.random()*99}); };
  add('rock',0,0,26);
  add('crate',-150,-70,16); add('crate',-130,-92,16); add('barrel',-260,40,13); add('rock',-330,-150,22);
  add('crate',150,-140,16); add('tnt',220,-40,13); add('rock',380,30,24); add('crate',-420,90,16);
  add('barrel',60,150,13); add('crate',-40,-210,16); add('rock',-200,190,20); add('crate',300,170,16); add('barrel',460,-170,13);
  bush(-260,-120,40); bush(110,60,36); bush(-80,200,38); bush(420,-60,40); bush(-470,-30,34);
  AR={kind:'vs',ww,wh,bx0:x0,bx1:x1,by0:y0,by1:y1,cx,cy,rocks,bushes,area:()=>0,conns:[],mid:'big',ri:0,drops:[],
    sp:{p:{x:x0+110,y:y1-70},a:{x:x1-110,y:y0+70}},tmid:'plaza3'};
}
function tmPlaceAll(){
  for(const f of TM.F){
    const s=AR.tsp[f.team][(f.k!=null?f.k:f.slot)%3]; f.x=s.x; f.y=s.y; f.hp=f.hpMax; f.alive=true; f.mag=f.gun.mag; f.reload=0; f.rlTried=false; f.rlAuto=false; f.perf=false;
    f.fireT=0.6; f.roll=0; f.rollCd=0; f.dynCd=4; f.inv=0; f.hurt=0; f.kx=f.ky=0; f.dx=f.dy=0; f.recoil=0; f.rev=0; f.nav=null; f.stun=0; f.punchCd=0.6; f.punchT=0; f.punchW=0;
    f.aim=f.team?Math.PI*0.75:-Math.PI*0.25; f.face=f.team?-1:1; f.buf=[]; f.vis=true; f.campT=0; f.campB=null; f.slowT=0; f.spin=0; f.shotIdle=0; f.sp=null; f.gun=f.baseGun; f.gunId=f.baseId; f.mag=f.gun.mag; f.lassoT=0; f.dazT=0; f.heavyT=0; f.drawT=0; f.hc=0;
    f.ai.tg=null; f.ai.tgT=0; f.ai.react=tmRv(f).react; f.ai.cool=rand(0.4,0.9); f.ai.shots=0; f.ai.lastMag=null;
  }
  TM.raw=[];
}
function tmNewRound(){
  TM.rn++; TM.round++; TM.seed=(TM.g.seed+TM.rn*7919)>>>0;
  tmGenMap(TM.g.map,TM.seed);
  for(const r of TNET.guests.values()){ const f=TM.F[r.slot]; if(f&&f.botCtl&&f.human&&r.replaced&&!r.lost&&!r.gone){ f.botCtl=false; r.replaced=false; tmEv(['ai',f.slot,0]); TM.log.push({round:TM.round+0,slot:f.slot,ev:'restored'}); } }
  tmPlaceAll(); TM.bullets.length=0; TM.dyn.length=0; VS.chain.length=0; B.parts.length=0; B.texts.length=0; ctReset();
  TM.phase='intro'; TM.pt=0; TM.t=0; TM.res=null; TM.msg=''; tvRound(); vsBuildBg(); vsCamUpdate(0,true); sfx.round(); supPlanTM(); TM.lastX=null;
  if(TM.host){ const keep=TM.ev.filter(e=>e[0]==='ai'); TM.ev=[]; tmBroadcast({t:'r',rn:TM.rn,seed:TM.seed,round:TM.round,sc:TM.score,hash:TM.hash}); TM.ev=keep; for(const r of TNET.guests.values()) r.last=[]; }
}
function tmGuestRound(m){
  if(!TM) return;
  TM.rn=m.rn; TM.round=m.round; TM.seed=m.seed; TM.score=m.sc.slice();
  tmGenMap(TM.g.map,m.seed); if(m.hash&&m.hash!==TM.hash) TM.hashBad++;
  if(m.rk){ const s=new Set(m.rk); AR.rocks=AR.rocks.filter(k=>s.has(k.nid)); TM.rkIds=new Set(m.rk); } if(m.bu){ const s=new Set(m.bu); AR.bushes=AR.bushes.filter(b=>s.has(b.nid)); } AR.navDirty=true;
  tmPlaceAll(); TM.bullets.length=0; TM.dyn.length=0; B.parts.length=0; B.texts.length=0; ctReset();
  B.al=null; B.fxs=[]; B.mf=null; B.ufo=null; B.ufoBn=0; B.sup=null; B.supBn=0; B.wfx=[];
  TM.G.hist=[]; TM.G.roll=0; TM.phase='intro'; TM.pt=0; TM.t=0; TM.res=null; tvRound(); vsBuildBg(); vsCamUpdate(0,true); sfx.round();
}

/* ---------- 이벤트 ---------- */
function tmEv(e){ if(TM&&TM.host) TM.ev.push(e); }
const q1=v=>Math.round(v*10)/10;

/* ---------- 행동 (방장 판정) ---------- */
function tmFire(f,ang){
  const id=f.sp&&f.sp.id;
  if(id&&isEra(id)){ markShot(f); eraFire(f,ang,id); return; }
  if(f.dazT>0) ang+=rand(-0.3,0.3);
  if(id&&isAlien(id)){ markShot(f); alienFire(f,ang,id,true); tmEv(['mz',f.slot,id,q1(f.x+Math.cos(ang)*26),q1(f.y-6+Math.sin(ang)*26),Math.round(ang*100)/100]); f.sp.ammo--; if(f.sp.ammo<=0) revertSp(f,'탄약 소진! 기본 총으로'); return; }
  tmFire0(f,ang); if(id){ f.sp.ammo--; if(f.sp.ammo<=0) revertSp(f,'탄약 소진! 기본 총으로'); }
}
function tmFire0(f,ang){
  markShot(f); const g=f.gun, vk=f.sp?f.sp.id:0; f.mag--; f.fireT=1/g.rate; f.recoil=1; f.rev=Math.max(f.rev,1.0); const oy=f.y-6; let ox=0,oyy=0;
  if(f.gunId==='dual'){ f.alt=-f.alt; ox=Math.cos(ang+1.57)*6*f.alt; oyy=Math.sin(ang+1.57)*6*f.alt; }
  const mx=f.x+Math.cos(ang)*26+ox, my=oy+Math.sin(ang)*26+oyy; const pm=(f.perf?1.2:1)*(f.aiDmg||1)*(f.sigM||1); if(f.mag<=0) f.perf=false;
  for(let i=0;i<g.pellets;i++){
    const a=ang+(g.pellets>1?(i-(g.pellets-1)/2)*(g.spread/(g.pellets-1)*2)+rand(-0.04,0.04):rand(-g.spread,g.spread)); const crit=Math.random()<0.08;
    const b={id:++TM.bid,src:f.slot,team:f.team,own:0,x:mx,y:my,sx:mx,sy:my,vx:Math.cos(a)*g.spd,vy:Math.sin(a)*g.spd,d:g.dmg*pm*(crit?1.6:1),crit,life:g.range/g.spd,r:crit?6:(g.aoe?7:4.5),flare:!!g.aoe,range:g.range,fall:!!g.fall};
    if(vk){ b.vk=vk; b.rm=RS[wrk(vk)]||1; b.spk=0; } TM.bullets.push(b); tmEv(['b',b.id,q1(b.x),q1(b.y),Math.round(b.vx),Math.round(b.vy),f.slot,(crit?1:0)|(b.flare?2:0)|(b.fall?4:0)|(i===0?8:0),Math.round(b.d*10),vk]);
  }
  if(vk) muzzleFx(vk,mx,my,ang,f.slot===TM.my?0:2); else tmMuzzle(f,mx,my,ang);
}
function tmMuzzle(f,mx,my,ang){
  B.muzzles.push({x:mx,y:my,a:ang,t:0.07,big:f.gunId==='shotgun'||f.gunId==='flare'}); addLight(mx,my,90,0.08); sparks(mx,my,f.gunId==='shotgun'?6:3,'#fff3a0',ang,0.5,260);
  f.recoil=1; if(tmNear(mx,my)) sfx.shot(f.gunId); if(f.slot===TM.my) shake(f.gunId==='shotgun'?3.5:f.gunId==='rifle'?3:1.6);
}
function tmNear(x,y){ return x>CAM.x-80&&x<CAM.x+W+80&&y>CAM.y-80&&y<CAM.y+H+80; }
function tmReload(f,auto){
  if(f.reload>0){ if(f.ctl.rl==='auto'||f.rlAuto||f.rlTried) return; const el=f.reloadMax-f.reload; if(el<0.12) return; f.rlTried=true;
    if(el>=rlA(f)*f.rlBase&&el<=rlB(f)*f.rlBase){ f.reload=0; f.mag=fullMag(f); f.perf=true; chPerfect(f); tmEv(['pf',f.slot]); tmPerfFx(f); }
    else { f.reload+=0.4; f.reloadMax+=0.4; if(f.slot===TM.my){ sfx.jam(); text(f.x,f.y-46,'걸렸다!','#ffb0a0',14,0.7); } } return; }
  if(f.mag>=fullMag(f)) return; f.rlAuto=!!auto||f.ctl.rl==='auto'; f.reload=f.reloadMax=f.rlBase=f.gun.reload*f.relMul; f.rlTried=false; if(f.slot===TM.my) sfx.reload();
}
function tmPerfFx(f){ if(f.slot===TM.my) sfx.perfect(); text(f.x,f.y-46,'PERFECT!','#ffe34c',f.slot===TM.my?17:13,0.9); burst(f.x,f.y-10,8,['#ffe34c','#fff'],150,6); }
function tmRoll(f,dx,dy){
  if(f.rollCd>0||f.roll>0||f.stun>0) return; if(f.lassoT>0){ if(ethr('nobind'+f.slot,0.6)) exFx('nobind',f.x,f.y-46,0); return; } if(dx==null||Math.hypot(dx,dy)<0.1){ dx=f.dx; dy=f.dy; if(Math.hypot(dx,dy)<0.1){ dx=-Math.cos(f.aim); dy=-Math.sin(f.aim); } }
  const l=Math.hypot(dx,dy)||1; f.rdx=dx/l; f.rdy=dy/l; f.roll=f.rollMax; f.inv=Math.max(f.inv,f.roll+0.1); f.rollCd=f.rollCdMax; if(tmNear(f.x,f.y)) sfx.roll(); puff(f.x,f.y+8,6,'#e8d3a8');
}
function tmDyn(f,tx,ty){
  if(f.dynCd>0) return; if(tx==null){ tx=f.x+Math.cos(f.aim)*170; ty=f.y+Math.sin(f.aim)*170; }
  const d=Math.hypot(tx-f.x,ty-f.y), DR=DYN_RANGE*(f.dynR||1); if(d>DR){ tx=f.x+(tx-f.x)/d*DR; ty=f.y+(ty-f.y)/d*DR; }
  tx=clamp(tx,AR.bx0+8,AR.bx1-8); ty=clamp(ty,AR.by0,AR.by1); f.rev=Math.max(f.rev,1.0);
  TM.dyn.push({own:f.slot,team:f.team,x0:f.x,y0:f.y-8,tx,ty,t:0,dur:0.6,fuse:0.8,x:f.x,y:f.y,z:0,big:true}); f.dynCd=f.dynMax; if(tmNear(f.x,f.y)) sfx.throw();
  tmEv(['d',Math.round(f.x),Math.round(f.y-8),Math.round(tx),Math.round(ty),f.slot]);
}
function tmPunch(f){
  if(f.punchCd>0||f.roll>0||f.stun>0) return; f.punchCd=PUNCH.cd; f.punchT=0.2;
  let best=null,bd=1e9; for(const o of TM.F){ if(!o.alive||o.team===f.team) continue; const d=Math.hypot(o.x-f.x,o.y-f.y); if(d<f.r+o.r+PUNCH.reach&&d<bd){ bd=d; best=o; } }
  f.punchAng=best?Math.atan2(best.y-f.y,best.x-f.x):f.aim; if(tmNear(f.x,f.y)) sfx.roll();
  if(best&&best.inv<=0){ const l=bd||1; best.kx+=(best.x-f.x)/l*PUNCH.kb; best.ky+=(best.y-f.y)/l*PUNCH.kb; best.stun=PUNCH.stun*(f.stunM||1); tmDamage(best,PUNCH.dmg,f.slot,false,f.x,f.y); }
}
function tmDamage(o,d,src,crit,fx,fy){
  if(!o.alive||TM.phase!=='fight') return; const real=Math.min(d,o.hp); o.hp-=d; o.hurt=0.3; o.rev=Math.max(o.rev,0.9);
  if(fx!=null){ const l=Math.hypot(o.x-fx,o.y-fy)||1; o.kx+=(o.x-fx)/l*70; o.ky+=(o.y-fy)/l*70; }
  const S=TM.st[src]; if(S) S.dmg+=real;
  tmEv(['h',o.slot,Math.round(d),crit?1:0]); tmHitFx(o,d,crit);
  if(o.hp<=0){ o.hp=0; o.alive=false; if(S) S.ko++; tmEv(['k',o.slot,src]); tmKoFx(o,src); tvKo(o,src); }
}
function tmHitFx(o,d,crit){
  const mine=o.slot===TM.my, ally=o.team===TM.F[TM.my].team;
  text(o.x+rand(-8,8),o.y-o.r-12,Math.round(d)+(crit?'!':''),crit?'#ffcf1f':(mine?'#ffd09a':(ally?'#fff4c8':'#fff')),crit?20:(d>=30?17:13),0.65); burst(o.x,o.y-6,mine?6:4,['#fff','#ffe9a8'],110,5);
  o.hurt=Math.max(o.hurt,0.3);
  if(mine){ sfx.hurt2(); shake(6); B.flash=0.28; } else if(tmNear(o.x,o.y)){ if(crit) sfx.crit(); else sfx.hit(); shake(1.5); }
}
function tmKoFx(o,src){
  burst(o.x,o.y-6,24,['#ffe34c','#fff','#ffb347','#bfe4ff'],280,10); puff(o.x,o.y,10,'#e8d3a8'); if(tmNear(o.x,o.y)) sfx.boom(); shake(o.slot===TM.my?10:4);
  text(o.x,o.y-58,'다운!','#fff',16,1.1); const k=TM.F[src];
  TM.feed.push({s:(k?k.name:'?')+' → '+o.name,c:k?TEAMS[k.team].col:'#fff',t:3.5}); if(TM.feed.length>4) TM.feed.shift();
}
function tmExplode(x,y,r,dmg,own){
  const mine=own===TM.my; vsBoomFx(x,y,r,mine?0:1); vsDestroyAt(x,y,r,own);
  tmEv(['e',Math.round(x),Math.round(y),r]);
  const st=TM.F[own]?TM.F[own].team:-1;
  for(const f of TM.F){ if(!f.alive||f.inv>0||f.team===st) continue; const d=Math.hypot(f.x-x,f.y-y); if(d<r+f.r){ const dd=dmg*(1-0.45*clamp(d/(r+f.r),0,1)); tmDamage(f,dd,own,false,x,y); const l=d||1; f.kx+=(f.x-x)/l*200; f.ky+=(f.y-y)/l*200; } }
}

/* ---------- 매 틱 (방장) ---------- */
function tmTick(f,dt){
  f.punchCd=Math.max(0,f.punchCd-dt); f.punchT=Math.max(0,f.punchT-dt); f.stun=Math.max(0,f.stun-dt);
  f.inv=Math.max(0,f.inv-dt); f.hurt=Math.max(0,f.hurt-dt); f.rollCd=Math.max(0,f.rollCd-dt); f.dynCd=Math.max(0,f.dynCd-dt); f.recoil=Math.max(0,f.recoil-dt*8); f.blink-=dt; if(f.blink<-3.2) f.blink=0.14; f.fireT-=dt; f.dryT-=dt; f.rev=Math.max(0,f.rev-dt);
  if(!f.alive) return;
  const bu=bushAt(f); if(bu){ if(f.campB!==bu){ f.campB=bu; f.campT=0; } f.campT=(f.campT||0)+dt; if(f.campT>3.5) f.rev=Math.max(f.rev,Math.min(1.2,(f.campT-3.5)*0.5)); } else { f.campB=null; f.campT=0; }
  if(f.reload>0){ f.reload-=dt; if(f.reload<=0){ f.reload=0; f.mag=fullMag(f); f.rlTried=false; f.rlAuto=false; if(f.slot===TM.my) sfx.reload2(); } }
  if(TM.phase==='fight') tickAutoReload(f,fullMag(f),a=>tmReload(f,a),dt);
  if(f.roll>0){ f.roll-=dt; tryMove(f,f.x+f.rdx*400*slowMul(f)*dt,f.y+f.rdy*400*slowMul(f)*dt); if(Math.random()<0.6) puff(f.x-f.rdx*8,f.y+9,1,'#e8d3a8'); }
  if(f.kx||f.ky){ tryMove(f,f.x+f.kx*dt,f.y+f.ky*dt); const q=Math.pow(0.004,dt); f.kx*=q; f.ky*=q; if(Math.abs(f.kx)<5&&Math.abs(f.ky)<5) f.kx=f.ky=0; }
}
const TM_IDLE={mx:0,my:0,has:false,aim:0,fire:false,press:[]};
function tmLocalIntent(f){
  const mv=ctMove(), ai=ctlIntent(f,true); const press=TM.press.splice(0);
  return {mx:mv.x,my:mv.y,has:ai.has,aim:ai.has?ai.ang:f.aim,fire:ai.fire,press};
}
function tmRecOfSlot(i){ for(const r of TNET.guests.values()) if(r.slot===i&&!r.gone) return r; return null; }
function tmIntent(f,dt){
  if(f.slot===TM.my&&!f.botCtl) return window.__tmBot?tmBrain(f,dt):tmLocalIntent(f);
  if(f.human&&!f.botCtl){
    const rec=tmRecOfSlot(f.slot); if(!rec||!rec.inp||rec.lost) return TM_IDLE;
    const I=rec.inp, D=rec.done, press=[];
    if((I.rn|0)>D.rn){ D.rn=I.rn|0; press.push({k:'roll',x:I.rx,y:I.ry}); }
    if((I.ln|0)>D.ln){ D.ln=I.ln|0; press.push({k:'reload'}); }
    if((I.pn|0)>D.pn){ D.pn=I.pn|0; press.push({k:'punch'}); }
    if((I.dn|0)>D.dn){ D.dn=I.dn|0; press.push({k:'dyn',x:I.dx,y:I.dy}); }
    if((I.kn|0)>(D.kn|0)){ D.kn=I.kn|0; press.push({k:'sk'}); }
    let fire=!!I.f; if(f.ctl.fm==='aim'){ fire=(I.sn|0)>D.sn; if(fire&&f.fireT<=0) D.sn=I.sn|0; }
    return {mx:clamp(+I.mx||0,-1,1),my:clamp(+I.my||0,-1,1),has:true,aim:+I.a||0,fire,press};
  }
  return tmBrain(f,dt);
}
function tmDrive(f,I,dt){
  if(!f.alive){ f.dx=f.dy=0; return; }
  for(const q of I.press||[]){ if(q.k==='roll') tmRoll(f,q.x,q.y); else if(q.k==='reload') tmReload(f); else if(q.k==='punch') tmPunch(f); else if(q.k==='dyn') tmDyn(f,q.x,q.y); else if(q.k==='sk') tvSkill(f); }
  if(f.stun>0){ f.dx=f.dy=0; return; }
  let mx=I.mx||0, my=I.my||0; const l=Math.hypot(mx,my); if(l>1){ mx/=l; my/=l; } f.dx=mx; f.dy=my;
  if(f.roll<=0&&(mx||my)){ const sm=slowMul(f)*(f.slowV?0.65:1); tryMove(f,f.x+mx*f.spd*sm*dt,f.y+my*f.spd*sm*dt); if(Math.abs(mx)>0.1) f.face=mx>0?1:-1; f.step+=dt*Math.hypot(mx,my)*14; if(Math.random()<dt*4) puff(f.x,f.y+12,1,'#e8d3a8'); }
  if(I.has){ f.aim=I.aim; f.face=Math.cos(I.aim)>=0?1:-1; }
  if(!(f.botCtl||!f.human)&&eraHold(f,I.fire,dt,()=>tmFire(f,f.aim))) return;
  if(I.fire&&f.roll<=0&&f.reload<=0){ if(f.mag>0){ if(f.fireT<=0) tmFire(f,f.aim); } else if(f.dryT<=0){ f.dryT=0.45; if(f.slot===TM.my){ sfx.dry(); text(f.x,f.y-46,'탄창이 비었어요!','#fff',12,0.6); } } }
}
function tmSeparate(){
  const F=TM.F; for(let i=0;i<F.length;i++){ const a=F[i]; if(!a.alive) continue; for(let j=i+1;j<F.length;j++){ const b=F[j]; if(!b.alive) continue; const dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy); if(d<22&&d>0.01){ const p=(22-d)/2, ux=dx/d, uy=dy/d; tryMove(a,a.x-ux*p,a.y-uy*p); tryMove(b,b.x+ux*p,b.y+uy*p); } } }
}

/* ---------- AI 봇 (기존 AI 도구 재사용: aiAimAt · navDir · hasLOS · vsSeen) ---------- */
function tmBrain(f,dt){
  const ai=f.ai, rv=tmRv(f), press=[], out={mx:0,my:0,has:false,aim:f.aim,fire:false,press};
  if(!f.alive||TM.phase!=='fight') return out;
  ai.t+=dt;
  if(ai.lastMag!=null&&f.mag<ai.lastMag){ ai.shots++; if(ai.shots>=Math.max(1,Math.round((f.gun.burst||3)*(rv.burst||1)))){ ai.shots=0; ai.cool=rand(rv.cool[0],rv.cool[1]); } } ai.lastMag=f.mag; ai.cool-=dt;
  const foes=TM.F.filter(o=>o.alive&&o.team!==f.team&&o.vis!==false&&!tvHidden(o,f));
  if(!foes.length){ const any=TM.F.find(o=>o.alive&&o.team!==f.team); if(any){ const nd=navDir(f,any.x,any.y); out.mx=nd.x; out.my=nd.y; } return out; }
  ai.tgT-=dt;
  if(ai.tgT<=0||!ai.tg||!ai.tg.alive||ai.tg.vis===false){
    ai.tgT=rand(rv.tgT[0],rv.tgT[1]); let best=null,bs=1e9;
    for(const o of foes){ const d=Math.hypot(o.x-f.x,o.y-f.y), vis=vsSeen(o,f)&&hasLOS(f.x,f.y-6,o.x,o.y-6); const s=d-(vis?rv.visW:0)+o.hp*rv.hpW+(o===ai.tg?-40:0); if(s<bs){ bs=s; best=o; } }
    if(best!==ai.tg){ ai.tg=best; ai.react=rv.react*rand(0.8,1.3); ai.pv=null; }
  }
  const tg=tvDecoy(f,ai.tg); if(!tg) return out;
  const dx=tg.x-f.x, dy=tg.y-f.y, d=Math.hypot(dx,dy)||1, ux=dx/d, uy=dy/d;
  const seen=vsSeen(tg,f), los=seen&&hasLOS(f.x,f.y-6,tg.x,tg.y-6);
  if(!ai.pv||ai.t-ai.pv.t>0.12){ if(ai.pv){ const k=ai.t-ai.pv.t; ai.vx=(tg.x-ai.pv.x)/k; ai.vy=(tg.y-ai.pv.y)/k; if(Math.hypot(ai.vx,ai.vy)>420){ ai.vx=ai.vy=0; } } ai.pv={x:tg.x,y:tg.y,t:ai.t}; }
  ai.strT-=dt; if(ai.strT<=0){ ai.strT=rand(0.6,1.5); ai.str=Math.random()<0.5?-1:1; }
  let mx=0,my=0; const low=f.mag<=0||f.reload>0;
  if(!los){ const nd=navDir(f,tg.x,tg.y); mx=nd.x; my=nd.y; }
  else { const pref=(f.gun.pref||230)*(low?1.45:1); const rad=clamp((d-pref)/70,-1,1); mx=ux*rad-uy*ai.str*0.85; my=uy*rad+ux*ai.str*0.85; }
  for(const o of TM.F){ if(o===f||!o.alive||o.team!==f.team) continue; const ex=f.x-o.x, ey=f.y-o.y, ed=Math.hypot(ex,ey); if(ed<48&&ed>0.1){ mx+=ex/ed*(48-ed)/26; my+=ey/ed*(48-ed)/26; } }
  if(rv.push&&(tg.reload>0||tg.mag<=0)&&los){ mx+=ux*1.1; my+=uy*1.1; }
  else if(rv.push&&low){ mx-=ux*0.9; my-=uy*0.9; }
  let th=null;
  for(const b of TM.bullets){ if(b.team===f.team) continue; const rx=f.x-b.x, ry=f.y-6-b.y, sp=Math.hypot(b.vx,b.vy)||1, tc=(rx*b.vx+ry*b.vy)/(sp*sp); if(tc<0||tc>0.45) continue; const cx=b.x+b.vx*tc-f.x, cy=b.y+b.vy*tc-(f.y-6), cd=Math.hypot(cx,cy); if(cd<f.r+12&&(!th||tc<th.t)){ const nx=-b.vy/sp, ny=b.vx/sp, s=(cx*nx+cy*ny)>0?-1:1; th={t:tc,nx:nx*s,ny:ny*s}; } }
  if(th){ if(f.rollCd<=0&&th.t<0.25&&Math.random()<rv.rollP*dt*14) press.push({k:'roll',x:th.nx,y:th.ny}); else { mx+=th.nx*1.8; my+=th.ny*1.8; } }
  for(const q of TM.dyn){ if(q.team===f.team) continue; const e=Math.hypot(f.x-q.tx,f.y-q.ty); if(e<105){ mx+=(f.x-q.tx)/(e||1)*3; my+=(f.y-q.ty)/(e||1)*3; } }
  const l=Math.hypot(mx,my); if(l>1){ mx/=l; my/=l; } out.mx=mx; out.my=my;
  if(los&&d<f.gun.range*0.95){
    ai.react-=dt; out.has=true; out.aim=aiAimAt(f,{x:tg.x,y:tg.y,vx:ai.vx,vy:ai.vy},ai.react<=0&&rv.err<0.06?Object.assign({},rv,{err:rv.err*0.65}):rv);
    out.fire=ai.react<=0&&ai.cool<=0&&f.mag>0&&f.reload<=0&&Math.random()<(rv.fireP||1);
  } else { out.has=true; out.aim=Math.atan2(dy,dx); if(!seen) ai.react=Math.max(ai.react,rv.react*0.7); }
  if(f.reload<=0&&(f.mag<=0||(f.mag<f.gun.mag*rv.rlMag&&!los))){ ai.rlT-=dt; if(ai.rlT<=0){ ai.rlT=rv.rlWait; press.push({k:'reload'}); } }
  if(f.reload>0&&!f.rlTried&&f.ctl.rl!=='auto'){ const el=f.reloadMax-f.reload; if(el>=rlA(f)*f.rlBase&&el<=rlB(f)*f.rlBase&&Math.random()<rv.perfect*dt*9) press.push({k:'reload'}); }
  ai.dynT-=dt;
  if(f.dynCd<=0&&ai.dynT<=0&&d>90&&d<DYN_RANGE){ ai.dynT=rand(1,2.2); const near=foes.filter(o=>Math.hypot(o.x-tg.x,o.y-tg.y)<80).length; if((!los||near>=2||Math.random()<0.25)&&Math.random()<rv.dynP) press.push({k:'dyn',x:tg.x+ai.vx*0.4,y:tg.y+ai.vy*0.4}); }
  if(d<f.r+tg.r+PUNCH.reach&&f.punchCd<=0&&Math.random()<dt*(rv.punch||3)) press.push({k:'punch'});
  tmBotLoot(f,out,los,d,rv); tvAi(f,out,tg,d,los);
  return out;
}

/* ---------- 탄 / 폭탄 ---------- */
function tmBulletWall(b){
  if(b.x<AR.bx0-10||b.x>AR.bx1+10||b.y<AR.by0-30||b.y>AR.by1+20) return {wall:true};
  for(const k of AR.rocks){ if(Math.hypot(b.x-k.x,b.y-k.y)<k.r+b.r*0.6) return {k}; }
  return null;
}
function tmStepProj(dt){
  const host=TM.host, L=TM.bullets;
  for(let i=L.length-1;i>=0;i--){
    const b=L[i]; b.x+=b.vx*dt; b.y+=b.vy*dt; b.life-=dt; let rm=b.life<=0;
    if(!rm){ const w=tmBulletWall(b); if(w){ rm=true; if(w.k){ puff(b.x,b.y,2,'#e8d3a8'); sparks(b.x,b.y,3,'#fff3a0',Math.atan2(-b.vy,-b.vx),0.8,160); if(host){ if(b.flare) tmExplode(b.x,b.y,40,14,b.src); else vsHitObj(w.k,b.d,b.src); } } } }
    if(!rm&&host&&TM.phase==='fight'){
      for(const o of TM.F){ if(!o.alive||o.team===b.team||o.inv>0) continue; if(Math.hypot(o.x-b.x,o.y-6-b.y)<o.r+b.r+3){
        let dd=b.d; if(b.fall){ const tr=Math.hypot(b.x-b.sx,b.y-b.sy)/b.range; dd*=clamp(1.15-tr*0.75,0.4,1.1); }
        tmEv(['x',b.id]); tmDamage(o,dd,b.src,b.crit,b.x-b.vx*0.02,b.y-b.vy*0.02); if(b.flare) tmExplode(b.x,b.y,40,10,b.src); rm=true; break; } }
    }
    if(rm) L.splice(i,1);
  }
  for(let i=TM.dyn.length-1;i>=0;i--){ const q=TM.dyn[i]; q.t+=dt; const k=clamp(q.t/q.dur,0,1); q.x=q.x0+(q.tx-q.x0)*k; q.y=q.y0+(q.ty-q.y0)*k; q.z=Math.sin(k*Math.PI)*60*(1-k*0.3);
    if(q.t>=q.fuse&&q.fuse<50){ if(host){ TM.dyn.splice(i,1); if(TM.phase==='fight') tmExplode(q.tx,q.ty,66,45,q.own); } else if(q.t>q.fuse+0.5) TM.dyn.splice(i,1); } }
  if(host) for(let i=VS.chain.length-1;i>=0;i--){ const c=VS.chain[i]; c.t-=dt; if(c.t<=0){ VS.chain.splice(i,1); tmExplode(c.x,c.y,56,26,c.own); } }
}
function tmTrackRocks(){
  if(AR.rocks.length!==TM.rkIds.size){ const now=new Set(AR.rocks.map(k=>k.nid)); for(const id of TM.rkIds) if(!now.has(id)) tmEv(['o',id]); TM.rkIds=now; }
  if(AR.bushes.length!==TM.buIds.size){ const now=new Set(AR.bushes.map(b=>b.nid)); for(const id of TM.buIds) if(!now.has(id)) tmEv(['u',id]); TM.buIds=now; }
}

/* ---------- 라운드 ---------- */
function tmAlive(t){ return TM.F.filter(f=>f.team===t&&f.alive).length; }
function tmCheckRound(){
  if(tvCheck()) return;
  const a=tmAlive(0), b=tmAlive(1); let w=null, msg='';
  if(a===0||b===0) w=a===0&&b===0?-1:(a===0?1:0);
  else if(TM.t>=TM.limit){ msg='시간 종료'; const hp=t=>{ const a=TM.F.filter(f=>f.team===t); return a.reduce((s,f)=>s+Math.max(0,f.hp)/f.hpMax,0)/Math.max(1,a.length); }; const ha=hp(0), hb=hp(1); w=Math.abs(ha-hb)<0.01?-1:(ha>hb?0:1); }
  if(w==null) return;
  if(w>=0) TM.score[w]++; TM.res=w; TM.msg=msg; TM.phase='rend'; TM.pt=0; for(const q of TM.dyn) q.fuse=99; ctReset();
  B.hitStop=0.15; tmRoundSfx(w); TM.log.push({round:TM.round,win:w,t:Math.round(TM.t*10)/10,msg});
}
function tmRoundSfx(w){ const mt=TM.F[TM.my].team; setTimeout(()=>{ if(TM) (w===mt?sfx.win:sfx.lose)(); },250); }
function tmAfterRound(){ if(tvAfter()) return; if(TM.score[0]>=TM.need||TM.score[1]>=TM.need||TM.round>=5) tmMatchEnd(); else tmNewRound(); }
function tmResult(){ const sc=TM.score; return {win:sc[0]===sc[1]?-1:(sc[0]>sc[1]?0:1),sc:sc.slice(),rounds:TM.round,st:TM.st.map(s=>({dmg:Math.round(s.dmg),ko:s.ko}))}; }
function tmMatchEnd(){
  TM.phase='mend'; TM.pt=0; TM.res=tmResult();
  tmNetFrame(1,true); tmBroadcast({t:'end',res:TM.res}); TNET.st='lobby';
  for(const s of TNET.slots) if(s.k==='g') s.ready=false;
  setTimeout(()=>{ if(TM&&TM.phase==='mend') tmShowResult(); },600);
}
function tmGuestEnd(m){ if(!TM) return; TM.phase='mend'; TM.res=m.res; TM.score=m.res.sc.slice(); setTimeout(()=>{ if(TM&&TM.phase==='mend') tmShowResult(); },600); }

/* ---------- 프레임 ---------- */
function stepTM(dt){
  if(SC!=='tm'||!TM) return;
  const t0=performance.now();
  if(B.hitStop>0){ B.hitStop-=dt; dt*=0.25; }
  B.t+=dt; B.shake=Math.max(0,B.shake-dt*30); B.flash=Math.max(0,B.flash-dt*1.6); B.whiteT=Math.max(0,B.whiteT-dt);
  for(const m of B.muzzles) m.t-=dt; B.muzzles=B.muzzles.filter(m=>m.t>0); for(const l of B.lights) l.life-=dt; B.lights=B.lights.filter(l=>l.life>0);
  for(const k of AR.rocks) if(k.hit>0) k.hit-=dt;
  stepParts(dt); for(const q of TM.feed) q.t-=dt; TM.feed=TM.feed.filter(q=>q.t>0);
  if(TM.host) tmHostStep(dt); else tmGuestStep(dt);
  if(TM) tmCam(dt);
  if(TM&&TM.host) TM.perf.acc+=performance.now()-t0;
}
function tmHostStep(dt){
  TM.pt+=dt; VS.t=TM.t;
  if(TM.phase==='intro'){ for(const f of TM.F) tmTick(f,dt); if(TM.pt>=1.7){ TM.phase='fight'; TM.t=0; sfx.go(); } return; }
  if(TM.phase==='rend'){ for(const f of TM.F) tmTick(f,dt); tmStepProj(dt); stepAlien(dt); tmTrackRocks(); if(TM.pt>=2.8) tmAfterRound(); return; }
  if(TM.phase!=='fight') return;
  TM.t+=dt; VS.t=TM.t;
  for(const f of TM.F) tmTick(f,dt);
  if(tvOn()){ tvStepSkills(dt); tvStepHaz(dt); tvStepMode(dt); }
  TM.flip=!TM.flip; const ord=TM.flip?TM.F:TM.F.slice().reverse(); // 처리 순서를 매 틱 뒤집어 팀 편향 제거
  for(const f of ord){ if(!f.alive) continue; tmDrive(f,tmIntent(f,dt),dt); }
  stepDrops(dt,TM.F.filter(f=>f.alive)); tmSeparate(); tmStepProj(dt); stepAlien(dt); stepUfo(dt); tmTrackRocks(); tmCheckRound();
}
function tmCam(dt){
  const me=TM.F[TM.my]; let c=me; if(!me.alive){ c=TM.F.find(f=>f.team===me.team&&f.alive)||me; }
  VS.p=c; vsCamUpdate(dt);
}
function tmVisTeam(f,team){
  if(f.team===team||!f.alive) return true; let any=false;
  for(const a of TM.F){ if(a.team!==team||!a.alive) continue; any=true; if(vsSeen(f,a)&&!tvHidden(f,a)) return true; }
  return !any;
}

/* ---------- 방장 → 도전자 스냅샷 (양자화 + 변경분만 + 팀 시야 밖 적은 제외) ---------- */
function tmFArr(f,own){
  const fl=(f.alive?1:0)|(f.roll>0?2:0)|(f.reload>0?4:0)|(f.rlTried?8:0)|(f.rlAuto?16:0)|(f.stun>0?32:0)|(f.hurt>0?64:0)|(f.botCtl?128:0)|(f.inv>0?256:0)|(f.perf?512:0)|(f.netLost?1024:0)|(f.alive&&bushAt(f)?2048:0);
  const a=[Math.round(f.x),Math.round(f.y),Math.round(Math.atan2(Math.sin(f.aim),Math.cos(f.aim))*100),Math.ceil(f.hp),fl,f.mag];
  if(f.reload>0) a.push(Math.round(f.reload*100));
  if(own){ if(f.reload<=0) a.push(0); a.push(Math.round(f.reloadMax*100),Math.round(f.rlBase*100),Math.round(f.rollCd*10),Math.round(f.dynCd*10),Math.round(f.punchCd*10),f.sp?f.sp.ammo:-1,Math.round(slowMul(f)*100),Math.round((f.hc||0)*100),f.lassoT>0?1:0); }
  else if(f.lassoT>0||f.dazT>0) a.push(0,0,0,0,0,0,-1,100,0,f.lassoT>0?1:0,f.dazT>0?1:0);
  return a;
}
const TM_PH={intro:0,fight:1,rend:2,mend:3,wait:0};
function tmNaive(ev){ // v7 방식(전체 상태를 그대로 보냄)이었다면 얼마였을지 비교용
  return JSON.stringify({t:'s',q:TM.q,f:TM.F.map(f=>fSer(f)),b:TM.bullets.map(b=>[b.id,b.src,r1(b.x),r1(b.y),r1(b.vx),r1(b.vy),r1(b.sx),r1(b.sy),r1(b.r),(b.crit?1:0)|(b.flare?2:0)|(b.fall?4:0),0,1,r2(b.life),r1(b.d)]),rk:AR.rocks.map(k=>[k.nid,r1(k.hp||0)]),ev});
}
function tmNetFrame(dt,force){
  if(!TM||!TM.host) return;
  TM.snapAcc+=dt; if(!force&&TM.snapAcc<TM_SNAP) return; TM.snapAcc=force?0:TM.snapAcc%TM_SNAP;
  const t0=performance.now(); TM.q++;
  const ev=TM.ev; TM.ev=[];
  const base={t:'s',q:TM.q,ph:TM_PH[TM.phase],pt:Math.round(TM.pt*10),tt:Math.round(TM.t*10),sc:TM.score,rd:TM.round};
  if(TM.res!=null&&TM.phase==='rend') base.w=TM.res;
  const key=TM.q%40===0;
  tmExtraSnap(base,key);
  for(const r of TNET.guests.values()){
    if(r.slot==null||r.gone||r.lost) continue;
    const team=TM.F[r.slot].team, F=[];
    if(key||r.full) r.last=[];
    for(const f of TM.F){
      let v=tmVisTeam(f,team)?tmFArr(f,f.slot===r.slot):0;
      const s=v===0?'0':v.join(','); if(r.last[f.slot]===s) v=1; else r.last[f.slot]=s; F.push(v);
    }
    const m=Object.assign({},base,{k:r.inS||0,F}); if(ev.length) m.ev=ev; if(r.full) Object.assign(m,tmFullX());
    if(r.full){ m.rk=AR.rocks.map(k=>k.nid); m.bu=AR.bushes.map(b=>b.nid); r.full=false; }
    const s=JSON.stringify(m); TM.snapSz.push(s.length); if(TM.snapSz.length>6000) TM.snapSz.shift(); tmSendRec(r,s);
  }
  if(TM.q%10===0&&TNET.guests.size){ try{ TM.naiveSz.push(tmNaive(ev).length); if(TM.naiveSz.length>3000) TM.naiveSz.shift(); }catch(e){} }
  TM.perf.netAcc+=performance.now()-t0;
}
function tmHostPerfFrame(){ if(!TM||!TM.host) return; const p=TM.perf; if(TM.phase==='fight') { p.frame.push(p.acc+p.netAcc); if(p.frame.length>30000) p.frame.shift(); } p.acc=0; p.netAcc=0; }

/* ---------- 도전자 쪽: 스냅샷 적용 · 예측 · 보간 ---------- */
function tmGuestSnap(m){
  if(!TM||m.q<=TM.G.lastQ) return; TM.G.lastQ=m.q; TM.G.rx++;
  const now=nowMs(), ph=['intro','fight','rend','mend'][m.ph]||'intro';
  if(TM.phase!=='mend'){ if(ph!==TM.phase){ if(ph==='fight') sfx.go(); if(ph==='rend'){ TM.res=m.w!=null?m.w:-1; tmRoundSfx(TM.res); } } TM.phase=ph; }
  TM.pt=m.pt/10; TM.t=m.tt/10; TM.score=m.sc.slice(); TM.round=m.rd; if(m.w!=null) TM.res=m.w;
  if(m.rk){ const s=new Set(m.rk); AR.rocks=AR.rocks.filter(k=>s.has(k.nid)); AR.navDirty=true; }
  if(m.bu){ const s=new Set(m.bu); AR.bushes=AR.bushes.filter(b=>s.has(b.nid)); }
  for(let i=0;i<m.F.length;i++){
    let v=m.F[i]; if(v===1) v=TM.raw[i]; else TM.raw[i]=v; if(v==null) continue;
    const f=TM.F[i]; if(v===0){ f.vis=false; continue; }
    const wasVis=f.vis; f.vis=true; const fl=v[4];
    const wasAlive=f.alive; f.hp=v[3]; f.alive=!!(fl&1); if(wasAlive&&!f.alive){ f.hp=0; }
    f.roll=fl&2?0.12:0; f.rlTried=!!(fl&8); f.rlAuto=!!(fl&16); f.stun=fl&32?0.3:0; if(fl&64) f.hurt=Math.max(f.hurt,0.1); f.botCtl=!!(fl&128); f.inv=fl&256?0.1:0; f.perf=!!(fl&512); f.netLost=!!(fl&1024); f.inBush=!!(fl&2048);
    f.mag=v[5]; let j=6; if(fl&4){ f.reload=v[j++]/100; } else f.reload=0;
    const own=i===TM.my;
    if(own){ if(!(fl&4)) j++; f.reloadMax=v[j]/100; f.rlBase=v[j+1]/100; f.rollCd=v[j+2]/10; f.dynCd=v[j+3]/10; f.punchCd=v[j+4]/10; if(v[j+5]!=null){ if(f.sp&&v[j+5]>=0) f.sp.ammo=v[j+5]; f.netSlow=v[j+6]/100; f.hc=v[j+7]/100; f.lassoT=v[j+8]?0.2:0; } }
    else { f.lassoT=v[15]?0.2:0; f.dazT=v[16]?0.2:0; }
    const sx=v[0], sy=v[1], sa=v[2]/100;
    if(own&&f.alive&&!f.botCtl&&TM.phase==='fight'){ tmReconcile(f,sx,sy,m.k); }
    else { if(!wasVis||f.buf.length===0||Math.hypot(sx-f.x,sy-f.y)>160) f.buf=[]; f.buf.push({t:now,x:sx,y:sy,a:sa}); if(f.buf.length>12) f.buf.shift(); if(f.buf.length===1){ f.x=sx; f.y=sy; f.aim=sa; } }
  }
  tmExtraApply(m);
  if(m.ev) for(const e of m.ev) tmGuestEv(e);
}
function tmReconcile(f,sx,sy,k){
  const G=TM.G, H=G.hist; let h=null; while(H.length&&H[0].s<k) H.shift(); if(H.length&&H[0].s===k) h=H.shift();
  f.buf=[];
  if(!h){ if(Math.hypot(sx-f.x,sy-f.y)>60){ f.x=sx; f.y=sy; } return; }
  const ex=sx-h.x, ey=sy-h.y, e=Math.hypot(ex,ey); G.err.push(e); if(G.err.length>6000) G.err.shift();
  if(e>90){ f.x+=ex; f.y+=ey; for(const q of H){ q.x+=ex; q.y+=ey; } return; }
  if(e>1.5){ const c=0.35; f.x+=ex*c; f.y+=ey*c; for(const q of H){ q.x+=ex*c; q.y+=ey*c; } }
}
function tmGuestEv(e){
  const k=e[0];
  if(k==='b'){ const f=TM.F[e[6]]; if(!f) return; const fl=e[7], g=f.gun, crit=!!(fl&1), flare=!!(fl&2);
    const vk=e[9]||0, life=e[10]!=null?e[10]/100:g.range/g.spd, sp=Math.hypot(e[4],e[5])||1;
    const b={id:e[1],src:e[6],team:f.team,own:0,x:e[2],y:e[3],sx:e[2],sy:e[3],vx:e[4],vy:e[5],d:e[8]/10,crit,flare,fall:!!(fl&4),life,r:crit?6:(flare?7:4.5),range:life*sp}; if(vk){ b.vk=vk; b.rm=RS[wrk(vk)]||1; b.spk=0; }
    const lag=Math.min(0.12,(TNET.ping||0)/2000); b.x+=b.vx*lag; b.y+=b.vy*lag; b.life-=lag; TM.bullets.push(b);
    if(fl&8){ const ang=Math.atan2(e[5],e[4]); if(f.vis!==false||f.team===TM.F[TM.my].team){ if(vk) muzzleFx(vk,e[2],e[3],ang,f.slot===TM.my?0:2); else tmMuzzle(f,e[2],e[3],ang); } }
  }
  else if(k==='x'){ const i=TM.bullets.findIndex(b=>b.id===e[1]); if(i>=0) TM.bullets.splice(i,1); }
  else if(k==='h'){ const o=TM.F[e[1]]; if(o) tmHitFx(o,e[2],!!e[3]); }
  else if(k==='k'){ const o=TM.F[e[1]]; if(o){ o.alive=false; o.hp=0; tmKoFx(o,e[2]); } }
  else if(k==='e'){ vsBoomFx(e[1],e[2],e[3],1); let bi=-1,bd=1e9; TM.dyn.forEach((q,i)=>{ const d=Math.hypot(q.tx-e[1],q.ty-e[2]); if(d<bd){ bd=d; bi=i; } }); if(bi>=0&&bd<20) TM.dyn.splice(bi,1); }
  else if(k==='d'){ const f=TM.F[e[5]]; TM.dyn.push({own:e[5],team:f?f.team:-1,x0:e[1],y0:e[2],tx:e[3],ty:e[4],t:0,dur:0.6,fuse:0.8,x:e[1],y:e[2],z:0,big:true}); if(tmNear(e[1],e[2])) sfx.throw(); }
  else if(k==='o'){ const i=AR.rocks.findIndex(q=>q.nid===e[1]); if(i>=0){ const r=AR.rocks[i]; debris(r.x,r.y-4,r.k,r.k==='rock'?14:10,230); puff(r.x,r.y,4,'#d9c6a0'); if(tmNear(r.x,r.y)) sfx.hit(); AR.rocks.splice(i,1); AR.navDirty=true; } }
  else if(k==='u'){ const i=AR.bushes.findIndex(q=>q.nid===e[1]); if(i>=0){ const b=AR.bushes[i]; debris(b.x,b.y,'bush',12,220); AR.bushes.splice(i,1); } }
  else if(k==='pf'){ const f=TM.F[e[1]]; if(f) tmPerfFx(f); }
  else if(tmEraEv(e)){}
  else if(tvGuestEv(e)){}
  else if(k==='ai'){ const f=TM.F[e[1]]; if(f){ f.botCtl=!!e[2]; text(f.x,f.y-64,e[2]?f.name+' → AI 대신':f.name+' 복귀!','#fff',12,1.4); } }
}
function tmGuestStep(dt){
  TM.pt+=dt; if(TM.phase==='fight') TM.t+=dt; VS.t=TM.t;
  const me=TM.F[TM.my], G=TM.G;
  for(const f of TM.F){ f.recoil=Math.max(0,f.recoil-dt*8); f.blink-=dt; if(f.blink<-3.2) f.blink=0.14; f.hurt=Math.max(0,f.hurt-dt); f.punchT=Math.max(0,f.punchT-dt); }
  me.rollCd=Math.max(0,me.rollCd-dt); me.dynCd=Math.max(0,me.dynCd-dt); me.punchCd=Math.max(0,me.punchCd-dt); if(me.reload>0) me.reload=Math.max(0,me.reload-dt);
  const ctlOn=TM.phase==='fight'&&me.alive&&!me.botCtl;
  let I=TM_IDLE;
  if(ctlOn) I=window.__tmBot?tmBrain(me,dt):tmLocalIntent(me); else TM.press.length=0;
  for(const q of I.press||[]){
    if(q.k==='roll'){ G.cnt.rn++; G.rx=q.x; G.ry=q.y; if(me.rollCd<=0&&G.roll<=0) tmGuestRollPredict(me,q.x,q.y); }
    else if(q.k==='reload') G.cnt.ln++;
    else if(q.k==='punch'){ G.cnt.pn++; if(me.punchCd<=0){ me.punchT=0.2; me.punchAng=me.aim; } }
    else if(q.k==='dyn'){ G.cnt.dn++; G.dx=Math.round(q.x); G.dy=Math.round(q.y); }
    else if(q.k==='sk'){ G.cnt.kn=(G.cnt.kn|0)+1; }
  }
  if(I.has){ me.aim=I.aim; me.face=Math.cos(I.aim)>=0?1:-1; }
  let fire=!!I.fire; G.pulseT-=dt;
  if(me.ctl.fm==='aim'){ if(window.__tmBot){ if(fire&&G.pulseT<=0){ G.cnt.sn++; G.pulseT=1/me.gun.rate; } } else if(fire){ G.cnt.sn++; } fire=false; }
  if(ctlOn&&me.stun<=0){
    if(G.roll>0&&me.lassoT>0) G.roll=0;
    if(G.roll>0){ G.roll-=dt; tryMove(me,me.x+G.rdx*400*dt,me.y+G.rdy*400*dt); me.roll=G.roll; }
    else if(I.mx||I.my){ let mx=I.mx,my=I.my; const l=Math.hypot(mx,my); if(l>1){ mx/=l; my/=l; } tryMove(me,me.x+mx*me.spd*(me.netSlow||1)*dt,me.y+my*me.spd*(me.netSlow||1)*dt); me.step+=dt*Math.hypot(mx,my)*14; if(Math.random()<dt*4) puff(me.x,me.y+12,1,'#e8d3a8'); }
    me.dx=I.mx; me.dy=I.my;
  }
  G.acc+=dt;
  if(G.acc>=TM_IN){ G.acc%=TM_IN; G.s++;
    const c=G.cnt, o={t:'i',s:G.s,mx:q1(I.mx||0),my:q1(I.my||0),a:Math.round(me.aim*100)/100,f:fire?1:0,sn:c.sn,rn:c.rn,ln:c.ln,pn:c.pn,dn:c.dn}; if(c.kn) o.kn=c.kn;
    if(c.rn){ o.rx=q1(G.rx||0); o.ry=q1(G.ry||0); } if(c.dn){ o.dx=G.dx; o.dy=G.dy; }
    tmToHost(o); if(ctlOn) G.hist.push({s:G.s,x:me.x,y:me.y}); if(G.hist.length>90) G.hist.shift();
  }
  const tR=nowMs()-tmIdelay();
  for(const f of TM.F){ if(f===me&&ctlOn) continue; const L=f.buf; if(!L.length) continue;
    let a=L[0], b=L[L.length-1], k=1;
    if(tR<=a.t){ b=a; k=1; } else if(tR>=b.t){ a=b; k=1; }
    else for(let i=0;i<L.length-1;i++){ if(L[i].t<=tR&&L[i+1].t>=tR){ a=L[i]; b=L[i+1]; k=(tR-a.t)/Math.max(1,b.t-a.t); break; } }
    const px=f.x, py=f.y; f.x=a.x+(b.x-a.x)*k; f.y=a.y+(b.y-a.y)*k; let da=b.a-a.a; while(da>Math.PI) da-=6.283; while(da<-Math.PI) da+=6.283; f.aim=a.a+da*k;
    const mv=Math.hypot(f.x-px,f.y-py); if(mv>0.3) f.step+=mv*0.09; f.dx=(f.x-px)/(dt*150||1); f.dy=(f.y-py)/(dt*150||1); f.face=Math.cos(f.aim)>=0?1:-1; }
  if(tvOn()){ const X=TM.x; for(const f of TM.F) f.skCd=Math.max(0,(f.skCd||0)-dt); for(const w of X.wv){ w.x+=w.vx*dt; w.y+=w.vy*dt; } for(const r of X.rk) if(r.warn<=0){ r.x+=r.vx*dt; r.rot=(r.rot||0)+r.vx*dt/26; } }
  tmStepProj(dt); stepAlien(dt);
}
function tmGuestRollPredict(f,dx,dy){ const G=TM.G; let x=dx,y=dy; if(x==null||Math.hypot(x,y)<0.1){ x=f.dx; y=f.dy; if(Math.hypot(x,y)<0.1){ x=-Math.cos(f.aim); y=-Math.sin(f.aim); } } const l=Math.hypot(x,y)||1; G.rdx=x/l; G.rdy=y/l; G.roll=f.rollMax; f.rollCd=f.rollCdMax; sfx.roll(); puff(f.x,f.y+8,6,'#e8d3a8'); }
function tmIdelay(){ return clamp(70+(TNET.ping||0)*0.25,80,180); }

/* ---------- 입력 연결 (pc.js의 act* 에서 호출) ---------- */
function tmPress(k,x,y){
  if(!TM||TM.phase!=='fight') return; const me=TM.F[TM.my]; if(!me||!me.alive||me.botCtl) return;
  if(k==='roll'){ const m=ctMove(); TM.press.push({k,x:m.x,y:m.y}); }
  else if(k==='dyn'){ if(me.dynCd>0){ text(me.x,me.y-40,'폭탄 준비 중…','#fff',12,0.5); return; } TM.press.push({k,x,y}); }
  else TM.press.push({k});
}
function tmFoe(h){
  const range=(h.gun&&h.gun.range)||320; let best=null,bd=range*range*1.04;
  for(const o of TM.F){ if(o.team===h.team||!o.alive||o.vis===false) continue; if(!vsSeen(o,h)) continue; const d=(o.x-h.x)**2+(o.y-h.y)**2; if(d<bd){ bd=d; best=o; } }
  return best;
}

/* ---------- 그리기 ---------- */
function drawTM(t){
  ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);
  const me=TM.F[TM.my], myT=me.team, S0=scale*dpr, small=AR.ww<=W+1&&AR.wh<=H+1, cam=VS.p||me;
  if(farC){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(farC,(-30-CAM.x+(small?(W/2-cam.x)*0.05:0))*S0,-CAM.y*S0,(AR.ww+60)*S0,60*S0); ctx.restore(); }
  if(bgA){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(bgA,-CAM.x*S0,-CAM.y*S0,AR.ww*S0,AR.wh*S0); ctx.restore(); }
  ctx.save(); if(B.shake>0) ctx.translate(rand(-1,1)*B.shake*0.5,rand(-1,1)*B.shake*0.5); ctx.translate(-CAM.x,-CAM.y);
  const vis=f=>f.team===myT||(TM.host?tmVisTeam(f,myT):f.vis!==false);
  drawDrops(); drawUfoGround(); tvDrawGround(B.t);
  for(const d of TM.dyn){ if(d.t>0.05&&d.fuse<50){ const e=d.team!==myT; ctx.save(); ctx.beginPath(); ctx.ellipse(d.tx,d.ty,66,66*0.78,0,0,6.28); ctx.fillStyle=e?'rgba(255,120,40,.2)':'rgba(255,200,80,.14)'; ctx.fill(); ctx.setLineDash([7,6]); ctx.lineDashOffset=-B.t*20; ctx.lineWidth=3; ctx.strokeStyle=e?'rgba(255,110,30,.95)':'rgba(255,190,70,.7)'; ctx.stroke(); ctx.restore(); } }
  const allyBush=new Set(); for(const f of TM.F) if(f.alive&&f.team===myT){ const b=bushAt(f); if(b) allyBush.add(b); }
  const list=[]; for(const k of AR.rocks) list.push({y:k.y,f:()=>drawCoverObj(k)});
  for(const b of AR.bushes) list.push({y:b.y+b.r,f:()=>drawBush(b,allyBush.has(b)?0.5:1)}); tvDrawObj(list,B.t);
  for(const f of TM.F){
    if(!f.alive){ list.push({y:f.y-20,f:()=>tmDrawDown(f)}); continue; }
    if(!vis(f)) continue;
    list.push({y:f.y,f:()=>{ tmRing(f,f===me); const hid=f.team===myT&&bushAt(f); if(hid){ ctx.save(); ctx.globalAlpha=0.55; } drawSpAura(f,B.t); drawHero(f,B.t,{gun:visGun(f),pal:f.pal,glow:heroGlow(f)}); if(hid) ctx.restore(); drawPunchFx(f); drawStunStars(f,B.t); }});
  }
  list.sort((u,v)=>u.y-v.y); for(const o of list) o.f();
  for(const f of TM.F) if(f.alive&&vis(f)){ tmTag(f,f===me); tvDrawOver(f,f===me); }
  for(const d of TM.dyn) if(d.fuse<50||d.t<d.dur) drawDyn(d);
  if(me.alive&&!me.botCtl&&TM.phase==='fight') drawAimLine(me,me.gun.range);
  for(const b of TM.bullets) b.own=b.team===myT?0:1;
  ctx.lineCap='round'; drawBulletsFx(TM.bullets,true); drawMuzzles(); drawAlien(); drawUfoSky(); drawParts(); if(terrTheme()==='war') terrSky(gT,CAM.x,CAM.y,W,H); tvDrawSky(B.t);
  if(me.alive&&!me.botCtl){ drawDynPreview(me,me.dynCd); drawHeroOverlay(me,me.mag,me.reload,me.reloadMax,me.rlBase,me.rlTried); }
  ctx.restore();
  for(const tx of B.texts){ const age=tx.max-tx.life; const pop=1+0.6*clamp(1-age/0.12,0,1); ctx.save(); ctx.globalAlpha=clamp(tx.life/tx.max*1.8,0,1); ctx.translate(tx.x-CAM.x,tx.y-CAM.y); ctx.scale(pop,pop); T(tx.s,0,0,tx.size,tx.col,'center',4); ctx.restore(); }
  if(B.flash>0){ const g=ctx.createRadialGradient(W/2,H/2,H*0.25,W/2,H/2,W*0.5); g.addColorStop(0,'rgba(255,200,140,0)'); g.addColorStop(1,'rgba(255,190,130,'+(B.flash*0.8)+')'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
  tvDrawScreen(me); drawMF(); drawUfoHud(); tmHud(me); if(me.sp&&me.alive){ const S=SPG[me.sp.id], Rr=RAR[S.rar]; T('★ '+S.name+' · '+me.sp.ammo+(S.kind==='mel'?'회':'발'),W/2,H-(W<800?150:96),12,Rr.c,'center',3.4); }
  if(me.alive&&!me.botCtl&&TM.phase!=='mend') drawControls();
}
function tmRing(f,mine){
  const T0=TEAMS[f.team]; ctx.save(); ctx.beginPath(); ctx.ellipse(f.x,f.y+12,mine?19:16,mine?8:6.5,0,0,6.28); ctx.fillStyle=T0.soft; ctx.fill(); ctx.lineWidth=mine?3.4:2.6; ctx.strokeStyle=T0.col; ctx.stroke();
  if(mine){ ctx.setLineDash([4,5]); ctx.lineDashOffset=-B.t*14; ctx.lineWidth=1.6; ctx.strokeStyle='#fff'; ctx.stroke(); } ctx.restore();
}
function tmTag(f,mine){
  const T0=TEAMS[f.team], w=36; bar(f.x-w/2,f.y-52,w,5,f.hp/f.hpMax,T0.col);
  const nm=mine?'나':f.name+(f.botCtl&&f.human?' (AI)':'')+(f.netLost?' …':''); T(nm,f.x,f.y-62,10.5,mine?'#fff':T0.col,'center',3.4);
  if(f.team===TM.F[TM.my].team&&f.reload>0&&!mine) T('장전',f.x,f.y-74,9,'#fff','center',2.6);
}
function tmDrawDown(f){
  const T0=TEAMS[f.team]; ctx.save(); ctx.globalAlpha=0.75; softShadow(ctx,f.x,f.y+10,14,5,0.25);
  ctx.translate(f.x,f.y+4); ctx.rotate(0.35); ctx.beginPath(); ctx.ellipse(0,0,14,5,0,0,6.28); ctx.fillStyle=f.pal.hat; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke(); rr(-7,-9,14,9,4); ctx.fillStyle=f.pal.hat; ctx.fill(); ctx.stroke(); ctx.restore();
  T(f.name,f.x,f.y-14,9,T0.col,'center',2.6);
}
function tmHud(me){
  const sc=TM.score, cx=W<800?(W-150)/2:W/2;
  for(let t=0;t<2;t++){
    const T0=TEAMS[t], w=Math.min(176,cx-66), x=t===0?6:cx+60;
    woodPlate(x,5,w,46); T(T0.name,x+10,16,11.5,T0.col,'left',3.2); T(String(sc[t]),x+w-12,17,17,'#fff','right',4);
    const nT=TM.sz[t]; TM.F.filter(f=>f.team===t).forEach((f,i)=>{ const bw=(w-16)/nT-5, bx=x+8+i*((w-16)/nT); const known=t===me.team||TM.host||f.vis!==false||!f.alive; bar(bx,33,bw,6,f.alive?(known?f.hp/f.hpMax:1):0,f.alive?(known?T0.col:'#d8d0c0'):'#999'); if(f.slot===TM.my) T('▲',bx+bw/2,46,8,'#fff','center',2); });
  }
  woodPlate(cx-50,5,100,22); T('라운드 '+Math.max(1,TM.round),cx,16,12,'#fff4c8','center',3.2);
  const left=Math.max(0,Math.ceil(TM.limit-TM.t)); T(TM.phase==='fight'?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'—',cx,40,15,left<=10&&TM.phase==='fight'?'#ffb0a0':'#fff','center',4);
  T((tvObj()?tvMode(TM.x.mode).n:'3판 2선승')+' · '+TM.sz[0]+'대'+TM.sz[1]+' · 봇 '+tmAi(TM.ai).name,cx,54,9.5,'#fff3d0','center',3);
  let y=68; for(const q of TM.feed){ ctx.save(); ctx.globalAlpha=clamp(q.t,0,1); T(q.s,W-(W<800?160:12),y,10,q.c,'right',3); ctx.restore(); y+=14; }
  const mt=me.team;
  if(TM.phase==='intro'||TM.phase==='wait'){ const k=TM.pt; ctx.save(); ctx.translate(W/2,H*0.38); woodPlate(-175,-30,350,70); T(TM.phase==='wait'?'연결 중…':(k<1.15?'라운드 '+Math.max(1,TM.round):'대결!'),0,-6,k<1.15?26:34,'#fff4c8','center',6); T('나는 '+TEAMS[mt].name+' · 마지막까지 남은 팀이 승리',0,22,12,INK,'center',0); T(TM.bal[0]!==TM.bal[1]?(TEAMS[TM.bal[0]>1?0:1].name+' 체력 +'+Math.round(((TM.bal[0]>1?TM.bal[0]:TM.bal[1])-1)*100)+'% (인원이 적어요)'):'같은 팀은 맞지 않아요 · 봇 난이도 '+tmAi(TM.ai).name,0,54,11,'#fff','center',3.6); ctx.restore(); }
  if(TM.phase==='rend'){ const w=TM.res; ctx.save(); ctx.translate(W/2,H*0.38); woodPlate(-180,-34,360,78); T(w===-1||w==null?'무승부 라운드':(TEAMS[w].name+' 승리!'),0,-8,25,w===mt?'#fff7b0':'#efe6ff','center',6); T((TM.msg?TM.msg+' · ':'')+'점수  '+sc[0]+' : '+sc[1],0,24,14,INK,'center',0); ctx.restore(); }
  if(TM.phase==='fight'&&!me.alive) T('다운! 팀원을 지켜보는 중…',W/2,H-34,14,'#fff','center',4);
  if(me.botCtl&&TM.phase!=='mend') T('연결이 끊겨 AI가 대신 플레이 중',W/2,H-54,13,'#ffe9a8','center',4);
  if(TNET.role==='guest'){ T('핑 '+Math.round(TNET.ping||0)+'ms',8,H-10,9.5,'#fff','left',3); if(TNET.lost) T('연결이 끊겼어요… 다시 연결하는 중',W/2,H*0.62,15,'#ffd0c0','center',4); }
  else { const n=[...TNET.guests.values()].filter(r=>!r.gone&&!r.lost).length; T(TNET.code?'방장 · 친구 '+n+'명 연결':'혼자 하기 · 빈 자리는 AI 봇',8,H-10,9.5,'#fff','left',3); }
}

/* ---------- 화면: 메뉴 / 로비 / 결과 ---------- */
function tmUi(msg){ const e=$('tmSt'); if(e) e.textContent=msg; TNET.msg=msg; }
function showTmMenu(msg){
  SC='tmnet'; VS=null; B=null; TM=null; setTip(''); $('mini').style.display='none'; setMusic('town');
  const pre=(netParam('room3')||'').toUpperCase().slice(0,6);
  showOv('<div class="board paper" style="max-width:600px"><div class="plank wood">대전</div>'+
    '<p class="mini" style="margin:2px 0 6px;text-align:center">1대1 · 1대2 · 1대3 · 2대2 · 2대3 · 3대3 — 빈 자리는 AI 봇이 채워요<br>친구와 함께라면 방 코드로 연결 (방장 폰이 판정을 맡고, 중계 서버는 없어요)</p>'+
    '<div class="row"><button class="big" id="tmSolo" style="flex:1;margin:0;background:#8fe3a8">혼자서 · AI 봇과 대전</button><button class="big'+((jGate('room')||TV_ALWAYS)?'':' dis')+'" id="tmNew" style="flex:1;margin:0;background:#ffe38a">'+((jGate('room')||TV_ALWAYS)?'친구와 · 방 만들기':'친구방 만들기 · Lv'+J_GATE.room+'에 열려요')+'</button></div>'+
    '<div class="row" style="align-items:center;margin-top:6px"><input id="tmCode" maxlength="6" placeholder="방 코드" value="'+pre+'" autocomplete="off" autocapitalize="characters" spellcheck="false" style="flex:1;min-width:0;font-family:inherit;font-size:22px;font-weight:900;letter-spacing:4px;text-align:center;text-transform:uppercase;padding:8px;border-radius:12px;border:3px solid #3b2a2a;background:#fffaf0"><button class="big" id="tmGo" style="flex:0 0 120px;margin:0">참가</button></div>'+
    '<p id="tmSt" class="mini" style="min-height:16px;margin:6px 0 2px;text-align:center;color:'+(msg?'#b0402a':'inherit')+'">'+(msg||'')+'</p>'+
    '<p class="mini" style="margin:0 0 4px;text-align:center">연결 중개: '+netSigLabel()+'</p>'+
    '<button class="big sm" id="tmBack" style="max-width:220px">← 뒤로</button></div>','center');
  $('tmSolo').onclick=()=>{ audioInit(); sfx.click(); tmCreate(true); };
  $('tmNew').onclick=()=>{ audioInit(); sfx.click(); if(!jGate('room')&&!TV_ALWAYS){ tmUi('친구방 만들기는 Lv'+J_GATE.room+'에 열려요 · 친구 방 코드로 참가는 지금도 돼요'); return; } tmCreate(); };
  const go=()=>{ audioInit(); sfx.click(); tmJoin($('tmCode').value); };
  $('tmGo').onclick=go; $('tmCode').onkeydown=e=>{ if(e.key==='Enter') go(); e.stopPropagation(); }; $('tmCode').onkeyup=e=>e.stopPropagation();
  $('tmBack').onclick=()=>{ sfx.click(); tmQuit(); showModes(); };
}
const TM_PRESETS=[[1,1],[1,2],[1,3],[2,2],[2,3],[3,3]];
function tmSetAi(id){
  if(TNET.role!=='host') return false;
  TNET.ai=tmAiOk(id); save.tmAi=TNET.ai; persist();
  if(TNET.st==='lobby') tmLobbySync();
  return true;
}

function showTmLobby(msg){
  if(TM&&TM.phase!=='mend') return;
  SC='tmnet'; TM=null; VS=null; B=null; $('mini').style.display='none';
  const host=TNET.role==='host', S=TNET.slots;
  if(!S){ showOv('<div class="card paper" style="max-width:420px"><h2 style="margin:4px 0">대전</h2><p id="tmSt" class="mini">'+(msg||'연결 중…')+'</p><button class="big sm" id="tmCancel">취소</button></div>','center'); $('tmCancel').onclick=()=>{ sfx.click(); tmQuit(); showTmMenu(); }; return; }
  const sz=TNET.sz||[3,3], n=sz[0]+sz[1], online=!!TNET.code;
  const pub=host?tmLobbyPub():S, me=pub[TNET.me]||{}, ctl=ctlPack(), bal=tmBal(sz);
  let h='<div class="board paper lob" style="max-width:800px"><div class="row" style="align-items:center;margin:0 0 3px;gap:6px"><b style="flex:1;font-size:15px">대전 · '+sz[0]+'대'+sz[1]+(online?' · 방 <span id="tmCodeTx" style="letter-spacing:3px">'+TNET.code+'</span>':' · 혼자 하기')+'</b>'+
    (host?(online?'<button class="chip" id="tmCopy">코드 복사</button><button class="chip" id="tmShare">링크 보내기</button>':'<button class="chip" id="tmOnline">친구 초대 (방 열기)</button>'):'<span class="mini">핑 '+Math.round(TNET.ping||0)+'ms</span>')+'</div>';
  h+='<div class="row" style="gap:6px;align-items:stretch;margin:0">';
  for(let t=0;t<2;t++){ const T0=TEAMS[t], r=tmRange(t,sz);
    h+='<div class="lobTeam" style="background:'+(t?'#efe6ff':'#fff4d0')+'"><div style="font-weight:900;font-size:12.5px;color:'+T0.ink+';text-align:center">'+(t?'☠ ':'★ ')+T0.name+' '+sz[t]+'명'+(bal[t]>1?' <span style="font-size:10.5px;color:#2f7a3f">체력 +'+Math.round((bal[t]-1)*100)+'%</span>':'')+'</div>';
    for(let i=r[0];i<r[1];i++){ const s=pub[i], mine=i===TNET.me;
      const lab=s.k==='e'?'<span style="opacity:.6">빈 자리 · AI 봇</span>':('<b>'+(mine?'나 ('+s.n+')':s.n)+'</b>'+(s.k==='h'?' 👑':'')+'&nbsp;· '+chById(s.c).short+' · '+VG[s.g].name+' · '+(s.k==='h'?'방장':(s.r?'<b style="color:#2f9e5e">준비</b>':'대기')));
      h+='<button class="chip tmSlot'+(mine?' on':'')+'" data-i="'+i+'">'+lab+(s.k==='e'?'<span style="margin-left:auto;font-size:10.5px">여기로 →</span>':'')+'</button>'; }
    h+='</div>'; }
  h+='</div>';
  if(host){ h+='<div class="set"><span>인원</span><div class="chips">'+TM_PRESETS.map(p=>'<button class="chip tmSz'+(sz[0]===p[0]&&sz[1]===p[1]?' on':'')+'" data-sz="'+p[0]+','+p[1]+'">'+p[0]+'대'+p[1]+'</button>').join('')+'<button class="chip" id="tmFlip" title="두 팀의 인원을 서로 바꿔요 (예: 1대3 → 3대1)"'+(sz[0]===sz[1]?' disabled style="opacity:.4"':'')+'>↔ 바꾸기</button></div></div>'; }
  h+=tvLobbyRow(host);
  h+='<div class="set"><span>캐릭터</span>'+chChips(chOk(me.c||myCh()),'tc')+'</div>';
  h+='<div class="set"><span>총</span><div class="chips">'+['revolver','shotgun','rifle','dual','lever'].map(g=>'<button class="chip tmGun'+(me.g===g?' on':'')+'" data-g="'+g+'">'+VG[g].name+'</button>').join('')+'</div>'+
    '<span style="flex:0 0 auto;margin-left:6px">장전·발사</span><div class="chips"><button class="chip tmRm'+(ctl.rm==='manual'?' on':'')+'" data-v="manual">수동 장전</button><button class="chip tmRm'+(ctl.rm==='auto'?' on':'')+'" data-v="auto">자동 장전</button>'+
    '<button class="chip tmFm'+(ctl.fm==='auto'?' on':'')+'" data-v="auto">자동 발사</button><button class="chip tmFm'+(ctl.fm==='aim'?' on':'')+'" data-v="aim">조준 발사</button><button class="chip tmFm'+(ctl.fm==='hold'?' on':'')+'" data-v="hold">누르고 발사</button></div></div>';
  h+='<div class="set"><span>맵'+(host?'':' (방장)')+'</span><div class="chips">'+tmMapsFor(n).map(m=>'<button class="chip tmMap'+(TNET.map===m.id?' on':'')+(host?'':' lock')+'" data-m="'+m.id+'" title="'+m.desc+'">'+m.name+'</button>').join('')+'</div></div>';
  const ai=tmAi(TNET.ai);
  const wr=wrOk(TNET.wr);
  h+='<div class="set"><span>봇'+(host?'':' (방장)')+'</span><div class="chips">'+TM_AI.map(x=>'<button class="chip tmAi'+(ai.id===x.id?' on':'')+(host?'':' lock')+'" data-ai="'+x.id+'" title="AI 봇 난이도">'+x.name+'</button>').join('')+'</div>'+
    '<span style="flex:0 0 auto;margin-left:6px">무기 규칙</span><div class="chips">'+WR_LIST.map(x=>'<button class="chip tmWr'+(wr===x.id?' on':'')+(host?'':' lock')+'" data-wr="'+x.id+'" title="'+x.d+'">'+x.n+'</button>').join('')+'<span id="tmWrN" class="mini" style="white-space:nowrap;align-self:center">'+tmWrNote()+'</span></div></div>';
  const nG=pub.filter(s=>s.k==='g').length, nR=pub.filter(s=>s.k==='g'&&s.r).length, nE=pub.filter(s=>s.k==='e').length;
  h+='<p id="tmSt" class="mini" style="min-height:13px;margin:2px 0;text-align:center">'+(msg||(host?((online?'친구 '+nG+'명 · 준비 '+nR+'/'+nG+' · ':'')+'빈 자리 '+nE+'곳은 AI 봇 · '+ai.name+(bal[0]!==bal[1]?' · 인원이 적은 팀은 체력 보너스':'')):(me.r?'준비 완료! 방장이 시작하길 기다리는 중':'준비를 누르면 방장이 시작할 수 있어요')))+'</p>';
  h+='<div class="row">'+(host?'<button class="big" id="tmStart" style="flex:1.4;margin:0;background:'+(tmAllReady()?'#8fe3a8':'#e0d6c0')+'">시작! ('+(tvOpts().mode==='elim'?'3판 2선승':tvMode(tvOpts().mode).n)+')</button>':'<button class="big" id="tmReady" style="flex:1.4;margin:0;background:'+(me.r?'#e0d6c0':'#8fe3a8')+'">'+(me.r?'준비 취소':'준비')+'</button>')+'<button class="big sm" id="tmLeave" style="flex:1;margin:0">나가기</button></div></div>';
  showOv(h,'center'); tvLobbyBind();
  document.querySelectorAll('.tmSlot').forEach(b=>b.onclick=()=>{ sfx.click(); tmPick(+b.dataset.i); });
  ov.querySelectorAll('[data-tc]').forEach(b=>b.onclick=()=>{ sfx.click(); tmSel({ch:b.dataset.tc}); });
  document.querySelectorAll('.tmGun').forEach(b=>b.onclick=()=>{ sfx.click(); tmSel({gun:b.dataset.g}); });
  document.querySelectorAll('.tmRm').forEach(b=>b.onclick=()=>{ sfx.click(); setRlMode(b.dataset.v); tmSel({rm:b.dataset.v}); });
  document.querySelectorAll('.tmFm').forEach(b=>b.onclick=()=>{ sfx.click(); setFireMode(b.dataset.v); tmSel({fm:b.dataset.v}); });
  document.querySelectorAll('.tmMap').forEach(b=>b.onclick=()=>{ if(!host) return; sfx.click(); TNET.map=b.dataset.m; save.tmMap=TNET.map; persist(); tmLobbySync(); });
  document.querySelectorAll('.tmAi').forEach(b=>b.onclick=()=>{ if(!host) return; sfx.click(); tmSetAi(b.dataset.ai); });
  document.querySelectorAll('.tmWr').forEach(b=>b.onclick=()=>{ if(!host) return; sfx.click(); tmSetWr(b.dataset.wr); });
  document.querySelectorAll('.tmSz').forEach(b=>b.onclick=()=>{ sfx.click(); const p=b.dataset.sz.split(',').map(Number); tmResize(p[0],p[1]); });
  if($('tmFlip')) $('tmFlip').onclick=()=>{ sfx.click(); tmResize(sz[1],sz[0]); };
  if(host){ $('tmStart').onclick=()=>{ sfx.click(); tmStartGame(); };
    if($('tmOnline')) $('tmOnline').onclick=()=>{ audioInit(); sfx.click(); tmGoOnline(); };
    if($('tmCopy')){ $('tmCopy').onclick=()=>{ sfx.click(); netCopy(TNET.code,''); setTimeout(()=>tmUi('코드를 복사했어요: '+TNET.code),30); };
      $('tmShare').onclick=()=>{ sfx.click(); const l=tmLink(); if(navigator.share) navigator.share({title:'힐앤건 대전',text:'대전하자! 방 코드 '+TNET.code,url:l}).catch(()=>{}); else { netCopy(l,''); setTimeout(()=>tmUi('링크를 복사했어요'),30); } }; } }
  else $('tmReady').onclick=()=>{ sfx.click(); tmReady(!me.r); };
  $('tmLeave').onclick=()=>{ sfx.click(); tmQuit(); showTmMenu(); };
}
function tmPick(i){ if(TNET.role==='host') tmMoveSlot(TNET.me,i,null); else tmToHost({t:'pick',slot:i}); }
function tmSel(o){
  if(o.gun){ save.vs.sel=Object.assign(save.vs.sel||{},{gun:o.gun}); persist(); }
  if(o.ch){ setMyCh(o.ch); o.ch=myCh(); }
  if(TNET.role==='host'){ const s=TNET.slots[TNET.me]; if(o.gun) s.gun=o.gun; if(o.ch) s.ch=o.ch; if(o.rm) s.rm=o.rm; if(o.fm) s.fm=o.fm; tmLobbySync(); }
  else { const s=TNET.slots&&TNET.slots[TNET.me]; if(s&&o.gun) s.g=o.gun; if(s&&o.ch) s.c=o.ch; tmSendSel(o); if(SC==='tmnet'&&!TM) showTmLobby(); }
}
function tmReady(v){ if(TNET.role!=='guest') return; const s=TNET.slots&&TNET.slots[TNET.me]; if(s) s.r=v?1:0; tmSendSel({ready:!!v}); if(SC==='tmnet'&&!TM) showTmLobby(); }
function tmShowResult(){
  if(!TM||!TM.res) return; const R0=TM.res, mt=TM.F[TM.my].team, won=R0.win===mt, draw=R0.win===-1;
  const rows=TM.F.map(f=>{ const s=R0.st[f.slot]||{dmg:0,ko:0}; return {f,dmg:s.dmg,ko:s.ko}; });
  const mvp=rows.slice().sort((a,b)=>b.ko*60+b.dmg-(a.ko*60+a.dmg))[0]; const tvH=tvOn()?tvMvpHtml(mvp)+tvReward():'';
  let h='<div class="board paper" style="max-width:640px;padding-top:6px"><div class="plank wood" style="font-size:22px">'+(draw?'무승부':(won?'승리!':'패배…'))+'</div>'+
    '<div style="text-align:center;font-size:20px;font-weight:900;margin:2px 0 6px"><span style="color:'+TEAMS[0].ink+'">★ '+TEAMS[0].name+' '+R0.sc[0]+'</span> : <span style="color:'+TEAMS[1].ink+'">'+R0.sc[1]+' '+TEAMS[1].name+' ☠</span></div>'+
    tvH+'<div class="row" style="gap:8px;margin:0">';
  for(let t=0;t<2;t++){ h+='<div style="flex:1;border:3px solid #3b2a2a;border-radius:12px;background:'+(t?'#efe6ff':'#fff4d0')+';padding:4px 8px;font-size:12.5px">'+
    '<div style="font-weight:900;color:'+TEAMS[t].ink+';text-align:center">'+TEAMS[t].name+(R0.win===t?' 🏆':'')+'</div>';
    for(const r of rows.filter(r=>r.f.team===t)) h+='<div style="display:flex;gap:6px;margin:2px 0"><b style="flex:1">'+(r.f.slot===TM.my?'나':r.f.name)+(r===mvp?' ⭐MVP':'')+'</b><span>피해 '+r.dmg+'</span><span>다운 '+r.ko+'</span></div>';
    h+='</div>'; }
  h+='</div><p class="mini" id="tmSt" style="text-align:center;margin:6px 0 2px">'+R0.rounds+'라운드 진행 · 모든 기기에 같은 결과가 표시돼요</p>'+
    '<div class="row"><button class="big" id="tmAgain" style="flex:1.4;margin:0">'+(TNET.role==='host'?'로비로 (다시 하기)':'로비로')+'</button><button class="big sm" id="tmOut" style="flex:1;margin:0">나가기</button></div></div>';
  showOv(h,'center'); if(!TM.saved){ TM.saved=1; if(won) save.tmW=(save.tmW||0)+1; else if(!draw) save.tmL=(save.tmL||0)+1; TM.jxp=jOn()?jVsXp(won):0; persist(); } if(TM.jxp){ const e=$('tmSt'); if(e) e.textContent+=' · 내 경험치 +'+TM.jxp; }
  $('tmAgain').onclick=()=>{ sfx.click(); TM=null; if(TNET.role==='host'){ TNET.st='lobby'; tmLobbySync(); showTmLobby(); } else if(TNET.slots) showTmLobby(); else showTmMenu(); };
  $('tmOut').onclick=()=>{ sfx.click(); tmQuit(); showTmMenu(); };
}
function tmPauseMenu(){
  if(!TM) return;
  showOv('<div class="card paper" style="max-width:420px"><h2 style="margin:4px 0">대전 중</h2><p class="mini">온라인 대전은 멈추지 않아요. 나가면 내 자리는 AI 봇이 이어받아요.</p><div class="row"><button class="big" id="tmRes" style="flex:1.3">계속하기</button><button class="big sm" id="tmExit" style="flex:1">나가기</button></div></div>','center');
  $('tmRes').onclick=()=>{ sfx.click(); hideOv(); };
  $('tmExit').onclick=()=>{ sfx.click(); hideOv(); tmQuit(); showTmMenu(); };
}
