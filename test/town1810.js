// v18-10 먼지마을 = 전투 없는 RPG 마을 — 새 세이브 → 마을 · 적 없음 · NPC 대화로 단계 진행 · 마을 문 → 목장 길 싸움(황야) → 마을로 돌아오기
// 예전 세이브 · 모두 지우기 · 의뢰 버튼 · 이름표 · 금지어 · NET_V/TM_V · 휴대폰(844x390)과 데스크톱 스크린샷
const L=require('./lib.js'), fs=require('fs');
const ROOT='/workspace/healngun-western-demo/v17/', SH=ROOT+'shots/town1810/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
const OVS=`window.ovShow=()=>document.getElementById('ov').classList.contains('show'); window.ovTxt=()=>document.getElementById('ov').innerText;`;
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f&&f()===true) break; __w.stepWild(0.025); } return __w.WD; };`;
const BAN=[String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)];
async function run(vp,suf){
  const A=await L.launch({journey:true,story:true,act1:true,vp}); const pg=A.pg; let r;
  pg.on('dialog',d=>d.accept());
  const boot=async()=>{ await pg.reload(); await W(900); await pg.evaluate(SIM); await pg.evaluate(OVS); };
  const shot=async(n,keep)=>{ if(!keep) await pg.evaluate(()=>{ if(window.__j&&__j.J) __j.J.toast=null; if(__w.WD) __w.WD.banner=null; }); await W(420); await pg.screenshot({path:SH+n+suf+'.png'}); };
  const close=async()=>pg.evaluate(()=>{ const b=document.getElementById('bClose'); if(b){ b.click(); return true; } return false; });
  const start=async()=>pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b&&!/1막/.test(ovTxt())) b.click(); return {sc:__st.SC,map:__w.WD&&__w.WD.map}; });
  if(suf==='_phone'){
    const src=fs.readFileSync(ROOT+'index.html','utf8'), tw=fs.readFileSync(ROOT+'src/ptown.js','utf8');
    ok(/NET_V=13,/.test(src)&&/TM_V=17,/.test(src),'NET_V 13 · TM_V 17 그대로');
    ok(!BAN.some(w=>src.includes(w)||tw.includes(w)),'금지어 없음 (index.html · ptown.js)');
    ok(!/#e8573f|#ff3b30|#d22|#c00|crimson|blood|kenney/i.test(tw),'마을 그림에 빨간색 · 피 · 외부 에셋 없음');
    ok(/ptown\.js pact1\.js pa2\.js pa3\.js pbrawl\.js p7\.js/.test(fs.readFileSync(ROOT+'build.sh','utf8')),'build.sh 에 ptown.js');
    ok(/CACHE='hng-v18-21'/.test(fs.readFileSync(ROOT+'sw.js','utf8')),'캐시 이름 hng-v18-21');
  }
  await pg.evaluate(()=>localStorage.clear()); await boot();
  // ---- 새 세이브 → 먼지마을
  r=await start(); r.a1=await pg.evaluate(()=>__w.a1&&__w.a1.st);
  ok(r.sc==='wild'&&r.map==='town'&&r.a1===0,'새 세이브: 먼지마을 광장에서 시작 (1막 0단계)',r);
  await pg.evaluate(()=>{ __j.save.j.tut.move=1; });
  await shot('01_town_plaza');
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; let maxEn=0, sh=0; const P=[[900,700],[1300,560],[400,950],[700,420],[1500,800]]; for(const p of P){ __w.tp(p[0],p[1]); __ws(2,()=>{ maxEn=Math.max(maxEn,D.en.length); sh=Math.max(sh,D.sh.length+D.esh.length); }); }
    __w.wDyn(h.x+80,h.y); return {maxEn,sh,groups:D.groups.length,dyn:D.dyn.length,hp:h.hp,max:h.maxHp}; });
  ok(r.maxEn===0&&r.groups===0&&r.sh===0,'마을 안: 적 · 적 무리 · 총알 없음 (여러 곳 10초)',r);
  ok(r.dyn===0&&r.hp===r.max,'마을 안: 폭탄도 안 던지고 다치지 않아요',r);
  r=await pg.evaluate(()=>{ const P=__w.wPois(); return {npc:P.filter(p=>p.k==='tnpc').length,gate:P.some(p=>p.k==='tgate'),shop:P.some(p=>p.k==='shop'),board:P.some(p=>p.k==='tboard'),names:__w.TOWN_NPC.map(n=>n.n)}; });
  ok(r.npc>=8&&r.gate&&r.shop&&r.board&&['마사 폴','행크 폴','루시','보안관','시계공 키로'].every(n=>r.names.includes(n)),'마을: NPC 9명 이름표 · 마을 문 · 상점 마차 · 의뢰판',r);
  // ---- NPC 대화 (다가가면 대화 버튼 · E)
  r=await pg.evaluate(()=>{ const i=__w.TOWN_NPC.findIndex(n=>n.id==='guard'), n=__w.TOWN_NPC[i]; __w.tp(n.x-40,n.y+20); __ws(0.2); const near=__w.townNear(); window.dispatchEvent(new KeyboardEvent('keydown',{key:'e'})); return {near,i,ov:ovShow(),t:ovTxt()}; });
  ok(r.near===r.i&&r.ov&&/문지기/.test(r.t)&&/무법자/.test(r.t),'문지기에게 다가가 E → 대화 카드 (문 밖 무법자 안내)',r.t.slice(0,60));
  await shot('02_npc_talk',true); await close();
  r=await pg.evaluate(()=>{ const n=__w.TOWN_NPC.find(n=>n.id==='sheriff'); __w.tp(n.x,n.y+40); __ws(0.2); __w.townTalkOv(__w.townNear()); return {t:ovTxt(),btn:!!document.getElementById('wTown')}; });
  ok(r.btn&&/보안관/.test(r.t),'보안관: 마을 시설(무기 · 보관함 · 건물 · 대전) 버튼',r.t.slice(0,40)); await close();
  r=await pg.evaluate(()=>{ __w.townQuestOv(); return {ov:ovShow(),t:ovTxt()}; });
  ok(r.ov&&/폴 가족 사건/.test(r.t)&&/지금 할 일/.test(r.t),'의뢰 버튼(Q): 지금 할 일 · 수사 수첩',r.t.slice(0,60));
  await shot('03_quest',true); await close();
  r=await pg.evaluate(()=>{ __w.tp(380,1000); __ws(0.3); return __w.townAreaAt(__w.WD.h.x,__w.WD.h.y); });
  await shot('04_ranch'); ok(r===1,'폴 가족 목장 (마을 안)',r);
  // ---- 마을 문 → 황야 목장 길 싸움
  r=await pg.evaluate(()=>{ __w.tp(__w.TOWN_ARR.x,__w.TOWN_ARR.y); __ws(0.3); const tg=__w.wTarget(); return {tg:tg&&tg.n,d:Math.round(Math.hypot(tg.x-__w.WD.h.x,tg.y-__w.WD.h.y))}; });
  ok(/마을 문/.test(r.tg),'미니맵 · 화살표 목표: 마을 문',r);
  await shot('05_gate');
  r=await pg.evaluate(()=>{ __w.tp(__w.TOWN_GATE.x-6,__w.TOWN_GATE.y); __ws(1.0); const D=__w.WD; return {map:D.map,foes:__w.a1R&&__w.a1R.foes.length,st:__w.a1.st}; });
  ok(r.map==='wild'&&r.foes===3&&r.st===0,'마을 문을 지나면 황야 · 목장 길 무법자 3명',r);
  await pg.evaluate(()=>{ __ws(0.5,()=>{ __w.WD.h.hp=__w.WD.h.maxHp; }); }); await shot('06_ranch_fight_outside',true);
  r=await pg.evaluate(()=>{ let t=0; __ws(25,()=>{ t+=0.025; __w.WD.h.hp=__w.WD.h.maxHp; return __w.a1.st>=1; }); return {st:__w.a1.st,t:+t.toFixed(1),tg:__w.wTarget()&&__w.wTarget().n}; });
  ok(r.st===1&&r.tg==='먼지마을','문 밖 싸움 끝 → 1단계 · 화살표: 먼지마을',r);
  r=await pg.evaluate(()=>{ __w.tp(__w.W_TOWN.x,__w.W_TOWN.y); __ws(0.3); const D=__w.WD; return {map:D.map,en:D.en.length,x:Math.round(D.h.x),tg:__w.wTarget().n}; });
  ok(r.map==='town'&&r.en===0&&r.x>1400&&r.x<1560&&/마사/.test(r.tg),'먼지마을 입구 → 마을 문 안쪽으로 돌아와요 · 화살표: 마사',r);
  await shot('07_back_in_town');
  // ---- NPC 대화로 단계 진행
  r=await pg.evaluate(()=>{ const n=__w.TOWN_NPC[0]; __w.tp(n.x+30,n.y+24); __ws(0.2); const i=__w.townNear(); __w.townTalkOv(i); return {i,t:ovTxt()}; });
  ok(/강아지는 안 돼요/.test(r.t),'마사에게 말 걸기 → 사건 소개 카드',r.t.slice(0,40));
  await shot('08_case_talk',true); await close();
  r=await pg.evaluate(()=>({st:__w.a1.st,tg:__w.wTarget().n}));
  ok(r.st===2&&/단서/.test(r.tg),'대화로 2단계 (단서 찾기) 진행',r);
  // ---- 저장 · 다시 열기 → 마을 그대로
  await boot(); r=await start(); r.st=await pg.evaluate(()=>__w.a1.st);
  ok(r.map==='town'&&r.st===2,'껐다 켜도 마을 · 2단계 그대로',r);
  // ---- 예전 세이브 ({done:1,old:1})
  await pg.evaluate(()=>{ const k=Object.keys(localStorage).find(k=>{ try{ return !!JSON.parse(localStorage.getItem(k)).j; }catch(e){ return false; } }); const s=JSON.parse(localStorage.getItem(k)); s.a1={done:1,old:1,st:7}; s.j.started=true; s.j.xp=300; s.j.caught={0:1,1:1,2:1}; s.w.map='wild'; s.w.x=900; s.w.y=1200; localStorage.setItem(k,JSON.stringify(s)); });
  await boot(); r=await start();
  ok(r.map==='wild','예전 세이브: 있던 자리(황야)에서 그대로',r);
  r=await pg.evaluate(()=>{ __w.tp(__w.W_TOWN.x,__w.W_TOWN.y); __ws(0.3); const D=__w.WD; const on=__w.a1On(); __w.townQuestOv(); const t=ovTxt(); document.getElementById('bClose').click(); return {map:D.map,on,t,idx:__j.jIdx()}; });
  ok(r.map==='town'&&!r.on&&/의뢰 게시판/.test(r.t)&&/붉은 협곡/.test(r.t)&&r.idx===3,'예전 세이브도 먼지마을에 들어가요 · 1막 없이 의뢰 게시판',r);
  r=await pg.evaluate(()=>{ __w.tp(__w.TOWN_GATE.x-6,__w.TOWN_GATE.y); __ws(0.3); return {map:__w.WD.map,x:Math.round(__w.WD.h.x)}; });
  ok(r.map==='wild','예전 세이브: 마을 문 → 황야',r);
  // ---- 모두 지우기
  await pg.evaluate(()=>{ location.reload(); }); await W(1200); await pg.evaluate(SIM); await pg.evaluate(OVS);
  await pg.evaluate(()=>document.getElementById('goSet').click()); await W(200);
  await Promise.all([pg.waitForNavigation({timeout:8000}).catch(()=>{}),pg.evaluate(()=>document.getElementById('stWipe').click())]); await W(1000); await pg.evaluate(SIM); await pg.evaluate(OVS);
  r=await start(); r.a1=await pg.evaluate(()=>__w.a1&&{st:__w.a1.st,done:__w.a1.done});
  ok(r.map==='town'&&r.a1&&r.a1.st===0&&!r.a1.done,'모두 지우기 → 새로 마을에서 1막 시작',r);
  const errs=A.errs.filter(e=>!/favicon|ERR_FILE_NOT_FOUND|peer|AudioContext|autoplay/i.test(e));
  ok(errs.length===0,'콘솔 오류 없음'+suf,errs.slice(0,4));
  await A.br.close(); }
(async()=>{ try{ await run({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},'_phone'); await run({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desk'); }catch(e){ fail++; console.log('FAIL exception',e&&e.stack); }
  console.log('RESULT',pass,'pass',fail,'fail'); process.exit(fail?1:0); })();
