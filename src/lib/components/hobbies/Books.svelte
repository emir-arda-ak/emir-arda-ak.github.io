<script>
	import { onMount } from 'svelte';
	import HobTitle from './HobTitle.svelte';
	import { base } from '$app/paths';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/hobbies.js';
	import { books, bookCovers } from './data.js';
	import { bookPull, bookOpen } from './sound.js';
	import { reducedMotion } from '$lib/theme.svelte.js';

	const c = $derived(pick(copy).books);
	/**
	 * Like the game shelf, a click decides: `sel` is the book pulled out of the row (cover and review
	 * show, -1 = none). `hov` is the spine under the pointer or the focus (it peeks up a little), and
	 * `bi` the shelf's one tab stop (roving tabindex).
	 * The shelf starts scrolled to the book with the ribbon (reading now): it would otherwise sit out of view.
	 */
	let bi = $state(Math.max(0, books.findIndex((b) => b[6] === 'NOW')));
	let sel = $state(-1);
	let hov = $state(-1);
	/** @type {HTMLElement | undefined} */
	let shelf = $state();
	/** @type {Record<string, boolean>} */
	let coverErrors = $state({});

	const slide = (/** @type {number} */ i) => bookPull(books[i][3], books.length > 1 ? i / (books.length - 1) : 0.5);
	/** Hover / focus: the spine only peeks up, silently. Sound is for the click (pull out, put back). */
	function peek(/** @type {number} */ i) {
		if (i === hov) return;
		bi = hov = i;
	}
	const unpeek = (/** @type {number} */ i) => {
		if (hov === i) hov = -1;
	};
	/** Click / tap: pull the book out (cover and review), or put the pulled one back. */
	function open(/** @type {number} */ i) {
		bi = i;
		if (i === sel) {
			sel = -1;
			slide(i);
			return;
		}
		sel = i;
		bookOpen();
	}

	/** The shelf scrolls once it holds more books than fit: keep book i in view, with room for its shadow. */
	function reveal(/** @type {number} */ i, smooth = true) {
		const el = /** @type {HTMLElement | undefined} */ (shelf?.children[i]);
		if (!shelf || !el) return;
		const pad = 24;
		const l = el.offsetLeft - pad;
		const r = el.offsetLeft + el.offsetWidth + pad - shelf.clientWidth;
		const left = l < shelf.scrollLeft ? l : r > shelf.scrollLeft ? r : null;
		if (left !== null) shelf.scrollTo({ left, behavior: smooth && !reducedMotion() ? 'smooth' : 'auto' });
	}
	/**
	 * Phones: no shelf. The covers lie in a swipe row (`reel`), the book in the middle is the selected one
	 * and its neighbours sit a little smaller beside it. Swiping, tapping a neighbour, ← → and the arrow
	 * keys all end with a book in the middle.
	 */
	/** @type {HTMLElement | undefined} */
	let reel = $state();
	const phone = () => typeof matchMedia !== 'undefined' && matchMedia('(max-width: 760px)').matches;
	/** the book a programmatic scroll is heading for: the books it passes on the way are not picked */
	let aim = -1;
	let raf = 0;
	function center(/** @type {number} */ i, smooth = true) {
		const el = /** @type {HTMLElement | undefined} */ (reel?.children[i]);
		if (!reel || !el) return;
		const left = el.offsetLeft + el.offsetWidth / 2 - reel.clientWidth / 2;
		if (Math.abs(left - reel.scrollLeft) < 2) return;
		aim = i;
		reel.scrollTo({ left, behavior: smooth && !reducedMotion() ? 'smooth' : 'auto' });
	}
	/** phones: put book i in the middle */
	function go(/** @type {number} */ i) {
		if (i !== sel) {
			sel = bi = i;
			slide(i);
		}
		center(i);
	}
	/** the book closest to the middle of the row becomes the selected one while the row scrolls */
	function onreel() {
		if (raf) return;
		raf = requestAnimationFrame(() => {
			raf = 0;
			if (!reel) return;
			const mid = reel.scrollLeft + reel.clientWidth / 2;
			let n = 0;
			let best = Infinity;
			for (let k = 0; k < reel.children.length; k++) {
				const el = /** @type {HTMLElement} */ (reel.children[k]);
				const dist = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
				if (dist < best) {
					best = dist;
					n = k;
				}
			}
			if (aim >= 0) {
				if (n !== aim) return;
				aim = -1;
			}
			if (n !== sel) {
				sel = bi = n;
				slide(n);
			}
		});
	}

	/** ‹ › buttons and arrow keys: pull out the next book along (the first or last when none is out), scrolled into view */
	function step(/** @type {number} */ d, focus = false) {
		const from = sel >= 0 ? sel : d > 0 ? -1 : books.length;
		const i = Math.max(0, Math.min(books.length - 1, from + d));
		if (phone()) {
			go(i);
			if (focus) /** @type {HTMLElement | undefined} */ (reel?.children[i])?.focus({ preventScroll: true });
			return;
		}
		if (i !== sel) open(i);
		reveal(i);
		if (focus) /** @type {HTMLElement | undefined} */ (shelf?.children[i])?.focus({ preventScroll: true });
	}
	/** one tab stop for the whole shelf (roving tabindex): ← → move along it, Home / End jump to the ends */
	function onkey(/** @type {KeyboardEvent} */ e) {
		const d = { ArrowRight: 1, ArrowLeft: -1, Home: -books.length, End: books.length }[e.key];
		if (!d) return;
		e.preventDefault();
		step(d, true);
	}
	onMount(() => {
		reveal(bi, false);
		// phones always show a book in the middle: the one with the ribbon (reading now) to start with
		const mq = matchMedia('(max-width: 760px)');
		const fit = () => {
			if (!mq.matches) return;
			if (sel < 0) sel = bi;
			center(sel, false);
		};
		fit();
		mq.addEventListener('change', fit);
		return () => {
			mq.removeEventListener('change', fit);
			cancelAnimationFrame(raf);
		};
	});
	const pad2 = (/** @type {number} */ n) => String(n).padStart(2, '0');

	const segsOf = (/** @type {number|string} */ rating) =>
		typeof rating === 'number' ? Array.from({ length: 10 }, (_, k) => (rating >= k + 1 ? 'full' : rating >= k + 0.5 ? 'half' : '')) : [];
	const scoreOf = (/** @type {number|string} */ rating) => (rating === 'NOW' ? c.now : rating === 'TBR' ? c.tbr : `${rating} / 10`);
