
/* =================== 데이터 =================== */
const REGIONS=[
  {id:'desert',name:'황야',sub:'햇볕 쨍쨍 모래 언덕',sky:['#ffcf8f','#ffe9c2'],ground:['#f6e0a4','#efcb86'],high:'#fbefb8',cliff:'#d99d62',far:['#e9a56c','#f0b47c'],deco:'#b8c76a',
    enemies:['rat','rat','cactus','coyote'],hard:['coyote','cactus'],hazard:'tumble',hazName:'굴러오는 회전초',boss:'gatling',bossName:'개틀링 카트',music:'desert'},
  {id:'canyon',name:'협곡',sub:'아찔한 흔들다리와 낙석',sky:['#ffb38a','#ffd9b8'],ground:['#eebc8c','#e0a271'],high:'#f6cf9e',cliff:'#b9643e',far:['#c96f4a','#d98a5e'],deco:'#a8b860',
    enemies:['rat','coyote','goat','armadillo','goat'],hard:['armadillo','goat'],hazard:'rocks',hazName:'떨어지는 바위',boss:'train',bossName:'열차 강도',music:'canyon'},
  {id:'mine',name:'광산',sub:'랜턴 불빛과 광차 선로',sky:['#3a2c45','#5a4258'],ground:['#8f7a6a','#7a6658'],high:'#b39a7e',cliff:'#5a4636',far:['#4a3a48','#5a4656'],deco:'#7a8a6a',
    enemies:['rat','bat','bat','mole','armadillo','cactus'],hard:['mole','bat'],hazard:'cart',hazName:'질주하는 광차',boss:'miner',bossName:'다이너마이트 광부',music:'mine',dark:true}
];
// 한 판 = 지역마다 구역2 + 두목1 → 총 9 스테이지
const STAGES=[]; for(let r=0;r<3;r++){ STAGES.push({r,k:'zone',n:1}); STAGES.push({r,k:'zone',n:2}); STAGES.push({r,k:'boss',n:3}); }

