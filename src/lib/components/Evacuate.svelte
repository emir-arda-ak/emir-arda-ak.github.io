<script>
	import { tick } from 'svelte';
	import { base } from '$app/paths';
	import { goto } from '$app/navigation';
	import { t } from '$lib/i18n/index.svelte.js';
	import { sirenStart, sirenSet, sirenStop } from '$lib/sfx.js';

	/**
	 * 404 gag: hold to evacuate. Holding winds up a siren and fills the button; letting go early
	 * drains it again. Full = evacuated, home in 3 s, with a way to stay (timed undo).
	 * Mouse/touch: press and hold. Keyboard: hold Space or Enter. Reduced motion: no shake,
	 * the fill itself is state, not motion. A plain link home stays underneath for everyone.
	 */
	const nf = $derived(t().notFound);
	const HOLD = 1500;
	const DRAIN = 450;

	let prog = $state(0);
	/** @type {'idle'|'holding'|'abort'|'done'|'stayed'} */
	let phase = $state('idle');
	let n = $state(3);
	let raf = 0;
	/** @type {ReturnType<typeof setInterval>|undefined} */
	let iv;
	/** @type {HTMLButtonElement|undefined} */
	let stayBtn = $state();

	const msg = $derived(
		phase === 'abort' ? nf.abort : phase === 'done' ? nf.done.replace('{n}', String(n)) : phase === 'stayed' ? nf.stayed : nf.holdHint
	);

	function loop(/** @type {(dt:number)=>boolean} */ step) {
		cancelAnimationFrame(raf);
		let last = performance.now();
		const f = (/** @type {number} */ now) => {
			const dt = now - last;
			last = now;
			if (step(dt)) raf = requestAnimationFrame(f);
		};
		raf = requestAnimationFrame(f);
	}

	function start() {
		if (phase === 'holding' || phase === 'done') return;
		phase = 'holding';
		sirenStart();
		loop((dt) => {
			prog = Math.min(1, prog + dt / HOLD);
			sirenSet(prog);
			if (prog >= 1) {
				complete();
				return false;
			}
			return true;
		});
	}
	function stop() {
		if (phase !== 'holding') return;
		sirenStop();
		phase = prog > 0.12 ? 'abort' : 'idle';
		loop((dt) => {
			prog = Math.max(0, prog - dt / DRAIN);
			return prog > 0;
		});
	}
	async function complete() {
		sirenStop();
		phase = 'done';
		n = 3;
		try {
			navigator.vibrate?.(120);
		} catch {}
		clearInterval(iv);
		iv = setInterval(() => {
			n -= 1;
			if (n <= 0) {
				clearInterval(iv);
				goto(`${base}/`);
			}
		}, 1000);
		await tick();
		stayBtn?.focus();
	}
	function stay() {
		clearInterval(iv);
		phase = 'stayed';
		loop((dt) => {
			prog = Math.max(0, prog - dt / DRAIN);
			return prog > 0;
		});
	}
	/** @param {KeyboardEvent} e */
	function keydown(e) {
		if (e.key !== ' ' && e.key !== 'Enter') return;
		e.preventDefault();
		if (!e.repeat) start();
	}
	/** @param {KeyboardEvent} e */
	function keyup(e) {
		if (e.key === ' ' || e.key === 'Enter') stop();
	}

	$effect(() => () => {
		cancelAnimationFrame(raf);
		clearInterval(iv);
		sirenStop();
	});
</script>

<div class="evac">
	<button
		type="button"
		class="hold"
		class:shake={phase === 'holding' && prog > 0.55}
		class:full={phase === 'done'}
		style="--f:{(prog * 100).toFixed(1)}%"
		aria-describedby="evac-msg"
		data-sfx="off"
		onpointerdown={(e) => {
			if (e.button !== 0) return;
			e.currentTarget.setPointerCapture?.(e.pointerId);
			start();
		}}
		onpointerup={stop}
		onpointercancel={stop}
		onlostpointercapture={stop}
		onkeydown={keydown}
		onkeyup={keyup}
		onblur={stop}
		oncontextmenu={(e) => e.preventDefault()}
	>
		<span class="lbl">{nf.hold}</span>
		<span class="fill" aria-hidden="true"><span class="lbl">{nf.hold}</span></span>
		<span class="pct mono" aria-hidden="true">{Math.round(prog * 100)}%</span>
	</button>

	<p class="msg mono" id="evac-msg" aria-live="polite">{msg}</p>
	{#if phase === 'done'}
		<button type="button" class="stay" bind:this={stayBtn} onclick={stay}>{nf.stay}</button>
	{/if}
	<p class="walk">{nf.walk} <a href="{base}/">{nf.cta} →</a></p>
</div>

<style>
	.evac {
		margin-top: 40px;
		max-width: 560px;
	}
	.hold {
		position: relative;
		display: flex;
		align-items: center;
		width: 100%;
		min-height: 72px;
		padding: 0 96px 0 24px;
		overflow: hidden;
		cursor: var(--cur-pointer, pointer);
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
		-webkit-touch-callout: none;
		background: #fff;
		color: var(--black);
		border: 3px solid var(--black);
		box-shadow: 6px 6px 0.6px var(--black);
		font: inherit;
		text-align: left;
	}
	.hold:active,
	.hold.full {
		transform: translate(3px, 3px);
		box-shadow: 3px 3px 0.6px var(--black);
	}
	.lbl {
		font-weight: 900;
		font-stretch: 110%;
		font-size: clamp(18px, 1.8vw, 24px);
		text-transform: uppercase;
		letter-spacing: 0.02em;
		line-height: 1.1;
		text-wrap: balance;
	}
	/* the black fill reveals an inverted copy of the label, so the text never loses contrast */
	.fill {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		padding: 0 96px 0 24px;
		background: var(--black);
		color: var(--paper-c);
		clip-path: inset(0 calc(100% - var(--f)) 0 0);
	}
	.pct {
		position: absolute;
		right: 16px;
		top: 50%;
		translate: 0 -50%;
		font-size: 15px;
		font-weight: 700;
		color: var(--red);
		mix-blend-mode: normal;
	}
	.shake {
		animation: rattle 90ms steps(2) infinite;
	}
	@keyframes rattle {
		50% { translate: 1px -1px; }
	}
	.msg {
		margin: 18px 0 0;
		min-height: 1.4em;
		font-size: 14px;
		font-weight: 700;
		line-height: 1.4;
		letter-spacing: 0.04em;
	}
	.stay {
		margin-top: 12px;
		min-height: 48px;
		padding: 0 18px;
		background: var(--black);
		color: #fff;
		border: 3px solid #fff;
		font: inherit;
		font-weight: 800;
		font-size: 15px;
		text-transform: uppercase;
		cursor: var(--cur-pointer, pointer);
	}
	.walk {
		margin: 28px 0 0;
		font-size: 16px;
		font-weight: 600;
	}
	.walk a {
		color: inherit;
		font-weight: 900;
		text-decoration: underline;
		text-decoration-thickness: 3px;
		text-underline-offset: 4px;
	}
	@media (max-width: 480px) {
		.hold,
		.fill {
			padding: 0 72px 0 16px;
		}
		.lbl {
			font-size: 17px;
		}
		.pct {
			right: 12px;
			font-size: 13px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.shake {
			animation: none;
		}
	}
</style>
