
/* =================== 전투: 시작 =================== */
const MAXP=230;
function initBattle(){
  const S=R.cave?{r:2,k:'zone',n:1}:STAGES[R.stage], reg=REGIONS[S.r], boss=S.k==='boss', bn=R.bounty, bt=(bn&&BT[bn.t])||null;
  buildArena(S.r,boss); addCampaignTerrain();
  const zm=[1,1.6,2.3][S.r]*(S.n===2?1.18:1)*(bt?bt.zmK:1);
  const start={x:W*0.5,y:H-64};
  B={ boss, stage:R.stage, region:S.r, reg, zone:S.n, t:0, over:0,
    hero:{x:start.x,y:start.y,tx:start.x,ty:start.y,r:11,face:1,inv:0,roll:0,rollCd:0,dynCd:boss?2:0,mag:0,reload:0,reloadMax:0,rlTried:false,perf:false,dryT:0,rev:0,sp:null,punchCd:0,punchW:0,punchT:0,punchAng:0,fireT:0.3,aim:-1.57,hurt:0,dx:0,dy:0,recoil:0,blink:1,alt:1,step:0},
    enemies:[],bullets:[],eb:[],dyn:[],parts:[],texts:[],coins:[],warns:[],haz:[],lobs:[],fires:[],pickups:[],chain:[],muzzles:[],lights:[],
    total:boss?0:Math.round((9+3*(S.n-1)+2*S.r)*bn.cnt), spawned:0, spawnT:1.0, zm, hpMul:bn.hp, zoneProg:0, inZone:false, captured:false,
    banner:'', bannerT:0, sub:'', focus:null, aimPt:null, aimT:0, tipT:0, boss_o:null, patT:3.2, patIdx:0, killed:0, flash:0, shake:0, hitStop:0, hsCool:0, ended:false, note:'',
    hazT:rand(3,5), leverT:null, leverN:0, deputy:null, whiteT:0 };
  if(R.drink==='sarsa'&&R.stage===0) B.hero.dynCd=0;
  B.hero.mag=gunStats().mag;
  if(R.carrySp&&SPG[R.carrySp]){ equipSp(B.hero,R.carrySp,null,true); text(B.hero.x,B.hero.y-56,'★ '+SPG[R.carrySp].name,RAR[SPG[R.carrySp].rar].c,13,1.2); }
  if(built('sheriff')&&save.deputy>0) B.deputy={x:start.x-34,y:start.y-4,fireT:1,lv:save.deputy,aim:-1.57,face:1,t:0,recoil:0,dx:0,dy:0,blink:1};
  if(boss){
    const hp=[760,950,1650][S.r]*bn.boss*(1+0.03*R.cardsTotal)*(bt?bt.bossK:1);
    const bx=W/2, by=TOP+62;
    B.boss_o={boss:true,type:'boss',bk:reg.boss,x:bx,y:by,r:40,hp,maxHp:hp,t:0,flash:0,bump:0,aim:1.57,phase:1,minT:10,name:bn.name,col:bn.col,dead:false,vx:1};
    if(Math.random()<0.7) B.boss_o.carry=rollSp(true);
    B.enemies.push(B.boss_o); B.banner=reg.bossName; B.sub='두목 · '+bn.name; B.bannerT=2.6; sfx.warn(); setMusic('boss');
  } else { B.banner=reg.name+' '+S.n+'구역'; B.sub='언덕을 점령하라! · 위험: '+reg.hazName; B.bannerT=2.4; setMusic(reg.music); }
  ufoPlan(); if(R.cave) caveSetup(); buildBgArena(); setPanelBattle(); $('mini').style.display='flex'; if(typeof hudDom==='function') hudDom(); paused=false;
}
function pickEnemyType(){
  const reg=B.reg; const pool=reg.enemies.slice(); if(B.zone===2) pool.push(...reg.hard); return pick(pool);
}
function spawnEnemy(type,x,y,elite){
  const d=ENEMY[type]; if(x==null){ const p=validSpawn(); x=p.x; y=p.y; }
  if(elite==null) elite=Math.random()<R.bounty.elite+(B.zone===2?0.03:0);
  const hp=d.hp*B.zm*B.hpMul*(elite?2.3:1);
  const e={type,boss:false,elite,fly:!!d.fly,x,y,r:d.r*(elite?1.2:1),hp,maxHp:hp,spd:d.spd*R.bounty.spd*(1+0.03*B.zone),t:rand(0,6),flash:0,bump:0,stun:0,kx:0,ky:0,
    shootT:rand(1.5,2.6),wind:0,dashT:rand(1.5,3),dashV:0,dashAng:0,telegraph:0,dir:1,under:false,st:'',stT:0,hitHaz:0,sq:0};
  if(type!=='mole'&&Math.random()<(elite?0.4:0.07)) e.carry=rollSp(elite);
  if(type==='mole'){ e.under=true; e.st='under'; e.stT=rand(2.5,4); }
  B.enemies.push(e); if(!e.under) puff(x,y,4,'#fff6d6'); e.spawnT=0.35; return e;
}

/* =================== 이펙트 =================== */
function addP(p){ if(B.parts.length>=(save.lowfx?110:MAXP)) B.parts.shift(); B.parts.push(p); }
function puff(x,y,n,col){ if(save.lowfx) n=(n+1)>>1; for(let i=0;i<n;i++) addP({k:'puff',x:x+rand(-6,6),y:y+rand(-4,4),vx:rand(-40,40),vy:rand(-35,-5),life:rand(0.35,0.6),max:0.6,c:col||'#fff1cf',s:rand(5,9),rot:0,vr:0,g:0}); }
function burst(x,y,n,cols,sp,size){ if(save.lowfx) n=(n+1)>>1; for(let i=0;i<n;i++){ const a=rand(0,6.283),s=rand(sp*0.4,sp); addP({k:'star',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-30,life:rand(0.4,0.8),max:0.8,c:cols[i%cols.length],s:rand(size*0.6,size),rot:rand(0,6),vr:rand(-8,8),g:220}); } addP({k:'ring',x,y,vx:0,vy:0,life:0.3,max:0.3,c:'#fff',s:size*2.4,rot:0,vr:0,g:0}); }
function sparks(x,y,n,col,a0,spread,sp){ if(save.lowfx) n=n>>1; for(let i=0;i<n;i++){ const a=a0+rand(-spread,spread), s=rand(sp*0.5,sp); addP({k:'spark',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(0.12,0.25),max:0.25,c:col,s:rand(2,3.5),rot:a,vr:0,g:0}); } }
function text(x,y,s,col,size,life){ if(B.texts.length>40) B.texts.shift(); B.texts.push({x,y,s,col,size:size||14,life:life||0.7,max:life||0.7,vx:rand(-14,14),vy:-70}); }
function addLight(x,y,r,life){ if(B.lights.length<24) B.lights.push({x,y,r,life,max:life}); }
function shake(v){ B.shake=Math.max(B.shake,v); }

