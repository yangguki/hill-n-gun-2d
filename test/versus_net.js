// v13 대전 온라인: 방장 1 + 도전자 1 (브리지: 헤드리스 크롬 2개, 노드가 메시지 중계) — 인원 구성별
//  로비에서 자리 고르기 · 인원 바꾸면 도전자 자리 이동 · 시작 → 끝까지 → 두 화면 결과/체력/맵 일치
// 사용: node versus_net.js [sizes e.g. 1v1,1v2,3v3] [shotsDir]
const puppeteer=require('puppeteer-core'); const fs=require('fs');
const BASE=process.env.HNG||'file:///workspace/healngun-western-demo/v16/index.html';
const SIZES=(process.argv[2]||'1v1,1v2,1v3,2v2,2v3,3v3,2v1,3v1,3v2').split(',').map(s=>s.split('v').map(Number));
const SH=process.argv[3]||'../shots/versus'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+(typeof x==='string'?x:JSON.stringify(x)):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+(typeof x==='string'?x:JSON.stringify(x)):''); } };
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
async function size(P,a,b){ const lo=Math.min(a,b),hi=Math.max(a,b); await ev(P,'H',(lo,hi)=>{ document.querySelector('.tmSz[data-sz="'+lo+','+hi+'"]').click(); },lo,hi); await W(250); if(a>b){ await click(P,'H','tmFlip'); await W(250); } }
async function seatGuest(P,team){ // 도전자가 빈 자리를 눌러 이동
  const r=await ev(P,'G',(t)=>{ const teams=document.querySelectorAll('.lobTeam'); const b=[...teams[t].querySelectorAll('.tmSlot')].find(x=>/빈 자리/.test(x.innerText)); if(!b) return false; b.click(); return true; },team); await W(450); return r; }
