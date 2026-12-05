/* =====================================================================
   v11: 시대 보급 무기 24종 (전시 · 서부 · 현대 · 조선)
   - 총알형은 기존 탄 목록(VS/TM/캠페인)을 그대로 씀 (vk=무기 id)
   - 던지기·로켓·올가미 등은 B.al.ex 에서 방장이 계산 → 1v1/3v3 동기화
   - 피 표현 없음, 실제 표식 없음
   ===================================================================== */
const ERA={
  ww2:{n:'전시',c:'#b8a15a',g:'184,161,90',bn:'전시 보급이다!'},
  west:{n:'서부',c:'#e0a060',g:'224,160,96',bn:'역마차 보급이다!'},
  modern:{n:'현대',c:'#7ec8e8',g:'126,200,232',bn:'최신 보급이다!'},
  joseon:{n:'조선',c:'#5aaa7a',g:'90,170,122',bn:'포졸이 가마를 가져온다!'}};
const ERA_IDS={ww2:['pistol','bolt','smg','lmg','nade','rocket'],west:['whip','lasso','coach','buffalo','shoe','derri'],
  modern:['silence','fold','carbine','mark','shock','flash'],joseon:['bow','spear','saber','match','singi','bomb']};
const ERA_ALL=[].concat(ERA_IDS.ww2,ERA_IDS.west,ERA_IDS.modern,ERA_IDS.joseon);
// kind: bul(총알) · mel(근접) · lob(포물선) · rk(로켓) · shot(특수탄) · del(지연 발사)
const _EG=(id,era,name,rar,look,ammo,kind,g,x)=>{ SPG[id]=Object.assign({name,rar,look,era,ammo,kind,g:Object.assign({pellets:1,spread:0,burst:1,pref:220,spd:600},g)},x||{}); };
_EG('pistol','ww2','야전 권총','rare','revolver',24,'bul',{dmg:16,mag:8,rate:4,reload:1.2,range:340,spd:560,spread:0.03,burst:3,pref:210});
_EG('bolt','ww2','지급 소총','epic','rifle',15,'bul',{dmg:40,mag:5,rate:0.85,reload:2.0,range:580,spd:820,spread:0.006,pref:340});
_EG('smg','ww2','철모 기관단총','rare','dual',40,'bul',{dmg:10,mag:20,rate:8.5,reload:1.6,range:280,spd:540,spread:0.09,burst:5,pref:150,fall:true});
_EG('lmg','ww2','들판 경기관총','legend','dual',60,'bul',{dmg:12,mag:30,rate:9,reload:2.2,range:400,spd:600,spread:0.07,burst:8,pref:240});
_EG('nade','ww2','낙하 유탄','epic','flare',6,'lob',{dmg:22,mag:3,rate:0.7,reload:1.8,range:340,spd:300,pref:230,aoe:70});
_EG('rocket','ww2','깡통 로켓','legend','flare',4,'rk',{dmg:48,mag:1,rate:0.55,reload:2.4,range:480,spd:250,pref:300,aoe:44});
_EG('whip','west','카우보이 채찍','epic','revolver',14,'mel',{dmg:14,mag:14,rate:1.8,reload:0.6,range:200,spd:9999,pref:120});
_EG('lasso','west','올가미','rare','revolver',6,'shot',{dmg:8,mag:1,rate:0.85,reload:1.2,range:280,spd:380,pref:200});
_EG('coach','west','역마차 산탄','rare','shotgun',12,'bul',{dmg:13,mag:2,rate:1.15,reload:1.4,range:200,spd:480,pellets:5,spread:0.3,pref:110,fall:true});
_EG('buffalo','west','들소 라이플','legend','rifle',8,'bul',{dmg:52,mag:1,rate:0.7,reload:2.2,range:620,spd:900,spread:0.004,pref:360});
_EG('shoe','west','말편자','epic','lever',12,'shot',{dmg:16,mag:4,rate:1.6,reload:1.3,range:320,spd:360,pref:220});
_EG('derri','west','주머니 데린저','epic','revolver',10,'bul',{dmg:22,mag:2,rate:0.9,reload:1.1,range:180,spd:520,pellets:2,spread:0.08,pref:110,fall:true});
_EG('silence','modern','침묵 기관단총','rare','dual',48,'bul',{dmg:11,mag:24,rate:9.2,reload:1.45,range:310,spd:600,spread:0.07,burst:5,pref:190});
_EG('fold','modern','접이식 산탄','rare','shotgun',20,'bul',{dmg:11,mag:5,rate:1.45,reload:1.15,range:220,spd:500,pellets:6,spread:0.24,pref:120,fall:true});
_EG('carbine','modern','카빈 돌격소총','epic','lever',42,'del',{dmg:16,mag:21,rate:2.0,reload:1.7,range:440,spd:680,spread:0.03,pref:260});
_EG('mark','modern','표시 저격총','legend','rifle',12,'del',{dmg:48,mag:5,rate:1.15,reload:1.6,range:640,spd:960,pref:360});
_EG('shock','modern','충격 유탄발사기','legend','flare',8,'shot',{dmg:16,mag:4,rate:0.75,reload:1.9,range:360,spd:320,pref:240,aoe:80});
_EG('flash','modern','섬광탄 발사기','epic','flare',6,'shot',{dmg:6,mag:3,rate:0.8,reload:1.5,range:300,spd:340,pref:220,aoe:90});
_EG('bow','joseon','각궁','epic','revolver',16,'bul',{dmg:16,mag:8,rate:1.6,reload:1.5,range:520,spd:620,pref:300});
_EG('spear','joseon','놋단창','rare','revolver',14,'mel',{dmg:18,mag:14,rate:2.0,reload:0.6,range:100,spd:9999,pref:80});
_EG('saber','joseon','환도','rare','revolver',16,'mel',{dmg:10,mag:16,rate:2.8,reload:0.6,range:90,spd:9999,pref:70});
_EG('match','joseon','조총','epic','rifle',8,'del',{dmg:40,mag:1,rate:0.7,reload:2.6,range:500,spd:800,pref:330});
_EG('singi','joseon','신기전','legend','flare',9,'rk',{dmg:28,mag:3,rate:0.8,reload:1.8,range:420,spd:420,pref:280,aoe:24});
_EG('bomb','joseon','비격진천뢰','legend','flare',4,'lob',{dmg:32,mag:2,rate:0.6,reload:1.9,range:300,spd:240,pref:220,aoe:90});
const isEra=id=>!!(id&&SPG[id]&&SPG[id].era);
// 눌러 모으는 무기: full=자동 발사 시점
const EHOLD={whip:{full:0.45},spear:{full:0.45},bow:{full:0.7}};
// 총구·탄 연출 (pw0 의 그리기 종류를 재사용, 색은 시대색)
(()=>{ const W=(id,col,acc,mk,ik,tk,pk,shake)=>HW.addWep({id,look:SPG[id].look,col,acc,mk,ik,tk,pk,shake});
  W('pistol','#fff3a0','#c4b06a','star','dust','plain','bullet',1.4); W('bolt','#ffe19a','#ffd75a','needle','star','tracer','tracer',3.2);
  W('smg','#fff3a0','#ffd75a','star','dust','plain','bullet',1.3); W('lmg','#ffe9a8','#ffb347','gat','gat','gat','gat',2.6);
  W('nade','#c4b06a','#6a7a4a','fan','fanDust','plain','bullet',3.0); W('rocket','#ffd27a','#ff9a3c','flare','flare','flare','flare',3.8);
  W('whip','#e0a060','#8a4a28','star','dust','plain','bullet',1.2); W('lasso','#e8d8b0','#c4a06a','star','dust','plain','bullet',1.0);
  W('coach','#ffd08a','#ff9a3c','fan','fanDust','plain','bullet',3.8); W('buffalo','#ffe19a','#ffc93a','needle','star','tracer','tracer',3.6);
  W('shoe','#d8c898','#b8a878','steel','steel','steel','steel',1.5); W('derri','#ffe9a8','#e8c36a','gold','goldStar','gold','gold',2.2);
  W('silence','#e8f8ff','#7ec8e8','star','dust','plain','bullet',1.1); W('fold','#e8f4ff','#aac8e0','silverFan','silver','silver','silver',3.4);
  W('carbine','#c8f0ff','#7ec8e8','needle','star','tracer','tracer',1.8); W('mark','#f8fbff','#7ec8e8','needle','star','tracer','tracer',3.3);
  W('shock','#c8f0ff','#7ec8e8','ring','zap','plain','bullet',2.8); W('flash','#fff6c8','#ffe9a8','flare','flare','plain','bullet',1.6);
  W('bow','#e8d8b0','#5aaa7a','star','dust','plain','bullet',1.4); W('spear','#e8c36a','#c4a04a','star','dust','plain','bullet',1.3);
  W('saber','#eeeae0','#d8d0c4','star','dust','plain','bullet',1.1); W('match','#fff3a0','#ffb060','fan','fanDust','tracer','tracer',3.0);
  W('singi','#ffe34c','#e8c36a','flare','flare','flare','flare',2.6); W('bomb','#c4a06a','#5a5a58','fan','fanDust','plain','bullet',3.4); })();

