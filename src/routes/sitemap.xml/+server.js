import { base } from '$app/paths';
import { navItems, projects } from '$lib/config.js';

/* sitemap.xml for search engines, written at build time. The origin is the prerender origin from
 * svelte.config.js (GitHub Pages or ORIGIN), so it needs no change when the domain does. */
export const prerender = true;
export const trailingSlash = 'never';

export function GET({ url }) {
	const paths = [
		...navItems.map((n) => n.path),
		'/tldr/',
		...projects.filter((p) => p.page).map((p) => `/work/${p.slug}/`)
	];
	const body =
		'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
		paths.map((p) => `\t<url><loc>${url.origin}${base}${p}</loc></url>`).join('\n') +
		'\n</urlset>\n';
	return new Response(body, { headers: { 'content-type': 'application/xml' } });
}
