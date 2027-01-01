import { prisma } from "@/lib/prisma";
import { getArenaAtual } from "@/lib/arena";
import { getSessaoAtual } from "@/lib/get-session";
import { Role } from "@/app/generated/prisma/enums";

const PAPEIS_GERENCIAMENTO: Role[] = [Role.ADMIN, Role.OPERATOR];

/** Quem está logado, com o papel que tem na arena atual. */
export interface MembroEquipe {
  id: string; // do User
  name: string;
  papel: Role;
  arenaId: string;
}

// RNF03: toda rota e mutação do /gerenciamento checa o perfil no servidor,
// nunca só no front — chamado tanto pelo layout quanto por cada Server Action.
// O papel vale por arena (MembroArena): ser da equipe de uma não dá acesso a
// outra. Quem grava usa o arenaId devolvido aqui.
export async function exigirAdmin(): Promise<MembroEquipe | null> {
  const sessao = await getSessaoAtual();
  if (!sessao?.user) return null;

  const arena = await getArenaAtual();
  const membro = await prisma.membroArena.findUnique({
    where: { userId_arenaId: { userId: sessao.user.id, arenaId: arena.id } },
    select: { papel: true, removidoEm: true, user: { select: { id: true, name: true } } },
  });
  if (!membro || membro.removidoEm || !PAPEIS_GERENCIAMENTO.includes(membro.papel)) return null;

  return { id: membro.user.id, name: membro.user.name, papel: membro.papel, arenaId: arena.id };
}

// Configuração que mexe em preço (produtos do bar, day use, mensal) fica só
// com o ADMIN; o operador do balcão só lança e fecha comandas.
export async function exigirSomenteAdmin(): Promise<MembroEquipe | null> {
  const membro = await exigirAdmin();
  if (!membro || membro.papel !== Role.ADMIN) return null;
  return membro;
}
