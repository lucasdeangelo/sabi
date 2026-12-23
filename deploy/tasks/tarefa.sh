#!/bin/sh
# Chama uma rotina do app: tarefa.sh <nome>. Se a anterior ainda roda, pula.
. /run/tasks.env
nome="$1"
trava="/run/tarefa-$nome"
# Trava esquecida (contêiner reiniciado no meio) vale por 10 minutos.
find "$trava" -maxdepth 0 -mmin +10 -exec rmdir {} \; 2>/dev/null
mkdir "$trava" 2>/dev/null || exit 0
trap 'rmdir "$trava"' EXIT
if saida=$(curl -fsS --max-time 290 -H "Authorization: Bearer ${CRON_SECRET}" "${APP_INTERNAL_URL}/api/cron/$nome"); then
  # A fila roda a cada minuto: só registra quando fez alguma coisa.
  case "$saida" in *'"processados":0'*) ;; *) echo "$nome $saida $(date -Iseconds)" ;; esac
else
  echo "$nome falhou $(date -Iseconds)" >&2
fi
