// 안 움직이고 덤불에 숨어만 있는 플레이어 vs AI: 대결이 반드시 끝나는지(교착 방지) + AI가 수색하는지 확인
const {launch}=require('./lib');
(async()=>{
  const {br,pg,errs}=await launch({wait:500});
  const rows=[];
  for(const map of ['arena','big','tall','divide']) for(const ri of [0,1,2,3]){
    const r=await pg.evaluate((map,ri)=>{ const c=__cg; c.save.vs.unlock=4; c.vsStart(ri,3,'revolver','none',map); let steps=0, tmo=0, found=0, lastPh='', rounds=0, ko=0; let hid=0,tot=0;
      const limit=(c.VS.limit+5)/0.025*5;
      while(c.SC==='vs'&&steps<limit){ const V=c.VS, p=V.p, a=V.a;
        if(V.phase==='intro'&&V.pt<0.05){ const A=c.AR; let bi=0; if(A.div) bi=A.bushes.findIndex(b=>b.y>A.cy); const b=A.bushes[Math.max(0,bi)]; p.x=b.x; p.y=b.y; p.rev=0; }
        if(V.phase==='fight'){ p.rev=Math.min(p.rev,0.0001)*0; tot++; if(!c.vsSeen(p,a)) hid++; }
        const ph0=V.phase; c.stepVS(0.025); steps++; const V2=c.VS; if(V2&&ph0==='fight'&&V2.phase==='rend'){ rounds++; if(V2.msg==='시간 종료') tmo++; else ko++; } }
      return {steps,done:c.SC!=='vs',tmo,ko,hid:Math.round(100*hid/Math.max(1,tot)),res:c.VS&&c.VS.score}; },map,ri);
    rows.push(map.padEnd(7)+' rival'+ri+' '+JSON.stringify(r)); }
  console.log(rows.join('\n')); console.log('ERRS',errs.length,errs.slice(0,3)); await br.close();
})();
