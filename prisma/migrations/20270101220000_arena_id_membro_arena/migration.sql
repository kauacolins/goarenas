-- Etapa 2 do GoArenas: toda tabela de negócio passa a pertencer a uma arena e
-- o papel da equipe passa a valer por arena (MembroArena).
--
-- Roda sobre um banco com dados: a coluna nasce vazia, recebe a Arena JR (a
-- única que existe) e só então vira obrigatória. Se a arena 'arenajr' não
-- existir e houver linhas, o SET NOT NULL falha e nada é aplicado.
--
-- BEGIN/COMMIT explícitos porque o Prisma não abre transação sozinho: sem
-- isso, uma falha no meio deixaria metade das tabelas alteradas, e uma reserva
-- feita entre o UPDATE e o SET NOT NULL derrubaria a migration.
--
-- As chaves únicas novas são mais largas que as antigas (arenaId + coluna),
-- então os dados atuais nunca as violam.

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. arenaId nas 20 tabelas

-- Modalidade
ALTER TABLE "Modalidade" ADD COLUMN "arenaId" TEXT;
UPDATE "Modalidade" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "Modalidade" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "Modalidade" ADD CONSTRAINT "Modalidade_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
DROP INDEX "Modalidade_nome_key";
CREATE INDEX "Modalidade_arenaId_idx" ON "Modalidade"("arenaId");
CREATE UNIQUE INDEX "Modalidade_arenaId_nome_key" ON "Modalidade"("arenaId", "nome");

-- Quadra
ALTER TABLE "Quadra" ADD COLUMN "arenaId" TEXT;
UPDATE "Quadra" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "Quadra" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "Quadra" ADD CONSTRAINT "Quadra_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Quadra_arenaId_idx" ON "Quadra"("arenaId");

-- Reserva
ALTER TABLE "Reserva" ADD COLUMN "arenaId" TEXT;
UPDATE "Reserva" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "Reserva" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "Reserva" ADD CONSTRAINT "Reserva_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Reserva_arenaId_inicio_idx" ON "Reserva"("arenaId", "inicio");

-- Bloqueio
ALTER TABLE "Bloqueio" ADD COLUMN "arenaId" TEXT;
UPDATE "Bloqueio" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "Bloqueio" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "Bloqueio" ADD CONSTRAINT "Bloqueio_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Bloqueio_arenaId_inicio_idx" ON "Bloqueio"("arenaId", "inicio");

-- Cliente
ALTER TABLE "Cliente" ADD COLUMN "arenaId" TEXT;
UPDATE "Cliente" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "Cliente" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "Cliente" ADD CONSTRAINT "Cliente_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
DROP INDEX "Cliente_telefone_key";
DROP INDEX "Cliente_userId_key";
CREATE INDEX "Cliente_arenaId_nome_idx" ON "Cliente"("arenaId", "nome");
CREATE UNIQUE INDEX "Cliente_arenaId_telefone_key" ON "Cliente"("arenaId", "telefone");
CREATE UNIQUE INDEX "Cliente_arenaId_userId_key" ON "Cliente"("arenaId", "userId");

-- Produto
ALTER TABLE "Produto" ADD COLUMN "arenaId" TEXT;
UPDATE "Produto" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "Produto" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "Produto" ADD CONSTRAINT "Produto_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
DROP INDEX "Produto_tipo_key";
CREATE INDEX "Produto_arenaId_idx" ON "Produto"("arenaId");
CREATE UNIQUE INDEX "Produto_arenaId_tipo_key" ON "Produto"("arenaId", "tipo");

-- PasseDayUse
ALTER TABLE "PasseDayUse" ADD COLUMN "arenaId" TEXT;
UPDATE "PasseDayUse" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "PasseDayUse" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "PasseDayUse" ADD CONSTRAINT "PasseDayUse_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "PasseDayUse_arenaId_data_idx" ON "PasseDayUse"("arenaId", "data");

-- Assinatura
ALTER TABLE "Assinatura" ADD COLUMN "arenaId" TEXT;
UPDATE "Assinatura" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "Assinatura" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "Assinatura" ADD CONSTRAINT "Assinatura_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Assinatura_arenaId_idx" ON "Assinatura"("arenaId");

-- ProdutoBar
ALTER TABLE "ProdutoBar" ADD COLUMN "arenaId" TEXT;
UPDATE "ProdutoBar" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "ProdutoBar" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "ProdutoBar" ADD CONSTRAINT "ProdutoBar_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "ProdutoBar_arenaId_idx" ON "ProdutoBar"("arenaId");

-- Comanda
ALTER TABLE "Comanda" ADD COLUMN "arenaId" TEXT;
UPDATE "Comanda" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "Comanda" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "Comanda" ADD CONSTRAINT "Comanda_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Comanda_arenaId_status_idx" ON "Comanda"("arenaId", "status");

-- ItemComanda
ALTER TABLE "ItemComanda" ADD COLUMN "arenaId" TEXT;
UPDATE "ItemComanda" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "ItemComanda" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "ItemComanda" ADD CONSTRAINT "ItemComanda_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "ItemComanda_arenaId_idx" ON "ItemComanda"("arenaId");

