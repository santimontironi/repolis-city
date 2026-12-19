type NavAnchorProps = {
  href: string;
  label: string;
};

export default function NavAnchor({ href, label }: NavAnchorProps) {
  return (
    <li>
      <a
        href={href}
        className="flex min-h-11 items-center rounded-md px-3.5 text-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent motion-reduce:transition-none"
      >
        {label}
      </a>
    </li>
  );
}
