# Inngest Pipeline with Express & Svelte 5 + shadcn-svelte

## Project Overview

This guide walks you through creating a complete Inngest pipeline setup with:
- **API**: Express.js server hosting Inngest functions
- **Web**: Svelte 5 + SvelteKit frontend with shadcn-svelte UI components
- Background job processing with type safety
- Beautiful, modern UI with shadcn-svelte

---

## Table of Contents

1. [Project Structure](#project-structure)
2. [Prerequisites](#prerequisites)
3. [API Setup (Express + Inngest)](#api-setup)
4. [Web Setup (SvelteKit + shadcn-svelte)](#web-setup)
5. [Environment Configuration](#environment-configuration)
6. [Development Workflow](#development-workflow)
7. [Production Deployment](#production-deployment)
8. [Troubleshooting](#troubleshooting)

---

## Project Structure

```
inngest-pipelines/
├── api/
│   ├── src/
│   │   ├── inngest/
│   │   │   ├── client.ts
│   │   │   ├── functions/
│   │   │   │   ├── process-user-data.ts
│   │   │   │   ├── send-email.ts
│   │   │   │   └── index.ts
│   │   │   └── events.ts
│   │   ├── routes/
│   │   │   └── trigger.ts
│   │   └── server.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
├── web/
│   ├── src/
│   │   ├── lib/
│   │   │   ├── api/
│   │   │   │   └── inngest.ts
│   │   │   ├── components/
│   │   │   │   ├── ui/           # shadcn-svelte components
│   │   │   │   ├── workflow-card.svelte
│   │   │   │   └── trigger-section.svelte
│   │   │   └── utils.ts
│   │   ├── routes/
│   │   │   └── +page.svelte
│   │   └── app.css
│   ├── package.json
│   ├── svelte.config.js
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── components.json
│   └── .env
└── README.md
```

---

## Prerequisites

- **Node.js** 18+ installed
- **npm** or **pnpm** package manager
- **Inngest account** (free at [inngest.com](https://inngest.com))
- Basic understanding of TypeScript, Express, SvelteKit, and Tailwind CSS

---

## API Setup

### 1. Initialize API Project

```bash
mkdir project-root && cd project-root
mkdir api && cd api
npm init -y
```

### 2. Install Dependencies

```bash
npm install express inngest dotenv cors
npm install -D typescript @types/express @types/node @types/cors ts-node nodemon
```

### 3. Configure TypeScript

**`api/tsconfig.json`**:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

### 4. Create Inngest Client

**`api/src/inngest/client.ts`**:
```typescript
import { Inngest } from "inngest";

// Create an Inngest client with your event key
export const inngest = new Inngest({ 
  id: "my-app",
  eventKey: process.env.INNGEST_EVENT_KEY 
});
```

### 5. Define Event Types

**`api/src/inngest/events.ts`**:
```typescript
export type Events = {
  "user/registered": {
    data: {
      userId: string;
      email: string;
      name: string;
    };
  };
  "email/send": {
    data: {
      to: string;
      subject: string;
      body: string;
    };
  };
  "data/process": {
    data: {
      recordId: string;
      type: string;
      payload: Record<string, any>;
    };
  };
  "report/generate": {
    data: {
      reportId: string;
      userId: string;
      reportType: string;
      dateRange: {
        start: string;
        end: string;
      };
    };
  };
};
```

### 6. Create Inngest Functions

**`api/src/inngest/functions/process-user-data.ts`**:
```typescript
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
```

**`api/src/inngest/functions/send-email.ts`**:
```typescript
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
```

**`api/src/inngest/functions/generate-report.ts`**:
```typescript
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
```

**`api/src/inngest/functions/index.ts`**:
```typescript
import { processUserData } from "./process-user-data";
import { sendEmail } from "./send-email";
import { generateReport } from "./generate-report";

export const functions = [
  processUserData,
  sendEmail,
  generateReport,
];
```

### 7. Create Express Routes

**`api/src/routes/trigger.ts`**:
```typescript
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
```

### 8. Create Express Server

**`api/src/server.ts`**:
```typescript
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
```

### 9. Update Package.json Scripts

**`api/package.json`**:
```json
{
  "name": "api",
  "version": "1.0.0",
  "scripts": {
    "dev": "nodemon --exec ts-node src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  }
}
```

### 10. Environment Variables

**`api/.env`**:
```env
PORT=3000
WEB_URL=http://localhost:5173
INNGEST_EVENT_KEY=your_inngest_event_key_here
INNGEST_SIGNING_KEY=your_inngest_signing_key_here
NODE_ENV=development
```

---

## Web Setup

### 1. Initialize SvelteKit Project

```bash
cd ..
npm create svelte@latest web
cd web
```

Choose:
- **SvelteKit demo app** (or skeleton project)
- **TypeScript syntax**: Yes
- **Add ESLint**: Yes (recommended)
- **Add Prettier**: Yes (recommended)
- **Add Playwright**: Optional
- **Add Vitest**: Optional

Install dependencies:
```bash
npm install
```

### 2. Install Tailwind CSS

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### 3. Configure Tailwind CSS

**`web/tailwind.config.js`**:
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,js,svelte,ts}'],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))'
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))'
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))'
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))'
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))'
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))'
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))'
        }
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)'
      }
    }
  },
  plugins: []
};
```

### 4. Create App CSS with Theme Variables

**`web/src/app.css`**:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 212.7 26.8% 83.9%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

### 5. Import App CSS in Layout

**`web/src/routes/+layout.svelte`**:
```svelte
<script lang="ts">
  import '../app.css';
