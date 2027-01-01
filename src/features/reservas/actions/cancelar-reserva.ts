"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getArenaAtual } from "@/lib/arena";
import { getSessaoAtual } from "@/lib/get-session";

export type CancelarReservaResultado =
  | { ok: true }
  | { ok: false; erro: string };

// RF09: cliente cancela a própria reserva dentro do prazo da arena (regra 7
// do REQUISITOS.md, prazoCancelamentoHoras). Depois disso, só o admin cancela.
export async function cancelarReserva(
  reservaId: string
): Promise<CancelarReservaResultado> {
  const sessao = await getSessaoAtual();
  if (!sessao?.user) {
    return { ok: false, erro: "Você precisa estar logado." };
  }

  const reserva = await prisma.reserva.findUnique({ where: { id: reservaId } });
  if (!reserva || reserva.userId !== sessao.user.id) {
    return { ok: false, erro: "Reserva não encontrada." };
  }
  if (reserva.status === "CANCELADA") {
    return { ok: false, erro: "Essa reserva já está cancelada." };
  }

  const { nome, prazoCancelamentoHoras } = await getArenaAtual();
  const limite = new Date(reserva.inicio.getTime() - prazoCancelamentoHoras * 60 * 60_000);
  if (new Date() > limite) {
    return {
      ok: false,
      erro: `O prazo de ${prazoCancelamentoHoras}h pra cancelar online já passou. Fale com a ${nome}.`,
    };
  }

  await prisma.reserva.update({
    where: { id: reservaId },
    data: { status: "CANCELADA", canceladaEm: new Date() },
  });

  revalidatePath("/minhas-reservas");
  return { ok: true };
}
