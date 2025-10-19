import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	// If not authenticated, redirect to login
	if (!locals.session) {
		throw redirect(303, '/auth/login');
	}
	
	// If authenticated, redirect to dashboard
	throw redirect(303, '/dashboard');
};