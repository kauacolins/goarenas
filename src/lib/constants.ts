// TODO(etapa-fuso): a arena já guarda o próprio fuso (Arena.fuso), mas todas
// as datas ainda usam esta constante. Trocar por arena.fuso numa etapa só
// pra isso: mexe em agenda, reservas, day use e formatação.
export const TIME_ZONE = "America/Sao_Paulo";

// Endereço público do site, pros links que vão em mensagem de WhatsApp
// (ex.: "reserve pelo site"). Vazio = a mensagem sai sem link.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || process.env.BETTER_AUTH_URL || "";

// Regras de reserva, Pix, nome e contatos não ficam aqui: vêm da configuração
// da arena (getArenaAtual, em src/lib/arena.ts).
