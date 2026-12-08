# 스토리 모드 세계 설계서 v2 작업 메모 (2026-12-08 KST)
Page: bf6c87e2-0f37-4561-88a1-6a39e70e58ad (편집만, 새 Page 금지)

## 할 일
- [ ] canvas skill 다시 읽기
- [ ] 현재 Page 소스 읽기
- [ ] 1 넓은 서부 지도 (SVG)
- [ ] 2 스토리 아크 (막별) + 시즌 확장 템플릿
- [ ] 3 사건 템플릿 & 예시
- [ ] 4 성장 루프
- [ ] 5 대전 (브롤식) — 옛 "외형만" 규칙을 대체한다고 표시
- [ ] 6 매일 보상 플랜
- [ ] 7 생활용품 캐릭터 8+6 + 컨셉 이미지 GenerateImage
- [ ] 8 빌드 순서

## 생활용품 8명
치약, 칫솔, 모니터, DVI 케이블, 두루마리휴지, 각티슈, 아날로그 전화기, 텀블러
+6 (직접 제안)

## 이미지
- [ ] 8명 라인업

## 진행 (08:5x)
- [x] canvas skill 다시 읽음, 현재 Page 읽음
- [x] 이미지 생성 3장
  - /workspace/hng-world-v2/household_lineup_8.jpg (요청 8명: 치약·칫솔·모니터·DVI·두루마리·각티슈·전화기·텀블러)
  - /workspace/hng-world-v2/household_lineup_extra6.jpg (추가 6명: 빗자루·주전자·알람시계·우산·비누·선풍기)
  - /workspace/hng-world-v2/act1_family_case.jpg (1막 가정 사건 컨셉)
- [ ] Page 전체 재구성 (WriteCanvas canvas_id로 덮어쓰기 — 변경이 파일 전반에 퍼짐)
- [x] Page 재구성 게시 (같은 canvas_id bf6c87e2)
- [ ] 1막 캡처 캡션 수정(목격자 그림이 곰 무법자로 나옴) + 안 쓰는 NumberedList import 제거 → EditCanvas 예정
- [x] 캡션 수정, import 정리, 전쟁 시대 문 라벨 위로 이동 — 완료
## 결과
Page: https://cursor.com/canvas/store-b89dacaf-9dbb-4287-80ba-b775b35a63f6/bf6c87e2-0f37-4561-88a1-6a39e70e58ad
이미지: /workspace/hng-world-v2/*.jpg
남은 확인: 지도에서 전쟁 시대 문 라벨(위)이 바람골 목장 라벨과 가까운지 화면으로 확인 필요

# v3 스토리 심화 (2026-12-08 저녁)
- [ ] canvas skill 재로드, 현재 Page 읽기
- [ ] 스토리 심화 섹션 작성 (판초 과거, 장인, 막별 비트, 1막 상세, 동료 아크, 라이벌, 세계 규칙)
- [ ] 이미지 1~2장 (문열쇠 장인 실루엣, 1막 가족 장면 - 쥐 목격자)
- [ ] EditCanvas 게시
- 14명 생활용품 캐릭터 섹션은 절대 수정 금지
- [x] canvas skill 재로드, Page 읽음 (14명 캐릭터 섹션 유지)
- [x] 이미지 3장 생성: /workspace/hng-world-v2/act1_family_case_mouse.jpg, key_master_silhouette.jpg, poncho_clock_shop_phone.jpg
- 설정 결정: 판초=시계방 아들, 아버지=봉인 시계공(문틈 지킴이), 장인 키로(딸 단추 찾는 중), 심부름꾼 째깍 까마귀, 열쇠↔봉인은 같은 톱니 앞뒷면, 살림골=잃어버린 물건들의 차원
- [ ] 로컬 page.tsx를 python으로 수정 후 WriteCanvas(같은 canvas_id)로 게시
- [x] 로컬 page.tsx 조립 완료 (백업 page.v2_backup.tsx, 조각 parts/). 생활용품 14명 섹션 byte 동일 확인
- [x] WriteCanvas 게시 완료 (v3, 백업 page.v3_published.tsx) (canvas_id bf6c87e2...)
- 이미지: act1_family_case_mouse.jpg, key_master_silhouette.jpg, poncho_clock_shop_phone.jpg (/workspace/hng-world-v2/)
