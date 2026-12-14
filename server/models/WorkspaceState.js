import mongoose from "mongoose";

const workspaceStateSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    todos: { type: Array, default: [] },
    habits: { type: Array, default: [] },
    streak: { type: Number, default: 0 },
    goals: { type: Array, default: [] },
    plannerBlocks: { type: Array, default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("WorkspaceState", workspaceStateSchema);