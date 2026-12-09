// v14 마을 건물·도감·동굴 입구: 닫기/나가기가 짧은 화면에서도 바로 보이고, 눌러서 나올 수 있는지
const L=require('./lib.js');
const fs=require('fs');
const SH='/workspace/healngun-western-demo/v17/shots/fix/';
fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;
const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };

function measureFn(){
  const ov=document.getElementById('ov');
  const btn=document.getElementById('bClose')||document.getElementById('unOk')||document.getElementById('cvSkip')||document.getElementById('cvOut')||document.getElementById('lvOk')||document.getElementById('toJ')||document.getElementById('toVil')||document.querySelector('[data-card]');
  const app=document.getElementById('app');
  const ovR=ov.getBoundingClientRect();
  const vis=el=>{
    if(!el) return null;
    const r=el.getBoundingClientRect();
    const x=r.left+r.width/2, y=r.top+r.height/2;
    const hit=document.elementFromPoint(x,y);
    const fully=r.top>=ovR.top-2 && r.bottom<=ovR.bottom+2 && r.left>=ovR.left-2 && r.right<=ovR.right+2 && r.width>8 && r.height>8;
    return {id:el.id, txt:(el.innerText||'').replace(/\s+/g,' ').slice(0,24),
      top:+(r.top-ovR.top).toFixed(1), bot:+(ovR.bottom-r.bottom).toFixed(1),
      h:+r.height.toFixed(1), fully,
      hit:hit?(hit.id||hit.className||hit.tagName):null,
      hitOk:!!(hit&&(hit===el||el.contains(hit)||hit.contains(el)))};
  };
  const board=ov.querySelector('.board,.card');
  const inn=ov.querySelector('.boardIn');
  return {
    ovClass:ov.className,
    ovH:ov.clientHeight, ovScroll:ov.scrollHeight, ovCan:ov.scrollHeight>ov.clientHeight+2,
    boardH:board&&board.offsetHeight, boardMax:board&&board.offsetHeight<=ov.clientHeight+2,
    innCan:!!(inn&&inn.scrollHeight>inn.clientHeight+2),
    btn:vis(btn), hasPin:!!inn
  };
}

async function rich(pg){
  await pg.evaluate(()=>localStorage.clear());
  await pg.reload(); await W(900);
  await pg.evaluate(()=>{
    const S=__st, C=__cg, s=S.save.story;
    S.save.bank=99999; s.prosper=1200; s.bnt.tier={1:1,2:1,3:1};
    for(const b of ['store','smith','saloon','sheriff','museum']) S.save.build[b]=true;
    for(const b of ['board','gunshop','store','smith','saloon','sheriff','museum']) s.bld[b]=3;
    for(const id of ['shotgun','rifle','lasso','gold','storm','steel','silver','coach','whip','shoe','derri','buffalo']) S.stUnlock(id,'t');
    s.pend=[]; C.toVillage();
  });
  await W(300);
}

