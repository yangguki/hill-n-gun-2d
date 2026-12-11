// v18-18: 적 탄 색 구분 · 맞았을 때 효과 · 저체력 붉은 표시
const L=require('./lib.js'), fs=require('fs');
const ROOT='/workspace/healngun-western-demo/v17/', SH=ROOT+'shots/v1818/'; fs.mkdirSync(SH,{recursive:true});
const FILE='file://'+ROOT+'index.html';
const W=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0; const ok=(c,m,x)=>{ if(c){ pass++; console.log('PASS',m,x!==undefined?'· '+JSON.stringify(x).slice(0,300):''); } else { fail++; console.log('FAIL',m,x!==undefined?'· '+JSON.stringify(x).slice(0,300):''); } };
const BAN=[String.fromCharCode(0xCE74,0xBC1C),String.fromCharCode(0xC624,0xBC1C)];
const SIM=`window.__ws=(sec)=>{ let n=Math.round(sec/0.025); while(n-->0){ const l=document.getElementById('lvOk'); if(l) l.click(); if(__st.SC==='wild') __w.stepWild(0.025); else break; } };`;
const A1D={done:1,board:1,st:7,clue:[1,1,1],log:{board:1},v:1,bob:1,paid:1}, A2D={st:3,v:1,fox:1,done:1};
async function boot(vp,q){ const A=await L.launch({journey:true,story:true,act1:true,road:true,a1w:true,vp}); const pg=A.pg, errs=[];
  pg.on('pageerror',e=>errs.push(e.message)); pg.on('dialog',d=>d.accept());
  await pg.goto(FILE+(q||'')); await W(700); await pg.evaluate(()=>localStorage.clear()); await pg.reload(); await W(600);
  await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); }); await W(300); await pg.evaluate(()=>{ const b=document.getElementById('bClose'); if(b) b.click(); }); await W(100);
  await pg.evaluate(SIM); return {A,pg,errs}; }
const goMap=async(pg,st,map)=>{ await pg.evaluate((st,map)=>{ const K='hillNGunWestern.v3'; const sv=JSON.parse(localStorage.getItem(K)); sv.a1=st.a1; if(st.a2) sv.a2=st.a2; else delete sv.a2; if(st.a3) sv.a3=st.a3; else delete sv.a3; sv.w=sv.w||{}; sv.w.jo=sv.w.jo||{}; sv.w.jo.entered=1; sv.j=sv.j||{}; sv.j.started=true; sv.w.map=map; localStorage.setItem(K,JSON.stringify(sv)); },st,map);
  await pg.reload(); await W(700); await pg.evaluate(()=>{ __cg.showModes(); document.getElementById('mCamp').click(); }); await W(450); await pg.evaluate(()=>{ for(let i=0;i<3;i++){ const b=document.getElementById('bClose'); if(b) b.click(); } }); await W(100); await pg.evaluate(SIM); };
