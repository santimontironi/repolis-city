import { connection } from "next/server";
import FeaturedCityCard from "@/components/ui/FeaturedCityCard";
import SectionHeading from "@/components/ui/SectionHeading";
import { listFeatured } from "@/service/city/city.query";

// Ciudades precargadas por el seed: abren al instante y sin gastar la API de GitHub.
export default async function FeaturedCities() {
  // Se lee en cada request: así no hace falta una base disponible durante el build.
  await connection();
  const cities = await listFeatured();
  if (cities.length === 0) return null;

  return (
    <section id="destacadas" aria-labelledby="featured-title" className="mx-auto w-full max-w-6xl px-5 pt-24 md:px-8 md:pt-30">
      <SectionHeading id="featured-title" kicker="02 — CIUDADES DESTACADAS" title="Ciudades listas para recorrer">
        Ya analizadas: abren al instante, sin esperar a GitHub.
      </SectionHeading>
      <ul className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cities.map((city) => (
          <FeaturedCityCard key={`${city.owner}/${city.repo}`} {...city} />
        ))}
      </ul>
    </section>
  );
}
