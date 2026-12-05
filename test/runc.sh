#!/bin/bash
# runc.sh tier n gun  -> win count
tier=$1; n=$2; gun=${3:-revolver}; w=0
for i in $(seq 1 $n); do r=$(node bot.js $gun $tier 2>&1 | grep FINAL); echo "$r" | cut -c1-200; if echo "$r" | grep -q '"sc":"result"'; then if echo "$r" | grep -q '"stage":8'; then w=$((w+1)); fi; fi; done
echo "tier $tier gun $gun wins $w/$n"
