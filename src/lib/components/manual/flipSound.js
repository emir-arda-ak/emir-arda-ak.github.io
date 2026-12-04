import { isMuted, track } from '$lib/sound.svelte.js';
import { level } from '$lib/sound-levels.js';

/** Page-turn rustle, synthesised (no files). Only ever called from a user gesture. */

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

/** @param {number} delay seconds */
export function flipSound(delay = 0) {
	lv = level('manual.flipSound');
	try {
		const AC = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
		if (!AC) return;
		if (isMuted()) return null;
		ctx ??= track(new AC());
		if (ctx.state === 'suspended') ctx.resume();
		const R = (a, b) => a + Math.random() * (b - a);
		const sr = ctx.sampleRate;
		const t0 = ctx.currentTime + delay;
		const dur = R(0.32, 0.62), peak = dur * R(0.5, 0.75), v = R(0.7, 1.35), smooth = R(0.35, 0.75);
		const len = Math.floor(sr * dur);
		const buf = ctx.createBuffer(1, len, sr);
		const d = buf.getChannelData(0);
		let last = 0;
		for (let i = 0; i < len; i++) {
			last = last * smooth + (Math.random() * 2 - 1) * (1 - smooth);
			d[i] = last;
		}
		const ticks = 2 + Math.floor(Math.random() * 5);
		for (let k = 0; k < ticks; k++) {
			const at = Math.floor(len * R(0.05, 0.9)), tl = Math.floor(sr * R(0.004, 0.018)), amp = R(0.25, 0.8);
			for (let i = 0; i < tl && at + i < len; i++) d[at + i] += (Math.random() * 2 - 1) * amp * (1 - i / tl);
		}
		const src = ctx.createBufferSource();
		src.buffer = buf;
		src.playbackRate.value = R(0.9, 1.12);
		const bp = ctx.createBiquadFilter();
		bp.type = 'bandpass';
		bp.Q.value = R(0.4, 1.3);
		bp.frequency.setValueAtTime(R(450, 900) * v, t0);
		bp.frequency.exponentialRampToValueAtTime(R(1800, 3600) * v, t0 + peak);
		bp.frequency.exponentialRampToValueAtTime(R(700, 1300) * v, t0 + dur);
		const g = ctx.createGain(), top = R(0.17, 0.3);
		g.gain.setValueAtTime(0.0001, t0);
		g.gain.linearRampToValueAtTime(top * R(0.25, 0.5), t0 + dur * R(0.12, 0.22));
		g.gain.linearRampToValueAtTime(top * R(0.15, 0.35), t0 + peak * R(0.55, 0.8));
		g.gain.linearRampToValueAtTime(top, t0 + peak);
		g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
		let out = g;
		if (ctx.createStereoPanner) {
			const p = ctx.createStereoPanner();
			p.pan.value = R(-0.35, 0.35);
			g.connect(p);
			out = p;
		}
		src.connect(bp);
		bp.connect(g);
		out.connect(speakers(ctx));
		src.start(t0);
		src.stop(t0 + dur + 0.05);
		if (Math.random() < 0.6) {
			const tl = Math.floor(sr * 0.09), tb = ctx.createBuffer(1, tl, sr), td = tb.getChannelData(0);
			for (let i = 0; i < tl; i++) td[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / tl, 3);
			const ts = ctx.createBufferSource();
			ts.buffer = tb;
			const lp = ctx.createBiquadFilter();
			lp.type = 'lowpass';
			lp.frequency.value = R(500, 1100);
			const tg = ctx.createGain();
			tg.gain.value = R(0.12, 0.3);
			ts.connect(lp);
			lp.connect(tg);
			tg.connect(speakers(ctx));
			ts.start(t0 + dur * R(0.8, 0.95));
		}
	} catch {}
}

/** Carousel card slides over: a short, light paper swish, quieter than a page turn. */
export function cardSound() {
	lv = level('manual.cardSound');
	try {
		const AC = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
		if (!AC) return;
		if (isMuted()) return null;
		ctx ??= track(new AC());
		if (ctx.state === 'suspended') ctx.resume();
		const R = (a, b) => a + Math.random() * (b - a);
		const sr = ctx.sampleRate, t0 = ctx.currentTime, dur = R(0.13, 0.18);
		const len = Math.floor(sr * dur), buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
		let last = 0;
		for (let i = 0; i < len; i++) {
			last = last * 0.55 + (Math.random() * 2 - 1) * 0.45;
			d[i] = last;
		}
		const src = ctx.createBufferSource();
		src.buffer = buf;
		const bp = ctx.createBiquadFilter();
		bp.type = 'bandpass';
		bp.Q.value = 0.9;
		bp.frequency.setValueAtTime(R(1200, 1600), t0);
		bp.frequency.exponentialRampToValueAtTime(R(2800, 3600), t0 + dur);
		const g = ctx.createGain();
		g.gain.setValueAtTime(0.0001, t0);
		g.gain.linearRampToValueAtTime(0.16, t0 + dur * 0.3);
		g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
		src.connect(bp).connect(g).connect(speakers(ctx));
		src.start(t0);
		src.stop(t0 + dur + 0.02);
		// the card edge settles: one dry tick
		const tl = Math.floor(sr * 0.01), tb = ctx.createBuffer(1, tl, sr), td = tb.getChannelData(0);
		for (let i = 0; i < tl; i++) td[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / tl, 3);
		const ts = ctx.createBufferSource();
		ts.buffer = tb;
		const hp = ctx.createBiquadFilter();
		hp.type = 'highpass';
		hp.frequency.value = 2500;
		const tg = ctx.createGain();
		tg.gain.value = 0.12;
		ts.connect(hp).connect(tg).connect(speakers(ctx));
		ts.start(t0 + dur * 0.85);
	} catch {}
}

