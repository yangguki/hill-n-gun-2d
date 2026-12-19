
/* =====================================================================
   v12: 캐릭터 10명 그림 모듈 (HC) — 디자인 시안 chars.js 의 코드 그림을 게임용으로 옮김
   (ctx 를 첫 인자로 받음 · 총은 게임 쪽 drawHero 가 조준 방향으로 따로 그림)
   ===================================================================== */
const HC=(()=>{
let NOGUN=false;
const INK='#261910';
function rr(ctx,x,y,w,h,r){ r=Math.min(r||0,w/2,h/2); ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function outlineFill(ctx,fill,lw){ ctx.lineJoin='round'; ctx.lineCap='round'; ctx.lineWidth=(lw||3)*1.14; ctx.strokeStyle=INK; ctx.fillStyle=muteCol(fill); ctx.fill(); ctx.stroke(); }
function ell(ctx,x,y,rx,ry,fill,lw,rot){ ctx.beginPath(); ctx.ellipse(x,y,rx,ry,rot||0,0,6.2832); if(lw===0){ ctx.fillStyle=muteCol(fill); ctx.fill(); } else outlineFill(ctx,fill,lw); }
function softShadow(ctx,x,y,rx,ry,a){ const aa=a||0.38; ctx.save(); ctx.translate(x+rx*0.18,y+ry*0.12); ctx.scale(1,ry/Math.max(1,rx)); const g=ctx.createRadialGradient(0,0,0,0,0,rx); g.addColorStop(0,'rgba(72,36,16,'+aa+')'); g.addColorStop(0.62,'rgba(72,36,16,'+(aa*0.5)+')'); g.addColorStop(1,'rgba(72,36,16,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,rx,0,6.28); ctx.fill(); ctx.restore(); }
function starPath(ctx,x,y,r,rot){ ctx.beginPath(); for(let i=0;i<10;i++){ const a=(rot||0)+i*Math.PI/5-Math.PI/2, q=i%2?r*0.45:r; ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q);} ctx.closePath(); }
const ERA={
  west:{n:'서부',sub:'마차 보급',c:'#e8c36a'},
  ww2:{n:'2차 대전',sub:'비행기 보급',c:'#c4a06a'},
  modern:{n:'현대',sub:'스텔스 보급',c:'#7ad0ff'},
  joseon:{n:'조선',sub:'가마 보급',c:'#e08a72'}
};
const CHARS=[
  {id:'jwi',name:'꼬마 도둑 쥐돌이',short:'쥐돌이',era:'west',role:'기습',gun:'revolver',gunN:'리볼버',
    line:'덤벼봐! 내 주머니는 비밀이 많다고!',
    skill:'주머니 손',skillD:'기존 주먹으로 총을 떨어뜨린 뒤, 그 총을 조금 더 빨리 집어 와요. 덤불 은신이 잘 맞고 구르기는 짧고 잦아요.',
    look:'작은 쥐 체형, 분홍 속귀, 짧은 주둥이, 가느다란 꼬리, 귀 사이에 앉은 작은 모자.',
    concept:'기존 라이벌. 이름만 쥐이고 몸은 카우보이였던 것을, 진짜 꼬마 쥐 도둑으로 읽히게 합니다.',
    stats:{spd:4,hp:2,aim:3,melee:4,hide:5,boom:2},
    pal:['#b8b1c2','#e8e2ee','#ffc2cf','#b8a888']},
  {id:'sam',name:'선인장 샘',short:'샘',era:'west',role:'폭파 탱커',gun:'shotgun',gunN:'샷건',
    line:'가까이 오면… 따끔할 거야!',
    skill:'가시 한 방',skillD:'주먹 범위가 살짝 넓고(가시), 다이너마이트 쿨이 짧아요. 덤불에 숨으면 선인장처럼 더 오래 안 보여요.',
    look:'초록 선인장 몸통에 팔처럼 뻗은 가지, 가시 점, 노란 스카프, 꽃 밴드 카우보이 모자.',
    concept:'기존 라이벌. 캠페인 선인장 적의 실루엣을 대결용 치비로 키웠습니다.',
    stats:{spd:3,hp:5,aim:3,melee:4,hide:3,boom:5},
    pal:['#7fd38a','#4f9a5a','#ffe34c','#8fb86a']},
  {id:'ruby',name:'사막여우 루비',short:'루비',era:'west',role:'기동',gun:'dual',gunN:'쌍권총',
    line:'눈 깜짝할 새에 끝내줄게~',
    skill:'완벽한 손놀림',skillD:'PERFECT 장전 창이 조금 더 넓고, 성공하면 구르기 쿨이 줄어들어요.',
    look:'모자 위로 솟은 삼각 귀, 크림색 주둥이, 흰색 끝의 큰 털꼬리. 꼬리가 멀리서도 표식.',
    concept:'기존 라이벌. 사막여우라는 이름이 몸에서도 바로 보이게 합니다.',
    stats:{spd:5,hp:3,aim:4,melee:2,hide:3,boom:3},
    pal:['#ffb36b','#e0803a','#fff4c8','#f09a4a']},
  {id:'hat',name:'검은모자 블랙햇',short:'블랙햇',era:'west',role:'저격',gun:'rifle',gunN:'라이플',
    line:'서부 최고의 총잡이는 하나뿐이다.',
    skill:'모자 그늘',skillD:'덤불·엄폐에 들어가면 은신이 빨리 차고, 은신 중 첫 방은 조준이 더 정확해요. PERFECT 장전과 잘 맞아요.',
    look:'로스터에서 가장 크고 넓은 검은 모자, 긴 다리, 어두운 판초, 빨간 스카프, 금 밴드. 유일한 키 큰 인간.',
    concept:'기존 라이벌. 체형과 모자 크기로 인간 저격수 실루엣을 강조합니다.',
    stats:{spd:3,hp:3,aim:5,melee:2,hide:4,boom:2},
    pal:['#443b50','#5d5266','#c94a3a','#ffd45a']},
  {id:'gugu',name:'급행 구구',short:'구구',era:'ww2',role:'정찰 기동',gun:'flare',gunN:'조명탄총',
    line:'편지는 반드시 도착해!',
    skill:'급강하',skillD:'구르기가 조금 더 길고 멀리 가요(급강하). 구르는 동안 먼지 구름으로 짧게 숨어요.',
    look:'둥근 비둘기 몸, 주황 부리, 가죽 비행모와 동그란 고글(실재 군 표시 없음), 편지 가방, 날리는 스카프.',
    concept:'2차 대전 비행기 보급과 맞춘 전서구. 군복·국적 표식 없이 민간 급행 전령으로 그립니다.',
    stats:{spd:5,hp:2,aim:3,melee:2,hide:4,boom:2},
    pal:['#c8c0b8','#6a4a32','#8aa0b8','#ff9a5c']},
  {id:'dutum',name:'정비곰 두툼',short:'두툼',era:'ww2',role:'근접 탱커',gun:'shotgun',gunN:'샷건',
    line:'고치면, 더 크게 터진다구!',
    skill:'공구 한 대',skillD:'주먹이 묵직해 떨어진 총이 더 멀리 날아가요. 다이너마이트는 공구 상자 폭죽처럼 조금 더 자주 던져요.',
    look:'로스터에서 가장 넓은 곰, 큰 둥근 귀, 크림 주둥이, 가죽 앞치마와 공구벨트, 이마에 올린 고글.',
    concept:'전쟁기 정비 Crew의 귀여운 버전. 소속 패치나 실재 군 휘장은 쓰지 않습니다.',
    stats:{spd:2,hp:5,aim:2,melee:5,hide:1,boom:5},
    pal:['#c4894a','#6a4a32','#ffe8c8','#8aa0b8']},
  {id:'narae',name:'밤날개 나래',short:'나래',era:'modern',role:'은신 저격',gun:'rifle',gunN:'라이플',
    line:'들키기 전에 끝낼게.',
    skill:'활공 은신',skillD:'구르기가 활공처럼 조금 더 길고, 착지 후 잠깐 숨어요. 덤불 은신도 오래 유지돼요.',
    look:'날다람쥐의 막 날개(활공 때 마름모 실루엣), 매트한 후드, 청록 가는 선, 큰 눈. 국기·군 패치 없음.',
    concept:'현대 스텔스기 보급과 맞춘 은신형. 실제 특수부대 장비 복제는 하지 않습니다.',
    stats:{spd:4,hp:2,aim:4,melee:2,hide:5,boom:1},
    pal:['#6a7a8a','#3a4450','#f0e6d4','#7affe0']},
  {id:'mul',name:'잠수 수달 물결',short:'물결',era:'modern',role:'폭파 교란',gun:'flare',gunN:'조명탄총',
    look:'납작하고 넓은 수달 머리, 굵고 긴 가로 꼬리, 흰 가슴, 민무늬 청록 잠수 코트, 한 줄 수경, 옆으로 솟은 스노클.',
    line:'물 밖에서도 첨벙!',
    skill:'첨벙 폭죽',skillD:'다이너마이트를 조금 더 멀리 던져요. 주먹은 미끄러워 상대를 살짝 밀며 총을 떨어뜨려요.',
    concept:'현대 보급의 물 쪽 짝. 여우 털꼬리와 겹치지 않게, 내리고 납작한 꼬리를 씁니다. 해군 표식은 없습니다.',
    stats:{spd:4,hp:3,aim:3,melee:3,hide:3,boom:5},
    pal:['#8a5a3a','#2a4a52','#f3e6d0','#4aa0a8']},
  {id:'hosun',name:'포졸 호순',short:'호순',era:'joseon',role:'근접 수호',gun:'lever',gunN:'레버액션',
    line:'이 골목은 내가 지킨다!',
    skill:'길을 비키시오',skillD:'주먹이 가장 든든해요. 맞으면 상대가 짧게 굳고 총을 떨어뜨려요(기존 주먹+짧은 스턴). 체력은 높고 구르기와 은신은 둔해요.',
    look:'둥글고 귀여운 호랑이, 간단한 줄무늬, 남색 포졸 옷과 붉은 띠, 전립을 단순화한 검은 모자(품계 술·휘장 없음).',
    concept:'가마 보급의 마을 포졸. 실제 관직·휘장·왕실 문양을 쓰지 않고, 든든하고 성실한 파수꾼으로 그립니다.',
    stats:{spd:2,hp:5,aim:3,melee:5,hide:2,boom:2},
    pal:['#f0a04a','#3a5a8a','#c94a3a','#2a2828']},
  {id:'chorong',name:'초롱 까치',short:'까치',era:'joseon',role:'정밀 은신',gun:'revolver',gunN:'리볼버',
    line:'초롱이 꺼지면, 그때가 기회야.',
    skill:'초롱이 꺼지면',skillD:'덤불에 들어가면 초롱 빛이 줄어 더 잘 숨어요. 완벽한 장전 창이 또렷합니다.',
    look:'검은 머리와 흰 배, 청록 날개광, 길고 단정한 꼬리, 아이보리·장밋빛 저고리, 손의 종이 초롱.',
    concept:'조선 보급의 가벼운 짝. 한복을 희화하지 않고, 단순한 저고리와 고름만 남겼습니다. 왕실 문양은 쓰지 않습니다.',
    stats:{spd:3,hp:2,aim:5,melee:2,hide:5,boom:1},
    pal:['#2a2a32','#f4f0ea','#e8b0a8','#ffe08a']}
];
const CMAP={}; CHARS.forEach(c=>CMAP[c.id]=c);
function gunSprite(ctx,type){
  if(type==='revolver'){ rr(ctx,2,-4,12,8,3); outlineFill(ctx,'#c9a063',2.6); rr(ctx,10,-4.5,16,6,2.5); outlineFill(ctx,'#8aa0b8',2.6); ell(ctx,9,-1,5,5.5,'#ffd75a',2.4); rr(ctx,-1,2,7,10,3); outlineFill(ctx,'#9a6a3a',2.6); }
  else if(type==='shotgun'){ rr(ctx,-4,-3,16,9,3); outlineFill(ctx,'#a8703c',2.6); rr(ctx,10,-5,24,4.2,2); outlineFill(ctx,'#8aa0b8',2.4); rr(ctx,10,-0.5,24,4.2,2); outlineFill(ctx,'#8aa0b8',2.4); rr(ctx,8,-1,6,6,2); outlineFill(ctx,'#c9a063',2.2); }
  else if(type==='rifle'){ rr(ctx,-6,-3,18,8,3); outlineFill(ctx,'#a8703c',2.6); rr(ctx,10,-3.4,32,5.6,2.4); outlineFill(ctx,'#7f93aa',2.6); rr(ctx,16,-8.5,12,4.5,2); outlineFill(ctx,'#4a5568',2.2); ell(ctx,18,-6.2,1.8,1.8,'#bfe4ff',0); }
  else if(type==='dual'){ rr(ctx,1,-3.5,10,7,3); outlineFill(ctx,'#e0b870',2.4); rr(ctx,8,-3.5,13,5,2); outlineFill(ctx,'#c4d2e0',2.4); rr(ctx,0,2,6,8,3); outlineFill(ctx,'#7a5232',2.4); }
  else if(type==='lever'){ rr(ctx,-6,-3,16,8,3); outlineFill(ctx,'#b97a48',2.6); rr(ctx,8,-3.6,30,5.6,2.4); outlineFill(ctx,'#9a8a6a',2.6); rr(ctx,8,1.5,26,3.4,1.6); outlineFill(ctx,'#c9a063',2); ctx.beginPath(); ctx.ellipse(4,8,5,4,0,0,6.28); ctx.lineWidth=2.6; ctx.strokeStyle=INK; ctx.stroke(); }
  else if(type==='flare'){ rr(ctx,0,-3,10,8,3); outlineFill(ctx,'#e86a4a',2.6); rr(ctx,8,-6,18,11,5); outlineFill(ctx,'#ff9a5c',2.6); ell(ctx,26,-0.5,3,5,'#ffe34c',2); rr(ctx,0,2,7,10,3); outlineFill(ctx,'#8a5a38',2.6); }
}
function holdGun(ctx,type,aim,opt){ if(NOGUN) return;
  opt=opt||{}; const dual=type==='dual';
  ctx.save(); ctx.translate(opt.x||4,opt.y||2); ctx.rotate(aim||0);
  if(Math.cos(aim||0)<0) ctx.scale(1,-1);
  if(dual){ ctx.save(); ctx.translate(-2,-7); gunSprite(ctx,type); ctx.restore(); ctx.save(); ctx.translate(0,5); gunSprite(ctx,type); ctx.restore(); }
  else gunSprite(ctx,type);
  ctx.restore();
}
function faceEyes(ctx,sp,y,opt){
  opt=opt||{};
  if(opt.closed){ ctx.strokeStyle=INK; ctx.lineWidth=2.3; for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*sp-3,y); ctx.lineTo(s*sp+3,y+0.5); ctx.stroke(); } }
  else { for(const s of[-1,1]){ ell(ctx,s*sp,y,opt.rx||2.5,opt.ry||3.2,INK,0); ell(ctx,s*sp-0.7,y-1.3,0.9,0.9,'#fff',0); } }
}
function smile(ctx,x,y,r){ ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x,y,r||2.6,0.2*Math.PI,0.8*Math.PI); ctx.stroke(); }
function blush(ctx,x,y,sp){ ell(ctx,x-sp,y,3.2,2.1,'rgba(255,130,150,.5)',0); ell(ctx,x+sp,y,3.2,2.1,'rgba(255,130,150,.5)',0); }
function cowboyHat(ctx,brim,hat,band,sx,sy){
  sx=sx||1; sy=sy||1;
  ctx.save(); ctx.translate(0,-26); ctx.rotate(-0.06); ctx.scale(sx,sy);
  ctx.beginPath(); ctx.ellipse(0,2,24,6.5,0,0,6.28); outlineFill(ctx,brim,3);
  ctx.beginPath(); ctx.moveTo(-12,2); ctx.quadraticCurveTo(-12,-14,-5,-14); ctx.quadraticCurveTo(0,-9,5,-14); ctx.quadraticCurveTo(12,-14,12,2); ctx.closePath(); outlineFill(ctx,hat,3);
  ctx.fillStyle=band; ctx.fillRect(-12,-3,24,4.5);
  ctx.restore();
}
function boots(ctx,gap,col,rx,ry){ ell(ctx,-gap,16,rx||5,ry||3.6,col||'#9a6a3a',2.4); ell(ctx,gap,16,rx||5,ry||3.6,col||'#9a6a3a',2.4); }

/* ---------- 지금 데모의 동일 몸통(비교용) ---------- */
function drawOldCowboy(ctx,pal,gun,opt){
  opt=opt||{}; pal=Object.assign({cape:'#4fb87e',pon:'#79d9a2',scarf:'#ff9a5c',hair:'#9c6a45',brim:'#e1b36a',hat:'#f0c984',band:'#79d9a2',skin:'#ffe0c4'},pal||{});
  ctx.save(); if(opt.shadow!==false) softShadow(ctx,0,15,17,6,0.35);
  ctx.beginPath(); ctx.moveTo(-12,-4); ctx.quadraticCurveTo(-20,8,-16,16); ctx.lineTo(16,16); ctx.quadraticCurveTo(20,8,12,-4); ctx.closePath(); outlineFill(ctx,pal.cape,3);
  ctx.beginPath(); ctx.moveTo(-14,-2); ctx.lineTo(14,-2); ctx.lineTo(18,12); ctx.lineTo(-18,12); ctx.closePath(); outlineFill(ctx,pal.pon,3);
  ctx.fillStyle='#fff4d6'; ctx.fillRect(-16,4,32,3); ctx.fillStyle='#ffcf4a'; ctx.fillRect(-17,8,34,2.5);
  boots(ctx,6,'#9a6a3a');
  ctx.beginPath(); ctx.moveTo(-9,-3); ctx.lineTo(9,-3); ctx.lineTo(0,7); ctx.closePath(); outlineFill(ctx,pal.scarf,2.4);
  ell(ctx,0,-14,16,14.5,pal.skin,3);
  blush(ctx,0,-10,10.5);
  ctx.beginPath(); ctx.moveTo(-15,-17); ctx.quadraticCurveTo(-8,-12,-2,-20); ctx.quadraticCurveTo(6,-14,15,-17); ctx.lineTo(15,-22); ctx.lineTo(-15,-22); ctx.closePath(); outlineFill(ctx,pal.hair,2.4);
  faceEyes(ctx,6,-11,{}); smile(ctx,0,-7,2.6);
  cowboyHat(ctx,pal.brim,pal.hat,pal.band);
  if(!opt.noGun) holdGun(ctx,gun||'revolver',opt.aim!=null?opt.aim:-0.35);
  ctx.restore();
}

/* ================= 10 characters ================= */
function drawJwi(ctx,o){
  const v=o.view||'front', pose=o.pose||'idle';
  ctx.save();
  if(o.shadow!==false) softShadow(ctx,0,16,12,5,0.32);
  if(pose==='action'){ ctx.translate(0,4); ctx.rotate(-0.18); }
  const fur='#b8b1c2', belly='#e8e2ee', pink='#ffc2cf';
  // tail
  if(v!=='front'||pose==='action'){
    ctx.save(); ctx.translate(v==='side'?-12:-8,8); ctx.rotate(v==='back'?0.4:1.1);
    ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(-6,10,-2,20); ctx.quadraticCurveTo(4,24,3,18);
    ctx.lineWidth=4.5; ctx.strokeStyle=INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(-6,10,-2,20); ctx.strokeStyle=fur; ctx.lineWidth=2.4; ctx.stroke();
    ell(ctx,-2,20,2.4,2.2,pink,1.6); ctx.restore();
  } else {
    ctx.beginPath(); ctx.moveTo(-8,10); ctx.quadraticCurveTo(-18,16,-16,8);
    ctx.lineWidth=3.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.strokeStyle=pink; ctx.lineWidth=1.6; ctx.stroke();
  }
  if(v==='side'){
    ell(ctx,-3,14,4,3.2,'#8a7a6a',2.2); ell(ctx,4,14,4,3.2,'#8a7a6a',2.2);
    ell(ctx,0,4,11,10,fur,3); ell(ctx,3,6,5,5,belly,0);
    // head profile
    ell(ctx,2,-12,13,12,fur,3);
    ell(ctx,10,-10,7,5.5,belly,2.4); ell(ctx,16,-9,2.2,1.8,pink,1.8);
    ctx.beginPath(); ctx.ellipse(-2,-22,6,6.5, -0.2,0,6.28); outlineFill(ctx,fur,2.6); ell(ctx,-2,-22,3,3.4,pink,0);
    // tiny hat
    ctx.save(); ctx.translate(2,-22); ctx.beginPath(); ctx.ellipse(0,2,11,3.5,0,0,6.28); outlineFill(ctx,'#9a8a70',2.4);
    rr(ctx,-6,-8,12,10,4); outlineFill(ctx,'#b8a888',2.4); ctx.fillStyle='#7fc98f'; ctx.fillRect(-6,-1,12,3); ctx.restore();
    ell(ctx,6,-13,2.3,2.8,INK,0); ell(ctx,5.4,-14,0.8,0.8,'#fff',0);
    smile(ctx,10,-8,2);
    // whiskers
    ctx.strokeStyle=INK; ctx.lineWidth=1.3;
    for(const yy of[-1,1]){ ctx.beginPath(); ctx.moveTo(14,-10+yy); ctx.lineTo(20,-12+yy*3); ctx.stroke(); }
    if(pose==='action'){ ctx.save(); ctx.translate(14,2); ctx.rotate(-0.8); rr(ctx,-3,-3,8,6,2); outlineFill(ctx,'#ffd45a',2); ctx.restore(); }
    else holdGun(ctx,'revolver',0,{x:10,y:2});
  } else if(v==='back'){
    ell(ctx,-5,14,4,3.2,'#8a7a6a',2.2); ell(ctx,5,14,4,3.2,'#8a7a6a',2.2);
    ell(ctx,0,5,12,10,fur,3);
    ell(ctx,0,-12,13,12,fur,3);
    for(const s of[-1,1]){ ctx.beginPath(); ctx.ellipse(s*9,-20,6,6.5,s*-0.15,0,6.28); outlineFill(ctx,fur,2.6); }
    ctx.save(); ctx.translate(0,-22); ctx.beginPath(); ctx.ellipse(0,2,12,3.6,0,0,6.28); outlineFill(ctx,'#9a8a70',2.4);
    rr(ctx,-6,-8,12,10,4); outlineFill(ctx,'#b8a888',2.4); ctx.restore();
    // slung gun
    ctx.save(); ctx.translate(12,0); ctx.rotate(-1.1); gunSprite(ctx,'revolver'); ctx.restore();
  } else {
    ell(ctx,-5,14,4,3.2,'#8a7a6a',2.2); ell(ctx,5,14,4,3.2,'#8a7a6a',2.2);
    // poncho short
    ctx.beginPath(); ctx.moveTo(-11,0); ctx.lineTo(11,0); ctx.lineTo(13,11); ctx.lineTo(-13,11); ctx.closePath(); outlineFill(ctx,'#b9c4b0',3);
    ell(ctx,0,5,5,4,belly,0);
    ctx.beginPath(); ctx.moveTo(-7,-1); ctx.lineTo(7,-1); ctx.lineTo(0,6); ctx.closePath(); outlineFill(ctx,'#ffd0a0',2.2);
    ell(ctx,0,-13,13.5,12.5,fur,3);
    ell(ctx,0,-9,7,5,belly,0); ell(ctx,0,-6,2,1.6,pink,1.6);
    blush(ctx,0,-10,9);
    for(const s of[-1,1]){ ctx.beginPath(); ctx.ellipse(s*10,-22,6.2,6.8,s*-0.15,0,6.28); outlineFill(ctx,fur,2.6); ell(ctx,s*10,-22,3.2,3.6,pink,0); }
    faceEyes(ctx,5,-14,{rx:2.2,ry:2.8}); smile(ctx,0,-9,2.2);
    ctx.strokeStyle=INK; ctx.lineWidth=1.3;
    for(const s of[-1,1]) for(const k of[-1,0,1]){ ctx.beginPath(); ctx.moveTo(s*7,-8); ctx.lineTo(s*14,-8+k*3); ctx.stroke(); }
    // tiny hat between ears
    ctx.save(); ctx.translate(0,-24); ctx.rotate(-0.04);
    ctx.beginPath(); ctx.ellipse(0,3,13,4,0,0,6.28); outlineFill(ctx,'#9a8a70',2.6);
    ctx.beginPath(); ctx.moveTo(-7,2); ctx.quadraticCurveTo(-7,-9,0,-9); ctx.quadraticCurveTo(7,-9,7,2); ctx.closePath(); outlineFill(ctx,'#b8a888',2.6);
    ctx.fillStyle='#7fc98f'; ctx.fillRect(-7,-1,14,3.2); ctx.restore();
    if(pose==='action'){
      ctx.save(); ctx.translate(14,4); ctx.rotate(-0.6);
      ell(ctx,0,0,5,5,'#ffe0c4',2); starPath(ctx,8,-8,4,0.2); outlineFill(ctx,'#ffd45a',1.8);
      ctx.restore();
    } else holdGun(ctx,'revolver',-0.4,{x:8,y:3});
  }
  ctx.restore();
}

function drawSam(ctx,o){
  const v=o.view||'front', pose=o.pose||'idle';
  const body='#7fd38a', dark='#4f9a5a';
  ctx.save();
  if(o.shadow!==false) softShadow(ctx,0,18,16,6,0.32);
  const spines=()=>{ ctx.strokeStyle='rgba(50,110,60,.7)'; ctx.lineWidth=1.5; for(let i=0;i<6;i++){ const a=-0.6+i*0.28; ctx.beginPath(); ctx.moveTo(Math.cos(a)*10, -8+Math.sin(a)*6); ctx.lineTo(Math.cos(a)*15,-8+Math.sin(a)*10); ctx.stroke(); } };
  if(v==='side'){
    ell(ctx,-4,16,5,3.6,'#6a4a32',2.4); ell(ctx,5,16,5,3.6,'#6a4a32',2.4);
    // arm branch
    ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(6,0); ctx.lineTo(16,-2); ctx.lineTo(16,-12);
    ctx.lineWidth=8; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=5; ctx.strokeStyle=body; ctx.stroke();
    rr(ctx,-11,-16,22,34,10); outlineFill(ctx,body,3);
    ctx.strokeStyle='rgba(60,140,80,.5)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,-10); ctx.lineTo(0,14); ctx.stroke();
    ell(ctx,4,-8,2.4,3,INK,0); ell(ctx,3.4,-9.2,0.8,0.8,'#fff',0); smile(ctx,6,-3,2.2);
    cowboyHat(ctx,'#6a8a4a','#8fb86a','#ff8f7a',0.92,1);
    // flower
    ctx.save(); ctx.translate(8,-36); ell(ctx,0,0,4,4,'#ff8f7a',2); ell(ctx,0,0,1.6,1.6,'#ffe34c',0); ctx.restore();
    if(pose==='action'){ ctx.save(); ctx.translate(16,-14); rr(ctx,-3,-10,6,16,2); outlineFill(ctx,'#e8573f',2.2); ctx.beginPath(); ctx.moveTo(0,-10); ctx.quadraticCurveTo(5,-16,8,-14); ctx.strokeStyle=INK; ctx.lineWidth=1.8; ctx.stroke(); ctx.restore(); }
    else holdGun(ctx,'shotgun',0,{x:14,y:-2});
  } else if(v==='back'){
    ell(ctx,-6,16,5,3.6,'#6a4a32',2.4); ell(ctx,6,16,5,3.6,'#6a4a32',2.4);
    for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*9,2); ctx.lineTo(s*17,2); ctx.lineTo(s*17,-8); ctx.lineWidth=7.5; ctx.strokeStyle=INK; ctx.lineCap='round'; ctx.stroke(); ctx.lineWidth=4.2; ctx.strokeStyle=body; ctx.stroke(); }
    rr(ctx,-11,-16,22,34,10); outlineFill(ctx,dark,3);
    cowboyHat(ctx,'#6a8a4a','#8fb86a','#ff8f7a');
    ctx.save(); ctx.translate(14,2); ctx.rotate(-1.15); gunSprite(ctx,'shotgun'); ctx.restore();
  } else {
    ell(ctx,-6,16,5.2,3.6,'#6a4a32',2.4); ell(ctx,6,16,5.2,3.6,'#6a4a32',2.4);
    // arms
    for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*9,2); ctx.lineTo(s*17,1); ctx.lineTo(s*17,pose==='action'&&s===1?-16:-8); ctx.lineWidth=7.8; ctx.strokeStyle=INK; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.stroke(); ctx.lineWidth=4.4; ctx.strokeStyle=body; ctx.stroke(); }
    rr(ctx,-12,-16,24,34,11); outlineFill(ctx,body,3);
    ctx.strokeStyle='rgba(60,140,80,.5)'; ctx.lineWidth=2; for(const x of[-4,4]){ ctx.beginPath(); ctx.moveTo(x,-10); ctx.lineTo(x,14); ctx.stroke(); }
    // yellow scarf
    ctx.beginPath(); ctx.moveTo(-8,-4); ctx.lineTo(8,-4); ctx.lineTo(0,6); ctx.closePath(); outlineFill(ctx,'#ffe34c',2.2);
    blush(ctx,0,-8,8);
    faceEyes(ctx,4.6,-6,{}); smile(ctx,0,1,2.6);
    cowboyHat(ctx,'#6a8a4a','#8fb86a','#ff8f7a');
    ctx.save(); ctx.translate(10,-38); for(let i=0;i<5;i++){ const a=i*1.256; ell(ctx,Math.cos(a)*4,Math.sin(a)*4,2.6,2.6,'#ff8f7a',1.8);} ell(ctx,0,0,2,2,'#ffe34c',0); ctx.restore();
    if(pose==='action'){
      ctx.save(); ctx.translate(18,-16); rr(ctx,-4,-12,8,20,3); outlineFill(ctx,'#e8573f',2.4);
      ctx.beginPath(); ctx.moveTo(0,-12); ctx.quadraticCurveTo(6,-20,10,-18); ctx.lineWidth=2; ctx.strokeStyle=INK; ctx.stroke();
      starPath(ctx,6,-20,3.5,0.4); outlineFill(ctx,'#ffe34c',1.6);
      ctx.restore();
    } else holdGun(ctx,'shotgun',-0.2,{x:16,y:0});
  }
  ctx.restore();
}