/* =================== 전투: 전투 로직 =================== */
function targetable(e){ return !e.dead&&!(e.spawnT>0)&&!e.under; }
function nearestEnemy(from,range,prefer){
  if(prefer&&B.enemies.includes(prefer)&&targetable(prefer)&&Math.hypot(prefer.x-from.x,prefer.y-from.y)<range*1.15) return prefer;
  let best=null,bd=range*range; for(const e of B.enemies){ if(!targetable(e)) continue; const d=(e.x-from.x)**2+(e.y-from.y)**2; if(d<bd){bd=d;best=e;} } return best;
}
function hurtHero(d,fromx,fromy,src){
  const h=B.hero; if(h.inv>0||B.over>0||B.ended) return; R.hitBy=R.hitBy||{}; const k=(B.boss?'B'+B.region+':':'Z'+B.region+':')+(src||'?'); R.hitBy[k]=(R.hitBy[k]||0)+1;
  h.rev=Math.max(h.rev,0.9); R.hp-=d; h.inv=1.0; h.hurt=0.3; B.flash=0.35; shake(9); sfx.hurt(); hfHit(h,fromx!=null?h.x-fromx:null,fromy!=null?h.y-fromy:null); R.hits=(R.hits||0)+1;
  text(h.x,h.y-34,'-'+d,'#ffd09a',18,0.8); burst(h.x,h.y-6,6,['#fff','#ffe9a8'],120,5);
  if(fromx!=null){ const dx=h.x-fromx,dy=h.y-fromy,l=Math.hypot(dx,dy)||1; for(let i=0;i<4;i++) tryMove(h,h.x+dx/l*6,h.y+dy/l*6); }
  if(R.hp<=0){
    if(syn('생존')&&!R.lastStand){ R.lastStand=true; R.hp=2; h.inv=2.2; B.banner='질긴 목숨!'; B.sub='한 번 버텨냈다'; B.bannerT=1.6; burst(h.x,h.y,20,['#8fe3a8','#fff','#ffe34c'],220,8); sfx.synergy(); return; }
    R.hp=0; finishBattle(false);
  }
}
const RL_A=0.45, RL_B=0.67; // 액티브 장전 구간 (장전 시간의 비율)
function hitPad(){ return 3+2*(save.assist||0); }
function magnetAngle(h,base,st){
  const lv=save.assist||0; if(!lv) return base; const cone=[0,0.10,0.18][lv], pull=[0,0.5,0.8][lv]; let best=null,bd=1e9;
  for(const e of B.enemies){ if(!targetable(e)) continue; const dx=e.x-h.x, dy=e.y-(h.y-6), d=Math.hypot(dx,dy); if(d>st.range*1.05) continue; const df=angDiff(Math.atan2(dy,dx),base), lim=cone+Math.atan2(e.r,d); if(Math.abs(df)<lim&&Math.abs(df)<bd){ bd=Math.abs(df); best=df; } }
  return best==null?base:base+best*pull;
}
function fireGun0(){
  const h=B.hero, st=gunStats(), g=GUNS[R.gun]; const oy=h.y-6; const base=magnetAngle(h,h.aim,st);
  const pm=h.perf?1.2:1;
  h.rev=Math.max(h.rev,1.0); h.mag--; h.recoil=1; sfx.shot(R.gun); if(h.mag<=0) h.perf=false;
  let ox=0, oyy=0; if(R.gun==='dual'){ h.alt=-h.alt; ox=Math.cos(base+1.57)*6*h.alt; oyy=Math.sin(base+1.57)*6*h.alt; }
  const mx=h.x+Math.cos(base)*26+ox, my=oy+Math.sin(base)*26+oyy;
  for(let i=0;i<st.pellets;i++){
    const a=base+(st.pellets>1?(i-(st.pellets-1)/2)*(st.spread/(st.pellets-1)*2)+rand(-0.04,0.04):rand(-st.spread,st.spread));
    const crit=Math.random()<st.crit;
    B.bullets.push({x:mx,y:my,vx:Math.cos(a)*st.spd,vy:Math.sin(a)*st.spd,d:st.dmg*pm*(crit?st.critMul:1),crit,life:st.range/st.spd,pierce:st.pierce,ric:st.ric,ricMul:st.ricMul,wall:st.wall,hit:[],r:crit?6:(g.aoe?7:4.5),flare:!!g.aoe,kb:R.gun==='shotgun'?120:R.gun==='rifle'?150:R.gun==='flare'?90:55,px:mx,py:my});
  }
  B.muzzles.push({x:mx,y:my,a:base,t:0.07,big:R.gun==='shotgun'||R.gun==='flare'}); addLight(mx,my,90,0.08);
  sparks(mx,my,R.gun==='shotgun'?6:3,'#fff3a0',base,0.5,260);
  // 탄피
  addP({k:'spark',x:h.x-Math.cos(base)*4,y:oy-4,vx:-Math.cos(base)*40+rand(-30,30),vy:rand(-90,-40),life:0.3,max:0.3,c:'#ffd23f',s:2.6,rot:0,vr:0,g:380});
  shake(R.gun==='shotgun'?4.5:R.gun==='rifle'?3.5:R.gun==='dual'?1.2:2.2);
}
function startReload(auto){
  if(!B||B.over>0||B.ended) return; const h=B.hero, gs=gunStats();
  if(h.reload>0){ // 액티브 장전: 노란 구간에서 한 번 더 누르면 즉시 완료! (자동 장전은 PERFECT 없음)
    if(rlMode(h)==='auto'||h.rlAuto) return;
    if(h.rlTried) return; const el=h.reloadMax-h.reload; if(el<0.12) return; h.rlTried=true;
    if(el>=RL_A*h.rlBase&&el<=RL_B*h.rlBase){ h.reload=0; h.mag=gs.mag; h.perf=true; sfx.perfect(); text(h.x,h.y-46,'PERFECT!','#ffe34c',17,0.9); burst(h.x,h.y-10,10,['#ffe34c','#fff'],170,6); }
    else { h.reload+=0.4; h.reloadMax+=0.4; sfx.jam(); text(h.x,h.y-46,'걸렸다!','#ffb0a0',14,0.7); }
    return; }
  if(h.mag>=gs.mag) return; h.rlAuto=!!auto||rlMode(h)==='auto'; h.reload=h.reloadMax=h.rlBase=gs.reload; h.rlTried=false; sfx.reload();
}
function doRoll(){
  if(!B||B.over>0||SC!=='battle'||paused) return; const h=B.hero; if(h.rollCd>0||h.roll>0) return;
  const mvI=ctMove(); let dx=mvI.x,dy=mvI.y; if(Math.hypot(dx,dy)<0.1){ dx=h.dx; dy=h.dy; } if(Math.hypot(dx,dy)<0.1){ dx=-Math.cos(h.aim); dy=-Math.sin(h.aim); }
  const l=Math.hypot(dx,dy)||1; h.rdx=dx/l; h.rdy=dy/l; h.roll=rollDur(); h.rollMax=h.roll; h.inv=Math.max(h.inv,h.roll+0.1+0.2*cardCount('rollinv')); h.rollCd=rollCd(); sfx.roll(); puff(h.x,h.y+8,6,B.reg.ground[0]);
  if(cardCount('rollrl')&&h.mag<gunStats().mag){ h.mag=gunStats().mag; h.reload=0; text(h.x,h.y-36,'장전!','#fff7b0',14,0.6); }
  if(syn('구르기')){ B.parts.push({k:'ring',x:h.x,y:h.y,vx:0,vy:0,life:0.35,max:0.35,c:'#bfe4ff',s:46,rot:0,vr:0,g:0}); for(const e of B.enemies){ if(!targetable(e)) continue; const d=Math.hypot(e.x-h.x,e.y-h.y); if(d<70){ damageEnemy(e,14+gunStats().dmg*0.8,false,'roll'); if(!e.boss){ e.kx=(e.x-h.x)/(d||1)*260; e.ky=(e.y-h.y)/(d||1)*260; e.stun=0.4; } } } }
}
const DYN_MAX=250;
function doDyn(tx,ty){
  if(!B||B.over>0||SC!=='battle'||paused) return; const h=B.hero; if(h.dynCd>0){ if(CT.touch||true) text(h.x,h.y-40,'폭탄 준비 중…','#fff',12,0.5); return; }
  if(tx==null){ tx=h.x+Math.cos(h.aim)*170; ty=h.y+Math.sin(h.aim)*170; }
  const d=Math.hypot(tx-h.x,ty-h.y); if(d>DYN_MAX){ tx=h.x+(tx-h.x)/d*DYN_MAX; ty=h.y+(ty-h.y)/d*DYN_MAX; }
  tx=clamp(tx,10,W-10); ty=clamp(ty,TOP,H-10); h.rev=Math.max(h.rev,1.0);
  const rope=jYeoni(); B.dyn.push({x0:h.x,y0:h.y-8,tx,ty,t:0,dur:0.6,fuse:rope?0.62:0.8,x:h.x,y:h.y,z:0,big:true,rope}); h.dynCd=dynCd()*(rope?0.65:1); sfx.click(); sfx.throw();
  if(!rope&&cardCount('cluster')) for(let i=0;i<3;i++){ const a=i*2.094+rand(-0.3,0.3); B.dyn.push({x0:h.x,y0:h.y-8,tx:tx+Math.cos(a)*55,ty:ty+Math.sin(a)*45,t:0,dur:0.7,fuse:0.95+i*0.08,x:h.x,y:h.y,z:0,big:false}); }
}
// 아군 폭발
function explode(x,y,r,dmg,src,depth){
  if(r>=50) vsDestroyAt(x,y,r,0);
  sfx.boom(); shake(r>50?9:5); addLight(x,y,r*2.4,0.3);
  burst(x,y,r>50?14:8,['#ffe34c','#ffb347','#fff','#ffd0a0'],r*3.4,r>50?9:6); puff(x,y,r>50?8:4,'#e8d3a8');
  addP({k:'blast',x,y,vx:0,vy:0,life:0.35,max:0.35,c:'#ffe9a8',s:r,rot:0,vr:0,g:0});
  for(const e of B.enemies.slice()){ if(e.dead||e.under) continue; const d=Math.hypot(e.x-x,e.y-y); if(d<r+e.r){ const was=!e.dead; damageEnemy(e,e.boss?dmg*0.7:dmg,false,src); if(!e.boss){ const l=d||1; e.kx=(e.x-x)/l*240; e.ky=(e.y-y)/l*240; e.stun=0.45; }
      if(was&&e.dead&&!e.boss&&syn('폭죽')&&(depth||0)<2) B.chain.push({x:e.x,y:e.y,t:0.14,depth:(depth||0)+1}); } }
}
// 적 폭발 (영웅에게 피해)
function hexplode(x,y,r){
  sfx.boom(); shake(7); addLight(x,y,r*2.2,0.3); burst(x,y,10,['#ffb347','#ffe34c','#fff'],r*3,7); puff(x,y,5,'#d9c6a0');
  addP({k:'blast',x,y,vx:0,vy:0,life:0.3,max:0.3,c:'#ffd0a0',s:r,rot:0,vr:0,g:0});
  const h=B.hero; if(Math.hypot(h.x-x,h.y-y)<r+h.r*0.6) hurtHero(1,x,y,'boom');
}
function damageEnemy(e,d,crit,src,b){
  if(e.dead) return;
  if(e.type==='armadillo'&&e.dashV>0) d*=0.35;
  if(e.snU>B.t) d*=YN_AMP;
  e.hp-=d; e.flash=e.boss?0.045:0.09; e.bump=1;
  const big=crit||d>=40;
  text(e.x+rand(-8,8),e.y-e.r-8,Math.round(d)+(crit?'!':''),crit?'#ffcf1f':(src==='dep'?'#bfe4ff':'#fff'),crit?20:(big?16:13),crit?0.75:0.55);
  if(b&&!e.boss){ const a=Math.atan2(b.vy,b.vx); e.kx+=Math.cos(a)*b.kb; e.ky+=Math.sin(a)*b.kb; }
  if(crit){ sfx.crit(); if(B.hsCool<=0){ B.hitStop=0.05; B.hsCool=0.3; } shake(4);
    if(cardCount('luckyshot')&&src==='gun'){ const h=B.hero; if(h.mag<gunStats().mag) h.mag++; }
    if(syn('치명타')&&src==='gun'){ B.chain.push({x:e.x,y:e.y,t:0.05,depth:2,star:true,dmg:d*0.4}); } }
  else sfx.hit();
  if(e.hp<=0&&!e.dead) killEnemy(e,src);
}
function killEnemy(e,src){
  e.dead=true; if(e.carry&&!e.boss){ spawnDrop(e.x,e.y,e.carry,{}); e.carry=null; }
  if(e.boss){ burst(e.x,e.y,40,['#ffe34c','#fff','#ffb347','#8fe3a8','#bfe4ff'],340,11); puff(e.x,e.y,16,'#e8d3a8'); shake(16); B.whiteT=0.25; sfx.win(); for(let i=0;i<18;i++) dropCoin(e.x,e.y,12*(1+B.region*0.4)); text(e.x,e.y-60,'생포!','#fff7b0',24,1.6); B.killed++; R.bossKills=(R.bossKills||0)+1; finishBattle(true); return; }
  B.killed++; R.kills=(R.kills||0)+1; sfx.pop(); burst(e.x,e.y,e.elite?16:9,['#ffe34c','#fff','#ffd0a0','#bfe4ff'],e.elite?220:160,e.elite?8:6); puff(e.x,e.y,5,'#e8d3a8');
  const n=e.elite?5:1+(Math.random()<0.5?1:0); for(let i=0;i<n;i++) dropCoin(e.x,e.y,ENEMY[e.type].coin*(0.7+0.15*B.zone+0.22*B.region)*(e.elite?1.4:1)/(e.elite?1:n));
  if(cardCount('candy')&&Math.random()<0.06*cardCount('candy')) B.pickups.push({x:e.x,y:e.y,t:0});
}
function dropCoin(x,y,v){ B.coins.push({x:x+rand(-6,6),y:y+rand(-6,6),z:4,vz:rand(160,260),vx:rand(-70,70),vy:rand(-50,50),v:v*coinMul(),t:0,spin:rand(0,6)}); }
function finishBattle(win){
  if(B.ended) return; B.ended=true;
  if(!win){ B.over=1.4; B.note='dead'; return; }
  B.over=1.5; B.note='win';
  for(const b of B.eb) puff(b.x,b.y,1,'#fff'); B.eb=[]; B.warns=[]; B.lobs=[];
}

