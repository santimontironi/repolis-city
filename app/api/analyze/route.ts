import { createHash } from "node:crypto";
import { analyze } from "@/lib/analysis/analyze";
import { config } from "@/lib/config";
import { errorMessage } from "@/lib/errors";
import { GitHubError } from "@/lib/github/client";
import { analyzeBodySchema } from "@/lib/validations/api";
import type { StreamEvent } from "@/lib/validations/stream";
import { getRepo } from "@/service/repo/repo.query";
import { findHeadSha } from "@/service/city/city.query";
import { touchCheckedAt, upsertCity } from "@/service/city/city.action";
import { countRecent } from "@/service/rateLimit/rateLimit.query";
import { register } from "@/service/rateLimit/rateLimit.action";

export const maxDuration = 60;

export async function POST(request: Request) {
  const body = analyzeBodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ code: "INVALID_URL", message: errorMessage("INVALID_URL") }, { status: 400 });
  }
  const { owner, repo, force } = body.data;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      // Con el cliente desconectado el stream ya está cancelado: escribir o cerrar tiraría error.
      const emit = (event: StreamEvent) => {
        if (!request.signal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };
      try {
        await respond({ owner, repo, force, ip, signal: request.signal, emit });
      } catch (error) {
        // Un análisis cortado porque el cliente se fue no es un error para registrar.
        if (!request.signal.aborted) emit(toErrorEvent(error));
      } finally {
        if (!request.signal.aborted) controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}

type RespondOptions = {
  owner: string;
  repo: string;
  force?: boolean;
  ip: string;
  signal: AbortSignal;
  emit: (event: StreamEvent) => void;
};

async function respond({ owner, repo, force, ip, signal, emit }: RespondOptions) {
  const savedHeadSha = await findHeadSha(owner, repo);
  if (savedHeadSha && !force) return emit({ type: "cached" });
  if (savedHeadSha) {
    emit({ type: "progress", stage: "repo" });
    const { headSha } = await getRepo(owner, repo, signal);
    if (headSha === savedHeadSha) {
      await touchCheckedAt(owner, repo);
      return emit({ type: "unchanged" });
    }
  }

  // La IP se guarda hasheada: alcanza para contar análisis sin guardar datos personales.
  const ipHash = createHash("sha256").update(ip + process.env.IP_HASH_SALT).digest("hex");
  if ((await countRecent(ipHash)) >= config.ANALYSES_PER_IP_PER_HOUR) {
    return emit({ type: "error", code: "IP_LIMIT", message: errorMessage("IP_LIMIT") });
  }
  await register(ipHash);

  const city = await analyze({ owner, repo, signal, emit });
  emit({ type: "progress", stage: "saving" });
  await upsertCity(city);
  emit({ type: "done", data: city });
}

function toErrorEvent(error: unknown): StreamEvent {
  if (error instanceof GitHubError) {
    return { type: "error", code: error.code, message: errorMessage(error.code, error.resetAt), resetAt: error.resetAt };
  }
  // Error inesperado: se registra en los logs del servidor y el usuario ve un mensaje genérico.
  console.error(error);
  return { type: "error", code: "INTERNAL", message: errorMessage("INTERNAL") };
}