function drawRuby(ctx,o){
  const v=o.view||'front', pose=o.pose||'idle';
  const fur='#ffb36b', dark='#e0803a', cream='#fff4c8';
  ctx.save();
  if(pose==='action'){ ctx.translate(0,-6); ctx.rotate(-0.9); }
  if(o.shadow!==false) softShadow(ctx,pose==='action'?8:0,16,15,6,0.3);
  // tail
  const tail=()=>{
    ctx.save();
    if(v==='side'){ ctx.translate(-14,6); ctx.rotate(-0.9); }
    else if(v==='back'){ ctx.translate(0,6); ctx.rotate(0.05); ctx.scale(1.15,1.2); }
    else { ctx.translate(-16,4); ctx.rotate(-0.7); }
    ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(-8,-22,-2,-34); ctx.quadraticCurveTo(10,-36,8,-16); ctx.quadraticCurveTo(6,-2,0,0); outlineFill(ctx,fur,3);
    ell(ctx,-2,-32,5,6,cream,2); ctx.restore();
  };
  if(v!=='front'||true) tail();
  if(v==='side'){
    ell(ctx,-4,15,4.6,3.2,'#c9742e',2.2); ell(ctx,6,15,4.6,3.2,'#c9742e',2.2);
    ctx.beginPath(); ctx.moveTo(-10,-2); ctx.lineTo(10,-2); ctx.lineTo(14,12); ctx.lineTo(-12,12); ctx.closePath(); outlineFill(ctx,fur,3);
    ell(ctx,3,-13,13,12,fur,3); ell(ctx,10,-10,7,6,cream,2.2); ell(ctx,16,-9,2,1.6,INK,0);
    ctx.beginPath(); ctx.moveTo(2,-22); ctx.lineTo(0,-36); ctx.lineTo(10,-24); ctx.closePath(); outlineFill(ctx,fur,2.6); ell(ctx,3,-30,2,2.4,cream,0);
    ell(ctx,6,-14,2.3,2.8,INK,0); ell(ctx,5.4,-15.2,0.8,0.8,'#fff',0); smile(ctx,10,-8,2);
    cowboyHat(ctx,'#c9742e','#f09a4a','#ffffff',0.9,0.95);
    holdGun(ctx,'dual',0,{x:12,y:0});
  } else if(v==='back'){
    ell(ctx,-6,15,4.6,3.2,'#c9742e',2.2); ell(ctx,6,15,4.6,3.2,'#c9742e',2.2);
    ctx.beginPath(); ctx.moveTo(-13,-2); ctx.lineTo(13,-2); ctx.lineTo(16,12); ctx.lineTo(-16,12); ctx.closePath(); outlineFill(ctx,dark,3);
    ell(ctx,0,-13,14,12,fur,3);
    for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*4,-20); ctx.lineTo(s*12,-36); ctx.lineTo(s*14,-18); ctx.closePath(); outlineFill(ctx,fur,2.6); }
    cowboyHat(ctx,'#c9742e','#f09a4a','#ffffff');
    ctx.save(); ctx.translate(13,2); ctx.rotate(-1.1); gunSprite(ctx,'dual'); ctx.restore();
  } else {
    ell(ctx,-6,15,4.8,3.3,'#c9742e',2.2); ell(ctx,6,15,4.8,3.3,'#c9742e',2.2);
    ctx.beginPath(); ctx.moveTo(-13,-2); ctx.lineTo(13,-2); ctx.lineTo(17,12); ctx.lineTo(-17,12); ctx.closePath(); outlineFill(ctx,fur,3);
    ctx.fillStyle='#fff4d6'; ctx.fillRect(-15,4,30,2.6);
    ctx.beginPath(); ctx.moveTo(-8,-3); ctx.lineTo(8,-3); ctx.lineTo(0,6); ctx.closePath(); outlineFill(ctx,cream,2.2);
    // ears behind hat brim will poke out
    for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*4,-20); ctx.lineTo(s*11,-38); ctx.lineTo(s*15,-18); ctx.closePath(); outlineFill(ctx,fur,2.6); ell(ctx,s*9,-28,2.2,3,cream,0); }
    ell(ctx,0,-14,15,13.5,fur,3);
    ell(ctx,0,-10,8,6,cream,0); ell(ctx,0,-8,2,1.5,INK,0);
    blush(ctx,0,-11,10);
    faceEyes(ctx,5.5,-15,{}); smile(ctx,0,-6,2.6);
    cowboyHat(ctx,'#c9742e','#f09a4a','#ffffff');
    if(pose!=='action') holdGun(ctx,'dual',-0.25,{x:8,y:2});
    else { ctx.save(); ctx.translate(10,0); holdGun(ctx,'dual',0.4,{x:0,y:0}); ctx.restore(); }
  }
  ctx.restore();
}

