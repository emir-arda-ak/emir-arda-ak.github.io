<script>
	import { fit } from '$lib/actions/fit.js';
	import { onMount } from 'svelte';
	import { pick } from '$lib/i18n/index.svelte.js';
	import { openTicket } from '$lib/ui.svelte.js';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import copy from '$lib/i18n/pages/career.js';
	import { scramble, isHangul, clack } from './flap.js';

	const c = $derived(pick(copy));
	const CATS = /** @type {const} */ (['edu', 'job', 'svc']);

	/** @type {'all'|'edu'|'job'|'svc'} */
	let sel = $state('all');

	/** Rows grouped by line (newest first inside each line), "next stop" last. r = global row index. */
	const groups = $derived.by(() => {
		let r = 0;
		const gs = CATS.map((k) => ({ k, rows: c.rows.filter((x) => x.cat === k).map((x) => ({ ...x, r: r++ })) }));
		gs.push({ k: '', rows: [{ ...c.next, r: r++ }] });
		return /** @type {{k: string, rows: any[]}[]} */ (gs);
	});
	const total = $derived(c.rows.length + 1);
	/** flap counts: destination / arrival columns (DE strings are a bit longer) */
	const nd = $derived(Math.max(22, c.next.dest.length, ...c.rows.map((x) => x.dest.length)));
	const ne = $derived(Math.max(4, ...c.rows.map((x) => x.end.length)));

	/** @param {string} s @param {number} n */
	const pad = (s, n) => s.padEnd(n, ' ').slice(0, n).split('');
	/** @param {string} k */
	const count = (k) => c.rows.filter((x) => x.cat === k).length;
	/** @param {string | undefined} k */
	const isDim = (k) => sel !== 'all' && !!k && k !== sel;
	/** @param {any} row */
	const srLabel = (row) =>
		`${row.dep}–${row.live ? c.today : row.end} — ${row.dest}${row.cat ? ' · ' + c.cats[row.cat].toLowerCase() : ''}. ${c.platSr} ${row.plat}.`;

	/* ───────── split-flap engine (ported from the design's DCLogic) ───────── */
	let now = $state(0);
	let fp = $state(false);
	/** @type {Record<number, {t0:number, delay:number, base:number, step:number, rowStep:number, end:number, sound:boolean}>} */
	let flips = {};
	let gT0 = 0;
	/** @type {ReturnType<typeof setInterval> | 0} */
	let timer = 0;
	let reduce = false;

	/**
	 * One flip run for a row. 'row' = hover/tap/focus re-flip, otherwise a cascade over rows (k = position).
	 * @param {number} t0 @param {number} k @param {'row'|'cascade'} type @param {boolean} sound
	 */
	function run(t0, k, type, sound) {
		const row = type === 'row';
		const base = row ? 90 : 180;
		const step = row ? 28 : 30;
		const rowStep = row ? 0 : 115;
		const delay = k * rowStep;
		return { t0, delay, base, step, rowStep, sound, end: delay + rowStep / 2 + base + 26 * step + 240 };
	}

	function tick() {
		const t = Date.now();
		now = t;
		fp = !fp;
		let live = false;
		let loud = false;
		for (const f of Object.values(flips)) {
			if (t < f.t0 + f.end) {
				live = true;
				if (f.sound && t >= f.t0) loud = true;
			}
		}
		if (!live) {
			if (timer) clearInterval(timer);
			timer = 0;
			flips = {};
			return;
		}
		if (loud) clack(gT0 && t - gT0 < 2700 ? (t - gT0) / 2700 : 0.6);
	}
	function start() {
		if (!timer) timer = setInterval(tick, 65);
		tick();
	}

	/**
	 * Flap cells for one text. Mid-flip cells show random glyphs and replay the flap keyframe.
	 * @param {string[]} chars @param {number} r row index (+0.5 for intermediate stops) @param {boolean} [intl]
	 */
	function cells(chars, r, intl = false) {
		const t = now;
		const anim = fp ? 'fa' : 'fb';
		const f = flips[Math.floor(r)];
		return chars.map((ch, i) => {
			if (!f || t < f.t0) return { ch, cls: '' };
			const h = ((Math.floor(r * 10) * 7 + i * 13) % 11) * 22;
			const bl = ch === ' ' ? 0.45 : 1;
			const off = (r % 1) * f.rowStep;
			if (t >= f.t0 + (f.delay + off + f.base + i * f.step + h) * bl) return { ch, cls: '' };
			const g = scramble(intl);
			return { ch: g, cls: isHangul(g) ? anim + ' ko' : anim };
		});
	}

	/** Re-flip one row (tap, focus; hovering no longer flips). @param {number} r */
	function rowFlip(r) {
		if (reduce) return;
		const t = Date.now();
		const f = flips[r];
		if (f && t < f.t0 + f.end) return;
		flips[r] = run(t, 0, 'row', true);
		start();
	}

	/** @param {'all'|'edu'|'job'|'svc'} k */
	function pickLine(k) {
		sel = sel === k && k !== 'all' ? 'all' : k;
		// glide to the picked line ("all": the first line)
		const to = /** @type {HTMLElement | null} */ (el.querySelector(sel === 'all' ? '.ghead' : `.ghead.cat-${sel}`));
		to?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
		if (reduce) return;
		const t = Date.now();
		gT0 = t;
		// only the picked line flips ("all": every row), cascading from its first row
		const rows = groups.flatMap((g) => g.rows).filter((x) => sel === 'all' || x.cat === sel);
		for (let r = 0; r < total; r++) seen.add(r);
		rows.forEach((x, k) => (flips[x.r] = run(t, k, 'cascade', true)));
		start();
	}

	/** @type {HTMLElement} */
	let el;
	/* station clock in the board's header (local time, minutes) */
	let hh = $state('--');
	let mm = $state('--');
	function tickClock() {
		const d = new Date();
		hh = String(d.getHours()).padStart(2, '0');
		mm = String(d.getMinutes()).padStart(2, '0');
	}
	onMount(() => {
		tickClock();
		const id = setInterval(tickClock, 10000);
		return () => clearInterval(id);
	});
	/** rows that already flipped in on scroll (a filter pick counts as seen, so the glide does not set off other lines) */
	/** @type {Set<number>} */
	const seen = new Set();

	onMount(() => {
		reduce = reducedMotion();
		if (reduce) return;
		const stop = () => {
			if (timer) clearInterval(timer);
			timer = 0;
		};
		// Flip rows in as they come into view; the first batch waits a beat like the design (350 ms).
		if (!('IntersectionObserver' in window)) {
			const id = setTimeout(() => {
				const t = Date.now();
				gT0 = t;
				for (let r = 0; r < total; r++) flips[r] = run(t, r, 'cascade', true);
				start();
			}, 350);
			return () => (clearTimeout(id), stop());
		}
		let first = true;
		const io = new IntersectionObserver(
			(entries) => {
				const vis = [
					...new Set(
						entries
							.filter((e) => e.isIntersecting)
							.map((e) => Number(/** @type {HTMLElement} */ (e.target).dataset.r))
							.filter((r) => !seen.has(r))
					)
				].sort((a, b) => a - b);
				const t0 = Date.now() + (first ? 350 : 0);
				first = false;
				if (!vis.length) return;
				gT0 = t0; // clatter fades out as the batch settles
				vis.forEach((r, k) => {
					seen.add(r);
					if (!flips[r] || t0 >= flips[r].t0 + flips[r].end) flips[r] = run(t0, k, 'cascade', true);
				});
				start();
			},
			{ threshold: 0.35 }
		);
		el.querySelectorAll('[data-r]').forEach((n) => io.observe(n));
		return () => (io.disconnect(), stop());
	});
</script>

{#snippet flaps(/** @type {{ch: string, cls: string}[]} */ list, /** @type {string} */ cls)}
	<span class="flaps {cls}" aria-hidden="true">{#each list as f, i (i)}<span class="fl {f.cls}">{f.ch}</span>{/each}</span>
{/snippet}

<section class="station" bind:this={el} style="--ne:{ne};--nd:{nd}">
	<div class="head">
		<div>
			<div class="label acc">{c.label}</div>
			<h1 class="display t-h1" use:fit={{ min: 0.6 }} style="--hl:{c.h1.length}">{c.h1}</h1>
		</div>
	</div>

	<div class="chips" role="group" aria-label={c.filterAria}>
		<span class="lines mono" aria-hidden="true">{c.lines}</span>
		{#each ['all', ...CATS] as k (k)}
			<button type="button" class="chip cat-{k}" aria-pressed={sel === k} onclick={() => pickLine(/** @type {any} */ (k))}>
				<span class="sw" aria-hidden="true"></span>
				<span class="cl">{k === 'all' ? c.all : c.cats[k]}</span>
				{#if k !== 'all'}<span class="n">{count(k)}</span>{/if}
			</button>
		{/each}
	</div>
	<p class="sr-only" aria-live="polite">{sel === 'all' ? c.showingAll : c.showing + c.cats[sel]}</p>


	<!-- the board itself: a dark split-flap housing in both modes; the hall around it follows the theme -->
	<div class="board">
		<div class="bhead mono" aria-hidden="true"><span>{c.station}</span><span class="clock">{hh}<i>:</i>{mm}</span></div>
	{#each groups as g (g.k)}
		{#if g.k}
			<div class="ghead cat-{g.k}" class:dim={isDim(g.k)}>
				<span class="sw" aria-hidden="true"></span>
				<h2>{c.cats[g.k]}</h2>
				<span class="gn">{g.rows.length} {g.rows.length === 1 ? c.train : c.trains}</span>
			</div>
		{:else}
			<div class="gap" aria-hidden="true"></div>
		{/if}
		<ul class="rows">
			{#each g.rows as row (row.r)}
				{@const intl = row.kind === 'intl'}
				<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
				<li
					class="row k-{row.kind || 'std'} {row.cat ? 'cat-' + row.cat : ''}"
					class:dim={isDim(row.cat)}
					data-r={row.r}
					tabindex={row.kind === 'next' ? undefined : 0}
					onclick={() => rowFlip(row.r)}
					onfocusin={() => rowFlip(row.r)}
				>
					<span class="sr-only">{srLabel(row)}</span>

					<!-- desktop: departure board grid -->
					<div class="dk main">
						<div class="c-dep">
							{@render flaps(cells(pad(row.dep, 4), row.r, intl), '')}
							{#if row.cat}<span class="cat" aria-hidden="true">{c.cats[row.cat]}</span>{/if}
						</div>
						{@render flaps(cells(pad(row.end, ne), row.r, intl), row.live ? 'live' : '')}
						<div class="c-dest">
							{@render flaps(cells(pad(row.dest, nd), row.r, intl), 'dest')}
							<div class="sub">
								{row.sub}
								{#if row.cta}<button type="button" class="cta" onclick={openTicket}>{row.cta}</button>{/if}
							</div>
						</div>
						<div class="c-plat" aria-hidden="true"><span class="plat">{row.plat}</span></div>
						<div class="rem">{row.remark}{#if row.ko}<span lang="ko">{row.ko}</span>{/if}</div>
					</div>
					{#each row.subs ?? [] as u, i (i)}
						<!-- a role over the whole stay repeats no dates: only the role is shown -->
						{@const same = u.dep === row.dep && u.end === row.end}
						<div class="dk stop">
							<span class="sr-only">{c.stopSr}{same ? '' : ` ${u.dep}–${u.live ? c.today : u.end}`}:</span>
							{#if same}<span></span><span></span>{:else}
								{@render flaps(cells(pad(u.dep, 4), row.r + 0.5), 'sm in')}
								{@render flaps(cells(pad(u.end, ne), row.r + 0.5), u.live ? 'sm live' : 'sm')}
							{/if}
							<div class="c-stop">
								<span class="ring" aria-hidden="true"></span>
								<div><div class="st">{u.title}</div><div class="sub">{u.sub}</div></div>
							</div>
							<div></div>
							<div class="rem">{u.remark}</div>
						</div>
					{/each}

					<!-- mobile / tablet: stacked card -->
					<div class="mb main">
						<div class="top">
							<div class="times">
								{@render flaps(cells(row.dep.split(''), row.r, intl), '')}
								<span class="arr" aria-hidden="true">→</span>
								{@render flaps(cells(row.end.split(''), row.r, intl), row.live ? 'live' : '')}
							</div>
							<div class="pl" aria-hidden="true"><span class="plw">{c.plat}</span><span class="plat">{row.plat}</span></div>
						</div>
						<div class="dtext" aria-hidden="true">{row.dest}</div>
						<div class="sub">
							{row.sub}
							{#if row.cta}<button type="button" class="cta" onclick={openTicket}>{row.cta}</button>{/if}
						</div>
						{#if row.cat || row.remark}
							<div class="meta">
								{#if row.cat}<span class="cat" aria-hidden="true">{c.cats[row.cat]}</span>{/if}
								{#if row.remark}<span class="rem">{row.remark}{#if row.ko}<span lang="ko">{row.ko}</span>{/if}</span>{/if}
							</div>
						{/if}
					</div>
					{#each row.subs ?? [] as u, i (i)}
						{@const same = u.dep === row.dep && u.end === row.end}
						<div class="mb stop">
							<span class="sr-only">{c.stopSr}{same ? '' : ` ${u.dep}–${u.live ? c.today : u.end}`}:</span>
							<span class="ring" aria-hidden="true"></span>
							<div class="sbody">
								{#if !same}
									<div class="times">
										{@render flaps(cells(u.dep.split(''), row.r + 0.5), 'sm')}
										<span class="arr" aria-hidden="true">→</span>
										{@render flaps(cells(u.end.split(''), row.r + 0.5), u.live ? 'sm live' : 'sm')}
									</div>
								{/if}
								<div class="st">{u.title}</div>
								<div class="sub">{u.sub}</div>
								{#if u.remark}<div class="rem">{u.remark}</div>{/if}
							</div>
						</div>
					{/each}
				</li>
			{/each}
		</ul>
	{/each}
	</div>
</section>

<style>
	/* Light mode: a station hall in daylight, paper with black split-flap cells (the flaps stay dark,
	   like real ones). Dark mode (and the dark game themes): the night-time station of the design.
	   Lime is never text on paper: --acc-t is ink by day, lime by night. */
	.station {
		--bg: var(--paper-c);
		--fg: var(--black);
		--ink: var(--black); /* focus outline */
		/* daylight board: pale flap cells with black type, so the board reads as a light object
		   instead of a wall of black boxes; "live" flaps turn into lime cells */
		--cell: #e4e2da;
		--cell2: #ebe9e2;
		--split: rgba(10, 10, 10, 0.22);
		--fl-fg: var(--black); /* text on the flap cells */
		--live-bg: var(--accent);
		--live-fg: var(--black);
		--line: var(--black);
		--line2: rgba(10, 10, 10, 0.12);
		--dim: #5a5a55;
		--redink: var(--red); /* red on the flap cells */
		--redt: var(--red); /* red text on the page */
		--acc-t: var(--black);
		--hover: rgba(10, 10, 10, 0.05);
		--plat-bg: var(--black);
		--plat-fg: var(--paper-c);
		--edu: var(--black);
		--edu-i: var(--paper-c);
		--job-route: rgba(10, 10, 10, 0.35);
		--job-rb: var(--black);
		--job-rf: var(--accent);
		--fi: var(--fl-fg); /* flap ink */
		--dt: var(--fg); /* destination text outside the flaps (phone) */
		--ri: var(--dim); /* remark ink */
		--edge: transparent;
		/* flap scale: dest cell width → everything else is derived from it */
		--s: clamp(16px, calc(1.9vw - 2px), 26px);
		--cw: calc(var(--s) * 1.1538);
		--fh: calc(var(--s) * 1.6923);
		--cg: clamp(12px, 1.4vw, 20px);
		--tpl: calc(4 * var(--cw) + 12px) calc(var(--ne) * (var(--cw) + 3px)) calc(var(--nd) * (var(--s) + 3px)) var(--fh) minmax(0, 1fr); /* the platform is only as wide as its tile: the remarks need the room */
		/* mobile flap cell */
		--m: clamp(16px, 5.6vw, 26px);

		background: var(--bg);
		color: var(--fg);
		padding: var(--page-top) var(--pad) var(--sec-end);
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - clamp(28px, 4vw, 56px)), 0 100%);
		overflow-x: clip;
	}
	:global(html[data-theme='dark']) .station,
	:global(html:is([data-game='elden'], [data-game='cyber'], [data-game='ds2'], [data-game='valheim'], [data-game='mw2'], [data-game='gta6'])) .station,
	.board {
		--bg: var(--black);
		--fg: var(--paper-c);
		--ink: var(--paper-c);
		--cell: #1c1c1c;
		--cell2: #161616;
		--split: #000;
		--fl-fg: var(--paper-c);
		--live-bg: var(--cell);
		--live-fg: var(--accent);
		--redink: #ff4a55;
		--line: #3a3a3a;
		--line2: #1f1f1f;
		--dim: #9a9994;
		--redt: #ff4a55;
		--acc-t: var(--accent);
		--hover: #121212;
		--plat-bg: var(--paper-c);
		--plat-fg: var(--black);
		--edu: var(--paper-c);
		--edu-i: var(--black);
		--job-route: color-mix(in srgb, var(--accent) 45%, transparent);
		--job-rb: var(--accent);
		--job-rf: var(--bg);
		/* derived ones again, so they resolve against the dark values here */
		--fi: var(--fl-fg);
		--dt: var(--fg);
		--ri: var(--dim);
	}

	/* ── the board housing ── */
	.board {
		position: relative;
		margin-top: var(--head-gap);
		padding: 0 clamp(14px, 2vw, 32px) clamp(24px, 2.6vw, 40px);
		background: var(--bg);
		color: var(--fg);
		border: clamp(6px, 0.8vw, 12px) solid #232321;
		border-radius: 6px;
		/* a bevel inside the frame, like a metal housing */
		box-shadow: inset 0 0 0 2px #3a3a38;
	}
	/* two hanging rods, the board hangs from the ceiling of the hall */
	.board::before,
	.board::after {
		content: '';
		position: absolute;
		bottom: calc(100% + clamp(6px, 0.8vw, 12px));
		width: 8px;
		height: clamp(28px, 3vw, 48px);
		background: var(--rod, #232321);
	}
	.board::before {
		left: 18%;
	}
	.board::after {
		right: 18%;
	}
	.bhead {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin: 0 calc(-1 * clamp(14px, 2vw, 32px));
		padding: 12px clamp(14px, 2vw, 32px);
		border-bottom: 2px solid var(--line);
		font-size: 12px;
		letter-spacing: 0.12em;
		color: var(--dim);
	}
	.clock {
		padding: 4px 8px;
		background: var(--cell);
		border-radius: 3px;
		color: var(--accent);
		font-size: 15px;
		font-weight: 700;
		letter-spacing: 0.06em;
	}
	.clock i {
		font-style: normal;
		animation: blink 2s steps(1) infinite;
	}
	@keyframes blink {
		50% {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.clock i {
			animation: none;
		}
	}
	.bhead + .ghead {
		padding-top: clamp(24px, 2.4vw, 36px);
	}

	/* ── head ── */
	.head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px 32px;
		flex-wrap: wrap;
	}
	.acc {
		color: var(--acc-t);
	}
	h1 {
		margin-top: 10px;
		/* the page title atom (t-h1), sized down only as far as needed to fit on one line:
		   ~0.9em per uppercase glyph at this width */
		font-size: min(var(--fs-page), calc((100vw - 2 * var(--pad)) / (var(--hl) * 0.9)));
		overflow-wrap: anywhere;
	}

	/* ── line filter ── */
	.chips {
		margin-top: 32px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}
	.lines {
		margin-right: 8px;
		font-size: 13px;
		color: var(--dim);
	}
	.cat-all {
		--sw: transparent;
		--swi: var(--bg);
	}
	.cat-edu {
		--sw: var(--edu);
		--swi: var(--edu-i);
	}
	.cat-job {
		--sw: var(--accent);
		--swi: var(--black);
		/* daylight: lime is too pale as a thin line or ring outline on paper, so the route goes ink
		   and the stop is a lime dot with an ink ring */
		--route: var(--job-route);
		--rb: var(--job-rb);
		--rf: var(--job-rf);
	}
	.cat-svc {
		--sw: var(--red);
		--swi: var(--paper-c);
	}
	.chip {
		min-height: 44px;
		padding: 0 14px;
		display: inline-flex;
		align-items: center;
		gap: 10px;
		background: transparent;
		color: var(--fg);
		border: 2px solid var(--line);
		border-radius: 3px;
		font-family: var(--mono);
		font-weight: 700;
		font-size: 13px;
		letter-spacing: 0.06em;
		text-align: left;
		cursor: var(--cur-pointer, pointer);
		transition: border-color 0.15s, background-color 0.15s, translate 0.08s;
	}
	.chip:hover {
		border-color: var(--fg);
	}
	.chip:active {
		translate: 0 2px;
	}
	.chip:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: 3px;
	}
	.chip .sw {
		flex: none;
		width: 12px;
		height: 12px;
		background: var(--sw);
		border: 2px solid var(--sw);
	}
	.chip.cat-all .sw {
		border-color: var(--fg);
	}
	.chip[aria-pressed='true'] {
		background: var(--sw);
		color: var(--swi);
		border-color: var(--sw);
	}
	.chip.cat-all[aria-pressed='true'] {
		background: var(--fg);
		border-color: var(--fg);
	}
	.chip[aria-pressed='true'] .sw {
		border-color: var(--swi);
	}
	.n {
		opacity: 0.6;
	}

	/* ── board ── */
	.ghead {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: clamp(40px, 4vw, 60px) 0 12px;
		border-bottom: 2px solid var(--line);
		font-family: var(--mono);
		transition: opacity 0.22s ease;
	}
	.ghead .sw {
		width: 14px;
		height: 14px;
		background: var(--sw);
	}
	h2 {
		margin: 0;
		font-size: 15px;
		font-weight: 700;
		letter-spacing: 0.1em;
	}
	.gn {
		font-size: 13px;
		color: var(--dim);
		letter-spacing: 0.06em;
	}
	.gap {
		height: clamp(40px, 4vw, 60px);
		border-bottom: 2px solid var(--line);
	}
	.rows {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	/* one entry = its main row plus its stops, framed as one block: a solid rule closes it,
	   and there is clear air before the next one */
	.row {
		position: relative;
		transition: opacity 0.22s ease;
	}
	/* entries are separated by air alone, no rule */
	.rows > .row + .row {
		margin-top: clamp(28px, 3vw, 48px);
	}
	.rows > .row:first-child {
		margin-top: clamp(8px, 1vw, 14px);
	}
	.row:focus-visible {
		outline-offset: 2px;
	}
	.dim {
		opacity: 0.18;
	}
	.k-red {
		--fi: var(--redink);
		--ri: var(--redt);
		--dt: var(--redt);
		--edge: var(--red);
	}
	.k-next {
		--fi: var(--live-fg);
		--ri: var(--acc-t);
		--dt: var(--acc-t);
		--edge: var(--accent);
		cursor: var(--cur-pointer, pointer);
	}
	.k-next:has(.cta:focus-visible) {
		outline: 3px solid var(--fg);
		outline-offset: 2px;
		box-shadow: 0 0 0 6px var(--accent);
	}

	/* split-flap cells */
	.flaps {
		display: flex;
		gap: 3px;
	}
	.fl {
		flex: none;
		width: var(--cw);
		height: var(--fh);
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		background: var(--cell) linear-gradient(transparent 49%, var(--split) 49%, var(--split) 52%, transparent 52%);
		border-radius: 3px;
		font-family: var(--mono);
		font-weight: 700;
		font-size: var(--s);
		line-height: 1;
		color: var(--fi);
		transform-origin: 50% 50%;
		backface-visibility: hidden;
	}
	.flaps.dest .fl {
		width: var(--s);
	}
	.fl.ko {
		font-size: calc(var(--s) * 0.78);
	}
	.flaps.sm .fl {
		width: calc(var(--s) * 0.846);
		height: calc(var(--s) * 1.23);
		font-size: calc(var(--s) * 0.69);
		background-color: var(--cell2);
		border-radius: 2px;
		color: var(--fl-fg);
	}
	.flaps.sm.in {
		padding-left: 18px;
	}
	.flaps.live .fl,
	.k-next .fl {
		background-color: var(--live-bg);
		color: var(--live-fg);
	}
	.fa {
		animation: flA 70ms linear;
	}
	.fb {
		animation: flB 70ms linear;
	}
	@keyframes flA {
		0% { transform: perspective(90px) rotateX(75deg); filter: brightness(1.7); }
		100% { transform: none; filter: none; }
	}
	@keyframes flB {
		0% { transform: perspective(90px) rotateX(75deg); filter: brightness(1.7); }
		100% { transform: none; filter: none; }
	}

	/* desktop row */
	.dk.main,
	.dk.stop {
		display: grid;
		grid-template-columns: var(--tpl);
		column-gap: var(--cg);
		padding: 18px 0 16px 16px;
		box-shadow: inset 6px 0 0 var(--edge);
		transition: background-color 0.15s;
	}
	.dk.main {
		align-items: start;
	}
	.row:not(.k-next):hover > .dk,
	.row:not(.k-next):hover > .mb {
		background-color: var(--hover);
	}
	.row:not(.k-next) {
		cursor: var(--cur-pointer, pointer);
	}
	.dk.stop {
		align-items: center;
		padding: 12px 0 12px 16px;
	}
	.dk.stop:last-child {
		padding-bottom: 20px;
	}
	.cat {
		display: inline-flex;
		align-items: center;
		height: 20px;
		padding: 0 7px;
		background: var(--sw);
		color: var(--swi);
		border-radius: 2px;
		font-family: var(--mono);
		font-weight: 700;
		font-size: 11px;
		letter-spacing: 0.08em;
		white-space: nowrap;
	}
	.c-dep .cat {
		margin-top: 8px;
	}
	.sub {
		font-family: var(--mono);
		font-size: 13px;
		line-height: 1.45;
		color: var(--dim);
	}
	.c-dest .sub {
		margin-top: 8px;
	}
	.cta {
		padding: 0;
		background: none;
		border: 0;
		color: var(--acc-t);
		font-family: var(--mono);
		font-weight: 700;
		font-size: inherit;
		letter-spacing: 0.02em;
	}
	.cta::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.cta:focus-visible {
		outline: none;
		box-shadow: none;
	}
	.k-next:hover .cta {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.plat {
		flex: none;
		width: var(--fh);
		height: var(--fh);
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--plat-bg);
		color: var(--plat-fg);
		border-radius: 3px;
		font-family: var(--mono);
		font-weight: 700;
		font-size: var(--s);
	}
	.rem {
		font-family: var(--mono);
		font-weight: 700;
		font-size: clamp(12px, 1vw, 14px);
		letter-spacing: 0.06em;
		color: var(--ri);
		overflow-wrap: break-word;
		/* last resort on narrow boards: break with a hyphen */
		hyphens: auto;
	}
	.dk.main .rem {
		/* same size as the stops' remarks; keeps the longest one on one line */
		font-size: clamp(12px, 1vw, 13px);
		letter-spacing: 0.03em;
		padding-top: calc(var(--s) * 0.38);
	}
	.c-stop {
		position: relative;
		display: flex;
		align-items: center;
		gap: 14px;
	}
	/* the stops of an entry hang on one line, like the stops of a train */
	.c-stop::before,
	.mb.stop::before {
		content: '';
		position: absolute;
		width: 3px;
		background: var(--route, color-mix(in srgb, var(--sw, var(--red)) 45%, transparent));
	}
	.c-stop::before {
		left: 5.5px;
		top: -14px;
		bottom: -14px;
	}
	.dk.stop:last-child .c-stop::before {
		bottom: 50%;
	}
	.ring {
		flex: none;
		width: 14px;
		height: 14px;
		position: relative;
		z-index: 1;
		border: 3px solid var(--rb, var(--sw, var(--red)));
		border-radius: 50%;
		background: var(--rf, var(--bg));
	}
	.st {
		font-family: var(--mono);
		font-weight: 700;
		font-size: clamp(14px, 1.2vw, 17px);
		letter-spacing: 0.03em;
		color: var(--fg);
	}
	.c-stop .sub {
		margin-top: 3px;
	}
	.stop .rem {
		color: var(--acc-t);
		font-size: 13px;
	}
	.k-red .stop .rem {
		color: var(--redt);
	}

	/* mobile / tablet card */
	.mb.main {
		padding: 16px 0 16px 12px;
		box-shadow: inset 5px 0 0 var(--edge);
	}
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}
	.times {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.mb .fl {
		width: var(--m);
		height: calc(var(--m) * 1.545);
		font-size: calc(var(--m) * 0.909);
	}
	.mb .fl.ko {
		font-size: calc(var(--m) * 0.7);
	}
	.arr {
		font-family: var(--mono);
		font-size: 14px;
		color: #5a5a55;
	}
	.pl {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.plw {
		font-family: var(--mono);
		font-size: 12px;
		color: var(--dim);
	}
	.mb .plat {
		width: calc(var(--m) * 1.545);
		height: calc(var(--m) * 1.545);
		font-size: calc(var(--m) * 0.909);
	}
	.dtext {
		margin-top: 10px;
		font-family: var(--mono);
		font-weight: 700;
		font-size: clamp(16px, 2.4vw, 20px);
		letter-spacing: 0.02em;
		color: var(--dt);
	}
	.mb .sub {
		margin-top: 4px;
		font-size: clamp(12px, 1.6vw, 14px);
	}
	.meta {
		margin-top: 6px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 10px;
	}
	.meta .cat {
		padding: 0 6px;
		font-size: 10px;
		letter-spacing: 0.06em;
	}
	.meta .rem {
		font-size: 12px;
	}
	.mb.stop {
		position: relative;
		display: flex;
		gap: 12px;
		padding: 10px 0 10px 12px;
		box-shadow: inset 5px 0 0 var(--edge);
	}
	.mb.stop:last-child {
		padding-bottom: 18px;
	}
	.mb.stop::before {
		left: 17.5px;
		top: 0;
		bottom: 0;
	}
	.mb.stop:last-child::before {
		bottom: auto;
		height: 22px;
	}
	.mb.stop .ring {
		margin-top: 6px;
	}
	.sbody {
		min-width: 0;
	}
	.sbody .times {
		gap: 5px;
	}
	.mb .flaps.sm {
		gap: 2px;
	}
	.mb .flaps.sm .fl {
		width: calc(var(--m) * 0.818);
		height: calc(var(--m) * 1.18);
		font-size: calc(var(--m) * 0.68);
	}
	.sbody .arr {
		font-size: 12px;
	}
	.sbody .st {
		margin-top: 8px;
		font-size: 14px;
		line-height: 1.3;
	}
	.sbody .sub {
		margin-top: 3px;
	}
	.sbody .rem {
		margin-top: 4px;
		font-size: 12px;
	}

	/* ── layout switch ── */
	@media (min-width: 1100px) {
		.row > .mb {
			display: none;
		}
	}
	@media (max-width: 1099.98px) {
		.row > .dk {
			display: none;
		}
		.chips {
			margin-top: 24px;
		}
	}
	@media (max-width: 640px) {
		.head {
			flex-direction: column;
			align-items: flex-start;
		}
		.label {
			font-size: 12px;
		}
		.chips {
			display: grid;
			/* short labels left (ALL, CAREER), the long ones get the rest: CIVIL PROTECTION stays on one line */
			grid-template-columns: auto minmax(0, 1fr);
			gap: 8px;
		}
		.lines {
			display: none;
		}
		.chip {
			padding: 0 12px;
			gap: 8px;
			font-size: 12px;
			letter-spacing: 0.04em;
		}
		.chip .cl {
			flex: 1;
		}
		.ghead {
			padding: 22px 0 8px;
			gap: 10px;
		}
		.ghead .sw {
			width: 12px;
			height: 12px;
		}
		h2 {
			font-size: 14px;
		}
		.gn {
			font-size: 12px;
		}
		.gap {
			height: 24px;
		}
		/* phones: one thing less per train. The platform keeps its tile but drops the word (it pushed
		   the tile past the board's edge), and the category tag repeats the group head above, so it goes. */
		.plw,
		.meta .cat {
			display: none;
		}
	}
</style>
