
/* =================== 대결 모드: NPC 총잡이와 1:1 =================== */
const VG={
  revolver:{name:'리볼버',dmg:20,mag:6,rate:3.0,reload:1.3,spd:520,range:380,pellets:1,spread:0.025,burst:2,pref:230},
  shotgun:{name:'샷건',dmg:12,mag:2,rate:1.3,reload:1.25,spd:480,range:210,pellets:5,spread:0.30,fall:true,burst:1,pref:120},
  rifle:{name:'라이플',dmg:44,mag:4,rate:1.05,reload:1.9,spd:760,range:560,pellets:1,spread:0.008,burst:1,pref:340},
  dual:{name:'쌍권총',dmg:9,mag:12,rate:6.5,reload:1.35,spd:540,range:290,pellets:1,spread:0.08,burst:4,pref:170},
  lever:{name:'레버액션',dmg:24,mag:7,rate:2.0,reload:1.6,spd:640,range:430,pellets:1,spread:0.02,burst:2,pref:270},
  flare:{name:'조명탄총',dmg:14,mag:3,rate:1.0,reload:1.5,spd:340,range:330,pellets:1,spread:0.02,aoe:true,burst:1,pref:240}
};
const PERKS=[
  {id:'none',name:'균형',desc:'특별한 효과 없음'},
  {id:'fast',name:'빠른 발',desc:'이동 속도 +12%'},
  {id:'hide',name:'두꺼운 가죽',desc:'체력 +20%'},
  {id:'quick',name:'신속 장전',desc:'장전 시간 -25%'},
  {id:'bomb',name:'폭죽 장인',desc:'폭탄 쿨 -30%, 피해 +20%'}
];
const RIVALS=[
  {id:0,ch:'jwi',name:'꼬마 도둑 쥐돌이',short:'쥐돌이',gun:'revolver',stars:1,ri:0,react:0.38,err:0.13,lead:0.2,tel:0.5,rollP:0.2,dynP:0.4,perfect:0.0,spdM:0.9,aggr:0.55,hpM:0.9,dmgM:1.15,ambush:0.1,loot:0.5,stealP:0.3,punchP:0.45,reward:60,
    pal:{pon:'#b9c4b0',cape:'#8a9a82',scarf:'#ffd0a0',hair:'#6a5a4a',brim:'#9a8a70',hat:'#b8a888',band:'#7fc98f',skin:'#f4d4bc'},line:'덤벼봐! 내 주머니는 비밀이 많다고!'},
  {id:1,ch:'sam',name:'선인장 샘',short:'샘',gun:'shotgun',stars:2,ri:1,react:0.24,err:0.08,lead:0.55,tel:0.32,rollP:0.45,dynP:0.8,perfect:0.15,spdM:1.22,aggr:1.0,hpM:1.25,dmgM:1.9,ambush:0.7,loot:0.7,stealP:0.5,punchP:0.6,reward:100,
    pal:{pon:'#8fd38a',cape:'#4f9a5a',scarf:'#ffe34c',hair:'#7a5a3a',brim:'#6a8a4a',hat:'#8fb86a',band:'#ff8f7a',skin:'#ffdcc0'},line:'가까이 오면… 따끔할 거야!'},
  {id:2,ch:'ruby',name:'사막여우 루비',short:'루비',gun:'dual',stars:3,ri:0,react:0.15,err:0.06,lead:0.9,tel:0.22,rollP:0.7,dynP:1,perfect:0.4,spdM:1.04,aggr:0.8,hpM:1.45,dmgM:2.2,ambush:0.3,loot:0.8,stealP:0.6,punchP:0.55,reward:160,
    pal:{pon:'#ffb36b',cape:'#e0803a',scarf:'#fff4c8',hair:'#d9602a',brim:'#c9742e',hat:'#f09a4a',band:'#ffffff',skin:'#ffe0c4'},line:'눈 깜짝할 새에 끝내줄게~'},
  {id:3,ch:'hat',name:'검은모자 블랙햇',short:'블랙햇',gun:'rifle',stars:4,ri:1,react:0.15,err:0.045,lead:1,tel:0.28,rollP:0.75,dynP:1.2,perfect:0.6,spdM:1.02,aggr:0.55,hpM:1,dmgM:0.8,ambush:0.5,loot:0.95,stealP:0.6,punchP:0.5,reward:260,
    pal:{pon:'#5d5266',cape:'#3a3044',scarf:'#c94a3a',hair:'#2a2230',brim:'#2e2836',hat:'#443b50',band:'#ffd45a',skin:'#f0d0b8'},line:'서부 최고의 총잡이는 하나뿐이다.'}
];
let VS=null;
function vsDefaults(){ return {rival:Math.min(save.vs.rival||0,Math.max(0,Math.min(3,save.vs.unlock-1))),fmt:save.vs.fmt||3,gun:save.vs.gun||'revolver',perk:save.vs.perk||'none',map:save.vs.map||'arena'}; }
const rivalImgs={};
function rivalImg(i){ if(RIVALS[i]&&RIVALS[i].ch) return chImg(RIVALS[i].ch); if(rivalImgs[i]) return rivalImgs[i]; const rv=RIVALS[i]; const [c,x]=mkCanvas(64,82,2);
  withCtx(x,()=>{ const g=ctx.createRadialGradient(32,40,4,32,40,44); g.addColorStop(0,'#fffbe8'); g.addColorStop(1,'#f3dfb0'); ctx.fillStyle=g; ctx.fillRect(0,0,64,82); ctx.save(); ctx.translate(32,58); ctx.scale(1.02,1.02); drawHero({x:0,y:0,aim:0,dx:0,dy:0,roll:0,inv:0,hurt:0,blink:1,recoil:0,step:0},0,{gun:rv.gun,pal:rv.pal}); ctx.restore(); });
  rivalImgs[i]=c.toDataURL(); return rivalImgs[i]; }
