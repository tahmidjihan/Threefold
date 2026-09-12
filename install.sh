#!/usr/bin/env bash
# ============================================================
# Threefold — dependency script (one-shot setup)
# Usage: ./install.sh
# Installs everything each service needs, bootstraps root .env,
# and leaves you ready for ./run.sh
# Note: postgres is EXTERNAL (managed hosting) — nothing to
# install for the DB. Just put its URL in .env as DATABASE_URL.
# ============================================================
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

say()  { printf '\033[1;34m[install]\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[warn]\033[0m %s\n' "$*" >&2; }
die()  { printf '\033[1;31m[fail]\033[0m %s\n' "$*" >&2; exit 1; }

command -v node  >/dev/null 2>&1 || die "node not found — install Node 20+ first (https://nodejs.org)."
command -v python3 >/dev/null 2>&1 || die "python3 not found — install Python 3.11+ first."

say "node $(node -v) / npm $(npm -v) / python $(python3 --version 2>&1)"

# --- 1. Central env ---
if [[ ! -f .env ]]; then
  cp .env.example .env
  say "created .env from .env.example — set DATABASE_URL (your managed DB) before real use."
else
  say ".env already exists — leaving it alone."
fi

# --- 2. Dashboard (Next.js) deps ---
if [[ -f dashboard/package.json ]]; then
  say "installing dashboard deps (npm ci)…"
  (cd dashboard && npm ci)
  say "generating prisma client…"
  # shellcheck disable=SC1091
  set -a; source "$ROOT/.env"; set +a
  (cd dashboard && npx prisma generate) || warn "prisma generate failed — check DATABASE_URL in .env."
else
  warn "dashboard/package.json missing — skipped."
fi

# --- 3. Leadgen (Python worker) deps ---
if [[ -f leadgen/requirements.txt ]]; then
  say "setting up leadgen venv (.venv)…"
  python3 -m venv leadgen/.venv 2>/dev/null || warn "venv creation failed — will try system pip."
  # shellcheck disable=SC1091
  if [[ -f leadgen/.venv/bin/activate ]]; then
    # shellcheck disable=SC1091
    source leadgen/.venv/bin/activate
    pip install --upgrade pip -q
    pip install -r leadgen/requirements.txt
    say "leadgen python deps installed into leadgen/.venv."
  else
    pip install --user -r leadgen/requirements.txt || warn "pip install failed."
  fi
  mkdir -p leadgen/exports
else
  warn "leadgen/requirements.txt missing — skipped."
fi

# --- 4. Placeholders get a pulse ---
mkdir -p backend/src outbound/src

say "done. Next steps:"
echo "  1. edit .env  (set DATABASE_URL to your managed DB)"
echo "  2. ./run.sh leadgen     # one pipeline run (worker, no port)"
echo "  3. ./run.sh dashboard   # UI on port 3007"
