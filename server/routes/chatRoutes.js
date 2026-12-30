import express from "express";
import ChatThread from "../models/ChatThread.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

function formatThread(t) {
  return {
    id: t.threadId,
    title: t.title,
    pinned: Boolean(t.pinned),
    updatedAt: t.updatedAt,
    messages: Array.isArray(t.messages) ? t.messages : [],
  };
}

function sanitizeMessages(rawMessages) {
  if (!Array.isArray(rawMessages)) return [];
  return rawMessages
    .slice(-200)
    .filter((m) => m && typeof m.id === "string" && m.id.trim())
    .map((m) => ({
      id: m.id.trim().slice(0, 120),
      role: m.role === "assistant" ? "assistant" : "user",
      content: typeof m.content === "string" ? m.content.slice(0, 20000) : "",
      isError: Boolean(m.isError),
      stopped: Boolean(m.stopped),
      timestamp: m.timestamp ? new Date(m.timestamp) : new Date(),
    }));
}

router.get("/", requireAuth, async (req, res) => {
  try {
    const threads = await ChatThread.find({ userId: req.userId })
      .sort({ pinned: -1, updatedAt: -1 })
      .lean();

    return res.json({ threads: threads.map(formatThread) });
  } catch (err) {
    console.error("[Chats] GET / error:", err);
    return res.status(500).json({ error: "Failed to load chat threads." });
  }
});

router.put("/:threadId", requireAuth, async (req, res) => {
  try {
    const threadId = String(req.params.threadId || "").trim();
    if (!threadId || threadId.length > 120) {
      return res.status(400).json({ error: "Invalid thread ID." });
    }

    const { title, pinned = false, messages = [] } = req.body || {};
    const cleanTitle =
      typeof title === "string" && title.trim()
        ? title.trim().slice(0, 120)
        : "New Conversation";

    const updated = await ChatThread.findOneAndUpdate(
      { userId: req.userId, threadId },
      {
        $set: {
          title: cleanTitle,
          pinned: Boolean(pinned),
          messages: sanitizeMessages(messages),
        },
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    return res.json({ thread: formatThread(updated) });
  } catch (err) {
    console.error("[Chats] PUT /:threadId error:", err);
    return res.status(500).json({ error: "Failed to save chat thread." });
  }
});

router.delete("/:threadId", requireAuth, async (req, res) => {
  try {
    const threadId = String(req.params.threadId || "").trim();
    if (!threadId) {
      return res.status(400).json({ error: "Invalid thread ID." });
    }

    await ChatThread.deleteOne({ userId: req.userId, threadId });
    return res.json({ ok: true });
  } catch (err) {
    console.error("[Chats] DELETE /:threadId error:", err);
    return res.status(500).json({ error: "Failed to delete chat thread." });
  }
});

router.delete("/", requireAuth, async (req, res) => {
  try {
    await ChatThread.deleteMany({ userId: req.userId });
    return res.json({ ok: true });
  } catch (err) {
    console.error("[Chats] DELETE / error:", err);
    return res.status(500).json({ error: "Failed to clear chat threads." });
  }
});

export default router;