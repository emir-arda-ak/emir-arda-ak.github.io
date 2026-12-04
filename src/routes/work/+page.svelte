<script>
	import { fit } from '$lib/actions/fit.js';
	import { fade } from 'svelte/transition';
	import { pick } from '$lib/i18n/index.svelte.js';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import { paperSound } from '$lib/sfx.js';
	import copy from '$lib/i18n/pages/work.js';
	import PosterWall from '$lib/components/work/PosterWall.svelte';
	import ProjectList from '$lib/components/work/ProjectList.svelte';

	const c = $derived(pick(copy));

	let tidy = $state(false);
	let filter = $state('all');

	const appear = (/** @type {Element} */ node) => fade(node, { duration: reducedMotion() ? 0 : 180 });
</script>

<svelte:head><title>{c.title} – Emir Ak</title><meta property="og:title" content="{c.title} – Emir Ak" /></svelte:head>

<div class="page">
	<div class="head">
		<div>
			<div class="label">{c.label}</div>
			<h1 class="display t-h1" use:fit={{ min: 0.6 }}>{c.headline}</h1>
		</div>
		<button type="button" class="btn-primary toggle" aria-controls="work-view" onclick={() => ((tidy = !tidy), paperSound(tidy ? 'tidy' : 'mess'))}>
			{tidy ? c.toggleTidy : c.toggleMessy}
		</button>
	</div>
	<p class="sr-only" aria-live="polite">{tidy ? c.viewList : c.viewWall}</p>

	<div id="work-view">
		{#if tidy}
			<div in:appear><ProjectList {filter} onfilter={(f) => (filter = f)} /></div>
		{:else}
			<div in:appear><PosterWall /></div>
		{/if}
	</div>
</div>

<style>
	.page {
		padding-bottom: var(--sec-end);
		overflow-x: clip;
	}
	.head {
		padding: var(--page-top) var(--pad) 0;
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 24px;
	}
	h1 {
		hyphens: manual;
	}
	.toggle {
		flex-shrink: 0;
	}
	@media (max-width: 640px) {
		.head {
			padding-top: var(--page-top);
			flex-direction: column;
			align-items: stretch;
			gap: 22px;
		}
		.toggle {
			min-height: 52px;
			justify-content: center;
			font-size: 17px;
			font-weight: 900;
			box-shadow: 5px 5px 0 var(--hard);
		}
	}
</style>
