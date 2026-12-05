<script>
	import { base } from '$app/paths';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/work.js';
	import { projects, categories } from './projects.js';
	import { fit } from '$lib/actions/fit.js';

	/** @type {{ filter: string, onfilter: (f: string) => void }} */
	let { filter, onfilter } = $props();

	const c = $derived(pick(copy));
	const shown = $derived(projects.filter((p) => filter === 'all' || p.cat === filter));
</script>

<div class="tidy">
	<div class="filters" role="group" aria-label={c.filterLabel}>
		{#each categories as f (f)}
			<button type="button" class:on={filter === f} aria-pressed={filter === f} onclick={() => onfilter(f)}>{c.filters[f]}</button>
		{/each}
	</div>
	<p class="sr-only" aria-live="polite">{c.count(shown.length)}</p>

	<ul class="list">
		{#each shown as p (p.slug)}
			{@const it = c.items[p.slug]}
			<li>
				<a class="row" href="{base}/work/{p.slug}/">
					<span class="n">{p.n}</span>
					<span class="title" use:fit={{ min: 0.6 }}>{p.title}</span>
					<span class="tags">{it.tags}</span>
					<span class="year">{p.year}</span>
					<span class="role">{it.role}</span>
					<span class="sub">{it.tags} · {p.year} · {it.role}</span>
					<span class="arr" aria-hidden="true">→</span>
				</a>
			</li>
		{/each}
	</ul>
	<p class="foot">{c.perfect}</p>
</div>

<style>
	.tidy {
		margin: var(--head-gap) var(--pad) 0;
	}
	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.filters button {
		min-height: 44px;
		padding: 0 18px;
		border: 3px solid var(--ink);
		background: transparent;
		color: var(--ink);
		font-family: var(--mono);
		font-weight: 700;
		font-size: 14px;
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}
	.filters button:hover {
		box-shadow: 3px 3px 0.6px var(--hard);
	}
	.filters button.on {
		background: var(--accent);
		color: var(--on-accent);
		border-color: var(--black);
	}
	.list {
		list-style: none;
		margin: 28px 0 0;
		padding: 0;
		border-top: 3px solid var(--ink);
	}
	.row {
		display: grid;
		grid-template-columns: 80px minmax(0, 1fr) minmax(0, 320px) 120px 140px 40px;
		align-items: center;
		column-gap: 20px;
		padding: 26px 0;
		border-bottom: 3px solid var(--ink);
		text-decoration: none;
		color: var(--ink);
		transition: background-color 0.12s, padding 0.15s, margin 0.15s;
	}
	/* the lime row grows outward (negative margin = the padding), so the columns keep their width
	   and a long title like "Kampf um Granada" does not rewrap on hover */
	.row:hover,
	.row:focus-visible {
		background: var(--accent);
		color: var(--on-accent);
		margin-inline: -12px;
		padding-left: 12px;
		padding-right: 12px;
	}
	.n,
	.tags,
	.year,
	.role,
	.sub {
		font-family: var(--mono);
		font-size: 14px;
		text-transform: uppercase;
	}
	.n {
		font-size: 16px;
	}
	.year {
		text-transform: none;
	}
	.title {
		font-size: clamp(26px, 3.75vw, 54px);
		line-height: 0.9;
		font-weight: 900;
		letter-spacing: -0.02em;
		/* always one line: a long title shrinks to its column (fit) instead of wrapping */
		white-space: nowrap;
	}
	.arr {
		font-size: 28px;
		font-weight: 900;
		line-height: 1;
		transition: transform 0.15s;
	}
	.row:hover .arr,
	.row:focus-visible .arr {
		transform: translateX(4px);
	}
	.sub {
		display: none;
	}
	.foot {
		margin: 24px 0 0;
		font-family: var(--mono);
		font-size: 13px;
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}

	@media (max-width: 1099px) {
		.row {
			grid-template-columns: 56px minmax(0, 1fr) minmax(0, 220px) 64px 32px;
		}
		.role {
			display: none;
		}
	}
	@media (max-width: 760px) {
		.tidy {
			margin-top: var(--head-gap);
		}
		.row {
			grid-template-columns: 26px minmax(0, 1fr) 22px;
			column-gap: 12px;
			padding: 18px 0;
		}
		.tags,
		.year,
		.role {
			display: none;
		}
		.title {
			font-size: 26px;
			line-height: 1;
		}
		.sub {
			display: block;
			grid-column: 2;
			margin-top: 4px;
			font-size: 12px;
		}
		.n {
			grid-row: 1 / span 2;
			font-size: 13px;
		}
		.arr {
			grid-column: 3;
			grid-row: 1 / span 2;
			font-size: 22px;
		}
		.foot {
			margin-top: 20px;
			font-size: 12px;
		}
	}
</style>
