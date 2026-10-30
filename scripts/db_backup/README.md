# Database and file backups

`backup.sh` saves the PostgreSQL database and uploaded lease documents, checks the dump can be read,
optionally encrypts and copies them off the server, and deletes local copies older than 14 days.
`restore.sh` puts a backup back.

## One-time setup on the VPS

Run these from the project folder (the one containing `docker-compose.yml`).

**1. Create a passphrase for encryption.** Store a copy somewhere safe off the server (e.g. a
password manager). Without it the backups cannot be opened.

```bash
sudo mkdir -p /root/.nyumbani && sudo chmod 700 /root/.nyumbani
openssl rand -base64 32 | sudo tee /root/.nyumbani/backup-passphrase > /dev/null
sudo chmod 600 /root/.nyumbani/backup-passphrase
```

**2. Set up an off-site destination** (strongly recommended - a backup on the same server is lost
if the server is). With [rclone](https://rclone.org/) and Google Drive:

```bash
sudo apt install rclone
sudo rclone config        # create a remote named "gdrive" of type "drive"
```

**3. Create `scripts/db_backup/backup.env`** (not committed to git):

```bash
BACKUP_DIR=/var/backups/nyumbani
RETENTION_DAYS=14
PASSPHRASE_FILE=/root/.nyumbani/backup-passphrase
RCLONE_REMOTE=gdrive:nyumbani-backups
```

**4. Run it once by hand and check the output:**

```bash
sudo scripts/db_backup/backup.sh
```

**5. Schedule it daily at 2 a.m.** with `sudo crontab -e`:

```
0 2 * * * /path/to/PMS/scripts/db_backup/backup.sh >> /var/log/nyumbani-backup.log 2>&1
```

Check `/var/log/nyumbani-backup.log` now and then. The script exits with an error (and logs
`ERROR:`) if anything fails.

## Restoring

```bash
sudo scripts/db_backup/restore.sh /var/backups/nyumbani/db_<stamp>.dump.gpg \
                                  /var/backups/nyumbani/files_<stamp>.tar.gz.gpg
docker compose restart backend
```

To restore from the off-site copy, download it first: `rclone copy gdrive:nyumbani-backups/<file> .`

It asks you to type the database name before replacing anything. Practise a restore on a test
server every few months - a backup you have never restored is not a backup you can rely on.
