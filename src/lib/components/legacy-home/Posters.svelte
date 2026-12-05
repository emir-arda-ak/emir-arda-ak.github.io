<script>
	import { fit } from '$lib/actions/fit.js';
	import { game } from '$lib/game.svelte.js';
	import { base } from '$app/paths';
	import { goto } from '$app/navigation';
	import { skipShutter } from '$lib/shutter.js';
	import { t } from './t.svelte.js';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import { tearSound } from '$lib/sfx.js';
	import EmirPiBoy from './art/EmirPiBoy.svelte';
	import MaterialArray from './art/MaterialArray.svelte';
	import DigiKick from './art/DigiKick.svelte';

	const posters = [
		{ slug: 'emirpi-boy', year: '2026', art: EmirPiBoy, cls: 'dark', rot: -3, off: 0, tape: 'left:150px;transform:rotate(4deg)' },
		{ slug: 'material-array', year: '2026', art: MaterialArray, cls: 'light', rot: 2, off: 40, tape: 'left:40px;transform:rotate(-6deg);background:color-mix(in srgb,var(--accent) 75%,transparent)' },
		{ slug: 'digikick', year: '2026', art: DigiKick, cls: 'light', rot: -1.5, off: 10, tape: 'right:50px;transform:rotate(5deg)' }
	];

	let tearing = $state('');

	/** Click tears the poster off along the tape, then opens the case study. */
	function tear(/** @type {MouseEvent} */ e, /** @type {string} */ slug) {
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
		e.preventDefault();
		if (tearing) return;
		const href = `${base}/work/${slug}/`;
		const still = reducedMotion();
		if (!still) tearSound();
		tearing = slug;
		setTimeout(() => {
			skipShutter(); // the tear is the transition
			goto(href).finally(() => (tearing = ''));
		}, still ? 120 : 700);
	}
</script>

