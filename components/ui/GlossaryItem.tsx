import type { ReactNode } from "react";

type GlossaryItemProps = {
  repo: string;
  city: string;
  description: string;
  figure: ReactNode;
};

export default function GlossaryItem({ repo, city, description, figure }: GlossaryItemProps) {
  return (
    <li className="flex flex-col gap-5 bg-card p-6 md:p-7">
      <div aria-hidden="true" className="flex h-16 items-end gap-1.5">
        {figure}
      </div>
      <div>
        <h3 className="flex flex-wrap items-baseline gap-x-2 text-sm text-muted">
          {repo}
          <i className="bi bi-arrow-right" aria-hidden="true" />
          <span className="sr-only">se ve como</span>
          <span className="text-lg font-semibold text-ink">{city}</span>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-pretty text-muted">{description}</p>
      </div>
    </li>
  );
}
