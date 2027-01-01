"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ArenaPublica } from "@/lib/arena";

const ArenaContext = createContext<ArenaPublica | null>(null);

// Dados públicos da arena pros componentes client (nome, logos e regras de
// reserva), montado no layout raiz. Em Server Component, Server Action ou
// rota, use getArenaAtual() direto. As regras aqui só ajustam a tela: quem
// valida é o servidor.
export function ArenaProvider({ arena, children }: { arena: ArenaPublica; children: ReactNode }) {
  return <ArenaContext.Provider value={arena}>{children}</ArenaContext.Provider>;
}

export function useArena(): ArenaPublica {
  const arena = useContext(ArenaContext);
  if (!arena) throw new Error("useArena precisa estar dentro do ArenaProvider (layout raiz).");
  return arena;
}
