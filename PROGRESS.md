# v16 진행 메모 (중단 대비)
범위: 넓은 황야 1곳(자유 이동) + 차원 1곳(별나라). v15(hng-v15-2) 복사본에서 시작. v15 는 손대지 않음.
- [x] v15 → v16 복사
- [x] src/pwild.js 작성 (황야 4200x2400 · 별나라 2600x1800 · 무리 전투 · 은신처 · 상점/모닥불/보물/동굴 · 숨은 문 · 두목 코메트 · 미니맵 · 화살표)
- [x] 배선: build.sh(pwild.js) · pj.js(toJourney→toWild, jGo 직행, jOpening→wOpening, story3/jDynAuto) · pc.js(inPlay/curHero/actRoll/actDyn/ctInfo/dynTarget) · p7.js(frame/입력/일시정지/라벨)
- [x] 버전: hng-v16-1 · NET_V 12 hillngun-v16- · TM_V 16 hillngun-v16t- · 제목 v16
- [ ] test/wilderness.js · journey.js __jMap · overlay_exit 확장 · 전체 테스트 · 캡처 · zip
- [x] test/wilderness.js 58/58 · journey.js(__jMap) 75/75
- [x] overlay_exit.js 황야 판 11종 × (탭·바깥·Escape) 추가 → 94/94
- [x] 전체 회귀: story 40 · era 124 · ctl 19 · alien 58 · lowfx · chars 31 · gunplay 오류 0 · flow 11 · pwa 18 (hng-v16-1) · versus 94 · story_net 11 · versus_net 138 · net bridge 해시 불일치 0 · t3 full T3_PASS · journey 75 · overlay_exit 94 · wilderness 58
- [x] 금지어 검사 0건 · 캡처 shots/wild/ · zip /workspace/hill-n-gun-v16.zip
