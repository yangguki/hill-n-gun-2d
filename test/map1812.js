// v18-12 세계 지도(양피지 지도 A): 13곳 순서 · 점선 길 · 내 위치 · 다음 목표 · 안개 · 곳을 누르면 이름/설명 · 일시정지/M키/미니맵으로 열기 · 스크린샷(폰 + 데스크톱)
const L=require('./lib.js'), fs=require('fs');
const ROOT='/workspace/healngun-western-demo/v17/', SH=ROOT+'shots/v1812/'; fs.mkdirSync(SH,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):''); } };
const BAN=[String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)];
const NAMES=['먼지마을','선인장 마을','역마차 마을','붉은 협곡 마을','조선 문','살림골 문','미래 문','소금호수 마을','별나라 문','광산 언덕 캠프','철문골','전쟁 시대 문','바람골 목장'];
async function run(vp,suf){
  const A=await L.launch({journey:true,story:true,act1:true,road:true,vp}); const pg=A.pg; let r; const errs=[];
  pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{ if(m.type()==='error'&&!/favicon|ERR_FILE|net::/.test(m.text())) errs.push(m.text()); });
  const boot=async()=>{ await pg.reload(); await W(900); await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); const b=document.getElementById('bClose'); if(b) b.click(); __j.save.j.tut.move=1; window.__freeze=true; }); };
  const setProg=(n,map)=>pg.evaluate((n,map)=>{ const j=__j.save.j; j.caught={}; for(let i=0;i<n;i++) j.caught[i]=true; const w=__j.save.w; if(map){ w.map=map; } __w.toWild({}); if(map==='wild'){ __w.WD.map='wild'; } return {u:__w.wmU(),o:__w.wmObj()}; },n,map);
  const shot=async(n)=>{ await W(450); await pg.screenshot({path:SH+n+suf+'.png'}); };
  const clickBtn=(id)=>pg.evaluate(id=>{ const b=document.getElementById(id); b&&b.click(); return !!b; },id);
  const open=()=>pg.evaluate(()=>{ const o=__w.wmOpen({force:true}); return o; });
  const mapUp=()=>pg.evaluate(()=>!!document.getElementById('wmCv'));
  const cardTxt=()=>pg.evaluate(()=>{ const c=document.getElementById('wmCard'); return c?c.innerText:''; });
  const tapN=async(n)=>{ const p=await pg.evaluate(n=>__w.wmPos(n),n); await pg.mouse.click(p.x,p.y); await W(120); return pg.evaluate(()=>__w.WMS.sel); };
  if(suf==='_phone'){
    const src=fs.readFileSync(ROOT+'index.html','utf8'), mp=fs.readFileSync(ROOT+'src/pwmap.js','utf8');
    ok(/NET_V=13,/.test(src)&&/TM_V=17,/.test(src),'NET_V 13 · TM_V 17 그대로');
    ok(!BAN.some(w=>src.includes(w)||mp.includes(w)),'금지어 없음 (index.html · pwmap.js)');
    ok(!/#e8573f|#ff3b30|#d22\b|#c00\b|crimson|blood|kenney|red cross|적십자|십자가|2차 ?대전|세계 ?대전|국기|new Image|\.png|\.jpg|\.svg|https?:/i.test(mp),'지도 그림: 피 · 빨간 십자 · 실제 나라/깃발 · 외부 이미지 없음');
    ok(/pbob\.js pwmap\.js ptown\.js/.test(fs.readFileSync(ROOT+'build.sh','utf8')),'build.sh 에 pwmap.js');
    ok(/CACHE='hng-v18-14'/.test(fs.readFileSync(ROOT+'sw.js','utf8')),'캐시 이름 hng-v18-14');
  }
  await pg.evaluate(()=>localStorage.clear()); await boot();
  // ---- 1) 13곳 순서 · 길
  r=await pg.evaluate(()=>({names:__w.WM_P.map(p=>p.name),kinds:__w.WM_P.map(p=>p.k[0]).join(''),order:__w.WM_ORDER.slice(),segs:__w.wmSegs().map(s=>[s.from,s.to,s.dots.length]),infos:__w.WM_P.every(p=>p.info&&p.info.length>8)}));
  ok(JSON.stringify(r.names)===JSON.stringify(NAMES),'13곳 이름 · 순서가 지도 A와 같아요',r.names);
  ok(r.order.length===14&&r.order[13]==='먼지마을'&&r.order[0]==='먼지마을','길 순서: 13곳을 돌고 다시 먼지마을',r.order.length);
  ok(r.kinds.length===13&&r.kinds.split('g').length-1===5&&['조선 문','살림골 문','미래 문','별나라 문','전쟁 시대 문'].every(n=>r.names.includes(n)),'마을 8 · 차원문 5 종류',r.kinds);
  ok(r.segs.length===13&&r.segs.every((s,i)=>s[0]===i+1&&s[1]===((i+1)%13)+1&&s[2]>=8)&&r.segs[12][1]===1,'점선 길 13토막 (마지막은 먼지마을로 돌아와요)',r.segs.map(s=>s[2]).join(','));
  ok(r.infos,'곳마다 짧은 설명이 있어요');
  // ---- 2) 진행 → 목표 · 안개
  r=await setProg(0); ok(r.u===1&&r.o===2,'처음: 먼지마을, 다음 목표 2 선인장 마을',r);
  r=await setProg(3); ok(r.u===4&&r.o===5,'수배 3명 잡으면 4번까지 열리고 다음 목표 5 조선 문',r);
  r=await pg.evaluate(()=>{ const f=__w.wmFogA; __w.wmOpen({force:true}); const a=[1,2,3,4,5,9,13].map(f); __w.wmClose(); return a; });
  ok(r[0]<20&&r[1]<20&&r[3]<20&&r[4]<40&&r[5]>170&&r[6]>170,'안개: 다녀온 곳 · 다음 목표는 걷히고, 안 간 곳은 덮여 있어요',r);
  r=await pg.evaluate(()=>{ const j=__j.save.j; j.caught={}; for(let i=0;i<13;i++) j.caught[i]=true; return {u:__w.wmU(),o:__w.wmObj(),t:__w.wmObjText().t}; });
  ok(r.u===13&&r.o===1&&/먼지마을/.test(r.t),'13곳을 다 돌면 목표는 먼지마을(돌아가는 길)',r);
  r=await pg.evaluate(()=>{ const j=__j.save.j; j.caught={}; for(let i=0;i<(__w.J_N||15);i++) j.caught[i]=true; return {o:__w.wmObj(),t:__w.wmObjText().t}; }).catch(()=>null);
  if(r) ok(r.o===0||r.o===1,'수배를 다 잡으면 목표 표시가 끝나요',r);
  // ---- 3) 열기 (일시정지 버튼)
  await setProg(3,'wild'); await pg.evaluate(()=>{ __w.WD.banner=null; });
  r=await pg.evaluate(()=>new Promise(res=>{ document.getElementById('pauseB').click(); setTimeout(()=>res({b:!!document.getElementById('wMapB'),t:document.getElementById('wMapB')&&document.getElementById('wMapB').textContent}),150); }));
  ok(r.b&&r.t==='세계 지도','일시정지 메뉴에 「세계 지도」 버튼',r);
  await shot('05_pause_menu');
  await clickBtn('wMapB'); await W(250);
  ok(await mapUp(),'「세계 지도」 → 지도 화면');
  r=await pg.evaluate(()=>{ const w=document.getElementById('wmWrap').getBoundingClientRect(), c=document.getElementById('wmCard').getBoundingClientRect(), b=document.getElementById('bClose').getBoundingClientRect(); return {w:[w.left,w.top,w.right,w.bottom].map(Math.round),inView:w.left>=0&&w.top>=0&&w.right<=innerWidth+1&&w.bottom<=innerHeight+1,card:c.left>=w.left&&c.right<=w.right&&c.top>=w.top&&c.bottom<=w.bottom,close:b.left>=w.left&&b.right<=w.right&&b.top>=w.top,ratio:+((w.right-w.left)/(w.bottom-w.top)).toFixed(2)}; });
  ok(r.inView&&r.card&&r.close&&Math.abs(r.ratio-1.78)<0.03,'지도가 화면 안에 꽉 · 설명 카드 · 닫기 버튼도 안에 있어요',r);
  r=await pg.evaluate(()=>({sel:__w.WMS.sel,obj:__w.wmObj(),t:document.getElementById('wmCard').innerText}));
  ok(r.sel===5&&/조선 문/.test(r.t)&&/다음 목표/.test(r.t),'처음엔 다음 목표(5 조선 문) 설명이 떠요',r.t.slice(0,60));
  await shot('02_map_mid');
  // ---- 4) 곳 누르기
  r=await tapN(2); const t2=await cardTxt(); ok(r===2&&/선인장 마을/.test(t2)&&/다녀온 곳/.test(t2),'다녀온 곳(2) 누르면 이름 · 설명',t2.replace(/\n/g,' ').slice(0,70));
  r=await tapN(4); const t4=await cardTxt(); ok(r===4&&/붉은 협곡 마을/.test(t4),'4 붉은 협곡 마을 누르기',t4.replace(/\n/g,' ').slice(0,60));
  r=await tapN(9); const t9=await cardTxt(); ok(r===9&&/안개/.test(t9),'안개 속 곳(9)은 「안개」 안내',t9.replace(/\n/g,' ').slice(0,70));
  r=await tapN(5); const t5=await cardTxt(); ok(r===5&&/다음 목표/.test(t5),'다음 목표(5) 누르면 「다음 목표」',t5.replace(/\n/g,' ').slice(0,50));
  r=await pg.evaluate(()=>{ const q=__w.WMS.rects[8], cv=document.getElementById('wmCv').getBoundingClientRect(); return {x:cv.left+(q[0]+q[2])/2/1024*cv.width,y:cv.top+(q[1]+q[3])/2/576*cv.height}; });
  await pg.mouse.click(r.x,r.y); await W(120); ok(await pg.evaluate(()=>__w.WMS.sel)===8,'이름표 글씨를 눌러도 선택돼요 (8)');
  // 카드가 선택한 곳을 가리지 않아요
  r=await pg.evaluate(()=>{ const bad=[]; for(let n=1;n<=13;n++){ __w.wmTapN(n); const c=document.getElementById('wmCard').getBoundingClientRect(), p=__w.wmPos(n); if(p.x>=c.left-4&&p.x<=c.right+4&&p.y>=c.top-4&&p.y<=c.bottom+4) bad.push(n); } return bad; });
  ok(r.length===0,'설명 카드가 누른 곳을 가리지 않아요 (13곳 모두)',r);
  r=await pg.evaluate(()=>{ const bad=[], hits={}; for(const p of __w.WM_P){ const q=__w.WMS.rects[p.n]; if(!q) bad.push(p.n); } const a=Object.values(__w.WMS.rects); let ov=0; for(let i=0;i<a.length;i++) for(let j=i+1;j<a.length;j++){ const A=a[i],B=a[j]; if(A[0]<B[2]&&B[0]<A[2]&&A[1]<B[3]&&B[1]<A[3]) ov++; } const pairs=[]; const ks=Object.keys(__w.WMS.rects); for(let i=0;i<ks.length;i++) for(let j=i+1;j<ks.length;j++){ const A=__w.WMS.rects[ks[i]],B=__w.WMS.rects[ks[j]]; if(A[0]<B[2]&&B[0]<A[2]&&A[1]<B[3]&&B[1]<A[3]) pairs.push([ks[i],ks[j]]); } return {missing:bad,overlaps:ov,pairs}; });
  ok(r.missing.length===0&&r.overlaps===0,'이름표 13개가 서로 겹치지 않아요',r);
  // ---- 5) 닫기 → 일시정지 메뉴로 돌아와요
  await clickBtn('bClose'); await W(200);
  r=await pg.evaluate(()=>({map:!!document.getElementById('wmCv'),pause:!!document.getElementById('wMapB')}));
  ok(!r.map&&r.pause,'닫기 → 일시정지 메뉴로',r);
  await clickBtn('bClose'); await W(150);
  // ---- 6) M 키 · 미니맵
  await pg.keyboard.press('m'); await W(250);
  ok(await mapUp(),'M 키로 지도 열기');
  r=await pg.evaluate(()=>document.getElementById('pauseB').textContent); ok(r==='▶','지도가 열려 있는 동안 게임은 멈춰요',r);
  await pg.keyboard.press('Escape'); await W(200);
  r=await pg.evaluate(()=>({up:!!document.getElementById('wmCv'),p:document.getElementById('pauseB').textContent,mini:getComputedStyle(document.getElementById('mini')).display}));
  ok(!r.up&&r.p==='II'&&r.mini!=='none','Esc로 닫으면 게임이 다시 움직여요 · 위쪽 버튼도 돌아와요',r);
  await pg.evaluate(()=>{ __w.drawWild(1); });
  r=await pg.evaluate(()=>{ const mr=__w.WD.miniRect; return {mr,hit0:__w.wmMiniHit({x:5,y:5})}; });
  ok(r.mr&&r.mr.w>40&&!r.hit0,'미니맵 영역 기록 · 바깥을 누르면 안 열려요',r.mr);
  r=await pg.evaluate(()=>{ const mr=__w.WD.miniRect, c=document.getElementById('c').getBoundingClientRect(), Wg=mr.x+mr.w+10, k=c.width/Wg; return {x:c.left+(mr.x+mr.w/2)*k,y:c.top+(mr.y+mr.h/2)*k}; });
  await pg.mouse.click(r.x,r.y); await W(250);
  ok(await mapUp(),'미니맵을 누르면 세계 지도가 열려요',r);
  r=await pg.evaluate(()=>{ const a=performance.now(); for(let i=0;i<40;i++) __w.wmDraw(i*0.05); return +((performance.now()-a)/40).toFixed(2); });
  ok(r<14,'지도 한 장 그리는 데 14ms 미만 (캐시 층)',r);
  await clickBtn('bClose'); await W(200);
  ok(!(await mapUp())&&await pg.evaluate(()=>document.getElementById('pauseB').textContent)==='II','미니맵으로 열었다 닫으면 그대로 계속');
  // ---- 7) 장면별 스크린샷
  await setProg(0,'town'); await open(); await shot('01_map_start'); await pg.evaluate(()=>__w.wmClose());
  await setProg(3,'wild'); await open(); await tapN(9); await shot('03_map_tap_fog'); await tapN(2); await shot('03b_map_tap_visited'); await pg.evaluate(()=>__w.wmClose());
  await setProg(9,'wild'); await open(); await shot('04_map_late'); await pg.evaluate(()=>__w.wmClose());
  await setProg(13,'wild'); await open(); await shot('06_map_return'); await pg.evaluate(()=>__w.wmClose());
  ok(errs.length===0,'콘솔 오류 없음',errs.slice(0,3));
  await A.br.close();
}
(async()=>{ await run({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true},'_phone'); await run({width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false},'_desk');
  console.log('RESULT map1812: '+pass+' pass, '+fail+' fail'); process.exit(fail?1:0); })().catch(e=>{ console.log('ERR',e); process.exit(1); });
