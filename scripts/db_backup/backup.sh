#!/usr/bin/env bash
# Backs up the Nyumbani Homes database and uploaded files.
#
# Creates, in $BACKUP_DIR:
#   db_<timestamp>.dump        - PostgreSQL custom-format dump (compressed, restorable with restore.sh)
#   files_<timestamp>.tar.gz   - lease documents and generated reports from the backend container
# Optionally encrypts both with GPG and copies them off the server with rclone.
#
# Settings (environment variables, or put them in scripts/db_backup/backup.env):
#   COMPOSE_DIR       folder containing docker-compose.yml        (default: repo root)
#   BACKUP_DIR        where backups are written                   (default: /var/backups/nyumbani)
#   RETENTION_DAYS    delete local backups older than this        (default: 14)
#   DB_SERVICE        compose service running Postgres            (default: db)
#   BACKEND_SERVICE   compose service running the API             (default: backend)
#   PASSPHRASE_FILE   if set, encrypt backups with this GPG passphrase file (chmod 600)
#   RCLONE_REMOTE     if set, copy backups there, e.g. "gdrive:nyumbani-backups"
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
[ -f "$SCRIPT_DIR/backup.env" ] && . "$SCRIPT_DIR/backup.env"

COMPOSE_DIR="${COMPOSE_DIR:-$(cd "$SCRIPT_DIR/../.." && pwd)}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/nyumbani}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
DB_SERVICE="${DB_SERVICE:-db}"
BACKEND_SERVICE="${BACKEND_SERVICE:-backend}"
PASSPHRASE_FILE="${PASSPHRASE_FILE:-}"
RCLONE_REMOTE="${RCLONE_REMOTE:-}"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*"; }
fail() { log "ERROR: $*"; exit 1; }

# Never let two backups run at once (e.g. a slow run overlapping the next cron run).
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"
exec 9>"$BACKUP_DIR/.lock"
flock -n 9 || fail "another backup is already running"

cd "$COMPOSE_DIR"
compose() { docker compose "$@"; }

STAMP="$(date '+%Y%m%d_%H%M%S')"
DB_FILE="$BACKUP_DIR/db_$STAMP.dump"
FILES_FILE="$BACKUP_DIR/files_$STAMP.tar.gz"
umask 077  # backups contain tenant personal data: readable by the owner only

# ---- Database ----
# Credentials are read from the db container itself, so no password is stored in this script.
DB_USER="$(compose exec -T "$DB_SERVICE" printenv POSTGRES_USER)" || fail "can't reach the '$DB_SERVICE' container"
DB_NAME="$(compose exec -T "$DB_SERVICE" printenv POSTGRES_DB)"
log "Dumping database '$DB_NAME'..."
compose exec -T "$DB_SERVICE" pg_dump -U "$DB_USER" -d "$DB_NAME" --format=custom --no-owner > "$DB_FILE" \
  || { rm -f "$DB_FILE"; fail "pg_dump failed"; }

# A dump that can't be listed can't be restored - check it now, not on the day we need it.
compose exec -T "$DB_SERVICE" pg_restore --list < "$DB_FILE" > /dev/null \
  || { rm -f "$DB_FILE"; fail "database dump is not readable"; }
TABLES="$(compose exec -T "$DB_SERVICE" pg_restore --list < "$DB_FILE" | grep -c ' TABLE DATA ' || true)"
log "Database dump OK: $(du -h "$DB_FILE" | cut -f1), $TABLES tables"

# ---- Uploaded files ----
log "Archiving uploaded files..."
if compose exec -T "$BACKEND_SERVICE" sh -c 'cd /app/app && ls -d lease_documents generated_reports 2>/dev/null | xargs -r tar czf - ' > "$FILES_FILE"; then
  log "Files archive OK: $(du -h "$FILES_FILE" | cut -f1), $(tar tzf "$FILES_FILE" | grep -vc '/$' || true) files"
else
  rm -f "$FILES_FILE"
  fail "could not archive files from the '$BACKEND_SERVICE' container"
fi

# ---- Encrypt (optional) ----
OUTPUTS=("$DB_FILE" "$FILES_FILE")
if [ -n "$PASSPHRASE_FILE" ]; then
  [ -r "$PASSPHRASE_FILE" ] || fail "PASSPHRASE_FILE '$PASSPHRASE_FILE' is not readable"
  ENCRYPTED=()
  for f in "${OUTPUTS[@]}"; do
    gpg --batch --yes --quiet --pinentry-mode loopback --passphrase-file "$PASSPHRASE_FILE" \
        --symmetric --cipher-algo AES256 -o "$f.gpg" "$f"
    rm -f "$f"
    ENCRYPTED+=("$f.gpg")
  done
  OUTPUTS=("${ENCRYPTED[@]}")
  log "Encrypted backups with GPG (AES-256)"
fi

# ---- Off-site copy (optional) ----
if [ -n "$RCLONE_REMOTE" ]; then
  for f in "${OUTPUTS[@]}"; do
    rclone copy "$f" "$RCLONE_REMOTE" || fail "off-site copy to $RCLONE_REMOTE failed"
  done
  rclone delete "$RCLONE_REMOTE" --min-age "${RETENTION_DAYS}d" || log "WARNING: could not prune old off-site backups"
  log "Copied to $RCLONE_REMOTE"
else
  log "WARNING: RCLONE_REMOTE not set - backups exist only on this server"
fi

# ---- Retention ----
find "$BACKUP_DIR" -maxdepth 1 -type f \( -name 'db_*' -o -name 'files_*' \) -mtime +"$RETENTION_DAYS" -print -delete \
  | sed 's/^/Deleted old backup: /'

log "Backup complete: ${OUTPUTS[*]}"
