<script>
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/claw.js';
	import Plush from './Plush.svelte';
	import { claw } from './claw.svelte.js';

	/**
	 * The plush won at the claw machine, sitting next to the knob until reload, each a little askew.
	 * A click shows its name and one-liner, × in that card puts it away.
	 */
	const c = $derived(pick(copy));
	/** @type {import('./claw.svelte.js').Prize | null} */
	let shown = $state(null);
	const TILT = [-8, 6, -3, 9, -6, 4];

	function away(/** @type {import('./claw.svelte.js').Prize} */ p) {
		claw.shelf = claw.shelf.filter((x) => x !== p);
		shown = null;
	}
</script>

{#if claw.shelf.length}
	<div class="shelf" role="group" aria-label={c.shelf}>
		{#each claw.shelf as p, i (p)}
			<button
				type="button"
				class="prize"
				class:on={shown === p}
				style:--tilt="{TILT[i % TILT.length]}deg"
				aria-label={c.show.replace('{name}', c.prizes[p].name)}
				aria-expanded={shown === p}
				onclick={() => (shown = shown === p ? null : p)}><Plush id={p} size={52} /></button>
		{/each}
		{#if shown}
			<div class="card" role="status">
				<p class="name">{c.prizes[shown].name}</p>
				<p class="line">{c.prizes[shown].line}</p>
				<button type="button" class="away mono" onclick={() => shown && away(shown)}>× {c.remove.replace('{name}', c.prizes[shown].name)}</button>
			</div>
		{/if}
	</div>
{/if}

<style>
	.shelf {
		position: absolute;
		z-index: 5;
		left: -6%;
		top: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
		width: max-content;
		max-width: 200px;
	}
	.prize {
		display: grid;
		place-items: center;
		width: 60px;
		height: 60px;
		padding: 0;
		background: none;
		border: 0;
		rotate: var(--tilt);
		animation: drop 0.4s cubic-bezier(0.2, 1.6, 0.5, 1);
		transition: translate 0.15s;
	}
	.prize:hover,
	.prize.on {
		translate: 0 -4px;
	}
	@keyframes drop {
		from {
			translate: 0 -40px;
			opacity: 0;
		}
	}
	.card {
		position: absolute;
		top: calc(100% + 6px);
		left: 0;
		width: 220px;
		padding: 12px 14px;
		background: var(--card);
		color: var(--ink);
		border: 3px solid var(--ink);
	}
	.card p {
		margin: 0;
	}
	.name {
		font-weight: 800;
		font-size: 16px;
	}
	.line {
		margin-top: 4px !important;
		font-size: 14px;
		line-height: 1.4;
	}
	.away {
		margin-top: 10px;
		min-height: 32px;
		padding: 0;
		background: none;
		border: 0;
		color: var(--ink);
		font-size: 11px;
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	@media (prefers-reduced-motion: reduce) {
		.prize {
			animation: none;
			transition: none;
		}
	}
</style>
