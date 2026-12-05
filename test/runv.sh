#!/bin/bash
# runv.sh rival n gun fmt
r=$1; n=$2; gun=${3:-revolver}; fmt=${4:-3}; w=0
for i in $(seq 1 $n); do o=$(node botvs.js $r $gun $fmt 2>&1 | grep RESULT); if echo "$o" | grep -q VICTORY; then w=$((w+1)); fi; if echo "$o" | grep -q 'ERRS [1-9]'; then echo "$o"; fi; done
echo "rival $r gun $gun wins $w/$n"
