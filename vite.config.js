import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	build: {
		// cursor PNGs stay separate files: the browser only fetches the ones it shows,
		// instead of ~60 kB of base64 in the render-blocking stylesheet
		assetsInlineLimit: (file) => (file.includes('/lib/cursors/') ? false : undefined)
	}
});
