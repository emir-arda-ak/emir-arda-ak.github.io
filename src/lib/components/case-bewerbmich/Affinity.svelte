<script>
	import { i18n } from '$lib/i18n/index.svelte.js';
	import { slideClick } from '$lib/sfx.js';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import { clusters, sessions } from '$lib/i18n/pages/case-bewerbmich-affinity.js';

	/**
	 * The affinity diagram as something you can read: the group headers ("main notes") on the left,
	 * the field notes of the picked group dealt out next to it. The full diagram stays one link away.
	 * Tablet portrait and phone: the group headers become a swipe row of cards on top, the notes of the picked
	 * group follow in their own panel below (count and arrows on top), so groups and notes no longer look alike.
	 * @type {{ t: { label: string, pick: string, leads: string, notes: string, count: string, group: string, prev: string, next: string, full: string, fullHref: string }, crit: string[][] }}
	 */
	let { t, crit } = $props();

	const L = $derived(i18n.lang === 'en' ? 'en' : 'de');
	const list = $derived(clusters[L]);
	const ses = $derived(sessions[L]);
	let cur = $state(0);
	/** tilt per note, so the stack looks hand-placed (stable per index) */
	const TILT = [-1.6, 1.1, -0.6, 1.8, -1.2, 0.7, -0.9];

	/** @param {number} i */
	function pick(i) {
		const to = (i + list.length) % list.length;
		if (to === cur) return;
		slideClick();
		cur = to;
	}
	/** the swipe row of groups (narrow screens): keeps the picked card in view when the arrows change it */
	let strip = /** @type {HTMLElement | undefined} */ (undefined);
	$effect(() => {
		const i = cur;
		if (!strip || strip.scrollWidth <= strip.clientWidth) return;
		const b = /** @type {HTMLElement | null} */ (strip.children[i]);
		if (b) strip.scrollTo({ left: b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2, behavior: reducedMotion() ? 'auto' : 'smooth' });
	});
	/** @param {KeyboardEvent} e */
	function keys(e) {
		const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
		if (!d) return;
		e.preventDefault();
		pick(cur + d);
		/** @type {HTMLElement | null} */ (document.getElementById(`aff-tab-${cur}`))?.focus();
	}
	/** @param {number | string} to */
	const lead = (to) => (typeof to === 'number' ? `${crit[to][0]} · ${crit[to][1]}` : to);
</script>

