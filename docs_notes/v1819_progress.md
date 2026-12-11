# v18-19 진행 메모 · 대전(versus) 큰 업그레이드
- 10:50 KST: 미션 화살표 점검 작업은 사용자 취소 → src/sw.js/build.sh 를 /tmp/v1819/bak (v18-18 라이브) 로 되돌림 · diff 없음 · index.html 이 v18-18 빌드와 바이트 동일 확인.
- 새 목표: 대전 6가지 (수레 밀기 · 금고 털이 · 현상금 사냥 · 동료 고유 기술 · 맵 장치 · 서든데스/MVP/오늘의 모드). sw.js CACHE hng-v18-19.
- 백업(대전 작업 전 상태) = /tmp/v1819/bak (v18-18).
## 단계
- 11:00 새 파일 src/pvs.js (모드 4 · 동료 기술 5 · 장치 3 · 서든데스 · MVP · 오늘의 모드 · 스냅샷 x19). build.sh 에 pt.js 다음 pvs.js 추가.
- pt.js 훅: go.x(모드 설정) · TM.x · tvInit/tvRound · tvClearPath(수레 길 엄폐물 제거, 해시 전) · tvKo · 기술 입력(sk/kn) · AI tvAi/tvDecoy · tvCheck/tvAfter · 시야 tvHidden · 그리기 · 결과 MVP/보상 · 로비 한 줄(모드/장소/동료 → 고르기 창).
- ps.js: 스냅샷 x19 넣기/적용. pc.js: 기술 버튼(E). sw.js CACHE hng-v18-19, 예전 테스트 15개 캐시 이름만.
- 테스트 test/v1819.js 65/65 · versus 94/94 · versus_net 0 fail (최종 빌드로 다시 도는 중).
- 남은 것: 전체 스위트 결과 확인 → zip (/tmp/mkzip1819.py, 덮어쓰기 거부).
- 11:08 KST 끝: 전체 스위트 0 fail (v1813 은 4줄 병렬 실행에서 4 fail → 혼자 다시 73/73). v1819 65/65 · versus 94/94 · versus_net 138/138.
- zip: /workspace/hill-n-gun-v18-19.zip (248,634,477) · -slim.zip (7,795,968) · 11:08 · 예전 zip 그대로.