function drawHat(ctx,o){
  const v=o.view||'front', pose=o.pose||'idle';
  const pon='#5d5266', cape='#3a3044', skin='#f0d0b8';
  ctx.save(); ctx.scale(0.95,1.12);
  if(o.shadow!==false) softShadow(ctx,0,16,14,5,0.32);
  if(pose==='action') ctx.rotate(-0.2);
  if(v==='side'){
    ell(ctx,-4,16,4.4,3.2,'#2e2836',2.2); ell(ctx,5,16,4.4,3.2,'#2e2836',2.2);
    ctx.beginPath(); ctx.moveTo(-10,-4); ctx.quadraticCurveTo(-18,8,-12,16); ctx.lineTo(10,16); ctx.quadraticCurveTo(12,6,8,-4); ctx.closePath(); outlineFill(ctx,cape,3);
    ctx.beginPath(); ctx.moveTo(-11,-2); ctx.lineTo(11,-2); ctx.lineTo(13,12); ctx.lineTo(-12,12); ctx.closePath(); outlineFill(ctx,pon,3);
    ctx.beginPath(); ctx.moveTo(-6,-3); ctx.lineTo(6,-3); ctx.lineTo(1,7); ctx.closePath(); outlineFill(ctx,'#c94a3a',2.2);
    ell(ctx,2,-15,13,13,skin,3);
    ctx.beginPath(); ctx.moveTo(-6,-20); ctx.lineTo(10,-20); ctx.lineTo(8,-14); ctx.closePath(); outlineFill(ctx,'#2a2230',2.2);
    ell(ctx,6,-15,2.3,3,INK,0); ell(ctx,5.3,-16.2,0.8,0.8,'#fff',0); smile(ctx,8,-11,2);
    ctx.save(); ctx.translate(2,-28); ctx.rotate(-0.1); ctx.scale(1.15,1.05);
    ctx.beginPath(); ctx.ellipse(0,2,28,7,0,0,6.28); outlineFill(ctx,'#2e2836',3);
    ctx.beginPath(); ctx.moveTo(-13,2); ctx.quadraticCurveTo(-13,-16,-4,-16); ctx.quadraticCurveTo(0,-11,4,-16); ctx.quadraticCurveTo(13,-16,13,2); ctx.closePath(); outlineFill(ctx,'#443b50',3);
    ctx.fillStyle='#ffd45a'; ctx.fillRect(-13,-3,26,4.5); ctx.restore();
    holdGun(ctx,'rifle',pose==='action'?-0.15:0,{x:12,y:-2});
  } else if(v==='back'){
    ell(ctx,-6,16,4.4,3.2,'#2e2836',2.2); ell(ctx,6,16,4.4,3.2,'#2e2836',2.2);
    ctx.beginPath(); ctx.moveTo(-12,-4); ctx.quadraticCurveTo(-20,8,-16,16); ctx.lineTo(16,16); ctx.quadraticCurveTo(20,8,12,-4); ctx.closePath(); outlineFill(ctx,cape,3);
    ctx.beginPath(); ctx.moveTo(-13,-2); ctx.lineTo(13,-2); ctx.lineTo(16,12); ctx.lineTo(-16,12); ctx.closePath(); outlineFill(ctx,'#3a3044',3);
    ell(ctx,0,-15,14,13,skin,3);
    ctx.beginPath(); ctx.moveTo(-12,-20); ctx.lineTo(12,-20); ctx.lineTo(10,-14); ctx.lineTo(-10,-14); ctx.closePath(); outlineFill(ctx,'#2a2230',2.2);
    ctx.save(); ctx.translate(0,-28); ctx.scale(1.15,1.05);
    ctx.beginPath(); ctx.ellipse(0,2,28,7,0,0,6.28); outlineFill(ctx,'#2e2836',3);
    ctx.beginPath(); ctx.moveTo(-13,2); ctx.quadraticCurveTo(-13,-16,0,-16); ctx.quadraticCurveTo(13,-16,13,2); ctx.closePath(); outlineFill(ctx,'#443b50',3);
    ctx.fillStyle='#ffd45a'; ctx.fillRect(-13,-3,26,4.5); ctx.restore();
    ctx.save(); ctx.translate(14,2); ctx.rotate(-1.2); gunSprite(ctx,'rifle'); ctx.restore();
  } else {
    ell(ctx,-6,16,4.6,3.3,'#2e2836',2.2); ell(ctx,6,16,4.6,3.3,'#2e2836',2.2);
    ctx.beginPath(); ctx.moveTo(-12,-4); ctx.quadraticCurveTo(-20,8,-16,16); ctx.lineTo(16,16); ctx.quadraticCurveTo(20,8,12,-4); ctx.closePath(); outlineFill(ctx,cape,3);
    ctx.beginPath(); ctx.moveTo(-13,-2); ctx.lineTo(13,-2); ctx.lineTo(16,12); ctx.lineTo(-16,12); ctx.closePath(); outlineFill(ctx,pon,3);
    ctx.fillStyle='#6a6070'; ctx.fillRect(-14,4,28,2.4);
    ctx.beginPath(); ctx.moveTo(-8,-3); ctx.lineTo(8,-3); ctx.lineTo(0,7); ctx.closePath(); outlineFill(ctx,'#c94a3a',2.2);
    ell(ctx,0,-15,14.5,13.5,skin,3);
    blush(ctx,0,-12,10);
    ctx.beginPath(); ctx.moveTo(-14,-18); ctx.quadraticCurveTo(-6,-14,0,-20); ctx.quadraticCurveTo(6,-14,14,-18); ctx.lineTo(14,-24); ctx.lineTo(-14,-24); ctx.closePath(); outlineFill(ctx,'#2a2230',2.4);
    faceEyes(ctx,5.5,-13,{}); smile(ctx,0,-8,2.4);
    ctx.save(); ctx.translate(0,-28); ctx.rotate(-0.05); ctx.scale(1.15,1.08);
    ctx.beginPath(); ctx.ellipse(0,2,28,7.2,0,0,6.28); outlineFill(ctx,'#2e2836',3);
    ctx.beginPath(); ctx.moveTo(-13,2); ctx.quadraticCurveTo(-13,-16,-5,-16); ctx.quadraticCurveTo(0,-11,5,-16); ctx.quadraticCurveTo(13,-16,13,2); ctx.closePath(); outlineFill(ctx,'#443b50',3);
    ctx.fillStyle='#ffd45a'; ctx.fillRect(-13,-3,26,4.8); ctx.restore();
    holdGun(ctx,'rifle',pose==='action'?-0.5:-0.4,{x:8,y:0});
  }
  ctx.restore();
}

