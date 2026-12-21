import { Suspense } from "react";
import ClosingCta from "@/components/ui/ClosingCta";
import ExampleRepoLink from "@/components/ui/ExampleRepoLink";
import FeaturedCities from "@/components/ui/FeaturedCities";
import Glossary from "@/components/ui/Glossary";
import HowItWorks from "@/components/ui/HowItWorks";
import RecentCities from "@/components/ui/RecentCities";
import RepoInput from "@/components/ui/RepoInput";
import SiteFooter from "@/components/ui/SiteFooter";
import SiteHeader from "@/components/ui/SiteHeader";
import { config } from "@/lib/config";

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main className="flex flex-1 flex-col">
        <section id="inicio" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
          <div aria-hidden="true" className="bg-blueprint absolute inset-0 -z-10" />
          {/* Brillo cálido detrás del formulario: el calor de la ciudad asomando debajo de la acción principal. */}
          <div
            aria-hidden="true"
            className="absolute top-90 left-1/2 -z-10 h-105 w-250 -translate-x-1/2 bg-radial-[closest-side] from-heat-mid/15 via-accent/10 via-55% to-transparent"
          />

          <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-5 pt-20 pb-10 text-center md:px-8 md:pt-28">
            <h1
              id="hero-title"
              className="max-w-4xl text-4xl leading-tight font-semibold tracking-tight text-balance md:text-6xl md:leading-none xl:text-7xl"
            >
              Recorré cualquier repo como si fuera <span className="text-accent">una ciudad</span>.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-muted">
              Pegá la URL de un repositorio público y entendé de un vistazo qué partes son grandes, cómo está organizado
              y dónde está la actividad. Sin registro ni instalación.
            </p>

            <div className="mt-10 flex w-full justify-center">
              <RepoInput />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-muted">
              <span id="examples-title">Probá con</span>
              <ul aria-labelledby="examples-title" className="flex flex-wrap justify-center gap-2">
                {config.FEATURED_REPOS.map((fullName) => (
                  <ExampleRepoLink key={fullName} fullName={fullName} />
                ))}
              </ul>
            </div>

            <RecentCities />
          </div>
        </section>

        <Glossary />

        <Suspense>
          <FeaturedCities />
        </Suspense>

        <HowItWorks />

        <ClosingCta />
      </main>

      <SiteFooter />
    </>
  );
}