function showVsSelect(){
  SC='vssel'; VS=null; B=null; setTip(''); $('mini').style.display='none'; setMusic('town'); const sv=save.vs; if(!sv.sel) sv.sel=vsDefaults();
  const S=sv.sel; if(S.rival>=Math.min(4,sv.unlock)) S.rival=0; if(!S.map||!VMAPS.some(m=>m.id===S.map)) S.map='arena';
  let h='<div class="hdr" style="font-size:19px;margin-top:2px">대결 모드 · 상대와 장비를 골라요</div><div class="rivals">';
  RIVALS.forEach((r,i)=>{ const lock=i>=sv.unlock; const w=sv.wins[i]||0;
    h+='<button class="rv'+(S.rival===i?' on':'')+(lock?' lock':'')+'" data-rv="'+i+'"><img src="'+(lock?iconFor('lock'):rivalImg(i))+'" style="'+(lock?'width:46px;height:46px;margin:14px 0 8px':'')+'"><b>'+(lock?'???':r.name)+'</b><small>'+'★'.repeat(r.stars)+'☆'.repeat(4-r.stars)+' · '+(lock?'잠김':VG[r.gun].name)+'</small><small>'+(lock?'앞 상대를 이기면 해금':'승리 '+w+'회')+'</small></button>'; });
  h+='</div><div class="chips"><span class="lab" style="margin:0 2px 0 0">캐릭터</span>'+chChips(myCh(),'vc').replace('<div class="chips chrow">','').replace(/<\/div>$/,'')+'</div><div class="chips"><span class="lab" style="margin:0 2px 0 0">총</span>';
  for(const gid of GUN_ORDER) h+='<button class="chip'+(S.gun===gid?' on':'')+'" data-vg="'+gid+'"><img src="'+iconFor(gid,'#f6e8c8')+'">'+VG[gid].name+'</button>';
  h+='</div><div class="chips"><span class="lab" style="margin:0 2px 0 0">특성</span>';
  for(const p of PERKS) h+='<button class="chip'+(S.perk===p.id?' on':'')+'" data-vp="'+p.id+'" title="'+p.desc+'">'+p.name+'</button>';
  h+='</div><div class="chips"><span class="lab" style="margin:0 2px 0 0">맵</span>';
  for(const m of VMAPS) h+='<button class="chip mp'+(S.map===m.id?' on':'')+'" data-vm="'+m.id+'"><img src="'+mapThumb(m.id)+'">'+m.name+'</button>';
  h+='</div><div class="chips"><span class="lab" style="margin:0 2px 0 0;color:#3b2a2a;text-shadow:none">장전</span>'+rlChips().replace('<div class="chips">','').replace('</div>','')+'</div>'+
     '<div class="chips"><span class="lab" style="margin:0 2px 0 0;color:#3b2a2a;text-shadow:none">발사</span>'+fireChips().replace('<div class="chips">','').replace('</div>','')+'</div>'+
     '<div class="row" style="align-items:center"><div class="chips"><button class="chip'+(S.fmt===3?' on':'')+'" data-vf="3">3판 2선승</button><button class="chip'+(S.fmt===5?' on':'')+'" data-vf="5">5판 3선승</button></div>'+
     '<button class="big" id="vsGo" style="flex:1;margin:0;padding:8px">대결 시작!</button><button class="big sm" id="vsBack" style="flex:0 0 100px;margin:0;padding:8px">← 뒤로</button></div>'+
     '<div class="wmini" id="vsInfo"></div>';
  showOv(h,'center');
  const info=()=>{ const r=RIVALS[S.rival], p=PERKS.find(q=>q.id===S.perk); const m=mapById(S.map); $('vsInfo').textContent='나: '+chInfo(myCh())+' · 상대 「'+r.line+'」 · 특성: '+p.name+' ('+p.desc+') · 맵: '+m.name+' — '+m.desc+' · '+rlLabel()+' · '+fireLabel(); }; info();
  ov.querySelectorAll('[data-rv]').forEach(el=>el.onclick=()=>{ const i=+el.dataset.rv; if(i>=sv.unlock){ sfx.jam(); return; } S.rival=i; sfx.click(); showVsSelect(); });
  ov.querySelectorAll('[data-vc]').forEach(el=>el.onclick=()=>{ setMyCh(el.dataset.vc); sfx.click(); showVsSelect(); });
  ov.querySelectorAll('[data-vg]').forEach(el=>el.onclick=()=>{ S.gun=el.dataset.vg; sfx.click(); showVsSelect(); });
  ov.querySelectorAll('[data-vp]').forEach(el=>el.onclick=()=>{ S.perk=el.dataset.vp; sfx.click(); showVsSelect(); });
  ov.querySelectorAll('[data-vm]').forEach(el=>el.onclick=()=>{ S.map=el.dataset.vm; sfx.click(); showVsSelect(); });
  ov.querySelectorAll('[data-vf]').forEach(el=>el.onclick=()=>{ S.fmt=+el.dataset.vf; sfx.click(); showVsSelect(); });
  bindCtl(showVsSelect);
  $('vsGo').onclick=()=>{ audioInit(); sfx.round(); Object.assign(sv,{rival:S.rival,fmt:S.fmt,gun:S.gun,perk:S.perk,map:S.map}); persist(); vsStart(S.rival,S.fmt,S.gun,S.perk,S.map); };
  $('vsBack').onclick=()=>{ sfx.click(); showModes(); };
}

/* ---- 전투원 ---- */
function mkFighter(id,gunId,perk,pal,rv){
  const g=VG[gunId], hp=Math.round(120*(perk==='hide'?1.2:1)*(rv&&rv.hpM||1));
  const f={id,x:0,y:0,r:12,hp,hpMax:hp,gun:g,gunId,mag:g.mag,reload:0,reloadMax:0,rlBase:0,rlTried:false,perf:false,fireT:0.3,dryT:0,aim:id===0?0:Math.PI,face:id===0?1:-1,roll:0,rollMax:0.28,rdx:1,rdy:0,rollCd:0,rollCdMax:1.6,
    dynCd:4,dynMax:perk==='bomb'?5.6:8,dmgMul:(rv&&rv.dmgM)||1,dynMul:perk==='bomb'?1.2:1,inv:0,hurt:0,dx:0,dy:0,recoil:0,blink:1,step:0,alt:1,spd:150*(perk==='fast'?1.12:1)*(rv?rv.spdM:1),relMul:perk==='quick'?0.75:1,kx:0,ky:0,pal,hid:0,rev:0,baseGun:g,baseId:gunId,sp:null,stun:0,punchCd:0,punchW:0,punchT:0,punchAng:0};
  if(rv) f.ai={t:0,hist:[],thT:-1,mode:'engage',coverT:0,strDir:Math.random()<0.5?-1:1,strT:rand(0.5,1.2),noLos:0,wind:0,burst:0,burstT:0,cool:rand(0.4,0.9),aimT:Math.PI,dynT:rand(1,2),last:null,lostT:0,supp:1,vis:[],sTimer:0,punchT:0,meleeT:0,melee:false,crateT:0,lootR:300};
  return f;
}
function vsStart(ri,fmt,gun,perk,mapId){
  const rv=RIVALS[ri]; hideOv(); paused=false; ctReset(); $('pauseB').textContent='II'; mapId=mapId||(save.vs.sel&&save.vs.sel.map)||'arena';
  SC='vs'; $('mini').style.display='flex'; if(typeof hudDom==='function') hudDom(); CAM.x=CAM.y=0;
  B={vs:true,t:0,parts:[],texts:[],lights:[],muzzles:[],shake:0,flash:0,whiteT:0,hitStop:0,hsCool:0,reg:REGIONS[rv.ri],dyn:[],bullets:[],eb:[],enemies:[],coins:[],warns:[],haz:[],lobs:[],fires:[],pickups:[],chain:[],hero:null};
  VS={rv,ri,fmt,need:fmt===5?3:2,round:1,score:[0,0],phase:'intro',pt:0,t:0,limit:mapById(mapId).limit,bullets:B.bullets,dyn:B.dyn,fires:[],lost:0,res:null,gunId:gun,perk,msg:'',kos:0,mapId,chain:[],eLast:null,tmo:0};
  VS.p=chApply(mkFighter(0,gun,perk,undefined,null),myCh()); VS.p.look=gLook(); /* v17: 장비는 모습만 (능력 · 등급 · 강화 · 레벨 영향 없음) */ VS.a=mkFighter(1,rv.gun,['none','fast','hide','quick','bomb'][ri%5===0?0:(ri===2?1:ri===3?3:0)],rv.pal,rv);
  VS.a.ch=rv.ch||'hero'; vsGenMap(mapId); vsBuildBg(); vsBeginRound(); setMusic('desert'); sfx.round();
}
function vsBeginRound(){
  const p=VS.p, a=VS.a; if(VS.net) netGenRound(); else vsGenMap(VS.mapId);
  for(const f of[p,a]){ f.sp=null; f.gun=f.baseGun; f.gunId=f.baseId; f.stun=0; f.punchCd=0.6; f.punchW=0; f.punchT=0; f.hp=f.hpMax; f.mag=f.gun.mag; f.reload=0; f.rlTried=false; f.perf=false; f.fireT=0.6; f.roll=0; f.rollCd=0; f.dynCd=4; f.inv=0; f.hurt=0; f.kx=f.ky=0; f.dx=f.dy=0; f.recoil=0; f.rev=0; f.nav=null; f.campT=0; f.campB=null; }
  p.x=AR.sp.p.x; p.y=AR.sp.p.y; p.aim=Math.atan2(AR.sp.a.y-p.y,AR.sp.a.x-p.x); p.face=1; a.x=AR.sp.a.x; a.y=AR.sp.a.y; a.aim=Math.atan2(p.y-a.y,p.x-a.x); a.face=-1;
  const ai=a.ai; ai.hist=[]; ai.wind=0; ai.burst=0; ai.cool=rand(0.5,1); ai.thT=-1; ai.t=0; ai.last={x:p.x,y:p.y}; ai.lostT=0; ai.supp=1; ai.vis=[]; ai.sTimer=0; ai.bombTg=null; ai.punchT=0; ai.meleeT=0; ai.melee=false; ai.crateT=0; ai.lootR=120+330*(VS.rv.loot||0.5)*rand(0.8,1.1); if(window.__noAILoot) ai.lootR=0;
  VS.bullets.length=0; VS.dyn.length=0; VS.fires.length=0; VS.chain.length=0; B.parts.length=0; B.texts.length=0; ctReset();
  VS.msg=''; VS.phase='intro'; VS.pt=0; VS.t=0; VS.res=null; VS.fought=false; VS.hitsP=0; VS.eLast={x:a.x,y:a.y}; for(const f of[p,a]){ f.slowT=0; f.spin=0; f.spinPh=0; } ufoPlan(); vsCamUpdate(0,true); if(VS.net) netRoundSent();
}
function vsQuit(){ CAM.x=CAM.y=0; paused=false; hideOv(); ctReset(); VS=null; B=null; $('mini').style.display='none'; showVsSelect(); }

