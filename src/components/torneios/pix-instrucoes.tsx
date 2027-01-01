import type { PixArena } from "@/components/gerenciamento/reserva-detalhe-painel";

// Instrução de pagamento manual (docs/TORNEIOS.md): a vaga fica reservada
// até a arena confirmar o Pix à mão. Usado na inscrição e em Minhas
// inscrições (inscrição PENDENTE). O Pix vem da página (pixDaArena); sem ele
// cadastrado, cai num texto genérico.
export function PixInstrucoes({ pix }: { pix: PixArena | null }) {
  return (
    <div className="rounded-xl border bg-muted/40 p-3 text-sm">
      <p className="font-medium">Como pagar</p>
      {pix ? (
        <p className="text-muted-foreground">
          Pix para <span className="font-medium text-foreground">{pix.titular}</span>, chave{" "}
          <span className="font-medium text-foreground">{pix.chave}</span>. Envie o comprovante
          pro WhatsApp da arena — a vaga fica reservada até a arena confirmar o pagamento.
        </p>
      ) : (
        <p className="text-muted-foreground">
          Fale com a arena para combinar o pagamento. A vaga fica reservada até a arena confirmar.
        </p>
      )}
    </div>
  );
}
