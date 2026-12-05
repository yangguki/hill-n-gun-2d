// v17 떠돌이 상점 마차: 총 · 모자 · 옷 · 신발 사기 · 가방 팔기 · 가격표 · 재고 갱신 · 844×390 닫기
const L=require('./lib.js'), H=require('./story_lib.js');
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f) f(); __w.stepWild(0.025); } return __w.WD; };`;
const info=()=>{ const ov=document.getElementById('ov'), R=ov.getBoundingClientRect(), b=document.getElementById('bClose'); if(!b||!ov.classList.contains('show')) return {show:ov.classList.contains('show')}; const r=b.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return {show:true,full:r.top>=R.top-2&&r.bottom<=R.bottom+2&&r.left>=0&&r.right<=innerWidth&&r.height>8,hit:!!(hit&&(hit===b||b.contains(hit))),x:r.left+r.width/2,y:r.top+r.height/2}; };
(async()=>{
  const A=await L.launch({journey:true,story:true}); const pg=A.pg; let r;
  await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM);
  await pg.evaluate(()=>{ window.__wLog=[]; window.__freeze=true; __cg.showModes(); document.getElementById('mCamp').click(); document.getElementById('bClose').click(); });
  const open=()=>pg.evaluate(()=>{ const p=__w.W_SHOP[0]; __w.tp(p[0],p[1]+300); __ws(0.1); __w.tp(p[0],p[1]+10); __ws(0.1); return !!document.getElementById('gShop'); });
  // 가격표
  r=await pg.evaluate(()=>{ const m=(s,g,t,k)=>__w.gBuyP(__w.gMk(s,g,t,k)); return {hat1:m('hat',0,1),gun0:m('gun',0,1,'revolver'),hat2:m('hat',0,2),hatH:m('hat',1,1),gunH:m('gun',1,1,'revolver'),s0:__w.gSellP(__w.gMk('hat',0,1)),sg:__w.gSellP(__w.gMk('gun',0,1,'revolver')),sl:__w.gSellP(__w.gMk('hat',4,4)),slg:__w.gSellP(__w.gMk('gun',4,1,'rifle'))}; });
  ok(r.hat1===60&&r.gun0===90&&r.hat2===120&&r.hatH===180&&r.gunH===270,'사는 값: 일반 T1 $60 · 총 $90 · T2 $120 · 고급 $180 · 고급 총 $270',r);
  ok(r.s0===10&&r.sg===20&&r.sl===12000&&r.slg===2500,'파는 값: 일반 $10 · 총 $20 · 전설 T4 $12000 · 전설 총 $2500',r);
  // 재고
  ok(await open(),'마차에 닿으면 상점이 열려요');
  r=await pg.evaluate(()=>{ const S=__w.gShopStock(0); return {sl:S.items.map(i=>i.s).join(','),g:S.items.map(i=>i.g),today:S.items.filter(i=>i.today).length,txt:document.getElementById('gShop').innerText.includes('오늘의 고급')}; });
  ok(/^gun,hat,cloth,shoe,/.test(r.sl)&&r.g.slice(0,4).every(g=>g===0)&&r.g[4]===1&&r.today===1&&r.txt,'재고: 일반 총 · 모자 · 옷 · 신발 + 오늘의 고급 1개',r);
  ok(r.g.every(g=>g<=1),'영웅 · 전설은 상점에서 안 팔아요',r.g);
  // 돈 부족
  r=await pg.evaluate(()=>{ __j.save.bank=30; __w.gShopOv('buy'); document.querySelector('[data-wg="1"]').click(); return {bag:__w.G.bag.length,bank:__j.save.bank,no:document.querySelector('[data-wg="1"]').classList.contains('no')}; });
  ok(r.bag===0&&r.bank===30&&r.no,'돈이 모자라면 못 사요 (회색)',r);
  // 사기 → 매진 · 자동 판매 켜도 산 일반은 안 팔려요
  r=await pg.evaluate(()=>{ __j.save.bank=500; __w.G.auto=true; document.querySelector('[data-wg="1"]').click(); const S=__w.gShopStock(0); const b=document.querySelector('[data-wg="1"]'); return {bag:__w.G.bag.length,s:__w.G.bag[0]&&__w.G.bag[0].s,bank:__j.save.bank,sold:!!S.sold[1],dis:b.classList.contains('no')||/팔렸|매진/.test(b.innerText)}; });
  ok(r.bag===1&&r.s==='hat'&&r.bank===440&&r.sold&&r.dis,'모자 $60에 사서 가방으로 · 그 칸은 매진',r);
  r=await pg.evaluate(()=>{ __w.G.auto=false; return true; });
  // 장착
  r=await pg.evaluate(()=>{ const it=__w.G.bag[0]; const res=__w.gEquip(it.id); return {res,hat:__w.G.eq.hat&&__w.G.eq.hat.n}; });
  ok(r.res==='ok'&&r.hat,'산 모자 장착',r);
  // 팔기 탭
  r=await pg.evaluate(()=>{ __w.G.bag.push(__w.gMk('shoe',2,1)); __w.gShopOv('sell'); const n=document.querySelectorAll('[data-gs]').length; const id=__w.G.bag[0].id; document.querySelector('[data-gs="'+id+'"]').click(); const t=document.getElementById('ov').innerText; const b0=__j.save.bank; document.getElementById('gSellOk').click(); return {n,ask:/팔까요/.test(t),got:__j.save.bank-b0,left:__w.G.bag.length}; });
  ok(r.n===1&&r.ask&&r.got===150&&r.left===0,'팔기 탭: 고르고 [팔기] → 희귀 T1 신발 +$150',r);
  // 호루라기
  r=await pg.evaluate(()=>{ __w.gShopOv('buy'); const b0=__j.save.bank; document.querySelector('[data-ws="whistle"]').click(); return {wh:__w.G.wh,paid:b0-__j.save.bank}; });
  ok(r.wh===1&&r.paid===40,'귀환 호루라기 $40',r);
  // 닫기 3가지
  for(const how of ['tap','backdrop','escape']){
    await open(); const m=await pg.evaluate(info);
    if(how==='tap'){ ok(m.full&&m.hit,'상점 [떠나기] 버튼이 844×390 화면 안 · 눌려요',m); await pg.touchscreen.tap(m.x,m.y); }
    else if(how==='backdrop') await pg.evaluate(()=>document.getElementById('ov').dispatchEvent(new MouseEvent('click',{bubbles:true})));
    else await pg.keyboard.press('Escape');
    await W(120); r=await pg.evaluate(()=>({ov:document.getElementById('ov').classList.contains('show'),sc:__cg.SC}));
    ok(!r.ov&&r.sc==='wild','상점 닫기 ('+how+') → 황야 그대로',r);
  }
  // 재고 갱신: 수배범 생포 수가 바뀌면 새 재고
  r=await pg.evaluate(()=>{ const k0=__w.gShopStock(0).key; __j.save.j.caught[0]=1; const S=__w.gShopStock(0); return {k0,k1:S.key,sold:Object.keys(S.sold).length}; });
  ok(r.k0!==r.k1&&r.sold===0,'수배범을 잡으면 마차 재고가 새로 들어와요',r);
  ok(A.errs.filter(e=>/pageerror/.test(e)).length===0,'페이지 오류 없음',A.errs.slice(0,5));
  console.log('\nRESULT shop: '+pass+' pass, '+fail+' fail'); await A.br.close(); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