/* ---- 소리 (wsnd 에서 부름) ---- */
const ESND={
  pistol:v=>{ tone('square',900,300,0.07,0.06*v); noise&&noise(0.07,0.1*v,'bandpass',1800); },
  bolt:v=>{ tone('triangle',160,60,0.26,0.13*v); noise&&noise(0.16,0.14*v,'lowpass',2400); tone('square',1300,900,0.04,0.04*v,0.38); tone('square',900,1300,0.04,0.04*v,0.46); },
  smg:v=>{ tone('square',700,260,0.05,0.05*v); noise&&noise(0.05,0.08*v,'bandpass',2200); },
  lmg:v=>{ tone('sawtooth',90,50,0.08,0.09*v); noise&&noise(0.06,0.1*v,'lowpass',1800); },
  nade:v=>{ tone('sine',320,180,0.14,0.08*v); noise&&noise(0.1,0.07*v,'lowpass',900); },
  rocket:v=>{ noise&&noise(0.5,0.12*v,'lowpass',1400,0,1,null,300); tone('sawtooth',140,80,0.4,0.06*v); },
  whip:v=>{ noise&&noise(0.05,0.16*v,'highpass',3200); tone('square',2400,600,0.05,0.05*v); },
  lasso:v=>{ tone('sine',300,600,0.3,0.05*v); noise&&noise(0.25,0.05*v,'bandpass',900); },
  coach:v=>{ tone('triangle',130,50,0.22,0.15*v); noise&&noise(0.2,0.16*v,'lowpass',2000); },
  buffalo:v=>{ tone('triangle',110,40,0.4,0.17*v); noise&&noise(0.32,0.16*v,'lowpass',1600,0,1,null,300); },
  shoe:v=>{ tone('triangle',2600,1800,0.12,0.06*v); tone('sine',1800,1800,0.15,0.04*v,0.04); },
  derri:v=>{ tone('square',1200,400,0.06,0.07*v); tone('square',1150,380,0.06,0.07*v,0.05); noise&&noise(0.08,0.08*v,'bandpass',2000); },
  silence:v=>{ noise&&noise(0.04,0.06*v,'highpass',4000); tone('sine',500,300,0.03,0.03*v); },
  fold:v=>{ tone('triangle',150,60,0.18,0.13*v); noise&&noise(0.16,0.13*v,'lowpass',2600); tone('square',1500,1100,0.03,0.03*v,0.25); },
  carbine:v=>{ tone('square',1000,380,0.05,0.06*v); noise&&noise(0.05,0.09*v,'bandpass',2400); },
  mark:v=>{ tone('sine',2600,300,0.32,0.08*v); tone('triangle',150,50,0.3,0.14*v); noise&&noise(0.2,0.1*v,'highpass',1800); },
  shock:v=>{ tone('sine',260,140,0.16,0.08*v); tone('sawtooth',900,1500,0.1,0.03*v); },
  flash:v=>{ tone('sine',280,160,0.14,0.07*v); },
  bow:v=>{ tone('triangle',320,140,0.14,0.08*v); noise&&noise(0.1,0.06*v,'bandpass',1400); },
  spear:v=>{ noise&&noise(0.08,0.09*v,'highpass',1800); tone('triangle',700,300,0.08,0.05*v); },
  saber:v=>{ noise&&noise(0.07,0.1*v,'highpass',3600); tone('sine',3200,2200,0.12,0.04*v); },
  match:v=>{ tone('triangle',120,45,0.38,0.16*v); noise&&noise(0.36,0.16*v,'lowpass',1500,0,1,null,250); },
  singi:v=>{ noise&&noise(0.4,0.1*v,'bandpass',2600,0,1,null,1200); tone('sine',900,1600,0.3,0.04*v); },
  bomb:v=>{ tone('sine',220,140,0.16,0.08*v); noise&&noise(0.08,0.06*v,'lowpass',700); }
};

/* ---- 모드 도우미 (캠페인 · 1v1 · 3v3) ---- */
const eTM=()=>SC==='tm'&&!!TM;
const eVS=()=>SC==='vs'&&!!VS;
const eDuel=()=>eVS()||eTM();
const eGuest=()=>(eVS()&&typeof netG==='function'&&netG())||(eTM()&&!TM.host);
function eOwn(f){ return eTM()?f.slot:(eVS()?f.id:0); }
function eFighter(own){ if(eTM()) return TM.F[own]; if(eVS()) return own===0?VS.p:VS.a; return B.hero; }
function eIsF(t){ return !!(t&&t.baseGun); }
function eCtx(f,id){ const m=eTM()?'tm':(eVS()?'vs':'camp'); let k=f.dmgMul||1; if(m==='camp'){ k=0.55; try{ if(id&&SPG[id]) k=gunStats().dmg/SPG[id].g.dmg; }catch(e){} } return {m,f,own:eOwn(f),k:k*(f.perf?1.2:1)}; }
function eAlive(t){ return t&&!t.dead&&(t.hp==null||t.hp>0)&&t.alive!==false; }
function eFoeNear(own,x,y){ let best=null,bd=1e9; for(const t of alFoes(own)){ const d=Math.hypot(t.x-x,t.y-y); if(d<bd){ bd=d; best=t; } } return best?{t:best,d:bd}:null; }
function eHurt(t,d,x,y,own,crit){ if(eIsF(t)&&t.inv>0){ exFx('dodge',t.x,t.y-48,0); return false; } alHurt(t,d,x,y,own,crit); return true; }
function eMv(f,nx,ny){ return eVS()?vsMove(f,nx,ny):tryMove(f,nx,ny); }
function eBulList(){ return eTM()?TM.bullets:(eVS()?VS.bullets:B.bullets); }
function eRmBul(L,i){ const b=L[i]; L.splice(i,1); if(eTM()&&TM.host&&b&&b.id) tmEv(['x',b.id]); }
function eBulOwn(b){ return eTM()?b.src:(eVS()?b.own:0); }
function eSameSide(a,b){ if(a==null||b==null) return false; if(eTM()){ const fa=TM.F[a], fb=TM.F[b]; return !!(fa&&fb&&fa.team===fb.team); } return a===b; }

