#!/bin/bash
# 맥에서 더블클릭: 로컬 서버를 열고 브라우저로 덱을 띄운다
cd "$(dirname "$0")"
PORT=8766
node ../_orchestration/serve.js . "$PORT" >/dev/null 2>&1 &
SERVER=$!
sleep 1
open "http://127.0.0.1:$PORT/index.html"
echo "강의 덱 실행 중: http://127.0.0.1:$PORT/index.html  (이 창을 닫으면 종료)"
wait $SERVER
