import Link from "next/link";
import { Camera, MessageCircle } from "lucide-react";
import { obterHorarioGeral } from "@/features/quadras/actions/obter-horario-geral";
import { LogoArena } from "@/components/logo-arena";
import { contatosDaArena, getArenaAtual } from "@/lib/arena";

export async function SiteFooter() {
  const [horario, arena] = await Promise.all([obterHorarioGeral(), getArenaAtual()]);
  const contatos = contatosDaArena(arena);

  return (
    <footer id="contato" className="bg-brand-black text-brand-black-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3">
        <div className="flex flex-col gap-2">
          <span className="inline-flex w-fit items-center">
            <LogoArena variante="branca" className="h-9 w-auto" />
          </span>
          {contatos.endereco && (
            <p className="text-sm text-brand-black-foreground/70">
              {contatos.endereco}
            </p>
          )}
          {horario && (
            <p className="text-sm text-brand-black-foreground/70">
              {horario}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2 text-sm text-brand-black-foreground/70">
          <Link
            href="/#modalidades"
            className="hover:text-brand-black-foreground"
          >
            Modalidades
          </Link>
          <Link href="/termos" className="hover:text-brand-black-foreground">
            Termos
          </Link>
          <Link
            href="/privacidade"
            className="hover:text-brand-black-foreground"
          >
            Privacidade
          </Link>
        </div>

        <div className="flex gap-4">
          {/* "#" até o admin preencher o contato em /gerenciamento/configuracoes. */}
          <a
            href={contatos.whatsappUrl ?? "#"}
            aria-label={`WhatsApp da ${arena.nome}`}
            className="flex size-10 items-center justify-center rounded-full bg-brand-black-foreground/10 hover:bg-brand-black-foreground/20"
          >
            <MessageCircle aria-hidden />
          </a>
          <a
            href={contatos.instagramUrl ?? "#"}
            aria-label={`Instagram da ${arena.nome}`}
            className="flex size-10 items-center justify-center rounded-full bg-brand-black-foreground/10 hover:bg-brand-black-foreground/20"
          >
            <Camera aria-hidden />
          </a>
        </div>
      </div>

      <div className="border-t border-brand-black-foreground/10 py-4 text-center text-xs text-brand-black-foreground/60">
        © {new Date().getFullYear()} {arena.nome}. Todos os direitos reservados.
      </div>
    </footer>
  );
}
