import { processUserData } from "./process-user-data";
import { sendEmail } from "./send-email";
import { generateReport } from "./generate-report";
import { processData } from "./process-data";

export const functions = [
  processUserData,
  sendEmail,
  generateReport,
  processData,
];
