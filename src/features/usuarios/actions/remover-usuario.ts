"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { exigirAdmin } from "@/lib/require-admin";

export type RemoverUsuarioResultado = { ok: true } | { ok: false; erro: string };

// Soft delete: marca removidoEm no MembroArena da arena atual e encerra as
// sessões ativas. A conta continua existindo (reservas etc. apontam pra ela),
// só que sem acesso ao /gerenciamento.
// Admin não pode remover a própria conta.
export async function removerUsuario(usuarioId: string): Promise<RemoverUsuarioResultado> {
  const admin = await exigirAdmin();
  if (!admin) {
    return { ok: false, erro: "Sem permissão." };
  }
  if (admin.id === usuarioId) {
    return { ok: false, erro: "Você não pode excluir a própria conta." };
  }

  const membro = await prisma.membroArena.findUnique({
    where: { userId_arenaId: { userId: usuarioId, arenaId: admin.arenaId } },
  });
  if (!membro || membro.removidoEm) {
    return { ok: false, erro: "Usuário não encontrado." };
  }

  await prisma.$transaction([
    prisma.membroArena.update({ where: { id: membro.id }, data: { removidoEm: new Date() } }),
    prisma.session.deleteMany({ where: { userId: usuarioId } }),
  ]);

  revalidatePath("/gerenciamento/equipe");
  return { ok: true };
}
