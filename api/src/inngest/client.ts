import { Inngest } from "inngest";

// Create an Inngest client with your event key
export const inngest = new Inngest({ 
  id: "my-app",
  eventKey: process.env.INNGEST_EVENT_KEY 
});