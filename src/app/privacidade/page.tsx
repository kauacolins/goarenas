import { getArenaAtual } from "@/lib/arena";

export const metadata = { title: "Privacidade" };

export default async function PrivacidadePage() {
  const { nome } = await getArenaAtual();

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-heading text-2xl font-bold tracking-tight">
        Privacidade
      </h1>
      <p className="mt-4 text-muted-foreground">
        Esta página está em construção. A {nome} coleta apenas nome, e-mail
        e celular para a reserva (ver RNF08 em docs/REQUISITOS.md).
      </p>
    </div>
  );
}
