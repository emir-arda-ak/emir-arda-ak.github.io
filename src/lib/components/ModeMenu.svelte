<script>
	import { onMount } from 'svelte';
	import { goto, preloadData } from '$app/navigation';
	import { base } from '$app/paths';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/tldr.js';
	import { modeAsked, rememberMode } from '$lib/mode.svelte.js';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import { mirrorShutter, swapShutter } from '$lib/shutter.js';
	import Logo from './Logo.svelte';
	import LangToggle from './LangToggle.svelte';
	import Face from './face/Face.svelte';
	import Cut from './Cut.svelte';

	/**
	 * The first screen of a visit to /: fun mode or TL;DR. Asked once per session.
	 * A select screen: the two halves are the two buttons, cut along the logo diagonal, the portrait between them.
	 * Rendered into the static HTML so it covers the page before first paint; app.html hides it
	 * (data-mode-seen) when the session already answered, and onMount removes it then.
	 */
	const c = $derived(pick(copy).menu);
	let open = $state(true);
	/** @type {HTMLElement | undefined} */
	let root = $state();
	/** the two labels; the face reads its mood from the distance to them @type {HTMLElement | undefined} */
	let funEl = $state();
	/** @type {HTMLElement | undefined} */
	let tldrEl = $state();
	/** the side under the pointer or the focus: it takes ground from the other @type {'fun' | 'tldr' | ''} */
	let side = $state('');
	/** the answer is in, the screen is leaving @type {'fun' | 'tldr' | ''} */
	let going = $state('');

	onMount(() => {
		if (modeAsked()) {
			open = false;
			return;
		}
		document.body.style.overflow = 'hidden';
		// focus sits on the screen itself (no ring on a button yet): the first Tab lands on Fun
		root?.focus({ preventScroll: true });
		return () => (document.body.style.overflow = '');
	});

	/** @type {Record<string, 'fun' | 'tldr'>} */
	const ARROWS = { ArrowLeft: 'fun', ArrowUp: 'fun', ArrowRight: 'tldr', ArrowDown: 'tldr' };

	/** ms the chosen half needs to take the whole screen; the page transition comes in on its last third */
	const SWEEP = 360;

	/**
	 * The choice is the first half of the transition: the chosen side sweeps across the screen, then the
	 * page shutter takes over from that side. Fun is already underneath (/), TL;DR is a navigation.
	 * @param {'fun' | 'tldr'} id
	 */
	function choose(id) {
		if (going) return;
		const still = reducedMotion();
		if (id === 'tldr') preloadData(`${base}/tldr/`).catch(() => {});
		if (!still) going = side = id;
		setTimeout(id === 'fun' ? fun : tldr, still ? 0 : SWEEP * 0.75);
	}

	function fun() {
		swapShutter({ n: '', kicker: '', name: c.fun.title }, () => {
			rememberMode('fun');
			document.body.style.overflow = '';
			open = false;
			document.getElementById('main')?.focus({ preventScroll: true });
		});
	}

	function tldr() {
		mirrorShutter();
		// the TL;DR page sets the mode itself on arrival (/ is a fun-only page, see +layout.svelte)
		goto(`${base}/tldr/`).catch(() => (going = ''));
	}

	/** Esc = the default (fun); the arrows pick a side (Enter confirms); Tab stays inside the screen */
	/** @param {KeyboardEvent} e */
	function onkey(e) {
		if (!open || going || !root || document.documentElement.dataset.modeSeen) return;
		if (e.key === 'Escape') {
			e.preventDefault();
			choose('fun');
		} else if (e.key in ARROWS) {
			e.preventDefault();
			(ARROWS[e.key] === 'fun' ? funEl : tldrEl)?.closest('button')?.focus({ preventScroll: true });
		} else if (e.key === 'Tab') {
			const f = /** @type {HTMLElement[]} */ ([...root.querySelectorAll('button')]);
			const i = f.indexOf(/** @type {HTMLElement} */ (document.activeElement));
			if (e.shiftKey && i <= 0) {
				e.preventDefault();
				f[f.length - 1].focus();
			} else if (!e.shiftKey && i === f.length - 1) {
				e.preventDefault();
				f[0].focus();
			}
		}
	}
