import FooterLink from "@/components/ui/FooterLink";

export default function SiteFooter() {
  return (
    <footer className="border-t border-grid">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-7 text-sm text-muted md:flex-row md:items-center md:justify-between md:px-8">
        <p>
          Desarrollado por <a
            href="https://santiago-montironi.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-ink underline decoration-line-strong underline-offset-4 transition-colors duration-150 hover:decoration-ink focus-visible:outline-2 focus-visible:outline-accent motion-reduce:transition-none"
          >
            Santiago Montironi
          </a>
        </p>
        <ul className="flex gap-1 max-md:-ml-3">
          <FooterLink href="https://github.com/santimontironi" icon="bi-github" label="GitHub de Santiago Montironi" />
          <FooterLink href="https://santiago-montironi.vercel.app/" icon="bi-globe2" label="Portfolio de Santiago Montironi" />
        </ul>
      </div>
    </footer>
  );
}
