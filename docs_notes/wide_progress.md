# 넓은 화면 시제품 진행 메모

## 09:05 KST · 이어서
- 설정: src/pwide.js · ?wide=1 → VIEW_SCALE 0.79 (월드) · HUD_SCALE 0.85. 플래그 없으면 1.0 그대로.
- 스크린샷 shots/wide/: wide_before/after_phone, wide_compare, wide_boss_before/after, wide_hub_before/after, wide_corner_before/after.
- 전체 묶음: v1813 이 build.sh 순서(pui.js paw.js pterr.js) 검사에서 실패 → pwide.js 를 ponb.js 뒤로 옮김 (paw.js 앞).
- 남은 일: 전체 묶음 다시 확인 · 입력(조작) 확인 · 보고.
- 09:08 KST: build.sh 에서 paw.js 가 빠져 있던 것을 발견 (AW_IT is not defined · v1813 실패) → ponb.js pwide.js pui.js paw.js pterr.js 로 복구. v1815 98/0 · v1813 73/0. 전체 묶음 다시 실행 중.

## 09:34 KST · 마무리
- 조작 입력 수정: 예전엔 사분면(화면 가운데 기준)으로 역변환해서, 화면 위쪽 왼쪽을 누르면 이동 스틱이 손가락보다 아래에 그려졌어요. 이제 조작마다 그린 모서리 기준으로 역변환해요 (이동 스틱 = 좌하, 오른쪽 버튼·폭탄 = 우하, 총 슬롯 = 좌상). p7 은 원래 좌표를 넘기고 pc.js ctDown/ctMoveEv 안에서 변환.
- 확인: 조이스틱 오른쪽 끌기 → 판초 이동 (기본 75 · wide 91), 보스 구르기 버튼 탭 → 구르기 (기본·wide 둘 다), 미니맵 탭 → 세계 지도 (둘 다), 위쪽 왼쪽 터치 → 스틱 위치 손가락과 일치.
- 스크린샷 다시 찍음: shots/wide/ (wide_compare, wide_boss_compare, wide_hub_compare 포함).
- 전체 묶음: v1814 무리 상한 검사 1번 실패 (mx 33 > 32) → 혼자 다시 돌리면 84/0. 예전 로그에도 같은 검사가 가끔 실패 → 들쭉날쭉한 검사. 나머지 모두 통과.
- CACHE hng-v18-15 그대로 · 커밋/푸시/맥 복사 없음.
