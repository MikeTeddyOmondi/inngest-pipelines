<script lang="ts">
  import { enhance } from '$app/forms';
  import { inngestAPI } from '$lib/api/inngest';
  // import { triggerUserRegistration, getWorkflowStatus } from '$lib/workflows.remote';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import { Badge } from '$lib/components/ui/badge';
  import { Alert, AlertDescription } from '$lib/components/ui/alert';
  import { Separator } from '$lib/components/ui/separator';
  import { 
    Zap, 
    Database, 
    Workflow, 
    Server, 
    Code2, 
    Activity,
    CheckCircle,
    XCircle,
    Loader2
  } from 'lucide-svelte';

  let remoteResult = $state(null);
  let formActionResult = $state(null);
  let loading = $state(false);

  // Demonstrate remote function call
  async function callRemoteFunction() {
    loading = true;
    try {
      const result = await inngestAPI.triggerUserRegistration({
        userId: `demo_${Date.now()}`,
        email: 'demo@example.com',
        name: 'Demo User'
      });
      remoteResult = {
        success: true,
        workflowId: result.ids?.[0] || 'unknown',
        message: 'Workflow triggered successfully via API'
      };
    } catch (error) {
      remoteResult = { error: error.message };
    } finally {
      loading = false;
    }
  }

  // Form action enhancement
  const enhanceFormAction = enhance(({ formData, cancel }) => {
    // This runs before the form is submitted
    formActionResult = { loading: true };
    
    return async ({ result, update }) => {
      // This runs after the form action completes
      if (result.type === 'success') {
        formActionResult = result.data;
      } else if (result.type === 'failure') {
        formActionResult = { error: result.data };
      }
      
      // Call the default update
      await update();
    };
  });
</script>

<div class="space-y-6">
  <div class="text-center">
    <h2 class="text-3xl font-bold mb-2">SvelteKit Async Features Demo</h2>
    <p class="text-muted-foreground">
      Showcasing remote functions, streaming data, and enhanced form actions
    </p>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    
    <!-- Remote Functions Demo -->
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Code2 class="size-5" />
          Remote Functions
        </CardTitle>
        <CardDescription>
          Client-side calls to server functions with validation
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-4">
        <div class="flex items-center justify-between p-3 bg-muted rounded-md">
          <div>
            <p class="font-medium">triggerUserRegistration()</p>
            <p class="text-sm text-muted-foreground">
              Type-safe server function with valibot validation
            </p>
          </div>
          <Button 
            onclick={callRemoteFunction}
            disabled={loading}
            size="sm"
          >
            {#if loading}
              <Loader2 class="size-4 animate-spin mr-2" />
            {/if}
            Call Remote
          </Button>
        </div>

        {#if remoteResult}
          <Alert variant={remoteResult.error ? "destructive" : "default"}>
            {#if remoteResult.error}
              <XCircle class="size-4" />
            {:else}
              <CheckCircle class="size-4" />
            {/if}
            <AlertDescription>
              {#if remoteResult.error}
                Error: {remoteResult.error}
              {:else}
                Success! Workflow ID: {remoteResult.workflowId}
                <br />
                <small>{remoteResult.message}</small>
              {/if}
            </AlertDescription>
          </Alert>
        {/if}

        <div class="text-xs text-muted-foreground space-y-1">
          <p>✅ Automatic validation with valibot schemas</p>
          <p>✅ Type-safe client-server communication</p>
          <p>✅ Built-in error handling</p>
        </div>
      </CardContent>
    </Card>

    <!-- Form Actions Demo -->
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Server class="size-5" />
          Enhanced Form Actions
        </CardTitle>
        <CardDescription>
          Progressive enhancement with server-side validation
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form 
          method="POST" 
          action="?/triggerUserRegistration"
          use:enhanceFormAction
          class="space-y-4"
        >
          <div>
            <Label for="userId">User ID</Label>
            <Input 
              id="userId" 
              name="userId" 
              value="form_demo_{Date.now()}"
              required 
            />
          </div>
          
          <div>
            <Label for="email">Email</Label>
            <Input 
              id="email" 
              name="email" 
              type="email"
              value="form@example.com"
              required 
            />
          </div>
          
          <div>
            <Label for="name">Name</Label>
            <Input 
              id="name" 
              name="name"
              value="Form Demo User"
              required 
            />
          </div>

          <Button type="submit" class="w-full">
            <Workflow class="size-4 mr-2" />
            Trigger via Form Action
          </Button>
        </form>

        {#if formActionResult}
          <Alert 
            variant={formActionResult.error ? "destructive" : "default"}
            class="mt-4"
          >
            {#if formActionResult.error}
              <XCircle class="size-4" />
              <AlertDescription>
                Form Error: {JSON.stringify(formActionResult.error)}
              </AlertDescription>
            {:else if formActionResult.loading}
              <Loader2 class="size-4 animate-spin" />
              <AlertDescription>Submitting form...</AlertDescription>
            {:else}
              <CheckCircle class="size-4" />
              <AlertDescription>
                Form Success! {formActionResult.message}
              </AlertDescription>
            {/if}
          </Alert>
        {/if}

        <div class="text-xs text-muted-foreground space-y-1 mt-4">
          <p>✅ Works without JavaScript</p>
          <p>✅ Progressive enhancement</p>
          <p>✅ Server-side validation with valibot</p>
        </div>
      </CardContent>
    </Card>

    <!-- Batch Operations Demo -->
    <Card class="lg:col-span-2">
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Database class="size-5" />
          Batch Operations
        </CardTitle>
        <CardDescription>
          Trigger multiple workflows simultaneously
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form method="POST" action="?/batchTrigger" class="space-y-4">
          <div>
            <Label class="text-base font-medium">Select Workflows to Trigger</Label>
            <div class="grid grid-cols-3 gap-4 mt-2">
              <label class="flex items-center space-x-2">
                <input 
                  type="checkbox" 
                  name="workflowType" 
                  value="userRegistration"
                  class="rounded"
                />
                <span class="text-sm">User Registration</span>
              </label>
              
              <label class="flex items-center space-x-2">
                <input 
                  type="checkbox" 
                  name="workflowType" 
                  value="dataProcessing"
                  class="rounded"
                />
                <span class="text-sm">Data Processing</span>
              </label>
              
              <label class="flex items-center space-x-2">
                <input 
                  type="checkbox" 
                  name="workflowType" 
                  value="reportGeneration"
                  class="rounded"
                />
                <span class="text-sm">Report Generation</span>
              </label>
            </div>
          </div>

          <Button type="submit" class="w-full">
            <Activity class="size-4 mr-2" />
            Trigger Selected Workflows
          </Button>
        </form>

        <div class="text-xs text-muted-foreground space-y-1 mt-4">
          <p>✅ Multiple workflow execution</p>
          <p>✅ Error handling per workflow</p>
          <p>✅ Batch result aggregation</p>
        </div>
      </CardContent>
    </Card>

  </div>
</div>