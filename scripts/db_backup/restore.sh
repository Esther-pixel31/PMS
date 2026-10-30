#!/usr/bin/env bash
# Restores a backup made by backup.sh. THIS REPLACES THE CURRENT DATABASE.
#
# Usage:
#   scripts/db_backup/restore.sh <db_backup> [files_backup]
#   e.g. scripts/db_backup/restore.sh /var/backups/nyumbani/db_20261011_020000.dump \
#                                  /var/backups/nyumbani/files_20261011_020000.tar.gz
# Encrypted (.gpg) backups are decrypted using PASSPHRASE_FILE (from the environment or backup.env).
# Set RESTORE_CONFIRM=yes to skip the confirmation prompt.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
[ -f "$SCRIPT_DIR/backup.env" ] && . "$SCRIPT_DIR/backup.env"

COMPOSE_DIR="${COMPOSE_DIR:-$(cd "$SCRIPT_DIR/../.." && pwd)}"
DB_SERVICE="${DB_SERVICE:-db}"
BACKEND_SERVICE="${BACKEND_SERVICE:-backend}"
PASSPHRASE_FILE="${PASSPHRASE_FILE:-}"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*"; }
fail() { log "ERROR: $*"; exit 1; }

[ $# -ge 1 ] || { sed -n '2,9p' "$0"; exit 1; }
DB_BACKUP="$(realpath "$1")"
FILES_BACKUP="${2:+$(realpath "$2")}"
[ -r "$DB_BACKUP" ] || fail "can't read $DB_BACKUP"
[ -z "$FILES_BACKUP" ] || [ -r "$FILES_BACKUP" ] || fail "can't read $FILES_BACKUP"

cd "$COMPOSE_DIR"
compose() { docker compose "$@"; }

# Print a backup's plain contents to stdout, decrypting if needed.
read_backup() {
  case "$1" in
    *.gpg)
      [ -r "$PASSPHRASE_FILE" ] || fail "$1 is encrypted; set PASSPHRASE_FILE"
      gpg --batch --quiet --pinentry-mode loopback --passphrase-file "$PASSPHRASE_FILE" --decrypt "$1" ;;
    *) cat "$1" ;;
  esac
}

DB_USER="$(compose exec -T "$DB_SERVICE" printenv POSTGRES_USER)" || fail "can't reach the '$DB_SERVICE' container"
DB_NAME="$(compose exec -T "$DB_SERVICE" printenv POSTGRES_DB)"

if [ "${RESTORE_CONFIRM:-}" != "yes" ]; then
  echo "This will REPLACE all data in database '$DB_NAME' with $DB_BACKUP${FILES_BACKUP:+ and restore files from $FILES_BACKUP}."
  read -r -p "Type the database name to continue: " answer
  [ "$answer" = "$DB_NAME" ] || fail "cancelled"
fi

log "Restoring database '$DB_NAME'..."
read_backup "$DB_BACKUP" | compose exec -T "$DB_SERVICE" \
  pg_restore -U "$DB_USER" -d "$DB_NAME" --clean --if-exists --no-owner --single-transaction --exit-on-error
log "Database restored"

if [ -n "$FILES_BACKUP" ]; then
  log "Restoring uploaded files..."
  read_backup "$FILES_BACKUP" | compose exec -T "$BACKEND_SERVICE" tar xzf - -C /app/app
  log "Files restored"
fi

log "Restore complete. Restart the backend: docker compose restart $BACKEND_SERVICE"
