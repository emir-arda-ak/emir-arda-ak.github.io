import { isMuted, track } from './sound.svelte.js';
import { level } from '$lib/sound-levels.js';

/**
 * Tiny Web Audio sound effects. No files, no autoplay.
 * Browsers allow audio only after the visitor interacted with the site; until then (e.g. a hover
 * right after landing) every sound is a silent no-op, which also avoids console warnings.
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

let ctx;
function allowed() {
	const nav = /** @type {any} */ (navigator);
	if (nav.getAutoplayPolicy?.('audiocontext') === 'allowed') return true;
	return !nav.userActivation || nav.userActivation.hasBeenActive;
}
function ac() {
	if (!allowed()) return null;
	const AC = window.AudioContext || window.webkitAudioContext;
	if (!AC) return null;
	if (isMuted()) return null;
	ctx ??= track(new AC());
	if (ctx.state === 'suspended') ctx.resume();
	return ctx;
}

/** Paper tearing (poster wall). */
export function tearSound() {
	lv = level('sfx.tearSound');
	try {
		const c = ac();
		if (!c) return;
		const sr = c.sampleRate, dur = 0.62, n = Math.floor(sr * dur);
		const buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0);
		let g = 0, lp = 0;
		for (let i = 0; i < n; i++) {
			const t = i / n;
			if (Math.random() < (t < 0.12 ? 0.002 : 0.012)) g = 0.4 + Math.random() * 0.9;
			g *= 0.9975;
			const env = t < 0.1 ? (t / 0.1) * 0.35 : t < 0.16 ? 1 : Math.pow(1 - (t - 0.16) / 0.84, 1.6);
			const w = Math.random() * 2 - 1;
			lp += (w - lp) * 0.55;
			d[i] = (w * 0.55 + lp * 0.45) * (0.25 + g) * env;
		}
		const src = c.createBufferSource();
		src.buffer = buf;
		const bp = c.createBiquadFilter();
		bp.type = 'bandpass';
		bp.Q.value = 0.7;
		const now = c.currentTime;
		bp.frequency.setValueAtTime(1800, now);
		bp.frequency.linearRampToValueAtTime(3600, now + 0.12);
		bp.frequency.exponentialRampToValueAtTime(1300, now + dur);
		const hp = c.createBiquadFilter();
		hp.type = 'highpass';
		hp.frequency.value = 350;
		const gain = c.createGain();
		gain.gain.value = 0.45;
		src.connect(bp).connect(hp).connect(gain).connect(speakers(c));
		src.start(now);
	} catch {}
}

let lastPeel = 0;
/**
 * Poster corner lifts on hover: a short dry crinkle of paper coming off the wall
 * (timed to the 0.2 s peel). Quiet, and sweeping across posters never stacks up.
 */
export function peelSound() {
	lv = level('sfx.peelSound');
	try {
		const now = performance.now();
		if (now - lastPeel < 90) return;
		lastPeel = now;
		const c = ac();
		if (!c) return;
		const sr = c.sampleRate, dur = 0.2, n = Math.floor(sr * dur);
		const buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0);
		let g = 0;
		for (let i = 0; i < n; i++) {
			const t = i / n;
			// sparse crackle grains over a soft bed, swelling as the corner bends
			if (Math.random() < 0.006 + 0.01 * t) g = 0.5 + Math.random() * 0.8;
			g *= 0.985;
			const env = t < 0.25 ? t / 0.25 : Math.pow(1 - (t - 0.25) / 0.75, 1.4);
			d[i] = (Math.random() * 2 - 1) * (0.18 + g) * env;
		}
		const src = c.createBufferSource();
		src.buffer = buf;
		src.playbackRate.value = 0.9 + Math.random() * 0.2;
		const bp = c.createBiquadFilter();
		bp.type = 'bandpass';
		bp.Q.value = 0.8;
		const t0 = c.currentTime;
		bp.frequency.setValueAtTime(2200, t0);
		bp.frequency.linearRampToValueAtTime(3400, t0 + dur);
		const hp = c.createBiquadFilter();
		hp.type = 'highpass';
		hp.frequency.value = 900;
		const gain = c.createGain();
		gain.gain.value = 0.35;
		src.connect(bp).connect(hp).connect(gain).connect(speakers(c));
		src.start(t0);
	} catch {}
}

