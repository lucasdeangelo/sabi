# Saber Fácil

App de estudos no celular (web, instalável). O aluno segue uma trilha em que cada tópico passa por
**Ativar > Estudar > Lembrar > Conferir** e volta para revisão em 1, 3, 7 e 21 dias. O Sabi, um tutor com IA,
monta trilhas, cria questões, resume e tira dúvidas.

Next.js 16 (App Router), Tailwind 4 e Supabase (Postgres, login e RLS).

## Rodar no computador

Precisa de Node 24 e Docker.

```sh
npm install
npm run db:start                 # Supabase local; mostra as chaves no fim
cp .env.example .env.local       # preencha com as chaves locais
npm run db:reset                 # aplica as migrações e os dados iniciais
npm run dev -- --port 3200      # para programar: recarrega a cada mudança, mas é mais lento
npm run rapido                  # para usar e sentir a velocidade real (o mesmo que vai ao ar)
```

Os e-mails de confirmação do ambiente local caem em http://localhost:55424.

Sem `ANTHROPIC_API_KEY`, as partes com IA aparecem como desligadas e o resto funciona. Sem `YOUTUBE_KEY`
ou `OPENALEX_KEY`, a busca usa só as fontes que não pedem chave.

## Conferir

```sh
npm run lint
npm run typecheck
npm test            # regras e segurança de links
npm run test:db     # permissões e funções do banco local, em transações desfeitas
npm run build
```

## Pastas

| Pasta | O que tem |
| --- | --- |
| `app/` | Telas e rotas. `(abas)/` são as que mostram a barra de baixo |
| `lib/acoes/` | Ações do aluno (server actions) |
| `lib/dados/` | Leituras usadas pelas telas |
| `lib/cliente/` | Fila de envios que roda no navegador |
| `lib/domain/` | Regras puras: revisão, ranking, importador, limites |
| `lib/server/` | Só no servidor: IA, busca de conteúdos, download seguro de links |
| `supabase/` | Migrações, dados iniciais e modelos de e-mail. `teste/` tem uma trilha curta só para o banco local |
| `deploy/` | Docker Compose, nginx e rotinas agendadas |

## Regras que o código garante

- XP, moedas, ranking e correção são calculados no banco, por funções que só o servidor chama.
- Cada recompensa tem uma chave única: repetir o pedido não paga duas vezes. O teto é de 200 XP por dia.
- O gabarito não sai pela API do aluno. No simulado e no campeonato, a correção só aparece no fim.
- O Sabi não recebe nome nem e-mail. Limites por aluno em `lib/domain/limites.ts`.
- Links de alunos são abertos com bloqueio de endereços da rede interna (`lib/server/baixar.ts`).
- Trilha criada ou importada é privada: só quem recebe o convite entra. Com `TRILHAS_ABERTAS=1`, ela aparece em Explorar para todas as contas ao ser salva.
- Questões de campeonato aberto ficam fora da prática e dos simulados, e o Sabi não responde durante a prova.
- Simulado paga moedas uma vez por dia. O descanso guarda a sequência por até 14 dias e não recupera a já perdida.
- Idade mínima de 13 anos, conferida no cadastro, na primeira entrada e no banco.

## Resposta no toque

A tela reage antes de o servidor responder. Ao mexer no app, mantenha estas regras:

- Telas visitadas reabrem do navegador por até 1 minuto, e as abas de baixo já vêm carregadas. Por isso **toda ação que grava algo chama `mudou()`** (`lib/server/mudou.ts`); sem isso a pessoa vê dados antigos.
- Rota nova precisa de um `loading.tsx` com `Esqueleto`: é o que aparece no toque.
- `BotaoAcao` e `Formulario` têm `some`, `otimista`, `passagem` e `ocupado`. Se o servidor recusar, a tela volta com o motivo.
- Notas de cartões e respostas de prova vão por uma fila (`components/envios.tsx`) que tenta de novo sem internet. Só entra nela o que o banco aceita repetido sem contar em dobro.
- Compra, entrada em campeonato e gabarito esperam o servidor de propósito.

## Publicar

```sh
cd deploy
cp ../.env.example .env     # preencha; CRON_SECRET com 24 letras ou mais
docker compose up -d --build
```

O contêiner `tasks` chama `/api/cron/*` (fila, links, ranking, limpeza, semana, campeonatos) nos horários de
`deploy/tasks/crontab`. Antes do primeiro deploy, aplique as migrações de `supabase/migrations` no projeto e
cadastre `APP_URL/auth/confirm` nas URLs permitidas do Supabase Auth. Copie também os modelos de e-mail de
`supabase/templates/confirmation.html` e `recovery.html` para Authentication > Email Templates: os links deles
levam a essa rota, e os modelos padrão do Supabase não.

### Nesta máquina, com o banco local

Serve para usar o app na rede de casa antes de ter o banco online. Com `npm run db:start` rodando, preencha no
`deploy/.env`:

| Variável | Valor |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `http://host.docker.internal:55421` |
| chaves do Supabase | as que `npx supabase status` mostra |
| `APP_URL` | `http://<IP desta máquina>:8081` |
| `SUPABASE_DB_URL` | `postgresql://postgres:postgres@host.docker.internal:55422/postgres` (backup diário em `deploy/backups`) |
| `TRILHAS_ABERTAS` | `1` para as pessoas da casa verem as trilhas umas das outras |

O banco é o mesmo do desenvolvimento: **`npm run db:reset` apaga as contas de quem usa o app.** Não abra este modo
para a internet: o Supabase local usa senhas padrão, iguais em toda instalação.

Para atualizar: `git pull` e, em `deploy`, `docker compose up -d --build`.

### Com o banco online

No Supabase, use a chave secreta nova (`sb_secret_…`) em `SUPABASE_SERVICE_ROLE_KEY` e ligue **Enable IP address
forwarding** em Authentication > Rate Limits. Sem isso, o limite de tentativas de login é um só para todos os
alunos, e uma pessoa mal-intencionada consegue bloquear a entrada dos outros.
