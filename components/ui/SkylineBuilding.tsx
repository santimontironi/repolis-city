type SkylineBuildingProps = {
  height: number; // en rem
  heat: "none" | "low" | "mid" | "high";
  delay: number; // en ms, para que crezcan escalonados
};

const HEAT = {
  none: "bg-heat-none",
  low: "bg-heat-low",
  mid: "bg-heat-mid",
  high: "bg-heat-high",
};

// Un edificio del skyline: un archivo, alto según su tamaño y del color de su calor.
export default function SkylineBuilding({ height, heat, delay }: SkylineBuildingProps) {
  return (
    <span
      className={`w-4 origin-bottom animate-rise rounded-t-xs ${HEAT[heat]} motion-reduce:animate-none`}
      style={{ height: `${height}rem`, animationDelay: `${delay}ms` }}
    />
  );
}
