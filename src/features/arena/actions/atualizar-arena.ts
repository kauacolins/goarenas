"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getArenaAtual } from "@/lib/arena";
import { exigirSomenteAdmin } from "@/lib/require-admin";
import { atualizarArenaSchema, type AtualizarArenaInput } from "../schema";

export type AtualizarArenaResultado = { ok: true } | { ok: false; erro: string };

// Salva a configuração da arena. Regra nova vale pras próximas reservas e
// cancelamentos; reserva já feita não muda.
export async function atualizarArena(input: AtualizarArenaInput): Promise<AtualizarArenaResultado> {
  if (!(await exigirSomenteAdmin())) {
    return { ok: false, erro: "Só o admin altera as configurações." };
  }

  const parsed = atualizarArenaSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, erro: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const { id } = await getArenaAtual();
  await prisma.arena.update({ where: { id }, data: parsed.data });

  // Nome, contatos e regras aparecem no site inteiro, inclusive em página estática.
  revalidatePath("/", "layout");
  return { ok: true };
}
