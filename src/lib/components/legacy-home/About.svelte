<script>
	import { fit } from '$lib/actions/fit.js';
	import { base } from '$app/paths';
	import { t } from './t.svelte.js';
	import Logo from '../Logo.svelte';
	import Split from './Split.svelte';
	import { coverSound, levelTick, tearSound } from '$lib/sfx.js';
	import { reducedMotion } from '$lib/theme.svelte.js';

	const a = $derived(t().about);
	// the quote becomes the statement plate, every other block is a row on the data sheet
	const quote = $derived(a.blocks.find((b) => b.quote));
	const facts = $derived(a.blocks.filter((b) => !b.quote));
	// the copy links to other pages with root paths; the site may live under a base path
	const withBase = (/** @type {string} */ h) => h.replaceAll('href="/', `href="${base}/`);

	// ---------- live spirit level ----------
	// The photo hangs at -3°, the level sits at +3° on it, so at rest it reads exactly 0.
	// Mouse: the photo leans after the cursor. Touch/pen/drag: push it sideways. Keys: ← →.
	// Let go and it springs back to level: he can't help it.
	// Tilt it all the way (drag or keys, not the mouse-over lean) and the tape gives: see tear().
	const REST = -3;
	const MAX = 14;
	let tilt = $state(REST);
	let live = $state(false); // pointer or finger is driving it: short transition
	let dragX = null;
	let settle = 0;
	const level = $derived(tilt - REST);
	const bubble = $derived(Math.max(-15, Math.min(15, -level * 2.2)));
	const readout = $derived(Math.abs(level) < 0.05 ? '±0.0°' : (level > 0 ? '+' : '−') + Math.abs(level).toFixed(1) + '°');
	const clampTilt = (v) => Math.max(REST - MAX, Math.min(REST + MAX, v));
	// phones: the data sheet rows are folded away behind one button (they are four long paragraphs)
	let sheetOpen = $state(false);

	function release() {
		if (torn) return;
		clearTimeout(settle);
		const wasOff = Math.abs(level) > 1;
		live = false;
		dragX = null;
		tilt = REST;
		// tick when the bubble lands in the middle (its transition is a little slower than the photo)
		if (wasOff) settle = setTimeout(levelTick, reducedMotion() ? 0 : 560);
	}
	function tiltDown(e) {
		if (torn) return;
		dragX = e.clientX;
		live = true;
		try {
			e.currentTarget.setPointerCapture(e.pointerId);
		} catch {}
	}
	function tiltMove(e) {
		if (torn) return;
		if (dragX !== null) {
			tilt = clampTilt(REST + (e.clientX - dragX) * 0.12);
			if (Math.abs(tilt - REST) >= MAX) tear();
		} else if (e.pointerType === 'mouse') {
			const r = e.currentTarget.getBoundingClientRect();
			live = true;
			tilt = clampTilt(REST + ((e.clientX - r.left) / r.width - 0.5) * 12);
		}
	}
	function tiltUp(e) {
		if (dragX === null) return;
		dragX = null;
		// a mouse still over the photo keeps leaning after the cursor; a finger lets go completely
		if (e.pointerType !== 'mouse') release();
	}
	function tiltKey(e) {
		const step = { ArrowLeft: -2, ArrowRight: 2, ArrowDown: -2, ArrowUp: 2 }[e.key];
		if (step) {
			e.preventDefault();
			live = false;
			if (torn) return;
			tilt = clampTilt(tilt + step);
			if (Math.abs(tilt - REST) >= MAX) return tear();
			clearTimeout(settle);
			settle = setTimeout(release, 1400);
		} else if (e.key === 'Home' || e.key === 'Escape') {
			e.preventDefault();
			release();
		}
	}

	// ---------- tear-off ----------
	// One tilt too far and the photo rips down the middle: the half it leaned towards falls, the other
	// half hangs on by the tape and swings back. Then it is hung back up in one piece. Straight, of course.
	// Reduced motion: no fall, no swing, no drop-in: the halves just sit there until it comes back.
	let torn = $state(false);
	let back = $state(false); // re-hanging: parked above without a transition, then it drops in
	let fallDir = $state(1);
	let split = $state(false); // the halves start where the photo was, then move apart
	let tornT = 0;
	function tear() {
		if (torn) return;
		clearTimeout(settle);
		fallDir = tilt - REST >= 0 ? 1 : -1;
		dragX = null;
		live = false;
		torn = true;
		tearSound();
		requestAnimationFrame(() => requestAnimationFrame(() => (split = true)));
		tornT = setTimeout(rehang, reducedMotion() ? 1800 : 2600);
	}
	function rehang() {
		split = false;
		tilt = REST;
		if (reducedMotion()) {
			torn = false;
			return;
		}
		back = true;
		torn = false;
		requestAnimationFrame(() =>
			requestAnimationFrame(() => {
				back = false;
				// the bubble lands in the middle: tick
				settle = setTimeout(levelTick, 700);
			})
		);
	}
	$effect(() => () => {
		clearTimeout(tornT);
		clearTimeout(settle);
	});