</script>

<svelte:window onkeydown={onkey} />

{#snippet half(/** @type {'fun' | 'tldr'} */ id)}
	<button
		type="button"
		class="half {id}"
		onclick={() => choose(id)}
		onpointerenter={() => (side = going || id)}
		onpointerleave={() => (side = going)}
		onfocus={() => (side = going || id)}
		onblur={() => (side = going)}>
		{#if id === 'fun'}
			<span class="pick" bind:this={funEl}>{@render words(id)}</span>
		{:else}
			<span class="pick" bind:this={tldrEl}>{@render words(id)}</span>
		{/if}
	</button>
{/snippet}

{#snippet words(/** @type {'fun' | 'tldr'} */ id)}
	<span class="name">{c[id].title}</span>
	<span class="sub">{c[id].sub}</span>
	<span class="key" aria-hidden="true"><span>{id === 'fun' ? '←' : '→'}</span></span>
{/snippet}

{#if open}
	<div bind:this={root} class="mode-menu" data-side={side} data-going={going || undefined} style:--sweep="{SWEEP}ms" role="dialog" aria-modal="true" aria-labelledby="mode-title" tabindex="-1">
		<h2 id="mode-title">{c.title}</h2>
		{@render half('fun')}
		{@render half('tldr')}
		<Cut />
		<div class="portrait"><Face happy={funEl} sad={tldrEl} label={c.face} hold={going ? (going === 'fun' ? 1 : -1) : null} /></div>
		<p class="plate"><Logo size={34} /><span>EMIR AK</span></p>
		<div class="lang"><LangToggle /></div>
	</div>
{/if}

<style>
	.mode-menu {
		--H: 100dvh;
		--cy: 53dvh; /* middle of the portrait's disc */
		--w: min(38vw, 62dvh); /* portrait width */
		/* 8 em = RECRUITER- (the longest word, DE) at full width, plus the 1.06 hover scale: the type
		   shrinks until it fits beside the disc */
		--fs: min(5.4vw, 14dvh, calc((50vw - var(--w) * 0.49 - 24px - var(--gutter)) / 8));
		/* outer edge of the words: they stay beside the disc on wide screens */
		--edge: max(var(--gutter), calc(50vw - var(--w) * 0.49 - var(--fs) * 8 - 24px));
		--ease: 0.35s cubic-bezier(0.2, 0.9, 0.25, 1);
		--shift: 0vw; /* the cut moves towards the side not chosen */
		position: fixed;
		inset: 0;
		z-index: 450; /* above the header and the mobile nav, below the page shutter */
		overflow: hidden;
		overflow: clip; /* a focused half must not scroll the screen */
		overscroll-behavior: contain;
		background: var(--paper);
		color: var(--ink);
	}
	.mode-menu:focus {
		outline: none;
	}
	:global(:root[data-mode-seen]) .mode-menu {
		display: none;
	}
	.mode-menu[data-side='fun'] {
		--shift: 5vw;
	}
	.mode-menu[data-side='tldr'] {
		--shift: -5vw;
	}

	/* ── the two halves: still, see-through buttons; the cut between them never moves for the pointer ── */
	.half {
		position: absolute;
		inset: 0;
		padding: 0;
		border: 0;
		background: none;
		outline: none; /* the ring sits on the arrow key */
		cursor: var(--cur-pointer, pointer);
		-webkit-tap-highlight-color: transparent;
	}
	.fun {
		--x: calc(50% + var(--cy) * 0.532);
		z-index: 2;
		color: var(--on-accent);
		clip-path: polygon(0 0, var(--x) 0, calc(var(--x) - 53.2dvh) 100%, 0 100%);
	}
	.tldr {
		z-index: 0; /* under the bars: fun sweeps over its words */
		color: var(--ink);
	}

	.pick {
		position: absolute;
		top: var(--cy);
		translate: 0 -50%;
		display: grid;
		gap: clamp(10px, 1.8dvh, 18px);
	}
	.fun .pick {
		left: var(--edge);
		justify-items: start;
		text-align: left;
	}
	.tldr .pick {
		right: var(--edge);
		justify-items: end;
		text-align: right;
	}
	.name {
		width: min-content;
		font-size: var(--fs);
		font-weight: 900;
		font-stretch: 118%;
		line-height: 0.86;
		letter-spacing: -0.03em;
		text-transform: uppercase;
		transform-origin: 0 100%;
		transition: scale 0.3s cubic-bezier(0.2, 0.9, 0.25, 1);
	}
	.tldr .name {
		transform-origin: 100% 100%;
	}
	[data-side='fun'] .fun .name,
	[data-side='tldr'] .tldr .name {
		scale: 1.06;
	}
	[data-side='fun'] .tldr .name,
	[data-side='tldr'] .fun .name {
		scale: 0.88;
	}
	.sub {
		font-family: var(--mono);
		font-size: clamp(13px, 1.1vw, 16px);
		font-weight: 600;
	}
	/* the arrow key: says which key, and that this can be pressed */
	.key {
		display: grid;
		place-items: center;
		width: clamp(48px, 4.6vw, 64px);
		aspect-ratio: 1;
		margin-top: clamp(4px, 1.4dvh, 14px);
		background: var(--card);
		color: var(--ink);
		border: var(--rule) solid var(--ink);
		box-shadow: 6px 6px 0.6px var(--hard);
		font-size: clamp(22px, 2.2vw, 30px);
		font-weight: 900;
		line-height: 1;
		transition: transform 0.15s, box-shadow 0.15s;
	}
	.fun .key {
		background: var(--paper-c);
		color: var(--black);
		border-color: var(--black);
		box-shadow: 6px 6px 0.6px var(--black);
	}
	.tldr .key {
		margin-right: 6px; /* its shadow ends on the text edge */
	}
	[data-side='fun'] .fun .key,
	[data-side='tldr'] .tldr .key {
		transform: translate(-2px, -2px);
		box-shadow: 8px 8px 0.6px var(--black);
	}
	[data-side='tldr'] .tldr .key {
		box-shadow: 8px 8px 0.6px var(--hard);
	}
	.half:active .key {
		transform: translate(6px, 6px) !important;
		box-shadow: none !important;
	}
	.half:focus-visible .key {
		outline: 3px solid currentColor;
		outline-offset: 4px;
	}
	.fun:focus-visible .key {
		outline-color: var(--black);
	}

	/* ── on top of the cut ── */
	.portrait {
		position: absolute;
		z-index: 3;
		left: 50%;
		top: calc(var(--cy) - var(--w) * 0.639);
		width: var(--w);
		translate: -50% 0;
		pointer-events: none;
	}
	h2,
	.plate {
		position: absolute;
		left: 50%;
		z-index: 4;
		translate: -50% 0;
		margin: 0;
		background: var(--black);
		color: var(--paper-c);
		font-weight: 900;
		font-stretch: 125%;
		letter-spacing: 0.02em;
		line-height: 1;
		text-transform: uppercase;
		white-space: nowrap;
		pointer-events: none;
	}
	h2 {
		top: 0;
		padding: clamp(12px, 2.2dvh, 18px) clamp(20px, 2.2vw, 32px);
		font-size: clamp(16px, 1.7vw, 24px);
	}
	.plate {
		top: calc(var(--cy) + var(--w) * 0.4878);
		translate: -50% -50%;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 20px 10px 14px;
		border: var(--rule) solid var(--paper-c);
		outline: var(--rule) solid var(--black);
		font-size: clamp(16px, 1.6vw, 22px);
	}
	.plate :global(svg) {
		display: block;
		flex: none;
	}
	.lang {
		position: absolute;
		z-index: 4;
		top: clamp(14px, 2.4dvh, 24px);
		right: var(--gutter);
	}

	/* ── the answer is in: the chosen half takes the whole screen, its key stays down ── */
	/* no second click; the screen itself still catches it, so it cannot reach the page underneath */
	[data-going] .half,
	[data-going] .lang {
		pointer-events: none;
	}
	.mode-menu[data-going] {
		--ease: var(--sweep) cubic-bezier(0.7, 0, 0.3, 1);
	}
	.mode-menu[data-going='fun'] {
		--shift: calc(50vw + 30dvh);
	}
	.mode-menu[data-going='tldr'] {
		--shift: calc(-50vw - 30dvh);
	}
	/* TL;DR pushes the fun words out with the cut */
	[data-going='tldr'] .fun .pick {
		translate: -110vw -50%;
		transition: translate var(--ease);
	}
	[data-going='fun'] .fun .key,
	[data-going='tldr'] .tldr .key {
		transform: translate(6px, 6px) !important;
		box-shadow: none !important;
	}
	/* only the head, so the bust stays inside the disc */
	.portrait :global(.head) {
		transition: scale var(--sweep) cubic-bezier(0.2, 0.9, 0.25, 1);
	}
	[data-going='fun'] .portrait :global(.head) {
		scale: 1.05;
	}
	[data-going='tldr'] .portrait :global(.head) {
		scale: 0.96;
	}

	/* ── upright screens: fun above, recruiter mode (tldr) below, the cut lies down ── */
	@media (max-width: 760px), (max-aspect-ratio: 1/1) {
		.mode-menu {
			--cy: 50dvh;
			--w: min(62vw, 36dvh);
			/* RECRUITER- (8 em with the hover scale) fits between the edges and the arrow key */
			--fs: min(15.5vw, 10dvh, calc((100vw - 2 * var(--gutter) - 64px) / 8));
			--edge: var(--gutter);
		}
		.mode-menu[data-side='fun'] {
			--shift: 3dvh;
		}
		.mode-menu[data-side='tldr'] {
			--shift: -3dvh;
		}
		.mode-menu[data-going='fun'] {
			--shift: calc(50dvh + 30vw);
		}
		.mode-menu[data-going='tldr'] {
			--shift: calc(-50dvh - 30vw);
		}
		.fun {
			clip-path: polygon(0 0, 100% 0, 100% calc(50% - 26.6vw), 0 calc(50% + 26.6vw));
		}
		.pick {
			translate: none;
			gap: 10px;
		}
		.fun .pick {
			top: clamp(64px, 10dvh, 104px);
		}
		[data-going='tldr'] .fun .pick {
			translate: 0 -110dvh;
		}
		.tldr .pick {
			top: auto;
			bottom: clamp(24px, 4dvh, 48px);
		}
		/* no room to grow next to the key */
		[data-side='fun'] .fun .name {
			scale: none;
		}
		/* ← becomes ↑, → becomes ↓ */
		.key {
			position: absolute;
			margin: 0 !important;
			top: 0;
		}
		.key span {
			rotate: 90deg;
		}
		.fun .key {
			left: calc(100vw - 2 * var(--edge) - 54px);
		}
		.tldr .key {
			top: auto;
			bottom: 6px;
			right: calc(100vw - 2 * var(--edge) - 48px);
		}
		h2 {
			left: 0;
			translate: none;
			padding: 14px var(--gutter);
			font-size: clamp(13px, 4vw, 22px);
		}
		/* it lies on the lime half here: light colours in both themes */
		.lang {
			top: 8px;
			--ink: var(--black);
			--paper: var(--paper-c);
			--card: var(--paper-c);
			--hard: var(--black);
			color: var(--ink);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.name,
		.key {
			transition: none;
		}
	}
</style>
