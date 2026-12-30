import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, default: "" },
    isError: { type: Boolean, default: false },
    stopped: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const chatThreadSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    threadId: { type: String, required: true, trim: true },
    title: { type: String, default: "New Conversation", trim: true },
    pinned: { type: Boolean, default: false },
    messages: { type: [messageSchema], default: [] },
  },
  { timestamps: true }
);

chatThreadSchema.index({ userId: 1, threadId: 1 }, { unique: true });
chatThreadSchema.index({ userId: 1, pinned: -1, updatedAt: -1 });

export default mongoose.models.ChatThread ||
  mongoose.model("ChatThread", chatThreadSchema);