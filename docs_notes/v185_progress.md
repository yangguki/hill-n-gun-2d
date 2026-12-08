# v18-5 progress (updated 2026-12-06 22:25 KST)
## Done
- 구미호 boss (관아 마당, 3 phases, HP bar, chest, first-clear save), 장승 대장군 mid boss (성곽 길)
- 화승 포수 / 해태 석상 / 부채 도사, NPCs (국밥집 할매, 똘이, 연이) + shop, 조선 music
- Case 「붉은 협곡 금고 털이」: witness 호킨스, 3 clues, case chip/log/pause line, gate opens by 3 clues (or 5 catches) + Lv7
- 연이: met dialogue in 도깨비 고을, comp flag + unlock card after 구미호 (flag+card only, not selectable: CHARS/versus/net risk)
- 구미호 culprit: gold $500 returned, 톱니 인장 seal flag + confession card
- test/joseon_gate.js: 199 pass / 0 fail (phone+desktop); PWA cache hng-v18-5; docs PROGRESS.md / TESTS.md updated
- shots: shots/joseon185/ 01-21 (phone + desktop)
- Full suite: all exit 0; alien, versus_net (138/138), t3 (T3_PASS) were flaky in the full run and pass rerun alone
## Left
- (reruns done)
- zips made: /workspace/hill-n-gun-v18-5.zip and -slim.zip (sw.js hng-v18-5 verified)
- final report

# v18-6 (연이 playable) started 22:38 KST — snapshot of v18-5 src at /tmp/src_v185_snapshot
## v18-6 plan (22:45 KST)
- 연이 NOT in CHARS/CH_LIST (versus/net untouched). Separate: HC.DRAW.yeoni + CH_YEONI, save.sy='yeoni' (story hero pick), jHeroCh() returns 'yeoni' when active. chOk() still rejects her => never in versus/net.
- Kit (wild + battle engines; boss/TB = look only): 편전 (rate x1.25, dmg x0.84, spread x0.55, arrow shots), 회피 걸음 (shorter/faster roll), 포승줄 (replaces bomb: roots small foes 2.6s, slows bosses, +20% dmg on snared).
- Unlock: save.w.jo.comp. UI: jHeroPick card (locked silhouette + "구미호를 잡으면 해금"), title shortcut 「연이 시험」.
## v18-6 milestones
- 22:55 code written: HC.DRAW.yeoni + yeoniBow (pch.js), src/pyn.js (kit, snare, arrows, dev start), hooks in pj/pc/p2/p3/p4/p6/pw/pwild/p7; cache hng-v18-8; BUILD_OK. NEXT: test/yeoni186.js, shots, suites, zips
- 23:05 test/yeoni186.js 48 pass (phone+desktop); shots in shots/yeoni186/ 01-08. NEXT: run joseon_gate/chars/versus + full suite (bg /tmp/v186r), docs, zips
- 23:40 full suite run1: all exit 0 except joseon_gate (build.sh regex, fixed), pwa (label, fixed), versus_net(flaky). Text updated for 연이 playable; rerunning solo set /tmp/v186r/solo.txt

## resume 23:27 KST
- Code + shots + docs already done. Solo rerun /tmp/v186r/solo.txt: joseon_gate, yeoni186, pwa, onboarding, restyle, chars all exit 0. versus still running (then versus_net). No v18-6 zips yet.
- NEXT: wait solo tests, make zips, final report.

## done 23:40 KST (Asia/Seoul)
- Solo reruns all exit 0: joseon_gate 199/0, yeoni186 48/0, pwa 18/0, onboarding, restyle, chars 31/0, versus 94/94, versus_net 138/138
- First full suite (except the 3 label/regex fails that were fixed, plus versus_net flake): wilderness/alien/journey/t3/net all exit 0 already
- Zips: /workspace/hill-n-gun-v18-6.zip (131121 KB, 16 yeoni shots + all shots) and -slim.zip (1488 KB, no shots). sw.js hng-v18-8, pyn.js, yeoni186.js inside. Forbidden-word scan clean.
- Nothing pushed or copied to Mac.
- 23:55 v18-7: root cause confirmed (jHeroPick resets bClose, paused stuck). Fixed jHeroPick(back). yeoni186 66/0. Running joseon/chars/versus/pwa. Shots yeoni187. Next: zips.
- 00:00 tests all pass: yeoni186 66/0, joseon 199/0, chars 31/0, versus 94/94, pwa 18/0. Zips hill-n-gun-v18-7.zip and -slim.zip. No push.
