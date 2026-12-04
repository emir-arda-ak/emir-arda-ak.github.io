import adapter from '@sveltejs/adapter-static';

// GitHub Pages serves a project repo under /<repo-name>.
// The deploy workflow sets BASE_PATH; locally it stays empty.
const base = process.env.BASE_PATH ?? '';

// Absolute origin for link previews (og:url, og:image). GitHub Actions sets GITHUB_REPOSITORY_OWNER,
// so a Pages build gets https://<owner>.github.io; set ORIGIN for a custom domain.
const owner = process.env.GITHUB_REPOSITORY_OWNER;
const origin = process.env.ORIGIN ?? (owner ? `https://${owner.toLowerCase()}.github.io` : 'http://sveltekit-prerender');

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		adapter: adapter({
			pages: 'build',
			assets: 'build',
			fallback: '404.html',
			strict: true
		}),
		paths: { base },
		prerender: { handleHttpError: 'warn', origin }
	}
};

export default config;
