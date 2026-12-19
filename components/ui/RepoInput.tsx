"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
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
    <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-2xl flex-col gap-4">
      <label htmlFor="repo-url" className="sr-only">
        URL del repositorio
      </label>
      <div className="flex flex-col gap-2 rounded-xl border border-line-strong bg-field p-2 shadow-glow transition-colors duration-150 focus-within:border-accent has-aria-invalid:border-red-500 motion-reduce:transition-none md:flex-row">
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
          className="h-13 min-w-0 flex-1 rounded-lg bg-dominant px-4.5 font-mono text-base text-ink placeholder:text-muted focus:outline-none"
        />
        <button
          type="submit"
          className="flex h-13 shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-accent px-6 font-semibold text-dominant transition-colors duration-150 hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
        >
          Construir ciudad
          <i className="bi bi-arrow-right" aria-hidden="true" />
        </button>
      </div>
      {invalid ? (
        <p id="repo-url-hint" role="alert" className="flex items-center justify-center gap-2 text-base text-red-400">
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          Eso no parece un repositorio de GitHub.
        </p>
      ) : (
        <p id="repo-url-hint" className="flex flex-wrap items-center justify-center gap-x-2 text-base text-ink">
          <i className="bi bi-info-circle" aria-hidden="true" />
          <span>
            Solo repos públicos. También vale <span className="font-mono">owner/repo</span>.
          </span>
        </p>
      )}
    </form>
  );
}
