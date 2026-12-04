<script>
	import { sound, setMuted } from '$lib/sound.svelte.js';
	import { tapeSound } from '$lib/sfx.js';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';

	/**
	 * Mute for the whole site, next to the light bulb. The gag: two strips of lime gaffer tape slap
	 * across the speaker in an X (the slaps are the last sounds you hear), the sound waves get
	 * squashed. Sound back on: the tape is ripped off (the first sound you hear again) and the waves
	 * pop back. A little note hangs under the button for a moment. Not stored: every visit starts
	 * with sound. Reduced motion: no animation, the state and the note just switch.
	 */
	let { size = 44 } = $props();

	let cls = $state('');
	let note = $state('');
	let noteKey = $state(0);
	let busy = false;
	/** @type {ReturnType<typeof setTimeout>[]} */
	let timers = [];
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let noteT;

	const muted = $derived(sound.muted);
	const label = $derived(muted ? t().sound.unmute : t().sound.mute);

	const later = (/** @type {number} */ ms, /** @type {() => void} */ fn) => timers.push(setTimeout(fn, ms));
	function showNote(/** @type {string} */ text) {
		clearTimeout(noteT);
		note = text;
		noteKey++;
		noteT = setTimeout(() => (note = ''), 1700);
	}

	function toggle() {
		if (busy) return;
		const calm = reducedMotion();
		if (!muted) {
			// the slaps first, then the silence
			tapeSound('slap');
			if (calm) return (setMuted(true), showNote(t().sound.noteOff));
			busy = true;
			cls = 'slap1';
			later(120, () => ((cls = 'slap2'), tapeSound('slap')));
			later(420, () => {
				setMuted(true);
				cls = '';
				busy = false;
				showNote(t().sound.noteOff);
			});
		} else {
			// sound back first, so the rip is the first thing you hear
			setMuted(false);
			tapeSound('rip');
			if (calm) return showNote(t().sound.noteOn);
			busy = true;
			cls = 'rip';
			later(440, () => {
				cls = '';
				busy = false;
				showNote(t().sound.noteOn);
			});
		}
	}

	$effect(() => () => {
		timers.forEach(clearTimeout);
		clearTimeout(noteT);
	});
</script>

