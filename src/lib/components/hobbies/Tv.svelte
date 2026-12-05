<script>
	import { base } from '$app/paths';
	import HobTitle from './HobTitle.svelte';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/hobbies.js';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import { channels } from './data.js';
	import { tvZap, guideBlip } from './sound.js';

	const c = $derived(pick(copy).tv);

	let ch = $state(0);
	let zapping = $state(false);
	let knob = $state(0);
	/** @type {ReturnType<typeof setTimeout>|undefined} */
	let zt;

	/* Teletext colour keys filter the guide; zapping then only runs through what is shown. */
	/** @type {'all' | 'series' | 'film' | 'fav'} */
	let filter = $state('all');
	const KEYS = /** @type {const} */ (['all', 'series', 'film', 'fav']);
	/** @param {(typeof channels)[number]} g @param {string} f */
	const fits = (g, f) => f === 'all' || (f === 'fav' ? g[3] : f === 'series' ? g[0] !== 'film' : g[0] === 'film');
	const shown = $derived(channels.map((g, i) => ({ g, i })).filter(({ g }) => fits(g, filter)));
	const at = $derived(Math.max(0, shown.findIndex((s) => s.i === ch)));

	/** Tune to channel i; dir only drives the knob. @param {number} i @param {number} dir */
	function go(i, dir) {
		if (i === ch) return;
		ch = i;
		knob += dir;
		clearTimeout(zt);
		const still = reducedMotion();
		tvZap(still ? 0.12 : 0.32);
		if (still) return;
		zapping = true;
		zt = setTimeout(() => (zapping = false), 320);
	}
	/** @param {number} d */
	const zap = (d) => go(shown[(at + d + shown.length) % shown.length].i, d);
	/** @param {'all' | 'series' | 'film' | 'fav'} f */
	function setFilter(f) {
		filter = f;
		const list = channels.map((g, i) => ({ g, i })).filter(({ g }) => fits(g, f));
		if (!list.some((s) => s.i === ch)) go(list[0].i, 1);
	}
	$effect(() => () => clearTimeout(zt));

	const cur = $derived(channels[ch]);
	const num = $derived(String(ch + 1).padStart(2, '0'));
	const longWord = $derived(Math.max(...cur[1].split(' ').map((w) => w.length)));

	/** @param {KeyboardEvent} e */
	function guideKeys(e) {
		if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
		e.preventDefault();
		zap(e.key === 'ArrowDown' ? 1 : -1);
		const list = /** @type {HTMLElement} */ (e.currentTarget);
		/** @type {HTMLElement|null} */ (list.querySelectorAll('button')[at])?.focus();
	}

	/* The channel knob turns like the AK knob on the home page: a click is one detent forward,
	   dragging round it steps once per 45°, arrow keys step either way. */
	/** @type {{ a: number, cx: number, cy: number, moved: boolean } | null} */
	let turn = null;
	/** @param {PointerEvent} e */
	function knobDown(e) {
		if (e.button > 0) return;
		const r = /** @type {HTMLElement} */ (e.currentTarget).getBoundingClientRect();
		const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
		turn = { a: Math.atan2(e.clientY - cy, e.clientX - cx), cx, cy, moved: false };
		/** @type {HTMLElement} */ (e.currentTarget).setPointerCapture?.(e.pointerId);
	}
	/** @param {PointerEvent} e */
	function knobMove(e) {
		if (!turn) return;
		const a = Math.atan2(e.clientY - turn.cy, e.clientX - turn.cx);
		let d = a - turn.a;
		if (d > Math.PI) d -= 2 * Math.PI;
		if (d < -Math.PI) d += 2 * Math.PI;
		if (Math.abs(d) >= Math.PI / 4) {
			zap(d > 0 ? 1 : -1);
			turn.a = a;
			turn.moved = true;
		}
	}
	function knobUp() {
		if (turn && !turn.moved) zap(1);
		turn = null;
	}
	/** @param {KeyboardEvent} e */
	function knobKeys(e) {
		const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Enter: 1, ' ': 1 }[e.key];
		if (!d) return;
		e.preventDefault();
		zap(d);
	}

	/** Phone: the guide folds away under its colour keys. */
	let guideOpen = $state(false);
</script>

