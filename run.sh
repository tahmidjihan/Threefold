#!/usr/bin/env bash
# ============================================================
# Threefold — run script (single entrypoint for everything)
# Usage:
#   ./run.sh dashboard   # Next.js UI  → :3007 (Bond. Shaken, not stirred.)
#   ./run.sh backend     # shared API  → :5007 (placeholder, not built yet)
#   ./run.sh leadgen     # pipeline once (venv worker — no port, like cron)
#   ./run.sh outbound    # SMTP worker (placeholder — no port, managed via backend)
#   ./run.sh all         # leadgen → dashboard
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

[[ -f .env ]] || { echo "[run] no .env — copying from .env.example (edit it after)."; cp .env.example .env; }
set -a; source .env; set +a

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

cmd_dashboard() {
  echo "[run] dashboard → http://localhost:$FRONTEND_PORT (PORT=$FRONTEND_PORT)"
  (cd dashboard && npm run dev -- --port "$FRONTEND_PORT")
}

cmd_leadgen() {
  echo "[run] leadgen worker (venv: $LEADGEN_PY)…"
  (cd leadgen && "$LEADGEN_PY" -m pipeline.run_daily)
}

cmd_all() {
  echo "[run] all: leadgen → dashboard"
  cmd_leadgen
  cmd_dashboard
}

case "${1:-help}" in
  dashboard)  cmd_dashboard ;;
  backend)    echo "[run] backend not built yet — port :$BACKEND_PORT reserved. See backend/README.md." ;;
  leadgen)    cmd_leadgen ;;
  all)        cmd_all ;;
  outbound)   echo "[run] outbound not built yet — worker script, no port (will be managed via backend). See outbound/README.md." ;;
  ports)      show_ports ;;
  help|-h|--help|"") show_ports; echo "usage: ./run.sh {dashboard|backend|leadgen|all|outbound|ports}" ;;
  *) echo "[run] unknown: $1"; echo "usage: ./run.sh {dashboard|backend|leadgen|all|outbound|ports}"; exit 1 ;;
esac