/* ---- 행동 ---- */
function vsMove(f,nx,ny){
  const o=f.id===0?VS.a:VS.p; const dn=Math.hypot(nx-o.x,ny-o.y); if(dn<24&&dn<Math.hypot(f.x-o.x,f.y-o.y)) return false;
  return tryMove(f,nx,ny);
}
function vsFire0(f,ang){
  const g=f.gun; f.mag--; f.fireT=1/g.rate; f.recoil=1; const oy=f.y-6; let ox=0,oyy=0;
  if(f.gunId==='dual'){ f.alt=-f.alt; ox=Math.cos(ang+1.57)*6*f.alt; oyy=Math.sin(ang+1.57)*6*f.alt; }
  const mx=f.x+Math.cos(ang)*26+ox, my=oy+Math.sin(ang)*26+oyy; const pm=f.perf?1.2:1; if(f.mag<=0) f.perf=false;
  for(let i=0;i<g.pellets;i++){ const a=ang+(g.pellets>1?(i-(g.pellets-1)/2)*(g.spread/(g.pellets-1)*2)+rand(-0.04,0.04):rand(-g.spread,g.spread)); const crit=Math.random()<0.08;
    VS.bullets.push({own:f.id,x:mx,y:my,sx:mx,sy:my,vx:Math.cos(a)*g.spd,vy:Math.sin(a)*g.spd,d:g.dmg*pm*(crit?1.6:1)*f.dmgMul,crit,life:g.range/g.spd,r:crit?6:(g.aoe?7:4.5),flare:!!g.aoe,range:g.range,fall:!!g.fall}); }
  B.muzzles.push({x:mx,y:my,a:ang,t:0.07,big:f.gunId==='shotgun'||f.gunId==='flare'}); addLight(mx,my,90,0.08); sparks(mx,my,f.gunId==='shotgun'?6:3,'#fff3a0',ang,0.5,260);
  addP({k:'spark',x:f.x-Math.cos(ang)*4,y:oy-4,vx:-Math.cos(ang)*40+rand(-30,30),vy:rand(-90,-40),life:0.3,max:0.3,c:'#ffd23f',s:2.6,rot:0,vr:0,g:380});
  f.rev=Math.max(f.rev,1.0); sfx.shot(f.gunId); meDo(f.id,'shake',f.gunId==='shotgun'?3.5:f.gunId==='rifle'?3:1.6);
}
function vsReload(f,auto){
  if(f.reload>0){ if(rlMode(f)==='auto'||f.rlAuto) return; if(f.rlTried) return; const el=f.reloadMax-f.reload; if(el<0.12) return; f.rlTried=true;
    if(el>=rlA(f)*f.rlBase&&el<=rlB(f)*f.rlBase){ f.reload=0; f.mag=fullMag(f); f.perf=true; chPerfect(f); meDo(f.id,'sfx.perfect'); text(f.x,f.y-46,'PERFECT!','#ffe34c',f.id===0?17:13,0.9); burst(f.x,f.y-10,8,['#ffe34c','#fff'],150,6); }
    else { f.reload+=0.4; f.reloadMax+=0.4; meDo(f.id,'sfx.jam'); text(f.x,f.y-46,'걸렸다!','#ffb0a0',14,0.7); } return; }
  if(f.mag>=fullMag(f)) return; f.rlAuto=!!auto||rlMode(f)==='auto'; f.reload=f.reloadMax=f.rlBase=f.gun.reload*f.relMul; f.rlTried=false; meDo(f.id,'sfx.reload');
}
function vsRoll(f,dx,dy){
  if(f.rollCd>0||f.roll>0) return; if(f.lassoT>0){ if(ethr('nobind'+f.id,0.6)) exFx('nobind',f.x,f.y-46,0); return; } if(dx==null){ dx=f.dx; dy=f.dy; if(Math.hypot(dx,dy)<0.1){ dx=-Math.cos(f.aim); dy=-Math.sin(f.aim); } }
  const l=Math.hypot(dx,dy)||1; f.rdx=dx/l; f.rdy=dy/l; f.roll=f.rollMax; f.inv=Math.max(f.inv,f.roll+0.1); f.rollCd=f.rollCdMax; sfx.roll(); puff(f.x,f.y+8,6,'#e8d3a8');
}
function vsDyn(f,tx,ty){
  if(f.dynCd>0){ meDo(f.id,'text',f.x,f.y-40,'폭탄 준비 중…','#fff',12,0.5); return; }
  if(tx==null){ tx=f.x+Math.cos(f.aim)*170; ty=f.y+Math.sin(f.aim)*170; }
  const d=Math.hypot(tx-f.x,ty-f.y), DR=DYN_RANGE*(f.dynR||1); if(d>DR){ tx=f.x+(tx-f.x)/d*DR; ty=f.y+(ty-f.y)/d*DR; }
  tx=clamp(tx,AR.bx0+8,AR.bx1-8); ty=clamp(ty,AR.by0,AR.by1); f.rev=Math.max(f.rev,1.0);
  VS.dyn.push({own:f.id,x0:f.x,y0:f.y-8,tx,ty,t:0,dur:0.6,fuse:0.8,x:f.x,y:f.y,z:0,big:true}); f.dynCd=f.dynMax; sfx.throw();
}
function vsDamage(o,d,fx,fy,src,crit){
  if(o.hp<=0||VS.phase!=='fight') return; o.hp-=d; o.hurt=0.3; o.rev=Math.max(o.rev,0.9); const l=Math.hypot(o.x-fx,o.y-fy)||1; o.kx+=(o.x-fx)/l*70; o.ky+=(o.y-fy)/l*70;
  vsDmgFx(o.id,o.x,o.y,o.r,d,crit); if(o.id===0) VS.hitsP++;
  if(o.hp<=0){ o.hp=0; vsKO(o,src); }
}
function vsDmgFx(id,x,y,r,d,crit){
  text(x+rand(-8,8),y-r-12,Math.round(d)+(crit?'!':''),crit?'#ffcf1f':(id===0?'#ffd09a':'#fff'),crit?20:(d>=30?17:13),0.65); burst(x,y-6,id===0?6:4,['#fff','#ffe9a8'],110,5);
  if(id===0){ sfx.hurt2(); shake(6); B.flash=0.28; } else { if(crit){ sfx.crit(); B.hitStop=Math.max(B.hitStop,0.04); } else sfx.hit(); shake(2); }
}
function vsKO(o,src){
  const w=o.id===0?VS.a:VS.p; VS.res=w.id===0?'p':'a'; VS.score[w.id]++; VS.phase='rend'; VS.pt=0; B.hitStop=0.2; shake(12); B.whiteT=0.2;
  burst(o.x,o.y-6,28,['#ffe34c','#fff','#ffb347','#bfe4ff'],300,10); puff(o.x,o.y,10,'#e8d3a8'); sfx.boom();
  setTimeout(()=>{ if(VS) (w.id===0?sfx.win:sfx.lose)(); },250);
  for(const f of VS.dyn) f.fuse=99; ctReset();
}
function vsExplode(x,y,r,dmg,own){
  vsBoomFx(x,y,r,own); vsDestroyAt(x,y,r,own);
  for(const f of[VS.p,VS.a]){ if(f.hp<=0||f.inv>0) continue; const d=Math.hypot(f.x-x,f.y-y); if(d<r+f.r){ const dd=dmg*(1-0.45*clamp(d/(r+f.r),0,1))*(f.id===own?0.5:1); vsDamage(f,dd,x,y,own,false); const l=d||1; f.kx+=(f.x-x)/l*200; f.ky+=(f.y-y)/l*200; } }
}
function vsBoomFx(x,y,r,own){
  sfx.boom(); shake(own===0?8:6); addLight(x,y,r*2.4,0.3); burst(x,y,12,['#ffe34c','#ffb347','#fff','#ffd0a0'],r*3.2,9); puff(x,y,7,'#e8d3a8'); addP({k:'blast',x,y,vx:0,vy:0,life:0.35,max:0.35,c:'#ffe9a8',s:r,rot:0,vr:0,g:0});
  debris(x,y,'crate',6,r*3); shake(2);
}
function vsTick(f,dt){
  vsPunchTick(f,dt);
  f.inv=Math.max(0,f.inv-dt); f.hurt=Math.max(0,f.hurt-dt); f.rollCd=Math.max(0,f.rollCd-dt); f.dynCd=Math.max(0,f.dynCd-dt); f.recoil=Math.max(0,f.recoil-dt*8); f.blink-=dt; if(f.blink<-3.2) f.blink=0.14; f.fireT-=dt; f.dryT-=dt; f.rev=Math.max(0,f.rev-dt);
  const bu=bushAt(f); if(bu){ if(f.campB!==bu){ f.campB=bu; f.campT=0; } f.campT=(f.campT||0)+dt; if(f.campT>3.5) f.rev=Math.max(f.rev,Math.min(1.2,(f.campT-3.5)*0.5)); } else { f.campB=null; f.campT=0; }
  if(f.reload>0){ f.reload-=dt; if(f.reload<=0){ f.reload=0; f.mag=fullMag(f); f.rlTried=false; f.rlAuto=false; meDo(f.id,'sfx.reload2'); } }
  if(f.id===0||(VS.net&&f.id===1)) tickAutoReload(f,fullMag(f),a=>vsReload(f,a),dt);
  if(f.roll>0){ f.roll-=dt; vsMove(f,f.x+f.rdx*400*slowMul(f)*dt,f.y+f.rdy*400*slowMul(f)*dt); if(Math.random()<0.8) puff(f.x-f.rdx*8,f.y+9,1,'#e8d3a8'); if(Math.random()<0.5) addP({k:'ghost',x:f.x,y:f.y,vx:0,vy:0,life:0.2,max:0.2,c:f.id===0?'#79d9a2':'#ffb36b',s:14,rot:0,vr:0,g:0}); }
  if(f.kx||f.ky){ vsMove(f,f.x+f.kx*dt,f.y+f.ky*dt); const q=Math.pow(0.004,dt); f.kx*=q; f.ky*=q; if(Math.abs(f.kx)<5&&Math.abs(f.ky)<5) f.kx=f.ky=0; }
}
function vsPlayer(p,dt){ const mv=ctMove(), ai=ctlIntent(p,true); vsDrive(p,mv.x,mv.y,ai.has,ai.ang,ai.fire,dt); }
function vsDrive(p,mx,my,has,ang0,fire,dt){
  if(p.stun>0){ p.dx=p.dy=0; return; }
  p.dx=mx; p.dy=my;
  if(p.roll<=0&&(mx||my)){ vsMove(p,p.x+mx*p.spd*slowMul(p)*dt,p.y+my*p.spd*slowMul(p)*dt); if(Math.abs(mx)>0.1) p.face=mx>0?1:-1; p.step+=dt*Math.hypot(mx,my)*14; if(Math.random()<dt*5) puff(p.x,p.y+12,1,'#e8d3a8'); }
  if(has){ p.aim=ang0; p.face=Math.cos(ang0)>=0?1:-1; }
  if(eraHold(p,fire,dt,()=>vsFire(p,p.aim))) return;
  if(fire&&p.roll<=0&&p.reload<=0){
    if(p.mag>0){ if(p.fireT<=0){ let ang=p.aim; const lv=VS.net?0:(save.assist||0); if(lv){ const a=VS.a, dx=a.x-p.x, dy=a.y-(p.y-6), d=Math.hypot(dx,dy), df=angDiff(Math.atan2(dy,dx),ang), lim=[0,0.10,0.18][lv]+Math.atan2(a.r,d); if(Math.abs(df)<lim&&d<p.gun.range*1.05) ang+=df*[0,0.5,0.8][lv]; } vsFire(p,ang); } }
    else if(p.dryT<=0){ p.dryT=0.45; meDo(p.id,'sfx.dry'); const msg=rlMode(p)==='auto'?'장전 중…':'탄 없음! 장전(R)'; if(p.id===0) text(p.x,Math.max(p.y-42,CAM.y+TOP+52),msg,'#fff',13,0.7); else meDo(p.id,'text',p.x,p.y-42,msg,'#fff',13,0.7); } }
}
/* ---- AI ---- */
function segDist(px,py,x1,y1,x2,y2){ const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1; let t=((px-x1)*dx+(py-y1)*dy)/l; t=clamp(t,0,1); return Math.hypot(px-x1-dx*t,py-y1-dy*t); }
function hasLOS(x1,y1,x2,y2){ for(const k of AR.rocks) if(segDist(k.x,k.y,x1,y1,x2,y2)<k.r-2) return false; return true; }
const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)*0.9;
function coverSpot(a,sn){
  const rv=VS.rv, ai=a.ai; const side=AR.div?Math.sign(a.y-AR.cy):0; let best=null,bd=1e9;
  const cands=[]; if(ai.useBush&&AR.bushes.length){ for(const b of AR.bushes) cands.push({x:b.x,y:b.y}); }
  else for(const k of AR.rocks){ const ang=Math.atan2(k.y-sn.y,k.x-sn.x), d=k.r+a.r+12; cands.push({x:k.x+Math.cos(ang)*d,y:k.y+Math.sin(ang)*d}); }
  for(const c of cands){ if(c.x<AR.bx0+16||c.x>AR.bx1-16||c.y<AR.by0+14||c.y>AR.by1-4) continue; if(side&&Math.sign(c.y-AR.cy)!==side) continue; const dd=Math.hypot(c.x-a.x,c.y-a.y); if(dd>380) continue; if(ai.useBush&&Math.hypot(c.x-sn.x,c.y-sn.y)<90) continue; if(dd<bd){ bd=dd; best=c; } }
  return best;
}
function aiAimAt(a,sn,rv){
  const dist=Math.hypot(sn.x-a.x,sn.y-a.y), tt=dist/a.gun.spd; const lx=sn.x+sn.vx*tt*rv.lead, ly=sn.y+sn.vy*tt*rv.lead;
  return Math.atan2(ly-(a.y-6),lx-a.x)+gauss()*rv.err;
}
function vsAI(a,p,dt){
  const ai=a.ai, rv=VS.rv; ai.t+=dt;
  if(a.stun>0){ a.dx=a.dy=0; ai.wind=0; ai.burst=0; return; }
  const po=Math.hypot(p.x-a.x,p.y-a.y);
  // 0) 시야: 덤불 속의 상대는 안 보임 (쏘거나, 맞거나, 아주 가까우면 드러남)
  const seen=vsSeen(p,a);
  if(seen){ if(ai.lostT>0) ai.hist=[]; ai.lostT=0; ai.last={x:p.x,y:p.y}; ai.supp=rv.aggr>0.8?2:1; ai.vis.length=0;
    ai.hist.push({t:ai.t,x:p.x,y:p.y,vx:p.roll>0?p.rdx*400:p.dx*p.spd,vy:p.roll>0?p.rdy*400:p.dy*p.spd}); } else ai.lostT+=dt;
  while(ai.hist.length>2&&ai.hist[1].t<=ai.t-rv.react) ai.hist.shift();
  if(!seen&&Math.hypot(ai.last.x-a.x,ai.last.y-a.y)<64){ ai.sTimer+=dt; if(ai.sTimer>0.45){ ai.sTimer=0; ai.vis.push({x:ai.last.x,y:ai.last.y}); let bb=null,bd=1e9;
      for(const b of AR.bushes){ if(ai.vis.some(v=>Math.hypot(v.x-b.x,v.y-b.y)<20)) continue; if(AR.div&&Math.sign(b.y-AR.cy)!==Math.sign(a.y-AR.cy)) continue; const d=Math.hypot(b.x-a.x,b.y-a.y); if(d<bd){ bd=d; bb=b; } }
      if(bb) ai.last={x:bb.x,y:bb.y}; else { ai.vis.length=0; let rx=rand(AR.bx0+40,AR.bx1-40), ry=rand(AR.by0+40,AR.by1-40); if(AR.div) ry=a.y<AR.cy?rand(AR.by0+40,AR.div.y0-30):rand(AR.div.y1+30,AR.by1-40); ai.last={x:rx,y:ry}; } } }
  const sn=seen&&ai.hist.length?ai.hist[0]:{t:ai.t,x:ai.last.x,y:ai.last.y,vx:0,vy:0};
  const dx=sn.x-a.x, dy=sn.y-a.y, dist=Math.hypot(dx,dy)||1, los=hasLOS(a.x,a.y,sn.x,sn.y);
  let mx=0,my=0,spdMul=1;
  ai.meleeT-=dt; if(ai.meleeT<=0){ ai.meleeT=rand(0.7,1.3); ai.melee=!AR.div&&!!(seen&&p.sp&&Math.random()<rv.stealP*(1+0.25*spRank(p))); }
  if(p.punchW>0&&po<p.r+a.r+PUNCH.reach+24&&a.rollCd<=0&&a.roll<=0&&Math.random()<rv.rollP*dt*20){ const l=po||1; vsRoll(a,(a.x-p.x)/l,(a.y-p.y)/l); }
  // 1) 날아오는 총알 피하기
  let th=null; for(const b of VS.bullets){ if(b.own!==0) continue; const rx=a.x-b.x, ry=(a.y-2)-b.y, vv=b.vx*b.vx+b.vy*b.vy, tc=(rx*b.vx+ry*b.vy)/vv; if(tc<0||tc>0.5) continue;
    const cx=b.x+b.vx*tc-a.x, cy=b.y+b.vy*tc-(a.y-2), cd=Math.hypot(cx,cy); if(cd<a.r+10&&(!th||tc<th.t)){ const sp=Math.sqrt(vv), nx=-b.vy/sp, ny=b.vx/sp, side=((rx*nx+ry*ny)>=0)?1:-1; th={t:tc,nx:nx*side,ny:ny*side}; } }
  if(th){ if(ai.thT<0) ai.thT=ai.t; } else ai.thT=-1;
  if(th&&ai.t-ai.thT>=rv.react*0.5){ if(a.rollCd<=0&&th.t<0.26&&Math.random()<rv.rollP*dt*16) vsRoll(a,th.nx,th.ny); else { mx+=th.nx*2.4; my+=th.ny*2.4; spdMul=1.1; } }
  // 2) 폭탄 피하기
  for(const d of VS.dyn){ if(d.own!==0) continue; if(d.seen==null) d.seen=ai.t; const dd=Math.hypot(a.x-d.tx,a.y-d.ty);
    if(dd<66+34&&ai.t-d.seen>=rv.react*0.6){ const l=dd||1; mx+=(a.x-d.tx)/l*3; my+=(a.y-d.ty)/l*3; spdMul=1.15; if(a.rollCd<=0&&d.fuse-d.t<0.4&&dd<82&&Math.random()<rv.rollP*dt*10) vsRoll(a,(a.x-d.tx)/l,(a.y-d.ty)/l); } }
  // 3) 장전 / 엄폐
  const needR=a.mag<=0||(a.mag<=Math.max(1,a.gun.mag*0.34)&&!los);
  const prevMode=ai.mode;
  if(a.reload>0){ ai.mode='reload'; const el=a.reloadMax-a.reload; if(!a.rlTried&&el>=rlA(a)*a.rlBase&&el<=rlB(a)*a.rlBase&&Math.random()<rv.perfect*dt*9) vsReload(a); }
  else if(needR){ if(!los||dist>300||ai.coverT>2.2||!seen){ vsReload(a); ai.coverT=0; } else { ai.mode='cover'; ai.coverT+=dt; } }
  else { ai.mode='engage'; ai.coverT=0; }
  if(ai.mode!==prevMode&&(ai.mode==='cover'||ai.mode==='reload')) ai.useBush=Math.random()<(rv.ambush||0);
  // 4) 이동 (장애물은 길찾기로 돌아가요)
  let tg=null; if(ai.mode==='cover'||(ai.mode==='reload'&&(los||ai.useBush))) tg=coverSpot(a,sn);
  const lt=(ai.mode==='engage'&&!ai.melee)?aiLootTarget(a,seen,dist):null;
  const ct=aiCrateTarget2(a,lt,seen,dist,th);
  if(tg){ const dl=Math.hypot(tg.x-a.x,tg.y-a.y); if(dl>8){ const nd=navDir(a,tg.x,tg.y); mx+=nd.x*1.6; my+=nd.y*1.6; } }
  else if(lt){ const nd=navDir(a,lt.x,lt.y), sg=Math.sin(ai.t*2.3)>0?1:-1; mx+=nd.x*2.0-nd.y*sg*0.6; my+=nd.y*2.0+nd.x*sg*0.6; spdMul=Math.max(spdMul,1.05); }
  else if(ct){ const sg=Math.sin(ai.t*2.1)>0?1:-1; if(Math.hypot(ct.x-a.x,ct.y-a.y)>125||!crateLOS(a,ct)){ const nd=navDir(a,ct.x,ct.y); mx+=nd.x*1.6-nd.y*sg*0.35; my+=nd.y*1.6+nd.x*sg*0.35; } else { const l=Math.hypot(ct.x-a.x,ct.y-a.y)||1; mx+=-(ct.y-a.y)/l*sg*0.8; my+=(ct.x-a.x)/l*sg*0.8; } }
  else { ai.strT-=dt; if(ai.strT<=0){ ai.strDir=Math.random()<0.5?-1:1; ai.strT=rand(0.7,1.7); }
    const D0=a.gun.pref*(1.15-0.35*rv.aggr); let rad=clamp((dist-D0)/70,-1,1)*(rv.aggr+0.3); if(!seen) rad=Math.max(rad,0.75);
    if(ai.melee&&seen) rad=dist>46?1.2:0;
    let fx=dx/dist, fy=dy/dist;
    if(rad>0.05||!los||!seen){ const nd=navDir(a,sn.x,sn.y); if(nd.d>0){ fx=nd.x; fy=nd.y; } }
    const far=dist>D0+170, sa=(far||!seen)?0.2:0.9, px=-fy, py=fx;
    mx+=px*ai.strDir*sa+(rad<0?dx/dist*rad:fx*rad); my+=py*ai.strDir*sa+(rad<0?dy/dist*rad:fy*rad);
    if(!los&&ai.mode==='engage'){ ai.noLos+=dt; if(ai.noLos>1.0){ mx+=fx*0.9; my+=fy*0.9; } } else ai.noLos=0; }
  // 경계를 못 넘으니, 상대가 오래 안 보이면 가장자리로 가서 반대편 덤불에 폭탄을 노려요
  if(AR.div&&!seen&&ai.lostT>1.8){
    const other=AR.bushes.filter(b=>Math.sign(b.y-AR.cy)!==Math.sign(a.y-AR.cy));
    if(!ai.bombTg||Math.sign(ai.bombTg.y-AR.cy)===Math.sign(a.y-AR.cy)) ai.bombTg=other.length?other[Math.floor(Math.random()*other.length)]:null;
    const tg=ai.bombTg||sn, rimY=a.y<AR.cy?AR.div.y0-28:AR.div.y1+28;
    const nd=navDir(a,tg.x,rimY); if(nd.d>12){ mx+=nd.x*1.35; my+=nd.y*1.35; }
  } else if(seen) ai.bombTg=null;
  const ml=Math.hypot(mx,my);
  if(ml>0.05&&a.roll<=0){ const f=Math.min(1,ml), k=a.spd*slowMul(a)*spdMul*f*dt*(ai.wind>0?0.55:1); if(!vsMove(a,a.x+mx/ml*k,a.y+my/ml*k)){ ai.strDir*=-1; ai.strT=rand(0.3,0.8); } a.dx=mx/ml*f; a.dy=my/ml*f; a.step+=dt*14*f; if(Math.abs(mx)>0.1) a.face=mx>0?1:-1; } else { a.dx=0; a.dy=0; }
  // 5) 사격 (텔레그래프 → 발사). 안 보이는 상대는 마지막으로 본 자리만 쏴요
  ai.cool-=dt; const g=a.gun;
  if(a.mag>0&&a.reload<=0&&a.roll<=0&&los&&dist<g.range*0.95&&(seen||ai.supp>0||ai.wind>0||ai.burst>0)){
    if(ai.wind>0){ ai.wind-=dt; if(ai.wind>0.1) ai.aimT=aiAimAt(a,sn,rv); a.aim=ai.aimT; if(ai.wind<=0){ ai.burst=g.burst; ai.burstT=0; } }
    else if(ai.burst>0){ ai.burstT-=dt; if(ai.burstT<=0&&a.fireT<=0&&a.mag>0){ a.aim=aiAimAt(a,sn,rv)*0.5+ai.aimT*0.5; vsFire(a,a.aim); ai.burst--; ai.burstT=0.02; if(ai.burst<=0) ai.cool=rand(0.25,0.7)*(1.4-0.5*rv.aggr); } if(a.mag<=0) ai.burst=0; }
    else if(a.fireT<=0&&ai.cool<=0){ ai.wind=rv.tel*rand(0.85,1.2); ai.aimT=aiAimAt(a,sn,rv); if(!seen) ai.supp--; }
  } else { if(ai.wind>0&&!los) ai.wind=0; if(ai.wind<=0&&ai.burst>0&&!los) ai.burst=0; if(!(ai.wind>0)) a.aim+=angDiff(Math.atan2(dy,dx),a.aim)*Math.min(1,dt*8); }
  // 6) 폭탄 투척 (덤불에 숨은 상대, 또는 경계 너머 덤불을 노려요)
  const hunt=AR.div&&!seen&&ai.lostT>2.0, dtg=hunt&&ai.bombTg?ai.bombTg:sn;
  const d2=Math.hypot(dtg.x-a.x,dtg.y-a.y);
  if(a.dynCd<=0&&d2>70&&d2<DYN_RANGE+10&&a.reload<=0&&(seen||ai.lostT>0.3||hunt)){ ai.dynT-=dt; if(ai.dynT<=0){ ai.dynT=rand(0.55,1.4); const still=Math.hypot(sn.vx,sn.vy)<40;
      const chance=hunt?Math.max(0.6,rv.dynP):rv.dynP*(seen?1:0.7);
      if((hunt||!los||still||Math.random()<0.2)&&Math.random()<chance){ vsDyn(a,dtg.x+(sn.vx||0)*0.5*rv.lead+rand(-14,14),dtg.y+(sn.vy||0)*0.5*rv.lead+rand(-14,14)); if(hunt) ai.bombTg=null; } } }
  // 7) 전리품 상자 쏘기
  if(ct&&!ct.pseudo&&a.reload<=0&&a.mag>0&&a.fireT<=0&&a.roll<=0&&ai.wind<=0){ const cd=Math.hypot(ct.x-a.x,ct.y-a.y); if(cd<165&&crateLOS(a,ct)){ ai.crateT-=dt; if(ai.crateT<=0){ ai.crateT=rand(0.25,0.5); a.aim=Math.atan2(ct.y-(a.y-6),ct.x-a.x); vsFire(a,a.aim); } } }
  // 8) 주먹 (특히 상대가 좋은 총을 들고 있을 때)
  if(a.punchCd<=0&&a.roll<=0&&p.roll<=0&&po<a.r+p.r+PUNCH.reach+4&&(seen||po<46)){ ai.punchT-=dt; if(ai.punchT<=0){ ai.punchT=rand(0.08,0.22); if(Math.random()<(p.sp?0.9:rv.punchP*0.6)) vsPunch(a); } }
}
function aiLootTarget(a,seen,dist){ const ai=a.ai, L=AR.drops; if(!L||!L.length) return null; const side=AR.div?Math.sign(a.y-AR.cy):0; let best=null,bd=1e9;
  for(const d of L){ if(!wantSp(a,d)) continue; if(d.nop===a.id&&d.nopT>0) continue; if(side&&Math.sign(d.y-AR.cy)!==side) continue; const dd=Math.hypot(d.x-a.x,d.y-a.y); if(dd<bd){ bd=dd; best=d; } }
  if(!best||bd>(RAR[SPG[best.id].rar].rk>=4&&ai.lootR>0?1500:ai.lootR)) return null; if(seen&&dist<200&&bd>80) return null; return best; }
