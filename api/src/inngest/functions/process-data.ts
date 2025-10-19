import { inngest } from "../client";

export const processData = inngest.createFunction(
  { id: "process-data", name: "Process Data" },
  { event: "data/process" },
  async ({ event, step }) => {
    // Step 1: Validate input data
    const validated = await step.run("validate-input", async () => {
      console.log(`Validating data record: ${event.data.recordId}`);
      console.log(`Data type: ${event.data.type}`);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return {
        recordId: event.data.recordId,
        type: event.data.type,
        isValid: true,
        validatedAt: new Date().toISOString(),
      };
    });

    // Step 2: Process the data based on type
    const processed = await step.run("process-data", async () => {
      console.log(`Processing ${event.data.type} data for record: ${event.data.recordId}`);
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate different processing based on data type
      let result;
      switch (event.data.type) {
        case 'analytics':
          result = {
            processedMetrics: Object.keys(event.data.payload),
            totalDataPoints: Object.values(event.data.payload).length,
            insights: ['High engagement detected', 'Performance trending up'],
          };
          break;
        case 'user-behavior':
          result = {
            behaviorPatterns: ['frequent-visitor', 'high-engagement'],
            recommendations: ['personalize-content', 'increase-notifications'],
          };
          break;
        default:
          result = {
            processedAt: new Date().toISOString(),
            status: 'processed',
          };
      }
      
      return {
        ...result,
        recordId: event.data.recordId,
        processingDuration: '2.1s',
      };
    });

    // Step 3: Store processed results
    const stored = await step.run("store-results", async () => {
      console.log(`Storing processed results for record: ${event.data.recordId}`);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      return {
        recordId: event.data.recordId,
        storedAt: new Date().toISOString(),
        storageLocation: `processed-data/${event.data.recordId}`,
        status: 'stored',
      };
    });

    // Step 4: Send completion notification (optional, based on data type)
    if (event.data.type === 'analytics') {
      await step.run("send-completion-notification", async () => {
        console.log(`Sending completion notification for analytics processing`);
        
        await inngest.send({
          name: "email/send",
          data: {
            to: "admin@example.com",
            subject: "Analytics Data Processing Complete",
            body: `Analytics data processing for record ${event.data.recordId} has been completed successfully.`,
          },
        });
      });
    }

    return { 
      success: true, 
      processed,
      stored,
      completedAt: new Date().toISOString()
    };
  }
);