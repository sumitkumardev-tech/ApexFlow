import express from "express";
import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const aiStreamLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => req.userId || ipKeyGenerator(req.ip),
  message: {
    error:
      "AI rate limit reached (20 requests/min). Please pause briefly and try again.",
  },
});

const PREFERRED_GROQ_MODELS = [
  "llama-3.1-8b-instant",
  "meta-llama/llama-4-scout-17b-16e-instruct",
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "qwen/qwen3-32b",
  "llama-3.3-70b-versatile",
];

const GEMINI_FALLBACK_MODELS = [
  "gemini-2.5-flash",
  "gemini-flash-latest",
  "gemini-2.5-flash-lite",
];

const BASE_SYSTEM_PROMPT =
  "You are Apex AI, a sharp, concise, workspace-aware productivity and engineering copilot inside ApexFlow. Use clean Markdown, short bullet points, and runnable code blocks when helpful.";

let cachedGroqModel = "";
let cachedGroqAt = 0;

async function resolveWorkingGroqModel(groqKey, signal) {
  if (cachedGroqModel && Date.now() - cachedGroqAt < 10 * 60 * 1000) {
    return cachedGroqModel;
  }

  const res = await fetch("https://api.groq.com/openai/v1/models", {
    headers: { Authorization: `Bearer ${groqKey}` },
    signal,
  });

  if (!res.ok) return "";

  const data = await res.json();
  const ids = (data.data || [])
    .map((m) => m.id)
    .filter(
      (id) =>
        id &&
        !id.includes("whisper") &&
        !id.includes("guard") &&
        !id.includes("tts")
    );

  const chosen =
    PREFERRED_GROQ_MODELS.find((m) => ids.includes(m)) || ids[0] || "";

  if (chosen) {
    cachedGroqModel = chosen;
    cachedGroqAt = Date.now();
  }
  return chosen;
}

// POST /api/ai/chat -> Fast SSE streaming proxy (Groq primary + Gemini fallback)
router.post("/chat", requireAuth, aiStreamLimiter, async (req, res) => {
  const {
    prompt,
    history = [],
    workspaceContext = "",
    isVoice = false,
  } = req.body;

  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "Prompt is required." });
  }

  const groqKey = (process.env.GROQ_API_KEY || "").trim();
  const geminiKey = (process.env.GEMINI_API_KEY || "").trim();

  if (!groqKey && !geminiKey) {
    return res.status(503).json({
      error:
        "AI service not configured on server. Add GROQ_API_KEY or GEMINI_API_KEY to server/.env.",
    });
  }

  const systemInstruction = [
    BASE_SYSTEM_PROMPT,
    workspaceContext ? `Current User Workspace: ${workspaceContext}` : "",
    isVoice
      ? "Voice Mode Active: Respond in 1-3 short, natural spoken sentences without Markdown tables, code fences, or bullet symbols."
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const safeHistory = Array.isArray(history)
    ? history
        .slice(-6)
        .filter((m) => m && typeof m.content === "string" && m.content.trim())
        .map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.content.slice(0, 3000),
        }))
    : [];

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  const abortController = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) {
      abortController.abort();
    }
  });

  const sendEvent = (payload) => {
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  };

  let groqErrorDetail = "";

  try {
    if (groqKey) {
      const groqModel = await resolveWorkingGroqModel(
        groqKey,
        abortController.signal
      );

      if (groqModel) {
        const groqRes = await fetch(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${groqKey}`,
            },
            signal: abortController.signal,
            body: JSON.stringify({
              model: groqModel,
              stream: true,
              temperature: 0.6,
              max_tokens: isVoice ? 200 : 1200,
              messages: [
                { role: "system", content: systemInstruction },
                ...safeHistory,
                { role: "user", content: prompt.trim() },
              ],
            }),
          }
        );

        if (groqRes.ok && groqRes.body) {
          const reader = groqRes.body.getReader();
          const decoder = new TextDecoder("utf-8");
          let buffer = "";

          const handleGroqLine = (line) => {
            const trimmed = line.replace(/\r$/, "").trim();
            if (!trimmed.startsWith("data:")) return false;
            const raw = trimmed.slice(5).trim();
            if (raw === "[DONE]") return true;
            try {
              const parsed = JSON.parse(raw);
              const delta = parsed.choices?.[0]?.delta?.content;
              if (delta) sendEvent({ delta });
            } catch {
              // Ignore partial SSE JSON frames
            }
            return false;
          };

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (handleGroqLine(line)) {
                sendEvent({ done: true });
                return res.end();
              }
            }
          }

          buffer += decoder.decode();
          if (buffer.trim()) handleGroqLine(buffer);

          sendEvent({ done: true });
          return res.end();
        } else {
          cachedGroqModel = "";
          const gErr = await groqRes.text().catch(() => "");
          groqErrorDetail = `Groq ${groqModel} (${groqRes.status}): ${gErr.slice(0, 120)}`;
        }
      } else {
        groqErrorDetail =
          "Groq: No active chat models returned for this API key.";
      }
    }

    if (geminiKey) {
      const contents = [
        ...safeHistory.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        { role: "user", parts: [{ text: prompt.trim() }] },
      ];

      let geminiRes = null;
      let lastGeminiError = "";

      for (const modelName of GEMINI_FALLBACK_MODELS) {
        const generationConfig = {
          temperature: 0.6,
          maxOutputTokens: isVoice ? 200 : 1200,
        };
        if (modelName === "gemini-2.5-flash") {
          generationConfig.thinkingConfig = { thinkingBudget: 0 };
        }

        const candidateRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:streamGenerateContent?alt=sse&key=${encodeURIComponent(
            geminiKey
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: abortController.signal,
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemInstruction }] },
              contents,
              generationConfig,
            }),
          }
        );

        if (candidateRes.ok && candidateRes.body) {
          geminiRes = candidateRes;
          break;
        }

        const errBody = await candidateRes.text().catch(() => "");
        lastGeminiError = `Gemini ${modelName} (${candidateRes.status}): ${errBody.slice(0, 120)}`;
      }

      if (!geminiRes || !geminiRes.body) {
        throw new Error(
          `${groqErrorDetail ? `${groqErrorDetail} | ` : ""}${
            lastGeminiError || "Gemini stream unavailable."
          }`
        );
      }

      const reader = geminiRes.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      const handleGeminiLine = (line) => {
        const trimmed = line.replace(/\r$/, "").trim();
        if (!trimmed.startsWith("data:")) return;
        const raw = trimmed.slice(5).trim();
        if (!raw || raw === "[DONE]") return;
        try {
          const parsed = JSON.parse(raw);
          const delta = parsed.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || "")
            .join("");
          if (delta) sendEvent({ delta });
        } catch {
          // Ignore partial JSON frames
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          handleGeminiLine(line);
        }
      }

      buffer += decoder.decode();
      if (buffer.trim()) handleGeminiLine(buffer);

      sendEvent({ done: true });
      return res.end();
    }

    throw new Error(
      groqErrorDetail || "Both primary and fallback AI providers failed."
    );
  } catch (err) {
    if (err.name === "AbortError") {
      return res.end();
    }
    sendEvent({ error: err.message || "AI stream interrupted." });
    return res.end();
  }
});

export default router;