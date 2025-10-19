<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import { Button } from '$lib/components/ui/button';
	import { auth } from '$lib/auth/client';
	import { page } from '$app/state';
	import { LogOut, User, Workflow, Home, BarChart3 } from 'lucide-svelte';

	let { children, data } = $props();

	// Extract user and session from page data using Svelte 5 runes
	const user = $derived(data.user);
	const session = $derived(data.session);

	// Check if current route should show navigation
	const showNav = $derived(!page.url.pathname.startsWith('/auth/'));

	async function handleSignOut() {
		await auth.signOut();
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if showNav && session}
	<!-- Navigation Bar for authenticated users -->
	<nav class="border-b bg-background">
		<div class="container px-4 mx-auto">
			<div class="flex items-center justify-between h-16">
				<div class="flex items-center space-x-4">
					<a href="/dashboard" class="flex items-center space-x-2">
						<Workflow class="size-6" />
						<span class="text-lg font-semibold">Inngest Pipelines</span>
					</a>
					
					<div class="hidden space-x-4 md:flex">
						<a 
							href="/dashboard" 
					class="flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-accent {page.url.pathname.startsWith('/dashboard') ? 'bg-accent' : ''}"
						>
							<BarChart3 class="size-4" />
							<span>Dashboard</span>
						</a>
						<a 
							href="/workflows" 
					class="flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-accent {page.url.pathname.startsWith('/workflows') ? 'bg-accent' : ''}"
						>
							<Workflow class="size-4" />
							<span>Workflows</span>
						</a>
					</div>
				</div>
				
				<div class="flex items-center space-x-4">
					<div class="flex items-center space-x-2 text-sm text-muted-foreground">
						<User class="size-4" />
						<span>{user?.email}</span>
					</div>
					<Button variant="outline" size="sm" onclick={handleSignOut}>
						<LogOut class="mr-1 size-4" />
						Sign Out
					</Button>
				</div>
			</div>
		</div>
	</nav>
{/if}

<main class="{showNav && session ? '' : 'min-h-screen'}">
	{@render children?.()}
</main>
