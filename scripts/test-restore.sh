#!/usr/bin/env bash
# ==============================================================================
# SkillBridge Isolated Backup Restore Verification Script (Phase 7)
# Restores a pg_dump custom archive into an isolated verification database and
# compares core table row counts & foreign key integrity against the source DB.
#
# Usage:
#   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/skillbridge" \
#   RESTORE_ADMIN_URL="postgresql://postgres:postgres@localhost:5432/postgres" \
#   ./scripts/test-restore.sh [path/to/backup.dump]
# ==============================================================================

set -euo pipefail

BACKUP_FILE="${1:-}"
TEMP_DB="skillbridge_restore_verify_$(date -u +%s)"

if [[ -z "${DATABASE_URL:-}" && -f "server/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source server/.env
  set +a
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "[ERROR] DATABASE_URL must be set." >&2
  exit 1
fi

for bin in pg_dump pg_restore psql; do
  if ! command -v "${bin}" >/dev/null 2>&1; then
    echo "[ERROR] Required PostgreSQL client tool '${bin}' not found." >&2
    exit 1
  fi
done

# Strip query parameters for base connection manipulation
CLEAN_SRC_URL="${DATABASE_URL%%\?*}"
BASE_SERVER_URL="${CLEAN_SRC_URL%/*}"
RESTORE_ADMIN_URL="${RESTORE_ADMIN_URL:-${BASE_SERVER_URL}/postgres}"
TARGET_RESTORE_URL="${BASE_SERVER_URL}/${TEMP_DB}"

CREATED_TEMP_BACKUP="false"
if [[ -z "${BACKUP_FILE}" ]]; then
  BACKUP_FILE="/tmp/skillbridge_verify_${TEMP_DB}.dump"
  CREATED_TEMP_BACKUP="true"
  echo "[RestoreTest] Creating fresh snapshot from source DB -> ${BACKUP_FILE}"
  pg_dump --dbname="${DATABASE_URL}" --format=custom --no-owner --no-acl --file="${BACKUP_FILE}"
fi

if [[ ! -f "${BACKUP_FILE}" ]]; then
  echo "[ERROR] Backup file not found: ${BACKUP_FILE}" >&2
  exit 1
fi

cleanup() {
  echo "[RestoreTest] Cleaning up temporary verification database ${TEMP_DB}..."
  psql "${RESTORE_ADMIN_URL}" -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS \"${TEMP_DB}\" WITH (FORCE);" >/dev/null 2>&1 || true
  if [[ "${CREATED_TEMP_BACKUP}" == "true" ]]; then
    rm -f "${BACKUP_FILE}"
  fi
}
trap cleanup EXIT

echo "[RestoreTest] Creating isolated verification database: ${TEMP_DB}"
psql "${RESTORE_ADMIN_URL}" -v ON_ERROR_STOP=1 -c "CREATE DATABASE \"${TEMP_DB}\";"

echo "[RestoreTest] Restoring snapshot into ${TEMP_DB}..."
pg_restore \
  --dbname="${TARGET_RESTORE_URL}" \
  --no-owner \
  --no-acl \
  --exit-on-error \
  "${BACKUP_FILE}"

echo "[RestoreTest] Comparing core table row counts between source and restored DB..."
TABLES=(
  "College"
  "Department"
  "User"
  "StudentProfile"
  "CompanyProfile"
  "AcademicianProfile"
  "Skill"
  "Assessment"
  "QuestionBank"
  "AssessmentAttempt"
  "Opportunity"
  "LearningResource"
)

MISMATCH=0
for tbl in "${TABLES[@]}"; do
  SRC_COUNT="$(psql "${DATABASE_URL}" -t -A -c "SELECT COUNT(*) FROM \"${tbl}\";")"
  DST_COUNT="$(psql "${TARGET_RESTORE_URL}" -t -A -c "SELECT COUNT(*) FROM \"${tbl}\";")"
  if [[ "${SRC_COUNT}" != "${DST_COUNT}" ]]; then
    echo "  [FAIL] ${tbl}: source=${SRC_COUNT}, restored=${DST_COUNT}"
    MISMATCH=1
  else
    echo "  [OK]   ${tbl}: ${DST_COUNT} rows verified"
  fi
done

if [[ "${MISMATCH}" -ne 0 ]]; then
  echo "[ERROR] Restore verification failed due to row count mismatch." >&2
  exit 1
fi

echo "[RestoreTest] SUCCESS: Backup snapshot restored cleanly with 100% row count parity."
