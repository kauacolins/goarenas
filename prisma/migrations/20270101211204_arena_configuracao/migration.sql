-- CreateTable
CREATE TABLE "Arena" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "nomeCompleto" TEXT,
    "ativa" BOOLEAN NOT NULL DEFAULT true,
    "fuso" TEXT NOT NULL DEFAULT 'America/Sao_Paulo',
    "whatsapp" TEXT,
    "instagram" TEXT,
    "email" TEXT,
    "endereco" TEXT,
    "cidade" TEXT,
    "logoUrl" TEXT,
    "logoBrancoUrl" TEXT,
    "janelaMaximaDias" INTEGER NOT NULL DEFAULT 30,
    "passoReservaMin" INTEGER NOT NULL DEFAULT 30,
    "duracaoMinimaMin" INTEGER NOT NULL DEFAULT 60,
    "duracaoMaximaMin" INTEGER NOT NULL DEFAULT 180,
    "limiteReservasAbertas" INTEGER NOT NULL DEFAULT 2,
    "prazoCancelamentoHoras" INTEGER NOT NULL DEFAULT 24,
    "pixNaReservaAtivo" BOOLEAN NOT NULL DEFAULT false,
    "prazoPagamentoPixMin" INTEGER NOT NULL DEFAULT 15,
    "pixChave" TEXT,
    "pixTitular" TEXT,
    "criadaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadaEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Arena_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Dominio" (
    "id" TEXT NOT NULL,
    "host" TEXT NOT NULL,
    "arenaId" TEXT NOT NULL,
    "principal" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Dominio_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Arena_slug_key" ON "Arena"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Dominio_host_key" ON "Dominio"("host");

-- CreateIndex
CREATE INDEX "Dominio_arenaId_idx" ON "Dominio"("arenaId");

-- AddForeignKey
ALTER TABLE "Dominio" ADD CONSTRAINT "Dominio_arenaId_fkey" FOREIGN KEY ("arenaId") REFERENCES "Arena"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- A arena que já existe (Arena JR), com os valores que estavam fixos no
-- código (src/lib/constants.ts e cancelar-reserva.ts). O Pix fica vazio: a
-- chave vinha de variável de ambiente, que o SQL não lê (ver prisma/seed.ts
-- e /gerenciamento/configuracoes).
INSERT INTO "Arena" (
    "id", "slug", "nome", "nomeCompleto", "ativa", "fuso", "cidade",
    "janelaMaximaDias", "passoReservaMin", "duracaoMinimaMin", "duracaoMaximaMin",
    "limiteReservasAbertas", "prazoCancelamentoHoras",
    "pixNaReservaAtivo", "prazoPagamentoPixMin", "atualizadaEm"
) VALUES (
    'arena_arenajr', 'arenajr', 'Arena JR', 'Arena JR Beach Tennis', true, 'America/Sao_Paulo', 'Brejo do Cruz, PB',
    30, 30, 60, 180,
    2, 24,
    false, 15, CURRENT_TIMESTAMP
) ON CONFLICT ("slug") DO NOTHING;
