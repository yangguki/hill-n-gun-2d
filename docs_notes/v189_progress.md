# v18-9 진행 메모 — 디자이너 샘플 게임(지도풍 미니 샘플) 추가 (배포는 사용자가)
- [x] v17/sample-map/ ← index.html + assets/ + preview.png + README.md (_src/, banned_word_scan.txt 제외). 원본 폴더 손대지 않음
- [x] 샘플 복사본에만 「← 데모로」 링크 (../) · 왼쪽 위 HUD 오른쪽 빈 자리에 배치 · 플레이 코드 변경 없음
- [x] 타이틀 화면에 「🗺 새 화풍 샘플」 버튼 (src/p7.js) → ./sample-map/
- [x] sw.js: CACHE hng-v18-9 · sample-map/ 요청은 SW가 가로채지 않음 (항상 네트워크)
- [x] test/sample189.js 18/0
- [x] 회귀 15종 전부 통과 (sample189 18/0 · act1 93/0 · yeoni 66/0 · joseon 199/0 · chars 31/0 · versus 94/94 · pwa 18/0 · onboarding 36/0 · journey 75/0 · wilderness 68/0 · story 40/0 · restyle 31/0 · alien 58/0 · versus_net 138/138 · t3 T3_PASS)
- [x] zips: /workspace/hill-n-gun-v18-9.zip (156MB) · /workspace/hill-n-gun-v18-9-slim.zip (7.4MB, 샘플 그림 포함) · 예전 zip 그대로
