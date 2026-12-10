# v18-18 진행 메모
- 20:50 KST 시작. 사용자(맥) 피드백: 적 총알 색 구분 · 맞았을 때 효과 · 저체력 붉은 몸 표시 (pt665u). 바탕: v18-17.
- 새 파일 src/phit.js (build.sh: pw.js 뒤): epBolt(적 탄 공통 모양: 자홍 #ff2d9a 알맹이 · 주황 #ff8a1f 바깥 · 짙은 #2a0a22 테두리 · 부드러운 빛 · 짧은 꼬리) · epRing(두목 포탄·폭탄 테두리) · hfHit/hfStep(맞은 효과 타이머) · hfLowLvl(30%/15%) · hfHeroPre/Post(몸 둘레 붉은 맥동 · 눌림 · 밀림 · 흰 번쩍 · 불꽃) · hfScreenFx(화면 가장자리).
- pwild.js: D.esh 그리기를 전부 epBolt 로 · wHurtHero 에 맞은 효과 + 흔들림(4/VIEW_SCALE) · 화면 좌표 가장자리.
- p6.js/p4.js: B.eb → epBolt · hurtHero 맞은 효과 · 가장자리.
- pboss.js: tbHurt 맞은 효과 · 포탄·폭탄 자홍 테두리 · 가장자리.
- p5.js/pch.js: 맞은 순간 흰 번쩍(캐릭터는 brightness 6).
- sw.js CACHE hng-v18-18 · 예전 테스트 캐시 이름 갱신.
- test/v1818.js 30/0.