/* Pen on paper (notes page): a quiet scratch that follows the drawing speed. */
let pen = null;
export function penStart() {
	lv = level('manual.pen');
	try {
		const AC = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
		if (!AC || pen) return;
		if (isMuted()) return null;
		ctx ??= track(new AC());
		if (ctx.state === 'suspended') ctx.resume();
		const sr = ctx.sampleRate, len = sr; // 1 s of grainy noise, looped
		const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
		let g = 0;
		for (let i = 0; i < len; i++) {
			if (Math.random() < 0.004) g = 0.6 + Math.random() * 0.6; // paper fibre grains
			g *= 0.996;
			d[i] = (Math.random() * 2 - 1) * (0.35 + g);
		}
		const src = ctx.createBufferSource();
		src.buffer = buf;
		src.loop = true;
		const bp = ctx.createBiquadFilter();
		bp.type = 'bandpass';
		bp.frequency.value = 3800;
		bp.Q.value = 0.8;
		const gain = ctx.createGain();
		gain.gain.value = 0;
		src.connect(bp).connect(gain).connect(speakers(ctx));
		src.start();
		pen = { src, bp, gain };
	} catch {}
}
/** @param {number} speed px per ms */
export function penMove(speed) {
	if (!pen || !ctx) return;
	const t = ctx.currentTime;
	pen.gain.gain.setTargetAtTime(Math.min(0.05, speed * 0.035), t, 0.03);
	pen.bp.frequency.setTargetAtTime(3000 + Math.min(2500, speed * 1500), t, 0.05);
}
export function penStop() {
	if (!pen || !ctx) return;
	const { src, gain } = pen;
	pen = null;
	try {
		const t = ctx.currentTime;
		gain.gain.cancelScheduledValues(t);
		gain.gain.setTargetAtTime(0, t, 0.03);
		src.stop(t + 0.2);
	} catch {}
}

/** Rubber stamp hits the page: a dull thud and a short paper slap. */
export function stampSound() {
	lv = level('manual.stampSound');
	try {
		const AC = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
		if (!AC) return;
		if (isMuted()) return null;
		ctx ??= track(new AC());
		if (ctx.state === 'suspended') ctx.resume();
		const t0 = ctx.currentTime, sr = ctx.sampleRate;
		const o = ctx.createOscillator();
		o.frequency.setValueAtTime(150, t0);
		o.frequency.exponentialRampToValueAtTime(55, t0 + 0.09);
		const og = ctx.createGain();
		og.gain.setValueAtTime(0.32, t0);
		og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
		o.connect(og).connect(speakers(ctx));
		o.start(t0);
		o.stop(t0 + 0.14);
		const n = Math.floor(sr * 0.05), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
		for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
		const s = ctx.createBufferSource();
		s.buffer = b;
		const lp = ctx.createBiquadFilter();
		lp.type = 'lowpass';
		lp.frequency.value = 1400;
		const g = ctx.createGain();
		g.gain.value = 0.3;
		s.connect(lp).connect(g).connect(speakers(ctx));
		s.start(t0);
	} catch {}
}

/** Firmware display: 'tick' for each progress step, 'done' for the result. Quiet, like a device. */
export function deviceBeep(kind = 'tick') {
	lv = level('manual.deviceBeep.' + kind);
	try {
		const AC = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
		if (!AC) return;
		if (isMuted()) return null;
		ctx ??= track(new AC());
		if (ctx.state === 'suspended') ctx.resume();
		const t0 = ctx.currentTime;
		const tone = (at, f, dur, vol) => {
			const o = ctx.createOscillator();
			o.type = 'square';
			o.frequency.value = f;
			const g = ctx.createGain();
			g.gain.setValueAtTime(vol, t0 + at);
			g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
			const lp = ctx.createBiquadFilter();
			lp.type = 'lowpass';
			lp.frequency.value = 2400;
			o.connect(lp).connect(g).connect(speakers(ctx));
			o.start(t0 + at);
			o.stop(t0 + at + dur + 0.02);
		};
		if (kind === 'tick') tone(0, 1800, 0.02, 0.025);
		else {
			tone(0, 880, 0.08, 0.05);
			tone(0.11, 660, 0.12, 0.05);
		}
	} catch {}
}