<section id="series-films" class="hob-mod hob-wide g-tv tv" style="--rot:0.4deg;--rot-m:0.6deg">
	<div class="hob-head"><HobTitle head={c.head} /></div>
	<div class="row">
		<div class="set">
			<div class="body">
				<div class="screen">
					{#if zapping}
						<div class="static"></div>
						<div class="hob-mono chn zapch">CH {num}</div>
					{:else}
						<div class="chan">
							<div class="pic">
								<img src="{base}/img/hobbies/{cur[4]}.jpg" alt="" style="object-position:center {cur[5]}" />
								<span class="shade" aria-hidden="true"></span>
								<div class="top">
									<span class="hob-mono chn">CH {num}</span>
									<span class="hob-mono kind">{c.kinds[cur[0]]}</span>
								</div>
							</div>
							<div class="cap">
								<div class="hob-mono meta">
									<span>{cur[2]}</span>
									{#if cur[3]}<span class="fav akOnAcc">{c.fav}</span>{/if}
								</div>
								<div class="title akHd" class:long={longWord >= 12} class:longm={longWord >= 9}>{cur[1]}</div>
								<p class="rev">“{c.reviews[ch]}”</p>
							</div>
						</div>
					{/if}
				</div>
				<div class="panel">
					<div class="hob-mono dim">CH</div>
					<button
						type="button"
						class="knob"
						aria-label={c.knob}
						data-sfx="own"
						style="transform:rotate({knob * 45}deg)"
						onpointerdown={knobDown}
						onpointermove={knobMove}
						onpointerup={knobUp}
						onpointercancel={() => (turn = null)}
						onkeydown={knobKeys}
						onclick={(e) => e.detail === 0 && zap(1)}><span class="akOnAcc"></span></button
					>
					<button type="button" class="up akOnAcc" aria-label={c.prev} onclick={() => zap(-1)}>▲</button>
					<button type="button" class="down" aria-label={c.next} onclick={() => zap(1)}>▼</button>
					<div class="grill"></div>
					<span class="led akOnAcc"></span>
				</div>
			</div>
			<div class="feet" aria-hidden="true"><span></span><span></span></div>
			<div class="mbtns">
				<button type="button" class="hob-btn" aria-label={c.prev} onclick={() => zap(-1)}>{c.prevBtn}</button>
				<button type="button" class="hob-btn hob-acc akOnAcc" aria-label={c.next} onclick={() => zap(1)}>{c.nextBtn}</button>
			</div>
		</div>

		<div class="guide hob-mono akBlack">
			<div class="ghead akOnAcc"><span>{c.guide}</span><span>{String(at + 1).padStart(2, '0')}/{String(shown.length).padStart(2, '0')}</span></div>
			<div class="keys" role="group" aria-label={c.filterAria}>
				{#each KEYS as k (k)}
					<button type="button" class="key k-{k}" class:on={filter === k} aria-pressed={filter === k} onclick={() => setFilter(k)}><i aria-hidden="true"></i>{c.filters[k]}</button>
				{/each}
			</div>
			<button type="button" class="gtoggle" aria-expanded={guideOpen} aria-controls="tv-guide-list" onclick={() => (guideOpen = !guideOpen)}
				>{guideOpen ? c.guideHide : c.guideShow} ({shown.length})<span aria-hidden="true">{guideOpen ? '▲' : '▼'}</span></button
			>
			<!-- svelte-ignore a11y_no_static_element_interactions, a11y_no_noninteractive_element_interactions -->
			<div id="tv-guide-list" class="list" class:open={guideOpen} role="group" aria-label={c.guideAria} onkeydown={guideKeys}>
				{#each shown as { g, i } (i)}
					<button type="button" class:on={i === ch} class:akOnAcc={i === ch} aria-pressed={i === ch} onclick={() => go(i, i > ch ? 1 : -1)} data-sfx="own" onpointerenter={(e) => e.pointerType === 'mouse' && i !== ch && guideBlip()}>
						<span class="n">{String(i + 1).padStart(2, '0')}</span>
						<span class="t">{g[1]}</span>
						<span class="dots"></span>
						<span>{g[2]}</span>
						<span class="star">{g[3] ? '★' : ''}</span>
					</button>
				{/each}
			</div>
			<div class="help">{c.help}</div>
		</div>
	</div>
	<div class="hob-mono credit-line">{c.credit}</div>
	<div class="sr-only" aria-live="polite">CH {num}: {cur[1]}, {c.kinds[cur[0]]}, {cur[2]}</div>
</section>

<style>
	@keyframes tv-static {
		0% { background-position: 0 0, 0 0 }
		33% { background-position: 0 2px, 5px 0 }
		66% { background-position: 0 1px, -4px 0 }
		100% { background-position: 0 3px, 2px 0 }
	}
	.tv {
		display: flex;
		flex-direction: column;
	}
	.row {
		margin-top: 22px;
		display: flex;
		gap: 28px;
		align-items: stretch;
	}
	.set {
		flex: 1.3 1 0;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	/* the set: hard corners and a hard offset shadow, like everything else on the site */
	/* grows with the guide, so both end on one line */
	.body {
		flex: 1;
		box-sizing: border-box;
		padding: 22px;
		background: #0a0a0a;
		box-shadow: 6px 6px 0.6px var(--accent);
		display: flex;
		gap: 20px;
	}
	.screen {
		position: relative;
		flex: 1;
		min-width: 0;
		min-height: 440px;
		overflow: hidden;
		background: #1c1d1a;
		border: 3px solid #2b2b29;
	}
	.static {
		position: absolute;
		inset: 0;
		background-color: #6b6a66;
		background-image: repeating-linear-gradient(0deg, rgba(10, 10, 10, 0.55) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(245, 244, 239, 0.35) 0 2px, rgba(10, 10, 10, 0.35) 2px 3px, transparent 3px 7px);
		background-size: 100% 100%, 13px 100%;
		animation: tv-static 90ms steps(3) infinite;
	}
	.chn {
		font-weight: 700;
		font-size: 22px;
		color: var(--accent);
	}
	.zapch {
		position: absolute;
		left: 18px;
		top: 14px;
		padding: 2px 8px;
		background: #0a0a0a;
	}
	.chan {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		color: #f5f4ef;
	}
	/* the still in its own colours, dimmed, with scanlines (as before the redesign) */
	.pic {
		position: relative;
		flex: 1;
		min-height: 120px;
		overflow: hidden;
		background: #0a0a0a;
	}
	.pic img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		opacity: 0.6;
	}
	.shade {
		position: absolute;
		inset: 0;
		background: linear-gradient(180deg, rgba(10, 10, 10, 0.35) 0%, rgba(10, 10, 10, 0.15) 35%, rgba(10, 10, 10, 0.92) 100%), repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.25) 0 1px, transparent 1px 3px);
	}
	.top {
		position: absolute;
		left: 14px;
		right: 14px;
		top: 12px;
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
	}
	.top .chn {
		padding: 2px 8px;
		background: #0a0a0a;
	}
	.kind {
		padding: 3px 8px;
		background: #f5f4ef;
		color: #0a0a0a;
		font-size: 12px;
		font-weight: 700;
	}
	/* caption on a solid band: no gradient needed for the text to read */
	.cap {
		flex: none;
		padding: 14px 18px 18px;
		background: #0a0a0a;
		border-top: 3px solid var(--accent);
	}
	.meta {
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: 12px;
		color: #cfcec8;
	}
	.fav {
		padding: 2px 8px;
		background: var(--accent);
		color: #0a0a0a;
		font-weight: 700;
	}
	.title {
		margin-top: 6px;
		font-size: 34px;
		line-height: 0.95;
		font-weight: 900;
		font-stretch: 125%;
		color: #f5f4ef;
		text-wrap: balance;
	}
	.title.long {
		font-size: 27px;
	}
	.rev {
		margin: 10px 0 0;
		max-width: 52ch;
		font-size: 17px;
		line-height: 1.38;
		color: #e8e7e1;
		text-wrap: pretty;
	}
	.panel {
		width: 66px;
		flex: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
	}
	.dim {
		font-size: 12px;
		color: #9a9994;
	}
	.knob {
		position: relative;
		width: 58px;
		height: 58px;
		padding: 0;
		box-sizing: border-box;
		border-radius: 50%;
		background: #2b2b29;
		border: 3px solid #f5f4ef;
		cursor: var(--cur-rotate, grab);
		touch-action: none;
		transition: transform 200ms;
	}
	.knob:hover {
		border-color: var(--accent);
	}
	.knob:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 3px;
	}
	.knob span {
		position: absolute;
		left: 50%;
		top: 5px;
		width: 5px;
		height: 18px;
		margin-left: -2.5px;
		background: var(--accent);
	}
	.up,
	.down {
		width: 52px;
		height: 44px;
		cursor: var(--cur-pointer, pointer);
		border: 3px solid #f5f4ef;
		font-weight: 900;
		font-size: 15px;
	}
	.up {
		background: var(--accent);
		color: #0a0a0a;
	}
	.down {
		background: #0a0a0a;
		color: #f5f4ef;
	}
	.up:active,
	.down:active {
		transform: translateY(1px);
	}
	.grill {
		flex: 1;
		width: 34px;
		background-image: repeating-linear-gradient(0deg, #f5f4ef 0 3px, transparent 3px 8px);
		opacity: 0.35;
	}
	.led {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--accent);
	}
	.feet {
		display: flex;
		justify-content: space-between;
		padding: 0 60px;
	}
	.feet span {
		width: 40px;
		height: 14px;
		background: #0a0a0a;
	}
	.mbtns {
		display: none;
	}

	/* ── Guide (teletext page) ── */
	.guide {
		flex: 1 1 0;
		min-width: 0;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		padding: 12px 14px;
		background: var(--block);
		color: var(--on-block);
		border: 3px solid var(--black);
		font-size: 13px;
		font-weight: 700;
		text-transform: uppercase;
	}
	.ghead {
		display: flex;
		justify-content: space-between;
		gap: 8px;
		padding: 4px 8px;
		background: var(--accent);
		color: #0a0a0a;
	}
	/* the four teletext colour keys, now with a job: they filter the guide */
	.keys {
		margin-top: 10px;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 6px;
	}
	.key {
		min-height: 36px;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 0 6px;
		border: 2px solid #5a5a55;
		background: transparent;
		color: var(--on-block);
		font-family: var(--mono);
		font-size: 12px;
		font-weight: 700;
		cursor: var(--cur-pointer, pointer);
	}
	.key i {
		flex: none;
		width: 10px;
		height: 10px;
	}
	.k-all i { background: var(--red); }
	.k-series i { background: #f5f4ef; }
	.k-film i { background: #5a5a55; border: 1px solid #9a9994; }
	.k-fav i { background: var(--accent); }
	.key:hover {
		border-color: var(--on-block);
	}
	.key.on {
		border-color: var(--accent);
		background: var(--accent);
		color: #0a0a0a;
	}
	.key.on i {
		outline: 2px solid #0a0a0a;
	}
	.gtoggle {
		display: none;
	}
	/* room for all twelve lines, so filtering never changes the module height */
	.list {
		margin-top: 8px;
		flex: 1;
		min-height: calc(12 * 34px);
		display: flex;
		flex-direction: column;
	}
	.list button {
		min-height: 34px;
		padding: 6px 8px;
		display: flex;
		align-items: baseline;
		gap: 10px;
		text-align: left;
		cursor: var(--cur-pointer, pointer);
		border: none;
		background: transparent;
		color: var(--on-block);
		font-family: var(--mono);
		font-size: 13px;
		font-weight: 700;
	}
	.list button:focus-visible {
		outline-offset: -3px;
	}
	.list .n {
		flex: none;
		color: var(--accent);
	}
	/* full titles: they wrap instead of being cut off */
	.list .t {
		flex: 0 1 auto;
		min-width: 0;
	}
	.list .dots {
		flex: 1 0 12px;
		height: 0;
		border-bottom: 2px dotted #5a5a55;
		align-self: center;
	}
	.list .star {
		flex: none;
		width: 14px;
		text-align: right;
	}
	.list .on {
		background: var(--accent);
		color: #0a0a0a;
	}
	.list .on .n {
		color: #0a0a0a;
	}
	.list .on .dots {
		border-color: #0a0a0a;
	}
	@media (pointer: coarse) {
		.list button {
			min-height: 44px;
		}
	}
	.help {
		margin-top: 10px;
		font-size: 12px;
		color: #9a9994;
	}
	.credit-line {
		margin-top: 18px;
		font-size: 11px;
		color: var(--muted);
		letter-spacing: 0.04em;
	}

	@media (prefers-reduced-motion: reduce) {
		.knob {
			transition: none;
		}
	}

	/* medium: TV on top, guide below, both full width */
	@container (max-width: 760px) {
		.row {
			flex-direction: column;
		}
		.set,
		.guide {
			flex: none;
		}
		.screen {
			min-height: 420px;
		}
	}
	/* phone: no side panel, channel buttons under the set, guide folds away */
	@container (max-width: 520px) {
		.row {
			margin-top: 18px;
			gap: 18px;
		}
		.body {
			padding: 12px;
		}
		.screen {
			min-height: 430px;
		}
		.chn {
			font-size: 18px;
		}
		.cap {
			padding: 12px 14px 14px;
		}
		.title {
			font-size: 28px;
		}
		.title.longm {
			font-size: 22px;
		}
		.rev {
			font-size: 15px;
		}
		/* the filter keys go too: two channel buttons and the guide are enough on a phone */
		.panel,
		.feet,
		.help,
		.keys {
			display: none;
		}
		.mbtns {
			margin-top: 18px;
			display: flex;
			gap: 10px;
		}
		.mbtns button {
			flex: 1;
			height: 48px;
			box-shadow: none;
			font-weight: 900;
			font-size: 15px;
		}
		.mbtns button:not(.hob-acc) {
			background: var(--paper);
		}
		.keys {
			grid-template-columns: repeat(2, 1fr);
		}
		.key {
			min-height: 44px;
		}
		.gtoggle {
			margin-top: 8px;
			min-height: 44px;
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 0 8px;
			border: 2px solid #5a5a55;
			background: transparent;
			color: var(--on-block);
			font-family: var(--mono);
			font-size: 12px;
			font-weight: 700;
			cursor: var(--cur-pointer, pointer);
		}
		.list {
			min-height: 0;
		}
		.list:not(.open) {
			display: none;
		}
		.guide,
		.list button {
			font-size: 12px;
		}
	}
</style>