let lastCover = 0;
/**
 * The manual on the home page: on hover the cover lifts a little. A soft cardboard flex,
 * then the first page flutters once, matching the manual's own page-turn rustle.
 */
export function coverSound() {
	lv = level('sfx.coverSound');
	try {
		const now = performance.now();
		if (now - lastCover < 250) return;
		lastCover = now;
		const c = ac();
		if (!c) return;
		const sr = c.sampleRate, t0 = c.currentTime;
		/** @param {number} at @param {number} dur @param {number} f1 @param {number} f2 @param {number} vol @param {number} smooth */
		const swish = (at, dur, f1, f2, vol, smooth) => {
			const n = Math.floor(sr * dur), buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0);
			let last = 0;
			for (let i = 0; i < n; i++) {
				last = last * smooth + (Math.random() * 2 - 1) * (1 - smooth);
				d[i] = last;
			}
			const src = c.createBufferSource();
			src.buffer = buf;
			const bp = c.createBiquadFilter();
			bp.type = 'bandpass';
			bp.Q.value = 0.9;
			bp.frequency.setValueAtTime(f1, t0 + at);
			bp.frequency.exponentialRampToValueAtTime(f2, t0 + at + dur);
			const g = c.createGain();
			g.gain.setValueAtTime(0.0001, t0 + at);
			g.gain.linearRampToValueAtTime(vol, t0 + at + dur * 0.35);
			g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
			src.connect(bp).connect(g).connect(speakers(c));
			src.start(t0 + at);
		};
		swish(0, 0.18, 380, 700, 0.5, 0.7); // cover board flexing
		swish(0.07, 0.22, 1400, 2600, 0.3, 0.5); // first page lifts with it
		// tiny paper tick as the page edge lets go
		const n = Math.floor(sr * 0.008), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
		for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
		const s2 = c.createBufferSource();
		s2.buffer = b;
		const hp = c.createBiquadFilter();
		hp.type = 'highpass';
		hp.frequency.value = 3000;
		const g2 = c.createGain();
		g2.gain.value = 0.12;
		s2.connect(hp).connect(g2).connect(speakers(c));
		s2.start(t0 + 0.2);
	} catch {}
}

/**
 * The hero logo knob clicks one detent: a bright latch tick and a lower catch right after.
 */
export function knobClick() {
	lv = level('sfx.knobClick');
	try {
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime;
		[0, 0.045].forEach((at, k) => {
			const n = Math.floor(c.sampleRate * 0.012), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
			for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
			const s = c.createBufferSource();
			s.buffer = b;
			const f = c.createBiquadFilter();
			f.type = 'bandpass';
			f.frequency.value = k ? 2600 : 3400;
			f.Q.value = 2;
			const g = c.createGain();
			g.gain.value = k ? 0.35 : 0.5;
			s.connect(f).connect(g).connect(speakers(c));
			s.start(t0 + at);
			const o = c.createOscillator();
			o.frequency.setValueAtTime(k ? 180 : 240, t0 + at);
			o.frequency.exponentialRampToValueAtTime(90, t0 + at + 0.05);
			const og = c.createGain();
			og.gain.setValueAtTime(0.25, t0 + at);
			og.gain.exponentialRampToValueAtTime(0.0001, t0 + at + 0.06);
			o.connect(og).connect(speakers(c));
			o.start(t0 + at);
			o.stop(t0 + at + 0.07);
		});
	} catch {}
}

/**
 * One soft tap: a short, low-passed click with a little pitched body so it reads as a key, not a
 * hiss. Shared by the quiet UI clicks below; each passes its own colour.
 * @param {{ lp: number, f1: number, f2: number, vol: number, body: number }} o
 */
