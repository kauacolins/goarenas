"use client";

import Image from "next/image";
import { useArena } from "@/components/arena-provider";
import { cn } from "@/lib/utils";

// Logo da arena, com os arquivos de public/ quando a arena não tem o seu.
// "tema" troca entre a colorida (claro) e a branca (escuro); "branca" é pra
// fundo sempre escuro, como o rodapé.
export function LogoArena({
  variante = "tema",
  width = 240,
  height = 80,
  priority = false,
  className,
}: {
  variante?: "tema" | "branca";
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
}) {
  const arena = useArena();
  const comum = { width, height, priority };
  const branca = arena.logoBrancoUrl || "/logo_branca.png";

  if (variante === "branca") {
    return <Image {...comum} src={branca} alt={arena.nome} className={className} />;
  }
  return (
    <>
      <Image
        {...comum}
        src={arena.logoUrl || "/logo.png"}
        alt={arena.nome}
        className={cn(className, "dark:hidden")}
      />
      <Image {...comum} src={branca} alt={arena.nome} className={cn("hidden", className, "dark:block")} />
    </>
  );
}
