import type { LayoutServerLoad } from './$types';
// import { getWorkflowStats } from '$lib/workflows.remote';

export const load: LayoutServerLoad = async ({ locals }) => {
	// Essential data that blocks rendering
	const essentialData = {
		session: locals.session,
		user: locals.user
	};

	// Non-critical data that can be streamed (temporarily using mock data)
	// This allows the page to render immediately while stats load in background
	const workflowStats = Promise.resolve({
		totalRuns: 42,
		successfulRuns: 39,
		failedRuns: 3,
		averageRunTime: '2.3s',
		lastActivity: new Date(Date.now() - 300000).toISOString()
	});

	return {
		...essentialData,
		// Stream workflow stats - page renders immediately, stats appear when ready
		workflowStats
	};
};
