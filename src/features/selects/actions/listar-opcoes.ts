"use server";

import { prisma } from "@/lib/prisma";
import { exigirAdmin } from "@/lib/require-admin";

// Opções ativas de um SelectGroup, na ordem cadastrada.
export async function listarOpcoes(chave: string): Promise<string[]> {
  const equipe = await exigirAdmin();
  if (!equipe) return [];
  const opcoes = await prisma.selectOption.findMany({
    where: { ativo: true, grupo: { arenaId: equipe.arenaId, chave } },
    orderBy: [{ ordem: "asc" }, { nome: "asc" }],
    select: { nome: true },
  });
  return opcoes.map((o) => o.nome);
}