{#snippet notes(/** @type {number} */ i)}
	<ul class="notes" aria-label={t.notes}>
		{#each list[i].notes as [s, n], k (n)}
			<li class="note" class:ex={s === 'E'} style="--r:{TILT[k % TILT.length]}deg;--k:{k}">
				<span class="mono who" title={ses[s]}>{ses[s]}</span>
				<p>{n}</p>
			</li>
		{/each}
	</ul>
	<p class="mono to">→ {lead(list[i].to)}</p>
{/snippet}

<div class="aff">
	<div class="groups">
		<div class="mono hint">{t.pick}</div>
		<!-- the tablist itself, not .groups: .groups turns into display: contents on narrow screens, which
		     some Safari versions drop from the accessibility tree together with its role -->
		<div class="strip" role="tablist" aria-label={t.label} bind:this={strip}>
		{#each list as g, i (g.title)}
			<button
				type="button"
				data-sfx="off"
				role="tab"
				id="aff-tab-{i}"
				class="g"
				class:on={i === cur}
				aria-selected={i === cur}
				aria-controls="aff-panel"
				tabindex={i === cur ? 0 : -1}
				onclick={() => pick(i)}
				onkeydown={keys}>
				<span class="gt">{g.title}</span>
				<span class="mono gm"><span>{t.count.replace('{n}', String(g.notes.length))}</span><span>{typeof g.to === 'number' ? crit[g.to][0] : '—'}</span></span>
			</button>
		{/each}
		</div>
		<a class="mono full" href={t.fullHref} target="_blank" rel="noopener">{t.full} ↗</a>
	</div>

	<div class="panel" id="aff-panel" role="tabpanel" aria-labelledby="aff-tab-{cur}">
		<div class="mono leads">{t.leads}</div>
		<!-- narrow screens: which group of how many, and the arrows, on top of the notes -->
		<div class="pnav">
			<span class="mono">{t.group} {String(cur + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}</span>
			<span class="arrows">
				<button data-sfx="off" type="button" class="btn-ghost" aria-label={t.prev} onclick={() => pick(cur - 1)}>←</button>
				<button data-sfx="off" type="button" class="btn-ghost" aria-label={t.next} onclick={() => pick(cur + 1)}>→</button>
			</span>
		</div>
		<h3>{list[cur].title}</h3>
		{#key cur}{@render notes(cur)}{/key}
	</div>
</div>

<style>
	.aff {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
		gap: clamp(32px, 4vw, 72px);
		align-items: start;
	}
	.groups,
	.strip {
		display: flex;
		flex-direction: column;
	}
	.hint {
		margin-bottom: 12px;
		font-size: 12px;
		letter-spacing: 0.08em;
	}
	/* the "main notes": white header cards like in the diagram */
	.g {
		display: grid;
		gap: 8px;
		width: 100%;
		margin-top: -3px;
		padding: 16px 18px;
		border: 3px solid var(--ink);
		background: var(--card);
		color: var(--ink);
		text-align: left;
		font: inherit;
		cursor: var(--cur-pointer, pointer);
		transition: background 0.15s, translate 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
	}
	.g:hover {
		background: color-mix(in srgb, var(--accent) 22%, var(--card));
	}
	.g.on {
		position: relative;
		z-index: 1;
		background: var(--accent);
		color: var(--on-accent);
		translate: 10px 0;
		box-shadow: 6px 6px 0.6px var(--hard);
	}
	.g:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: -7px;
	}
	.gt {
		font-size: clamp(16px, 1.25vw, 18px);
		font-weight: 800;
		line-height: 1.25;
	}
	.gm {
		display: flex;
		justify-content: space-between;
		font-size: 11px;
		letter-spacing: 0.06em;
		opacity: 0.75;
	}
	.full {
		margin-top: 18px;
		font-size: 12px;
		letter-spacing: 0.04em;
		color: var(--ink);
	}

	.panel {
		position: sticky;
		top: calc(var(--header-h) + 24px);
	}
	.leads {
		font-size: 12px;
		letter-spacing: 0.08em;
	}
	/* the group title: the sub-heading atom (.t-h3) */
	h3 {
		margin: 10px 0 0;
		font-size: clamp(22px, 2vw, 28px);
		line-height: 1.15;
		font-weight: 750;
		letter-spacing: -0.025em;
		text-wrap: balance;
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.notes {
		margin-top: 28px;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 210px), 1fr));
		gap: 18px;
	}
	/* field notes: square paper notes, dealt in one after another */
	.note {
		display: flex;
		flex-direction: column;
		gap: 10px;
		min-height: 150px;
		padding: 14px 16px 18px;
		border: 2px solid var(--ink);
		background: var(--card);
		box-shadow: 4px 4px 0.6px var(--soft);
		rotate: var(--r);
		animation: deal 0.42s calc(var(--k) * 55ms) cubic-bezier(0.34, 1.4, 0.64, 1) both;
	}
	/* the expert's notes are set apart, like the purple ones in the diagram */
	.note.ex {
		background: var(--paper);
		border-style: dashed;
	}
	@keyframes deal {
		from {
			opacity: 0;
			translate: 0 18px;
			rotate: calc(var(--r) * -3);
		}
	}
	.who {
		font-size: 10.5px;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		opacity: 0.7;
	}
	.note p {
		margin: 0;
		font-size: 16px;
		line-height: 1.45;
	}
	.to {
		margin: 24px 0 0;
		display: inline-block;
		padding: 6px 10px;
		background: var(--block);
		color: var(--on-block);
		font-size: 12px;
		letter-spacing: 0.04em;
	}
	.pnav {
		display: none;
	}

	/* tablets held sideways: slimmer group cards and smaller notes, so list and notes fit the screen */
	@media (hover: none) and (orientation: landscape) and (min-width: 900px) and (max-height: 1050px) {
		.g {
			gap: 4px;
			padding: 10px 14px;
		}
		.gt {
			font-size: 15px;
		}
		.notes {
			margin-top: 18px;
			grid-template-columns: repeat(auto-fill, minmax(min(100%, 170px), 1fr));
			gap: 12px;
		}
		.note {
			min-height: 0;
			padding: 12px 14px 14px;
		}
		.note p {
			font-size: 14.5px;
		}
	}
	/* tablet portrait and phones: hint, the groups as a swipe row of cards, the notes panel, the link last */
	@media (max-width: 900px) {
		.aff {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			gap: 0;
		}
		.groups {
			display: contents;
		}
		.hint {
			order: 1;
		}
		.strip {
			order: 2;
			flex-direction: row;
			gap: 10px;
			margin-inline: calc(-1 * var(--gutter));
			padding: 4px var(--gutter) 14px;
			overflow-x: auto;
			scroll-snap-type: x mandatory;
			scroll-padding-inline: var(--gutter);
			overscroll-behavior-x: contain;
			scrollbar-width: none;
		}
		.strip::-webkit-scrollbar {
			display: none;
		}
		/* one card each, the next one peeking in at the edge: there is more to swipe */
		.g {
			flex: none;
			width: min(240px, 64%);
			margin-top: 0;
			align-content: space-between;
			scroll-snap-align: start;
		}
		.g.on {
			translate: 0 0;
			box-shadow: 4px 4px 0.6px var(--hard);
		}
		.panel {
			order: 3;
			position: static;
			margin-top: 18px;
			padding-top: 18px;
			border-top: 3px solid var(--ink);
		}
		.leads {
			display: none;
		}
		.pnav {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 12px;
			font-size: 12px;
			letter-spacing: 0.08em;
		}
		.arrows {
			display: flex;
			gap: 8px;
		}
		.full {
			order: 4;
			align-self: flex-start;
		}
	}
	/* phones: the notes lie side by side in a swipe row instead of a tall stack. The row bleeds to the screen edge. */
	@media (max-width: 640px) {
		.notes {
			margin-top: 16px;
			grid-auto-flow: column;
			grid-template-columns: none;
			grid-auto-columns: min(250px, 76%);
			gap: 14px;
			margin-inline: calc(-1 * var(--gutter));
			padding: 12px var(--gutter) 16px;
			overflow-x: auto;
			scroll-snap-type: x mandatory;
			scroll-padding-inline: var(--gutter);
			overscroll-behavior-x: contain;
			scrollbar-width: none;
		}
		.notes::-webkit-scrollbar {
			display: none;
		}
		.note {
			min-height: 0;
			scroll-snap-align: start;
		}
		.to {
			margin-top: 8px;
		}
		/* a finger-sized link to the full diagram */
		.full {
			display: inline-block;
			padding-block: 12px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.note {
			animation: none;
		}
		.g {
			transition: none;
		}
	}
</style>
