type CropMarkProps = {
  position: string;
};

// Marca de corte en una esquina del padre (que tiene que ser `relative`).
export default function CropMark({ position }: CropMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute size-3 border-muted ${position}`}
    />
  );
}
