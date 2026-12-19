const puppeteer=require('/workspace/healngun-western-demo/v17/test/node_modules/puppeteer-core');
const http=require('http'), fs=require('fs'), path=require('path');
const ROOT='/workspace/healngun-western-demo/v17', SH=ROOT+'/shots/sample189/';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webmanifest':'application/manifest+json; charset=utf-8','.json':'application/json','.png':'image/png','.md':'text/plain; charset=utf-8'};
const srv=http.createServer((req,res)=>{ let u=decodeURIComponent((req.url||'/').split('?')[0]); if(u.startsWith('/hill-n-gun-2d/')) u=u.slice('/hill-n-gun-2d'.length); else if(u==='/hill-n-gun-2d') u='/';
  if(u==='/'||u==='/sample-map/') u+='index.html';
  const f=path.normalize(path.join(ROOT,u)); fs.readFile(f,(e,d)=>{ if(e){ res.writeHead(404); return res.end('nf'); } res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'}); res.end(d); }); });
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){pass++;console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x):'');} else {fail++;console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x):'');} };
const BAN=[String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)];
(async()=>{ await new Promise(r=>srv.listen(1890,r));
  const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu']});
  const base='http://127.0.0.1:1890/hill-n-gun-2d/';
  for(const [suf,vp] of [['phone',{width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true}],['desk',{width:1280,height:720,deviceScaleFactor:1}]]){
    const pg=await br.newPage(); const errs=[],bad=[]; let fav=0; pg.on('pageerror',e=>errs.push('pageerror '+e.message)); pg.on('console',m=>{ if((m.type()==='error'||m.type()==='warning')&&!/favicon/.test((m.location()&&m.location().url)||'')) errs.push(m.text()+' @'+((m.location()&&m.location().url)||'')); });
    pg.on('response',r=>{ if(r.status()>=400){ if(r.url().endsWith('/favicon.ico')) fav++; else bad.push(r.status()+' '+r.url()); } }); await pg.setViewport(vp);
    // ---- 메인 타이틀
    await pg.goto(base); await W(1200);
    const t=await pg.evaluate(()=>{ const a=document.getElementById('goSample'); if(!a) return null; const r=a.getBoundingClientRect(); return {txt:a.textContent.trim(),href:a.getAttribute('href'),vis:r.width>0&&r.height>0&&r.top>=0&&r.bottom<=innerHeight,rect:[r.left|0,r.top|0,r.width|0,r.height|0],ov:document.getElementById('ov').innerText}; });
    ok(t&&/새 화풍 샘플/.test(t.txt)&&t.href==='./sample-map/'&&t.vis,'['+suf+'] 타이틀에 「새 화풍 샘플」 버튼 (화면 안에 보임)',t&&{txt:t.txt,rect:t.rect});
    await pg.screenshot({path:SH+'01_title_button_'+suf+'.png'});
    await Promise.all([pg.waitForNavigation({timeout:15000}).catch(e=>null), pg.click('#goSample')]); await W(1500);
    ok(/\/sample-map\/$/.test(pg.url()),'['+suf+'] 버튼을 누르면 sample-map/ 으로 가요 (하위 경로 /hill-n-gun-2d/ 포함)',pg.url());
    let s=await pg.evaluate(()=>({title:document.title,back:(document.getElementById('hngBack')||{}).textContent}));
    ok(/Concept B brawl-pop sample/.test(s.title)&&/← 데모로/.test(s.back),'['+suf+'] 샘플 페이지가 열림 · 「← 데모로」 링크',s);
    await pg.screenshot({path:SH+'02_sample_'+suf+'.png'});
    // ---- 샘플 동작: 이동 · 자동 사격 · 구르기
    const before=await pg.evaluate(()=>document.querySelector('canvas').toDataURL().length);
    await pg.keyboard.down('KeyD'); await W(1500); await pg.keyboard.up('KeyD'); await pg.keyboard.press('Space'); await W(2500);
    const shot2=await pg.screenshot({path:SH+'03_sample_play_'+suf+'.png'});
    const frames=await pg.evaluate(()=>new Promise(res=>{ let n=0; const t0=performance.now(); const f=()=>{ n++; if(performance.now()-t0<500) requestAnimationFrame(f); else res(n); }; requestAnimationFrame(f); }));
    ok(frames>15,'['+suf+'] 샘플이 계속 그려지고 있어요 (0.5초에 프레임 '+frames+')');
    // ---- 뒤로
    await Promise.all([pg.waitForNavigation({timeout:15000}).catch(e=>null), pg.click('#hngBack')]); await W(1200);
    ok(pg.url()===base||pg.url()===base+'index.html','['+suf+'] 「← 데모로」 → 메인 데모',pg.url());
    ok(bad.length===0,'['+suf+'] 404 · 오류 응답 없음',bad);
    ok(errs.length===0,'['+suf+'] 콘솔 오류 없음',errs.slice(0,4));
    await pg.close();
  }
  // ---- 서비스 워커: 메인 화면을 캐시한 뒤에도 sample-map 이 메인으로 바뀌지 않음
  const pg=await br.newPage(); await pg.setViewport({width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await pg.goto(base); await W(1500);
  const sw=await pg.evaluate(async()=>{ const r=await navigator.serviceWorker.ready; const keys=await caches.keys(); return {ctrl:!!navigator.serviceWorker.controller,scope:r.scope,keys}; });
  ok(sw.keys.includes('hng-v18-21'),'[sw] 캐시 hng-v18-21',sw);
  await pg.reload(); await W(1200);
  const c1=await pg.evaluate(()=>!!navigator.serviceWorker.controller);
  await pg.goto(base+'sample-map/'); await W(1800);
  const s2=await pg.evaluate(()=>({title:document.title,back:!!document.getElementById('hngBack')}));
  ok(c1&&/Concept B brawl-pop sample/.test(s2.title)&&s2.back,'[sw] SW가 켜진 상태에서도 sample-map/ 은 샘플 페이지 (메인으로 안 바뀜)',{c1,...s2});
  const cached=await pg.evaluate(async()=>{ const ks=await caches.keys(); const out=[]; for(const k of ks){ const c=await caches.open(k); for(const q of await c.keys()) out.push(q.url); } return out; });
  ok(!cached.some(u=>u.includes('sample-map')),'[sw] 캐시에 sample-map 파일 없음 (항상 새로 받음)',cached);
  await pg.screenshot({path:SH+'04_sample_under_sw_phone.png'});
  await pg.close();
  // ---- 금지어
  const files=['index.html','sw.js','src/p7.js','sample-map/index.html','sample-map/README.md','sample-map/sample.js','sample-map/sample.css'];
  const hits=files.filter(f=>BAN.some(w=>fs.readFileSync(ROOT+'/'+f,'utf8').includes(w)));
  ok(hits.length===0,'금지어 없음 (메인 · 샘플)',hits);
  await br.close(); srv.close();
  console.log('RESULT',pass,'pass',fail,'fail'); process.exit(fail?1:0);
})().catch(e=>{ console.log('ERR',e); process.exit(2); });
