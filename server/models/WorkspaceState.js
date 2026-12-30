import mongoose from "mongoose";

const workspaceStateSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    todos: { type: [mongoose.Schema.Types.Mixed], default: [] },
    habits: { type: [mongoose.Schema.Types.Mixed], default: [] },
    streak: { type: Number, default: 0, min: 0 },
    goals: { type: [mongoose.Schema.Types.Mixed], default: [] },
    plannerBlocks: { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  { timestamps: true }
);

export default mongoose.models.WorkspaceState ||
  mongoose.model("WorkspaceState", workspaceStateSchema);