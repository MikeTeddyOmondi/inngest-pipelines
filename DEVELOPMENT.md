# Development Guide

This guide provides detailed instructions for developers working with the Inngest Pipeline Dashboard.

## 🏗 Development Setup

### Prerequisites Verification

```bash
# Check Node.js version (must be 22+)
node --version

# Check npm version
npm --version

# Verify git is installed
git --version
```

### Initial Setup

1. **Clone and Install:**
```bash
git clone <repository-url>
cd inngest-pipelines

# Install API dependencies
cd api && npm install

# Install Web dependencies
cd ../web && npm install

# Go back to root
cd ..
```

2. **Environment Configuration:**
```bash
# Copy environment templates
cp api/.env.example api/.env
cp web/.env.example web/.env

# Edit the files with your values
```

## 🚦 Development Workflow

### Starting Development Servers

Use these commands in separate terminal windows:

```bash
# Terminal 1: Start Inngest dev server
npx inngest-cli@latest dev

# Terminal 2: Start API server
cd api && npm run dev

# Terminal 3: Start web app
cd web && npm run dev
```

### Development URLs

- **Web App**: http://localhost:5173
- **API Server**: http://localhost:3000
- **API Health**: http://localhost:3000/health
- **Inngest Functions**: http://localhost:3000/api/inngest
- **Inngest Dashboard**: http://localhost:8288

## 🧪 Testing Workflows

### Manual Testing

1. **Test API Health:**
```bash
curl http://localhost:3000/health
```

2. **Test User Registration:**
```bash
curl -X POST http://localhost:3000/api/trigger/user/register \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user-123",
    "email": "test@example.com",
    "name": "Test User"
  }'
```

3. **Test Data Processing:**
```bash
curl -X POST http://localhost:3000/api/trigger/data/process \
  -H "Content-Type: application/json" \
  -d '{
    "recordId": "record-123",
    "type": "analytics",
    "payload": {"metric": "test", "value": 100}
  }'
```

4. **Test Report Generation:**
```bash
curl -X POST http://localhost:3000/api/trigger/report/generate \
  -H "Content-Type: application/json" \
  -d '{
    "reportId": "report-123",
    "userId": "user-123",
    "reportType": "monthly",
    "dateRange": {
      "start": "2024-01-01T00:00:00Z",
      "end": "2024-01-31T23:59:59Z"
    }
  }'
```

### Using the Web Interface

1. Open http://localhost:5173
2. Click workflow buttons to trigger jobs
3. Monitor progress in http://localhost:8288
4. Check browser console for client-side logs
5. Check terminal for server-side logs

## 🔧 Development Scripts

### API Scripts

```bash
cd api

# Development with hot reload
npm run dev

# Build TypeScript
npm run build

# Start production build
npm start

# Type checking
npx tsc --noEmit
```

### Web Scripts

```bash
cd web

# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type checking
npm run check

# Type checking with watch
npm run check:watch
```

## 📁 Project Architecture

### API Structure
```
api/src/
├── inngest/
│   ├── client.ts           # Inngest client configuration
│   ├── events.ts           # TypeScript event definitions
│   └── functions/          # Workflow implementations
│       ├── process-user-data.ts
│       ├── send-email.ts
│       ├── generate-report.ts
│       └── index.ts        # Function exports
├── routes/
│   └── trigger.ts          # HTTP endpoints
└── server.ts               # Express server setup
```

### Web Structure
```
web/src/
├── lib/
│   ├── api/
│   │   └── inngest.ts      # API client
│   ├── components/
│   │   ├── ui/             # shadcn-svelte components
│   │   ├── workflow-card.svelte
│   │   └── trigger-section.svelte
│   └── utils.ts            # Utility functions
├── routes/
│   ├── +layout.svelte      # Root layout
│   └── +page.svelte        # Main dashboard
└── app.css                 # Global styles
```

## 🔄 Adding New Workflows

### 1. Define Event Type

Add to `api/src/inngest/events.ts`:
```typescript
export type Events = {
  // ... existing events
  "new-workflow/trigger": {
    data: {
      id: string;
      payload: SomeType;
    };
  };
};
```

### 2. Create Workflow Function

Create `api/src/inngest/functions/new-workflow.ts`:
```typescript
import { inngest } from "../client";

export const newWorkflow = inngest.createFunction(
  { id: "new-workflow", name: "New Workflow" },
  { event: "new-workflow/trigger" },
  async ({ event, step }) => {
    // Step 1: Do something
    const result = await step.run("step-1", async () => {
      // Your logic here
      return { success: true };
    });

    // Step 2: Do something else
    await step.run("step-2", async () => {
      // More logic
    });

    return result;
  }
);
```

### 3. Export Function

