type ControlHintProps = {
  keys: string[];
  action: string;
};

// Un atajo de la cámara: sus teclas en chips y qué hace.
export default function ControlHint({ keys, action }: ControlHintProps) {
  return (
    <li className="flex items-center gap-1.5">
      <span className="flex gap-0.5">
        {keys.map((key) => (
          <kbd
            key={key}
            className="min-w-6 rounded border border-line border-b-2 bg-structural px-1.5 py-px text-center font-mono text-xs text-ink"
          >
            {key}
          </kbd>
        ))}
      </span>
      {action}
    </li>
  );
}
