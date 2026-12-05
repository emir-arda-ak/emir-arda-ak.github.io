<script>
	import { base } from '$app/paths';
	import { goto, preloadData } from '$app/navigation';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/case.js';
	import tldrCopy from '$lib/i18n/pages/tldr.js';
	import { mode as siteMode, workBack } from '$lib/mode.svelte.js';
	import { mirrorShutter } from '$lib/shutter.js';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import { projects } from '$lib/components/work/projects.js';
	import MiniPoster from '$lib/components/work/MiniPoster.svelte';
	import Cut from '../Cut.svelte';
	import NextPoster from './NextPoster.svelte';

	/**
	 * The end of a case study: the previous poster or the next one, on the mode menu's diagonal cut. Next is the
	 * lime side. Both halves are links as a whole; the two posters lie in the disc and the one pointed at comes
	 * to the front. ← → pick a side (Enter opens it). A click lets that half take the section, then the page
	 * shutter takes over from its side. Upright screens get the plain card with the next one (NextPoster). @type {{ slug: string }}
	 */
	let { slug } = $props();
	const c = $derived(pick(copy));
	const at = $derived(projects.findIndex((p) => p.slug === slug));
	const prev = $derived(projects[(at - 1 + projects.length) % projects.length]);
	const next = $derived(projects[(at + 1) % projects.length]);

	let side = $state(/** @type {'prev' | 'next' | ''} */ (''));
	/** clicked, the section is leaving */
	let going = $state(/** @type {'prev' | 'next' | ''} */ (''));
	/** @type {HTMLElement | undefined} */
	let root = $state();
	const SWEEP = 360;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let timer;
	$effect(() => () => clearTimeout(timer));
	// the same page component can stay for the next case: start over
	$effect(() => {
		slug;
		going = side = '';
	});

	/** the title as poster lettering: one word per line, a single long word as it breaks on the wall @param {any} p */
	const lines = (p) => (p.title.includes(' ') ? p.title.split(' ') : p.title.length > 12 ? p.lines : [p.title]);

	/** @param {MouseEvent} e @param {'prev' | 'next'} id @param {string} href */
	function leave(e, id, href) {
		if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
		if (reducedMotion()) return; // a plain link
		e.preventDefault();
		if (going) return;
		going = side = id;
		preloadData(href).catch(() => {});
		timer = setTimeout(() => {
			if (id === 'next') mirrorShutter(); // it lies on the right
			goto(href).catch(() => (going = side = ''));
		}, SWEEP * 0.75);
	}

	/** ← → reach the two links while the section is in view and nothing else has the focus @param {KeyboardEvent} e */
	function onkey(e) {
		if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || !root) return;
		const el = document.activeElement;
		const free = !el || el === document.body || el.id === 'main' || root.contains(el);
		const r = root.getBoundingClientRect();
		if (!free || r.top > innerHeight * 0.5 || r.bottom < innerHeight * 0.4) return;
		e.preventDefault();
		/** @type {HTMLElement | null} */ (root.querySelector(e.key === 'ArrowLeft' ? '.prev' : '.fwd'))?.focus({ preventScroll: true });
	}
</script>

<svelte:window onkeydown={onkey} />

