import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	// Pass session and user data to all workflow pages
	return {
		session: locals.session,
		user: locals.user
	};
};