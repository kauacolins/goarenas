import { z } from "zod";
import type { RegrasReserva } from "@/lib/arena";
import { formatarDuracao } from "@/lib/format";
import { descreverPasso } from "@/lib/texto-regras";

// Os schemas de reserva dependem das regras da arena, então são montados a
// cada chamada com as regras lidas no servidor (regrasDaArena).
export function criarReservaSchema(regras: RegrasReserva) {
  return z.object({
    quadraId: z.string().min(1),
    modalidadeId: z.string().min(1),
    inicioISO: z.string().datetime(),
    duracaoMinutos: z
      .number()
      .int()
      .min(regras.duracaoMinimaMin, `A duração mínima é de ${formatarDuracao(regras.duracaoMinimaMin)}.`)
      .max(regras.duracaoMaximaMin, `A duração máxima é de ${formatarDuracao(regras.duracaoMaximaMin)}.`)
      .multipleOf(
        regras.passoReservaMin,
        `A duração precisa ser em blocos de ${descreverPasso(regras.passoReservaMin)}.`
      ),
    nomeContato: z.string().trim().min(2, "Informe seu nome.").max(80),
    telefoneContato: z
      .string()
      .trim()
      .min(8, "Informe um telefone válido.")
      .max(20),
  });
}

export type CriarReservaInput = z.infer<ReturnType<typeof criarReservaSchema>>;

// Reserva feita pelo admin (Nova reserva na agenda): o contato vem do
// cadastro de clientes do balcão, não de campos digitados.
export function criarReservaAdminSchema(regras: RegrasReserva) {
  return criarReservaSchema(regras)
    .omit({ nomeContato: true, telefoneContato: true })
    .extend({ clienteId: z.string().min(1, "Escolha o cliente.") });
}

export type CriarReservaAdminInput = z.infer<ReturnType<typeof criarReservaAdminSchema>>;

// Sem quadraId: o cliente escolhe modalidade + horário, a quadra é
// atribuída pelo servidor entre as que oferecem aquela modalidade.
export function criarReservaModalidadeSchema(regras: RegrasReserva) {
  return criarReservaSchema(regras).omit({ quadraId: true });
}

export type CriarReservaModalidadeInput = z.infer<
  ReturnType<typeof criarReservaModalidadeSchema>
>;

// CPF só entra aqui, na hora de gerar o Pix — não é salvo na Reserva (ver
// criarPagamentoPix). O Mercado Pago exige identificação do pagador pra
// cobrança via Pix.
export const criarPagamentoPixSchema = z.object({
  reservaId: z.string().min(1),
  cpf: z
    .string()
    .trim()
    .regex(/^\d{11}$/, "Informe um CPF válido."),
});

export type CriarPagamentoPixInput = z.infer<typeof criarPagamentoPixSchema>;
