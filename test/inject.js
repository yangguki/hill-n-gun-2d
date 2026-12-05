// 페이지 안에서 실행되는 수동 입력 시뮬레이터 (실제 포인터 이벤트 → 스틱/버튼 경로를 그대로 탑니다)
module.exports=function(){
  const c=window.__cg;
  const MV={id:11,on:false,bx:110,by:300}, AM={id:12,on:false,bx:760,by:300};
  function stick(S,vx,vy,want){ // vx,vy: -1..1
    const W=c.W, H=400; if(S===AM){ S.bx=W-100; S.by=H-92; } else { S.bx=110; S.by=H-88; }
    if(want&&!S.on){ c.touchSim('pointerdown',S.id,S.bx,S.by); S.on=true; }
    if(!want&&S.on){ c.touchSim('pointerup',S.id,S.bx,S.by); S.on=false; return; }
    if(S.on){ const l=Math.hypot(vx,vy)||1, k=Math.min(1,l); c.touchSim('pointermove',S.id,S.bx+vx/l*44*(l>0?1:0)*k,S.by+vy/l*44*k); }
  }
  function tap(id,x,y){ c.touchSim('pointerdown',id,x,y); c.touchSim('pointerup',id,x,y); }
  function btn(name){ const b={roll:{x:c.W-200,y:344},rl:{x:c.W-172,y:264},dyn:{x:c.W-86,y:210},punch:{x:c.W-264,y:294}}[name]; return b; }
  window.__in={
    move(vx,vy){ stick(MV,vx,vy,Math.hypot(vx,vy)>0.05); },
    aim(ang,fire){ if(fire) stick(AM,Math.cos(ang),Math.sin(ang),true); else stick(AM,0,0,false); },
    roll(){ const b=btn('roll'); tap(21,b.x,b.y); },
    reload(){ const b=btn('rl'); tap(22,b.x,b.y); },
    punch(){ const b=btn('punch'); tap(24,b.x,b.y); },
    dyn(ang,dist){ const b=btn('dyn'); c.touchSim('pointerdown',23,b.x,b.y); if(dist!=null){ const l=dist<=76?0:(dist-60)/2.6+16; if(l>0) c.touchSim('pointermove',23,b.x+Math.cos(ang)*l,b.y+Math.sin(ang)*l); } c.touchSim('pointerup',23,b.x,b.y); },
    release(){ stick(MV,0,0,false); stick(AM,0,0,false); },
    state(){ return {mv:MV.on,am:AM.on}; }
  };
};