function softTap({ lp: cut, f1, f2, vol, body }) {
	const c = ac();
	if (!c) return;
	const t0 = c.currentTime;
	const sr = c.sampleRate, n = Math.floor(sr * 0.01);
	const b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
	for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5);
	const s = c.createBufferSource();
	s.buffer = b;
	const lp = c.createBiquadFilter();
	lp.type = 'lowpass';
	lp.frequency.value = cut;
	const g = c.createGain();
	g.gain.value = vol;
	s.connect(lp).connect(g).connect(speakers(c));
	s.start(t0);
	const o = c.createOscillator();
	o.frequency.setValueAtTime(f1, t0);
	o.frequency.exponentialRampToValueAtTime(f2, t0 + 0.03);
	const og = c.createGain();
	og.gain.setValueAtTime(body, t0);
	og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.035);
	o.connect(og).connect(speakers(c));
	o.start(t0);
	o.stop(t0 + 0.04);
}

let lastNav = 0;
/**
 * The case section index (CaseNav): one soft, low tap, like pressing a felt key. Deliberately
 * single, short and darker than the knob click, because it sits next to running text and gets
 * clicked repeatedly while reading.
 */
export function navClick() {
	lv = level('sfx.navClick');
	try {
		const now = performance.now();
		if (now - lastNav < 80) return;
		lastNav = now;
		softTap({ lp: 1800, f1: 320, f2: 180, vol: 0.12, body: 0.04 });
	} catch {}
}

let lastSlide = 0;
/**
 * Case carousels and the full-screen viewer: one slide on. The same soft tap as the section index,
 * a touch lighter and lower, because arrows, keys and swipes get pressed many times in a row.
 */
export function slideClick() {
	lv = level('sfx.slideClick');
	try {
		const now = performance.now();
		if (now - lastSlide < 80) return;
		lastSlide = now;
		softTap({ lp: 1500, f1: 260, f2: 150, vol: 0.1, body: 0.035 });
	} catch {}
}

/** Light bulb: 'flicker' | 'pop' | 'screw' | 'on'. */
export function bulbSound(kind) {
	lv = level('sfx.bulbSound.' + kind);
	try {
		const c = ac();
		if (!c) return;
		const now = c.currentTime;
		const noise = (at, dur, f, q, vol, type = 'bandpass') => {
			const n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
			for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
			const s = c.createBufferSource();
			s.buffer = b;
			const fl = c.createBiquadFilter();
			fl.type = type;
			fl.frequency.value = f;
			fl.Q.value = q;
			const g = c.createGain();
			g.gain.value = vol;
			s.connect(fl).connect(g).connect(speakers(c));
			s.start(now + at);
		};
		const tone = (at, f, dur, vol, type = 'sine') => {
			const o = c.createOscillator();
			o.type = type;
			o.frequency.setValueAtTime(f, now + at);
			const g = c.createGain();
			g.gain.setValueAtTime(vol, now + at);
			g.gain.exponentialRampToValueAtTime(0.0001, now + at + dur);
			o.connect(g).connect(speakers(c));
			o.start(now + at);
			o.stop(now + at + dur + 0.02);
		};
		if (kind === 'flicker') [0, 0.09, 0.21, 0.29, 0.4].forEach((t) => { noise(t, 0.03, 2500, 2, 0.35); tone(t, 100, 0.06, 0.05, 'sawtooth'); });
		if (kind === 'pop') {
			noise(0, 0.09, 2200, 0.6, 1.1, 'highpass');
			tone(0, 140, 0.18, 0.5);
			for (let k = 0; k < 6; k++) tone(0.04 + Math.random() * 0.25, 2600 + Math.random() * 3800, 0.12 + Math.random() * 0.12, 0.12);
		}
		if (kind === 'screw') [0, 0.11, 0.22].forEach((t) => noise(t, 0.06, 4200, 6, 0.25));
		if (kind === 'on') { tone(0, 1760, 0.35, 0.18); tone(0, 60, 0.5, 0.08, 'sawtooth'); }
	} catch {}
}

/* ───────── Site-wide hover tick ───────── */

let lastTick = 0;
/**
 * The default hover sound for buttons and links: one short, dry tick, like a key on a label
 * printer. Deliberately tiny and quiet so it never competes with the signature sounds.
 */
