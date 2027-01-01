"use client";

import { useState, useTransition, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CabecalhoLista } from "@/components/gerenciamento/cabecalho-lista";
import { formatarTelefone } from "@/lib/format";
import { descreverPasso } from "@/lib/texto-regras";
import { atualizarArena } from "@/features/arena/actions/atualizar-arena";
import { PASSOS_RESERVA, type AtualizarArenaInput } from "@/features/arena/schema";

// No formulário todo campo é texto; os numéricos viram número ao salvar.
type Valores = Record<keyof AtualizarArenaInput, string>;

const ITENS_PASSO = Object.fromEntries(PASSOS_RESERVA.map((p) => [String(p), descreverPasso(p)]));

function Bloco({ id, titulo, descricao, children }: { id: string; titulo: string; descricao: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <div>
        <h2 id={id} className="font-heading text-lg font-bold">
          {titulo}
        </h2>
        <p className="text-sm text-muted-foreground">{descricao}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Campo({ id, label, ajuda, ...input }: { id: string; label: string; ajuda?: string } & ComponentProps<typeof Input>) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} aria-describedby={ajuda ? `${id}-ajuda` : undefined} className="h-11 md:h-9" {...input} />
      {ajuda && (
        <p id={`${id}-ajuda`} className="text-xs text-muted-foreground">
          {ajuda}
        </p>
      )}
    </div>
  );
}

export function ConfiguracoesForm({ inicial }: { inicial: Valores }) {
  const router = useRouter();
  const [valores, setValores] = useState(inicial);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, startTransition] = useTransition();

  const mudar = (campo: keyof Valores, valor: string) => setValores((atual) => ({ ...atual, [campo]: valor }));

  const texto = (campo: keyof Valores) => ({
    id: `config-${campo}`,
    value: valores[campo],
    onChange: (e: { target: { value: string } }) => mudar(campo, e.target.value),
  });
  const numero = (campo: keyof Valores, min: number, max: number) => ({
    ...texto(campo),
    type: "number",
    inputMode: "numeric" as const,
    min,
    max,
    required: true,
  });

  function salvar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    startTransition(async () => {
      const resultado = await atualizarArena({
        ...valores,
        janelaMaximaDias: Number(valores.janelaMaximaDias),
        passoReservaMin: Number(valores.passoReservaMin) as AtualizarArenaInput["passoReservaMin"],
        duracaoMinimaMin: Number(valores.duracaoMinimaMin),
        duracaoMaximaMin: Number(valores.duracaoMaximaMin),
        limiteReservasAbertas: Number(valores.limiteReservasAbertas),
        prazoCancelamentoHoras: Number(valores.prazoCancelamentoHoras),
        prazoPagamentoPixMin: Number(valores.prazoPagamentoPixMin),
      });
      if (!resultado.ok) {
        // Sem toast: empilhado, ele cobre o botão de salvar no fim da página.
        setErro(resultado.erro);
        return;
      }
      toast.success("Configurações salvas.");
      router.refresh();
    });
  }

  return (
    <form onSubmit={salvar} className="flex max-w-3xl flex-col gap-4">
      <CabecalhoLista titulo="Configurações" />

      <Bloco id="config-dados" titulo="Dados da arena" descricao="Aparecem no site, nos e-mails e nas mensagens de WhatsApp.">
        <Campo {...texto("nome")} label="Nome" required minLength={2} maxLength={40} />
        <Campo {...texto("nomeCompleto")} label="Nome completo" ajuda="Usado no título do site." maxLength={80} />
        <Campo
          {...texto("whatsapp")}
          label="WhatsApp"
          type="tel"
          placeholder="(83) 99999-0000"
          value={formatarTelefone(valores.whatsapp)}
          onChange={(e) => mudar("whatsapp", e.target.value.replace(/\D/g, "").slice(0, 11))}
        />
        <Campo {...texto("instagram")} label="Instagram" placeholder="@suaarena" />
        <Campo {...texto("email")} label="E-mail" type="email" />
        <Campo {...texto("cidade")} label="Cidade" placeholder="Cidade, UF" maxLength={60} />
        <div className="sm:col-span-2">
          <Campo {...texto("endereco")} label="Endereço" placeholder="Rua, número e bairro" maxLength={120} />
        </div>
      </Bloco>

      <Bloco
        id="config-regras"
        titulo="Regras de reserva"
        descricao="Valem para as próximas reservas e cancelamentos. As reservas já feitas não mudam."
      >
        <Campo {...numero("janelaMaximaDias", 1, 180)} label="Antecedência máxima (dias)" ajuda="Até quantos dias à frente dá para reservar." />
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="config-passoReservaMin">Intervalo da agenda</Label>
          <Select
            items={ITENS_PASSO}
            value={valores.passoReservaMin}
            onValueChange={(valor) => valor && mudar("passoReservaMin", valor)}
          >
            <SelectTrigger id="config-passoReservaMin" className="h-11! w-full md:h-9!">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PASSOS_RESERVA.map((p) => (
                <SelectItem key={p} value={String(p)}>
                  {descreverPasso(p)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">Início e duração seguem esse intervalo.</p>
        </div>
        <Campo {...numero("duracaoMinimaMin", 15, 480)} label="Duração mínima (minutos)" />
        <Campo {...numero("duracaoMaximaMin", 15, 720)} label="Duração máxima (minutos)" />
        <Campo {...numero("limiteReservasAbertas", 1, 50)} label="Reservas em aberto por cliente" ajuda="Não vale para reserva feita pela equipe." />
        <Campo {...numero("prazoCancelamentoHoras", 1, 168)} label="Prazo de cancelamento (horas)" ajuda="Até quantas horas antes o cliente cancela pelo site." />
        <Campo {...numero("prazoPagamentoPixMin", 5, 120)} label="Prazo para pagar o Pix (minutos)" ajuda="Só vale com o pagamento online da reserva ligado." />
      </Bloco>

      <Bloco id="config-pix" titulo="Pix" descricao="Vai nas instruções de pagamento dos torneios e nas cobranças por WhatsApp.">
        <Campo {...texto("pixChave")} label="Chave Pix" maxLength={140} autoComplete="off" />
        <Campo {...texto("pixTitular")} label="Titular" maxLength={80} autoComplete="off" />
      </Bloco>

      {erro && (
        <p className="text-sm text-destructive" role="alert">
          {erro}
        </p>
      )}
      <Button type="submit" size="lg" className="h-11 w-full sm:w-auto sm:self-end sm:px-8" disabled={salvando}>
        {salvando ? "Salvando…" : "Salvar configurações"}
      </Button>
    </form>
  );
}