/* =================== 적 AI =================== */
function heroViewFor(e,h){ const b=bushAt(h); if(!b||h.rev>0||Math.hypot(e.x-h.x,e.y-h.y)<100) return h; const L=B.hLast||h; return {x:L.x,y:L.y,r:h.r,dx:0,dy:0,inv:1,aim:h.aim,face:h.face}; }
function stepEnemy(e,dt){
  const h0=B.hero, h=heroViewFor(e,h0); e.t+=dt; e.flash=Math.max(0,e.flash-dt); e.bump=Math.max(0,e.bump-dt*7);
  if(e.spawnT>0){ e.spawnT-=dt; return; }
  if(e.boss){ stepBoss(e,dt); return; }
  if(e.kx||e.ky){ tryMove(e,e.x+e.kx*dt,e.y+e.ky*dt); const f=Math.pow(0.004,dt); e.kx*=f; e.ky*=f; if(Math.abs(e.kx)<5&&Math.abs(e.ky)<5)e.kx=e.ky=0; }
  if(e.stun>0){ e.stun-=dt; return; }
  const dx=h.x-e.x, dy=h.y-e.y, d=Math.hypot(dx,dy)||1;
  let spd=e.spd*slowMul(e), tx=h.x, ty=h.y, contact=true;
  if(e.type==='cactus'){
    if(d<185){ spd=d<120?-e.spd*0.7:0; e.shootT-=dt; if(e.shootT<0.45&&e.telegraph<=0&&e.shootT>0) e.telegraph=0.45;
      if(e.shootT<=0){ e.shootT=rand(2.1,2.9); e.telegraph=0; const a=Math.atan2(dy,dx); B.eb.push({x:e.x,y:e.y-6,vx:Math.cos(a)*140,vy:Math.sin(a)*140,r:6,life:4,d:1,c:'#8fe38f'}); sfx.eshot(); } }
    else { const nt=navTo(e,h.x,h.y); tx=nt.x; ty=nt.y; }
    if(e.telegraph>0) e.telegraph-=dt;
  } else if(e.type==='coyote'){
    if(e.wind>0){ e.wind-=dt; spd=0; contact=false; if(e.wind<=0) e.dashV=0.55; }
    else if(e.dashV>0){ e.dashV-=dt; const moved=tryMove(e,e.x+Math.cos(e.dashAng)*310*dt,e.y+Math.sin(e.dashAng)*310*dt); spd=0; if(!moved) e.dashV=0; if(Math.random()<0.5) puff(e.x,e.y+10,1,B.reg.ground[0]); }
    else { e.dashT-=dt; if(e.dashT<=0&&d<260&&areaAt(e.x,e.y)===areaAt(h.x,h.y)){ e.dashT=rand(2.4,3.6); e.wind=0.55; e.dashAng=Math.atan2(dy,dx); } else { const nt=navTo(e,h.x,h.y); tx=nt.x; ty=nt.y; } }
  } else if(e.type==='goat'){
    if(d<240&&areaAt(e.x,e.y)!==-1){ spd=d<170?-e.spd*0.8:0; e.shootT-=dt; if(e.shootT<0.5&&e.telegraph<=0&&e.shootT>0) e.telegraph=0.5;
      if(e.shootT<=0){ e.shootT=rand(2.8,3.6); e.telegraph=0; const tx2=h.x+h.dx*40+rand(-14,14), ty2=h.y+h.dy*40+rand(-14,14); B.lobs.push({x0:e.x,y0:e.y-14,tx:tx2,ty:ty2,t:0,dur:1.25*R.bounty.tele,r:26,k:'rock'}); sfx.eshot(); } }
    else { const nt=navTo(e,h.x,h.y); tx=nt.x; ty=nt.y; }
    if(e.telegraph>0) e.telegraph-=dt;
  } else if(e.type==='armadillo'){
    if(e.wind>0){ e.wind-=dt; spd=0; contact=false; if(e.wind<=0){ e.dashV=1.0; } }
    else if(e.dashV>0){ e.dashV-=dt; const moved=tryMove(e,e.x+Math.cos(e.dashAng)*250*dt,e.y+Math.sin(e.dashAng)*250*dt); spd=0; if(!moved){ e.dashV=0; e.stun=0.6; shake(3); puff(e.x,e.y,4,'#d9c6a0'); } }
    else { e.dashT-=dt; if(e.dashT<=0&&d<250&&areaAt(e.x,e.y)===areaAt(h.x,h.y)){ e.dashT=rand(3.5,5); e.wind=0.7; e.dashAng=Math.atan2(dy,dx); } else { const nt=navTo(e,h.x,h.y); tx=nt.x; ty=nt.y; } }
  } else if(e.type==='bat'){
    const sw=Math.sin(e.t*5)*60; const a=Math.atan2(dy,dx); tx=h.x+Math.cos(a+1.57)*sw*0.6; ty=h.y+Math.sin(a+1.57)*sw*0.6;
  } else if(e.type==='mole'){
    if(e.st==='under'){ contact=false; spd=e.spd*1.25; e.stT-=dt; const nt=navTo(e,h.x,h.y); tx=nt.x; ty=nt.y; if(Math.random()<dt*10) puff(e.x,e.y+6,1,'#b39a7e');
      if(d<36||e.stT<=0){ e.st='pop'; e.stT=0.75*R.bounty.tele; spd=0; } }
    else if(e.st==='pop'){ contact=false; spd=0; e.stT-=dt; if(e.stT<=0){ e.st='up'; e.under=false; e.stT=rand(2.6,3.4); puff(e.x,e.y,8,'#b39a7e'); burst(e.x,e.y,5,['#d9c6a0','#fff'],120,5); shake(3); if(d<34) hurtHero(1,e.x,e.y,'molepop'); } }
    else { e.stT-=dt; spd=e.spd*0.6; const nt=navTo(e,h.x,h.y); tx=nt.x; ty=nt.y; if(e.stT<=0){ e.st='under'; e.under=true; e.stT=rand(2.5,3.5); puff(e.x,e.y,6,'#b39a7e'); if(B.focus===e) B.focus=null; } }
  } else { const nt=navTo(e,h.x,h.y); tx=nt.x; ty=nt.y; }
  if(spd!==0){ const ddx=tx-e.x,ddy=ty-e.y,l=Math.hypot(ddx,ddy)||1; const s=spd*(e.type==='rat'?(0.85+0.15*Math.sin(e.t*8)):1); tryMove(e,e.x+ddx/l*s*dt,e.y+ddy/l*s*dt); if(Math.abs(dx)>4) e.dir=dx>0?1:-1; e.mv=1; } else e.mv=0;
  if(contact&&d<e.r+h.r+2&&h0.inv<=0&&Math.hypot(h0.x-e.x,h0.y-e.y)<e.r+h0.r+2){ hurtHero(1,e.x,e.y,e.type); e.stun=0.6; e.kx=-dx/d*170; e.ky=-dy/d*170; if(e.type==='armadillo') e.dashV=0; }
}

