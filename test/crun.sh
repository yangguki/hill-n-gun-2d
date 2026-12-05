#!/bin/bash
# crun.sh tier n [gun]  (병렬) -> 승수
tier=$1; n=$2; gun=${3:-revolver}
seq 1 $n | xargs -P 8 -I{} sh -c "node bot.js $gun $tier 2>&1 | grep FINAL" > /tmp/crun_$tier.txt
w=$(grep -c '"sc":"result","stage":8' /tmp/crun_$tier.txt); e=$(grep -vc 'ERRS 0' /tmp/crun_$tier.txt)
echo "tier $tier gun $gun wins $w/$n errors $e"
