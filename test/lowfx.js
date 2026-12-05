// v7: 저사양(효과 줄이기) 모드 테스트 — 입자 상한, 버튼 토글, 오류 없음
const {launch}=require('./lib'); const inject=require('./inject');
let ok=true; const chk=(n,c,i)=>{ console.log(c?'PASS':'FAIL',n,i!=null?'· '+i:''); if(!c) ok=false; };
(async()=>{
  const {br,pg,errs,W}=await launch({wait:700});
  await pg.evaluate(()=>{ __cg.save.vs.unlock=4; window.__freeze=true; window.__noUfo=true; }); await pg.evaluate(inject);
  const burstTest=(low)=>pg.evaluate((low)=>{ const c=__cg; c.save.lowfx=low; c.vsStart(1,3,'revolver','none','arena'); for(let i=0;i<110;i++) c.stepVS(0.025); const V=c.VS,p=V.p,a=V.a; V.limit=9999; p.hp=p.hpMax=9999; a.hp=a.hpMax=9999; c.equipSp(p,'gat',72); let mx=0, fx=0, mz=0;
    for(let i=0;i<120;i++){ p.fireT=0; if(p.mag<=0) p.mag=p.gun.mag; p.aim=Math.atan2(a.y-p.y,a.x-p.x); c.vsFire(p,p.aim); c.vsExplode(a.x+(i%5)*10,a.y,60,0,0); c.stepVS(0.016); mx=Math.max(mx,c.B.parts.length); fx=Math.max(fx,(c.B.fxs||[]).length); mz=Math.max(mz,c.B.muzzles.length); }
    return {mx,fx,mz}; },low);
  const hi=await burstTest(false), lo=await burstTest(true);
  chk('보통 모드: 입자 상한 230 이하',hi.mx<=230,JSON.stringify(hi));
  chk('저사양 모드: 입자 상한 110 이하',lo.mx<=110,JSON.stringify(lo));
  chk('저사양 모드: 입자가 보통보다 적음',lo.mx<hi.mx);
  chk('저사양 모드: 착탄 이펙트/총구 불꽃 수 줄임',lo.fx<=4&&lo.mz<=6,JSON.stringify(lo));
  // 버튼 토글
  await pg.evaluate(()=>{ __cg.save.lowfx=false; });
  const b0=await pg.evaluate(()=>document.getElementById('fxB').className);
  await pg.evaluate(()=>{ document.getElementById('fxB').click(); }); const s1=await pg.evaluate(()=>({low:__cg.save.lowfx,cls:document.getElementById('fxB').className,ls:localStorage.getItem('hillNGunWestern.v3')}));
  await pg.evaluate(()=>{ document.getElementById('fxB').click(); }); const s2=await pg.evaluate(()=>({low:__cg.save.lowfx,cls:document.getElementById('fxB').className}));
  chk('효과 버튼: 눌러서 줄이기(저장됨)',s1.low===true&&s1.cls==='off'&&/"lowfx":true/.test(s1.ls||''),JSON.stringify({b0,low:s1.low,cls:s1.cls}));
  chk('효과 버튼: 다시 눌러 켜기',s2.low===false&&s2.cls==='');
  // 저사양에서 외계 무기 + 이벤트도 오류 없이 동작
  const r=await pg.evaluate(()=>{ const c=__cg; c.save.lowfx=true; window.__noUfo=false; window.__ufoAt=0; window.__ufoR=1; window.__aiUfo=true; c.vsStart(2,3,'revolver','none','divide'); const V=c.VS,p=V.p,a=V.a; V.limit=9999; p.hp=p.hpMax=9999; a.hp=a.hpMax=9999; let n=0; try{ for(const id of ['orb','hole','crystal','goo','beam','ufo','gat','storm']){ c.equipSp(p,id,30); p.mag=p.gun.mag; p.fireT=0; c.vsFire(p,0.3); } for(let i=0;i<1500;i++){ V.limit=9999; p.hp=p.hpMax=9999; a.hp=a.hpMax=9999; c.stepVS(0.025); } }catch(e){ return 'ERR '+e.message; } return 'ok st='+(c.B.ufo&&c.B.ufo.st); });
  chk('저사양 모드: 이벤트·외계 무기 정상',r.startsWith('ok'),r);
  chk('콘솔 오류 없음',errs.length===0,errs.slice(0,3).join('|'));
  await br.close(); process.exit(ok?0:1);
})();
