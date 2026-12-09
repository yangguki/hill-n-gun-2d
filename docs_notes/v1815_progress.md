# v18-15 진행 메모 (3막 「조선 문 · 꺼진 등불 사건」)
- 23:01 KST 시작. 백업 /tmp/v1815/bak (src, test, sw.js, build.sh)
- 결정: jo(조선 지역)=전투 없는 도깨비 고을 거점 (2막 해결 뒤에만 열림) · 3막 번호 · 보스 도깨비 왕 우두둑(TB_K.dok) · 연이 대화만
- 새 황야 a3w 달빛 솔숲 (AW_CFG) · 사건 3: 불씨 나르기 / 장독대 찾기 / 수레 밀기 · 새 무기 도깨비 방망이 · 끝 = 봉인 조각 → 6 살림골 문
- 새 코드 src/pa3.js (pa2.js 뒤)

## 2026-12-09 23:09 KST · 설계 메모 (코드 쓰기 전)
- save.a3 {st:0 고을 도착/의뢰 전 · 1 사건 · 2 결계 풀림/보스 · 3 해결, dok, dokHp, done}
- a3Ok(): 2막 해결(save.a2.done) && __noA1W/__noA2W/__noA3W 아님 → 조선 고을(jo)을 싸움 없는 허브로 써요 (예전 세이브 · 예전 테스트의 싸우는 조선은 그대로)
- 들어가기: 먼지마을 문(townExit) · 붉은 협곡 낡은 문틀(a2w POI a3door) · 예전 황야 s4 문틀(joGateInfo open) → a3EnterHub()
- 허브: 무리 없음(wNew groups=[]) · joStep 스폰 건너뜀 · 폭탄 대신 의뢰/대화 버튼 · 초롱 할배(새 의뢰인) · 동쪽 관아 문 → 달빛 솔숲(a3w) · 서쪽 문 → 먼지마을
- a3w 의 awgate 는 cfg.toTown 으로 고을(허브)로 돌아가요 (paw.js awToTown 작은 고리)
- paw.js 작은 고리: awWantMap a3w · awToTown cfg.toTown · AW_PW[k].fire/fx (방망이) · cfg.drawCrate · cfg.music
- pwild 작은 고리: POI p.trig / p.dr · wTarget 허브 · wDyn 허브 막기 · 음악

## 2026-12-09 23:21 KST · 코드 1차 완료
- src/pa3.js 작성 (상태 · 허브 · a3w 설정 · 사건 3종 ember/jars/cart · 방망이 · TB_K.dok · 승패 · a2w 문틀 POI)
- 고리: paw(awWantMap · awToTown · AW_PW.fire/fx · drawCrate) · proad(a3FoeBody · 대장 이름) · pwild(trig/dr · 허브 POI/목표 · groups · wDyn · 음악 · a3Chip) · pjo(문틀 열림 · 들어가기/나가기) · pjo2(joStep · 칩) · ptown(townExit) · pc/p7(의뢰/대화) · pwmap
- build.sh 에 pa3.js · sw.js CACHE hng-v18-15 · BUILD_OK
- 다음: 예전 테스트의 빌드 순서/캐시 검사 고치기 → test/v1815.js
- 23:22 KST 예전 테스트 11개: 캐시 이름 hng-v18-15 · 빌드 순서에 pa3.js (검사 내용만 바꿈)

## 2026-12-09 23:29 KST · 테스트
- test/v1815.js 작성 · 98 pass / 0 fail (phone + desk).
- 고친 버그: 불씨를 떨어뜨린 같은 프레임에 바로 다시 줍던 문제 (떨어진 불씨는 0.7초 뒤부터 주워요).
- 고친 버그: 2막 해결 뒤 붉은 협곡(a2w)을 다시 불러오면 옛 황야로 튕겨 낡은 문틀에 못 가던 문제 → a3KeepA2w() (pwild.js wInitSave).
- 테스트 쪽 수정: 보스 짐 테스트는 heroHp(1)+hurt(1), 2단계 회전은 이전 sweep 비우고 측정.
- 스크린샷 shots/v1815/ 01~11 (_phone/_desk). 전체 묶음 실행 중 (/tmp/v1815/run.sh).
- 23:52 KST: 전체 묶음 14개 통과 (v1815~chars), 나머지 실행 중.
