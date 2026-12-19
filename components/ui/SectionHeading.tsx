import type { ReactNode } from "react";

type SectionHeadingProps = {
  id: string; // para el aria-labelledby de la sección
  kicker: string;
  title: string;
  children?: ReactNode; // bajada opcional, a la derecha desde md
};

export default function SectionHeading({ id, kicker, title, children }: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-6">
      <div>
        <p className="font-mono text-sm text-accent">{kicker}</p>
        <h2 id={id} className="mt-3 text-3xl leading-tight font-semibold tracking-tight text-balance md:text-4xl">
          {title}
        </h2>
      </div>
      {children && <p className="max-w-md leading-relaxed text-pretty text-muted">{children}</p>}
    </div>
  );
}
