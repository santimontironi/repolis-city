import type { ReactNode } from "react";

type HowStepProps = {
  step: string; // "01", "02"…
  title: string;
  children: ReactNode;
};

export default function HowStep({ step, title, children }: HowStepProps) {
  // El primer paso lleva el borde en acento: marca por dónde se empieza.
  return (
    <li className="flex flex-col gap-3.5 border-t-2 border-line pt-6 first:border-accent">
      <span aria-hidden="true" className="font-mono text-5xl leading-none font-medium text-line-strong">
        {step}
      </span>
      <h3 className="text-xl font-semibold text-ink">{title}</h3>
      <p className="leading-relaxed text-pretty text-muted">{children}</p>
    </li>
  );
}
