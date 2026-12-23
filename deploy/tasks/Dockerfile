# Rotinas agendadas do Saber Fácil e backup do banco.
FROM alpine:3.21
RUN apk add --no-cache curl postgresql17-client tzdata
COPY crontab /etc/crontabs/root
COPY tarefa.sh backup.sh entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/tarefa.sh /usr/local/bin/backup.sh /usr/local/bin/entrypoint.sh
ENTRYPOINT ["entrypoint.sh"]
CMD ["crond", "-f", "-l", "6"]
