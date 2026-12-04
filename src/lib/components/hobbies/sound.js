import { isMuted, track } from '$lib/sound.svelte.js';
import { base } from '$app/paths';
import { level } from '$lib/sound-levels.js';

/**
 * Sound kit for the hobbies minigames. Synthesised with Web Audio: no files, nothing to load.
 *
 * Browsers only allow audio after the visitor has interacted with the site (click, tap, key).
 * Until then every call is a silent no-op, so hover sounds start once the visitor has clicked
 * anything, e.g. the nav link that led here. Checking first avoids console warnings.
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

function allowed() {
	if (typeof navigator === 'undefined') return false;
	const nav = /** @type {any} */ (navigator);
	if (nav.getAutoplayPolicy?.('audiocontext') === 'allowed') return true;
	return !nav.userActivation || nav.userActivation.hasBeenActive;
}

/** Shared context, or null when audio is not possible / not allowed yet. */
function ac() {
	if (!allowed()) return null;
	const AC = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
	if (!AC) return null;
	if (isMuted()) return null;
	ctx ??= track(new AC());
	if (ctx.state === 'suspended') ctx.resume();
	return ctx;
}

const R = (/** @type {number} */ a, /** @type {number} */ b) => a + Math.random() * (b - a);

/**
 * Filtered noise burst with an attack/decay envelope.
 * @param {AudioContext} c
 * @param {{ at?: number, dur: number, f: number, f2?: number, q?: number, vol: number, type?: BiquadFilterType, attack?: number, pan?: number }} o
 */
function noise(c, { at = 0, dur, f, f2, q = 1, vol, type = 'bandpass', attack = 0.004, pan = 0 }) {
	const t0 = c.currentTime + at;
	const n = Math.max(1, Math.floor(c.sampleRate * dur));
	const buf = c.createBuffer(1, n, c.sampleRate);
	const d = buf.getChannelData(0);
	for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
	const src = c.createBufferSource();
	src.buffer = buf;
	const fl = c.createBiquadFilter();
	fl.type = type;
	fl.Q.value = q;
	fl.frequency.setValueAtTime(f, t0);
	if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
	const g = c.createGain();
	g.gain.setValueAtTime(0.0001, t0);
	g.gain.linearRampToValueAtTime(vol, t0 + attack);
	g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
	/** @type {AudioNode} */
	let out = src.connect(fl).connect(g);
	if (pan && c.createStereoPanner) {
		const p = c.createStereoPanner();
		p.pan.value = pan;
		out = out.connect(p);
	}
	out.connect(speakers(c));
	src.start(t0);
	src.stop(t0 + dur + 0.02);
}

/**
 * Short decaying sine (body of a knock or thud).
 * @param {AudioContext} c
 * @param {{ at?: number, f: number, f2?: number, dur: number, vol: number }} o
 */
function thump(c, { at = 0, f, f2, dur, vol }) {
	const t0 = c.currentTime + at;
	const o = c.createOscillator();
	o.type = 'sine';
	o.frequency.setValueAtTime(f, t0);
	if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
	const g = c.createGain();
	g.gain.setValueAtTime(0.0001, t0);
	g.gain.linearRampToValueAtTime(vol, t0 + 0.004);
	g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
	o.connect(g).connect(speakers(c));
	o.start(t0);
	o.stop(t0 + dur + 0.02);
}

/* ───────── Books ───────── */

let lastPull = 0;

/**
 * A book slides up out of the row: cardboard friction against its neighbours, then a soft knock
 * as it stops. Thicker books sound lower. Sweeping the mouse along the shelf gives a quick
 * rattle, so calls closer than 45 ms are dropped.
 * @param {number} thick spine width in design px (≈ 44–62)
 * @param {number} [pos] shelf position 0..1 (left..right) for a little stereo spread
 */
export function bookPull(thick, pos = 0.5) {
	lv = level('hob.bookPull');
	try {
		const now = performance.now();
		if (now - lastPull < 45) return;
		lastPull = now;
		const c = ac();
		if (!c) return;
		const k = 54 / thick; // >1 thin, <1 thick
		const pan = (pos - 0.5) * 0.6;
		noise(c, { dur: R(0.09, 0.12), f: 700 * k, f2: 1500 * k, q: 0.9, vol: 0.16, attack: 0.02, pan });
		noise(c, { at: 0.07, dur: 0.04, f: 2400 * k, q: 2, vol: 0.05, pan });
		thump(c, { at: 0.085, f: 190 * k, f2: 120 * k, dur: 0.09, vol: 0.12 });
	} catch {}
}

/** Page flip only: a short flutter of pages, no cover thud. Used for the book hover. */
export function bookFlip() {
	lv = level('hob.bookFlip');
	try {
		const c = ac();
		if (!c) return;
		let at = 0;
		for (let i = 0; i < 7; i++) {
			noise(c, { at, dur: R(0.018, 0.03), f: R(2600, 4200), q: 1.4, vol: R(0.1, 0.18) * (1 - i / 9), pan: R(-0.2, 0.2) });
			at += 0.022 + i * 0.006;
		}
		noise(c, { at: at + 0.02, dur: 0.12, f: 1200, f2: 600, q: 0.8, vol: 0.12, attack: 0.03 });
	} catch {}
}

