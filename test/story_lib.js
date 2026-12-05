// v14 스토리 테스트 도우미 (페이지 안에서 실행)
exports.helpers=()=>{
  const S=window.__st, C=window.__cg; window.__freeze=true;
  window.__hp=()=>{ const R=S.R, B=S.B; if(R) R.hp=Math.max(R.hp,C.maxHpNow()); if(B&&B.hero) B.hero.inv=1; };
  // 전투 하나를 자동으로 (점령 · 두목 · 동굴)
  window.__autoBattle=(o)=>{ o=o||{}; let n=0; const log=[];
    while(n++<6000){ const B=S.B, R=S.R; if(!B||S.SC!=='battle') break; if(!o.die) window.__hp(); const h=B.hero;
      if(B.over>0){ C.step(0.05); continue; }
      if(o.die){ if(B.hero.inv<=0){ C.hurt(1); } }
      else if(B.cave){ const Cv=B.cave;
        if(Cv.st==='go'){
          if(Cv.m==='dark'){ const k=Cv.main; if(k&&S.AR.rocks.includes(k)){ if(o.coinFirst){ const c=S.AR.rocks.find(r=>r.caveBox&&!r.caveMain); if(c){ C.vsBreak(c,0); } else C.vsBreak(k,0);} else C.vsBreak(k,0); } }
          if(Cv.m==='bats'){ Cv.timer=Math.min(Cv.timer,o.fastBats?0.2:Cv.timer); }
          if(Cv.m==='cart'&&Cv.cart){ if(o.cartDie){ Cv.cart.hp=-1; } else { h.x=Cv.cart.x+20; h.y=Cv.cart.y+30; Cv.cart.x+=8; } }
        } else { if(o.hidden&&Cv.hid&&S.AR.rocks.includes(Cv.hid)){ C.vsBreak(Cv.hid,0); } h.x=Cv.exit.x; h.y=Cv.exit.y; }
      }
      else if(B.boss){ const e=B.boss_o; if(e&&!e.dead&&B.t>1) S.dmg(e,e.hp+5); }
      else { const z=S.AR.zone; h.x=z.x; h.y=z.y; }
      C.step(0.05); }
    return {n,sc:S.SC};
  };
  window.__pickCard=()=>{ const b=document.querySelector('[data-card]'); if(b){ b.click(); return true; } return false; };
  // 한 판을 끝까지: 카드 → 지도(모닥불 또는 동굴) → 다음 전투
  window.__autoRun=(o)=>{ o=o||{}; const out={stages:[],caves:[],cavesSeen:0}; let g=0;
    while(g++<40){ const sc=S.SC;
      if(sc==='battle'){ const B=S.B; const cv=!!B.cave; out.stages.push(cv?'cave:'+B.cave.m:(B.boss?'boss':'zone')+B.stage); window.__autoBattle(o); continue; }
      if(sc==='cards'){ if(document.getElementById('unOk')){ document.getElementById('unOk').click(); continue; } if(document.getElementById('cvOut')){ document.getElementById('cvOut').click(); continue; } if(!window.__pickCard()) break; continue; }
      if(sc==='map'){ const R=S.R; if(R.caveOffer){ out.cavesSeen++; if(o.skipCave){ C.runEvent('cave'); document.getElementById('cvSkip').click(); continue; } C.runEvent('cave'); const go=document.getElementById('cvGo'); if(go&&!go.classList.contains('dis')){ out.caves.push(R.caveOffer.m); go.click(); } else { out.caveBlocked=true; document.getElementById('cvSkip').click(); } continue; }
        C.runEvent('camp'); document.getElementById('campRest').click(); continue; }
      break; }
    out.sc=S.SC; return out; };
};
