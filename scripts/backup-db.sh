#!/usr/bin/env bash
# ==============================================================================
# SkillBridge Automated PostgreSQL Backup Script (Phase 7)
# Usage: DATABASE_URL="postgresql://..." ./scripts/backup-db.sh [backup_dir]
# Retention: Automatically prunes backups older than 30 days.
# ==============================================================================

set -euo pipefail

BACKUP_DIR="${1:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"
TIMESTAMP="$(date -u +%Y%m%d_%H%M%S)"
BACKUP_FILE="${BACKUP_DIR}/skillbridge_${TIMESTAMP}.dump"

if [[ -z "${DATABASE_URL:-}" ]]; then
  if [[ -f "server/.env" ]]; then
    # shellcheck disable=SC1091
    set -a
    source server/.env
    set +a
  elif [[ -f ".env" ]]; then
    # shellcheck disable=SC1091
    set -a
    source .env
    set +a
  fi
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "[ERROR] DATABASE_URL environment variable is not set." >&2
  exit 1
fi

if ! command -v pg_dump >/dev/null 2>&1; then
  echo "[ERROR] pg_dump binary not found. Please install PostgreSQL client tools." >&2
  exit 1
fi

mkdir -p "${BACKUP_DIR}"

echo "[Backup] Starting PostgreSQL logical snapshot -> ${BACKUP_FILE}"
pg_dump \
  --dbname="${DATABASE_URL}" \
  --format=custom \
  --no-owner \
  --no-acl \
  --file="${BACKUP_FILE}"

# Generate SHA-256 checksum for integrity verification
if command -v sha256sum >/dev/null 2>&1; then
  sha256sum "${BACKUP_FILE}" > "${BACKUP_FILE}.sha256"
elif command -v shasum >/dev/null 2>&1; then
  shasum -a 256 "${BACKUP_FILE}" > "${BACKUP_FILE}.sha256"
fi

echo "[Backup] Completed: $(ls -lh "${BACKUP_FILE}" | awk '{print $5, $9}')"

# Prune backups older than retention policy
echo "[Backup] Pruning snapshots older than ${RETENTION_DAYS} days in ${BACKUP_DIR}..."
find "${BACKUP_DIR}" -type f \( -name "skillbridge_*.dump" -o -name "skillbridge_*.dump.sha256" \) -mtime +"${RETENTION_DAYS}" -delete

echo "[Backup] Done."
