// 사용: node bot.js [gun] [tier 0/1/2] [shots] [prefTag]   — 수동 입력(스틱/버튼)으로 캠페인 전체를 플레이하는 봇
const {launch}=require('./lib'); const inject=require('./inject');
const gun=process.argv[2]||'revolver', sel=+(process.argv[3]||1), shots=process.argv[4]==='shots', pref=process.argv[5]||'사격', maxStage=+(process.env.MAXSTAGE||9), ERR=+(process.env.ERR||0), CAD=+(process.env.CAD||3), LEAD=process.env.LEAD===undefined?0.7:+process.env.LEAD;
(async()=>{
  const {br,pg,errs,W}=await launch({wait:700});
  const shot=async(n)=>{ if(shots){ await W(250); await pg.screenshot({path:'../shots/extra-'+n+'.png'}); } };
  await pg.evaluate((g)=>{ __cg.save.guns[g]=1; __cg.save.vs.unlock=4; },gun);
  await pg.evaluate(inject); await pg.evaluate((E,C,L)=>{window.__P={ERR:E,CAD:C,LEAD:L};},ERR,CAD,LEAD);
  await pg.evaluate(()=>{ __cg.toVillage(); });
  await pg.evaluate((g,s)=>{ __cg.V.gun=g; __cg.V.sel=s; },gun,sel);
  await pg.evaluate(()=>{
    const c=__cg, IN=window.__in;
    function segD(px,py,x1,y1,x2,y2){ const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1; let t=((px-x1)*dx+(py-y1)*dy)/l; t=Math.max(0,Math.min(1,t)); return Math.hypot(px-x1-dx*t,py-y1-dy*t); }
    function danger(x,y){ const B=c.B; let d=0;
      for(const w of B.warns){
        if(w.k==='cone'){ const a=Math.atan2(y-w.y,x-w.x); const df=Math.abs(Math.atan2(Math.sin(a-w.a),Math.cos(a-w.a))); if(df<w.half+0.16) d+=2; }
        else if(w.k==='lanes'){ for(const lx of w.xs) if(Math.abs(x-lx)<w.w/2+16) d+=2; }
        else if(w.k==='rings'){ for(const p of w.pts) if(Math.hypot(x-p.x,y-p.y)<w.r+18) d+=2; }
        else if(w.k==='train'){ if(Math.abs(y-w.y)<w.hw+18) d+=3; }
        else if(w.k==='fan'){ for(let k=-2;k<=2;k++){ const a=w.a+k*0.2; if(segD(x,y,w.x,w.y,w.x+Math.cos(a)*600,w.y+Math.sin(a)*600)<20) d+=1; } }
        else if(w.k==='fuse'){ if(segD(x,y,w.x,w.y,w.x+Math.cos(w.a)*w.len,w.y+Math.sin(w.a)*w.len)<40) d+=3; } }
      for(const l of B.lobs) if(Math.hypot(x-l.tx,y-l.ty)<l.r+16) d+=3;
      for(const z of B.haz){ if(z.k==='rock'&&Math.hypot(x-z.x,y-z.y)<46) d+=3; if(z.k==='cart'&&Math.abs(y-z.y)<30) d+=2; if(z.k==='tumble'&&Math.abs(y-z.y)<30) d+=1.5; }
      for(const b of B.eb){ for(const tt of[0.1,0.25,0.4]){ if(Math.hypot(x-(b.x+b.vx*tt),y-(b.y+b.vy*tt))<20) d+=1.5; } }
      for(const e of B.enemies){ if(e.dead||e.boss||e.under) continue; const dd=Math.hypot(x-e.x,y-e.y); if(dd<e.r+26) d+=1; if(e.type==='mole'&&e.st==='pop'&&dd<44) d+=2; if((e.type==='coyote'||e.type==='armadillo')&&(e.wind>0||e.dashV>0)){ if(segD(x,y,e.x,e.y,e.x+Math.cos(e.dashAng)*260,e.y+Math.sin(e.dashAng)*260)<26) d+=2; } }
      return d; }
    function goal(){ const B=c.B, A=c.AR, h=B.hero;
      if(!B.boss) return B.captured?{x:h.x,y:h.y}:{x:A.zone.x,y:A.zone.y};
      const bo=B.boss_o; if(!bo) return {x:h.x,y:h.y};
      if(A.kind==='desert') return {x:A.cx+Math.sin(B.t*0.5)*80,y:A.cy+50};
      if(A.kind==='canyon') return {x:Math.max(40,Math.min(c.W-40,bo.x)),y:A.gy+A.half+50};
      return {x:Math.max(40,Math.min(c.W-40,bo.x)),y:Math.min(340,bo.y+190)};
    }
    const prev=new Map();
    function pickTarget(){ const B=c.B,h=B.hero,st=c.gunStats(); let best=null,bs=1e9;
      for(const e of B.enemies){ if(e.dead||e.under||(e.spawnT>0)) continue; const d=Math.hypot(e.x-h.x,e.y-h.y); if(d>st.range*0.98) continue; const s=d-(e.boss?60:0)-(e.type==='cactus'||e.type==='goat'?25:0); if(s<bs){bs=s;best=e;} } return best; }
    let tick=0;
    window.__bot=function(stepsMax,wantShot){
      let i=0;
      for(;i<stepsMax&&c.SC==='battle';i++){
        const B=c.B,h=B.hero;
        if(B.over>0){ IN.release(); c.step(0.025); continue; }
        if(i%window.__P.CAD===0){
          // 이동 (위험 회피)
          let g=goal(); const ah=c.areaAt(h.x,h.y), hc=c.connAt(h.x,h.y); if(c.areaAt(g.x,g.y)!==ah||hc){ const n=c.navTo(h,g.x,g.y); g={x:n.x,y:n.y}; }
          let best=null,bs=1e9; const cur=danger(h.x,h.y);
          const cands=[{x:g.x,y:g.y}]; for(let k=0;k<12;k++){ for(const r of[45,90,140]){ cands.push({x:h.x+Math.cos(k*0.5236)*r,y:h.y+Math.sin(k*0.5236)*r}); } }
          for(const p of cands){ if(p.x<20||p.x>c.W-20||p.y<58+h.r||p.y>382) continue; const a=c.areaAt(p.x,p.y), pc=c.connAt(p.x,p.y); if(a===-1&&!pc) continue; if(a!==ah&&!(pc&&(hc||pc===c.connAt(g.x,g.y)))&&!(hc&&pc===hc)) continue; const s=danger(p.x,p.y)*400+Math.hypot(p.x-g.x,p.y-g.y)+Math.hypot(p.x-h.x,p.y-h.y)*0.3; if(s<bs){bs=s;best=p;} }
          let mvx=0,mvy=0; if(best){ const dx=best.x-h.x, dy=best.y-h.y, l=Math.hypot(dx,dy); if(l>6){ mvx=dx/l*Math.min(1,l/30); mvy=dy/l*Math.min(1,l/30); } }
          IN.move(mvx,mvy); h.__mv={x:mvx,y:mvy};
          if(cur>=2&&h.rollCd<=0&&best&&(mvx||mvy)) IN.roll();
          // 조준·사격
          const tg=pickTarget(); const st=c.gunStats();
          if(tg&&h.reload<=0&&h.mag>0){ const pv=prev.get(tg); let vx=0,vy=0; if(pv&&B.t>pv.t){ vx=(tg.x-pv.x)/(B.t-pv.t); vy=(tg.y-pv.y)/(B.t-pv.t); } prev.set(tg,{x:tg.x,y:tg.y,t:B.t});
            const d=Math.hypot(tg.x-h.x,tg.y-h.y), tt=d/st.spd; const ax=tg.x+vx*tt*window.__P.LEAD-h.x, ay=tg.y+vy*tt*window.__P.LEAD-(h.y-6); IN.aim(Math.atan2(ay,ax)+(Math.random()-0.5)*2*window.__P.ERR,true); }
          else IN.aim(0,false);
          // 수동 장전 (+ 액티브 장전)
          if(h.reload<=0&&(h.mag<=0||(!tg&&h.mag<st.mag*0.6))) IN.reload();
          else if(h.reload>0&&!h.rlTried){ const el=h.reloadMax-h.reload; if(el>=0.47*h.rlBase&&el<=0.64*h.rlBase) IN.reload(); }
          // 폭탄 (포물선 조준)
          const alive=B.enemies.filter(e=>!e.dead&&!e.under&&!e.boss);
          let dt0=null; const near=alive.filter(e=>Math.hypot(e.x-h.x,e.y-h.y)<150);
          if(near.length>=3){ const cx=near.reduce((s,e)=>s+e.x,0)/near.length, cy=near.reduce((s,e)=>s+e.y,0)/near.length; dt0={x:cx,y:cy}; }
          else if(B.boss&&B.boss_o&&Math.hypot(B.boss_o.x-h.x,B.boss_o.y-h.y)<240) dt0={x:B.boss_o.x,y:B.boss_o.y};
          if(dt0&&h.dynCd<=0&&Math.hypot(dt0.x-h.x,dt0.y-h.y)>85) IN.dyn(Math.atan2(dt0.y-h.y,dt0.x-h.x),Math.hypot(dt0.x-h.x,dt0.y-h.y));
        }
        c.step(0.025);
        if(wantShot){ const B2=c.B; if(!B2||c.SC!=='battle') break;
          if(wantShot==='zone'&&!B2.boss&&B2.t>7&&B2.enemies.filter(e=>!e.dead).length>=3&&B2.coins.length>0) return {snap:'zone',i};
          if(wantShot==='boss'&&B2.boss&&(B2.warns.some(w=>w.t>0.7&&w.t<w.warn)||B2.lobs.some(l=>l.t>0.6))&&B2.boss_o&&B2.boss_o.hp<B2.boss_o.maxHp*0.92) return {snap:'boss',i}; }
      }
      IN.release();
      const B=c.B; return {i,sc:c.SC,stage:c.R&&c.R.stage,hp:c.R&&c.R.hp,coins:c.R&&Math.floor(c.R.coins),note:B&&B.note,killed:B&&B.killed,total:B&&B.total,boss:B&&B.boss,bossHp:B&&B.boss_o?Math.round(B.boss_o.hp/B.boss_o.maxHp*100):null,t:B&&Math.round(B.t),cap:B&&B.captured};
    };
  });
  await pg.evaluate(()=>__cg.startRun());
  const log=[]; let guard=0; const taken={};
  while(guard++<250){
    const sc=await pg.evaluate(()=>__cg.SC);
    if(sc==='battle'){
      const st=await pg.evaluate(()=>({stage:__cg.R.stage,boss:__cg.B.boss}));
      const name=['03-desert','','07-boss-gatling','04-canyon','','08-boss-train','05-mine','','09-boss-miner'][st.stage];
      const want=shots&&name&&!taken[name]?(st.boss?'boss':'zone'):null;
      const res=await pg.evaluate((w)=>window.__bot(w?6000:30000,w),want);
      if(res.snap){ taken[name]=1; await pg.evaluate(()=>__cg.setPaused(true)); await shot(name); await pg.evaluate(()=>__cg.setPaused(false)); continue; }
      log.push(JSON.stringify(res));
      if(st.stage+1>=maxStage&&res.note==='win') break;
    } else if(sc==='cards'){
      const n=await pg.evaluate(()=>__cg.R.cardsTotal);
      if(n>=3&&!taken.cards){ taken.cards=1; await shot('06-cards'); }
      await pg.evaluate((pref)=>{ const bs=[...document.querySelectorAll('[data-card]')]; const tags=bs.map(b=>__cg.CARDS.find(c=>c.id===b.dataset.card).tag); let i=tags.indexOf(pref); if(i<0) i=tags.indexOf('사격'); if(i<0) i=0; bs[i].click(); },pref);
    } else if(sc==='map'){
      if(!taken.map){ taken.map=1; await shot('10-map'); }
      await pg.evaluate(()=>{ const R=__cg.R; const need=__cg.maxHpNow()-R.hp; const i=need>=2?1:(R.coins>=90?0:2); __cg.M.sel=i; __cg.runEvent(['shop','camp','duel'][i]); });
    } else if(sc==='shop'){
      await pg.evaluate(()=>{ for(const id of['heal','tag','card','dmg']){ const b=document.querySelector('[data-shop="'+id+'"]'); if(b&&!b.classList.contains('no')) b.click(); } });
      await pg.evaluate(()=>{ for(const id of['tag','card']){ const b=document.querySelector('[data-shop="'+id+'"]'); if(b&&!b.classList.contains('no')) b.click(); } });
      await pg.evaluate(()=>{ document.querySelector('#panel .pb').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); });
    } else if(sc==='camp'){
      await pg.evaluate(()=>{ document.querySelector('#campRest').click(); });
    } else if(sc==='duel'){
      await pg.evaluate(()=>{ for(let i=0;i<400&&__cg.D&&!__cg.D.res;i++){ __cg.stepDuel(0.02); if(__cg.D.st==='go'&&__cg.D.goT>0.2) __cg.duelShoot(); } });
      if(!taken.duel&&shots){ taken.duel=1; await shot('11-quickdraw'); }
      await pg.evaluate(()=>{ document.querySelector('#panel .pb').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); });
    } else if(sc==='result'){
      await shot('12-result'); break;
    } else { log.push('sc '+sc); break; }
  }
  const fin=await pg.evaluate(()=>({sc:__cg.SC,stage:__cg.R&&__cg.R.stage,bank:Math.floor(__cg.save.bank),cards:__cg.R&&__cg.R.cardsTotal,syn:Object.keys(__cg.TAGS).filter(t=>__cg.syn(t))}));
  if(process.env.VERBOSE) console.log(log.join('\n'));
  console.log('FINAL',JSON.stringify(fin),JSON.stringify(await pg.evaluate(()=>__cg.R&&__cg.R.hitBy)),'ERRS',errs.length,errs.slice(0,4).join('|'));
  await br.close();
})();
