type HeroTowerProps = {
  height: number; // en % del alto del skyline
  heat: "none" | "low" | "mid" | "high";
  delay: number; // en ms, para que crezcan escalonados
};

// Los fríos quedan oscuros; los calientes se iluminan con su color, como las zonas que más cambian (§10.5).
const HEAT = {
  none: "border-line-strong bg-structural/80 text-muted",
  low: "border-heat-low/70 bg-heat-low/15 text-heat-low shadow-[0_0_48px_-10px_var(--color-heat-low)]",
  mid: "border-heat-mid/70 bg-heat-mid/15 text-heat-mid shadow-[0_0_56px_-10px_var(--color-heat-mid)]",
  high: "border-heat-high/80 bg-heat-high/20 text-heat-high shadow-[0_0_64px_-8px_var(--color-heat-high)]",
};

// Un edificio de la ciudad del hero: fluido en ancho, con sus pisos marcados y un techo del color de su calor.
export default function HeroTower({ height, heat, delay }: HeroTowerProps) {
  return (
    <span
      className={`relative max-w-14 flex-1 origin-bottom animate-rise rounded-t-sm border border-b-0 bg-floors ${HEAT[heat]} motion-reduce:animate-none`}
      style={{ height: `${height}%`, animationDelay: `${delay}ms` }}
    >
      <span className="absolute inset-x-0 top-0 h-0.5 rounded-t-sm bg-current" />
    </span>
  );
}
