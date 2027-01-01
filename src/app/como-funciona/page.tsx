import type { Metadata } from "next";
import { HowItWorks } from "@/components/home/how-it-works";
import { getArenaAtual } from "@/lib/arena";

export async function generateMetadata(): Promise<Metadata> {
  const { nome } = await getArenaAtual();
  return {
    title: "Como funciona",
    description: `Como reservar sua quadra na ${nome}, passo a passo.`,
  };
}

export default function ComoFuncionaPage() {
  return <HowItWorks />;
}
