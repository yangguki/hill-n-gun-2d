# 힐앤건 PWA (v10)

GitHub Pages 주소: https://yangguki.github.io/hill-n-gun-2d/
저장소 루트에 아래 파일만 복사하면 됩니다. (경로가 모두 상대 경로라 `/hill-n-gun-2d/` 아래에서도 동작합니다.)

## 저장소 루트에 복사할 파일
- `index.html`
- `manifest.webmanifest`
- `sw.js`
- `icons/icon-192.png`
- `icons/icon-512.png`
- `icons/icon-512-maskable.png`
- `icons/apple-touch-icon.png`

`src/`, `vendor/`, `server/`, `test/`, `tools/` 는 Pages에 올리지 않아도 됩니다. PeerJS는 `index.html`에 인라인되어 있습니다.

## 업데이트할 때 캐시 버전
서비스 워커는 **캐시 우선**입니다. `index.html`이나 아이콘을 바꾼 뒤에는 반드시 `sw.js` 맨 위의 `CACHE` 값을 올리세요.

예: `const CACHE='hng-v10-1';` → `const CACHE='hng-v10-2';`

값을 바꾸지 않으면 예전에 설치한 사람이 오프라인(그리고 온라인에서도) 옛 게임을 계속 보게 됩니다. 새 워커가 설치되면 `activate` 때 예전 캐시는 지워집니다. 사용자는 한 번 새로고침해야 새 버전을 받습니다.

## 아이콘을 다시 그릴 때
`python3 tools/make_icons.py` (외부 이미지 없이 코드로 그립니다.)

## 로컬 확인
`cd test && node pwa.js` — `http://127.0.0.1:8765/` 에서 매니페스트·워커·오프라인 캠페인을 검사합니다.