function drawGugu(ctx,o){
  const v=o.view||'front', pose=o.pose||'idle';
  const feather='#d8d0c6', wing='#b0a89c', cap='#6a4a32', breast='#f4eee6';
  ctx.save();
  if(pose==='action'){ ctx.rotate(-0.55); ctx.translate(0,-6); }
  if(o.shadow!==false) softShadow(ctx,0,16,14,5,0.3);
  // scarf
  ctx.save(); ctx.translate(-8,0); ctx.rotate(pose==='action'?-0.7:-0.25);
  ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(-16,4,-22,18); ctx.lineTo(-16,18); ctx.quadraticCurveTo(-10,6,2,4); ctx.closePath(); outlineFill(ctx,'#ff9a5c',2.4);
  ctx.restore();
  const wingsSpread=pose==='action'||v==='front';
  if(v==='side'){
    ell(ctx,2,16,4.2,2.8,cap,2.2);
    ctx.beginPath(); ctx.ellipse(-2,4,12,9,-0.35,0,6.28); outlineFill(ctx,wing,3);
    ell(ctx,2,3,13,11,feather,3); ell(ctx,4,6,7,5,breast,0);
    ell(ctx,7,-9,12,11,feather,3);
    ctx.beginPath(); ctx.moveTo(16,-8); ctx.lineTo(26,-6); ctx.lineTo(16,-3); ctx.closePath(); outlineFill(ctx,'#e08a4a',2.2);
    ctx.beginPath(); ctx.ellipse(6,-16,12,8,0.12,0,6.28); outlineFill(ctx,cap,2.6);
    // strap
    ctx.beginPath(); ctx.moveTo(-2,-12); ctx.quadraticCurveTo(8,-2,16,-10); ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.stroke();
    ell(ctx,10,-10,5,4.4,'#8aa0b8',2.2); ell(ctx,10,-10,2.8,2.4,'#c8e4f8',0);
    ell(ctx,9,-9,2.2,2.6,INK,0); ell(ctx,8.4,-10,0.7,0.7,'#fff',0);
    rr(ctx,-6,7,10,8,2); outlineFill(ctx,'#8a5a32',2.2);
    holdGun(ctx,'flare',0,{x:16,y:3});
  } else if(v==='back'){
    ell(ctx,-5,16,4,2.8,cap,2.2); ell(ctx,5,16,4,2.8,cap,2.2);
    for(const s of[-1,1]){ ctx.beginPath(); ctx.ellipse(s*15,2,10,12,s*0.35,0,6.28); outlineFill(ctx,wing,3); }
    ell(ctx,0,4,14,12,feather,3);
    ell(ctx,0,-8,13,12,feather,3);
    ctx.beginPath(); ctx.moveTo(-13,-10); ctx.quadraticCurveTo(-12,-24,0,-26); ctx.quadraticCurveTo(12,-24,13,-10); ctx.closePath(); outlineFill(ctx,cap,2.8);
    ctx.save(); ctx.translate(13,2); ctx.rotate(-1.1); gunSprite(ctx,'flare'); ctx.restore();
  } else {
    ell(ctx,-6,16,4.2,3,cap,2.2); ell(ctx,6,16,4.2,3,cap,2.2);
    const wy=pose==='action'?-8:3;
    const wr=pose==='action'?16:11, wh=pose==='action'?14:10;
    for(const s of[-1,1]){ ctx.beginPath(); ctx.ellipse(s*15,wy,wr,wh,s*(pose==='action'?0.05:0.4),0,6.28); outlineFill(ctx,wing,3); ell(ctx,s*15,wy-1,5,4,'#e8e0d4',0); }
    ell(ctx,0,5,14,12,feather,3);
    ell(ctx,0,7,8,6,breast,0);
    rr(ctx,9,5,10,8,2); outlineFill(ctx,'#8a5a32',2.2); ell(ctx,14,7,1.7,1.7,'#c9a063',0);
    ell(ctx,0,-10,13.5,12.5,feather,3);
    blush(ctx,0,-8,9);
    ctx.beginPath(); ctx.moveTo(-5,-4); ctx.lineTo(0,1); ctx.lineTo(5,-4); ctx.closePath(); outlineFill(ctx,'#e08a4a',2.2);
    // cap first so goggles sit on top
    ctx.beginPath(); ctx.moveTo(-15,-12); ctx.quadraticCurveTo(-14,-25,0,-26); ctx.quadraticCurveTo(14,-25,15,-12); ctx.quadraticCurveTo(8,-17,0,-15); ctx.quadraticCurveTo(-8,-17,-15,-12); ctx.closePath(); outlineFill(ctx,cap,2.8);
    ctx.beginPath(); ctx.moveTo(-13,-12); ctx.quadraticCurveTo(0,-1,13,-12); ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.stroke();
    for(const s of[-1,1]){ ell(ctx,s*6,-11,5.4,4.8,'#8aa0b8',2.4); ell(ctx,s*6,-11,3.3,2.8,'#c8e4f8',0); ell(ctx,s*6,-11,2.2,2.6,INK,0); ell(ctx,s*6-0.6,-12.2,0.7,0.7,'#fff',0); }
    ctx.strokeStyle=INK; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(-1,-11); ctx.lineTo(1,-11); ctx.stroke();
    if(pose!=='action') holdGun(ctx,'flare',-0.3,{x:12,y:5});
  }
  ctx.restore();
}

