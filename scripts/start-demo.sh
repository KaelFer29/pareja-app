#!/usr/bin/env bash
set -euo pipefail
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_DIR"

ENV_FILE=".env.development.local"
MARK="# Lo crea npm run start:demo y lo borra al terminar"
export DEMO_PORT=54399

if [ -e "$ENV_FILE" ] && ! grep -qF "$MARK" "$ENV_FILE"; then
  echo "Ya tienes un $ENV_FILE propio. Muévelo antes de usar el modo demo." >&2
  exit 1
fi

bash scripts/start-android-emulator.sh

stop_demo() {
  rm -f "$ENV_FILE"
  kill "$SERVER_PID" 2>/dev/null || true
}

npx --yes tsx@4 tests/demo/server.js &
SERVER_PID=$!
trap stop_demo EXIT
trap 'exit 130' INT TERM HUP

HOST="$(hostname -I | awk '{print $1}')"
printf '%s\nEXPO_PUBLIC_SUPABASE_URL=http://%s:%s\nEXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=demo\n' \
  "$MARK" "$HOST" "$DEMO_PORT" >"$ENV_FILE"

echo "Modo demo: datos inventados que se pierden al cerrar. Entra con cualquier correo y contraseña."
npx expo start --dev-client --port 8081
