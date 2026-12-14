import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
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
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    threadId: { type: String, required: true },
    title: { type: String, default: "New Conversation" },
    pinned: { type: Boolean, default: false },
    messages: [messageSchema],
  },
  { timestamps: true }
);

chatThreadSchema.index({ userId: 1, threadId: 1 }, { unique: true });

export default mongoose.model("ChatThread", chatThreadSchema);