</script>

<!-- straight on phones (--rot-m: 0): iOS draws the sideways-scrolling shelf as its own GPU layer and
     rotates it with the card afterwards, without antialiasing, so the spine edges came out stair-stepped -->
<section id="books" class="hob-mod g-books books" style="--rot:-0.8deg;--rot-m:0deg">
	<div class="hob-head">
		<HobTitle head={c.head} />
		<span class="hint">{sel < 0 ? c.hint : c.backHint}</span><span class="hint-touch">{sel < 0 ? c.hintTouch : c.backHintTouch}</span><span class="hint-swipe">{c.swipeHint}</span>
	</div>

	<div class="shelf" bind:this={shelf} role="toolbar" aria-label={c.head} tabindex="-1" onkeydown={onkey}>
		{#each books as b, i (b[0])}
			<button
				type="button"
				class="book"
				class:on={i === sel}
				class:peek={i === hov && i !== sel}
				tabindex={i === bi ? 0 : -1}
				data-tone={b[5]}
				style="--w:{b[3]};--h:{b[4]}"
				aria-pressed={i === sel}
				aria-label="{b[0]} {c.by} {b[1]}{b[6] === 'NOW' ? ' ' + c.readingNow : ''}"
				onclick={() => open(i)}
				data-sfx="own" onpointerenter={(e) => {
					if (e.pointerType === 'mouse') peek(i);
				}}
				onpointerleave={() => unpeek(i)}
				onfocus={() => peek(i)}
				onblur={() => unpeek(i)}
			>
				<span class="spine" aria-hidden="true">
					<span class="spine-title">{b[0]}</span>
					<span class="spine-author">{b[1]}</span>
				</span>
				{#if b[6] === 'NOW'}<span class="mark akOnAcc" aria-hidden="true"></span>{/if}
			</button>
		{/each}
	</div>
	<!-- phones: the covers in a swipe row instead of the shelf -->
	<div class="reelbox">
		<div
			class="reel"
			bind:this={reel}
			role="group"
			aria-label={c.head}
			onscroll={onreel}
			onpointerdown={() => (aim = -1)}
			ontouchstart={() => (aim = -1)}
			onwheel={() => (aim = -1)}
		>
			{#each books as b, i (b[0])}
				{@const cover = bookCovers[b[0]]}
				<button
					type="button"
					class="ritem"
					class:cur={i === sel}
					tabindex={i === bi ? 0 : -1}
					aria-current={i === sel}
					aria-label="{b[0]} {c.by} {b[1]}{b[6] === 'NOW' ? ' ' + c.readingNow : ''}"
					data-sfx="own"
					onclick={() => go(i)}
					onkeydown={onkey}
				>
					<span class="cover-art">
						{#if coverErrors[b[0]]}
							<span class="cover-unavailable"><strong>{b[0]}</strong><span>{c.coverUnavailable}</span></span>
						{:else}
							<img src="{base}/img/hobbies/books/{cover.file}.jpg" alt="" width={cover.width} height={cover.height} loading="lazy" decoding="async" onerror={() => { coverErrors[b[0]] = true; }} />
						{/if}
					</span>
				</button>
			{/each}
		</div>
	</div>
	<div class="shelf-nav">
		<!-- phones: the credit of the cover in the middle shares the row with ← → -->
		{#if sel >= 0}
			{@const cover = bookCovers[books[sel][0]]}
			<p class="rcredit"><a href={cover.source}>{c.cover} © {cover.publisher}</a></p>
		{/if}
		<button type="button" class="btn-ghost" aria-label={c.prev} disabled={sel === 0} onclick={() => step(-1)}>←</button>
		<span class="hob-mono count" aria-hidden="true">{sel < 0 ? '--' : pad2(sel + 1)} / {pad2(books.length)}</span>
		<button type="button" class="btn-ghost" aria-label={c.next} disabled={sel === books.length - 1} onclick={() => step(1)}>→</button>
	</div>

	<!-- phones: nothing below the shelf until a book is out (no empty slot, no "pick one" card) -->
	<div class="selection" class:idle={sel < 0}>
		<div class="covers">
			<!-- nothing pulled out yet: an empty slot the size of a cover, so the layout does not jump -->
			<div class="cover slot" class:cur={sel < 0} aria-hidden="true"><span class="hob-mono">{c.noBook}</span></div>
			{#each books as b, i (b[0])}
				{@const cover = bookCovers[b[0]]}
				<figure class="cover" class:cur={i === sel} aria-hidden={i !== sel}>
					<div class="cover-art">
						{#if coverErrors[b[0]]}
							<div class="cover-unavailable"><strong>{b[0]}</strong><span>{c.coverUnavailable}</span></div>
						{:else}
							<img src="{base}/img/hobbies/books/{cover.file}.jpg" alt="{c.cover}: {b[0]}" width={cover.width} height={cover.height} decoding="async" onerror={() => { coverErrors[b[0]] = true; }} />
						{/if}
					</div>
					<figcaption><a href={cover.source} tabindex={i === sel ? 0 : -1}>{c.cover} © {cover.publisher}</a></figcaption>
				</figure>
			{/each}
		</div>

		<!-- All reviews share one grid cell so changing books never shifts the layout. -->
		<div class="card akOnAcc" class:idle={sel < 0}>
			<div class="cv" class:cur={sel < 0} aria-hidden={sel >= 0}>
				<div class="hob-mono small">{c.shelf}</div>
				<div class="title akHd akHdS">{c.pick}</div>
				<p class="review">{c.pickLead}</p>
			</div>
			{#each books as b, i (b[0])}
				{@const sg = segsOf(b[6])}
				<div class="cv" class:cur={i === sel} aria-hidden={i !== sel}>
					<div class="hob-mono small"><span class="pl">{c.pulled} · </span>{b[2]}</div>
					<div class="title akHd akHdS">{b[0]}</div>
					<div class="author">{b[1]}</div>
					<div class="score">
						{#if sg.length}
							<div class="segs" aria-hidden="true">
								{#each sg as s, k (k)}<span class={s}></span>{/each}
							</div>
						{/if}
						<span class="hob-mono val">{scoreOf(b[6])}</span>
					</div>
					<p class="review">{c.reviews[i]}</p>
				</div>
			{/each}
		</div>
	</div>
	<span class="sr-only" aria-live="polite">{sel >= 0 ? books[sel][0] : ''}</span>

</section>

<style>
	.hint-touch {
		display: none;
	}
	@media (hover: none) {
		.hint {
			display: none;
		}
		.hint-touch {
			display: inline;
		}
	}
	/* A full-width shelf leads into the selected cover and a compact review note. */
	.books {
		display: flex;
		flex-direction: column;
		gap: 24px;
		align-self: start;
	}
	/* The shelf fills its width while the books fit; once there are more, the spines keep their width
	   (easy to hit) and the shelf scrolls sideways instead of squeezing them thinner. */
	.shelf {
		--bkw: 0.72;
		--bkh: 0.94;
		/* tallest spine + lift + ribbon: the scroll box clips everything above its height */
		--sh: 330;
		--lift: -36px;
		position: relative;
		height: calc(var(--sh) * 1px);
		flex-shrink: 0;
		display: flex;
		align-items: flex-end;
		gap: 4px;
		/* room for the hard shadow of the last spine, which the scroll box would clip */
		padding-right: 6px;
		border-bottom: 10px solid var(--ink);
		overflow-x: auto;
		overflow-y: hidden;
		overscroll-behavior-x: contain;
		scroll-snap-type: x proximity;
		scrollbar-width: thin;
	}
	/* the board runs through the card padding to the card's frame; the spines keep the padding
	   at the ends of the shelf and scroll out to the frame */
	.shelf {
		margin-inline: calc(-1 * var(--hob-pad));
		padding-inline: var(--hob-pad);
		scroll-padding-inline: var(--hob-pad);
	}
	/* touch tablets: straight, like on phones (--rot-m). iPadOS has the same stair-stepped spine edges
	   when the scrolling shelf is rotated with the card */
	@media (hover: none), (pointer: coarse) {
		.books {
			transform: none;
		}
	}
	/* touch: the cut-off spine at the edge and the ‹ › buttons show there is more, no scrollbar under the board */
	@media (hover: none) {
		.shelf {
			scrollbar-width: none;
		}
		.shelf::-webkit-scrollbar {
			display: none;
		}
	}
	.shelf-nav {
		margin-top: -10px;
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.count {
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.08em;
	}
	.book {
		/* Printed spines as Swiss labels: tone comes from the data (ink / paper / accent), so dark mode and the game themes follow. */
		--spine-paper: var(--block);
		--spine-print: var(--on-block);
		position: relative;
		/* Relative spine widths; grow to fill a short shelf, never shrink below the printed width. */
		flex: var(--w) 0 calc(var(--w) * var(--bkw) * 1px);
		min-width: 0;
		scroll-snap-align: start;
		/* The 3px outline is an inset shadow over the fill, not a border: in the tilted card Safari
		   antialiased border and background separately and left a white hairline between them. */
		padding: 3px;
		height: calc(var(--h) * var(--bkh) * 1px);
		border: 0;
		box-shadow: inset 0 0 0 3px var(--ink);
		box-sizing: border-box;
		display: grid;
		grid-template-rows: minmax(0, 1fr);
		background: var(--spine-paper);
		color: var(--spine-print);
		cursor: var(--cur-pointer, pointer);
		/* the pull is `top`, not a transform: Safari put every animating spine on its own GPU layer
		   inside the tilted, scrolling shelf and drew hairline seams and ghost edges around them */
		top: 0;
		transition:
			top 160ms cubic-bezier(0.2, 0.8, 0.2, 1),
			background-color 160ms ease,
			color 160ms ease;
	}
	.book[data-tone='paper'] {
		--spine-paper: var(--card);
		--spine-print: var(--ink);
	}
	.book[data-tone='accent'] {
		--spine-paper: var(--accent);
		--spine-print: var(--on-accent);
	}
	/* Pulled out: straight up, hard shadow, lime fill (it matches the review note), so it stands out even between black spines. */
	.book.on {
		--spine-paper: var(--accent);
		--spine-print: var(--on-accent);
		top: var(--lift);
	}
	/* The hard shadow of the pulled spine: a block behind it that reaches under the spine, so no
	   two antialiased edges meet (an outer box-shadow left a hairline gap in Safari). */
	.book::before {
		--o: 5px;
		content: '';
		position: absolute;
		inset: var(--o) calc(-1 * var(--o)) calc(-1 * var(--o)) var(--o);
		z-index: -1;
		background: var(--hard);
		opacity: 0;
		transition: opacity 160ms ease;
		pointer-events: none;
	}
	.book.on::before {
		opacity: 1;
	}
	/* Under the pointer or focus: the spine only peeks up. Clicking pulls it out (above). */
	.book.peek {
		top: calc(var(--lift) / 3);
	}
	/* The lime spine inverts instead (black in light mode, light in dark mode). */
	.book.on[data-tone='accent'] {
		--spine-paper: var(--ink);
		--spine-print: var(--paper);
	}
	.book:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: 3px;
	}
	.spine {
		min-height: 0;
		overflow: hidden;
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 4px;
		padding: 8px 2px;
	}
	.spine-title,
	.spine-author {
		writing-mode: vertical-rl;
		transform: rotate(180deg);
		white-space: nowrap;
	}
	.spine-title {
		font-family: var(--font);
		font-stretch: 75%;
		font-weight: 900;
		font-size: 17px;
		line-height: 1;
		letter-spacing: -0.01em;
		text-transform: uppercase;
	}
	.spine-author {
		font-family: var(--mono);
		font-weight: 500;
		font-size: 8px;
		line-height: 1;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.mark {
		position: absolute;
		top: -18px;
		right: 6px;
		width: 12px;
		height: 36px;
		box-sizing: border-box;
		background: var(--accent);
		border: 2px solid var(--black);
	}
	.selection {
		display: grid;
		grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr);
		align-items: center;
		gap: 28px;
		min-width: 0;
	}
	.covers {
		display: grid;
		width: 100%;
		max-width: 200px;
		justify-self: center;
	}
	.cover {
		grid-area: 1 / 1;
		align-self: center;
		min-width: 0;
		margin: 0;
		visibility: hidden;
		transform: rotate(-2deg);
	}
	.cover.cur {
		visibility: visible;
	}
	/* Empty slot while no book is out: a cover-sized outline, no shadow (nothing to click there). */
	.slot {
		aspect-ratio: 2 / 3;
		display: grid;
		place-items: center;
		border: 3px dashed var(--ink);
		color: var(--muted);
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.08em;
	}
	.cover-art {
		background: var(--paper);
		border: 3px solid var(--ink);
		box-shadow: 5px 5px 0.6px var(--hard);
	}
	.cover img {
		display: block;
		width: 100%;
		height: auto;
	}
	.cover-unavailable {
		aspect-ratio: 2 / 3;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 12px;
		padding: 16px;
	}
	.cover-unavailable span,
	figcaption {
		font-family: var(--mono);
		font-size: 10px;
		line-height: 1.5;
		color: var(--muted);
	}
	figcaption {
		margin-top: 14px;
	}
	figcaption a {
		text-decoration-thickness: 1px;
		text-underline-offset: 3px;
	}
	figcaption a:hover {
		color: var(--ink);
	}
	.card {
		display: grid;
		min-width: 0;
		padding: 22px;
		background: var(--accent);
		color: var(--on-accent);
		border: 3px solid var(--black);
		box-shadow: 5px 5px 0.6px var(--hard);
		transform: rotate(1deg);
	}
	/* No book out yet: the note waits on paper; it turns lime with the pulled book. */
	.card.idle {
		background: var(--card);
		color: var(--ink);
	}
	.small {
		font-size: 11px;
		line-height: 1.5;
	}
	.cv {
		grid-area: 1 / 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		visibility: hidden;
	}
	.cv.cur {
		visibility: visible;
	}
	.title {
		margin-top: 8px;
		font-size: clamp(24px, 4.5cqi, 32px);
		line-height: 1.1;
		font-weight: 900;
		text-wrap: balance;
	}
	.author {
		margin-top: 4px;
		font-size: 14px;
	}
	.review {
		margin: 14px 0 0;
		font-size: clamp(15px, 2.5cqi, 18px);
		line-height: 1.45;
		text-wrap: pretty;
	}
	.score {
		order: 1;
		margin-top: auto;
		padding-top: 18px;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px 10px;
	}
	.segs {
		display: flex;
		gap: 2px;
	}
	.segs span {
		width: 9px;
		height: 13px;
		border: 2px solid var(--black);
	}
	.segs .full {
		background: var(--black);
	}
	.segs .half {
		background: linear-gradient(90deg, var(--black) 50%, transparent 50%);
	}
	.val {
		font-size: 13px;
		font-weight: 700;
	}

	/* Smaller modules keep room above the lifted spines and use a tighter review. */
	@container (max-width: 600px) {
		/* the narrowest spine (44) stays at least a 44px tap target */
		.shelf {
			--bkw: 1;
			--bkh: 0.58;
			--sh: 216;
			--lift: -24px;
			gap: 3px;
			border-bottom-width: 8px;
		}
		/* Narrow spines: a shorter ribbon. */
		.mark {
			top: -16px;
			right: 3px;
			width: 9px;
			height: 16px;
		}
		.spine {
			padding: 5px 1px;
		}
		.spine-title {
			font-size: 13px;
		}
		.spine-author {
			display: none;
		}
		.book::before {
			--o: 3px;
		}
		.selection {
			grid-template-columns: minmax(0, 0.6fr) minmax(0, 1.4fr);
			gap: 20px;
		}
		.card {
			padding: 16px;
		}
		.title {
			font-size: 24px;
		}
		.review {
			font-size: 15px;
		}
	}
	/* On phones the cover leads into a full-width note instead of squeezing two columns. */
	@media (max-width: 767px) {
		.selection {
			grid-template-columns: minmax(0, 1fr);
			gap: 24px;
		}
		.covers {
			max-width: 130px;
		}
		.card {
			padding: 18px;
		}
	}
	@media (max-width: 760px) {
		.selection.idle {
			display: none;
		}
	}
	/* Phones: no shelf. The covers lie in a swipe row, the one in the middle is the selected book, its
	   neighbours sit a little smaller beside it. The row runs through the card padding to the frame. */
	.reelbox,
	.rcredit,
	.hint-swipe {
		display: none;
	}
	@media (max-width: 760px) {
		.hint,
		.hint-touch,
		.shelf,
		.selection .covers,
		.pl {
			display: none;
		}
		.hint-swipe {
			display: inline;
		}
		/* tighter on phones, so the module fits a screen better */
		.books {
			gap: 14px;
		}
		.reelbox {
			display: block;
			margin-top: -10px;
		}
		.reel {
			--rw: 116px;
			position: relative;
			display: flex;
			align-items: center;
			margin-inline: calc(-1 * var(--hob-pad));
			/* half the row minus half a cover: the first and the last book can reach the middle too */
			padding: 8px calc(50% + var(--hob-pad) - var(--rw) / 2) 14px;
			overflow-x: auto;
			overflow-y: hidden;
			overscroll-behavior-x: contain;
			scroll-snap-type: x mandatory;
			scrollbar-width: none;
		}
		.reel::-webkit-scrollbar {
			display: none;
		}
		.ritem {
			flex: 0 0 var(--rw);
			min-width: 0;
			padding: 0;
			border: 0;
			background: none;
			scroll-snap-align: center;
			scroll-snap-stop: always;
			cursor: var(--cur-pointer, pointer);
			scale: 0.8;
			transition: scale 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
		}
		.ritem.cur {
			scale: 1;
		}
		.ritem:focus-visible {
			outline: 3px solid var(--ink);
			outline-offset: 4px;
		}
		.ritem .cover-art {
			display: block;
		}
		.ritem img {
			display: block;
			width: 100%;
			height: auto;
		}
		.rcredit {
			display: block;
			flex: 1 1 auto;
			min-width: 0;
			margin: 0;
			font-family: var(--mono);
			font-size: 10px;
			line-height: 1.5;
			color: var(--muted);
		}
		.rcredit a {
			text-decoration-thickness: 1px;
			text-underline-offset: 3px;
		}
		.shelf-nav {
			margin-top: -6px;
			gap: 8px;
		}
		.count {
			white-space: nowrap;
		}
		.card {
			padding: 14px 16px;
		}
		.score {
			padding-top: 12px;
		}
		.review {
			margin-top: 10px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.book,
		.ritem {
			transition: none;
		}
	}
</style>