<section class="wall">
	<div class="top">
		<div>
			<h2 class="display t-h2" use:fit={{ min: 0.6 }}>{t().posters.title}</h2>
		</div>
	</div>

	<div class="row">
		{#each posters as p (p.slug)}
			{@const c = t().posters.items[p.slug]}
			<a
				href="{base}/work/{p.slug}/"
				class="poster {p.cls}"
				data-sfx="off"
				class:on={tearing === p.slug}
				style="--rot:{p.rot}deg;--off:{p.off}px"
				onclick={(e) => tear(e, p.slug)}>
				<span class="scrap" aria-hidden="true"><i class="tape" style={p.tape}></i></span>
				<span class="body">
					<i class="tape" style={p.tape} aria-hidden="true"></i>
					<span class="meta mono"><span>{c.tag}</span><span>{p.year}</span></span>
					<span class="title" use:fit={{ min: game.key ? 0.4 : 0.75 }}>{@html c.title}</span>
					<span class="art"><p.art /></span>
					<span class="text">{c.text}</span>
					<span class="cta">{t().posters.tear}</span>
				</span>
			</a>
		{/each}
	</div>

	<div class="more">
		<a class="btn-primary wallcta" href="{base}/work/">{t().posters.wall} <span class="arr">→</span><span class="badge mono">{t().posters.more}</span></a>
	</div>
</section>

<style>
	/* act break after the long About section: the work gets a bigger pause than the other sections */
	.wall {
		padding: calc(var(--sec-gap) * 1.25) var(--pad) var(--sec-end);
	}
	.top {
		border-bottom: 3px solid var(--ink);
		padding-bottom: 24px;
	}
	.row {
		margin-top: var(--head-gap);
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: clamp(20px, 3vw, 44px);
		align-items: start;
	}
	.poster {
		--clip-top: polygon(0% -60px, 100% -60px, 100% 20.9px, 93.75% 30px, 87.5% 17.3px, 81.25% 34.4px, 75% 19.5px, 68.75% 29.1px, 62.5% 16.9px, 56.25% 31.5px, 50% 16.7px, 43.75% 32.1px, 37.5% 16.8px, 31.25% 31px, 25% 20.3px, 18.75% 28.9px, 12.5% 21.1px, 6.25% 29.5px, 0% 18.7px);
		--clip-body: polygon(0% 18.7px, 6.25% 29.5px, 12.5% 21.1px, 18.75% 28.9px, 25% 20.3px, 31.25% 31px, 37.5% 16.8px, 43.75% 32.1px, 50% 16.7px, 56.25% 31.5px, 62.5% 16.9px, 68.75% 29.1px, 75% 19.5px, 81.25% 34.4px, 87.5% 17.3px, 93.75% 30px, 100% 20.9px, 100% 100%, 0% 100%);
		position: relative;
		display: block;
		margin-top: var(--off);
		width: 100%; /* with min-height, aspect-ratio would otherwise widen the poster past its column */
		aspect-ratio: 408 / 560;
		min-height: 470px;
		text-decoration: none;
		transform: rotate(var(--rot));
		transition: transform 0.2s;
	}
	.poster:hover,
	.poster:focus-visible {
		transform: rotate(calc(var(--rot) * 0.4)) translateY(-4px);
		z-index: 2;
	}
	.poster.on {
		z-index: 60;
	}
	.scrap,
	.body {
		position: absolute;
		inset: 0;
	}
	.body {
		padding: clamp(20px, 2vw, 28px);
		display: flex;
		flex-direction: column;
		gap: 18px;
		box-shadow: 10px 12px 0.6px var(--soft);
	}
	.dark .body,
	.dark .scrap {
		background: var(--block);
		color: var(--accent);
	}
	.dark .body {
		outline: 3px solid var(--block);
	}
	.light .body,
	.light .scrap {
		background: #fff;
		color: var(--black);
		border: 3px solid var(--black);
	}
	.tape {
		position: absolute;
		top: -18px;
		width: 110px;
		height: 34px;
		background: rgba(245, 244, 239, 0.85);
	}
	/* corner peel on hover */
	.body::after {
		content: '';
		position: absolute;
		right: -3px;
		bottom: -3px;
		width: 0;
		height: 0;
		background: linear-gradient(135deg, transparent 50%, var(--paper) 50%), linear-gradient(315deg, transparent 49%, #d9d6cc 50%);
		box-shadow: -4px -4px 8px rgba(0, 0, 0, 0.15);
		transition: width 0.2s, height 0.2s;
	}
	.poster:hover .body::after,
	.poster:focus-visible .body::after {
		width: 54px;
		height: 54px;
	}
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
	}
	@keyframes tear {
		0% { translate: 0 0; rotate: 0deg; }
		14% { translate: 0 -5px; rotate: -2.5deg; }
		30% { translate: 5px 6px; rotate: 7deg; }
		100% { translate: 90px 1100px; rotate: 32deg; opacity: 0; }
	}
	.meta {
		display: flex;
		justify-content: space-between;
		font-size: 13px;
	}
	.title {
		font-size: clamp(56px, 5.3vw, 76px);
		line-height: 0.85;
		font-weight: 900;
		font-stretch: 62%;
		text-transform: uppercase;
	}
	.art {
		flex-grow: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 0;
	}
	.text {
		font-size: 18px;
		line-height: 1.35;
	}
	.dark .text {
		color: var(--paper-c);
	}
	.cta {
		font-weight: 800;
		text-transform: uppercase;
		font-size: 15px;
	}
	.more {
		margin-top: 56px;
		display: flex;
		justify-content: center;
	}
	/* the primary atom, tilted like a sticker until you reach for it */
	.wallcta {
		position: relative;
		transform: rotate(-2deg);
	}
	.wallcta:hover,
	.wallcta:focus-visible {
		transform: rotate(0deg) translate(-3px, -3px);
	}
	.arr {
		font-size: 1.3em;
		line-height: 1;
	}
	.badge {
		position: absolute;
		top: -16px;
		right: -14px;
		padding: 4px 8px;
		background: var(--black);
		color: var(--accent);
		font-size: 13px;
		font-weight: 700;
		transform: rotate(8deg);
	}
	/* tablets and phones: no fixed poster height, the poster is as tall as what is on it */
	@media (max-width: 1000px) {
		.poster {
			--off: 0px !important;
			min-height: 0;
			aspect-ratio: auto;
			height: auto;
		}
		.scrap,
		.body {
			position: relative;
			inset: auto;
		}
		.scrap {
			position: absolute;
			inset: 0;
		}
		.body {
			gap: 14px;
		}
		.meta {
			gap: 8px;
			font-size: 11px;
		}
		.title {
			font-size: clamp(40px, 5.6vw, 56px);
		}
		.art :global(svg) {
			max-height: 140px;
		}
		.text {
			font-size: 16px;
		}
		.cta {
			font-size: 14px;
		}
	}
	/* tablets: all three side by side, like the wall on desktop */
	@media (min-width: 641px) and (max-width: 1000px) {
		.row {
			gap: 24px;
		}
	}
	/* phones: one row you swipe along, the next poster peeking in at the edge. The row runs to the
	   screen edges; the room above and below is for the tape and the tilt, which the scroller would clip */
	@media (max-width: 640px) {
		.top {
			border-bottom: 0;
			padding-bottom: 0;
		}
		.row {
			grid-template-columns: none;
			grid-auto-flow: column;
			grid-auto-columns: min(270px, 76%);
			gap: 22px;
			margin-inline: calc(-1 * var(--pad));
			padding: 30px var(--pad) 26px;
			scroll-padding-inline: var(--pad);
			overflow-x: auto;
			overscroll-behavior-x: contain;
			scroll-snap-type: x mandatory;
			scrollbar-width: none;
		}
		.row::-webkit-scrollbar {
			display: none;
		}
		.poster {
			scroll-snap-align: start;
		}
		/* phones: a short poster (tag, title, art, tear-off line), so the row stays one screen;
		   the description waits on the case page, like on the work page */
		.art :global(svg) {
			max-height: 140px;
		}
		.text {
			display: none;
		}
		.more {
			margin-top: 32px;
		}
		.wallcta {
			width: 100%;
			justify-content: center;
			padding-inline: 16px;
			font-size: 16px;
			/* may wrap on narrow phones instead of spilling over the edge */
			white-space: normal;
			text-align: center;
		}
		.badge {
			right: -6px;
			font-size: 12px;
		}
	}
</style>