(async()=>{
  const A=await L.launch({story:true}); // 844x390 touch
  await rich(A.pg);
  const ids=['gunshop','board','store','smith','saloon','sheriff','museum'];
  for(const id of ids){
    await A.pg.evaluate(id=>__cg.openBuilding(id), id);
    await W(250);
    const m=await A.pg.evaluate(measureFn);
    ok(m.btn&&m.btn.fully&&m.btn.hitOk, 'phone '+id+' 닫기가 화면 안에 바로 보임 · 위에 가리는 것 없음', m.btn);
    ok(m.boardMax&&!m.ovCan, 'phone '+id+' 판이 화면 높이를 넘지 않음 (안쪽만 스크롤)', {boardH:m.boardH,ovH:m.ovH,ovCan:m.ovCan,innCan:m.innCan,pin:m.hasPin});
    await A.pg.screenshot({path:SH+'phone_'+id+'_after.png'});
    const box=await A.pg.evaluate(()=>{ const el=document.getElementById('bClose'); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
    await A.pg.touchscreen.tap(box.x, box.y); await W(200);
    const closed=await A.pg.evaluate(()=>!document.getElementById('ov').classList.contains('show'));
    ok(closed, 'phone '+id+' 닫기를 손가락으로 누르면 마을로 돌아옴');
  }
  // 도감
  await A.pg.evaluate(()=>{ __cg.openBuilding('gunshop'); document.getElementById('toCodex').click(); });
  await W(250);
  let m=await A.pg.evaluate(measureFn);
  ok(m.btn&&m.btn.fully&&m.btn.hitOk&&m.boardMax&&!m.ovCan, 'phone 도감 닫기가 화면 안에', {btn:m.btn,boardH:m.boardH,ovH:m.ovH});
  await A.pg.screenshot({path:SH+'phone_codex_after.png'});
  await A.pg.click('#bClose'); await W(200);
  const back=await A.pg.evaluate(()=>!!document.getElementById('toCodex')&&!!document.getElementById('bClose'));
  ok(back, 'phone 도감 닫기 → 총포상으로 돌아옴');
  await A.pg.click('#bClose'); await W(150);

  // 배경을 눌러도 닫힘
  await A.pg.evaluate(()=>__cg.openBuilding('gunshop')); await W(150);
  await A.pg.evaluate(()=>document.getElementById('ov').click()); await W(150);
  ok(await A.pg.evaluate(()=>!document.getElementById('ov').classList.contains('show')), 'phone 총포상: 어두운 배경을 누르면 닫힘');

  // Escape
  await A.pg.evaluate(()=>__cg.openBuilding('gunshop')); await W(150);
  await A.pg.keyboard.press('Escape'); await W(150);
  ok(await A.pg.evaluate(()=>!document.getElementById('ov').classList.contains('show')), 'phone 총포상: Escape 로 닫힘');

  // 동굴 입구
  await A.pg.evaluate(()=>{
    const S=__st,C=__cg; C.toVillage(); S.V.sel=0; C.startRun();
    window.__caveForce=true; S.R.caveReg={}; S.stCaveRoll(C.STAGES[0]); window.__caveForce=false;
    C.toMap(); if(S.R.caveOffer) S.caveIntro();
  });
  await W(250);
  m=await A.pg.evaluate(measureFn);
  ok(m.btn&&m.btn.fully&&m.btn.hitOk&&m.boardMax, 'phone 동굴 입구 지나치기가 화면 안에', m.btn);
  await A.pg.screenshot({path:SH+'phone_cave_intro_after.png'});
  await A.pg.click('#cvSkip'); await W(200);
  ok(await A.pg.evaluate(()=>!document.getElementById('ov').classList.contains('show')||window.__cg.SC!=='shop'), 'phone 동굴 지나치기 → 나옴');

  let box, left;
  // 상점 마차 · 강화 카드 · 모닥불 · 결과 (추적 지도 이벤트 — 예전엔 떠나기가 패널에만 있어 가렸음)
  await A.pg.evaluate(()=>{
    const S=__st,C=__cg; C.toVillage(); C.startRun();
    S.R.coins=29; S.R.hp=C.maxHpNow(); window.__st0=S.R.stage;
    C.showShop();
  });
  await W(250);
  m=await A.pg.evaluate(measureFn);
  ok(m.btn&&m.btn.fully&&m.btn.hitOk&&m.boardMax&&!m.ovCan, 'phone 상점 마차 떠나기가 화면 안에', {btn:m.btn,boardH:m.boardH,ovH:m.ovH,innCan:m.innCan,pin:m.hasPin});
  ok(m.btn&&/떠나기/.test(m.btn.txt), 'phone 상점 마차 버튼이 떠나기', m.btn);
  const sold=await A.pg.evaluate(()=>[...document.querySelectorAll('[data-shop]')].every(b=>b.classList.contains('no')));
  ok(sold, 'phone $29로는 물건을 살 수 없음 · 떠나기가 출구');
  await A.pg.screenshot({path:SH+'phone_shop_after.png'});
  box=await A.pg.evaluate(()=>{ const el=document.getElementById('bClose'); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
  await A.pg.touchscreen.tap(box.x, box.y); await W(250);
  left=await A.pg.evaluate(()=>({show:document.getElementById('ov').classList.contains('show'),sc:window.__cg.SC,st:__st.R.stage,st0:window.__st0}));
  ok(!left.show&&left.sc==='battle'&&left.st===left.st0+1, 'phone 상점 떠나기 → 다음 전투로 이어짐', left);

  await A.pg.evaluate(()=>{ __st.R.coins=29; window.__st0=__st.R.stage; __cg.showShop(); }); await W(150);
  await A.pg.evaluate(()=>document.getElementById('ov').click()); await W(200);
  left=await A.pg.evaluate(()=>({show:document.getElementById('ov').classList.contains('show'),sc:window.__cg.SC,st:__st.R.stage,st0:window.__st0}));
  ok(!left.show&&left.sc==='battle'&&left.st===left.st0+1, 'phone 상점: 어두운 배경을 누르면 다음 전투로', left);

  await A.pg.evaluate(()=>{ window.__st0=__st.R.stage; __cg.showShop(); }); await W(150);
  await A.pg.keyboard.press('Escape'); await W(200);
  left=await A.pg.evaluate(()=>({show:document.getElementById('ov').classList.contains('show'),sc:window.__cg.SC,st:__st.R.stage,st0:window.__st0}));
  ok(!left.show&&left.sc==='battle'&&left.st===left.st0+1, 'phone 상점: Escape 로 다음 전투로', left);

  await A.pg.evaluate(()=>{ window.__st0=__st.R.stage; __cg.showCamp(); }); await W(250);
  m=await A.pg.evaluate(measureFn);
  ok(m.btn&&m.btn.fully&&m.btn.hitOk&&m.boardMax&&!m.ovCan, 'phone 모닥불 떠나기가 화면 안에', {btn:m.btn,boardH:m.boardH,ovH:m.ovH});
  await A.pg.screenshot({path:SH+'phone_camp_after.png'});
  box=await A.pg.evaluate(()=>{ const el=document.getElementById('bClose'); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
  await A.pg.touchscreen.tap(box.x, box.y); await W(250);
  left=await A.pg.evaluate(()=>({show:document.getElementById('ov').classList.contains('show'),sc:window.__cg.SC,st:__st.R.stage,st0:window.__st0}));
  ok(!left.show&&left.sc==='battle'&&left.st===left.st0+1, 'phone 모닥불 떠나기 → 다음 전투로', left);

  await A.pg.evaluate(()=>__cg.toCards()); await W(250);
  m=await A.pg.evaluate(measureFn);
  ok(m.btn&&m.btn.fully&&m.btn.hitOk&&m.boardMax&&!m.ovCan, 'phone 강화 카드가 화면 안에 바로 보임 (고르면 나가요)', {btn:m.btn,boardH:m.boardH,ovH:m.ovH,pin:m.hasPin});
  await A.pg.screenshot({path:SH+'phone_cards_after.png'});
  box=await A.pg.evaluate(()=>{ const el=document.querySelector('[data-card]'); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
  await A.pg.touchscreen.tap(box.x, box.y); await W(250);
  ok(await A.pg.evaluate(()=>window.__cg.SC==='map'&&!document.getElementById('ov').classList.contains('show')), 'phone 강화 카드 고르기 → 추적 지도로');

  await A.pg.evaluate(()=>__cg.toResult(false)); await W(250);
  m=await A.pg.evaluate(measureFn);
  ok(m.btn&&m.btn.fully&&m.btn.hitOk&&m.boardMax, 'phone 결과 화면 나가기 버튼이 화면 안에', m.btn);
  await A.pg.screenshot({path:SH+'phone_result_after.png'});
  box=await A.pg.evaluate(()=>{ const el=document.getElementById('toVil')||document.getElementById('toJ')||document.getElementById('bClose'); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
  await A.pg.touchscreen.tap(box.x, box.y); await W(250);
  ok(await A.pg.evaluate(()=>['village','journey'].includes(window.__cg.SC)&&!document.getElementById('ov').classList.contains('show')), 'phone 결과 나가기 → 마을 또는 길 지도');

  await A.br.close();

  // 새 저장 총포상
  const B=await L.launch({story:true});
  await B.pg.evaluate(()=>localStorage.clear()); await B.pg.reload(); await W(900);
  await B.pg.evaluate(()=>__cg.toVillage()); await W(250);
  await B.pg.evaluate(()=>__cg.openBuilding('gunshop')); await W(250);
  m=await B.pg.evaluate(measureFn);
  ok(m.btn&&m.btn.fully&&m.btn.hitOk&&m.boardMax&&!m.ovCan, 'phone 새 저장 총포상 닫기가 화면 안에', {btn:m.btn,boardH:m.boardH,ovH:m.ovH,innCan:m.innCan});
  await B.pg.screenshot({path:SH+'phone_new_gunshop_after.png'});
  const boxB=await B.pg.evaluate(()=>{ const el=document.getElementById('bClose'); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
  await B.pg.touchscreen.tap(boxB.x, boxB.y); await W(200);
  ok(await B.pg.evaluate(()=>!document.getElementById('ov').classList.contains('show')), 'phone 새 저장 총포상 탭해서 나옴');
  await B.br.close();

  // 데스크톱
  const C=await L.launch({story:true, vp:{width:1280,height:800,deviceScaleFactor:1,isMobile:false,hasTouch:false}});
  await rich(C.pg);
  await C.pg.evaluate(()=>__cg.openBuilding('gunshop')); await W(250);
  m=await C.pg.evaluate(measureFn);
  ok(m.btn&&m.btn.fully&&m.btn.hitOk&&m.boardMax, 'desk 총포상 닫기가 화면 안에', {btn:m.btn,boardH:m.boardH,ovH:m.ovH});
  await C.pg.screenshot({path:SH+'desk_gunshop_after.png'});
  await C.pg.click('#bClose'); await W(150);
  ok(await C.pg.evaluate(()=>!document.getElementById('ov').classList.contains('show')), 'desk 총포상 클릭해서 나옴');
  await C.pg.evaluate(()=>__cg.openBuilding('board')); await W(200);
  m=await C.pg.evaluate(measureFn);
  ok(m.btn&&m.btn.fully&&m.boardMax, 'desk 현상수배 닫기가 화면 안에', m.btn);
  await C.pg.screenshot({path:SH+'desk_board_after.png'});
  await C.pg.click('#bClose'); await W(150);

  await C.pg.evaluate(()=>{ const S=__st,C0=__cg; C0.toVillage(); C0.startRun(); S.R.coins=29; C0.showShop(); }); await W(250);
  m=await C.pg.evaluate(measureFn);
  ok(m.btn&&m.btn.fully&&m.btn.hitOk&&m.boardMax, 'desk 상점 마차 떠나기가 화면 안에', m.btn);
  await C.pg.screenshot({path:SH+'desk_shop_after.png'});
  await C.pg.click('#bClose'); await W(200);
  ok(await C.pg.evaluate(()=>window.__cg.SC==='battle'&&!document.getElementById('ov').classList.contains('show')), 'desk 상점 떠나기 → 다음 전투로');

  await C.pg.evaluate(()=>__cg.showCamp()); await W(200);
  m=await C.pg.evaluate(measureFn);
  ok(m.btn&&m.btn.fully&&m.boardMax, 'desk 모닥불 떠나기가 화면 안에', m.btn);
  await C.pg.screenshot({path:SH+'desk_camp_after.png'});
  await C.pg.click('#bClose'); await W(200);
  ok(await C.pg.evaluate(()=>window.__cg.SC==='battle'), 'desk 모닥불 떠나기 → 다음 전투로');

  await C.pg.evaluate(()=>__cg.toCards()); await W(200);
  m=await C.pg.evaluate(measureFn);
  ok(m.btn&&m.btn.fully&&m.boardMax, 'desk 강화 카드가 화면 안에', m.btn);
  await C.pg.screenshot({path:SH+'desk_cards_after.png'});
  await C.pg.evaluate(()=>document.querySelector('[data-card]').click()); await W(200);
  ok(await C.pg.evaluate(()=>window.__cg.SC==='map'), 'desk 강화 카드 고르기 → 추적 지도로');
  await C.br.close();

  const errs=A.errs||[];

  // v16 넓은 황야: 모든 새 판 (844x390 터치) — 버튼 탭 · 바깥 탭 · Escape
  const WX=await L.launch({journey:true,story:true}); const wp=WX.pg;
  await wp.evaluate(()=>localStorage.clear()); await wp.reload(); await W(900);
  await wp.evaluate(()=>{ window.__freeze=true; __cg.showModes(); document.getElementById('mCamp').click(); });
  const wInfo=()=>{ const ov=document.getElementById('ov'), R=ov.getBoundingClientRect(), b=document.getElementById('bClose'); if(!b||!ov.classList.contains('show')) return {show:ov.classList.contains('show'),btn:null}; const r=b.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return {show:true,btn:b.id,full:r.top>=R.top-2&&r.bottom<=R.bottom+2&&r.left>=0&&r.right<=innerWidth&&r.height>8,hit:!!(hit&&(hit===b||b.contains(hit))),x:r.left+r.width/2,y:r.top+r.height/2}; };
  const wOpen={
    opening:()=>{ __w.wOpening(); },
    town:()=>{ __w.toWild(); __w.near0=null; __w.WD.near=null; __w.tp(__w.W_TOWN.x,__w.W_TOWN.y+10); __w.stepWild(0.02); if(__w.WD.map==='town'){ __w.townTalkOv(__w.TOWN_NPC.findIndex(n=>n.id==='sheriff')); const w=__j.save.w; w.map='wild'; w.x=__w.W_TOWN.x+140; w.y=__w.W_TOWN.y+30; } }, // v18-10: 입구 → 먼지마을 안 · 보안관 카드
    shop:()=>{ __w.toWild(); __w.near0=null; __w.WD.near=null; __w.tp(__w.W_SHOP[0][0],__w.W_SHOP[0][1]+10); __w.stepWild(0.02); },
    camp:()=>{ __w.toWild(); __w.near0=null; __w.WD.near=null; __w.tp(__w.W_CAMP[0][0],__w.W_CAMP[0][1]); __w.stepWild(0.02); },
    hideout:()=>{ __w.toWild(); __w.near0=null; __w.WD.near=null; __w.tp(__w.W_HIDE[0][0],__w.W_HIDE[0][1]+10); __w.stepWild(0.02); },
    treasure:()=>{ __j.save.j.caught[0]=1; __w.toWild(); __w.near0=null; __w.WD.near=null; __w.tp(__w.W_SIDE.s0[0],__w.W_SIDE.s0[1]+10); __w.stepWild(0.02); },
    gate:()=>{ const j=__j.save.j; j.caught={0:1,1:1,2:1}; j.pend=[]; __j.save.w.gate.found=1; __w.toWild(); __w.near0=null; __w.WD.near=null; __w.tp(__w.W_GATE.x,__w.W_GATE.y+10); __w.stepWild(0.02); },
    pause:()=>{ __w.toWild(); __w.wPause(); },
    starBack:()=>{ __j.save.j.pend=[]; __w.wEnterStar(); __w.near0=null; __w.WD.near=null; __w.tp(__w.S_BACK.x,__w.S_BACK.y+10); __w.stepWild(0.02); },
    starChest:()=>{ __j.save.j.pend=[]; __j.save.w.star.boss=1; __j.save.w.star.chest=0; __j.save.w.gate.entered=1; __j.save.w.map='star'; __w.toWild(); __w.near0=null; __w.WD.near=null; const p=__w.wPois().find(q=>q.k==='schest'); __w.tp(p.x,p.y+10); __w.stepWild(0.02); },
    bag:()=>{ __w.toWild(); __w.gBagOv(null); },
    shopSell:()=>{ __w.toWild(); __w.WD.near='shop0'; __w.gShopOv('sell'); },
    caveEnt:()=>{ const C=__w.C; C.rum=1; C.found=1; __j.save.j.pend=[]; __w.wStash(); const w=__j.save.w; w.map='wild'; w.x=__w.CV_ENT.x; w.y=__w.CV_ENT.y+200; __w.toWild(); __w.near0=null; __w.WD.near=null; __w.tp(__w.CV_ENT.x,__w.CV_ENT.y+20); for(let i=0;i<4;i++) __w.stepWild(0.025); },
    caveStairs:()=>{ __j.save.j.pend=[]; if(__w.WD.map!=='cv1') __w.cvEnter(); else __w.toWild(); const D=__w.WD; D.en=[]; __w.near0=null; D.near=null; const S=__w.cvSpots(1); __w.tp(S.down.x,S.down.y); __w.stepWild(0.02); },
    caveCamp:()=>{ __j.save.j.pend=[]; __w.toWild(); const D=__w.WD; D.en=[]; __w.near0=null; D.near=null; const S=__w.cvSpots(1); __w.tp(S.camp.x,S.camp.y); __w.stepWild(0.02); },
    caveBag:()=>{ __j.save.j.pend=[]; __w.toWild(); __w.WD.en=[]; __w.gBagOv(null); },
    cavePause:()=>{ __j.save.j.pend=[]; __w.toWild(); __w.WD.en=[]; __w.wPause(); },
    dead:()=>{ __w.toWild(); __w.wDie(); }
  };
  for(const k of Object.keys(wOpen)){
    for(const how of ['tap','backdrop','escape']){
      try{ await wp.evaluate(`(${wOpen[k].toString()})()`); }catch(e){ ok(false,'황야 '+k+' 열기 오류 '+e.message.slice(0,80)); continue; } await W(k==='dead'?900:150);
      const lv=await wp.evaluate(()=>{ let n=0; while(document.getElementById('lvOk')&&n++<9) document.getElementById('lvOk').click(); return n; });
      if(lv) await wp.evaluate(`(${wOpen[k].toString()})()`), await W(k==='dead'?900:150);
      const m=await wp.evaluate(wInfo);
      if(how==='tap'){ ok(m.btn==='bClose'&&m.full&&m.hit,'황야 '+k+' 판: 닫기 버튼이 화면 안 · 눌려요',m); if(how==='tap'&&k!=='opening'&&k!=='dead') await wp.screenshot({path:SH+'wild_'+k+'.png'}); if(m.btn) await wp.touchscreen.tap(m.x,m.y); }
      else if(how==='backdrop') await wp.evaluate(()=>{ const o=document.getElementById('ov'); o.dispatchEvent(new MouseEvent('click',{bubbles:true})); });
      else await wp.keyboard.press('Escape');
      await W(120);
      const after=await wp.evaluate(()=>({ov:document.getElementById('ov').classList.contains('show'),sc:__cg.SC,p:document.getElementById('pauseB').textContent==='▶'}));
      ok(!after.ov&&after.sc==='wild'&&!after.p,'황야 '+k+' 판: '+how+' → 닫히고 황야 그대로',after);
    }
  }
  await WX.br.close();
  console.log('\n결과: '+pass+' 통과 / '+fail+' 실패');
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(2); });
