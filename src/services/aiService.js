import { getAuthToken } from "../components/AuthGate";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(
  /\/$/,
  ""
);

function parseSseLine(line, onDelta) {
  const trimmed = line.replace(/\r$/, "").trim();
  if (!trimmed.startsWith("data:")) return { done: false };

  const raw = trimmed.slice(5).trim();
  if (!raw) return { done: false };
  if (raw === "[DONE]") return { done: true };

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return { done: false };
  }

  if (payload.error) {
    throw new Error(payload.error);
  }

  if (typeof payload.delta === "string" && payload.delta.length > 0) {
    onDelta(payload.delta);
  }

  return { done: Boolean(payload.done) };
}

export async function askApexAIStream(
  prompt,
  history = [],
  onChunk,
  options = {}
) {
  const { signal, workspaceContext = "", isVoice = false } = options;
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please log in to use Apex AI.");
  }

  const res = await fetch(`${API_BASE}/ai/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    signal,
    body: JSON.stringify({
      prompt,
      history,
      workspaceContext,
      isVoice,
    }),
  });

  if (!res.ok) {
    let errMsg =
      res.status === 401
        ? "Session expired. Please log in again."
        : `AI request failed (${res.status})`;
    try {
      const rawText = await res.text();
      if (rawText) {
        const errData = JSON.parse(rawText);
        if (errData?.error) errMsg = errData.error;
      }
    } catch {
      // Keep fallback status message
    }
    throw new Error(errMsg);
  }

  if (!res.body) {
    throw new Error("Streaming response unavailable.");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let accumulated = "";

  const applyDelta = (delta) => {
    accumulated += delta;
    if (typeof onChunk === "function") {
      onChunk(accumulated);
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const status = parseSseLine(line, applyDelta);
      if (status.done) {
        try {
          reader.cancel().catch(() => {});
        } catch {
          // Ignore
        }
        return accumulated;
      }
    }
  }

  buffer += decoder.decode();
  if (buffer.trim()) {
    parseSseLine(buffer, applyDelta);
  }

  return accumulated;
}