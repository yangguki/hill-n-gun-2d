// v12 캐릭터 테스트: 로스터 11명 · 선택 화면 · 저장 · 대결 적용 · 친구 대전 1:1 동기화 · 3대3 동기화(봇 랜덤) · 스크린샷 → shots/chars/
const puppeteer=require('puppeteer-core'); const fs=require('fs');
const BASE='file:///workspace/healngun-western-demo/v16/index.html';
const OUT='/workspace/healngun-western-demo/v16/shots/chars/'; fs.mkdirSync(OUT,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0, fail=0; const ok=(n,c,d)=>{ if(c) pass++; else fail++; console.log((c?'PASS ':'FAIL ')+n+(d!==undefined?' · '+JSON.stringify(d):'')); };
const ARGS=['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'];
async function open(pre){ const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:ARGS});
  const pg=await br.newPage(); await pg.setViewport({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errs=[]; pg.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); }); pg.on('pageerror',e=>errs.push('pageerror '+e.message));
  if(pre) await pg.evaluateOnNewDocument(pre.fn,pre.arg);
  return {br,pg,errs}; }
const IDS=['hero','jwi','sam','ruby','hat','gugu','dutum','narae','mul','hosun','chorong'];
(async()=>{
  /* ---------- A: 한 페이지 ---------- */
  const A=await open({fn:()=>{ if(!sessionStorage.getItem('v12once')){ try{ localStorage.clear(); }catch(e){} sessionStorage.setItem('v12once','1'); } }});
  await A.pg.goto(BASE); await W(900);
  const ro=await A.pg.evaluate(()=>{ const C=window.__ch; return {ids:C.CH_IDS,def:C.myCh(),names:C.CH_LIST.map(c=>c.short)}; });
  ok('로스터 11명 (판초 + 10명)',ro.ids.length===11&&JSON.stringify(ro.ids)===JSON.stringify(['hero','jwi','sam','ruby','hat','gugu','dutum','narae','mul','hosun','chorong']),ro.names);
  ok('처음엔 기본 판초 카우보이',ro.def==='hero',ro.def);
  const bad=await A.pg.evaluate(()=>{ const C=window.__ch, bad=[]; for(const c of C.CH_LIST){ const txt=JSON.stringify(c); if(new RegExp('\\uCE74\\uBC1C|\\uC624\\uBC1C').test(txt)) bad.push(c.id); } return bad; });
  ok('금지 이름 없음 (로스터 문자열 검사)',bad.length===0,bad);
  // 그리기: 11명 모두 오류 없이, 서로 다른 그림
  const dr=await A.pg.evaluate(()=>{ const C=window.__ch; const out={}; for(const id of C.CH_IDS){ const u=C.chImg(id); out[id]=u.length+':'+u.slice(-40); } return out; });
  ok('초상 11장 모두 그려지고 서로 다름',new Set(Object.values(dr)).size===11,Object.keys(dr));
  // 능력치 치우침 범위
  const md=await A.pg.evaluate(()=>{ const C=window.__ch, r={}; for(const id of C.CH_IDS){ const f={hp:120,hpMax:120,spd:150,rollMax:0.28,rollCdMax:1.6,dynMax:8}; C.chApply(f,id); r[id]={hp:f.hpMax,spd:+f.spd.toFixed(1),roll:f.rollMax,rc:f.rollCdMax,dyn:+f.dynMax.toFixed(2),rlW:f.rlW,ch:f.ch}; } return r; });
  ok('특기 수치: 체력 102~138, 속도 138~162 (±15% 이내)',Object.values(md).every(m=>m.hp>=102&&m.hp<=138&&m.spd>=138&&m.spd<=162),md);
  ok('판초는 v11 수치 그대로',md.hero.hp===120&&md.hero.spd===150&&md.hero.roll===0.28&&md.hero.rlW===0);
  ok('구구 급강하(긴 구르기) · 루비/까치 넓은 PERFECT 창',md.gugu.roll>0.28&&md.ruby.rlW>0&&md.chorong.rlW>md.ruby.rlW,{gugu:md.gugu.roll,ruby:md.ruby.rlW,chorong:md.chorong.rlW});
  // 메뉴 → 캐릭터 고르기 화면
  await A.pg.evaluate(()=>window.__cg.showModes()); await W(300);
  ok('모드 메뉴에 캐릭터 버튼',await A.pg.evaluate(()=>!!document.getElementById('mChar')));
  await A.pg.screenshot({path:OUT+'00_modes_menu.png'});
  await A.pg.evaluate(()=>document.getElementById('mChar').click()); await W(400);
  const cards=await A.pg.evaluate(()=>document.querySelectorAll('[data-ch]').length);
  ok('선택 화면 카드 11장',cards===11,cards);
  await A.pg.evaluate(()=>document.querySelector('[data-ch="ruby"]').click()); await W(300);
  await A.pg.screenshot({path:OUT+'01_select_ruby.png'});
  await A.pg.evaluate(()=>document.querySelector('[data-ch="hosun"]').click()); await W(300);
  await A.pg.screenshot({path:OUT+'02_select_hosun.png'});
  const saved=await A.pg.evaluate(()=>JSON.parse(localStorage.getItem('hillNGunWestern.v3')).ch);
  ok('고른 캐릭터가 localStorage 에 저장',saved==='hosun',saved);
  await A.pg.reload(); await W(900);
  { const v=await A.pg.evaluate(()=>[window.__ch.myCh(),JSON.parse(localStorage.getItem('hillNGunWestern.v3')).ch]); ok('새로고침 뒤에도 유지',v[0]==='hosun',v); }
  // 대결 선택 화면 → 시작
  await A.pg.evaluate(()=>window.__cg.showVsSelect()); await W(400);
  ok('대결 화면에 캐릭터 줄 11개',await A.pg.evaluate(()=>document.querySelectorAll('[data-vc]').length)===11);
  await A.pg.evaluate(()=>document.querySelector('[data-vc="gugu"]').click()); await W(300);
  await A.pg.screenshot({path:OUT+'03_duel_select.png'});
  ok('대결 화면에서 바꿔도 저장',await A.pg.evaluate(()=>window.__ch.myCh())==='gugu');
  await A.pg.evaluate(()=>document.getElementById('vsGo').click()); await W(600);
  const vs=await A.pg.evaluate(()=>{ const V=window.__cg.VS; return {p:V.p.ch,a:V.a.ch,roll:V.p.rollMax,hp:V.p.hpMax,ahp:V.a.hpMax}; });
  ok('대결 시작: 내 캐릭터 구구 · 특기 적용, 라이벌은 쥐돌이 몸',vs.p==='gugu'&&vs.roll===0.36&&vs.a==='jwi',vs);
  // 각 캐릭터 경기 화면 (라이벌 4명도 각자 몸)
  for(let i=0;i<IDS.length;i++){ const id=IDS[i];
    await A.pg.evaluate((id,ri)=>{ window.__noAILoot=true; const C=window.__cg; window.__ch.setMyCh(id); C.save.vs.unlock=4; C.vsStart(ri,3,window.__ch.chById(id).gun,'none','arena'); },id,i%4);
    await W(2600);
    await A.pg.evaluate(()=>{ const V=window.__cg.VS; V.a.x=V.p.x+150; V.a.y=V.p.y-10; V.p.aim=Math.atan2(V.a.y-V.p.y,V.a.x-V.p.x); }); await W(900);
    await A.pg.screenshot({path:OUT+'1_match_'+String(i).padStart(2,'0')+'_'+id+'.png'});
    const cl=await A.pg.evaluate(()=>{ const C=window.__cg, V=C.VS, r=document.getElementById('c').getBoundingClientRect(), sx=r.width/C.W; const cx=r.left+(V.p.x-C.CAM.x+75)*sx, cy=r.top+(V.p.y-C.CAM.y-14)*sx; return {x:Math.max(0,cx-150),y:Math.max(0,cy-80),width:300,height:150}; });
    await A.pg.screenshot({path:OUT+'2_closeup_'+String(i).padStart(2,'0')+'_'+id+'.png',clip:cl});
  }
  const chk=await A.pg.evaluate(()=>window.__cg.VS.p.ch); ok('경기 11번 돌림 (마지막 까치)',chk==='chorong',chk);
  // 캠페인: 겉모습만 (수치 그대로)
  await A.pg.evaluate(()=>{ window.__ch.setMyCh('sam'); window.__cg.startRun&&window.__cg.startRun(); }); await W(1500);
  const camp=await A.pg.evaluate(()=>{ const B=window.__cg.B; return B&&B.hero?{hp:B.hero.hpMax||B.hero.maxHp||null,ch:B.hero.ch||null}:null; });
  await A.pg.screenshot({path:OUT+'30_campaign_sam.png'});
  ok('캠페인에서도 오류 없음(겉모습만)',A.errs.length===0,camp);
  ok('A 콘솔 오류 없음',A.errs.length===0,A.errs.slice(0,5));
  await A.br.close();

  /* ---------- B: 친구 대전 1:1 (노드 중계) ---------- */
  const pre1=(ch)=>({fn:(ch)=>{ window.__bridge=true; window.__bridgeCode='TEST7'; window.__netBot=true; window.__netLimit=12; try{ const K='hillNGunWestern.v3'; const s=JSON.parse(localStorage.getItem(K)||'{}'); localStorage.setItem(K,JSON.stringify(Object.assign({bank:100},s,{ch}))); }catch(e){} },arg:ch});
  const H=await open(pre1('dutum')), G=await open(pre1('narae'));
  const relay=(to)=>async s=>{ setTimeout(()=>to.pg.evaluate(x=>{ window.__netBridgeRecv&&window.__netBridgeRecv(x); },s).catch(()=>{}),40+Math.random()*30); };
  await H.pg.exposeFunction('__netBridgeSend',relay(G)); await G.pg.exposeFunction('__netBridgeSend',relay(H));
  await H.pg.goto(BASE); await G.pg.goto(BASE); await W(900);
  await H.pg.evaluate(()=>window.__net.showNetMenu()); await H.pg.evaluate(()=>document.getElementById('netNew').click());
  let code=null; for(let i=0;i<60&&!code;i++){ await W(200); code=await H.pg.evaluate(()=>window.__net.NET.st==='waiting'?window.__net.NET.code:null); }
  await G.pg.evaluate(()=>window.__net.showNetMenu()); await G.pg.type('#netCode',code||'TEST7'); await G.pg.evaluate(()=>document.getElementById('netGo').click());
  let lob=false; for(let i=0;i<60&&!lob;i++){ await W(200); lob=await G.pg.evaluate(()=>window.__net.NET.st==='lobby')&&await H.pg.evaluate(()=>window.__net.NET.st==='lobby'); }
  ok('1:1 로비 연결',lob); await W(600);
  const l1=await H.pg.evaluate(()=>({op:window.__net.NET.op.ch,chips:document.querySelectorAll('[data-nc]').length,txt:(document.getElementById('netOpCh')||{}).textContent}));
  const l1g=await G.pg.evaluate(()=>({op:window.__net.NET.op.ch,txt:(document.getElementById('netOpCh')||{}).textContent}));
  ok('1:1 로비: 서로의 캐릭터가 보임 (방장←나래, 도전자←두툼)',l1.op==='narae'&&l1g.op==='dutum'&&l1.chips===11&&l1.txt==='나래'&&l1g.txt==='두툼',{l1,l1g});
  await G.pg.evaluate(()=>document.querySelector('[data-nc="mul"]').click()); await W(700);
  const l2=await H.pg.evaluate(()=>({op:window.__net.NET.op.ch,txt:(document.getElementById('netOpCh')||{}).textContent}));
  ok('1:1 로비: 도전자가 바꾸면 방장 화면에 바로 반영 (물결)',l2.op==='mul'&&l2.txt==='물결',l2);
  await H.pg.screenshot({path:OUT+'40_net_lobby_host.png'}); await G.pg.screenshot({path:OUT+'41_net_lobby_guest.png'});
  await H.pg.evaluate(()=>document.getElementById('netReady').click()); await W(300); await G.pg.evaluate(()=>document.getElementById('netReady').click());
  let st=false; for(let i=0;i<40&&!st;i++){ await W(200); st=await G.pg.evaluate(()=>window.__net.SC==='vs'&&window.__net.VS&&window.__net.VS.phase!=='wait'); }
  await W(3500);
  const mh=await H.pg.evaluate(()=>{ const V=window.__net.VS; return {p:V.p.ch,a:V.a.ch,php:V.p.hpMax,ahp:V.a.hpMax,adyn:V.a.dynR}; });
  const mg=await G.pg.evaluate(()=>{ const V=window.__net.VS; return {p:V.p.ch,a:V.a.ch,php:V.p.hpMax,ahp:V.a.hpMax,pdyn:V.p.dynR}; });
  ok('1:1 경기: 방장 두툼 vs 도전자 물결 — 양쪽 화면 같음',mh.p==='dutum'&&mh.a==='mul'&&mg.p==='mul'&&mg.a==='dutum'&&mh.php===mg.ahp&&mh.ahp===mg.php&&mh.adyn===mg.pdyn,{mh,mg});
  await H.pg.screenshot({path:OUT+'42_net_match_host.png'}); await G.pg.screenshot({path:OUT+'43_net_match_guest.png'});
  ok('1:1 콘솔 오류 없음',H.errs.length+G.errs.length===0,H.errs.concat(G.errs).slice(0,5));
  await H.br.close(); await G.br.close();

  /* ---------- C: 3대3 (방장 + 도전자 2 + AI 봇 3) ---------- */
  const P={}; const Q={};
  const pre3=(id,ch)=>({fn:(a)=>{ window.__bridge3=true; window.__tmBridgeId=a.id; window.__tmSid='sid-'+a.id; window.__tmBot=true; window.__tmLimit=30; try{ localStorage.clear(); sessionStorage.clear(); localStorage.setItem('hillNGunWestern.v3',JSON.stringify({bank:100,ch:a.ch})); }catch(e){} },arg:{id,ch}});
  const T3={H:'ruby',G1:'hat',G2:'chorong'};
  for(const id of Object.keys(T3)){ P[id]=await open(pre3(id,T3[id])); Q[id]=[]; await P[id].pg.exposeFunction('__tmBridgeSend',(to,s)=>{ setTimeout(()=>{ if(P[to]) P[to].pg.evaluate((f,x)=>window.__tmBridgeRecv(f,x),id,s).catch(()=>{}); },35+Math.random()*25); }); }
  for(const id of Object.keys(P)) await P[id].pg.goto(BASE); await W(900);
  const ev=(id,fn,...a)=>P[id].pg.evaluate(fn,...a);
  await ev('H',()=>{ window.__cg.showModes(); document.getElementById('mVs').click(); }); await W(300); await ev('H',()=>document.getElementById('tmNew').click()); await W(300);
  for(const id of ['G1','G2']){ await ev(id,()=>{ window.__tm.showTmMenu(); document.getElementById('tmCode').value='TEAM3'; document.getElementById('tmGo').click(); }); await W(400); }
  let j=false; for(let i=0;i<40&&!j;i++){ await W(250); j=(await ev('H',()=>window.__tm.TNET.slots.filter(s=>s.k==='g').length))===2; }
  ok('3대3 로비: 친구 2명 참가',j);
  // G2 를 상대 팀으로 옮기고, G1 은 로비에서 캐릭터 바꾸기
  await ev('G2',()=>{ const b=document.querySelector('.tmSlot[data-i="3"]'); b&&b.click(); }); await W(500);
  await ev('G1',()=>document.querySelector('[data-tc="gugu"]').click()); await W(600);
  const lh=await ev('H',()=>window.__tm.TNET.slots.map(s=>s.k==='e'?'-':s.ch));
  const lg=await ev('G2',()=>window.__tm.TNET.slots.map(s=>s.k==='e'?'-':s.c));
  ok('3대3 로비: 캐릭터가 방장·도전자 모두에 동기화 (G1 → 구구)',lh.filter(x=>x!=='-').sort().join()==='chorong,gugu,ruby'&&JSON.stringify(lh)===JSON.stringify(lg),{lh,lg});
  ok('3대3 로비: 캐릭터 줄 11개',(await ev('G1',()=>document.querySelectorAll('[data-tc]').length))===11);
  await P.H.pg.screenshot({path:OUT+'50_t3_lobby_host.png'}); await P.G1.pg.screenshot({path:OUT+'51_t3_lobby_guest.png'});
  for(const id of ['G1','G2']){ await ev(id,()=>document.getElementById('tmReady').click()); await W(200); }
  await W(600); await ev('H',()=>document.getElementById('tmStart').click());
  let s3=false; for(let i=0;i<40&&!s3;i++){ await W(200); s3=(await Promise.all(['H','G1','G2'].map(id=>ev(id,()=>window.__tm.SC==='tm'&&!!window.__tm.TM)))).every(x=>x); }
  ok('3대3 경기 시작',s3); await W(3000);
  const rH=await ev('H',()=>window.__tm.TM.F.map(f=>f.ch+':'+(f.human?'h':'b')+':'+f.hpMax));
  const rG1=await ev('G1',()=>window.__tm.TM.F.map(f=>f.ch+':'+(f.human?'h':'b')+':'+f.hpMax));
  const rG2=await ev('G2',()=>window.__tm.TM.F.map(f=>f.ch+':'+(f.human?'h':'b')+':'+f.hpMax));
  ok('3대3: 6명 캐릭터·체력이 세 화면 모두 같음',JSON.stringify(rH)===JSON.stringify(rG1)&&JSON.stringify(rH)===JSON.stringify(rG2),rH);
  const bots=rH.filter(x=>x.includes(':b:')).map(x=>x.split(':')[0]);
  ok('3대3: AI 봇 3명은 무작위 캐릭터 (판초 아님)',bots.length===3&&bots.every(b=>b!=='hero'),bots);
  ok('3대3: 사람 캐릭터 = 고른 것',rH.filter(x=>x.includes(':h:')).map(x=>x.split(':')[0]).sort().join()==='chorong,gugu,ruby',rH);
  for(let k=0;k<3;k++){ await W(2500); await P.H.pg.screenshot({path:OUT+'5'+(2+k)+'_t3_match_host_'+k+'.png'}); }
  await P.G2.pg.screenshot({path:OUT+'55_t3_match_guest.png'});
  // 끝까지
  let end=false; for(let i=0;i<200&&!end;i++){ await W(500); end=(await Promise.all(['H','G1','G2'].map(id=>ev(id,()=>!!(window.__tm.TM&&window.__tm.TM.res))))).every(x=>x); }
  ok('3대3 경기 끝까지 (결과 화면)',end);
  const errs3=[].concat(P.H.errs,P.G1.errs,P.G2.errs); ok('3대3 콘솔 오류 없음',errs3.length===0,errs3.slice(0,5));
  for(const id of Object.keys(P)) await P[id].br.close();
  console.log('\n결과: '+pass+' 통과 / '+fail+' 실패'); process.exit(fail?1:0);
})().catch(e=>{ console.error('CRASH',e); process.exit(2); });
