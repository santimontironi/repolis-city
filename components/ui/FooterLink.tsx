type FooterLinkProps = {
  href: string;
  icon: string; // clase de Bootstrap Icons
  label: string; // nombre accesible: el link es solo un ícono
};

export default function FooterLink({ href, icon, label }: FooterLinkProps) {
  return (
    <li>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        title={label}
        className="flex size-11 items-center justify-center rounded-md text-lg text-muted transition-colors duration-150 hover:bg-structural hover:text-ink focus-visible:outline-2 focus-visible:outline-accent motion-reduce:transition-none"
      >
        <i className={`bi ${icon}`} aria-hidden="true" />
      </a>
    </li>
  );
}
