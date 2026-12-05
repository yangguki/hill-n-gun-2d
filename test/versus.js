// v13 대전(하나의 모드) 테스트 — 방장 혼자 + AI 봇. UI 로 들어가서 인원별 확인
//  1) 인원별(1대1·1대2·1대3·2대2·2대3·3대3 + 거울 2대1·3대1·3대2) 로비 → 시작 → 끝까지 → 결과
//  2) 3대3 발사모드·장전모드 설정이 내 캐릭터에 적용되는지 (설정창 / 로비 칩, 조합 전부)
//  3) 로비 높이: 390px 화면에서 넘치지 않는지 (혼자 / 온라인 방장, 3대3 포함) + 스크린샷
// 사용: node versus.js [shotsDir]
const puppeteer=require('puppeteer-core'); const fs=require('fs');
const BASE=process.env.HNG||'file:///workspace/healngun-western-demo/v16/index.html';
const SH=process.argv[2]||'../shots/versus'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+(typeof x==='string'?x:JSON.stringify(x)):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+(typeof x==='string'?x:JSON.stringify(x)):''); } };
async function open(vp,bridge){
  const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
  const pg=await br.newPage(); await pg.setViewport(Object.assign({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},vp||{}));
  const errs=[]; pg.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); }); pg.on('pageerror',e=>errs.push('pageerror '+e.message));
  if(bridge) await pg.exposeFunction('__tmBridgeSend',()=>{});
  await pg.evaluateOnNewDocument((b)=>{ window.__tmBot=true; window.__tmLimit=9; if(b){ window.__bridge3=true; window.__tmSid='sid-H'; } try{ localStorage.clear(); }catch(e){} },!!bridge);
  await pg.goto(BASE); await W(900); return {br,pg,errs};
}
const click=(pg,id)=>pg.evaluate(i=>{ const e=document.getElementById(i); if(!e) return false; e.click(); return true; },id);
async function toSolo(pg){ await pg.evaluate(()=>window.__cg.showModes()); await W(150); await click(pg,'mVs'); await W(150); await click(pg,'tmSolo'); await W(300); }
async function setSize(pg,a,b){ // 프리셋 칩은 a<=b, 거울은 바꾸기
  const lo=Math.min(a,b), hi=Math.max(a,b);
  const c=await pg.evaluate((lo,hi)=>{ const e=document.querySelector('.tmSz[data-sz="'+lo+','+hi+'"]'); if(!e) return false; e.click(); return true; },lo,hi); await W(200);
  if(a>b){ await click(pg,'tmFlip'); await W(200); } return c; }
