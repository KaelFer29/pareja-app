#!/usr/bin/env bash
[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0

cd "$CLAUDE_PROJECT_DIR" || exit 1
INSTALLED=node_modules/.installed-lock.sha256

if ! sha256sum --check --status "$INSTALLED" 2>/dev/null; then
  rm -f "$INSTALLED"
  if npm ci --no-audit --no-fund --loglevel=error >/dev/null; then
    sha256sum package-lock.json >"$INSTALLED"
  else
    echo "No se pudieron instalar las dependencias. Corre npm ci y revisa el error." >&2
  fi
fi
