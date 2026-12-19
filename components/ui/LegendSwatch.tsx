type LegendSwatchProps = {
  color: string;
  label: string;
};

export default function LegendSwatch({ color, label }: LegendSwatchProps) {
  return (
    <li className="flex items-center gap-2 text-sm text-muted">
      <span aria-hidden="true" className="size-3 shrink-0 rounded-full ring-1 ring-white/10" style={{ backgroundColor: color }} />
      <span className="font-mono">{label}</span>
    </li>
  );
}