/* ---- 탄 만들기 ---- */
function eBul(C,id,x,y,a,spd,d,range,o){
  o=o||{}; const crit=!o.nocrit&&Math.random()<0.08, dd=d*(crit?1.6:1), r=crit?6:(o.r||4.5), vx=Math.cos(a)*spd, vy=Math.sin(a)*spd, rm=RS[wrk(id)]||1;
  if(C.m==='tm'){ const f=C.f; const b={id:++TM.bid,src:f.slot,team:f.team,own:0,x,y,sx:x,sy:y,vx,vy,d:dd,crit,life:range/spd,r,flare:false,range,fall:!!o.fall,vk:id,rm,spk:0};
    TM.bullets.push(b); tmEv(['b',b.id,q1(x),q1(y),Math.round(vx),Math.round(vy),f.slot,(crit?1:0)|(b.fall?4:0),Math.round(dd*10),id,Math.round(b.life*100)]); return b; }
  if(C.m==='vs'){ const b={own:C.own,x,y,sx:x,sy:y,vx,vy,d:dd,crit,life:range/spd,r,flare:false,range,fall:!!o.fall,vk:id,rm,spk:0}; VS.bullets.push(b); return b; }
  const b={x,y,vx,vy,d:dd,crit,life:range/spd,pierce:0,ric:0,ricMul:0.7,wall:0,hit:[],r,flare:false,kb:o.kb||60,px:x,py:y,vk:id,rm,spk:0}; B.bullets.push(b); return b;
}
function eMz(C,id,mx,my,ang){ const own=C.m==='tm'?(C.f.slot===TM.my?0:2):C.own; muzzleFx(id,mx,my,ang,own); if(C.m==='tm') tmEv(['mz',C.f.slot,id,q1(mx),q1(my),Math.round(ang*100)/100]); }
const exL=()=>{ const A=alB(); return A.ex||(A.ex=[]); };

/* ---- 연출 (1v1 은 netWrap 로, 3v3 은 'fx' 이벤트로 전달) ---- */
function exFx(k,x,y,s){ exFxL(k,x,y,s); if(eTM()&&TM.host) tmEv(['fx',k,q1(x),q1(y),q1(s||0)]); }
function exFxL(k,x,y,s){
  const lf=lowfx(), n=c=>lf?Math.max(1,Math.round(c/3)):c;
  try{
  if(k==='nade'){ wAdd({k:'shock',x,y,t:0.4,max:0.4,r:10,R:70,rgb:'196,176,106'}); burst(x,y,n(12),['#e8d8b0','#c4b06a','#fff3a0'],220,7); puff(x,y,n(7),'#d9c6a0'); addP({k:'blast',x,y,vx:0,vy:0,life:0.3,max:0.3,c:'#ffe9a8',s:44,rot:0,vr:0,g:0}); sfx.boom(); shake(4); if(!lf) addLight(x,y,140,0.25); }
  else if(k==='rocket'){ wAdd({k:'shock',x,y,t:0.4,max:0.4,r:10,R:58,rgb:'255,170,80'}); burst(x,y,n(16),['#ffe34c','#ffb347','#fff','#ffd0a0'],260,9); puff(x,y,n(9),'#cbb898'); addP({k:'blast',x,y,vx:0,vy:0,life:0.35,max:0.35,c:'#ffe9a8',s:52,rot:0,vr:0,g:0}); sfx.boom(); shake(6); if(!lf) addLight(x,y,170,0.3); }
  else if(k==='singi'){ wAdd({k:'shock',x,y,t:0.3,max:0.3,r:6,R:30,rgb:'255,227,76'}); burst(x,y,n(12),['#ffe34c','#fff3a0','#ffb060'],200,6); for(let i=0;i<n(6);i++) addP({k:'dot',x,y,vx:rand(-90,90),vy:rand(-120,-30),life:0.6,max:0.6,c:'#f4ead0',s:3,rot:0,vr:0,g:200}); tone('square',1800,600,0.08,0.05); noise&&noise(0.16,0.1,'bandpass',2400); }
  else if(k==='bomb'){ wAdd({k:'shock',x,y,t:0.5,max:0.5,r:12,R:90,rgb:'196,160,106'}); wAdd({k:'shock',x,y,t:0.35,max:0.35,r:8,R:60,rgb:'255,240,200'}); burst(x,y,n(16),['#ffe34c','#ffb347','#fff','#c4a06a'],280,9); puff(x,y,n(10),'#cbb898'); addP({k:'blast',x,y,vx:0,vy:0,life:0.4,max:0.4,c:'#ffe9a8',s:84,rot:0,vr:0,g:0}); sfx.boom(); shake(7); if(!lf) addLight(x,y,200,0.32); }
  else if(k==='shock'){ wAdd({k:'shock',x,y,t:0.45,max:0.45,r:12,R:80,rgb:'126,200,232'}); wAdd({k:'shock',x,y,t:0.3,max:0.3,r:6,R:50,rgb:'230,248,255'}); for(let i=0;i<n(8);i++){ const a=rand(0,6.28), sp=rand(120,260); wAdd({k:'spark2',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*0.6,t:0.25,max:0.25,c:'#c8f0ff'}); } tone('sawtooth',1600,200,0.2,0.06); tone('sine',240,120,0.2,0.08); if(!lf) addLight(x,y,140,0.2); }
  else if(k==='flash'){ wAdd({k:'bloom',x,y,t:0.4,max:0.4,r:110,rgb:'255,246,200'}); wAdd({k:'shock',x,y,t:0.35,max:0.35,r:10,R:90,rgb:'255,240,170'}); for(let i=0;i<n(6);i++){ const a=rand(0,6.28); wAdd({k:'twinkle',x:x+Math.cos(a)*30,y:y+Math.sin(a)*14,vx:Math.cos(a)*60,vy:Math.sin(a)*30,t:0.4,max:0.4,c:'#fff6c8',s:rand(2,3.5)}); } tone('sine',2400,3200,0.18,0.05); tone('triangle',1200,1800,0.14,0.04,0.04); }
  else if(k==='daze'){ text(x,y,'앗, 눈부셔!','#fff6c8',13,0.9); }
  else if(k==='lasso'){ addP({k:'ring',x,y,vx:0,vy:0,life:0.35,max:0.35,c:'#c4a06a',s:30,rot:0,vr:0,g:0}); text(x,y-34,'묶였다!','#ffe0b0',13,0.8); tone('sine',700,300,0.16,0.05); }
  else if(k==='whip'){ burst(x,y,n(6),['#fff','#e0a060'],160,5); text(x,y-30,'딱!','#fff',14,0.55); noise&&noise(0.04,0.14,'highpass',3600); tone('square',2600,800,0.05,0.04); }
  else if(k==='pull'){ text(x,y-48,'끌려간다!','#ffd0a0',13,0.8); tone('sine',400,900,0.2,0.05); }
  else if(k==='cut'){ text(x,y-40,'장전 끊김!','#ffb0a0',12,0.7); }
  else if(k==='spear'){ burst(x,y,n(5),['#fff','#e8c36a'],150,5); if(s) text(x,y-30,'찌르기!','#ffe9a8',12,0.5); }
  else if(k==='saber'){ for(let i=0;i<n(4);i++){ const a=rand(0,6.28), sp=rand(80,180); wAdd({k:'spark2',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0.2,max:0.2,c:'#ffffff'}); } tone('sine',3400,2600,0.1,0.04); }
  else if(k==='swing'){ if(s===1) ESND.whip(1); else if(s===2) ESND.spear(1); else ESND.saber(1); }
  else if(k==='shoe'){ for(let i=0;i<n(4);i++){ const a=rand(0,6.28), sp=rand(100,200); wAdd({k:'spark2',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0.2,max:0.2,c:'#fff3c0'}); } tone('triangle',2400,2000,0.08,0.05); }
  else if(k==='spin'){ tone('sawtooth',60,180,0.45,0.05); }
  else if(k==='fuse'){ noise&&noise(0.35,0.06,'highpass',3000); tone('sine',4000,3000,0.3,0.015); }
  else if(k==='laser'){ tone('sine',2200,2200,0.18,0.03); }
  else if(k==='thud'){ puff(x,y,n(3),'#d9c6a0'); tone('sine',140,80,0.08,0.06); }
  else if(k==='kick'){ text(x,y-22,'퉁!','#fff',12,0.5); burst(x,y,n(4),['#fff','#c4a06a'],120,4); tone('triangle',500,300,0.08,0.05); }
  else if(k==='shotdown'){ text(x,y-26,'격추!','#ffe34c',13,0.8); }
  else if(k==='dodge'){ text(x,y,'피했다!','#bfe4ff',14,0.7); }
  else if(k==='nobind'){ text(x,y,'묶여서 못 굴러요!','#ffe0b0',12,0.6); }
  else if(k==='scat'){ burst(x,y,n(8),['#fff','#ffe9a8'],180,6); text(x,y-24,'휘청!','#fff',13,0.7); tone('triangle',900,500,0.1,0.05); }
  else if(typeof supFxL==='function') supFxL(k,x,y,s);
  }catch(e){}
}

