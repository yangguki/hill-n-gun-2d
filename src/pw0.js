/* v6: 무기 연출 모듈 (HW) — 디자인 fx.js 에서 가져온 코드 그림 (ctx 를 첫 인자로 받음) */
const HW=(()=>{
const LOW=()=>!!(typeof save!=='undefined'&&save&&save.lowfx);
let GATP=0; const gatYs=()=>[0,1,2].map(i=>Math.sin(GATP+i*2.094)*5.5).sort((a,b)=>a-b);
const INK='#261910';
const FONT='"Jua","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic","WenQuanYi Micro Hei",sans-serif';
const RAR={
  base:{n:'기본',c:'#e8c36a',g:'232,195,106',rk:0,bg:'#5a4028'},
  rare:{n:'레어',c:'#5ab4ff',g:'90,180,255',rk:1,bg:'#24364a'},
  epic:{n:'에픽',c:'#c78bff',g:'199,139,255',rk:2,bg:'#3a2450'},
  legend:{n:'전설',c:'#ffc93a',g:'255,201,58',rk:3,bg:'#4a3818'},
  alien:{n:'외계',c:'#7affe0',g:'122,255,224',rk:4,bg:'#16343a'}
};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const rand=(a,b)=>a+Math.random()*(b-a);
const seeded=s=>{ let seed=s||1; return ()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; }; };
function rr(ctx,x,y,w,h,r){ r=Math.min(r||0,w/2,h/2); ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function outlineFill(ctx,fill,lw){ ctx.lineJoin='round'; ctx.lineCap='round'; ctx.lineWidth=lw||3; ctx.strokeStyle=INK; ctx.fillStyle=fill; ctx.fill(); ctx.stroke(); }
function ell(ctx,x,y,rx,ry,fill,lw,rot){ ctx.beginPath(); ctx.ellipse(x,y,rx,ry,rot||0,0,6.2832); if(lw===0){ ctx.fillStyle=fill; ctx.fill(); } else outlineFill(ctx,fill,lw); }
function starPath(ctx,x,y,r,rot){ ctx.beginPath(); for(let i=0;i<10;i++){ const a=(rot||0)+i*Math.PI/5-Math.PI/2, q=i%2?r*0.45:r; ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q);} ctx.closePath(); }
function T(ctx,s,x,y,size,fill,align,lw){ ctx.font='800 '+size+'px '+FONT; ctx.textAlign=align||'left'; ctx.textBaseline='middle'; ctx.lineJoin='round'; if(lw!==0){ ctx.lineWidth=lw||4; ctx.strokeStyle=INK; ctx.strokeText(s,x,y);} ctx.fillStyle=fill||'#fff'; ctx.fillText(s,x,y); }
function softShadow(ctx,x,y,rx,ry,a){ const aa=a||0.34; ctx.save(); ctx.translate(x+rx*0.18,y+ry*0.12); ctx.scale(1,ry/Math.max(1,rx)); const g=ctx.createRadialGradient(0,0,0,0,0,rx); g.addColorStop(0,'rgba(72,36,16,'+aa+')'); g.addColorStop(0.62,'rgba(72,36,16,'+(aa*0.5)+')'); g.addColorStop(1,'rgba(72,36,16,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,rx,0,6.28); ctx.fill(); ctx.restore(); }
function glow(ctx,x,y,r,rgb,a){ if(LOW()) return; const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,'rgba('+rgb+','+(a==null?0.7:a)+')'); g.addColorStop(0.45,'rgba('+rgb+','+(a==null?0.28:a*0.4)+')'); g.addColorStop(1,'rgba('+rgb+',0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,6.28); ctx.fill(); }
function glowEll(ctx,x,y,rx,ry,rgb,a){ ctx.save(); ctx.translate(x,y); ctx.scale(1,ry/rx); glow(ctx,0,0,rx,rgb,a); ctx.restore(); }

const WEAPONS=[
  {id:'revolver',name:'리볼버',rar:'base',look:'revolver',tag:'균형 6연발',
    dmg:20,rate:3.0,mag:6,reload:1.3,range:380,spd:520,pellets:1,spread:0.025,ammo:'무한(기본)',
    special:'딱 떨어지는 기본기. 가까이도 멀리도 무난합니다.',
    sound:'딱-탕, 짧고 마른 금속음',
    shake:1.6,flash:'따뜻한 노란 섬광, 아주 짧음',
    muzzle:'작은 노란 별 화염',proj:'크림색 탄환',trail:'짧은 노란 잔광',impact:'먼지 퍼프와 작은 불꽃',
    fx:'bullet',col:'#fff7b0',acc:'#ffd75a'},
  {id:'shotgun',name:'샷건',rar:'base',look:'shotgun',tag:'근거리 산탄',
    dmg:12,rate:1.3,mag:2,reload:1.25,range:210,spd:480,pellets:5,spread:0.30,ammo:'무한(기본)',fall:true,
    special:'5발이 부채로 퍼지고, 멀수록 피해가 줄어듭니다.',
    sound:'퍼억! 둔탁한 한 방',
    shake:3.5,flash:'주황 섬광, 한순간 화면이 밝아짐',
    muzzle:'넓고 큰 주황 화염',proj:'여러 개의 굵은 펠릿',trail:'짧은 부채 잔광',impact:'먼지와 파편이 넓게 터짐',
    fx:'pellets',col:'#ffe3a0',acc:'#ff9a5c'},
  {id:'rifle',name:'라이플',rar:'base',look:'rifle',tag:'장거리 한 방',
    dmg:44,rate:1.05,mag:4,reload:1.9,range:560,spd:760,pellets:1,spread:0.008,ammo:'무한(기본)',
    special:'느리고 정확합니다. 멀리서 큰 피해를 줍니다.',
    sound:'탕—! 날카로운 메아리',
    shake:3.0,flash:'흰 섬광, 짧게',
    muzzle:'가늘고 긴 흰 화염',proj:'얇고 빠른 예광탄',trail:'긴 흰 직선 궤적',impact:'작은 별 스파크',
    fx:'tracer',col:'#fff8d8',acc:'#cfe4ff'},
  {id:'dual',name:'쌍권총',rar:'base',look:'dual',tag:'빠른 연사',
    dmg:9,rate:6.5,mag:12,reload:1.35,range:290,spd:540,pellets:1,spread:0.08,ammo:'무한(기본)',burst:4,
    special:'좌우로 번갈아 쏘며 4연발로 두드립니다.',
    sound:'타타타탁, 가벼운 연타',
    shake:1.2,flash:'노란 점멸이 빠르게',
    muzzle:'좌우로 엇갈리는 작은 화염',proj:'작은 노란 탄환 두 줄',trail:'짧은 점선 잔광',impact:'작은 불꽃이 잇따라',
    fx:'dual',col:'#fff3a0',acc:'#e0b870'},
  {id:'lever',name:'레버액션',rar:'base',look:'lever',tag:'중거리 정통파',
    dmg:24,rate:2.0,mag:7,reload:1.6,range:430,spd:640,pellets:1,spread:0.02,ammo:'무한(기본)',
    special:'레버를 당기는 리듬. 리볼버보다 세고 라이플보다 빠릅니다.',
    sound:'턱-탕, 레버 금속음 뒤에 발사',
    shake:2.0,flash:'노란 섬광',
    muzzle:'중간 크기 황동 화염',proj:'황동빛 탄환',trail:'중간 길이 금빛 잔광',impact:'먼지와 노란 스파크',
    fx:'bullet',col:'#ffe19a',acc:'#c9a063'},
  {id:'flare',name:'조명탄총',rar:'base',look:'flare',tag:'터지는 불꽃탄',
    dmg:14,rate:1.0,mag:3,reload:1.5,range:330,spd:340,pellets:1,spread:0.02,ammo:'무한(기본)',aoe:true,
    special:'맞거나 땅에 떨어지면 터지고, 잠시 불이 남아 주변을 밝힙니다. 화상처럼 보이지 않게, 따뜻한 빛과 잔불로만 그립니다.',
    sound:'슝— 펑! 휘파람 다음 터지는 소리',
    shake:2.5,flash:'주황 빛으로 한순간 밤이 낮처럼',
    muzzle:'풍성한 주황 꽃 화염',proj:'굵은 불씨 탄',trail:'연기와 불티가 길게',impact:'둥근 불꽃 폭발과 남는 빛',
    fx:'flare',col:'#ff9a5c',acc:'#ffe34c'},
  {id:'steel',name:'강철 레버',rar:'rare',look:'lever',skin:'steel',tag:'차갑고 단단한 레버',
    dmg:29,rate:2.4,mag:8,reload:1.36,range:473,spd:640,pellets:1,spread:0.018,ammo:21,
    special:'레버액션보다 세고 빠르며, 탄환이 푸른 강철빛입니다.',
    sound:'캉-탕, 차갑게 울리는 강철음',
    shake:2.2,flash:'하얀-하늘색 섬광',
    muzzle:'흰 중심의 푸른 화염',proj:'은청 예광탄',trail:'곧은 푸른 잔광',impact:'푸른 파편 스파크',
    fx:'bullet',col:'#d8f0ff',acc:'#5ab4ff'},
  {id:'silver',name:'은빛 샷건',rar:'rare',look:'shotgun',skin:'silver',tag:'차가운 산탄',
    dmg:14,rate:1.5,mag:3,reload:1.06,range:220,spd:500,pellets:5,spread:0.28,ammo:14,fall:true,
    special:'은빛 펠릿 5발. 장전이 빠르고 탄창이 한 발 더 큽니다.',
    sound:'샤캉! 금속이 스치는 산탄',
    shake:3.6,flash:'은백 섬광',
    muzzle:'은백 부채 화염',proj:'은빛 펠릿',trail:'푸른 흰 부채 잔광',impact:'차가운 파편과 반짝임',
    fx:'pellets',col:'#e8f2ff',acc:'#9ec9ff'},
  {id:'gold',name:'황금 리볼버',rar:'epic',look:'revolver',skin:'gold',tag:'화려한 6연발',
    dmg:27,rate:3.75,mag:6,reload:1.04,range:437,spd:560,pellets:1,spread:0.02,ammo:24,
    special:'더 세고 빠른 리볼버. 총구에 금빛 고리가 퍼집니다.',
    sound:'쨍-탕, 밝고 높은 황금음',
    shake:2.0,flash:'금빛 섬광과 짧은 반짝이',
    muzzle:'금 별과 고리 화염',proj:'굵은 금색 탄환',trail:'반짝이는 금 잔광',impact:'금 별이 터짐',
    fx:'goldBullet',col:'#ffe34c',acc:'#ffc93a'},
  {id:'storm',name:'폭풍 샷건',rar:'epic',look:'shotgun',skin:'storm',tag:'번개 산탄 7발',
    dmg:14,rate:1.69,mag:4,reload:1.0,range:231,spd:520,pellets:7,spread:0.32,ammo:20,fall:true,
    special:'펠릿이 7발로 늘고, 맞으면 짧은 충격파와 전기 불꽃이 퍼집니다.',
    sound:'콰광— 지직! 천둥과 스파크',
    shake:4.2,flash:'보라-흰 번쩍, 조금 더 김',
    muzzle:'보라 번개 화염',proj:'전기 띤 남색 펠릿',trail:'지그재그 전기 잔광',impact:'충격파 고리와 전격',
    fx:'storm',col:'#c8b8ff',acc:'#8a6cff'},
  {id:'snipe',name:'저격 라이플',rar:'epic',look:'rifle',skin:'snipe',tag:'멀리 꿰뚫는 한 발',
    dmg:59,rate:1.26,mag:5,reload:1.52,range:644,spd:820,pellets:1,spread:0.006,ammo:12,
    special:'조준경 빛이 깜빡인 뒤 가느다란 보라 예광이 날아갑니다.',
    sound:'슈웅— 탕. 바람 가르는 소리 다음 한 방',
    shake:3.4,flash:'흰-보라 섬광, 짧게 화면이 수축하는 느낌',
    muzzle:'가늘고 긴 보라-흰 화염',proj:'바늘처럼 얇은 예광',trail:'매우 긴 직선, 끝에 잔상',impact:'또렷한 별 섬광',
    fx:'snipe',col:'#f0e8ff',acc:'#c78bff'},
  {id:'twin',name:'황금 쌍권총',rar:'legend',look:'dual',skin:'twin',tag:'금빛 연타',
    dmg:11,rate:8.1,mag:18,reload:1.08,range:348,spd:580,pellets:1,spread:0.07,ammo:48,burst:4,
    special:'전설답게 반짝이 궤적이 남고, 연사가 더 빠르며 탄약이 넉넉합니다.',
    sound:'챙챙챙챙, 밝은 금빛 연타',
    shake:1.6,flash:'금 점멸이 화면을 두드림',
    muzzle:'쌍으로 터지는 금 별 화염',proj:'금 탄환 두 줄기',trail:'반짝이 점선',impact:'금 별 소나기',
    fx:'twin',col:'#ffe34c',acc:'#ffc93a'},
  {id:'gat',name:'미니 개틀링',rar:'legend',look:'gat',skin:'gat',tag:'회전 다연장',
    dmg:8,rate:12.3,mag:36,reload:1.15,range:319,spd:600,pellets:1,spread:0.10,ammo:72,burst:6,
    special:'총열이 돌며 탄막을 뿌립니다. 권장 실루엣은 쌍권총이 아닌 회전 총신입니다.',
    sound:'두두두두두, 낮게 울리는 회전음과 탄막',
    shake:2.8,flash:'연속 주황-금 섬광, 쏘는 동안 화면이 살짝 떨림',
    muzzle:'회전하는 여러 총구 화염',proj:'촘촘한 금-주황 탄막',trail:'여러 줄의 짧은 잔광',impact:'연속 타격 스파크',
    fx:'gat',col:'#ffd48a',acc:'#ffc93a'},
  {id:'orb',name:'별방울 튕김총',rar:'alien',look:'orb',tag:'통통 튀는 플라즈마',
    dmg:16,rate:1.5,mag:5,reload:1.4,range:280,spd:280,pellets:1,spread:0.02,ammo:12,bounces:3,
    special:'별빛 구슬이 엄폐와 벽에 3번까지 튕깁니다. 튕길 때마다 피해 80%. 같은 대상은 짧은 간격 뒤에 다시 맞을 수 있습니다.',
    sound:'뽀글— 통, 통, 팡! 물방울이 튕기다 터지는 소리',
    shake:1.8,flash:'청록 파동이 부드럽게 한 번',
    muzzle:'비눗방울처럼 퍼지는 고리',proj:'청록-분홍 별방울',trail:'작은 방울 점선',impact:'물결 고리와 반짝이',
    fx:'orb',col:'#7affe0',acc:'#ff9ad8'},
  {id:'hole',name:'꼬마 별구멍포',rar:'alien',look:'hole',tag:'끌어당기는 소용돌이',
    dmg:10,rate:0.7,mag:2,reload:1.8,range:300,spd:200,pellets:1,spread:0,ammo:5,wellR:72,wellT:1.2,
    special:'느린 소용돌이 탄이 도착하면 약 1.2초 중력우물이 생깁니다. 사람과 탄환을 끌어당긴 뒤 부드럽게 오므라들며 추가 피해 12. 우물은 한 번에 하나만. 사탕 같은 은하 소용돌이로 그립니다.',
    sound:'우우웅… 쏙. 낮게 빨려 들어가는 소리',
    shake:2.0,flash:'가장자리가 잠깐 어두워지고 보라 섬광',
    muzzle:'안으로 빨려 들어가는 듯한 역방향 화염',proj:'금테를 두른 보랏빛 소용돌이',trail:'휘는 별 잔상',impact:'발밑 우물과 오므라드는 고리',
    fx:'hole',col:'#c9a6ff',acc:'#5a2a8a'},
  {id:'crystal',name:'수정 메아리총',rar:'alien',look:'crystal',tag:'튕기는 수정 조각',
    dmg:13,rate:2.0,mag:8,reload:1.3,range:360,spd:520,pellets:2,spread:0.12,ammo:16,ricochet:3,
    special:'수정 조각 2발이 최대 3번 튕깁니다. 한 번 튕긴 뒤 피해 +25%(메아리).',
    sound:'띵— 띵, 챙! 유리종과 수정이 부딪히는 소리',
    shake:1.7,flash:'짧은 무지개 가장자리 섬광',
    muzzle:'각진 프리즘 폭발',proj:'육각 분홍-라일락 수정',trail:'꺾인 기하 잔상',impact:'조각이 빛가루로 흩어짐',
    fx:'crystal',col:'#f3c8ff',acc:'#b48cff'},
  {id:'goo',name:'우주 젤리총',rar:'alien',look:'goo',tag:'느려지는 젤리',
    dmg:9,rate:1.6,mag:6,reload:1.35,range:260,spd:300,pellets:1,spread:0.04,ammo:14,slow:0.4,puddleT:2.4,
    special:'출렁이는 젤리가 땅에 퍼져 약 2.4초 동안 이동과 구르기를 40% 느리게 합니다. 웅덩이 위는 초당 3의 작은 피해. 말랑한 사탕 젤리로 그립니다.',
    sound:'찌익— 푸슥, 말랑한 착지',
    shake:1.0,flash:'연두빛 물컹, 거의 흔들리지 않음',
    muzzle:'젤리가 뽀개지는 팝',proj:'일렁이는 연두 방울',trail:'떨어지는 방울 점선',impact:'splat 웅덩이와 젤리 테두리',
    fx:'goo',col:'#b6ff6a',acc:'#7ad93a'},
  {id:'beam',name:'별빛 광선총',rar:'alien',look:'beam',tag:'한줄기 빛창',
    dmg:22,rate:0.95,mag:4,reload:1.6,range:520,spd:9999,pellets:1,spread:0,ammo:8,beamT:0.28,
    special:'0.28초 펄스 광선입니다. 짧은 빛창이 한 번 지나가며 선 위의 상대를 맞춥니다. 쏘는 동안 조준이 조금 느려집니다.',
    sound:'지이잉— 샤아악, 높은 과학 소리',
    shake:2.4,flash:'흰-청록 섬광, 열이 아지랑이처럼',
    muzzle:'밝은 흰-청록 원뿔',proj:'중심은 하양, 가장자리는 자홍인 빛줄기',trail:'빔 자체와 반짝이',impact:'끝점 큰 꽃 폭발',
    fx:'beam',col:'#f5ffff',acc:'#ff7ad2'},
  {id:'ufo',name:'꼬마 접시 소환기',rar:'alien',look:'ufo',tag:'따라가는 꼬마 UFO',
    dmg:8,rate:0.5,mag:1,reload:1.7,range:340,spd:220,pellets:1,spread:0,ammo:3,zaps:4,droneT:4.0,
    special:'작은 접시가 목표 위에 4초간 머물며 4번 찌릿 광선을 쏩니다. 사람당 접시 1대. 접시는 주먹이나 총에 맞으면 날아가 버리게 할 수 있습니다(선택).',
    sound:'삐요요요— 찌릿, 만화 같은 비행음',
    shake:1.3,flash:'작은 레이더 점멸',
    muzzle:'순간이동처럼 퍼지는 고리',proj:'날아가는 꼬마 접시',trail:'점선 궤도 고리',impact:'목표 머리 위 찌릿 스파크',
    fx:'ufo',col:'#c8ffe8',acc:'#7affe0'}
];
const WMAP=Object.fromEntries(WEAPONS.map(w=>[w.id,w]));
function wep(id){ return WMAP[id]; }

function gunSprite(ctx,id){
  const w=WMAP[id]||{look:id,skin:id};
  const look=w.look||id, skin=w.skin||'';
  if(look==='revolver'){
    const body=skin==='gold'?'#ffd24a':'#c9a063', bar=skin==='gold'?'#ffe9a0':'#8aa0b8', cyl=skin==='gold'?'#fff3a0':'#ffd75a', grip=skin==='gold'?'#b86a28':'#9a6a3a';
    rr(ctx,2,-4,12,8,3); outlineFill(ctx,body,2.6); rr(ctx,10,-4.5,16,6,2.5); outlineFill(ctx,bar,2.6);
    ell(ctx,9,-1,5,5.5,cyl,2.4); rr(ctx,-1,2,7,10,3); outlineFill(ctx,grip,2.6);
    if(skin==='gold'){ starPath(ctx,18,-8,4,0); outlineFill(ctx,'#fff3a0',1.4); }
  } else if(look==='shotgun'){
    const wood=skin==='storm'?'#3a2a55':skin==='silver'?'#9aa8b8':'#a8703c';
    const bar=skin==='storm'?'#6a5a90':skin==='silver'?'#d8e2ee':'#8aa0b8';
    const band=skin==='storm'?'#c78bff':skin==='silver'?'#eef4ff':'#c9a063';
    rr(ctx,-4,-3,16,9,3); outlineFill(ctx,wood,2.6);
    rr(ctx,10,-5,24,4.2,2); outlineFill(ctx,bar,2.4);
    rr(ctx,10,-0.5,24,4.2,2); outlineFill(ctx,bar,2.4);
    rr(ctx,8,-1,6,6,2); outlineFill(ctx,band,2.2);
    if(skin==='storm'){ for(const yy of[-6,4]){ ctx.beginPath(); ctx.moveTo(16,yy); ctx.lineTo(20,yy-3); ctx.lineTo(24,yy); ctx.lineTo(28,yy-3); ctx.strokeStyle='#d8c8ff'; ctx.lineWidth=1.4; ctx.stroke(); } }
    if(skin==='silver'){ ctx.fillStyle='rgba(255,255,255,.55)'; ctx.fillRect(14,-4.2,16,1.6); }
  } else if(look==='rifle'){
    const wood=skin==='snipe'?'#4a3a60':'#a8703c', bar=skin==='snipe'?'#6a7a99':'#7f93aa', sc=skin==='snipe'?'#3a2a50':'#4a5568';
    rr(ctx,-6,-3,18,8,3); outlineFill(ctx,wood,2.6);
    rr(ctx,10,-3.4,skin==='snipe'?36:32,5.6,2.4); outlineFill(ctx,bar,2.6);
    rr(ctx,16,-8.5,12,4.5,2); outlineFill(ctx,sc,2.2);
    ell(ctx,18,-6.2,1.8,1.8,skin==='snipe'?'#e0b0ff':'#bfe4ff',0);
    if(skin==='snipe'){ ell(ctx,22,-10,3.2,3.2,'#c78bff',1.6); ell(ctx,22,-10,1.2,1.2,'#fff',0); }
  } else if(look==='dual'){
    const body=skin==='twin'?'#ffd24a':'#e0b870', bar=skin==='twin'?'#fff0b0':'#c4d2e0', grip=skin==='twin'?'#b86a28':'#7a5232';
    rr(ctx,1,-3.5,10,7,3); outlineFill(ctx,body,2.4); rr(ctx,8,-3.5,13,5,2); outlineFill(ctx,bar,2.4); rr(ctx,0,2,6,8,3); outlineFill(ctx,grip,2.4);
    if(skin==='twin'){ starPath(ctx,14,-8,3.2,0); outlineFill(ctx,'#fff3a0',1.2); }
  } else if(look==='lever'){
    const wood=skin==='steel'?'#5a6a78':'#b97a48', bar=skin==='steel'?'#c5d4e4':'#9a8a6a', band=skin==='steel'?'#8ad0ff':'#c9a063';
    rr(ctx,-6,-3,16,8,3); outlineFill(ctx,wood,2.6);
    rr(ctx,8,-3.6,30,5.6,2.4); outlineFill(ctx,bar,2.6);
    rr(ctx,8,1.5,26,3.4,1.6); outlineFill(ctx,band,2);
    ctx.beginPath(); ctx.ellipse(4,8,5,4,0,0,6.28); ctx.lineWidth=2.6; ctx.strokeStyle=skin==='steel'?'#8ad0ff':INK; ctx.stroke();
    if(skin==='steel'){ ctx.fillStyle='rgba(180,230,255,.5)'; ctx.fillRect(14,-3,16,1.5); }
  } else if(look==='flare'){
    rr(ctx,0,-3,10,8,3); outlineFill(ctx,'#e86a4a',2.6);
    rr(ctx,8,-6,18,11,5); outlineFill(ctx,'#ff9a5c',2.6);
    ell(ctx,26,-0.5,3,5,'#ffe34c',2);
    rr(ctx,0,2,7,10,3); outlineFill(ctx,'#8a5a38',2.6);
  } else if(look==='gat'){
    rr(ctx,-8,-2,14,9,3); outlineFill(ctx,'#b97a48',2.4);
    rr(ctx,4,-6,16,14,3); outlineFill(ctx,'#ffd24a',2.6);
    for(const yy of gatYs()){ rr(ctx,18,yy-2,22,4,1.6); outlineFill(ctx,'#c9a063',2); }
    rr(ctx,6,8,10,7,2); outlineFill(ctx,'#8a5a28',2.2);
    ell(ctx,12,-1,3,3,'#fff3a0',1.6);
  } else if(look==='orb'){
    rr(ctx,-2,2,8,10,3); outlineFill(ctx,'#7a5232',2.4);
    ell(ctx,10,-1,10,9,'#245a58',2.6);
    ell(ctx,10,-3,6,5,'#7affe0',2);
    ell(ctx,8,-5,2,2,'#fff',0);
    rr(ctx,18,-4,10,7,3); outlineFill(ctx,'#3a8a80',2.4);
    ell(ctx,28,-0.5,3.5,4,'#ff9ad8',2);
  } else if(look==='hole'){
    rr(ctx,-6,1,10,10,3); outlineFill(ctx,'#6a4a32',2.4);
    rr(ctx,2,-4,12,10,3); outlineFill(ctx,'#3a2a55',2.6);
    ctx.beginPath(); ctx.moveTo(14,-8); ctx.lineTo(30,-12); ctx.lineTo(30,10); ctx.lineTo(14,6); ctx.closePath(); outlineFill(ctx,'#5a3a80',2.4);
    ell(ctx,24,-1,5,5,'#1a1028',2);
    ctx.strokeStyle='#ffd24a'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(24,-1,3,0.2,4.2); ctx.stroke();
  } else if(look==='crystal'){
    rr(ctx,-4,2,8,9,3); outlineFill(ctx,'#8a6a9a',2.3);
    ctx.beginPath(); ctx.moveTo(0,-6); ctx.lineTo(10,-12); ctx.lineTo(22,-4); ctx.lineTo(32,-8); ctx.lineTo(34,0); ctx.lineTo(22,6); ctx.lineTo(8,6); ctx.closePath(); outlineFill(ctx,'#e8b0ff',2.5);
    ctx.beginPath(); ctx.moveTo(10,-12); ctx.lineTo(16,-2); ctx.lineTo(22,-4); ctx.strokeStyle=INK; ctx.lineWidth=1.6; ctx.stroke();
    ell(ctx,16,-3,2.2,2.2,'#fff',0);
  } else if(look==='goo'){
    rr(ctx,-2,3,8,9,3); outlineFill(ctx,'#7a5232',2.3);
    ctx.beginPath(); ctx.moveTo(2,-4); ctx.quadraticCurveTo(8,-14,20,-8); ctx.quadraticCurveTo(30,-4,28,4); ctx.quadraticCurveTo(22,10,10,8); ctx.quadraticCurveTo(0,6,2,-4); ctx.closePath(); outlineFill(ctx,'#b6ff6a',2.5);
    ell(ctx,14,-2,3,3.4,'#7ad93a',0);
    ell(ctx,12,-4,1.4,1.4,'#fff',0);
    ell(ctx,24,8,2.2,3,'#9ae84a',2);
  } else if(look==='beam'){
    rr(ctx,-6,1,10,9,3); outlineFill(ctx,'#4a3a68',2.3);
    rr(ctx,4,-3,28,6,3); outlineFill(ctx,'#d8e8ff',2.5);
    ell(ctx,16,-6,8,3.5,'#9ad8ff',2.2);
    ell(ctx,18,-6,3,2,'#7affe0',0);
    ell(ctx,32,-0.2,3,3.5,'#ff7ad2',2);
  } else if(look==='ufo'){
    rr(ctx,-2,2,8,9,3); outlineFill(ctx,'#7a5232',2.3);
    rr(ctx,4,-3,14,7,3); outlineFill(ctx,'#c8d0e8',2.5);
    ell(ctx,18,-8,8,3.2,'#9aa8c0',2.2);
    ell(ctx,18,-11,4,3.4,'#b8f0ff',2);
    ell(ctx,15,-8,1.1,1.1,'#ffb347',0); ell(ctx,21,-8,1.1,1.1,'#7affe0',0);
    rr(ctx,16,-3,10,5,2); outlineFill(ctx,'#8aa0b8',2);
  }
}
function drawGunIcon(ctx,id,x,y,s,ang){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.rotate(ang||0); ctx.translate(-10,0); gunSprite(ctx,id); ctx.restore();
}

function muzzleFlash(ctx,x,y,ang,kind,s){
  s=s||1; ctx.save(); ctx.translate(x,y); ctx.rotate(ang);
  if(kind==='star'||kind==='gold'){
    glow(ctx,6,0,16*s,kind==='gold'?'255,210,60':'255,230,140',0.7);
    ctx.beginPath(); ctx.moveTo(0,-7*s); ctx.lineTo(18*s,0); ctx.lineTo(0,7*s); ctx.lineTo(6*s,0); ctx.closePath();
    outlineFill(ctx,kind==='gold'?'#ffe34c':'#fff3a0',2);
    if(kind==='gold'){ glow(ctx,8,0,26*s,'255,210,60',0.55); ctx.beginPath(); ctx.arc(4,0,12*s,0,6.28); ctx.strokeStyle='#ffc93a'; ctx.lineWidth=2.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(6,0,18*s,0,6.28); ctx.strokeStyle='rgba(255,230,120,.55)'; ctx.lineWidth=1.6; ctx.stroke();
      starPath(ctx,18,-11*s,5*s,0.2); outlineFill(ctx,'#fff8c8',1.4); starPath(ctx,14,10*s,3.6*s,0.5); outlineFill(ctx,'#ffe34c',1.2); }
  } else if(kind==='fan'||kind==='silverFan'||kind==='stormFan'){
    const rgb=kind==='stormFan'?'180,140,255':kind==='silverFan'?'200,220,255':'255,160,80';
    glow(ctx,8,0,22*s,rgb,0.65);
    for(const a of[-0.5,-0.25,0,0.25,0.5]){ ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0,-6*s); ctx.lineTo(20*s,0); ctx.lineTo(0,6*s); ctx.closePath(); ctx.fillStyle=kind==='stormFan'?'#e0d0ff':kind==='silverFan'?'#eef4ff':'#ffd08a'; ctx.globalAlpha=0.9; ctx.fill(); ctx.restore(); }
    if(kind==='stormFan'){ glow(ctx,10,0,30*s,'160,120,255',0.5); ctx.strokeStyle='#efe8ff'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(6,-16*s); ctx.lineTo(16,0); ctx.lineTo(8,18*s); ctx.lineTo(22,2*s); ctx.stroke();
      ctx.beginPath(); ctx.arc(6,0,16*s,0,6.28); ctx.strokeStyle='rgba(200,170,255,.7)'; ctx.lineWidth=2; ctx.stroke(); }
    if(kind==='silverFan'){ glow(ctx,8,0,26*s,'200,220,255',0.5); ctx.beginPath(); ctx.arc(6,0,14*s,0,6.28); ctx.strokeStyle='rgba(230,240,255,.8)'; ctx.lineWidth=2; ctx.stroke();
      for(const a of[-0.7,0.7]){ ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(4,-2); ctx.lineTo(18*s,0); ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=1.4; ctx.stroke(); ctx.restore(); } }
  } else if(kind==='needle'||kind==='snipe'){
    glow(ctx,12,0,kind==='snipe'?24*s:14*s,kind==='snipe'?'200,150,255':'220,235,255',0.8);
    ctx.beginPath(); ctx.moveTo(0,-3.5*s); ctx.lineTo((kind==='snipe'?34:26)*s,0); ctx.lineTo(0,3.5*s); ctx.closePath();
    outlineFill(ctx,kind==='snipe'?'#e8d4ff':'#f8fbff',2);
    if(kind==='snipe'){ ctx.beginPath(); ctx.arc(8,0,8*s,0,6.28); ctx.strokeStyle='rgba(240,220,255,.85)'; ctx.lineWidth=2; ctx.stroke();
      ctx.beginPath(); ctx.arc(8,0,3*s,0,6.28); ctx.fillStyle='#fff'; ctx.fill(); }
  } else if(kind==='flare'){
    glow(ctx,8,0,24*s,'255,140,60',0.75);
    starPath(ctx,10,0,14*s,0.15); outlineFill(ctx,'#ffb060',2);
    starPath(ctx,8,0,7*s,0.4); outlineFill(ctx,'#ffe34c',1.6);
  } else if(kind==='bubble'){
    glow(ctx,8,0,28*s,'122,255,224',0.85);
    glow(ctx,8,0,16*s,'255,154,216',0.4);
    for(const r of[16,11,6]){ ctx.beginPath(); ctx.arc(8,0,r*s,0,6.28); ctx.strokeStyle=r>12?'#7affe0':'#fff'; ctx.lineWidth=r>12?2.6:1.8; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(12,-5,3.5*s,0,6.28); ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=1.6; ctx.stroke();
  } else if(kind==='invert'){
    glow(ctx,2,0,24*s,'80,40,160',0.7);
    glow(ctx,8,0,14*s,'200,160,255',0.45);
    ctx.beginPath(); ctx.moveTo(20*s,-8*s); ctx.lineTo(0,0); ctx.lineTo(20*s,8*s); ctx.closePath();
    outlineFill(ctx,'#c9a6ff',2);
    ctx.beginPath(); ctx.arc(2,0,8*s,0,6.28); ctx.fillStyle='#1a1028'; ctx.fill();
    ctx.beginPath(); ctx.arc(2,0,12*s,0,6.28); ctx.strokeStyle='#ffd24a'; ctx.lineWidth=2; ctx.stroke();
  } else if(kind==='prism'){
    glow(ctx,8,0,24*s,'230,160,255',0.8);
    ctx.beginPath(); ctx.moveTo(0,-10*s); ctx.lineTo(20*s,0); ctx.lineTo(0,10*s); ctx.lineTo(5*s,0); ctx.closePath(); outlineFill(ctx,'#f3c8ff',2);
    ctx.globalAlpha=0.8; ctx.fillStyle='#7affe0'; ctx.fillRect(2,-8*s,4,4); ctx.fillStyle='#ffb0e0'; ctx.fillRect(2,4*s,4,4); ctx.fillStyle='#ffe34c'; ctx.fillRect(8,-2,4,4); ctx.globalAlpha=1;
    ctx.beginPath(); ctx.arc(6,0,14*s,0,6.28); ctx.strokeStyle='rgba(255,200,255,.55)'; ctx.lineWidth=1.8; ctx.stroke();
  } else if(kind==='goo'){
    glow(ctx,8,0,22*s,'160,255,80',0.7);
    ell(ctx,10,0,11*s,8*s,'#b6ff6a',2.2);
    ell(ctx,18,7*s,3.5*s,4*s,'#9ae84a',1.6);
    ell(ctx,16,-6*s,2.4*s,2.8*s,'#d8ff9a',1.4);
  } else if(kind==='beam'){
    glow(ctx,12,0,32*s,'200,255,255',0.9);
    glow(ctx,8,0,16*s,'255,122,210',0.5);
    ctx.beginPath(); ctx.moveTo(0,-10*s); ctx.lineTo(28*s,0); ctx.lineTo(0,10*s); ctx.closePath(); outlineFill(ctx,'#f5ffff',2);
    ctx.fillStyle='#ff7ad2'; ctx.globalAlpha=0.8; ctx.beginPath(); ctx.moveTo(0,-5); ctx.lineTo(18,0); ctx.lineTo(0,5); ctx.fill(); ctx.globalAlpha=1;
    ctx.beginPath(); ctx.arc(6,0,12*s,0,6.28); ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=2; ctx.stroke();
  } else if(kind==='ring'){
    glow(ctx,4,0,26*s,'122,255,224',0.8);
    for(const r of[14,9,4]){ ctx.beginPath(); ctx.arc(4,0,r*s,0,6.28); ctx.strokeStyle=r>10?'#7affe0':'#fff'; ctx.lineWidth=r>6?2.6:1.6; ctx.stroke(); }
  } else if(kind==='gat'){
    glow(ctx,10,0,28*s,'255,180,60',0.85);
    glow(ctx,4,0,14*s,'255,255,230',0.7);
    for(const a of[-0.32,-0.16,0,0.16,0.32]){ ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0,-5*s); ctx.lineTo(22*s,0); ctx.lineTo(0,5*s); ctx.closePath(); outlineFill(ctx,Math.abs(a)<0.05?'#fff6c8':'#ffe19a',1.6); ctx.restore(); }
    ctx.beginPath(); ctx.arc(6,0,10*s,0,6.28); ctx.strokeStyle='rgba(255,160,40,.7)'; ctx.lineWidth=2; ctx.stroke();
  } else if(kind==='steel'){
    glow(ctx,12,0,22*s,'200,220,255',0.8);
    glow(ctx,4,0,10*s,'255,255,255',0.65);
    ctx.beginPath(); ctx.moveTo(0,-4*s); ctx.lineTo(28*s,0); ctx.lineTo(0,4*s); ctx.closePath(); outlineFill(ctx,'#e8f0ff',2);
    ctx.beginPath(); ctx.arc(8,0,12*s,0,6.28); ctx.strokeStyle='rgba(180,200,230,.75)'; ctx.lineWidth=2.2; ctx.stroke();
    for(const yy of[-8,8]){ ctx.beginPath(); ctx.moveTo(4,0); ctx.lineTo(14,yy*s); ctx.strokeStyle='#cfe4ff'; ctx.lineWidth=1.4; ctx.stroke(); }
  } else {
    glow(ctx,6,0,14*s,'255,230,140',0.65);
    ctx.beginPath(); ctx.moveTo(0,-6*s); ctx.lineTo(16*s,0); ctx.lineTo(0,6*s); ctx.lineTo(5*s,0); ctx.closePath(); outlineFill(ctx,'#fff3a0',2);
  }
  ctx.restore();
}
function drawBullet(ctx,x,y,ang,r,col,acc,kind){
  ctx.save(); ctx.translate(x,y); ctx.rotate(ang||0);
  if(kind==='orb'){
    glow(ctx,0,0,r*4.2, '122,255,224',0.7);
    glow(ctx,0,0,r*2.2, '255,154,216',0.35);
    ell(ctx,0,0,r,r*0.9,'#245a58',0);
    ell(ctx,0,0,r*0.85,r*0.75,'#7affe0',2);
    ell(ctx,-r*0.3,-r*0.3,r*0.28,r*0.22,'#fff',0);
    ell(ctx,r*0.25,r*0.1,r*0.22,r*0.2,'#ff9ad8',0);
  } else if(kind==='hole'){
    glow(ctx,0,0,r*4.4,'140,90,220',0.65);
    ell(ctx,0,0,r*1.15,r*1.15,'#1a1028',2.2);
    ctx.strokeStyle='#ffd24a'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,0,r*0.7,0.3,5); ctx.stroke();
    ctx.strokeStyle='#c9a6ff'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(0,0,r*0.4,-1,3.5); ctx.stroke();
    starPath(ctx,-r*1.4,-r*0.8,3,0); ctx.fillStyle='#fff6c0'; ctx.fill();
  } else if(kind==='crystal'){
    glow(ctx,0,0,r*3.8,'230,160,255',0.65);
    ctx.beginPath(); ctx.moveTo(r*1.4,0); ctx.lineTo(0,-r); ctx.lineTo(-r*0.7,0); ctx.lineTo(0,r); ctx.closePath(); outlineFill(ctx,'#f3c8ff',2);
    ctx.beginPath(); ctx.moveTo(0,-r); ctx.lineTo(0,r); ctx.strokeStyle='#fff'; ctx.lineWidth=1; ctx.stroke();
  } else if(kind==='goo'){
    glow(ctx,0,0,r*3.6,'160,255,90',0.6);
    ell(ctx,0,0,r*1.2,r*0.95,'#b6ff6a',2.2);
    ell(ctx,-r*0.3,-r*0.25,r*0.3,r*0.25,'rgba(255,255,255,.7)',0);
    ell(ctx,r*0.6,r*0.5,r*0.35,r*0.4,'#9ae84a',1.5);
  } else if(kind==='flare'){
    glow(ctx,0,0,r*3.5,'255,140,60',0.6);
    ell(ctx,0,0,r*1.1,r*0.85,'#ff9a5c',2);
    ell(ctx,0,0,r*0.5,r*0.45,'#ffe34c',0);
  } else if(kind==='tracer'||kind==='snipe'){
    glowEll(ctx,0,0,r*3.5,r*1.2,kind==='snipe'?'200,150,255':'255,245,200',0.55);
    rr(ctx,-r*2.2,-r*0.45,r*4.4,r*0.9,r*0.4); outlineFill(ctx,col,1.6);
  } else if(kind==='gold'){
    glow(ctx,0,0,r*3.6,'255,200,50',0.7);
    ell(ctx,0,0,r*1.25,r*0.95,'#ffe34c',0);
    ell(ctx,0,0,r,r*0.72,col,2);
    starPath(ctx,0,0,r*0.55,0.2); ctx.fillStyle='#fff8c8'; ctx.fill();
  } else if(kind==='steel'){
    glow(ctx,0,0,r*3.0,'180,210,255',0.6);
    rr(ctx,-r*1.6,-r*0.45,r*3.2,r*0.9,r*0.3); outlineFill(ctx,'#e8f0ff',1.8);
    ell(ctx,r*0.2,0,r*0.35,r*0.28,'#fff',0);
  } else if(kind==='silver'){
    glow(ctx,0,0,r*3.2,'200,220,255',0.65);
    ell(ctx,0,0,r*1.15,r*0.8,'#eef4ff',2);
    ctx.beginPath(); ctx.moveTo(r*0.9,0); ctx.lineTo(-r*0.2,-r*0.6); ctx.lineTo(-r*0.2,r*0.6); ctx.closePath(); ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fill();
  } else if(kind==='storm'){
    glow(ctx,0,0,r*3.4,'160,120,255',0.65);
    ell(ctx,0,0,r*1.1,r*0.8,'#c8b8ff',2);
    ctx.strokeStyle='#efe8ff'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(-r, r*0.3); ctx.lineTo(0,-r*0.5); ctx.lineTo(r*0.4,r*0.2); ctx.stroke();
  } else if(kind==='gat'){
    glow(ctx,0,0,r*3.0,'255,180,60',0.6);
    ell(ctx,0,0,r*1.05,r*0.7,'#ffd48a',2);
    ell(ctx,0,0,r*0.4,r*0.32,'#fff3a0',0);
  } else if(kind==='beam'){
    glow(ctx,0,0,r*4,'200,255,255',0.7);
    glowEll(ctx,0,0,r*4,r*1.4,'255,122,210',0.4);
    rr(ctx,-r*2.4,-r*0.4,r*4.8,r*0.8,r*0.35); outlineFill(ctx,'#f5ffff',1.4);
  } else if(kind==='ufo'){
    glow(ctx,0,0,r*3.2,'122,255,224',0.6);
    ell(ctx,0,2,r*1.5,r*0.55,'#c8d0e8',2);
    ell(ctx,0,-1,r*0.7,r*0.6,'#b8f0ff',1.8);
  } else {
    glow(ctx,0,0,r*2.6, (acc==='#ffc93a'||acc==='#ffe34c')?'255,200,60':'255,245,170',0.5);
    ell(ctx,0,0,r*1.45,r*0.78,col,2.4); ell(ctx,-r*0.35,-r*0.25,r*0.5,r*0.22,'rgba(255,255,255,.75)',0); // v18: 시안처럼 노란 타원 탄
  }
  ctx.restore();
}
function drawTrail(ctx,x,y,ang,len,col,kind){
  ctx.save(); ctx.translate(x,y); ctx.rotate(ang||0); ctx.lineCap='round';
  if(kind==='orb'){
    for(let i=0;i<7;i++){ const px=-12-i*12; ell(ctx,px,Math.sin(i*1.2)*3,3.6-i*0.3,3.2-i*0.28,i%2?'rgba(255,154,216,'+(0.5-i*0.06)+')':'rgba(122,255,224,'+(0.65-i*0.07)+')',0); }
  } else if(kind==='hole'){
    ctx.strokeStyle='rgba(180,140,255,.5)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(-len*0.4,10,-len,4); ctx.stroke();
    for(let i=0;i<4;i++){ starPath(ctx,-20-i*16,Math.sin(i*1.7)*6,2.2,0); ctx.fillStyle='rgba(255,230,160,.7)'; ctx.fill(); }
  } else if(kind==='crystal'){
    ctx.strokeStyle=col; ctx.globalAlpha=0.7; ctx.lineWidth=2.2;
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-len*0.4,-4); ctx.lineTo(-len*0.7,3); ctx.lineTo(-len,0); ctx.stroke(); ctx.globalAlpha=1;
  } else if(kind==='goo'){
    for(let i=0;i<4;i++){ ell(ctx,-12-i*10,6+i*2,3-i*0.4,3.6-i*0.3,'rgba(160,230,80,'+(0.6-i*0.1)+')',0); }
  } else if(kind==='flare'){
    ctx.strokeStyle='rgba(255,150,80,.45)'; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-len,4); ctx.stroke();
    for(let i=0;i<5;i++){ ell(ctx,-10-i*12,Math.sin(i)*3,2,2,'rgba(255,210,80,.6)',0); }
  } else if(kind==='storm'){
    ctx.strokeStyle='rgba(160,120,255,.45)'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(-len,0); ctx.lineTo(0,0); ctx.stroke();
    ctx.strokeStyle='rgba(240,230,255,.9)'; ctx.lineWidth=2.2;
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-10,-8); ctx.lineTo(-20,6); ctx.lineTo(-34,-5); ctx.lineTo(-len,3); ctx.stroke();
  } else if(kind==='snipe'||kind==='tracer'){
    const g=ctx.createLinearGradient(-len,0,0,0); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(1,col);
    ctx.strokeStyle=g; ctx.lineWidth=kind==='snipe'?3.6:3.2; ctx.beginPath(); ctx.moveTo(-len,0); ctx.lineTo(0,0); ctx.stroke();
    if(kind==='snipe'){ ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(-len,0); ctx.lineTo(0,0); ctx.stroke(); }
  } else if(kind==='twin'||kind==='gold'){
    ctx.strokeStyle='rgba(255,200,60,.45)'; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(-len,0); ctx.lineTo(0,0); ctx.stroke();
    ctx.strokeStyle='rgba(255,240,160,.8)'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(-len,0); ctx.lineTo(0,0); ctx.stroke();
    for(let i=0;i<5;i++){ starPath(ctx,-12-i*14, (i%2?1:-1)*4,3.2-i*0.2,0); ctx.fillStyle='rgba(255,240,160,'+(0.9-i*0.12)+')'; ctx.fill(); }
  } else if(kind==='steel'){
    const g=ctx.createLinearGradient(-len,0,0,0); g.addColorStop(0,'rgba(180,210,255,0)'); g.addColorStop(1,'rgba(220,235,255,.8)');
    ctx.strokeStyle=g; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(-len,0); ctx.lineTo(0,0); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.5)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(-len*0.7,0); ctx.lineTo(0,0); ctx.stroke();
  } else if(kind==='silver'){
    ctx.strokeStyle='rgba(200,220,255,.7)'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(-len,0); ctx.lineTo(0,0); ctx.stroke();
    for(let i=0;i<4;i++){ ctx.save(); ctx.translate(-10-i*12,(i%2?1:-1)*3); ctx.rotate(0.6); rr(ctx,-2,-2,4,4,0.6); ctx.fillStyle='rgba(240,248,255,'+(0.7-i*0.12)+')'; ctx.fill(); ctx.restore(); }
  } else if(kind==='gat'){
    ctx.strokeStyle='rgba(255,180,80,.5)'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(-len,0); ctx.lineTo(0,0); ctx.stroke();
    ctx.strokeStyle='rgba(255,240,180,.7)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-len*0.6,0); ctx.lineTo(0,0); ctx.stroke();
  } else if(kind==='beam'){
    const g=ctx.createLinearGradient(-len,0,0,0); g.addColorStop(0,'rgba(255,122,210,0)'); g.addColorStop(1,'#f5ffff');
    ctx.strokeStyle=g; ctx.lineWidth=8; ctx.globalAlpha=0.45; ctx.beginPath(); ctx.moveTo(-len,0); ctx.lineTo(0,0); ctx.stroke();
    ctx.globalAlpha=1; ctx.strokeStyle='#fff'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(-len,0); ctx.lineTo(0,0); ctx.stroke();
  } else if(kind==='ufo'){
    for(let i=0;i<5;i++){ ctx.beginPath(); ctx.ellipse(-8-i*10,0,6-i,3,0,0,6.28); ctx.strokeStyle='rgba(122,255,224,'+(0.55-i*0.08)+')'; ctx.lineWidth=1.4; ctx.stroke(); }
  } else {
    ctx.strokeStyle=col; ctx.globalAlpha=0.55; ctx.lineWidth=3.2; ctx.beginPath(); ctx.moveTo(-len,0); ctx.lineTo(0,0); ctx.stroke(); ctx.globalAlpha=1;
  }
  ctx.restore();
}
function impactBurst(ctx,x,y,kind,s){
  s=s||1; ctx.save(); ctx.translate(x,y);
  if(kind==='dust'){
    glow(ctx,0,0,16*s,'217,198,160',0.45);
    for(let i=0;i<6;i++){ const a=i*1.05, rr2=8*s+i; ell(ctx,Math.cos(a)*rr2,Math.sin(a)*rr2*0.6,3.5*s,2.6*s,'#d9c6a0',1.6); }
    starPath(ctx,0,-4,5*s,0.2); outlineFill(ctx,'#fff3a0',1.4);
  } else if(kind==='fanDust'){
    glow(ctx,0,0,22*s,'255,200,120',0.4);
    for(let i=0;i<8;i++){ const a=-0.8+i*0.22; ell(ctx,Math.cos(a)*14*s,Math.sin(a)*10*s,3,2.4,'#e8d4b0',1.5); }
  } else if(kind==='star'){
    glow(ctx,0,0,18*s,'255,230,140',0.55);
    starPath(ctx,0,0,10*s,0.15); outlineFill(ctx,'#fff3a0',2);
  } else if(kind==='goldStar'){
    glow(ctx,0,0,32*s,'255,200,60',0.7);
    ctx.beginPath(); ctx.arc(0,0,18*s,0,6.28); ctx.strokeStyle='rgba(255,200,60,.7)'; ctx.lineWidth=3; ctx.stroke();
    starPath(ctx,0,0,14*s,0.1); outlineFill(ctx,'#ffe34c',2);
    starPath(ctx,10,-10,6*s,0.3); outlineFill(ctx,'#fff8c8',1.4);
    starPath(ctx,-9,6,4.5*s,0.6); outlineFill(ctx,'#ffc93a',1.2);
  } else if(kind==='steel'){
    glow(ctx,0,0,26*s,'180,210,255',0.6);
    starPath(ctx,0,0,11*s,0.2); outlineFill(ctx,'#e8f0ff',2);
    ctx.beginPath(); ctx.arc(0,0,16*s,0,6.28); ctx.strokeStyle='rgba(200,220,255,.7)'; ctx.lineWidth=2.4; ctx.stroke();
    for(let i=0;i<8;i++){ const a=i*0.785; ctx.beginPath(); ctx.moveTo(Math.cos(a)*6*s,Math.sin(a)*6*s); ctx.lineTo(Math.cos(a)*16*s,Math.sin(a)*16*s); ctx.strokeStyle='#cfe4ff'; ctx.lineWidth=1.4; ctx.stroke(); }
  } else if(kind==='silver'){
    glow(ctx,0,0,28*s,'200,220,255',0.55);
    for(let i=0;i<7;i++){ const a=i*0.9, L=8+i%2*6; ctx.save(); ctx.translate(Math.cos(a)*L*s,Math.sin(a)*L*s); ctx.rotate(a); rr(ctx,-3,-2,6,4,0.8); outlineFill(ctx,'#eef4ff',1.4); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0,0,14*s,0,6.28); ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=2; ctx.stroke();
  } else if(kind==='gat'){
    glow(ctx,0,0,24*s,'255,180,60',0.6);
    starPath(ctx,0,0,9*s,0.2); outlineFill(ctx,'#ffe19a',1.8);
    ctx.beginPath(); ctx.arc(0,0,14*s,0,6.28); ctx.strokeStyle='rgba(255,180,80,.6)'; ctx.lineWidth=2; ctx.stroke();
  } else if(kind==='flare'){
    glow(ctx,0,0,36*s,'255,140,50',0.55);
    starPath(ctx,0,0,18*s,0.2); outlineFill(ctx,'#ff9a5c',2.2);
    starPath(ctx,0,0,9*s,0.5); outlineFill(ctx,'#ffe34c',1.6);
    ctx.beginPath(); ctx.arc(0,0,22*s,0,6.28); ctx.strokeStyle='rgba(255,180,80,.6)'; ctx.lineWidth=3; ctx.stroke();
  } else if(kind==='storm'){
    glow(ctx,0,0,34*s,'160,130,255',0.7);
    ctx.beginPath(); ctx.arc(0,0,20*s,0,6.28); ctx.strokeStyle='#c8b8ff'; ctx.lineWidth=3.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(0,0,12*s,0,6.28); ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.lineWidth=2; ctx.stroke();
    ctx.strokeStyle='#efe8ff'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(-14,10); ctx.lineTo(-4,-10); ctx.lineTo(6,6); ctx.lineTo(16,-12); ctx.stroke();
  } else if(kind==='snipe'){
    glow(ctx,0,0,30*s,'200,150,255',0.7);
    starPath(ctx,0,0,14*s,0); outlineFill(ctx,'#f0e8ff',2);
    ctx.beginPath(); ctx.arc(0,0,18*s,0,6.28); ctx.strokeStyle='#c78bff'; ctx.lineWidth=2.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(0,0,8*s,0,6.28); ctx.strokeStyle='#fff'; ctx.lineWidth=1.6; ctx.stroke();
  } else if(kind==='orb'){
    glow(ctx,0,0,32*s,'122,255,224',0.7);
    for(const r of[16,10]){ ctx.beginPath(); ctx.arc(0,0,r*s,0,6.28); ctx.strokeStyle='rgba(122,255,224,.8)'; ctx.lineWidth=2; ctx.stroke(); }
    for(let i=0;i<6;i++){ const a=i*1.05; ell(ctx,Math.cos(a)*12*s,Math.sin(a)*10*s,2.4,2.4,'#ff9ad8',0); }
  } else if(kind==='hole'){
    glow(ctx,0,0,42*s,'100,60,180',0.6);
    ell(ctx,0,0,16*s,10*s,'#1a1028',2);
    ctx.strokeStyle='#ffd24a'; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(0,0,20*s,12*s,0,0,6.28); ctx.stroke();
    ctx.strokeStyle='#c9a6ff'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.ellipse(0,0,10*s,6*s,0.3,0,6.28); ctx.stroke();
    for(let i=0;i<5;i++){ starPath(ctx,Math.cos(i*1.3)*22*s,Math.sin(i*1.3)*14*s,2.4,0); ctx.fillStyle='#fff6c0'; ctx.fill(); }
  } else if(kind==='crystal'){
    glow(ctx,0,0,28*s,'230,170,255',0.65);
    for(let i=0;i<6;i++){ const a=i*1.05, L=8+i%2*5; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(a)*L*s,Math.sin(a)*L*s); ctx.lineTo(Math.cos(a+0.3)*4*s,Math.sin(a+0.3)*4*s); ctx.closePath(); outlineFill(ctx,i%2?'#f3c8ff':'#d0e8ff',1.4); }
  } else if(kind==='goo'){
    glow(ctx,0,8*s,18*s,'160,230,80',0.35);
    ctx.beginPath(); ctx.moveTo(-16*s,8*s); ctx.quadraticCurveTo(-6,0,0,6*s); ctx.quadraticCurveTo(8,-2,16*s,8*s); ctx.quadraticCurveTo(6,16*s,-4,14*s); ctx.quadraticCurveTo(-14,16*s,-16*s,8*s); ctx.closePath(); outlineFill(ctx,'#b6ff6a',2);
    ell(ctx,-6,10*s,3,3,'rgba(255,255,255,.6)',0);
  } else if(kind==='beam'){
    glow(ctx,0,0,38*s,'200,255,255',0.8);
    glow(ctx,0,0,18*s,'255,122,210',0.4);
    starPath(ctx,0,0,14*s,0.2); outlineFill(ctx,'#f5ffff',2);
    ctx.beginPath(); ctx.arc(0,0,18*s,0,6.28); ctx.strokeStyle='#ff7ad2'; ctx.lineWidth=2; ctx.stroke();
  } else if(kind==='zap'){
    glow(ctx,0,0,24*s,'122,255,224',0.7);
    ctx.strokeStyle='#7affe0'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(-8,6); ctx.lineTo(-2,-8); ctx.lineTo(3,3); ctx.lineTo(9,-6); ctx.stroke();
    starPath(ctx,0,-6,5,0); outlineFill(ctx,'#e8fff8',1.4);
  } else {
    glow(ctx,0,0,14*s,'255,230,150',0.45);
    starPath(ctx,0,0,7*s,0); outlineFill(ctx,'#fff3a0',1.5);
  }
  ctx.restore();
}
function muzzleKind(w){
  if(w.mk) return w.mk;
  return {revolver:'star',shotgun:'fan',rifle:'needle',dual:'star',lever:'star',flare:'flare',
    steel:'steel',silver:'silverFan',gold:'gold',storm:'stormFan',snipe:'snipe',twin:'gold',gat:'gat',
    orb:'bubble',hole:'invert',crystal:'prism',goo:'goo',beam:'beam',ufo:'ring'}[w.id]||'star';
}
function impactKind(w){
  if(w.ik) return w.ik;
  return {revolver:'dust',shotgun:'fanDust',rifle:'star',dual:'star',lever:'dust',flare:'flare',
    steel:'steel',silver:'silver',gold:'goldStar',storm:'storm',snipe:'snipe',twin:'goldStar',gat:'gat',
    orb:'orb',hole:'hole',crystal:'crystal',goo:'goo',beam:'beam',ufo:'zap'}[w.id]||'dust';
}
function trailKind(w){
  if(w.tk) return w.tk;
  return {rifle:'tracer',snipe:'snipe',flare:'flare',storm:'storm',gold:'gold',twin:'twin',
    steel:'steel',silver:'silver',gat:'gat',beam:'beam',ufo:'ufo',
    orb:'orb',hole:'hole',crystal:'crystal',goo:'goo'}[w.id]||'plain';
}
function projKind(w){
  if(w.pk) return w.pk;
  return {rifle:'tracer',snipe:'snipe',flare:'flare',orb:'orb',hole:'hole',crystal:'crystal',goo:'goo',
    gold:'gold',twin:'gold',steel:'steel',silver:'silver',storm:'storm',gat:'gat',beam:'beam',ufo:'ufo'}[w.id]||'bullet';
}


