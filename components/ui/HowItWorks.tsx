import HowStep from "@/components/ui/HowStep";
import SectionHeading from "@/components/ui/SectionHeading";

export default function HowItWorks() {
  return (
    <section id="como" aria-labelledby="how-title" className="mx-auto w-full max-w-6xl px-5 pt-24 md:px-8 md:pt-30">
      <SectionHeading id="how-title" kicker="03 — CÓMO FUNCIONA" title="De URL a ciudad en segundos" />
      <ol className="mt-12 grid gap-10 md:grid-cols-3">
        <HowStep step="01" title="Pegás la URL">
          De cualquier repo público de GitHub, o solo <span className="font-mono text-ink">owner/repo</span>.
        </HowStep>
        <HowStep step="02" title="Se construye en vivo">
          Leemos el árbol de archivos y los commits recientes; los edificios aparecen y se colorean mientras llegan los
          datos.
        </HowStep>
        <HowStep step="03" title="Recorrés la ciudad">
          Elevá carpetas, mirá qué archivos cambian más y abrí cualquiera en GitHub.
        </HowStep>
      </ol>
    </section>
  );
}