const GUNS={
  revolver:{id:'revolver',name:'리볼버',desc:'균형 잡힌 6연발',dmg:11,mag:6,rate:3.4,reload:1.3,range:320,pellets:1,spread:0.04,crit:0.10,pierce:0,spd:540,bar:[0.45,0.7,0.55,0.55],craft:0},
  shotgun:{id:'shotgun',name:'샷건',desc:'가까이서 퍼붓는 산탄, 2연발',dmg:6.5,mag:2,rate:1.5,reload:1.1,range:190,pellets:5,spread:0.28,crit:0.08,pierce:0,spd:500,bar:[0.85,0.35,0.28,0.2],craft:0},
  rifle:{id:'rifle',name:'라이플',desc:'멀리서 한 방, 관통, 4연발',dmg:27,mag:4,rate:1.25,reload:1.7,range:470,pellets:1,spread:0.01,crit:0.22,pierce:1,spd:720,bar:[0.9,0.25,0.95,0.3],craft:0},
  dual:{id:'dual',name:'쌍권총',desc:'양손으로 다다닥! 12연발 속사',dmg:6,mag:12,rate:7.5,reload:1.25,range:260,pellets:1,spread:0.09,crit:0.08,pierce:0,spd:560,bar:[0.3,1.0,0.45,0.95],craft:150},
  lever:{id:'lever',name:'레버액션',desc:'같은 적을 계속 맞히면 피해가 쌓여요',dmg:14,mag:7,rate:2.3,reload:1.55,range:360,pellets:1,spread:0.02,crit:0.14,pierce:0,spd:640,bar:[0.6,0.5,0.7,0.65],craft:200,stack:true},
  flare:{id:'flare',name:'조명탄총',desc:'터지는 불꽃탄 + 반짝이 불길, 어둠을 밝혀요',dmg:16,mag:3,rate:1.1,reload:1.5,range:300,pellets:1,spread:0.02,crit:0.06,pierce:0,spd:340,bar:[0.8,0.25,0.55,0.15],craft:260,aoe:true}
};
const GUN_ORDER=['revolver','shotgun','rifle','dual','lever','flare'];
const ENEMY={
  rat:  {name:'도둑 쥐',hp:20,spd:84,r:13,coin:3},
  cactus:{name:'선인장 총잡이',hp:28,spd:48,r:15,coin:5},
  coyote:{name:'코요테',hp:36,spd:70,r:15,coin:5},
  goat:{name:'산양 투석꾼',hp:34,spd:52,r:15,coin:6},
  armadillo:{name:'술통 아르마딜로',hp:80,spd:38,r:19,coin:9},
  bat:{name:'동굴 박쥐',hp:15,spd:100,r:12,coin:3,fly:true},
  mole:{name:'두더지 광부',hp:40,spd:70,r:15,coin:7}
};
const TAGS={
  '도탄':{col:'#ffe38a',n:3,syn:'무한 도탄',desc:'튕김이 끝없이 이어져요 (피해 감소 적음)'},
  '폭죽':{col:'#ffc9a0',n:3,syn:'연쇄 폭발',desc:'폭발로 쓰러진 적이 또 터져요'},
  '고지대':{col:'#ffd0a0',n:3,syn:'정상의 왕',desc:'높은 곳에서 피해 +40%, 관통 +1'},
  '구르기':{col:'#bfe4ff',n:3,syn:'회오리 구르기',desc:'구르면 주변에 충격파가 터져요'},
  '치명타':{col:'#ffd0dc',n:3,syn:'별빛 일격',desc:'치명타가 별 폭발을 일으켜요'},
  '생존':{col:'#c8f3d4',n:3,syn:'질긴 목숨',desc:'쓰러질 때 한 번 체력 2로 버텨요'},
  '사격':{col:'#e8e0ff',n:4,syn:'총잡이의 혼',desc:'연사 +25%, 탄창 +2'},
  '돈':{col:'#fff0a0',n:2,syn:'황금 손',desc:'코인 +40%, 상점 -15%'}
};
const CARDS=[
  {id:'ric',name:'도탄 총알',tag:'도탄',desc:'맞힌 적 근처 다른 적에게 1번 더 튕겨요',max:3,icon:'ric'},
  {id:'ricdmg',name:'탄성 강화',tag:'도탄',desc:'튕긴 총알 피해 70% → 95%',max:1,icon:'ricdmg'},
  {id:'wall',name:'거울 총알',tag:'도탄',desc:'총알이 벽·바위에 한 번 튕겨요',max:1,icon:'wall'},
  {id:'boom',name:'큰 폭죽',tag:'폭죽',desc:'다이너마이트 피해 +50%, 쿨타임 -20%',max:3,icon:'boom'},
  {id:'cluster',name:'다발 폭죽',tag:'폭죽',desc:'다이너마이트가 작은 폭죽 3개를 더 뿌려요',max:1,icon:'cluster'},
  {id:'powder',name:'화약 총알',tag:'폭죽',desc:'총알이 12% 확률로 작게 터져요',max:2,icon:'powder'},
  {id:'highcrit',name:'고지대 명사수',tag:'고지대',desc:'높은 곳에서 치명타 +30%',max:2,icon:'highcrit'},
  {id:'wind',name:'높은 바람',tag:'고지대',desc:'높은 곳에서 사거리 +25%, 피해 +15%',max:2,icon:'wind'},
  {id:'capture',name:'점령왕',tag:'고지대',desc:'점령 30% 빠르게, 언덕 보너스 강화',max:2,icon:'capture'},
  {id:'rollrl',name:'구르며 장전',tag:'구르기',desc:'구르는 순간 즉시 재장전!',max:1,icon:'rollrl'},
  {id:'boot',name:'가벼운 발',tag:'구르기',desc:'이동 +12%, 구르기 쿨 -15%',max:3,icon:'boot'},
  {id:'rollinv',name:'그림자 걸음',tag:'구르기',desc:'구르기 무적 +0.2초, 거리 +25%',max:2,icon:'rollinv'},
  {id:'eye',name:'날카로운 눈',tag:'치명타',desc:'치명타 확률 +10%',max:3,icon:'eye'},
  {id:'vital',name:'급소 사격',tag:'치명타',desc:'치명타 피해 +60%',max:2,icon:'vital'},
  {id:'luckyshot',name:'행운의 탄',tag:'치명타',desc:'치명타가 나면 탄 1발을 돌려받아요',max:1,icon:'luckyshot'},
  {id:'vest',name:'두꺼운 조끼',tag:'생존',desc:'최대 체력 +1, 체력 1 회복',max:3,icon:'vest'},
  {id:'bandage',name:'붕대 꾸러미',tag:'생존',desc:'전투를 마칠 때마다 체력 1 회복',max:1,icon:'bandage'},
  {id:'candy',name:'별사탕',tag:'생존',desc:'적 처치 시 6% 확률로 회복 별이 나와요',max:2,icon:'candy'},
  {id:'mag',name:'확장 탄창',tag:'사격',desc:'탄창 +2발',max:3,icon:'mag'},
  {id:'fast',name:'빠른 손',tag:'사격',desc:'재장전 시간 -25%',max:3,icon:'fast'},
  {id:'dmg',name:'단단한 탄',tag:'사격',desc:'총 피해 +20%',max:5,icon:'dmg'},
  {id:'pierce',name:'관통탄',tag:'사격',desc:'총알이 적 1명 더 관통',max:2,icon:'pierce'},
  {id:'rate',name:'연사 개조',tag:'사격',desc:'연사 속도 +15%',max:3,icon:'rate'},
  {id:'lucky',name:'행운 동전',tag:'돈',desc:'얻는 코인 +25%',max:3,icon:'lucky'},
  {id:'haggle',name:'흥정꾼',tag:'돈',desc:'상점 마차 가격 -25%',max:1,icon:'haggle'}
];
const PERMS=[
  {id:'hp',name:'가죽 조끼',desc:'최대 체력 +1',icon:'vest',max:3,costs:[80,140,220],unlock:0},
  {id:'mag',name:'긴 탄창',desc:'탄창 +1',icon:'mag',max:3,costs:[70,120,190],unlock:0},
  {id:'reload',name:'빠른 손놀림',desc:'재장전 -8%',icon:'fast',max:4,costs:[60,100,150,210],unlock:0},
  {id:'roll',name:'구르기 달인',desc:'구르기 쿨 -10%',icon:'boot',max:3,costs:[90,150,230],unlock:120},
  {id:'dyn',name:'폭죽 상자',desc:'다이너마이트 피해 +20%, 쿨 -8%',icon:'boom',max:3,costs:[110,180,260],unlock:200},
  {id:'coin',name:'행운의 편자',desc:'코인 +15%, 쓰러져도 +10% 더 챙김',icon:'lucky',max:3,costs:[100,170,250],unlock:300}
];
for(const p of PERMS){ if(save.perm[p.id]==null) save.perm[p.id]=0; if(p.unlock===0) save.unlocked[p.id]=true; }
const BUILDS=[
  {id:'board',name:'현상수배',cost:0,col:'#c98f5a',desc:'현상범을 골라 출발해요'},
  {id:'gunshop',name:'총포상',cost:0,col:'#9fb4c8',desc:'들고 갈 총을 골라요'},
  {id:'store',name:'잡화점',cost:120,col:'#ffb3a0',desc:'영구 강화를 살 수 있어요'},
  {id:'smith',name:'대장간',cost:200,col:'#a8a0b8',desc:'총 강화 · 새 총 제작'},
  {id:'saloon',name:'살롱',cost:250,col:'#ffcf7a',desc:'출발 전 음료 한 잔 = 시작 버프'},
  {id:'sheriff',name:'보안관 사무소',cost:300,col:'#a8d0e8',desc:'함께 싸우는 부보안관 고용'}
];
const DRINKS=[
  {id:'cactus',name:'선인장 주스',desc:'이번 판 최대 체력 +1',icon:'vest'},
  {id:'milk',name:'따끈한 우유',desc:'시작할 때 무작위 카드 1장',icon:'card'},
  {id:'lemon',name:'레모네이드',desc:'이번 판 코인 +20%',icon:'lucky'},
  {id:'sarsa',name:'사르사 소다',desc:'다이너마이트 쿨 -20%',icon:'boom'}
];
const DEPUTY_COST=[0,120,200,300];
const SMITH_COST=[80,140,220];
const BOUNTY_POOL={
  easy:[['꼬마 도둑 쥐돌이','#7fc98f'],['빈털터리 밥','#9fd0ff'],['말썽쟁이 팬지','#ffb3c7']],
  normal:[['선인장 샘','#7fd38a'],['철가면 찰리','#c9c4d6'],['사막여우 루비','#ffb36b']],
  hard:[['검은모자 블랙햇','#555060'],['대악당 불독 잭','#b49a7a'],['황야의 폭풍 매기','#8f7fd0']]
};
// 난이도: 체력/수/속도/두목/경고시간/보상이 확실히 달라요
const TIER={
  easy:{stars:1,label:'쉬움',hp:0.72,cnt:0.8,spd:0.9,boss:0.7,tele:1.25,dmg:1,elite:0,reward:150,coin:0.9},
  normal:{stars:2,label:'보통',hp:1.0,cnt:1.0,spd:1.0,boss:1.0,tele:1.0,dmg:1,elite:0.04,reward:320,coin:1.0},
  hard:{stars:3,label:'어려움',hp:1.25,cnt:1.15,spd:1.07,boss:1.18,tele:0.92,dmg:1,elite:0.14,reward:700,coin:1.25}
};
function makeBounties(){
  const mk=tier=>{ const [name,col]=pick(BOUNTY_POOL[tier]); return Object.assign({name,col,tier},TIER[tier]); };
  return [mk('easy'),mk('normal'),mk('hard')];
}