/**
 * Opening the pulled book: the cover flaps, a quick riffle of pages, the card lands.
 */
export function bookOpen() {
	lv = level('hob.bookOpen');
	try {
		const c = ac();
		if (!c) return;
		noise(c, { dur: 0.06, f: 500, q: 0.7, vol: 0.14, type: 'lowpass' });
		thump(c, { f: 150, f2: 90, dur: 0.1, vol: 0.14 });
		let at = 0.05;
		for (let i = 0; i < 7; i++) {
			noise(c, { at, dur: R(0.018, 0.03), f: R(2600, 4200), q: 1.4, vol: R(0.05, 0.09) * (1 - i / 9), pan: R(-0.2, 0.2) });
			at += 0.022 + i * 0.006;
		}
		noise(c, { at: at + 0.02, dur: 0.12, f: 1200, f2: 600, q: 0.8, vol: 0.06, attack: 0.03 });
	} catch {}
}

/* ───────── Strength ───────── */

/**
 * Struck metal: a few inharmonic partials that ring out (plates, bar, rack hooks).
 * @param {AudioContext} c
 * @param {{ at?: number, f: number, vol: number, dur?: number }} o
 */
function metal(c, { at = 0, f, vol, dur = 0.35 }) {
	const t0 = c.currentTime + at;
	[
		[1, 1],
		[2.76, 0.5],
		[5.4, 0.28],
		[8.93, 0.14]
	].forEach(([r, a], i) => {
		const o = c.createOscillator();
		o.type = 'sine';
		o.frequency.value = f * r * R(0.99, 1.01);
		const g = c.createGain();
		const d = dur / (1 + i * 0.6);
		g.gain.setValueAtTime(0.0001, t0);
		g.gain.linearRampToValueAtTime(vol * a, t0 + 0.002);
		g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
		o.connect(g).connect(speakers(c));
		o.start(t0);
		o.stop(t0 + d + 0.02);
	});
	noise(c, { at, dur: 0.02, f: f * 4, q: 1, vol: vol * 0.6 });
}

/* Gym: recordings only. Seven takes of weight plates clanking (static/audio/gym/plates-1…7.mp3,
   cut from one freesound community recording, peak-normalised), sorted by weight: light rattles,
   medium clanks, heavy slams. Every call picks a random take of its kind and nudges the pitch a
   little, so no two reps sound the same. */

/** @typedef {'bench'|'lat'|'dead'} Lift */

const PLATES = { light: [2, 6], medium: [1, 3, 4], heavy: [5, 7] };
/** @type {Map<number, AudioBuffer>} */
const plateBuf = new Map();
/** @type {Promise<void> | null} */
let plateLoad = null;

/** fetch and decode all takes once (first touch of the gym machine) */
function loadPlates(/** @type {AudioContext} */ c) {
	plateLoad ??= Promise.all(
		[1, 2, 3, 4, 5, 6, 7].map(async (n) => {
			try {
				const r = await fetch(`${base}/audio/gym/plates-${n}.mp3`);
				plateBuf.set(n, await c.decodeAudioData(await r.arrayBuffer()));
			} catch {}
		})
	).then(() => {});
	return plateLoad;
}

/**
 * One plate sound of a kind. Not loaded yet: loads now and plays as soon as it is ready
 * (only for the first sounds of a visit, after that it is instant).
 * @param {AudioContext} c
 * @param {'light' | 'medium' | 'heavy'} kind
 * @param {{ at?: number, vol: number }} o
 */
function plate(c, kind, { at = 0, vol }) {
	const pool = PLATES[kind];
	const n = pool[Math.floor(Math.random() * pool.length)];
	const out = speakers(c); // taken now: the trim belongs to the sound that asked, even if the take loads later
	const play = () => {
		const buf = plateBuf.get(n);
		if (!buf) return;
		const src = c.createBufferSource();
		src.buffer = buf;
		src.playbackRate.value = R(0.92, 1.08);
		const g = c.createGain();
		g.gain.value = vol;
		src.connect(g).connect(out);
		src.start(Math.max(c.currentTime, c.currentTime + at));
	};
	if (plateBuf.has(n)) play();
	else loadPlates(c).then(play);
}

/** Hands on the bar: the weight takes the load, a short rattle of the plates (or the stack on its pins). */
export function gymGrip(/** @type {Lift} */ lift) {
	lv = level('hob.gymGrip');
	try {
		const c = ac();
		if (!c) return;
		loadPlates(c);
		plate(c, 'light', { at: lift === 'dead' ? 0.12 : 0.03, vol: lift === 'lat' ? 0.07 : 0.1 });
	} catch {}
}

/** @type {{ p: number, t: number } | null} */
let hold = null;

/** Start of the movement: from here on, gymHoldSet rattles the plates with the speed of the lift. */
export function gymHoldStart(/** @type {Lift} */ lift) {
	const c = ac();
	if (!c || hold) return;
	hold = { p: 0, t: c.currentTime };
}

