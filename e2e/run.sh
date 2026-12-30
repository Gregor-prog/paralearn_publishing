#!/usr/bin/env bash
# Browser tests.
#
#   npm run test:e2e         production build + the real backend (as production: two-factor required),
#                            a throwaway Postgres in Docker and a Paystack stand-in
#   npm run test:e2e:demo    production build in demo mode; no backend, no Docker
#
# Needs Google Chrome, and for the live run Docker plus the backend checked out next to this
# repository (or BACKEND_DIR=/path). Extra arguments go to Playwright, e.g. `-- --headed`.
# E2E_SKIP_BUILD=1 reuses the last website build while you edit tests.
# Nothing here reads an .env file, and only local addresses and fake keys are used.
set -euo pipefail
cd "$(dirname "$0")/.."

SUITE="${1:-live}"
[ $# -gt 0 ] && shift
WEB_PORT="${E2E_WEB_PORT:-3100}"
API_PORT="${E2E_API_PORT:-4100}"
PAYSTACK_PORT="${E2E_PAYSTACK_PORT:-4110}"
TMP="$(mktemp -d)"
DB=""
PIDS=()

cleanup() {
  local status=$?
  for pid in "${PIDS[@]}"; do kill "$pid" 2>/dev/null || true; done
  wait 2>/dev/null || true
  [ -n "$DB" ] && docker rm -f "$DB" >/dev/null 2>&1 || true
  if [ "$status" -ne 0 ] && [ -f "$TMP/api.log" ]; then
    mkdir -p test-results && cp "$TMP"/*.log test-results/ 2>/dev/null || true
    echo "Server logs are in test-results/"
  fi
  rm -rf "$TMP"
}
trap cleanup EXIT

for port in "$WEB_PORT" "$API_PORT" "$PAYSTACK_PORT"; do
  if (exec 3<>"/dev/tcp/127.0.0.1/$port") 2>/dev/null; then
    echo "Port $port is already in use." >&2
    exit 1
  fi
done

wait_for() { # url, log file
  for _ in $(seq 1 60); do
    curl -fsS -o /dev/null --max-time 2 "$1" 2>/dev/null && return 0
    sleep 0.5
  done
  echo "$1 did not start:" >&2
  tail -n 30 "$2" >&2
  exit 1
}

export NEXT_TELEMETRY_DISABLED=1
export NEXT_PUBLIC_SITE_URL="http://localhost:$WEB_PORT"
export E2E_BASE_URL="$NEXT_PUBLIC_SITE_URL"
if [ "$SUITE" = demo ]; then
  export NEXT_PUBLIC_API_MOCK=1
  # Placeholders: the tests intercept EmailJS, so nothing is ever sent.
  export NEXT_PUBLIC_EMAILJS_SERVICE_ID=e2e NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=e2e NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=e2e
else
  export NEXT_PUBLIC_API_MOCK=0 BACKEND_URL="http://127.0.0.1:$API_PORT"
fi

build_web() { [ -n "${E2E_SKIP_BUILD:-}" ] && return 0; npx next build >"$TMP/web-build.log" 2>&1 || { tail -n 40 "$TMP/web-build.log" >&2; return 1; }; }

if [ "$SUITE" = live ]; then
  BACKEND_DIR="$(cd "${BACKEND_DIR:-../parakletus-publishing-backend}" && pwd)"
  DB="pp-browser-e2e-$$-$RANDOM"
  docker run -d --rm --name "$DB" -e POSTGRES_USER=pp -e POSTGRES_PASSWORD=pp -e POSTGRES_DB=pp_e2e \
    --tmpfs /var/lib/postgresql/data:rw -p 127.0.0.1::5432 postgres:16-alpine >/dev/null
  DB_PORT="$(docker port "$DB" 5432/tcp | head -n1 | sed 's/.*://')"

  # Exported for the backend only (subshells below); random secrets, a fake test key.
  backend_env() {
    export NODE_ENV=production TRUST_PROXY_HOPS=1 PORT="$API_PORT" APP_URL="$E2E_BASE_URL" \
      DATABASE_URL="postgresql://pp:pp@127.0.0.1:$DB_PORT/pp_e2e?schema=public" \
      JWT_ACCESS_SECRET="$(openssl rand -hex 32)" MFA_ENCRYPTION_KEY="$(openssl rand -hex 32)" \
      EMAIL_DRIVER=console STORAGE_DRIVER=local STORAGE_LOCAL_DIR="$TMP/storage" \
      PAYSTACK_SECRET_KEY=sk_test_e2e_browser PAYSTACK_BASE_URL="http://127.0.0.1:$PAYSTACK_PORT" \
      THROTTLE_LIMIT=5000 THROTTLE_AUTH_LIMIT=500 OUTBOX_POLL_MS=300
  }

  build_web & WEB_BUILD=$!
  (
    cd "$BACKEND_DIR"
    npm run build >"$TMP/api-build.log" 2>&1 || { tail -n 30 "$TMP/api-build.log" >&2; exit 1; }
    backend_env
    for _ in $(seq 1 60); do docker exec "$DB" pg_isready -U pp -d pp_e2e -h 127.0.0.1 >/dev/null 2>&1 && break; sleep 0.5; done
    npx prisma migrate deploy >"$TMP/migrate.log" 2>&1 || { tail -n 30 "$TMP/migrate.log" >&2; exit 1; }
    npm run db:seed >"$TMP/seed.log" 2>&1 || { tail -n 30 "$TMP/seed.log" >&2; exit 1; }
    # The same command a real environment uses for its first administrator.
    node dist/cli/create-admin.js --email admin@e2e.test --first Ada --last Admin >"$TMP/admin.txt"
  )
  wait "$WEB_BUILD"
  E2E_ADMIN_LINK="$(grep -oE 'http://[^ ]+' "$TMP/admin.txt" | head -n1)"
  export E2E_ADMIN_LINK E2E_MAIL_LOG="$TMP/api.log" E2E_PAYSTACK_URL="http://127.0.0.1:$PAYSTACK_PORT"

  PAYSTACK_SECRET_KEY=sk_test_e2e_browser PAYSTACK_MOCK_PORT="$PAYSTACK_PORT" \
    WEBHOOK_URL="http://127.0.0.1:$API_PORT/api/v1/webhooks/paystack" \
    node e2e/support/paystack-mock.mjs >"$TMP/paystack.log" 2>&1 & PIDS+=($!)
  (backend_env; cd "$BACKEND_DIR"; exec node dist/main.js) >"$TMP/api.log" 2>&1 & PIDS+=($!)
  wait_for "http://127.0.0.1:$API_PORT/api/v1/health" "$TMP/api.log"
else
  build_web
fi

node node_modules/next/dist/bin/next start -p "$WEB_PORT" >"$TMP/web.log" 2>&1 & PIDS+=($!)
wait_for "$E2E_BASE_URL/login" "$TMP/web.log"

npx playwright test --project="$SUITE" "$@"
