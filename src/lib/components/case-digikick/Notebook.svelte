<script>
	import { base } from '$app/paths';
	import { flipSound } from '$lib/components/manual/flipSound.js';

	/**
	 * The final print file as a flip book. Wide screens: open spreads, leaves turn around the
	 * spine (7 states, cover → back cover). Narrow screens: one page at a time, the page turns
	 * away to the left (12 pages). Same page order in both, so switching keeps your place.
	 * Corner, buttons, swipe and ← → keys all turn pages.
	 * @type {{ c: any }}
	 */
	let { c } = $props();

	const img = (/** @type {string} */ f) => `${base}/img/case-digikick/${f}.jpg`;
	/** the 12 printed pages in reading order */
	const PAGES = /** @type {const} */ (['cover', 'inside', 'guide', 'left', 'right', 'left', 'right', 'left', 'right', 'glossary', 'inside', 'back']);
	const FILE = { cover: 'nb-cover', inside: 'nb-inside-cover', guide: 'nb-guide', left: 'nb-blank-left', right: 'nb-blank-right', glossary: 'nb-glossary', back: 'nb-back-cover' };

	/** @type {HTMLElement | undefined} */
	let stage = $state();
	let spread = $state(true); // false = one page at a time
	let n = $state(0); // spread: 0..6 · single: 0..11
	let from = $state(0);
	let anim = $state(false);
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let ft;

	const N = $derived(spread ? 6 : 12);
	const last = $derived(spread ? 6 : 11);

	$effect(() => {
		if (!stage) return;
		const ro = new ResizeObserver(([e]) => {
			const wide = e.contentRect.width >= 600;
			if (wide === spread) return;
			// keep your place: page index ↔ spread index
			n = wide ? Math.floor((n + 1) / 2) : n === 0 ? 0 : n === 6 ? 11 : 2 * n - 1;
			from = n;
			anim = false;
			spread = wide;
		});
		ro.observe(stage);
		return () => (ro.disconnect(), clearTimeout(ft));
	});

	/** @param {number} k */
	function go(k) {
		const to = Math.max(0, Math.min(last, k));
		if (to === n) return;
		for (let i = 0; i < Math.min(Math.abs(to - n), 4); i++) flipSound(i * 0.09);
		clearTimeout(ft);
		from = n;
		n = to;
		anim = true;
		ft = setTimeout(() => (anim = false), (spread ? 950 : 850) + Math.abs(to - from) * 90);
	}
	const next = () => go(n + 1);
	const prev = () => go(n - 1);

	/** @param {KeyboardEvent} e */
	function keys(e) {
		if (e.key === 'ArrowRight') (e.preventDefault(), next());
		else if (e.key === 'ArrowLeft') (e.preventDefault(), prev());
	}
	/** @type {number | null} */
	let px = null;
	const down = (/** @type {PointerEvent} */ e) => (px = e.clientX);
	/** @param {PointerEvent} e */
	function up(e) {
		if (px === null) return;
		const dx = e.clientX - px;
		px = null;
		const min = spread ? 60 : 50;
		if (dx < -min) next();
		else if (dx > min) prev();
	}

	/** Leaf state, ported from the design's DCLogic. @param {number} i */
	function leaf(i) {
		const lo = Math.min(n, from);
		const hi = Math.max(n, from);
		const fwd = from < n;
		const flipped = i < n;
		const moving = anim && i >= lo && i < hi;
		const z = moving ? 100 + (fwd ? i : N - i) : flipped ? (spread ? i + 1 : 0) : N - i;
		const d = moving ? (fwd ? i - lo : hi - 1 - i) * 90 : 0;
		return `transform:rotateY(${flipped ? -180 : 0}deg);z-index:${z};transition-delay:${d}ms;box-shadow:${moving ? '0 0 40px rgba(0,0,0,0.35)' : 'none'}`;
	}

	const where = $derived(spread ? c.spreads[n] : c.pages[n]);
	const num = $derived(`${String(n + 1).padStart(2, '0')} / ${N}`);
	const currentPart = $derived(n === 0 ? 0 : n === last ? 4 : spread ? (n === 1 ? 1 : n < 5 ? 2 : 3) : n < 3 ? 1 : n < 9 ? 2 : n === 9 ? 3 : -1);
</script>