export function hoverTick() {
	lv = level('sfx.hoverTick');
	try {
		const now = performance.now();
		if (now - lastTick < 40) return;
		lastTick = now;
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime;
		const sr = c.sampleRate, n = Math.floor(sr * 0.012);
		const b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
		for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
		const s = c.createBufferSource();
		s.buffer = b;
		const bp = c.createBiquadFilter();
		bp.type = 'bandpass';
		bp.frequency.value = 2900 + Math.random() * 400;
		bp.Q.value = 2.2;
		const g = c.createGain();
		g.gain.value = 0.22;
		s.connect(bp).connect(g).connect(speakers(c));
		s.start(t0);
		// a whisper of body so it is a tick, not a hiss
		const o = c.createOscillator();
		o.frequency.setValueAtTime(900, t0);
		o.frequency.exponentialRampToValueAtTime(500, t0 + 0.02);
		const og = c.createGain();
		og.gain.setValueAtTime(0.025, t0);
		og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.025);
		o.connect(og).connect(speakers(c));
		o.start(t0);
		o.stop(t0 + 0.03);
	} catch {}
}

let lastSpin = 0;
/**
 * The hero knob's wheel of fortune: one detent passing the flapper. A short wooden tick with a
 * little body, still below the knob click, because it comes up to ~18 times a second.
 */
export function spinTick() {
	lv = level('sfx.spinTick');
	try {
		const now = performance.now();
		if (now - lastSpin < 25) return;
		lastSpin = now;
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime;
		const sr = c.sampleRate, n = Math.floor(sr * 0.008);
		const b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
		for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
		const s = c.createBufferSource();
		s.buffer = b;
		const bp = c.createBiquadFilter();
		bp.type = 'bandpass';
		bp.frequency.value = 1900 + Math.random() * 300;
		bp.Q.value = 1.6;
		const g = c.createGain();
		g.gain.value = 0.3;
		s.connect(bp).connect(g).connect(speakers(c));
		s.start(t0);
		// the flapper hitting a peg: a short knock under the click
		const o = c.createOscillator();
		o.frequency.setValueAtTime(420, t0);
		o.frequency.exponentialRampToValueAtTime(160, t0 + 0.03);
		const og = c.createGain();
		og.gain.setValueAtTime(0.12, t0);
		og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.035);
		o.connect(og).connect(speakers(c));
		o.start(t0);
		o.stop(t0 + 0.04);
	} catch {}
}

let lastCoin = 0;
/**
 * EmirPoints rain: a monogram coin hits the floor. A tiny metallic clink (two inharmonic partials);
 * throttled, so a jackpot of hundreds of coins stays a shimmer, not a wall.
 */
export function coinClink() {
	lv = level('sfx.coinClink');
	try {
		const now = performance.now();
		if (now - lastCoin < 35) return;
		lastCoin = now;
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime;
		const f = 2300 + Math.random() * 900;
		[1, 1.58].forEach((m, i) => {
			const o = c.createOscillator();
			o.type = 'sine';
			o.frequency.value = f * m;
			const g = c.createGain();
			g.gain.setValueAtTime(i ? 0.025 : 0.05, t0);
			g.gain.exponentialRampToValueAtTime(0.0001, t0 + (i ? 0.05 : 0.09));
			o.connect(g).connect(speakers(c));
			o.start(t0);
			o.stop(t0 + 0.1);
		});
	} catch {}
}

/** EmirPoints jackpot: a short 8-bit fanfare, square waves, up an arpeggio and a held top note. */
export function jackpotFanfare() {
	lv = level('sfx.jackpotFanfare');
	try {
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime + 0.02;
		const notes = [
			[523.25, 0, 0.09],
			[659.25, 0.09, 0.09],
			[783.99, 0.18, 0.09],
			[1046.5, 0.27, 0.12],
			[783.99, 0.42, 0.08],
			[1046.5, 0.5, 0.5]
		];
		const out = c.createGain();
		out.gain.value = 0.06;
		const lp = c.createBiquadFilter();
		lp.type = 'lowpass';
		lp.frequency.value = 3200;
		out.connect(lp).connect(speakers(c));
		for (const [f, at, d] of notes) {
			const o = c.createOscillator();
			o.type = 'square';
			o.frequency.value = f;
			const g = c.createGain();
			g.gain.setValueAtTime(0, t0 + at);
			g.gain.linearRampToValueAtTime(1, t0 + at + 0.005);
			g.gain.setValueAtTime(1, t0 + at + d - 0.03);
			g.gain.linearRampToValueAtTime(0, t0 + at + d);
			o.connect(g).connect(out);
			o.start(t0 + at);
			o.stop(t0 + at + d + 0.01);
		}
	} catch {}
}

/**
 * The mute switch. 'slap': a strip of gaffer tape slapped over the speaker (a dull thud plus a
 * sticky crackle). These are the last sounds before the silence. 'rip': the tape torn back off,
 * a short rising rasp, the first sound after it.
 * @param {'slap' | 'rip'} kind
 */
export function tapeSound(kind) {
	lv = level('sfx.tapeSound.' + kind);
	try {
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime + 0.005;
		const sr = c.sampleRate;
		if (kind === 'slap') {
			const n = Math.floor(sr * 0.07), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
			for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4) * (i < sr * 0.004 ? 1.6 : 1);
			const s = c.createBufferSource();
			s.buffer = b;
			const lp = c.createBiquadFilter();
			lp.type = 'lowpass';
			lp.frequency.value = 1400;
			const g = c.createGain();
			g.gain.value = 0.42;
			s.connect(lp).connect(g).connect(speakers(c));
			s.start(t0);
			// the adhesive settling: a few tiny high crackles right after the hit
			for (let k = 0; k < 4; k++) {
				const m = Math.floor(sr * 0.006), cb = c.createBuffer(1, m, sr), cd = cb.getChannelData(0);
				for (let i = 0; i < m; i++) cd[i] = (Math.random() * 2 - 1) * (1 - i / m);
				const cs = c.createBufferSource();
				cs.buffer = cb;
				const hp = c.createBiquadFilter();
				hp.type = 'highpass';
				hp.frequency.value = 3500;
				const cg = c.createGain();
				cg.gain.value = 0.08;
				cs.connect(hp).connect(cg).connect(speakers(c));
				cs.start(t0 + 0.03 + k * 0.022 + Math.random() * 0.01);
			}
			return;
		}
		const dur = 0.34, n = Math.floor(sr * dur), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
		for (let i = 0; i < n; i++) {
			const t = i / n;
			// rasp: noise chopped into fast irregular grains, louder in the middle of the pull
			const grain = Math.random() < 0.35 ? 1 : 0.25;
			d[i] = (Math.random() * 2 - 1) * grain * Math.sin(Math.PI * Math.min(1, t * 1.25));
		}
		const s = c.createBufferSource();
		s.buffer = b;
		const bp = c.createBiquadFilter();
		bp.type = 'bandpass';
		bp.Q.value = 1.1;
		bp.frequency.setValueAtTime(1100, t0);
		bp.frequency.exponentialRampToValueAtTime(4200, t0 + dur);
		const g = c.createGain();
		g.gain.value = 0.3;
		s.connect(bp).connect(g).connect(speakers(c));
		s.start(t0);
	} catch {}
}

/**
 * Work page toggle. 'mess': the posters go back up on the wall in a heap, a burst of paper crinkles.
 * 'tidy': the list squares them up, two dry taps of a paper stack on a table.
 * @param {'mess' | 'tidy'} kind
 */
export function paperSound(kind) {
	lv = level('sfx.paperSound.' + kind);
	try {
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime + 0.01;
		const sr = c.sampleRate;
		const out = c.createGain();
		out.gain.value = 0.35;
		out.connect(speakers(c));
		/** one short filtered noise burst @param {number} at @param {number} dur @param {number} f @param {number} g */
		const burst = (at, dur, f, g) => {
			const n = Math.floor(sr * dur), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
			for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.5);
			const s = c.createBufferSource();
			s.buffer = b;
			const bp = c.createBiquadFilter();
			bp.type = 'bandpass';
			bp.frequency.value = f;
			bp.Q.value = 0.9;
			const gn = c.createGain();
			gn.gain.value = g;
			s.connect(bp).connect(gn).connect(out);
			s.start(t0 + at);
		};
		if (kind === 'mess') {
			// crumple and scatter: a dense run of crinkles that thins out
			for (let i = 0; i < 9; i++) burst(i * 0.032 + Math.random() * 0.02, 0.03 + Math.random() * 0.04, 1800 + Math.random() * 2600, 0.5 - i * 0.04);
		} else {
			// a stack tapped square: two low, dry knocks
			burst(0, 0.05, 520, 0.9);
			burst(0.11, 0.06, 440, 0.75);
		}
	} catch {}
}

/**
 * Page transition: the diagonal shutter shuts. One short, dry mechanical clack (a low thud of
 * filtered noise plus a click on top), quiet, because it plays on every page change.
 */
export function shutterClack() {
	lv = level('sfx.shutterClack');
	try {
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime;
		const sr = c.sampleRate, n = Math.floor(sr * 0.05);
		const b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
		for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5);
		const s = c.createBufferSource();
		s.buffer = b;
		const lp = c.createBiquadFilter();
		lp.type = 'lowpass';
		lp.frequency.value = 900;
		const g = c.createGain();
		g.gain.value = 0.16;
		s.connect(lp).connect(g).connect(speakers(c));
		s.start(t0);
		const o = c.createOscillator();
		o.frequency.setValueAtTime(1800, t0);
		o.frequency.exponentialRampToValueAtTime(700, t0 + 0.015);
		const og = c.createGain();
		og.gain.setValueAtTime(0.04, t0);
		og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.02);
		o.connect(og).connect(speakers(c));
		o.start(t0);
		o.stop(t0 + 0.03);
	} catch {}
}

let lastLevel = 0;
/**
 * The spirit level on the About photo: the bubble settles back in the middle. One soft glassy
 * tick, quieter than the hover tick.
 */
export function levelTick() {
	lv = level('sfx.levelTick');
	try {
		const now = performance.now();
		if (now - lastLevel < 300) return;
		lastLevel = now;
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime;
		const o = c.createOscillator();
		o.type = 'sine';
		o.frequency.setValueAtTime(1500, t0);
		o.frequency.exponentialRampToValueAtTime(1050, t0 + 0.05);
		const g = c.createGain();
		g.gain.setValueAtTime(0.05, t0);
		g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
		o.connect(g).connect(speakers(c));
		o.start(t0);
		o.stop(t0 + 0.1);
	} catch {}
}

const HOVERABLE = 'button, [role="button"], a[href], summary, label[for]';

/**
 * One delegated listener for the whole site: a mouse entering any button or link gets the tick.
 * Skips touch and pen (no hover there), disabled controls, the skip link, and anything inside
 * [data-sfx] (elements with their own hover sound use data-sfx="own"; "off" silences a region).
 * @returns {() => void} remove the listener
 */
export function installHoverSounds() {
	/** @param {PointerEvent} e */
	const over = (e) => {
		if (e.pointerType !== 'mouse') return;
		const el = /** @type {Element|null} */ (e.target instanceof Element ? e.target.closest(HOVERABLE) : null);
		if (!el) return;
		// moving between children of the same control is not a new hover
		if (e.relatedTarget instanceof Node && el.contains(e.relatedTarget)) return;
		if (el.closest('[data-sfx]') || el.matches('.skip, :disabled, [aria-disabled="true"]')) return;
		hoverTick();
	};
	document.addEventListener('pointerover', over, { passive: true });
	return () => document.removeEventListener('pointerover', over);
}

/**
 * Thermal receipt printer: a stepper motor chirping once per line plus a faint feed hum.
 * `steps` bursts spread over `dur` seconds (matches the paper's stepped feed).
 */
export function printSound(steps = 20, dur = 1.8) {
	lv = level('sfx.printSound');
	try {
		const c = ac();
		if (!c) return;
		const now = c.currentTime + 0.02;
		const sr = c.sampleRate;
		const out = c.createGain();
		out.gain.value = 0.55;
		out.connect(speakers(c));
		// feed hum
		const hum = c.createOscillator();
		hum.type = 'sawtooth';
		hum.frequency.value = 118;
		const humLp = c.createBiquadFilter();
		humLp.type = 'lowpass';
		humLp.frequency.value = 420;
		const humG = c.createGain();
		humG.gain.setValueAtTime(0, now);
		humG.gain.linearRampToValueAtTime(0.05, now + 0.05);
		humG.gain.setValueAtTime(0.05, now + dur - 0.06);
		humG.gain.linearRampToValueAtTime(0, now + dur);
		hum.connect(humLp).connect(humG).connect(out);
		hum.start(now);
		hum.stop(now + dur + 0.05);
		// one buzzy "zzt" per printed line
		const len = Math.floor(sr * 0.05);
		const buf = c.createBuffer(1, len, sr), d = buf.getChannelData(0);
		for (let i = 0; i < len; i++) {
			const t = i / len;
			const saw = ((i * 2300) / sr) % 1;
			d[i] = ((Math.random() * 2 - 1) * 0.55 + (saw * 2 - 1) * 0.45) * Math.pow(1 - t, 2.2) * Math.min(1, t * 40);
		}
		const step = dur / steps;
		for (let s = 0; s < steps; s++) {
			const src = c.createBufferSource();
			src.buffer = buf;
			src.playbackRate.value = 0.92 + Math.random() * 0.16;
			const bp = c.createBiquadFilter();
			bp.type = 'bandpass';
			bp.frequency.value = 2400;
			bp.Q.value = 1.1;
			const g = c.createGain();
			g.gain.value = 0.32 + Math.random() * 0.08;
			src.connect(bp).connect(g).connect(out);
			src.start(now + s * step);
		}
	} catch {}
}

/** Civil-protection siren winding up while a button is held (404). p = 0..1. */
let siren = null;
export function sirenStart() {
	lv = level('sfx.sirenStart');
	try {
		const c = ac();
		if (!c || siren) return;
		const o = c.createOscillator();
		o.type = 'sawtooth';
		o.frequency.value = 180;
		const f = c.createBiquadFilter();
		f.type = 'lowpass';
		f.frequency.value = 900;
		const g = c.createGain();
		g.gain.setValueAtTime(0.0001, c.currentTime);
		g.gain.linearRampToValueAtTime(0.03, c.currentTime + 0.15);
		o.connect(f).connect(g).connect(speakers(c));
		o.start();
		siren = { o, g, f };
	} catch {}
}
/** @param {number} p */
export function sirenSet(p) {
	if (!siren || !ctx) return;
	const t = ctx.currentTime;
	siren.o.frequency.setTargetAtTime(180 + 520 * p, t, 0.05);
	siren.f.frequency.setTargetAtTime(900 + 1600 * p, t, 0.05);
	siren.g.gain.setTargetAtTime(0.03 + 0.04 * p, t, 0.08);
}
/** Release: the pitch sags like a hand siren running down. */
export function sirenStop() {
	if (!siren || !ctx) return;
	const { o, g } = siren;
	siren = null;
	try {
		const t = ctx.currentTime;
		o.frequency.cancelScheduledValues(t);
		o.frequency.setTargetAtTime(90, t, 0.25);
		g.gain.cancelScheduledValues(t);
		g.gain.setTargetAtTime(0.0001, t, 0.18);
		o.stop(t + 1);
	} catch {}
}

