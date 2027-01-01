"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useArena } from "@/components/arena-provider";
import { formatarDuracao } from "@/lib/format";
import { opcoesDuracao } from "@/lib/texto-regras";

export function SeletorDuracao({
  duracaoMaxima,
  valor,
  onChange,
}: {
  duracaoMaxima: number;
  valor: number;
  onChange: (duracao: number) => void;
}) {
  // duracaoMaxima em minutos: 1h, 1h30, 2h... até o que cabe livre.
  const opcoes = opcoesDuracao(useArena().regras, duracaoMaxima);

  return (
    <ToggleGroup
      value={[String(valor)]}
      onValueChange={(valores) => {
        const nova = valores[0];
        if (nova) onChange(Number(nova));
      }}
      aria-label="Duração da reserva"
      variant="outline"
      size="lg"
    >
      {opcoes.map((minutos) => (
        <ToggleGroupItem key={minutos} value={String(minutos)}>
          {formatarDuracao(minutos)}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
