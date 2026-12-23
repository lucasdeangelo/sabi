#!/bin/sh
# Cópia diária do banco (formato custom; restaura com pg_restore).
. /run/tasks.env
set -e
if [ -z "$SUPABASE_DB_URL" ]; then
  echo "backup pulado: SUPABASE_DB_URL vazio" >&2
  exit 0
fi
file="/backups/saber-facil-$(date +%Y-%m-%d).dump"
pg_dump --format=custom --no-owner --no-privileges --schema=public --schema=auth --file="$file.partial" "$SUPABASE_DB_URL"
mv "$file.partial" "$file"
find /backups -name 'saber-facil-*.dump' -mtime +"${BACKUP_KEEP_DAYS:-14}" -delete
echo "backup ok $file $(du -h "$file" | cut -f1)"
