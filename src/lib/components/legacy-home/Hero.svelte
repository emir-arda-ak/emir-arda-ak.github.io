<script>
	import { base } from '$app/paths';
	import { t } from './t.svelte.js';
	import { knobClick, spinTick, coinClink, jackpotFanfare } from '$lib/sfx.js';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import Logo from '../Logo.svelte';
	import { rain } from './pointRain.js';
	import { pick } from '$lib/i18n/index.svelte.js';
	import clawCopy from '$lib/i18n/pages/claw.js';
	import { claw, jackpotHit, spinStarted, redeem } from './claw.svelte.js';
	import ClawMachine from './ClawMachine.svelte';
	import PrizeShelf from './PrizeShelf.svelte';

	/**
	 * Hero: name, one line, one way on (the poster wall). The AK logo is a rotary knob on the
	 * blueprint: hover nudges it, every click/tap turns it one 62° detent with a spring and a
	 * click, ← → turn it back and forth. Click and hold (mouse) or hold and drag (touch) turns it
	 * by hand: it follows the pointer, clicks at every detent and springs to the nearest one on release.
	 * Touch waits for a short hold before it grabs, so a swipe over the logo still scrolls the page.
	 * Each turn swaps the line for a dry remark.
	 * Reduced motion: the global rule drops the transition, the knob just jumps.
	 * The green index mark is a button: it spins the knob like a wheel of fortune (three rounds plus
	 * a random detent, ~2.5 s, a quiet tick and a flick of the mark per passing detent, then the spring).
	 * The knob is locked while it spins. Reduced motion: it jumps straight to the random detent.
	 * Every spin pays EmirPoints by the detent it lands on (62 … 744, the sixth is the 6200 jackpot):
	 * a stamp over the logo and a rain of mini monograms (the jackpot floods the screen).
	 * The first spin of every visit always hits the jackpot. Reduced motion: no rain, the stamp just appears.
	 *
	 * Blueprint grid behind it, the type (Architect, INTJ-A) in the eyebrow line and the tilted ticker
	 * band underneath. The previous start page is archived for comparison at /legacy/home/.
	 */
	const h = $derived(t().hero);
	/* the claw machine (claw.svelte.js): a jackpot offers it under the knob, the next spin withdraws it */
	const cc = $derived(pick(clawCopy));

	/** the scroll cue: glide to About and land there (keyboard and screen reader users too) */
	function toAbout(/** @type {MouseEvent} */ e) {
		const el = document.getElementById('about');
		if (!el) return;
		e.preventDefault();
		el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
		if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
		el.focus({ preventScroll: true });
	}
	let turns = $state(0);

	/* hand-turning: `raw` is the free angle while the knob is held */
	let held = $state(false);
	let raw = $state(0);
	/* wheel of fortune: `raw` is driven by a frame loop while it spins */
	let spinning = $state(false);
	const rot = $derived(-8 + (held || spinning ? raw : turns * 62));
	const ang = $derived(spinning ? Math.round(raw) % 360 : (turns * 62) % 360);
	let jackpotLine = $state(false);
	const line = $derived(
		spinning ? h.spinLine : jackpotLine ? h.points.jackpotLine : turns === 0 ? h.line : h.lines[(turns - 1) % h.lines.length]
	);

	/* ── EmirPoints ── */
	const PAYOUT = [62, 124, 186, 372, 744, 6200];
	const JACKPOT = 5;
	const RAIN = [12, 20, 30, 50, 90]; // coins per normal win; the jackpot scales with the screen
	const group = (/** @type {number | string} */ n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
	/** @type {{ amount: number, jackpot: boolean, id: number } | null} */
	let stamp = $state(null);
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let stampT;
	function payout(/** @type {number} */ field) {
		const amount = PAYOUT[field];
		const jackpot = field === JACKPOT;
		jackpotLine = jackpot;
		clearTimeout(stampT);
		stamp = { amount, jackpot, id: (stamp?.id ?? 0) + 1 };
		stampT = setTimeout(() => (stamp = null), jackpot ? 2800 : 1700);
		if (jackpot) (jackpotFanfare(), jackpotHit());
		if (reducedMotion() || !knob) return;
		const r = knob.getBoundingClientRect();
		const x = r.left + r.width / 2;
		if (jackpot) rain({ count: Math.round((innerWidth * innerHeight) / 2200), x, spread: innerWidth, big: true, land: coinClink });
		else rain({ count: RAIN[field], x, spread: Math.max(280, innerWidth * (0.22 + field * 0.12)), land: coinClink });
	}
	$effect(() => () => clearTimeout(stampT));
	/** spins since the hero mounted: the first one of every visit is rigged to hit the jackpot */
	let spins = 0;

	/** @type {SVGSVGElement | undefined} */
	let flapper = $state();
	let spinRaf = 0;
	/** a detent passes the index mark: it flicks with the wheel and springs back */
	function flick(/** @type {number} */ speed) {
		spinTick();
		const deg = -Math.min(24, 6 + speed * 10);
		flapper?.animate([{ rotate: '0deg' }, { rotate: `${deg}deg`, offset: 0.3 }, { rotate: '0deg' }], { duration: 110, easing: 'ease-out' });
	}
	function spin() {
		if (spinning || held) return;
		// three rounds plus 1–5 detents: never a multiple of six, so the remark always changes.
		// The first spin instead takes the 1–6 detents that land on the jackpot field.
		let k = 1 + Math.floor(Math.random() * 5);
		if (spins++ === 0) k = ((JACKPOT - ((turns + 18) % 6) + 6) % 6) || 6;
		const to = turns + 18 + k;
		jackpotLine = false;
		spinStarted();
		if (reducedMotion()) {
			knobClick();
			turns = to;
			payout(to % 6);
			return;
		}
		const a0 = turns * 62;
		// the loop stops just short of the detent; the knob's own spring covers the last 8°
		const a1 = to * 62 - 8;
		const dur = 2400;
		const t0 = performance.now();
		let det = Math.floor(a0 / 62);
		let prev = a0;
		let prevT = t0;
		raw = a0;
		spinning = true;
		const step = (/** @type {number} */ now) => {
			const p = Math.min(1, (now - t0) / dur);
			const e = 1 - Math.pow(1 - p, 4); // strong run-out
			raw = a0 + (a1 - a0) * e;
			const d = Math.floor(raw / 62);
			if (d !== det) {
				det = d;
				flick((raw - prev) / Math.max(1, now - prevT));
			}
			prev = raw;
			prevT = now;
			if (p < 1) {
				spinRaf = requestAnimationFrame(step);
				return;
			}
			knobClick();
			turns = to;
			spinning = false;
			payout(to % 6);
		};
		spinRaf = requestAnimationFrame(step);
	}
	$effect(() => () => cancelAnimationFrame(spinRaf));

	/** @param {number} d */
	function turn(d) {
		if (spinning) return;
		const to = Math.max(0, turns + d);
		if (to === turns) return;
		jackpotLine = false;
		knobClick();
		turns = to;
	}
	/** @param {KeyboardEvent} e */
	function keys(e) {
		if (e.key === 'ArrowRight' || e.key === 'ArrowUp') (e.preventDefault(), turn(1));
		else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') (e.preventDefault(), turn(-1));
	}
	/** @type {HTMLButtonElement | undefined} */
	let knob = $state();
	/** @type {{ id: number, x: number, y: number, touch: boolean } | null} */
	let pending = null;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let holdT;
	let from = 0; // turns when grabbed
	let acc = 0; // degrees turned since grabbed
	let last = 0; // last pointer angle
	let moved = false;
	let skipClick = false;

	/** pointer angle around the logo's centre (the dial's transform-origin) */
	function angleAt(/** @type {number} */ x, /** @type {number} */ y) {
		const r = /** @type {HTMLButtonElement} */ (knob).getBoundingClientRect();
		return (Math.atan2(y - (r.top + r.height * 0.4856), x - (r.left + r.width * 0.5013)) * 180) / Math.PI;
	}
	function grab() {
		if (!pending || !knob) return;
		try {
			knob.setPointerCapture(pending.id);
		} catch {}
		from = turns;
		acc = 0;
		moved = false;
		last = angleAt(pending.x, pending.y);
		raw = turns * 62;
		held = true;
		if (pending.touch) navigator.vibrate?.(8);
	}
	/** @param {PointerEvent} e */
	function down(e) {
		if (e.button !== 0 || spinning) return;
		pending = { id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' };
		if (pending.touch) holdT = setTimeout(grab, 260);
		else grab();
	}
	/** @param {PointerEvent} e */
	function move(e) {
		if (!held) {
			// a touch that moves before the hold is a scroll, not a grab
			if (pending?.touch && Math.hypot(e.clientX - pending.x, e.clientY - pending.y) > 8) release();
			return;
		}
		const a = angleAt(e.clientX, e.clientY);
		let d = a - last;
		if (d > 180) d -= 360;
		else if (d < -180) d += 360;
		last = a;
		acc = Math.max(acc + d, -from * 62); // no turning below zero, like the arrow keys
		if (Math.abs(acc) > 4) moved = true;
		raw = from * 62 + acc;
		const t = Math.round(raw / 62);
		if (t !== turns) {
			knobClick();
			turns = t;
		}
	}
	function release() {
		clearTimeout(holdT);
		if (held) {
			// a turned knob (or a touch hold) is not also a click
			skipClick = moved || !!pending?.touch;
			held = false;
		}
		pending = null;
	}
	function click() {
		if (skipClick) {
			skipClick = false;
			return;
		}
		turn(1);
	}
	/* while a touch holds the knob, the finger turns it instead of scrolling the page */
	$effect(() => {
		if (!knob) return;
		const stop = (/** @type {TouchEvent} */ e) => held && e.cancelable && e.preventDefault();
		knob.addEventListener('touchmove', stop, { passive: false });
		return () => {
			knob?.removeEventListener('touchmove', stop);
			clearTimeout(holdT);
		};
	});

	/** six detents, one every 62° (the last gap is shorter: 360 is not a multiple of 62) */
	const DETENTS = [0, 62, 124, 186, 248, 310];

</script>

<section class="hero" id="top">
	<div class="stage hero-stage">
		<div class="knob-box" class:offering={claw.offer || claw.expired}>
			<div class="ring" aria-hidden="true"></div>
			<svg class="detents" viewBox="0 0 780 780" aria-hidden="true">
				{#each DETENTS as a (a)}<path d="M390 2 V20" transform="rotate({a} 390 390)" />{/each}
			</svg>
			<!-- the index mark: a button with a hard shadow, it spins the knob (wheel of fortune) -->
			<button type="button" class="spin" class:spinning aria-label={h.spin} onclick={spin}>
				<svg bind:this={flapper} viewBox="-3 -3 42 31" aria-hidden="true"><path class="shadow" d="M3 3 H35 L19 25 Z" /><path class="index" d="M0 0 H32 L16 22 Z" /></svg>
			</button>
			<button type="button" class="knob" class:held class:spinning bind:this={knob} style="--rot:{rot}deg" aria-label={h.knob.replace('{a}', String(ang))} onclick={click} onkeydown={keys} onpointerdown={down} onpointermove={move} onpointerup={release} onpointercancel={release} oncontextmenu={(e) => pending?.touch && e.preventDefault()}>
				<span class="dial"><Logo size={700} /></span>
			</button>
			<span class="angle mono" aria-hidden="true">∠ {ang}°</span>
			<span class="hint mono" aria-hidden="true"><i></i><span class="h-mouse">{h.hint}</span><span class="h-touch">{h.hintTouch}</span></span>
			<!-- after a jackpot: the claw machine offer under the knob (until the next spin), then the plush won -->
			{#if claw.offer}
				<button type="button" class="offer" onclick={redeem}><span class="o-kick mono">{cc.offerKicker}</span>{cc.offer} <span aria-hidden="true">→</span></button>
			{:else if claw.expired}
				<span class="expired mono" role="status">{cc.expired}</span>
			{/if}
			<PrizeShelf />
			<!-- the win: a stamp slams onto the logo -->
			{#if stamp}{#key stamp.id}<div class="win hatch" class:jackpot={stamp.jackpot} aria-hidden="true">{#if stamp.jackpot}<b>{h.points.jackpot}</b>{/if}+{group(stamp.amount)}<span class="unit">EmirPoints</span></div>{/key}{/if}
		</div>

		<div class="text">
			<!-- breaks only between the parts, never inside "Interaction design" -->
			<p class="t-meta eyebrow">{#each h.eyebrow.split(' / ') as part, i (part)}{#if i}{' / '}{/if}<span>{part}</span>{/each}</p>
			<h1>Emir<br />Ak</h1>
			<!-- every remark sits invisibly in the same cell: the line is always as tall as the longest one, so nothing below jumps -->
			<p class="intro"><span class="sizer" aria-hidden="true">{#each [h.line, h.spinLine, h.points.jackpotLine, ...h.lines] as l (l)}<span>{l}</span>{/each}</span><span class="now" aria-live="polite">{line}</span></p>
			<!-- two ways on: the poster wall (the button), or down the page (a plain text link, so it doesn't compete) -->
			<div class="way">
				<a class="btn-primary cta" href="{base}/work/">{h.cta} <span aria-hidden="true">→</span></a>
				<a class="scroll-cue mono" href="#about" onclick={toAbout}>{h.scrollCue} <span class="down" aria-hidden="true">↓</span></a>
			</div>
		</div>
	</div>
</section>

<ClawMachine />

<div class="ticker-wrap" aria-hidden="true"><div class="ticker">
	<div class="track">
		{#each [0, 1, 2, 3] as i (i)}<span>{t().ticker}&nbsp;</span>{/each}
	</div>
</div></div>

<style>
	.hero {
		/* a little smaller than before, so the breathing room above and below fits the same screen */
		--logo: min(520px, 38vw, calc(100svh - 360px));
		position: relative;
		min-height: clamp(520px, calc(100svh - var(--header-h)), 840px);
		/* clip, not hidden: a focused knob must not scroll the hero sideways */
		overflow: clip;
		background-color: var(--paper);
		background-image: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px);
		background-size: 40px 40px;
	}
	.hero-stage {
		min-height: inherit;
		display: grid;
		grid-template-columns: 1.1fr 1fr;
		align-items: center;
		gap: 32px;
		/* top: room above the index mark. bottom: the knob hint, ~56px of air, then the tilted band,
		   which overlaps the hero's last ~40px and rises to the right. Bottom is optically heavier on purpose. */
		padding: 120px var(--gutter) 200px;
	}

	/* from 1280px the section index (CaseNav) sits in the right gutter: keep the knob's detents clear of it */
	@media (min-width: 1280px) {
		.hero-stage {
			padding-right: calc(var(--gutter) + 32px);
		}
	}

	/* ── the knob ── */
	.knob-box {
		position: relative;
		grid-column: 2;
		grid-row: 1;
		justify-self: end;
		width: var(--logo);
		height: var(--logo);
		color: var(--ink);
	}
	/* the logo's ring is centred at 50.1 % / 48.6 % of its box, not dead centre:
	   the dashed ring, the detents and the rotation all use that point */
	.ring,
	.detents {
		translate: 0 -1.44%;
	}
	.ring {
		position: absolute;
		inset: -2.6%;
		border: 1.5px dashed var(--muted-2);
		border-radius: 50%;
		pointer-events: none;
	}
	.detents {
		position: absolute;
		inset: -5.7%;
		width: 111.4%;
		height: 111.4%;
		overflow: visible;
		pointer-events: none;
		stroke: var(--ink);
		stroke-width: 3;
	}
	/* the index mark sits where it always did (centred, just above the detent ring); 44px hit area */
	.spin {
		position: absolute;
		z-index: 3;
		left: 50%;
		top: calc(var(--logo) * -0.0924);
		display: grid;
		place-items: center;
		width: max(44px, calc(var(--logo) * 0.09));
		height: max(44px, calc(var(--logo) * 0.09));
		translate: -50% -50%;
		padding: 0;
		border: 0;
		background: none;
		cursor: var(--cur-pointer, pointer);
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
	}
	.spin svg {
		display: block;
		width: calc(var(--logo) * 0.06);
		max-width: none;
		overflow: visible;
		transform-origin: 50% 10%; /* flicks around its top edge, like the flapper on a wheel */
	}
	.spin .shadow {
		fill: var(--hard);
	}
	.spin .index {
		fill: var(--accent);
		stroke: var(--black);
		stroke-width: 2.5;
		stroke-linejoin: round;
		transition: translate 90ms ease-out;
	}
	/* hard shadow = clickable: it presses in */
	.spin:active .index,
	.spin.spinning .index {
		translate: 3px 3px;
	}
	.spin:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.knob {
		position: absolute;
		z-index: 2; /* above the hint, so the turned K leg is never cut by its paper patch */
		inset: 0;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: inherit;
		cursor: var(--cur-rotate, pointer); /* it's a knob: the cursor says "turn" */
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
		-webkit-touch-callout: none;
		user-select: none;
	}
	.knob:focus-visible {
		outline: none;
		box-shadow: 0 0 0 4px var(--paper), 0 0 0 8px var(--ink);
	}
	.dial {
		display: block;
		width: 100%;
		height: 100%;
		transform: rotate(var(--rot));
		transform-origin: 50.13% 48.56%;
		transition: transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1);
	}
	.dial :global(svg) {
		display: block;
		width: 100%;
		height: 100%;
	}
	@media (hover: hover) {
		.knob:hover .dial {
			transform: rotate(calc(var(--rot) + 6deg));
		}
	}
	.knob:focus-visible .dial {
		transform: rotate(calc(var(--rot) + 6deg));
	}
	.knob:active .dial {
		transform: rotate(calc(var(--rot) + 10deg));
		transition-duration: 120ms;
	}
	/* held: the dial follows the hand 1:1, the spring only plays on release */
	.knob.held {
		cursor: var(--cur-grabbing, grabbing);
	}
	.knob.held .dial,
	.knob.spinning .dial {
		transform: rotate(var(--rot));
		transition: none;
	}
	.knob.spinning {
		cursor: var(--cur-no, not-allowed);
	}
	.angle {
		position: absolute;
		z-index: 3; /* stays readable above the logo */
		left: 30%;
		top: 57%;
		padding: 2px 6px;
		background: var(--paper);
		font-size: 13px;
		pointer-events: none;
	}
	/* The instruction belongs to the control, below its rotating silhouette. */
	.hint {
		position: absolute;
		left: 50%;
		bottom: -64px;
		transform: translateX(-50%);
		width: 240px;
		padding: 2px 6px;
		background: var(--paper);
		font-size: 12px;
		line-height: 1.4;
		letter-spacing: 0.06em;
		text-align: center;
		color: var(--muted);
		pointer-events: none;
	}
	.hint i {
		display: none;
	}

	/* ── claw machine offer: replaces the hint under the knob until the next spin ── */
	.offering .hint {
		visibility: hidden;
	}
	.offer,
	.expired {
		position: absolute;
		z-index: 5;
		left: 50%;
		bottom: -72px;
		translate: -50% 0;
		white-space: nowrap;
	}
	.offer {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		min-height: 48px;
		padding: 0 18px;
		background: var(--accent);
		color: var(--on-accent);
		border: 3px solid var(--black);
		box-shadow: 5px 5px 0 var(--hard);
		font-size: 17px;
		font-weight: 900;
		font-stretch: 110%;
		letter-spacing: 0.02em;
		text-transform: uppercase;
		animation: offer-in 0.35s cubic-bezier(0.2, 1.6, 0.5, 1);
		transition: transform 0.15s, box-shadow 0.15s;
	}
	.offer:hover,
	.offer:focus-visible {
		transform: translate(-3px, -3px);
		box-shadow: 8px 8px 0 var(--hard);
	}
	.offer:active {
		transform: translate(4px, 4px);
		box-shadow: 0 0 0 var(--hard);
	}
	/* "only today": a red tag breaking out of the button's corner */
	.o-kick {
		position: absolute;
		top: -14px;
		left: -10px;
		padding: 3px 7px;
		background: var(--red);
		color: #fff;
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.08em;
		rotate: -6deg;
	}
	.expired {
		padding: 4px 8px;
		background: var(--paper);
		font-size: 12px;
		letter-spacing: 0.06em;
		color: var(--muted);
	}
	@keyframes offer-in {
		from {
			scale: 0.6;
			opacity: 0;
		}
	}

	/* ── EmirPoints ── */
	/* the win stamp: static emphasis (.hatch), not a button; slams onto the ring's centre */
	.win {
		position: absolute;
		z-index: 4;
		left: 50.13%;
		top: 48.56%;
		--hatch-o: 7px;
		padding: 8px 16px 6px;
		translate: -50% -50%;
		rotate: -12deg;
		background: var(--accent);
		color: var(--on-accent);
		border: 3px solid var(--black);
		font-size: clamp(22px, calc(var(--logo) * 0.085), 44px);
		font-weight: 900;
		font-stretch: 125%;
		line-height: 1;
		letter-spacing: -0.02em;
		text-transform: uppercase;
		white-space: nowrap;
		text-align: center;
		pointer-events: none;
		animation: slam 0.35s cubic-bezier(0.2, 1.6, 0.5, 1);
	}
	.win b {
		display: block;
		margin-bottom: 4px;
		font-family: var(--mono);
		font-size: 0.42em;
		font-weight: 700;
		font-stretch: 100%;
		letter-spacing: 0.2em;
	}
	/* the unit, spelled out, on its own line under the amount */
	.win .unit {
		display: block;
		margin-top: 4px;
		font-size: 0.48em;
		letter-spacing: 0.02em;
	}
	.win.jackpot {
		font-size: clamp(28px, calc(var(--logo) * 0.12), 60px);
		animation: slam 0.35s cubic-bezier(0.2, 1.6, 0.5, 1), rattle 0.09s linear 0.35s 8;
	}
	@keyframes slam {
		from { scale: 2.4; opacity: 0; }
	}
	@keyframes rattle {
		25% { rotate: -9deg; }
		75% { rotate: -15deg; }
	}

	.h-touch {
		display: none;
	}
	@media (hover: none) {
		.h-mouse {
			display: none;
		}
		.h-touch {
			display: inline;
		}
	}

	/* ── name, line, way on ── */
	.text {
		position: relative;
		grid-column: 1;
		grid-row: 1;
		z-index: 2;
		min-width: 0;
	}
	.eyebrow {
		margin: 0 0 28px;
		/* one line on desktop: the type (Architect, INTJ-A) rides along at the end */
		max-width: none;
	}
	.eyebrow span {
		white-space: nowrap;
	}
	h1 {
		margin: 0;
		font-size: clamp(88px, 11.4vw, 164px);
		line-height: 0.86;
		font-weight: 900;
		font-stretch: 125%;
		letter-spacing: -0.045em;
		text-transform: uppercase;
	}
	.intro {
		margin: 24px 0 0;
		max-width: 28ch;
		/* the remarks change length, the CTA must not jump: the cell is as tall as the longest remark */
		display: grid;
		font-size: clamp(20px, 1.9vw, 28px);
		line-height: 1.2;
		font-weight: 600;
	}
	.intro > span,
	.sizer > span {
		grid-area: 1 / 1;
		text-wrap: balance; /* no lone "alone." on the second line */
	}
	.sizer {
		display: grid;
		visibility: hidden;
	}
	.way {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 14px 28px;
		margin-top: 22px;
	}
	/* a link, not a button: underlined mono text, no frame, no shadow (the shadow means "button") */
	.scroll-cue {
		display: inline-flex;
		align-items: baseline;
		gap: 8px;
		padding: 10px 0; /* a 44px touch target without looking like a box */
		color: var(--ink);
		font-size: 13px;
		font-weight: 500;
		letter-spacing: 0.04em;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 5px;
		cursor: var(--cur-pointer, pointer);
	}
	.scroll-cue:hover {
		text-decoration-thickness: 3px;
		text-decoration-color: var(--accent);
	}
	.scroll-cue:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: 4px;
	}
	/* the arrow nods down twice after load, then rests; reduced motion: the global rule stops it */
	.down {
		display: inline-block;
		animation: nod 0.7s ease-in-out 1.4s 2;
	}
	.scroll-cue:hover .down {
		translate: 0 3px;
	}
	@keyframes nod {
		50% { transform: translateY(5px); }
	}
	.ticker-wrap {
		/* The band is tilted 5° (steep enough to cut across the fold, not lie on it like a floor),
		   so its ends rise/drop by tan(5°) × half the width (≈4.37vw). Reserve that much room above and below,
		   otherwise wide screens crop the corners. Only clip sideways (the band is wider than the viewport); never vertically. */
		--tilt-room: max(36px, calc(4.37vw + 10px));
		position: relative;
		z-index: 3;
		margin-top: calc(-40px - var(--tilt-room));
		padding: var(--tilt-room) 0;
		overflow-x: clip;
		pointer-events: none; /* decoration; its padding overlaps the hero's buttons */
	}
	.ticker {
		margin: 0 -60px;
		height: clamp(60px, 8vw, 116px);
		background: var(--black);
		transform: rotate(-5deg);
		display: flex;
		align-items: center;
		overflow: hidden;
		border-block: 3px solid var(--block);
	}
	.track {
		display: flex;
		white-space: nowrap;
		animation: marquee 40s linear infinite;
	}
	.track span {
		font-size: clamp(26px, 3.5vw, 50px);
		font-weight: 900;
		font-stretch: 125%;
		color: var(--accent);
		text-transform: uppercase;
		letter-spacing: -0.01em;
	}
	@keyframes marquee {
		to { transform: translateX(-50%); }
	}

	/* tablets upright: the hero fills the screen (the 840px cap is for wide screens), the knob a size bigger */
	@media (min-width: 761px) and (max-width: 1120px) and (orientation: portrait) {
		.hero {
			--logo: min(420px, 42vw);
			min-height: calc(100svh - var(--header-h));
		}
	}
	@media (max-width: 760px) {
		/* phones: a quiet first screen. Knob, name, one line, one button: the eyebrow, the angle readout,
		   the scroll link and the drafting grid stay on wider screens */
		.hero {
			--logo: clamp(160px, 52vw, 260px);
			min-height: 0;
			background-image: none;
		}
		.eyebrow,
		.angle,
		.scroll-cue {
			display: none;
		}
		.hero-stage {
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
			/* the band drops on the left: keep the CTA and its hard shadow above it */
			padding-block: 56px 136px;
		}
		.knob-box {
			grid-column: 1;
			grid-row: 1;
			margin-right: 8px;
		}
		/* the lime index mark: big enough to see (and to aim at) on a phone */
		.spin {
			top: calc(var(--logo) * -0.0924 - 4px);
		}
		.spin svg {
			width: 22px;
		}
		/* the instruction: one line under the dial, flush with its right edge */
		.hint {
			left: auto;
			right: 0;
			bottom: -34px;
			transform: none;
			width: max-content;
			/* the German line is longer: it wraps to two, still flush right */
			max-width: calc(100vw - 2 * var(--gutter));
			text-align: right;
			font-size: 11px;
		}
		/* the offer takes the hint's place left of the dial */
		.offer,
		.expired {
			left: auto;
			right: calc(100% + 14px);
			top: 12%;
			bottom: auto;
			translate: none;
			white-space: normal;
			max-width: 150px;
		}
		.offer {
			width: max-content;
			max-width: 164px;
			padding: 10px 12px;
			font-size: 12px;
			line-height: 1.15;
		}
		/* the prize shelf moves left of the dial too, below the offer, a size smaller */
		.knob-box :global(.shelf) {
			left: auto;
			right: calc(100% + 6px);
			top: auto;
			bottom: 12%;
			scale: 0.72;
			transform-origin: right bottom;
		}
		.text {
			grid-row: 2;
			margin-top: 56px;
		}
		.eyebrow {
			margin-bottom: 16px;
			max-width: none;
		}
		h1 {
			font-size: clamp(76px, 22vw, 112px);
		}
		.intro {
			margin-top: 16px;
			font-size: 19px;
			line-height: 1.25;
		}
		/* full width on phones, arrow at the far end */
		.way {
			margin-top: 14px;
			gap: 4px;
		}
		.cta {
			flex: 1 1 100%;
			display: flex;
			justify-content: space-between;
		}
	}
</style>
