<script>
	import { onMount, tick } from 'svelte';
	import { pick } from '$lib/i18n/index.svelte.js';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import copy from '$lib/i18n/pages/manual.js';
	import Page from './Page.svelte';
	import { flipSound } from './flipSound.js';

	const c = $derived(pick(copy));

	/** The 16 physical pages, in reading order. Features (§ 3) and safety warnings (§ 6) fill a
	    whole spread each, so their two halves sit on an odd | even pair. */
	const PAGES = [
		{ id: 'cover' },
		{ id: 'inside' },
		{ id: 'contents', pn: '01' },
		{ id: 's1', pn: '02' },
		{ id: 's2', pn: '03' },
		{ id: 's3', pn: '04' },
		{ id: 's3b', pn: '05' },
		{ id: 's4', pn: '06' },
		{ id: 's5', pn: '07' },
		{ id: 's6', pn: '08' },
		{ id: 's6b', pn: '09' },
		{ id: 's7', pn: '10' },
		{ id: 's8', pn: '11' },
		{ id: 's9', pn: '12' },
		{ id: 'notes', pn: '13' },
		{ id: 'back' }
	];
	const LAST = PAGES.length - 1;
	const SPREADS = PAGES.length / 2;

	// Canonical position = single-page index p (0 … 13). A spread shows pages 2n-1 | 2n.
	let p = $state(0);
	let fromP = $state(0);
	let anim = $state(false);
	let wide = $state(false);
	let ready = $state(false);

	/** @type {HTMLElement | undefined} */
	let book = $state();
	/** @type {HTMLElement | undefined} */
	let bar = $state();
	/** Spread mode: the booklet fills the window between header, controls bar and site footer
	    (`avail`) and zooms the open booklet to fit it. Single pages (phones): `avail` leaves the
	    footer out, it sits below; the booklet is as tall as its longest page and the window scrolls. */
	let avail = $state(0);
	let fitZoom = $state(1);
	const MIN_ZOOM = 0.5;
	const MAX_W = 1240;
	const STAGE_PAD = 40; // vertical stage padding in spread mode (2 × 20px)
	/* The zoom changes the booklet's logical width, so text can rewrap and change its height, which
	   fires the ResizeObserver again. Near a wrap point that loops (a word jumping lines). So a
	   re-fit from the observer may shrink, but only grows for a real gain; window changes pass `true`. */
	const GROW_MIN = 0.05;
	function fit(force = false) {
		const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 64;
		const foot = [...document.querySelectorAll('footer')].pop();
		const footH = wide ? (foot?.offsetHeight ?? 0) : 0;
		avail = Math.max(320, window.innerHeight - header - (bar?.offsetHeight ?? 70) - footH);
		checkMore();
		if (!book || !wide) return (fitZoom = 1);
		const natural = book.getBoundingClientRect().height / fitZoom;
		const naturalW = book.getBoundingClientRect().width / fitZoom;
		/* fit the height, and never let the open spread grow wider than MAX_W (it reads like a poster otherwise) */
		const z = Math.max(MIN_ZOOM, Math.min(1, (avail - STAGE_PAD) / natural, MAX_W / naturalW));
		if (force === true || z < fitZoom || z - fitZoom > GROW_MIN) fitZoom = z;
	}
	const refit = () => fit(true);

	/* phones: a long page goes on below the controls bar; a tab on the bar says so until its end is in view */
	let more = $state(false);
	function checkMore() {
		if (wide || !book || !bar) return (more = false);
		more = contentBottom(book) > bar.getBoundingClientRect().top + 24;
	}
	/* where the open page's content really ends: the booklet is as tall as its longest page, so a
	   short page leaves only empty paper below, and the tab would point at nothing */
	function contentBottom(/** @type {HTMLElement} */ bk) {
		const root = bk.querySelector('.face.front:not([inert]) > *');
		if (!root) return bk.getBoundingClientRect().bottom;
		let end = root.getBoundingClientRect().top;
		for (const el of root.children) {
			if (el.classList.contains('pn')) continue; // the page number alone is no reason to scroll
			const at = getComputedStyle(el).position;
			if (at === 'absolute' || at === 'fixed') continue;
			end = Math.max(end, el.getBoundingClientRect().bottom);
		}
		return end;
	}
	const scrollMore = () => window.scrollBy({ top: window.innerHeight * 0.6, behavior: reducedMotion() ? 'auto' : 'smooth' });

	const N = $derived(wide ? SPREADS : PAGES.length); // number of leaves
	const pos = $derived(wide ? Math.ceil(p / 2) : p);
	/* a turned page has its own length: check the "more below" tab again once it is in place */
	$effect(() => {
		void pos;
		tick().then(checkMore);
	});
	const from = $derived(wide ? Math.ceil(fromP / 2) : fromP);
	const maxPos = $derived(wide ? SPREADS : LAST);
	const step = $derived(wide ? 90 : 70);
	const where = $derived(wide ? c.whereSpread[pos] : c.whereSingle[pos]);

	const leaves = $derived.by(() => {
		const lo = Math.min(pos, from), hi = Math.max(pos, from), fwd = from < pos;
		return Array.from({ length: N }, (_, i) => {
			const flipped = i < pos;
			const moving = anim && i >= lo && i < hi;
			return {
				i,
				flipped,
				z: moving ? 100 + (fwd ? i : N - i) : flipped ? i + 1 : N - i,
				d: moving && !reducedMotion() ? (fwd ? i - lo : hi - 1 - i) * step : 0,
				moving,
				front: wide ? PAGES[2 * i] : PAGES[i],
				back: wide ? PAGES[2 * i + 1] : null,
				frontOn: i === pos,
				backOn: wide && i === pos - 1
			};
		});
	});

	let timer;
	/** Go to a position in the current mode's units (spread index or page index). */
	function go(k) {
		const to = Math.max(0, Math.min(maxPos, k));
		if (to === pos) return;
		const dist = Math.abs(to - pos);
		for (let s = 0; s < Math.min(dist, 4); s++) flipSound(s * (wide ? 0.09 : 0.07));
		fromP = p;
		p = wide ? Math.min(LAST, to * 2) : to;
		anim = true;
		clearTimeout(timer);
		timer = setTimeout(() => (anim = false), (wide ? 950 : 850) + dist * step);
		afterTurn();
	}
	/** Jump to a single-page index, whatever the mode. */
	function goPage(target) {
		go(wide ? Math.ceil(target / 2) : target);
	}
	const next = () => go(pos + 1);
	const prev = () => go(pos - 1);

	/** Keep focus and the page top in view after a turn. */
	async function afterTurn() {
		await tick();
		// a page that scrolls inside starts at its top
		book?.querySelectorAll('.face:not([inert]) .scroller').forEach((el) => (el.scrollTop = 0));
		const a = document.activeElement;
		if (!a || a === document.body || a.closest('[inert]')) book?.focus({ preventScroll: true });
		const top = book?.getBoundingClientRect().top ?? 0;
		const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 64;
		if (top < header) {
			window.scrollBy({ top: top - header - 12, behavior: reducedMotion() ? 'auto' : 'smooth' });
		}
	}

	function onKey(e) {
		const tag = /** @type {HTMLElement} */ (e.target).tagName;
		if (tag === 'INPUT' || tag === 'TEXTAREA') return; // arrow keys move the sliders and the caret
		if (/** @type {HTMLElement} */ (e.target).closest('.carousel')) return; // … and the carousels
		if (e.key === 'ArrowRight') {
			e.preventDefault();
			next();
		} else if (e.key === 'ArrowLeft') {
			e.preventDefault();
			prev();
		} else if ((e.key === 'Home' || e.key === 'End') && e.target === book) {
			e.preventDefault();
			go(e.key === 'Home' ? 0 : maxPos);
		}
	}

	// Swipe (touch) and drag (mouse) to turn pages
	let sx = null, sy = 0;
	function pDown(e) {
		const el = /** @type {HTMLElement} */ (e.target);
		if (el.closest('input, textarea, .ctl, .carousel, .pad') || e.button > 0) return (sx = null);
		sx = e.clientX;
		sy = e.clientY;
	}
	function pUp(e) {
		if (sx === null) return;
		const dx = e.clientX - sx, dy = e.clientY - sy;
		sx = null;
		const min = wide ? 60 : 50;
		if (Math.abs(dx) < min || Math.abs(dx) < Math.abs(dy)) return;
		window.getSelection()?.removeAllRanges(); // a mouse drag selects text on its way
		if (dx < 0) next();
		else prev();
	}

	onMount(() => {
		const mq = window.matchMedia('(min-width: 1180px)');
		const set = () => {
			anim = false;
			fromP = p;
			wide = mq.matches;
			tick().then(refit);
		};
		set();
		mq.addEventListener('change', set);
		const ro = new ResizeObserver(() => fit());
		if (book) ro.observe(book);
		const foot = [...document.querySelectorAll('footer')].pop();
		if (foot) ro.observe(foot);
		window.addEventListener('resize', refit);
		window.addEventListener('scroll', checkMore, { passive: true });
		document.fonts?.ready.then(refit);
		requestAnimationFrame(() => requestAnimationFrame(() => (ready = true)));
		return () => {
			mq.removeEventListener('change', set);
			ro.disconnect();
			window.removeEventListener('resize', refit);
			window.removeEventListener('scroll', checkMore);
			clearTimeout(timer);
		};
	});