function aiCrateTarget(a){ const ai=a.ai, side=AR.div?Math.sign(a.y-AR.cy):0; let best=null,bd=1e9; for(const k of AR.rocks){ if(!k.loot) continue; if(side&&Math.sign(k.y-AR.cy)!==side) continue; const dd=Math.hypot(k.x-a.x,k.y-a.y); if(dd<bd){ bd=dd; best=k; } } return best&&bd<ai.lootR*0.9?best:null; }
function crateLOS(a,k){ const dx=k.x-a.x, dy=k.y-a.y, l=Math.hypot(dx,dy)||1, ex=k.x-dx/l*(k.r+3), ey=k.y-dy/l*(k.r+3); for(const o of AR.rocks) if(o!==k&&segDist(o.x,o.y,a.x,a.y,ex,ey)<o.r-2) return false; return true; }
/* ---- 메인 업데이트 ---- */
function stepVS(dt){
  if(SC!=='vs'||!VS) return;
  if(VS.net){ if(NET.role==='guest'){ netGuestStep(dt); return; } if(NET.hold) return; }
  B.shake=Math.max(0,B.shake-dt*28); B.flash=Math.max(0,B.flash-dt*2); B.whiteT=Math.max(0,B.whiteT-dt); B.hsCool-=dt;
  if(B.hitStop>0){ B.hitStop-=dt; return; }
  B.t+=dt; VS.pt+=dt;
  for(let i=B.muzzles.length-1;i>=0;i--){ B.muzzles[i].t-=dt; if(B.muzzles[i].t<=0) B.muzzles.splice(i,1); }
  for(let i=B.lights.length-1;i>=0;i--){ B.lights[i].life-=dt; if(B.lights[i].life<=0) B.lights.splice(i,1); }
  stepParts(dt); const p=VS.p, a=VS.a;
  for(const k of AR.rocks) if(k.hit>0) k.hit-=dt;
  for(let i=VS.chain.length-1;i>=0;i--){ const c=VS.chain[i]; c.t-=dt; if(c.t<=0){ VS.chain.splice(i,1); if(VS.phase==='fight'||VS.phase==='rend') vsExplode(c.x,c.y,56,26,c.own); } }
  if(vsSeen(a,p)) VS.eLast={x:a.x,y:a.y};
  if(VS.phase==='intro'){ for(const f of[p,a]){ f.blink-=dt; if(f.blink<-3.2) f.blink=0.14; f.recoil=Math.max(0,f.recoil-dt*8); }
    const k=Math.floor(VS.pt/0.55); if(VS.pt>=1.7){ VS.phase='fight'; VS.t=0; sfx.go(); } else if(k!==VS.lastK){ VS.lastK=k; if(k<3) sfx.warn(); }
    vsCamUpdate(dt); return; }
  if(VS.phase==='rend'){ for(const f of[p,a]){ vsTick(f,dt); } stepVsProj(dt); stepAlien(dt); vsCamUpdate(dt); if(VS.pt>=2.8) vsAfterRound(); return; }
  if(VS.phase!=='fight') return;
  VS.t+=dt; vsTick(p,dt); vsTick(a,dt);
  if(VS.net) netHostCtl(p,a,dt); else { vsPlayer(p,dt); vsAI(a,p,dt); } stepDrops(dt,[p,a]);
  stepVsProj(dt); stepAlien(dt); stepUfo(dt); vsCamUpdate(dt);
  if(VS.phase==='fight'&&VS.t>=VS.limit){ const hp=p.hp/p.hpMax, ha=a.hp/a.hpMax; const w=hp>ha?p:(ha>hp?a:(Math.random()<0.5?p:a)); VS.res=w.id===0?'p':'a'; VS.score[w.id]++; VS.phase='rend'; VS.pt=0; VS.msg='시간 종료'; VS.tmo++; sfx.warn(); ctReset(); }
}
function stepVsProj(dt){
  for(let i=VS.bullets.length-1;i>=0;i--){ const b=VS.bullets[i]; b.x+=b.vx*dt; b.y+=b.vy*dt; b.life-=dt; let rm=b.life<=0||b.x<AR.bx0-8||b.x>AR.bx1+8||b.y<AR.by0-12||b.y>AR.wh;
    if(!rm) for(const k of AR.rocks){ if(Math.hypot(b.x-k.x,b.y-k.y)<k.r){ rm=true; puff(b.x,b.y,2,'#d9c6a0'); wImpact(b,b.x,b.y); if(b.flare) vsExplode(b.x,b.y,42,24,b.own); else vsHitObj(k,b.d,b.own); break; } }
    if(!rm&&VS.phase==='fight'){ const o=b.own===0?VS.a:VS.p; if(o.inv<=0&&o.hp>0&&(VS.net&&b.own===1?netRwD(o,b):Math.hypot(o.x-b.x,(o.y-2)-b.y))<o.r+b.r+(VS.net?4:(b.own===0?hitPad():3))){ const tr=Math.hypot(b.x-b.sx,b.y-b.sy); const d=b.d*(b.fall?(1-0.6*clamp(tr/b.range,0,1)):1); vsDamage(o,d,b.x-b.vx*0.01,b.y-b.vy*0.01,b.own,b.crit); wImpact(b,b.x,b.y); if(b.flare) vsExplode(b.x,b.y,42,24,b.own); rm=true; } }
    if(rm) VS.bullets.splice(i,1); }
  for(let i=VS.dyn.length-1;i>=0;i--){ const d=VS.dyn[i]; d.t+=dt; const q=Math.min(1,d.t/d.dur); d.x=d.x0+(d.tx-d.x0)*q; d.y=d.y0+(d.ty-d.y0)*q; d.z=Math.sin(q*Math.PI)*50;
    if(d.t>=d.fuse){ VS.dyn.splice(i,1); if(VS.phase==='fight') vsExplode(d.tx,d.ty,66,45*(d.own===0?VS.p.dynMul:VS.a.dynMul),d.own); } else if(Math.random()<dt*16) addP({k:'dot',x:d.x,y:d.y-d.z-8,vx:rand(-10,10),vy:-20,life:0.25,max:0.25,c:'#ffd23f',s:3,rot:0,vr:0,g:0}); }
}
function vsAfterRound(){
  const [sp,sa]=VS.score;
  if(sp>=VS.need||sa>=VS.need){ vsMatchEnd(sp>=VS.need); return; }
  if(VS.res) VS.round++; vsBeginRound(); sfx.round();
}
function vsMatchEnd(win){
  if(VS.net){ netMatchEnd(); return; }
  const rv=VS.rv, sv=save.vs; VS.phase='mend'; ctReset(); $('mini').style.display='none'; sv.played++;
  const first=win&&!sv.wins[rv.id]; let reward=win?rv.reward*(first?2:1):10; const flawless=win&&VS.score[1]===0; if(flawless) reward=Math.round(reward*1.5);
  let unlockMsg=''; if(win){ sv.wins[rv.id]=(sv.wins[rv.id]||0)+1; if(rv.id+1>=sv.unlock&&rv.id<3){ sv.unlock=rv.id+2; unlockMsg='새 라이벌 해금: '+RIVALS[rv.id+1].name+'!'; } sv.best[rv.id]=Math.min(sv.best[rv.id]||999,Math.round(VS.t)); }
  save.bank+=reward; persist(); SC='vsres'; paused=false;
  setTimeout(()=>{ if(win) sfx.win(); else sfx.lose(); },50);
  showOv('<div class="card paper" style="max-width:460px"><div class="logo" style="font-size:34px">'+(win?'<b>VICTORY!</b>':'DEFEAT')+'</div><h2 style="margin:6px 0 2px">'+(win?rv.name+'를 꺾었다!':rv.name+'에게 졌어요…')+'</h2>'+
    '<p style="font-size:20px;font-weight:900;margin:2px 0">'+VS.score[0]+' : '+VS.score[1]+' <span class="mini">('+VS.fmt+'판 '+VS.need+'선승)</span></p>'+
    '<p class="stat"><b>상금 +$'+reward+'</b>'+(first?' <span class="mini">(첫 승리 2배!)</span>':'')+(flawless?' <span class="mini">(무패 보너스 ×1.5)</span>':'')+' <span class="mini">· 금고 $'+Math.floor(save.bank)+'</span></p>'+
    (unlockMsg?'<p style="color:#2f9e5e;font-weight:900;margin:2px 0">'+unlockMsg+'</p>':'')+
    '<div class="row" style="margin-top:4px"><button class="big sm" id="vsAgain" style="flex:1.3;margin:0;background:#8fe3a8">다시 대결</button><button class="big sm" id="vsSel" style="flex:1;margin:0">상대 선택</button><button class="big sm" id="vsTit" style="flex:1;margin:0">처음으로</button></div></div>','center');
  $('vsAgain').onclick=()=>{ sfx.round(); const s=sv.sel||vsDefaults(); vsStart(rv.id,VS?VS.fmt:s.fmt,VS?VS.gunId:s.gun,VS?VS.perk:s.perk,VS?VS.mapId:s.map); };
  $('vsSel').onclick=()=>{ sfx.click(); VS=null; B=null; showVsSelect(); };
  $('vsTit').onclick=()=>{ sfx.click(); VS=null; B=null; showModes(); };
}

