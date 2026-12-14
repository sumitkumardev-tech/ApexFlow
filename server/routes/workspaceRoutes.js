import express from "express";
import WorkspaceState from "../models/WorkspaceState.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// GET /api/workspace -> Load user's saved Todos, Habits, Goals, and Planner blocks
router.get("/", requireAuth, async (req, res) => {
  try {
    let doc = await WorkspaceState.findOne({ userId: req.userId });
    if (!doc) {
      doc = await WorkspaceState.create({ userId: req.userId });
    }
    return res.json({
      workspace: {
        todos: doc.todos || [],
        habits: doc.habits || [],
        streak: doc.streak || 0,
        goals: doc.goals || [],
        plannerBlocks: doc.plannerBlocks || [],
        updatedAt: doc.updatedAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to load workspace." });
  }
});

// PUT /api/workspace -> Upsert user's workspace state
router.put("/", requireAuth, async (req, res) => {
  try {
    const { todos, habits, streak, goals, plannerBlocks } = req.body;
    const updates = {};

    if (Array.isArray(todos)) updates.todos = todos;
    if (Array.isArray(habits)) updates.habits = habits;
    if (typeof streak === "number" && !Number.isNaN(streak)) updates.streak = streak;
    if (Array.isArray(goals)) updates.goals = goals;
    if (Array.isArray(plannerBlocks)) updates.plannerBlocks = plannerBlocks;

    const updated = await WorkspaceState.findOneAndUpdate(
      { userId: req.userId },
      { $set: updates },
      { upsert: true, new: true }
    );

    return res.json({
      workspace: {
        todos: updated.todos,
        habits: updated.habits,
        streak: updated.streak,
        goals: updated.goals,
        plannerBlocks: updated.plannerBlocks,
        updatedAt: updated.updatedAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to save workspace." });
  }
});

export default router;