import { Suspense } from "react";
import ClosingCta from "@/components/ui/ClosingCta";
import FeaturedCities from "@/components/ui/FeaturedCities";
import Glossary from "@/components/ui/Glossary";
import HeroSkyline from "@/components/ui/HeroSkyline";
import HowItWorks from "@/components/ui/HowItWorks";
import RecentCities from "@/components/ui/RecentCities";
import RepoInput from "@/components/ui/RepoInput";
import SiteFooter from "@/components/ui/SiteFooter";
import SiteHeader from "@/components/ui/SiteHeader";

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main className="flex flex-1 flex-col">
        {/* Ocupa la pantalla menos el header (5.5rem + su borde): el título arriba y la ciudad apoyada en el borde inferior. */}
        <section
          id="inicio"
          aria-labelledby="hero-title"
          className="relative isolate flex min-h-[calc(100svh-5.5rem-1px)] flex-col overflow-hidden"
        >
          <div aria-hidden="true" className="bg-blueprint absolute inset-0 -z-10" />
          {/* Brillo cálido que sube desde la ciudad: el calor de las zonas que más cambian. */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-1/2 -z-10 h-130 w-300 max-w-[200%] translate-y-1/3 -translate-x-1/2 bg-radial-[closest-side] from-heat-mid/20 via-heat-high/8 via-50% to-transparent"
          />

          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-5 pt-14 pb-10 text-center md:px-8 md:pt-16">
            <h1
              id="hero-title"
              className="max-w-5xl text-5xl leading-[0.95] font-semibold tracking-tighter text-balance md:text-7xl xl:text-8xl"
            >
              Recorré cualquier repo como si fuera <span className="text-accent">una ciudad</span>.
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-pretty text-muted md:text-xl">
              Pegá la URL de un repositorio público y entendé de un vistazo qué partes son grandes, cómo está organizado
              y dónde está la actividad. Sin registro ni instalación.
            </p>

            <div className="mt-10 flex w-full justify-center">
              <RepoInput />
            </div>
          </div>

          <HeroSkyline />
        </section>

        <Glossary />

        <Suspense>
          <FeaturedCities />
        </Suspense>

        <RecentCities />

        <HowItWorks />

        <ClosingCta />
      </main>

      <SiteFooter />
    </>
  );
}
