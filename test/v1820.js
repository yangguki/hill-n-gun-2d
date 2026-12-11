// v18-20 대전: 처음부터 열림 · 터치(조이스틱 누른 채 다른 손가락) · 마우스로 모든 버튼 · 도전자(P2P) 쪽 입력
//  터치: 합성 PointerEvent(pointerType touch)로 여러 손가락을 흉내 내요 (헤드리스 크롬의 CDP 터치는 두 번째 손가락을 보내지 않음)
//  버튼은 화면에 그려진 자리(넓은 화면: 오른쪽 아래 기준 HUD_SCALE)를 눌러요
const puppeteer=require('puppeteer-core'); const fs=require('fs');
const BASE='file:///workspace/healngun-western-demo/v17/index.html';
const SH='/workspace/healngun-western-demo/v17/shots/v1820/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m); } else { fail++; console.log('FAIL',m,x!==undefined?JSON.stringify(x).slice(0,400):''); } };
const PHONE={width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true}, DESK={width:1280,height:720,deviceScaleFactor:1};
async function open(vp,extra){ const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  const pg=await br.newPage(); await pg.setViewport(vp); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.evaluateOnNewDocument((extra)=>{ try{ localStorage.clear(); }catch(e){} if(extra) extra(); },extra||null); await pg.goto(BASE); await W(900); return {br,pg,errs}; }
async function installPE(pg){ await pg.evaluate(()=>{ window.__pe=(type,id,x,y,pt)=>{ const cv=document.querySelector('canvas'), r=cv.getBoundingClientRect(); const cx=r.left+x*r.width/__wide.W, cy=r.top+y*r.height/__wide.H; cv.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:pt||'touch',clientX:cx,clientY:cy,bubbles:true,cancelable:true,isPrimary:id===1,button:0})); }; }); }
const PE=(pg,t,id,x,y,pt)=>pg.evaluate((t,id,x,y,pt)=>window.__pe(t,id,x,y,pt),t,id,x,y,pt||'touch');
// 논리 버튼 자리 → 화면에 그려진 자리
const drawn=(pg,b)=>pg.evaluate(b=>{ const k=__wide.hs, Wv=__wide.W, Hv=__wide.H; return {x:Wv+(b.x-Wv)*k,y:Hv+(b.y-Hv)*k}; },b);
const btns=pg=>pg.evaluate(()=>{ const Wv=__wide.W, Hv=__wide.H; return [{id:'roll',x:Wv-200,y:Hv-56},{id:'rl',x:Wv-172,y:Hv-136},{id:'dyn',x:Wv-86,y:Hv-190},{id:'punch',x:Wv-264,y:Hv-106},{id:'sk',x:Wv-262,y:Hv-196}]; });
const tapEl=async(pg,sel,touch)=>{ const p=await pg.evaluate(sel=>{ const e=document.querySelector(sel); if(!e) return null; e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; },sel); if(!p) return false; if(touch) await pg.touchscreen.tap(p.x,p.y); else await pg.mouse.click(p.x,p.y); await W(250); return true; };
const toScreen=(pg,x,y)=>pg.evaluate((x,y)=>{ const r=document.querySelector('canvas').getBoundingClientRect(); return {x:r.left+x*r.width/__wide.W,y:r.top+y*r.height/__wide.H}; },x,y);
const snap=pg=>pg.evaluate(()=>{ const TM=__tv.TM, m=TM.F[TM.my]; return {rollCd:+(m.rollCd||0).toFixed(2),rl:+(m.reload||0).toFixed(2),mag:m.mag,dyn:TM.dyn.filter(d=>d.own===TM.my||d.by===TM.my||d.src===TM.my).length,dynAll:TM.dyn.length,punchCd:+(m.punchCd||0).toFixed(2),skUse:m.skUse||0,skCd:+(m.skCd||0).toFixed(2),mine:TM.bullets.filter(q=>q.src===TM.my).length,mag0:m.mag,x:m.x,y:m.y,alive:m.alive,ph:TM.phase,
  G:TM.G&&TM.G.cnt?Object.assign({},TM.G.cnt):null}; });