-- SelectGroup
ALTER TABLE "SelectGroup" ADD COLUMN "arenaId" TEXT;
UPDATE "SelectGroup" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "SelectGroup" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "SelectGroup" ADD CONSTRAINT "SelectGroup_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
DROP INDEX "SelectGroup_chave_key";
CREATE INDEX "SelectGroup_arenaId_idx" ON "SelectGroup"("arenaId");
CREATE UNIQUE INDEX "SelectGroup_arenaId_chave_key" ON "SelectGroup"("arenaId", "chave");

-- Torneio
ALTER TABLE "Torneio" ADD COLUMN "arenaId" TEXT;
UPDATE "Torneio" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "Torneio" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "Torneio" ADD CONSTRAINT "Torneio_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
DROP INDEX "Torneio_slug_key";
CREATE INDEX "Torneio_arenaId_status_idx" ON "Torneio"("arenaId", "status");
CREATE UNIQUE INDEX "Torneio_arenaId_slug_key" ON "Torneio"("arenaId", "slug");

-- Categoria
ALTER TABLE "Categoria" ADD COLUMN "arenaId" TEXT;
UPDATE "Categoria" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "Categoria" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "Categoria" ADD CONSTRAINT "Categoria_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Categoria_arenaId_idx" ON "Categoria"("arenaId");

-- Inscricao
ALTER TABLE "Inscricao" ADD COLUMN "arenaId" TEXT;
UPDATE "Inscricao" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "Inscricao" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "Inscricao" ADD CONSTRAINT "Inscricao_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Inscricao_arenaId_idx" ON "Inscricao"("arenaId");

-- Evento
ALTER TABLE "Evento" ADD COLUMN "arenaId" TEXT;
UPDATE "Evento" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "Evento" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "Evento" ADD CONSTRAINT "Evento_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Evento_arenaId_idx" ON "Evento"("arenaId");

-- Instrutor
ALTER TABLE "Instrutor" ADD COLUMN "arenaId" TEXT;
UPDATE "Instrutor" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "Instrutor" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "Instrutor" ADD CONSTRAINT "Instrutor_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
DROP INDEX "Instrutor_userId_key";
CREATE INDEX "Instrutor_arenaId_idx" ON "Instrutor"("arenaId");
CREATE UNIQUE INDEX "Instrutor_arenaId_userId_key" ON "Instrutor"("arenaId", "userId");

-- PlanoAula
ALTER TABLE "PlanoAula" ADD COLUMN "arenaId" TEXT;
UPDATE "PlanoAula" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "PlanoAula" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "PlanoAula" ADD CONSTRAINT "PlanoAula_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "PlanoAula_arenaId_idx" ON "PlanoAula"("arenaId");

-- Aluno
ALTER TABLE "Aluno" ADD COLUMN "arenaId" TEXT;
UPDATE "Aluno" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "Aluno" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "Aluno" ADD CONSTRAINT "Aluno_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Aluno_arenaId_idx" ON "Aluno"("arenaId");

-- Mensalidade
ALTER TABLE "Mensalidade" ADD COLUMN "arenaId" TEXT;
UPDATE "Mensalidade" SET "arenaId" = (SELECT "id" FROM "Arena" WHERE "slug" = 'arenajr');
ALTER TABLE "Mensalidade" ALTER COLUMN "arenaId" SET NOT NULL;
ALTER TABLE "Mensalidade" ADD CONSTRAINT "Mensalidade_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Mensalidade_arenaId_idx" ON "Mensalidade"("arenaId");

-- ---------------------------------------------------------------------------
-- 2. Papel da equipe por arena

ALTER TABLE "User" ADD COLUMN     "superadmin" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "MembroArena" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "arenaId" TEXT NOT NULL,
    "papel" "Role" NOT NULL,
    "removidoEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MembroArena_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "MembroArena_arenaId_idx" ON "MembroArena"("arenaId");
CREATE UNIQUE INDEX "MembroArena_userId_arenaId_key" ON "MembroArena"("userId", "arenaId");
ALTER TABLE "MembroArena" ADD CONSTRAINT "MembroArena_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MembroArena" ADD CONSTRAINT "MembroArena_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Cliente é quem não tem linha aqui; CLIENT não é papel de equipe.
ALTER TABLE "MembroArena" ADD CONSTRAINT membro_papel_ok CHECK ("papel" <> 'CLIENT');

-- Quem já era da equipe vira membro da Arena JR, com o mesmo papel. Quem foi
-- removido continua removido. User.role e User.removidoEm ficam como estão,
-- sem uso no código, até uma migration futura.
INSERT INTO "MembroArena" ("id", "userId", "arenaId", "papel", "removidoEm")
SELECT gen_random_uuid()::text, u."id", a."id", u."role", u."removidoEm"
FROM "User" u
JOIN "Arena" a ON a."slug" = 'arenajr'
WHERE u."role" <> 'CLIENT';

COMMIT;
