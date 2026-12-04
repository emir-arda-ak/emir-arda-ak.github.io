/**
 * Fun mode (the normal site) vs TL;DR (the plain page /tldr/ plus a reduced navigation).
 * The mode is chosen in the menu on / and kept for the session. app.html hides that menu before
 * first paint once it was answered. The case studies exist only once (fun); in TL;DR mode the
 * header just leads back to the TL;DR page instead of the manual, hobbies and so on.
 * Paths here are without `base`.
 */
import { setMuted } from './sound.svelte.js';

const KEY = 'ak-mode';

export const mode = $state({ v: /** @type {'fun' | 'tldr'} */ ('fun') });

export function initMode() {
	try {
		const m = sessionStorage.getItem(KEY);
		if (m === 'fun' || m === 'tldr') mode.v = m;
	} catch {}
	if (mode.v === 'tldr') setMuted(true); // TL;DR is quiet
}

/** @returns {boolean} the menu was already answered in this session */
export function modeAsked() {
	try {
		return !!sessionStorage.getItem(KEY);
	} catch {
		return false;
	}
}

/** @param {'fun'|'tldr'} m */
export function rememberMode(m) {
	mode.v = m;
	// entering TL;DR mutes the site, entering fun turns the sound back on (the speaker can still override)
	setMuted(m === 'tldr');
	try {
		sessionStorage.setItem(KEY, m);
	} catch {}
	document.documentElement.dataset.modeSeen = '1';
}

/** @param {string} p */
export const isTldrPage = (p) => p.startsWith('/tldr/');

/** TL;DR is on: the TL;DR page itself, or any page while the session is in TL;DR mode (reactive) */
export const tldrOn = (/** @type {string} */ p) => isTldrPage(p) || mode.v === 'tldr';

/**
 * Where the mode switch leads from here. To fun: the TL;DR page goes home, every other page stays
 * (it already is the fun version). To TL;DR: work and career land on their section, the rest on top.
 * @param {string} p current path without base
 */
export function switchTarget(p) {
	if (tldrOn(p)) return isTldrPage(p) ? '/' : p;
	if (p.startsWith('/work/')) return '/tldr/#work';
	if (p.startsWith('/career/')) return '/tldr/#career';
	return '/tldr/';
}

/** The header in TL;DR mode: the page and its sections, like the normal nav. */
export const tldrNav = [
	{ id: 'overview', path: '/tldr/' },
	{ id: 'work', path: '/tldr/#work' },
	{ id: 'career', path: '/tldr/#career' },
	{ id: 'contact', path: '/tldr/#contact' }
];

/** the case studies' way back: the poster wall, or the project list of the TL;DR page in TL;DR mode */
export const workBack = () => (mode.v === 'tldr' ? '/tldr/#work' : '/work/');

/**
 * Pages both modes share: the TL;DR page and the case studies. Any other page (home, poster wall,
 * career board, manual, hobbies) is fun only, so landing there (a typed URL, a link) ends TL;DR mode.
 * @param {string} p path without base
 */
export const sharedPage = (p) => isTldrPage(p) || /^\/work\/[^/]+\/$/.test(p);
