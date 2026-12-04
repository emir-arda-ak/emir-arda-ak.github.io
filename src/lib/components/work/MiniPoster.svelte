<script>
	import { base } from '$app/paths';

	/** A poster from the wall in small: paper, year, lettering, art. Decorative (no link, no text of its own). @type {{ p: any }} */
	let { p } = $props();
</script>

<span class="mini {p.skin}" class:long={p.long} aria-hidden="true">
	<span class="meta"><span>{p.n}</span><span>{p.year}</span></span>
	<span class="title">{p.lines[0]}<br />{p.lines[1]}</span>
	{#if p.art}
		<span class="art" style="--aw:{p.aw * 100}%"><p.art /></span>
	{:else if p.shot}
		<span class="shot"><img src="{base}/img/work/{p.shot}" alt="" loading="lazy" width="1207" height="672" /></span>
	{/if}
</span>

<style>
	/* the same measures as the wall's posters (PosterWall.svelte) */
	.mini {
		--bg: #fff;
		--fg: var(--black);
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		width: 100%;
		aspect-ratio: 300 / 400;
		background: var(--bg);
		color: var(--fg);
		border: 3px solid var(--black);
	}
	.dark {
		--bg: var(--black);
		--fg: var(--accent);
	}
	.night {
		--bg: var(--black);
		--fg: var(--paper-c);
	}
	.paper {
		--bg: var(--paper-c);
	}
	/* two black posters on top of each other, or one on a black page: a paper edge keeps them apart */
	.dark,
	.night {
		border-color: var(--paper-c);
	}
	.meta {
		display: flex;
		justify-content: space-between;
		padding: 7.33cqi 7.33cqi 0;
		font-family: var(--mono);
		font-size: max(10px, 4.4cqi);
		line-height: 1.3;
	}
	.night .meta {
		color: var(--accent);
	}
	.title {
		padding: 4.67cqi 7.33cqi 0;
		font-size: 20.7cqi;
		font-weight: 900;
		font-stretch: 62%;
		line-height: 0.85;
		text-transform: uppercase;
	}
	.long .title {
		font-size: 16.7cqi;
		line-height: 0.88;
	}
	.art {
		flex: 1;
		min-height: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 4cqi 4cqi 6cqi;
	}
	.art :global(.art-svg) {
		width: var(--aw);
		height: auto;
		max-width: none;
		max-height: 100%;
	}
	.art :global(img) {
		max-height: 100%;
		object-fit: contain;
	}
	.shot {
		flex: 1;
		min-height: 0;
		margin: 6cqi;
		overflow: hidden;
		border: 2px solid var(--accent);
	}
	.shot img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 62% 30%;
		filter: brightness(1.5) contrast(1.1);
	}
</style>
