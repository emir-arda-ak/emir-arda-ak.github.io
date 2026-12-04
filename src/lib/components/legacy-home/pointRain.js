import { LOGO_D, LOGO_CX, LOGO_CY } from '$lib/logoPath.js';

/**
 * EmirPoints rain: mini AK monograms fall over the whole screen, bounce, pile up along the bottom
 * edge for a moment, then drain away. One fixed canvas on top of everything, clicks pass through.
 * A second rain while one is still running joins it (and keeps the pile).
 * Callers skip it under prefers-reduced-motion.
 */

const G = 2200; // px/s²
const COL = 6; // pile resolution in px
const HOLD = 1.3; // s the pile stays after the last coin has spawned

/** @type {HTMLCanvasElement | null} */
let canvas = null;
/** @type {CanvasRenderingContext2D | null} */
let ctx = null;
/** @type {Path2D | null} */
let logo = null;
/**
 * The two coins (ink, lime with its outline) drawn once into small canvases. Every frame then only
 * stamps images: filling the logo path a few hundred times per frame was smooth in Chrome and Safari
 * but stuttered in Firefox, whose canvas path filling is much slower.
 * @type {{ ink: HTMLCanvasElement, lime: HTMLCanvasElement } | null}
 */
let sprites = null;
const SP = 128; // sprite size in px: crisp up to the biggest coin (42 px) on a 2× screen
const PAD = 4; // room for the lime coin's outline
/** @type {Coin[]} */
let coins = [];
/** @type {Float32Array} */
let pile = new Float32Array(0);
let raf = 0;
let last = 0;
let clock = 0;
let drainAt = 0;
let W = 0;
let H = 0;
let dpr = 1;
let colors = { ink: '#0a0a0a', accent: '#d4ff00', hard: '#0a0a0a' };
/** @type {() => void} */
let onLand = () => {};

/**
 * @typedef {{ x: number, y: number, vx: number, vy: number, s: number, a: number, va: number,
 *   lime: boolean, t: number, state: 'wait' | 'fall' | 'rest' | 'drain', nudges: number, landed: boolean }} Coin
 */

function size() {
	if (!canvas || !ctx) return;
	dpr = Math.min(2, window.devicePixelRatio || 1);
	W = window.innerWidth;
	H = window.innerHeight;
	canvas.width = Math.round(W * dpr);
	canvas.height = Math.round(H * dpr);
	const next = new Float32Array(Math.ceil(W / COL) + 1);
	next.set(pile.subarray(0, Math.min(pile.length, next.length)));
	pile = next;
}

function mount() {
	if (canvas) return;
	canvas = document.createElement('canvas');
	canvas.setAttribute('aria-hidden', 'true');
	canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:9999;pointer-events:none';
	document.body.appendChild(canvas);
	ctx = canvas.getContext('2d');
	logo ??= new Path2D(LOGO_D);
	const css = getComputedStyle(document.documentElement);
	const v = (/** @type {string} */ n, /** @type {string} */ f) => css.getPropertyValue(n).trim() || f;
	colors = { ink: v('--ink', colors.ink), accent: v('--accent', colors.accent), hard: v('--hard', colors.hard) };
	sprites = { ink: sprite(false), lime: sprite(true) };
	pile = new Float32Array(0);
	size();
	window.addEventListener('resize', size);
}

/** one coin, logo centre at the sprite's (PAD + LOGO_CX·SP, PAD + LOGO_CY·SP) */
function sprite(/** @type {boolean} */ lime) {
	const cv = document.createElement('canvas');
	cv.width = cv.height = SP + 2 * PAD;
	const g = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d'));
	const k = SP / 798;
	g.translate(PAD, PAD);
	g.scale(k, k);
	g.fillStyle = lime ? colors.accent : colors.ink;
	g.fill(/** @type {Path2D} */ (logo), 'evenodd');
	if (lime) {
		// about 1.5 px on screen at an average coin size (32 px)
		g.lineWidth = (1.5 * SP) / 32 / k;
		g.strokeStyle = colors.hard;
		g.stroke(/** @type {Path2D} */ (logo));
	}
	return cv;
}

function unmount() {
	cancelAnimationFrame(raf);
	raf = 0;
	window.removeEventListener('resize', size);
	canvas?.remove();
	canvas = null;
	ctx = null;
	coins = [];
}

/** pile height at x */
function h(/** @type {number} */ x) {
	const i = Math.max(0, Math.min(pile.length - 1, Math.floor(x / COL)));
	return pile[i] ?? 0;
}

