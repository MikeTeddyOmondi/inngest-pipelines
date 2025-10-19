<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import { Badge } from '$lib/components/ui/badge';
  import { Alert, AlertDescription } from '$lib/components/ui/alert';
  import { CheckCircle2, XCircle, Loader2 } from 'lucide-svelte';
  import type { TriggerResponse } from '$lib/api/inngest';

  interface Props {
    buttonText: string;
    buttonVariant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link';
    onTrigger: () => Promise<TriggerResponse>;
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
      <Loader2 class="mr-2 size-4 animate-spin" />
      Processing...
    {:else}
      {buttonText}
    {/if}
  </Button>

  {#if result}
    <Alert variant={result.type === 'success' ? 'default' : 'destructive'}>
      <div class="flex items-start gap-2">
        {#if result.type === 'success'}
          <CheckCircle2 class="size-4 mt-0.5 text-green-600" />
        {:else}
          <XCircle class="size-4 mt-0.5" />
        {/if}
        <AlertDescription class="flex-1">
          {result.message}
        </AlertDescription>
      </div>
    </Alert>
  {/if}
</div>