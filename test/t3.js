// v10 3대3 친구 대전 테스트: 방장 1 + 도전자 N (헤드리스 크롬 여러 개, 노드 브리지로 메시지 중계)
// 사용: node t3.js full|duo '{"delay":40,"jitter":30,"limit":40,"map":"big3","shots":"../shots/t3"}'
//   full: 방장 + 도전자 5 (빈 자리 없음)   duo: 방장 + 도전자 1 + AI 봇 4 (+ 끊김 → 15초 뒤 AI 대체 확인)
const puppeteer=require('puppeteer-core'); const fs=require('fs');
const mode=process.argv[2]||'full';
const O=Object.assign({delay:40,jitter:30,limit:40,map:'big3',shots:'',maxSec:300,drop:mode==='duo',label:mode},JSON.parse(process.argv[3]||'{}'));
const NG=mode==='full'?5:1;
const W=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='file:///workspace/healngun-western-demo/v12/index.html';
const CTL=[['manual','hold'],['auto','aim'],['manual','auto'],['auto','hold'],['manual','aim'],['auto','auto']];
const GUN=['revolver','shotgun','rifle','lever','dual','revolver'];
const P={}; const blocked=new Set(); let relayed=0, dropped=0;
const Q={};
async function open(id,dpr){
  const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
  const pg=await br.newPage(); await pg.setViewport({width:844,height:390,deviceScaleFactor:dpr,isMobile:true,hasTouch:true});
  const errs=[]; pg.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); }); pg.on('pageerror',e=>errs.push('pageerror '+e.message));
  await pg.exposeFunction('__tmBridgeSend',(to,s)=>relay(id,to,s));
  await pg.evaluateOnNewDocument((id,lim)=>{ window.__bridge3=true; window.__tmBridgeId=id; window.__tmSid='sid-'+id; window.__tmBot=true; window.__tmLimit=lim; try{ localStorage.clear(); sessionStorage.clear(); }catch(e){} },id,O.limit);
  Q[id]={last:0,items:[]};
  return P[id]={id,br,pg,errs};
}
function relay(from,to,s){
  if(blocked.has(from)||blocked.has(to)){ dropped++; return; }
  relayed++; const now=Date.now(), d=O.delay+Math.random()*O.jitter, q=Q[to]; if(!q) return;
  const at=Math.max(q.last+0.01,now+d); q.last=at; q.items.push({at,from,s});
}
setInterval(()=>{ const now=Date.now();
  for(const id in Q){ const q=Q[id]; if(!q.items.length) continue; let n=0; while(n<q.items.length&&q.items[n].at<=now) n++; if(!n) continue;
    const batch=q.items.splice(0,n).filter(it=>!(blocked.has(it.from)||blocked.has(id))).map(it=>[it.from,it.s]); if(!batch.length) continue;
    P[id].pg.evaluate(b=>{ for(const [f,s] of b) window.__tmBridgeRecv(f,s); },batch).catch(()=>{}); } },6);
