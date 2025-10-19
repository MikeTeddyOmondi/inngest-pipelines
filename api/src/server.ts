import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { serve } from "inngest/express";
import { inngest } from "./inngest/client";
import { functions } from "./inngest/functions";
import triggerRoutes from "./routes/trigger";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.WEB_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Inngest endpoint
app.use(
  "/api/inngest",
  serve({
    client: inngest,
    functions: functions,
  })
);

// API routes
app.use("/api/trigger", triggerRoutes);

app.listen(PORT, () => {
  console.log(`🚀 API server running on http://localhost:${PORT}`);
  console.log(`📊 Inngest dashboard: http://localhost:${PORT}/api/inngest`);
});