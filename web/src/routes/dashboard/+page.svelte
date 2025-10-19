<script lang="ts">
  import { page } from '$app/state';
  import { inngestAPI } from '$lib/api/inngest';
  // Temporarily disabled remote functions until SvelteKit version supports them
  // import { 
  //   triggerUserRegistration, 
  //   triggerDataProcessing, 
  //   triggerReportGeneration,
  //   getWorkflowStatus
  // } from '$lib/workflows.remote';
  import WorkflowCard from '$lib/components/workflow-card.svelte';
  import TriggerSection from '$lib/components/trigger-section.svelte';
  import WorkflowStats from '$lib/components/workflow-stats.svelte';
  // import AsyncDemo from '$lib/components/async-demo.svelte';
  import { Badge } from '$lib/components/ui/badge';
  import { Separator } from '$lib/components/ui/separator';
  import { UserPlus, Database, FileText, ExternalLink, Activity } from 'lucide-svelte';
  
  // Get data from page using Svelte 5 runes
  const user = $derived(page.data.user);
  const workflowStats = $derived(page.data.workflowStats);

  // Legacy API method (keeping for compatibility)
  async function handleUserRegistrationLegacy() {
    const response = await inngestAPI.triggerUserRegistration({
      userId: `user_${Date.now()}`,
      email: 'user@example.com',
      name: 'John Doe',
    });
    console.log('Legacy API - User registration triggered:', response);
  }

  // Using existing API method (temporarily until remote functions are available)
  async function handleUserRegistration() {
    try {
      const response = await inngestAPI.triggerUserRegistration({
        userId: `user_${Date.now()}`,
        email: 'user@example.com',
        name: 'John Doe',
      });
      console.log('API - User registration triggered:', response);
      return response;
    } catch (error) {
      console.error('API error:', error);
      throw error;
    }
  }

  async function handleDataProcessing() {
    try {
      const response = await inngestAPI.triggerDataProcessing({
        recordId: `record_${Date.now()}`,
        type: 'analytics',
        payload: {
          metric: 'pageviews',
          value: 1000,
          timestamp: new Date().toISOString(),
        },
      });
      console.log('API - Data processing triggered:', response);
      return response;
    } catch (error) {
      console.error('API error:', error);
      throw error;
    }
  }

  async function handleReportGeneration() {
    try {
      const response = await inngestAPI.triggerReportGeneration({
        reportId: `report_${Date.now()}`,
        userId: `user_${Date.now()}`,
        reportType: 'monthly-analytics',
        dateRange: {
          start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          end: new Date().toISOString(),
        },
      });
      console.log('API - Report generation triggered:', response);
      return response;
    } catch (error) {
      console.error('API error:', error);
      throw error;
    }
  }
</script>

<svelte:head>
  <title>Dashboard - Inngest Pipeline Dashboard</title>
</svelte:head>

<div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
  <div class="container mx-auto px-4 py-8 max-w-7xl">
    <!-- Header -->
    <header class="mb-12">
      <!-- Title Section -->
      <div class="text-center">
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
      </div>
    </header>

    <Separator class="mb-8" />

    <!-- Workflow Statistics (Streamed Data) -->
    <div class="mb-8">
      <WorkflowStats statsPromise={workflowStats} />
    </div>

    <!-- Workflows Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
      <!-- User Registration Workflow -->
      <WorkflowCard
        title="User Registration"
        description="Multi-step workflow for user onboarding with email notifications"
        icon={UserPlus}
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
        icon={Database}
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
        icon={FileText}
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
          <ExternalLink class="size-6 text-blue-600 dark:text-blue-400" />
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
              <ExternalLink class="size-4" />
            </a>
            <a
              href="http://localhost:3000/api/inngest"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              View API Functions
              <ExternalLink class="size-4" />
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- SvelteKit Async Features Demo (temporarily disabled) -->
    <!-- <div class="mt-12">
      <AsyncDemo />
    </div> -->

    <!-- Footer -->
    <footer class="mt-12 text-center text-sm text-muted-foreground">
      <p>Built with SvelteKit, shadcn-svelte, Inngest, and modern async patterns</p>
    </footer>
  </div>
</div>
