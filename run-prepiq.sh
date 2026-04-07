#!/bin/zsh

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
CLIENT_DIR="$ROOT_DIR/client"
SERVER_DIR="$ROOT_DIR/server/PrepIQ.Api"
DOTNET_HOME_DIR="$ROOT_DIR/.dotnet"

mkdir -p "$DOTNET_HOME_DIR"

if [[ ! -d "$CLIENT_DIR/node_modules" ]]; then
  echo "Frontend dependencies not found. Running npm install..."
  (cd "$CLIENT_DIR" && npm install)
fi

cleanup() {
  if [[ -n "${API_PID:-}" ]] && kill -0 "$API_PID" 2>/dev/null; then
    kill "$API_PID" 2>/dev/null || true
  fi

  if [[ -n "${CLIENT_PID:-}" ]] && kill -0 "$CLIENT_PID" 2>/dev/null; then
    kill "$CLIENT_PID" 2>/dev/null || true
  fi
}

trap cleanup EXIT INT TERM

echo "Starting PrepIQ API on https://localhost:5001 ..."
(
  cd "$SERVER_DIR"
  DOTNET_CLI_HOME="$DOTNET_HOME_DIR" dotnet run
) &
API_PID=$!

sleep 3

echo "Starting PrepIQ client on http://127.0.0.1:5173 ..."
(
  cd "$CLIENT_DIR"
  npm run dev -- --host 127.0.0.1
) &
CLIENT_PID=$!

echo
echo "PrepIQ is starting up."
echo "Frontend: http://127.0.0.1:5173"
echo "API:      https://localhost:5001"
echo "Press Ctrl+C to stop both services."
echo

wait "$CLIENT_PID"
