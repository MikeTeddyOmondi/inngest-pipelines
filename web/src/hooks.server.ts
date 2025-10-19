import { auth } from '$lib/auth/auth';
import { redirect, type Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
	// Get session from BetterAuth
	const session = await auth.api.getSession({
		headers: event.request.headers
	});

	// Add session to locals
	event.locals.session = session?.session ?? null;
	event.locals.user = session?.user ?? null;

	// Protected routes that require authentication
	const protectedRoutes = ['/dashboard', '/workflows', '/api/workflows'];
	
	// Check if current route is protected
	const isProtectedRoute = protectedRoutes.some(route => 
		event.url.pathname.startsWith(route)
	);

	// Redirect to login if trying to access protected route without auth
	if (isProtectedRoute && !event.locals.session) {
		throw redirect(303, `/auth/login?redirectTo=${encodeURIComponent(event.url.pathname)}`);
	}

	// Redirect authenticated users away from auth pages
	if (event.locals.session && event.url.pathname.startsWith('/auth/')) {
		throw redirect(303, '/dashboard');
	}

	const response = await resolve(event);
	return response;
};

// Custom validation error handler for remote functions (temporarily disabled)
// export function handleValidationError({ issues }) {
// 	return {
// 		message: 'Validation failed',
// 		details: issues.map(issue => ({
// 			path: issue.path?.join('.') || 'root',
// 			message: issue.message,
// 			expected: issue.expected,
// 			received: issue.received
// 		}))
// 	};
// }
