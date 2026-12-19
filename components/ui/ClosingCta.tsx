import SkylineBuilding from "@/components/ui/SkylineBuilding";

export default function ClosingCta() {
  return (
    <section aria-labelledby="cta-title" className="mx-auto w-full max-w-6xl px-5 py-24 md:px-8 md:py-30">
      <div className="relative isolate flex flex-col items-start gap-8 overflow-hidden rounded-2xl border border-line-strong bg-card px-6 pt-12 pb-24 md:flex-row md:items-center md:justify-between md:px-12 md:pt-16">
        {/* Skyline de fondo: decoración baja que no compite con el texto. */}
        <div aria-hidden="true" className="absolute inset-x-6 bottom-0 -z-10 flex items-end justify-between opacity-30">
          <SkylineBuilding height={1} heat="none" delay={0} />
          <SkylineBuilding height={2} heat="mid" delay={40} />
          <SkylineBuilding height={1.5} heat="none" delay={80} />
          <SkylineBuilding height={2.5} heat="high" delay={120} />
          <SkylineBuilding height={0.75} heat="none" delay={160} />
          <SkylineBuilding height={1.75} heat="low" delay={200} />
          <SkylineBuilding height={2.25} heat="mid" delay={240} />
          <SkylineBuilding height={1.25} heat="none" delay={280} />
          <SkylineBuilding height={3} heat="high" delay={320} />
          <SkylineBuilding height={1.5} heat="low" delay={360} />
          <SkylineBuilding height={1} heat="none" delay={400} />
          <SkylineBuilding height={2} heat="mid" delay={440} />
          <SkylineBuilding height={1.25} heat="none" delay={480} />
          <SkylineBuilding height={2.5} heat="high" delay={520} />
          <SkylineBuilding height={1.75} heat="low" delay={560} />
          <SkylineBuilding height={2.75} heat="mid" delay={600} />
        </div>
        <div className="max-w-xl">
          <h2 id="cta-title" className="text-3xl leading-tight font-semibold tracking-tight text-balance md:text-4xl">
            ¿Qué repo querés recorrer hoy?
          </h2>
          <p className="mt-3.5 text-lg leading-relaxed text-muted">Gratis, sin cuenta y en tu navegador.</p>
        </div>
        {/* Vuelve al formulario del hero: el acento queda reservado para su botón. */}
        <a
          href="#inicio"
          className="flex h-13 shrink-0 items-center gap-2.5 rounded-lg bg-ink px-6.5 font-semibold text-dominant transition-colors duration-150 hover:bg-ink/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none"
        >
          Construir una ciudad
          <i className="bi bi-arrow-right" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