/* ---- 발사 ---- */
function eAutoCh(f,id,own){
  const n=eFoeNear(own,f.x,f.y), d=n?n.d:200;
  if(id==='whip') return d>125?0.45:0; if(id==='spear') return d>95?0.45:0;
  if(id==='bow') return clamp(0.15+d/520*0.55,0.15,0.7); return 0;
}
function eraFire(f,ang,id){
  const S=SPG[id], C=eCtx(f,id), g=S.g, k=C.k; let use=1, ft=1/g.rate;
  const ch=f.hcRel!=null?f.hcRel:eAutoCh(f,id,C.own); f.hcRel=null;
  if(f.dazT>0) ang+=rand(-0.3,0.3);
  const mx=f.x+Math.cos(ang)*26, my=f.y-6+Math.sin(ang)*26, sp=(a)=>a+rand(-g.spread,g.spread);
  if(id==='lmg'){ if(B.t-(f.lmgL||-9)>0.5){ f.lmgL=B.t; f.fireT=0.45; f.eFT=0.45; f.heavyT=0.5; exFx('spin',f.x,f.y,0); return; } f.lmgL=B.t; f.heavyT=0.2; }
  if(S.kind==='bul'){
    if(id==='coach'){ const n=eFoeNear(C.own,f.x,f.y); const dbl=f.mag>=2&&n&&n.d<130; const pel=dbl?8:5, spr=dbl?0.42:0.3; if(dbl){ use=2; ft=1.4; }
      for(let i=0;i<pel;i++){ const a=ang+(i-(pel-1)/2)*(spr/(pel-1)*2)+rand(-0.04,0.04); eBul(C,id,mx,my,a,g.spd,g.dmg*k,g.range,{fall:true}); }
      if(dbl&&eIsF(f)){ f.kx-=Math.cos(ang)*120; f.ky-=Math.sin(ang)*120; } }
    else if(id==='bow'){ const q=clamp((ch-0.15)/0.55,0,1); const b=eBul(C,id,mx,my,ang+rand(-0.01,0.01)*(1-q),520+240*q,(16+20*q)*k,300+220*q,{r:4,nocrit:q<0.95}); if(b) b.q=q; }
    else { const pel=g.pellets||1; for(let i=0;i<pel;i++){ const a=pel>1?ang+(i-(pel-1)/2)*(g.spread/(pel-1)*2)+rand(-0.03,0.03):sp(ang); eBul(C,id,mx,my,a,g.spd,g.dmg*k,g.range,{fall:!!g.fall,r:id==='buffalo'||id==='bolt'?5:4.5}); } }
    eMz(C,id,mx,my,ang);
  }
  else if(S.kind==='mel'){ eMelee(f,C,id,ang,ch); if(id==='spear'&&ch>=0.45) ft+=0.4; }
  else if(S.kind==='lob'){
    let dist=g.range*0.85; const n=eFoeNear(C.own,f.x,f.y); if(n&&n.d<g.range+40&&Math.abs(angDiff(Math.atan2(n.t.y-f.y,n.t.x-f.x),ang))<0.35) dist=clamp(n.d,70,g.range);
    const bd=alBounds(); let tx=clamp(f.x+Math.cos(ang)*dist,bd.x0+10,bd.x1-10), ty=clamp(f.y+Math.sin(ang)*dist,bd.y0+6,bd.y1-6);
    if(AR.div&&Math.sign(ty-AR.cy)!==Math.sign(f.y-AR.cy)&&Math.abs(ty-AR.cy)<AR.div.half+10) ty=AR.cy+Math.sign(ty-AR.cy||1)*(AR.div.half+12);
    const dd=Math.hypot(tx-f.x,ty-f.y);
    exL().push({k:'lob',w:id,own:C.own,x0:mx,y0:my,tx,ty,x:mx,y:my,z:0,t:0,dur:Math.max(0.35,dd/g.spd),h:40+dd*0.16,ft:null,d:g.dmg*k,r:g.aoe,rot:0,bn:id==='bomb'?1:0,vx:0,vy:0});
    eMz(C,id,mx,my,ang);
  }
  else if(S.kind==='rk'){
    const a=id==='singi'?ang+rand(-0.06,0.06):ang;
    exL().push({k:'rk',w:id,own:C.own,x:mx,y:my,vx:Math.cos(a)*g.spd,vy:Math.sin(a)*g.spd,life:g.range/g.spd,d:g.dmg*k,r:g.aoe,ph:rand(0,6),sm:0});
    eMz(C,id,mx,my,ang); if(id==='rocket'&&eIsF(f)){ f.kx-=Math.cos(ang)*80; f.ky-=Math.sin(ang)*80; }
  }
  else if(S.kind==='shot'){
    const e={k:'shot',w:id,own:C.own,x:mx,y:my,vx:Math.cos(ang)*g.spd,vy:Math.sin(ang)*g.spd,life:g.range/g.spd*(id==='shoe'?1.8:1),d:g.dmg*k,r:id==='shoe'?7:8,bn:id==='shoe'?2:0,t:0,hit:null};
    if(id==='shock'||id==='flash'){ const L=eRayLen(mx,my,ang,g.range); e.ex=mx+Math.cos(ang)*L; e.ey=my+Math.sin(ang)*L; }
    exL().push(e); eMz(C,id,mx,my,ang);
  }
  else if(S.kind==='del'){
    if(id==='carbine'){ eBul(C,id,mx,my,sp(ang),g.spd,g.dmg*k,g.range,{}); eMz(C,id,mx,my,ang); const n=Math.min(2,f.mag-1); if(n>0) exL().push({k:'del',w:id,fo:C.own,own:C.own,t:0.075,gap:0.075,n,ang,d:g.dmg*k}); use=1+Math.max(0,n); }
    else if(id==='mark'){ exL().push({k:'del',w:id,fo:C.own,own:C.own,t:0.2,max:0.2,gap:0,n:1,ang,d:g.dmg*k}); exFx('laser',f.x,f.y,0); }
    else if(id==='match'){ exL().push({k:'del',w:id,fo:C.own,own:C.own,t:0.35,max:0.35,gap:0,n:1,ang,d:g.dmg*k}); exFx('fuse',f.x,f.y,0); }
  }
  f.mag=Math.max(0,f.mag-use); f.fireT=ft; f.eFT=ft; f.recoil=1; f.rev=Math.max(f.rev||0,1); if(f.mag<=0) f.perf=false;
  if(f.sp){ f.sp.ammo-=use; if(f.sp.ammo<=0){ revertSp(f,S.kind==='mel'?'다 닳았다! 기본 총으로':'탄약 소진! 기본 총으로'); } }
  if(window.__eraStat){ const s=window.__eraStat; s[id]=(s[id]||0)+1; }
}
function eDelFire(e){
  const f=eFighter(e.fo); if(!eAlive(f)||(f.stun>0&&e.w!=='carbine')) return false;
  const C=eCtx(f), g=SPG[e.w].g, a=e.w==='carbine'?(f.aim+rand(-0.05,0.05)):e.ang, mx=f.x+Math.cos(a)*26, my=f.y-6+Math.sin(a)*26;
  eBul(C,e.w,mx,my,a,g.spd,e.d,g.range,{r:e.w==='carbine'?4.5:5.5}); eMz(C,e.w,mx,my,a); f.recoil=1;
  if(e.w==='match'||e.w==='mark'){ if(eIsF(f)){ f.kx-=Math.cos(a)*60; f.ky-=Math.sin(a)*60; } }
  return true;
}
function eRayLen(x,y,a,len){ const dx=Math.cos(a), dy=Math.sin(a); for(const k of AR.rocks){ const rx=k.x-x, ry=k.y-y, t=rx*dx+ry*dy; if(t<0||t>len) continue; const d=Math.abs(rx*dy-ry*dx); if(d<k.r){ const tt=Math.max(0,t-Math.sqrt(Math.max(0,k.r*k.r-d*d))); if(tt<len) len=tt; } } return len; }

