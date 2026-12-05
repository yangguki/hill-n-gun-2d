// 사용: node botvs.js [rival 0-3] [gun] [fmt 3/5] [perk] [map] — 수동 입력(스틱/버튼)만으로 NPC 대결을 플레이하는 봇
// 환경변수: ERR(조준 오차) CAD(판단 주기) LEAD DODGE
const {launch}=require('./lib'); const inject=require('./inject');
const ri=+(process.argv[2]||0), gun=process.argv[3]||'revolver', fmt=+(process.argv[4]||3), perk=process.argv[5]||'none', map=process.argv[6]||'arena',
  ERR=+(process.env.ERR||0.08), CAD=+(process.env.CAD||4), LEAD=process.env.LEAD===undefined?0.6:+process.env.LEAD, DODGE=process.env.DODGE===undefined?0.45:+process.env.DODGE;
const NOPUNCH=!!process.env.NOPUNCH;
(async()=>{
  const {br,pg,errs,W}=await launch({wait:700});
  await pg.evaluate(()=>{ __cg.save.vs.unlock=4; for(const g of['shotgun','rifle','dual','lever','flare']) __cg.save.guns[g]=1; });
  await pg.evaluate(inject);
  await pg.evaluate((E,C,L,DODGE)=>{ window.__P={ERR:E,CAD:C,LEAD:L};
    const c=__cg, IN=window.__in; const prev={x:0,y:0,t:-1,vx:0,vy:0}; const bot={last:null,vis:[],st:0,seenT:0};
    function segD(px,py,x1,y1,x2,y2){ const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1; let t=((px-x1)*dx+(py-y1)*dy)/l; t=Math.max(0,Math.min(1,t)); return Math.hypot(px-x1-dx*t,py-y1-dy*t); }
    function los(x1,y1,x2,y2){ for(const k of c.AR.rocks) if(segD(k.x,k.y,x1,y1,x2,y2)<k.r) return false; return true; }
    window.__S={af:0,pf:0,pd:0,ad:0,t:0,rounds:0,tmo:0,breaks:0,maxStep:0,hidSteps:0,seenA:0,tot:0,pPick:0,aPick:0,pPun:0,aPun:0,_ps:null,_as:null,_pc:0,_ac:0};
    function crLos(f,k){ const dx=k.x-f.x, dy=k.y-f.y, l=Math.hypot(dx,dy)||1, ex=k.x-dx/l*(k.r+3), ey=k.y-dy/l*(k.r+3); for(const o of c.AR.rocks) if(o!==k&&segD(o.x,o.y,f.x,f.y,ex,ey)<o.r-2) return false; return true; }
    function cntf(){ const S=window.__S, V=c.VS; if(V){ if(V.p.sp&&V.p.sp!==S._ps) S.pPick++; S._ps=V.p.sp; if(V.a.sp&&V.a.sp!==S._as) S.aPick++; S._as=V.a.sp; if(V.p.punchCd>S._pc+0.8) S.pPun++; S._pc=V.p.punchCd; if(V.a.punchCd>S._ac+0.8) S.aPun++; S._ac=V.a.punchCd; if(V.phase==='fight'){ S.fT=(S.fT||0)+1; if(V.p.sp) S.pT=(S.pT||0)+1; if(V.a.sp) S.aT=(S.aT||0)+1; } S.maxStep=Math.max(S.maxStep,V.t); if(V.msg==='시간 종료'&&V.phase==='rend'&&!V.cnt){ V.cnt=1; S.tmo++; } if(V.phase==='rend'&&!V.cnt2){ V.cnt2=1; S.rounds++; } if(V.phase==='intro'){V.cnt=0;V.cnt2=0;} } }
    window.__botvs=function(maxSteps){
      let i=0;
      for(;i<maxSteps&&c.SC==='vs';i++){
        const VS=c.VS, p=VS.p, a=VS.a, B=c.B, AR=c.AR;
        if(VS.phase!=='fight'){ IN.release(); c.stepVS(0.025); cntf(); prev.t=-1; bot.last={x:a.x,y:a.y}; bot.vis=[]; continue; }
        if(i%window.__P.CAD===0){
          const seen=c.vsSeen(a,p);
          if(seen){ bot.last={x:a.x,y:a.y}; bot.vis=[]; }
          const tx=seen?a.x:bot.last.x, ty=seen?a.y:bot.last.y;
          const dx=tx-p.x, dy=ty-p.y, dist=Math.hypot(dx,dy)||1;
          if(seen&&prev.t>=0&&VS.t>prev.t){ const k=0.35; prev.vx=prev.vx*(1-k)+(a.x-prev.x)/(VS.t-prev.t)*k; prev.vy=prev.vy*(1-k)+(a.y-prev.y)/(VS.t-prev.t)*k; } if(seen){ prev.x=a.x; prev.y=a.y; prev.t=VS.t; } else { prev.vx=prev.vy=0; }
          // 검색: 마지막 위치에 도착했는데 안 보이면 가까운 덤불로
          if(!seen&&dist<70){ bot.st+=1; if(bot.st>3){ bot.st=0; bot.vis.push({x:bot.last.x,y:bot.last.y}); let bb=null,bd=1e9; for(const b of AR.bushes){ if(bot.vis.some(v=>Math.hypot(v.x-b.x,v.y-b.y)<20)) continue; if(AR.div&&Math.sign(b.y-AR.cy)!==Math.sign(p.y-AR.cy)) continue; const d=Math.hypot(b.x-p.x,b.y-p.y); if(d<bd){bd=d;bb=b;} } if(bb) bot.last={x:bb.x,y:bb.y}; else { bot.vis=[]; bot.last={x:AR.bx0+40+Math.random()*(AR.bx1-AR.bx0-80),y:AR.by0+40+Math.random()*(AR.by1-AR.by0-80)}; if(AR.div){ bot.last.y=p.y<AR.cy?AR.by0+60+Math.random()*(AR.div.y0-AR.by0-100):AR.div.y1+40+Math.random()*(AR.by1-AR.div.y1-100); } } } }
          // 위협
          let dodge=null, tmin=9;
          for(const b of VS.bullets){ if(b.own!==1||Math.random()>DODGE) continue; const sp=Math.hypot(b.vx,b.vy); const rx=p.x-b.x, ry=p.y-b.y; const tt=(rx*b.vx+ry*b.vy)/(sp*sp); if(tt<0||tt>0.6) continue; const cx=b.x+b.vx*tt, cy=b.y+b.vy*tt; const md=Math.hypot(cx-p.x,cy-p.y); if(md<26&&tt<tmin){ tmin=tt; const nx=-b.vy/sp, ny=b.vx/sp; const side=((p.x-cx)*nx+(p.y-cy)*ny)>=0?1:-1; dodge={x:nx*side,y:ny*side}; } }
          for(const d of VS.dyn){ if(Math.hypot(p.x-d.tx,p.y-d.ty)<90){ const l=Math.hypot(p.x-d.tx,p.y-d.ty)||1; dodge={x:(p.x-d.tx)/l,y:(p.y-d.ty)/l}; tmin=0.2; } }
          // 이동
          let mx=0,my=0; const pref=p.gun.pref; let nxx=dx/dist, nyy=dy/dist;
          const direct=los(p.x,p.y,tx,ty);
          const side=AR.div?Math.sign(p.y-AR.cy):0; let dropT=null,bd=1e9; for(const d of (AR.drops||[])){ if(!c.wantSp(p,d)) continue; if(d.nop===0&&d.nopT>0) continue; if(side&&Math.sign(d.y-AR.cy)!==side) continue; const q=Math.hypot(d.x-p.x,d.y-p.y); if(q<bd){bd=q;dropT=d;} } if(bd>330) dropT=null;
          const seekFlag=!!dropT&&(!seen||dist>170);
          let crT=null; if(!dropT&&!p.sp&&(!seen||dist>230)){ let b2=1e9; for(const k of AR.rocks){ if(!k.loot) continue; if(side&&Math.sign(k.y-AR.cy)!==side) continue; const q=Math.hypot(k.x-p.x,k.y-p.y); if(q<b2&&q<300){ b2=q; crT=k; } } }
          if(dodge){ mx=dodge.x; my=dodge.y; if(tmin<0.2&&p.rollCd<=0) IN.roll(); }
          else {
            const err=dist-pref; let rad=Math.max(-1,Math.min(1,err/60)); if(!seen) rad=Math.max(rad,0.7);
            if(rad>0.05||!direct){ const nd=c.navDir(p,tx,ty); if(nd.d>0){ nxx=nd.x; nyy=nd.y; } if(!direct&&rad<0.3) rad=0.8; }
            const far=dist>pref+170; const st=Math.sin(VS.t*1.7)>0?1:-1, sa=(far||!seen)?0.15:0.8;
            mx=nxx*rad+(-nyy)*st*sa; my=nyy*rad+(nxx)*st*sa;
          }
          if(seekFlag&&!dodge){ const nd=c.navDir(p,dropT.x,dropT.y); if(nd.d>0){ mx=nd.x; my=nd.y; } }
          else if(crT&&!dodge){ const cd=Math.hypot(crT.x-p.x,crT.y-p.y); if(cd>125||!crLos(p,crT)){ const nd=c.navDir(p,crT.x,crT.y); if(nd.d>0){ mx=nd.x; my=nd.y; } } else { mx=0; my=0; } }
          for(const k of AR.rocks){ const ddx=p.x-k.x, ddy=p.y-k.y, dd=Math.hypot(ddx,ddy); if(dd<k.r+30){ mx+=ddx/dd*0.9; my+=ddy/dd*0.9; } }
          if(p.x<AR.bx0+30) mx+=1; if(p.x>AR.bx1-30) mx-=1; if(p.y<AR.by0+24) my+=1; if(p.y>AR.by1-24) my-=1;
          if(AR.div){ if(p.y<AR.cy&&p.y>AR.div.y0-40) my-=1.2; if(p.y>AR.cy&&p.y<AR.div.y1+40) my+=1.2; }
          IN.move(mx,my);
          // 조준/사격
          const tt=dist/p.gun.spd; const ax=tx+prev.vx*tt*window.__P.LEAD-p.x, ay=ty+prev.vy*tt*window.__P.LEAD-p.y; const ang=Math.atan2(ay,ax)+(Math.random()-0.5)*2*window.__P.ERR;
          const canShoot=p.reload<=0&&p.mag>0&&dist<p.gun.range*0.95&&direct&&(seen||(bot.supp=(bot.supp||0)+1)%9===0);
          const crFire=!!crT&&!seekFlag&&Math.hypot(crT.x-p.x,crT.y-p.y)<170&&crLos(p,crT)&&p.reload<=0&&p.mag>0;
          const ang2=crFire?Math.atan2(crT.y-p.y,crT.x-p.x)+(Math.random()-0.5)*2*window.__P.ERR:ang;
          IN.aim(ang2,canShoot||crFire);
          // 장전
          if(p.reload<=0&&(p.mag<=0||(p.mag<p.gun.mag*0.5&&dist>p.gun.range))) IN.reload();
          else if(p.reload>0&&!p.rlTried){ const el=p.reloadMax-p.reload; if(el>=0.47*p.rlBase&&el<=0.64*p.rlBase) IN.reload(); }
          // 폭탄 (보이는 적, 또는 덤불 속 적이 있을 법한 자리)
          if(p.dynCd<=0&&dist>110&&dist<245&&((!direct&&seen)||(!seen&&bot.lostSince>1)||(Math.random()<0.12&&seen))){ const ta=Math.atan2(ty-p.y,tx-p.x); IN.dyn(ta,dist); }
          if(!window.__noPunch&&seen&&p.punchCd<=0&&p.roll<=0&&a.roll<=0&&dist<40&&(a.sp||Math.random()<0.35)) IN.punch();
          bot.lostSince=seen?0:(bot.lostSince||0)+0.1;
          window.__S.tot++; if(!seen) window.__S.hidSteps++;
        }
        c.stepVS(0.025); cntf();
      }
      IN.release();
      const V=c.VS; return {i,sc:c.SC,score:V&&V.score,round:V&&V.round};
    };
  },ERR,CAD,LEAD,DODGE);
  await pg.evaluate((n,m,d)=>{ window.__ufoStat={}; window.__noAILoot=!!n; window.__noPunch=!!m; window.__noDrops=!!d; },process.env.NOAILOOT,process.env.NOPUNCH,process.env.NODROPS);
  await pg.evaluate((ri,fmt,gun,perk,map)=>__cg.vsStart(ri,fmt,gun,perk,map),ri,fmt,gun,perk,map);
  let res; let g=0; do{ res=await pg.evaluate(()=>window.__botvs(60000)); }while(res.sc==='vs'&&g++<30);
  const info=await pg.evaluate(()=>({sc:__cg.SC,score:__cg.VS&&__cg.VS.score,txt:(document.querySelector('.ov .logo')||{}).textContent,S:window.__S,ufo:window.__ufoStat}));
  console.log('RESULT',map,ri,gun,'ufo',JSON.stringify(info.ufo),JSON.stringify({sc:info.sc,score:info.score,txt:info.txt}),'rounds',info.S.rounds,'timeouts',info.S.tmo,'steps',res.i,'hidden%',Math.round(100*info.S.hidSteps/Math.max(1,info.S.tot)),'picks',info.S.pPick+'/'+info.S.aPick,'punch',info.S.pPun+'/'+info.S.aPun,'sp%',Math.round(100*(info.S.pT||0)/Math.max(1,info.S.fT||1))+'/'+Math.round(100*(info.S.aT||0)/Math.max(1,info.S.fT||1)),'ERRS',errs.length,errs.slice(0,3).join('|'));
  await br.close();
})();