/* =================== 상태 =================== */
let SC='title', paused=false;
let R=null, V={bounties:makeBounties(),sel:1,gun:'revolver'}, B=null, D=null, M={sel:-1}, EV=null;
let panelRefs={};
const keys={};
const cardCount=id=>(R&&R.cards[id])||0;
function tagN(t){ if(!R) return 0; let n=0; for(const c of CARDS) if(c.tag===t) n+=(R.cards[c.id]||0); return n; }
const syn=t=>tagN(t)>=TAGS[t].n;
const gunLv=id=>save.gunLv[id]||0;
function maxHpNow(){ return 6+perm('hp')+cardCount('vest')+(R&&R.drink==='cactus'?1:0); }
const moveSpd=()=>150*(1+0.12*cardCount('boot'));
const rollCd=()=>1.7*Math.pow(0.85,cardCount('boot'))*(1-0.1*perm('roll'));
const rollDur=()=>0.28*(1+0.25*cardCount('rollinv'));
const dynCd=()=>8*Math.pow(0.8,cardCount('boom'))*(1-0.08*perm('dyn'))*(R&&R.drink==='sarsa'?0.8:1);
const dynDmg=()=>48*(1+0.5*cardCount('boom'))*(1+0.2*perm('dyn'));
const coinMul=()=>(1+0.25*cardCount('lucky')+0.15*perm('coin')+(syn('돈')?0.4:0)+(R&&R.drink==='lemon'?0.2:0))*(R?R.bounty.coin:1);
const shopMul=()=>(cardCount('haggle')?0.75:1)*(syn('돈')?0.85:1);