(async()=>{
  const {br,pg,errs}=await open();
  await pg.evaluate(()=>{ window.__freeze=true; });
  // ── 0) 모드 선택 화면: 대전 하나
  await pg.evaluate(()=>window.__cg.showModes()); await W(250);
  const modes=await pg.evaluate(()=>({ids:[...document.querySelectorAll('#ov .mode')].map(b=>b.id),hasDuel:!!document.getElementById('mDuel'),hasNet:!!document.getElementById('mNet'),hasTeam:!!document.getElementById('mTeam'),txt:document.querySelector('#mVs').innerText.replace(/\s+/g,' ')}));
  ok(modes.ids.join()==='mCamp,mVs'&&!modes.hasDuel&&!modes.hasNet&&!modes.hasTeam,'모드 화면: 캠페인 + 대전 두 개뿐 (대결/친구 대전/3대3 따로 없음)',modes);
  await pg.screenshot({path:SH+'/01_modes.png'});
  await click(pg,'mVs'); await W(250);
  const menu=await pg.evaluate(()=>['tmSolo','tmNew','tmCode','tmGo','tmBack'].map(i=>!!document.getElementById(i)));
  ok(menu.every(x=>x),'대전 메뉴: 혼자 하기 · 방 만들기 · 코드 입력 · 뒤로',menu); await pg.screenshot({path:SH+'/02_menu.png'});
  // ── 1) 인원별
  const SZ=[[1,1],[1,2],[1,3],[2,2],[2,3],[3,3],[2,1],[3,1],[3,2]];
  for(const [a,b] of SZ){
    const tag=a+'대'+b;
    await toSolo(pg); const pre=await setSize(pg,a,b);
    const lob=await pg.evaluate(()=>({seats:document.querySelectorAll('.tmSlot').length,title:document.querySelector('.lob b').innerText,start:!!document.getElementById('tmStart'),maps:[...document.querySelectorAll('.tmMap')].map(x=>x.dataset.m),ovS:document.getElementById('ov').scrollHeight,ovC:document.getElementById('ov').clientHeight,bb:document.querySelector('.lob').getBoundingClientRect().bottom,ih:innerHeight}));
    ok(pre&&lob.seats===a+b&&lob.title.includes(a+'대'+b),tag+' 로비: 자리 '+(a+b)+'개 · 제목',lob);
    ok(lob.ovS<=lob.ovC+1&&lob.bb<=lob.ih,tag+' 로비가 390px 안에 들어감',{ovS:lob.ovS,ovC:lob.ovC,bb:Math.round(lob.bb)});
    if(a===1&&b===1){ const ai=await pg.evaluate(()=>({ids:[...document.querySelectorAll('.tmAi')].map(x=>x.dataset.ai+'/'+x.textContent),on:(document.querySelector('.tmAi.on')||{}).dataset.ai,def:window.__tm.TNET.ai})); ok(ai.ids.join()==='easy/쉬움,normal/보통,hard/어려움,ace/고수'&&ai.on==='normal'&&ai.def==='normal','로비 봇 난이도 4단계 · 기본 보통',ai); }
    if((a===1&&b===3)||(a===2&&b===3)||(a===3&&b===3)||(a===3&&b===1)) await pg.screenshot({path:SH+'/lobby_'+tag.replace('대','v')+'.png'});
    await click(pg,'tmStart'); await W(500);
    const st=await pg.evaluate(()=>{ const X=window.__tm; if(!X.TM) return null; const T=X.TM; const sz=T.sz; const tc=[0,0]; T.F.forEach(f=>tc[f.team]++);
      const mean=t=>{ const a=T.F.filter(f=>f.team===t); return a.reduce((s,f)=>s+f.hpMax,0)/Math.max(1,a.length); };
      return {sc:X.SC,sz,n:T.F.length,tc,hum:T.F.filter(f=>f.human).length,myTeam:T.F[T.my].team,mapId:X.AR&&X.AR.tmid,bal:T.bal,hp:[Math.round(mean(0)),Math.round(mean(1))],limit:T.limit,ks:T.F.map(f=>f.team+':'+f.k).join(' '),names:T.F.map(f=>f.name)}; });
    ok(st&&st.sc==='tm'&&st.n===a+b&&st.tc[0]===a&&st.tc[1]===b,tag+' 경기: 선수 '+(a+b)+'명 (팀별 '+a+'/'+b+')',st&&{tc:st.tc,n:st.n,ks:st.ks});
    ok(st.hum===1&&st.myTeam===0&&st.names.filter(n=>/\(봇\)/.test(n)).length===a+b-1,tag+' 방장 1명 + 나머지 AI 봇',{hum:st.hum,names:st.names});
    const expB=[1+0.8*Math.max(0,b-a),1+0.8*Math.max(0,a-b)];
    ok(Math.abs(st.bal[0]-expB[0])<1e-6&&Math.abs(st.bal[1]-expB[1])<1e-6,tag+' 체력 보너스 (적은 쪽 +80%/빈자리)',{bal:st.bal,hp:st.hp});
    if(a!==b){ const small=a<b?0:1; ok(st.hp[small]>st.hp[1-small]*1.25,tag+' 적은 팀 평균 체력이 더 높음',st.hp); }
    // 한 라운드 눈으로 확인용 스크린샷
    if((a===1&&b===3)||(a===2&&b===3)){ await pg.evaluate(()=>{ const X=window.__tm; let g=0; while(X.TM.phase!=='fight'&&g<800){ X.stepTM(1/40); g++; } for(let i=0;i<260;i++) X.stepTM(1/40); X.tdraw(); }); await W(120); await pg.screenshot({path:SH+'/match_'+tag.replace('대','v')+'.png'}); }
    // 끝까지
    const fin=await pg.evaluate(()=>{ const X=window.__tm; let g=0; while(X.TM&&X.TM.phase!=='mend'&&g<40*60*9){ X.stepTM(1/40); g++; } const T=X.TM; return T?{ph:T.phase,res:T.res&&{win:T.res.win,sc:T.res.sc,rounds:T.res.rounds},t:g/40}:null; });
    ok(fin&&fin.ph==='mend'&&fin.res&&fin.res.rounds>=2,tag+' 끝까지 진행 → 결과',fin);
    await W(900); const rs=await pg.evaluate(()=>({txt:(document.querySelector('#ov .board')||{innerText:''}).innerText.replace(/\s+/g,' ').slice(0,80),ovS:document.getElementById('ov').scrollHeight,ovC:document.getElementById('ov').clientHeight}));
    ok(/승리|패배|무승부/.test(rs.txt)&&rs.ovS<=rs.ovC+1,tag+' 결과 화면 (넘침 없음)',rs);
    await pg.evaluate(()=>{ window.__tm.tmQuit(); });
  }
  // 대진 균형 (봇만, 적은 쪽 보너스 후 승률은 vbal.js 로 따로)
  // ── 2) 발사모드 · 장전모드 (3대3, 혼자 + 봇)
  const combos=[['manual','hold'],['manual','aim'],['manual','auto'],['auto','hold'],['auto','aim'],['auto','auto']];
  for(const [rl,fm] of combos){
    await pg.evaluate((rl,fm)=>{ window.__tm.tmQuit&&window.__tm.tmQuit(); window.__cg.setRlMode(rl); window.__cg.setFireMode(fm); },rl,fm); // 설정창과 같은 함수
    await toSolo(pg); await setSize(pg,3,3);
    const chips=await pg.evaluate(()=>({rm:document.querySelector('.tmRm.on').dataset.v,fm:document.querySelector('.tmFm.on').dataset.v}));
    ok(chips.rm===rl&&chips.fm===fm,'3대3 로비 칩이 저장된 설정을 표시 ('+rl+'/'+fm+')',chips);
    await click(pg,'tmStart'); await W(400);
    const c=await pg.evaluate(()=>{ const T=window.__tm.TM; const me=T.F[T.my]; const oth=T.F.filter(f=>f.slot!==T.my).map(f=>f.ctl.rl+'/'+f.ctl.fm); return {rl:me.ctl.rl,fm:me.ctl.fm,bots:[...new Set(oth)]}; });
    ok(c.rl===rl&&c.fm===fm,'3대3 내 캐릭터에 장전/발사 모드 적용 ('+rl+'/'+fm+')',c);
    await pg.evaluate(()=>window.__tm.tmQuit());
  }
  // 로비 칩으로 바꾸기 → 시작 → 적용
  await toSolo(pg); await setSize(pg,3,3);
  await pg.evaluate(()=>{ document.querySelector('.tmFm[data-v="aim"]').click(); }); await W(150); await pg.evaluate(()=>{ document.querySelector('.tmRm[data-v="auto"]').click(); }); await W(150);
  const lc=await pg.evaluate(()=>({save:[window.__cg.save.rlMode,window.__cg.save.fireMode],host:[window.__tm.TNET.slots[0].rm,window.__tm.TNET.slots[0].fm],on:[document.querySelector('.tmRm.on').dataset.v,document.querySelector('.tmFm.on').dataset.v]}));
  ok(lc.save.join()==='auto,aim'&&lc.host.join()==='auto,aim'&&lc.on.join()==='auto,aim','로비 칩: 조준 발사 · 자동 장전 → 저장/슬롯/칩 모두 반영',lc);
  await pg.screenshot({path:SH+'/fire_lobby_aim.png'});
  await click(pg,'tmStart'); await W(400);
  // 실제 동작: 조준 발사는 탭마다 한 발, 자동 장전은 빈 탄창 뒤 저절로 장전 (host 의 tmIntent 가 sn 펄스를 받는 경로)
  const beh=await pg.evaluate(()=>{ const X=window.__tm; let g=0; while(X.TM.phase!=='fight'&&g<800){ X.stepTM(1/40); g++; } const T=X.TM, me=T.F[T.my]; const out={fm:me.ctl.fm,rl:me.ctl.rl}; return out; });
  ok(beh.fm==='aim'&&beh.rl==='auto','3대3 시작 후에도 조준/자동 장전 유지',beh);
  await pg.screenshot({path:SH+'/fire_match_aim.png'});
  await pg.evaluate(()=>window.__tm.tmQuit());
  // ── 2b) 봇 난이도 (방장 설정 · 저장 · 봇에만 적용)
  await toSolo(pg); await setSize(pg,3,3);
  const ai0=await pg.evaluate(()=>({on:document.querySelector('.tmAi.on').dataset.ai,n:document.querySelectorAll('.tmAi').length}));
  ok(ai0.on==='normal'&&ai0.n===4,'3대3 로비 기본 난이도 보통 (칩 4개)',ai0);
  await pg.screenshot({path:SH+'/lobby_ai.png'});
  await pg.evaluate(()=>document.querySelector('.tmAi[data-ai="ace"]').click()); await W(200);
  const ai1=await pg.evaluate(()=>({save:window.__cg.save.tmAi,tnet:window.__tm.TNET.ai,on:document.querySelector('.tmAi.on').dataset.ai,st:document.getElementById('tmSt').innerText}));
  ok(ai1.save==='ace'&&ai1.tnet==='ace'&&ai1.on==='ace'&&/고수/.test(ai1.st),'고수로 바꾸면 저장·슬롯·상태 문구 반영',ai1);
  await click(pg,'tmStart'); await W(400);
  const ap=await pg.evaluate(()=>{ const X=window.__tm,T=X.TM; return {ai:T.ai,host:X.tmRv(T.F[T.my]).id,bots:[...new Set(T.F.filter(f=>!f.human).map(f=>X.tmRv(f).id))],names:T.F.map(f=>f.name+':'+X.tmRv(f).name)}; });
  ok(ap.ai==='ace'&&ap.host==='normal'&&ap.bots.join()==='ace','경기에 고수 적용: 방장(사람)은 보통, 빈 자리 봇은 고수',ap);
  await pg.evaluate(()=>window.__tm.tmQuit());
  // 저장 유지
  await toSolo(pg); await setSize(pg,1,3);
  const ai2=await pg.evaluate(()=>({on:document.querySelector('.tmAi.on').dataset.ai,tnet:window.__tm.TNET.ai}));
  ok(ai2.on==='ace'&&ai2.tnet==='ace','로비를 다시 열어도 고수가 유지',ai2);
  await pg.evaluate(()=>document.querySelector('.tmAi[data-ai="normal"]').click()); await W(150);
  await pg.evaluate(()=>window.__tm.tmQuit());
    // ── 3) 로비 높이: 여러 화면 높이
  for(const vp of [{width:844,height:390},{width:812,height:375},{width:740,height:360}]){
    const o=await open(vp,false); await o.pg.evaluate(()=>{ window.__freeze=true; }); await toSolo(o.pg); await setSize(o.pg,3,3);
    const m=await o.pg.evaluate(()=>({ovS:document.getElementById('ov').scrollHeight,ovC:document.getElementById('ov').clientHeight,bb:document.querySelector('.lob').getBoundingClientRect().bottom,top:document.querySelector('.lob').getBoundingClientRect().top,ih:innerHeight,start:document.getElementById('tmStart').getBoundingClientRect().bottom}));
    ok(m.bb<=m.ih&&m.top>=0&&m.start<=m.ih,'3대3 로비 '+vp.width+'x'+vp.height+': 시작 버튼까지 한 화면',{top:Math.round(m.top),bottom:Math.round(m.bb),start:Math.round(m.start),ih:m.ih,scrolls:m.ovS>m.ovC+1});
    if(vp.height===390) await o.pg.screenshot({path:SH+'/lobby_3v3_390.png'});
    await o.br.close(); }
  ok(errs.length===0,'콘솔 오류 없음',errs.slice(0,3));
  console.log('\n결과',pass+'/'+(pass+fail),fail?'FAIL':'ALL PASS'); await br.close(); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(2); });
