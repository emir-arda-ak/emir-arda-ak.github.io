<script>
	import { i18n } from '$lib/i18n/index.svelte.js';
	import { t } from './t.svelte.js';
	import Cut from '../Cut.svelte';
	import Face from '../face/Face.svelte';

	/**
	 * Two backgrounds, one person: "I build it." AND "I question it.", cut along the logo diagonal like the mode
	 * menu. Nothing to choose here (he is both), so nothing looks pressable: no keys, no hard shadows. The cut
	 * gives ground to the side under the pointer; the portrait concentrates on one and doubts the other.
	 * For touch and the keyboard it looks at each side once by itself whenever it comes into view; a tap works too.
	 */
	const a = $derived(t().about);
	/* both claims share one size and stay on one line: the longer one sets it.
	   Measured letter width plus the 6 % it grows by: 0.45 em in English, 0.5 em in German (HINTERFRAGE) */
	const em = $derived(Math.max(a.techTitle.length, a.designTitle.length) * (i18n.lang === 'en' ? 0.45 : 0.5));
	/** @type {HTMLElement | undefined} */
	let buildEl = $state();
	/** @type {HTMLElement | undefined} */
	let askEl = $state();
	/** @type {HTMLElement | undefined} */
	let root = $state();
	let inside = $state(false); // a mouse is over it: no glancing meanwhile
	let side = $state(/** @type {'build' | 'ask' | ''} */ (''));

	/** @param {PointerEvent} e */
	function follow(e) {
		if (!root) return;
		inside = e.pointerType === 'mouse';
		const r = root.getBoundingClientRect();
		const upright = matchMedia('(max-width: 760px), (max-aspect-ratio: 1/1)').matches;
		const x = e.clientX - r.left - r.width / 2;
		const y = e.clientY - r.top - r.height * 0.52;
		// which side of the resting cut (62°, lying down on upright screens)
		side = (upright ? y + x * 0.532 : x + y * 0.532) < 0 ? 'build' : 'ask';
	}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="split"
	bind:this={root}
	style:--em={em}
	data-side={side}
	onpointermove={follow}
	onpointerdown={follow}
	onpointerleave={(e) => {
		if (e.pointerType !== 'mouse') return;
		inside = false;
		side = '';
	}}>
	<span class="t-kicker tab">[ {a.twoLabel} ]</span>
	<Cut />
	<dl>
		<div class="half build" bind:this={buildEl}>
			<dt class="t-kicker">{a.techLabel}</dt>
			<dd class="claim">{a.techTitle}</dd>
			<dd class="t-body text">{a.techText}</dd>
		</div>
		<div class="half ask" bind:this={askEl}>
			<dt class="t-kicker">{a.designLabel}</dt>
			<dd class="claim">{a.designTitle}</dd>
			<dd class="t-body text">{a.designText}</dd>
		</div>
	</dl>
	<div class="portrait">
		<Face happy={askEl} sad={buildEl} moods={['focus', 'doubt']} tilt={1.6} idle={!inside} label={a.faceAlt} onglance={(s) => (side = s > 0 ? 'ask' : s < 0 ? 'build' : '')} />
	</div>
	<span class="and hatch" aria-hidden="true">{a.twoAnd}</span>
</div>

