// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces

import type { Session } from '$lib/auth/auth';

declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			session: Session | null;
			user: Session['user'] | null;
		}
		interface PageData {
			session: Session | null;
			user: Session['user'] | null;
		}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