const reset=pg=>pg.evaluate(()=>{ window.__tmBot=false; const TM=__tv.TM, m=TM.F[TM.my]; m.rollCd=0; m.dynCd=0; m.skCd=0; m.punchCd=0; m.mag=2; m.reload=0; m.alive=true; m.hp=m.hpMax||m.maxHp||m.hp; m.inv=9; m.botCtl=false; });

// 한 경기 안에서 버튼들을 눌러 효과를 확인
async function buttons(pg,tag,opts){ const o=opts||{}; const touch=o.touch!==false;
  await installPE(pg);
  const B=await btns(pg); const H=(await pg.evaluate(()=>__wide.H));
  let jid=1, nid=10;
  if(touch&&o.holdJoy){ await PE(pg,'pointerdown',jid,110,H-90); await PE(pg,'pointermove',jid,150,H-125); await W(250);
    const a=await snap(pg); await W(400); const b=await snap(pg); ok(Math.hypot(b.x-a.x,b.y-a.y)>8,tag+' 조이스틱으로 이동',{a:[a.x,a.y],b:[b.x,b.y]}); }
  for(const b of B){ await reset(pg); if(o.guest){ await pg.evaluate(()=>{ const m=__tv.TM.F[__tv.TM.my]; m.mag=2; }); await W(50); } const d=await drawn(pg,b); const before=await snap(pg); const id=++nid;
    if(touch){ await PE(pg,'pointerdown',id,d.x,d.y); await W(110); if(b.id==='dyn'){ await PE(pg,'pointerup',id,d.x,d.y); } else await PE(pg,'pointerup',id,d.x,d.y); }
    else { const s=await toScreen(pg,d.x,d.y); await pg.mouse.move(s.x,s.y); await pg.mouse.down(); await W(110); await pg.mouse.up(); }
    await W(o.guest?900:250);
    const after=await snap(pg); let good=false;
    if(b.id==='roll') good=after.rollCd>0.3;
    if(b.id==='rl') good=after.rl>0.1||(o.guest&&after.G&&before.G&&(after.G.ln|0)>(before.G.ln|0));
    if(b.id==='dyn') good=after.dynAll>before.dynAll;
    if(b.id==='punch') good=after.punchCd>0.02||(o.guest&&after.G&&before.G&&(after.G.pn|0)>(before.G.pn|0));
    if(b.id==='sk') good=after.skUse>before.skUse||after.skCd>before.skCd+1;
    ok(good,tag+' '+(o.holdJoy&&touch?'조이스틱 누른 채 ':'')+(touch?'터치':'마우스')+' · '+({roll:'구르기',rl:'장전',dyn:'폭탄',punch:'주먹',sk:'동료 기술'}[b.id])+' 버튼',{before,after});
    await W(300); }
  // 사격/조준
  await reset(pg); await pg.evaluate(()=>{ const m=__tv.TM.F[__tv.TM.my]; m.mag=6; });
  const Wv=await pg.evaluate(()=>__wide.W); let b0=await snap(pg);
  if(touch){ const id=++nid; await PE(pg,'pointerdown',id,Wv-98,H-92); await PE(pg,'pointermove',id,Wv-55,H-110); await W(650); await PE(pg,'pointerup',id,Wv-55,H-110); }
  else { const s=await toScreen(pg,Wv*0.45,H*0.55); await pg.mouse.move(s.x,s.y); await pg.mouse.down(); await W(650); await pg.mouse.up(); }
  await W(o.guest?900:200); const b1=await snap(pg);
  ok(b1.mag<b0.mag||b1.mine>b0.mine,tag+' '+(touch?'터치 조준 스틱':'마우스 누르기')+'으로 사격',{b0:b0.mag,b1:b1.mag});
  if(touch&&o.holdJoy) await PE(pg,'pointerup',jid,150,H-125);
}