/* ---- 근접: 채찍 · 창 · 환도 (즉시 판정 + 시야) ---- */
function eMelee(f,C,id,ang,ch){
  let reach,arc,dmg,pull=0,lunge=0,multi=false,cb=0;
  if(id==='whip'){ const p=ch>=0.45; reach=p?215:200; arc=p?0.22:0.42; dmg=p?18:14; pull=p?48:0; }
  else if(id==='spear'){ const l=ch>=0.45; reach=l?150:100; arc=0.3; dmg=l?22:18; lunge=l?50:0; }
  else { cb=(B.t-(f.cbT||-9)<0.8)?((f.cb||0)%3)+1:1; f.cb=cb; f.cbT=B.t; reach=90; arc=cb===3?1.25:0.85; dmg=[10,12,16][cb-1]; multi=true; }
  dmg*=C.k;
  if(lunge){ const st=5; for(let i=0;i<st;i++) eMv(f,f.x+Math.cos(ang)*lunge/st,f.y+Math.sin(ang)*lunge/st); reach=100; }
  const ox=f.x, oy=f.y-6, hits=[];
  for(const t of alFoes(C.own)){ const ty=t.y-6, dx=t.x-ox, dy=ty-oy, d=Math.hypot(dx,dy); const tr=t.r||12; if(d>reach+tr) continue;
    if(Math.abs(angDiff(Math.atan2(dy,dx),ang))>arc+Math.atan2(tr,Math.max(1,d))) continue; if(!hasLOS(ox,oy,t.x,ty)) continue; hits.push({t,d}); }
  hits.sort((a,b)=>a.d-b.d); const use=multi?hits:hits.slice(0,1); let len=reach;
  for(const h of use){ const t=h.t; len=Math.min(len,h.d);
    if(eIsF(t)&&t.roll>0&&id==='whip'){ t.roll=0; exFx('cut',t.x,t.y,0); }
    if(eIsF(t)&&t.inv>0){ exFx('dodge',t.x,t.y-48,0); continue; }
    if(pull&&!t.boss){ const ux=(t.x-ox)/(h.d||1), uy=(t.y-6-oy)/(h.d||1); alHurt(t,dmg,t.x+ux*10,t.y+uy*10,C.own,false); const st=6, step=pull/st; for(let i=0;i<st;i++){ if(Math.hypot(t.x-f.x,t.y-f.y)<(f.r||12)+(t.r||12)+8) break; (eVS()?vsMove:tryMove)(t,t.x-ux*step,t.y-uy*step); } exFx('pull',t.x,t.y,0); }
    else alHurt(t,dmg,ox,oy,C.own,false);
    if(id==='whip'&&!pull&&t.reload>0&&eIsF(t)){ t.reload+=0.3; t.reloadMax=(t.reloadMax||0)+0.3; exFx('cut',t.x,t.y,0); }
    exFx(id==='whip'?'whip':id==='spear'?'spear':'saber',t.x,t.y-8,lunge?1:0); }
  if(!use.length){ // 상자 · 통도 맞음
    let bk=null,bd=1e9; for(const o of AR.rocks){ if(!o.k||o.k==='rock'||!(o.hp>0)) continue; const dx=o.x-ox, dy=o.y-oy, d=Math.hypot(dx,dy); if(d>reach+o.r) continue; if(Math.abs(angDiff(Math.atan2(dy,dx),ang))>arc+Math.atan2(o.r,Math.max(1,d))) continue; if(d<bd){ bd=d; bk=o; } }
    if(bk){ vsHitObj(bk,dmg,C.own); len=Math.max(20,bd-bk.r*0.5); exFx(id==='whip'?'whip':'saber',bk.x,bk.y-6,0); } }
  exL().push({k:'sw',w:id,fo:C.own,x:ox,y:oy,ang,t:0.24,max:0.24,len,cb,pl:pull?1:0,lg:lunge?1:0});
  exFx('swing',ox,oy,id==='whip'?1:id==='spear'?2:3);
  if(eIsF(f)||f===B.hero){ f.recoil=1; }
}

