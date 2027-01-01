# Deploy e bancos

As regras de dados por arena estão em [GOARENAS.md](GOARENAS.md).

## Ambientes

Cada ambiente tem o próprio banco, definido pelo `DATABASE_URL`:

| Ambiente | Onde roda | Banco | Migrations |
| --- | --- | --- | --- |
| Produção | Vercel Production (`main`) | Branch principal do Neon | Aplicadas em todo deploy |
| Preview | Vercel Preview (PRs) | Branch `preview` do Neon | Puladas, a menos que `RUN_MIGRATIONS=true` |
| Dev | Máquina local | Postgres do `docker compose` | À mão, com `npx prisma migrate dev` |

Quem decide é o `scripts/migrate-deploy.mjs`, chamado pelo `npm run build`. Ele roda `prisma migrate deploy` só com `VERCEL_ENV=production` (a Vercel define sozinha) ou `RUN_MIGRATIONS=true`. Nos outros casos, imprime `migrations puladas: VERCEL_ENV=<valor>` e o build segue. Se a migration falhar, o build falha.

O Prisma encontra o `prisma7.config.ts` sozinho; não precisa de `--config`.

## Configuração na Vercel e no Neon

1. No Neon, crie o branch `preview` a partir do principal e copie a connection string dele. O branch nasce com uma cópia dos dados do principal, inclusive dados de clientes.
2. Na Vercel, em Settings > Environment Variables, deixe o `DATABASE_URL` atual marcado **só** para Production e crie outro, só para Preview, com a connection string do branch `preview`.
3. Em Settings > Build and Deployment, confira que o Build Command não está sobrescrito. Ele precisa usar o `npm run build`.

Pular migrations não isola os dados: enquanto o Preview usar o `DATABASE_URL` de produção, uma reserva feita no preview grava em produção.

## Aplicar migration em preview

1. Confirme que o `DATABASE_URL` do Preview aponta para o branch `preview` do Neon. **Nunca ligue `RUN_MIGRATIONS` com o Preview apontando para produção.**
2. Na Vercel, crie `RUN_MIGRATIONS=true` só para Preview. Dá para restringir ao branch do PR.
3. Faça um novo deploy do PR: variável nova só vale a partir do próximo deploy.
4. Confira no log do build a linha `aplicando migrations`.
5. Depois do teste, remova a variável.

Sem isso, o preview de um PR com migration roda com o banco antigo. O build pode até falhar, porque o layout raiz consulta os eventos durante o build.

O branch `preview` é compartilhado entre os PRs. Se ele ficar com migration de um PR abandonado, use "Reset from parent" no Neon para voltar ao estado do principal.

## Se uma migration falhar

O Prisma não roda a migration numa transação. Quando ela altera dados e várias tabelas, coloque `BEGIN;` e `COMMIT;` no SQL, para uma falha desfazer tudo. Depois de corrigir a causa, libere a nova tentativa e refaça o deploy:

```
npx prisma migrate resolve --rolled-back <nome_da_migration>
```

## Checklist antes do merge de um PR com migration

- [ ] O `DATABASE_URL` do `.env` aponta para o banco local (`docker compose up -d`), e não para o Neon.
- [ ] A migration foi criada e rodada em dev: `npx prisma migrate dev --name <nome>`.
- [ ] O SQL em `prisma/migrations/<data>_<nome>/migration.sql` foi revisado: `DROP`, mudança de tipo, `NOT NULL` sem default e renomeação (que o Prisma gera como apagar e criar).
- [ ] O código que está no ar funciona com o banco já migrado: a migration roda antes de a versão nova entrar.
- [ ] A migration foi testada em preview (seção acima).
- [ ] Há um ponto de restauração no Neon, criado logo antes do merge: um branch a partir do principal (ex.: `backup-AAAA-MM-DD`).

O merge na `main` aplica a migration em produção.
