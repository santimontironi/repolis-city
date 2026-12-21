import Image from "next/image";
import Link from "next/link";
import NavAnchor from "@/components/ui/NavAnchor";

export default function SiteHeader() {
  return (
    <header className="border-b border-line">
      <nav
        aria-label="Principal"
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-5 py-4 md:px-8 md:py-3"
      >
        <Link
          href="/"
          className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {/* El PNG es 16:9 con margen del color del fondo: el 3:1 recorta arriba y abajo, y el margen negativo compensa el aire de la izquierda (~14% del ancho). */}
          <span className="-ml-5.5 block aspect-3/1 w-40 overflow-hidden md:-ml-7 md:w-48">
            <Image
              src="/images/logo.png"
              alt="Repolis"
              width={1344}
              height={756}
              loading="eager"
              fetchPriority="high"
              className="size-full object-cover"
            />
          </span>
        </Link>
        <ul className="flex items-center gap-1 text-base max-md:hidden">
          <NavAnchor href="#glosario" label="Glosario" />
          <NavAnchor href="#destacadas" label="Ciudades destacadas" />
          <NavAnchor href="#recientes" label="Visitadas" />
          <NavAnchor href="#como" label="Cómo funciona" />
        </ul>
      </nav>
    </header>
  );
}
