import { errorMessage } from "@/lib/errors";
import { streamEventSchema, type StreamEvent } from "@/lib/validations/stream";

type AnalyzeRequest = { owner: string; repo: string; force?: boolean };

// POST /api/analyze: lee el stream NDJSON y entrega cada evento, ya validado, a onEvent.
export async function analyzeRepo(body: AnalyzeRequest, onEvent: (event: StreamEvent) => void, signal: AbortSignal) {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok || !response.body) {
    const code = response.status === 400 ? "INVALID_URL" : "INTERNAL";
    return onEvent({ type: "error", code, message: errorMessage(code) });
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? ""; // la última línea puede estar incompleta: espera al próximo pedazo
    for (const line of lines) {
      if (line) onEvent(streamEventSchema.parse(JSON.parse(line)));
    }
  }
}
