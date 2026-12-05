<script>
	import { base } from '$app/paths';
	import { flipSound } from '$lib/components/manual/flipSound.js';

	/**
	 * The final print file as a flip book: open spreads on every screen, phones included (two
	 * pages side by side read like the real notebook); leaves turn around the spine
	 * (7 states, cover → back cover). Corner, buttons, swipe and ← → keys all turn pages.
	 * @type {{ c: any }}
	 */
	let { c } = $props();

	const img = (/** @type {string} */ f) => `${base}/img/case-digikick/${f}.jpg`;
	/** the 12 printed pages in reading order */
	const PAGES = /** @type {const} */ (['cover', 'inside', 'guide', 'left', 'right', 'left', 'right', 'left', 'right', 'glossary', 'inside', 'back']);
	const FILE = { cover: 'nb-cover', inside: 'nb-inside-cover', guide: 'nb-guide', left: 'nb-blank-left', right: 'nb-blank-right', glossary: 'nb-glossary', back: 'nb-back-cover' };

	let n = $state(0); // spread 0..6
	let from = $state(0);
	let anim = $state(false);
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let ft;

	const N = 6; // leaves
	const last = 6;

	$effect(() => () => clearTimeout(ft));

	/** @param {number} k */
	function go(k) {
		const to = Math.max(0, Math.min(last, k));
		if (to === n) return;
		for (let i = 0; i < Math.min(Math.abs(to - n), 4); i++) flipSound(i * 0.09);
		clearTimeout(ft);
		from = n;
		n = to;
		anim = true;
		ft = setTimeout(() => (anim = false), 950 + Math.abs(to - from) * 90);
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
		if (dx < -50) next();
		else if (dx > 50) prev();
	}

	/** Leaf state, ported from the design's DCLogic. @param {number} i */
	function leaf(i) {
		const lo = Math.min(n, from);
		const hi = Math.max(n, from);
		const fwd = from < n;
		const flipped = i < n;
		const moving = anim && i >= lo && i < hi;
		const z = moving ? 100 + (fwd ? i : N - i) : flipped ? i + 1 : N - i;
		const d = moving ? (fwd ? i - lo : hi - 1 - i) * 90 : 0;
		return `transform:rotateY(${flipped ? -180 : 0}deg);z-index:${z};transition-delay:${d}ms;box-shadow:${moving ? '0 0 40px rgba(0,0,0,0.35)' : 'none'}`;
	}

	const where = $derived(c.spreads[n]);
	const currentPart = $derived(n === 0 ? 0 : n === last ? 4 : n === 1 ? 1 : n < 5 ? 2 : 3);
</script>

<div class="stage">
	<div class="jumps" role="group" aria-label={c.jumpLabel}>
		{#each c.shortcuts as label, i (label)}
			<button type="button" class="jump" aria-pressed={currentPart === i} onclick={() => go([0, 1, 2, 5, 6][i])}>{label}</button>
		{/each}
	</div>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<div
		class="book"
		class:closed-front={n === 0}
		class:closed-back={n === 6}
		role="group"
		aria-label={c.aria}
		tabindex="0"
		data-sfx="off"
		onkeydown={keys}
		onpointerdown={down}
		onpointerup={up}
		onpointercancel={() => (px = null)}
	>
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
	</div>

	<div class="ctl">
		<button type="button" class="btn-secondary hctl" aria-disabled={n === 0} onclick={prev}>{c.prev}</button>
		<div class="nb-status mono">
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
		box-shadow: 3px 3px 0.6px var(--hard);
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
	.book {
		/* one page = 14 × 28 cm; two pages side by side fit, also on a phone */
		--pw: min(260px, calc((100cqi - 32px) / 2));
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
		box-shadow: -2px 2px 0.6px #e6e3d8, -4px 4px 0.6px #cfccc1, -6px 6px 0.6px #b8b5aa, -20px 30px 40px rgba(0, 0, 0, 0.55);
	}
	.blank.r {
		left: var(--pw);
		box-shadow: 2px 2px 0.6px #e6e3d8, 4px 4px 0.6px #cfccc1, 6px 6px 0.6px #b8b5aa, 20px 30px 40px rgba(0, 0, 0, 0.55);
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
	.where {
		font-size: 14px;
		font-weight: 700;
		letter-spacing: 0.08em;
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
	/* tablets held sideways: the book is sized by the height as well, so tabs, book and controls fit the screen */
	@media (hover: none) and (orientation: landscape) and (min-width: 900px) and (max-height: 1050px) {
		.stage {
			padding-block: 18px;
		}
		.jumps {
			margin-bottom: 18px;
		}
		.book {
			--pw: min(260px, calc((100cqi - 32px) / 2), calc((100svh - 300px) / 2));
		}
		.ctl {
			margin-top: 18px;
		}
	}
	/* phones: the spread label between the buttons, the help under them */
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
		.where {
			order: 1;
			flex: 1;
			min-width: 0;
			font-size: 11px;
			text-align: center;
		}
		.hctl {
			min-width: 0;
		}
		.hctl:last-child {
			order: 2;
		}
		.help {
			order: 3;
			width: 100%;
			margin-top: 0;
			text-align: center;
		}
	}
</style>