function drawDutum(ctx,o){
  const v=o.view||'front', pose=o.pose||'idle';
  const fur='#c4894a', cream='#ffe8c8', leather='#6a4a32';
  ctx.save(); ctx.scale(1.12,0.95);
  if(o.shadow!==false) softShadow(ctx,0,18,20,7,0.36);
  if(pose==='action') ctx.rotate(-0.1);
  if(v==='side'){
    ell(ctx,-6,16,7,4,'#5a3a22',2.4); ell(ctx,6,16,7,4,'#5a3a22',2.4);
    ell(ctx,0,6,18,14,fur,3);
    rr(ctx,-12,-2,20,16,4); outlineFill(ctx,leather,2.6);
    ell(ctx,4,-14,15,13,fur,3); ell(ctx,12,-11,8,6,cream,2.4); ell(ctx,18,-10,2.2,1.8,INK,0);
    ctx.beginPath(); ctx.ellipse(-2,-24,7,6.5, -0.2,0,6.28); outlineFill(ctx,fur,2.6);
    ell(ctx,8,-15,2.4,3,INK,0); ell(ctx,7.4,-16.2,0.8,0.8,'#fff',0); smile(ctx,12,-8,2.4);
    // goggles on forehead
    ell(ctx,4,-22,4,3.4,'#8aa0b8',2);
    if(pose==='action'){ ctx.save(); ctx.translate(20,0); ctx.rotate(-0.7); rr(ctx,-2,-14,5,18,2); outlineFill(ctx,'#8aa0b8',2.2); rr(ctx,-4,-16,9,5,2); outlineFill(ctx,'#c9a063',2); ctx.restore(); }
    else holdGun(ctx,'shotgun',0,{x:16,y:2});
  } else if(v==='back'){
    ell(ctx,-8,16,7,4,'#5a3a22',2.4); ell(ctx,8,16,7,4,'#5a3a22',2.4);
    ell(ctx,0,6,18,14,fur,3);
    rr(ctx,-14,-2,28,16,4); outlineFill(ctx,'#5a3a28',2.6);
    ell(ctx,0,-14,16,13,fur,3);
    for(const s of[-1,1]){ ctx.beginPath(); ctx.ellipse(s*12,-22,7,6.5,s*-0.2,0,6.28); outlineFill(ctx,fur,2.6); }
    ctx.save(); ctx.translate(16,2); ctx.rotate(-1.1); gunSprite(ctx,'shotgun'); ctx.restore();
  } else {
    ell(ctx,-8,16,7,4.2,'#5a3a22',2.4); ell(ctx,8,16,7,4.2,'#5a3a22',2.4);
    ell(ctx,0,6,19,14,fur,3);
    // apron
    ctx.beginPath(); ctx.moveTo(-14,-2); ctx.lineTo(14,-2); ctx.lineTo(16,16); ctx.lineTo(-16,16); ctx.closePath(); outlineFill(ctx,leather,3);
    rr(ctx,-10,4,8,7,2); outlineFill(ctx,'#5a3a28',2);
    rr(ctx,3,4,8,7,2); outlineFill(ctx,'#5a3a28',2);
    // tool belt
    ctx.fillStyle='#c9a063'; ctx.fillRect(-15,2,30,3.5);
    // wrench peek
    ctx.save(); ctx.translate(-16,0); ctx.rotate(-0.4); rr(ctx,-2,-8,4,14,1.5); outlineFill(ctx,'#8aa0b8',2); rr(ctx,-4,-10,8,5,2); outlineFill(ctx,'#c9a063',2); ctx.restore();
    // head
    ell(ctx,0,-14,16,14,fur,3);
    ell(ctx,0,-10,9,7,cream,0); ell(ctx,0,-7,2.4,1.8,INK,0);
    blush(ctx,0,-10,11);
    for(const s of[-1,1]){ ctx.beginPath(); ctx.ellipse(s*13,-22,7.2,6.8,s*-0.2,0,6.28); outlineFill(ctx,fur,2.6); ell(ctx,s*13,-22,3,3,cream,0); }
    faceEyes(ctx,5.5,-15,{rx:2.6,ry:3.2}); smile(ctx,0,-6,2.8);
    // goggles on forehead
    for(const s of[-1,1]){ ell(ctx,s*6,-24,5,4.2,'#8aa0b8',2.4); ell(ctx,s*6,-24,2.8,2.2,'#c8e4f8',0); }
    ctx.strokeStyle=INK; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(-1,-24); ctx.lineTo(1,-24); ctx.stroke();
    if(pose==='action'){
      ctx.save(); ctx.translate(22,-2); ctx.rotate(-0.8);
      rr(ctx,-3,-16,6,22,2); outlineFill(ctx,'#8aa0b8',2.4); rr(ctx,-6,-20,12,7,3); outlineFill(ctx,'#c9a063',2.2);
      ctx.restore();
    } else holdGun(ctx,'shotgun',-0.25,{x:14,y:4});
  }
  ctx.restore();
}

function drawNarae(ctx,o){
  const v=o.view||'front', pose=o.pose||'idle';
  const fur='#6a7a8a', hood='#3a4450', cream='#f0e6d4', teal='#7affe0';
  ctx.save();
  if(pose==='action'){ ctx.rotate(-0.4); ctx.translate(0,-6); }
  if(o.shadow!==false) softShadow(ctx,0,16,16,5,0.28);
  const membrane=(spread)=>{
    const w=spread?24:16, h=spread?17:11, y=spread?-2:3;
    for(const s of[-1,1]){
      ctx.beginPath(); ctx.moveTo(s*4,-6); ctx.quadraticCurveTo(s*w,-10,s*w,y+h); ctx.lineTo(s*3,11); ctx.closePath();
      outlineFill(ctx,'#4a5568',2.6);
      ctx.strokeStyle=teal; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(s*5,-4); ctx.quadraticCurveTo(s*(w-3),-1,s*(w-2),y+h-2); ctx.stroke();
    }
  };
  if(v==='side'){
    membrane(true);
    ell(ctx,-2,15,4,3,'#2a3038',2.2); ell(ctx,5,15,4,3,'#2a3038',2.2);
    ell(ctx,0,4,11,10,fur,3); ell(ctx,3,6,6,5,cream,0);
    ell(ctx,3,-12,12,11,fur,3); ell(ctx,10,-10,6,5,cream,2);
    ctx.beginPath(); ctx.moveTo(-2,-20); ctx.lineTo(-4,-30); ctx.lineTo(6,-20); ctx.closePath(); outlineFill(ctx,fur,2.4);
    ctx.beginPath(); ctx.moveTo(-8,-12); ctx.quadraticCurveTo(-8,-24,4,-25); ctx.quadraticCurveTo(14,-20,12,-10); ctx.closePath(); outlineFill(ctx,hood,3);
    ell(ctx,6,-13,2.6,3.4,INK,0); ell(ctx,5.4,-14.4,0.8,0.8,'#fff',0);
    holdGun(ctx,'rifle',0,{x:12,y:0});
  } else if(v==='back'){
    membrane(true);
    ell(ctx,-5,15,4,3,'#2a3038',2.2); ell(ctx,5,15,4,3,'#2a3038',2.2);
    ell(ctx,0,4,12,10,fur,3);
    ell(ctx,0,-12,12,11,fur,3);
    ctx.beginPath(); ctx.moveTo(-12,-8); ctx.quadraticCurveTo(-10,-26,0,-26); ctx.quadraticCurveTo(10,-26,12,-8); ctx.closePath(); outlineFill(ctx,hood,3);
    ctx.save(); ctx.translate(12,2); ctx.rotate(-1.15); gunSprite(ctx,'rifle'); ctx.restore();
  } else {
    membrane(true);
    ell(ctx,-5,15,4,3,'#2a3038',2.2); ell(ctx,5,15,4,3,'#2a3038',2.2);
    ctx.beginPath(); ctx.moveTo(-11,-2); ctx.lineTo(11,-2); ctx.lineTo(13,12); ctx.lineTo(-13,12); ctx.closePath(); outlineFill(ctx,hood,3);
    ctx.strokeStyle=teal; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(-8,2); ctx.lineTo(8,2); ctx.stroke();
    ell(ctx,0,6,6,4,cream,0);
    ell(ctx,0,-13,13,12,fur,3);
    ell(ctx,0,-10,7,5,cream,0);
    blush(ctx,0,-10,9);
    faceEyes(ctx,5,-14,{rx:2.8,ry:3.6}); smile(ctx,0,-7,2.2);
    for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*4,-20); ctx.lineTo(s*8,-32); ctx.lineTo(s*13,-18); ctx.closePath(); outlineFill(ctx,fur,2.4); }
    ctx.beginPath(); ctx.moveTo(-14,-10); ctx.quadraticCurveTo(-12,-26,0,-28); ctx.quadraticCurveTo(12,-26,14,-10); ctx.quadraticCurveTo(8,-16,0,-14); ctx.quadraticCurveTo(-8,-16,-14,-10); ctx.closePath(); outlineFill(ctx,hood,2.8);
    ctx.strokeStyle=teal; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(-8,-16); ctx.lineTo(8,-16); ctx.stroke();
    if(pose!=='action') holdGun(ctx,'rifle',-0.4,{x:8,y:2});
  }
  ctx.restore();
}

