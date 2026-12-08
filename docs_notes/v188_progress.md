# v18-8 Act 1 "폴 가족 사건" progress (started 2026-12-08 18:33 KST)
## Plan
1. read design canvases
2. src/pact1.js: act1 state save.a1, scene in wild 먼지마을 area, NPCs, clues, 밥 boss, ending, letter
3. new-save start hook
4. test/act1_188.js, shots/act1188, suites, zips
## Milestones

## Milestones
- [x] src/pact1.js written (Act 1 state machine, art, boss, cards, board, case log) + build.sh (before p7.js) + joseon_gate regex
- [x] pwild.js hooks (toWild a1Init, wPois/wTarget/wTrigger/wDrawPoi, spawn gate, a1AI, wKill, bomb mult, ground/list/coin draw, HUD chip, pause line+수첩, wOpening→a1Start)
- [x] test/lib.js: __noAct1 unless opts.act1 · cache hng-v18-8 bumped
- [x] test/act1_188.js 93/0 (phone+desk). Boss HP 3000: kite bot 80s no damage; standing still ~77s with refills (dies in ~19s without dodging; Bob keeps HP on death)
- Design: 1막 해결 시 caught[0]=1(쥐돌이=동료), caught[1]=1(빈털터리 밥=기존 2번 수배범과 같은 인물) → 다음 수배 3번째
- [x] regression: act1_188 93/0 · yeoni186 66/0 · joseon_gate 199/0 · chars 31/0 · versus 94/94 · pwa 18/0 · journey 75/0 · wilderness 68/0 · story 40/0 · onboarding 35/1 in suite (flaky: one foe killed early) → 36/0 solo ×2
- [x] shots/act1188/ 14 shots × phone/desk · PROGRESS.md/TESTS.md updated
- [x] final re-run (yeoni 66/0 · joseon 199/0 · chars 31/0 · versus 94/94) · zips
