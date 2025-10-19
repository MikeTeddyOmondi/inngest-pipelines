import { Router } from "express";
import { inngest } from "../inngest/client";

const router = Router();

// Trigger user registration workflow
router.post("/user/register", async (req, res) => {
  try {
    const { userId, email, name } = req.body;

    if (!userId || !email || !name) {
      return res.status(400).json({ 
        error: "Missing required fields: userId, email, name" 
      });
    }

    const result = await inngest.send({
      name: "user/registered",
      data: { userId, email, name },
    });

    res.json({ 
      success: true, 
      message: "User registration workflow triggered",
      eventId: result.ids[0]
    });
  } catch (error) {
    console.error("Error triggering workflow:", error);
    res.status(500).json({ error: "Failed to trigger workflow" });
  }
});

// Trigger data processing
router.post("/data/process", async (req, res) => {
  try {
    const { recordId, type, payload } = req.body;

    const result = await inngest.send({
      name: "data/process",
      data: { recordId, type, payload },
    });

    res.json({ 
      success: true,
      eventId: result.ids[0]
    });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Failed to process data" });
  }
});

// Trigger report generation
router.post("/report/generate", async (req, res) => {
  try {
    const { reportId, userId, reportType, dateRange } = req.body;

    if (!reportId || !userId || !reportType) {
      return res.status(400).json({ 
        error: "Missing required fields: reportId, userId, reportType" 
      });
    }

    const result = await inngest.send({
      name: "report/generate",
      data: { reportId, userId, reportType, dateRange },
    });

    res.json({ 
      success: true,
      message: "Report generation started",
      eventId: result.ids[0]
    });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Failed to generate report" });
  }
});

export default router;