function drawMul(ctx,o){
  const v=o.view||'front', pose=o.pose||'idle';
  const fur='#7a4a2e', coat='#1e4850', cream='#f3e6d0', teal='#4aa0a8';
  ctx.save();
  ctx.scale(1.18,0.86);
  if(o.shadow!==false) softShadow(ctx,0,16,18,5,0.3);
  if(pose==='action') ctx.rotate(0.12);
  // long smooth tail
  ctx.save();
  if(v==='side') ctx.translate(-8,9);
  else if(v==='back') ctx.translate(0,11);
  else ctx.translate(-12,9);
  ctx.rotate(v==='back'?0.05:(v==='side'?-0.15:-0.35));
  ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(-12,4,-30,2); ctx.quadraticCurveTo(-36,-2,-28,-7); ctx.quadraticCurveTo(-10,-4,0,-3); ctx.closePath(); outlineFill(ctx,fur,3);
  ell(ctx,-30,-2,5,3.2,cream,0);
  ctx.restore();
  if(v==='side'){
    ell(ctx,-4,15,6,3.2,'#5a3a28',2.2); ell(ctx,8,15,6,3.2,'#5a3a28',2.2);
    ctx.beginPath(); ctx.moveTo(-12,0); ctx.lineTo(14,0); ctx.lineTo(16,12); ctx.lineTo(-10,12); ctx.closePath(); outlineFill(ctx,coat,3);
    ell(ctx,3,-10,16,10,fur,3); ell(ctx,12,-8,9,6,cream,2.2); ell(ctx,20,-8,2.2,1.8,INK,0);
    // single dive mask
    ctx.beginPath(); ctx.ellipse(8,-12,6,3.6,0.1,0,6.28); outlineFill(ctx,'#5aa0aa',2.2); ell(ctx,8,-12,3.4,2,'#c8f0f4',0);
    // snorkel — unique silhouette
    ctx.save(); ctx.translate(14,-16); rr(ctx,-1.5,-10,3,14,1.5); outlineFill(ctx,teal,2); ell(ctx,0,-12,3.2,2.6,teal,2); ctx.restore();
    ctx.strokeStyle=INK; ctx.lineWidth=1.3;
    for(const k of[-1,0,1]){ ctx.beginPath(); ctx.moveTo(18,-8); ctx.lineTo(26,-10+k*3); ctx.stroke(); }
    smile(ctx,14,-5,2);
    if(pose==='action'){ ctx.save(); ctx.translate(18,-6); ctx.rotate(-0.55); rr(ctx,-3,-10,6,16,2); outlineFill(ctx,'#e8573f',2.2); ctx.restore(); }
    else holdGun(ctx,'flare',0,{x:16,y:3});
  } else if(v==='back'){
    ell(ctx,-7,15,6,3.2,'#5a3a28',2.2); ell(ctx,7,15,6,3.2,'#5a3a28',2.2);
    ctx.beginPath(); ctx.moveTo(-15,0); ctx.lineTo(15,0); ctx.lineTo(16,12); ctx.lineTo(-16,12); ctx.closePath(); outlineFill(ctx,'#16383e',3);
    ell(ctx,0,-10,15,10,fur,3);
    // snorkel from back
    ctx.save(); ctx.translate(10,-16); rr(ctx,-1.5,-10,3,14,1.5); outlineFill(ctx,teal,2); ell(ctx,0,-12,3.2,2.6,teal,2); ctx.restore();
    ctx.save(); ctx.translate(14,2); ctx.rotate(-1.1); gunSprite(ctx,'flare'); ctx.restore();
  } else {
    ell(ctx,-8,15,6,3.4,'#5a3a28',2.2); ell(ctx,8,15,6,3.4,'#5a3a28',2.2);
    ctx.beginPath(); ctx.moveTo(-16,0); ctx.lineTo(16,0); ctx.lineTo(18,12); ctx.lineTo(-18,12); ctx.closePath(); outlineFill(ctx,coat,3);
    ctx.strokeStyle=teal; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,12); ctx.stroke();
    ell(ctx,0,6,9,5,cream,0);
    // wide flat head
    ell(ctx,0,-11,17,11,fur,3);
    ell(ctx,0,-8,11,6,cream,0); ell(ctx,0,-6,2.2,1.6,INK,0);
    blush(ctx,0,-9,11);
    for(const s of[-1,1]){ ell(ctx,s*12,-20,4.2,3.2,fur,2.4); }
    faceEyes(ctx,6,-13,{rx:2.4,ry:2.8}); smile(ctx,0,-5,2.4);
    ctx.strokeStyle=INK; ctx.lineWidth=1.3;
    for(const s of[-1,1]) for(const k of[-1,0,1]){ ctx.beginPath(); ctx.moveTo(s*10,-7); ctx.lineTo(s*18,-7+k*3); ctx.stroke(); }
    // single wide mask, not dual goggles
    ctx.beginPath(); ctx.ellipse(0,-13,11,4.2,0,0,6.28); outlineFill(ctx,'#5aa0aa',2.3);
    ell(ctx,-5,-13,3.6,2.4,'#c8f0f4',0); ell(ctx,5,-13,3.6,2.4,'#c8f0f4',0);
    // snorkel on the right
    ctx.save(); ctx.translate(14,-18); rr(ctx,-1.6,-11,3.2,15,1.5); outlineFill(ctx,teal,2); ell(ctx,0,-13,3.4,2.8,teal,2); ctx.restore();
    if(pose==='action'){
      ctx.save(); ctx.translate(20,-8); ctx.rotate(-0.45);
      rr(ctx,-4,-12,8,20,3); outlineFill(ctx,'#e8573f',2.4);
      ctx.beginPath(); ctx.moveTo(0,-12); ctx.quadraticCurveTo(6,-18,9,-16); ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.stroke();
      ctx.restore();
    } else holdGun(ctx,'flare',-0.25,{x:12,y:5});
  }
  ctx.restore();
}

function drawHosun(ctx,o){
  const v=o.view||'front', pose=o.pose||'idle';
  const fur='#f0a04a', stripe='#5a3a22', robe='#3a5a8a', sash='#c94a3a', hat='#2a2828';
  ctx.save();
  if(o.shadow!==false) softShadow(ctx,0,17,16,6,0.33);
  if(pose==='action') ctx.rotate(-0.08);
  function jeonrip(back){
    ctx.save(); ctx.translate(0,-26);
    ctx.beginPath(); ctx.ellipse(0,4,22,6.5,0,0,6.28); outlineFill(ctx,hat,3);
    rr(ctx,-9,-16,18,20,3); outlineFill(ctx,'#1a1818',3);
    // plain band only — no rank tassel
    ctx.fillStyle=sash; ctx.fillRect(-9,-2,18,4);
    ctx.restore();
  }
  if(v==='side'){
    ell(ctx,-5,16,5.2,3.4,'#4a2a18',2.2); ell(ctx,6,16,5.2,3.4,'#4a2a18',2.2);
    ctx.beginPath(); ctx.moveTo(-11,-2); ctx.lineTo(12,-2); ctx.lineTo(15,14); ctx.lineTo(-12,14); ctx.closePath(); outlineFill(ctx,robe,3);
    ctx.fillStyle=sash; ctx.fillRect(-8,4,18,4);
    ell(ctx,2,-13,14,13,fur,3); ell(ctx,10,-10,7,6,'#ffe8c8',2.2); ell(ctx,16,-9,2,1.6,INK,0);
    // ear
    ell(ctx,-2,-24,5.5,6,fur,2.4); ell(ctx,-2,-24,2.4,3,'#ffc2cf',0);
    ctx.strokeStyle=stripe; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,-18); ctx.lineTo(6,-12); ctx.stroke();
    ell(ctx,6,-14,2.3,3,INK,0); ell(ctx,5.4,-15.2,0.8,0.8,'#fff',0); smile(ctx,10,-8,2.2);
    jeonrip();
    if(pose==='action'){ ctx.save(); ctx.translate(16,0); ctx.rotate(-0.6); ell(ctx,8,0,6,5,fur,2.4); ctx.restore(); }
    else holdGun(ctx,'lever',0,{x:14,y:2});
  } else if(v==='back'){
    ell(ctx,-6,16,5.2,3.4,'#4a2a18',2.2); ell(ctx,6,16,5.2,3.4,'#4a2a18',2.2);
    ctx.beginPath(); ctx.moveTo(-13,-2); ctx.lineTo(13,-2); ctx.lineTo(16,14); ctx.lineTo(-16,14); ctx.closePath(); outlineFill(ctx,'#2e4a74',3);
    ctx.fillStyle=sash; ctx.fillRect(-14,4,28,4);
    ell(ctx,0,-13,15,13,fur,3);
    for(const s of[-1,1]){ ell(ctx,s*11,-24,5.5,6,fur,2.4); }
    jeonrip(true);
    ctx.save(); ctx.translate(14,2); ctx.rotate(-1.15); gunSprite(ctx,'lever'); ctx.restore();
  } else {
    ell(ctx,-6,16,5.4,3.5,'#4a2a18',2.2); ell(ctx,6,16,5.4,3.5,'#4a2a18',2.2);
    // robe
    ctx.beginPath(); ctx.moveTo(-14,-2); ctx.lineTo(14,-2); ctx.lineTo(18,14); ctx.lineTo(-18,14); ctx.closePath(); outlineFill(ctx,robe,3);
    // cross collar
    ctx.beginPath(); ctx.moveTo(0,-2); ctx.lineTo(-8,10); ctx.lineTo(-4,10); ctx.lineTo(0,2); ctx.lineTo(8,10); ctx.lineTo(12,10); ctx.closePath(); outlineFill(ctx,'#f0e6d4',2.2);
    ctx.fillStyle=sash; ctx.fillRect(-16,6,32,4.5);
    // sash knot
    ell(ctx,12,8,4,3.2,sash,2);
    ell(ctx,0,-14,15.5,14,fur,3);
    ell(ctx,0,-10,8,6,'#ffe8c8',0); ell(ctx,0,-8,2,1.6,INK,0);
    blush(ctx,0,-11,11);
    // cute stripes
    ctx.strokeStyle=stripe; ctx.lineWidth=2.2; ctx.lineCap='round';
    for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*12,-8); ctx.lineTo(s*8,-2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(s*11,-16); ctx.lineTo(s*7,-12); ctx.stroke(); }
    // ears under/beside hat
    for(const s of[-1,1]){ ell(ctx,s*12,-26,5.8,6.4,fur,2.6); ell(ctx,s*12,-26,2.6,3,'#ffc2cf',0); }
    faceEyes(ctx,5.5,-15,{}); smile(ctx,0,-6,2.6);
    jeonrip();
    if(pose==='action'){
      ctx.save(); ctx.translate(20,0); ctx.rotate(-0.5);
      ell(ctx,6,0,7,6,fur,2.6); ell(ctx,8,-2,2,2,'#ffe8c8',0);
      ctx.restore();
    } else holdGun(ctx,'lever',-0.3,{x:10,y:3});
  }
  ctx.restore();
}

