#!/bin/sh
# 모든 시험을 순서대로 돌려요. 먼저 이 폴더에서 `npm install` 한 번 필요해요.
cd "$(dirname "$0")"
F=../index.html
echo "== 3D 렌더 (PC)";      node r3test.js $F | tail -3
echo "== 3D 렌더 (휴대폰)";  node r3touch.js $F | tail -3
echo "== 달리기 속도";       node tsprt.js $F | tail -2
echo "== 품질 자동 낮춤 PC";  node perftest.js $F | tail -2
echo "== 품질 자동 낮춤 폰";  node perftouch.js $F | tail -2
echo "== claude.ai 방 온라인"; node nettest.js $F | grep -i "err\|p95"
echo "== 중계 서버 온라인 (3명, 방장 이탈/중간 입장)"; node peertest2.js $F | grep -i "err\|after\|joins"
echo "== 다른 유저 키 입력";  node peertest3.js $F | sed -n '7,9p'
echo "== 지연 60ms + 흔들림 150ms"; node lat.js $F 60 150 | grep "others\|me \|jitter\|msgs"