/** @param {number} p travel 0..1. Sound follows speed: holding still is silent. */
export function gymHoldSet(p) {
	lv = level('hob.gymHold');
	if (!hold || !ctx) return;
	try {
		const t = ctx.currentTime;
		const dt = Math.max(0.016, t - hold.t);
		const v = Math.abs(p - hold.p) / dt; // travel per second
		hold.p = p;
		hold.t = t;
		// loose plates nudging the collars (or the stack plates touching)
		if (Math.random() < 0.12 * v) plate(ctx, 'light', { vol: R(0.04, 0.07) });
	} catch {}
}

export function gymHoldStop() {
	hold = null;
}

/**
 * Rep done: the lift's own ending. The component resets the bar after 650 ms,
 * so the set-down sounds are scheduled to land with it.
 */
export function gymRep(/** @type {Lift} */ lift) {
	lv = level('hob.gymRep');
	try {
		const c = ac();
		if (!c) return;
		if (lift === 'bench') {
			plate(c, 'medium', { at: 0.04, vol: 0.2 }); // bar back on the hooks
		} else if (lift === 'lat') {
			plate(c, 'medium', { at: 0.62, vol: 0.18 }); // the stack comes back down
		} else {
			plate(c, 'light', { at: 0.03, vol: 0.07 }); // lockout rattle
			plate(c, 'heavy', { at: 0.62, vol: 0.24 }); // bar set down on the floor
		}
	} catch {}
}

/** Failed rep: the iron wins. Things crash, then silence. */
export function gymFail(/** @type {Lift} */ lift) {
	lv = level('hob.gymFail');
	try {
		const c = ac();
		if (!c) return;
		if (lift === 'lat') {
			plate(c, 'heavy', { at: 0.12, vol: 0.26 }); // the stack drops freely and slams
		} else {
			const at = lift === 'bench' ? 0.24 : 0.18; // bench: onto the safeties, dead: onto the floor
			plate(c, 'heavy', { at, vol: 0.3 });
			plate(c, 'light', { at: at + 0.16, vol: 0.08 }); // a plate wobbling out
		}
	} catch {}
}

/** Switching lifts: a plate goes on the sleeve and clanks against the next one. */
export function plateSwap() {
	lv = level('hob.plateSwap');
	try {
		const c = ac();
		if (!c) return;
		loadPlates(c);
		plate(c, 'medium', { at: 0.05, vol: 0.14 });
	} catch {}
}

/* ───────── PC build ───────── */

/**
 * Plastic click (latches, switches, clips). Bright, very short.
 * @param {AudioContext} c @param {number} at @param {number} f @param {number} vol
 */
function click(c, at, f, vol) {
	noise(c, { at, dur: 0.012, f, q: 3, vol });
	thump(c, { at, f: f / 6, dur: 0.03, vol: vol * 0.5 });
}

let lastBag = 0;
/** Hovering a part on the desk: a quick crinkle of the anti-static bag. */
export function partHover() {
	lv = level('hob.partHover');
	try {
		const now = performance.now();
		if (now - lastBag < 90) return;
		lastBag = now;
		const c = ac();
		if (!c) return;
		for (let i = 0; i < 4; i++) noise(c, { at: i * R(0.012, 0.03), dur: R(0.01, 0.02), f: R(3500, 6500), q: 2, vol: R(0.025, 0.045) });
	} catch {}
}

/**
 * A part goes in, each with its own mechanism.
 * @param {'cpu'|'gpu'|'psu'|'ram'} k
 */
export function partInstall(k) {
	lv = level('hob.partInstall.' + k);
	try {
		const c = ac();
		if (!c) return;
		if (k === 'cpu') {
			// chip drops into the socket, retention lever comes down and locks
			noise(c, { dur: 0.03, f: 2200, q: 1, vol: 0.06 });
			noise(c, { at: 0.12, dur: 0.16, f: 900, f2: 1600, q: 1.5, vol: 0.05, attack: 0.05 });
			click(c, 0.3, 3000, 0.16);
		} else if (k === 'ram') {
			// stick slides into the slot, both latches snap
			noise(c, { dur: 0.1, f: 1500, f2: 2500, q: 1, vol: 0.05, attack: 0.04 });
			click(c, 0.12, 3600, 0.15);
			click(c, 0.17, 3300, 0.13);
		} else if (k === 'gpu') {
			// heavy card into the PCIe slot, retention clip, bracket screw
			noise(c, { dur: 0.12, f: 700, f2: 1200, q: 0.9, vol: 0.07, attack: 0.05 });
			thump(c, { at: 0.12, f: 120, f2: 70, dur: 0.12, vol: 0.2 });
			click(c, 0.15, 2800, 0.14);
			for (let i = 0; i < 4; i++) noise(c, { at: 0.32 + i * 0.05, dur: 0.035, f: 4800, q: 5, vol: 0.05 });
		} else {
			// brick slides into the bottom shroud, thumbscrews
			noise(c, { dur: 0.22, f: 500, f2: 800, q: 0.7, vol: 0.08, attack: 0.08 });
			thump(c, { at: 0.21, f: 90, f2: 55, dur: 0.18, vol: 0.28 });
			metal(c, { at: 0.22, f: 480, vol: 0.04, dur: 0.25 });
			for (let i = 0; i < 3; i++) noise(c, { at: 0.42 + i * 0.06, dur: 0.04, f: 4200, q: 5, vol: 0.045 });
		}
	} catch {}
}

/** RAM price too high again: card declined, two falling beeps. */
export function priceNope() {
	lv = level('hob.priceNope');
	try {
		const c = ac();
		if (!c) return;
		[
			[0, 420],
			[0.13, 300]
		].forEach(([at, f]) => {
			const t0 = c.currentTime + at;
			const o = c.createOscillator();
			o.type = 'square';
			o.frequency.value = f;
			const lp = c.createBiquadFilter();
			lp.type = 'lowpass';
			lp.frequency.value = 1400;
			const g = c.createGain();
			g.gain.setValueAtTime(0.0001, t0);
			g.gain.linearRampToValueAtTime(0.05, t0 + 0.005);
			g.gain.setValueAtTime(0.05, t0 + 0.09);
			g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
			o.connect(lp).connect(g).connect(speakers(c));
			o.start(t0);
			o.stop(t0 + 0.13);
		});
	} catch {}
}

/** Power button with parts missing: the switch clicks, nothing else happens. */
export function powerDead() {
	lv = level('hob.powerDead');
	try {
		const c = ac();
		if (c) click(c, 0, 2400, 0.12);
	} catch {}
}

/**
 * Power on: switch, PSU relay, fans spin up, one short POST beep (all good).
 * Power off: switch, fans spin down.
 * @param {boolean} on
 */
export function powerSwitch(on) {
	lv = level('hob.powerSwitch.' + (on ? 'on' : 'off'));
	try {
		const c = ac();
		if (!c) return;
		click(c, 0, 2400, 0.14);
		if (on) {
			click(c, 0.08, 1500, 0.08); // relay
			noise(c, { at: 0.1, dur: 1.6, f: 220, f2: 900, q: 0.8, vol: 0.06, attack: 0.9 });
			const t0 = c.currentTime + 1.05;
			const o = c.createOscillator();
			o.type = 'square';
			o.frequency.value = 1000;
			const lp = c.createBiquadFilter();
			lp.type = 'lowpass';
			lp.frequency.value = 2500;
			const g = c.createGain();
			g.gain.setValueAtTime(0.0001, t0);
			g.gain.linearRampToValueAtTime(0.045, t0 + 0.004);
			g.gain.setValueAtTime(0.045, t0 + 0.16);
			g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
			o.connect(lp).connect(g).connect(speakers(c));
			o.start(t0);
			o.stop(t0 + 0.2);
		} else {
			noise(c, { at: 0.03, dur: 1.2, f: 800, f2: 160, q: 0.8, vol: 0.05, attack: 0.02 });
		}
	} catch {}
}

/* ───────── Football ───────── */

/** @type {AudioBuffer | undefined} */
let hall;
/** Stadium-ish reverb tail: 1.4 s of decaying stereo noise, built once. @param {AudioContext} c */
function stadium(c) {
	if (hall && hall.sampleRate === c.sampleRate) return hall;
	const n = Math.floor(c.sampleRate * 1.4);
	hall = c.createBuffer(2, n, c.sampleRate);
	for (let ch = 0; ch < 2; ch++) {
		const d = hall.getChannelData(ch);
		for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2);
	}
	return hall;
}

/** Vowel formants (F1, F2, F3 in Hz): open "ah/eh" for a cheer, rounded "oo/oh" for a groan. */
const VOWELS = {
	cheer: [
		[730, 1090, 2440],
		[660, 1720, 2410],
		[570, 840, 2410]
	],
	ooh: [
		[440, 1020, 2240],
		[370, 870, 2240],
		[300, 870, 2240]
	]
};

/**
 * Crowd built from many single voices, not noise: each voice is a buzzing glottal source with
 * its own pitch, vibrato and pitch contour, shaped by vowel formants, panned somewhere in the
 * stand, then everything goes through a stadium reverb. 'cheer' is "yeaah!" (pitch jumps up,
 * open vowel) with applause; 'ooh' is a falling "oooh" (rounded vowel, pitch sags).
 * @param {AudioContext} c @param {number} at @param {'cheer'|'ooh'} kind
 */
function crowd(c, at, kind) {
	const cheer = kind === 'cheer';
	const t0 = c.currentTime + at;
	const voices = cheer ? 26 : 20;

	// bus → dry + reverb → out
	const bus = c.createGain();
	const out = c.createGain();
	out.gain.value = cheer ? 1.9 : 1.5;
	const wet = c.createConvolver();
	wet.buffer = stadium(c);
	const wetG = c.createGain();
	wetG.gain.value = 0.55;
	const dryG = c.createGain();
	dryG.gain.value = 0.7;
	bus.connect(dryG).connect(out);
	bus.connect(wet).connect(wetG).connect(out);
	out.connect(speakers(c));

	let end = t0;
	for (let v = 0; v < voices; v++) {
		const low = Math.random() < 0.6;
		const f0 = low ? R(105, 165) : R(190, 290);
		const on = t0 + (cheer ? R(0, 0.22) : R(0, 0.15));
		const dur = cheer ? R(1.0, 1.7) : R(0.7, 1.1);
		end = Math.max(end, on + dur);

		const o = c.createOscillator();
		o.type = 'sawtooth';
		if (cheer) {
			// "ye-AAH": starts low, jumps up a fifth or so, settles a bit lower
			o.frequency.setValueAtTime(f0 * 0.82, on);
			o.frequency.exponentialRampToValueAtTime(f0 * R(1.25, 1.45), on + R(0.12, 0.25));
			o.frequency.exponentialRampToValueAtTime(f0 * R(1.05, 1.2), on + dur);
		} else {
			// "oooh": slides down, disappointed
			o.frequency.setValueAtTime(f0 * R(1.15, 1.3), on);
			o.frequency.exponentialRampToValueAtTime(f0 * R(0.72, 0.85), on + dur);
		}
		// vibrato + a little jitter
		const vib = c.createOscillator();
		vib.frequency.value = R(4.5, 7);
		const vibG = c.createGain();
		vibG.gain.value = f0 * R(0.015, 0.035);
		vib.connect(vibG).connect(o.frequency);

		// glottal buzz is bright; soften it before the formants
		const pre = c.createBiquadFilter();
		pre.type = 'lowpass';
		pre.frequency.value = 3200;
		o.connect(pre);

		const env = c.createGain();
		const peak = (cheer ? 0.05 : 0.045) * R(0.6, 1);
		env.gain.setValueAtTime(0.0001, on);
		env.gain.linearRampToValueAtTime(peak, on + R(0.04, 0.12));
		env.gain.setValueAtTime(peak * R(0.7, 1), on + dur * 0.55);
		env.gain.exponentialRampToValueAtTime(0.0001, on + dur);

		const vw = (cheer ? VOWELS.cheer : VOWELS.ooh)[Math.floor(Math.random() * 3)];
		const scale = low ? 1 : 1.12; // smaller vocal tract, higher formants
		[
			[vw[0], 1, 9],
			[vw[1], 0.55, 11],
			[vw[2], 0.22, 13]
		].forEach(([f, a, q]) => {
			const bp = c.createBiquadFilter();
			bp.type = 'bandpass';
			bp.frequency.value = f * scale * R(0.95, 1.05);
			bp.Q.value = q;
			const g = c.createGain();
			g.gain.value = a * 4;
			pre.connect(bp).connect(g).connect(env);
		});

		/** @type {AudioNode} */
		let last = env;
		if (c.createStereoPanner) {
			const pn = c.createStereoPanner();
			pn.pan.value = R(-0.8, 0.8);
			last = env.connect(pn);
		}
		last.connect(bus);

		o.start(on);
		vib.start(on);
		o.stop(on + dur + 0.05);
		vib.stop(on + dur + 0.05);
	}

	// breath of the crowd underneath, so the voices sit in one space
	const n = Math.floor(c.sampleRate * (end - t0 + 0.1));
	const buf = c.createBuffer(1, n, c.sampleRate);
	const d = buf.getChannelData(0);
	for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
	const br = c.createBufferSource();
	br.buffer = buf;
	const bf = c.createBiquadFilter();
	bf.type = 'bandpass';
	bf.frequency.value = cheer ? 1100 : 600;
	bf.Q.value = 0.8;
	const bg = c.createGain();
	bg.gain.setValueAtTime(0.0001, t0);
	bg.gain.linearRampToValueAtTime(cheer ? 0.05 : 0.035, t0 + 0.2);
	bg.gain.exponentialRampToValueAtTime(0.0001, end);
	br.connect(bf).connect(bg).connect(bus);
	br.start(t0);

	if (cheer) {
		// applause: lots of individual claps, densest right after the goal
		for (let k = 0; k < 70; k++) {
			const at2 = at + 0.15 + Math.pow(Math.random(), 1.6) * 1.5;
			noise(c, { at: at2, dur: R(0.008, 0.016), f: R(1200, 2600), q: R(1, 2.5), vol: R(0.03, 0.07), pan: R(-0.8, 0.8) });
		}
	}
}

let lastStep = 0;
/** Hovering a shot: the foot sets the ball, a soft tap on grass. */
export function ballSet() {
	lv = level('hob.ballSet');
	try {
		const now = performance.now();
		if (now - lastStep < 120) return;
		lastStep = now;
		const c = ac();
		if (!c) return;
		thump(c, { f: 140, f2: 90, dur: 0.06, vol: 0.06 });
		noise(c, { dur: 0.05, f: 900, q: 0.6, vol: 0.025, type: 'lowpass' });
	} catch {}
}

/**
 * Penalty: boot on ball, then the net or the keeper's gloves, then the stand reacts.
 * @param {boolean} goal
 * @param {'L'|'M'|'R'} dir shot side, panned
 */
export function penalty(goal, dir) {
	lv = level('hob.penalty');
	try {
		const c = ac();
		if (!c) return;
		const pan = dir === 'L' ? -0.45 : dir === 'R' ? 0.45 : 0;
		// the kick
		thump(c, { f: 160, f2: 70, dur: 0.12, vol: 0.4 });
		noise(c, { dur: 0.03, f: 1800, q: 0.7, vol: 0.16 });
		// flight
		noise(c, { at: 0.03, dur: 0.14, f: 1200, f2: 2600, q: 1.5, vol: 0.035, attack: 0.08, pan });
		if (goal) {
			// ball into the net: soft swish and rattle of the mesh
			noise(c, { at: 0.16, dur: 0.35, f: 2400, f2: 900, q: 0.7, vol: 0.09, attack: 0.02, pan });
			for (let i = 0; i < 5; i++) noise(c, { at: 0.18 + i * 0.045, dur: 0.03, f: R(1500, 3000), q: 3, vol: 0.03, pan });
			crowd(c, 0.28, 'cheer');
		} else {
			// glove slap and the ball parried away
			noise(c, { at: 0.15, dur: 0.025, f: 2600, q: 0.8, vol: 0.22, pan });
			thump(c, { at: 0.15, f: 220, f2: 120, dur: 0.08, vol: 0.2 });
			thump(c, { at: 0.55, f: 130, f2: 90, dur: 0.06, vol: 0.05 });
			crowd(c, 0.25, 'ooh');
		}
	} catch {}
}

/* ───────── TV ───────── */

/**
 * Changing channel: classic analog TV static, the "shhhh" of snow between stations.
 * Flat white noise that cuts in and out hard, with the faint 50 Hz field buzz of a CRT.
 * @param {number} [hiss] seconds of static; matches the on-screen snow (0.32 s), shorter with reduced motion
 */
export function tvZap(hiss = 0.32) {
	lv = level('hob.tvZap');
	try {
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime;
		const n = Math.floor(c.sampleRate * (hiss + 0.03));
		const buf = c.createBuffer(1, n, c.sampleRate);
		const d = buf.getChannelData(0);
		for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
		const src = c.createBufferSource();
		src.buffer = buf;
		const hp = c.createBiquadFilter();
		hp.type = 'highpass';
		hp.frequency.value = 180;
		const lp = c.createBiquadFilter();
		lp.type = 'lowpass';
		lp.frequency.value = 9000;
		const g = c.createGain();
		g.gain.setValueAtTime(0.0001, t0);
		g.gain.linearRampToValueAtTime(0.05, t0 + 0.005);
		g.gain.setValueAtTime(0.05, t0 + hiss);
		g.gain.linearRampToValueAtTime(0.0001, t0 + hiss + 0.02);
		// 50 Hz field flicker riding on the hiss
		const buzz = c.createOscillator();
		buzz.type = 'square';
		buzz.frequency.value = 50;
		const depth = c.createGain();
		depth.gain.value = 0.0075;
		buzz.connect(depth).connect(g.gain);
		src.connect(hp).connect(lp).connect(g).connect(speakers(c));
		src.start(t0);
		buzz.start(t0);
		src.stop(t0 + hiss + 0.03);
		buzz.stop(t0 + hiss + 0.03);
	} catch {}
}

let lastGuide = 0;
/** Hovering the TV guide: a quiet teletext cursor blip. */
export function guideBlip() {
	lv = level('hob.guideBlip');
	try {
		const now = performance.now();
		if (now - lastGuide < 60) return;
		lastGuide = now;
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime;
		const o = c.createOscillator();
		o.type = 'square';
		o.frequency.value = 1320;
		const lp = c.createBiquadFilter();
		lp.type = 'lowpass';
		lp.frequency.value = 2400;
		const g = c.createGain();
		g.gain.setValueAtTime(0.0001, t0);
		g.gain.linearRampToValueAtTime(0.018, t0 + 0.003);
		g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.035);
		o.connect(lp).connect(g).connect(speakers(c));
		o.start(t0);
		o.stop(t0 + 0.05);
	} catch {}
}

/* ───────── Games ───────── */

let lastCase = 0;
/** Hovering a cover in the strip: fingertip on a plastic case. */
export function caseTap() {
	lv = level('hob.caseTap');
	try {
		const now = performance.now();
		if (now - lastCase < 60) return;
		lastCase = now;
		const c = ac();
		if (!c) return;
		noise(c, { dur: 0.012, f: R(3800, 4600), q: 3, vol: 0.06 });
		thump(c, { f: 620, f2: 420, dur: 0.025, vol: 0.03 });
	} catch {}
}

/**
 * A game comes out of its case, timed to the animation (case swap now, disc out at 280 ms).
 * Disc: the case hinge snaps open, the disc pops off the spindle and slides out.
 * Cartridge: a chunky plastic clunk as it is pulled, then it clicks into place.
 * @param {boolean} cart
 */
export function gameOut(cart) {
	lv = level('hob.gameOut');
	try {
		const c = ac();
		if (!c) return;
		if (cart) {
			noise(c, { dur: 0.05, f: 1400, q: 1, vol: 0.08 });
			thump(c, { f: 260, f2: 160, dur: 0.06, vol: 0.12 });
			noise(c, { at: 0.28, dur: 0.22, f: 900, f2: 1500, q: 1, vol: 0.05, attack: 0.06 });
			noise(c, { at: 0.5, dur: 0.015, f: 3000, q: 3, vol: 0.16 });
			thump(c, { at: 0.5, f: 420, f2: 260, dur: 0.05, vol: 0.12 });
		} else {
			// hinge snap
			noise(c, { dur: 0.014, f: 3200, q: 3, vol: 0.3 });
			thump(c, { f: 520, f2: 300, dur: 0.04, vol: 0.14 });
			noise(c, { at: 0.02, dur: 0.06, f: 1800, q: 0.8, vol: 0.04 });
			// disc off the spindle
			noise(c, { at: 0.28, dur: 0.01, f: 5200, q: 4, vol: 0.24 });
			// slides out: smooth plastic on plastic, a faint ring of the disc at the end
			noise(c, { at: 0.3, dur: 0.45, f: 2200, f2: 3400, q: 1.6, vol: 0.09, attack: 0.12 });
			metal(c, { at: 0.72, f: 1900, vol: 0.02, dur: 0.5 });
		}
	} catch {}
}

/** Eject: the game goes back and the case shuts. */
export function gameBack() {
	lv = level('hob.gameBack');
	try {
		const c = ac();
		if (!c) return;
		noise(c, { dur: 0.16, f: 3000, f2: 1800, q: 1.4, vol: 0.045, attack: 0.04 });
		noise(c, { at: 0.17, dur: 0.016, f: 2800, q: 3, vol: 0.26 });
		thump(c, { at: 0.17, f: 380, f2: 220, dur: 0.05, vol: 0.12 });
	} catch {}
}

/* ───────── Keyboard ───────── */

/** Generic hover tick for option buttons (same fingertip-on-plastic as the game covers). */
export const hoverTick = caseTap;

/**
 * The empty case lands on the desk. Aluminium is heavy and rings, acrylic knocks bright.
 * @param {'black'|'white'|'lime'} k
 */
export function kbCase(k) {
	lv = level('hob.kbCase.' + (k === 'black' || k === 'white' ? k : 'other'));
	try {
		const c = ac();
		if (!c) return;
		if (k === 'black') {
			thump(c, { f: 105, f2: 60, dur: 0.18, vol: 0.32 });
			metal(c, { at: 0.005, f: 860, vol: 0.05, dur: 0.5 });
		} else if (k === 'white') {
			thump(c, { f: 170, f2: 100, dur: 0.12, vol: 0.26 });
			noise(c, { dur: 0.04, f: 1200, q: 0.8, vol: 0.1 });
		} else {
			thump(c, { f: 260, f2: 170, dur: 0.09, vol: 0.22 });
			noise(c, { dur: 0.03, f: 2600, q: 1.2, vol: 0.14 });
		}
	} catch {}
}

/**
 * 27 switches snap into the plate, quick at first, then the last few one by one.
 * @param {'linear'|'tactile'|'clicky'} k
 */
export function kbSwitches(k) {
	lv = level('hob.kbSwitches');
	try {
		const c = ac();
		if (!c) return;
		const f = k === 'clicky' ? 4200 : k === 'tactile' ? 3000 : 2200;
		let at = 0;
		for (let i = 0; i < 27; i++) {
			noise(c, { at, dur: 0.01, f: f * R(0.9, 1.1), q: 3, vol: R(0.05, 0.09), pan: R(-0.4, 0.4) });
			at += 0.012 + Math.pow(i / 26, 3) * 0.06 + R(0, 0.01);
		}
		thump(c, { at, f: 180, f2: 110, dur: 0.06, vol: 0.1 });
	} catch {}
}

/** One brush stroke of lube on a switch (called as each switch gets done). */
export function kbBrush() {
	lv = level('hob.kbBrush');
	try {
		const c = ac();
		if (!c) return;
		noise(c, { dur: R(0.06, 0.09), f: R(1300, 1700), f2: 700, q: 1.1, vol: 0.05, attack: 0.02, pan: R(-0.3, 0.3) });
	} catch {}
}

/** All lubed: the brush goes back in the jar. */
export function kbLubeDone() {
	lv = level('hob.kbLubeDone');
	try {
		const c = ac();
		if (!c) return;
		metal(c, { f: 1500, vol: 0.05, dur: 0.3 });
		thump(c, { f: 300, f2: 200, dur: 0.05, vol: 0.08 });
	} catch {}
}

/** Keycaps pressed onto the stems, row by row. */
export function kbCaps() {
	lv = level('hob.kbCaps');
	try {
		const c = ac();
		if (!c) return;
		let at = 0;
		for (let i = 0; i < 27; i++) {
			thump(c, { at, f: R(280, 340), f2: 200, dur: 0.03, vol: 0.06 });
			noise(c, { at, dur: 0.012, f: 1600, q: 1, vol: 0.04 });
			at += i === 9 || i === 18 ? 0.09 : R(0.018, 0.03);
		}
	} catch {}
}

/**
 * One keystroke, voiced by the switch type the visitor picked (ported from the keyboard module).
 * @param {'linear'|'tactile'|'clicky'} sw
 * @param {boolean} space the spacebar is bigger and lower
 * @param {number} [vol] loudness factor (1 = the keyboard module; the home page keypad uses less)
 */
export function keyClick(sw, space, vol = 1) {
	lv = level('hob.keyClick.' + (space ? 'space' : sw));
	try {
		const c = ac();
		if (!c) return;
		const t = c.currentTime + 0.005;
		const out = c.createGain();
		out.gain.value = 0.55 * vol;
		out.connect(speakers(c));
		/** @param {BiquadFilterType} type @param {number} freq @param {number} q @param {number} dur @param {number} gain @param {number} at */
		const burst = (type, freq, q, dur, gain, at) => {
			const len = Math.max(1, Math.floor(c.sampleRate * dur));
			const buf = c.createBuffer(1, len, c.sampleRate);
			const d = buf.getChannelData(0);
			for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
			const src = c.createBufferSource();
			src.buffer = buf;
			const f = c.createBiquadFilter();
			f.type = type;
			f.frequency.value = freq;
			f.Q.value = q;
			const g = c.createGain();
			g.gain.value = gain;
			src.connect(f).connect(g).connect(out);
			src.start(t + at);
		};
		/** @param {number} freq @param {number} dur @param {number} gain @param {number} at */
		const tone = (freq, dur, gain, at) => {
			const o = c.createOscillator();
			o.type = 'sine';
			o.frequency.setValueAtTime(freq, t + at);
			o.frequency.exponentialRampToValueAtTime(freq * 0.6, t + at + dur);
			const g = c.createGain();
			g.gain.setValueAtTime(gain, t + at);
			g.gain.exponentialRampToValueAtTime(0.001, t + at + dur);
			o.connect(g).connect(out);
			o.start(t + at);
			o.stop(t + at + dur + 0.02);
		};
		const k = space ? 0.7 : 0.92 + Math.random() * 0.16;
		if (sw === 'linear') {
			burst('lowpass', 650 * k, 0.8, 0.07, 1.0, 0);
			tone(130 * k, 0.08, 0.4, 0);
		} else if (sw === 'tactile') {
			burst('bandpass', 1500 * k, 1.3, 0.035, 0.9, 0);
			tone(330 * k, 0.05, 0.25, 0);
			burst('lowpass', 900 * k, 0.7, 0.045, 0.45, 0.022);
		} else {
			burst('highpass', 3600 * k, 0.9, 0.014, 1.0, 0);
			burst('bandpass', 1300 * k, 1, 0.035, 0.35, 0.004);
			burst('highpass', 4300 * k, 0.9, 0.012, 0.7, 0.03);
		}
	} catch {}
}

/** "New switches came out": the till opens. Again. */
export function kaChing() {
	lv = level('hob.kaChing');
	try {
		const c = ac();
		if (!c) return;
		noise(c, { dur: 0.05, f: 2500, q: 2, vol: 0.12 });
		metal(c, { at: 0.04, f: 2100, vol: 0.09, dur: 0.6 });
		metal(c, { at: 0.12, f: 2650, vol: 0.08, dur: 0.8 });
		noise(c, { at: 0.18, dur: 0.22, f: 600, f2: 300, q: 0.7, vol: 0.08, attack: 0.03 });
		thump(c, { at: 0.38, f: 120, f2: 70, dur: 0.12, vol: 0.2 });
	} catch {}
}

/* ───────── Chess ───────── */

/** Wooden piece set down on the board; a capture knocks twice. */
export function chessMove(capture = false) {
	lv = level('hob.chessMove');
	try {
		const c = ac();
		if (!c) return;
		const f = R(520, 640);
		thump(c, { f, f2: f * 0.6, dur: 0.07, vol: 0.16 });
		noise(c, { dur: 0.03, f: 2600, q: 2, vol: 0.05 });
		if (capture) {
			thump(c, { at: 0.06, f: f * 0.8, f2: f * 0.5, dur: 0.08, vol: 0.13 });
			noise(c, { at: 0.06, dur: 0.03, f: 2200, q: 2, vol: 0.04 });
		}
	} catch {}
}

/** Picked up: tiny felt scrape. */
export function chessLift() {
	lv = level('hob.chessLift');
	try {
		const c = ac();
		if (!c) return;
		noise(c, { dur: 0.05, f: 1800, f2: 3000, q: 1.5, vol: 0.025 });
	} catch {}
}

/** Wrong idea: a dry low "hm". */
export function chessNope() {
	lv = level('hob.chessNope');
	try {
		const c = ac();
		if (!c) return;
		thump(c, { f: 200, f2: 150, dur: 0.18, vol: 0.12 });
		thump(c, { at: 0.14, f: 160, f2: 120, dur: 0.2, vol: 0.1 });
	} catch {}
}

/** Mate: the king tips over (two knocks and a roll), then a short bright chord. */
export function chessMate() {
	lv = level('hob.chessMate');
	try {
		const c = ac();
		if (!c) return;
		thump(c, { at: 0.05, f: 480, f2: 300, dur: 0.09, vol: 0.14 });
		thump(c, { at: 0.16, f: 420, f2: 260, dur: 0.09, vol: 0.1 });
		noise(c, { at: 0.2, dur: 0.25, f: 1400, f2: 700, q: 1.2, vol: 0.03 });
		[523.25, 659.25, 783.99].forEach((f, i) => {
			const t0 = c.currentTime + 0.42 + i * 0.05;
			const o = c.createOscillator();
			o.type = 'triangle';
			o.frequency.value = f;
			const g = c.createGain();
			g.gain.setValueAtTime(0.0001, t0);
			g.gain.linearRampToValueAtTime(0.05, t0 + 0.01);
			g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6);
			o.connect(g).connect(speakers(c));
			o.start(t0);
			o.stop(t0 + 0.65);
		});
	} catch {}
}