function drawChorong(ctx,o){
  const v=o.view||'front', pose=o.pose||'idle';
  const blk='#2a2a32', white='#f7f2ea', rose='#e8b0a8', teal='#4a8a8a', glow='#ffe08a';
  ctx.save();
  if(o.shadow!==false) softShadow(ctx,0,16,13,5,0.28);
  // long stepped tail — always prominent
  ctx.save();
  if(v==='side') ctx.translate(-6,8);
  else if(v==='back') ctx.translate(0,10);
  else ctx.translate(-12,6);
  ctx.rotate(v==='back'?0.08:v==='side'?-0.55:-1.15);
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-7,8); ctx.lineTo(-5,34); ctx.lineTo(3,32); ctx.lineTo(6,8); ctx.closePath(); outlineFill(ctx,blk,2.6);
  ctx.fillStyle=white; ctx.fillRect(-5,12,6,3.5); ctx.fillRect(-4,22,6,3.5);
  ctx.restore();
  function lantern(x,y,lit){
    ctx.save(); ctx.translate(x,y);
    if(lit!==false){ const g=ctx.createRadialGradient(0,8,2,0,8,18); g.addColorStop(0,'rgba(255,220,120,.6)'); g.addColorStop(1,'rgba(255,220,120,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,8,18,0,6.28); ctx.fill(); }
    rr(ctx,-7,0,14,18,4); outlineFill(ctx,lit===false?'#d0c098':glow,2.4);
    ctx.strokeStyle='#c9a063'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(-4,5); ctx.lineTo(4,5); ctx.moveTo(-4,11); ctx.lineTo(4,11); ctx.stroke();
    rr(ctx,-8,-3,16,5,1.5); outlineFill(ctx,'#8a5a32',2);
    ctx.beginPath(); ctx.moveTo(0,-3); ctx.lineTo(0,-10); ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.stroke();
    ctx.restore();
  }
  if(v==='side'){
    ell(ctx,-2,15,3.8,2.6,blk,2); ell(ctx,5,15,3.8,2.6,blk,2);
    ctx.beginPath(); ctx.moveTo(-10,-2); ctx.lineTo(11,-2); ctx.lineTo(14,13); ctx.lineTo(-11,13); ctx.closePath(); outlineFill(ctx,white,3);
    ctx.beginPath(); ctx.moveTo(1,-2); ctx.lineTo(10,9); ctx.strokeStyle=rose; ctx.lineWidth=3; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0,3,9,8,-0.2,0,6.28); outlineFill(ctx,blk,2.6);
    ctx.globalAlpha=0.75; ell(ctx,1,2,4,3,teal,0); ctx.globalAlpha=1;
    ell(ctx,3,-12,11,11,blk,3); ell(ctx,8,-9,5,4,white,0);
    ctx.beginPath(); ctx.moveTo(12,-9); ctx.lineTo(20,-7); ctx.lineTo(12,-5); ctx.closePath(); outlineFill(ctx,'#f0d060',2);
    ell(ctx,6,-13,2.2,2.8,INK,0); ell(ctx,5.5,-14,0.7,0.7,'#fff',0);
    lantern(20,0,pose!=='action');
    if(pose!=='action') holdGun(ctx,'revolver',0,{x:12,y:5});
  } else if(v==='back'){
    ell(ctx,-4,15,3.8,2.6,blk,2); ell(ctx,4,15,3.8,2.6,blk,2);
    ctx.beginPath(); ctx.moveTo(-12,-2); ctx.lineTo(12,-2); ctx.lineTo(14,13); ctx.lineTo(-14,13); ctx.closePath(); outlineFill(ctx,rose,3);
    for(const s of[-1,1]){ ctx.beginPath(); ctx.ellipse(s*12,2,7,8,s*0.3,0,6.28); outlineFill(ctx,blk,2.6); }
    ell(ctx,0,-12,12,11,blk,3);
    lantern(-18,0,true);
    ctx.save(); ctx.translate(12,2); ctx.rotate(-1.1); gunSprite(ctx,'revolver'); ctx.restore();
  } else {
    ell(ctx,-5,15,4,2.8,blk,2.2); ell(ctx,5,15,4,2.8,blk,2.2);
    // ivory jeogori — main readable body
    ctx.beginPath(); ctx.moveTo(-13,-2); ctx.lineTo(13,-2); ctx.lineTo(16,13); ctx.lineTo(-16,13); ctx.closePath(); outlineFill(ctx,white,3);
    ctx.beginPath(); ctx.moveTo(0,-2); ctx.lineTo(10,8); ctx.lineWidth=3.2; ctx.strokeStyle=rose; ctx.lineCap='round'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8,6); ctx.quadraticCurveTo(16,10,13,16); ctx.lineWidth=2.6; ctx.stroke();
    // smaller wings, teal flash
    for(const s of[-1,1]){ ctx.beginPath(); ctx.ellipse(s*15,3,6.5,8,s*0.45,0,6.28); outlineFill(ctx,blk,2.6); ctx.globalAlpha=0.8; ell(ctx,s*14,2,3.2,2.2,teal,0); ctx.globalAlpha=1; }
    ell(ctx,0,-13,13,12,blk,3);
    ell(ctx,0,-9,8,5,white,0);
    blush(ctx,0,-10,8);
    ctx.beginPath(); ctx.moveTo(-3.5,-6); ctx.lineTo(0,-1); ctx.lineTo(3.5,-6); ctx.closePath(); outlineFill(ctx,'#f0d060',2);
    faceEyes(ctx,5,-14,{rx:2.3,ry:3}); smile(ctx,0,-5,2);
    if(pose==='action') lantern(0,-30,false);
    else { lantern(20,-4,true); holdGun(ctx,'revolver',-0.35,{x:8,y:3}); }
  }
  ctx.restore();
}


/* ---- v18-6: 군관 연이 (스토리 전용 주인공 · CHARS/CH_LIST 밖 → 대전·온라인에 안 나와요) ---- */
function drawYeoni(ctx,o){
  const pose=o.pose||'idle', ph=o.step||0, mv=!!o.moving, lg=mv?Math.sin(ph)*3:0;
  const coat='#3f5a8f', coat2='#2f4670', trim='#f4f4f0', hatc='#3a3a46', skin='#f3d6b6', hair='#2a2430', gold='#e0b040';
  ctx.save();
  if(o.shadow!==false) softShadow(ctx,0,17,16,6,0.33);
  if(pose==='action') ctx.rotate(-0.05);
  // 신발 (걷기 때 번갈아)
  ell(ctx,-6,15-Math.max(0,lg),5,3.4,'#2a2f45',2.2); ell(ctx,6,15-Math.max(0,-lg),5,3.4,'#2a2f45',2.2);
  // 말총머리 (뒤로 흔들)
  ctx.save(); ctx.translate(-9,-20); ctx.rotate(0.5+(mv?Math.sin(ph*2)*0.18:0)); ctx.beginPath(); ctx.ellipse(-3,6,4,10,0,0,6.28); outlineFill(ctx,hair,2.4); ctx.restore();
  // 철릭 (감색 상의 + 치마폭) · 흰 깃 · 금 허리띠
  ctx.beginPath(); ctx.moveTo(-14,15); ctx.quadraticCurveTo(-14,0,-9,-5); ctx.lineTo(9,-5); ctx.quadraticCurveTo(14,0,14,15); ctx.closePath(); outlineFill(ctx,coat,3);
  ctx.beginPath(); ctx.moveTo(-14,15); ctx.lineTo(-10,3); ctx.lineTo(10,3); ctx.lineTo(14,15); ctx.closePath(); outlineFill(ctx,coat2,2.2);
  ctx.fillStyle=gold; ctx.fillRect(-12.5,4.5,25,3); ctx.fillStyle=trim; ctx.fillRect(-13.5,9,27,2);
  ctx.beginPath(); ctx.moveTo(-8,-5); ctx.lineTo(0,5); ctx.lineTo(8,-5); ctx.lineWidth=2.8; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=1.8; ctx.strokeStyle=trim; ctx.stroke();
  // 머리
  ell(ctx,0,-17,14,13.4,skin,3);
  ctx.beginPath(); ctx.moveTo(-13,-20); ctx.quadraticCurveTo(-6,-13,0,-21); ctx.quadraticCurveTo(7,-13,13,-20); ctx.lineTo(13,-24); ctx.lineTo(-13,-24); ctx.closePath(); outlineFill(ctx,hair,2.2);
  if(o.blink>0&&o.blink<0.14){ ctx.strokeStyle=INK; ctx.lineWidth=2.2; for(const s of[-1,1]){ ctx.beginPath(); ctx.moveTo(s*5-3,-13); ctx.lineTo(s*5+3,-13); ctx.stroke(); } }
  else for(const s of[-1,1]){ ell(ctx,s*5,-13,2.3,3.2,INK,0); ell(ctx,s*5-0.7,-14.2,0.9,0.9,'#fff',0); }
  ell(ctx,-8,-9,3,2,'rgba(255,140,150,.5)',0); ell(ctx,8,-9,3,2,'rgba(255,140,150,.5)',0);
  ctx.strokeStyle=INK; ctx.lineWidth=1.8; ctx.beginPath(); ctx.arc(0,-8,2.4,0.2*Math.PI,0.8*Math.PI); ctx.stroke();
  // 전립 (회색 · 흰 갓끈 · 하늘색 깃)
  ctx.save(); ctx.translate(0,-27); ctx.beginPath(); ctx.ellipse(0,2,21,6,0,0,6.28); outlineFill(ctx,hatc,2.8);
  ctx.beginPath(); ctx.ellipse(0,-3,10,9,0,Math.PI,0); ctx.closePath(); outlineFill(ctx,hatc,2.8);
  ctx.beginPath(); ctx.moveTo(-11,3); ctx.quadraticCurveTo(0,10,11,3); ctx.lineWidth=2.6; ctx.strokeStyle=trim; ctx.stroke();
  ctx.save(); ctx.translate(9,-8); ctx.rotate(0.55); ctx.beginPath(); ctx.ellipse(0,-6,3.2,9,0,0,6.28); outlineFill(ctx,'#8fdcff',2); ctx.restore(); ctx.restore();
  ctx.restore();
}
const DRAW={yeoni:drawYeoni,jwi:drawJwi,sam:drawSam,ruby:drawRuby,hat:drawHat,gugu:drawGugu,dutum:drawDutum,narae:drawNarae,mul:drawMul,hosun:drawHosun,chorong:drawChorong};
function draw(c,id,opt){ const fn=DRAW[id]; if(!fn) return; NOGUN=!!(opt&&opt.noGun); MUTE++; try{ fn(c,opt||{}); } finally { NOGUN=false; MUTE--; } }
return {CHARS,CMAP,ERA,has:id=>!!DRAW[id],draw,gunSprite};
})();