/* =================== 두목 =================== */
function addWarn(w){ w.t=0; w.warn*=R.bounty.tele*(w.noScale?1:1); w.fired=0; w.acc=0; B.warns.push(w); sfx.warn(); }
function stepBoss(e,dt){
  const h=B.hero; const hpf=e.hp/e.maxHp; const ph=hpf<0.5?2:1; if(ph!==e.phase){ e.phase=ph; B.banner='두목이 화났다!'; B.sub='패턴이 빨라져요'; B.bannerT=1.4; shake(8); }
  e.aim+=angDiff(Math.atan2(h.y-e.y,h.x-e.x),e.aim)*Math.min(1,dt*3);
  const bk=e.bk, P2=e.phase===2;
  if(bk==='gatling'){ e.y=TOP+60+Math.sin(e.t*0.9)*5; e.x=W/2+Math.sin(e.t*0.45)*Math.min(130,W*0.16); }
  else if(bk==='train'){ e.x=W/2+Math.sin(e.t*0.35)*(W/2-90); e.y=TOP+62; }
  else { e.x=W/2+Math.sin(e.t*0.3)*(W/2-100); e.y=TOP+62+Math.sin(e.t*1.7)*3; }
  // 졸개
  e.minT-=dt; if(e.minT<=0&&B.enemies.filter(q=>!q.boss&&!q.dead).length<3){ e.minT=P2?12:16;
    const kinds=bk==='gatling'?['rat','rat']:bk==='train'?['coyote','goat']:['mole','bat']; for(let i=0;i<2;i++){ const p=validSpawn(); const m=spawnEnemy(kinds[i],p.x,p.y,false); m.hp*=0.55; m.maxHp=m.hp; } }
  B.patT-=dt;
  if(B.patT<=0&&B.warns.length===0&&B.lobs.length===0){
    const k=B.patIdx%3; B.patIdx++; B.patT=P2?3.6:4.8;
    const warn=P2?1.45:1.85;
    if(bk==='gatling'){
      if(k===0){ const a=Math.atan2(h.y-e.y,h.x-e.x); addWarn({k:'cone',x:e.x,y:e.y+10,a,half:P2?0.34:0.3,len:640,warn,fire:1.0}); }
      else if(k===1){ const n=P2?4:3; const xs=[]; for(let i=0;i<n;i++) xs.push(clamp(h.x+(i-1)*rand(70,100)+rand(-20,20),30,W-30)); addWarn({k:'lanes',xs,w:46,warn,fire:1.1}); }
      else { const pts=[{x:h.x,y:h.y}]; for(let i=0;i<(P2?3:2);i++) pts.push({x:rand(50,W-50),y:rand(TOP+100,H-50)}); addWarn({k:'rings',pts,r:48,warn,fire:0.1}); }
    } else if(bk==='train'){
      if(k===0){ const ly=clamp(h.y,TOP+40,H-40); addWarn({k:'train',y:ly,hw:30,dir:Math.random()<0.5?1:-1,warn:warn+0.3,fire:1.4,tx:0}); sfx.train(); }
      else if(k===1){ addWarn({k:'fan',x:e.x,y:e.y+14,a:Math.atan2(h.y-e.y,h.x-e.x),warn:warn-0.3,fire:P2?1.6:1.2,vol:0}); }
      else { const pts=[{x:h.x,y:h.y}]; for(let i=0;i<(P2?3:2);i++) pts.push({x:rand(50,W-50),y:rand(AR.gy+AR.half+24,H-40)}); for(const p of pts) B.lobs.push({x0:e.x,y0:e.y,tx:p.x,ty:p.y,t:0,dur:warn*R.bounty.tele,r:40,k:'bag'}); sfx.warn(); }
    } else {
      if(k===0){ const pts=[{x:h.x,y:h.y}]; for(let i=0;i<(P2?5:3);i++) pts.push({x:clamp(h.x+rand(-140,140),30,W-30),y:clamp(h.y+rand(-140,140),TOP+60,H-30)}); for(const p of pts) B.lobs.push({x0:e.x,y0:e.y,tx:p.x,ty:p.y,t:0,dur:(warn+rand(-0.1,0.3))*R.bounty.tele,r:40,k:'dyn'}); sfx.warn(); }
      else if(k===1){ const a=Math.atan2(h.y-e.y,h.x-e.x); addWarn({k:'fuse',x:e.x,y:e.y+16,a,len:620,warn,fire:1.0,n:0}); }
      else { for(let i=0;i<(P2?4:3);i++) B.haz.push({k:'rock',x:i===0?h.x:rand(40,W-40),y:i===0?h.y:rand(TOP+80,H-30),t:0,warn:1.5*R.bounty.tele+i*0.25}); const p=validSpawn(); const m=spawnEnemy('mole',p.x,p.y,false); m.hp*=0.6; m.maxHp=m.hp; }
    }
  }
  for(let i=B.warns.length-1;i>=0;i--){
    const w=B.warns[i]; w.t+=dt;
    if(w.t>=w.warn){ const ft=w.t-w.warn;
      if(w.k==='cone'){ w.acc+=dt; while(w.acc>0.13){ w.acc-=0.13; const a=w.a+rand(-w.half,w.half)*0.95; B.eb.push({x:e.x+Math.cos(a)*40,y:e.y+10+Math.sin(a)*40,vx:Math.cos(a)*230,vy:Math.sin(a)*230,r:6,life:3.2,d:1,c:'#ffb347'}); sfx.eshot(); } }
      else if(w.k==='lanes'){ w.acc+=dt; while(w.acc>0.2){ w.acc-=0.2; for(const x of w.xs) B.eb.push({x:x+rand(-w.w/2+8,w.w/2-8),y:TOP+4,vx:0,vy:270,r:6,life:3.5,d:1,c:'#ffb347'}); } }
      else if(w.k==='rings'&&!w.fired){ w.fired=1; for(const p of w.pts){ for(let k=0;k<8;k++){ const a=k*0.785+p.x; B.eb.push({x:p.x,y:p.y,vx:Math.cos(a)*140,vy:Math.sin(a)*150,r:6,life:2.4,d:1,c:'#ffb347'}); } burst(p.x,p.y,6,['#ffe34c','#ffb347'],120,6); } sfx.boom(); shake(5); }
      else if(w.k==='train'){ if(!w.fired){ w.fired=1; sfx.train(); shake(6); } w.tx=ft*760; const fx=w.dir>0?-320+w.tx:W+320-w.tx; w.fx=fx;
        if(Math.abs(h.y-w.y)<w.hw+4&&Math.abs(h.x-fx)<170) hurtHero(1,fx,w.y,'train'); for(const q of B.enemies){ if(!q.boss&&!q.dead&&Math.abs(q.y-w.y)<w.hw&&Math.abs(q.x-fx)<170) damageEnemy(q,999,false,'haz'); } if(Math.random()<0.5) puff(fx+rand(-150,150),w.y+20,1,'#e8d3a8'); }
      else if(w.k==='fan'){ w.acc-=dt; if(w.acc<=0&&w.vol<3){ w.acc=0.42; w.vol++; const a0=Math.atan2(h.y-e.y,h.x-e.x)*0.4+w.a*0.6; for(let k=-2;k<=2;k++){ const a=a0+k*0.2; B.eb.push({x:e.x,y:e.y+14,vx:Math.cos(a)*210,vy:Math.sin(a)*210,r:6,life:3.5,d:1,c:'#ffb347'}); } sfx.eshot(); } }
      else if(w.k==='fuse'){ const step=36, n=Math.floor(w.len/step); const want=Math.min(n,Math.floor(ft/0.06)); while(w.n<want){ w.n++; const px=w.x+Math.cos(w.a)*w.n*step, py=w.y+Math.sin(w.a)*w.n*step; if(px>0&&px<W&&py>TOP&&py<H) hexplode(px,py,30); } }
      if(ft>=w.fire) B.warns.splice(i,1);
    }
  }
}

