#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PUBLIC_DIR="$ROOT_DIR/public"
OUTPUT_PDF="$PUBLIC_DIR/cv-web.pdf"
CHROMIUM_BIN="${CHROMIUM_BIN:-/usr/bin/chromium}"
SKIP_BUILD=0

for arg in "$@"; do
  case "$arg" in
    --skip-build)
      SKIP_BUILD=1
      ;;
    -h | --help)
      echo "Usage: $(basename "$0") [--skip-build]"
      exit 0
      ;;
    *)
      echo "Unknown option: $arg" >&2
      exit 1
      ;;
  esac
done

if [[ ! -x "$CHROMIUM_BIN" ]]; then
  echo "Chromium binary not found or not executable: $CHROMIUM_BIN" >&2
  exit 1
fi

cd "$ROOT_DIR"

if (( SKIP_BUILD == 0 )); then
  pnpm build
fi

PORT="$(
  node -e '
    const net = require("node:net");
    const server = net.createServer();
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        process.exit(1);
      }
      server.close(() => console.log(address.port));
    });
  '
)"

SERVER_LOG="$(mktemp)"
SERVER_PID=""

cleanup() {
  if [[ -n "$SERVER_PID" ]]; then
    pkill -P "$SERVER_PID" 2>/dev/null || true
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -f "$SERVER_LOG"
}
trap cleanup EXIT INT TERM

pnpm exec next start -p "$PORT" -H 127.0.0.1 >"$SERVER_LOG" 2>&1 &
SERVER_PID=$!

CV_URL="http://127.0.0.1:${PORT}/cv"
READY=0

for _ in $(seq 1 60); do
  if ! kill -0 "$SERVER_PID" 2>/dev/null; then
    echo "Next.js server exited unexpectedly:" >&2
    cat "$SERVER_LOG" >&2
    exit 1
  fi

  if node -e '
    const url = process.argv[1];
    fetch(url)
      .then((res) => process.exit(res.status === 200 ? 0 : 1))
      .catch(() => process.exit(1));
  ' "$CV_URL"; then
    READY=1
    break
  fi

  sleep 0.5
done

if (( READY == 0 )); then
  echo "Timed out waiting for $CV_URL to respond with HTTP 200:" >&2
  cat "$SERVER_LOG" >&2
  exit 1
fi

mkdir -p "$PUBLIC_DIR"
"$CHROMIUM_BIN" \
  --headless \
  --disable-gpu \
  --no-pdf-header-footer \
  --print-to-pdf="$OUTPUT_PDF" \
  "$CV_URL"

if [[ ! -s "$OUTPUT_PDF" ]]; then
  echo "Expected non-empty PDF at $OUTPUT_PDF" >&2
  exit 1
fi

echo "Generated $OUTPUT_PDF"