Add to `api/src/inngest/functions/index.ts`:
```typescript
import { newWorkflow } from "./new-workflow";

export const functions = [
  // ... existing functions
  newWorkflow,
];
```

### 4. Add API Route

Add to `api/src/routes/trigger.ts`:
```typescript
router.post("/new-workflow", async (req, res) => {
  try {
    const { id, payload } = req.body;

    const result = await inngest.send({
      name: "new-workflow/trigger",
      data: { id, payload },
    });

    res.json({ 
      success: true,
      eventId: result.ids[0]
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to trigger workflow" });
  }
});
```

### 5. Update Web Client

Add to `web/src/lib/api/inngest.ts`:
```typescript
export interface NewWorkflowData {
  id: string;
  payload: SomeType;
}

export const inngestAPI = {
  // ... existing methods
  
  async triggerNewWorkflow(data: NewWorkflowData): Promise<TriggerResponse> {
    const response = await fetch(`${API_URL}/api/trigger/new-workflow`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to trigger workflow');
    }

    return response.json();
  },
};
```

### 6. Add UI Component

Update `web/src/routes/+page.svelte` to include the new workflow.

## 🎨 Styling Guidelines

### Using shadcn-svelte Components

```bash
# Add new components
npx shadcn-svelte@latest add dialog
npx shadcn-svelte@latest add input
npx shadcn-svelte@latest add label
```

### Custom Styling

- Use Tailwind utility classes
- Follow the existing color scheme (CSS variables)
- Maintain consistent spacing and typography
- Test both light and dark modes

### CSS Variable Usage

```css
/* Use semantic color variables */
.custom-element {
  background-color: hsl(var(--background));
  color: hsl(var(--foreground));
  border: 1px solid hsl(var(--border));
}
```

## 🐛 Debugging

### API Debugging

1. **Check server logs** in the terminal
2. **Use debugging tools**:
```typescript
// Add debug logging
console.log('Debug info:', { event: event.data });
```

3. **Test endpoints directly**:
```bash
# Test health endpoint
curl http://localhost:3000/health

# Test Inngest endpoint
curl http://localhost:3000/api/inngest
```

### Web Debugging

1. **Browser DevTools**:
   - Console for JavaScript errors
   - Network tab for API requests
   - Application tab for environment variables

2. **SvelteKit debugging**:
```typescript
// Add reactive debugging
$: console.log('State changed:', someVariable);
```

### Inngest Debugging

1. **Use Inngest Dashboard** (http://localhost:8288):
   - View function executions
   - Check step-by-step progress
   - Inspect event payloads
   - Review error messages

2. **Add step logging**:
```typescript
await step.run("debug-step", async () => {
  console.log("Debug information:", someData);
  return someData;
});
```

## 📊 Performance Considerations

### API Performance
- Use appropriate HTTP status codes
- Implement proper error handling
- Consider rate limiting for production
- Add request logging

### Web Performance
- Lazy load components when needed
- Optimize bundle size
- Use SvelteKit's built-in optimizations
- Implement proper loading states

### Inngest Performance
- Keep step functions focused and small
- Use appropriate timeouts
- Implement proper retry logic
- Monitor function execution times

## 🔐 Security Considerations

### API Security
- Validate all inputs
- Use environment variables for secrets
- Implement proper CORS settings
- Add authentication for production

### Web Security
- Sanitize user inputs
- Use HTTPS in production
- Implement CSP headers
- Validate API responses

## 📝 Code Style

### TypeScript Guidelines
- Use strict type checking
- Define interfaces for all data structures
- Use meaningful variable names
- Add JSDoc comments for functions

### Svelte Guidelines
- Use Svelte 5 runes ($state, $derived, etc.)
- Keep components focused and reusable
- Use proper TypeScript in script tags
- Follow reactive programming patterns

## 🚀 Deployment Preparation

### Pre-deployment Checklist

1. **Environment Variables**:
   - [ ] Production API URL configured
   - [ ] Inngest keys set up
   - [ ] CORS origins updated

2. **Build Testing**:
   - [ ] API builds successfully
   - [ ] Web app builds successfully
   - [ ] All TypeScript errors resolved

3. **Functionality Testing**:
   - [ ] All workflows trigger correctly
   - [ ] Error handling works properly
   - [ ] UI responds appropriately

### Production Environment Variables

**API Production (.env.production):**
```env
PORT=3000
WEB_URL=https://your-web-app.com
INNGEST_EVENT_KEY=your_production_event_key
INNGEST_SIGNING_KEY=your_production_signing_key
NODE_ENV=production
```

**Web Production (.env.production):**
```env
VITE_API_URL=https://your-api.com
```

---

**Happy Developing! 🎉**