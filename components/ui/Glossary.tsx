import GlossaryItem from "@/components/ui/GlossaryItem";

// Términos de la metáfora (context.md "Metáfora visual", spec §7.2, §7.3 y §10.5).
export default function Glossary() {
  return (
    <section aria-labelledby="glossary-title">
      <div className="mx-auto w-full max-w-5xl px-5 md:px-8">
        <div aria-hidden="true" className="bg-ruler h-3" />
      </div>
      <div className="mx-auto grid w-full max-w-5xl gap-8 px-5 py-16 md:px-8 md:py-20 xl:grid-cols-3 xl:gap-12">
        <header className="flex flex-col gap-3">
          <h2
            id="glossary-title"
            className="text-2xl font-semibold tracking-tight md:text-3xl"
          >
            Glosario
          </h2>
          <p className="max-w-prose leading-relaxed text-muted">
            Cómo leer la ciudad: cada parte del repositorio tiene su equivalente.
          </p>
        </header>

        <ul className="divide-y divide-dashed divide-line border-y border-line xl:col-span-2">
          <GlossaryItem
            repo="Carpeta"
            city="Barrio"
            description="Una plataforma que agrupa edificios. Los barrios se anidan igual que las carpetas."
            figure={
              <span className="flex size-full items-center justify-center rounded-sm border border-muted p-1">
                <span className="size-full rounded-xs bg-line" />
              </span>
            }
          />
          <GlossaryItem
            repo="Archivo"
            city="Edificio"
            description="Cada archivo del repo es un edificio dentro de su barrio."
            figure={<span className="h-6 w-3 rounded-xs bg-muted" />}
          />
          <GlossaryItem
            repo="Tamaño del archivo"
            city="Altura"
            description="Cuanto más pesa el archivo, más alto el edificio. La escala es logarítmica para que los archivos enormes no aplasten al resto."
            figure={
              <span className="flex items-end gap-1">
                <span className="h-2 w-2 rounded-xs bg-muted" />
                <span className="h-4 w-2 rounded-xs bg-muted" />
                <span className="h-6 w-2 rounded-xs bg-muted" />
              </span>
            }
          />
          <GlossaryItem
            repo="Frecuencia de cambios"
            city="Calor"
            description="Cuántos commits tocaron el archivo, comparado con el resto del repo. Va de gris (sin cambios) a rojo (zona caliente)."
            figure={
              <span className="grid grid-cols-2 gap-0.5">
                <span className="size-2.5 rounded-xs bg-heat-none" />
                <span className="size-2.5 rounded-xs bg-heat-low" />
                <span className="size-2.5 rounded-xs bg-heat-mid" />
                <span className="size-2.5 rounded-xs bg-heat-high" />
              </span>
            }
          />
          <GlossaryItem
            repo="Lenguaje"
            city="Color por lenguaje"
            description="En el modo alternativo “Lenguaje”, cada edificio se pinta según la extensión del archivo."
            figure={<span className="font-mono text-xs text-muted">.ts</span>}
          />
        </ul>
      </div>
    </section>
  );
}
