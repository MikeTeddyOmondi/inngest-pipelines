import { fail, redirect } from '@sveltejs/kit';
// import * as v from 'valibot';
import { inngestAPI } from '$lib/api/inngest';

// Enhanced form actions with validation (temporarily simplified)
export const actions = {
	// Trigger user registration workflow via form action (simplified validation)
	triggerUserRegistration: async ({ request }) => {
		const data = await request.formData();
		
		// Basic validation
		const userId = data.get('userId');
		const email = data.get('email');
		const name = data.get('name');

		if (!userId || !email || !name) {
			return fail(400, {
				error: 'Missing required fields',
				message: 'Please fill in all required fields'
			});
		}

		try {
			const response = await inngestAPI.triggerUserRegistration({
				userId,
				email,
				name
			});
			
			return {
				success: true,
				message: 'User registration workflow triggered successfully',
				workflowId: response.ids?.[0] || 'unknown'
			};
		} catch (error) {
			return fail(500, {
				error: 'Failed to trigger workflow',
				message: error.message
			});
		}
	},

	// Batch trigger multiple workflows
	batchTrigger: async ({ request }) => {
		const data = await request.formData();
		const workflowTypes = data.getAll('workflowType');
		
		const results = [];
		
		for (const workflowType of workflowTypes) {
			try {
				let response;
				const timestamp = Date.now();
				
				switch (workflowType) {
					case 'userRegistration':
						response = await inngestAPI.triggerUserRegistration({
							userId: `batch_user_${timestamp}`,
							email: 'batch@example.com',
							name: 'Batch User'
						});
						break;
						
					case 'dataProcessing':
						response = await inngestAPI.triggerDataProcessing({
							recordId: `batch_record_${timestamp}`,
							type: 'batch-analytics',
							payload: {
								metric: 'batch-operations',
								value: Math.floor(Math.random() * 1000),
								timestamp: new Date().toISOString()
							}
						});
						break;
						
					case 'reportGeneration':
						response = await inngestAPI.triggerReportGeneration({
							reportId: `batch_report_${timestamp}`,
							userId: `batch_user_${timestamp}`,
							reportType: 'batch-report',
							dateRange: {
								start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
								end: new Date().toISOString()
							}
						});
						break;
				}
				
				results.push({
					type: workflowType,
					success: true,
					workflowId: response?.ids?.[0] || 'unknown'
				});
				
			} catch (error) {
				results.push({
					type: workflowType,
					success: false,
					error: error.message
				});
			}
		}
		
		return {
			success: true,
			message: `Triggered ${results.filter(r => r.success).length}/${results.length} workflows`,
			results
		};
	}
};