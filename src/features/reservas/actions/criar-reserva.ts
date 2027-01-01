"use server";

import { revalidatePath } from "next/cache";
import { formatInTimeZone } from "date-fns-tz";
import { prisma } from "@/lib/prisma";
import { TIME_ZONE } from "@/lib/constants";
import { getArenaAtual, regrasDaArena } from "@/lib/arena";
import { contagem, precoPorDuracao } from "@/lib/format";
import { erroInicioForaDoPasso } from "@/lib/texto-regras";
import { diaSemanaDaData } from "@/lib/datas";
import { getSessaoAtual } from "@/lib/get-session";
import { pagamentoPixHabilitado } from "@/lib/mercadopago";
import { expirarReservasPendentes } from "./expirar-reservas-pendentes";
import { criarReservaSchema, type CriarReservaInput } from "../schema";

export type CriarReservaResultado =
  | {
      ok: true;
      reservaId: string;
      inicio: string;
      fim: string;
      valorCentavos: number;
      // se quem reservou já estava logado, não precisa oferecer login depois.
      logado: boolean;
      // true: reserva nasceu PENDENTE_PAGAMENTO, falta gerar e pagar o Pix
      // (ver criarPagamentoPix). false: Pix na reserva desligado
      // (pixNaReservaAtivo da arena) ou Mercado Pago não configurado — reserva já
      // nasce CONFIRMADA e o pagamento é no local.
      precisaPagamento: boolean;
      // prazo pro Pix, só quando precisaPagamento — ver PagamentoPix.
      expiraEm: string | null;
    }
  | { ok: false; erro: string };

function minutosDoDia(horaMin: string) {
  const [horas, minutos] = horaMin.split(":").map(Number);
  return horas * 60 + minutos;
}

// RNF04: toda regra de conflito, horário e janela é checada de novo aqui,
// mesmo que a UI já tenha filtrado — o servidor é a fonte da verdade.
export async function criarReserva(
  input: CriarReservaInput
): Promise<CriarReservaResultado> {
  const regras = regrasDaArena(await getArenaAtual());
  const parsed = criarReservaSchema(regras).safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      erro: parsed.error.issues[0]?.message ?? "Dados inválidos.",
    };
  }

  const { quadraId, modalidadeId, inicioISO, duracaoMinutos, nomeContato, telefoneContato } =
    parsed.data;

  const inicio = new Date(inicioISO);
  if (Number.isNaN(inicio.getTime())) {
    return { ok: false, erro: "Horário inválido." };
  }

  const agora = new Date();
  if (inicio.getTime() <= agora.getTime()) {
    return { ok: false, erro: "Esse horário já passou. Escolha outro." };
  }

  const limiteFuturo = new Date(
    agora.getTime() + regras.janelaMaximaDias * 24 * 60 * 60_000
  );
  if (inicio.getTime() > limiteFuturo.getTime()) {
    return {
      ok: false,
      erro: `Só é possível reservar até ${contagem(regras.janelaMaximaDias, "dia", "dias")} de antecedência.`,
    };
  }

  const horaLocal = formatInTimeZone(inicio, TIME_ZONE, "HH:mm");
  if (inicio.getTime() % 60_000 !== 0 || minutosDoDia(horaLocal) % regras.passoReservaMin !== 0) {
    return {
      ok: false,
      erro: erroInicioForaDoPasso(regras.passoReservaMin),
    };
  }

  const fim = new Date(inicio.getTime() + duracaoMinutos * 60_000);
  const dataLocal = formatInTimeZone(inicio, TIME_ZONE, "yyyy-MM-dd");
  const diaSemana = diaSemanaDaData(dataLocal);

  const horaInicioMin = minutosDoDia(horaLocal);
  const horaFimMin = horaInicioMin + duracaoMinutos;

  const sessao = await getSessaoAtual();
  const userId = sessao?.user?.id;

  const exigePix = regras.pixNaReservaAtivo && pagamentoPixHabilitado;

  await expirarReservasPendentes();

  const resultado = await prisma.$transaction(async (tx): Promise<CriarReservaResultado> => {
    // RN6: conta pela conta (se logado) ou pelo telefone — assim quem
    // reserva sem login não passa do limite só saindo da conta.
    const reservasAbertas = await tx.reserva.count({
      where: {
        status: { in: ["PENDENTE_PAGAMENTO", "CONFIRMADA"] },
        fim: { gt: agora },
        OR: [
          ...(userId ? [{ userId }] : []),
          { telefoneContato },
        ],
      },
    });
    if (reservasAbertas >= regras.limiteReservasAbertas) {
      return {
        ok: false,
        erro: `Você já tem ${contagem(regras.limiteReservasAbertas, "reserva", "reservas")} em aberto. Aguarde uma delas acontecer ou cancele para reservar outro horário.`,
      };
    }

    const quadra = await tx.quadra.findFirst({
      where: { id: quadraId, ativa: true },
      include: { modalidades: true, horarios: true },
    });
    if (!quadra) {
      return { ok: false, erro: "Quadra não encontrada ou inativa." };
    }

    if (!quadra.modalidades.some((m) => m.id === modalidadeId)) {
      return { ok: false, erro: "Modalidade inválida para esta quadra." };
    }

    const horario = quadra.horarios.find((h) => h.diaSemana === diaSemana);
    if (
      !horario ||
      horaInicioMin < horario.abreMin ||
      horaFimMin > horario.fechaMin
    ) {
      return {
        ok: false,
        erro: "Esse horário está fora do funcionamento da quadra.",
      };
    }

    const conflito = await tx.reserva.findFirst({
      where: {
        quadraId,
        status: { not: "CANCELADA" },
        inicio: { lt: fim },
        fim: { gt: inicio },
      },
      select: { id: true },
    });
    if (conflito) {
      return {
        ok: false,
        erro: "Esse horário acabou de ser reservado. Escolha outro.",
      };
    }

    const valorCentavos = precoPorDuracao(quadra.precoHoraCentavos, duracaoMinutos);

    const reserva = await tx.reserva.create({
      data: {
        arenaId: quadra.arenaId,
        quadraId,
        modalidadeId,
        userId,
        nomeContato,
        telefoneContato,
        inicio,
        fim,
        valorCentavos,
        status: exigePix ? "PENDENTE_PAGAMENTO" : "CONFIRMADA",
        expiraEm: exigePix
          ? new Date(agora.getTime() + regras.prazoPagamentoPixMin * 60_000)
          : null,
      },
    });

    return {
      ok: true,
      reservaId: reserva.id,
      inicio: reserva.inicio.toISOString(),
      fim: reserva.fim.toISOString(),
      valorCentavos: reserva.valorCentavos,
      logado: Boolean(userId),
      precisaPagamento: exigePix,
      expiraEm: reserva.expiraEm?.toISOString() ?? null,
    };
  });

  if (resultado.ok) {
    revalidatePath(`/reservar/${modalidadeId}`);
  }

  return resultado;
}
