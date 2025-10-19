import { inngest } from "../client";

export const sendEmail = inngest.createFunction(
  { id: "send-email", name: "Send Email" },
  { event: "email/send" },
  async ({ event, step }) => {
    const result = await step.run("send-via-provider", async () => {
      console.log(`Sending email to: ${event.data.to}`);
      console.log(`Subject: ${event.data.subject}`);
      
      // Simulate email sending
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      return {
        messageId: `msg_${Date.now()}`,
        status: "sent",
        sentAt: new Date().toISOString(),
      };
    });

    return result;
  }
);