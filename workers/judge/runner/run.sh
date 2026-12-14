#!/bin/sh
# Java 채점 러너. 컨테이너(Cloudflare Sandbox)와 로컬 개발 환경에서 똑같이 쓴다.
# 사용법: run.sh <작업 디렉터리> <테스트당 제한 ms> <테스트 개수>
# 기대 출력은 이 스크립트에 오지 않는다. 비교는 바깥(Next.js 서버)에서 한다.
set -u
dir="$1"; limit_ms="$2"; count="$3"
cd "$dir" || exit 2

if ! javac -encoding UTF-8 -J-Xshare:auto Main.java 2> compile.txt; then
  echo "COMPILE_ERROR"
  exit 0
fi

# JVM 기동 시간(약 0.3~0.5초)을 감안해 1초를 더 준다.
limit_s=$(awk "BEGIN { printf \"%.2f\", ($limit_ms + 1000) / 1000 }")
i=0
while [ "$i" -lt "$count" ]; do
  start=$(date +%s%3N)
  timeout -s KILL "$limit_s" java -Xss64m -Xmx256m -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -cp . Main \
    < "in_$i.txt" > "out_$i.txt" 2> "err_$i.txt"
  code=$?
  end=$(date +%s%3N)
  echo "CASE $i $code $((end - start))"
  # 시간 초과·런타임 에러가 나면 나머지 테스트는 돌리지 않는다(컨테이너 시간 절약)
  [ "$code" -ne 0 ] && break
  i=$((i + 1))
done
