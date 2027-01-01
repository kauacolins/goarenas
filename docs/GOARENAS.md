# GoArenas: regras do multi-arena

O sistema da Arena JR está virando um SaaS para várias arenas. Hoje ainda existe uma arena só. Estas regras valem para todo código novo.

## De quem é cada dado

- **Toda tabela de negócio tem `arenaId` obrigatório.** Tabela nova já nasce com a coluna, a relação com `Arena` (`onDelete: Restrict`) e um índice que começa por `arenaId`.
- **Ficam sem `arenaId`** só as tabelas acessadas sempre pelo pai (`HorarioFuncionamento`, `SelectOption`, `AtletaInscrito`), as de login (`User`, `Session`, `Account`, `Verification`) e `Dominio` e `MembroArena`, que já apontam para a arena.
- **Chave única vale por arena**: `@@unique([arenaId, telefone])`, nunca `@unique` sozinho. Duas arenas podem ter o mesmo telefone de cliente ou o mesmo slug de torneio.
- **Uma conta, vários cadastros:** o `User` é um só no GoArenas. Cada arena tem o próprio `Cliente` (e `Instrutor`) ligado a ele.

## Como gravar

- A arena vem sempre de `getArenaAtual()` (`src/lib/arena.ts`), nunca do navegador nem do slug escrito no código.
- Em ação da equipe, use o `arenaId` devolvido por `exigirAdmin()` ou `exigirSomenteAdmin()`, que já é o da arena atual.
- Filho herda o `arenaId` do pai já carregado: item da comanda, categoria do torneio, mensalidade do aluno.
- Seed e scripts gravam na arena `arenajr`.

## Como ler

- Busca por chave única já usa a arena: `where: { arenaId_telefone: { arenaId, telefone } }`.
- SQL bruto (`$queryRaw`) não é conferido pelo TypeScript: inclua o `arenaId` à mão.
- **Listagens e buscas por id ainda não filtram por arena.** Isso entra na Etapa 3. Até lá, não cadastre uma segunda arena em produção: os dados das duas apareceriam misturados.

## Equipe

- O papel fica em `MembroArena` (`ADMIN`, `OPERATOR` ou `INSTRUTOR`), um por pessoa em cada arena. Ser da equipe de uma arena não dá acesso a outra.
- Quem não tem `MembroArena` na arena é cliente dela.
- Remover alguém da equipe preenche `MembroArena.removidoEm`. A conta continua existindo.
- **`User.role` e `User.removidoEm` estão obsoletos**: não leia nem grave. Saem numa migration futura.
- `User.superadmin` marca o dono do GoArenas. Ainda não dá acesso a nada.