const ev=(id,fn,...a)=>P[id].pg.evaluate(fn,...a);
const pct=(a,p)=>{ if(!a.length) return 0; const s=a.slice().sort((x,y)=>x-y); return s[Math.min(s.length-1,Math.floor(s.length*p))]; };
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
(async()=>{
  const ids=['H'].concat(Array.from({length:NG},(_,i)=>'G'+(i+1)));
  for(const id of ids) await open(id,(id==='H'||id==='G1')?2:1);
  for(const id of ids){ await P[id].pg.goto(BASE); }
  await W(1000);
  if(O.shots) fs.mkdirSync(O.shots,{recursive:true});
  const shot=async(id,n)=>{ if(O.shots){ await P[id].pg.screenshot({path:O.shots+'/'+n+'.png'}); console.log('shot',n); } };
  // 조작 모드 · 총 (방장 포함 각자 다르게)
  for(let i=0;i<ids.length;i++) await ev(ids[i],(c,g)=>{ const C=window.__cg; C.setRlMode(c[0]); C.setFireMode(c[1]); C.save.vs.sel=Object.assign(C.save.vs.sel||{},{gun:g}); },CTL[i],GUN[i]);
  await ev('H',()=>{ window.__cg.showModes(); }); await W(300); await shot('H','00_modes');
  await ev('H',()=>{ document.getElementById('mTeam').click(); }); await W(300);
  await ev('H',(m)=>{ document.getElementById('tmNew').click(); },O.map);
  await W(300); await ev('H',m=>{ const b=document.querySelector('[data-m="'+m+'"]'); if(b) b.click(); },O.map);
  for(const id of ids.slice(1)){ await ev(id,()=>{ window.__tm.showTmMenu(); document.getElementById('tmCode').value='TEAM3'; document.getElementById('tmGo').click(); }); await W(350); }
  let ok=false; for(let i=0;i<40&&!ok;i++){ await W(250); ok=(await ev('H',()=>window.__tm.TNET.slots.filter(s=>s.k==='g').length))===NG; }
  if(!ok){ console.log('FAIL join', await ev('H',()=>JSON.stringify(window.__tm.TNET.slots))); process.exit(1); }
  for(const id of ids.slice(1)){ await ev(id,()=>document.getElementById('tmReady').click()); await W(150); }
  await W(800);
  const slots=await ev('H',()=>window.__tm.TNET.slots.map(s=>s.k+':'+(s.name||'')+':'+(s.ready?1:0)+':'+(s.rm||'')+'/'+(s.fm||'')));
  console.log('slots',slots.join(' | '));
  await shot('H','01_lobby_host'); await shot('G1','02_lobby_guest');
  const allReady=await ev('H',()=>{ const b=document.getElementById('tmStart'); return !!b; });
  if(O.era) await ev('H',e=>{ window.__ufoR=1; window.__ufoAt=4; window.__supEra=e; window.__supStat={}; window.__eraStat={}; },O.era);
  await ev('H',()=>document.getElementById('tmStart').click());
  let st=false; for(let i=0;i<40&&!st;i++){ await W(150); st=(await Promise.all(ids.map(id=>ev(id,()=>window.__tm.SC==='tm'&&!!window.__tm.TM)))).every(x=>x); }
  if(!st){ console.log('FAIL start'); process.exit(1); }
  const tm=Date.now(); console.log('match start (all '+ids.length+' peers in game)');
  const SUP={hostEra:null,guestEra:{},hostCr:0,guestCr:{},match:0,mism:0,rockMism:0,rockMatch:0,loot0:null,drops:0,guestDrops:0,gama:0,sp:{}};
  if(O.era){
    const ids2=O.weps||['whip','lasso','bow','spear','saber','bomb','rocket','nade','shock','flash','mark','match','carbine','coach','singi','shoe','lmg','fold','pistol','bolt','smg','buffalo','derri','silence']; let k=0;
    const eq=setInterval(()=>{ ev('H',(L)=>{ const T=window.__tm.TM; if(T&&T.phase==='fight'){ T.F.forEach((f,i)=>{ if(f.alive&&(!f.sp||Math.random()<0.4)) window.__cg.equipSp(f,L[i%L.length]); }); } },ids2.slice(k%ids2.length).concat(ids2)).catch(()=>{}); k+=3; },2500); setTimeout(()=>clearInterval(eq),O.maxSec*1000); }
  SUP.loot0=await ev('H',()=>window.__tm.AR.rocks.filter(k=>k.loot).length);
  const supIv=setInterval(async()=>{ try{ const h=await ev('H',()=>{ const A=window.__tm.AR, B=window.__tm.B; return {era:B&&B.sup&&B.sup.era,cr:A.rocks.filter(k=>k.sup).map(k=>[Math.round(k.x),Math.round(k.y)]),ga:A.rocks.filter(k=>k.gama).length,rk:A.rocks.map(k=>k.nid).sort((a,b)=>a-b).join(','),dr:(A.drops||[]).length,sp:window.__tm.TM.F.map(f=>f.sp?f.sp.id:0).join(',')}; });
    SUP.hostCr=Math.max(SUP.hostCr,h.cr.length); if(h.era) SUP.hostEra=h.era; SUP.gama=Math.max(SUP.gama,h.ga); SUP.drops=Math.max(SUP.drops,h.dr);
    for(const id of ids.slice(1)){ if(blocked.has(id)) continue; const g=await ev(id,()=>{ const A=window.__tm.AR, B=window.__tm.B; if(!A) return null; return {era:B&&B.sup&&B.sup.era,cr:A.rocks.filter(k=>k.sup).map(k=>[Math.round(k.x),Math.round(k.y)]),rk:A.rocks.map(k=>k.nid).sort((a,b)=>a-b).join(','),dr:(A.drops||[]).length,sp:window.__tm.TM.F.map(f=>f.sp?f.sp.id:0).join(',')}; }); if(!g) continue;
      if(g.era) SUP.guestEra[id]=g.era; SUP.guestCr[id]=Math.max(SUP.guestCr[id]||0,g.cr.length); SUP.guestDrops=Math.max(SUP.guestDrops,g.dr);
      if(h.cr.length&&g.cr.length===h.cr.length){ if(h.cr.every(c=>g.cr.some(d=>Math.hypot(c[0]-d[0],c[1]-d[1])<2))) SUP.match++; else SUP.mism++; }
      if(g.rk===h.rk) SUP.rockMatch++; else SUP.rockMism++; } }catch(e){} },500);
  const mySlot={}; for(const id of ids) mySlot[id]=await ev(id,()=>window.__tm.TM.my);
  const S={own:[],other:[],hp:[],samples:0}; let shotsDone=false, drop={state:0}, endAll=false;
  while(Date.now()-tm<O.maxSec*1000){
    await W(250);
    const h=await ev('H',()=>{ const T=window.__tm.TM; if(!T) return null; return {ph:T.phase,t:T.t,rd:T.round,F:T.F.map(f=>({x:f.x,y:f.y,hp:f.hp,al:f.alive,bot:f.botCtl})),res:T.res&&T.phase==='mend'?T.res:null,log:T.log}; });
    if(!h) break;
    // 도전자 화면과 방장 비교
    if(h.ph==='fight'){ for(const id of ids.slice(1)){ if(blocked.has(id)) continue; const g=await ev(id,()=>{ const T=window.__tm.TM; if(!T||T.phase!=='fight') return null; return T.F.map(f=>({x:f.x,y:f.y,v:f.vis!==false,al:f.alive,hp:f.hp})); }); if(!g) continue; S.samples++;
      g.forEach((f,i)=>{ const hf=h.F[i]; if(!f.al||!hf.al||!f.v) return; const e=Math.hypot(f.x-hf.x,f.y-hf.y); if(i===mySlot[id]) S.own.push(e); else S.other.push(e); }); } }
    if(!shotsDone&&h.ph==='fight'&&h.rd===1&&h.t>7){ shotsDone=true; await ev('H',()=>{ window.__freeze=true; window.__tm.tdraw(); }); await ev('G1',()=>{ window.__freeze=true; window.__tm.tdraw(); }); await shot('H','03_match_host'); await shot('G1','04_match_guest'); await ev('H',()=>{ window.__freeze=false; }); await ev('G1',()=>{ window.__freeze=false; }); }
    // 끊김 테스트 (duo): 1라운드 3초 뒤 G1 을 18초 동안 끊음
    if(O.drop){
      if(drop.state===0&&h.ph==='fight'&&h.t>3){ drop={state:1,at:Date.now(),slot:mySlot.G1}; blocked.add('G1'); console.log('-- G1 연결 끊김 흉내 시작 (slot '+drop.slot+')'); }
      if(drop.state===1){ const b=h.F[drop.slot].bot; if(b&&!drop.botAt){ drop.botAt=Date.now(); console.log('-- 방장: slot '+drop.slot+' AI 대체 (끊긴 뒤 '+((drop.botAt-drop.at)/1000).toFixed(1)+'초)'); }
        if(Date.now()-drop.at>18500){ blocked.delete('G1'); drop.state=2; drop.back=Date.now(); console.log('-- G1 연결 복구'); } }
      if(drop.state===2&&!drop.guestSaw){ const gs=await ev('G1',()=>{ const T=window.__tm.TM; return T?{bot:T.F[T.my].botCtl,lost:window.__tm.TNET.lost}:null; }); if(gs&&gs.bot){ drop.guestSaw=true; console.log('-- G1 화면: AI가 대신 플레이 중 표시 확인'); } }
    }
    if(h.res){ const all=await Promise.all(ids.map(id=>ev(id,()=>{ const T=window.__tm.TM; return T&&T.phase==='mend'&&T.res?JSON.stringify(T.res):null; }))); if(all.every(x=>x)){ endAll=all; break; } }
  }
  const dur=(Date.now()-tm)/1000;
  await W(1400); await shot('H','05_result_host'); await shot('G1','06_result_guest');
  // 결과 / 통계
  const hostSt=await ev('H',()=>{ const N=window.__tm.TNET, T=window.__tm.TM; const per=[...N.guests.values()].map(r=>({slot:r.slot,tx:r.tx})); const fr=T?T.perf.frame:[]; return {tx:N.stats.tx,rx:N.stats.rx,txN:N.stats.txN,t0:N.stats.t0,per,fr,snap:T?T.snapSz:[],naive:T?T.naiveSz:[],log:T?T.log:[],res:T?T.res:null}; });
  const gst=[]; for(const id of ids.slice(1)) gst.push(await ev(id,()=>{ const N=window.__tm.TNET, T=window.__tm.TM; return {tx:N.stats.tx,rx:N.stats.rx,hashBad:T?T.hashBad:-1,err:T?T.G.err:[],ping:N.ping}; }));
  const errs={}; let errN=0; for(const id of ids){ errs[id]=P[id].errs.slice(0,5); errN+=P[id].errs.length; }
  const same=endAll&&endAll.every(x=>x===endAll[0]);
  const fr=hostSt.fr, gErr=[].concat(...gst.map(g=>g.err));
  const out={mode,opts:O,peers:ids.length,durSec:+dur.toFixed(1),result:endAll?JSON.parse(endAll[0]):null,resultsMatch:!!same,
    hostUpKBs:+(hostSt.tx/dur/1024).toFixed(2),hostDownKBs:+(hostSt.rx/dur/1024).toFixed(2),perGuestUpKBs:hostSt.per.map(p=>({slot:p.slot,KBs:+(p.tx/dur/1024).toFixed(2)})),
    guestUpKBs:gst.map(g=>+(g.tx/dur/1024).toFixed(2)),snapAvgB:Math.round(avg(hostSt.snap)),snapP95B:pct(hostSt.snap,0.95),naiveAvgB:Math.round(avg(hostSt.naive)),
    hostFrameMs:{n:fr.length,avg:+avg(fr).toFixed(3),p50:+pct(fr,0.5).toFixed(3),p95:+pct(fr,0.95).toFixed(3),p99:+pct(fr,0.99).toFixed(3),max:+Math.max(0,...fr).toFixed(2)},
    ownPredErrPx:{n:gErr.length,p50:+pct(gErr,0.5).toFixed(1),p95:+pct(gErr,0.95).toFixed(1)},
    viewVsHostPx:{own:{n:S.own.length,p50:+pct(S.own,0.5).toFixed(1),p95:+pct(S.own,0.95).toFixed(1)},others:{n:S.other.length,p50:+pct(S.other,0.5).toFixed(1),p95:+pct(S.other,0.95).toFixed(1)}},
    hashBad:gst.map(g=>g.hashBad),relayed,dropped,drop:O.drop?{botAfterSec:drop.botAt?+((drop.botAt-drop.at)/1000).toFixed(1):null,guestSawAI:!!drop.guestSaw,log:hostSt.log.filter(l=>l.ev)}:null,
    roundLog:hostSt.log.filter(l=>l.win!=null),consoleErrors:errN,errs};
  clearInterval(supIv); out.sup=SUP; out.sup.fired=await ev('H',()=>window.__eraStat||{}); out.sup.stat=await ev('H',()=>window.__supStat||{});
  console.log(JSON.stringify(out,null,1));
  fs.writeFileSync(__dirname+'/out_t3_'+O.label+'.json',JSON.stringify(out,null,1));
  const pass=same&&errN===0&&out.hashBad.every(x=>x===0)&&(!O.drop||(out.drop.botAfterSec!=null&&out.drop.botAfterSec>=14&&out.drop.botAfterSec<=17.5));
  console.log(pass?'T3_PASS':'T3_FAIL');
  for(const id of ids) await P[id].br.close();
  process.exit(pass?0:1);
})().catch(e=>{ console.error(e); process.exit(2); });
