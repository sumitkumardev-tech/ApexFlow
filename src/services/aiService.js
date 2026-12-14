import { getAuthToken } from "../components/AuthGate";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(
  /\/$/,
  ""
);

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
    let errMsg = `AI request failed (${res.status})`;
    try {
      const errData = await res.json();
      if (errData?.error) errMsg = errData.error;
    } catch {
      // Fallback status message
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

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const raw = trimmed.slice(5).trim();
      if (!raw) continue;

      let payload;
      try {
        payload = JSON.parse(raw);
      } catch {
        continue;
      }

      if (payload.error) {
        throw new Error(payload.error);
      }
      if (payload.delta) {
        accumulated += payload.delta;
        if (typeof onChunk === "function") {
          onChunk(accumulated);
        }
      }
      if (payload.done) {
        return accumulated;
      }
    }
  }

  return accumulated;
}