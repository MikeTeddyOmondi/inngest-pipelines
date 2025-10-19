<script lang="ts">
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Badge } from '$lib/components/ui/badge';
  import { Activity, CheckCircle, XCircle, Clock, Zap } from 'lucide-svelte';

  interface WorkflowStatsProps {
    statsPromise: Promise<{
      totalRuns: number;
      successfulRuns: number;
      failedRuns: number;
      averageRunTime: string;
      lastActivity: string;
    }>;
  }

  let { statsPromise }: WorkflowStatsProps = $props();
</script>

<Card>
  <CardHeader>
    <CardTitle class="flex items-center gap-2">
      <Activity class="size-5" />
      Workflow Statistics
    </CardTitle>
    <CardDescription>
      Real-time workflow performance metrics
    </CardDescription>
  </CardHeader>
  
  <CardContent>
    {#await statsPromise}
      <!-- Loading skeleton -->
      <div class="space-y-4 animate-pulse">
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-2">
            <div class="h-4 bg-muted rounded"></div>
            <div class="h-6 bg-muted rounded"></div>
          </div>
          <div class="space-y-2">
            <div class="h-4 bg-muted rounded"></div>
            <div class="h-6 bg-muted rounded"></div>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-2">
            <div class="h-4 bg-muted rounded"></div>
            <div class="h-6 bg-muted rounded"></div>
          </div>
          <div class="space-y-2">
            <div class="h-4 bg-muted rounded"></div>
            <div class="h-6 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    
    {:then stats}
      <!-- Loaded stats -->
      <div class="grid grid-cols-2 gap-4">
        <div class="space-y-2">
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle class="size-4 text-green-600" />
            Successful Runs
          </div>
          <div class="text-2xl font-bold text-green-600">
            {stats.successfulRuns}
          </div>
        </div>
        
        <div class="space-y-2">
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <XCircle class="size-4 text-red-600" />
            Failed Runs
          </div>
          <div class="text-2xl font-bold text-red-600">
            {stats.failedRuns}
          </div>
        </div>
        
        <div class="space-y-2">
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <Zap class="size-4 text-blue-600" />
            Total Runs
          </div>
          <div class="text-2xl font-bold text-blue-600">
            {stats.totalRuns}
          </div>
        </div>
        
        <div class="space-y-2">
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock class="size-4 text-amber-600" />
            Avg. Runtime
          </div>
          <div class="text-2xl font-bold text-amber-600">
            {stats.averageRunTime}
          </div>
        </div>
      </div>
      
      <div class="mt-4 pt-4 border-t">
        <div class="flex items-center justify-between">
          <span class="text-sm text-muted-foreground">Last Activity</span>
          <Badge variant="secondary">
            {new Date(stats.lastActivity).toLocaleString()}
          </Badge>
        </div>
      </div>
    
    {:catch error}
      <!-- Error state -->
      <div class="text-center py-4">
        <XCircle class="size-12 text-red-500 mx-auto mb-2" />
        <p class="text-sm text-muted-foreground">
          Failed to load workflow statistics
        </p>
        <p class="text-xs text-red-600 mt-1">
          {error.message}
        </p>
      </div>
    {/await}
  </CardContent>
</Card>