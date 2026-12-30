import express from "express";
import WorkspaceState from "../models/WorkspaceState.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const MAX_ITEMS = 500;

function formatWorkspace(doc) {
  return {
    todos: Array.isArray(doc.todos) ? doc.todos : [],
    habits: Array.isArray(doc.habits) ? doc.habits : [],
    streak: typeof doc.streak === "number" ? doc.streak : 0,
    goals: Array.isArray(doc.goals) ? doc.goals : [],
    plannerBlocks: Array.isArray(doc.plannerBlocks) ? doc.plannerBlocks : [],
    updatedAt: doc.updatedAt,
  };
}

// GET /api/workspace -> Load user's saved Todos, Habits, Goals, and Planner blocks
router.get("/", requireAuth, async (req, res) => {
  try {
    const doc = await WorkspaceState.findOneAndUpdate(
      { userId: req.userId },
      { $setOnInsert: { userId: req.userId } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();

    return res.json({ workspace: formatWorkspace(doc) });
  } catch (err) {
    console.error("[Workspace] GET / error:", err);
    return res.status(500).json({ error: "Failed to load workspace." });
  }
});

// PUT /api/workspace -> Upsert user's workspace state
router.put("/", requireAuth, async (req, res) => {
  try {
    const { todos, habits, streak, goals, plannerBlocks } = req.body || {};
    const updates = {};

    if (Array.isArray(todos)) updates.todos = todos.slice(0, MAX_ITEMS);
    if (Array.isArray(habits)) updates.habits = habits.slice(0, MAX_ITEMS);
    if (typeof streak === "number" && Number.isFinite(streak)) {
      updates.streak = Math.max(0, Math.floor(streak));
    }
    if (Array.isArray(goals)) updates.goals = goals.slice(0, MAX_ITEMS);
    if (Array.isArray(plannerBlocks)) {
      updates.plannerBlocks = plannerBlocks.slice(0, MAX_ITEMS);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "No valid workspace fields provided." });
    }

    const updated = await WorkspaceState.findOneAndUpdate(
      { userId: req.userId },
      { $set: updates },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();

    return res.json({ workspace: formatWorkspace(updated) });
  } catch (err) {
    console.error("[Workspace] PUT / error:", err);
    return res.status(500).json({ error: "Failed to save workspace." });
  }
});

export default router;