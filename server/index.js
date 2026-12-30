import dotenv from "dotenv";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Force load server/.env before importing routes that read process.env
dotenv.config({ path: path.join(__dirname, ".env") });

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import workspaceRoutes from "./routes/workspaceRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

const app = express();

// Required on Render/Railway/Nginx so express-rate-limit reads real client IPs
app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// Request correlation ID & compact access logging (no tokens/OTP/body secrets)
app.use((req, res, next) => {
  const incomingId = req.headers["x-request-id"];
  const requestId =
    typeof incomingId === "string" && incomingId.trim()
      ? incomingId.trim().slice(0, 120)
      : crypto.randomUUID();

  req.requestId = requestId;
  res.setHeader("x-request-id", requestId);

  const startedAt = Date.now();
  res.on("finish", () => {
    const durationMs = Date.now() - startedAt;
    console.log(
      `[${requestId}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${durationMs}ms)`
    );
  });

  next();
});

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, "");
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "5mb" }));

// Baseline rate limit across /api routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again in a few minutes." },
});

const MONGO_STATE_MAP = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

app.get("/api/health", (_req, res) => {
  const dbState = mongoose.connection.readyState;
  res.json({
    status: dbState === 1 ? "ok" : "degraded",
    service: "ApexFlow Backend",
    dbState,
    dbStatus: MONGO_STATE_MAP[dbState] || "unknown",
  });
});

app.use("/api", apiLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/workspace", workspaceRoutes);
app.use("/api/ai", aiRoutes);

// 404 handler for unknown API routes
app.use((req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
    requestId: req.requestId,
  });
});

// Centralized JSON error handler (including malformed JSON & CORS rejections)
app.use((err, req, res, _next) => {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({
      error: "Invalid JSON payload.",
      requestId: req.requestId,
    });
  }
  if (err?.message === "Not allowed by CORS") {
    return res.status(403).json({
      error: "Origin not allowed by CORS.",
      requestId: req.requestId,
    });
  }
  console.error(`[${req.requestId || "Server Error"}]`, err);
  return res.status(500).json({
    error: "Internal server error.",
    requestId: req.requestId,
  });
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = (process.env.MONGO_URI || "").trim();

if (!MONGO_URI) {
  console.error("MONGO_URI is missing in environment.");
  process.exit(1);
}

// MongoDB connection lifecycle listeners
mongoose.connection.on("disconnected", () => {
  console.warn("[MongoDB] Disconnected from cluster.");
});

mongoose.connection.on("reconnected", () => {
  console.log("[MongoDB] Reconnected to cluster.");
});

mongoose.connection.on("error", (err) => {
  console.error("[MongoDB] Connection error:", err.message);
});

let server;
let isShuttingDown = false;

async function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`\n[Shutdown] Received ${signal}. Closing HTTP server & MongoDB...`);

  const forceExitTimer = setTimeout(() => {
    console.error("[Shutdown] Forced exit after 10s timeout.");
    process.exit(1);
  }, 10_000);
  forceExitTimer.unref();

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    }
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close(false);
    }
    clearTimeout(forceExitTimer);
    console.log("[Shutdown] Clean exit complete.");
    process.exit(0);
  } catch (err) {
    clearTimeout(forceExitTimer);
    console.error("[Shutdown] Error during shutdown:", err.message);
    process.exit(1);
  }
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    server = app.listen(PORT, () =>
      console.log(`Server running on http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });