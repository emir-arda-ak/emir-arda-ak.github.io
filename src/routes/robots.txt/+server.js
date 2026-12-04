import { base } from '$app/paths';

/* robots.txt: everything may be indexed, and it points to the sitemap. Written at build time.
 * Note: on a GitHub project page (user.github.io/repo) crawlers only read robots.txt at the domain root,
 * so this file counts once the site sits on a user page or its own domain. */
export const prerender = true;
export const trailingSlash = 'never';

export function GET({ url }) {
	return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${url.origin}${base}/sitemap.xml\n`, {
		headers: { 'content-type': 'text/plain' }
	});
}