<div class="stage" bind:this={stage}>
	<div class="jumps" role="group" aria-label={c.jumpLabel}>
		{#each c.shortcuts as label, i (label)}
			<button type="button" class="jump" aria-pressed={currentPart === i} onclick={() => go((spread ? [0, 1, 2, 5, 6] : [0, 2, 3, 9, 11])[i])}>{label}</button>
		{/each}
	</div>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<div
		class="book"
		class:spread
		class:single={!spread}
		class:closed-front={spread && n === 0}
		class:closed-back={spread && n === 6}
		role="group"
		aria-label={spread ? c.aria : c.ariaSingle}
		aria-roledescription={spread ? undefined : 'notebook'}
		tabindex="0"
		data-sfx="off"
		onkeydown={keys}
		onpointerdown={down}
		onpointerup={up}
		onpointercancel={() => (px = null)}
	>
		{#if spread}
			<div class="blank l" aria-hidden="true" style="opacity:{n > 1 ? 1 : 0}"></div>
			<div class="blank r" aria-hidden="true" style="opacity:{n < 5 ? 1 : 0}"></div>
			{#each [0, 1, 2, 3, 4, 5] as i (i)}
				{@const f = PAGES[2 * i]}
				{@const b = PAGES[2 * i + 1]}
				<div class="leaf" style={leaf(i)}>
					<div class="face front" aria-hidden={i !== n} style="pointer-events:{i === n ? 'auto' : 'none'}">
						<img src={img(FILE[f])} alt={c.alts[f]} draggable="false" />
						<button type="button" class="curl r" aria-label={c.nextPage} tabindex={i === n ? 0 : -1} onclick={next}></button>
					</div>
					<div class="face back" aria-hidden={i !== n - 1} style="pointer-events:{i === n - 1 ? 'auto' : 'none'}">
						<img src={img(FILE[b])} alt={c.alts[b]} draggable="false" />
						<button type="button" class="curl l" aria-label={c.prevPage} tabindex={i === n - 1 ? 0 : -1} onclick={prev}></button>
					</div>
				</div>
			{/each}
		{:else}
			<div class="blank one" aria-hidden="true" style="opacity:{n < 11 ? 1 : 0}"></div>
			{#each PAGES as p, i (i)}
				<div class="leaf page {i % 2 ? 'back' : 'front'}" aria-hidden={i !== n} style="{leaf(i)};pointer-events:{i === n ? 'auto' : 'none'}">
					<img src={img(FILE[p])} alt={c.alts[p]} draggable="false" />
					{#if i > 0}<button type="button" class="curl l" aria-label={c.prevPage} tabindex={i === n ? 0 : -1} onclick={prev}></button>{/if}
					{#if i < 11}<button type="button" class="curl r" aria-label={c.nextPage} tabindex={i === n ? 0 : -1} onclick={next}></button>{/if}
				</div>
			{/each}
		{/if}
	</div>

	<div class="ctl">
		<button type="button" class="btn-secondary hctl" aria-disabled={n === 0} onclick={prev}>{c.prev}</button>
		<div class="nb-status mono">
			{#if !spread}<div class="num">{num}</div>{/if}
			<div class="where" aria-live="polite">{where}</div>
			<div class="help"><span class="h-mouse">{c.help}</span><span class="h-touch">{c.helpTouch}</span></div>
		</div>
		<button type="button" class="btn-secondary hctl" aria-disabled={n === last} onclick={next}>{c.next}</button>
	</div>
</div>

<style>
	.stage {
		container-type: inline-size;
		margin-top: 32px;
		padding: 24px 0;
		overflow: hidden;
		border-block: 3px solid var(--ink);
		background: var(--paper);
	}
	.jumps {
		display: flex;
		justify-content: center;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0 16px 24px;
	}
	.jump {
		min-height: 44px;
		padding: 8px 12px;
		border: 2px solid var(--ink);
		background: var(--card);
		color: var(--ink);
		box-shadow: 3px 3px 0 var(--hard);
		font: 600 12px / 1.4 var(--mono);
		cursor: var(--cur-pointer, pointer);
		transition: transform 0.15s, box-shadow 0.15s;
	}
	.jump[aria-pressed='true'],
	.jump:hover {
		background: var(--accent);
		color: var(--on-accent);
		border-color: var(--black);
	}
	.jump:active {
		transform: translate(3px, 3px);
		box-shadow: 0 0 0 var(--hard);
	}
	.jump:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: 3px;
	}

	/* ── the book ── */
	.book {
		position: relative;
		margin: 0 auto;
		outline: none;
		touch-action: pan-y;
		user-select: none;
		-webkit-user-select: none;
	}
	.book:focus-visible {
		box-shadow: 0 0 0 4px var(--paper), 0 0 0 7px var(--ink);
	}
	.book.spread {
		/* one page = 14 × 28 cm; two pages side by side must fit with room for the shift */
		--pw: min(260px, calc((100cqi - 64px) / 2));
		width: calc(var(--pw) * 2);
		height: calc(var(--pw) * 2);
		perspective: 2200px;
		transition: transform 800ms cubic-bezier(0.3, 0.7, 0.2, 1);
	}
	/* closed: centre the single visible cover */
	.book.closed-front {
		transform: translateX(calc(var(--pw) / -2));
	}
	.book.closed-back {
		transform: translateX(calc(var(--pw) / 2));
	}
	.book.single {
		--pw: min(260px, calc(100cqi - 48px));
		width: var(--pw);
		height: calc(var(--pw) * 2);
		perspective: 1500px;
	}

	.blank {
		position: absolute;
		top: 0;
		width: var(--pw);
		height: 100%;
		background: #fff;
		transition: opacity 300ms;
	}
	.blank.l {
		left: 0;
		box-shadow: -2px 2px 0 #e6e3d8, -4px 4px 0 #cfccc1, -6px 6px 0 #b8b5aa, -20px 30px 40px rgba(0, 0, 0, 0.55);
	}
	.blank.r {
		left: var(--pw);
		box-shadow: 2px 2px 0 #e6e3d8, 4px 4px 0 #cfccc1, 6px 6px 0 #b8b5aa, 20px 30px 40px rgba(0, 0, 0, 0.55);
	}
	.blank.one {
		left: 0;
		box-shadow: 2px 2px 0 #e6e3d8, 4px 4px 0 #cfccc1, 6px 6px 0 #b8b5aa, 10px 20px 30px rgba(0, 0, 0, 0.55);
	}

	.leaf {
		position: absolute;
		top: 0;
		left: var(--pw);
		width: var(--pw);
		height: 100%;
		transform-origin: 0 50%;
		transform-style: preserve-3d;
		transition: transform 850ms cubic-bezier(0.45, 0.05, 0.25, 1);
	}
	.single .leaf {
		left: 0;
		overflow: hidden;
		background: #fff;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
		transition-duration: 750ms;
	}
	.face {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: #fff;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
	}
	.face.back {
		transform: rotateY(180deg);
	}
	img {
		display: block;
		width: 100%;
		height: 100%;
		-webkit-user-drag: none;
	}
	/* spine shading */
	.front::after,
	.back::after {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: linear-gradient(to right, rgba(0, 0, 0, 0.18), rgba(0, 0, 0, 0.04) 6%, rgba(0, 0, 0, 0) 12%);
	}
	.back::after {
		background: linear-gradient(to left, rgba(0, 0, 0, 0.18), rgba(0, 0, 0, 0.04) 6%, rgba(0, 0, 0, 0) 12%);
	}

	/* page corners: hover/focus lifts them a bit more */
	.curl {
		position: absolute;
		bottom: 0;
		z-index: 5;
		width: 48px;
		height: 48px;
		padding: 0;
		border: 0;
		cursor: var(--cur-pointer, pointer);
		transition: width 180ms, height 180ms;
	}
	.curl.r {
		right: 0;
		background: linear-gradient(135deg, rgba(0, 0, 0, 0) 50%, #d9d6cb 50%, #f7f5ee 78%);
		box-shadow: -3px -3px 6px rgba(0, 0, 0, 0.18);
	}
	.curl.l {
		left: 0;
		background: linear-gradient(225deg, rgba(0, 0, 0, 0) 50%, #d9d6cb 50%, #f7f5ee 78%);
		box-shadow: 3px -3px 6px rgba(0, 0, 0, 0.18);
	}
	.curl:hover,
	.curl:focus-visible,
	.curl:active {
		width: 72px;
		height: 72px;
	}
	.single .curl:hover,
	.single .curl:focus-visible,
	.single .curl:active {
		width: 64px;
		height: 64px;
	}
	.curl:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: -3px;
	}

	/* ── controls ── */
	.ctl {
		margin: clamp(22px, 2.4vw, 34px) auto 0;
		width: min(720px, calc(100% - 32px));
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.hctl {
		flex: none;
		min-width: 104px;
	}
	.hctl[aria-disabled='true'] {
		opacity: 0.35;
		cursor: var(--cur-default, default);
	}
	.nb-status {
		min-width: 0;
		text-align: center;
		color: var(--ink);
	}
	.num,
	.where {
		font-size: 14px;
		font-weight: 700;
		letter-spacing: 0.08em;
	}
	.num + .where {
		margin-top: 4px;
		font-size: 11px;
		color: var(--muted);
	}
	.help {
		margin-top: 5px;
		font-size: 11px;
		color: var(--muted);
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
	/* phones: label and help go under the buttons, like the mobile design */
	@container (max-width: 599px) {
		.jumps {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* an odd button out takes the whole last row */
		.jump:last-child:nth-child(odd) {
			grid-column: 1 / -1;
		}
		.ctl {
			flex-wrap: wrap;
		}
		.nb-status {
			display: contents;
		}
		.num {
			order: 1;
			flex: 1;
		}
		.hctl:last-child {
			order: 2;
		}
		.num + .where,
		.help {
			order: 3;
			width: 100%;
			text-align: center;
		}
		.num + .where {
			margin-top: 8px;
		}
		.help {
			order: 4;
			margin-top: 0;
		}
	}
</style>
