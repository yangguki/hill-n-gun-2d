# 친구 대전 (v7) 실행 안내

## 플레이
타이틀 → 모드 선택 → '친구 대전' → 방 만들기(코드/복사/공유) 또는 코드 입력 참가.
`index.html?room=CODE` 링크로 열면 자동 참가. 둘 다 총·특성 선택, 방장이 맵·판수(3판/5판) 선택, 둘 다 준비하면 시작.

## URL 옵션
- `?room=CODE` : 방 자동 참가
- `?sig=host:port` (예 `?sig=192.168.0.10:9000`, https 페이지면 `wss` 사용) : 공용 PeerJS 브로커 대신 우리 서버로 시그널링
- `?turn=1` : PeerJS 공용 TURN 사용(검증 안 됨, 보장 없음)
기본: 공용 PeerJS 브로커(0.peerjs.com, 계정 불필요) + Google STUN. TURN 없음.

## 자체 시그널링 서버
`cd server && node server.js 9000` (의존성 없음). index.html 정적 제공, `/health`, `/peerjs/id` 제공.
같은 Wi-Fi라면 `http://<PC IP>:9000/?sig=<PC IP>:9000` 로 열 수 있지만, 휴대폰 브라우저는 HTTPS가 아니면 클립보드 등 일부 기능이 제한될 수 있음.

## 휴대폰 2대로 하려면
- HTTPS 주소가 필요: GitHub Pages / Netlify / Cloudflare Pages 같은 정적 호스팅(계정·배포 필요 → 사용자 승인 필요) 또는 터널(cloudflared 등, 외부 공개 → 사용자 승인 필요)
- index.html 한 파일만 올리면 됨(시그널링은 공용 브로커 사용)
- 위험: 이동통신망(CGNAT/대칭 NAT)끼리는 TURN 없이 연결 실패 가능 → 한쪽이 Wi-Fi면 성공률이 올라감. 방장 탭이 백그라운드로 가면 경기가 멈춤.

## v13 대전(통합) 프로토콜
- 대전 하나가 3대3 엔진(`pt.js`, `TM_V=13`, 피어 접두어 `hillngun-v13t-`)을 쓰고 1대1~3대3 을 모두 처리. 방장이 판정, 도전자는 입력 30Hz 전송, 방장이 스냅샷 전송(구조 v10 와 같음)
- 인원은 `TNET.sz=[a,b]`. 방장이 팀0, 로비 `lob`/`wel`/`go` 메시지에 `sz` 포함. 인원 변경 시 방장이 도전자를 팀 안 자리 범위 안으로 옮김(자리 부족하면 상대 팀으로)
- 1대1 전용 온라인(`pn.js`, `NET_V=9`)은 메뉴에서 빠졌지만 내부 코드·테스트용으로 남김
- 발사/장전 모드: `ctlPack()` 이 `{rm,fm}`(대전) 과 `{rmode,fmode}`(1:1) 를 함께 돌려줌
- 봇 난이도: `lob`/`go`/`rejoin go` 에 `ai` (`easy`|`normal`|`hard`|`ace`). 없으면 보통. TM_V 13 유지