</script>

<slot />
```

### 6. Install shadcn-svelte

```bash
npx shadcn-svelte@latest init
```

When prompted, choose:
- **TypeScript**: Yes
- **Style**: Default
- **Base color**: Slate
- **CSS variables**: Yes

This creates a `components.json` file.

### 7. Install shadcn-svelte Components

```bash
npx shadcn-svelte@latest add button
npx shadcn-svelte@latest add card
npx shadcn-svelte@latest add badge
npx shadcn-svelte@latest add alert
npx shadcn-svelte@latest add separator
npx shadcn-svelte@latest add toast
```

### 8. Install Additional Dependencies

```bash
npm install inngest
npm install lucide-svelte
```

### 9. Create Utils File

**`web/src/lib/utils.ts`**:
```typescript
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

### 10. Create API Client

**`web/src/lib/api/inngest.ts`**:
```typescript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface TriggerResponse {
  success: boolean;
  message?: string;
  eventId?: string;
  error?: string;
}

export interface UserRegistrationData {
  userId: string;
  email: string;
  name: string;
}

export interface DataProcessingData {
  recordId: string;
  type: string;
  payload: Record<string, any>;
}

export interface ReportGenerationData {
  reportId: string;
  userId: string;
  reportType: string;
  dateRange?: {
    start: string;
    end: string;
  };
}

export const inngestAPI = {
  async triggerUserRegistration(userData: UserRegistrationData): Promise<TriggerResponse> {
    const response = await fetch(`${API_URL}/api/trigger/user/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to trigger workflow');
    }

    return response.json();
  },

  async triggerDataProcessing(data: DataProcessingData): Promise<TriggerResponse> {
    const response = await fetch(`${API_URL}/api/trigger/data/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to process data');
    }

    return response.json();
  },

  async triggerReportGeneration(data: ReportGenerationData): Promise<TriggerResponse> {
    const response = await fetch(`${API_URL}/api/trigger/report/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to generate report');
    }

    return response.json();
  },
};
```

### 11. Create Workflow Card Component

**`web/src/lib/components/workflow-card.svelte`**:
```svelte
<script lang="ts">
  import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '$lib/components/ui/card';
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    description: string;
    icon: Snippet;
    children: Snippet;
  }

  let { title, description, icon, children }: Props = $props();
</script>

<Card class="hover:shadow-lg transition-shadow">
  <CardHeader>
    <div class="flex items-center gap-3">
      <div class="p-2 rounded-lg bg-primary/10 text-primary">
        {@render icon()}
      </div>
      <div class="flex-1">
        <CardTitle>{title}</CardTitle>
        <CardDescription class="mt-1">{description}</CardDescription>
      </div>
    </div>
  </CardHeader>
  <CardContent>
    {@render children()}
  </CardContent>