/* =================== 지역 위험요소 =================== */
function stepHazards(dt){
  const h=B.hero;
  if(!B.boss&&!B.captured&&!B.ended){ B.hazT-=dt; if(B.hazT<=0){ const k=B.reg.hazard;
    if(k==='tumble'){ B.hazT=rand(5,7.5); const dir=Math.random()<0.5?1:-1; let y; for(let i=0;i<10;i++){ y=rand(TOP+30,H-40); if(Math.abs(y-AR.cy)>AR.ry+16) break; } if(Math.random()<0.5) y=clamp(h.y+rand(-30,30),TOP+30,H-30); B.haz.push({k:'tumble',dir,x:dir>0?-20:W+20,y,t:0,warn:1.0,hit:[],rot:0}); }
    else if(k==='rocks'){ B.hazT=rand(2.8,4); const near=Math.random()<0.65; B.haz.push({k:'rock',x:near?clamp(h.x+rand(-60,60),20,W-20):rand(30,W-30),y:near?clamp(h.y+rand(-60,60),TOP+20,H-20):rand(TOP+30,H-30),t:0,warn:1.35*R.bounty.tele}); }
    else if(k==='cart'&&AR.rails.length){ B.hazT=rand(4.5,6.5); const ry=pick(AR.rails); const dir=Math.random()<0.5?1:-1; B.haz.push({k:'cart',y:ry,dir,x:dir>0?-40:W+40,t:0,warn:1.3*R.bounty.tele,hit:[]}); sfx.cart(); }
  } }
  for(let i=B.haz.length-1;i>=0;i--){ const z=B.haz[i]; z.t+=dt; let rm=false;
    if(z.k==='tumble'){ if(z.t>z.warn){ z.x+=z.dir*150*dt; z.rot+=z.dir*dt*7; z.bh=Math.abs(Math.sin(z.t*6))*10; if(Math.random()<dt*8) puff(z.x,z.y+10,1,B.reg.ground[0]);
        if(Math.hypot(h.x-z.x,h.y-z.y)<24&&h.inv<=0) hurtHero(1,z.x,z.y,'tumble');
        for(const e of B.enemies){ if(!targetable(e)||e.boss||z.hit.includes(e)) continue; if(Math.hypot(e.x-z.x,e.y-z.y)<e.r+14){ z.hit.push(e); damageEnemy(e,30,false,'haz'); e.kx=z.dir*200; e.ky=-60; } }
        if(z.x<-40||z.x>W+40) rm=true; } }
    else if(z.k==='rock'){ if(z.t>=z.warn){ rm=true; sfx.rock(); shake(7); puff(z.x,z.y,8,'#c9a888'); burst(z.x,z.y,6,['#b9a38a','#d6c2a6'],140,6);
        if(Math.hypot(h.x-z.x,h.y-z.y)<30) hurtHero(1,z.x,z.y,'rock'); for(const e of B.enemies){ if(!targetable(e)||e.boss) continue; if(Math.hypot(e.x-z.x,e.y-z.y)<34+e.r) damageEnemy(e,45,false,'haz'); } } }
    else if(z.k==='cart'){ if(z.t>z.warn){ z.x+=z.dir*400*dt; if(Math.random()<dt*20) sparks(z.x-z.dir*22,z.y+12,1,'#ffd23f',z.dir>0?3.14:0,0.5,120);
        if(Math.abs(h.y-z.y)<20&&Math.abs(h.x-z.x)<28&&h.inv<=0) hurtHero(1,z.x,z.y,'cart');
        for(const e of B.enemies){ if(!targetable(e)||e.boss||z.hit.includes(e)) continue; if(Math.abs(e.y-z.y)<20&&Math.abs(e.x-z.x)<28){ z.hit.push(e); damageEnemy(e,70,false,'haz'); e.ky=(e.y<z.y?-1:1)*260; } }
        if(z.x<-60||z.x>W+60) rm=true; } }
    if(rm) B.haz.splice(i,1); }
  // 던진 것들 (산양 바위, 두목 자루/다이너마이트)
  for(let i=B.lobs.length-1;i>=0;i--){ const l=B.lobs[i]; l.t+=dt; if(l.t>=l.dur){ B.lobs.splice(i,1);
      if(l.k==='rock'){ sfx.rock(); puff(l.tx,l.ty,6,'#c9a888'); shake(4); if(Math.hypot(h.x-l.tx,h.y-l.ty)<l.r) hurtHero(1,l.tx,l.ty,'lob'); }
      else if(l.k==='bag'){ hexplode(l.tx,l.ty,34); for(let k=0;k<8;k++){ const a=k*0.785+0.39; B.eb.push({x:l.tx,y:l.ty,vx:Math.cos(a)*130,vy:Math.sin(a)*130,r:6,life:2.2,d:1,c:'#ffd42a'}); } }
      else hexplode(l.tx,l.ty,l.r); } }
}

