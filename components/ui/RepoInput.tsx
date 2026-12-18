"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import CropMark from "@/components/ui/CropMark";
import { parseRepoUrl } from "@/lib/github/parseRepoUrl";

export default function RepoInput() {
  const router = useRouter();
  const [invalid, setInvalid] = useState(false);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = parseRepoUrl(String(new FormData(event.currentTarget).get("repo-url")));
    if ("error" in result) {
      setInvalid(true);
      return;
    }
    router.push(`/city/${result.owner}/${result.repo}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative flex w-full max-w-2xl flex-col gap-2.5 border border-line bg-structural/70 p-4 transition-colors duration-150 focus-within:border-muted motion-reduce:transition-none md:p-5"
    >
      <CropMark position="-top-px -left-px border-t border-l" />
      <CropMark position="-top-px -right-px border-t border-r" />
      <CropMark position="-bottom-px -left-px border-b border-l" />
      <CropMark position="-bottom-px -right-px border-b border-r" />
      <label htmlFor="repo-url" className="text-sm font-medium text-ink">
        URL del repositorio
      </label>
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative min-w-0 flex-1">
          <i
            className="bi bi-github pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="repo-url"
            name="repo-url"
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            placeholder="github.com/vercel/next.js"
            aria-describedby="repo-url-hint"
            aria-invalid={invalid}
            onChange={() => setInvalid(false)}
            className="h-12 w-full rounded-md border border-line bg-dominant pr-4 pl-11 font-mono text-base text-ink transition-colors duration-150 placeholder:text-muted hover:border-muted focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 aria-invalid:border-red-500 motion-reduce:transition-none"
          />
        </div>
        <button
          type="submit"
          className="h-12 shrink-0 cursor-pointer rounded-md bg-accent px-6 font-medium text-dominant transition-colors duration-150 hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
        >
          Construir ciudad
        </button>
      </div>
      {invalid ? (
        <p id="repo-url-hint" role="alert" className="text-sm text-red-400">
          Eso no parece un repositorio de GitHub.
        </p>
      ) : (
        <p id="repo-url-hint" className="text-sm text-muted">
          Solo repos públicos. También vale{" "}
          <span className="font-mono text-ink">owner/repo</span>.
        </p>
      )}
    </form>
  );
}