</script>

<section id="about" class="about">
	<!-- the photo itself: once for the live polaroid, twice more for the halves when it tears
	     (the halves are plain divs, so their caption is a div too: a figcaption needs its figure) -->
	{#snippet face(live = false)}
		<span class="tape" aria-hidden="true"></span>
		<div class="photo" aria-hidden="true" style="background-image:url({base}/img/emir-thumbs.jpg)">
			<div class="level" aria-hidden="true">
				<svg viewBox="0 0 200 26" width="100%" style="overflow:visible">
					<rect x="1" y="2" width="198" height="22" rx="3" style="fill:var(--accent)" stroke="#0A0A0A" stroke-width="2.5" />
					<rect x="1" y="2" width="14" height="22" rx="2" fill="#0A0A0A" />
					<rect x="185" y="2" width="14" height="22" rx="2" fill="#0A0A0A" />
					<path d="M15 19.5 H185" stroke="#0A0A0A" stroke-width="1" opacity=".3" />
					<rect x="74" y="4.5" width="52" height="17" rx="8.5" fill="#0A0A0A" />
					<rect x="79" y="8" width="42" height="10" rx="5" fill="#F3FFC2" stroke="#0A0A0A" stroke-width="1" />
					<path d="M93 8 V18 M107 8 V18" stroke="#0A0A0A" stroke-width="1.5" />
					<ellipse class="bubble" style="transform:translateX({bubble}px)" cx="100" cy="13" rx="5" ry="3.2" fill="#FFFFFF" stroke="#0A0A0A" stroke-width="1" />
					<text x="24" y="17" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#0A0A0A">{readout}</text>
					<text x="140" y="17" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#0A0A0A">LEVEL</text>
				</svg>
			</div>
		</div>
		<!-- svelte-ignore a11y_figcaption_parent (only rendered inside the figure: live) -->
		{#if live}<figcaption class="mono">{a.fig}</figcaption>{:else}<div class="figcap mono">{a.fig}</div>{/if}
	{/snippet}

	<div class="head">
		<h2 class="display t-h2" use:fit={{ min: 0.6 }}>{a.title}</h2>
	</div>

	<div class="visuals" class:torn>
		<!-- where the photo hung: a dashed outline shows through where the fallen half was -->
		<div class="ghost" aria-hidden="true"></div>
		<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
		<figure
			class="polaroid"
			class:live
			class:torn
			class:back
			style="--tilt:{tilt};--fall:{fallDir}"
			role="slider"
			tabindex="0"
			aria-label="{a.photoAlt}. {a.tiltLabel}"
			aria-valuemin={-MAX}
			aria-valuemax={MAX}
			aria-valuenow={Math.round(level)}
			aria-valuetext={readout}
			onpointerdown={tiltDown}
			onpointermove={tiltMove}
			onpointerup={tiltUp}
			onpointercancel={release}
			onpointerleave={(e) => e.pointerType === 'mouse' && dragX === null && release()}
			onkeydown={tiltKey}
			onblur={release}
		>
			{@render face(true)}
		</figure>
		{#if torn}
			<div class="half keep" class:split style="--tilt:{tilt};--fall:{fallDir}" data-side={fallDir > 0 ? 'left' : 'right'} aria-hidden="true">{@render face()}</div>
			<div class="half drop" class:split style="--tilt:{tilt};--fall:{fallDir}" data-side={fallDir > 0 ? 'right' : 'left'} aria-hidden="true">{@render face()}</div>
		{/if}
		<div class="hint mono" class:note={torn} aria-hidden="true">{torn ? a.tornNote : a.tilt}</div>
		<span class="sr-only" aria-live="polite">{torn ? a.tornNote : ''}</span>
		<div class="perf hatch">
			<div class="mono small">{a.perfLabel}</div>
			<div class="num">94%</div>
			<div class="mono small">{@html a.perfNote}</div>
		</div>
	</div>

	<div class="copy">
		<p class="lead">{a.lead}</p>
		<div class="sticker">{a.sticker}</div>
		<p class="t-lead intro">{a.intro}</p>
	</div>

	<!-- More about me: the data sheet. Every block is a row you can read at a glance; the manual lies
	     next to it like a booklet on the desk and travels along while you read. -->
	<div class="sheet">
		<div class="sheet-meta">
			<span class="t-kicker sheet-k">[ {a.deckLabel} ]</span>
			<!-- phones only: the same label as the button that unfolds the rows -->
			<button type="button" class="btn-secondary sheet-toggle" aria-expanded={sheetOpen} aria-controls="about-facts" onclick={() => (sheetOpen = !sheetOpen)}>
				{a.deckLabel} <span aria-hidden="true">{sheetOpen ? '−' : '+'}</span>
			</button>
			<a class="manual" href="{base}/manual/" data-sfx="own" onpointerenter={(e) => e.pointerType === 'mouse' && coverSound()}>
				<span class="book" aria-hidden="true">
					<span class="pg pg2"></span>
					<span class="pg pg1"></span>
					{#each [0, 1, 2, 3] as i (i)}<span class="tab" style="top:{28 + i * 55}px"></span>{/each}
					<span class="cover">
						<span class="crow"><span>{a.manualModel}</span><span>03</span></span>
						<span class="ctitle" use:fit={{ min: 0.8 }}>{@html a.manualTitle}</span>
						<span class="csub">{a.manualSub}</span>
						<Logo size={58} style="margin:auto auto 6px;color:#0A0A0A" />
					</span>
				</span>
				<span class="t-caption mcap">{a.manualLabel} · {a.manualKind}</span>
				<span class="mcta">{a.manualCta}</span>
			</a>
		</div>
		<dl class="facts" id="about-facts" class:shut={!sheetOpen}>
			{#each facts as b (b.k)}
				<div class="fact">
					<dt class="t-kicker"><strong>{b.k}</strong>{#if b.note}<span>{b.note}</span>{/if}</dt>
					<dd class="t-body">{@html withBase(b.html)}</dd>
				</div>
			{/each}
		</dl>
	</div>

	{#if quote}
		<!-- What drives me: one question, set like a plate on a spec sheet. The hinge is the only mono line;
		     the part I care about sits on the lime plate and breaks out to the left of the indented question. -->
		<div class="drive">
			<div class="drive-meta">
				<span class="t-kicker drive-k">[ {quote.k} ]</span>
			</div>
			<blockquote>
				<p>
					<span class="qa">{quote.a}</span>
					<span class="qjoin mono">{quote.join}</span>
					<span class="qb hatch">{quote.b}</span>
				</p>
			</blockquote>
		</div>
	{/if}

	<!-- Two backgrounds: the split, full width, the portrait between them -->
	<div class="two"><Split /></div>
</section>

<style>
	.about {
		padding: clamp(80px, 9vw, 130px) var(--pad) var(--sec-end);
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		column-gap: 24px;
		align-items: start;
		/* a card flying off the deck must not widen the page (clip, not hidden: no scroll container) */
		overflow-x: clip;
	}
	.head {
		grid-column: 1 / span 5;
		grid-row: 1;
	}
	h2 {
		margin-top: 16px;
	}
	.visuals {
		grid-column: 1 / span 5;
		grid-row: 2;
		position: relative;
		margin-top: 48px;
		height: 470px;
	}
	.polaroid,
	.half {
		position: absolute;
		left: 0;
		top: 0;
		width: min(320px, 80%);
		height: 410px;
		margin: 0;
		padding: 14px 14px 52px;
		background: #fff;
		border: 3px solid var(--black);
		box-shadow: 10px 10px 0.6px var(--hard);
		transform: rotate(calc(var(--tilt, -3) * 1deg));
		/* let go: it swings back past level once and settles */
		transition: transform 0.7s cubic-bezier(0.3, 1.6, 0.5, 1), opacity 0.25s;
		cursor: var(--cur-rotate, ew-resize);
		/* vertical swipes still scroll the page, sideways ones tilt the photo */
		touch-action: pan-y;
		user-select: none;
		-webkit-user-select: none;
	}
	.polaroid.live {
		transition-duration: 0.12s;
		transition-timing-function: ease-out;
	}
	/* torn: the live polaroid steps aside (it keeps focus), the two halves take over */
	.polaroid.torn {
		opacity: 0;
		pointer-events: none;
		transition: none;
	}
	/* re-hanging: parked a little above, invisible, then it drops in with the usual swing */
	.polaroid.back {
		transform: translateY(-48px) rotate(-3deg);
		opacity: 0;
		transition: none;
	}
	/* the two halves: same photo, cut along one ragged line. The polygons reach past the box so the tape
	   above and the hard shadow below stay on their half */
	.half {
		pointer-events: none;
		cursor: default;
	}
	.half[data-side='left'] {
		clip-path: polygon(-30px -40px, 52% -40px, 52% 0, 47% 7%, 54% 14%, 48% 22%, 55% 30%, 47% 38%, 53% 46%, 46% 54%, 54% 62%, 48% 70%, 53% 78%, 46% 86%, 52% 94%, 49% 100%, 49% calc(100% + 30px), -30px calc(100% + 30px));
	}
	.half[data-side='right'] {
		clip-path: polygon(52% -40px, calc(100% + 30px) -40px, calc(100% + 30px) calc(100% + 30px), 49% calc(100% + 30px), 49% 100%, 52% 94%, 46% 86%, 53% 78%, 48% 70%, 54% 62%, 46% 54%, 53% 46%, 47% 38%, 55% 30%, 48% 22%, 54% 14%, 47% 7%, 52% 0);
	}
	/* the half that stays hangs from the tape and swings back once it has lost the weight */
	.half.keep {
		z-index: 1;
		transform-origin: 50% 0;
		transition: transform 0.9s cubic-bezier(0.3, 1.7, 0.5, 1);
	}
	.half.keep.split {
		transform: rotate(calc((var(--tilt) - var(--fall) * 9) * 1deg));
	}
	/* the half that goes falls the way the photo leaned, speeding up, spinning a little further */
	.half.drop {
		z-index: 2;
		transition: transform 0.9s cubic-bezier(0.55, 0, 0.85, 0.35), opacity 0.3s 0.6s;
	}
	.half.drop.split {
		transform: translate(calc(var(--fall) * 60px), 140%) rotate(calc((var(--tilt) + var(--fall) * 32) * 1deg));
		opacity: 0;
	}
	/* where the photo hung: a dashed outline, visible where the fallen half was */
	.ghost {
		position: absolute;
		left: 0;
		top: 0;
		width: min(320px, 80%);
		height: 410px;
		border: 2px dashed var(--muted-2);
		transform: rotate(-3deg);
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.2s;
	}
	.visuals.torn .ghost {
		opacity: 1;
		transition-delay: 0.3s;
	}
	/* while it is torn, the tilt hint becomes the note */
	.hint.note {
		max-width: min(320px, 80%);
		color: var(--muted);
		line-height: 1.5;
	}
	.tape {
		position: absolute;
		top: -16px;
		left: 34%;
		width: 100px;
		height: 30px;
		background: color-mix(in srgb, var(--accent) 80%, transparent);
		transform: rotate(3deg);
	}
	.photo {
		position: relative;
		height: 100%;
		background-color: #d8d5ca;
		background-position: center;
		background-size: cover;
	}
	/* balanced on the thumbs-up (tip at about 21% / 44% of the photo), small enough to stay off the face */
	.level {
		position: absolute;
		left: 21.6%;
		top: 45%;
		width: 36%;
		transform: translate(-50%, -100%) rotate(3deg);
		transform-origin: 50% 100%;
		filter: drop-shadow(2px 3px 0 rgba(10, 10, 10, 0.35));
	}
	/* the bubble is liquid: it lags behind the photo and overshoots a little */
	.bubble {
		transition: transform 0.9s cubic-bezier(0.25, 1.4, 0.4, 1);
	}
	.live .bubble {
		transition-duration: 0.35s;
	}
	figcaption,
	.figcap {
		position: absolute;
		left: 14px;
		right: 14px;
		bottom: 14px;
		color: var(--black);
		font-size: 13px;
		text-transform: none;
	}
	/* under the photo, outside it, so the 94% tag never covers it */
	.hint {
		position: absolute;
		left: 6px;
		bottom: 0;
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.08em;
		color: var(--ink);
	}
	.perf {
		position: absolute;
		left: min(260px, 52%);
		top: 240px;
		width: 190px;
		height: 190px;
		padding: 20px;
		background: var(--accent);
		color: var(--on-accent);
		border: 3px solid var(--black);
		/* a data tag, not a button: hatched offset (.hatch) instead of the hard "press me" shadow */
		transform: rotate(7deg);
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}
	.small {
		font-size: 12px;
		line-height: 1.35;
	}
	.num {
		font-size: 54px;
		white-space: nowrap;
		font-weight: 900;
		font-stretch: 110%;
		line-height: 0.9;
	}
	/* ---------- more about me: the data sheet, same frame as the plates below ---------- */
	.sheet {
		grid-column: 1 / -1;
		grid-row: 3;
		display: grid;
		grid-template-columns: subgrid;
		align-items: start;
		/* the about sub-sections share the page section rhythm (--sec-gap) */
		margin-top: var(--sec-gap);
		padding-top: clamp(20px, 2.4vw, 32px);
		/* one rule per transition: each plate opens with its 3px line, nothing closes it */
		border-top: 3px solid var(--ink);
	}
	/* label + manual: travels along while the rows scroll past */
	.sheet-meta {
		grid-column: 1 / span 3;
		position: sticky;
		top: calc(var(--header-h) + 24px);
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: clamp(28px, 3.4vw, 48px);
		padding-bottom: clamp(32px, 4vw, 56px);
	}
	.facts {
		grid-column: 4 / -1;
		margin: 0;
	}
	.fact {
		display: grid;
		grid-template-columns: minmax(140px, 0.45fr) minmax(0, 1.55fr);
		column-gap: clamp(20px, 2.4vw, 40px);
		align-items: baseline;
		padding: clamp(22px, 2.6vw, 36px) 0;
	}
	.fact:first-child {
		padding-top: 0;
	}
	.fact + .fact {
		border-top: 1px solid var(--ink);
	}
	.fact dt {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.fact dt span {
		color: var(--muted);
	}
	.fact dd {
		margin: 0;
		max-width: 62ch;
	}
	.fact dd :global(s) {
		text-decoration-thickness: 2px;
	}

	/* the manual: a booklet lying on the sheet, not a tile. Hover lifts it and opens the cover a little */
	.manual {
		display: grid;
		justify-items: start;
		gap: 10px;
		color: var(--ink);
		text-decoration: none;
	}
	.manual:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: 10px;
	}
	.book {
		position: relative;
		display: block;
		width: 204px;
		height: 262px;
		margin: 0 0 22px 4px;
		transform: rotate(-4deg);
		transition: transform 0.2s;
	}
	.manual:hover .book,
	.manual:focus-visible .book {
		transform: rotate(-1deg) translate(-3px, -3px);
	}
	.manual:active .book {
		transform: rotate(-1deg) translate(1px, 1px);
	}
	/* the cover swings open a little. Faked in 2D (narrower + sheared from the spine) on purpose:
	   a real rotateY inside a rotated element made Firefox cut the title and logo apart */
	.manual:hover .cover,
	.manual:focus-visible .cover {
		transform: scaleX(0.93) skewY(-2.5deg);
	}
	.pg {
		position: absolute;
		inset: 0;
		border: 1px solid #b9b7ae;
	}
	.pg2 {
		transform: translate(9px, 7px);
		background: #e7e5dc;
	}
	.pg1 {
		transform: translate(5px, 4px);
		background: var(--paper-c);
	}
	.tab {
		position: absolute;
		right: -13px;
		width: 13px;
		height: 47px;
		background: var(--black);
		border-radius: 0 4px 4px 0;
	}
	.cover {
		position: absolute;
		inset: 0;
		padding: 14px;
		background: var(--accent);
		color: var(--black);
		border: 2px solid var(--black);
		display: flex;
		flex-direction: column;
		transform-origin: 0 50%;
		transition: transform 0.35s cubic-bezier(0.3, 1.3, 0.5, 1);
	}
	.crow {
		display: flex;
		justify-content: space-between;
		padding-bottom: 5px;
		border-bottom: 2px solid var(--black);
		font-family: var(--mono);
		font-size: 7px;
		font-weight: 700;
	}
	.ctitle {
		margin-top: 12px;
		font-size: 26px;
		hyphens: manual;
		line-height: 0.86;
		font-weight: 900;
		font-stretch: 125%;
		letter-spacing: -0.045em;
	}
	.csub {
		margin-top: 8px;
		font-size: 12px;
		font-weight: 800;
	}
	.mcta {
		font-weight: 800;
		font-size: 16px;
		text-transform: uppercase;
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 5px;
	}
	.manual:hover .mcta,
	.manual:focus-visible .mcta {
		text-decoration-color: var(--accent);
		text-decoration-thickness: 4px;
	}
	.copy {
		grid-column: 7 / span 6;
		grid-row: 1 / span 2;
		padding-top: 52px;
	}
	.lead {
		margin: 0;
		font-size: clamp(32px, 3.2vw, 46px);
		line-height: 0.98;
		font-weight: 900;
		font-stretch: 112%;
		letter-spacing: -0.03em;
	}
	/* a highlighter stroke, not a button: no frame, no hard shadow (those mean "press me" on this site) */
	.sticker {
		display: inline-block;
		margin: 14px 0 0 -8px;
		padding: 4px 12px 6px;
		background: var(--accent);
		color: var(--on-accent);
		/* the stroke is a little uneven at its ends, like a real marker */
		clip-path: polygon(1.5% 8%, 99% 0, 100% 88%, 0 100%);
		transform: rotate(-2.5deg);
		font-size: clamp(24px, 2.4vw, 34px);
		font-weight: 900;
		font-stretch: 112%;
		letter-spacing: -0.02em;
	}
	.intro {
		margin: 22px 0 0;
	}
	/* links in the running text: ink underline; on hover the lime marker goes behind the words,
	   the text stays ink (lime never as text or as a thin line on paper) */
	.fact dd :global(a) {
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 4px;
		cursor: var(--cur-pointer, pointer);
		transition: background-color 0.15s;
	}
	.fact dd :global(a:hover),
	.fact dd :global(a:focus-visible) {
		background: var(--accent);
		color: var(--on-accent);
	}
	.fact dd :global(a:focus-visible) {
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	/* ---------- the statement: what drives me, a plate on a spec sheet ---------- */
	.drive {
		grid-column: 1 / -1;
		grid-row: 4;
		display: grid;
		grid-template-columns: subgrid;
		align-items: start;
		/* no frame: between two ruled plates the statement stands in open space; its only line is the hinge */
		margin-top: calc(var(--sec-gap) * 1.2);
	}
	/* the plate labels sit on top as black tabs, so the content below gets the full width */
	.drive-meta {
		grid-column: 1 / -1;
		margin-bottom: clamp(28px, 3.4vw, 48px);
	}
	.drive-k {
		display: inline-block;
		padding: 7px 11px 6px;
		background: var(--ink);
		color: var(--paper);
		font-size: clamp(13px, 1.1vw, 15px);
	}
	/* the quote is centred as one block; inside it the question stays indented and the answer flush left */
	blockquote {
		grid-column: 1 / -1;
		justify-self: center;
		width: fit-content;
		max-width: 100%;
		margin: 0;
		padding: 0;
	}
	/* a sentence, not a second heading: regular weight and sentence case, so the section titles stay the
	   loudest type; the lime plate alone carries the emphasis */
	blockquote p {
		margin: 0;
		font-size: clamp(30px, 3.8vw, 60px);
		font-weight: 500;
		line-height: 1.08;
		letter-spacing: -0.025em;
	}
	/* question and hinge are indented, so the lime answer can break out to the left of them */
	.qa,
	.qjoin {
		padding-left: clamp(48px, 9vw, 160px);
	}
	.qa {
		display: block;
		max-width: 30ch;
		text-wrap: balance;
	}
	/* the hinge: small and mono, nothing else; the step down to the lime plate does the pointing.
	   In ink, not muted: without a rule it is the only thing joining the two halves of the sentence */
	.qjoin {
		display: block;
		margin: clamp(18px, 2.2vw, 30px) 0;
		font-size: clamp(13px, 1.1vw, 15px);
		font-weight: 700;
		font-stretch: 100%;
		line-height: 1;
		letter-spacing: 0.1em;
		color: var(--ink);
	}
	/* the answer: a lime plate with hard edges, flush left under the indented question */
	.qb {
		display: inline-block;
		max-width: 100%;
		padding: 0.12em 0.22em 0.08em;
		background: var(--accent);
		color: var(--on-accent);
		border: 3px solid var(--black);
		text-wrap: balance;
	}

	/* ---------- two backgrounds: the split, edge to edge (Split.svelte) ---------- */
	.two {
		grid-column: 1 / -1;
		grid-row: 5;
		margin: calc(var(--sec-gap) * 1.1) calc(-1 * var(--pad)) 0;
	}

	@media (max-width: 1000px) {
		.about {
			grid-template-columns: minmax(0, 1fr);
		}
		.head,
		.visuals,
		.copy,
		.sheet,
		.drive,
		.two {
			grid-column: 1;
			grid-row: auto;
		}
		.visuals {
			height: 450px;
			max-width: 460px;
		}
		.copy {
			padding-top: 24px;
		}
		/* the three plates: one column, label on top */
		.two {
			margin-top: 96px;
		}
		.sheet,
		.drive {
			margin-top: 96px;
			grid-template-columns: minmax(0, 1fr);
			row-gap: 24px;
		}
		.facts,
		.drive-meta,
		blockquote {
			grid-column: 1;
		}
		/* data sheet: label, rows, then the manual underneath (not first: it would push the text down) */
		.sheet-meta {
			display: contents;
		}
		.facts {
			order: 1;
		}
		.manual {
			order: 2;
			justify-self: start;
			margin: 16px 0 40px;
		}
		.qa,
		.qjoin {
			padding-left: 0;
		}
		blockquote {
			justify-self: stretch;
			width: auto;
		}
		/* stacked: the plate's row gap already spaces the tab from the content */
		.drive-meta {
			margin-bottom: 0;
		}
		.qb {
			--hatch-o: 6px;
		}
	}
	/* tablets: the photo and the intro stay side by side like on desktop, the title above both */
	@media (min-width: 761px) and (max-width: 1000px) {
		.about {
			grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr);
			column-gap: 40px;
		}
		.head {
			grid-column: 1 / -1;
			grid-row: 1;
		}
		.visuals {
			grid-column: 1;
			grid-row: 2;
			height: 440px;
			margin-top: 32px;
		}
		.copy {
			grid-column: 2;
			grid-row: 2;
			padding-top: 40px;
		}
		.sheet {
			grid-column: 1 / -1;
			grid-row: 3;
		}
		.drive {
			grid-column: 1 / -1;
			grid-row: 4;
		}
		.two {
			grid-column: 1 / -1;
			grid-row: 5;
		}
	}
	@media (max-width: 760px) {
		.fact {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 10px;
		}
	}
	.sheet-toggle {
		display: none;
	}
	/* tablets and phones: the smaller polaroid, the tag over its corner */
	@media (max-width: 1000px) {
		.polaroid,
		.half,
		.ghost {
			height: 330px;
			width: 260px;
		}
		.perf {
			left: auto;
			right: 0;
			top: 262px;
			width: 160px;
			height: 160px;
			padding: 14px;
		}
		.num {
			font-size: 44px;
		}
	}
	@media (max-width: 1000px) and (min-width: 641px) {
		.visuals {
			max-width: 340px;
		}
	}
	@media (max-width: 640px) {
		/* the rows unfold from the button; the bracket labels give way (the quote speaks for itself) */
		.sheet-k,
		.drive-meta {
			display: none;
		}
		.sheet-toggle {
			display: inline-flex;
			justify-self: stretch;
			justify-content: space-between;
		}
		.facts.shut {
			display: none;
		}
		/* the manual: a small booklet with its label beside it, not a whole screen of cover */
		.manual {
			justify-self: stretch;
			grid-template-columns: auto minmax(0, 1fr);
			column-gap: 20px;
		}
		.book {
			grid-row: 1 / span 2;
			zoom: 0.6;
		}
		.mcap {
			grid-column: 2;
			align-self: end;
		}
		.mcta {
			grid-column: 2;
			align-self: start;
		}
		.sheet .manual {
			margin-bottom: 0;
		}
		.polaroid,
		.half,
		.ghost {
			height: 330px;
			width: 260px;
		}
		.perf {
			left: auto;
			right: 0;
			top: 262px;
			width: 160px;
			height: 160px;
			padding: 14px;
		}
		.num {
			font-size: 44px;
		}
		/* phones: same story, less scrolling */
		.visuals {
			height: 440px;
			margin-top: 32px;
		}
		.copy {
			padding-top: 12px;
		}
		.sheet {
			margin-top: 72px;
		}
		.drive,
		.two {
			margin-top: 88px;
		}
		.intro {
			font-size: 18px;
		}
	}
</style>