(async()=>{
  for(let si=0;si<SIZES.length;si++){
    const [a,b]=SIZES[si], tag=a+'대'+b; const P=await pair();
    await ev(P,'H',()=>{ window.__cg.showModes(); }); await W(150); await click(P,'H','mVs'); await W(150); await click(P,'H','tmNew'); await W(400);
    await ev(P,'G',()=>{ window.__tm.showTmMenu(); document.getElementById('tmCode').value='TEAM3'; document.getElementById('tmGo').click(); }); await W(600);
    let joined=false; for(let i=0;i<30&&!joined;i++){ await W(200); joined=(await ev(P,'H',()=>window.__tm.TNET.slots.filter(s=>s.k==='g').length))===1; }
    ok(joined,tag+' 도전자 입장');
    if(si===0 && a===b){ /* 로비 이동/재배치 확인 (3대3 → 1대1 → 3대3) */ }
    // 3대3 로 맞춘 뒤 도전자를 상대 팀 맨 끝 자리로 → 인원을 줄이면 이동하는지
    if(a===1&&b===1){
      await size(P,3,3); await W(300);
      const mv=await seatGuest(P,1);
      const pos0=await ev(P,'G',()=>window.__tm.TNET.me);
      await size(P,1,1); await W(500);
      const st=await ev(P,'G',()=>({me:window.__tm.TNET.me,sz:window.__tm.TNET.sz,range:window.__tm.tmRange(1,window.__tm.TNET.sz),seats:document.querySelectorAll('.tmSlot').length,mine:document.querySelectorAll('.tmSlot.on').length}));
      ok(mv&&st.sz.join()==='1,1'&&st.me>=st.range[0]&&st.me<st.range[1]&&st.seats===2&&st.mine===1,'인원 3대3→1대1: 도전자가 자리에서 밀려나지 않고 상대 팀 자리로 이동',{pos0,st});
      const hs=await ev(P,'H',()=>({sz:window.__tm.TNET.sz,guests:window.__tm.TNET.slots.filter(s=>s.k==='g').length}));
      ok(hs.guests===1,'방장 쪽에도 도전자 1명 유지',hs);
    }
    await size(P,a,b); await W(300);
    // 도전자 자리: 짝수 번째는 팀1(작은쪽 or 상대), 홀수 번째는 팀0 에 빈자리 있으면 팀0
    let want=1; if(si%2===1&&a>1) want=0;
    let seated=await seatGuest(P,want); if(!seated){ const w2=1-want; if(await seatGuest(P,w2)){ want=w2; seated=true; } else want=1; /* 빈 자리가 없으면 이미 상대 팀 유일한 자리에 앉아 있음 */ }
    const gv=await ev(P,'G',()=>{ const N=window.__tm.TNET; return {me:N.me,sz:N.sz,seats:document.querySelectorAll('.tmSlot').length,range0:window.__tm.tmRange(0,N.sz),range1:window.__tm.tmRange(1,N.sz),ovS:document.getElementById('ov').scrollHeight,ovC:document.getElementById('ov').clientHeight,bb:document.querySelector('.lob').getBoundingClientRect().bottom}; });
    const gteam=gv.me>=gv.range1[0]?1:0;
    ok(gv.sz.join()===a+','+b&&gv.seats===a+b&&gteam===want,tag+' 도전자 로비: 인원·자리 표시, 도전자가 팀'+want+' 에 앉음',gv);
    ok(gv.bb<=390&&gv.ovS<=gv.ovC+1,tag+' 도전자 로비 390px 안',{bb:Math.round(gv.bb),ovS:gv.ovS,ovC:gv.ovC});
    // 봇 난이도: 방장이 어려움으로, 도전자 화면에 동기화·잠금
    if(si===0){
      const before=await ev(P,'G',()=>({on:(document.querySelector('.tmAi.on')||{}).dataset.ai,lock:[...document.querySelectorAll('.tmAi')].every(x=>x.classList.contains('lock'))}));
      ok(before.on==='normal'&&before.lock,'도전자 로비: 기본 보통 · 칩은 방장만 바꿈 (잠김)',before);
    }
    await ev(P,'H',()=>{ document.querySelector('.tmAi[data-ai="hard"]').click(); }); await W(400);
    const gAi=await ev(P,'G',()=>({on:(document.querySelector('.tmAi.on')||{}).dataset.ai,tnet:window.__tm.TNET.ai,lock:[...document.querySelectorAll('.tmAi')].every(x=>x.classList.contains('lock'))}));
    ok(gAi.on==='hard'&&gAi.tnet==='hard'&&gAi.lock,tag+' 도전자에게 방장의 어려움이 보임 (잠김)',gAi);
    await ev(P,'G',()=>{ const b=document.querySelector('.tmAi[data-ai="easy"]'); if(b) b.click(); }); await W(300);
    const still=await ev(P,'H',()=>window.__tm.TNET.ai);
    ok(still==='hard',tag+' 도전자가 쉬움을 눌러도 방장 설정은 그대로',still);
    // 발사 모드는 도전자가 조준/자동 장전으로
    await ev(P,'G',()=>{ document.querySelector('.tmFm[data-v="aim"]').click(); }); await W(150); await ev(P,'G',()=>{ document.querySelector('.tmRm[data-v="auto"]').click(); }); await W(300);
    const hostSees=await ev(P,'H',()=>{ const s=window.__tm.TNET.slots.find(s=>s.k==='g'); return [s.rm,s.fm]; });
    ok(hostSees.join()==='auto,aim',tag+' 도전자의 장전/발사 설정이 방장에게 전달됨',hostSees);
    if(a===1&&b===3||a===2&&b===3||a===3&&b===3){ await P.H.pg.screenshot({path:SH+'/net_lobby_host_'+tag.replace('대','v')+'.png'}); await P.G.pg.screenshot({path:SH+'/net_lobby_guest_'+tag.replace('대','v')+'.png'}); }
    await click(P,'G','tmReady'); await W(500);
    await click(P,'H','tmStart');
    let st=false; for(let i=0;i<40&&!st;i++){ await W(150); st=(await Promise.all(['H','G'].map(id=>ev(P,id,()=>window.__tm.SC==='tm'&&!!window.__tm.TM)))).every(x=>x); }
    ok(st,tag+' 양쪽 경기 시작');
    if(!st){ await P.stop(); continue; }
    const info=await Promise.all(['H','G'].map(id=>ev(P,id,()=>{ const X=window.__tm, T=X.TM; return {my:T.my,sz:T.sz,n:T.F.length,team:T.F[T.my].team,ctl:T.F[T.my].ctl,hp:T.F.map(f=>f.hpMax).join(','),map:X.AR.tmid,bal:T.bal,hum:T.F.filter(f=>f.human).length,ch:T.F.map(f=>f.ch||'').join(','),ai:T.ai,hostRv:X.tmRv(T.F[T.my]).id,botRv:[...new Set(T.F.filter(f=>!f.human).map(f=>X.tmRv(f).id))]}; })));
    ok(info[0].n===a+b&&info[1].n===a+b&&info[0].sz.join()===info[1].sz.join(),tag+' 양쪽 선수 수 '+(a+b),{h:info[0].n,g:info[1].n});
    ok(info[0].hp===info[1].hp&&info[0].map===info[1].map&&info[0].ch===info[1].ch,tag+' 체력(보너스 포함)·맵·캐릭터 두 화면 일치',{map:info[0].map,hp:info[0].hp});
    ok(info[0].hum===2&&info[1].team===gteam&&info[1].ctl.fm==='aim'&&info[1].ctl.rl==='auto',tag+' 도전자 조작모드가 도전자 캐릭터에 적용 (조준/자동장전)',{guestCtl:info[1].ctl,team:info[1].team});
    ok(info[0].ai==='hard'&&info[1].ai==='hard'&&info[0].hostRv==='normal'&&(info[0].botRv.length===0||info[0].botRv.join()==='hard'),tag+' 양쪽 경기 난이도 어려움 · 사람은 보통 · 봇은 어려움',{h:info[0].ai,g:info[1].ai,hostRv:info[0].hostRv,botRv:info[0].botRv});
    const hostView=await ev(P,'H',()=>{ const T=window.__tm.TM; const g=T.F.find(f=>f.human&&f.slot!==T.my); return g?g.ctl:null; });
    ok(hostView&&hostView.fm==='aim'&&hostView.rl==='auto',tag+' 방장 쪽 도전자 캐릭터에도 같은 모드',hostView);
    let shot=false, endAll=null; const t0=Date.now();
    while(Date.now()-t0<170000){ await W(300);
      const h=await ev(P,'H',()=>{ const T=window.__tm.TM; return T?{ph:T.phase,t:T.t,rd:T.round}:null; }); if(!h) break;
      if(!shot&&h.ph==='fight'&&h.t>6&&(a===1&&b===3||a===2&&b===3||a===3&&b===3)){ shot=true; await ev(P,'H',()=>{ window.__freeze=true; window.__tm.tdraw(); }); await ev(P,'G',()=>{ window.__freeze=true; window.__tm.tdraw(); }); await W(100); await P.H.pg.screenshot({path:SH+'/net_match_host_'+tag.replace('대','v')+'.png'}); await P.G.pg.screenshot({path:SH+'/net_match_guest_'+tag.replace('대','v')+'.png'}); await ev(P,'H',()=>{ window.__freeze=false; }); await ev(P,'G',()=>{ window.__freeze=false; }); }
      const all=await Promise.all(['H','G'].map(id=>ev(P,id,()=>{ const T=window.__tm.TM; return T&&T.phase==='mend'&&T.res?JSON.stringify(T.res):null; }))); if(all.every(x=>x)){ endAll=all; break; } }
    ok(!!endAll&&endAll[0]===endAll[1],tag+' 경기 끝 · 두 화면 결과 일치',endAll?JSON.parse(endAll[0]).sc:'끝나지 않음');
    const hb=await ev(P,'G',()=>window.__tm.TM?window.__tm.TM.hashBad:-1); ok(hb===0,tag+' 맵 해시 불일치 0',hb);
    const errN=P.H.errs.length+P.G.errs.length; ok(errN===0,tag+' 콘솔 오류 없음',[].concat(P.H.errs,P.G.errs).slice(0,3));
    await P.stop();
  }
  console.log('\n결과',pass+'/'+(pass+fail),fail?'FAIL':'ALL PASS'); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(2); });