// 화면 픽셀 읽기: 월드 좌표 → 캔버스 픽셀
const PIX=`window.__px=(wx,wy)=>{ const c=document.querySelector('canvas'); const z=__wide.vs, cam=__w.WD.cam; const sx=(wx-cam.x)*z, sy=(wy-cam.y)*z; const g=c.getContext('2d'); const d=g.getImageData(Math.round(sx*c.width/parseFloat(document.getElementById('app').style.width)),Math.round(sy*c.height/400),1,1).data; return [d[0],d[1],d[2]]; };`;
(async()=>{
  const src=fs.readFileSync(ROOT+'index.html','utf8'), sw=fs.readFileSync(ROOT+'sw.js','utf8');
  ok(/const NET_V=13,/.test(src)&&/TM_V=17,/.test(src),'NET_V 13 · TM_V 17 그대로');
  ok(BAN.every(b=>!src.includes(b)),'금지어 없음');
  ok(/const CACHE='hng-v18-19'/.test(sw),'sw.js CACHE hng-v18-19');
  const core=(src.match(/EP_CORE='(#[0-9a-f]{6})'/)||[])[1], hot=(src.match(/EP_HOT='(#[0-9a-f]{6})'/)||[])[1], edge=(src.match(/EP_EDGE='(#[0-9a-f]{6})'/)||[])[1];
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const [cr,cg,cb]=rgb(core), [er,eg,eb]=rgb(edge);
  ok(cr>220&&cb>120&&cg<90,'적 탄 알맹이: 진한 자홍 ('+core+')');
  ok(er<70&&eg<40&&eb<70,'적 탄 테두리: 짙은 색 ('+edge+')');
  ok(/EP_HOT='#ff8a1f'/.test(src),'적 탄 바깥: 뜨거운 주황');
  ok(!/joFlame\(s\.x,s\.y-2/.test(src.slice(src.indexOf('for(const s of D.esh){ if(!vis'),src.indexOf('for(const s of D.esh){ if(!vis')+900)),'황야 적 탄: 예전 파란 도깨비불 모양을 더 이상 쓰지 않아요');
  const seg=src.slice(src.indexOf('for(const s of D.esh){ if(!vis'),src.indexOf('for(const s of D.esh){ if(!vis')+300);
  ok(/epBolt\(s\.x,s\.y,s\.vx,s\.vy/.test(seg),'황야 적 탄(모든 종류) → epBolt 공통 모양');
  ok(/for\(const b of B\.eb\)\{ epBolt\(/.test(src),'예전 전투(B.eb) 적 탄 → epBolt');
  ok(/epRing\(0,0,12\)/.test(src)&&/epRing\(0,0,11\)/.test(src),'두목 아레나 포탄·폭탄에도 자홍 테두리');

  for(const [vn,vp] of [['phone',{width:844,height:390,deviceScaleFactor:1,isMobile:true,hasTouch:true}],['desk',{width:1280,height:720,deviceScaleFactor:1,isMobile:false,hasTouch:false}]]){
    const {A,pg,errs}=await boot(vp); await pg.evaluate(PIX); await pg.addScriptTag({content:PIX});
    for(const [mn,st,map] of [['wild',{a1:{st:3,clue:[1,0,0],log:{},v:1}},'a1w'],['night',{a1:A1D,a2:A2D,a3:{st:1,v:1,met:1}},'a3w'],['canyon',{a1:A1D,a2:{st:1,v:1}},'a2w']]){
      await goMap(pg,st,map);
      const r=await pg.evaluate(()=>{ const D=__w.WD; D.en=[]; D.esh=[]; const h=D.h; const kinds=[undefined,'fire','rock','spore','star','coin'];
        kinds.forEach((k,i)=>{ const o={x:h.x-150+i*60,y:h.y+95,vx:120,vy:0,life:9}; if(k==='star') o.star=true; else if(k) o.k=k; D.esh.push(o); });
        D.sh=kinds.map((k,i)=>({bm:1,x:h.x-150+i*60,y:h.y+150,vx:700,vy:0,life:9})); D.banner=null; D.tr=null; __w.drawWild?0:0; return {map:D.map,n:D.esh.length}; });
      await W(120);
      // 적 탄 중심 픽셀 (여러 종류)
      await pg.addScriptTag({content:PIX});
      const cols=await pg.evaluate(()=>{ const D=__w.WD; return D.esh.map(s=>__px(s.x,s.y)); });
      const mag=cols.filter(c=>c[0]>170&&c[2]>90&&c[1]<c[0]*0.62);
      ok(mag.length>=cols.length-1,vn+' · '+mn+' ('+r.map+'): 적 탄 '+cols.length+'발 가운데 자홍/주황 계열 '+mag.length+'발',cols);
      if(mn!=='canyon') await pg.screenshot({path:SH+'01_enemy_bullets_'+(mn==='wild'?'hwangya':'solsup_night')+'_'+vn+'.png'});
    }
    // ---- 맞았을 때
    await goMap(pg,{a1:{st:3,clue:[1,0,0],log:{},v:1}},'a1w');
    let r=await pg.evaluate(()=>{ const D=__w.WD,h=D.h; D.en=[]; D.esh=[]; h.inv=0; h.hp=h.maxHp; const hp0=h.hp; const okh=__w.wHurtHero(1,h.x-60,h.y); return {okh,hp0,hp:h.hp,flash:h.hfFlash,vig:h.hfVig,sq:h.hfSq,spark:h.hfSpark,kb:h.hfKb,shake:D.shake,inv:h.inv}; });
    ok(r.okh&&r.hp===r.hp0-1&&r.flash>0&&r.vig>0&&r.sq>0&&r.spark>0&&r.kb>0&&r.shake>0&&r.inv>0,vn+' · 맞으면: 흰 번쩍 · 화면 가장자리 번쩍 · 눌림 · 불꽃 · 밀림 · 흔들림 · 잠깐 무적',r);
    await W(60); await pg.screenshot({path:SH+'02_hit_'+vn+'.png'});
    r=await pg.evaluate(()=>{ const D=__w.WD,h=D.h; const s0=D.shake; __ws(0.6); return {flash:h.hfFlash||0,vig:h.hfVig||0,spark:h.hfSpark||0,shake:D.shake||0,s0}; });
    ok(!r.flash&&!r.vig&&!r.spark&&!r.shake,vn+' · 맞은 효과는 짧게 끝나요',r);
    // 무적 중엔 다시 안 맞음
    r=await pg.evaluate(()=>{ const h=__w.WD.h; h.inv=0.5; const a=__w.wHurtHero(1); return {a,flash:h.hfFlash||0}; });
    ok(r.a===false&&!r.flash,vn+' · 무적 중에는 맞은 효과가 다시 안 나요',r);
    // ---- 저체력
    const lv=await pg.evaluate(()=>{ const h=__w.WD.h; const o={}; for(const f of [1,0.5,0.31,0.3,0.2,0.15,0.1]) o[f]=__w.hfLowLvl(h.maxHp*f,h.maxHp); o.zero=__w.hfLowLvl(0,h.maxHp); return o; });
    ok(lv['1']===0&&lv['0.5']===0&&lv['0.31']===0&&lv['0.3']===1&&lv['0.2']===1&&lv['0.15']===2&&lv['0.1']===2&&lv.zero===0,vn+' · 저체력 단계: 30% 이하 1단계 · 15% 이하 2단계 · 쓰러지면 꺼짐',lv);
    await pg.evaluate(()=>{ const h=__w.WD.h; h.hp=Math.max(1,Math.floor(h.maxHp*0.25)); h.inv=0; }); await W(150);
    await pg.screenshot({path:SH+'03_lowhp_25pct_'+vn+'.png'});
    await pg.evaluate(()=>{ const h=__w.WD.h; h.hp=1; }); await W(150);
    await pg.screenshot({path:SH+'04_lowhp_critical_'+vn+'.png'});
    // 가장자리 붉은 정도 (화면 왼쪽 가장자리 가운데)
    const edgePix=await pg.evaluate(async()=>{ const c=document.querySelector('canvas'); const g=c.getContext('2d'); const rd=(x,y)=>{ const d=g.getImageData(Math.round(x*c.width/parseFloat(document.getElementById('app').style.width)),Math.round(y*c.height/400),1,1).data; return [d[0],d[1],d[2]]; };
      const h=__w.WD.h; const out={}; h.hp=h.maxHp; await new Promise(r=>setTimeout(r,120)); out.full=rd(3,200); h.hp=1; await new Promise(r=>setTimeout(r,120)); out.low=rd(3,200); h.hp=h.maxHp; await new Promise(r=>setTimeout(r,120)); out.healed=rd(3,200); return out; });
    const red=c=>c[0]-Math.max(c[1],c[2]);
    ok(red(edgePix.low)>red(edgePix.full)+12&&Math.abs(red(edgePix.healed)-red(edgePix.full))<14,vn+' · 저체력이면 화면 가장자리가 붉어지고, 회복하면 원래대로',edgePix);

    // ---- 두목 아레나 포탄 · 폭탄
    const ba=await pg.evaluate(async()=>{ try{ __boss.start({kind:'bob'}); }catch(e){ return {err:e.message}; } await new Promise(r=>setTimeout(r,500)); const T=__boss.TB; if(!T) return {err:'no TB',sc:__st.SC};
      T.shells.push({x0:T.h.x+60,y0:T.h.y-40,x1:T.h.x+230,y1:T.h.y+60,t:0.4,d:3.0}); T.shells.push({x0:T.h.x-330,y0:T.h.y-40,x1:T.h.x-200,y1:T.h.y+70,t:0.4,d:3.0}); T.bombs.push({x:T.h.x-60,y0:40,y1:T.h.y+80,t:0.35,d:3.0}); return {sc:__st.SC,kind:T.kind,shells:T.shells.length,bombs:T.bombs.length}; });
    await W(150); await pg.screenshot({path:SH+'05_boss_arena_'+vn+'.png'});
    ok(!ba.err&&ba.sc==='boss',vn+' · 두목 아레나 화면 (포탄·폭탄)',ba);
    ok(errs.length===0,vn+' · 페이지 오류 없음',errs.slice(0,3));
    await A.br.close();
  }
  console.log('RESULT v1818: '+pass+' pass, '+fail+' fail'); process.exit(fail?1:0); })().catch(e=>{ console.log('ERR',e); process.exit(1); });