/* ---- v12: 캐릭터 로스터 (주인공 판초 + 10명) · 특기(작은 능력치 치우침) ---- */
const CH_HERO={id:'hero',name:'판초 카우보이',short:'판초',era:'west',role:'균형',gun:'revolver',gunN:'리볼버',line:'오늘도 마을은 내가 지킨다!',skill:'기본기',skillD:'특별한 치우침 없이 고르게 강해요.',stats:{spd:3,hp:3,aim:3,melee:3,hide:3,boom:3}};
const CH_LIST=[CH_HERO].concat(HC.CHARS);
const CH_IDS=CH_LIST.map(c=>c.id);
// 대결·친구 대전·3대3에만 적용 (캠페인은 겉모습만). 숫자는 작게: 체력·속도 ±15% 이내
const CH_MOD={
  hero:{},
  jwi:{hp:0.9,spd:1.06,roll:0.24,rollCd:1.25,tip:'구르기가 짧고 잦아요 · 빠른 발'},
  sam:{hp:1.12,spd:0.95,dyn:0.8,tip:'체력 +12% · 폭탄 쿨 -20%'},
  ruby:{hp:0.95,spd:1.08,rlW:0.05,perfRoll:true,tip:'PERFECT 창이 넓고, 성공하면 구르기 쿨 초기화'},
  hat:{hp:0.95,spd:0.97,rlW:0.03,tip:'PERFECT 창 조금 넓게'},
  gugu:{hp:0.9,spd:1.08,roll:0.36,tip:'급강하: 구르기가 길고 멀리'},
  dutum:{hp:1.15,spd:0.92,dyn:0.8,tip:'체력 +15% · 폭탄 쿨 -20%'},
  narae:{hp:0.9,spd:1.04,roll:0.34,tip:'활공: 구르기가 길어요'},
  mul:{hp:1.0,spd:1.03,dyn:0.85,dynR:1.15,tip:'폭탄을 더 멀리 · 폭탄 쿨 -15%'},
  hosun:{hp:1.15,spd:0.92,stun:1.5,tip:'체력 +15% · 주먹 스턴 1.5배'},
  chorong:{hp:0.92,spd:1.0,rlW:0.06,tip:'PERFECT 창이 가장 넓어요'}
};
const CH_YEONI={id:'yeoni',name:'포도청 군관 연이',short:'연이',era:'joseon',role:'민첩 사수 (스토리 전용)',gun:'revolver',gunN:'편전',line:'같은 도둑을 쫓는 사이네요, 보안관!',skill:'편전 · 회피 걸음 · 포승줄',skillD:'빠르고 좁게 쏘는 짧은 활, 짧고 잦은 구르기, 포승줄로 적을 묶어요.',stats:{spd:4,hp:3,aim:4,melee:2,hide:3,boom:2}};
const CH_HAND={yeoni:'#f3d6b6',hero:'#ffe0c4',jwi:'#b8b1c2',sam:'#7fd38a',ruby:'#ffb36b',hat:'#f0d0b8',gugu:'#c8c0b8',dutum:'#c4894a',narae:'#6a7a8a',mul:'#9a6a48',hosun:'#ffb04a',chorong:'#3a3a48'};
function chOk(id){ return CH_IDS.includes(id)?id:'hero'; }
function chById(id){ return CH_LIST.find(c=>c.id===id)||(id==='yeoni'?CH_YEONI:CH_HERO); }
function myCh(){ return chOk(save.ch); }
function setMyCh(id){ save.ch=chOk(id); persist(); }
function chRand(rng){ const r=rng||Math.random; return CH_IDS[1+Math.floor(r()*(CH_IDS.length-1))]; }
function rlA(f){ return RL_A-((f&&f.rlW)||0); }
function rlB(f){ return RL_B+((f&&f.rlW)||0); }
// 전투원에 캐릭터 적용 (mods=false 면 겉모습만)
function chApply(f,id,mods){
  id=chOk(id); f.ch=id; if(mods===false) return f; const m=CH_MOD[id]||{};
  if(m.hp){ f.hpMax=Math.round(f.hpMax*m.hp); f.hp=f.hpMax; }
  if(m.spd) f.spd*=m.spd; if(m.roll) f.rollMax=m.roll; if(m.rollCd) f.rollCdMax=+(f.rollCdMax/m.rollCd).toFixed(3);
  if(m.dyn) f.dynMax*=m.dyn; f.rlW=m.rlW||0; f.dynR=m.dynR||1; f.stunM=m.stun||1; f.perfRoll=!!m.perfRoll; return f;
}
function chPerfect(f){ if(f&&f.perfRoll) f.rollCd=0; }

/* ---- 그리기: 게임 안 몸통 (총·팔은 drawHero 와 같은 방식으로 조준 방향에 그림) ---- */
function drawHeroCh(h,t,opts,id){
  const rolling=h.roll>0; const mv=Math.hypot(h.dx||0,h.dy||0); const moving=mv>0.1;
  const ph=(h.step||0); const sq=moving?Math.sin(ph*2)*0.06:Math.sin(t*3)*0.025;
  const blinkInv=h.inv>0&&!rolling&&Math.floor(t*24)%2===0;
  ctx.save(); ctx.translate(h.x,h.y);
  softShadow(ctx,0,15,17,6,0.35);
  if(rolling){ const f=1-h.roll/(h.rollMax||0.28); ctx.translate(0,-4-Math.sin(f*Math.PI)*6); ctx.rotate(f*-6.28*(h.rdx>=0?-1:1)); ctx.scale(0.9,0.9); }
  else { ctx.translate(0,moving?-Math.abs(Math.sin(ph))*2.4:0); ctx.scale(1-sq,1+sq); }
  if(blinkInv||(h.hurt>0&&Math.floor(t*30)%2===0)) ctx.globalAlpha*=0.6;
  const fl=h.hurt>0.18||(typeof HF_FLASH!=='undefined'&&HF_FLASH&&!(h.roll>0)); const left=Math.cos(h.aim||0)<0;
  ctx.save(); if(left) ctx.scale(-1,1); if(fl&&!LOWCH()) ctx.filter=(typeof HF_FLASH!=='undefined'&&HF_FLASH)?'brightness(6) saturate(0)':'brightness(2.2)';
  HC.draw(ctx,id,{view:'front',pose:(h.punchT>0?'action':'idle'),shadow:false,noGun:true,step:ph,moving:moving,blink:h.blink});
  ctx.restore();
  { const LK=opts.look!==undefined?opts.look:h.look; if(LK) drawLookOv(LK); }
  const gun=opts.gun||'revolver', hand=CH_HAND[id]||'#ffe0c4';
  if(id==='yeoni'){ if(!rolling) yeoniBow(h); ctx.restore(); return; }
  if(!rolling){ ctx.save(); ctx.translate(0,3); const a=h.aim||0; const flp=Math.cos(a)<0; ctx.rotate(a); ctx.translate(-(h.recoil||0)*4,0); if(flp) ctx.scale(1,-1);
    if(opts.glow){ ctx.shadowColor=opts.glow; ctx.shadowBlur=10*scale*dpr; }
    if(gun==='gat') HW.setSpin(h.spinPh||0);
    if(gun==='dual'||gun==='twin'){ ctx.save(); ctx.translate(-2,-7); gunSprite(gun); ell(2,1,4,4,hand,2.2); ctx.restore(); ctx.save(); ctx.translate(0,5); gunSprite(gun); ell(2,1,4.4,4.2,hand,2.4); ctx.restore(); }
    else { gunSprite(gun); ell(2,1,4.6,4.4,hand,2.4); } ctx.restore(); }
  ctx.restore();
}
// 편전(짧은 활): 조준 방향으로 · 쏜 직후 시위가 당겨졌다 놓여요
function yeoniBow(h){ ctx.save(); ctx.translate(0,3); const a=h.aim||0, flp=Math.cos(a)<0; ctx.rotate(a); if(flp) ctx.scale(1,-1);
  const ld=Math.max(0,Math.min(1,h.recoil||0)), sx=9-4*(1-ld); // 쏜 직후(ld=1) 시위가 튕겨 앞으로 · 다시 당겨져요
  ctx.beginPath(); ctx.moveTo(9,-13); ctx.quadraticCurveTo(24,0,9,13); ctx.lineWidth=5.2; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=3; ctx.strokeStyle='#e8c88a'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9,-13); ctx.lineTo(sx,0); ctx.lineTo(9,13); ctx.lineWidth=1.4; ctx.strokeStyle='#fff'; ctx.stroke();
  if(ld<0.3){ ctx.beginPath(); ctx.moveTo(sx,0); ctx.lineTo(31,0); ctx.lineWidth=2.4; ctx.strokeStyle=INK; ctx.stroke(); ctx.lineWidth=1.2; ctx.strokeStyle='#d8c6a0'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(31,0); ctx.lineTo(27,-2.8); ctx.lineTo(27,2.8); ctx.closePath(); ctx.fillStyle='#8fdcff'; ctx.fill(); ctx.lineWidth=1; ctx.strokeStyle=INK; ctx.stroke(); }
  ell(15,0,4.4,4.2,'#f3d6b6',2.2); ell(sx,0,3.6,3.4,'#f3d6b6',2); ctx.restore(); }
function LOWCH(){ return !!(save&&save.lowfx); }

/* ---- 초상 (선택 화면용, 캐시) ---- */
const chImgs={};
function chImg(id,big){ const k=id+(big?'B':''); if(chImgs[k]) return chImgs[k]; const w=big?96:64, h=big?110:76; const [c,x]=mkCanvas(w,h,2);
  withCtx(x,()=>{ const g=ctx.createRadialGradient(w/2,h*0.5,4,w/2,h*0.5,w*0.7); g.addColorStop(0,'#fffbe8'); g.addColorStop(1,'#f3dfb0'); ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
    ctx.save(); ctx.translate(w/2,h*0.72); const s=big?1.45:1.0; ctx.scale(s,s);
    if(id==='hero') drawHero({x:0,y:0,aim:-0.35,dx:0,dy:0,roll:0,inv:0,hurt:0,blink:1,recoil:0,step:0},0,{gun:'revolver',ch:'hero'});
    else HC.draw(ctx,id,{view:'front',pose:'idle',shadow:true}); ctx.restore(); });
  chImgs[k]=c.toDataURL(); return chImgs[k]; }
// 작은 캐릭터 고르기 줄 (대결·친구 대전·3대3 로비 공용). attr: data 속성 이름
function chChips(cur,attr){ let h='<div class="chips chrow">'; for(const c of CH_LIST) h+='<button class="chip chc'+(cur===c.id?' on':'')+'" data-'+attr+'="'+c.id+'" title="'+c.name+' · '+c.role+'"><img src="'+chImg(c.id)+'"><span>'+c.short+'</span></button>'; return h+'</div>'; }
function chStatTxt(c){ const s=c.stats; return '기동 '+s.spd+' · 체력 '+s.hp+' · 사격 '+s.aim+' · 근접 '+s.melee+' · 은신 '+s.hide+' · 폭파 '+s.boom; }
function chInfo(id){ const c=chById(id), m=CH_MOD[c.id]||{}; return c.name+' · '+c.role+' · 특기 「'+c.skill+'」 '+(m.tip||c.skillD); }

/* ---- 메뉴: 캐릭터 고르기 ---- */
function showChSelect(back){
  SC='chsel'; setTip(''); const cur=myCh(); const c=chById(cur);
  let h='<div class="hdr" style="font-size:17px;margin:0">캐릭터를 골라요 · 대결 · 친구 대전 · 3대3에 함께 나가요</div><div class="chgrid">';
  for(const q of CH_LIST){ const e=HC.ERA[q.era]; h+='<button class="rv chcard'+(cur===q.id?' on':'')+'" data-ch="'+q.id+'"><img src="'+chImg(q.id)+'"><b>'+q.short+'</b><small style="color:#261910">'+q.role+'</small><small class="era" style="background:'+(e?e.c:'#e8c36a')+'">'+(e?e.n:'서부')+'</small></button>'; }
  h+='</div><div class="row" style="align-items:center;gap:8px;max-width:780px;width:100%;margin:0"><div class="chbig"><img src="'+chImg(cur,true)+'"></div><div class="wmini chdesc" id="chInfo" style="flex:1;text-align:left"><b style="font-size:14px">'+c.name+'</b> · '+c.role+' · 기본 총 '+(VG[c.gun]?VG[c.gun].name:c.gunN)+'<br>「'+c.line+'」<br>특기 <b>'+c.skill+'</b>: '+((CH_MOD[c.id]||{}).tip||c.skillD)+'<br><span style="opacity:.8">'+chStatTxt(c)+'</span></div>'+
     '<div class="chbtns"><button class="big" id="chGo">이 캐릭터로!</button><button class="big sm" id="chGun">기본 총도 같이</button></div></div>';
  showOv(h,'center');
  ov.querySelectorAll('[data-ch]').forEach(el=>el.onclick=()=>{ setMyCh(el.dataset.ch); sfx.click(); showChSelect(back); });
  $('chGo').onclick=()=>{ sfx.click(); (back||showModes)(); };
  $('chGun').onclick=()=>{ const g=chById(myCh()).gun; save.vs.sel=Object.assign(save.vs.sel||vsDefaults(),{gun:g}); save.vs.gun=g; persist(); sfx.click(); (back||showModes)(); };
}
window.__ch={CH_YEONI,CH_LIST,CH_IDS,CH_MOD,chApply,chOk,chById,myCh,setMyCh,chImg,chRand,showChSelect,rlA,rlB,HC,drawHeroCh,get save(){ return save; }};