{#snippet half(/** @type {'prev' | 'next'} */ id, /** @type {any} */ p)}
	<a
		class="half {id === 'next' ? 'fwd' : 'prev'}"
		href="{base}/work/{p.slug}/"
		aria-label="{id === 'next' ? c.next : c.prev}: {p.title}"
		onclick={(e) => leave(e, id, `${base}/work/${p.slug}/`)}
		onpointerenter={() => (side = going || id)}
		onpointerleave={() => (side = going)}
		onfocus={() => (side = going || id)}
		onblur={() => (side = going)}>
		<span class="words">
			<span class="t-kicker">{id === 'next' ? c.next : c.prev}</span>
			<span class="name">{#each lines(p) as l, i (i)}<span>{l}</span>{/each}</span>
			<span class="key" aria-hidden="true"><span>{id === 'next' ? '→' : '←'}</span></span>
		</span>
	</a>
{/snippet}

<nav class="end" bind:this={root} data-side={side} data-going={going || undefined} style:--sweep="{SWEEP}ms" aria-label={c.more}>
	{@render half('prev', prev)}
	{@render half('next', next)}
	<Cut />
	<div class="posters" aria-hidden="true">
		<span class="p p-prev"><MiniPoster p={prev} /></span>
		<span class="p p-next"><MiniPoster p={next} /></span>
	</div>
	<a class="btn-secondary wall" href="{base}{workBack()}">{siteMode.v === 'tldr' ? pick(tldrCopy).backTldr : c.back}</a>
</nav>
<div class="card"><NextPoster slug={next.slug} title={next.title} /></div>

<style>
	.end {
		--H: clamp(560px, 82svh, 760px);
		--cy: calc(var(--H) * 0.48);
		--w: min(30vw, calc(var(--H) * 0.62));
		--gap: clamp(24px, 2.8vw, 44px);
		--safe: calc(var(--gutter) + 12px);
		--col: min(430px, calc(50vw - var(--w) * 0.49 - var(--gap) - var(--safe)));
		/* INDIGESTION, the longest line, plus what it grows by */
		--fs: min(6vw, calc(var(--H) * 0.12), calc(var(--col) / 4.9));
		--ease: 0.35s cubic-bezier(0.2, 0.9, 0.25, 1);
		--shift: 0vw;
		/* the cut in reverse: lime on the right, where it goes on */
		--cut-bar: var(--paper);
		--cut-disc: var(--paper-c);
		--cut-disc-bar: var(--accent);
		position: relative;
		height: var(--H);
		margin-top: var(--cs-space, 120px);
		overflow: hidden;
		overflow: clip;
		border-block: var(--rule) solid var(--ink);
		background: var(--accent);
		color: var(--ink);
	}
	.end[data-side='prev'] {
		--shift: 5vw;
	}
	.end[data-side='next'] {
		--shift: -5vw;
	}

	.half {
		position: absolute;
		inset: 0;
		color: var(--ink);
		text-decoration: none;
		outline: none; /* the ring sits on the arrow key */
		cursor: var(--cur-pointer, pointer);
		-webkit-tap-highlight-color: transparent;
	}
	.prev {
		--x: calc(50% + var(--cy) * 0.532);
		z-index: 2;
		clip-path: polygon(0 0, var(--x) 0, calc(var(--x) - var(--H) * 0.532) 100%, 0 100%);
	}
	.fwd {
		z-index: 0; /* under the bars: the paper sweeps over its words */
		color: var(--on-accent);
	}
	.words {
		position: absolute;
		top: var(--cy);
		translate: 0 -50%;
		display: grid;
		justify-items: start;
		gap: clamp(10px, 1.2vw, 18px);
		width: var(--col);
	}
	.prev .words {
		right: calc(50% + var(--w) * 0.49 + var(--gap));
	}
	.fwd .words {
		left: calc(50% + var(--w) * 0.49 + var(--gap));
	}
	.words .t-kicker {
		color: inherit;
	}
	.name {
		font-size: var(--fs);
		font-weight: 900;
		font-stretch: 62%;
		line-height: 0.86;
		letter-spacing: -0.01em;
		text-transform: uppercase;
		white-space: nowrap;
		transform-origin: 0 50%;
		transition: scale 0.3s cubic-bezier(0.2, 0.9, 0.25, 1);
	}
	.name span {
		display: block;
	}
	[data-side='prev'] .prev .name,
	[data-side='next'] .fwd .name {
		scale: 1.06;
	}
	[data-side='prev'] .fwd .name,
	[data-side='next'] .prev .name {
		scale: 0.92;
	}
	.key {
		display: grid;
		place-items: center;
		width: clamp(48px, 4.4vw, 60px);
		aspect-ratio: 1;
		margin-top: 4px;
		background: var(--card);
		color: var(--ink);
		border: var(--rule) solid var(--ink);
		box-shadow: 6px 6px 0.6px var(--hard);
		font-size: clamp(22px, 2vw, 28px);
		font-weight: 900;
		line-height: 1;
		transition: transform 0.15s, box-shadow 0.15s;
	}
	.fwd .key {
		background: var(--paper-c);
		color: var(--black);
		border-color: var(--black);
		box-shadow: 6px 6px 0.6px var(--black);
	}
	[data-side='prev'] .prev .key {
		transform: translate(-2px, -2px);
		box-shadow: 8px 8px 0.6px var(--hard);
	}
	[data-side='next'] .fwd .key {
		transform: translate(-2px, -2px);
		box-shadow: 8px 8px 0.6px var(--black);
	}
	.half:active .key,
	[data-going='prev'] .prev .key,
	[data-going='next'] .fwd .key {
		transform: translate(6px, 6px) !important;
		box-shadow: none !important;
	}
	.half:focus-visible .key {
		outline: 3px solid currentColor;
		outline-offset: 4px;
	}
	.fwd:focus-visible .key {
		outline-color: var(--black);
	}

	/* the two posters, pinned over the disc; the next one lies in front until the other is pointed at */
	.posters {
		position: absolute;
		z-index: 3;
		left: 50%;
		top: var(--cy);
		width: calc(var(--w) * 0.56);
		pointer-events: none;
	}
	.p {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		transition: transform 0.35s cubic-bezier(0.2, 0.9, 0.25, 1);
		will-change: transform;
	}
	.p-prev {
		transform: translate(-72%, -50%) rotate(-9deg);
	}
	.p-next {
		z-index: 1;
		transform: translate(-30%, -50%) rotate(6deg);
	}
	[data-side='prev'] .p-prev {
		z-index: 2;
		transform: translate(-56%, -51%) rotate(-3deg) scale(1.08);
	}
	[data-side='prev'] .p-next {
		transform: translate(-22%, -49%) rotate(9deg) scale(0.92);
	}
	[data-side='next'] .p-next {
		transform: translate(-44%, -51%) rotate(3deg) scale(1.08);
	}
	[data-side='next'] .p-prev {
		transform: translate(-78%, -49%) rotate(-12deg) scale(0.92);
	}
	.wall {
		position: absolute;
		z-index: 4;
		left: 50%;
		bottom: clamp(24px, 3.4vw, 40px);
		translate: -50% 0;
		white-space: nowrap;
	}

	/* ── clicked: the half takes the section ── */
	[data-going] .half,
	[data-going] .wall {
		pointer-events: none;
	}
	.end[data-going] {
		--ease: var(--sweep) cubic-bezier(0.7, 0, 0.3, 1);
	}
	.end[data-going='prev'] {
		--shift: calc(50vw + var(--H) * 0.3);
	}
	.end[data-going='next'] {
		--shift: calc(-50vw - var(--H) * 0.3);
	}
	[data-going='next'] .prev .words {
		translate: -110vw -50%;
		transition: translate var(--ease);
	}

	/* the section index stands at the right edge from 1280 px on (CaseNav) */
	@media (min-width: 1280px) {
		.end {
			--safe: max(var(--gutter), 100px);
		}
	}

	/* ── upright screens: no choice, the plain next-poster card instead ── */
	.card {
		display: none;
	}
	@media (max-width: 760px), (max-aspect-ratio: 1/1) {
		.end {
			display: none;
		}
		.card {
			display: block;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.name,
		.key,
		.p {
			transition: none;
		}
	}
</style>
