import type { ReactNode } from "react";

type GlossaryItemProps = {
  repo: string;
  city: string;
  description: string;
  figure: ReactNode;
};

export default function GlossaryItem({ repo, city, description, figure }: GlossaryItemProps) {
  return (
    <li className="flex gap-4 py-5 md:gap-6">
      <div
        aria-hidden="true"
        className="flex size-12 shrink-0 items-center justify-center rounded-md border border-line bg-structural p-2.5"
      >
        {figure}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 md:flex-row md:gap-6">
        <h3 className="flex flex-wrap items-baseline gap-x-2 md:w-56 md:shrink-0">
          <span className="text-sm text-muted">{repo}</span>
          <i className="bi bi-arrow-right text-sm text-muted" aria-hidden="true" />
          <span className="sr-only">se ve como</span>
          <span className="font-medium text-ink">{city}</span>
        </h3>
        <p className="text-sm leading-relaxed text-muted">{description}</p>
      </div>
    </li>
  );
}
