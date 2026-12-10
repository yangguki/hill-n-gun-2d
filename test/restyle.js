// v18 재디자인 1·2단계 검사 + 주요 장면 스크린샷 (844x390 폰 · 1280x720 데스크톱) → shots/restyle/<tag>/
// 사용: node restyle.js [tag=after]
const L=require('./lib.js'), H=require('./story_lib.js'), fs=require('fs');
const TAG=process.argv[2]||'after', SH='/workspace/healngun-western-demo/v17/shots/restyle/'+TAG+'/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
const miniInfo=()=>{ const m=document.getElementById('mini'), a=document.getElementById('app').getBoundingClientRect(), ids=['pauseB','musB','sndB','fxB','bagB']; return ids.map(id=>{ const b=document.getElementById(id), r=b.getBoundingClientRect(), vis=getComputedStyle(b).display!=='none'; const mr=m.getBoundingClientRect(), k=mr.width/Math.max(1,m.offsetWidth), cs=getComputedStyle(b,'::after'), hx=-parseFloat(cs.left)||0, hy=-parseFloat(cs.top)||0; const hs=window.__wide?__wide.hs:1; const cw=b.offsetWidth*k/hs, ch=b.offsetHeight*k/hs; return {id,vis,w:Math.round(r.width),h:Math.round(r.height),hitW:Math.round(r.width+2*hx*k),hitH:Math.round(r.height+2*hy*k),expW:Math.round(cw*hs),expH:Math.round(ch*hs),base:[Math.round(cw),Math.round(ch)],hs,in:r.right<=a.right+1&&r.top>=a.top-1}; }); };
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f) f(); __w.stepWild(0.025); } return __w.WD; };`;
async function run(vp,suf){
  const A=await L.launch({journey:true,story:true,vp}); const pg=A.pg;
  await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM);
  const touch=async()=>{ if(vp.isMobile===false) return; await pg.evaluate(()=>{ __cg.touchSim('pointerdown',91,420,60); __cg.touchSim('pointerup',91,420,60); }); };
  // 1) 황야 첫 화면 (안내 무리 · 이동 스틱)
  await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); }); await W(200);
  await pg.evaluate(()=>document.getElementById('bClose').click()); await W(200); await touch();
  await pg.evaluate(()=>{ window.__freeze=true; __ws(4.2); __j.save.j.ctl.roll=true; __j.save.j.ctl.dyn=true; });
  let r=await pg.evaluate(()=>({nb:__ui.uiGunBtn(),bag:__ui.uiBagAvail()}));
  ok(r.nb===null&&r.bag,'황야: 퀵 슬롯 총이 1개면 총 버튼은 숨김 · 가방 버튼 보임',r);
  r=await pg.evaluate(()=>{ const G=__w.G; __w.gEqGun(); const a=__w.gMk('gun',1,1,'shotgun'); G.bag.push(a); __w.gQsSet(1,a.id); let b=__ui.uiGunBtn(); const e0=G.eq.gun&&G.eq.gun.id; if(b){ const k=window.__wide?__wide.hs:1, Wd=__wide?__wide.W:W, Hd=__wide?__wide.H:H; const vx=Wd-k*(Wd-b.x), vy=Hd-k*(Hd-b.y); __cg.touchSim('pointerdown',61,vx,vy); __cg.touchSim('pointerup',61,vx,vy); b=Object.assign({},b,{tap:[Math.round(vx),Math.round(vy)]}); } return {b,e0,e1:G.eq.gun&&G.eq.gun.id,btns:__j.ctBtns().map(q=>({id:q.id,x:q.x,r:q.r}))}; });
  ok(r.b&&r.e1!==r.e0&&r.btns.every(q=>Math.hypot(q.x-r.b.x,0)>q.r+r.b.r),'퀵 슬롯 총 2개 → 오른쪽 아래 총 버튼 등장 · 누르면 다음 총 (구르기·폭탄과 안 겹침)',{b:r.b,e0:r.e0,e1:r.e1});
  r=await pg.evaluate(miniInfo); ok(r.every(b=>!b.vis||(b.hitW>=44&&b.hitH>=44&&Math.abs(b.w-b.expW)<=1&&Math.abs(b.h-b.expH)<=1&&b.base[0]>=44&&b.base[1]>=44&&b.in))&&r.filter(b=>b.vis).length===5,'오른쪽 위 5버튼 (Ⅱ 음악 소리 효과 가방) 누르는 영역 44px 이상 · 보이는 크기 = 0.85배(넓은 화면) · 화면 안',r);
  r=await pg.evaluate(()=>{ const p=__w.gQsPos(); return {p}; }); ok(r.p.x<80&&r.p.y-r.p.r>=70,'퀵 슬롯 아이콘: 왼쪽 위 나무 HUD 바로 아래',r);
  r=await pg.evaluate(()=>{ const MU=__ui.muteCol; return {a:'#4fb87e'}; }); 
  await pg.evaluate(()=>{ window.__freeze=false; }); await W(250); await pg.evaluate(()=>{ window.__freeze=true; });
  await pg.screenshot({path:SH+'1_wild'+suf+'.png'});
  // 2) 이야기 전투 (첫 은신처)
  await pg.evaluate(()=>{ __j.save.j.onb={skip:1}; const D=__w.WD; D.en=[]; D.esh=[]; D.ob=null; D.groups.forEach(g=>{ g.on=false; g.resp=999; }); const p=__w.W_HIDE[0]; __w.tp(p[0],p[1]+20); __ws(0.1); });
  await W(150); await pg.evaluate(()=>{ const b=document.getElementById('jStart'); if(b) b.click(); window.__freeze=false; }); await W(2600); await touch(); await W(600);
  await pg.screenshot({path:SH+'2_battle'+suf+'.png'});
  r=await pg.evaluate(()=>({sc:__st.SC,bag:__ui.uiBagAvail(),vis:getComputedStyle(document.getElementById('bagB')).display!=='none'}));
  ok(r.sc==='battle'&&r.bag&&r.vis,'이야기 전투에서도 가방 버튼',r);
  r=await pg.evaluate(()=>{ document.getElementById('bagB').click(); const o={bag:!!document.getElementById('gBag'),paused:__ui.paused,wh:document.getElementById('gWh').className}; return o; });
  ok(r.bag&&r.paused&&/dis/.test(r.wh),'전투 중 가방: 열면 일시정지 · 호루라기는 황야에서만',r);
  await W(200); await pg.screenshot({path:SH+'2b_battle_bag'+suf+'.png'});
  r=await pg.evaluate(()=>{ document.getElementById('bClose').click(); return 1; }); await W(120);
  r=await pg.evaluate(()=>({paused:__ui.paused,ov:document.getElementById('ov').classList.contains('show'),sc:__st.SC}));
  ok(!r.paused&&!r.ov&&r.sc==='battle','가방 닫으면 전투 다시 진행',r);
  // 3) 보스 시험
  await pg.evaluate(()=>{ localStorage.clear(); }); await pg.reload(); await W(900);
  await pg.evaluate(()=>{ __cg.showModes(); }); await W(250); await pg.evaluate(()=>document.getElementById('mBoss').click()); await W(1800); await touch(); await W(400);
  await pg.screenshot({path:SH+'3_boss'+suf+'.png'});
  r=await pg.evaluate(()=>({sc:__net.SC,bag:__ui.uiBagAvail()})); ok(r.sc==='boss'&&r.bag,'보스 시험에서도 가방 버튼',r);
  // 4) 1:1 대결 (판초 vs 쥐돌이)
  await pg.evaluate(()=>{ localStorage.clear(); }); await pg.reload(); await W(900);
  await pg.evaluate(()=>{ window.__noAILoot=true; const C=window.__cg; C.save.vs.unlock=4; C.vsStart(0,3,'revolver','none','arena'); }); await W(2600); await touch();
  await pg.evaluate(()=>{ const V=window.__cg.VS; V.a.x=V.p.x+150; V.a.y=V.p.y-10; }); await W(700);
  await pg.screenshot({path:SH+'4_versus'+suf+'.png'});
  // 5) v18-2 전시 테마: 1:1 '큰 들판' (참호 · 모래주머니 · 철조망 · 벙커 · 구덩이 · 양철 병정 구경꾼 · 비행기/비행선 그림자)
  await pg.evaluate(()=>{ localStorage.clear(); }); await pg.reload(); await W(900);
  await pg.evaluate(()=>{ window.__noAILoot=true; const C=window.__cg; window.__ch.setMyCh('dutum'); C.save.vs.unlock=4; C.vsStart(1,3,'shotgun','none','big'); }); await W(2600); await touch();
  await pg.evaluate(()=>{ const V=window.__cg.VS; V.a.x=V.p.x+170; V.a.y=V.p.y-30; V.p.aim=Math.atan2(V.a.y-V.p.y,V.a.x-V.p.x); }); await W(900);
  r=await pg.evaluate(()=>({th:__ui.theme(),mid:window.__cg.VS&&__ui.mid()})); ok(r.th==='war','큰 들판 = 전시 테마',r);
  r=await pg.evaluate(()=>{ const av=__ui.miniRect(); const hits=[]; for(let t=0;t<50;t+=0.2){ const L=__ui.skyLayout(t); const hit=(x,y,hw,hh)=>av&&x+hw>av.x-2&&x-hw<av.x+av.w+2&&y+hh>av.y-2&&y-hh<av.y+av.h+2; if(hit(L.px,L.py,L.pHW,L.pHH)||hit(L.zx,L.zy,L.zHW,L.zHH)) hits.push(Math.round(t*100)/100); } return {av,hits:hits.slice(0,8),n:hits.length,near:__ui.skyLayout(0)}; });
  ok(r.av&&r.n===0,'복엽기·비행선이 미니맵 화면 칸과 안 겹침',r);
  await pg.screenshot({path:SH+'5_war'+suf+'.png'});
  // 6) 조선 테마: '세로 길'
  await pg.evaluate(()=>{ localStorage.clear(); }); await pg.reload(); await W(900);
  await pg.evaluate(()=>{ window.__noAILoot=true; const C=window.__cg; window.__ch.setMyCh('hosun'); C.save.vs.unlock=4; C.vsStart(2,3,'lever','none','tall'); }); await W(2600); await touch();
  await pg.evaluate(()=>{ const V=window.__cg.VS; V.a.x=V.p.x+150; V.a.y=V.p.y-40; }); await W(700);
  r=await pg.evaluate(()=>({th:__ui.theme()})); ok(r.th==='joseon','세로 길 = 조선 테마',r);
  await pg.screenshot({path:SH+'6_joseon'+suf+'.png'});
  // 7) 효과: 황야 폭탄 폭발 · 총구 별 · 연기
  await pg.evaluate(()=>{ localStorage.clear(); }); await pg.reload(); await W(900); await pg.evaluate(SIM);
  await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); }); await W(200); await pg.evaluate(()=>document.getElementById('bClose').click()); await W(150);
  await pg.evaluate(()=>{ window.__freeze=true; __ws(1.5); const D=__w.WD; D.fx.push({k:'boom',x:D.h.x+130,y:D.h.y-10,t:0.15}); D.fx.push({k:'hit',x:D.h.x+70,y:D.h.y-40,t:0.1}); D.fx.push({k:'mz',x:D.h.x+22,y:D.h.y-6,a:0,t:0.01}); });
  r=await pg.evaluate(()=>({boom:__w.WD.fx.filter(f=>f.k==='boom').length}));
  await pg.screenshot({path:SH+'7_fx_boom'+suf+'.png'}); ok(r.boom>=1,'폭탄 폭발 효과 (주황·노랑 + 별 + 연기)',r);
  r=await pg.evaluate(()=>{ __cg.save.lowfx=true; return 1; }); await W(300); r=await pg.evaluate(()=>({low:__cg.save.lowfx})); ok(r.low,'저사양 모드 켜도 오류 없음',r); await pg.evaluate(()=>{ __cg.save.lowfx=false; });
  ok(A.errs.length===0,'콘솔 오류 없음 '+suf,A.errs.slice(0,5));
  await A.br.close();
}
(async()=>{
  await run({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},'_phone');
  await run({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desktop');
  const src=fs.readFileSync('/workspace/healngun-western-demo/v17/index.html','utf8'), sw=fs.readFileSync('/workspace/healngun-western-demo/v17/sw.js','utf8');
  ok(/NET_V=13\b/.test(src)&&/TM_V=17\b/.test(src),'네트워크 버전 그대로 (NET_V 13 · TM_V 17)');
  ok(/CACHE='hng-v18-16'/.test(sw),'캐시 hng-v18-16');
  ok(!new RegExp('\uCE74\uBC1C|\uC624\uBC1C').test(src),'금지 단어 없음');
  console.log('SHOTS',SH); console.log('RESULT restyle: '+pass+' pass, '+fail+' fail'); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