/** The shell company's stamp on the certificate: a dull thump of rubber on paper (noise through a low pass, a low drop). */
export function stampThud() {
	lv = level('sfx.stampThud');
	try {
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime;
		const len = Math.floor(c.sampleRate * 0.09);
		const buf = c.createBuffer(1, len, c.sampleRate);
		const d = buf.getChannelData(0);
		for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
		const n = c.createBufferSource();
		n.buffer = buf;
		const lp = c.createBiquadFilter();
		lp.type = 'lowpass';
		lp.frequency.value = 900;
		const ng = c.createGain();
		ng.gain.value = 0.09;
		n.connect(lp).connect(ng).connect(speakers(c));
		n.start(t0);
		const o = c.createOscillator();
		o.type = 'sine';
		o.frequency.setValueAtTime(140, t0);
		o.frequency.exponentialRampToValueAtTime(55, t0 + 0.12);
		const g = c.createGain();
		g.gain.setValueAtTime(0.07, t0);
		g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
		o.connect(g).connect(speakers(c));
		o.start(t0);
		o.stop(t0 + 0.17);
	} catch {}
}

/** The founding fee is paid: a cash register, a short mechanical "ka" and a two-bell "ching". */
export function kaChing() {
	lv = level('sfx.kaChing');
	try {
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime;
		const len = Math.floor(c.sampleRate * 0.03);
		const buf = c.createBuffer(1, len, c.sampleRate);
		const d = buf.getChannelData(0);
		for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
		const n = c.createBufferSource();
		n.buffer = buf;
		const bp = c.createBiquadFilter();
		bp.type = 'bandpass';
		bp.frequency.value = 2400;
		bp.Q.value = 2;
		const ng = c.createGain();
		ng.gain.value = 0.06;
		n.connect(bp).connect(ng).connect(speakers(c));
		n.start(t0);
		[2093, 2637].forEach((f, i) => {
			const at = t0 + 0.07 + i * 0.05;
			const o = c.createOscillator();
			o.type = 'sine';
			o.frequency.value = f;
			const g = c.createGain();
			g.gain.setValueAtTime(0.0001, at);
			g.gain.exponentialRampToValueAtTime(0.045, at + 0.005);
			g.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
			o.connect(g).connect(speakers(c));
			o.start(at);
			o.stop(at + 0.52);
		});
	} catch {}
}

/* ── claw machine (home page, after a jackpot) ── */
/** @type {{ o: OscillatorNode, g: GainNode } | null} */
let hum = null;
/** The gantry motor while the claw travels: a low filtered buzz, faded in and out. */
export function clawHum(/** @type {boolean} */ on) {
	lv = level('sfx.clawHum');
	try {
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime;
		if (on && !hum) {
			const o = c.createOscillator();
			o.type = 'sawtooth';
			o.frequency.value = 92;
			const lp = c.createBiquadFilter();
			lp.type = 'lowpass';
			lp.frequency.value = 420;
			const g = c.createGain();
			g.gain.setValueAtTime(0.0001, t0);
			g.gain.exponentialRampToValueAtTime(0.022, t0 + 0.06);
			o.connect(lp).connect(g).connect(speakers(c));
			o.start(t0);
			hum = { o, g };
		} else if (!on && hum) {
			const { o, g } = hum;
			hum = null;
			g.gain.cancelScheduledValues(t0);
			g.gain.setValueAtTime(g.gain.value, t0);
			g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
			o.stop(t0 + 0.1);
		}
	} catch {}
}

/** The prize slips: a sad two-step "wah-wah" on a muted square wave. */
export function wahWah() {
	lv = level('sfx.wahWah');
	try {
		const c = ac();
		if (!c) return;
		const t0 = c.currentTime;
		[
			[392, 349],
			[330, 262]
		].forEach(([a, b], i) => {
			const at = t0 + i * 0.32;
			const o = c.createOscillator();
			o.type = 'square';
			o.frequency.setValueAtTime(a, at);
			o.frequency.exponentialRampToValueAtTime(b, at + (i ? 0.5 : 0.26));
			const lp = c.createBiquadFilter();
			lp.type = 'lowpass';
			lp.frequency.value = 1100;
			const g = c.createGain();
			g.gain.setValueAtTime(0.0001, at);
			g.gain.exponentialRampToValueAtTime(0.03, at + 0.02);
			g.gain.exponentialRampToValueAtTime(0.0001, at + (i ? 0.55 : 0.3));
			o.connect(lp).connect(g).connect(speakers(c));
			o.start(at);
			o.stop(at + 0.6);
		});
	} catch {}
}
