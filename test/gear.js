// v17 장비 · 가방 · 상점 · 보증 · 대전 능력 OFF · v16 이어하기
const L=require('./lib.js'), H=require('./story_lib.js'), fs=require('fs');
const SH='/workspace/healngun-western-demo/v17/shots/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f) f(); __w.stepWild(0.025); } return __w.WD; };`;
function closeInfo(){ const ov=document.getElementById('ov'), R=ov.getBoundingClientRect(); const b=document.getElementById('bClose');
  if(!b||!ov.classList.contains('show')) return {show:ov.classList.contains('show'),btn:null};
  const r=b.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
  return {show:true,btn:b.id,full:r.top>=R.top-2&&r.bottom<=R.bottom+2&&r.left>=R.left-2&&r.right<=R.right+2&&r.height>8,hit:!!(hit&&(hit===b||b.contains(hit)))}; }
async function fresh(pg){ await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(()=>{ window.__wLog=[]; window.__gLog=[]; window.__freeze=true; }); }
const shot=async(pg,n)=>{ await pg.evaluate(()=>{ window.__freeze=false; }); await W(220); await pg.evaluate(()=>{ window.__freeze=true; }); await pg.screenshot({path:SH+n}); };
(async()=>{
  const A=await L.launch({journey:true,story:true}); const pg=A.pg; let r;
  await fresh(pg);
  await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); document.getElementById('bClose').click(); });
  // 1) 슬롯 5 · 가방 20 · 등급 5 · 빨강 없음
  r=await pg.evaluate(()=>{ const G=__w.G, cols=__w.G_GR.map(q=>q.c), names=__w.G_GR.map(q=>q.n); return {v:G.v,bag:G.bag.length,max:__w.gBagMax(),eq:Object.keys(G.eq).sort(),cols,names,red:cols.some(c=>{ const n=parseInt(c.slice(1),16), r=(n>>16)/255, g=((n>>8)&255)/255, b=(n&255)/255, mx=Math.max(r,g,b), mn=Math.min(r,g,b), d=mx-mn; if(d<0.15) return false; let h= mx===r?((g-b)/d)%6 : mx===g?(b-r)/d+2:(r-g)/d+4; h=(h*60+360)%360; return h<25||h>335; })}; });
  ok(r.eq.join(',')==='acc,cloth,gun,hat,shoe'&&r.max===20&&r.names.join(',')==='일반,고급,희귀,영웅,전설','슬롯 5칸 · 가방 20 · 등급 일반~전설',r);
  ok(!r.red&&r.cols[4]==='#ffc247','등급 색에 빨강 없음 (전설은 노랑 #ffc247)',r);
  // 2) 드롭 시뮬 10만 번 ±0.5%p
  r=await pg.evaluate(()=>{ const N=100000, tab=__w.G_TAB.f0, hit=[0,0,0,0,0]; for(let i=0;i<N;i++) hit[__w.gRollGrade(tab,0,0)]++; const pct=hit.map(v=>+(v/N*100).toFixed(3)); const exp=[80,18,2,0,0]; const okk=pct.every((p,i)=>Math.abs(p-exp[i])<=0.5); return {pct,exp,okk}; });
  ok(r.okk,'황야 일반 무리 드롭 표 ±0.5%p (시뮬 10만)',r);
  r=await pg.evaluate(()=>{ const N=100000, tab=__w.G_TAB.boss1, hit=[0,0,0,0,0]; for(let i=0;i<N;i++) hit[__w.gRollGrade(tab,0,0)]++; const pct=hit.map(v=>+(v/N*100).toFixed(3)); const exp=[0,0,55,38,7]; return {pct,exp,okk:pct.every((p,i)=>Math.abs(p-exp[i])<=0.5)}; });
  ok(r.okk,'보스 첫 처치 드롭 표 ±0.5%p',r);
  // 3) 보증 장치
  r=await pg.evaluate(()=>{ const G=__w.gInit(); G.pity={r:15,h:0,l:0}; const it=__w.gDrop('f0','field',1,{rnd:()=>0.99,noMat:1}); // 높은 난수여도 희귀 이상
    G.pity={r:0,h:60,l:0}; const it2=__w.gDrop('f0','field',1,{rnd:()=>0.99,noMat:1}); G.pity={r:0,h:0,l:250}; const it3=__w.gDrop('f0','field',1,{rnd:()=>0.99,noMat:1}); return {g:it.g,h:it2.g,l:it3.g}; });
  ok(r.g>=2&&r.h>=3&&r.l>=4,'보증: 희귀 15 · 영웅 60 · 전설 250',r);
  // 4) 장착 → 능력치 (체력 · 이동 · 막기)
  r=await pg.evaluate(()=>{ const G=__w.G; G.bag=[]; const hat=__w.gMk('hat',1,1), cloth=__w.gMk('cloth',1,1), shoe=__w.gMk('shoe',1,1); G.bag.push(hat,cloth,shoe);
    const r1=__w.gEquip(hat.id), r2=__w.gEquip(cloth.id), r3=__w.gEquip(shoe.id); const s=__w.gStats(), mh=__w.WD.h.maxHp; __w.gHeroSync(); return {r1,r2,r3,s,mh0:6,mh:__w.WD.h.maxHp,look:__w.gLook(),spd:s.mv}; });
  ok(r.r1==='ok'&&r.r2==='ok'&&r.r3==='ok'&&r.s.hp>=1&&r.s.mv>=2&&r.mh===6+r.s.hp,'장비 장착 → 체력 · 이동 반영 · look 생성',r);
  // 5) 가방 화면 · 844×390 닫기
  r=await pg.evaluate(()=>{ __w.gBagOv(null); const t=document.getElementById('ov').innerText; const ov=document.getElementById('ov'), R=ov.getBoundingClientRect(); const b=document.getElementById('bClose');
    const r=b.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    return {t:t.slice(0,120),full:r.top>=R.top-2&&r.bottom<=R.bottom+2&&r.left>=R.left-2&&r.right<=R.right+2&&r.height>8,hit:!!(hit&&(hit===b||b.contains(hit))),bagB:getComputedStyle(document.getElementById('bagB')).display!=='none'}; });
  ok(/장비 · 가방/.test(r.t)&&r.full&&r.hit,'가방 화면이 844×390에서 닫기 버튼이 화면 안',r);
  ok(r.bagB,'황야에서 가방 버튼이 보여요',r);
  await pg.evaluate(()=>{ const G=__w.G; [['gun',0,1,'shotgun'],['hat',2,2],['cloth',3,3],['shoe',4,4],['acc',1,1],['gun',3,2,'rifle'],['hat',0,1],['acc',4,4]].forEach(a=>G.bag.push(__w.gMk(a[0],a[1],a[2],a[3]))); __w.gBagOv(null); const c=document.querySelector('[data-gb]'); c&&c.click(); });
  await shot(pg,'05_gear_screen.png');
  await pg.evaluate(()=>{ __w.G.bag=[]; __w.gBagOv(null); });
  await pg.evaluate(()=>document.getElementById('bClose').click());
  // 6) 상점: 총 · 모자 · 옷 · 신발 사기 · 팔기 · 호루라기
  r=await pg.evaluate(()=>{ __j.save.bank=5000; const p=__w.W_SHOP[0]; __w.tp(p[0],p[1]+10); __ws(0.1); const t=document.getElementById('ov').innerText; const n=document.querySelectorAll('[data-wg]').length; const wh=document.querySelector('[data-ws="whistle"]'); return {t:t.slice(0,100),n,wh:!!wh}; });
  ok(r.n>=5&&r.wh&&/떠돌이 상점/.test(r.t),'마차: 소모품 + 총 · 모자 · 옷 · 신발 + 오늘의 고급',r);
  r=await pg.evaluate(()=>{ const el=document.querySelector('[data-wg="4"]'); if(el) el.click(); const G=__w.G; return {bag:G.bag.length,g:G.bag[0]&&G.bag[0].g,bank:Math.round(__j.save.bank)}; });
  ok(r.bag>=1&&r.g===1,'오늘의 고급 장비를 사서 가방에 넣어요',r);
  r=await pg.evaluate(()=>{ document.getElementById('gTabS').click(); const n=document.querySelectorAll('[data-gs]').length; const id=__w.G.bag[0].id; document.querySelector('[data-gs="'+id+'"]').click(); document.getElementById('gSellOk').click(); return {n,after:__w.G.bag.length,bank:Math.round(__j.save.bank)}; });
  ok(r.n>=1&&r.after===r.n-1,'가방 팔기 탭에서 장비를 팔 수 있어요',r);
  r=await pg.evaluate(()=>{ document.getElementById('gTabB').click(); const el=document.querySelector('[data-ws="whistle"]'); el&&el.click(); return {wh:__w.G.wh}; });
  ok(r.wh===1,'귀환 호루라기 $40에 사요',r);
  await pg.evaluate(()=>{ document.getElementById('bClose')&&document.getElementById('bClose').click(); const p=__w.W_SHOP[0]; __w.tp(p[0],p[1]+260); __ws(0.3); __w.tp(p[0],p[1]+10); __ws(0.1); if(!document.getElementById('gShop')) __w.gShopOv(); });
  await shot(pg,'06_shop.png');
  await pg.evaluate(()=>document.getElementById('bClose').click());
  // 7) 대전: 능력 OFF · 모습만 · NET_V 13
  r=await pg.evaluate(()=>{ const G=__w.G; G.eq.hat=__w.gMk('hat',4,4); G.eq.cloth=__w.gMk('cloth',3,3); G.eq.shoe=__w.gMk('shoe',2,2); G.eq.acc=__w.gMk('acc',2,2); G.eq.gun=__w.gMk('gun',4,1,'revolver'); G._c=null;
    const s=__w.gStats(), look=__w.gLook();
    __w._tset('VS',null); __w._tset('B',null); __w._tset('R',{bounty:{t:1},gun:'revolver',cards:{},upg:{}}); __w._tset('SC','battle');
    const mh=__w.maxHpNow(), dB=__w.gDmgB('revolver');
    __w._tset('SC','tm'); const mhT=__w.maxHpNow(), dT=__w.gDmgB('revolver');
    __w._tset('SC','vs'); __w._tset('VS',{}); const mhV=__w.maxHpNow(), dV=__w.gDmgB('revolver');
    __w._tset('VS',null); __w._tset('R',null); __w._tset('SC','wild');
    return {s,look,mh,dB,mhT,dT,mhV,dV,nv:__w.NV.NET_V,np:__w.NV.NET_PREFIX,tv:__w.NV.TM_V,tp:__w.NV.TM_PREFIX}; });
  ok(r.look&&r.look.h&&r.look.c&&r.look.s,'대전으로 보낼 모자 · 옷 · 신발 모습',r.look);
  ok(r.mh>r.mhT&&r.dB===1.5&&r.dT===1&&r.dV===1&&r.mhT===r.mhV,'스토리에선 장비 체력 · 전설 총 ×1.5, 대전(팀 · 1:1)에선 OFF',{mh:r.mh,mhT:r.mhT,mhV:r.mhV,dB:r.dB,dT:r.dT,dV:r.dV});
  ok(r.nv===13&&r.np==='hillngun-v17-'&&r.tv===17&&r.tp==='hillngun-v17t-','NET_V=13 · TM_V=17 (v16과 매칭 안 됨)',r);
  // 8) 실제 팀 대전 시작: 장비/레벨 있어도 내 파이터 능력치는 맨몸과 같아요
  const fx=async()=>{ await pg.evaluate(()=>{ __cg.showModes(); }); await W(150); await pg.evaluate(()=>document.getElementById('mVs').click()); await W(150); await pg.evaluate(()=>document.getElementById('tmSolo').click()); await W(300); await pg.evaluate(()=>document.getElementById('tmStart').click()); await W(500);
    return pg.evaluate(()=>{ const T=window.__tm.TM, f=T.F[T.my]; return {hp:f.hpMax,spd:f.spd,gun:f.gun&&f.gun.dmg,rate:f.gun&&f.gun.rate,roll:f.rollCdMax||f.rollCd0,look:f.look}; }); };
  await pg.evaluate(()=>{ __w.wStash&&__w.wStash(); __j.save.j.xp=99999; localStorage.setItem('hillNGunWestern.v3',JSON.stringify(__j.save)); }); await pg.reload(); await W(900);
  const geared=await fx();
  await pg.evaluate(()=>{ const X=window.__tm; let g=0; while(X.TM.phase!=='fight'&&g<800){ X.stepTM(1/40); g++; } for(let i=0;i<120;i++) X.stepTM(1/40); X.tdraw(); }); await W(150); await pg.screenshot({path:SH+'08_versus_look.png'});
  await pg.evaluate(()=>{ __j.save.j.xp=99999; __j.save.gear.eq={gun:null,hat:null,cloth:null,shoe:null,acc:null}; __j.save.gear.bag=[]; localStorage.setItem('hillNGunWestern.v3',JSON.stringify(__j.save)); });
  await pg.reload(); await W(900);
  const bare=await fx();
  ok(geared.hp===bare.hp&&geared.spd===bare.spd&&geared.gun===bare.gun&&geared.rate===bare.rate,'팀 대전: 장비 · 레벨 보너스 0 (맨몸과 같은 능력치)',{geared,bare});
  ok(geared.look&&geared.look.h&&!(bare.look&&bare.look.h),'팀 대전: 모자 · 옷 · 신발 모습만 따라가요',{g:geared.look,b:bare.look});
  await pg.evaluate(()=>{ const X=window.__tm; for(let i=0;i<400;i++) X.stepTM(1/40); X.tdraw(); });
  await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM);
  // 9) v16 저장 이어하기
  await pg.evaluate(()=>{ const raw=localStorage.getItem('hillNGunWestern.v3'); const s=JSON.parse(raw); delete s.gear; delete s.cave; s.bank=333; s.j={v:1,started:true,caught:{0:1},side:{},xp:50,met:{hero:1},ctl:{roll:true,dyn:true,move:1},tut:{move:1},pend:[],stampPend:-1}; s.w={v:1,map:'wild',x:400,y:1200,hp:5,camp:{map:'wild',x:390,y:1230},seen:{wild:{},star:{}},gate:{found:0,entered:0,hint:0},star:{boss:0,chest:0},kills:3,migr:0,lockSeen:[0]}; localStorage.setItem('hillNGunWestern.v3',JSON.stringify(s)); });
  await pg.reload(); await W(900); await pg.evaluate(H.helpers); await pg.evaluate(SIM); await pg.evaluate(()=>{ window.__freeze=true; });
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b) b.click(); return {bank:__j.save.bank,gear:!!__w.G&&__w.G.v===1,cave:!!__w.C&&__w.C.v===1,caught:!!__j.save.j.caught[0],xp:__j.save.j.xp,kills:__j.save.w.kills,map:__w.WD.map}; });
  ok(r.bank===333&&r.gear&&r.cave&&r.caught&&r.xp===50&&r.kills===3&&r.map==='wild','v16 저장에 gear · cave 를 붙여 이어해요 (코인 · 생포 · 경험치 유지)',r);
  ok(A.errs.filter(e=>/pageerror/.test(e)).length===0,'페이지 오류 없음',A.errs.slice(0,5));
  console.log('\nRESULT gear: '+pass+' pass, '+fail+' fail'); await A.br.close(); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
