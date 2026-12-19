import { Suspense } from "react";
import type { Metadata } from "next";
import Analyzer from "@/components/ui/Analyzer";
import ErrorState from "@/components/ui/ErrorState";
import { errorMessage } from "@/lib/errors";
import { repoSegmentSchema } from "@/lib/validations/api";
import { findByRepo } from "@/service/city/city.query";

export async function generateMetadata({ params }: PageProps<"/city/[owner]/[repo]">): Promise<Metadata> {
  const { owner, repo } = await params;
  return {
    title: `${owner}/${repo} · Repolis`,
    description: `Recorré ${owner}/${repo} como una ciudad 3D: carpetas como barrios, archivos como edificios y la actividad reciente en rojo.`,
  };
}

export default function CityPage({ params }: PageProps<"/city/[owner]/[repo]">) {
  return (
    <main className="relative h-dvh overflow-hidden">
      <Suspense
        fallback={
          <p role="status" className="flex h-full items-center justify-center text-sm text-muted">
            Cargando la ciudad…
          </p>
        }
      >
        <CityContent params={params} />
      </Suspense>
    </main>
  );
}

async function CityContent({ params }: Pick<PageProps<"/city/[owner]/[repo]">, "params">) {
  const { owner, repo } = await params;
  const parsedOwner = repoSegmentSchema.safeParse(owner);
  const parsedRepo = repoSegmentSchema.safeParse(repo);
  if (!parsedOwner.success || !parsedRepo.success) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <ErrorState message={errorMessage("INVALID_URL")} />
      </div>
    );
  }

  const city = await findByRepo(parsedOwner.data, parsedRepo.data);
  return <Analyzer owner={parsedOwner.data} repo={parsedRepo.data} initialCity={city} />;
}
