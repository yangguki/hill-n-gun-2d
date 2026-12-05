// v5 단위 검사: 드롭 → 줍기 → 탄약 소진 복귀 → 주먹 → 무장 해제 → 재획득 / 구르기 회피 / 캠페인
const {launch}=require('./lib'); const inject=require('./inject');
(async()=>{
  const {br,pg,errs,W}=await launch({wait:600});
  await pg.evaluate(inject);
  const out=await pg.evaluate(()=>{
    const c=__cg, R={}; const ok=(k,v)=>{ R[k]=v; };
    c.vsStart(0,3,'revolver','none','arena'); for(let i=0;i<120;i++) c.stepVS(0.025);
    let V=c.VS, p=V.p, a=V.a, A=c.AR; R.phase=V.phase;
    // 1) 상자 부수면 총이 나온다 (전리품 상자는 확정)
    const lk=A.rocks.find(k=>k.loot); ok('lootCrateFound',!!lk); p.x=lk.x-150; p.y=lk.y+60; a.x=A.cx+300; a.y=A.cy-200; a.rollCd=99; a.dynCd=99; a.ai.lootR=0;
    const n0=A.drops.length; c.vsBreak(lk,0); ok('dropAppeared',A.drops.length===n0+1); const d=A.drops[A.drops.length-1]; ok('dropId',d.id);
    // 2) 걸어가서 줍기 -> 바로 장착
    for(let i=0;i<30;i++) c.stepVS(0.025); p.x=d.x-5; p.y=d.y; for(let i=0;i<10;i++) c.stepVS(0.025);
    ok('equipped',!!p.sp&&p.sp.id===d.id); ok('gunName',p.gun.name); ok('mag',p.mag+'/'+p.sp.ammo); ok('dropRemoved',!A.drops.includes(d));
    // 3) 탄약 소진 -> 기본 총
    p.sp.ammo=1; p.mag=1; p.fireT=0; c.vsFire(p,0); ok('revertedOnEmpty',p.sp===null&&p.gun.name==='리볼버'&&p.mag===p.gun.mag);
    // 4) 주먹: 상대가 특수 총을 들고 있을 때 → 떨어뜨림
    V.bullets.length=0; a.spd=0; c.equipSp(a,'gold',20); a.hp=a.hpMax; p.x=A.cx-60; p.y=A.cy+40; a.x=p.x+34; a.y=p.y; p.aim=0; p.punchCd=0; p.stun=0; a.stun=0; a.inv=0; a.roll=0; a.rollCd=99;
    ok('punchStarted',c.vsPunch(p)); const hp0=a.hp; let seenDrop=null; for(let i=0;i<8;i++){ c.stepVS(0.025); }
    ok('disarmed',a.sp===null&&a.gun.name===c.VG[a.baseId].name); ok('aStunned',a.stun>0); ok('aHurt',a.hp<hp0); ok('dropFromPunch',A.drops.length>=1);
    const dd=A.drops[A.drops.length-1]; ok('dropId2',dd&&dd.id);
    // 5) 쿨다운 / 구르는 중엔 못 때림
    ok('cooldownBlocks',c.vsPunch(p)===false); p.punchCd=0; p.roll=0.2; ok('noPunchWhileRolling',c.vsPunch(p)===false); p.roll=0;
    // 6) 상대가 구르면 피함
    c.equipSp(a,'steel',10); a.stun=0; a.inv=0.4; a.roll=0.2; p.punchCd=0; p.x=a.x-34; p.y=a.y; p.aim=0; c.vsPunch(p); for(let i=0;i<6;i++) c.stepVS(0.025); ok('dodgedByRoll',a.sp!==null&&a.stun<=0);
    // 7) 떨어뜨린 총을 플레이어가 재획득 (nop 시간 이후)
    a.sp=null; a.gun=a.baseGun; a.gunId=a.baseId; A.drops.length=0; a.x=A.cx+300; a.y=A.cy-200; a.ai.lootR=0;
    const d2=c.spawnDrop(A.cx-100,A.cy+60,'gat',{nop:0,nopT:1.0,ang:0}); p.x=A.cx-100; p.y=A.cy+60; p.sp=null; for(let i=0;i<14;i++){ p.x=d2.x; p.y=d2.y; c.stepVS(0.025); } ok('nopBlocksDropper',!p.sp);
    for(let i=0;i<30;i++){ p.x=d2.x; p.y=d2.y; c.stepVS(0.025); } ok('regrabAfterNop',!!p.sp&&p.sp.id==='gat');
    // 8) 상대가 같은 등급 이하는 안 바꾸고, 더 높은 등급은 바꾼다 (원래 총은 바닥에 남김)
    const lo=c.spawnDrop(p.x+200,p.y,'steel',{pop:false}); ok('wantLowerNo',c.wantSp(p,lo)===false); ok('wantHigherYes',c.wantSp({sp:{id:'steel',ammo:21}},{id:'gat',ammo:72})===true);
    // 9) 드롭 확률 (통계) — 상자/통/바위 1000개
    let hit=0,N=2000; for(let i=0;i<N;i++){ const A2=c.AR; A2.drops.length=0; A2.pity=0; c.maybeLoot({k:i%3===0?'crate':(i%3===1?'barrel':'rock'),x:100,y:100}); if(A2.drops.length) hit++; } ok('dropRatePerBreak(no pity reset)',(hit/N).toFixed(3));
    return R; });
  console.log(JSON.stringify(out,null,1));
  // 캠페인
  const out2=await pg.evaluate(()=>{
    const c=__cg, R={}; c.save.guns.revolver=1; c.toVillage(); c.startRun(); for(let i=0;i<60;i++) c.step(0.025);
    const B=c.B, h=B.hero, A=c.AR; R.loot=A.rocks.filter(k=>k.loot).length; const lk=A.rocks.find(k=>k.loot); c.vsBreak(lk,0); R.drop=A.drops.length;
    for(let i=0;i<30;i++) c.step(0.025); const dr=A.drops[A.drops.length-1]; h.x=dr.x; h.y=dr.y; for(let i=0;i<10;i++) c.step(0.025); R.heroSp=h.sp&&h.sp.id; R.gunStatsDmg=+c.gunStats().dmg.toFixed(1); R.mag=h.mag;
    // 캠페인 주먹: 운반자 적
    const e=c.B.enemies.find(e=>!e.dead&&!e.boss)||null; if(e){ e.carry='storm'; e.x=h.x+30; e.y=h.y; e.spawnT=0; e.under=false; h.aim=0; h.punchCd=0; c.campPunch(); for(let i=0;i<8;i++) c.step(0.025); R.carryDropped=!e.carry&&A.drops.length>=1; R.enemyStun=e.stun>0||e.hp<e.maxHp; }
    // 탄약 소진 복귀
    h.sp.ammo=1; h.mag=1; h.fireT=0; h.reload=0; c.B.over=0; c.startReload; R.beforeFire=h.sp&&h.sp.ammo;
    return R; });
  console.log(JSON.stringify(out2));
  console.log('ERRS',errs.length,errs.slice(0,3));
  await br.close();
})();
