<script>
	import { base } from '$app/paths';
	import { goto } from '$app/navigation';
	import { skipShutter } from '$lib/shutter.js';
	import { pick } from '$lib/i18n/index.svelte.js';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import { tearSound } from '$lib/sfx.js';
	import copy from '$lib/i18n/pages/work.js';
	import { projects } from './projects.js';
	import { fit } from '$lib/actions/fit.js';
	import { game } from '$lib/game.svelte.js';

	const c = $derived(pick(copy));

	let tearing = $state('');
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let timer;

	$effect(() => () => clearTimeout(timer));

	/**
	 * Click tears the poster off along the tape, then the case study opens.
	 * Reduced motion: no tear, the link navigates right away.
	 * @param {MouseEvent} e @param {string} slug
	 */
	function tear(e, slug) {
		if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
		if (reducedMotion()) return;
		e.preventDefault();
		if (tearing) return;
		tearSound();
		tearing = slug;
		timer = setTimeout(() => {
			skipShutter(); // the tear is the transition
			goto(`${base}/work/${slug}/`).finally(() => (tearing = ''));
		}, 700);
	}
</script>

<div class="wall">
	<span class="scrapdeco" aria-hidden="true"></span>
	<ul class="grid">
		{#each projects as p (p.slug)}
			{@const it = c.items[p.slug]}
			<li class="slot" style="--dy:{p.dy}px;--ml:{p.ml};--mrot:{p.mrot}deg;--rot:{p.rot}deg">
				<a
					href="{base}/work/{p.slug}/"
					class="poster {p.skin}"
					data-sfx="off"
					class:long={p.long}
					class:on={tearing === p.slug}
					onclick={(e) => tear(e, p.slug)}>
					<span class="scrap" aria-hidden="true">{#if p.tape}<i class="tape" style={p.tape}></i>{/if}</span>
					<span class="body">
						{#if p.tape}<i class="tape" style={p.tape} aria-hidden="true"></i>{/if}
						<span class="meta"><span>{it.tag}</span><span>{p.year}</span></span>
						<span class="title" use:fit={{ min: game.key ? 0.4 : 1 }}><span class="t-desk">{p.lines[0]}<br />{p.lines[1]}</span><span class="t-mob">{p.title}</span></span>
						{#if p.art}
							<span class="art" style="--aw:{p.aw * 100}%"><p.art /></span>
						{/if}
						{#if p.shot}
							<span class="shot">
								<img src="{base}/img/work/{p.shot}" alt="" loading="lazy" width="1207" height="672" />
								<i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>
							</span>
						{/if}
						<span class="text">{it.text}</span>
						{#if p.wip}
							<span class="wip-clip" aria-hidden="true"><span class="wip"><span>{c.wip}</span></span></span>
						{/if}
						<span class="cta" aria-hidden="true">{c.tearCta}</span>
						<span class="peel" aria-hidden="true"></span>
					</span>
				</a>
			</li>
		{/each}
	</ul>
	<p class="hint"><span class="h-hover">{c.hintHover}</span><span class="h-touch">{c.hintTouch}</span></p>
</div>

<style>
	.wall {
		--wall: #e7e5dc;
		--wall-scrap: #d8d5ca;
		position: relative;
		margin: var(--head-gap) var(--pad) 0;
		padding: clamp(28px, 2.8vw, 40px) clamp(18px, 2.1vw, 30px) 28px;
		background-color: var(--wall);
		background-image: radial-gradient(rgba(10, 10, 10, 0.07) 1px, transparent 1px);
		background-size: 6px 6px;
		border: 3px solid var(--ink);
	}
	:global([data-theme='dark']) .wall {
		--wall: #1b1b1a;
		--wall-scrap: #2c2c2a;
		background-image: radial-gradient(rgba(245, 244, 239, 0.07) 1px, transparent 1px);
	}
	.scrapdeco {
		position: absolute;
		left: 76%;
		top: 46%;
		width: 15%;
		aspect-ratio: 220 / 200;
		background: var(--wall-scrap);
		transform: rotate(8deg);
		clip-path: polygon(0 0, 100% 6%, 92% 100%, 40% 88%, 0 100%);
	}
	.grid {
		list-style: none;
		margin: 0;
		padding: 0;
		position: relative;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		column-gap: clamp(16px, 2.1vw, 30px);
		row-gap: clamp(40px, 3.5vw, 50px);
		align-items: start;
	}
	.slot {
		margin-top: var(--dy);
	}

	/* ───── Poster ───── */
	.poster {
		--clip-top: polygon(0% -60px, 100% -60px, 100% 20.9px, 93.75% 30px, 87.5% 17.3px, 81.25% 34.4px, 75% 19.5px, 68.75% 29.1px, 62.5% 16.9px, 56.25% 31.5px, 50% 16.7px, 43.75% 32.1px, 37.5% 16.8px, 31.25% 31px, 25% 20.3px, 18.75% 28.9px, 12.5% 21.1px, 6.25% 29.5px, 0% 18.7px);
		--clip-body: polygon(0% 18.7px, 6.25% 29.5px, 12.5% 21.1px, 18.75% 28.9px, 25% 20.3px, 31.25% 31px, 37.5% 16.8px, 43.75% 32.1px, 50% 16.7px, 56.25% 31.5px, 62.5% 16.9px, 68.75% 29.1px, 75% 19.5px, 81.25% 34.4px, 87.5% 17.3px, 93.75% 30px, 100% 20.9px, 100% 100%, 0% 100%);
		--fall: 1100px;
		--bg: #fff;
		--fg: var(--black);
		position: relative;
		display: block;
		aspect-ratio: 300 / 430;
		container-type: inline-size;
		text-decoration: none;
		color: var(--fg);
		transform: rotate(var(--rot));
	}
	.poster:hover,
	.poster:focus-visible {
		z-index: 2;
	}
	.poster.on {
		z-index: 60;
	}
	.dark {
		--bg: var(--black);
		--fg: var(--accent);
	}
	.paper {
		--bg: var(--paper-c);
	}
	.accent {
		--bg: var(--accent);
	}
	.scrap,
	.body {
		position: absolute;
		inset: 0;
		background: var(--bg);
		border: 3px solid var(--black);
	}
	:global([data-theme='dark']) :is(.dark, .night) :is(.scrap, .body) {
		border-color: #3a3a37;
	}
	.body {
		padding: 7.33cqi;
		display: flex;
		flex-direction: column;
		gap: 4.67cqi;
		box-shadow: 8px 10px 0.6px var(--soft);
	}
	.tape {
		position: absolute;
		top: -5.33cqi;
		width: 32cqi;
		height: 10cqi;
		background: rgba(245, 244, 239, 0.85);
	}
	.meta {
		display: flex;
		justify-content: space-between;
		gap: 8px;
		font-family: var(--mono);
		font-size: max(12px, 4cqi);
		line-height: 1.3;
	}
	.title {
		font-size: 20.7cqi;
		line-height: 0.85;
		font-weight: 900;
		font-stretch: 62%;
		text-transform: uppercase;
	}
	.long .title {
		font-size: 16.7cqi;
		line-height: 0.88;
	}
	.t-mob {
		display: none;
	}
	.art {
		flex-grow: 1;
		min-height: 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.art :global(.art-svg) {
		width: var(--aw);
		height: auto;
		max-height: 100%;
	}
	.text {
		font-size: max(14px, 5cqi);
		line-height: 1.35;
	}
	.dark .text {
		color: var(--paper-c);
	}
	/* Kampf um Granada: paper ink, accent meta (design) */
	.night {
		--bg: var(--black);
		--fg: var(--paper-c);
	}
	.night .meta {
		color: var(--accent);
	}
	.cta {
		display: none;
		font-weight: 800;
		font-size: 12px;
		text-transform: uppercase;
	}

	/* Tells Armory screenshot with accent crop marks */
	.shot {
		position: relative;
		flex-grow: 1;
		min-height: 0;
		margin: 0 -1.33cqi;
		border: 3px solid var(--black);
		background: var(--black);
		overflow: hidden;
	}
	.shot img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 62% 30%;
		filter: brightness(1.5) contrast(1.1);
	}
	.c {
		position: absolute;
		width: 22px;
		height: 22px;
		border: 0 solid var(--accent);
	}
	.tl { left: 8px; top: 8px; border-left-width: 3px; border-top-width: 3px; }
	.tr { right: 8px; top: 8px; border-right-width: 3px; border-top-width: 3px; }
	.bl { left: 8px; bottom: 8px; border-left-width: 3px; border-bottom-width: 3px; }
	.br { right: 8px; bottom: 8px; border-right-width: 3px; border-bottom-width: 3px; }

	/* BewerbMich: hazard tape across the poster */
	/* Clip only the hazard tape, so the top tape can stick out of the poster */
	.wip-clip {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
	}
	.wip {
		position: absolute;
		left: -13.3cqi;
		top: 58%;
		width: 133.3cqi;
		height: 15.3cqi;
		transform: rotate(-12deg);
		background-image: repeating-linear-gradient(45deg, var(--black) 0 6cqi, var(--accent) 6cqi 12cqi);
		border: 3px solid var(--black);
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.wip span {
		background: var(--black);
		color: var(--accent);
		padding: 2px 10px;
		font-family: var(--mono);
		font-weight: 700;
		font-size: max(12px, 4.67cqi);
	}

	/* Corner peel (hover / keyboard focus) */
	.peel {
		position: absolute;
		right: -3px;
		bottom: -3px;
		width: 0;
		height: 0;
		background: linear-gradient(315deg, var(--wall) 0 50%, #fff 50%, #d8d5ca 100%);
		box-shadow: -4px -4px 8px rgba(10, 10, 10, 0.25);
		pointer-events: none;
		transition: width 0.18s ease-out, height 0.18s ease-out;
	}
	@media (hover: hover) {
		.poster:hover .peel {
			width: 23.3cqi;
			height: 23.3cqi;
		}
	}
	.poster:focus-visible .peel {
		width: 23.3cqi;
		height: 23.3cqi;
	}

	/* Tear-off along the tape */
	.scrap {
		visibility: hidden;
		clip-path: var(--clip-top);
		pointer-events: none;
	}
	.on .scrap {
		visibility: visible;
	}
	.on .body {
		clip-path: var(--clip-body);
		transform-origin: 18% 0;
		animation: tear 760ms cubic-bezier(0.55, 0, 1, 0.4) forwards;
		pointer-events: none;
	}
	.on .peel {
		display: none;
	}
	@keyframes tear {
		0% { translate: 0 0; rotate: 0deg; }
		14% { translate: 0 -5px; rotate: -2.5deg; }
		30% { translate: 5px 6px; rotate: 7deg; }
		100% { translate: 90px var(--fall); rotate: 32deg; opacity: 0; }
	}

	.hint {
		margin: 40px 0 0;
		text-align: right;
		font-family: var(--mono);
		font-size: 13px;
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}
	.h-touch {
		display: none;
	}
	@media (hover: none) {
		.h-hover {
			display: none;
		}
		.h-touch {
			display: inline;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.peel {
			display: none;
		}
	}

	/* ───── Tablet: 3 / 2 columns ───── */
	@media (max-width: 1099px) {
		.grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.slot {
			margin-top: calc(var(--dy) * 0.4);
		}
		.scrapdeco {
			display: none;
		}
	}
	@media (max-width: 859px) {
		.grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	/* ───── Phone: compact posters stacked, no wall frame (mobile design) ───── */
	@media (max-width: 640px) {
		.wall {
			margin: var(--head-gap) 0 0;
			padding: 0;
			background: none;
			border: 0;
		}
		:global([data-theme='dark']) .wall {
			background: none;
		}
		.grid {
			display: flex;
			flex-direction: column;
			gap: 14px;
		}
		/* narrower flyers that keep their art, so they read as posters, not as banners */
		.slot {
			--w: min(250px, 100% - 88px);
			margin-top: 0;
			width: var(--w);
			margin-left: calc((100% - var(--w)) * var(--ml) / 90);
		}
		.poster {
			--clip-top: polygon(0% -60px, 100% -60px, 100% 14.6px, 93.75% 20.7px, 87.5% 12.2px, 81.25% 23.6px, 75% 13.6px, 68.75% 20px, 62.5% 11.9px, 56.25% 21.7px, 50% 11.8px, 43.75% 22px, 37.5% 11.9px, 31.25% 21.4px, 25% 14.2px, 18.75% 19.9px, 12.5% 14.7px, 6.25% 20.3px, 0% 13.2px);
			--clip-body: polygon(0% 13.2px, 6.25% 20.3px, 12.5% 14.7px, 18.75% 19.9px, 25% 14.2px, 31.25% 21.4px, 37.5% 11.9px, 43.75% 22px, 50% 11.8px, 56.25% 21.7px, 62.5% 11.9px, 68.75% 20px, 75% 13.6px, 81.25% 23.6px, 87.5% 12.2px, 93.75% 20.7px, 100% 14.6px, 100% 100%, 0% 100%);
			--fall: 900px;
			aspect-ratio: auto;
			height: 300px;
			transform: rotate(var(--mrot));
		}
		.body {
			padding: 18px;
			gap: 8px;
			justify-content: space-between;
			box-shadow: 6px 8px 0.6px var(--soft);
		}
		.tape {
			top: -12px;
			width: 76px;
			height: 22px;
		}
		.meta {
			font-size: 12px;
		}
		.title,
		.long .title {
			font-size: 46px;
			line-height: 0.85;
		}
		.long .title {
			font-size: 34px;
		}
		.t-desk {
			display: none;
		}
		.t-mob {
			display: inline;
		}
		.shot {
			margin: 0;
		}
		.text,
		.wip {
			display: none;
		}
		.cta {
			display: block;
		}
		.peel {
			display: none;
		}
		.hint {
			margin-top: 28px;
			padding: 0 var(--pad);
			text-align: left;
			font-size: 12px;
		}
	}
</style>
