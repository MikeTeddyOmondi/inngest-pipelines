<script lang="ts">
  // This page redirects to login or dashboard based on auth status
  // Content is handled in +page.server.ts
</script>

<svelte:head>
  <title>Inngest Pipeline Dashboard</title>
</svelte:head>

<!-- Loading state while redirecting -->
<div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
  <div class="text-center">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
    <p class="text-muted-foreground">Redirecting...</p>
  </div>
</div>

