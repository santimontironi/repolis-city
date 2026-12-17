import Image from "next/image";
import Glossary from "@/components/ui/Glossary";
import RepoInput from "@/components/ui/RepoInput";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="relative isolate flex flex-1 flex-col">
        <div aria-hidden="true" className="bg-blueprint absolute inset-0 -z-10" />
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-5 pt-10 pb-16 md:px-8 md:pt-16 md:pb-24 xl:pt-24">
          {/* El PNG es 16:9 con margen del color del fondo: el 3:1 recorta arriba y abajo, y el margen negativo compensa el aire de la izquierda (~14% del ancho). */}
          <div className="-ml-9 aspect-3/1 w-64 overflow-hidden md:-ml-11 md:w-80">
            <Image
              src="/images/logo.png"
              alt="Repolis"
              width={1344}
              height={756}
              loading="eager"
              fetchPriority="high"
              className="size-full object-cover"
            />
          </div>

          <div className="mt-8 flex max-w-3xl flex-col gap-5 md:mt-10">
            <h1 className="text-4xl leading-tight font-semibold tracking-tight text-balance md:text-5xl">
              Recorré cualquier repo como si fuera una ciudad.
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-pretty text-muted md:text-lg">
              Pegá la URL de un repositorio público de GitHub y entendé de un
              vistazo qué partes son grandes, cómo está organizado y dónde está la
              actividad. Sin registro ni instalación.
            </p>
          </div>

          <div className="mt-10 md:mt-12">
            <RepoInput />
          </div>
        </div>
      </section>

      <Glossary />
    </main>
  );
}
