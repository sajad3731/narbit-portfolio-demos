#!/bin/zsh
# usage: rebuild.sh <appdir> <deploydir> <port>

pkill -f "wrangler.*dev --port $3" || true
cd $1; rm -rf dist .cloudflare
npx vite build > build.log 2>&1 || true
if grep -q "Build failed" build.log; then grep -B2 -A12 "Build failed" build.log | grep -v "^\s*at " | head -30; exit 1; fi
cd $2; rm -rf .wrangler
(npx wrangler@latest dev --port $3 --ip 127.0.0.1 > wdev.log 2>&1 &)
for i in $(seq 1 40); do c=$(curl -s --noproxy '*' -m 30 -o /dev/null -w "%{http_code}" http://127.0.0.1:$3/ 2>/dev/null); [ "$c" != "000" ] && break; sleep 2; done
echo "up: $c"
