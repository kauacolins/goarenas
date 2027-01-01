import type { Metadata } from "next";
import { SiteHeader } from "@/components/home/site-header";
import { Hero } from "@/components/home/hero";
import { TorneioBannerDestaque } from "@/components/home/torneio-banner-destaque";
import { SportCards } from "@/components/home/sport-cards";
import { TodaySlots } from "@/components/home/today-slots";
import { HowItWorks } from "@/components/home/how-it-works";
import { Pricing } from "@/components/home/pricing";
import { Benefits } from "@/components/home/benefits";
import { Amenities } from "@/components/home/amenities";
import { Faq } from "@/components/home/faq";
import { FinalCta } from "@/components/home/final-cta";
import { SiteFooter } from "@/components/home/site-footer";
import { getArenaAtual } from "@/lib/arena";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const arena = await getArenaAtual();
  const titulo = `${arena.nomeCompleto ?? arena.nome} | Reserve sua quadra`;

  return {
    title: { absolute: titulo },
    description: `Reserve quadras de beach tennis, futebol e vôlei na ${arena.nome}. Horários livres em tempo real, confirmação em poucos toques.`,
    openGraph: {
      title: titulo,
      description: `Reserve quadras de beach tennis, futebol e vôlei na ${arena.nome}.`,
      images: ["/images/hero-quadra-2.png"],
    },
  };
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <TorneioBannerDestaque />
        <SportCards />
        <TodaySlots />
        <HowItWorks />
        <Pricing />
        <Benefits />
        <Amenities />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
