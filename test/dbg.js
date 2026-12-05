const {launch}=require('./lib'); const inject=require('./inject');
(async()=>{
  const ri=+(process.argv[2]||3);
  const {br,pg,errs}=await launch({wait:500});
  await pg.evaluate(inject);
  await pg.evaluate(ri=>{ __cg.vsStart(ri,3,'revolver','none'); const c=__cg; let st={af:0,pf:0,ad:0,pd:0,t:0}; let ap=c.VS.a.mag, pp=c.VS.p.mag, ah=c.VS.a.hp, ph=c.VS.p.hp;
    for(let i=0;i<2400;i++){ c.stepVS(0.025); const V=c.VS; if(!V) break; if(V.a.mag<ap) st.af++; if(V.a.mag>ap) {} ap=V.a.mag; if(V.p.mag<pp) st.pf++; pp=V.p.mag; if(V.a.hp<ah) st.ad+=ah-V.a.hp; ah=V.a.hp; if(V.p.hp<ph) st.pd+=ph-V.p.hp; ph=V.p.hp; st.t=V.t; st.ph=V.phase; st.dist=Math.round(Math.hypot(V.a.x-V.p.x,V.a.y-V.p.y)); st.am=V.a.mode; }
    window.__st=st; },ri);
  console.log(JSON.stringify(await pg.evaluate(()=>window.__st)),errs.slice(0,3));
  await br.close();
})();
