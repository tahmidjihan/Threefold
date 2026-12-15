#!/usr/bin/env bash
# ============================================================
# Threefold — run script (single entrypoint for everything)
# Usage:
#   ./run.sh             # plug-and-play: same as `up` (deps → leadgen → dashboard)
#   ./run.sh up          # ensure deps, run leadgen once, then start dashboard
#   ./run.sh dashboard   # Next.js UI  → :3007 (Bond. Shaken, not stirred.)
#   ./run.sh backend     # shared API  → :5007 (placeholder, not built yet)
#   ./run.sh leadgen     # pipeline once (venv worker — no port, like cron)
#   ./run.sh outbound    # SMTP worker (placeholder — no port, managed via backend)
#   ./run.sh all         # leadgen → dashboard (assumes deps are installed)
#   ./run.sh ports       # show the port map
#   ./run.sh help
# Env: always loaded from ROOT .env (centralized). Per-folder .env
# files are legacy fallbacks — root wins.
# Note: postgres is an EXTERNAL managed DB (Neon etc.) — nothing to
# run locally, so there is no `db` command. Just set DATABASE_URL.
# ============================================================
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

if [[ ! -f .env ]]; then
  echo "[run] no .env — copying from .env.example (edit it after)."
  cp .env.example .env
fi
# Load root env (centralized). Tolerate missing file/odd lines by sourcing in a subshell check.
set -a
# shellcheck disable=SC1091
source .env
set +a

FRONTEND_PORT="${FRONTEND_PORT:-3007}"
BACKEND_PORT="${BACKEND_PORT:-5007}"

export DATABASE_URL SALESITERATE_DATABASE_URL
export FRONTEND_PORT BACKEND_PORT
export PORT="$FRONTEND_PORT"   # Next.js respects PORT

LEADGEN_PY="${LEADGEN_PY:-$ROOT/leadgen/.venv/bin/python}"
[[ -x "$LEADGEN_PY" ]] || LEADGEN_PY="$ROOT/leadgen/.venv/bin/python3"
[[ -x "$LEADGEN_PY" ]] || LEADGEN_PY="python3"

show_ports() {
  cat <<EOF
[run] port map — just two. Workers (leadgen, outbound) need none:
  dashboard  :$FRONTEND_PORT  Bond. Shaken, not stirred. (dodges 3000/3001/5173)
  backend    :$BACKEND_PORT  Bond's backend. Licensed to serve JSON. (dodges 5000/8000/8080)
  leadgen    (no port — CLI worker, like cron)
  outbound   (no port — worker script, managed via backend when built)
EOF
}

ensure_dashboard() {
  # Deps may be hoisted to root (npm workspaces) or installed in dashboard/.
  local has_deps=false
  if [[ -x dashboard/node_modules/.bin/next ]] || [[ -x node_modules/.bin/next ]]; then
    has_deps=true
  fi

  if [[ "$has_deps" == false ]]; then
    echo "[run] dashboard deps missing — installing…"
    if command -v npm >/dev/null 2>&1; then
      # Prefer workspace-aware install from root when workspaces are configured.
      if [[ -f package.json ]] && grep -q '"workspaces"' package.json; then
        if npm ci; then
          :
        else
          echo "[run] npm ci failed, falling back to npm install…"
          npm install
        fi
      else
        if (cd dashboard && npm ci); then
          :
        else
          echo "[run] npm ci failed, falling back to npm install…"
          (cd dashboard && npm install)
        fi
      fi
    else
      echo "[run] error: npm not found. Install Node.js 20+ and re-run." >&2
      exit 1
    fi
  fi

  # Prisma client is generated into dashboard/src/generated/prisma (see schema.prisma).
  if [[ ! -d dashboard/src/generated/prisma ]]; then
    echo "[run] generating prisma client…"
    (cd dashboard && npx prisma generate) || echo "[run] warn: prisma generate failed (check DATABASE_URL / schema)."
  fi
}

ensure_leadgen() {
  if [[ ! -x "$ROOT/leadgen/.venv/bin/python" ]] && [[ ! -x "$ROOT/leadgen/.venv/bin/python3" ]]; then
    if ! command -v python3 >/dev/null 2>&1; then
      echo "[run] error: python3 not found. Install Python 3.11+ to use leadgen." >&2
      return 1
    fi
    echo "[run] leadgen venv missing — setting up…"
    python3 -m venv leadgen/.venv
    # shellcheck disable=SC1091
    source leadgen/.venv/bin/activate
    pip install --upgrade pip -q
    pip install -r leadgen/requirements.txt
    deactivate || true
    LEADGEN_PY="$ROOT/leadgen/.venv/bin/python"
  fi
  mkdir -p leadgen/exports
}

cmd_dashboard() {
  echo "[run] dashboard → http://localhost:$FRONTEND_PORT (PORT=$FRONTEND_PORT)"
  (cd dashboard && npm run dev -- --port "$FRONTEND_PORT")
}

cmd_leadgen() {
  echo "[run] leadgen worker (venv: $LEADGEN_PY)…"
  (cd leadgen && "$LEADGEN_PY" -m pipeline.run_daily)
}

cmd_all() {
  echo "[run] all: leadgen → dashboard (leadgen failure won't block dashboard)"
  if cmd_leadgen; then
    :
  else
    echo "[run] warn: leadgen failed (check DATABASE_URL / network). Continuing to dashboard…" >&2
  fi
  cmd_dashboard
}

cmd_up() {
  echo "[run] up: ensuring deps, then leadgen → dashboard"
  ensure_dashboard
  if ensure_leadgen; then
    :
  else
    echo "[run] warn: leadgen setup failed; skipping leadgen and starting dashboard." >&2
    cmd_dashboard
    return
  fi
  echo "[run] all: leadgen → dashboard (leadgen failure won't block dashboard)"
  if cmd_leadgen; then
    :
  else
    echo "[run] warn: leadgen failed (check DATABASE_URL / network). Continuing to dashboard…" >&2
  fi
  cmd_dashboard
}

case "${1:-up}" in
  up|start)   cmd_up ;;
  dashboard)  ensure_dashboard; cmd_dashboard ;;
  backend)    echo "[run] backend not built yet — port :$BACKEND_PORT reserved. See backend/README.md." ;;
  leadgen)    ensure_leadgen; cmd_leadgen ;;
  all)        ensure_dashboard; ensure_leadgen; cmd_all ;;
  outbound)   echo "[run] outbound not built yet — worker script, no port (will be managed via backend). See outbound/README.md." ;;
  ports)      show_ports ;;
  help|-h|--help) show_ports; echo "usage: ./run.sh [up|dashboard|backend|leadgen|all|outbound|ports]  (default: up)" ;;
  *) echo "[run] unknown: $1"; echo "usage: ./run.sh [up|dashboard|backend|leadgen|all|outbound|ports]  (default: up)"; exit 1 ;;
esac
