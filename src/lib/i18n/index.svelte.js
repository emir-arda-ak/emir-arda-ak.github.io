import en from './en.js';
import de from './de.js';
import { langShutter } from '$lib/shutter.js';
import { reducedMotion } from '$lib/theme.svelte.js';

const dicts = { en, de };

export const i18n = $state({ lang: 'en' });

/** Current dictionary (reactive when read inside components). */
export function t() {
	return dicts[i18n.lang] ?? en;
}

export function initLang() {
	try {
		const l = localStorage.getItem('ak-lang');
		// 'ch' was a mode until December 2026: visitors who saved it get German
		if (l === 'de' || l === 'en') i18n.lang = l;
		else if (l === 'ch') i18n.lang = 'de';
	} catch {}
	syncHtml();
}

function syncHtml() {
	if (typeof document === 'undefined') return;
	document.documentElement.lang = i18n.lang;
	try {
		localStorage.setItem('ak-lang', i18n.lang);
	} catch {}
}

/**
 * Pick a language.
 * @param {'en'|'de'} code
 */
export function pickLang(code) {
	const swap = () => {
		i18n.lang = code;
		syncHtml();
	};
	// the page shutter, carrying the new language's name (instant under reduced motion)
	const label = { n: code.toUpperCase(), kicker: dicts[code].a11y.language, name: langNames[code] };
	if (reducedMotion() || !langShutter(label, swap)) swap();
}

/** each language in its own words (shown on the shutter) */
const langNames = { en: 'English', de: 'Deutsch' };

/**
 * Page-local copy: pass { en, de } and get the current language.
 * @template T @param {{ en: T, de: T }} d @returns {T}
 */
export function pick(d) {
	if (i18n.lang === 'en') return d.en;
	return d.de;
}
