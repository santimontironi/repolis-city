import ColorModeOption from "@/components/ui/ColorModeOption";

export default function ColorModeToggle() {
  return (
    <div role="group" aria-label="Colorear edificios por" className="flex shrink-0 gap-1 rounded-lg border border-line bg-structural p-1">
      <ColorModeOption mode="heat" label="Calor" icon="bi-fire" />
      <ColorModeOption mode="language" label="Lenguaje" icon="bi-code-slash" />
    </div>
  );
}
