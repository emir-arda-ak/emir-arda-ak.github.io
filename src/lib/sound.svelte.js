/**
 * Site-wide mute (the taped-up speaker in the header, MuteSwitch.svelte).
 * Not stored on purpose: every visit starts with sound; a mute lasts until the page is reloaded.
 * Exception: TL;DR mode starts muted, and entering fun mode turns the sound back on (mode.svelte.js).
 *
 * Every module that makes sound asks isMuted() before it creates or resumes its AudioContext and
 * registers that context with track(). Muting suspends all of them at once, so sounds that are
 * already running (the 404 siren, the radio static) stop too; <audio> elements go through trackEl().
 */
export const sound = $state({ muted: false });

/** @type {Set<AudioContext>} */
const contexts = new Set();
/** @type {Set<HTMLMediaElement>} */
const elements = new Set();

export const isMuted = () => sound.muted;

/** @template {AudioContext} T @param {T} ctx @returns {T} */
export function track(ctx) {
	contexts.add(ctx);
	if (sound.muted) ctx.suspend().catch(() => {});
	return ctx;
}

/** @template {HTMLMediaElement} T @param {T} el @returns {T} */
export function trackEl(el) {
	elements.add(el);
	el.muted = sound.muted;
	el.addEventListener('emptied', () => elements.delete(el), { once: true });
	return el;
}

/** @param {boolean} m */
export function setMuted(m) {
	sound.muted = m;
	for (const c of contexts) (m ? c.suspend() : c.resume()).catch(() => {});
	for (const el of elements) el.muted = m;
}