/* =================== 전투: 업데이트 =================== */
function step(dt){
  if(SC!=='battle'||!B) return;
  const h=B.hero;
  hfStep(B.hero,dt); B.shake=Math.max(0,B.shake-dt*28); B.flash=Math.max(0,B.flash-dt*2); B.whiteT=Math.max(0,B.whiteT-dt); B.hsCool-=dt;
  if(B.hitStop>0){ B.hitStop-=dt; return; }
  B.t+=dt; if(B.bannerT>0)B.bannerT-=dt; if(B.aimT>0)B.aimT-=dt;
  for(let i=B.muzzles.length-1;i>=0;i--){ B.muzzles[i].t-=dt; if(B.muzzles[i].t<=0) B.muzzles.splice(i,1); }
  for(let i=B.lights.length-1;i>=0;i--){ B.lights[i].life-=dt; if(B.lights[i].life<=0) B.lights.splice(i,1); }
  stepParts(dt); h.rev=Math.max(0,h.rev-dt); if(!bushAt(h)||h.rev>0) B.hLast={x:h.x,y:h.y}; for(const k of AR.rocks) if(k.hit>0) k.hit-=dt;
  if(B.over>0){ B.over-=dt; stepCoins(dt,true); if(B.over<=0) endBattleScene(); return; }
  // 이동 입력 (왼쪽 스틱 / WASD)
  const mvv=ctMove(); let mx=mvv.x,my=mvv.y;
  h.dx=mx; h.dy=my;
  h.inv=Math.max(0,h.inv-dt); h.hurt=Math.max(0,h.hurt-dt); h.rollCd=Math.max(0,h.rollCd-dt); h.dynCd=Math.max(0,h.dynCd-dt); h.recoil=Math.max(0,h.recoil-dt*8); h.blink-=dt; if(h.blink<-3.2)h.blink=0.14;
  if(h.roll>0){ h.roll-=dt; const sp=400*slowMul(h); tryMove(h,h.x+h.rdx*sp*dt*(1+0.25*cardCount('rollinv'))/1,h.y+h.rdy*sp*dt*(1+0.25*cardCount('rollinv'))/1); if(Math.random()<0.8) puff(h.x-h.rdx*8,h.y+9,1,B.reg.ground[0]); if(Math.random()<0.5) addP({k:'ghost',x:h.x,y:h.y,vx:0,vy:0,life:0.2,max:0.2,c:'#79d9a2',s:14,rot:0,vr:0,g:0}); }
  else if(mx||my){ tryMove(h,h.x+mx*moveSpd()*slowMul(h)*dt,h.y+my*moveSpd()*slowMul(h)*dt); if(Math.abs(mx)>0.1)h.face=mx>0?1:-1; h.step+=dt*Math.hypot(mx,my)*14; if(Math.random()<dt*5) puff(h.x,h.y+12,1,B.reg.ground[0]); }
  jTutStep(dt,mx,my);
  // 점령
  const zc=AR.zone; B.inZone=!B.boss&&!B.captured&&Math.hypot(h.x-zc.x,h.y-zc.y)<zc.r;
  if(!B.boss&&!B.captured){
    const need=9*Math.pow(0.7,cardCount('capture'));
    if(B.inZone){ B.zoneProg+=dt/need; if(B.zoneProg>=1){ B.zoneProg=1; B.captured=true; sfx.zone(); B.banner='언덕 점령 완료!'; B.sub='남은 무법자들이 도망쳤다'; B.bannerT=1.8; burst(zc.x,zc.y,26,['#ffe34c','#fff','#8fe3a8'],260,9);
        for(const e of B.enemies){ if(e.dead) continue; e.dead=true; burst(e.x,e.y,6,['#ffe34c','#fff'],130,5); puff(e.x,e.y,3,'#e8d3a8'); dropCoin(e.x,e.y,ENEMY[e.type].coin*0.8); B.killed++; }
        B.spawned=B.total; B.captureBonus=true; finishBattle(true); } }
    else B.zoneProg=Math.max(0,B.zoneProg-dt*0.35);
  }
  // 스폰
  if(!B.boss&&!B.captured&&B.spawned<B.total){ B.spawnT-=dt; if(B.spawnT<=0){ const alive=B.enemies.filter(e=>!e.dead).length; if(alive<8){ spawnEnemy(pickEnemyType()); B.spawned++; } B.spawnT=Math.max(0.55,1.3-0.1*B.zone-0.08*B.region)/R.bounty.cnt; } }
  // 사격 / 장전 (설정: 자동·조준·누르고)
  const st=gunStats();
  if(h.reload>0){ h.reload-=dt; if(h.reload<=0){ h.mag=st.mag; h.reload=0; h.rlTried=false; h.rlAuto=false; sfx.reload2(); } }
  h.fireT-=dt; h.dryT-=dt; campPunchTick(dt); stepDrops(dt,[h]); stepAlien(dt); stepUfo(dt);
  tickAutoReload(h,st.mag,a=>startReload(a),dt);
  const ai=ctlIntent(h,true);
  if(ai.has){ h.aim=ai.ang; h.face=Math.cos(ai.ang)>=0?1:-1; }
  if(eraHold(h,ai.fire,dt,()=>{ h.eFT=null; fireGun(); if(h.eFT!=null){ h.fireT=h.eFT; h.eFT=null; } })){}
  else if(ai.fire&&h.roll<=0&&h.reload<=0){
    if(h.mag>0){ if(h.fireT<=0){ h.eFT=null; fireGun(); h.fireT=h.eFT!=null?h.eFT:1/st.rate; h.eFT=null; } }
    else if(h.dryT<=0){ h.dryT=0.45; sfx.dry(); text(h.x,Math.max(h.y-42,TOP+52),rlMode(h)==='auto'?'장전 중…':'탄 없음! 장전(R)','#fff',13,0.7); } }
  // 부보안관
  if(B.deputy) stepDeputy(B.deputy,dt);
  // 다이너마이트
  for(let i=B.dyn.length-1;i>=0;i--){ const d=B.dyn[i]; d.t+=dt; const p=Math.min(1,d.t/d.dur); d.x=d.x0+(d.tx-d.x0)*p; d.y=d.y0+(d.ty-d.y0)*p; d.z=Math.sin(p*Math.PI)*50; d.rot=(d.rot||0)+dt*12*(p<1?1:0);
    if(d.t>=d.fuse){ B.dyn.splice(i,1); if(d.rope) yeoniBSnare(d.tx,d.ty); else explode(d.tx,d.ty,d.big?66:40,d.big?dynDmg():dynDmg()*0.4,'dyn',0); } else if(Math.random()<dt*16) addP({k:'dot',x:d.x,y:d.y-d.z-8,vx:rand(-10,10),vy:-20,life:0.25,max:0.25,c:'#ffd23f',s:3,rot:0,vr:0,g:0}); }
  for(let i=B.chain.length-1;i>=0;i--){ const c=B.chain[i]; c.t-=dt; if(c.t<=0){ B.chain.splice(i,1); if(c.star){ starBurst(c.x,c.y,c.dmg); } else explode(c.x,c.y,46,dynDmg()*0.5,'chain',c.depth); } }
  // 불길 (조명탄)
  for(let i=B.fires.length-1;i>=0;i--){ const f=B.fires[i]; f.t-=dt; f.tick-=dt; if(Math.random()<dt*14) addP({k:'flame',x:f.x+rand(-f.r*0.7,f.r*0.7),y:f.y+rand(-f.r*0.4,f.r*0.4),vx:0,vy:rand(-40,-20),life:0.4,max:0.4,c:pick(['#ffb347','#ffe34c','#ff9ad0']),s:rand(4,7),rot:0,vr:0,g:0});
    if(f.tick<=0){ f.tick=0.5; for(const e of B.enemies){ if(targetable(e)&&Math.hypot(e.x-f.x,e.y-f.y)<f.r+e.r) damageEnemy(e,f.d,false,'fire'); } }
    if(f.t<=0) B.fires.splice(i,1); }
  // 적
  for(const e of B.enemies) if(!e.dead) stepEnemy(e,dt);
  B.enemies=B.enemies.filter(e=>!e.dead);
  if(B.focus&&!B.enemies.includes(B.focus)) B.focus=null;
  { const h0=B.hazT; stepHazards(dt); if(R.bounty.hazM&&B.hazT>h0+0.01) B.hazT*=R.bounty.hazM; }
  if(B.cave) stepCave(dt);
  // 총알
  for(let i=B.bullets.length-1;i>=0;i--){
    const b=B.bullets[i]; b.px=b.x; b.py=b.y; b.x+=b.vx*dt; b.y+=b.vy*dt; b.life-=dt; let rm=false;
    if(b.wall&&(b.x<4||b.x>W-4)){ b.vx=-b.vx; b.wall=0; b.x=clamp(b.x,4,W-4); b.life+=0.25; sparks(b.x,b.y,3,'#fff3a0',Math.atan2(b.vy,b.vx),0.6,140); }
    if(b.wall&&(b.y<TOP-10||b.y>H-4)){ b.vy=-b.vy; b.wall=0; b.life+=0.25; }
    if(b.life<=0||b.x<-10||b.x>W+10||b.y<-10||b.y>H+10){ rm=true; if(b.flare&&b.life<=0) flareBoom(b.x,b.y,b.d); }
    if(!rm) for(const k of AR.rocks){ if(Math.hypot(b.x-k.x,b.y-k.y)<k.r){ if(b.wall){ const a=Math.atan2(b.y-k.y,b.x-k.x); const sp=Math.hypot(b.vx,b.vy); b.vx=Math.cos(a)*sp; b.vy=Math.sin(a)*sp; b.wall=0; } else { rm=true; puff(b.x,b.y,2,'#d9c6a0'); wImpact(b,b.x,b.y); if(b.flare) flareBoom(b.x,b.y,b.d); else if(k.k&&k.k!=='rock') vsHitObj(k,b.d,0); } } }
    if(!rm) for(const e of B.enemies){ if(!targetable(e)||b.hit.includes(e)) continue; if(Math.hypot(e.x-b.x,e.y-b.y)<e.r+b.r+hitPad()){
        b.hit.push(e); let dd=b.d;
        if(R.gun==='lever'&&!b.ricd){ if(B.leverT===e) B.leverN=Math.min(5,B.leverN+1); else { B.leverT=e; B.leverN=0; } dd*=1+0.14*B.leverN; if(B.leverN>=2) text(e.x+16,e.y-e.r-20,'x'+B.leverN,'#ffb347',12,0.4); }
        damageEnemy(e,dd,b.crit,'gun',b); wImpact(b,b.x,b.y); sparks(b.x,b.y,3,'#fff7b0',Math.atan2(b.vy,b.vx)+3.14,0.9,160);
        if(b.flare){ flareBoom(b.x,b.y,b.d); rm=true; break; }
        if(Math.random()<gunStats().powder) explode(e.x,e.y,36,dd*0.8,'powder',1);
        if(b.ric>0){ const o=nearestOther(e,b); if(o){ const a=Math.atan2(o.y-e.y,o.x-e.x); B.bullets.push({x:e.x,y:e.y,vx:Math.cos(a)*560,vy:Math.sin(a)*560,d:b.d*b.ricMul,crit:false,life:0.5,pierce:0,ric:b.ric-1,ricMul:b.ricMul,wall:0,hit:b.hit.slice(),r:4,kb:40,ricd:true,px:e.x,py:e.y}); } }
        if(b.pierce>0) b.pierce--; else { rm=true; break; } } }
    if(rm) B.bullets.splice(i,1);
  }
  for(let i=B.eb.length-1;i>=0;i--){ const b=B.eb[i]; b.x+=b.vx*dt; b.y+=b.vy*dt; b.life-=dt; let rm=b.life<=0||b.x<-10||b.x>W+10||b.y<-10||b.y>H+10;
    if(!rm) for(const k of AR.rocks){ if(Math.hypot(b.x-k.x,b.y-k.y)<k.r){ rm=true; puff(b.x,b.y,2,'#d9c6a0'); } }
    if(!rm&&Math.hypot(b.x-h.x,b.y-(h.y-2))<b.r+h.r-1&&h.inv<=0){ rm=true; hurtHero(b.d,b.x,b.y,'bullet'); }
    if(rm) B.eb.splice(i,1); }
  stepCoins(dt,false);
  for(let i=B.pickups.length-1;i>=0;i--){ const p=B.pickups[i]; p.t+=dt; const d=Math.hypot(h.x-p.x,h.y-p.y); if(d<90){ p.x+=(h.x-p.x)*dt*5; p.y+=(h.y-p.y)*dt*5; } if(d<18){ B.pickups.splice(i,1); if(R.hp<maxHpNow()) R.hp++; text(h.x,h.y-36,'+1','#8fe3a8',16,0.7); burst(h.x,h.y,6,['#8fe3a8','#fff'],120,6); sfx.coin(); } else if(p.t>12) B.pickups.splice(i,1); }
  if(!B.ended&&!B.boss&&!B.cave&&B.spawned>=B.total&&!B.enemies.some(e=>!e.dead)){ finishBattle(true); B.banner='구역 정리!'; B.sub=''; B.bannerT=1.4; sfx.win(); }
}
function nearestOther(e,b){ let best=null,bd=170*170; for(const q of B.enemies){ if(q===e||!targetable(q)||b.hit.includes(q)) continue; const d=(q.x-e.x)**2+(q.y-e.y)**2; if(d<bd){bd=d;best=q;} } return best; }
function flareBoom(x,y,d){ explode(x,y,46,d*1.3,'flare',1); if(B.fires.length<6) B.fires.push({x,y,r:34,t:2.2,tick:0.3,d:d*0.45}); addLight(x,y,200,1.6); }
function starBurst(x,y,d){ burst(x,y,8,['#ffe34c','#fff','#ffcf1f'],160,7); addLight(x,y,80,0.2); for(const e of B.enemies){ if(targetable(e)&&Math.hypot(e.x-x,e.y-y)<44+e.r) damageEnemy(e,d,false,'star'); } }
function stepDeputy(p,dt){
  const h=B.hero; p.t+=dt; p.recoil=Math.max(0,p.recoil-dt*8); p.blink-=dt; if(p.blink<-2.8)p.blink=0.14;
  const tx=h.x-34*h.face, ty=h.y+8; const dx=tx-p.x, dy=ty-p.y, d=Math.hypot(dx,dy);
  if(d>8){ const s=Math.min(d*4,200); const ox=p.x,oy=p.y; p.fly=true; tryMove(p,p.x+dx/d*s*dt,p.y+dy/d*s*dt); p.fly=false; p.dx=dx/d; p.dy=dy/d; } else { p.dx=0; p.dy=0; }
  p.fireT-=dt; const tg=nearestEnemy(p,300);
  if(tg){ p.aim=Math.atan2(tg.y-p.y,tg.x-p.x); if(p.fireT<=0){ p.fireT=1.0/(1+0.2*p.lv); p.recoil=1; const a=p.aim; B.bullets.push({x:p.x+Math.cos(a)*20,y:p.y-6+Math.sin(a)*20,vx:Math.cos(a)*520,vy:Math.sin(a)*520,d:6*(1+0.5*(p.lv-1))*(1+0.3*B.region),crit:false,life:0.6,pierce:0,ric:0,ricMul:0,wall:0,hit:[],r:4,kb:30,dep:true,ricd:true,px:p.x,py:p.y}); sfx.shot('dual'); B.muzzles.push({x:p.x+Math.cos(a)*22,y:p.y-6+Math.sin(a)*22,a,t:0.06}); } }
}
function stepParts(dt){
  for(let i=B.parts.length-1;i>=0;i--){ const p=B.parts[i]; p.life-=dt; if(p.life<=0){B.parts.splice(i,1);continue;} p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=p.g*dt; p.rot+=p.vr*dt; }
  for(let i=B.texts.length-1;i>=0;i--){ const t=B.texts[i]; t.life-=dt; if(t.life<=0){B.texts.splice(i,1);continue;} t.y+=t.vy*dt; t.vy*=Math.pow(0.05,dt); t.x+=t.vx*dt; }
}
function stepCoins(dt,all){
  const h=B.hero;
  for(let i=B.coins.length-1;i>=0;i--){ const c=B.coins[i]; c.t+=dt; c.spin+=dt*10;
    c.vz-=700*dt; c.z+=c.vz*dt; if(c.z<0){ c.z=0; c.vz=Math.abs(c.vz)>60?-c.vz*0.45:0; }
    const dx=h.x-c.x,dy=h.y-c.y,d=Math.hypot(dx,dy)||1;
    if(all||(c.t>0.55&&(d<110||c.t>1.6))){ const sp=(all?420:180)+(c.t)*500; c.x+=dx/d*Math.min(sp*dt,d); c.y+=dy/d*Math.min(sp*dt,d); }
    else { c.x+=c.vx*dt; c.y+=c.vy*dt; const f=Math.pow(0.05,dt); c.vx*=f; c.vy*=f; }
    if(d<16){ B.coins.splice(i,1); R.coins+=c.v; R.coinTotal=(R.coinTotal||0)+c.v; sfx.coin(); if(Math.random()<0.5) addP({k:'spark',x:h.x,y:h.y-10,vx:rand(-40,40),vy:rand(-80,-30),life:0.2,max:0.2,c:'#ffe34c',s:3,rot:0,vr:0,g:0}); } }
}
