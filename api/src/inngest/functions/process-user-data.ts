import { inngest } from "../client";
import type { Events } from "../events";

export const processUserData = inngest.createFunction(
  { id: "process-user-data", name: "Process User Data" },
  { event: "user/registered" },
  async ({ event, step }) => {
    // Step 1: Validate user data
    const validated = await step.run("validate-data", async () => {
      console.log(`Validating user: ${event.data.userId}`);
      await new Promise(resolve => setTimeout(resolve, 1000));
      return {
        userId: event.data.userId,
        isValid: true,
      };
    });

    // Step 2: Send welcome email
    await step.run("send-welcome-email", async () => {
      console.log(`Sending welcome email to: ${event.data.email}`);
      await inngest.send({
        name: "email/send",
        data: {
          to: event.data.email,
          subject: "Welcome!",
          body: `Hello ${event.data.name}, welcome to our platform!`,
        },
      });
    });

    // Step 3: Create user profile
    const profile = await step.run("create-profile", async () => {
      console.log(`Creating profile for user: ${event.data.userId}`);
      await new Promise(resolve => setTimeout(resolve, 1500));
      return {
        userId: event.data.userId,
        profileId: `profile_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
    });

    return { success: true, profile };
  }
);