</Card>
```

### 12. Create Trigger Section Component

**`web/src/lib/components/trigger-section.svelte`**:
```svelte
<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import { Badge } from '$lib/components/ui/badge';
  import { Alert, AlertDescription } from '$lib/components/ui/alert';
  import { CheckCircle2, XCircle, Loader2 } from 'lucide-svelte';

  interface Props {
    buttonText: string;
    buttonVariant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link';
    onTrigger: () => Promise<void>;
  }

  let { buttonText, buttonVariant = 'default', onTrigger }: Props = $props();

  let loading = $state(false);
  let result = $state<{ type: 'success' | 'error'; message: string; eventId?: string } | null>(null);

  async function handleTrigger() {
    loading = true;
    result = null;

    try {
      await onTrigger();
      result = {
        type: 'success',
        message: 'Workflow triggered successfully!',
      };
    } catch (err) {
      result = {
        type: 'error',
        message: err instanceof Error ? err.message : 'An error occurred',
      };
    } finally {
      loading = false;
    }
  }
</script>

<div class="space-y-4">
  <Button
    onclick={handleTrigger}
    disabled={loading}
    variant={buttonVariant}
    class="w-full"
  >
    {#if loading}
      <Loader2 class="mr-2 h-4 w-4 animate-spin" />
      Processing...
    {:else}
      {buttonText}
    {/if}
  </Button>

  {#if result}
    <Alert variant={result.type === 'success' ? 'default' : 'destructive'}>
      <div class="flex items-start gap-2">
        {#if result.type === 'success'}
          <CheckCircle2 class="h-4 w-4 mt-0.5 text-green-600" />
        {:else}
          <XCircle class="h-4 w-4 mt-0.5" />
        {/if}
        <AlertDescription class="flex-1">
          {result.message}
        </AlertDescription>
      </div>
    </Alert>
  {/if}
</div>
```

### 13. Create Main Page

**`web/src/routes/+page.svelte`**:
```svelte
<script lang="ts">
  import { inngestAPI } from '$lib/api/inngest';
  import WorkflowCard from '$lib/components/workflow-card.svelte';
  import TriggerSection from '$lib/components/trigger-section.svelte';
  import { Badge } from '$lib/components/ui/badge';
  import { Separator } from '$lib/components/ui/separator';
  import { UserPlus, Database, FileText, ExternalLink } from 'lucide-svelte';

  async function handleUserRegistration() {
    const response = await inngestAPI.triggerUserRegistration({
      userId: `user_${Date.now()}`,
      email: 'user@example.com',
      name: 'John Doe',
    });
    console.log('User registration triggered:', response);
  }

  async function handleDataProcessing() {
    const response = await inngestAPI.triggerDataProcessing({
      recordId: `record_${Date.now()}`,
      type: 'analytics',
      payload: {
        metric: 'pageviews',
        value: 1000,
        timestamp: new Date().toISOString(),
      },
    });
    console.log('Data processing triggered:', response);
  }

  async function handleReportGeneration() {
    const response = await inngestAPI.triggerReportGeneration({
      reportId: `report_${Date.now()}`,
      userId: `user_${Date.now()}`,
      reportType: 'monthly-analytics',
      dateRange: {
        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        end: new Date().toISOString(),
      },
    });
    console.log('Report generation triggered:', response);
  }
</script>

<svelte:head>
  <title>Inngest Pipeline Dashboard</title>
</svelte:head>

<div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
  <div class="container mx-auto px-4 py-8 max-w-7xl">
    <!-- Header -->
    <header class="mb-12 text-center">
      <div class="inline-flex items-center gap-2 mb-4">
        <Badge variant="secondary" class="text-sm px-3 py-1">
          Powered by Inngest
        </Badge>
      </div>
      <h1 class="text-5xl font-bold tracking-tight mb-4 bg-gradient-to-r from-slate-900 to-slate-700 dark:from-slate-100 dark:to-slate-300 bg-clip-text text-transparent">
        Background Job Pipeline
      </h1>
      <p class="text-xl text-muted-foreground max-w-2xl mx-auto">
        Trigger and monitor serverless workflows with type-safe event-driven architecture
      </p>
    </header>

    <Separator class="mb-8" />

    <!-- Workflows Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
      <!-- User Registration Workflow -->
      <WorkflowCard
        title="User Registration"
        description="Multi-step workflow for user onboarding with email notifications"
        icon={() => (
          <UserPlus class="h-5 w-5" />
        )}
      >
        {#snippet children()}
          <div class="space-y-4">
            <div class="text-sm text-muted-foreground space-y-2">
              <div class="flex items-start gap-2">
                <span class="font-medium">Steps:</span>
              </div>
              <ul class="list-disc list-inside space-y-1 ml-2">
                <li>Validate user data</li>
                <li>Send welcome email</li>
                <li>Create user profile</li>
              </ul>
            </div>
            <TriggerSection
              buttonText="Register New User"
              onTrigger={handleUserRegistration}
            />
          </div>
        {/snippet}
      </WorkflowCard>

      <!-- Data Processing Workflow -->
      <WorkflowCard
        title="Data Processing"
        description="Process and analyze data records in the background"
        icon={() => (
          <Database class="h-5 w-5" />
        )}
      >
        {#snippet children()}
          <div class="space-y-4">
            <div class="text-sm text-muted-foreground space-y-2">
              <div class="flex items-start gap-2">
                <span class="font-medium">Features:</span>
              </div>
              <ul class="list-disc list-inside space-y-1 ml-2">
                <li>Batch data processing</li>
                <li>Analytics computation</li>
                <li>Automatic retries</li>
              </ul>
            </div>
            <TriggerSection
              buttonText="Process Data"
              buttonVariant="secondary"
              onTrigger={handleDataProcessing}
            />
          </div>
        {/snippet}
      </WorkflowCard>

      <!-- Report Generation Workflow -->
      <WorkflowCard
        title="Report Generation"
        description="Generate comprehensive reports with charts and insights"
        icon={() => (
          <FileText class="h-5 w-5" />
        )}
      >
        {#snippet children()}
          <div class="space-y-4">
            <div class="text-sm text-muted-foreground space-y-2">
              <div class="flex items-start gap-2">
                <span class="font-medium">Process:</span>
              </div>
              <ul class="list-disc list-inside space-y-1 ml-2">
                <li>Fetch data from sources</li>
                <li>Generate visualizations</li>
                <li>Create PDF report</li>
                <li>Send email notification</li>
              </ul>
            </div>
            <TriggerSection
              buttonText="Generate Report"
              buttonVariant="outline"
              onTrigger={handleReportGeneration}
            />
          </div>
        {/snippet}
      </WorkflowCard>
    </div>

    <!-- Info Section -->
    <div class="bg-card rounded-lg border p-6 shadow-sm">
      <div class="flex items-start gap-4">
        <div class="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20">
          <ExternalLink class="h-6 w-6 text-blue-600 dark:text-blue-400" />
        </div>
        <div class="flex-1">
          <h3 class="text-lg font-semibold mb-2">Monitor Your Workflows</h3>
          <p class="text-muted-foreground mb-4">
            View real-time execution logs, step-by-step progress, and debug information in the Inngest dashboard.
          </p>
          <div class="flex flex-wrap gap-3">
            <a
              href="http://localhost:8288"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              Open Inngest Dev Server
              <ExternalLink class="h-4 w-4" />
            </a>
            <a
              href="http://localhost:3000/api/inngest"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              View API Functions
              <ExternalLink class="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <footer class="mt-12 text-center text-sm text-muted-foreground">
      <p>Built with SvelteKit, shadcn-svelte, and Inngest</p>
    </footer>
  </div>
</div>

<style>
  :global(body) {
    @apply antialiased;
  }
</style>
```

### 14. Environment Variables

**`web/.env`**:
```env
VITE_API_URL=http://localhost:3000
```

### 15. Update Package.json Scripts

**`web/package.json`** should include:
```json
{
  "name": "web",
  "version": "0.0.1",
  "scripts": {
    "dev": "vite dev",
    "build": "vite build",
    "preview": "vite preview",
    "check": "svelte-kit sync && svelte-check --tsconfig ./tsconfig.json",
    "check:watch": "svelte-kit sync && svelte-check --tsconfig ./tsconfig.json --watch"
  }
}
```

---

## Development Workflow

### 1. Start Inngest Dev Server

Install Inngest CLI as Dev Dependency (if not already installed):
```bash
npm install -D inngest-cli
```

Start the Inngest dev server:
```bash
npx inngest-cli@latest dev
```

This starts the Inngest UI at `http://localhost:8288`

### 2. Start API Server

In a new terminal:
```bash
cd api
npm run dev
```

The API runs at `http://localhost:3000`

Verify it's working:
- Health check: `http://localhost:3000/health`
- Inngest endpoint: `http://localhost:3000/api/inngest`

### 3. Start Web App

In another terminal:
```bash
cd web
npm run dev
```

Web app runs at `http://localhost:5173`

### 4. Testing the Setup

1. **Open the web app**: Navigate to `http://localhost:5173`
2. **Trigger workflows**: Click any of the workflow buttons
3. **Monitor execution**:
   - Open Inngest dashboard at `http://localhost:8288`
   - Watch real-time step execution
   - View logs and debugging information
4. **Check API logs**: View console output in your API terminal

---

## Additional shadcn-svelte Components

### Install More Components (Optional)

```bash
# For loading states
npx shadcn-svelte@latest add skeleton

# For dialogs/modals
npx shadcn-svelte@latest add dialog

# For dropdowns
npx shadcn-svelte@latest add dropdown-menu

# For inputs
npx shadcn-svelte@latest add input
npx shadcn-svelte@latest add label

# For tables
npx shadcn-svelte@latest add table

# For tabs
npx shadcn-svelte@latest add tabs

# For progress indicators
npx shadcn-svelte@latest add progress
```

### Example: Enhanced Workflow with Dialog

**`web/src/lib/components/workflow-dialog.svelte`**:
```svelte
<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from '$lib/components/ui/dialog';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import { inngestAPI } from '$lib/api/inngest';

  let open = $state(false);
  let loading = $state(false);
  let name = $state('');
  let email = $state('');

  async function handleSubmit() {
    loading = true;
    try {
      await inngestAPI.triggerUserRegistration({
        userId: `user_${Date.now()}`,
        email,
        name,
      });
      open = false;
      name = '';
      email = '';
    } catch (error) {
      console.error(error);
    } finally {
      loading = false;
    }
  }
</script>

<Dialog bind:open>
  <DialogTrigger asChild let:builder>
    <Button builders={[builder]}>Register User</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Register New User</DialogTitle>
      <DialogDescription>
        Enter user details to trigger the registration workflow
      </DialogDescription>
    </DialogHeader>
    <div class="space-y-4">
      <div class="space-y-2">
        <Label for="name">Name</Label>
        <Input id="name" bind:value={name} placeholder="John Doe" />
      </div>
      <div class="space-y-2">
        <Label for="email">Email</Label>
        <Input id="email" type="email" bind:value={email} placeholder="john@example.com" />
      </div>
      <Button onclick={handleSubmit} disabled={loading || !name || !email} class="w-full">
        {loading ? 'Registering...' : 'Register'}
      </Button>
    </div>
  </DialogContent>
</Dialog>
```

---

## Environment Configuration

### Development (.env.development)

**API:**
```env
PORT=3000
WEB_URL=http://localhost:5173
INNGEST_EVENT_KEY=
INNGEST_SIGNING_KEY=
NODE_ENV=development
```

**Web:**
```env
VITE_API_URL=http://localhost:3000
```

### Production (.env.production)

**API:**
```env
PORT=3000
WEB_URL=https://your-web-app.com
INNGEST_EVENT_KEY=your_production_event_key
INNGEST_SIGNING_KEY=your_production_signing_key
NODE_ENV=production
```

**Web:**
```env
VITE_API_URL=https://your-api.com
```

---

## Production Deployment

### 1. Deploy API

**Build:**
```bash
cd api
npm run build
```

**Deploy to hosting provider** (Vercel, Railway, Render, Fly.io):
- Set environment variables
- Deploy the `dist` folder
- Note the deployed URL

**Update Inngest Cloud:**
1. Go to [cloud.inngest.com](https://cloud.inngest.com)
2. Create/select your app
3. Add sync URL: `https://your-api.com/api/inngest`
4. Get your Event Key and Signing Key
5. Update production environment variables

### 2. Deploy Web App

**Build:**
```bash
cd web
npm run build
```

**Deploy to hosting provider** (Vercel, Netlify, Cloudflare Pages):
- Set `VITE_API_URL` to your production API URL
- Deploy the `.svelte-kit` build output
- Ensure adapter is configured correctly

**For Vercel:**
```bash
npm install -D @sveltejs/adapter-vercel
```

Update `svelte.config.js`:
```js
import adapter from '@sveltejs/adapter-vercel';

export default {
  kit: {
    adapter: adapter()
  }
};
```

**For Netlify:**
```bash
npm install -D @sveltejs/adapter-netlify
```

**For Cloudflare Pages:**
```bash
npm install -D @sveltejs/adapter-cloudflare
```

### 3. Verify Deployment

1. Test API health: `https://your-api.com/health`
2. Check Inngest sync: `https://your-api.com/api/inngest`
3. Trigger workflows from your web app
4. Monitor in Inngest Cloud dashboard

---

## Troubleshooting

### shadcn-svelte Components Not Styling Correctly

**Issue**: Components appear unstyled or broken

**Solutions**:
- Ensure `app.css` is imported in `+layout.svelte`
- Verify Tailwind CSS is configured correctly
- Check that CSS variables are defined in `app.css`
- Run `npm run dev` to restart the dev server
- Clear browser cache

### Inngest Functions Not Appearing

**Issue**: Functions don't show up in dashboard

**Solutions**:
- Ensure `inngest-cli dev` is running
- Check API server console for errors
- Verify functions are exported in `functions/index.ts`
- Visit `http://localhost:3000/api/inngest` to see registered functions
- Restart all services

### CORS Errors

**Issue**: Network requests fail with CORS errors

**Solutions**:
- Check `WEB_URL` in API `.env` matches your web app URL
- Verify CORS configuration in `server.ts`
- Ensure both origin and credentials are set correctly
- Check browser console for specific CORS error messages

### Build Errors

**Issue**: Web app fails to build

**Solutions**:
```bash
# Clear SvelteKit cache
rm -rf .svelte-kit

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Run type checking
npm run check

# Try building again
npm run build
```

### Svelte 5 Runes Not Working

**Issue**: `$state` or other runes not recognized

**Solutions**:
- Ensure you're using Svelte 5+: Check `package.json`
- Update Svelte if needed:
```bash
npm install svelte@latest
```
- Check `svelte.config.js` for correct configuration
- Restart language server in your editor

---

## Additional Resources

- **shadcn-svelte**: [shadcn-svelte.com](https://www.shadcn-svelte.com/)
- **Inngest Documentation**: [inngest.com/docs](https://inngest.com/docs)
- **SvelteKit Documentation**: [kit.svelte.dev](https://kit.svelte.dev)
- **Svelte 5 Documentation**: [svelte.dev/docs/svelte/overview](https://svelte.dev/docs/svelte/overview)
- **Tailwind CSS**: [tailwindcss.com](https://tailwindcss.com)

---

## Next Steps

### 1. Add Authentication
```bash
npx shadcn-svelte@latest add form
npm install @auth/sveltekit
```

### 2. Add Real-time Updates
```bash
npm install socket.io-client
```

### 3. Add Data Visualization
```bash
npx shadcn-svelte@latest add chart
npm install recharts
```

### 4. Add Notifications
```bash
npx shadcn-svelte@latest add sonner
```

### 5. Add Dark Mode Toggle
Create a theme toggle component using shadcn-svelte's dropdown-menu.

---

**Happy Building with shadcn-svelte! 🎨**
