<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { Button } from '$lib/components/ui/button';
  import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '$lib/components/ui/card';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import { Alert, AlertDescription } from '$lib/components/ui/alert';
  import { Separator } from '$lib/components/ui/separator';
  import { auth, session } from '$lib/auth/client';
  import { Github, Mail, Loader2, AlertCircle, User } from 'lucide-svelte';

  let name = $state('');
  let email = $state('');
  let password = $state('');
  let confirmPassword = $state('');
  let loading = $state(false);
  let error = $state('');

  // Redirect if already logged in using Svelte 5 effect
  $effect(() => {
    if ($session) {
      goto(page.url.searchParams.get('redirectTo') || '/');
    }
  });

  async function handleEmailSignup(event: SubmitEvent) {
    event.preventDefault();
    
    if (!name || !email || !password || !confirmPassword) {
      error = 'Please fill in all fields';
      return;
    }

    if (password !== confirmPassword) {
      error = 'Passwords do not match';
      return;
    }

    if (password.length < 8) {
      error = 'Password must be at least 8 characters long';
      return;
    }

    loading = true;
    error = '';

    try {
      const result = await auth.signUp(email, password, name);
      if (result.error) {
        error = result.error.message || 'Signup failed';
      } else {
        goto(page.url.searchParams.get('redirectTo') || '/');
      }
    } catch (err) {
      error = 'An unexpected error occurred';
    } finally {
      loading = false;
    }
  }

  async function handleSocialLogin(provider: 'github' | 'google') {
    loading = true;
    try {
      if (provider === 'github') {
        await auth.signInWithGithub();
      } else {
        await auth.signInWithGoogle();
      }
    } catch (err) {
      error = `Failed to sign up with ${provider}`;
      loading = false;
    }
  }
</script>

<svelte:head>
  <title>Sign Up - Inngest Pipeline Dashboard</title>
</svelte:head>

<div class="flex items-center justify-center min-h-screen p-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
  <Card class="w-full max-w-md">
    <CardHeader class="text-center">
      <CardTitle class="text-2xl font-bold">Create Account</CardTitle>
      <CardDescription>
        Get started with your Inngest Pipeline Dashboard
      </CardDescription>
    </CardHeader>

    <CardContent class="space-y-4">
      {#if error}
        <Alert variant="destructive">
          <AlertCircle class="size-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      {/if}

      <!-- Email/Password Form -->
      <form onsubmit={handleEmailSignup} class="space-y-4">
        <div class="space-y-2">
          <Label for="name">Full Name</Label>
          <Input
            id="name"
            type="text"
            placeholder="Enter your full name"
            bind:value={name}
            disabled={loading}
            required
          />
        </div>

        <div class="space-y-2">
          <Label for="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="Enter your email"
            bind:value={email}
            disabled={loading}
            required
          />
        </div>

        <div class="space-y-2">
          <Label for="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Enter your password (min 8 characters)"
            bind:value={password}
            disabled={loading}
            required
          />
        </div>

        <div class="space-y-2">
          <Label for="confirmPassword">Confirm Password</Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="Confirm your password"
            bind:value={confirmPassword}
            disabled={loading}
            required
          />
        </div>

        <Button type="submit" class="w-full" disabled={loading}>
          {#if loading}
            <Loader2 class="mr-2 size-4 animate-spin" />
            Creating Account...
          {:else}
            <User class="mr-2 size-4" />
            Create Account
          {/if}
        </Button>
      </form>

      <div class="relative">
        <div class="absolute inset-0 flex items-center">
          <Separator class="w-full" />
        </div>
        <div class="relative flex justify-center text-xs uppercase">
          <span class="px-2 bg-background text-muted-foreground">Or continue with</span>
        </div>
      </div>

      <!-- Social Login Buttons -->
      <div class="grid grid-cols-2 gap-3">
        <Button 
          variant="outline" 
          onclick={() => handleSocialLogin('github')}
          disabled={loading}
        >
          <Github class="mr-2 size-4" />
          GitHub
        </Button>
        
        <Button 
          variant="outline" 
          onclick={() => handleSocialLogin('google')}
          disabled={loading}
        >
          <svg class="mr-2 size-4" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Google
        </Button>
      </div>
    </CardContent>

    <CardFooter class="text-sm text-center text-muted-foreground">
      Already have an account?
      <a href="/auth/login{page.url.search}" class="ml-1 font-medium text-primary hover:underline">
        Sign in
      </a>
    </CardFooter>
  </Card>
</div>