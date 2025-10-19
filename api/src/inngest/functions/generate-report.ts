import { inngest } from "../client";

export const generateReport = inngest.createFunction(
  { id: "generate-report", name: "Generate Report" },
  { event: "report/generate" },
  async ({ event, step }) => {
    // Step 1: Fetch data
    const data = await step.run("fetch-data", async () => {
      console.log(`Fetching data for report: ${event.data.reportId}`);
      await new Promise(resolve => setTimeout(resolve, 2000));
      return {
        records: 1250,
        dataPoints: 5000,
      };
    });

    // Step 2: Process data
    const processed = await step.run("process-data", async () => {
      console.log("Processing report data...");
      await new Promise(resolve => setTimeout(resolve, 3000));
      return {
        charts: 5,
        tables: 3,
        insights: 12,
      };
    });

    // Step 3: Generate PDF
    const report = await step.run("generate-pdf", async () => {
      console.log("Generating PDF report...");
      await new Promise(resolve => setTimeout(resolve, 2000));
      return {
        reportId: event.data.reportId,
        fileUrl: `https://reports.example.com/${event.data.reportId}.pdf`,
        fileSize: "2.4 MB",
        generatedAt: new Date().toISOString(),
      };
    });

    // Step 4: Send notification
    await step.run("send-notification", async () => {
      await inngest.send({
        name: "email/send",
        data: {
          to: `user_${event.data.userId}@example.com`,
          subject: "Your report is ready!",
          body: `Your ${event.data.reportType} report has been generated and is ready for download.`,
        },
      });
    });

    return { success: true, report };
  }
);