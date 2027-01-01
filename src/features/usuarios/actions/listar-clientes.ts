"use server";

import { prisma } from "@/lib/prisma";
import { exigirAdmin } from "@/lib/require-admin";
import { StatusReserva } from "@/app/generated/prisma/enums";

// Gerenciamento > Equipe > Clientes: quem fez cadastro público em /entrar.
// Só visualização + edição de dados de contato pelo admin (ver
// atualizarCliente) — criar/excluir conta de cliente não é daqui, nasce e
// morre pelo próprio fluxo de autenticação do cliente.
export async function listarClientes() {
  const equipe = await exigirAdmin();
  if (!equipe) {
    return [];
  }

  return prisma.user.findMany({
    // Cliente = conta que não é nem foi da equipe desta arena.
    where: { membros: { none: { arenaId: equipe.arenaId } } },
    select: {
      id: true,
      name: true,
      email: true,
      telefone: true,
      createdAt: true,
      _count: { select: { reservas: { where: { status: { not: StatusReserva.CANCELADA } } } } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export type ClienteAdmin = Awaited<ReturnType<typeof listarClientes>>[number];
