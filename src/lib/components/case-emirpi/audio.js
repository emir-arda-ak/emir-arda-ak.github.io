import { base } from '$app/paths';
import { isMuted, track, trackEl } from '$lib/sound.svelte.js';
import { level } from '$lib/sound-levels.js';

/**
 * The device's own sounds, ported from the Flutter app:
 * - chirp(): sound_service.dart, played on every button event: a rising sine 440 → 880 Hz, 80 ms,
 *   5 ms attack, 10 ms hold, exponential decay. Here generated with Web Audio and kept quiet.
 * - radio: radio_screen.dart. All seven stations are clips of the app's own MP3s
 *   (static/audio/emirpi-radio), loaded only when played.
 * Everything stays silent until the visitor has interacted with the page.
 */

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

/** @type {AudioContext | undefined} */
let ctx;
function ac() {
	const nav = /** @type {any} */ (navigator);
	if (nav.userActivation && !nav.userActivation.hasBeenActive) return null;
	const AC = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
	if (!AC) return null;
	if (isMuted()) return null;
	ctx ??= track(new AC());
	if (ctx.state === 'suspended') ctx.resume();
	return ctx;
}

export function chirp() {
	lv = level('emirpi.chirp');
	try {
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime;
		const o = c.createOscillator();
		o.type = 'sine';
		o.frequency.setValueAtTime(440, t0);
		o.frequency.linearRampToValueAtTime(880, t0 + 0.08);
		const g = c.createGain();
		g.gain.setValueAtTime(0.0001, t0);
		g.gain.linearRampToValueAtTime(0.05, t0 + 0.005);
		g.gain.setValueAtTime(0.05, t0 + 0.015);
		g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
		o.connect(g).connect(speakers(c));
		o.start(t0);
		o.stop(t0 + 0.09);
	} catch {}
}

/** station name → clip file */
export const STATIONS = [
	['STUDY FM', 'study_fm'],
	['DEADLINE RADIO', 'deadline_radio'],
	['PROF. TALK', 'prof_talk'],
	['MENSA HITS', 'mensa_hits'],
	['EXISTENTIAL FC', 'existential_fc'],
	['THESIS DEFENSE', 'thesis_defense'],
	['FREE WIFI', 'free_wifi']
];

const VOLUME = 0.25;
/* per-track boost: prof_talk is recorded ~22 dB quieter than the others (mean −37 dB vs −15) */
const BOOST = { prof_talk: 3 };

/**
 * One track at a time, like the app's _NativePlayer: play / pause / resume / stop,
 * and onEnd when a clip runs out (the app's process exiting).
 */
export function createPlayer(/** @type {() => void} */ onEnd) {
	/** @type {HTMLAudioElement | null} */
	let el = null;
	return {
		/** @param {string} file */
		play(file) {
			this.stop();
			if (!ac()) return;
			el = trackEl(new Audio(`${base}/audio/emirpi-radio/${file}.mp3`));
			el.volume = Math.min(1, VOLUME * (BOOST[/** @type {keyof typeof BOOST} */ (file)] ?? 1));
			el.onended = () => ((el = null), onEnd());
			el.play().catch(() => {});
		},
		pause() {
			el?.pause();
		},
		resume() {
			el?.play().catch(() => {});
		},
		stop() {
			if (el) {
				el.onended = null;
				el.pause();
				el = null;
			}
		}
	};
}
