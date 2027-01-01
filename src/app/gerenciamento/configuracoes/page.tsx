import { redirect } from "next/navigation";
import { exigirSomenteAdmin } from "@/lib/require-admin";
import { getArenaAtual } from "@/lib/arena";
import { ConfiguracoesForm } from "@/components/gerenciamento/configuracoes/configuracoes-form";

// Dados, regras de reserva e Pix da arena. Só ADMIN: muda o site inteiro.
export default async function ConfiguracoesPage() {
  if (!(await exigirSomenteAdmin())) redirect("/gerenciamento");
  const arena = await getArenaAtual();

  return (
    <ConfiguracoesForm
      inicial={{
        nome: arena.nome,
        nomeCompleto: arena.nomeCompleto ?? "",
        whatsapp: arena.whatsapp ?? "",
        instagram: arena.instagram ?? "",
        email: arena.email ?? "",
        endereco: arena.endereco ?? "",
        cidade: arena.cidade ?? "",
        janelaMaximaDias: String(arena.janelaMaximaDias),
        passoReservaMin: String(arena.passoReservaMin),
        duracaoMinimaMin: String(arena.duracaoMinimaMin),
        duracaoMaximaMin: String(arena.duracaoMaximaMin),
        limiteReservasAbertas: String(arena.limiteReservasAbertas),
        prazoCancelamentoHoras: String(arena.prazoCancelamentoHoras),
        prazoPagamentoPixMin: String(arena.prazoPagamentoPixMin),
        pixChave: arena.pixChave ?? "",
        pixTitular: arena.pixTitular ?? "",
      }}
    />
  );
}
