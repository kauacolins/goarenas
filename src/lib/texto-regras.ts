import { formatarDuracao, minutosParaHora } from "@/lib/format";
import type { RegrasReserva } from "@/lib/arena";

// As regras de reserva escritas por extenso, pros textos do site e pras
// mensagens de erro acompanharem a configuração da arena.

/** 30 -> "meia hora", 60 -> "1 hora", 15 -> "15 minutos". */
export function descreverPasso(passoMin: number): string {
  if (passoMin === 30) return "meia hora";
  if (passoMin === 60) return "1 hora";
  return `${passoMin} minutos`;
}

/** Completa "a reserva começa ...": "em hora cheia ou meia hora". */
export function descreverInicio(passoMin: number): string {
  if (passoMin === 30) return "em hora cheia ou meia hora";
  if (passoMin === 60) return "em hora cheia";
  return `de ${passoMin} em ${passoMin} minutos`;
}

/** Erro de quem tenta começar fora do passo da agenda. */
export function erroInicioForaDoPasso(passoMin: number): string {
  const exemplo = `19:00 ou ${minutosParaHora(19 * 60 + passoMin)}`;
  return `A reserva precisa começar ${descreverInicio(passoMin)} (ex.: ${exemplo}).`;
}

/** Durações que dá pra escolher, da mínima até `maxima` (em minutos). */
export function opcoesDuracao(
  regras: Pick<RegrasReserva, "duracaoMinimaMin" | "passoReservaMin">,
  maxima: number
): number[] {
  const opcoes: number[] = [];
  for (let m = regras.duracaoMinimaMin; m <= maxima; m += regras.passoReservaMin) opcoes.push(m);
  return opcoes;
}

/** "Duração de 1h a 3h, em blocos de meia hora (1h, 1h30, 2h...), começando em hora cheia ou meia hora." */
export function descreverDuracao(regras: RegrasReserva): string {
  const inicio = `começando ${descreverInicio(regras.passoReservaMin)}.`;
  const opcoes = opcoesDuracao(regras, regras.duracaoMaximaMin).map(formatarDuracao);
  if (opcoes.length <= 1) return `Duração de ${formatarDuracao(regras.duracaoMinimaMin)}, ${inicio}`;
  const exemplos = opcoes.slice(0, 3).join(", ") + (opcoes.length > 3 ? "..." : "");
  return `Duração de ${opcoes[0]} a ${opcoes[opcoes.length - 1]}, em blocos de ${descreverPasso(regras.passoReservaMin)} (${exemplos}), ${inicio}`;
}