function settle(/** @type {Coin} */ c) {
	c.state = 'rest';
	const top = H - (c.y - c.s * 0.32);
	const from = Math.max(0, Math.floor((c.x - c.s * 0.45) / COL));
	const to = Math.min(pile.length - 1, Math.floor((c.x + c.s * 0.45) / COL));
	for (let i = from; i <= to; i++) pile[i] = Math.max(pile[i], top);
}

function step(/** @type {number} */ c, /** @type {number} */ dt) {
	const coin = coins[c];
	if (coin.state === 'wait') {
		if (clock < coin.t) return;
		coin.state = 'fall';
	}
	if (coin.state === 'rest') return;
	coin.vy += G * dt;
	coin.x += coin.vx * dt;
	coin.y += coin.vy * dt;
	coin.a += coin.va * dt;
	if (coin.state === 'drain') return;
	// side walls
	if (coin.x < coin.s / 2) (coin.x = coin.s / 2), (coin.vx = Math.abs(coin.vx) * 0.5);
	else if (coin.x > W - coin.s / 2) (coin.x = W - coin.s / 2), (coin.vx = -Math.abs(coin.vx) * 0.5);
	const floor = H - h(coin.x);
	if (coin.y + coin.s / 2 < floor) return;
	coin.y = floor - coin.s / 2;
	if (!coin.landed) {
		coin.landed = true;
		onLand();
	}
	if (coin.vy > 320) {
		coin.vy *= -0.32;
		coin.vx *= 0.7;
		coin.va *= 0.6;
		return;
	}
	// roll off a steep slope instead of balancing on a peak
	const l = h(coin.x - coin.s * 0.6);
	const r = h(coin.x + coin.s * 0.6);
	const here = h(coin.x);
	if (coin.nudges < 6 && here - Math.min(l, r) > coin.s * 0.45) {
		coin.nudges++;
		coin.vx = (l < r ? -1 : 1) * (90 + Math.random() * 60);
		coin.vy = -40;
		coin.y -= 2;
		return;
	}
	settle(coin);
}

function draw() {
	if (!ctx || !sprites) return;
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.clearRect(0, 0, W * dpr, H * dpr);
	for (const c of coins) {
		if (c.state === 'wait') continue;
		const f = c.s / SP; // sprite px → css px
		const cos = Math.cos(c.a) * dpr;
		const sin = Math.sin(c.a) * dpr;
		ctx.setTransform(cos, sin, -sin, cos, c.x * dpr, c.y * dpr);
		ctx.drawImage(c.lime ? sprites.lime : sprites.ink, -(PAD + LOGO_CX * SP) * f, -(PAD + LOGO_CY * SP) * f, (SP + 2 * PAD) * f, (SP + 2 * PAD) * f);
	}
}

function frame(/** @type {number} */ now) {
	const dt = Math.min(0.033, (now - last) / 1000);
	last = now;
	clock += dt;
	if (clock >= drainAt) {
		for (const c of coins) if (c.state === 'rest' || c.state === 'fall') (c.state = 'drain'), (c.vy = Math.max(c.vy, 0));
		pile.fill(0);
	}
	for (let i = 0; i < coins.length; i++) step(i, dt);
	coins = coins.filter((c) => !(c.state === 'drain' && c.y - c.s > H));
	draw();
	if (coins.length) raf = requestAnimationFrame(frame);
	else unmount();
}

/**
 * @param {{ count: number, x: number, spread: number, big?: boolean, land?: () => void }} o
 *   count coins, spawned across `spread` px around `x` (clamped to the screen); `big` = jackpot sizes
 */
export function rain({ count, x, spread, big = false, land }) {
	if (typeof window === 'undefined') return;
	mount();
	if (land) onLand = land;
	const span = Math.min(W, spread);
	const left = Math.max(0, Math.min(W - span, x - span / 2));
	const window_ = Math.min(1.5, 0.25 + count / 400);
	for (let i = 0; i < count; i++) {
		const s = big ? 22 + Math.random() * 20 : 18 + Math.random() * 16;
		coins.push({
			x: left + Math.random() * span,
			y: -s - Math.random() * 60,
			vx: (Math.random() - 0.5) * 180,
			vy: Math.random() * 140,
			s,
			a: Math.random() * Math.PI * 2,
			va: (Math.random() - 0.5) * 14,
			lime: Math.random() < 0.28,
			t: clock + Math.random() * window_,
			state: 'wait',
			nudges: 0,
			landed: false
		});
	}
	drainAt = Math.max(drainAt, clock + window_ + 0.9 + HOLD);
	if (!raf) {
		last = performance.now();
		raf = requestAnimationFrame(frame);
	}
}
