import { auth } from '$lib/auth/auth';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) => {
	return auth.handler(event.request);
};

export const POST: RequestHandler = async (event) => {
	return auth.handler(event.request);
};

export const PUT: RequestHandler = async (event) => {
	return auth.handler(event.request);
};

export const PATCH: RequestHandler = async (event) => {
	return auth.handler(event.request);
};

export const DELETE: RequestHandler = async (event) => {
	return auth.handler(event.request);
};
