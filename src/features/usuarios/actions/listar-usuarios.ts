"use server";

import { prisma } from "@/lib/prisma";
import { exigirAdmin } from "@/lib/require-admin";

// Gerenciamento > Configurações > Usuários: CRUD de contas de equipe
// (admin/operador/instrutor) da arena atual. Cliente não aparece aqui — removido (soft
// delete) também não, fica só no histórico via reservas/sessões antigas.
export async function listarUsuarios() {
  const equipe = await exigirAdmin();
  if (!equipe) {
    return [];
  }

  const membros = await prisma.membroArena.findMany({
    where: { arenaId: equipe.arenaId, removidoEm: null },
    select: {
      papel: true,
      user: { select: { id: true, name: true, email: true, telefone: true, createdAt: true } },
    },
    orderBy: { user: { createdAt: "desc" } },
  });

  return membros.map(({ papel, user }) => ({ ...user, papel }));
}

export type UsuarioAdmin = Awaited<ReturnType<typeof listarUsuarios>>[number];
