"use server";

import { exigirAdmin } from "@/lib/require-admin";

// Login unificado em /entrar: depois do signIn no navegador, cada tela
// pergunta ao servidor se a sessão é da equipe (ADMIN/OPERATOR) da arena
// atual — o papel fica em MembroArena, não na sessão do Better Auth.
export async function sessaoEhDaEquipe(): Promise<boolean> {
  return Boolean(await exigirAdmin());
}
