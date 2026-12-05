const {launch}=require('./lib'); const inject=require('./inject');
(async()=>{
  const {br,pg,errs,W}=await launch({wait:600});
  await pg.evaluate(inject);
  const out=await pg.evaluate(()=>{
    const c=__cg, R={}; 
    c.vsStart(1,3,'revolver','none','arena'); for(let i=0;i<80;i++) c.stepVS(0.025);
    const VS=c.VS, p=VS.p, a=VS.a, AR=c.AR;
    // 1) 은폐: 플레이어를 덤불 안에 넣고 가만히 두기
    const b=AR.bushes[0]; p.x=b.x; p.y=b.y; a.x=b.x+360; a.y=b.y; a.hp=a.hpMax; p.hp=p.hpMax;
    R.hiddenAtStart=!c.vsSeen(p,a); 
    p.rev=0; let log=[]; let firstSeen=-1, shotsAtLast=0; const ai=a.ai; ai.last={x:p.x,y:p.y}; let mag0=a.mag;
    // 보이다가 은폐되는 상황 재현: 먼저 한번 드러남
    p.rev=1; c.stepVS(0.025); ai.last={x:p.x,y:p.y}; 
    R.seenWhenRevealed=c.vsSeen(p,a);
    for(let i=0;i<400;i++){ c.stepVS(0.025); const d=Math.hypot(a.x-p.x,a.y-p.y); if(i%40===0) log.push({t:+(i*0.025).toFixed(1),d:Math.round(d),seen:c.vsSeen(p,a),lostT:+ai.lostT.toFixed(1),php:Math.round(p.hp),mag:a.mag}); if(firstSeen<0&&d<92&&c.vsSeen(p,a)) firstSeen=i*0.025; }
    R.log=log; R.firstSeenByProximity=firstSeen; R.php=Math.round(p.hp);
    // 2) 쏘면 드러남
    p.hp=p.hpMax; p.rev=0; R.hiddenAgain=!c.vsSeen(p,{x:p.x+400,y:p.y}); c.vsFire(p,0); R.revealedByShot=c.vsSeen(p,{x:p.x+400,y:p.y});
    return R; });
  console.log(JSON.stringify(out,null,1));
  const out2=await pg.evaluate(()=>{
    const c=__cg, R={}; c.vsStart(0,3,'revolver','none','arena'); for(let i=0;i<80;i++) c.stepVS(0.025);
    const AR=c.AR, VS=c.VS; const n0=AR.rocks.length, b0=AR.bushes.length;
    const crate=AR.rocks.find(k=>k.k==='crate'), rock=AR.rocks.find(k=>k.k==='rock'), tnt=AR.rocks.find(k=>k.k==='tnt'), bush=AR.bushes[0];
    // 폭탄이 크레이트와 덤불을 부순다
    c.vsExplode(crate.x,crate.y,66,45,0); R.crateGone=!AR.rocks.includes(crate); 
    R.rockBlast1=(()=>{ c.vsExplode(rock.x,rock.y,66,45,0); return {still:AR.rocks.includes(rock),blast:rock.blast}; })();
    c.vsExplode(rock.x,rock.y,66,45,0); R.rockGone=!AR.rocks.includes(rock);
    c.vsExplode(bush.x,bush.y,66,45,0); R.bushGone=!AR.bushes.includes(bush);
    // 연쇄: tnt 옆에 배럴
    const q=AR.rocks.find(k=>k.k==='tnt'); const nb={k:'barrel',x:q.x+40,y:q.y,r:15,hp:45,maxHp:45,hit:0,blast:0}; AR.rocks.push(nb); c.vsBreak(q,0); for(let i=0;i<40;i++) c.stepVS(0.025); R.chainBarrelGone=!AR.rocks.includes(nb);
    // 총알 긁기
    const cr2=AR.rocks.find(k=>k.k==='crate'); R.crateHp0=cr2&&cr2.hp; 
    R.counts={rocks0:n0,rocks1:AR.rocks.length,bush0:b0,bush1:AR.bushes.length,navDirty:AR.navDirty};
    return R; });
  console.log(JSON.stringify(out2));
  console.log('ERRS',errs.length,errs.slice(0,3));
  await br.close();
})();