<style>
	.split {
		--H: clamp(600px, calc(100svh - var(--header-h)), 860px);
		--cy: calc(var(--H) * 0.52);
		--w: min(30vw, calc(var(--H) * 0.64));
		/* the words stand beside the disc, both columns equally wide; the section index needs the right edge */
		--gap: clamp(24px, 2.8vw, 44px);
		--col: min(480px, calc(50vw - var(--w) * 0.49 - var(--gap) - var(--safe)));
		--safe: calc(var(--gutter) + 12px);
		--fs: min(5vw, calc(var(--H) * 0.105), calc(var(--col) / var(--em)));
		--ease: 0.35s cubic-bezier(0.2, 0.9, 0.25, 1);
		--shift: 0vw;
		position: relative;
		height: var(--H);
		overflow: hidden;
		overflow: clip;
		border-block: var(--rule) solid var(--ink);
		background: var(--paper);
		color: var(--ink);
	}
	.split[data-side='build'] {
		--shift: 4vw;
	}
	.split[data-side='ask'] {
		--shift: -4vw;
	}
	.tab {
		position: absolute;
		z-index: 4;
		top: 0;
		left: var(--pad);
		padding: 10px 14px 9px;
		background: var(--black);
		color: var(--paper-c);
		font-size: clamp(13px, 1.1vw, 15px);
	}
	dl,
	dd {
		margin: 0;
	}
	.half {
		position: absolute;
		z-index: 2;
		top: var(--cy);
		translate: 0 -50%;
		width: var(--col);
		display: grid;
		gap: clamp(12px, 1.6vw, 20px);
	}
	.build {
		right: calc(50% + var(--w) * 0.49 + var(--gap));
		color: var(--on-accent);
	}
	.build dt,
	.ask dt {
		color: inherit;
	}
	.ask {
		left: calc(50% + var(--w) * 0.49 + var(--gap));
	}
	.claim {
		font-size: var(--fs);
		font-weight: 900;
		font-stretch: 75%;
		line-height: 0.92;
		white-space: nowrap;
		letter-spacing: -0.02em;
		text-transform: uppercase;
		transform-origin: 0 50%;
		transition: scale 0.3s cubic-bezier(0.2, 0.9, 0.25, 1);
	}
	[data-side='build'] .build .claim,
	[data-side='ask'] .ask .claim {
		scale: 1.06;
	}
	[data-side='build'] .ask .claim,
	[data-side='ask'] .build .claim {
		scale: 0.95;
	}
	.text {
		max-width: 34ch;
		text-wrap: pretty;
	}
	.portrait {
		position: absolute;
		z-index: 3;
		left: 50%;
		top: calc(var(--cy) - var(--w) * 0.639);
		width: var(--w);
		translate: -50% 0;
		pointer-events: none;
	}
	/* where the menu has the name plate: the AND holds the two halves together */
	.and {
		position: absolute;
		z-index: 4;
		left: 50%;
		top: calc(var(--cy) + var(--w) * 0.4878);
		translate: -50% -50%;
		padding: 8px 18px 6px;
		background: var(--accent);
		color: var(--on-accent);
		border: 3px solid var(--black);
		--hatch-o: 6px;
		font-size: clamp(22px, 2.2vw, 32px);
		font-weight: 900;
		font-stretch: 75%;
		line-height: 1;
		letter-spacing: 0.02em;
		text-transform: uppercase;
	}

	/* the section index stands there from 1280 px on (CaseNav) */
	@media (min-width: 1280px) {
		.split {
			--safe: max(var(--gutter), 100px);
		}
	}

	/* ── upright screens: building above, questioning below ── */
	@media (max-width: 760px), (max-aspect-ratio: 1/1) {
		.split {
			--H: clamp(780px, 100svh, 860px);
			--cy: calc(var(--H) * 0.45);
			--w: min(54vw, calc(var(--H) * 0.28));
			--fs: min(12.5vw, 76px, calc((100vw - 2 * var(--gutter) - 20px) / var(--em)));
		}
		.split[data-side='build'] {
			--shift: 12px;
		}
		.split[data-side='ask'] {
			--shift: -24px;
		}
		.half {
			translate: none;
			width: auto;
			gap: 10px;
		}
		.build {
			top: 60px;
			left: var(--gutter);
			right: var(--gutter);
		}
		.ask {
			top: auto;
			bottom: 28px;
			left: var(--gutter);
			right: var(--gutter);
		}
		.text {
			max-width: 40ch;
		}
		.tab {
			left: 0;
			padding-inline: var(--gutter) 14px;
		}
		.and {
			top: calc(var(--cy) + var(--w) * 0.47);
		}
	}
	/* upright tablets: the lime reaches far down on the left, the words go to the right */
	@media (min-width: 481px) and (max-width: 760px), (min-width: 481px) and (max-aspect-ratio: 1/1) {
		.split {
			--H: clamp(860px, 100svh, 960px);
			--cy: calc(var(--H) * 0.46);
			--w: min(54vw, calc(var(--H) * 0.3));
			--fs: min(76px, calc((58vw - var(--gutter) - 24px) / var(--em)));
		}
		.ask {
			left: 42%;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.claim {
			transition: none;
		}
	}
	/* phones: the claims carry it alone; the bracket tab goes, the small labels stay for screen readers */
	@media (max-width: 640px) {
		.tab {
			display: none;
		}
		dt {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}
</style>
