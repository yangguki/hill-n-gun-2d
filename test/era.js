// v11 단위 테스트: 시대 보급 이벤트 4종 + 시대 무기 24종 + 채찍/올가미/조선 무기 + 가마 엄폐 + 상자 흩어짐
const {launch}=require('./lib');
let pass=0, fail=0; const chk=(name,ok,info)=>{ if(ok){ pass++; console.log('PASS',name,info!=null?'· '+info:''); } else { fail++; console.log('FAIL',name,info!=null?'· '+info:''); } };
const ERAS=['ww2','west','modern','joseon'];
function c_ids(era){ return {ww2:['pistol','bolt','smg','lmg','nade','rocket'],west:['whip','lasso','coach','buffalo','shoe','derri'],modern:['silence','fold','carbine','mark','shock','flash'],joseon:['bow','spear','saber','match','singi','bomb']}[era]; }
const ONLY=process.argv[2]||'all';
(async()=>{
  const {br,pg,errs}=await launch({wait:700});
  await pg.evaluate(()=>{ __cg.save.vs.unlock=4; window.__freeze=true; });
  const run=(code)=>pg.evaluate((code)=>{ try{ return (new Function('c',code))(__cg); }catch(e){ return {err:String(e.stack).slice(0,600)}; } },code);
  const fresh=(map)=>pg.evaluate((map)=>{ const c=__cg; window.__freeze=true; window.__noUfo=true; window.__ufoAt=null; window.__ufoId=null; window.__supEra=null; window.__supId=null; window.__eraStat={};
    c.vsStart(1,3,'revolver','none',map||'arena'); for(let i=0;i<110;i++) c.stepVS(0.025); const V=c.VS,p=V.p,a=V.a,A=c.AR;
    V.bullets.length=0; a.spd=0; a.ai.cool=99; a.ai.lootR=0; a.hp=a.hpMax=9999; p.hp=p.hpMax=9999; a.rollCd=99; a.dynCd=99; a.roll=0; p.x=A.cx-190; p.y=A.cy+125; a.x=A.cx+60; a.y=A.cy+125;
    A.rocks.length=0; A.bushes.length=0; A.navDirty=true; V.limit=9999; },map);
  const freshEv=(map,era,id)=>pg.evaluate((map,era,id)=>{ const c=__cg; window.__freeze=true; window.__noUfo=false; window.__ufoAt=0; window.__ufoId=null; window.__ufoR=1; window.__aiUfo=false; window.__supEra=era; window.__supId=id||null; window.__supStat={};
    c.vsStart(1,3,'revolver','none',map); const V=c.VS; V.limit=9999; },map,era,id);
  let r;
  if(ONLY==='all'||ONLY==='ev'){
  for(const map of ['arena','big','tall','divide']) for(const era of ERAS){
    await freshEv(map,era);
    r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; const seq=[]; let last=null,landed=null,t=0; a.ai.ufoGo=false; a.ai.lootR=0; a.ai.cool=99;
      for(let i=0;i<2400;i++){ c.stepVS(0.025); t+=0.025; V.limit=9999; p.hp=p.hpMax=9999; a.hp=a.hpMax=9999; V.bullets.length=0; const u=c.B.sup; if(u&&u.st!==last){ last=u.st; seq.push(u.st); }
        if(u&&u.landedAll&&!landed) landed=A.rocks.filter(k=>k.sup).map(k=>({x:Math.round(k.x),y:Math.round(k.y),id:k.lootId,sup:k.sup,loot:k.loot})); if(u&&u.st==='done') break; }
      return {seq,landed,stat:window.__supStat,ufo:!!c.B.ufo,left:A.rocks.filter(k=>k.sup).length,div:A.div?A.cy:null,once:V.ufoCount,gama:A.rocks.filter(k=>k.gama).length};`);
    const n=map==='divide'?2:1;
    chk(`event[${map}/${era}]: 경고→운행→착지→종료`,['wait>warn>run>done','warn>run>done'].includes(r.seq.join('>')),r.seq.join('>'));
    chk(`event[${map}/${era}]: 시대 상자 ${n}개 (그 시대 무기)`,r.landed&&r.landed.length===n&&r.landed.every(k=>k.sup===era&&k.loot&&c_ids(era).includes(k.id)),JSON.stringify(r.landed));
    if(n===2) chk(`event[${map}/${era}]: 양쪽 편에 하나씩`,r.landed&&Math.sign(r.landed[0].y-r.div)!==Math.sign(r.landed[1].y-r.div));
    chk(`event[${map}/${era}]: 25초 뒤 사라짐 · 한 판에 한 번 · 외계선 없음`,r.left===0&&r.once===1&&!r.ufo&&r.stat.start===1&&r.stat.era===era,JSON.stringify({left:r.left,once:r.once,stat:r.stat}));
    chk(`event[${map}/${era}]: 건드리지 않으면 가마 엄폐물 없음`,r.gama===0);
  }
  for(const era of ERAS){
    await freshEv('arena',era);
    r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; a.ai.ufoGo=false; a.ai.lootR=0; a.ai.cool=99; for(let i=0;i<800&&!(c.B.sup&&c.B.sup.landedAll);i++){ c.stepVS(0.025); V.limit=9999; p.hp=p.hpMax=9999; a.hp=a.hpMax=9999; V.bullets.length=0; }
      const k=A.rocks.find(k=>k.sup); if(!k) return {none:true}; const id=k.lootId; c.vsBreak(k,0); for(let i=0;i<4;i++) c.stepVS(0.025); const d=A.drops.find(d=>d.id===id); if(!d) return {id,drop:null};
      for(let i=0;i<40&&!p.sp;i++){ p.x=d.x; p.y=d.y; c.stepVS(0.025); } return {id,drop:true,eq:p.sp&&p.sp.id,era:c.SPG[id].era,tag:!!d.sup};`);
    chk(`event[${era}]: 상자 부수면 시대 무기 드롭 → 장착`,r.drop&&r.eq===r.id&&r.era===era,JSON.stringify(r));
  }
  for(const era of ERAS){
    await pg.evaluate((era)=>{ window.__freeze=false; const c=__cg; c.save.guns.revolver=1; c.toVillage(); window.__noUfo=false; window.__ufoAt=0.5; window.__supEra=era; window.__supId=null; window.__supStat={}; c.startRun(); window.__freeze=true; },era);
    r=await run(`const seq=[]; let last=null,land=0; for(let i=0;i<2400;i++){ c.step(0.025); const B=c.B; if(B&&B.hero){ B.hero.hp=999; B.hero.inv=1; } const u=B&&B.sup; if(u&&u.st!==last){ last=u.st; seq.push(u.st); }
      if(u&&u.landedAll&&!land){ land=c.AR.rocks.filter(k=>k.sup).length; const k=c.AR.rocks.find(k=>k.sup); if(k){ const id=k.lootId; c.vsBreak(k,0); for(let j=0;j<4;j++) c.step(0.025); const d=c.AR.drops.find(d=>d.id===id); if(d){ for(let j=0;j<40&&!B.hero.sp;j++){ B.hero.x=d.x; B.hero.y=d.y; c.step(0.025); } return {seq,land,id,eq:B.hero.sp&&B.hero.sp.id}; } return {seq,land,id,nodrop:1}; } } } return {seq,land};`);
    chk(`campaign[${era}]: 이벤트 → 착지 → 부수고 장착`,r.land===1&&r.eq===r.id&&r.seq.includes('run'),JSON.stringify(r));
  }
  }
  const ALL=[].concat(...ERAS.map(c_ids));
  if(ONLY==='all'||ONLY==='wep'){
  for(const id of ALL){
    await fresh('arena');
    r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR,S=c.SPG['${id}'], g=S.g, H={whip:0.45,spear:0.45,bow:0.7}['${id}'];
      const dist={whip:150,spear:90,saber:55,bow:220,coach:110,derri:110,XX:0,fold:140,nade:200,bomb:200,match:260}['${id}']||Math.min(g.pref||220,g.range*0.7);
      a.x=p.x+dist; a.y=p.y; c.equipSp(p,'${id}',S.ammo); p.mag=c.fullMag(p); const hits=[]; let hp=a.hp, shots=0;
      for(let i=0;i<500&&shots<3;i++){ if(p.fireT<=0&&p.mag>0&&p.reload<=0){ if(H) p.hcRel=H; c.vsFire(p,Math.atan2(a.y-p.y,a.x-p.x)); shots++; }
        c.stepVS(0.01); p.hp=p.hpMax=9999; a.x=p.x+dist; a.y=p.y; a.stun=0; if(a.hp<hp){ hits.push(+(hp-a.hp).toFixed(1)); hp=a.hp; } }
      for(let i=0;i<150;i++){ c.stepVS(0.01); a.x=p.x+dist; a.y=p.y; if(a.hp<hp){ hits.push(+(hp-a.hp).toFixed(1)); hp=a.hp; } }
      const base=({bow:36,whip:18,spear:22,saber:16}['${id}']||g.dmg)*(g.pellets>1?('${id}'==='coach'?8:g.pellets):1); return {hits,shots,stat:window.__eraStat['${id}']||0,mul:p.dmgMul,base};`);
    const tot=r.hits.reduce((s,x)=>s+x,0), mx=Math.max(0,...r.hits);
    chk(`weapon[${id}]: 발사·명중·피해 범위`,r.stat>=1&&tot>0&&mx<=r.base*r.mul*2.3+1,JSON.stringify({hits:r.hits.slice(0,8),stat:r.stat,base:r.base,mul:r.mul}));
  }
  let campOk=0, campBad=[];
  for(const id of ALL){
    await pg.evaluate(()=>{ window.__freeze=false; const c=__cg; c.toVillage(); window.__noUfo=true; window.__supEra=null; c.startRun(); window.__freeze=true; window.__eraStat={}; });
    r=await run(`for(let i=0;i<120;i++){ c.step(0.025); c.B.hero.hp=999; } const h=c.B.hero; const es=c.B.enemies.filter(e=>!e.dead); if(!es.length) return {noEnemy:true}; const e=es[0]; c.B.enemies.length=0; c.B.enemies.push(e); c.B.total=99; c.AR.rocks.length=0; c.AR.navDirty=true; c.equipSp(h,'${id}',30); h.mag=c.gunStats().mag;
      const d={whip:140,spear:80,saber:50}['${id}']||120; const H={whip:0.45,spear:0.45,bow:0.7}['${id}']; let hp0=e.hp, hit=false; const ex=c.W*0.6, ey=240; h.reload=0;
      for(let i=0;i<300&&!hit;i++){ e.x=ex; e.y=ey; h.x=e.x-d; h.y=e.y; h.aim=0; if(h.fireT<=0&&h.mag>0&&h.reload<=0){ if(H) h.hcRel=H; c.fireGun(); h.fireT=h.eFT!=null?h.eFT:0.3; h.eFT=null; } c.step(0.01); h.hp=999; h.inv=1; e.x=ex; e.y=ey; if(e.hp<hp0||e.dead) hit=true; e.stun=0; }
      return {hit,stat:window.__eraStat['${id}']||0};`);
    if(r.hit&&r.stat>0) campOk++; else campBad.push(id+':'+JSON.stringify(r));
  }
  chk('campaign: 시대 무기 24종 발사 → 적 피해',campOk===24,campOk+'/24 '+campBad.join(' '));
  }
  if(ONLY==='all'||ONLY==='mech'){
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a; a.x=p.x+190; a.y=p.y; c.equipSp(p,'whip',14); p.mag=14; const d0=a.x-p.x; p.hcRel=0.45; c.vsFire(p,0); const d1=a.x-p.x; return {d0,d1,dmg:+(9999-a.hp).toFixed(1)};`);
  chk('whip: 모아 치면 48px 끌어당김',r.d0-r.d1>=40&&r.d0-r.d1<=50&&r.dmg>0,JSON.stringify(r));
  r=await run(`const V=c.VS,p=V.p,a=V.a; p.fireT=0; a.x=p.x+150; a.y=p.y; a.reload=0.5; a.reloadMax=1; p.hcRel=0; c.vsFire(p,0); return {rl:a.reload};`);
  chk('whip: 딱 치면 상대 장전이 끊김(+0.3초)',Math.abs(r.rl-0.8)<0.01,JSON.stringify(r));
  r=await run(`const V=c.VS,p=V.p,a=V.a; p.fireT=0; a.x=p.x+150; a.y=p.y; a.reload=0; a.roll=0.2; a.rdx=1; a.rdy=0; p.hcRel=0; c.vsFire(p,0); return {roll:a.roll};`);
  chk('whip: 구르는 중이면 구르기 끊음',r.roll===0,JSON.stringify(r));
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a; a.x=p.x+160; a.y=p.y; c.equipSp(p,'lasso',6); p.mag=1; c.vsFire(p,0); let i=0; for(;i<200&&!(a.lassoT>0);i++){ c.stepVS(0.01); a.x=p.x+160; a.y=p.y; } const sm=c.slowMul(a); a.rollCd=0; a.roll=0; c.vsRoll(a,1,0); const rolled=a.roll>0; return {lt:a.lassoT,sm,rolled,dmg:+(9999-a.hp).toFixed(1)};`);
  chk('lasso: 맞으면 묶임(1초) · 이동 x0.2 · 구르기 불가',r.lt>0.8&&Math.abs(r.sm-0.2)<0.01&&!r.rolled&&r.dmg>0,JSON.stringify(r));
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a; c.equipSp(p,'spear',16); p.mag=16; a.x=p.x+140; a.y=p.y; const x0=p.x; p.hcRel=0.45; c.vsFire(p,0); return {lunge:+(p.x-x0).toFixed(1),dmg:+(9999-a.hp).toFixed(1),ft:p.fireT,mul:p.dmgMul};`);
  chk('spear: 모아 찌르면 50px 돌진 + 22 피해 + 0.4초 경직',Math.abs(r.lunge-50)<2&&Math.abs(r.dmg-22*r.mul)<1.5&&r.ft>0.8,JSON.stringify(r));
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a; c.equipSp(p,'saber',30); p.mag=30; a.x=p.x+50; a.y=p.y; const ds=[]; for(let k=0;k<3;k++){ const h=a.hp; p.fireT=0; c.vsFire(p,0); ds.push(+((h-a.hp)/p.dmgMul).toFixed(1)); c.stepVS(0.1); a.x=p.x+50; a.y=p.y; } return {ds};`);
  chk('saber: 3연속 베기 10→12→16',r.ds[0]===10&&r.ds[1]===12&&r.ds[2]===16,JSON.stringify(r));
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a; c.equipSp(p,'bow',20); p.mag=20; a.x=p.x+220; a.y=p.y; const res=[]; for(const ch of [0.15,0.7]){ const h=a.hp; p.fireT=0; p.hcRel=ch; c.vsFire(p,0); for(let i=0;i<80;i++){ c.stepVS(0.01); a.x=p.x+220; a.y=p.y; } res.push(+((h-a.hp)/p.dmgMul).toFixed(1)); } return {res};`);
  chk('bow: 덜 당기면 16, 끝까지 당기면 36 (치명타 가능)',Math.abs(r.res[0]-16)<1&&(Math.abs(r.res[1]-36)<1||Math.abs(r.res[1]-57.6)<1),JSON.stringify(r));
  r=await run(`const V=c.VS,p=V.p; p.fireT=0; p.mag=10; p.reload=0; p.roll=0; p.stun=0; let fired=0; const fn=()=>{fired++;}; for(let i=0;i<20;i++) c.eraHold(p,true,0.02,fn); const mid=p.hc, f1=fired, dw=p.drawT; c.eraHold(p,false,0.02,fn); return {mid:+mid.toFixed(2),f1,fired,dw};`);
  chk('bow: 누르면 모으고(이동 느림) 떼면 발사',r.mid>0.35&&r.f1===0&&r.fired===1&&r.dw>0,JSON.stringify(r));
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a; c.equipSp(p,'match',8); p.mag=1; a.x=p.x+260; a.y=p.y; c.vsFire(p,0); const n0=V.bullets.length; let t=0; while(V.bullets.length===n0&&t<1){ c.stepVS(0.01); t+=0.01; } return {delay:+t.toFixed(2)};`);
  chk('match(조총): 0.35초 심지 뒤 발사',Math.abs(r.delay-0.35)<0.03,JSON.stringify(r));
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a; c.equipSp(p,'bomb',6); p.mag=3; a.x=p.x+200; a.y=p.y; c.vsFire(p,0); const e=c.B.al.ex.find(e=>e.w==='bomb'); let t=0,boom=false; const hp=a.hp; for(;t<4&&!boom;t+=0.01){ c.stepVS(0.01); a.x=p.x+200; a.y=p.y; if(!c.B.al.ex.includes(e)) boom=true; } for(let i=0;i<5;i++) c.stepVS(0.01); return {boom,t:+t.toFixed(2),dmg:+(hp-a.hp).toFixed(1)};`);
  chk('bomb(비격진천뢰): 심지 끝나면 폭발 + 피해',r.boom&&r.dmg>0,JSON.stringify(r));
  await fresh('arena');
  r=await run(`const V=c.VS,p=V.p,a=V.a; c.equipSp(p,'singi',8); p.mag=4; a.x=p.x+260; a.y=p.y; const hp=a.hp; c.vsFire(p,0); for(let i=0;i<200;i++){ c.stepVS(0.01); a.x=p.x+260; a.y=p.y; } return {dmg:+(hp-a.hp).toFixed(1)};`);
  chk('singi(신기전): 날아가 폭발 + 피해',r.dmg>0,JSON.stringify(r));

  await freshEv('arena','joseon');
  r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; a.ai.ufoGo=false; a.ai.cool=99; a.ai.lootR=0; let L=null; for(let i=0;i<400;i++){ c.stepVS(0.025); V.limit=9999; p.hp=p.hpMax=a.hp=a.hpMax=9999; V.bullets.length=0; const u=c.B.sup; if(u&&u.st==='run'&&u.lanes[0].ph==='in'&&u.lanes[0].pt>0.8){ L=u.lanes[0]; break; } }
    if(!L) return {noLane:true}; V.bullets.push({own:0,x:L.x-40*L.dir,y:L.gy-24,sx:L.x,sy:L.gy,vx:600*L.dir,vy:0,d:10,life:1,r:4,range:999}); for(let i=0;i<4;i++) c.stepVS(0.01);
    const g=A.rocks.find(k=>k.gama); const ph=L.ph; for(let i=0;i<200;i++){ c.stepVS(0.025); p.hp=a.hp=9999; }
    if(!g) return {ph,noGama:true,stat:window.__supStat};
    V.bullets.push({own:0,x:g.x-60,y:g.y,sx:g.x-60,sy:g.y,vx:600,vy:0,d:10,life:1,r:4,range:999}); for(let i=0;i<20;i++) c.stepVS(0.01); const blocked=!V.bullets.some(b=>b.x>g.x+g.r+5);
    c.vsExplode(g.x,g.y,0); c.vsDestroyAt(g.x,g.y,80,0); c.exBoom(g.x,g.y,60,48,0,'rocket'); c.exBoom(g.x,g.y,60,48,0,'rocket'); c.exBoom(g.x,g.y,70,22,0,'bomb'); for(let i=0;i<10;i++) c.stepVS(0.02);
    const still=A.rocks.includes(g); const L0=c.B.sup&&c.B.sup.lanes[0];
    return {ph,gama:true,still,blocked,stat:window.__supStat,landed:L0&&L0.landed,hp:g.hp};`);
  chk('joseon: 포졸 맞추면 "히익!" 도망 · 가마가 엄폐물로 남음',r.gama&&r.ph==='flee'&&r.stat.gama===1,JSON.stringify(r));
  chk('joseon: 가마가 총알을 막음',r.blocked);
  chk('joseon: 가마는 폭발·로켓·다이너마이트로 안 부서짐',r.still&&r.hp===2,JSON.stringify({still:r.still,hp:r.hp}));
  chk('joseon: 도망쳐도 상자는 내려놓음',r.landed===true);

  for(const era of ['ww2','modern']){
    await freshEv('big',era);
    r=await run(`const V=c.VS,p=V.p,a=V.a,A=c.AR; a.ai.ufoGo=false; a.ai.cool=99; a.ai.lootR=0; let L=null; for(let i=0;i<600;i++){ c.stepVS(0.025); V.limit=9999; p.hp=p.hpMax=a.hp=a.hpMax=9999; V.bullets.length=0; const u=c.B.sup; if(u&&u.lanes&&u.lanes[0].dr&&u.lanes[0].dr.t>0.25){ L=u.lanes[0]; break; } }
      if(!L) return {none:true}; const r=L.dr, tx=r.tx, ty=r.ty; const q=Math.min(1,r.t/r.dur), x=r.x0+(r.tx-r.x0)*q, y=r.y0+(r.ty-r.y0)*q, z=r.k==='chute'?r.z0*(1-q):r.z0*Math.pow(1-q,1.6);
      V.bullets.push({own:0,x:x-12,y:y-z,sx:x-12,sy:y-z,vx:300,vy:0,d:10,life:1,r:4,range:999}); for(let i=0;i<3;i++) c.stepVS(0.01);
      for(let i=0;i<200&&!L.landed;i++) c.stepVS(0.025); const k=L.c; return {scat:window.__supStat.scat||0,moved:k?+Math.hypot(k.x-tx,k.y-ty).toFixed(1):null,landed:L.landed};`);
    chk(`scatter[${era}]: 떨어지는 ${era==='ww2'?'상자':'포드'} 맞추면 흩어져 착지`,r.scat===1&&r.landed&&r.moved>=(era==='ww2'?30:15),JSON.stringify(r));
  }
  await freshEv('big','ww2');
  r=await run(`const V=c.VS,p=V.p,a=V.a; a.ai.ufoGo=false; a.ai.cool=99; let L=null; for(let i=0;i<600;i++){ c.stepVS(0.025); V.limit=9999; p.hp=a.hp=9999; V.bullets.length=0; const u=c.B.sup; const A=c.AR; if(u&&u.lanes&&u.lanes[0].ph==='fly'&&!u.lanes[0].dr&&u.lanes[0].x>A.bx0+120&&u.lanes[0].x<A.bx1-120){ L=u.lanes[0]; break; } }
    if(!L) return {none:true}; c.AR.rocks.length=0; c.AR.bushes.length=0; for(let k=0;k<3;k++){ const y=L.sy-(L.alt||230); V.bullets.push({own:0,x:L.x+30*L.dir-20,y,sx:0,sy:0,vx:400,vy:0,d:10,life:1,r:4,range:999}); for(let i=0;i<2;i++) c.stepVS(0.01); }
    return {hits:L.hits,early:!!L.dr,smoke:L.smoke};`);
  chk('ww2: 수송기 3발 맞으면 일찍 투하',r.hits>=3&&r.early&&r.smoke===1,JSON.stringify(r));
  await freshEv('big','west');
  r=await run(`const V=c.VS,p=V.p,a=V.a; a.ai.ufoGo=false; a.ai.cool=99; let L=null; for(let i=0;i<600;i++){ c.stepVS(0.025); V.limit=9999; p.hp=a.hp=9999; V.bullets.length=0; const u=c.B.sup; if(u&&u.lanes&&u.lanes[0].ph==='in'&&u.lanes[0].pt>0.6){ L=u.lanes[0]; break; } }
    if(!L) return {none:true}; for(let k=0;k<2;k++){ V.bullets.push({own:0,x:L.x-40,y:L.gy-26,sx:0,sy:0,vx:500,vy:0,d:10,life:1,r:4,range:999}); for(let i=0;i<2;i++) c.stepVS(0.01); }
    const ph=L.ph; for(let i=0;i<200&&!L.landed;i++) c.stepVS(0.025); return {hits:L.hits,ph,drop:!!L.dr,landed:L.landed};`);
  chk("west: 역마차 2발 → '히힝!' 상자 던지고 떠남",r.hits===2&&r.ph==='out'&&r.landed,JSON.stringify(r));
  r=await run(`const out={}; for(const m of ['arena','big','tall','divide']){ c.VS.mapId=m; out[m]=c.supWeights(); } return out;`);
  chk('weights: 광장 서부+15% · 분리/세로 조선+15% · 큰맵 전시·현대+10%',r.arena.west===1.15&&r.tall.joseon===1.15&&r.divide.joseon===1.15&&Math.abs(r.big.ww2-1.1)<1e-9&&Math.abs(r.big.modern-1.1)<1e-9&&r.arena.alien===1,JSON.stringify(r));
  r=await run(`window.__supEra=null; window.__ufoAt=null; window.__ufoId=null; const cnt={}; c.VS.mapId='arena'; for(let i=0;i<20000;i++){ const e=c.supPickEra(); cnt[e]=(cnt[e]||0)+1; } return cnt;`);
  chk('weights: 5종 무작위 (광장 2만 번)',Object.keys(r).length===5&&r.west>r.alien,JSON.stringify(r));
  await pg.evaluate(()=>{ __cg.save.lowfx=true; });
  await freshEv('arena','modern');
  r=await run(`const V=c.VS,p=V.p,a=V.a; a.ai.ufoGo=false; a.ai.cool=99; for(let i=0;i<800&&!(c.B.sup&&c.B.sup.landedAll);i++){ c.stepVS(0.025); V.limit=9999; p.hp=a.hp=9999; V.bullets.length=0; } a.x=p.x+200; a.y=p.y; a.spd=0; c.equipSp(p,'flash',6); p.mag=3; c.vsFire(p,0); let dz=false; for(let i=0;i<80;i++){ c.stepVS(0.01); a.x=p.x+200; a.y=p.y; if(a.dazT>0) dz=true; } return {land:!!(c.B.sup&&c.B.sup.landedAll),dz};`);
  chk('lowfx: 저사양에서도 이벤트·섬광탄 정상',r.land&&r.dz,JSON.stringify(r));
  await pg.evaluate(()=>{ __cg.save.lowfx=false; });
  }
  console.log('ERRS',errs.length,errs.slice(0,8).join('\n'));
  chk('콘솔 오류 없음',errs.length===0);
  console.log(`\n결과: ${pass} 통과 / ${fail} 실패`);
  await br.close(); process.exit(fail?1:0);
})();