</script>

<section class="desk" aria-label={c.region} style={avail ? `--avail: ${avail}px` : ''}>
	<h1 class="sr-only">{c.title}</h1>
	<div class="stage" class:wide>
		<!-- focusable on purpose: ← → turn the pages (onKey), a swipe does the same on touch -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
		<div
			class="book"
			class:wide
			class:ready
			class:at-start={wide && pos === 0}
			class:at-end={wide && pos === maxPos}
			bind:this={book}
			style={wide && fitZoom < 1 ? `zoom: ${fitZoom}` : ''}
			tabindex="0"
			role="group"
			aria-roledescription="booklet"
			aria-label={c.bookLabel}
			onkeydown={onKey}
			onpointerdown={pDown}
			onpointerup={pUp}
			onpointercancel={() => (sx = null)}
		>
			{#if wide}
				<div class="blk blk-l" aria-hidden="true" style="opacity: {pos > 1 ? 1 : 0}"></div>
				<div class="blk blk-r" aria-hidden="true" style="opacity: {pos < N - 1 ? 1 : 0}"></div>
			{:else}
				<!-- single page: the pages still to read stack up on the right; the last turned page stays
				     on the left, its edge showing in the page margin (.leaf.last) -->
				<div class="blk" aria-hidden="true" style="opacity: {pos < N - 1 ? 1 : 0}"></div>
			{/if}

			{#each leaves as l (l.i + (wide ? 'w' : 's'))}
				<div class="leaf" class:flipped={l.flipped} class:last={l.i === pos - 1} class:moving={l.moving} style="z-index: {l.z}; --d: {l.d}ms">
					<div class="face front" inert={!l.frontOn}>
						<Page
							id={l.front.id}
							spread={wide}
							side="r"
							pn={l.front.pn}
							{goPage}
							{next}
							{prev}
						/>
					</div>
					<div class="face back" inert={!l.backOn}>
						{#if l.back}
							<Page id={l.back.id} spread side="l" pn={l.back.pn} {goPage} {next} {prev} />
						{/if}
					</div>
				</div>
			{/each}
		</div>
	</div>

	<!-- always pinned to the bottom of the window, so the buttons stay in reach on any screen -->
	<div class="controls sticky" bind:this={bar}>
		{#if more}
			<button type="button" class="more" onclick={scrollMore}>{c.moreBelow} <span aria-hidden="true">↓</span></button>
		{/if}
		<button type="button" class="ctl" aria-label={c.prev} aria-disabled={pos === 0} onclick={prev}>
			<span aria-hidden="true" class="ico">◀</span><span class="txt" aria-hidden="true">{c.prevShort}</span>
		</button>
		<div class="where">
			<div class="w1" aria-live="polite">{where}</div>
			<div class="w2">{wide ? c.hintWide : c.hintNarrow}</div>
		</div>
		<button type="button" class="ctl" aria-label={c.next} aria-disabled={pos === maxPos} onclick={next}>
			<span aria-hidden="true" class="ico">▶</span><span class="txt" aria-hidden="true">{c.nextShort}</span>
		</button>
	</div>
</section>

<style>
	@font-face {
		font-family: 'Caveat';
		font-style: normal;
		font-weight: 600;
		font-display: swap;
		src: url('./caveat-600.woff2') format('woff2');
	}

	.desk {
		--desk: #252523;
		/* desk colours as tokens, so a game theme (game-themes.css) can repaint the desk and its bar */
		--desk-ink: #f5f4ef;
		--desk-acc: #d4ff00;
		--desk-on: #0a0a0a;
		--desk-mute: #9a9994;
		position: relative;
		overflow-x: clip;
		background-color: var(--desk);
		background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.07 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
		color: var(--desk-ink);
	}
	:global([data-theme='dark']) .desk {
		--desk: #141413;
	}
	/* exactly the height left between header, controls bar and footer */
	.stage {
		box-sizing: border-box;
		min-height: var(--avail, auto);
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding: 14px var(--pad) 22px;
	}
	.stage.wide {
		padding: 20px calc(var(--pad) + 40px);
	}

	/* ───── Book ───── */
	.book {
		position: relative;
		display: grid;
		grid-template-columns: 1fr;
		width: 100%;
		max-width: 560px;
		margin: 0 auto;
		container-type: inline-size;
		perspective: 1600px;
		touch-action: pan-y;
		outline: none;
		transition: transform 900ms cubic-bezier(0.3, 0.7, 0.2, 1);
	}
	.book.wide {
		grid-template-columns: 1fr 1fr;
		max-width: 1440px;
		perspective: 2600px;
	}
	.book.at-start {
		transform: translateX(-25%);
	}
	.book.at-end {
		transform: translateX(25%);
	}
	.book:focus-visible {
		outline: 3px solid var(--desk-acc);
		outline-offset: 10px;
		box-shadow: none;
	}
	.blk {
		grid-area: 1 / 1;
		background: #f4f2ea;
		box-shadow:
			2px 2px 0.6px #e6e3d8,
			4px 4px 0.6px #cfccc1,
			6px 6px 0.6px #e2dfd4,
			8px 8px 0.6px #b8b5aa,
			18px 26px 40px rgba(0, 0, 0, 0.55);
		transition: opacity 300ms;
	}
	.blk-r {
		grid-area: 1 / 2;
		box-shadow:
			2px 2px 0.6px #e6e3d8,
			4px 4px 0.6px #cfccc1,
			6px 6px 0.6px #e2dfd4,
			8px 8px 0.6px #b8b5aa,
			24px 34px 50px rgba(0, 0, 0, 0.55);
	}
	.blk-l {
		box-shadow:
			-2px 2px 0.6px #e6e3d8,
			-4px 4px 0.6px #cfccc1,
			-6px 6px 0.6px #e2dfd4,
			-8px 8px 0.6px #b8b5aa,
			-24px 34px 50px rgba(0, 0, 0, 0.55);
	}

	.leaf {
		grid-area: 1 / 1;
		position: relative;
		display: grid;
		min-height: min(257cqi, 900px);
		transform-origin: 0 50%;
		transform-style: preserve-3d;
		transform: rotateY(0deg);
		transition:
			transform 800ms cubic-bezier(0.45, 0.05, 0.25, 1) var(--d),
			visibility 0s linear 0s;
	}
	.leaf.flipped {
		transform: rotateY(-180deg);
	}
	/* single page: turned leaves leave the desk */
	/* single page: at least the window's height, and as tall as the longest page (all leaves share
	   one grid cell), so no page scrolls inside; the window scrolls and the controls bar sticks */
	.book:not(.wide) {
		--page-h: max(300px, calc(var(--avail, 900px) - 36px));
		grid-template-rows: minmax(var(--page-h), auto);
	}
	.book:not(.wide) .leaf {
		min-height: 0;
	}
	.book:not(.wide) .face {
		min-height: 0;
	}
	/* only the last turned page stays: it lies left of the book, so its edge shows in the page margin */
	.book:not(.wide) .leaf.flipped:not(.last) {
		visibility: hidden;
		transition:
			transform 800ms cubic-bezier(0.45, 0.05, 0.25, 1) var(--d),
			visibility 0s linear calc(800ms + var(--d));
	}
	.book.wide .leaf {
		grid-area: 1 / 2;
		min-height: 66cqi;
		transition: transform 900ms cubic-bezier(0.45, 0.05, 0.25, 1) var(--d);
	}
	.book:not(.ready),
	.book:not(.ready) .leaf {
		transition: none;
	}
	.face {
		grid-area: 1 / 1;
		position: relative;
		display: flex;
		flex-direction: column;
		container-type: inline-size;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
	}
	.leaf.moving .face {
		box-shadow: 0 0 40px rgba(0, 0, 0, 0.35);
	}
	.face.back {
		transform: rotateY(180deg);
		background: #e9e6dc;
	}
	/* single page: the back of the turned page, darker towards the spine (its right edge) */
	.book:not(.wide) .face.back {
		background: linear-gradient(to left, #cfccc1, #e9e6dc 14px);
	}

	/* ───── Controls ───── */
	.controls {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		max-width: calc(1280px + 2 * var(--gutter));
		margin: 0 auto;
		padding: 0 var(--gutter) 40px;
	}
	.controls.sticky {
		position: sticky;
		bottom: 0;
		z-index: 300;
		max-width: none;
		padding: 10px var(--pad) 12px;
		background-color: var(--desk);
		box-shadow: 0 -8px 16px rgba(0, 0, 0, 0.35);
	}
	.ctl {
		flex: none;
		min-width: 48px;
		height: 48px;
		box-sizing: border-box;
		padding: 0 14px;
		/* lime by default (desk tokens, so game themes repaint them); hover turns them paper */
		border: 3px solid var(--desk-acc);
		background: var(--desk-acc);
		color: var(--desk-on);
		font-family: var(--mono);
		font-size: 14px;
		font-weight: 700;
		letter-spacing: 0.06em;
	}
	.ctl .txt {
		display: none;
	}
	.ctl:hover,
	.ctl:focus-visible {
		background: var(--desk-ink);
		color: var(--desk-on);
		border-color: var(--desk-ink);
	}
	.ctl:focus-visible {
		outline: 3px solid var(--desk-ink);
		outline-offset: 3px;
		box-shadow: none;
	}
	.ctl[aria-disabled='true'] {
		opacity: 0.3;
		cursor: var(--cur-default, default);
		background: transparent;
		color: var(--desk-ink);
		border-color: var(--desk-ink);
	}
	@media (min-width: 640px) {
		.ctl {
			padding: 0 20px;
		}
		.ctl .ico {
			display: none;
		}
		.ctl .txt {
			display: inline;
		}
	}
	.where {
		min-width: 0;
		text-align: center;
		font-family: var(--mono);
	}
	.w1 {
		font-size: clamp(13px, 1vw + 9px, 15px);
		font-weight: 700;
		letter-spacing: 0.07em;
	}
	.w2 {
		margin-top: 4px;
		font-size: clamp(10px, 0.5vw + 8px, 12px);
		color: var(--desk-mute);
	}

	/* "more below": a small tab riding on the controls bar, it scrolls on when tapped */
	.more {
		position: absolute;
		left: 50%;
		bottom: calc(100% + 12px);
		translate: -50% 0;
		padding: 7px 12px;
		border: 2px solid var(--black);
		background: var(--desk-acc);
		color: var(--on-accent);
		box-shadow: 3px 3px 0.6px var(--black);
		font: 700 11px / 1 var(--mono);
		letter-spacing: 0.08em;
		white-space: nowrap;
		cursor: var(--cur-pointer, pointer);
		animation: more-bob 1.6s ease-in-out infinite;
	}
	.more:active {
		box-shadow: 0 0 0 var(--black);
		translate: calc(-50% + 3px) 3px;
		animation: none;
	}
	.more:focus-visible {
		outline: 3px solid var(--desk-ink);
		outline-offset: 3px;
	}
	@keyframes more-bob {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-4px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.more {
			animation: none;
		}
		.book,
		.leaf,
		.book:not(.wide) .leaf.flipped:not(.last) {
			transition: none;
		}
	}
</style>
