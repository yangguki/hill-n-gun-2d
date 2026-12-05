// v11 스크린샷: 시대 보급 4종 배달 장면 + 시대 무기 연출 → shots/supply/
const {launch}=require('./lib');
const OUT='/workspace/healngun-western-demo/v15/shots/supply/';
(async()=>{
  const {br,pg,errs,W}=await launch({wait:900});
  const S=async(n)=>{ await W(180); await pg.screenshot({path:OUT+n+'.png'}); console.log('shot',n); };
  await pg.evaluate(()=>{ __cg.save.vs.unlock=4; window.__freeze=true; });
  const run=(code)=>pg.evaluate((code)=>{ try{ return (new Function('c',code))(__cg); }catch(e){ return 'ERR '+e.stack; } },code);
  const camAt=(x,y)=>`;{ const Z=c.AR; c.CAM.x=Math.max(0,Math.min(Z.ww-c.W,(${x})-c.W/2)); c.CAM.y=Math.max(0,Math.min(Z.wh-400,(${y})-400*0.5)); }`;
  const ev=async(map,era)=>pg.evaluate((map,era)=>{ const c=__cg; window.__freeze=true; window.__noUfo=false; window.__ufoAt=0; window.__ufoId=null; window.__ufoR=1; window.__aiUfo=false; window.__supEra=era; window.__supId=null; c.vsStart(1,3,'revolver','none',map); c.VS.limit=9999; },map,era);
  const until=(cond,extra)=>run(`const V=c.VS,p=V.p,a=V.a; a.ai.ufoGo=false; a.ai.cool=99; a.ai.lootR=0; a.spd=0; for(let i=0;i<1600;i++){ const u=c.B.sup, L=u&&u.lanes&&u.lanes[0]; if(${cond}) break; c.stepVS(0.02); V.limit=9999; p.hp=p.hpMax=a.hp=a.hpMax=9999; V.bullets.length=0; } const u=c.B.sup, L=u&&u.lanes&&u.lanes[0]; ${extra||''} return L?{x:L.x,sx:L.sx,sy:L.sy,gy:L.gy,ph:L.ph}:null;`);
  // 1) 경고 배너 (전시)
  await ev('big','ww2'); let L=await until(`u&&u.st==='warn'&&u.pt>0.5`); await run(camAt(L.sx,L.sy-60)); await S('01_ww2_warn_banner');
  L=await until(`L&&L.dr&&L.dr.t>0.7`); await run(camAt(L.sx,L.sy-120)); await S('02_ww2_plane_parachute');
  L=await until(`L&&L.landed`); await run(`c.VS.p.x=${L.sx}-90; c.VS.p.y=${L.sy}+30;`+camAt(L.sx,L.sy-60)); await S('03_ww2_crate_landed');
  // 2) 서부 역마차
  await ev('arena','west'); L=await until(`L&&L.ph==='stop'&&L.dr&&L.dr.t>0.25`); await run(camAt(L.sx,L.gy-60)); await S('04_west_stagecoach_throw');
  // 3) 현대 스텔스기 · 포드
  await ev('big','modern'); L=await until(`L&&L.dr&&L.dr.t>0.35`); await run(camAt(L.sx,L.sy-140)); await S('05_modern_jet_pod');
  L=await until(`L&&L.landed`); await run(camAt(L.sx,L.sy-60)); await S('06_modern_pod_landed');
  // 4) 조선 포졸 가마
  await ev('tall','joseon'); L=await until(`L&&L.ph==='hand'&&L.pt>1.6`); await run(camAt(L.x,L.gy-50)); await S('07_joseon_gama_bow');
  await ev('arena','joseon'); L=await until(`L&&L.ph==='in'&&L.pt>1.2`);
  await run(`const V=c.VS, u=c.B.sup, L=u.lanes[0]; V.bullets.push({own:0,x:L.x-40*L.dir,y:L.gy-24,sx:L.x,sy:L.gy,vx:600*L.dir,vy:0,d:10,life:1,r:4,range:999}); for(let i=0;i<30;i++) c.stepVS(0.02);`+camAt(L.x,L.gy-50)); await S('08_joseon_eek_gama_cover');
  L=await until(`L&&L.ph==='gone'`); await run(camAt(L.sx,L.gy-40)); await S('09_joseon_gama_left_as_cover');
  // 5) 떨어지는 상자 쏘면 흩어짐
  await ev('big','ww2'); L=await until(`L&&L.dr&&L.dr.t>0.5`);
  await run(`const V=c.VS,u=c.B.sup,L=u.lanes[0],r=L.dr,q=r.t/r.dur,x=r.x0+(r.tx-r.x0)*q,y=r.y0+(r.ty-r.y0)*q-r.z0*(1-q); V.bullets.push({own:0,x:x-12,y,sx:x-12,sy:y,vx:300,vy:0,d:10,life:1,r:4,range:999}); for(let i=0;i<8;i++) c.stepVS(0.02);`+camAt(L.sx,L.sy-110)); await S('10_ww2_crate_scatter');
  // 6) 무기 연출
  const wep=async(name,id,dist,steps,pre)=>{
    await pg.evaluate(()=>{ const c=__cg; window.__noUfo=true; window.__supEra=null; c.vsStart(1,3,'revolver','none','arena'); for(let i=0;i<110;i++) c.stepVS(0.025); });
    await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; V.bullets.length=0; a.spd=0; a.ai.cool=99; a.ai.lootR=0; a.hp=a.hpMax=9999; p.hp=p.hpMax=9999; a.rollCd=99; a.dynCd=99; A.rocks=A.rocks.filter(k=>Math.abs(k.y-(A.cy+125))>60); A.navDirty=true; p.x=A.cx-200; p.y=A.cy+125; a.x=p.x+${dist}; a.y=p.y; p.aim=0; a.aim=Math.PI; c.equipSp(p,'${id}'); p.mag=c.fullMag(p); ${pre||''} c.vsFire(p,0); for(let i=0;i<${steps};i++){ a.hp=a.hpMax; c.stepVS(0.02); }`+camAt('c.VS.p.x+'+Math.round(dist/2),'c.VS.p.y-40'));
    await S(name);
  };
  await wep('11_fx_whip_pull','whip',190,4,'p.hcRel=0.45;');
  await wep('12_fx_lasso','lasso',170,24);
  await wep('13_fx_bow_full','bow',260,8,'p.hcRel=0.7;');
  await wep('14_fx_bomb_bigyeok','bomb',200,60);
  await wep('15_fx_singijeon','singi',300,22);
  await wep('16_fx_saber_combo','saber',60,3);
  await wep('17_fx_rocket','rocket',300,28);
  await wep('18_fx_flash','flash',220,40);
  await wep('19_fx_shock','shock',220,36);
  await wep('20_fx_mark_laser','mark',380,4);
  await wep('21_fx_lmg','lmg',260,0,'for(let k=0;k<10;k++){ p.fireT=0; c.vsFire(p,0); c.stepVS(0.02); }');
  await wep('22_fx_coach_double','coach',110,3);
  console.log('ERRS',errs.length,errs.slice(0,6).join('\n'));
  await br.close();
})();
