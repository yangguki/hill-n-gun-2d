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