/* ---- 눌러 모으기 (채찍 · 창 · 활). true 면 이번 틱 발사 처리를 여기서 끝냄 ---- */
function eraHold(f,fire,dt,fireFn){
  const id=f.sp&&f.sp.id; if(!id||!EHOLD[id]){ if(f.hc) f.hc=0; return false; }
  if(f.mag<=0||f.reload>0||f.roll>0||f.stun>0){ f.hc=0; return false; }
  const H=EHOLD[id];
  if(fire){ if(!(f.hc>0)&&f.fireT>0) return true; f.hc=(f.hc||0)+dt; if(id==='bow') f.drawT=0.12; if(f.hc>=H.full){ f.hcRel=f.hc; f.hc=0; fireFn(); f.hcRel=null; } return true; }
  if(f.hc>0){ f.hcRel=f.hc; f.hc=0; fireFn(); f.hcRel=null; return true; }
  return true;
}

/* ---- 시대 특수탄 시뮬레이션 (방장 / 오프라인) ---- */
function exBoom(x,y,r,dmg,own,kind){
  const isRk=kind==='rocket';
  for(const t of alFoes(own)){ const ty=t.y-(eDuel()?4:0), d=Math.hypot(t.x-x,ty-y), tr=t.r||12; if(d<r+tr){ if(eIsF(t)&&t.inv>0){ exFx('dodge',t.x,t.y-48,0); continue; } const dd=dmg*(1-0.45*clamp(d/(r+tr),0,1)); if(dd>0) alHurt(t,dd,x,y,own,false);
    if(eIsF(t)){ const l=d||1; t.kx+=(t.x-x)/l*(kind==='bomb'?160:110); t.ky+=(t.y-y)/l*(kind==='bomb'?160:110); }
    if(kind==='shock'){ t.stun=Math.max(t.stun||0,0.7); if(t.ai){ t.ai.wind=0; t.ai.burst=0; } }
    if(kind==='flash'){ if(eIsF(t)||t===B.hero) t.dazT=Math.max(t.dazT||0,0.8); else { t.slowT=Math.max(t.slowT||0,0.8); t.stun=Math.max(t.stun||0,0.3); } exFx('daze',t.x,t.y-56,0); } } }
  if(kind!=='flash'&&kind!=='shock') for(const k of AR.rocks.slice()){ if(!k.k||k.k==='rock'||!(k.hp>0)) continue; if(Math.hypot(k.x-x,k.y-y)<r+k.r*0.6) vsHitObj(k,dmg*(isRk?2.2:1.2),own); }
  if(isRk) for(const k of AR.rocks.slice()){ if(k.k==='rock'&&!k.gama&&Math.hypot(k.x-x,k.y-y)<r+k.r*0.7){ k.blast=(k.blast||0)+1; k.hit=0.25; if(k.blast>=2) vsBreak(k,own); } }
  if(kind==='bomb'||isRk) for(let i=AR.bushes.length-1;i>=0;i--){ const b=AR.bushes[i]; if(Math.hypot(b.x-x,b.y-y)<r*0.8+b.r*0.5){ AR.bushes.splice(i,1); debris(b.x,b.y,'bush',10,200); } }
  AR.navDirty=true; exFx(kind,x,y,r);
}
function exHitFoe(e,x,y,pad){ for(const t of alFoes(e.own)){ const ty=t.y-(eDuel()?4:0); if(Math.hypot(t.x-x,ty-y)<(t.r||12)+(pad||0)) return t; } return null; }
function exStep(dt){
  const A=B.al; if(!A||!A.ex||!A.ex.length) return; const L=A.ex, bd=alBounds();
  for(let i=L.length-1;i>=0;i--){ const e=L[i]; let rm=false;
    if(e.k==='sw'){ e.t-=dt; rm=e.t<=0; }
    else if(e.k==='del'){ e.t-=dt; if(e.t<=0){ const ok=eDelFire(e); e.n--; if(!ok||e.n<=0) rm=true; else e.t=e.gap; } }
    else if(e.k==='lob'){
      if(e.ft==null||e.t<e.dur){ e.t+=dt; const q=clamp(e.t/e.dur,0,1); e.x=e.x0+(e.tx-e.x0)*q; e.y=e.y0+(e.ty-e.y0)*q; e.z=Math.sin(q*Math.PI)*e.h; e.rot+=dt*9;
        if(q>=1){ if(e.ft==null) e.ft=e.w==='bomb'?1.0:0.25; exFx('thud',e.x,e.y,0);
          if(e.bn>0){ e.bn--; const dx=e.tx-e.x0, dy=e.ty-e.y0; e.x0=e.tx; e.y0=e.ty; e.tx=clamp(e.tx+dx*0.22,bd.x0+10,bd.x1-10); e.ty=clamp(e.ty+dy*0.22,bd.y0+6,bd.y1-6); e.t=0; e.dur=0.25; e.h=14; } } }
      else { e.z=0; if(e.vx||e.vy){ const nx=e.x+e.vx*dt, ny=e.y+e.vy*dt; if(nx>bd.x0&&nx<bd.x1&&ny>bd.y0&&ny<bd.y1&&!AR.rocks.some(k=>Math.hypot(nx-k.x,ny-k.y)<k.r+6)){ e.x=nx; e.y=ny; } else { e.vx*=-0.4; e.vy*=-0.4; } const q=Math.pow(0.05,dt); e.vx*=q; e.vy*=q; if(Math.abs(e.vx)+Math.abs(e.vy)<6) e.vx=e.vy=0; e.tx=e.x; e.ty=e.y; } }
      if(e.ft!=null){ e.ft-=dt;
        if(e.w==='bomb'&&e.z<4){ // 차기: 총알 · 주먹
          const BL=eBulList(); for(let j=BL.length-1;j>=0;j--){ const b=BL[j]; if(Math.hypot(b.x-e.x,b.y-e.y)<10+b.r){ const sp=Math.hypot(b.vx,b.vy)||1; e.vx=b.vx/sp*190; e.vy=b.vy/sp*190; const o=eBulOwn(b); if(o!=null&&!eSameSide(o,e.own)) e.own=o; eRmBul(BL,j); exFx('kick',e.x,e.y,0); break; } }
          for(const f of alAll()){ if(!(f.punchT>0)||e.kc>0) continue; const d=Math.hypot(f.x-e.x,f.y-e.y); if(d<(f.r||12)+34){ const l=d||1; e.vx=(e.x-f.x)/l*240; e.vy=(e.y-f.y)/l*240; e.kc=0.35; const o=eOwnOf(f); if(o!=null&&!eSameSide(o,e.own)) e.own=o; exFx('kick',e.x,e.y,0); } }
          if(e.kc>0) e.kc-=dt; }
        if(e.ft<=0){ exBoom(e.x,e.y,e.r,e.d,e.own,e.w); rm=true; } } }
    else if(e.k==='rk'){
      e.ph+=dt*(e.w==='singi'?16:6); e.x+=e.vx*dt; e.y+=e.vy*dt; e.life-=dt; let boom=e.life<=0;
      if(e.w==='singi'){ const sp=Math.hypot(e.vx,e.vy)||1, nx=-e.vy/sp, ny=e.vx/sp, w=Math.cos(e.ph)*40*dt; e.x+=nx*w; e.y+=ny*w; }
      if(!boom&&(e.x<bd.x0||e.x>bd.x1||e.y<bd.y0-10||e.y>bd.y1+6)) boom=true;
      if(!boom) for(const k of AR.rocks){ if(Math.hypot(e.x-k.x,e.y-k.y)<k.r+4){ boom=true; if(e.w==='rocket'&&k.k!=='rock') vsHitObj(k,90,e.own); break; } }
      if(!boom&&exHitFoe(e,e.x,e.y,8)) boom=true;
      if(!boom&&e.w==='rocket'){ const BL=eBulList(); for(let j=BL.length-1;j>=0;j--){ const b=BL[j], o=eBulOwn(b); if(o!=null&&eSameSide(o,e.own)) continue; if(b.d<16) continue; if(Math.hypot(b.x-e.x,b.y-e.y)<12+b.r){ eRmBul(BL,j); exFx('shotdown',e.x,e.y,0); boom=true; break; } }
        if(!boom&&!eDuel()&&B.eb) for(let j=B.eb.length-1;j>=0;j--){ const b=B.eb[j]; if((b.d||0)>=16&&Math.hypot(b.x-e.x,b.y-e.y)<12+(b.r||4)){ B.eb.splice(j,1); boom=true; break; } } }
      if(boom){ exBoom(e.x,e.y,e.r,e.d,e.own,e.w); rm=true; } }
    else if(e.k==='shot'){
      e.t+=dt; e.x+=e.vx*dt; e.y+=e.vy*dt; e.life-=dt; let end=null, tg=null;
      if(e.x<bd.x0||e.x>bd.x1){ if(e.bn>0){ e.vx=-e.vx; e.x=clamp(e.x,bd.x0,bd.x1); e.bn--; exFx('shoe',e.x,e.y,0); } else end='wall'; }
      if(!end&&(e.y<bd.y0||e.y>bd.y1)){ if(e.bn>0){ e.vy=-e.vy; e.y=clamp(e.y,bd.y0,bd.y1); e.bn--; exFx('shoe',e.x,e.y,0); } else end='wall'; }
      if(!end) for(const k of AR.rocks.slice()){ const d=Math.hypot(e.x-k.x,e.y-k.y); if(d<k.r+e.r*0.5){ if(k.k!=='rock'&&k.hp>0&&e.w==='shoe') vsHitObj(k,e.d,e.own);
          if(e.bn>0){ const l=d||1, nx=(e.x-k.x)/l, ny=(e.y-k.y)/l; alReflect(e,nx,ny); e.x=k.x+nx*(k.r+e.r*0.5+1); e.y=k.y+ny*(k.r+e.r*0.5+1); e.bn--; exFx('shoe',e.x,e.y,0); } else end='rock'; break; } }
      if(!end){ tg=exHitFoe(e,e.x,e.y,e.r); if(tg) end='hit'; }
      if(!end&&e.life<=0) end='life';
      if(end){ rm=true;
        if(e.w==='lasso'){ if(tg){ if(eHurt(tg,e.d,e.x,e.y,e.own,false)){ if(eIsF(tg)||tg===B.hero){ tg.lassoT=1.0; } else { tg.slowT=Math.max(tg.slowT||0,1.0); tg.stun=Math.max(tg.stun||0,0.25); } exFx('lasso',tg.x,tg.y-6,0); } } }
        else if(e.w==='shoe'){ if(tg) eHurt(tg,e.d,e.x,e.y,e.own,false); exFx('shoe',e.x,e.y,0); }
        else if(e.w==='shock'){ exBoom(e.x,e.y,SPG.shock.g.aoe,e.d,e.own,'shock'); }
        else if(e.w==='flash'){ if(tg) eHurt(tg,e.d,e.x,e.y,e.own,false); exBoom(e.x,e.y,SPG.flash.g.aoe,0,e.own,'flash'); } } }
    else if(e.k==='fx'){ e.t-=dt; rm=e.t<=0; }
    if(rm) L.splice(i,1);
  }
}
function eOwnOf(f){ if(eTM()) return f.slot; if(eVS()) return f.id; return f===B.hero?0:null; }
// 눈에 보이는 것만 (도전자 · 방장 공통): 연기 · 불똥
function exVis(dt){
  const A=B&&B.al; if(!A||!A.ex) return; const lf=lowfx();
  for(const e of A.ex){
    if(e.k==='rk'){ e.sm=(e.sm||0)+dt; if(e.sm>(lf?0.09:0.035)){ e.sm=0; puff(e.x-e.vx*0.03,e.y-e.vy*0.03,1,e.w==='singi'?'#e8e0d0':'#d9d0c0'); if(!lf) addP({k:'dot',x:e.x,y:e.y,vx:rand(-20,20),vy:rand(-20,20),life:0.25,max:0.25,c:e.w==='singi'?'#ffe34c':'#ffb347',s:3,rot:0,vr:0,g:0}); } }
    else if(e.k==='lob'&&e.w==='bomb'&&e.ft!=null&&!lf&&Math.random()<dt*14) addP({k:'dot',x:e.x,y:e.y-14,vx:rand(-30,30),vy:rand(-70,-30),life:0.3,max:0.3,c:'#ffd23f',s:2.6,rot:0,vr:0,g:0});
    else if(e.k==='del'&&e.w==='match'&&!lf&&Math.random()<dt*20){ const f=eFighter(e.fo); if(f) addP({k:'dot',x:f.x+Math.cos(f.aim)*14,y:f.y-10+Math.sin(f.aim)*14,vx:rand(-30,30),vy:rand(-60,-20),life:0.25,max:0.25,c:'#ffb060',s:2.4,rot:0,vr:0,g:0}); }
  }
}
// 도전자: 방장 스냅샷 사이 움직임 보간
function exGuestAnim(dt){
  const A=B&&B.al; if(!A||!A.ex) return;
  for(const e of A.ex){
    if(e.k==='rk'||e.k==='shot'){ e.x+=e.vx*dt; e.y+=e.vy*dt; if(e.t!=null) e.t+=dt; }
    else if(e.k==='lob'){ if(e.ft==null||e.t<e.dur){ e.t=Math.min(e.dur,e.t+dt); const q=clamp(e.t/e.dur,0,1); e.x=e.x0+(e.tx-e.x0)*q; e.y=e.y0+(e.ty-e.y0)*q; e.z=Math.sin(q*Math.PI)*e.h; e.rot=(e.rot||0)+dt*9; } else if(e.ft!=null) e.ft-=dt; }
    else if(e.k==='sw'||e.k==='del'||e.k==='fx'){ e.t-=dt; }
  }
}

