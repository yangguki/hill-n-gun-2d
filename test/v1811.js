// v18-11 길 싸움(사거리 교차로 · 황야/숲) · 빛줄기 자동 총(한 발씩 · 레벨로 빨라짐) · 다양한 무리(돌진·원거리·폭발·분열·소환)
// · 빈털터리 밥 아레나(태엽 장군 판 구도 · 예고 원) · 좋은 총 드롭 · 마을은 여전히 전투 없음 · 휴대폰 프레임 · 스크린샷(폰 844x390 + 데스크톱)
const L=require('./lib.js'), fs=require('fs');
const ROOT='/workspace/healngun-western-demo/v17/', SH=ROOT+'shots/v1811/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
const SIM=`window.__ws=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(f&&f()===true) break; __w.stepWild(0.025); } return __w.WD; };
window.__bs=(sec,f)=>{ let n=Math.round(sec/0.025); while(n-->0){ if(f&&f()===true) break; __boss.step(0.025); } return __boss.TB; };`;
const BAN=[String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)];
const NUM={};
async function run(vp,suf){
  const A=await L.launch({journey:true,story:true,act1:true,road:true,vp}); const pg=A.pg; let r; const errs=[];
  pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{ if(m.type()==='error'&&!/favicon|ERR_FILE|net::/.test(m.text())) errs.push(m.text()); }); pg.on('dialog',d=>d.accept());
  const boot=async()=>{ await pg.reload(); await W(900); await pg.evaluate(SIM); await pg.evaluate(()=>{ window.ovTxt=()=>document.getElementById('ov').innerText; window.__rdLog=[]; }); };
  const shot=async(n)=>{ await pg.evaluate(()=>{ if(__j.J) __j.J.toast=null; if(__w.WD) __w.WD.banner=null; }); await W(380); await pg.screenshot({path:SH+n+suf+'.png'}); };
  if(suf==='_phone'){
    const src=fs.readFileSync(ROOT+'index.html','utf8'), rd=fs.readFileSync(ROOT+'src/proad.js','utf8'), bb=fs.readFileSync(ROOT+'src/pbob.js','utf8');
    ok(/NET_V=13,/.test(src)&&/TM_V=17,/.test(src),'NET_V 13 · TM_V 17 그대로');
    ok(!BAN.some(w=>src.includes(w)||rd.includes(w)||bb.includes(w)),'금지어 없음 (index.html · proad.js · pbob.js)');
    ok(!/#e8573f|#ff3b30|#d22\b|#c00\b|crimson|blood|kenney|red cross/i.test(rd+bb),'새 그림에 빨간색 · 피 · 외부 에셋 없음');
    ok(/pyn\.js proad\.js pbob\.js pwmap\.js ptown\.js pact1\.js pa2\.js pa3\.js pbrawl\.js p7\.js/.test(fs.readFileSync(ROOT+'build.sh','utf8')),'build.sh 에 proad.js · pbob.js');
    ok(/CACHE='hng-v18-20'/.test(fs.readFileSync(ROOT+'sw.js','utf8')),'캐시 이름 hng-v18-20');
  }
  await pg.evaluate(()=>localStorage.clear()); await boot();
  // ---- 1) 마을은 여전히 전투 없음
  r=await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b) b.click(); __j.save.j.tut.move=1; window.__freeze=true; const D=__w.WD; let maxEn=0, sh=0; for(const p of [[900,700],[1300,560],[400,950],[1500,800]]){ __w.tp(p[0],p[1]); __ws(2,()=>{ maxEn=Math.max(maxEn,D.en.length); sh=Math.max(sh,D.sh.length+D.esh.length); }); } return {map:D.map,maxEn,sh,groups:D.groups.length,rd:!!D.rd}; });
  ok(r.map==='town'&&r.maxEn===0&&r.sh===0&&r.groups===0&&!r.rd,'먼지마을: 적 · 빛줄기 · 길 싸움 없음 (8초)',r);
  // ---- 2) 수배범 출발 → 사거리 길 싸움
  r=await pg.evaluate(()=>{ const w=__j.save.w; w.map='wild'; w.x=700; w.y=1200; __w.toWild({}); const i=__j.jIdx(); const go=__j.jGo(i); const D=__w.WD; return {go,i,map:D.map,rd:!!D.rd,b:D.rd&&D.rd.b,i2:D.rd&&D.rd.i,ban:D.banner&&D.banner.s,road:!!w.road,en0:D.en.length,obs:D.obs.L.length}; });
  ok(r.go&&r.rd&&r.map===r.b&&r.i2===r.i&&r.road,'은신처 「출발!」 → 사거리 길 싸움 지도로',r);
  ok(r.ban==='뜨거운 황야 길'||r.ban==='깊은 숲길','제목 배너: 뜨거운 황야 길 / 깊은 숲길',r.ban);
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, R=D.rd; let maxAlive=0; const kinds={}; __ws(30,()=>{ h.hp=h.maxHp; const a=D.en.filter(e=>e.rk&&!e.dead); maxAlive=Math.max(maxAlive,a.length); for(const e of a) kinds[e.rk]=1; if(R.wave>=1&&R.dirN.every(n=>n>=3)) return true; });
    const sp=window.__rdLog.filter(e=>e[0]==='spawn'); return {dirN:R.dirN,maxAlive,cap:__w.RD_CAP,kinds:Object.keys(kinds),wave:R.wave,kills:R.kills,sp:sp.length}; });
  ok(r.dirN.every(n=>n>=3),'무리가 위 · 아래 · 왼쪽 · 오른쪽 네 길 끝에서 모두 와요',r.dirN);
  ok(r.maxAlive<=r.cap+4,'화면 위 무리 수 상한 '+r.cap+' (+소환 꼬마 4) 지켜요',r);
  NUM.cap=r.cap; NUM.maxAlive=Math.max(NUM.maxAlive||0,r.maxAlive);
  await pg.evaluate(()=>{ const D=__w.WD; __ws(20,()=>{ D.h.hp=D.h.maxHp; const h=D.h; return D.en.filter(e=>e.rk&&!e.dead&&Math.abs(e.x-h.x)<380&&Math.abs(e.y-h.y)<190).length>=5; }); });
  await shot('01_desert_crossroads');
  // 스폰 위치는 길 끝
  r=await pg.evaluate(()=>{ const D=__w.WD; const C=__w.RD_C, M=__w.WMAPS[D.map]; const e0=__w.rdFoe('gob',24,C.y,{dir:0}); const ok1=e0.x<60; D.en=D.en.filter(e=>e!==e0); return {ok1,w:M.w,h:M.h}; });
  ok(r.ok1&&r.w===1800&&r.h===1200,'사거리 지도 1800×1200 · 길 끝에서 생겨요',r);
  // ---- 3) 무리 종류: 예고 → 공격
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, R=D.rd; R.left=0; R.gap=99; D.en=[]; D.esh=[]; __w.tp(900,600); h.fireCd=999; h.reload=999; const C={x:h.x,y:h.y};
    const out={};
    const b=__w.rdFoe('brute',C.x+200,C.y,{}); b.cd=0; let wind=0, dash=0, order=''; __ws(2.5,()=>{ h.hp=h.maxHp; h.inv=1; if(b.st==='wind'&&!wind){ wind=1; order+='w'; } if(b.st==='dash'&&!dash){ dash=1; order+='d'; } }); out.brute=order; D.en=[];
    const g=__w.rdFoe('gun',C.x+240,C.y,{}); g.cd=0; let ord2='', e0=D.esh.length; __ws(1.5,()=>{ h.hp=h.maxHp; if(g.st==='aim'&&!ord2.includes('a')) ord2+='a'; if(D.esh.length>e0&&!ord2.includes('s')) ord2+='s'; }); out.gun=ord2; D.en=[]; D.esh=[];
    const bm=__w.rdFoe('boom',C.x+60,C.y,{}); let ord3='', hp0=h.hp; h.inv=0; __ws(1.6,()=>{ if(bm.st==='fuse'&&!ord3.includes('f')) ord3+='f'; if(bm.dead&&!ord3.includes('x')) ord3+='x'; }); out.boom=ord3; out.boomHurt=hp0-h.hp; h.hp=h.maxHp; D.en=[];
    const sm=__w.rdFoe('sham',C.x+300,C.y,{}); sm.cd=0; let ord4=''; __ws(1.6,()=>{ h.hp=h.maxHp; h.inv=1; if(sm.st==='cast'&&!ord4.includes('c')) ord4+='c'; if(D.en.some(e=>e.rk==='imp')&&!ord4.includes('i')) ord4+='i'; }); out.sham=ord4; D.en=[];
    const sl=__w.rdFoe('slime',C.x+200,C.y,{}); __w.wKill(sl); out.split=D.en.filter(e=>e.rk==='slime'&&e.small&&!e.dead).length; D.en=[];
    return out; });
  ok(r.brute==='wd','돌진 마물: 노란 줄 예고(wind) → 돌진(dash)',r);
  ok(r.gun==='as','원거리: 조준 반짝(aim) → 탄 발사',r);
  ok(r.boom==='fx'&&r.boomHurt===1,'폭발: 노란 원 퓨즈 → 펑 (원 안이면 하트 1)',r);
  ok(r.sham==='ci','소환: 마법진 예고 → 꼬마 2마리',r);
  ok(r.split===2,'분열: 젤리를 잡으면 작은 젤리 2마리',r);
  // ---- 4) 빛줄기 자동 총
  r=await pg.evaluate(()=>{ const A=__w.wAutoRate, G={rate:3}; const lv=[1,3,5,8,10,15,20].map(l=>+A(G,l).toFixed(2)); const inc=lv.every((v,i)=>i===0||v>=lv[i-1]);
    const D=__w.WD, h=D.h; D.en=[]; D.sh=[]; const e=__w.rdFoe('slime',h.x+150,h.y,{}); e.hp=e.max=99999; e.spd=0; const n0=D.sh.length; __w.wFireAt(h,e.x,e.y,{dmg:6.5,pellets:5,spread:0.28,range:190,rate:1.5}); const one=D.sh.length-n0, bm=D.sh[D.sh.length-1].bm, dm=D.sh[D.sh.length-1].dmg; D.sh=[];
    return {lv,inc,one,bm,dm:+dm.toFixed(1),rev:+A({rate:3.4},1).toFixed(2),rev10:+A({rate:3.4},10).toFixed(2)}; });
  ok(r.one===1&&r.bm===1,'한 번에 한 발 (산탄총도 한 줄기 빛)',r);
  ok(r.inc&&r.lv[0]>=1.6&&r.lv[4]>r.lv[0]*1.6&&r.lv[6]<=6.5,'레벨이 오를수록 빨라져요 (Lv1→10 ×1.6 이상 · 상한 6.5/초)',r.lv);
  NUM.rate=r;
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, j=__j.save.j, x0=j.xp; const cnt=(xp)=>{ j.xp=xp; D.en=[]; D.sh=[]; __w.tp(900,600); h.fireCd=0; h.reload=0; const e=__w.rdFoe('slime',h.x+150,h.y,{}); e.hp=e.max=1e9; e.spd=0; const s0=D.shots; __ws(6,()=>{ h.hp=h.maxHp; e.x=h.x+150; e.y=h.y; e.hp=1e9; }); return D.shots-s0; };
    const a=cnt(0), b=cnt(__j.J_NEED[9]||99999); j.xp=x0; D.en=[]; return {lv1:a,lv10:b}; });
  ok(r.lv10>=r.lv1*1.4&&r.lv1>=8,'실제 사격: Lv10이 Lv1보다 6초에 40%+ 더 쏴요',r);
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.en=[]; D.sh=[]; D.fx=[]; window.__hitLog=[]; __w.tp(900,600); h.fireCd=0; const e=__w.rdFoe('brute',h.x+140,h.y,{}); e.hp=e.max=1e9; e.spd=0; e.cd=99; const x0=e.x; let kb=0, flash=0, spark=0, shake=0, hs=0;
    __ws(1.2,()=>{ h.hp=h.maxHp; if(e.kb>0) kb++; if(e.hit>0) flash++; if(e.hs>0) hs++; if(D.fx.some(f=>f.k==='spark')) spark++; if(D.shake>0) shake++; }); return {hits:window.__hitLog.length,kb,flash,spark,shake,hs,pushed:+(e.x-x0).toFixed(1)}; });
  ok(r.hits>=2&&r.flash>0&&r.spark>0&&r.kb>0&&r.shake>0&&r.hs>0&&r.pushed>0,'맞힌 손맛: 흰 번쩍 · 불꽃 · 살짝 밀림 · 짧은 멈춤 · 화면 흔들림',r);
  await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.en=[]; D.sh=[]; D.fx=[]; __w.tp(900,600); h.fireCd=0; for(let k=0;k<4;k++){ const e=__w.rdFoe(['gob','slime','brute','gun'][k],h.x+110+k*36,h.y-50+k*34,{}); e.hp=e.max=1e9; e.spd=0; e.cd=99; } __ws(0.9,()=>{ h.hp=h.maxHp; }); let n=0; __ws(3,()=>{ h.hp=h.maxHp; n++; return n>4&&D.sh.some(q=>Math.hypot(q.x-h.x,q.y-h.y)>55)&&D.fx.some(f=>f.k==='spark'&&f.t<0.12); }); window.__freeze=true; });
  await pg.evaluate(()=>{ if(__j.J) __j.J.toast=null; __w.WD.banner=null; }); await pg.screenshot({path:SH+'03_beam_hits'+suf+'.png'});
  // ---- 5) 길 끝까지 → 웨이브 3 · 마물 대장 → 길이 뚫림 → 수배범 판으로
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, R=D.rd; D.en=[]; R.left=__w.RD_WAVES[R.wave]; R.gap=0; let el=0, clr=false, kinds={}; __ws(240,()=>{ h.hp=h.maxHp; h.inv=1; for(const e of D.en){ if(e.elite) el=1; if(e.rk) kinds[e.rk]=1; if(!e.dead&&e.rk&&e.hp>40) e.hp=Math.min(e.hp,40); } if(R.st==='clear') clr=true; if(__st.SC!=='wild') return true; });
    return {clr,el,kinds:Object.keys(kinds),sc:__st.SC,map:__j.save.w.map,road:__j.save.w.road,log:window.__rdLog.filter(e=>e[0]!=='spawn'&&e[0]!=='loot').map(e=>e[0]),loot:window.__rdLog.filter(e=>e[0]==='loot').length}; });
  ok(r.clr&&r.el&&r.kinds.length>=6,'3웨이브 + 마물 대장 → 「길이 뚫렸어요!」 (무리 6종 이상)',r);
  ok(r.sc!=='wild'&&r.map==='wild'&&!r.road&&r.log.includes('finish'),'길이 뚫리면 기존 수배범 판으로 · 세이브는 황야로 돌아와요',r);
  // ---- 6) 숲 사거리
  await boot();
  r=await pg.evaluate(()=>{ __j.save.w.map='wild'; __w.rdStart(1); window.__freeze=true; const D=__w.WD; __ws(10,()=>{ D.h.hp=D.h.maxHp; }); const ks={}; for(const o of D.obs.L) ks[o.k]=1; return {map:D.map,obs:Object.keys(ks),n:D.en.length,mix:Object.keys(__w.RD_LOOK.rdf).map(k=>__w.RD_LOOK.rdf[k]).join('/')}; });
  ok(r.map==='rdf'&&r.obs.includes('tree')&&r.obs.includes('mush')&&!r.obs.includes('sag'),'깊은 숲길: 나무 · 버섯 · 덩굴 (사막과 다른 소품)',r);
  ok(/그루터기 거인/.test(r.mix)&&/포자 버섯/.test(r.mix),'숲 무리 모양: 숲 고블린 · 그루터기 거인 · 포자 버섯 · 펑 버섯 · 이끼 젤리 · 도깨비불',r.mix);
  await pg.evaluate(()=>{ const D=__w.WD; __ws(20,()=>{ D.h.hp=D.h.maxHp; const h=D.h; return D.en.filter(e=>e.rk&&!e.dead&&Math.abs(e.x-h.x)<380&&Math.abs(e.y-h.y)<190).length>=5; }); });
  await shot('02_forest_crossroads');
  // 좋은 총 드롭 (마물 대장은 확정 드롭)
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h; D.en=[]; D.loot=[]; let it=null; for(let k=0;k<40&&!(it&&it.s==='gun'&&it.g>=3);k++){ it=__w.gDrop('f2','field',2,{min:3,noMat:1}); } __w.cvLoot&&__w.cvLoot(h.x+70,h.y-10,it,0,1); if(!__w.cvLoot) D.loot.push({x:h.x+70,y:h.y-10,it,t:1,vx:0,vy:0}); __ws(0.5); return {s:it.s,g:it.g,n:D.loot.length}; });
  ok(r.s==='gun'&&r.g>=3&&r.n>=1,'좋은 총이 땅에 떨어져 반짝여요 (영웅 이상)',r);
  await shot('06_gun_drop');
  // ---- 7) 드롭 확률 (새 표)
  if(suf==='_phone'){
    r=await pg.evaluate(()=>{ const N=20000, G=__w.G_TAB, K=__w.G_KIND.field, P=__w.G_PITY; const g=__w.gDrop; const sv=JSON.stringify(__j.save.gear);
      const sim=()=>{ let gun=0, rare=0, mat=0; for(let i=0;i<N;i++){ const it=g('f0','field',1); if(it.mat!=null) mat++; else { if(it.s==='gun') gun++; if(it.g>=2) rare++; } } __j.save.gear=JSON.parse(sv); return {gun:+(gun/N*100).toFixed(1),rare:+(rare/N*100).toFixed(1),mat:+(mat/N*100).toFixed(1)}; };
      const nw=sim(); const kb=Object.assign({},K), tb=G.f0.slice(), pr=P.r; Object.assign(K,{gun:25,hat:12,cloth:18,shoe:18,acc:7,mat:20}); G.f0.splice(0,5,80,18,2,0,0); P.r=15; const old=sim(); Object.assign(K,kb); G.f0.splice(0,5,...tb); P.r=pr;
      return {drop:__w.G_DROP,gunPct:nw.gun,rarePct:nw.rare,old,nw,f0:G.f0,gk:K.gun}; });
    ok(r.drop.mob===0.07&&r.drop.lead===0.25&&r.gk===40,'드롭 확률: 무리 4%→7% · 두목 15%→25% · 총 비중 25→40',r);
    ok(r.gunPct>=r.old.gun*1.3&&r.rarePct>=r.old.rare*1.35,'좋은 총이 더 자주: 황야 드롭 중 총 '+r.old.gun+'%→'+r.gunPct+'% · 희귀 이상 '+r.old.rare+'%→'+r.rarePct+'%',r);
    NUM.loot=r;
    r=await pg.evaluate(()=>{ const D=__w.WD; let n=0; window.__rdLog=[]; for(let i=0;i<1500;i++){ const e=__w.rdFoe('gob',900,600,{}); __w.wKill(e); } n=window.__rdLog.filter(e=>e[0]==='loot').length; D.en=[]; D.loot=[]; D.coins=[]; return {n,pct:+(n/1500*100).toFixed(1)}; });
    ok(r.pct>=5&&r.pct<=9.5,'길 무리 1500마리 잡으면 드롭 '+r.pct+'% (목표 7%)',r);
    NUM.roadDrop=r;
  }
  // ---- 8) 휴대폰 프레임 (무리 상한 꽉 채움)
  r=await pg.evaluate(()=>{ const D=__w.WD, h=D.h, R=D.rd; R.left=0; R.gap=99; D.en=[]; __w.tp(900,600); const ks=['gob','brute','gun','boom','slime','sham'];
    for(let i=0;i<__w.RD_CAP;i++){ const a=i/__w.RD_CAP*6.28; const e=__w.rdFoe(ks[i%6],h.x+Math.cos(a)*(160+i*4),h.y+Math.sin(a)*(110+i*3),{}); e.hp=e.max=1e9; }
    const S=__w.W_STAT; S.draw=0; S.step=0; S.n=0; let st=0; const t0=performance.now(); for(let i=0;i<240;i++){ const a=performance.now(); __w.stepWild(1/60); st+=performance.now()-a; h.hp=h.maxHp; __w.drawWild(i/60); } const tot=performance.now()-t0;
    return {n:D.en.length,step:+(st/240).toFixed(2),frame:+(tot/240).toFixed(2)}; });
  ok(r.step<4&&r.frame<33,'무리 '+r.n+'마리 · 움직임 '+r.step+'ms · 움직임+그리기 '+r.frame+'ms (헤드리스 소프트웨어 그리기)',r);
  NUM['perf'+suf]=r;
  r=await pg.evaluate(()=>new Promise(res=>{ window.__freeze=false; let n=0; const t0=performance.now(); const f=()=>{ n++; if(performance.now()-t0<2000) requestAnimationFrame(f); else res({fps:+(n/((performance.now()-t0)/1000)).toFixed(1)}); }; requestAnimationFrame(f); }));
  ok(r.fps>=30,'헤드리스 실제 화면 갱신 '+r.fps+'fps (무리 '+NUM['perf'+suf].n+'마리)',r);
  NUM['fps'+suf]=r.fps;
  // ---- 8b) 길에서 쓰러짐 · 일시정지 → 황야로
  r=await pg.evaluate(()=>new Promise(res=>{ window.__freeze=true; const D=__w.WD, h=D.h; D.en=[]; h.inv=0; h.roll=0; h.hp=1; __w.wHurtHero&&__w.wHurtHero(1); if(!D.dead){ h.hp=0; }
    setTimeout(()=>{ const t=ovTxt(), again=!!document.getElementById('rdAgain'); if(again) document.getElementById('rdAgain').click(); setTimeout(()=>{ const D2=__w.WD; res({dead:D.dead,t:t.slice(0,30),again,map:D2.map,rd:!!D2.rd,hp:D2.h.hp}); },50); },900); }));
  ok(r.again&&/길에서 쓰러졌어요/.test(r.t)&&r.rd&&r.map.startsWith('rd'),'길에서 쓰러지면 「다시 도전」 → 길 싸움 처음부터',r);
  r=await pg.evaluate(()=>new Promise(res=>{ document.getElementById('pauseB').click(); setTimeout(()=>{ const b=document.getElementById('wTownB'), lab=b&&b.textContent; b&&b.click(); setTimeout(()=>{ res({lab,map:__w.WD.map,road:__j.save.w.road,sc:__st.SC}); },60); },60); }));
  ok(r.lab==='황야로 돌아가기'&&r.map==='wild'&&!r.road&&r.sc==='wild','일시정지 「황야로 돌아가기」 → 넓은 황야 (은신처 앞)',r);
  // ---- 9) 밥 아레나 (태엽 장군 판 구도 · 예고 원)
  await boot();
  r=await pg.evaluate(()=>{ __boss.start({kind:'bob',hp:1400,max:1400}); window.__freeze=true; const T=__boss.TB; return {sc:__st.SC,kind:T.kind,hp:T.b.hp,ban:T.banner&&T.banner.s}; });
  ok(r.sc==='boss'&&r.kind==='bob'&&r.hp===1400&&/빈털터리 밥/.test(r.ban),'밥 아레나: 「보스전 · 빈털터리 밥의 바퀴 통메카」',r);
  await pg.evaluate(()=>{ __bs(0.7); __boss.draw(); }); await W(300); await pg.screenshot({path:SH+'04_boss_intro'+suf+'.png'});
  r=await pg.evaluate(()=>{ const T=__boss.TB, h=T.h; __bs(2.0); T.marks=[]; T.shells=[]; T.bombs=[]; T.waves=[]; T.b.st='idle'; T.b.stT=999; h.inv=0; h.hp=h.maxHp; h.x=W0=220; h.y=330;
    __boss.pat('dust'); const m=T.marks.filter(q=>q.kind==='bomb'), first=Math.min(...m.map(q=>q.d)), hp0=h.hp; __bs(0.5); const mid={hp:h.hp,hits:T.log.filter(e=>e[0]==='hit').length}; __bs(1.6); const end={hp:h.hp,hits:T.log.filter(e=>e[0]==='hit'&&e[1]==='bomb').length};
    const opts={}; for(let i=0;i<60;i++){ T.b.last=null; opts[__w.tbNext?__w.tbNext():'x']=1; } return {n:m.length,first:+first.toFixed(2),hp0,mid,end}; });
  ok(r.n>=4&&r.first>=1&&r.mid.hp===r.hp0&&r.mid.hits===0,'먼지 통: 노란 예고 원이 먼저 (1초+) · 그동안은 안 맞아요',r);
  ok(r.end.hits===r.n&&r.end.hp<r.hp0,'예고가 끝나면 먼지 통이 그 자리에 떨어져요 (원 위면 하트 −1)',r);
  r=await pg.evaluate(()=>{ const T=__boss.TB, h=T.h; T.marks=[]; T.b.st='idle'; h.x=200; h.y=330; __boss.pat('volley'); const n=T.marks.filter(q=>q.kind==='shell').length; __bs(0.45); return {n,shells:T.shells.length,rings:T.marks.length}; });
  ok(r.n===3&&r.rings>0,'대포 연발: 노란 원 3개 예고',r);
  await pg.evaluate(()=>{ __boss.draw(); }); await W(250); await pg.screenshot({path:SH+'05_boss_telegraph'+suf+'.png'});
  r=await pg.evaluate(()=>{ const T=__boss.TB; __bs(3); T.marks=[]; T.shells=[]; T.bombs=[]; T.waves=[]; T.b.st='idle'; T.b.stT=0; T.h.hp=T.h.maxHp; T.h.fireCd=0; T.h.reload=0; T.h.x=200; T.h.y=330; T.shots=0; const hp0=T.b.hp; __bs(4,()=>{ T.h.hp=T.h.maxHp; T.h.inv=1; }); return {shots:T.shots,beam:T.sh.every(s=>s.bm),dmg:Math.round(hp0-T.b.hp)}; });
  ok(r.shots>=5&&r.beam&&r.dmg>0,'아레나에서도 빛줄기 한 발씩 자동 사격',r);
  r=await pg.evaluate(()=>{ const T=__boss.TB; const opts={}; for(let i=0;i<80;i++){ T.b.last=null; T.force=null; T.plane=null; const b=T.b; b.st='idle'; b.stT=0; __boss.step(0.001); if(b.pat) opts[b.pat]=1; T.marks=[]; } return Object.keys(opts); });
  ok(r.includes('dust')&&!r.includes('plane'),'밥 패턴: 대포 연발 · 쿵 · 먼지 통 (복엽기 없음)',r);
  ok(errs.length===0,'콘솔 오류 없음',errs.slice(0,3));
  await A.br.close();
}
(async()=>{ await run({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},'_phone'); await run({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desk');
  fs.writeFileSync(ROOT+'test/out_v1811.json',JSON.stringify(NUM,null,1)); console.log('NUM',JSON.stringify(NUM));
  console.log('RESULT v1811: '+pass+' pass, '+fail+' fail'); process.exit(fail?1:0); })().catch(e=>{ console.log('ERR',e); process.exit(1); });
