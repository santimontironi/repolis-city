import Link from "next/link";

type ErrorStateProps = {
  message: string;
};

export default function ErrorState({ message }: ErrorStateProps) {
  return (
    <div role="alert" className="pointer-events-auto flex max-w-md flex-col gap-4 rounded-md border border-line bg-structural p-6">
      <p className="flex items-start gap-3 text-ink">
        <i className="bi bi-exclamation-triangle mt-0.5 text-heat-mid" aria-hidden="true" />
        {message}
      </p>
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <Link href="/#destacadas" className="inline-flex min-h-11 items-center text-ink underline decoration-line underline-offset-4 hover:decoration-muted">
          Ver ciudades destacadas
        </Link>
        <Link href="/" className="inline-flex min-h-11 items-center text-muted underline decoration-line underline-offset-4 hover:text-ink">
          Probar con otro repo
        </Link>
      </div>
    </div>
  );
}
