import type { ReactNode } from "react";

type PanelRowProps = {
  label: string;
  children: ReactNode;
};

export default function PanelRow({ label, children }: PanelRowProps) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-line py-2 last:border-b-0">
      <dt className="shrink-0 text-sm text-muted">{label}</dt>
      <dd className="min-w-0 text-right font-mono text-sm text-ink">{children}</dd>
    </div>
  );
}
