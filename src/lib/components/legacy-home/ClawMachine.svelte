<script>
	import { tick, untrack } from 'svelte';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/claw.js';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import { knobClick, kaChing, jackpotFanfare, clawHum, wahWah } from '$lib/sfx.js';
	import Plush from './Plush.svelte';
	import { claw, PRIZES, win } from './claw.svelte.js';

	/**
	 * The claw machine. A glass box with the six plush on the floor and the prize chute on the left,
	 * a gantry claw on top. Controls: the lever (drag it, or ← →), two arrow buttons for touch, and the
	 * red GRAB button (click, Space, Enter). The claw takes the plush under it.
	 * Rigged on purpose (claw.svelte.js): tries 1 and 2 of a redeem slip just before the chute, the 3rd wins.
	 * A native <dialog>: focus stays inside, Esc closes (not while the claw is on its way).
	 * Reduced motion: every phase jumps to its end state, the story stays the same.
	 * The panel's own labels (brand, TRIES, GRIP) are device UI and stay English.
	 */
	const c = $derived(pick(copy));
	/** @type {HTMLDialogElement | undefined} */
	let dialog = $state();

	/* positions in % of the glass: x across, the drop 0 (up) … 1 (on the floor) */
	const CHUTE = 9;
	const MIN = 24;
	const MAX = 94;
	const slotX = (/** @type {number} */ i) => 18 + (i + 0.5) * (82 / 6);
	let cx = $state(60);
	let cy = $state(0);
	let dur = $state(0); // ms of the current claw move
	let shut = $state(false); // pincers closed
	let shake = $state(false);
	/** the swing while carrying: 'fail' builds up towards the slip, 'win' just a nervous wiggle */
	/** @type {'' | 'fail' | 'win'} */
	let sway = $state('');
	let busy = $state(false);
	/** @type {import('./claw.svelte.js').Prize | null} */
	let held = $state(null);
	/** a plush in free flight (slipping back, or down the chute) */
	/** @type {{ id: import('./claw.svelte.js').Prize, x: number, y: number, d: number, gone: boolean } | null} */
	let free = $state(null);
	let msg = $state('');
	let lever = $state(0); // tilt -1 … 1

	const left = $derived(PRIZES.filter((p) => !claw.won.includes(p)));

	$effect(() => {
		const o = claw.open;
		if (!dialog) return;
		untrack(() => {
			if (!o) {
				if (dialog?.open) dialog.close();
				return;
			}
			cx = 60;
			cy = 0;
			dur = 0;
			shut = false;
			held = null;
			free = null;
			msg = left.length ? c.ready : c.soldOut;
			kaChing();
			if (!dialog?.open) dialog?.showModal();
		});
	});

	/* The cabinet always fits the window as a whole, CLOSE included: on a short screen it is scaled
	   down instead of scrolling (a scrolled cabinet gave no hint that CLOSE sat below the fold).
	   Scaled, not zoomed: Safari would raise the small print to its minimum font size under `zoom`.
	   The negative margin gives the dialog back the height the scale took away. */
	function fitCab() {
		const cab = /** @type {HTMLElement | null | undefined} */ (dialog?.querySelector('.cab'));
		if (!cab || !dialog) return;
		const avail = parseFloat(getComputedStyle(dialog).maxHeight) || window.innerHeight - 24;
		const h = cab.offsetHeight; // layout height, the scale does not change it
		const s = Math.min(1, avail / h);
		cab.style.transform = s < 1 ? `scale(${s})` : '';
		cab.style.marginBottom = s < 1 ? `${h * (s - 1)}px` : '';
	}
	$effect(() => {
		if (!claw.open) return;
		let ro = /** @type {ResizeObserver | undefined} */ (undefined);
		tick().then(() => {
			const cab = dialog?.querySelector('.cab');
			if (!cab) return;
			fitCab();
			ro = new ResizeObserver(fitCab); // the message can wrap onto another line
			ro.observe(cab);
		});
		window.addEventListener('resize', fitCab);
		return () => {
			ro?.disconnect();
			window.removeEventListener('resize', fitCab);
		};
	});

	const sleep = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, reducedMotion() ? 0 : ms));
	/** move the claw and wait until it is there */
	async function to(/** @type {{ x?: number, y?: number }} */ p, /** @type {number} */ ms) {
		dur = reducedMotion() ? 0 : ms;
		if (p.x !== undefined) cx = p.x;
		if (p.y !== undefined) cy = p.y;
		clawHum(true);
		await sleep(ms);
		clawHum(false);
	}

	/* ── aiming: lever, arrow buttons, keys ── */
	let dir = 0;
	let raf = 0;
	let lastT = 0;
	function loop(/** @type {number} */ now) {
		const dt = Math.min(0.05, (now - lastT) / 1000);
		lastT = now;
		dur = 0;
		cx = Math.max(MIN, Math.min(MAX, cx + dir * 38 * dt));
		raf = dir ? requestAnimationFrame(loop) : 0;
	}
	function steer(/** @type {number} */ d) {
		if (busy && d) return;
		if (d === dir) return;
		dir = d;
		lever = d;
		clawHum(!!d);
		if (d && !raf) {
			lastT = performance.now();
			raf = requestAnimationFrame(loop);
		}
	}
	/** @param {KeyboardEvent} e */
	function keydown(e) {
		if (!claw.open || busy) return;
		if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
			e.preventDefault();
			if (e.repeat && dir) return;
			steer(e.key === 'ArrowLeft' ? -1 : 1);
		}
	}
	/** @param {KeyboardEvent} e */
	function keyup(e) {
		if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') steer(0);
	}
	/* the lever: drag sideways, it tilts and the claw follows; let go and it springs back */
	/** @type {HTMLElement | undefined} */
	let leverEl = $state();
	let lx = 0;
	/** @param {PointerEvent} e */
	function leverDown(e) {
		if (busy) return;
		lx = e.clientX;
		leverEl?.setPointerCapture(e.pointerId);
	}
	/** @param {PointerEvent} e */
	function leverMove(e) {
		if (!leverEl?.hasPointerCapture(e.pointerId)) return;
		const t = Math.max(-1, Math.min(1, (e.clientX - lx) / 40));
		steer(Math.abs(t) > 0.3 ? Math.sign(t) : 0);
		lever = t;
	}
	function leverUp() {
		steer(0);
		lever = 0;
	}

	/* ── the grab ── */
	async function grab() {
		if (busy || claw.tries <= 0 || !left.length) return;
		steer(0);
		busy = true;
		claw.tries--;
		claw.attempt++;
		const wins = claw.attempt >= 3;
		// the claw takes the plush under it (the nearest one still in the machine)
		const target = left.reduce((a, b) => (Math.abs(slotX(PRIZES.indexOf(b)) - cx) < Math.abs(slotX(PRIZES.indexOf(a)) - cx) ? b : a));
		const tx = slotX(PRIZES.indexOf(target));
		msg = '';
		await to({ x: tx }, 200);
		await to({ y: 1 }, 800);
		shut = true;
		knobClick();
		await sleep(250);
		held = target;
		await to({ y: 0 }, 800);
		if (!wins) {
			// almost there: a wobble just before the chute, and it slips back onto the pile
			sway = 'fail';
			await to({ x: tx + (CHUTE - tx) * 0.78 }, 800);
			sway = '';
			shake = true;
			await sleep(420);
			shake = false;
			held = null;
			// it drops straight down where it slipped, then rolls back to its place on the floor
			free = { id: target, x: cx, y: 0, d: 0, gone: false };
			wahWah();
			await sleep(20);
			free = { id: target, x: cx, y: 1, d: reducedMotion() ? 0 : 420, gone: false };
			await sleep(440);
			free = { id: target, x: tx, y: 1, d: reducedMotion() ? 0 : 520, gone: false };
			await sleep(540);
			free = null;
			shut = false;
			msg = claw.attempt === 1 ? c.slip1 : c.slip2;
			await to({ x: 60 }, 600);
		} else {
			sway = 'win';
			await to({ x: CHUTE }, 1000);
			sway = '';
			shut = false;
			held = null;
			free = { id: target, x: CHUTE, y: 0, d: 0, gone: false };
			await sleep(20);
			free = { id: target, x: CHUTE, y: 1.6, d: reducedMotion() ? 0 : 420, gone: true };
			await sleep(440);
			free = null;
			win(target);
			jackpotFanfare();
			msg = `${c.win.replace('{name}', c.prizes[target].name)} ${c.where}`;
			claw.attempt = 0;
			await to({ x: 60 }, 600);
		}
		if (claw.tries <= 0 && left.length) msg += ` ${c.noTries}`;
		if (!left.length) msg = `${msg} ${c.soldOut}`.trim();
		busy = false;
	}

	function close() {
		if (busy) return;
		steer(0);
		claw.open = false;
	}
	/* a click on the dimmed backdrop closes it (the backdrop is the <dialog> itself, outside the
	   cabinet); only when the press started there too, so a drag off the arrows does not close it */
	let downOut = false;
	const backdropDown = (/** @type {PointerEvent} */ e) => (downOut = e.target === dialog);
	function backdropClick(/** @type {MouseEvent} */ e) {
		if (downOut && e.target === dialog) close();
		downOut = false;
	}
