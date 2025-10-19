import * as v from 'valibot';
import { query, command } from '$app/server';
import { inngestAPI } from '$lib/api/inngest';

// Schema definitions for validation
const WorkflowIdSchema = v.string();
const UserRegistrationSchema = v.object({
	userId: v.string(),
	email: v.pipe(v.string(), v.email()),
	name: v.string()
});

const DataProcessingSchema = v.object({
	recordId: v.string(),
	type: v.string(),
	payload: v.object({
		metric: v.string(),
		value: v.number(),
		timestamp: v.string()
	})
});

const ReportGenerationSchema = v.object({
	reportId: v.string(),
	userId: v.string(),
	reportType: v.string(),
	dateRange: v.object({
		start: v.string(),
		end: v.string()
	})
});

// Query functions (read operations)
export const getWorkflowStatus = query(WorkflowIdSchema, async (workflowId) => {
	// This could be enhanced to check actual workflow status
	// For now, we'll simulate status checking
	return {
		id: workflowId,
		status: 'completed',
		lastRun: new Date().toISOString(),
		success: true
	};
});

export const getWorkflowStats = query(v.optional(v.string()), async (userId) => {
	// Simulate workflow statistics - this could pull from actual monitoring data
	return {
		totalRuns: 42,
		successfulRuns: 39,
		failedRuns: 3,
		averageRunTime: '2.3s',
		lastActivity: new Date(Date.now() - 300000).toISOString() // 5 minutes ago
	};
});

// Command functions (write operations)
export const triggerUserRegistration = command(UserRegistrationSchema, async (data) => {
	const response = await inngestAPI.triggerUserRegistration(data);
	return {
		success: true,
		workflowId: response.ids?.[0] || 'unknown',
		message: 'User registration workflow triggered successfully'
	};
});

export const triggerDataProcessing = command(DataProcessingSchema, async (data) => {
	const response = await inngestAPI.triggerDataProcessing(data);
	return {
		success: true,
		workflowId: response.ids?.[0] || 'unknown',
		message: 'Data processing workflow triggered successfully'
	};
});

export const triggerReportGeneration = command(ReportGenerationSchema, async (data) => {
	const response = await inngestAPI.triggerReportGeneration(data);
	return {
		success: true,
		workflowId: response.ids?.[0] || 'unknown',
		message: 'Report generation workflow triggered successfully'
	};
});

// Batch command for multiple workflows
export const triggerMultipleWorkflows = command(
	v.object({
		workflows: v.array(v.union([
			v.object({ type: v.literal('userRegistration'), data: UserRegistrationSchema }),
			v.object({ type: v.literal('dataProcessing'), data: DataProcessingSchema }),
			v.object({ type: v.literal('reportGeneration'), data: ReportGenerationSchema })
		]))
	}),
	async ({ workflows }) => {
		const results = [];
		
		for (const workflow of workflows) {
			let response;
			switch (workflow.type) {
				case 'userRegistration':
					response = await inngestAPI.triggerUserRegistration(workflow.data);
					break;
				case 'dataProcessing':
					response = await inngestAPI.triggerDataProcessing(workflow.data);
					break;
				case 'reportGeneration':
					response = await inngestAPI.triggerReportGeneration(workflow.data);
					break;
			}
			
			results.push({
				type: workflow.type,
				workflowId: response?.ids?.[0] || 'unknown',
				success: true
			});
		}
		
		return {
			success: true,
			message: `${results.length} workflows triggered successfully`,
			results
		};
	}
);