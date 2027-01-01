import { z } from "zod";

/** Passos de agenda aceitos: dividem a hora, então os inícios caem sempre nos mesmos minutos. */
export const PASSOS_RESERVA = [15, 30, 60] as const;

/** Campo de texto opcional: vazio vira null no banco. */
function textoOpcional(maximo: number, rotulo: string) {
  return z
    .string()
    .trim()
    .max(maximo, `${rotulo}: use até ${maximo} caracteres.`)
    .transform((v) => v || null);
}

function inteiro(rotulo: string, minimo: number, maximo: number) {
  const erro = `${rotulo}: informe um número inteiro de ${minimo} a ${maximo}.`;
  return z.number(erro).int(erro).min(minimo, erro).max(maximo, erro);
}

// Configuração da arena editável em /gerenciamento/configuracoes. Os limites
// evitam que um erro de digitação trave as reservas do site.
export const atualizarArenaSchema = z
  .object({
    nome: z.string().trim().min(2, "Informe o nome da arena.").max(40, "Nome: use até 40 caracteres."),
    nomeCompleto: textoOpcional(80, "Nome completo"),
    // Guardado só com dígitos, com DDD e sem DDI.
    whatsapp: z
      .string()
      .transform((v) => v.replace(/\D/g, ""))
      .refine((v) => v === "" || /^\d{10,11}$/.test(v), "WhatsApp: informe DDD e número.")
      .transform((v) => v || null),
    // Aceita "@usuario" ou o link do perfil; guarda só o usuário.
    instagram: z
      .string()
      .trim()
      .transform((v) =>
        v
          .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "")
          .replace(/^@/, "")
          .replace(/[/?].*$/, "")
      )
      .refine((v) => v === "" || /^[\w.]{1,30}$/.test(v), "Instagram: informe só o usuário, como @suaarena.")
      .transform((v) => v || null),
    email: z
      .union([z.literal(""), z.email()], "E-mail: confira o endereço.")
      .transform((v) => v || null),
    endereco: textoOpcional(120, "Endereço"),
    cidade: textoOpcional(60, "Cidade"),

    janelaMaximaDias: inteiro("Antecedência máxima", 1, 180),
    passoReservaMin: z.union(
      PASSOS_RESERVA.map((p) => z.literal(p)),
      "Intervalo da agenda: escolha uma das opções."
    ),
    duracaoMinimaMin: inteiro("Duração mínima", 15, 480),
    duracaoMaximaMin: inteiro("Duração máxima", 15, 720),
    limiteReservasAbertas: inteiro("Reservas em aberto", 1, 50),
    prazoCancelamentoHoras: inteiro("Prazo de cancelamento", 1, 168),
    prazoPagamentoPixMin: inteiro("Prazo do Pix", 5, 120),

    pixChave: textoOpcional(140, "Chave Pix"),
    pixTitular: textoOpcional(80, "Titular"),
  })
  .refine((d) => d.duracaoMaximaMin >= d.duracaoMinimaMin, {
    message: "A duração máxima precisa ser igual ou maior que a mínima.",
    path: ["duracaoMaximaMin"],
  })
  .refine(
    (d) => d.duracaoMinimaMin % d.passoReservaMin === 0 && d.duracaoMaximaMin % d.passoReservaMin === 0,
    {
      message: "As durações mínima e máxima precisam ser múltiplas do intervalo da agenda.",
      path: ["duracaoMinimaMin"],
    }
  )
  .refine((d) => Boolean(d.pixChave) === Boolean(d.pixTitular), {
    message: "Pix: preencha a chave e o titular, ou deixe os dois vazios.",
    path: ["pixTitular"],
  });

export type AtualizarArenaInput = z.input<typeof atualizarArenaSchema>;
