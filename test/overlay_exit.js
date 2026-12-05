// v14 마을 건물·도감·동굴 입구: 닫기/나가기가 짧은 화면에서도 바로 보이고, 눌러서 나올 수 있는지
const L=require('./lib.js');
const fs=require('fs');
const SH='/workspace/healngun-western-demo/v15/shots/fix/';
fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;
const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };

function measureFn(){
  const ov=document.getElementById('ov');
  const btn=document.getElementById('bClose')||document.getElementById('unOk')||document.getElementById('cvSkip')||document.getElementById('cvOut')||document.getElementById('lvOk');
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

  await A.br.close();

  // 새 저장 총포상
  const B=await L.launch({story:true});
  await B.pg.evaluate(()=>localStorage.clear()); await B.pg.reload(); await W(900);
  await B.pg.evaluate(()=>__cg.toVillage()); await W(250);
  await B.pg.evaluate(()=>__cg.openBuilding('gunshop')); await W(250);
  m=await B.pg.evaluate(measureFn);
  ok(m.btn&&m.btn.fully&&m.btn.hitOk&&m.boardMax&&!m.ovCan, 'phone 새 저장 총포상 닫기가 화면 안에', {btn:m.btn,boardH:m.boardH,ovH:m.ovH,innCan:m.innCan});
  await B.pg.screenshot({path:SH+'phone_new_gunshop_after.png'});
  const box=await B.pg.evaluate(()=>{ const el=document.getElementById('bClose'); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
  await B.pg.touchscreen.tap(box.x, box.y); await W(200);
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
  await C.br.close();

  const errs=A.errs||[];
  console.log('\n결과: '+pass+' 통과 / '+fail+' 실패');
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(2); });
