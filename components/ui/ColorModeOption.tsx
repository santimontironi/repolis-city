"use client";

import { useCityStore, type CityState } from "@/store/cityStore";

type ColorModeOptionProps = {
  mode: CityState["colorMode"];
  label: string;
  icon: string; // clase de Bootstrap Icons
};

export default function ColorModeOption({ mode, label, icon }: ColorModeOptionProps) {
  const active = useCityStore((s) => s.colorMode === mode);
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => useCityStore.setState({ colorMode: mode })}
      className="flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md px-4 text-sm font-medium text-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent aria-pressed:bg-line aria-pressed:text-ink aria-pressed:shadow-sm motion-reduce:transition-none md:min-h-9"
    >
      <i className={`bi ${icon} ${active ? "text-accent" : ""}`} aria-hidden="true" />
      {label}
    </button>
  );
}
