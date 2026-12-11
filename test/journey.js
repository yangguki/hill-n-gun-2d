// v15 수배의 길 테스트 — 오프닝 · 3버튼 조작(하나씩 등장) · 수배 사슬(CAUGHT 도장 → 다음 길) · 샛길 · 내 레벨 · 대전 Lv5 · 마이그레이션 · 닫기
const L=require('./lib.js'), H=require('./story_lib.js'), fs=require('fs');
const SH='/workspace/healngun-western-demo/v17/shots/journey/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
function closeInfo(){ // 닫기 버튼이 화면 안에 다 보이고 눌리는지
  const ov=document.getElementById('ov'), R=ov.getBoundingClientRect();
  const b=document.getElementById('bClose')||document.getElementById('lvOk')||document.getElementById('toJ')||document.getElementById('unOk')||document.getElementById('cvOut');
  if(!b||!ov.classList.contains('show')) return {show:ov.classList.contains('show'),btn:null};
  const r=b.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
  return {show:true,btn:b.id,full:r.top>=R.top-2&&r.bottom<=R.bottom+2&&r.left>=R.left-2&&r.right<=R.right+2&&r.height>8,hit:!!(hit&&(hit===b||b.contains(hit))),bot:Math.round(R.bottom-r.bottom)};
}
async function fresh(pg){ await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(()=>{ window.__jFast=true; window.__jLog=[]; }); }
(async()=>{
  const A=await L.launch({journey:true,story:true,jMap:true}); const pg=A.pg; let r;
  await fresh(pg);
  // 1) 첫 화면: 수배의 길 · 대전 잠김
  r=await pg.evaluate(()=>{ __cg.showModes(); const c=document.getElementById('mCamp'), v=document.getElementById('mVs'); return {camp:c.innerText, vs:v.innerText, lv:__j.jLv()}; });
  ok(/수배의 길/.test(r.camp)&&!/Lv5에 열려요/.test(r.vs)&&r.lv===1,'모드 화면: 수배의 길 + 대전(v18-20: 처음부터 열림)',r);
  await pg.screenshot({path:SH+'00_modes_lv1.png'});
  r=await pg.evaluate(()=>{ document.getElementById('mVs').click(); const t=document.getElementById('ov').innerText; const tm=!!document.getElementById('tmSolo'); return {t:t.slice(0,40),tm}; });
  ok(r.tm&&!/Lv5/.test(r.t),'Lv1 에서 대전 누르면 대전 메뉴 (v18-20: 처음부터 열림)',r);
  r=await pg.evaluate(()=>{ const ov=document.getElementById('ov'), R=ov.getBoundingClientRect(), b=document.getElementById('tmBack'); if(!b) return {btn:null}; const r=b.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return {btn:b.id,full:r.top>=R.top-1&&r.bottom<=R.bottom+1&&r.left>=R.left-1&&r.right<=R.right+1,hit:!!(hit&&(hit===b||b.contains(hit)))}; }); ok(r.btn==='tmBack'&&r.full&&r.hit,'대전 메뉴 뒤로 버튼 보임 (v18-20)',r);
  await pg.evaluate(()=>{ const b=document.getElementById('bClose')||document.getElementById('tmBack'); if(b) b.click(); }); await W(100);
  // 새 저장으로 마을 먼저 가도 괜찮아요 (수배판 비어 있음)
  r=await pg.evaluate(()=>{ __cg.toVillage(); return {sc:__st.SC,n:__st.V.bounties.length,go:[...document.querySelectorAll('#panel .pb')].map(b=>b.innerText.replace(/\s+/g,' ')).join('|')}; }); await W(300);
  ok(r.sc==='village'&&r.n===0&&/길 지도/.test(r.go),'새 저장 마을: 재수배 없음 · [길 지도] 버튼',r);
  await pg.screenshot({path:SH+'00b_village_fresh.png'});
  r=await pg.evaluate(()=>{ __st.openBuilding?__st.openBuilding('board'):__cg.openBuilding('board'); const t=document.getElementById('ov').innerText; document.getElementById('bClose').click(); __cg.showModes(); return /길 지도에서/.test(t); });
  ok(r,'빈 수배판: 첫 수배는 길 지도에서 안내');
  // 2) 오프닝: 수배 전단 → 길을 떠난다
  r=await pg.evaluate(()=>{ document.getElementById('mCamp').click(); return {sc:__st.SC,go:!!document.getElementById('jGo'),cl:!!document.getElementById('bClose'),t:document.getElementById('ov').innerText.slice(0,60)}; });
  ok(r.sc==='journey'&&r.go&&r.cl&&/쥐돌이/.test(r.t),'새 저장: 수배 전단 오프닝 (길을 떠난다 · 닫기)',r);
  await W(400); await pg.screenshot({path:SH+'01_opening_poster.png'});
  r=await pg.evaluate(closeInfo); ok(r.full&&r.hit,'오프닝 닫기 버튼 화면 안',r);
  // 걷는 장면 캡처 (빠른 걷기 끔)
  await pg.evaluate(()=>{ window.__jFast=false; document.getElementById('jGo').click(); }); await W(450);
  await pg.screenshot({path:SH+'02_opening_walk.png'});
  await W(1300);
  r=await pg.evaluate(()=>{ window.__jFast=true; return {sc:__st.SC,ji:__st.R&&__st.R.jIdx,st:__j.save.j.started,t:__st.R&&__st.R.bounty.t}; });
  ok(r.sc==='battle'&&r.ji===0&&r.st&&r.t===1,'길을 걸어가서 첫 수배 전투 시작',r);
  // 3) 3버튼 조작
  r=await pg.evaluate(()=>{ window.__freeze=true; const S=__st, B=S.B, h=B.hero; return {s3:__j.story3(),btn:__j.ctBtns().map(b=>b.id),fm:__j.fireMode(h),rl:__j.rlMode(h)}; });
  ok(r.s3&&r.btn.length===0&&r.fm==='auto'&&r.rl==='auto','처음엔 이동 스틱만 · 발사·장전 자동',r);
  await pg.evaluate(()=>{ const C=__cg; for(let i=0;i<10;i++) C.step(0.05); }); await W(250);
  await pg.screenshot({path:SH+'03_tut_move.png'});
  // 이동 배우기: 왼쪽 스틱을 끌어요 (터치 이벤트)
  r=await pg.evaluate(async()=>{ const cv=document.querySelector('canvas'), R=cv.getBoundingClientRect(), S=__st; const sx=R.height/400, sy=R.height/400;
    const ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:7,pointerType:'touch',clientX:R.left+x*sx,clientY:R.top+y*sy,bubbles:true,isPrimary:true}));
    const x0=S.B.hero.x; ev('pointerdown',120,300); ev('pointermove',170,300); for(let i=0;i<30;i++) __cg.step(0.05); const moved=S.B.hero.x-x0; ev('pointerup',170,300);
    return {moved:Math.round(moved),tut:__j.save.j.tut.move}; });
  ok(r.moved>20&&r.tut===1,'왼쪽 아무 데나 끌면 이동 · 이동 배우기 완료',r);
  // 자동 발사: 사거리 안 적에게 총알이 나가요
  r=await pg.evaluate(()=>{ const S=__st,C=__cg,B=S.B,h=B.hero; let e=B.enemies.find(q=>!q.dead); for(let i=0;i<40&&!e;i++){ C.step(0.05); e=B.enemies.find(q=>!q.dead); } if(!e) return {e:false};
    e.x=h.x+120; e.y=h.y-30; const hp0=e.hp; const b0=B.bullets.length; let shots=0; for(let i=0;i<20;i++){ C.step(0.05); shots+=B.bullets.length>0?1:0; } return {e:true,shots,dmg:hp0-e.hp>0||e.dead}; });
  ok(r.e&&r.shots>0&&r.dmg,'총은 가까운 적을 알아서 쏴요',r);
  // 구르기 등장: 적 총알이 가까이 오면
  r=await pg.evaluate(()=>{ const S=__st,C=__cg,B=S.B,h=B.hero; B.t=Math.max(B.t,3); B.eb.push({x:h.x+60,y:h.y,vx:-10,vy:0,r:5,dmg:1,life:2}); C.step(0.02); return {btn:__j.ctBtns().map(b=>b.id),ban:B.banner,rev:__j.save.j.ctl.roll}; });
  ok(r.rev&&r.btn.join()==='roll'&&/구르기/.test(r.ban),'적 총알이 오면 [구르기] 버튼이 나타나요',r);
  await pg.evaluate(()=>{ __st.B.eb.length=0; __st.B.bannerT=2.4; }); await W(300);
  await pg.screenshot({path:SH+'04_reveal_roll.png'});
  // 구르기 버튼 누르기 (터치)
  r=await pg.evaluate(()=>{ const cv=document.querySelector('canvas'), R=cv.getBoundingClientRect(), S=__st; const sx=R.height/400, sy=R.height/400; const b=__j.ctBtns().find(q=>q.id==='roll');
    const ev=(t)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:8,pointerType:'touch',clientX:R.left+b.x*sx,clientY:R.top+b.y*sy,bubbles:true,isPrimary:true}));
    S.B.hero.rollCd=0; ev('pointerdown'); const roll=S.B.hero.roll>0; ev('pointerup'); return {roll}; });
  ok(r.roll,'구르기 버튼 = 구르기',r);
  // 폭탄 등장: 적이 많이 몰려오면 (또는 다음 구역)
  r=await pg.evaluate(()=>{ const S=__st,C=__cg,B=S.B,h=B.hero; B.jRev.roll=B.t-7; let k=0;
    for(let g=0;g<300;g++){ k=0; for(const e of B.enemies) if(!e.dead&&k<4){ e.hp=e.maxHp=9999; e.x=h.x+40+k*20; e.y=h.y-80; k++; } h.inv=5; B.zoneProg=0; if(k>=4||__j.save.j.ctl.dyn) break; C.step(0.05); }
    C.step(0.02); return {k,btn:__j.ctBtns().map(b=>b.id),rev:__j.save.j.ctl.dyn}; });
  ok(r.rev&&r.btn.join()==='roll,dyn','적이 몰리면 [폭탄] 버튼이 나타나요 → 버튼 2개 + 이동 스틱 = 조작 3개',r);
  // 폭탄 탭 = 적이 모인 곳 자동 조준
  r=await pg.evaluate(()=>{ const cv=document.querySelector('canvas'), Rc=cv.getBoundingClientRect(), S=__st; const sx=Rc.height/400, sy=Rc.height/400; const b=__j.ctBtns().find(q=>q.id==='dyn'); const h=S.B.hero; h.dynCd=0;
    const ev=(t)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:9,pointerType:'touch',clientX:Rc.left+b.x*sx,clientY:Rc.top+b.y*sy,bubbles:true,isPrimary:true}));
    ev('pointerdown'); const tg=__cg.dynTarget?__cg.dynTarget(h):null; ev('pointerup'); const d=S.B.dyn[S.B.dyn.length-1]; return {thrown:S.B.dyn.length>0||h.dynCd>0,tx:d?Math.round(d.tx||d.x):null,ty:d?Math.round(d.ty||d.y):null,hy:Math.round(h.y)}; });
  ok(r.thrown&&(r.ty==null||r.ty<r.hy),'폭탄 탭 = 적이 모인 쪽으로 자동 투척',r);
  await pg.evaluate(()=>{ for(let i=0;i<6;i++) __cg.step(0.05); }); await W(250);
  await pg.screenshot({path:SH+'05_gameplay_3buttons.png'});
  r=await pg.evaluate(()=>({btn:__j.ctBtns().length,old:['rl','punch'].some(id=>__j.ctBtns().find(b=>b.id===id))}));
  ok(r.btn===2&&!r.old,'장전·주먹 버튼 없음 (화면 조작은 스틱+2버튼)',r);
  // 4) 생포 → CAUGHT 도장 → 다음 수배·다음 길
  r=await pg.evaluate(()=>{ const out=__autoRun(); return {sc:__st.SC,toJ:!!document.getElementById('toJ'),t:document.getElementById('ov').innerText.replace(/\s+/g,' ').slice(0,200),c0:!!__j.save.j.caught[0],idx:__j.jIdx(),lv:__j.jLv(),xp:__j.save.j.xp,met:!!__j.save.j.met.jwi,stages:out.stages}; });
  ok(r.sc==='result'&&r.toJ&&r.c0&&r.idx===1&&/경험치 \+/.test(r.t),'첫 수배 생포 → 결과: 경험치 · CAUGHT · 길 지도로',r);
  ok(r.met&&/새 만남/.test(r.t),'쥐돌이를 잡으면 주인공 친구로 만나요',r.met);
  ok(r.xp>=140&&r.lv>=2,'경험치: 첫 생포 120 + 새 만남 20 (+ 새 무기 15씩) → 레벨 업',{xp:r.xp,lv:r.lv});
  await W(500); await pg.screenshot({path:SH+'06_result_xp.png'});
  r=await pg.evaluate(closeInfo); ok(r.btn==='toJ'&&r.full&&r.hit,'결과 화면 [길 지도로] 버튼 화면 안',r);
  await pg.evaluate(()=>document.getElementById('toJ').click()); await W(380);
  await pg.screenshot({path:SH+'07_caught_stamp_anim.png'});
  await W(1500); await pg.screenshot({path:SH+'08_caught_road_open.png'});
  r=await pg.evaluate(()=>({sc:__st.SC,anim:__j.J.anim&&__j.J.anim.k}));
  ok(r.sc==='journey','길 지도로 돌아와서 도장 애니메이션',r);
  await W(1200);
  r=await pg.evaluate(()=>({lvUp:!!document.getElementById('lvOk'),t:document.getElementById('ov').innerText.replace(/\s+/g,' ').slice(0,120)}));
  ok(r.lvUp&&/Lv2/.test(r.t)&&/샛길/.test(r.t),'레벨 업 알림 (Lv2 · 샛길 열림)',r);
  await pg.screenshot({path:SH+'09_levelup.png'});
  r=await pg.evaluate(closeInfo); ok(r.full&&r.hit,'레벨 업 [좋아요] 화면 안',r);
  await pg.evaluate(()=>{ while(document.getElementById('lvOk')) document.getElementById('lvOk').click(); }); await W(200);
  await pg.screenshot({path:SH+'10_journey_after1.png'});
  // 지도 탭: 다음 수배 전단 → 출발 안내
  r=await pg.evaluate(()=>{ const j=__j, x=j.jX(1)-j.J.cx, y=j.jRoadY(j.jX(1))-46+38; const cv=document.querySelector('canvas'), R=cv.getBoundingClientRect(), S=__st; const sx=R.height/400, sy=R.height/400;
    const ev=(t)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:3,pointerType:'touch',clientX:R.left+x*sx,clientY:R.top+y*sy,bubbles:true,isPrimary:true})); ev('pointerdown'); ev('pointerup');
    return {st:!!document.getElementById('jStart'),t:document.getElementById('ov').innerText.slice(0,40)}; });
  ok(r.st&&/빈털터리 밥/.test(r.t),'지도에서 다음 전단을 누르면 수배 안내 (출발 · 닫기)',r);
  r=await pg.evaluate(closeInfo); ok(r.full&&r.hit,'수배 안내 닫기 화면 안',r);
  await pg.evaluate(()=>document.getElementById('bClose').click());
  // 끌어서 둘러보기
  r=await pg.evaluate(()=>{ const cv=document.querySelector('canvas'), R=cv.getBoundingClientRect(), S=__st; const sx=R.height/400, sy=R.height/400; const c0=__j.J.cx;
    const ev=(t,x)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:4,pointerType:'touch',clientX:R.left+x*sx,clientY:R.top+200*sy,bubbles:true,isPrimary:true})); ev('pointerdown',600); ev('pointermove',400); ev('pointerup',400);
    const c1=__j.J.cx; __j.J.cx=c0; return {c0:Math.round(c0),c1:Math.round(c1),ov:document.getElementById('ov').classList.contains('show')}; });
  ok(r.c1>r.c0+150&&!r.ov,'지도를 옆으로 끌어서 길 둘러보기 (탭으로 안 열림)',r);
  // 5) 샛길: 보물 상자 → 랜턴
  r=await pg.evaluate(()=>{ const xp0=__j.save.j.xp; const sd=__j.J_SIDE[0]; __j.jSideOv(sd); const has=!!document.getElementById('jOpen'); document.getElementById('jOpen').click(); return {has,t:document.getElementById('ov').innerText.replace(/\s+/g,' ').slice(0,80),lan:__j.save.story.ev.lantern,done:!!__j.save.j.side.s0,dxp:__j.save.j.xp-xp0}; });
  ok(r.has&&r.lan&&r.done&&r.dxp===30,'샛길 보물 상자: 코인 · 경험치 30 · 광산 랜턴',r);
  await W(200); await pg.screenshot({path:SH+'11_side_treasure.png'});
  r=await pg.evaluate(closeInfo); ok(r.full&&r.hit,'보물 상자 닫기 화면 안',r);
  await pg.evaluate(()=>document.getElementById('bClose').click());
  // 두 번째 수배 생포 (출발 버튼으로)
  r=await pg.evaluate(()=>{ __j.jBountyOv(1); document.getElementById('jStart').click(); const sc=__st.SC; const o=__autoRun(); const t=!!document.getElementById('toJ'); const dbg={sc1:__st.SC,o,ov:document.getElementById('ov').innerText.slice(0,80)}; if(t) document.getElementById('toJ').click(); return {sc0:sc,t,idx:__j.jIdx(),dbg}; });
  ok(r.sc0==='battle'&&r.t&&r.idx===2,'두 번째 수배범도 생포 → 다음 수배 (3번째)',r);
  await pg.evaluate(()=>{ while(document.getElementById('lvOk')) document.getElementById('lvOk').click(); __j.J.flushAt=0; });
  // 샛길 동굴
  r=await pg.evaluate(()=>{ const sd=__j.J_SIDE[1]; const ok1=__j.jSideOpen(sd); __j.jSideOv(sd); const go=document.getElementById('jCave'); const dis=go.classList.contains('dis'); return {open:ok1,dis,t:document.getElementById('ov').innerText.slice(0,40)}; });
  ok(r.open&&!r.dis,'2번째 생포 뒤 샛길 동굴이 열리고 (랜턴 있음) 들어갈 수 있어요',r);
  await W(150); await pg.screenshot({path:SH+'12_side_cave_entry.png'});
  r=await pg.evaluate(closeInfo); ok(r.full&&r.hit,'동굴 입구 닫기 화면 안',r);
  r=await pg.evaluate(()=>{ document.getElementById('jCave').click(); const B=__st.B; const s3=__j.story3(); const m=B&&B.cave&&B.cave.m; const xp0=__j.save.j.xp;
    __autoBattle(); const b=document.getElementById('unOk')||document.getElementById('cvOut'); if(b) b.click(); return {m,s3,sc:__st.SC,done:!!__j.save.j.side.s1,dxp:__j.save.j.xp-xp0}; });
  ok(r.m==='dark'&&r.sc==='journey'&&r.done&&r.dxp>=60,'샛길 동굴 탐험 → 길 지도로 돌아와요 · 경험치 +60',r);
  // 동굴 안에서 포기해도 길 지도로
  r=await pg.evaluate(()=>{ __j.jStartCave(__j.J_SIDE[1]); const a=__st.SC; window.__freeze=false; return a; });
  await pg.evaluate(()=>{ __cg.togglePause?__cg.togglePause():document.getElementById('pauseB').click(); }); await W(150);
  r=await pg.evaluate(()=>{ const q=document.getElementById('quitB'); const t=q&&q.innerText; if(q) q.click(); window.__freeze=true; return {t,sc:__st.SC}; });
  ok(r.sc==='journey'&&/길 지도/.test(r.t||''),'동굴에서 포기 → 손해 없이 길 지도로',r);
  // 6) 차원의 문 자리 (준비 중)
  r=await pg.evaluate(()=>{ const j=__j.save.j; for(let i=0;i<5;i++) j.caught[i]=1; __j.toJourney(); __j.jSideOv(__j.J_SIDE[4]); return {t:document.getElementById('ov').innerText.replace(/\s+/g,' ').slice(0,90)}; });
  ok(/차원의 문/.test(r.t)&&/Lv7/.test(r.t),'차원의 문 자리: Lv7 전엔 안내만 (준비 중)',r);
  r=await pg.evaluate(closeInfo); ok(r.full&&r.hit,'차원의 문 닫기 화면 안',r);
  await pg.evaluate(()=>{ document.getElementById('bClose').click(); __j.save.j.pend=[]; __j.J.flushAt=0; __j.J.toast=null; __j.J.cx=Math.max(0,__j.jSideXY(__j.J_SIDE[4]).x-__j.W*0.5); }); await W(300);
  await pg.screenshot({path:SH+'13_side_branches_map.png'});
  // 7) 장 문: 2장은 Lv4 (지금 레벨이 모자라면 안내)
  r=await pg.evaluate(()=>{ const j=__j.save.j; j.caught={0:1,1:1,2:1}; j.xp=200; __j.toJourney(); const lv=__j.jLv(); const go=__j.jGo(3,true); const t=document.getElementById('ov').innerText.slice(0,60); document.getElementById('bClose').click(); return {lv,go,t,sc:__st.SC}; });
  ok(r.lv===3&&!r.go&&/Lv4/.test(r.t)&&r.sc==='journey','2장 협곡 길은 Lv4 부터 (안내 · 닫기)',r);
  await pg.evaluate(()=>{ __j.save.j.xp=390; __j.save.j.pend=[]; __j.toJourney(); }); 
  r=await pg.evaluate(()=>{ const go=__j.jGo(3,true); return {go,sc:__st.SC,t:__st.R&&__st.R.bounty.t}; });
  ok(r.go&&r.sc==='battle'&&r.t===2,'Lv4 가 되면 ★★ 협곡 수배 출발',r);
  await pg.evaluate(()=>{ __autoRun(); document.getElementById('toJ').click(); while(document.getElementById('lvOk')) document.getElementById('lvOk').click(); });
  // 8) 대전: Lv5 열림 · 친구방 Lv8 · 레벨 효과 없음
  r=await pg.evaluate(()=>{ const lv=__j.jLv(); __cg.showModes(); document.getElementById('mVs').click(); const solo=!!document.getElementById('tmSolo'); const nw=document.getElementById('tmNew'); return {lv,solo,room:nw&&nw.className,txt:nw&&nw.innerText}; });
  ok(r.lv>=5&&r.solo&&!/dis/.test(r.room)&&!/Lv8/.test(r.txt),'Lv5: 대전(AI) 열림 · 친구방 만들기도 열림 (v18-20: 대전은 처음부터)',r);
  await pg.screenshot({path:SH+'14_vs_open_lv5.png'});
  r=await pg.evaluate(()=>{ const S=__st; const sc=S.SC; const inB=__j.jDmgMul(); return {sc,mul:inB,code:!!document.getElementById('tmCode')}; });
  ok(r.mul===1&&r.code,'대전 화면에서 레벨 피해 보너스 없음 · 방 코드 참가 칸 있음',r);
  r=await pg.evaluate(()=>{ document.getElementById('tmSolo').click(); const s3=__j.story3(); return {sc:__st.SC,s3}; }); await W(600);
  r=await pg.evaluate(()=>({sc:__st.SC,s3:__j.story3(),mul:__j.jDmgMul(),btn:__j.ctBtns().map(b=>b.id).join()}));
  ok(!r.s3&&r.mul===1&&/rl/.test(r.btn),'3대3 대전은 예전 조작 그대로 · 레벨 효과 없음',r);
  await pg.evaluate(()=>{ try{ __tm&&__tm.tmQuit&&__tm.tmQuit(); }catch(e){} __cg.showModes(); });
  r=await pg.evaluate(()=>{ __j.save.j.xp=__j.J_NEED[7]; const lv=__j.jLv(); __cg.showModes(); document.getElementById('mVs').click(); const nw=document.getElementById('tmNew'); const res={lv,dis:/dis/.test(nw.className)}; document.getElementById('tmBack').click(); return res; });
  ok(r.lv===8&&!r.dis,'Lv8: 친구방 만들기 열림',r);
  // 스토리 레벨 피해 보너스 (스토리에서만)
  r=await pg.evaluate(()=>{ __j.save.j.xp=__j.J_NEED[4]; __j.jGo(0,true); const m=__j.jDmgMul(); __st.SC='title'; __st.B=null; return {m}; });
  ok(Math.abs(r.m-1.08)<1e-9,'스토리 전투: Lv5 = 피해 +8%',r);
  // 9) 주인공 고르기: 만난 친구만
  r=await pg.evaluate(()=>{ __j.toJourney(); __j.jHeroPick(); const pick=[...document.querySelectorAll('[data-jh]')].map(e=>e.dataset.jh); return {pick}; });
  ok(r.pick.includes('hero')&&r.pick.includes('jwi')&&!r.pick.includes('gugu'),'주인공 고르기: 판초 · 쥐돌이(만남)만 · 나머지는 길에서 만나요',r);
  await pg.screenshot({path:SH+'15_hero_pick.png'});
  r=await pg.evaluate(closeInfo); ok(r.full&&r.hit,'주인공 고르기 닫기 화면 안',r);
  await pg.evaluate(()=>{ document.querySelector('[data-jh="jwi"]').click(); document.getElementById('bClose').click(); });
  r=await pg.evaluate(()=>({ch:__j.jHeroCh()})); ok(r.ch==='jwi','쥐돌이를 주인공으로',r);
  await pg.evaluate(()=>{ __j.save.ch='hero'; });
  // 10) 마을: 출발은 길 지도로 · 수배판 = 재수배 · 건물은 내 레벨로
  r=await pg.evaluate(()=>{ __cg.toVillage(); while(document.getElementById('lvOk')) document.getElementById('lvOk').click(); const go=[...document.querySelectorAll('#panel .pb')].map(b=>b.innerText.replace(/\s+/g,' ')); __st.openBuilding?__st.openBuilding('board'):__cg.openBuilding('board');
    const bn=!!document.getElementById('bnGo'), names=__st.V.bounties.map(b=>b.name), caught=names.every(n=>__j.J_LIST.some(c=>c.name===n&&__j.save.j.caught[c.i])); document.getElementById('bClose').click(); return {go,bn,names,caught}; });
  ok(r.go.some(s=>/길 지도/.test(s))&&r.bn&&r.caught,'마을: [길 지도] 버튼 · 수배판은 잡은 현상범 재수배',r);
  // 11) 마이그레이션 (v14 저장)
  r=await pg.evaluate(()=>{ const S=__j.save; delete S.j; S.runs=5; S.story.legacy=true; S.story.bnt={done:{'꼬마 도둑 쥐돌이':1,'빈털터리 밥':2,'말썽쟁이 팬지':1,'선인장 샘':1},tier:{1:4,2:1},open:{}}; S.story.ev.caves=2; __j.jInit(); const j=S.j;
    return {caught:Object.keys(j.caught).map(Number).sort((a,b)=>a-b),xp:j.xp,lv:__j.jLv(),ctl:j.ctl,met:Object.keys(j.met).length,started:j.started}; });
  ok(r.started&&r.caught.join()==='0,1,2,3'&&r.ctl.roll&&r.ctl.dyn&&r.met>=11&&r.lv>=5,'v14 저장 → 생포 도장 · 경험치 다시 계산 · 버튼 다 보임 · 캐릭터 안 뺏음',r);
  // 12) 휴대폰 844x390: 모든 새 창 닫기 보임
  const ovs=[['오프닝',()=>__j.jOpening()],['수배 안내',()=>{ __j.toJourney(); __j.jBountyOv(4); }],['보물',()=>__j.jSideOv(__j.J_SIDE[2])],['동굴',()=>__j.jSideOv(__j.J_SIDE[3])],['차원의 문',()=>__j.jSideOv(__j.J_SIDE[7])],['주인공',()=>__j.jHeroPick()],['레벨 업',()=>{ __j.save.j.pend=[5]; __j.jFlush(); }],['끝',()=>{ __j.toJourney(); document.getElementById('bClose')||0; }],['설정',()=>__cg.showSettings()]];
  for(const [n,f] of ovs){ await pg.evaluate(f); await W(80); const c=await pg.evaluate(closeInfo); if(n==='끝') continue; ok(c.show&&c.full&&c.hit,'844x390 '+n+' 창: 닫기 버튼 보이고 눌려요',c);
    await pg.evaluate(()=>{ const b=document.getElementById('bClose')||document.getElementById('lvOk'); if(b) b.click(); }); await W(60);
    const shown=await pg.evaluate(()=>document.getElementById('ov').classList.contains('show')&&!!document.getElementById('jGo'));
    ok(!shown||n==='설정','  ↳ 눌러서 닫힘 ('+n+')'); }
  // 설정: 3버튼 / 고급 조작
  r=await pg.evaluate(()=>{ __cg.showSettings(); const c=[...document.querySelectorAll('[data-jadv]')].map(e=>e.innerText); return {c}; });
  ok(r.c.join()==='3버튼,고급','설정: 스토리 조작 3버튼 / 고급',r);
  await pg.screenshot({path:SH+'16_settings.png'});
  await pg.evaluate(()=>document.getElementById('bClose').click());
  // 지도 전체 캡처 (2장 근처)
  await pg.evaluate(()=>{ __j.toJourney(); __j.J.cx=__j.jX(3)-300; }); await W(300); await pg.screenshot({path:SH+'17_journey_ch2.png'});
  await pg.evaluate(()=>{ __j.J.cx=__j.jX(10)-300; }); await W(300); await pg.screenshot({path:SH+'18_journey_legend.png'});
  // 12b) 추적 지도 이벤트: 상점 마차 · 모닥불 · 강화 카드 (수배 한 판 중간)
  r=await pg.evaluate(()=>{ window.__jFast=true; __j.jGo(0,true); const st=__st.R.stage; __st.R.coins=29; __st.R.hp=__cg.maxHpNow(); __cg.showShop();
    return {sc:__st.SC,st,leave:(document.getElementById('bClose')||{}).innerText,ji:__st.R.jIdx}; });
  ok(r.sc==='shop'&&/떠나기/.test(r.leave||''),'수배의 길 상점 마차: 돈이 부족해도 떠나기가 있어요',r);
  { const c=await pg.evaluate(closeInfo); ok(c.btn==='bClose'&&c.full&&c.hit,'수배의 길 상점 마차 떠나기 화면 안',c); }
  await W(250); await pg.screenshot({path:'/workspace/healngun-western-demo/v17/shots/fix/journey_shop_after.png'});
  r=await pg.evaluate(()=>{ const st=__st.R.stage; document.getElementById('ov').click(); return {show:document.getElementById('ov').classList.contains('show'),sc:__st.SC,st,st1:__st.R.stage,ji:__st.R.jIdx}; });
  ok(!r.show&&r.sc==='battle'&&r.st1===r.st+1&&r.ji===0,'수배의 길 상점 배경 클릭 → 같은 수배의 다음 전투',r);
  r=await pg.evaluate(()=>{ const st=__st.R.stage; __cg.showCamp(); const vis=!!document.getElementById('bClose'); document.getElementById('bClose').click(); return {vis,sc:__st.SC,ok:__st.R.stage===st+1}; });
  ok(r.vis&&r.sc==='battle'&&r.ok,'수배의 길 모닥불 떠나기 → 다음 전투',r);
  r=await pg.evaluate(()=>{ __cg.toCards(); const n=document.querySelectorAll('[data-card]').length; document.querySelector('[data-card]').click(); return {n,sc:__st.SC,show:document.getElementById('ov').classList.contains('show')}; });
  ok(r.n>=1&&r.sc==='map'&&!r.show,'수배의 길 강화 카드 고르기 → 추적 지도로',r);

  // 13) 금지어
  const html=fs.readFileSync('/workspace/healngun-western-demo/v17/index.html','utf8'); const BAN=[String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)]; ok(!BAN.some(w=>html.includes(w)),'금지어 없음');
  ok(A.errs.filter(e=>!/favicon|manifest|serviceWorker|Failed to load resource|ERR_FILE/.test(e)).length===0,'콘솔 에러 없음',A.errs.slice(0,5));
  await A.br.close();
  // 14) 데스크톱 1280x720: 지도 · 3버튼 (키보드)
  const D=await L.launch({journey:true,story:true,jMap:true,vp:{width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false}}); const dp=D.pg;
  await fresh(dp);
  r=await dp.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); document.getElementById('jGo').click(); window.__freeze=true; const S=__st; S.save.j.ctl.roll=true; S.save.j.ctl.dyn=true; return {sc:S.SC,btn:__j.ctBtns().length}; });
  await dp.keyboard.down('d'); await dp.evaluate(()=>{ const x0=__st.B.hero.x; for(let i=0;i<10;i++) __cg.step(0.05); window.__dx=__st.B.hero.x-x0; }); await dp.keyboard.up('d');
  await dp.keyboard.press('Space'); r.roll=await dp.evaluate(()=>__st.B.hero.roll>0||__st.B.hero.rollCd>0); r.dx=await dp.evaluate(()=>Math.round(window.__dx));
  ok(r.sc==='battle'&&r.btn===2&&r.dx>20&&r.roll,'PC: WASD 이동 · Space 구르기 (3버튼 모드)',r);
  await dp.evaluate(()=>{ for(let i=0;i<4;i++) __cg.step(0.05); }); await W(200); await dp.screenshot({path:SH+'19_desktop_battle.png'});
  await dp.evaluate(()=>{ __st.SC='title'; __j.toJourney(); }); await W(300); await dp.screenshot({path:SH+'20_desktop_journey.png'});
  r=await dp.evaluate(()=>{ window.__jFast=true; __j.jGo(0,true); __st.R.coins=29; __cg.showShop(); return {leave:(document.getElementById('bClose')||{}).innerText}; });
  ok(/떠나기/.test(r.leave||''),'PC 상점 마차 떠나기 버튼',r);
  { const c=await dp.evaluate(closeInfo); ok(c.full&&c.hit,'PC 상점 마차 떠나기 화면 안',c); }
  await W(200); await dp.screenshot({path:'/workspace/healngun-western-demo/v17/shots/fix/desk_shop_journey.png'});
  await dp.evaluate(()=>document.getElementById('bClose').click());
  ok(await dp.evaluate(()=>__st.SC==='battle'),'PC 상점 떠나기 → 다음 전투');
  await D.br.close();
  console.log('\nRESULT',pass,'pass',fail,'fail');
  fs.writeFileSync('/workspace/healngun-western-demo/v17/test/out_journey.json',JSON.stringify({pass,fail}));
  process.exit(fail?1:0);
})();