/* =================== 대결 그리기 =================== */
function drawFighterTag(f,name,col){
  const w=34; bar(f.x-w/2,f.y-52,w,5,f.hp/f.hpMax,f.id===0?'#8fe3a8':'#ff9a7a'); T(name,f.x,f.y-62,10.5,col||'#fff','center',3.2);
}
function vsPlate(x,y,w,f,name,flip,wins){
  uiWood(x,y,w,52); const bx=x+8, bw=w-16;
  T(name,flip?x+w-10:x+10,y+12,12,'#fff4c8',flip?'right':'left',3); for(let i=0;i<VS.need;i++){ const sx=flip?x+10+i*13:x+w-10-i*13; starPath(sx,y+11,5,0); ctx.fillStyle=i<wins?'#ffcf1f':'rgba(120,90,50,.28)'; ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle=INK; ctx.stroke(); }
  const hp=f.hp/f.hpMax; rr(bx-2,y+19,bw+4,12,6); ctx.fillStyle=INK; ctx.fill(); rr(bx,y+21,bw,8,4); ctx.fillStyle='#fff'; ctx.fill();
  if(hp>0){ const fw=Math.max(8,bw*hp); const gx=flip?bx+bw-fw:bx; rr(gx,y+21,fw,8,4); const gg=ctx.createLinearGradient(0,y+21,0,y+29); gg.addColorStop(0,hp>0.5?'#b6f0a0':(hp>0.25?'#ffe27a':'#ffb09a')); gg.addColorStop(1,hp>0.5?'#5fc86a':(hp>0.25?'#ffb02a':'#ff6a4a')); ctx.fillStyle=gg; ctx.fill(); }
  const mg=Math.min(f.gun.mag,12); for(let i=0;i<mg;i++){ const px=flip?x+w-12-i*9:x+12+i*9, py=y+41; rr(px-2.5,py-6,5,11,2.5); ctx.fillStyle=i<f.mag?(f.sp?RAR[SPG[f.sp.id].rar].c:'#ffcf4a'):'rgba(255,240,210,.45)'; ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle=INK; ctx.stroke(); }
  const tx=flip?x+10:x+w-10; T(f.reload>0?'장전…':f.mag+'/'+(f.sp?f.sp.ammo:f.gun.mag),tx,y+41,f.reload>0?11:14,f.mag<=0&&f.reload<=0?'#ffd27a':'#fff4c8',flip?'left':'right',3);
}
function drawVS(t){
  ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);
  const p=VS.p, a=VS.a;
  const S0=scale*dpr, small=AR.ww<=W+1&&AR.wh<=H+1;
  if(farC){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(farC,(-30-CAM.x+(small?(W/2-p.x)*0.05:0))*S0,-CAM.y*S0,(AR.ww+60)*S0,60*S0); ctx.restore(); }
  if(bgA){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(bgA,-CAM.x*S0,-CAM.y*S0,AR.ww*S0,AR.wh*S0); ctx.restore(); }
  ctx.save(); if(B.shake>0) ctx.translate(rand(-1,1)*B.shake*0.5,rand(-1,1)*B.shake*0.5); ctx.translate(-CAM.x,-CAM.y);
  drawRiverShimmer(); drawDrops(); drawUfoGround(); const aSeen=vsSeen(a,p), pBush=bushAt(p), aBush=bushAt(a);
  // 폭탄 착탄 표시 (적 폭탄은 경고!)
  for(const d of VS.dyn){ if(d.t>0.05){ const e=d.own===1; ctx.save(); ctx.beginPath(); ctx.ellipse(d.tx,d.ty,66,66*0.78,0,0,6.28); ctx.fillStyle=e?'rgba(255,90,40,.2)':'rgba(255,200,80,.16)'; ctx.fill(); ctx.setLineDash([7,6]); ctx.lineDashOffset=-B.t*20; ctx.lineWidth=3; ctx.strokeStyle=e?'rgba(255,80,30,.95)':'rgba(255,170,60,.8)'; ctx.stroke(); ctx.restore(); } }
  // AI 조준 예고선
  if(a.ai.wind>0&&VS.phase==='fight'){ const pul=0.5+0.5*Math.sin(B.t*30), ang=a.aim, ox=a.x+Math.cos(ang)*24, oy=a.y-6+Math.sin(ang)*24, len=Math.min(a.gun.range,560); ctx.save(); ctx.lineCap='round'; ctx.strokeStyle='rgba(255,80,40,'+(0.35+0.4*pul)+')'; ctx.lineWidth=2.4; ctx.setLineDash([9,7]); ctx.lineDashOffset=-B.t*60; ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+Math.cos(ang)*len,oy+Math.sin(ang)*len); ctx.stroke(); ctx.restore(); }
  const list=[]; for(const k of AR.rocks) list.push({y:k.y,f:()=>drawCoverObj(k)});
  for(const b of AR.bushes) list.push({y:b.y+b.r,f:()=>drawBush(b,b===pBush?0.5:(b===aBush&&aSeen?0.62:1))});
  list.push({y:p.y,f:()=>{ drawSpAura(p,B.t); const ho={gun:visGun(p),glow:heroGlow(p)}; if(pBush){ ctx.save(); ctx.globalAlpha=0.52; drawHero(p,B.t,ho); ctx.restore(); } else drawHero(p,B.t,ho); drawPunchFx(p); drawStunStars(p,B.t); }});
  if(aSeen) list.push({y:a.y,f:()=>{ drawSpAura(a,B.t); drawHero(a,B.t,{gun:visGun(a),pal:a.pal,glow:heroGlow(a)}); drawPunchFx(a); drawStunStars(a,B.t); }});
  list.sort((u,v)=>u.y-v.y); for(const o of list) o.f();
  drawFighterTag(p,'나','#fff7b0'); if(aSeen) drawFighterTag(a,VS.rv.short,'#ffd0c0');
  if(pBush&&VS.phase==='fight') T('은신 중',p.x,p.y-76,10.5,'#d8ffd0','center',3.2);
  if(a.ai.wind>0&&VS.phase==='fight'&&aSeen) T('!',a.x,a.y-76,22,'#fff3b0','center',6);
  for(const d of VS.dyn) drawDyn(d);
  drawAimLine(p,p.gun.range);
  ctx.lineCap='round';
  drawBulletsFx(VS.bullets,true); drawMuzzles(); drawAlien(); drawUfoSky();
  drawParts(); if(terrTheme()==='war') terrSky(gT,CAM.x,CAM.y,W,H); drawDynPreview(p,p.dynCd);
  drawHeroOverlay(p,p.mag,p.reload,p.reloadMax,p.rlBase,p.rlTried);
  if(a.reload>0&&aSeen) { T('장전 중…',a.x,a.y-82,11,'#fff','center',3); }
  ctx.restore();
  for(const tx of B.texts){ const age=tx.max-tx.life; const pop=1+0.6*clamp(1-age/0.12,0,1); ctx.save(); ctx.globalAlpha=clamp(tx.life/tx.max*1.8,0,1); ctx.translate(tx.x-CAM.x,tx.y-CAM.y); ctx.scale(pop,pop); T(tx.s,0,0,tx.size,tx.col,'center',4); ctx.restore(); }
  drawMF(); drawUfoHud();
  if(B.flash>0){ const g=ctx.createRadialGradient(W/2,H/2,H*0.25,W/2,H/2,W*0.5); g.addColorStop(0,'rgba(255,170,120,0)'); g.addColorStop(1,'rgba(255,150,110,'+(B.flash*0.9)+')'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
  if(B.whiteT>0){ ctx.fillStyle='rgba(255,255,255,'+(B.whiteT*2.4)+')'; ctx.fillRect(0,0,W,H); }
  drawMinimap(p,a); drawEnemyArrow(p,a);
  // HUD
  vsPlate(6,5,176,p,'나 · '+(p.sp?'★ ':'')+p.gun.name,false,VS.score[0]); vsPlate(W-150-6-176,5,176,a,VS.rv.short+' · '+(a.sp?'★ ':'')+a.gun.name,true,VS.score[1]);
  const hcx=W<800?(W-150)/2:W/2; woodPlate(hcx-52,5,104,22); T('라운드 '+VS.round,hcx,16,12.5,'#fff4c8','center',3.2);
  const left=Math.max(0,Math.ceil(VS.limit-VS.t)); T(VS.phase==='fight'?'0:'+String(left).padStart(2,'0'):'—',hcx,40,15,left<=10&&VS.phase==='fight'?'#ffb0a0':'#fff','center',4);
  T(VS.fmt+'판 '+VS.need+'선승',hcx,54,10,'#fff3d0','center',3);
  if(VS.phase==='intro'){ const k=VS.pt; const txt=k<1.15?'라운드 '+VS.round:'대결!'; const pop=1+Math.max(0,0.35-(k%0.6))*0.4; ctx.save(); ctx.translate(W/2,H*0.38); ctx.scale(pop,pop); woodPlate(-150,-30,300,70); T(txt,0,-6,k<1.15?26:34,'#fff4c8','center',6); T(VS.rv.name+'  VS  나  ·  '+mapById(VS.mapId).name,0,22,12,INK,'center',0); T('상자를 부수면 특수 총! · 주먹(F)으로 상대 총을 떨어뜨려요',0,54,11,'#fff','center',3.6); ctx.restore(); }
  if(VS.phase==='rend'){ const w=VS.res==='p'; ctx.save(); ctx.translate(W/2,H*0.38); woodPlate(-170,-34,340,78); T(VS.msg==='시간 종료'?'시간 종료!':(w?'라운드 승리!':'라운드 패배…'),0,-8,26,w?'#fff7b0':'#ffd0c0','center',6); T('점수  '+VS.score[0]+' : '+VS.score[1],0,24,14,INK,'center',0); ctx.restore(); }
  if(paused) T('일시정지',W/2,H*0.4,28,'#fff','center',7);
  if(VS.net) netHud();
  drawControls();
}
