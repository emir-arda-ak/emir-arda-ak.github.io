import { error } from '@sveltejs/kit';
import { projects } from '$lib/config.js';

/* Every project now has its own case study route (src/routes/work/<slug>/).
 * This stub only renders on the client, via the 404.html fallback, for projects that do not
 * have a page yet; with none left there is nothing to prerender. Unknown slugs get the 404. */
const stubs = projects.filter((p) => !p.page);
export const prerender = stubs.length > 0;

export function entries() {
	return stubs.map((p) => ({ slug: p.slug }));
}

export function load({ params }) {
	const project = stubs.find((p) => p.slug === params.slug);
	if (!project) error(404, 'Not found');
	return { project };
}
