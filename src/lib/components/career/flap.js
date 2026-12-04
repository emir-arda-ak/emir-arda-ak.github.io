import { isMuted, track } from '$lib/sound.svelte.js';
import { level } from '$lib/sound-levels.js';

/** Split-flap helpers: scramble glyphs + the clack sound (ported from the Laufbahn design). */

/** the trim of the sound being built (sound-levels.js); set at the start of every exported sound */
let lv = 1;
/** Where a sound's nodes connect: the speakers, through this sound's loudness trim. @param {AudioContext} c */
function speakers(c) {
	if (lv === 1) return c.destination;
	const g = c.createGain();
	g.gain.value = lv;
	g.connect(c.destination);
	return g;
}

const LATIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const HANGUL = '서울대학교한국가나다라마바사아자차카타파하';

/** Random glyph for a flap mid-flip. The Seoul train rattles through Hangul. */
export function scramble(intl = false) {
	if (intl && Math.random() < 0.6) return HANGUL[Math.floor(Math.random() * HANGUL.length)];
	return LATIN[Math.floor(Math.random() * LATIN.length)];
}

/** @param {string} ch */
export const isHangul = (ch) => /[가-힯]/.test(ch);

/** @type {AudioContext | undefined} */
let ctx;

/**
 * May we make noise yet? Browsers block audio until the visitor has interacted with the site
 * (a click/tap/key anywhere, e.g. the nav link that led here). Firefox can tell us up front.
 * Checking first avoids the "AudioContext was not allowed to start" console warning.
 */
function audioAllowed() {
	if (typeof navigator === 'undefined') return false;
	const nav = /** @type {any} */ (navigator);
	if (nav.getAutoplayPolicy?.('audiocontext') === 'allowed') return true;
	return !nav.userActivation || nav.userActivation.hasBeenActive;
}

/**
 * A burst of tiny bandpassed noise clicks. p = progress 0..1 (fewer clicks as the board settles).
 * Plays on load too, as soon as the browser allows audio (after any interaction with the site).
 * @param {number} p
 */
export function clack(p) {
	lv = level('flap.clack');
	try {
		if (!audioAllowed()) return;
		const AC = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
		if (!AC) return;
		if (isMuted()) return null;
		ctx ??= track(new AC());
		if (ctx.state === 'suspended') ctx.resume();
		const c = ctx;
		const k = Math.max(1, Math.round(5 * (1 - p)));
		for (let i = 0; i < k; i++) {
			const at = c.currentTime + Math.random() * 0.06;
			const n = Math.floor(c.sampleRate * 0.012);
			const b = c.createBuffer(1, n, c.sampleRate);
			const d = b.getChannelData(0);
			for (let j = 0; j < n; j++) d[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / n, 3);
			const s = c.createBufferSource();
			s.buffer = b;
			const f = c.createBiquadFilter();
			f.type = 'bandpass';
			f.frequency.value = 1800 + Math.random() * 1600;
			f.Q.value = 1.2;
			const g = c.createGain();
			g.gain.value = 0.22;
			s.connect(f).connect(g).connect(speakers(c));
			s.start(at);
		}
	} catch {}
}
