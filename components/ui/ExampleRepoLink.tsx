import Link from "next/link";

type ExampleRepoLinkProps = {
  fullName: string; // owner/repo
};

export default function ExampleRepoLink({ fullName }: ExampleRepoLinkProps) {
  return (
    <li>
      <Link
        href={`/city/${fullName}`}
        className="inline-flex min-h-11 items-center rounded-full border border-line px-4 font-mono text-sm text-ink transition-colors duration-150 hover:border-muted hover:bg-field focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
      >
        {fullName}
      </Link>
    </li>
  );
}
