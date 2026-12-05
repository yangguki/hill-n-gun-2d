// AI가 (1) 바닥의 총을 주우러 가는지 (2) 좋은 총을 든 플레이어에게 다가와 주먹으로 떨어뜨리고 줍는지 확인
const {launch}=require('./lib');
(async()=>{
  const {br,pg,errs}=await launch({wait:600});
  const out=await pg.evaluate(()=>{
    const c=__cg, R={steal:[],loot:[]}; c.save.vs.unlock=4;
    for(const ri of [0,1,2,3]) for(const map of ['arena','big']){
      let stolen=0,regrab=0,N=8,punches=0;
      for(let t=0;t<N;t++){
        c.vsStart(ri,3,'revolver','none',map); for(let i=0;i<90;i++) c.stepVS(0.025);
        const V=c.VS,p=V.p,a=V.a,A=c.AR; A.drops.length=0; a.ai.lootR=0; p.x=A.cx-40; p.y=A.cy+20; a.x=p.x+200; a.y=p.y-40; a.dynCd=99; p.dynCd=99; p.hp=p.hpMax=999; // 플레이어가 안 죽게(검사용)
        c.equipSp(p,'gold',99); a.ai.lootR=120+330*V.rv.loot; let pc0=a.punchCd, gotDisarm=false, aGot=false;
        for(let i=0;i<320;i++){ p.fireT=1; c.stepVS(0.025); if(a.punchCd>pc0+0.8) punches++; pc0=a.punchCd; if(!p.sp&&!gotDisarm){ gotDisarm=true; } if(gotDisarm&&a.sp) aGot=true; if(V.phase!=='fight') break; }
        if(gotDisarm) stolen++; if(aGot) regrab++; }
      R.steal.push({ri,map,disarmed:stolen+'/'+N,aiGrabbed:regrab+'/'+N,punches}); }
    // (1) 바닥 총 줍기: 플레이어는 가만히, 드롭을 AI 근처에
    for(const ri of [0,1,2,3]){ let got=0,N=8; for(let t=0;t<N;t++){ c.vsStart(ri,3,'revolver','none','arena'); for(let i=0;i<90;i++) c.stepVS(0.025); const V=c.VS,p=V.p,a=V.a,A=c.AR; A.drops.length=0; p.x=A.cx-250; p.y=A.cy+120; p.hp=p.hpMax=999; a.ai.lootR=120+330*V.rv.loot; c.spawnDrop(a.x-120,a.y+30,'gold',{pop:false}); for(let i=0;i<160;i++){ c.stepVS(0.025); if(a.sp){ got++; break; } } } R.loot.push({ri,aiPickedFloorGun:got+'/'+N}); }
    return R; });
  console.log(JSON.stringify(out,null,0).replace(/\},\{/g,'},\n{')); console.log('ERRS',errs.length,errs.slice(0,3)); await br.close();
})();
