import type { ReactNode } from "react";

type ControlHintProps = {
  children: ReactNode; // las teclas, cada una como <Key>
  action: string;
};

// Una tecla del atajo, en chip.
export function Key({ children }: { children: string }) {
  return (
    <kbd className="min-w-6 rounded border border-line border-b-2 bg-structural px-1.5 py-px text-center font-mono text-xs text-ink">
      {children}
    </kbd>
  );
}

// Un atajo de la cámara: sus teclas en chips y qué hace.
export default function ControlHint({ children, action }: ControlHintProps) {
  return (
    <li className="flex items-center gap-1.5">
      <span className="flex gap-0.5">{children}</span>
      {action}
    </li>
  );
}
