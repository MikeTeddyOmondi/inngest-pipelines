import adapter from '@sveltejs/adapter-auto';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://svelte.dev/docs/kit/integrations
	// for more information about preprocessors
	preprocess: vitePreprocess(),

	kit: {
		// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
		// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
		// See https://svelte.dev/docs/kit/adapters for more information about adapters.
		adapter: adapter(),
		
		// Experimental features disabled temporarily while debugging
		// experimental: {
		// 	// Enable remote functions (server commands and queries)
		// 	remoteFunctions: true,
		// 	
		// 	// Enable server-side tracing for monitoring
		// 	tracing: {
		// 		server: true
		// 	},
		// 	
		// 	// Enable server-side instrumentation
		// 	instrumentation: {
		// 		server: true
		// 	}
		// }
	}
};

export default config;