<span class="wrap">
	<button
		type="button"
		class="spk {cls}"
		class:is-muted={muted}
		style="width:{size}px;height:{size}px"
		aria-label={label}
		title={label}
		aria-pressed={muted}
		onclick={toggle}>
		<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">
			<path class="body" d="M3 9 H7 L12 5 V19 L7 15 H3 Z" />
			<g class="waves"><path class="w1" d="M15 9.5 L16.6 12 L15 14.5" /><path class="w2" d="M18 7 L20.6 12 L18 17" /></g>
			<!-- gaffer tape, two strips in an X; the zigzag ends are torn -->
			<g transform="rotate(-34 12 12)"><polygon class="tape t1" points="0.5,9.6 23.5,9.6 22.7,10.8 23.5,12 22.7,13.2 23.5,14.4 0.5,14.4 1.3,13.2 0.5,12 1.3,10.8" /></g>
			<g transform="rotate(34 12 12)"><polygon class="tape t2" points="0.5,9.6 23.5,9.6 22.7,10.8 23.5,12 22.7,13.2 23.5,14.4 0.5,14.4 1.3,13.2 0.5,12 1.3,10.8" /></g>
		</svg>
	</button>
	{#if note}
		{#key noteKey}<span class="note" aria-hidden="true">{note}</span>{/key}
	{/if}
	<span class="sr-only" aria-live="polite">{note}</span>
</span>

<style>
	.wrap {
		position: relative;
		display: inline-flex;
		flex: none;
	}
	.spk {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		flex: none;
		padding: 0;
		background: transparent;
		color: var(--ink);
		border: 2px solid var(--ink);
	}
	.spk svg {
		overflow: visible;
	}
	.body {
		transition: fill 0.15s;
	}
	.spk:not(.is-muted):hover .body,
	.spk:not(.is-muted):focus-visible .body {
		fill: var(--accent);
	}
	/* hover: the waves pulse outward; taped up: the tape twitches */
	.waves path {
		transform-box: fill-box;
		transform-origin: left center;
	}
	.spk:not(.is-muted):hover .w1,
	.spk:not(.is-muted):focus-visible .w1 {
		animation: wave 0.5s ease-out;
	}
	.spk:not(.is-muted):hover .w2,
	.spk:not(.is-muted):focus-visible .w2 {
		animation: wave 0.5s ease-out 0.08s;
	}
	@keyframes wave {
		40% { transform: translateX(2px) scaleY(1.15); }
	}
	.tape {
		fill: var(--accent);
		stroke: var(--black);
		stroke-width: 1;
		opacity: 0;
		transform-box: fill-box;
		transform-origin: center;
	}
	.is-muted .tape {
		opacity: 1;
	}
	.is-muted .waves {
		opacity: 0;
	}
	.is-muted:hover .tape,
	.is-muted:focus-visible .tape {
		animation: twitch 0.3s ease-in-out;
	}
	@keyframes twitch {
		30% { transform: rotate(-4deg); }
		65% { transform: rotate(3deg); }
	}

	/* mute: strip one slaps on, strip two 120 ms later, the waves get squashed flat */
	.slap1 .t1,
	.slap2 .t1,
	.slap2 .t2 {
		opacity: 1;
		animation: slap 160ms cubic-bezier(0.2, 1.6, 0.5, 1) both;
	}
	.slap2 .t1 {
		animation: none;
	}
	@keyframes slap {
		from { opacity: 0; transform: translateY(-7px) scale(1.7); }
	}
	.slap1 .waves path,
	.slap2 .waves path {
		transform-origin: left center;
		animation: squash 180ms ease-in forwards;
	}
	.slap2 .waves {
		opacity: 0;
	}
	@keyframes squash {
		to { transform: scaleX(0.1); opacity: 0; }
	}
	.slap1,
	.slap2 {
		animation: thud 120ms ease-out;
	}
	@keyframes thud {
		50% { translate: 0 2px; }
	}

	/* sound on: the tape is ripped off up and away (top strip first), the waves spring back */
	.rip .t1,
	.rip .t2 {
		animation: rip 320ms cubic-bezier(0.5, 0, 0.8, 0.6) both;
	}
	.rip .t1 {
		--rx: -12px;
		--rr: -40deg;
		animation-delay: 70ms;
	}
	.rip .t2 {
		--rx: 14px;
		--rr: 35deg;
	}
	@keyframes rip {
		0% { opacity: 1; transform: none; }
		100% { opacity: 0; transform: translate(var(--rx), -18px) rotate(var(--rr)); }
	}
	.rip .waves path {
		animation: pop 300ms cubic-bezier(0.3, 1.8, 0.5, 1) 170ms both;
	}
	@keyframes pop {
		from { transform: scale(0); opacity: 0; }
	}

	/* the note: a small paper slip hanging under the button for a moment */
	.note {
		position: absolute;
		top: calc(100% + 10px);
		right: -6px;
		z-index: 5;
		padding: 5px 9px;
		border: 2px solid var(--ink);
		background: var(--card);
		color: var(--ink);
		font-family: var(--mono);
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		white-space: nowrap;
		rotate: -3deg;
		pointer-events: none;
		animation: note 1700ms ease-out both;
	}
	/* reduced motion: no fade (the global rule would end it invisible at once); it just sits there until it's removed */
	@media (prefers-reduced-motion: reduce) {
		.note {
			animation: none;
		}
	}
	@keyframes note {
		0% { opacity: 0; translate: 0 -8px; }
		12%, 82% { opacity: 1; translate: 0 0; }
		100% { opacity: 0; translate: 0 0; }
	}
</style>