</script>

<svelte:window onkeyup={keyup} />

<dialog
	bind:this={dialog}
	class="machine"
	aria-label={c.aria}
	onclose={() => (claw.open = false)}
	oncancel={(e) => busy && e.preventDefault()}
	onkeydown={keydown}
	onpointerdown={backdropDown}
	onclick={backdropClick}
	data-sfx="off">
	{#if claw.open}
		<div class="cab">
			<div class="top-sign" aria-hidden="true"><span>EMIR-O-MAT</span><span class="dot"></span><span>62</span></div>

			<!-- the glass box -->
			<div class="glass" aria-hidden="true">
				<div class="chute"><span>PRIZE</span></div>
				<div class="rail"></div>
				<div class="claw" class:shut class:shake class:sway-fail={sway === 'fail'} class:sway-win={sway === 'win'} style:--cx={cx} style:--cy={cy} style:--dur="{dur}ms">
					<span class="cable"></span>
					<span class="head">
						<svg viewBox="0 0 40 30"><rect class="hub" x="12" y="0" width="16" height="9" /><path class="arm l" d="M15 8 L6 18 L10 28" /><path class="arm r" d="M25 8 L34 18 L30 28" /></svg>
						{#if held}<span class="held"><Plush id={held} size={60} /></span>{/if}
					</span>
				</div>
				{#each PRIZES as p, i (p)}
					{#if !claw.won.includes(p) && held !== p && free?.id !== p}
						<span class="slot" style:--x={slotX(i)}><Plush id={p} size={60} /></span>
					{/if}
				{/each}
				{#if free}
					<span class="free" class:gone={free.gone} style:--x={free.x} style:--y={free.y} style:--d="{free.d}ms"><Plush id={free.id} size={60} /></span>
				{/if}
			</div>

			<!-- the panel -->
			<div class="panel">
				<!-- lever and button side by side, one hand each -->
				<div class="controls">
				<div class="stick">
					<div
						bind:this={leverEl}
						class="lever"
						role="slider"
						tabindex="0"
						aria-label={c.lever}
						aria-valuemin={MIN}
						aria-valuemax={MAX}
						aria-valuenow={Math.round(cx)}
						style:--tilt={lever}
						onpointerdown={leverDown}
						onpointermove={leverMove}
						onpointerup={leverUp}
						onpointercancel={leverUp}>
						<span class="shaft"></span><span class="knob"></span><span class="base"></span>
					</div>
					<div class="arrows">
						<button type="button" class="arw" aria-label={c.left} disabled={busy} onpointerdown={() => steer(-1)} onpointerup={() => steer(0)} onpointerleave={() => steer(0)} onpointercancel={() => steer(0)}>←</button>
						<button type="button" class="arw" aria-label={c.right} disabled={busy} onpointerdown={() => steer(1)} onpointerup={() => steer(0)} onpointerleave={() => steer(0)} onpointercancel={() => steer(0)}>→</button>
					</div>
				</div>

				<button type="button" class="grab" onclick={grab} disabled={busy || claw.tries <= 0 || !left.length}>{c.grab}</button>
				</div>

				<div class="screen mono">
					<p class="stats" aria-hidden="true"><span>TRIES {claw.tries}</span><span>GRIP 47 %</span></p>
					<p class="msg" aria-live="polite">{msg}</p>
					<p class="fee">{c.fee}</p>
				</div>
			</div>

			<div class="foot">
				<p class="t-meta">{c.hint}</p>
				<button type="button" class="btn-secondary" onclick={close} disabled={busy}>{c.close}</button>
			</div>
		</div>
	{/if}
</dialog>

<style>
	.machine {
		width: min(100% - 24px, 760px);
		max-width: none;
		max-height: calc(100dvh - 24px);
		margin: auto;
		padding: 0;
		overflow: auto;
		background: transparent;
		border: 0;
		color: var(--ink);
	}
	.machine::backdrop {
		background: color-mix(in srgb, var(--black) 72%, transparent);
	}
	/* the cabinet: dark, like the other in-world machines */
	.cab {
		transform-origin: 50% 0;
		--cab: var(--black);
		--cab-ink: var(--paper-c);
		padding: 14px;
		background: var(--cab);
		color: var(--cab-ink);
		border: var(--rule) solid var(--black);
	}
	.top-sign {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 14px;
		padding: 10px;
		margin-bottom: 12px;
		background: var(--accent);
		color: var(--on-accent);
		font-size: clamp(22px, 4vw, 34px);
		font-weight: 900;
		font-stretch: 125%;
		letter-spacing: 0.02em;
	}
	.top-sign .dot {
		width: 12px;
		height: 12px;
		background: var(--red);
	}

	/* ── the glass box ── */
	.glass {
		position: relative;
		aspect-ratio: 16 / 10;
		overflow: hidden;
		background: var(--paper);
		background-image: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px);
		background-size: 24px 24px;
		border: 3px solid var(--cab-ink);
		color: var(--ink);
	}
	.rail {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		height: 4%;
		background: var(--ink);
	}
	.chute {
		position: absolute;
		left: 0;
		bottom: 0;
		width: 18%;
		height: 30%;
		background: var(--ink);
		color: var(--paper);
		display: grid;
		place-items: center;
	}
	.chute span {
		font-family: var(--mono);
		font-size: clamp(9px, 1.6vw, 12px);
		font-weight: 700;
		letter-spacing: 0.1em;
	}
	/* the claw: x across the rail, the head drops by cy */
	.claw {
		position: absolute;
		top: 4%;
		left: calc(var(--cx) * 1%);
		width: 11%;
		height: 96%;
		translate: -50% 0;
		transition: left var(--dur) ease-in-out;
		pointer-events: none;
	}
	.cable {
		position: absolute;
		left: 50%;
		top: 0;
		width: 3px;
		height: calc(2% + var(--cy) * 66%);
		translate: -50% 0;
		background: var(--ink);
		transition: height var(--dur) ease-in-out;
	}
	.head {
		position: absolute;
		left: 0;
		width: 100%;
		top: calc(2% + var(--cy) * 66%);
		transition: top var(--dur) ease-in-out;
	}
	/* the pincers in front of the plush they hold */
	.head svg {
		position: relative;
		z-index: 1;
		display: block;
		width: 100%;
		max-width: none;
		overflow: visible;
	}
	.hub {
		fill: var(--ink);
	}
	.arm {
		fill: none;
		stroke: var(--ink);
		stroke-width: 3;
		transition: transform 0.25s;
	}
	.arm.l {
		transform-origin: 15px 8px;
	}
	.arm.r {
		transform-origin: 25px 8px;
	}
	.shut .arm.l {
		transform: rotate(-16deg);
	}
	.shut .arm.r {
		transform: rotate(16deg);
	}
	.held {
		position: absolute;
		left: 50%;
		top: 48%;
		width: 115%;
		translate: -50% 0;
	}
	.held :global(svg),
	.slot :global(svg),
	.free :global(svg) {
		width: 100%;
		height: auto;
	}
	/* it swings from the cable: the head turns around its top */
	.head {
		transform-origin: 50% 0;
	}
	/* carrying a prize that will slip: the swing grows the closer it gets to the chute */
	.sway-fail .head {
		animation: sway-up 0.8s ease-in-out;
	}
	@keyframes sway-up {
		12% { rotate: 1.5deg; }
		25% { rotate: -2deg; }
		37% { rotate: 3deg; }
		50% { rotate: -4deg; }
		62% { rotate: 5deg; }
		75% { rotate: -6deg; }
		87% { rotate: 7deg; }
		100% { rotate: -7deg; }
	}
	/* the winning carry: nervous, but it holds */
	.sway-win .head {
		animation: sway-small 0.25s ease-in-out 4;
	}
	@keyframes sway-small {
		25% { rotate: 2deg; }
		75% { rotate: -2deg; }
	}
	.shake .head {
		animation: wobble 0.14s linear 3;
	}
	@keyframes wobble {
		25% {
			rotate: -7deg;
		}
		75% {
			rotate: 7deg;
		}
	}
	.slot,
	.free {
		position: absolute;
		left: calc(var(--x) * 1%);
		bottom: 3%;
		width: 12.6%;
		translate: -50% 0;
	}
	/* free flight: from the claw (y 0) down onto the floor (y 1) or into the chute (y > 1) */
	.free {
		bottom: auto;
		top: calc(15% + var(--y) * 62%);
		transition:
			top var(--d) cubic-bezier(0.5, 0, 0.75, 1.4),
			left var(--d) ease-out,
			opacity var(--d);
	}
	.free.gone {
		opacity: 0;
	}

	/* ── the panel ── */
	/* the display left, the controls (lever and GRAB) together on the right */
	.panel {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		gap: 16px;
		margin-top: 14px;
	}
	.screen {
		grid-column: 1;
		grid-row: 1;
	}
	.controls {
		grid-column: 2;
		grid-row: 1;
		display: flex;
		align-items: center;
		gap: 18px;
		padding: 10px 14px;
		border: 2px solid var(--cab-ink);
	}
	.stick {
		display: grid;
		justify-items: center;
		gap: 8px;
	}
	.lever {
		position: relative;
		width: 72px;
		height: 72px;
		cursor: var(--cur-grab, grab);
		touch-action: none;
	}
	.lever:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 2px;
		box-shadow: none;
	}
	.lever .base {
		position: absolute;
		left: 8px;
		right: 8px;
		bottom: 0;
		height: 14px;
		background: var(--cab-ink);
	}
	.lever .shaft {
		position: absolute;
		left: 50%;
		bottom: 10px;
		width: 6px;
		height: 46px;
		translate: -50% 0;
		background: var(--cab-ink);
		transform-origin: 50% 100%;
		rotate: calc(var(--tilt) * 28deg);
		transition: rotate 0.15s;
	}
	.lever .knob {
		position: absolute;
		left: 50%;
		bottom: 48px;
		width: 22px;
		height: 22px;
		margin-left: -11px;
		background: var(--red);
		border: 2px solid var(--cab-ink);
		transform-origin: 11px 49px;
		rotate: calc(var(--tilt) * 28deg);
		transition: rotate 0.15s;
	}
	.arrows {
		display: flex;
		gap: 6px;
	}
	.arw {
		width: 44px;
		height: 44px;
		padding: 0;
		background: var(--cab);
		color: var(--cab-ink);
		border: 2px solid var(--cab-ink);
		font-size: 18px;
		font-weight: 700;
		touch-action: none;
	}
	.arw:active:not(:disabled) {
		background: var(--accent);
		color: var(--on-accent);
	}
	.screen {
		min-height: 104px;
		padding: 10px 12px;
		background: var(--black);
		color: var(--accent);
		border: 2px solid var(--cab-ink);
		text-transform: none;
	}
	.screen p {
		margin: 0;
	}
	.stats {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		font-size: 13px;
		font-weight: 700;
		letter-spacing: 0.08em;
	}
	.msg {
		min-height: 2.9em;
		margin-top: 8px !important;
		color: var(--paper-c);
		font-size: 13px;
		line-height: 1.45;
		letter-spacing: 0.02em;
	}
	.fee {
		margin-top: 6px !important;
		color: color-mix(in srgb, var(--paper-c) 62%, var(--black));
		font-size: 11px;
		letter-spacing: 0.02em;
	}
	/* the big red button: pressed in by its own hard shadow */
	.grab {
		width: 96px;
		height: 96px;
		padding: 0;
		background: var(--red);
		color: var(--paper-c);
		border: 3px solid var(--cab-ink);
		box-shadow: 0 6px 0.6px var(--cab-ink);
		font-size: 15px;
		font-weight: 900;
		font-stretch: 100%;
		text-transform: uppercase;
		transition: transform 0.1s, box-shadow 0.1s;
	}
	.grab:active:not(:disabled) {
		transform: translateY(6px);
		box-shadow: 0 0 0 var(--cab-ink);
	}
	.grab:disabled {
		opacity: 0.45;
		cursor: var(--cur-no, not-allowed);
	}
	.grab:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 3px;
		box-shadow: 0 6px 0.6px var(--cab-ink);
	}
	.foot {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		margin-top: 14px;
	}
	.foot .t-meta {
		margin: 0;
		color: color-mix(in srgb, var(--paper-c) 62%, var(--black));
	}
	.foot .btn-secondary:disabled {
		opacity: 0.45;
	}

	@media (max-width: 560px) {
		.panel {
			grid-template-columns: minmax(0, 1fr);
		}
		.controls {
			grid-column: 1;
			grid-row: 2;
			justify-self: center;
		}
		.grab {
			width: 84px;
			height: 84px;
			font-size: 13px;
		}
	}
	/* phones sideways: the glass on the left, sign, display, controls and CLOSE stacked on the right,
	   so the cabinet is as tall as the glass instead of glass + panel + foot */
	@media (orientation: landscape) and (max-height: 500px) {
		.machine {
			width: min(100% - 24px, 860px);
		}
		.cab {
			display: grid;
			grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
			grid-template-rows: auto 1fr auto;
			column-gap: 14px;
			padding: 12px;
		}
		.top-sign {
			grid-column: 2;
			grid-row: 1;
			margin-bottom: 0;
			padding: 6px;
			font-size: 20px;
		}
		.glass {
			grid-column: 1;
			grid-row: 1 / 4;
			align-self: center;
		}
		.panel {
			grid-column: 2;
			grid-row: 2;
			grid-template-columns: minmax(0, 1fr);
			align-content: center;
			gap: 10px;
			margin-top: 10px;
		}
		.controls {
			grid-column: 1;
			grid-row: 2;
			justify-self: center;
		}
		.foot {
			grid-column: 2;
			grid-row: 3;
			margin-top: 10px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.shake .head,
		.sway-fail .head,
		.sway-win .head {
			animation: none;
		}
		.arm,
		.lever .shaft,
		.lever .knob {
			transition: none;
		}
	}
</style>