async function freshLobby(pg,tag,touch){
  await pg.evaluate(()=>{ __cg.showModes(); }); await W(200);
  const m=await pg.evaluate(()=>{ const v=document.getElementById('mVs'); return {lv:__j.jLv(),lock:/lockd/.test(v.className),txt:v.innerText}; });
  ok(m.lv===1&&!m.lock&&!/Lv5/.test(m.txt),tag+' 새 저장(Lv1): 대전 버튼이 잠기지 않음',m);
  await pg.screenshot({path:SH+tag+'_01_modes_fresh.png'});
  await tapEl(pg,'#mVs',touch); const s=await pg.evaluate(()=>({solo:!!document.getElementById('tmSolo'),nw:document.getElementById('tmNew'),ov:document.getElementById('ov').innerText.slice(0,30)}));
  ok(s.solo&&s.nw&&!/dis/.test(s.nw.className)&&!/Lv8/.test(s.nw.innerText),tag+' 새 저장: 대전 메뉴 · 혼자서 · 친구방 만들기 모두 열림',{solo:s.solo,room:s.nw&&s.nw.className});
  await tapEl(pg,'#tmSolo',touch); await W(200);
  const lb=await pg.evaluate(()=>({mode:!!document.getElementById('tvModeB'),th:!!document.getElementById('tvThB'),cp:!!document.getElementById('tvCompB'),start:!!document.getElementById('tmStart')}));
  ok(lb.mode&&lb.th&&lb.cp&&lb.start,tag+' 새 저장: 로비에 모드 · 장소 · 동료 버튼',lb);
  await pg.screenshot({path:SH+tag+'_02_lobby_fresh.png'});
  // 모드 4가지 모두 고를 수 있음
  const modes=[]; for(const v of ['cart','vault','bounty','elim']){ await tapEl(pg,'#tvModeB',touch); const n=await pg.evaluate(()=>document.querySelectorAll('.tvPk').length); await tapEl(pg,'.tvPk[data-v="'+v+'"]',touch); modes.push([n,await pg.evaluate(()=>__cg.save.tvMode)]); }
  ok(modes.every(x=>x[0]===4)&&modes.map(x=>x[1]).join()==='cart,vault,bounty,elim',tag+' 새 저장: 모드 4가지 터치로 선택',modes);
  // 장소
  await tapEl(pg,'#tvThB',touch); const ths=await pg.evaluate(()=>[...document.querySelectorAll('.tvPk')].map(b=>b.dataset.v));
  const pick=ths.find(v=>v!=='none')||ths[0]; await tapEl(pg,'.tvPk[data-v="'+pick+'"]',touch);
  ok(ths.length>=2&&await pg.evaluate(p=>__cg.save.tvTh===p,pick),tag+' 새 저장: 장소 선택 '+pick,ths);
  await tapEl(pg,'#tvThB',touch); await tapEl(pg,'.tvPk[data-v="none"]',touch).catch(()=>{});
  if(await pg.evaluate(()=>!!document.querySelector('.tvPk'))) await pg.evaluate(()=>{ const b=[...document.querySelectorAll('.tvPk')][0]; b.click(); });
  // 동료
  await tapEl(pg,'#tvCompB',touch); const cps=await pg.evaluate(()=>[...document.querySelectorAll('.tvPk')].map(b=>({v:b.dataset.v,lock:/lock|dis/.test(b.className)||b.disabled})));
  const cp=cps.find(c=>c.v!=='none'&&!c.lock); if(cp) await tapEl(pg,'.tvPk[data-v="'+cp.v+'"]',touch);
  ok(cps.length>=5&&cps.every(c=>!c.lock)&&cp&&await pg.evaluate(v=>__cg.save.tvComp===v,cp.v),tag+' 새 저장: 동료 '+(cps.length)+'개 모두 잠기지 않음 · '+(cp&&cp.v)+' 선택',cps);
  await pg.screenshot({path:SH+tag+'_03_lobby_picked.png'});
}

