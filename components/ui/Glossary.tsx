import GlossaryItem from "@/components/ui/GlossaryItem";
import SectionHeading from "@/components/ui/SectionHeading";
import SkylineBuilding from "@/components/ui/SkylineBuilding";

// Términos de la metáfora (context.md "Metáfora visual", spec §7.2, §7.3 y §10.5).
export default function Glossary() {
  return (
    <section id="glosario" aria-labelledby="glossary-title" className="mx-auto w-full max-w-6xl px-5 pt-24 md:px-8 md:pt-30">
      <SectionHeading id="glossary-title" kicker="01 — GLOSARIO" title="Cómo leer la ciudad">
        Cada parte del repositorio tiene su equivalente. Con cuatro reglas ya podés leer cualquier ciudad.
      </SectionHeading>

      {/* gap-px sobre fondo de línea: las tarjetas quedan unidas por divisores de 1px en cualquier grilla. */}
      <ul className="mt-10 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2 xl:grid-cols-4">
        <GlossaryItem
          repo="Carpeta"
          city="Barrio"
          description="Una plataforma que agrupa edificios. Se anidan igual que las carpetas."
          figure={
            <span className="h-10 w-21 rounded-sm border border-muted p-1.5">
              <span className="block size-full rounded-xs bg-line" />
            </span>
          }
        />
        <GlossaryItem
          repo="Archivo"
          city="Edificio"
          description="Cada archivo del repo es un edificio dentro de su barrio."
          figure={
            <>
              <SkylineBuilding height={2.125} heat="none" delay={0} />
              <SkylineBuilding height={3.25} heat="none" delay={80} />
            </>
          }
        />
        <GlossaryItem
          repo="Tamaño"
          city="Altura"
          description="Más pesado, más alto. Escala logarítmica para que nada aplaste al resto."
          figure={
            <>
              <SkylineBuilding height={1} heat="none" delay={0} />
              <SkylineBuilding height={2.25} heat="none" delay={80} />
              <SkylineBuilding height={4} heat="none" delay={160} />
            </>
          }
        />
        <GlossaryItem
          repo="Commits"
          city="Calor"
          description="De gris (sin cambios) a rojo (zona caliente). También hay modo por lenguaje."
          figure={
            <>
              <SkylineBuilding height={2.5} heat="none" delay={0} />
              <SkylineBuilding height={2.5} heat="low" delay={80} />
              <SkylineBuilding height={2.5} heat="mid" delay={160} />
              <SkylineBuilding height={2.5} heat="high" delay={240} />
            </>
          }
        />
      </ul>
    </section>
  );
}
