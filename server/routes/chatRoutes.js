import express from "express";
import ChatThread from "../models/ChatThread.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const threads = await ChatThread.find({ userId: req.userId }).sort({
      pinned: -1,
      updatedAt: -1,
    });
    const formatted = threads.map((t) => ({
      id: t.threadId,
      title: t.title,
      pinned: t.pinned,
      updatedAt: t.updatedAt,
      messages: t.messages,
    }));
    return res.json({ threads: formatted });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.put("/:threadId", requireAuth, async (req, res) => {
  try {
    const { threadId } = req.params;
    const { title, pinned = false, messages = [] } = req.body;

    const updated = await ChatThread.findOneAndUpdate(
      { userId: req.userId, threadId },
      {
        $set: {
          title: title || "New Conversation",
          pinned: Boolean(pinned),
          messages,
        },
      },
      { upsert: true, new: true }
    );

    return res.json({
      thread: {
        id: updated.threadId,
        title: updated.title,
        pinned: updated.pinned,
        updatedAt: updated.updatedAt,
        messages: updated.messages,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete("/:threadId", requireAuth, async (req, res) => {
  try {
    await ChatThread.deleteOne({ userId: req.userId, threadId: req.params.threadId });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete("/", requireAuth, async (req, res) => {
  try {
    await ChatThread.deleteMany({ userId: req.userId });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;