(async()=>{
  for(const [tag,vp,touch] of [['phone',PHONE,true],['desk',DESK,false]]){
    const {br,pg,errs}=await open(vp);
    await freshLobby(pg,tag,touch);
    await pg.evaluate(()=>{ __cg.save.tvMode='elim'; });
    await tapEl(pg,'#tmStart',touch);
    let ph=''; for(let i=0;i<40&&ph!=='fight';i++){ await W(150); ph=await pg.evaluate(()=>__tv.TM&&__tv.TM.phase); }
    ok(ph==='fight',tag+' 새 저장에서 대전 시작',ph);
    await buttons(pg,tag+' 혼자서',{touch,holdJoy:touch});
    await pg.screenshot({path:SH+tag+'_04_fight_buttons.png'});
    const pads=await pg.evaluate(()=>{ const m=document.getElementById('mini'); const Wv=__wide.W, Hv=__wide.H, k=__wide.hs; const cv=document.querySelector('canvas'), r=cv.getBoundingClientRect();
      return [{id:'roll',x:Wv-200,y:Hv-56},{id:'rl',x:Wv-172,y:Hv-136},{id:'dyn',x:Wv-86,y:Hv-190},{id:'punch',x:Wv-264,y:Hv-106},{id:'sk',x:Wv-262,y:Hv-196}].map(b=>{ const x=Wv+(b.x-Wv)*k, y=Hv+(b.y-Hv)*k; const e=document.elementFromPoint(r.left+x*r.width/Wv,r.top+y*r.height/Hv); return b.id+':'+(e?e.tagName:''); })
        .concat(['miniPads:'+[...m.querySelectorAll('button')].map(b=>parseFloat(b.style.getPropertyValue('--hitY'))||0).join('/')]); });
    ok(pads.slice(0,5).every(x=>/:CANVAS$/.test(x)),tag+' 오른쪽 위 버튼의 누르는 판이 대전 버튼을 덮지 않음',pads);
    if(touch){ // 실제 터치 한 번(touchscreen)으로 동료 기술 버튼
      await pg.evaluate(()=>{ window.__tmBot=false; }); await reset(pg); const b=(await btns(pg)).find(x=>x.id==='sk'); const d=await drawn(pg,b); const sc=await toScreen(pg,d.x,d.y); const b4=await snap(pg);
      await pg.touchscreen.tap(sc.x,sc.y); await W(300); const af=await snap(pg); ok(af.skUse>b4.skUse,tag+' 실제 터치(한 손가락)로 동료 기술 버튼',{b4:b4.skUse,af:af.skUse}); }
    // HUD 버튼 (일시정지)
    const pz=await tapEl(pg,'#pauseB',touch); await W(300);
    const p1=await pg.evaluate(()=>({show:document.getElementById('ov').classList.contains('show'),resume:!!(document.getElementById('resumeB')||document.getElementById('tmRes'))}));
    ok(pz&&(p1.resume||p1.show),tag+' HUD 일시정지 버튼',p1);
    if(p1.resume) await tapEl(pg,await pg.evaluate(()=>document.getElementById('tmRes')?'#tmRes':'#resumeB'),touch); else await tapEl(pg,'#pauseB',touch); await W(300);
    // 결과 화면 버튼
    await pg.evaluate(()=>{ window.__tmBot=true; const TM=__tv.TM; TM.score=[2,0]; window.__tm.tmMatchEnd?window.__tm.tmMatchEnd():null; });
    if(!await pg.evaluate(()=>__tv.TM.phase==='mend')) await pg.evaluate(()=>{ __tv.TM.phase='rend'; __tv.TM.score=[2,0]; });
    let shown=false; for(let i=0;i<40&&!shown;i++){ await W(200); shown=await pg.evaluate(()=>!!document.getElementById('tmAgain')); }
    ok(shown,tag+' 결과 화면 (MVP)'); await pg.screenshot({path:SH+tag+'_05_result.png'});
    await tapEl(pg,'#tmAgain',touch); await W(600);
    const ag=await pg.evaluate(()=>({again:!!document.getElementById('tmAgain'),lobby:!!document.getElementById('tmStart'),sc:__st.SC,ph:__tv.TM&&__tv.TM.phase}));
    ok(!ag.again,tag+' 결과 「다시」 버튼',ag);
    ok(errs.length===0,tag+' 오류 없음',errs);
    await br.close();
  }
  // ---- 도전자(P2P) 쪽: 두 브라우저, 노드 중계
  {
    const P={}, Q={H:{last:0,items:[]},G:{last:0,items:[]}};
    const relay=(from,to,s)=>{ const q=Q[to]; if(!q) return; const at=Math.max(q.last+0.01,Date.now()+40+Math.random()*30); q.last=at; q.items.push({at,from,s}); };
    for(const id of ['H','G']){
      const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
      const pg=await br.newPage(); await pg.setViewport(PHONE); const errs=[]; pg.on('pageerror',e=>errs.push('pageerror '+e.message));
      await pg.exposeFunction('__tmBridgeSend',(to,s)=>relay(id,to,s));
      await pg.evaluateOnNewDocument((id)=>{ window.__bridge3=true; window.__tmBridgeId=id; window.__tmSid='sid-'+id; window.__tmBot=true; try{ localStorage.clear(); }catch(e){} },id);
      P[id]={br,pg,errs}; }
    const iv=setInterval(()=>{ const now=Date.now(); for(const id in Q){ const q=Q[id]; let n=0; while(n<q.items.length&&q.items[n].at<=now) n++; if(!n) continue; const batch=q.items.splice(0,n).map(it=>[it.from,it.s]); P[id].pg.evaluate(b=>{ for(const [f,s] of b) window.__tmBridgeRecv(f,s); },batch).catch(()=>{}); } },6);
    for(const id of ['H','G']) await P[id].pg.goto(BASE); await W(900);
    const ev=(id,fn,...a)=>P[id].pg.evaluate(fn,...a);
    await ev('H',()=>{ __cg.showModes(); document.getElementById('mVs').click(); }); await W(200); await ev('H',()=>document.getElementById('tmNew').click()); await W(500);
    const code=await ev('H',()=>{ const e=document.querySelector('#tmCodeShow,.code,#tmCodeV'); return e?e.innerText.trim():null; });
    await ev('G',()=>{ window.__tm.showTmMenu(); document.getElementById('tmCode').value='TEAM3'; document.getElementById('tmGo').click(); }); await W(900);
    for(let i=0;i<30;i++){ if((await ev('H',()=>window.__tm.TNET.slots.filter(s=>s.k==='g').length))===1) break; await W(200); }
    const gl=await ev('G',()=>({lobby:!!document.getElementById('tmStart')||!!document.querySelector('.lobTeam'),txt:document.getElementById('ov').innerText.slice(0,60)}));
    ok(gl.lobby,'도전자: 새 저장으로 방 참가 · 로비',{code,gl});
    await ev('G',()=>{ const b=document.getElementById('tmReady'); if(b) b.click(); }); await W(500);
    await ev('H',()=>document.getElementById('tmStart').click());
    let ph=''; for(let i=0;i<50&&ph!=='fight';i++){ await W(200); ph=await ev('G',()=>__tv.TM&&__tv.TM.phase); }
    ok(ph==='fight','도전자: 경기 시작',ph);
    const role=await ev('G',()=>({my:__tv.TM.my,host:!!__tv.TM.host}));
    await buttons(P.G.pg,'도전자',{touch:true,holdJoy:true,guest:true});
    await P.G.pg.screenshot({path:SH+'guest_06_fight.png'});
    ok(P.G.errs.length===0&&P.H.errs.length===0,'도전자/방장 오류 없음',{g:P.G.errs,h:P.H.errs,role});
    clearInterval(iv); await P.H.br.close(); await P.G.br.close();
  }
  // 정적 확인
  const sw=fs.readFileSync('/workspace/healngun-western-demo/v17/sw.js','utf8'); ok(/CACHE='hng-v18-20'/.test(sw),'캐시 이름 hng-v18-20');
  const src=['pt.js','pn.js'].map(f=>fs.readFileSync('/workspace/healngun-western-demo/v17/src/'+f,'utf8')).join('');
  ok(/NET_V\s*=\s*13/.test(src)&&/TM_V\s*=\s*17/.test(src),'NET_V 13 · TM_V 17 그대로');
  console.log('RESULT pass',pass,'fail',fail); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(2); });