function gunTip(id){
  const map={revolver:26,shotgun:34,rifle:42,dual:22,lever:38,flare:30,gat:42,orb:32,hole:32,crystal:34,goo:30,beam:36,ufo:28,
    steel:38,silver:34,gold:26,storm:34,snipe:46,twin:22};
  return map[id]||28;
}
function drawMiniUfo(ctx,x,y,s,zap){
  ctx.save(); ctx.translate(x,y); ctx.scale(s||1,s||1);
  glow(ctx,0,4,16,'122,255,224',0.35);
  ell(ctx,0,4,16,6,'#c8d0e8',2.4);
  ell(ctx,0,1,8,7,'#b8f0ff',2.2);
  ell(ctx,-3,-1,2,1.6,'#fff',0);
  for(const p of[[-9,5,'#ffb347'],[0,6,'#7affe0'],[9,5,'#ff9ad8']]) ell(ctx,p[0],p[1],1.6,1.6,p[2],0);
  if(zap){ ctx.strokeStyle='#7affe0'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(0,8); ctx.lineTo(-3,16); ctx.lineTo(2,20); ctx.lineTo(0,28); ctx.stroke(); }
  ctx.restore();
}


function drawUFO(ctx,x,y,s,t){
  t=t||0; s=s||1;
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  glow(ctx,0,10,90,'122,255,224',0.35);
  glow(ctx,0,-10,70,'180,160,255',0.25);
  ell(ctx,0,8,70,22,'#9aa8c0',3);
  ell(ctx,0,4,72,16,'#d8e0ee',3);
  ell(ctx,0,-16,32,24,'#b8f0ff',3);
  ell(ctx,-10,-22,10,7,'rgba(255,255,255,.65)',0);
  const cols=['#ffb347','#7affe0','#ff9ad8','#ffe34c','#8ab4ff'];
  for(let i=0;i<5;i++){ const a=-0.9+i*0.45; ell(ctx,Math.cos(a)*48, 12+Math.sin(a)*8, 4.5,4.5, cols[i], 2); }
  ell(ctx,0,18,16,5,'#5a6a80',2);
  ctx.restore();
}
function drawAlienCrate(ctx,x,y,s,t){
  s=s||1;
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  glow(ctx,0,0,36,'122,255,224',0.5);
  glow(ctx,0,0,22,'200,160,255',0.35);
  rr(ctx,-16,-16,32,32,8); outlineFill(ctx,'#3a4a66',3);
  rr(ctx,-12,-12,24,24,6); outlineFill(ctx,'#7affe0',2.4);
  ctx.beginPath(); ctx.moveTo(0,-8); ctx.lineTo(8,0); ctx.lineTo(0,8); ctx.lineTo(-8,0); ctx.closePath(); outlineFill(ctx,'#e8fff8',2);
  ell(ctx,0,0,3,3,'#c9a6ff',0);
  ctx.strokeStyle='rgba(122,255,224,.7)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.ellipse(0,4,22,8,0,0,6.28); ctx.stroke();
  ctx.restore();
}
function drawWarningRing(ctx,x,y,r,t){
  ctx.save(); ctx.translate(x,y); ctx.rotate((t||0)*0.8);
  ctx.setLineDash([12,8]); ctx.strokeStyle='#7affe0'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.ellipse(0,0,r,r*0.38,0,0,6.28); ctx.stroke();
  ctx.setLineDash([6,8]); ctx.strokeStyle='#ffd24a'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.ellipse(0,0,r*0.78,r*0.28,0,0,6.28); ctx.stroke();
  ctx.setLineDash([]);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4, px=Math.cos(a)*r, py=Math.sin(a)*r*0.38;
    ctx.save(); ctx.translate(px,py); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(-5,0); ctx.lineTo(0,-4); ctx.lineTo(5,0); ctx.closePath();
    ctx.fillStyle=i%2?'#ffd24a':'#7affe0'; ctx.fill(); ctx.restore();
  }
  ctx.restore();
  T(ctx,'여기!',x,y-r*0.38-10,13,'#ffd24a','center',3);
}
function drawBeamColumn(ctx,x,y0,y1,t){
  const ww=36+Math.sin((t||0)*6)*4;
  const g=ctx.createLinearGradient(x,y0,x,y1);
  g.addColorStop(0,'rgba(180,255,240,.05)');
  g.addColorStop(0.2,'rgba(122,255,224,.55)');
  g.addColorStop(1,'rgba(122,255,224,.12)');
  ctx.fillStyle=g;
  ctx.beginPath(); ctx.moveTo(x-12,y0); ctx.lineTo(x+12,y0); ctx.lineTo(x+ww,y1); ctx.lineTo(x-ww,y1); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalAlpha=0.5; ctx.strokeStyle='#e8fff8'; ctx.lineWidth=2;
  for(let i=0;i<6;i++){ const yy=lerp(y0,y1,(i*0.16+(t||0)*0.2)%1); ctx.beginPath(); ctx.moveTo(x-ww*0.4,yy); ctx.lineTo(x+ww*0.4,yy); ctx.stroke(); }
  ctx.restore();
}

const SKINS=new Set(['steel','silver','gold','storm','snipe','twin','gat','orb','hole','crystal','goo','beam','ufo']);
return {INK,RAR,wep,addWep:w=>{ WMAP[w.id]=w; },gunSprite,muzzleFlash,drawBullet,drawTrail,impactBurst,muzzleKind,impactKind,trailKind,projKind,gunTip,drawMiniUfo,drawUFO,drawAlienCrate,drawWarningRing,drawBeamColumn,glow,
  has:id=>SKINS.has(id), setSpin:v=>{GATP=v}, WEAPONS};
})();