/* ---- 그리기 ---- */
function exDraw(){
  const A=B&&B.al; if(!A||!A.ex) return; const t=B.t||0, lf=lowfx();
  for(const e of A.ex){
    if(e.k==='lob'){ const myS=eMine(e.own);
      if(e.ft!=null||e.t>e.dur*0.35){ const pu=0.5+0.5*Math.sin(t*14); ctx.save(); ctx.beginPath(); ctx.ellipse(e.tx,e.ty,e.r,e.r*0.62,0,0,6.28); ctx.fillStyle=myS?'rgba(255,220,140,.12)':'rgba(255,130,60,.18)'; ctx.fill(); ctx.setLineDash([7,6]); ctx.lineDashOffset=-t*24; ctx.lineWidth=2.6; ctx.strokeStyle=myS?'rgba(255,210,120,.75)':'rgba(255,110,40,'+(0.7+0.3*pu)+')'; ctx.stroke(); ctx.restore(); }
      softShadow(ctx,e.x,e.y+4,8,3,0.3); HE.drawProj(ctx,e.w==='bomb'?'bomb':'nade',e.x,e.y-6-e.z,0,{rot:e.rot,lit:e.ft!=null||e.w==='bomb',t}); }
    else if(e.k==='rk'){ const a=Math.atan2(e.vy,e.vx); if(!lf){ ctx.save(); ctx.globalCompositeOperation='lighter'; HE.glow(ctx,e.x-Math.cos(a)*14,e.y-Math.sin(a)*14,14,e.w==='singi'?'255,227,76':'255,160,60',0.7); ctx.restore(); } HE.drawProj(ctx,e.w,e.x,e.y,a,{t}); }
    else if(e.k==='shot'){ const a=Math.atan2(e.vy,e.vx);
      if((e.w==='shock'||e.w==='flash')&&e.ex!=null){ const pu=0.5+0.5*Math.sin(t*16); ctx.save(); ctx.globalAlpha=0.35+0.4*pu; ctx.beginPath(); ctx.ellipse(e.ex,e.ey+4,SPG[e.w].g.aoe*0.9,SPG[e.w].g.aoe*0.38,0,0,6.28); ctx.strokeStyle=e.w==='shock'?'#7ec8e8':'#fff3b0'; ctx.lineWidth=2.4; ctx.setLineDash([5,5]); ctx.stroke(); ctx.restore(); }
      if(e.w==='lasso'){ const f=eFighter(e.own); if(f){ ctx.save(); ctx.strokeStyle='rgba(196,160,106,.9)'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(f.x,f.y-8); ctx.quadraticCurveTo((f.x+e.x)/2,(f.y+e.y)/2-14,e.x,e.y); ctx.stroke(); ctx.restore(); } }
      HE.drawProj(ctx,e.w,e.x,e.y,a,{t:e.t||t}); }
    else if(e.k==='del'&&e.w==='mark'){ const f=eFighter(e.fo); if(!f) continue; const mx=f.x+Math.cos(e.ang)*26, my=f.y-6+Math.sin(e.ang)*26, L=eRayLen(mx,my,e.ang,SPG.mark.g.range), blink=Math.floor(t*30)%2;
      ctx.save(); ctx.lineCap='round'; ctx.globalAlpha=blink?0.95:0.6; ctx.strokeStyle='rgba(126,200,232,.55)'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(mx,my); ctx.lineTo(mx+Math.cos(e.ang)*L,my+Math.sin(e.ang)*L); ctx.stroke(); ctx.strokeStyle='#f0fbff'; ctx.lineWidth=1.3; ctx.stroke();
      ctx.beginPath(); ctx.arc(mx+Math.cos(e.ang)*L,my+Math.sin(e.ang)*L,5,0,6.28); ctx.fillStyle='#bfe8ff'; ctx.fill(); ctx.restore(); }
    else if(e.k==='del'&&e.w==='match'){ const f=eFighter(e.fo); if(!f) continue; const q=clamp(1-e.t/(e.max||0.35),0,1); ctx.save(); HE.glow(ctx,f.x+Math.cos(f.aim)*10,f.y-8+Math.sin(f.aim)*10,10+8*q,'255,176,96',0.8); ctx.restore(); }
    else if(e.k==='sw'){ const q=1-clamp(e.t/e.max,0,1), al=clamp(e.t/e.max*1.6,0,1); ctx.save(); ctx.translate(e.x,e.y); ctx.rotate(e.ang); ctx.lineCap='round'; ctx.globalAlpha=al;
      if(e.w==='whip'){ const L=e.len*Math.min(1,q*2.4), wv=Math.sin(q*9)*14*(1-q); ctx.strokeStyle='#5a3218'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(0,0); ctx.bezierCurveTo(L*0.3,-26+wv,L*0.65,18-wv,L,0); ctx.stroke(); ctx.strokeStyle='#e0a060'; ctx.lineWidth=2; ctx.stroke();
        if(q>0.35){ HE.star(ctx,L,0,7*(1.4-q),t*4); ctx.fillStyle='#fff'; ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle='#e0a060'; ctx.stroke(); } }
      else if(e.w==='spear'){ const L=Math.min(e.len,(e.lg?150:100))*Math.min(1,q*3); ctx.strokeStyle='#6a3a1e'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(L-8,0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(L-10,-5); ctx.lineTo(L+6,0); ctx.lineTo(L-10,5); ctx.closePath(); ctx.fillStyle='#e8c36a'; ctx.fill(); ctx.lineWidth=1.6; ctx.strokeStyle=HE.INK; ctx.stroke();
        if(e.lg){ ctx.globalAlpha=al*0.5; ctx.strokeStyle='#fff'; ctx.lineWidth=2; for(const yy of[-9,9]){ ctx.beginPath(); ctx.moveTo(-30,yy); ctx.lineTo(L*0.6,yy*0.4); ctx.stroke(); } } }
      else { const R=e.len*0.9, sp=e.cb===3?1.25:0.85, a0=(e.cb===2?1:-1)*sp, a1=-a0, cur=a0+(a1-a0)*Math.min(1,q*2.2); ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=e.cb===3?7:5; ctx.beginPath(); ctx.arc(0,0,R,Math.min(a0,cur),Math.max(a0,cur)); ctx.stroke(); ctx.strokeStyle='#d8d0c4'; ctx.lineWidth=2; ctx.stroke(); }
      ctx.restore(); }
  }
}
function eMine(own){ if(eTM()){ const f=TM.F[own], me=TM.F[TM.my]; return !!(f&&me&&f.team===me.team); } return own===0; }
// 모으기 게이지 (발밑)
function eDrawHold(f){ if(!(f.hc>0)||!f.sp||!EHOLD[f.sp.id]) return; const H=EHOLD[f.sp.id], q=clamp(f.hc/H.full,0,1); ctx.save(); ctx.lineCap='round'; ctx.lineWidth=4; ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(f.x,f.y-6,26,-Math.PI/2,Math.PI*1.5); ctx.stroke(); ctx.strokeStyle=q>=1?'#fff':ERA[SPG[f.sp.id].era].c; ctx.beginPath(); ctx.arc(f.x,f.y-6,26,-Math.PI/2,-Math.PI/2+Math.PI*2*q); ctx.stroke(); ctx.restore(); }
function eDrawStatus(f){ const t=B.t||0;
  if(f.lassoT>0){ ctx.save(); ctx.strokeStyle='#c4a06a'; ctx.lineWidth=2.4; for(const yy of[2,8]){ ctx.beginPath(); ctx.ellipse(f.x,f.y+yy,15,5,0,0,6.28); ctx.stroke(); } ctx.restore(); }
  if(f.dazT>0){ for(let i=0;i<3;i++){ const a=t*7+i*2.09; HE.star(ctx,f.x+Math.cos(a)*14,f.y-44+Math.sin(a)*4,4.5,a); ctx.fillStyle='#fff6c8'; ctx.fill(); ctx.lineWidth=1.2; ctx.strokeStyle='#e8c36a'; ctx.stroke(); } }
}
