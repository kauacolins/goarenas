import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { linkWhatsapp } from "@/lib/whatsapp";
import type { Arena } from "@/app/generated/prisma/client";
import type { PixArena } from "@/components/gerenciamento/reserva-detalhe-painel";

// Única porta de entrada pra configuração da arena. Hoje a arena vem do
// ambiente (ARENA_PADRAO); quando houver mais de uma, só esta função muda e
// passa a olhar o endereço. Não procure arena por slug em outro lugar.
// cache() reaproveita a busca dentro da mesma renderização.
export const getArenaAtual = cache(async (): Promise<Arena> => {
  const slug = process.env.ARENA_PADRAO || "arenajr";
  const arena = await prisma.arena.findUnique({ where: { slug } });
  if (!arena) {
    throw new Error(
      `Arena "${slug}" não encontrada no banco. Rode as migrations (e a seed) ou confira ARENA_PADRAO.`
    );
  }
  return arena;
});

/** Regras de reserva configuráveis por arena (docs/REQUISITOS.md, seção 5). */
export type RegrasReserva = Pick<
  Arena,
  | "janelaMaximaDias"
  | "passoReservaMin"
  | "duracaoMinimaMin"
  | "duracaoMaximaMin"
  | "limiteReservasAbertas"
  | "prazoCancelamentoHoras"
  | "pixNaReservaAtivo"
  | "prazoPagamentoPixMin"
>;

export function regrasDaArena(arena: Arena): RegrasReserva {
  return {
    janelaMaximaDias: arena.janelaMaximaDias,
    passoReservaMin: arena.passoReservaMin,
    duracaoMinimaMin: arena.duracaoMinimaMin,
    duracaoMaximaMin: arena.duracaoMaximaMin,
    limiteReservasAbertas: arena.limiteReservasAbertas,
    prazoCancelamentoHoras: arena.prazoCancelamentoHoras,
    pixNaReservaAtivo: arena.pixNaReservaAtivo,
    prazoPagamentoPixMin: arena.prazoPagamentoPixMin,
  };
}

/** O que vai pro navegador de qualquer visitante (ver ArenaProvider). */
export interface ArenaPublica {
  nome: string;
  logoUrl: string | null;
  logoBrancoUrl: string | null;
  regras: RegrasReserva;
}

// Lista explícita de propósito: a chave Pix pode ser CPF ou celular de
// alguém, então não entra aqui. Quem precisa dela recebe por prop, da página
// (ver pixDaArena).
export function arenaPublica(arena: Arena): ArenaPublica {
  return {
    nome: arena.nome,
    logoUrl: arena.logoUrl,
    logoBrancoUrl: arena.logoBrancoUrl,
    regras: regrasDaArena(arena),
  };
}

/** Pix manual da arena; null enquanto chave e titular não estiverem preenchidos. */
export function pixDaArena(arena: Arena): PixArena | null {
  return arena.pixChave && arena.pixTitular
    ? { chave: arena.pixChave, titular: arena.pixTitular }
    : null;
}

/** Endereço e links de contato prontos pra exibir (rodapé e /contato). */
export function contatosDaArena(arena: Arena) {
  return {
    endereco: [arena.endereco, arena.cidade].filter(Boolean).join(" – ") || null,
    // O whatsapp é guardado sem DDI (ver atualizarArenaSchema).
    whatsappUrl: arena.whatsapp ? linkWhatsapp(`55${arena.whatsapp}`) : null,
    instagramUrl: arena.instagram ? `https://www.instagram.com/${arena.instagram}` : null,
    email: arena.email,
  };
}
